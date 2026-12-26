#!/usr/bin/env node
// beat-map — read any music file and write the times a film can cut on. Needs ffmpeg on PATH to decode; nothing else.
//
//   beat-map <music.mp3> [--out beats.json] [--length 60] [--lead 4] [--bar 4] [--drop seconds] [--json]
//   beat-map demo.wav --demo 120        write a plain 30 s test track at 120 BPM, then map it (no music at hand yet)
//
// --out     where to write the map (default: beats.json next to where you run it)
// --length  target film length in seconds; adds `splices`: where to jump to a real ending without breaking the pulse
// --lead    beats kept before the drop (default 4) — `start` is drop minus this many beats
// --bar     beats per bar (default 4)
// --drop    the entry the film is built on, in seconds (default: the first arrival); it snaps to the kick or beat there
// --json    print the whole map instead of the summary
//
// The map: bpm, beat, beats [every tracked beat], gridFit (share of strong kicks on them), downbeat, drop, arrivals, start, kicks [[seconds, strength 0-1]], sections (quiet / groove / full),
// breaths (no kick for 1.6+ beats), endings (a hit after which the music falls away), splices.
// Times are seconds of the ORIGINAL track; the film engine and the renderer use the same clock.

import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { cli } from './lib/chrome.mjs';
import { analyze, decode, demoTrack, toWav } from './lib/audio.mjs';

const { opt, has, rest } = cli(import.meta.url, readFileSync);
try {
  const file = rest[0], demo = opt('--demo') && demoTrack(Number(opt('--demo'))).samples; if (demo) writeFileSync(file, toWav(demo));
  const m = { music: basename(file), ...analyze(demo || decode(file), { length: Number(opt('--length', 0)) || undefined, leadBeats: Number(opt('--lead', 4)), beatsPerBar: Number(opt('--bar', 4)), drop: opt('--drop') === undefined ? undefined : Number(opt('--drop')) }) }, out = opt('--out', 'beats.json');
  writeFileSync(out, JSON.stringify(m));
  if (has('--json')) console.log(JSON.stringify(m, null, 1));
  else {
    console.log(`${m.music}: ${m.duration} s · ${m.bpm} BPM · beat ${m.beat} s · ${Math.round(m.gridFit * 100)} % of strong kicks on the beats · ${m.kicks.length} kicks → ${out}`);
    console.log(`drop ${m.drop} · start the film at ${m.start} · low end arrives at ${m.arrivals.join('  ') || '—'}`);
    console.log('sections:'); for (const s of m.sections) console.log(`  ${String(s.from).padStart(7)} → ${String(s.to).padStart(7)}  ${s.kind.padEnd(6)} ${String(s.bars).padStart(2)} bars  ${s.level} dB`);
    console.log(`breaths: ${m.breaths.filter((b) => b.from > m.start).slice(0, 12).map((b) => `${b.from}–${b.to}`).join('  ') || 'none'}`);
    console.log(`endings: ${m.endings.map((e) => `${e.at} (${e.fall} dB)`).join('  ') || 'none — fade the last bar yourself'}`);
    if (m.splices) console.log(m.splices.length ? `splices:\n${m.splices.map((s) => `  leave ${s.from} → land ${s.to}  (${s.beats} beats${s.wholeBar ? ', whole bars' : ''}, off by ${s.offBy} ms)  film ${s.length} s`).join('\n')}` : 'splices: none on the beat — end on a kick and fade, or change --length');
    console.log('Listen before you trust it: the numbers cannot tell you which section carries the mood.');
  }
} catch (e) { console.error(`beat-map: ${e.message}`); process.exit(1); }
