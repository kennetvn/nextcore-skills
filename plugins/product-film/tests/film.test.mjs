// product-film: the beat map finds what is in a track, the checks catch bad films and stay quiet on good ones.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { createServer } from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const skill = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'product-film'), lib = (f) => import(new URL(`../skills/product-film/scripts/lib/${f}`, import.meta.url));
const { analyze, demoTrack, nearestHit, toWav } = await lib('audio.mjs'), { judge } = await lib('picture.mjs'), { findChrome, launch, serve } = await lib('chrome.mjs');
const run = (tool, args, cwd) => spawnSync(process.execPath, [join(skill, 'scripts', `${tool}.mjs`), ...args], { encoding: 'utf8', cwd });
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a}, expected ${b} ± ${tol}`);

for (const bpm of [84, 120, 128, 150]) test(`beat map: ${bpm} BPM track — tempo, drop, kicks, breath, ending`, () => {
  const d = demoTrack(bpm), m = analyze(d.samples, { length: 18 }), octave = [.5, 1, 2].reduce((b, o) => (Math.abs(m.bpm - bpm * o) < Math.abs(m.bpm - bpm * b) ? o : b), 1);
  near(m.bpm, bpm * octave, bpm * .01, 'bpm'); near(m.drop, d.drop, .05, 'drop');
  const missed = d.kicks.filter((k) => !m.kicks.some((x) => Math.abs(x[0] - k) <= .04)); assert.equal(missed.length, 0, `kicks not found: ${missed}`);
  assert.ok(m.gridFit > .9, `gridFit ${m.gridFit}`); assert.ok(m.breaths.length >= 1, 'the bar without kicks is a breath'); assert.ok(m.endings.length >= 1, 'the last hit is an ending');
  for (const s of m.splices) assert.ok(Math.abs((s.to - s.from) / m.beat - s.beats) * m.beat <= .031, 'a splice is a whole number of beats');
});

test('beat map: follows a tempo that drifts', () => {
  const x = new Float32Array(22050 * 40), kicks = []; let t = 1; while (t < 38) { kicks.push(t); const a = Math.round(t * 22050); for (let i = 0; i < 6000 && a + i < x.length; i++) { const s = i / 22050; x[a + i] += .7 * Math.sin(2 * Math.PI * 55 * s) * Math.exp(-s * 14); } t += .5 + .02 * Math.sin(t / 6); }
  const m = analyze(x), off = kicks.slice(4, -4).filter((k) => !m.beats.some((b) => Math.abs(b - k) <= .05)); assert.ok(off.length <= 2, `${off.length} kicks without a tracked beat`);
  near(nearestHit(m, kicks[20] + .1), kicks[20], .05, 'nearest hit');
});

test('judge: finds cuts, a freeze and strobing; quiet on steady motion', () => {
  const calm = Array(120).fill(1.5), cut = [...calm]; cut[40] = 60; cut[80] = 50; const flat = Array(121).fill(90);
  assert.deepEqual(judge(cut, flat, 60).cuts.map((c) => Math.round(c * 60)), [41, 81]); assert.equal(judge(calm, flat, 60).frozen.length, 0); assert.equal(judge(calm, flat, 60).flashes, 0);
  const ice = [...calm]; ice.fill(0, 30, 75); assert.equal(judge(ice, flat, 60).frozen[0].seconds, .75);
  assert.ok(judge(calm, flat.map((_, i) => (Math.floor(i / 5) % 2 ? 230 : 10)), 60).flashes > 3);
});

test('every tool answers --help', () => { for (const t of ['beat-map', 'ui-extract', 'film-render', 'film-check']) { const r = run(t, ['--help']); assert.equal(r.status, 0, r.stderr); assert.ok(r.stdout.startsWith(`${t} `), r.stdout.slice(0, 60)); } });

let chrome; try { chrome = findChrome(); } catch {}
test('extract + audit: the template film is clean, a broken copy is caught', { skip: !chrome && 'no Chrome on this machine', timeout: 180000 }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'film-test-'));
  try {
    cpSync(join(skill, 'template'), dir, { recursive: true });
    writeFileSync(join(dir, 'beats.json'), JSON.stringify({ music: 'demo.wav', ...analyze(demoTrack(120).samples) }));
    writeFileSync(join(dir, 'demo.json'), '[["Peach tea","Lotus tea"]]');
    const page = readFileSync(join(dir, 'source', 'card.html'), 'utf8'); writeFileSync(join(dir, 'source', 'private.html'), page.replace('Summer menu', 'jane.doe@corp.example'));
    let r = run('ui-extract', ['source/card.html', '--select', '.card', '--out', 'parts/card.html', '--replace', 'demo.json', '--wait', '200'], dir); assert.equal(r.status, 0, r.stderr); assert.doesNotMatch(r.stdout, /looks private/);
    const part = readFileSync(join(dir, 'parts', 'card.html'), 'utf8'); assert.match(part, /data-c="row"/); assert.match(part, /Lotus tea/); assert.doesNotMatch(part, /Peach tea/); assert.match(part, /box-sizing/);
    r = run('ui-extract', ['source/private.html', '--select', '.card', '--out', 'parts/private.html', '--wait', '200'], dir); assert.match(r.stdout, /looks private[\s\S]*email: jane\.doe/);
    r = run('film-render', ['audit', '.'], dir); assert.equal(r.status, 0, r.stdout + r.stderr); assert.match(r.stdout, /audit clean/);
    const m = JSON.parse(readFileSync(join(dir, 'beats.json'), 'utf8')), leave = m.kicks[14][0], land = m.kicks[22][0], src = readFileSync(join(dir, 'scenes.js'), 'utf8');
    writeFileSync(join(dir, 'scenes.js'), src.replace('pulse: .011', `splice: [${leave}, ${land}], pulse: .011`)); r = run('film-render', ['audit', '.'], dir); assert.match(r.stdout, /audit clean/, 'cuts after a splice are still on the beat'); writeFileSync(join(dir, 'scenes.js'), src);
    const s = readFileSync(join(dir, 'scenes.js'), 'utf8');
    writeFileSync(join(dir, 'scenes.js'), s.replace('c3 = on(B(12))', 'c3 = on(B(12)) + .2').replace("'Every store.', { x: 130, y: 550", "'Every store.', { x: 1700, y: 550").replace('until: c4 - .05', 'until: c3 + .4'));
    r = run('film-render', ['audit', '.'], dir); assert.equal(r.status, 1, r.stdout + r.stderr); assert.match(r.stdout, /does not start on a beat/); assert.match(r.stdout, /"Every store\." leaves the safe area/); assert.match(r.stdout, /is up for/);
  } finally { rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); }
});

test('judge: a fade is one change of light, not a flash', () => {
  const diff = Array(120).fill(1.5), ramp = Array.from({ length: 121 }, (_, i) => Math.min(245, i * 27));
  assert.equal(judge(diff, ramp, 60).flashes, 0, 'fade in from black');
  assert.equal(judge(diff, ramp.map((v) => 245 - v), 60).flashes, 0, 'fade out');
  assert.ok(judge(diff, ramp.map((_, i) => (Math.floor(i / 4) % 2 ? 230 : 10)), 60).flashes > 3, 'strobing is still caught');
});

test('beat map: the drop can be another arrival than the first', () => {
  const d = demoTrack(120), m = analyze(d.samples), want = d.drop + 8, other = analyze(d.samples, { drop: want + .03 });
  near(other.drop, want, .05, 'chosen drop'); near(other.start, other.drop - 4 * other.beat, .01, 'start follows the drop'); assert.ok(m.drop < other.drop);
  assert.throws(() => analyze(d.samples, { drop: 500 }), /no kick or beat/);
  const dir = mkdtempSync(join(tmpdir(), 'film-drop-'));
  try { const r = run('beat-map', ['demo.wav', '--demo', '120', '--drop', String(want)], dir); assert.equal(r.status, 0, r.stderr); near(JSON.parse(readFileSync(join(dir, 'beats.json'), 'utf8')).drop, want, .05, '--drop'); }
  finally { rmSync(dir, { recursive: true, force: true }); }
});

// spawnSync would freeze the test's own web server, so a tool that fetches from it runs async
const runAsync = (tool, args, cwd, env) => new Promise((done) => {
  const p = spawn(process.execPath, [join(skill, 'scripts', `${tool}.mjs`), ...args], { cwd, env: { ...process.env, ...env } }); let stdout = '', stderr = '';
  p.stdout.on('data', (d) => { stdout += d; }); p.stderr.on('data', (d) => { stderr += d; }); p.on('close', (status) => done({ status, stdout, stderr }));
});
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpH5wAAAABJRU5ErkJggg==', 'base64');
const FIXTURE = `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;border-width:0;border-style:solid}body{margin:20px;font:16px Arial,sans-serif}
.card{width:420px}h1{margin:0;font-size:40px;line-height:1.05}h1 span{display:block}
.hidden{display:none}.petal{fill:rgb(255,200,0)}</style>
<svg style="position:absolute;width:0;height:0"><defs><symbol id="sun" viewBox="0 0 10 10"><path class="petal" d="M0 0h10v10H0z"/></symbol><symbol id="other" viewBox="0 0 10 10"><path d="M1 1h2v2H1z"/></symbol></defs></svg>
<section class="card"><h1>Up to the hills <span>in bloom</span></h1>
<p class="br">Six guests<br>from 960</p>
<details><summary>More</summary><p>SECRET-CLOSED-TEXT</p></details>
<select><option>Anywhere</option><option selected>Two guests</option><option>Nine guests</option></select>
<input type="range" min="0" max="10" value="7"><input type="checkbox" checked>
<svg width="40" height="40"><use href="#sun"/><use class="hidden" href="#other"/></svg>
<img width="40" height="40" src="/_next/image?url=%2Fphoto.webp&w=64&q=75"><img width="40" height="40" src="/_next/image?url=%2Fmissing.webp&w=64&q=75">
</section><aside class="second">Second part</aside>`;

test('extract: proxy images, borders, line breaks, closed details, form controls, sprites, several parts in one run', { skip: !chrome && 'no Chrome on this machine', timeout: 180000 }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'film-extract-'));
  const srv = createServer((q, r) => {
    if (q.url.startsWith('/_next/image')) { if (q.url.includes('missing') || !q.url.includes('w=64')) { r.writeHead(400, { 'content-type': 'text/plain' }); return r.end('"w" parameter (width) is required'); } r.writeHead(200, { 'content-type': 'image/png' }); return r.end(PNG); }
    r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(FIXTURE);
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  let b;
  try {
    writeFileSync(join(dir, 'parts.json'), JSON.stringify([{ select: '.card', out: 'parts/card.html' }, { select: '.second', out: 'parts/second.html' }, { select: 'p', all: true, out: 'parts/paragraphs.html' }]));
    writeFileSync(join(dir, 'before.js'), "document.querySelector('.second').textContent = 'Changed before'");
    const r = await runAsync('ui-extract', [`http://127.0.0.1:${srv.address().port}/`, '--parts', 'parts.json', '--before-file', 'before.js', '--wait', '300'], dir);
    assert.equal(r.status, 0, r.stderr); assert.match(readFileSync(join(dir, 'parts', 'second.html'), 'utf8'), /Changed before/);
    assert.match(r.stdout, /image kept as a link \(HTTP 400/);
    assert.doesNotMatch(readFileSync(join(dir, 'parts', 'paragraphs.html'), 'utf8'), /SECRET-CLOSED-TEXT/, 'a match inside closed details is not taken');
    const part = readFileSync(join(dir, 'parts', 'card.html'), 'utf8');
    assert.match(part, /src="data:image\/png;base64,/); assert.doesNotMatch(part, /data:undefined|data:text/); assert.doesNotMatch(part, /SECRET-CLOSED-TEXT/);
    writeFileSync(join(dir, 'view.html'), `<!doctype html><meta charset="utf-8">${part}`);
    b = await launch(); const p = await b.page(); await p.goto(pathToFileURL(join(dir, 'view.html')).href);
    const v = await p.evaluate(`(() => {
      const lines = (e) => { const g = document.createRange(), t = document.createTreeWalker(e, 4), ys = []; while (t.nextNode()) { if (!t.currentNode.data.trim()) continue; g.selectNodeContents(t.currentNode); for (const q of g.getClientRects()) ys.push(Math.round(q.top)); } return new Set(ys).size; };
      const boxes = [...document.querySelectorAll('[data-w] div:not([data-c~="input"])')];
      return { border: Math.max(...boxes.map((e) => parseFloat(getComputedStyle(e).borderTopWidth) || 0)), title: lines(document.querySelector('[data-c="card"] > *')), br: lines(document.querySelector('[data-c="br"]')), text: document.body.innerText,
        paths: [...document.querySelectorAll('svg path')].map((e) => getComputedStyle(e).fill) };
    })()`);
    assert.equal(v.border, 0, 'no border grows out of border-style: solid');
    assert.equal(v.title, 2, 'a two-line title stays two lines'); assert.equal(v.br, 2, '<br> survives');
    assert.match(v.text, /Two guests/); assert.doesNotMatch(v.text, /Anywhere|Nine guests|\bon\b/);
    assert.deepEqual(v.paths, ['rgb(255, 200, 0)'], 'only the shown sprite symbol, with its class colour');
    assert.match(part, /data-c="range-fill" style="[^"]*width:\s*70%/);
  } finally { await b?.close(); srv.close(); rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); }
});

const hasFfmpeg = !spawnSync('ffmpeg', ['-version']).error && !spawnSync('ffprobe', ['-version']).error;

test('film-check: judges the cuts film-render listed, even between two dark scenes', { skip: !hasFfmpeg && 'no ffmpeg on this machine', timeout: 180000 }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'film-cuts-'));
  try {
    writeFileSync(join(dir, 'a.wav'), toWav(demoTrack(120).samples.subarray(0, 22050 * 8)));
    // seven dark scenes of one second each: every cut is on a beat at 120 BPM, and none is different enough to be seen as a cut
    const colours = ['0x101010', '0x181818', '0x101010', '0x181818', '0x101010', '0x181818', '0x101010'];
    const make = spawnSync('ffmpeg', ['-v', 'error', '-y', ...colours.flatMap((c) => ['-f', 'lavfi', '-i', `color=c=${c}:s=320x180:r=30:d=1`]), '-i', 'a.wav', '-filter_complex', `${colours.map((_, i) => `[${i}:v]`).join('')}concat=n=7:v=1[v]`, '-map', '[v]', '-map', '7:a', '-shortest', '-pix_fmt', 'yuv420p', 'f.mp4'], { cwd: dir, encoding: 'utf8' });
    assert.equal(make.status, 0, make.stderr);
    const check = () => JSON.parse(run('film-check', ['f.mp4', '--json'], dir).stdout), offBeat = (r) => r.problems.find((x) => /land on a beat/.test(x));
    assert.equal(check().sceneCuts, undefined);
    writeFileSync(join(dir, 'f.mp4.cuts.json'), JSON.stringify({ seconds: 7, cuts: [1, 2, 3, 4, 5, 6] }));
    let r = check(); assert.equal(r.sceneCuts.length, 6); assert.equal(r.onBeat, 6); assert.equal(offBeat(r), undefined);
    writeFileSync(join(dir, 'f.mp4.cuts.json'), JSON.stringify({ seconds: 7, cuts: [1.2, 2.2, 3.2, 4.2, 5.2, 6] }));
    r = check(); assert.match(offBeat(r) || '', /only 1 of 6 cuts land on a beat/);
    writeFileSync(join(dir, 'f.mp4.cuts.json'), JSON.stringify({ seconds: 30, cuts: [1.2, 2.2, 3.2, 4.2] }));
    r = check(); assert.equal(r.sceneCuts, undefined, 'a list made for another render is not believed');
  } finally { rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); }
});

test('film-render: writes the cut list beside the film and sweeps the folder of a render that was killed', { skip: (!hasFfmpeg || !chrome) && 'needs ffmpeg and Chrome', timeout: 300000 }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'film-render-'));
  try {
    cpSync(join(skill, 'template'), dir, { recursive: true });
    const d = demoTrack(120), m = analyze(d.samples); writeFileSync(join(dir, 'demo.wav'), toWav(d.samples)); writeFileSync(join(dir, 'beats.json'), JSON.stringify({ music: 'demo.wav', ...m }));
    let r = run('ui-extract', ['source/card.html', '--select', '.card', '--out', 'parts/card.html', '--wait', '200'], dir); assert.equal(r.status, 0, r.stderr);
    const tmp = join(dir, 'tmp'), dead = spawnSync(process.execPath, ['-e', '']).pid; mkdirSync(join(tmp, `film-render-${dead}-old`), { recursive: true }); mkdirSync(join(tmp, `film-render-${process.pid}-live`), { recursive: true });
    r = await runAsync('film-render', ['film', '.', 'out.mp4', '--draft', '--workers', '1', '--from', String(m.drop - .5), '--to', String(m.drop + .5)], dir, { FILM_TMP: tmp });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const list = JSON.parse(readFileSync(join(dir, 'out.mp4.cuts.json'), 'utf8')); assert.equal(list.cuts.length, 1); near(list.cuts[0], .5, .06, 'the cut on the drop, in film time'); near(list.seconds, 1, .05, 'seconds');
    assert.ok(!existsSync(join(tmp, `film-render-${dead}-old`)), 'the dead render is swept'); assert.ok(existsSync(join(tmp, `film-render-${process.pid}-live`)), 'a live render is left alone');
  } finally { rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); }
});

test('film-render: a second render reuses the parts that look the same and renders the one that changed', { skip: (!hasFfmpeg || !chrome) && 'needs ffmpeg and Chrome', timeout: 300000 }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'film-parts-'));
  try {
    cpSync(join(skill, 'template'), dir, { recursive: true });
    const d = demoTrack(120), m = analyze(d.samples); writeFileSync(join(dir, 'demo.wav'), toWav(d.samples)); writeFileSync(join(dir, 'beats.json'), JSON.stringify({ music: 'demo.wav', ...m }));
    let r = run('ui-extract', ['source/card.html', '--select', '.card', '--out', 'parts/card.html', '--wait', '200'], dir); assert.equal(r.status, 0, r.stderr);
    const film = (...more) => runAsync('film-render', ['film', '.', 'out.mp4', '--draft', '--fps', '10', '--workers', '1', '--from', String(m.drop - 2), '--to', String(m.drop + 2), ...more], dir);
    r = await film(); assert.equal(r.status, 0, r.stdout + r.stderr); assert.doesNotMatch(r.stdout, /unchanged/);
    r = await film(); assert.equal(r.status, 0, r.stdout + r.stderr); assert.match(r.stdout, /2 of 2 parts unchanged/);
    const page = join(dir, 'film.html'); writeFileSync(page, readFileSync(page, 'utf8').replace('</head>', '<style>* { color: rgb(255, 0, 0) !important; }</style></head>'));
    r = await film(); assert.equal(r.status, 0, r.stdout + r.stderr); assert.doesNotMatch(r.stdout, /2 of 2 parts unchanged/, 'a changed picture is rendered again');
    r = await film('--no-cache'); assert.equal(r.status, 0, r.stdout + r.stderr); assert.doesNotMatch(r.stdout, /unchanged/);
  } finally { rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); }
});

test('engine: dust takes its colour from --film-dust, so it shows on a light stage', { skip: !chrome && 'no Chrome on this machine', timeout: 120000 }, async () => {
  const web = await serve(join(skill, 'template')); let b;
  try {
    b = await launch(); const p = await b.page(); await p.goto(`${web.url}/source/card.html`);
    const rgb = await p.evaluate(`import('/engine.js').then((m) => { const d = document.createElement('div'); d.style.setProperty('--film-dust', 'rgb(255, 0, 0)'); document.body.append(d); m.dust(d, 1)(0); const x = d.querySelector('canvas').getContext('2d').getImageData(0, 0, 1920, 1080).data; let best = 3; for (let i = 3; i < x.length; i += 4) if (x[i] > x[best]) best = i; return [x[best - 3], x[best - 2], x[best - 1]]; })`);
    assert.ok(rgb[0] > 240 && rgb[1] < 20 && rgb[2] < 20, `dust is ${rgb}`);
  } finally { await b?.close(); web.close(); }
});
