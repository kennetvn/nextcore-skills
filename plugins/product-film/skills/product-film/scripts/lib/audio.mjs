// Beat analysis in plain JavaScript: kicks, tempo grid, sections, drop, endings, splices. No dependencies; ffmpeg only decodes.
import { spawnSync } from 'node:child_process';

export const SR = 22050;
const HOP = 110; // 5 ms

export function decode(file, { from = 0, to } = {}) {
  const a = ['-v', 'error', ...(from ? ['-ss', String(from)] : []), ...(to ? ['-t', String(to - from)] : []), '-i', file, '-vn', '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'];
  const r = spawnSync('ffmpeg', a, { maxBuffer: 1 << 30 });
  if (r.error?.code === 'ENOENT') throw new Error('ffmpeg not found on PATH — install it first (https://ffmpeg.org/download.html)');
  if (r.status) throw new Error(`ffmpeg could not decode ${file}: ${r.stderr}`);
  return new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 2);
}

// a plain synthetic track (quiet intro, drop, a one-bar breath, ending hit): for trying the template and for tests; free to publish
export function demoTrack(bpm = 120, seconds = 30, drop = 4) {
  const x = new Float32Array(Math.round(seconds * SR)), beat = 60 / bpm, d0 = Math.round(drop / beat) * beat, end = d0 + Math.floor((seconds - d0 - 4) / beat / 4) * 4 * beat, kicks = [];
  const add = (t, len, f) => { const a = Math.round(t * SR); for (let i = 0; i < len * SR && a + i < x.length; i++) x[a + i] += f(i / SR); };
  for (let k = 0; k * beat < seconds; k++) {
    const t = k * beat, n = Math.round((t - d0) / beat), breath = n >= 12 && n < 16; if (t > end + .01) break;
    add(t, .03, (s) => .05 * Math.sin(s * 40000 + 900 * Math.sin(s * 9000)) * Math.exp(-s * 160)); // tick
    if (t < d0 - .01 || breath) { add(t, beat, (s) => .03 * Math.sin(2 * Math.PI * 330 * s) * Math.exp(-s * 4)); continue; }
    kicks.push(t); add(t, .3, (s) => .75 * Math.sin(2 * Math.PI * (48 * s + 9 * (1 - Math.exp(-s * 26)))) * Math.exp(-s * 13)); add(t, beat, (s) => .06 * (Math.sin(2 * Math.PI * 220 * s) + Math.sin(2 * Math.PI * 277 * s)) * Math.exp(-s * 3));
  }
  return { samples: x, kicks, drop: d0, beat, end };
}
export function toWav(x) { const b = Buffer.alloc(44 + x.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40); for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32000), 44 + i * 2); return b; }

function lowpass(x, f) { // zero-phase 2nd-order Butterworth, run forward then backward so a kick keeps its exact time
  const w = Math.tan((Math.PI * f) / SR), n = 1 / (1 + Math.SQRT2 * w + w * w), b0 = w * w * n, a1 = 2 * (w * w - 1) * n, a2 = (1 - Math.SQRT2 * w + w * w) * n;
  const pass = (s) => {
    const y = new Float32Array(s.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < s.length; i++) { const v = b0 * (s[i] + 2 * x1 + x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = s[i]; y2 = y1; y1 = v; y[i] = v; }
    return y;
  };
  return pass(pass(x).reverse()).reverse();
}

const envelope = (y) => {
  const e = new Float32Array(Math.max(0, Math.floor((y.length - 441) / HOP)));
  for (let i = 0; i < e.length; i++) { let s = 0; for (let k = i * HOP; k < i * HOP + 441; k++) s += y[k] * y[k]; e[i] = Math.sqrt(s / 441); }
  return e;
};
const quantile = (a, q) => { const s = Float32Array.from(a).sort(); return s[Math.min(s.length - 1, Math.floor(q * s.length))] || 0; };
const r3 = (v) => Math.round(v * 1000) / 1000;
const db = (v) => 20 * Math.log10(v + 1e-9);

export function analyze(x, { length, drop: wantDrop, beatsPerBar = 4, leadBeats = 4 } = {}) {
  const FPS = SR / HOP, at = (i) => (i * HOP + 220) / SR;
  const low = envelope(lowpass(x, 130)), all = envelope(x), ref = (quantile(low, .95) || 1e-6);
  const on = new Float32Array(low.length);
  for (let i = 1; i < low.length; i++) on[i] = Math.max(0, Math.log1p((12 * low[i]) / ref) - Math.log1p((12 * low[i - 1]) / ref));

  // kicks: strongest rises of the low band, at least 180 ms apart
  const thr = Math.max(quantile(on, .97), 1e-4), gap = Math.round(.18 * FPS), top = Math.max(...on) || 1, peaks = [];
  for (let i = 1; i < on.length - 1; i++) if (on[i] >= thr && on[i] >= on[i - 1] && on[i] > on[i + 1]) peaks.push(i);
  const kept = [];
  for (const i of [...peaks].sort((a, b) => on[b] - on[a])) if (!kept.some((k) => Math.abs(k - i) < gap)) kept.push(i);
  const kicks = kept.sort((a, b) => a - b).map((i) => [r3(at(i)), Math.round((on[i] / top) * 100) / 100]).filter((k) => k[1] >= .12);

  // tempo: autocorrelation picks the octave, a comb over the whole track refines period and phase
  const mean = on.reduce((s, v) => s + v, 0) / (on.length || 1); let best = 0, lag0 = Math.round(FPS * .5);
  for (let lag = Math.round((FPS * 60) / 185); lag <= Math.round((FPS * 60) / 62); lag++) {
    let s = 0; for (let i = lag; i < on.length; i++) s += (on[i] - mean) * (on[i - lag] - mean);
    const bpm = (60 * FPS) / lag, w = Math.exp(-.5 * (Math.log2(bpm / 118) / .75) ** 2); if (s * w > best) { best = s * w; lag0 = lag; }
  }
  const comb = (T, ph) => { let s = 0, n = 0; for (let k = ph; k < on.length - 2; k += T) { const i = k | 0, f = k - i; s += on[i] * (1 - f) + on[i + 1] * f; n++; } return n ? s / n : 0; };
  let T = lag0, ph = 0, sc = -1;
  for (const [span, steps] of [[.02, 80], [.0012, 60]]) { const c = T; for (let j = -steps; j <= steps; j++) { const TT = c * (1 + (span * j) / steps); for (let q = 0; q < TT; q += 1) { const s = comb(TT, q); if (s > sc) { sc = s; T = TT; ph = q; } } } }
  const beat = T / FPS, phase = at(0) + ph / FPS, bar = beat * beatsPerBar;

  // beat tracking (dynamic programming): follows a tempo that drifts, where one fixed grid would slide off the music
  const wide = new Float32Array(low.length), refA = quantile(all, .95) || 1e-6; for (let i = 1; i < low.length; i++) wide[i] = Math.max(0, Math.log1p((12 * all[i]) / refA) - Math.log1p((12 * all[i - 1]) / refA));
  const sd = (a) => { const m = a.reduce((x, v) => x + v, 0) / (a.length || 1); return Math.sqrt(a.reduce((x, v) => x + (v - m) ** 2, 0) / (a.length || 1)) || 1; }, so = sd(on), sw = sd(wide);
  const hit = new Float32Array(low.length); for (let i = 2; i < low.length - 2; i++) hit[i] = Math.max(on[i - 1], on[i], on[i + 1]) / so + .6 * Math.max(wide[i - 1], wide[i], wide[i + 1]) / sw;
  const cum = new Float64Array(low.length), prev = new Int32Array(low.length).fill(-1), lo = Math.round(T * .6), hi = Math.round(T * 1.6);
  for (let i = 0; i < low.length; i++) { let b = 0, p = -1; for (let l = lo; l <= hi && l <= i; l++) { const v = cum[i - l] - 90 * Math.log(l / T) ** 2; if (v > b) { b = v; p = i - l; } } cum[i] = hit[i] + b; prev[i] = p; }
  let e0 = Math.max(0, low.length - 1); for (let i = Math.max(0, low.length - Math.round(T * 1.5)); i < low.length; i++) if (cum[i] > cum[e0]) e0 = i;
  const beats = []; for (let i = e0; i >= 0; i = prev[i]) beats.push(r3(at(i))); beats.reverse();
  // share of strong kicks sitting on a tracked beat or halfway between two (chance level is about 0.3)
  const strong = kicks.filter((k) => k[1] >= .35), onGrid = (t) => { let k = 0; while (k < beats.length - 1 && beats[k + 1] <= t) k++; const a = beats[k] ?? 0, b = beats[k + 1] ?? a + beat; return Math.min(Math.abs(t - a), Math.abs(t - b), Math.abs(t - (a + b) / 2)) <= .04; }, fit = strong.filter((k) => onGrid(k[0])).length / (strong.length || 1);

  // which beat is the "one": the offset where kicks are strongest
  const near = (t, tol = .07) => { let b = null; for (const k of kicks) if (Math.abs(k[0] - t) <= tol && (!b || k[1] > b[1])) b = k; return b; };
  const dur = x.length / SR; let one = 0, os = -1;
  for (let k = 0; k < beatsPerBar; k++) { let s = 0; for (let t = phase + k * beat; t < dur; t += bar) s += near(t)?.[1] || 0; if (s > os) { os = s; one = k; } }
  const down = phase + one * beat;

  // sections: two-bar windows, level of the low band and of the whole mix against the loud part of the track
  const lvl = (e, a, b) => { let s = 0, n = 0; for (let i = Math.max(0, Math.floor(a * FPS)); i < Math.min(e.length, Math.floor(b * FPS)); i++) { s += e[i] * e[i]; n++; } return Math.sqrt(s / (n || 1)); };
  const bars = []; for (let t = down - Math.floor(down / bar) * bar - (down % bar ? bar : 0); t < dur; t += bar) { const a = Math.max(0, t), b = Math.min(dur, t + bar); if (b - a > bar * .3) bars.push({ a, b, low: lvl(low, a, b), all: lvl(all, a, b) }); }
  const RL = quantile(bars.map((b) => b.low), .85) || 1e-6, RA = quantile(bars.map((b) => b.all), .85) || 1e-6;
  for (const b of bars) { b.dl = db(b.low / RL); b.da = db(b.all / RA); b.k = b.dl < -14 || b.da < -16 ? 'quiet' : b.dl < -5 || b.da < -6 ? 'groove' : 'full'; }
  const sections = []; for (const b of bars) { const l = sections.at(-1); if (l && l.kind === b.k) { l.to = r3(b.b); l.n++; l.s += b.da; } else sections.push({ from: r3(b.a), to: r3(b.b), kind: b.k, n: 1, s: b.da }); }
  for (const s of sections) { s.bars = s.n; s.level = Math.round((s.s / s.n) * 10) / 10; delete s.n; delete s.s; }

  // arrivals: bars where the low end comes in at least 6 dB over the bar before and holds for the next one; the first is the drop
  const arrivals = [];
  for (let i = 1; i < bars.length - 1; i++) { if (bars[i].dl < -11 || bars[i + 1].dl < -11 || Math.max(bars[i].dl, bars[i + 1].dl) - bars[i - 1].dl < 6) continue; const k = kicks.find((q) => q[0] >= bars[i].a - .1 && q[0] < bars[i].b && q[1] >= .4); if (k && !(k[0] - arrivals.at(-1) < bar * 2)) arrivals.push(k[0]); }
  let drop = arrivals[0] ?? kicks.find((k) => k[1] >= .35)?.[0] ?? r3(down);
  if (wantDrop !== undefined) { // the person picked another entry than the first one
    const hit = nearestHit({ kicks, beats }, wantDrop); if (!(Math.abs(hit - wantDrop) <= .5)) throw new Error(`no kick or beat near ${wantDrop} s — pick one of the arrivals: ${arrivals.join(', ') || 'none found'}`);
    drop = hit;
  }

  // breaths: kicks stop for more than 1.6 beats inside the music — the places a caption can stand alone
  const breaths = []; for (let i = 1; i < kicks.length; i++) { const g = kicks[i][0] - kicks[i - 1][0]; if (g > beat * 1.6) breaths.push({ from: kicks[i - 1][0], to: kicks[i][0], beats: Math.round((g / beat) * 10) / 10 }); }

  // endings: a strong hit after which the music falls away for about four seconds — where the end card can land
  const endings = [];
  for (const [t, s] of kicks) { if (s < .3 || t < drop + 6) continue; const h = lvl(all, t, t + beat), a = lvl(all, t + 1.6, t + 4.4), left = dur - t; if (left < 1.5) continue; const fall = db(a / (h + 1e-9)); if (fall < -5) endings.push({ at: t, strength: s, fall: Math.round(fall * 10) / 10 }); }
  endings.sort((a, b) => a.fall - b.fall);

  const start = r3(Math.max(0, drop - leadBeats * beat)), out = { duration: r3(dur), bpm: Math.round((60 / beat) * 100) / 100, beat: Math.round(beat * 1e5) / 1e5, phase: r3(phase), downbeat: r3(down), beatsPerBar, gridFit: Math.round(fit * 100) / 100, drop: r3(drop), arrivals, start, beats, kicks, sections, breaths, endings: endings.slice(0, 8) };

  // splices for a target length: leave on a kick, land on an ending a whole number of beats later, so the pulse never stumbles
  if (length) {
    const tail = 4.5, want = start + length - tail, c = [];
    for (const [f, s] of kicks) { if (s < .3 || Math.abs(f - want) > Math.max(6, length * .12)) continue; for (const e of endings.slice(0, 8)) { if (e.at < f) continue; const n = (e.at - f) / beat, off = Math.abs(n - Math.round(n)) * beat; if (off > .03) continue; const wholeBar = Math.round(n) % beatsPerBar === 0; c.push({ from: f, to: e.at, beats: Math.round(n), offBy: Math.round(off * 1000), wholeBar, fall: e.fall, length: r3(f - start + tail), score: Math.abs(f - want) * .35 + off * 40 + (wholeBar ? 0 : 3) + e.fall * .25 }); } }
    out.splices = c.sort((a, b) => a.score - b.score).slice(0, 6).map(({ score, ...k }) => k);
  }
  return out;
}

// nearest moment a cut may land on: a kick or a tracked beat
export const nearestHit = (m, t) => { const k = m.kicks.reduce((b, x) => (Math.abs(x[0] - t) < Math.abs(b - t) ? x[0] : b), Infinity), g = m.beats.reduce((b, x) => (Math.abs(x - t) < Math.abs(b - t) ? x : b), Infinity); return Math.abs(k - t) <= Math.abs(g - t) ? k : g; };
