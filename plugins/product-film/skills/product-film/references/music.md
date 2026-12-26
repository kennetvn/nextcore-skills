# Music — any song, one clock

All times are **seconds of the original track**, in `beats.json`, in `scenes.js` and in the renderer. Never edit the song
first: an edited copy gives you two clocks.

## Reading the map

| Field | Use it for |
|---|---|
| `drop` | the name or the main claim. The first arrival; `--drop <seconds>` picks another |
| `start` | film start: 4 beats before the drop. `--lead 8` for a slow build |
| `arrivals` | every place the low end comes back: starts of a new chapter |
| `beats` | scene times: `B(n)` in the template counts from the drop |
| `kicks` `[time, strength]` | cuts and landings; `kicksIn(a, b, .3)` for the strong ones |
| `breaths` | a gap without kicks: one quiet line, or a held close-up. Do not cut inside it |
| `endings` | a hit after which the music falls away: the end card |
| `splices` | how to get from the middle of the song to an ending |
| `gridFit` | share of strong kicks on the tracked beats. Chance is about 0.3; under 0.6 place cuts from `kicks`, not `beats` |

What five different tracks taught (80 to 149 BPM): fixed grids slide off songs that drift, and a track can sit at 34 % on a
fixed grid and 89 % on tracked beats. That is why `beats` is a list, not `start + n × 60 / bpm`.

## When the map looks wrong

| You see | Do |
|---|---|
| tempo half or double what you tap | fine for cutting; use `B(2)` or `B(.5)` steps accordingly |
| drop in the first two seconds, or the wrong entry | run again with `--drop <one of the arrivals>`: start, beats from the drop and splices follow it |
| no `arrivals`, no drop | even music. Choose the start of the first `full` section |
| waltz or other metre | `--bar 3` |
| no `endings` | end on a strong kick, `fade: 1.5`, and let the renderer fade the sound |
| very few kicks (ambient, piano) | cut on `beats`, make scenes 4 beats or longer, use slower eases |

## Pace against tempo

One scene = the number of beats nearest to 2.2–2.8 s: 4 beats at 90–110 BPM, 5–6 at 130–150, 3 at 75. Single landings go on every
kick, or every second kick above 130 BPM. For a run of three or four fast cuts, use one beat each, once or twice per film.

## Splice: long song, short film

`film({ splice: [leave, land] })` with a pair from `splices`: leave on a kick, land on another kick a whole number of beats
later, so the pulse never stumbles. The renderer joins them with a 24 ms crossfade centred on the hit.

- Prefer `whole bars`, and `off by` under 15 ms.
- Leave and land in sections with the same instruments. The numbers cannot hear a singer cut in half: **a person must listen**.
- Put a visual cut on the splice: the eye forgives what the ear might notice.
- The film ends `length` seconds after it starts, and the map knows that number. Inside the `film()` callback:
  `const end = music().start + music().splices.find((s) => s.from === leave && s.to === land).length` (run `beat-map` with
  `--length` so the map holds the splices).
- In `scenes.js` the clock runs on after the splice: only the sound jumps. The engine moves the kicks of the ending onto that
  clock, so `on`, `kicksIn` and `beat` stay right on both sides.

## Loudness

The renderer applies one static gain to reach −14 LUFS and a limiter at −1.5 dBFS. Do not use a loudness normaliser: it
turns every kick down and the film loses its punch. If it reports the limiter working more than 3 dB, use `--lufs -16`.

## Rights

A song on your disk is not a song you may publish. Before the film leaves the team, the person needs a licence for this use
or a track that comes with one. Say so in the hand-over, once. Never commit the music: add it to `.gitignore`.
