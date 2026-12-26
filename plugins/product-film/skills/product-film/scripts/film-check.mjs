#!/usr/bin/env node
// film-check — measure a finished film: format, loudness, frozen picture, cuts against its own kicks, flash safety. Needs ffmpeg + ffprobe.
//
//   film-check <film.mp4> [--json] [--lufs -14] [--cuts list.json]
//
// Scene cuts come from <film.mp4>.cuts.json, written by film-render. Without it (or when it was written for another length)
// the cuts are guessed from the picture, which misses a cut between two dark scenes and can count a fast exit as one.
//
// Fails (exit 1) on: no sound, loudness more than 1 LU from the target, true peak above -1 dBFS, a picture frozen for more
// than 0.5 s before the last 3 seconds, fewer than 80 % of the cuts within 80 ms of a kick or beat, more than 3 full-screen
// flashes in one second (photosensitive viewers). It cannot hear: ask a person to listen to the start, any splice and the end.

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { cli } from './lib/chrome.mjs';
import { analyze, decode, nearestHit } from './lib/audio.mjs';
import { judge } from './lib/picture.mjs';

const { opt, has, rest } = cli(import.meta.url, readFileSync);

try {
  const f = rest[0], P = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate,nb_frames,duration', '-of', 'json', f], { encoding: 'utf8' }); if (P.error) throw new Error('ffprobe not found on PATH'); if (P.status) throw new Error(P.stderr);
  const st = JSON.parse(P.stdout).streams, v = st.find((s) => s.codec_type === 'video'), a = st.find((s) => s.codec_type === 'audio'), [n, d] = v.r_frame_rate.split('/').map(Number), fps = n / d, W = 160, H = 90;
  const raw = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-vf', `scale=${W}:${H}:flags=area,format=gray`, '-f', 'rawvideo', '-'], { maxBuffer: 1 << 30 }).stdout, F = Math.floor(raw.length / (W * H)), diff = [], mean = [];
  for (let i = 0; i < F; i++) { let s = 0, q = 0; const o = i * W * H, z = i + 1 < F; for (let k = 0; k < W * H; k++) { s += raw[o + k]; if (z) q += Math.abs(raw[o + k] - raw[o + k + W * H]); } mean.push(s / (W * H)); if (z) diff.push(q / (W * H)); }
  const r = { size: `${v.width}×${v.height}`, fps, frames: F, seconds: Math.round((F / fps) * 100) / 100, ...judge(diff, mean, fps) }, bad = [], target = Number(opt('--lufs', -14));
  if (!a) bad.push('no sound'); else {
    const e = spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 }).stderr; r.lufs = Number(e.match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:)/)?.[1]); r.peak = Number(e.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1]);
    if (!(Math.abs(r.lufs - target) <= 1)) bad.push(`loudness ${r.lufs} LUFS, target ${target}`); if (r.peak > -1) bad.push(`true peak ${r.peak} dBFS, keep it under -1`);
    const m = analyze(decode(f)), listFile = opt('--cuts', `${f}.cuts.json`);
    if (existsSync(listFile)) { const l = JSON.parse(readFileSync(listFile, 'utf8')); if (Math.abs(l.seconds - r.seconds) <= .1) r.sceneCuts = l.cuts; else r.note = `${listFile} was written for a ${l.seconds} s film, not this one: cuts guessed from the picture`; }
    const judged = r.sceneCuts ?? r.cuts; r.offsets = judged.map((t) => ({ at: Math.round(t * 100) / 100, ms: Math.round((t - nearestHit(m, t)) * 1000) })); r.onBeat = r.offsets.filter((o) => Math.abs(o.ms) <= 80).length;
    if (judged.length > 3 && r.onBeat / judged.length < .8) bad.push(`only ${r.onBeat} of ${judged.length} cuts land on a beat`);
  }
  const ice = r.frozen.filter((x) => x.seconds > .5 && x.at + x.seconds < r.seconds - 3); if (ice.length) bad.push(`picture frozen: ${ice.map((x) => `${x.at.toFixed(2)} s for ${x.seconds.toFixed(2)} s`).join(', ')}`);
  if (r.flashes > 3) bad.push(`${r.flashes} full-screen flashes within one second — 3 is the safety limit`);
  if (has('--json')) console.log(JSON.stringify({ ...r, problems: bad }, null, 1)); else {
    console.log(`${r.size} · ${r.fps} fps · ${r.frames} frames · ${r.seconds} s${a ? ` · ${r.lufs} LUFS · peak ${r.peak} dBFS` : ''}`);
    if (r.note) console.log(r.note);
    console.log(`${r.sceneCuts ? `scene cuts: ${r.sceneCuts.length} (from film-render's list, ${r.cuts.length} visible in the picture)` : `visible cuts: ${r.cuts.length}`}${r.offsets ? `, ${r.onBeat} within 80 ms of a beat · ${r.offsets.map((o) => `${o.at}s ${o.ms > 0 ? '+' : ''}${o.ms}`).join('  ')}` : ''}`);
    console.log(`frozen ≥ 0.25 s: ${r.frozen.map((x) => `${x.at.toFixed(2)} (${x.seconds.toFixed(2)} s)`).join(', ') || 'none'} · flashes per second at worst: ${r.flashes}`);
    console.log(bad.length ? bad.map((x) => `✗ ${x}`).join('\n') : 'ok — not heard by anyone yet: have a person listen to the start, any splice and the end');
  }
  if (bad.length) process.exitCode = 1;
} catch (e) { console.error(`film-check: ${e.message}`); process.exitCode = 1; }
