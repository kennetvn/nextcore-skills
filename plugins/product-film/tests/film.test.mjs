// product-film: the beat map finds what is in a track, the checks catch bad films and stay quiet on good ones.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const skill = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'product-film'), lib = (f) => import(new URL(`../skills/product-film/scripts/lib/${f}`, import.meta.url));
const { analyze, demoTrack, nearestHit } = await lib('audio.mjs'), { judge } = await lib('picture.mjs'), { findChrome } = await lib('chrome.mjs');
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
