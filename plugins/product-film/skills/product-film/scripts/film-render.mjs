#!/usr/bin/env node
// film-render — turn a film folder (film.html + scenes.js + beats.json) into stills, a contact sheet, an audit or the finished mp4.
//
//   film-render audit <film-dir>                          scenes off the beat, empty stage, lines cut off / overlapping / too short to read
//   film-render still <film-dir> <out-dir> <t1,t2,…>      frames at music times
//   film-render sheet <film-dir> <out.jpg> [--every .5]   one picture of the whole film, for review
//   film-render film  <film-dir> <out.mp4> [--draft]      the film with its music
//
// film options:  --from --to   music times (default: the whole film)     --fps 60   --samples 8 (sub-frames averaged into motion blur)
//                --workers     browsers in parallel (default: by CPU and free memory)     --lufs -14     --music other.mp3
//                --draft       30 fps, no motion blur: about ten times faster, use it until the cut is right
//                --allow-offbeat   render although the audit found problems
//                --no-cache        render every part again. By default <out.mp4>.parts keeps 2 s parts, and a part whose
//                                  probe frames (4 a second) look the same as last time is reused instead of re-rendered
//
// Beside the film it writes <out.mp4>.cuts.json: where the scenes change, which film-check judges instead of guessing from
// the picture (a cut between two dark scenes cannot be seen there, a fast exit looks like one).
//
// Needs Chrome (or CHROME_PATH) and ffmpeg. The music file is the one named in scenes.js, looked up in the film folder.

import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, freemem, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { cli, launch, serve } from './lib/chrome.mjs';

const { opt, has, rest } = cli(import.meta.url, readFileSync);
const [mode, dirArg, out, list] = rest, dir = resolve(dirArg || '.'), open = [];
const ff = (a, o = {}) => { const r = spawnSync('ffmpeg', ['-hide_banner', ...a], { encoding: 'utf8', maxBuffer: 1 << 28, ...o }); if (r.error) throw new Error('ffmpeg not found on PATH'); return r; };
const free = Math.max(1, Math.min(6, Math.floor(cpus().length / 3), Math.floor(freemem() / 1.5e9)));
let web;

async function stage() { // one browser with the film loaded; shot(t) → jpeg
  const b = await launch(); open.push(b); const p = await b.page(); await p.goto(`${web.url}/film.html`); await p.waitFor('window.READY||window.FAILED');
  const bad = await p.evaluate('window.FAILED||null'); if (bad) throw new Error(bad);
  const film = await p.evaluate('FILM'); await p.size(film.stage.w, film.stage.h);
  await p.evaluate(`renderAt(${film.start});new Promise(r=>setTimeout(r,300))`); // first paint loads glyphs and textures
  // a scene that has just appeared needs one longer wait, or its first frame is shot before the text is painted
  const shot = async (t) => { await p.evaluate(`new Promise(r=>{const n=renderAt(${t});requestAnimationFrame(()=>n?setTimeout(r,240):r())})`); return p.shot(); };
  return { b, p, film, shot, close: () => b.close() };
}
const audit = async (s) => { const a = await s.p.evaluate('audit()'); console.log(`${a.scenes} scenes in ${a.seconds} s (${a.perScene} s each), ${a.lines} lines of text`); for (const x of a.problems) console.log(`  ✗ ${x}`); if (!a.problems.length) console.log('  audit clean'); return a.problems.length; };

async function frames(times, each) { // spread stills over up to 3 browsers
  const n = Math.min(3, free, times.length); let next = 0;
  await Promise.all(Array.from({ length: n }, async () => { const s = await stage(); while (next < times.length) { const i = next++; await each(i, await s.shot(times[i])); } await s.close(); }));
}

// a render that was killed cannot clean up after itself: the next one removes the work folders of processes that are gone
function sweep(root) {
  mkdirSync(root, { recursive: true });
  for (const name of readdirSync(root)) {
    const pid = Number(/^film-render-(\d+)-/.exec(name)?.[1]); if (!pid) continue;
    try { process.kill(pid, 0); } catch (e) { if (e.code === 'ESRCH') rmSync(join(root, name), { recursive: true, force: true, maxRetries: 3 }); }
  }
}

async function render() {
  const first = await stage(), F = first.film, problems = await audit(first); await first.close();
  if (problems && !has('--allow-offbeat') && !has('--draft')) throw new Error(`${problems} problem(s) above — fix them, or pass --allow-offbeat`);
  const draft = has('--draft'), fps = Number(opt('--fps', draft ? 30 : 60)), S = Number(opt('--samples', draft ? 1 : 8)), W = Number(opt('--workers', free)), A = Number(opt('--from', F.start)), Z = Number(opt('--to', F.end)), N = Math.round((Z - A) * fps);
  const music = opt('--music', F.music) && resolve(dir, opt('--music', F.music)); if (music && !existsSync(music)) throw new Error(`music not found: ${music} (copy it into the film folder, or pass --music)`);
  // motion blur: 8 distinct sub-frames where things move fast (around every cut, plus `fast` in scenes.js), 4 elsewhere
  const fast = [...F.cuts.map((c) => [c - .45, c + .75]), ...F.fast], root = process.env.FILM_TMP || tmpdir(), tmp = (sweep(root), mkdtempSync(join(root, `film-render-${process.pid}-`))), size = fps * 2, chunks = Math.ceil(N / size), t0 = Date.now(); let next = 0, done = 0, said = 0;
  // a part is kept with small copies of a few of its frames; after an edit only the parts that look different are rendered.
  // Compared with a tolerance, not by hash: a GPU draws the same frame a few levels apart from one browser to the next.
  const cache = !has('--no-cache') && `${resolve(out)}.parts`, used = new Set(); if (cache) mkdirSync(cache, { recursive: true });
  const keyOf = async (s, c) => {
    const a = c * size, z = Math.min(N, a + size) - 1, h = createHash('sha1'), near = (x) => x >= A + a / fps - 1 && x <= A + z / fps + 1, shots = [];
    h.update(JSON.stringify([2, fps, S, A + a / fps, z - a, F.stage, F.cuts.filter(near), F.fast.filter(([x, y]) => near(x) || near(y))]));
    for (let k = a; k < z; k += Math.max(1, Math.round(fps / 4))) shots.push(await s.shot(A + k / fps));
    shots.push(await s.shot(A + z / fps));
    const r = spawnSync('ffmpeg', ['-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=480:-2:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { input: Buffer.concat(shots), maxBuffer: 1 << 28, windowsHide: true });
    if (r.status) throw new Error(`ffmpeg on the probe frames of part ${c}: ${r.stderr}`);
    const file = join(cache, `${h.digest('hex')}.mp4`), probe = `${file}.probe`, old = existsSync(file) && existsSync(probe) ? readFileSync(probe) : null; used.add(file).add(probe);
    let same = old?.length === r.stdout.length; if (same) for (let i = 0; i < old.length; i++) if (Math.abs(old[i] - r.stdout[i]) > 6) { same = false; break; }
    return { file, same, keep: () => writeFileSync(probe, r.stdout) };
  };
  let reused = 0;
  try {
    await Promise.all(Array.from({ length: Math.min(W, chunks) }, async () => {
      const s = await stage();
      while (next < chunks) {
        const c = next++, part = join(tmp, `${c}.mp4`), kept = cache && await keyOf(s, c); if (kept?.same) { copyFileSync(kept.file, part); reused++; done += Math.min(N, (c + 1) * size) - c * size; continue; }
        const vf = `${S > 1 ? `tmix=frames=${S}:weights='${Array(S).fill(1).join(' ')}',select='eq(mod(n\\,${S})\\,${S - 1})',setpts=N/${fps}/TB,` : ''}format=yuv420p`;
        const e = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps * S), '-i', '-', '-vf', vf, '-r', String(fps), '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-threads', '3', part], { stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true }), end = new Promise((r) => e.on('close', r)); e.stdin.on('error', () => {});
        for (let k = c * size; k < Math.min(N, (c + 1) * size); k++) {
          const t = A + k / fps, step = S === 8 && !fast.some(([a, b]) => t >= a && t <= b) ? 2 : 1; let img;
          for (let m = 0; m < S; m++) { if (m % step === 0) { let q = t + (m / S) * .55 / fps; if (F.cuts.some((x) => x > t && x <= q)) q = t; img = await s.shot(q); } if (!e.stdin.write(img)) await new Promise((r) => e.stdin.once('drain', r)); } // never blur across a cut
          done++; const el = (Date.now() - t0) / 1000; if (el - said > 30) { said = el; console.log(`  ${done}/${N} frames, about ${Math.round((el / done) * (N - done))} s left`); }
        }
        e.stdin.end(); const code = await end; if (code) throw new Error(`ffmpeg ${code} on chunk ${c}`);
        if (kept) { copyFileSync(part, kept.file); kept.keep(); }
      }
      await s.close();
    }));
    if (cache) { for (const f of readdirSync(cache)) if (!used.has(join(cache, f))) rmSync(join(cache, f), { force: true }); if (reused) console.log(`  ${reused} of ${chunks} parts unchanged, reused from ${cache}`); }
    writeFileSync(join(tmp, 'list.txt'), Array.from({ length: chunks }, (_, i) => `file '${i}.mp4'`).join('\n')); mkdirSync(dirname(resolve(out)), { recursive: true });
    const video = ['-f', 'concat', '-safe', '0', '-i', join(tmp, 'list.txt')], enc = ['-c:v', 'copy', '-movflags', '+faststart'];
    if (!music) { const r = ff(['-v', 'error', '-y', ...video, ...enc, out]); if (r.status) throw new Error(r.stderr); } else {
      // splice: leave the track on one kick, land on another a whole number of beats later, 24 ms crossfade centred on the hit
      const J = F.splice, cut = J && Z > J[0] && A < J[0], len = Z - A, tail = cut ? Math.min(2.2, Z - J[0]) : .7, wav = join(tmp, 'music.wav'), J1 = J && Z > J[0] && A >= J[0] ? J[1] - J[0] : 0;
      const g = cut ? `[0:a]atrim=${A}:${J[0] + .012},asetpts=PTS-STARTPTS[x];[0:a]atrim=${J[1] - .012}:${J[1] + Z - J[0]},asetpts=PTS-STARTPTS[y];[x][y]acrossfade=d=0.024:c1=tri:c2=tri[z];[z]` : `[0:a]atrim=${A + J1}:${Z + J1},asetpts=PTS-STARTPTS,`;
      let r = ff(['-v', 'error', '-y', '-i', music, '-filter_complex', `${g}afade=t=in:d=0.12,afade=t=out:st=${Math.max(0, len - tail).toFixed(3)}:d=${tail.toFixed(3)}[o]`, '-map', '[o]', '-ar', '48000', wav]); if (r.status) throw new Error(r.stderr);
      // one static gain to the target (a loudness normaliser would pump the kicks); the limiter eats some of it on peaky music, so measure again
      const target = Number(opt('--lufs', -14)), loud = (af) => Number(ff(['-i', wav, '-af', `${af}ebur128`, '-f', 'null', '-']).stderr.match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:)/)[1]), chain = (g) => `volume=${g.toFixed(2)}dB,alimiter=limit=0.84:level=false`;
      const flat = target - loud(''); let gain = flat; for (let k = 0; k < 3; k++) { const miss = target - loud(`${chain(gain)},`); if (Math.abs(miss) < .3) break; gain += miss * 1.3; }
      if (gain - flat > 3) console.log(`  the limiter works ${(gain - flat).toFixed(1)} dB hard to reach ${target} LUFS — listen for flattened kicks, or pass --lufs ${target - 2}`);
      r = ff(['-v', 'error', '-y', ...video, '-i', wav, '-af', chain(gain), ...enc, '-c:a', 'aac', '-b:a', '256k', '-shortest', out]); if (r.status) throw new Error(r.stderr);
    }
    const cuts = F.cuts.filter((c) => c > A + .05 && c < Z - .05 && !F.offbeat?.includes(c)).map((c) => Math.round((c - A) * 1000) / 1000);
    writeFileSync(`${out}.cuts.json`, JSON.stringify({ seconds: N / fps, cuts }));
    console.log(`${out}: ${(N / fps).toFixed(2)} s, ${N} frames at ${fps} fps, ${Math.round((Date.now() - t0) / 1000)} s to render. Now run film-check on it.`);
  } finally { rmSync(tmp, { recursive: true, force: true, maxRetries: 5 }); }
}

try {
  if (!existsSync(join(dir, 'film.html'))) throw new Error(`${dir} has no film.html — copy the skill's template/ folder there first`);
  web = await serve(dir);
  if (mode === 'audit') process.exitCode = (await audit(await stage())) ? 1 : 0;
  else if (mode === 'still') { if (!list) throw new Error('still needs <out-dir> and times'); mkdirSync(out, { recursive: true }); const ts = list.split(',').map(Number); await frames(ts, (i, img) => writeFileSync(join(out, `${ts[i].toFixed(3).padStart(8, '0')}.jpg`), img)); console.log(`${ts.length} stills in ${out}`); }
  else if (mode === 'sheet') {
    const s = await stage(), F = s.film; await s.close(); const every = Number(opt('--every', .5)), ts = []; for (let t = F.start + every / 2; t < F.end; t += every) ts.push(t); const imgs = []; await frames(ts, (i, img) => { imgs[i] = img; });
    const cols = Math.min(6, ts.length), r = ff(['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-i', '-', '-vf', `scale=${F.stage.w >= F.stage.h ? 400 : 220}:-2,tile=${cols}x${Math.ceil(ts.length / cols)}:padding=6:color=gray`, '-frames:v', '1', '-q:v', '3', out], { input: Buffer.concat(imgs), encoding: 'buffer' }); if (r.status) throw new Error(String(r.stderr));
    console.log(`${out}: ${ts.length} frames, left to right, every ${every} s from ${F.start.toFixed(2)}`);
  } else if (mode === 'film') { if (!out) throw new Error('film needs <out.mp4>'); await render(); } else throw new Error(`unknown command "${mode}" — audit, still, sheet or film`);
} catch (e) { console.error(`film-render: ${e.message}`); process.exitCode = 1; } finally { await Promise.all(open.map((b) => b.close().catch(() => {}))); web?.close(); }
