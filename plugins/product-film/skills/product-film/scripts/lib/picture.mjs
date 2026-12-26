// Reads a film as numbers: hard cuts, frozen stretches, full-screen flashes.
export function judge(diff, mean, fps) { // diff[i] = mean change between frame i and i+1 (0–255), mean[i] = mean luma of frame i
  const cuts = [], frozen = [], flips = []; let run = 0;
  for (let i = 0; i <= diff.length; i++) { if (i < diff.length && diff[i] < .015) run++; else { if (run / fps >= .25) frozen.push({ at: (i - run) / fps, seconds: run / fps }); run = 0; } }
  for (let i = 0; i < diff.length; i++) {
    const near = [...diff.slice(Math.max(0, i - 5), i), ...diff.slice(i + 1, i + 6)].sort((a, b) => a - b), m = near[near.length >> 1] || 0;
    if (diff[i] > 12 && diff[i] > 3.2 * (m + .3) && !(cuts.length && i + 1 - cuts.at(-1) < fps * .1)) cuts.push(i + 1);
    if (Math.abs(mean[i + 1] - mean[i]) > 25) flips.push({ at: (i + 1) / fps, up: mean[i + 1] > mean[i] });
  }
  let flashes = 0; for (const f of flips) { const w = flips.filter((x) => x.at >= f.at && x.at < f.at + 1); flashes = Math.max(flashes, Math.floor(w.filter((x, i) => !i || x.up !== w[i - 1].up).length / 2)); } // a flash is a pair of OPPOSITE changes: a fade is many steps in one direction, so one change
  return { cuts: cuts.map((c) => c / fps), frozen, flashes };
}
