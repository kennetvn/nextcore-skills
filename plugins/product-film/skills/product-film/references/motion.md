# Motion — writing scenes that feel expensive

## The one law

`draw(t)` sets every property from `t`, every time. No CSS animation or transition, no `Math.random()`, no `Date.now()`, no
state kept between frames. The renderer jumps around in time and runs several browsers; a scene that remembers breaks there.

```js
scene(a, b, { light: false }, (r) => {     // build once: r is the empty stage of this scene
  const v = part('card', { sharp: 3 }); r.append(v)
  return (t) => camera(v, [260, 190], [1400, 540], 1.5 + (t - a) * .05, { ry: mix(-14, 10, prog(t, a, b)) }) // draw many times
})
```

## Engine calls

| Call | Gives |
|---|---|
| `on(t)` | the kick or beat at that moment; throws when there is none |
| `beat(n)` (`B` in the template) | time of the n-th beat after the drop; `B(-4)`, `B(2.5)` work |
| `kicksIn(a, b, min)` | kick times inside a scene, for landings |
| `prog(t, a, b)` | 0 → 1 between two times; wrap it in an ease |
| `snap` · `easeOut` · `easeInOut` · `easeIn` | land on a hit · settle · travel · leave |
| `spring(t - at, stiffness, damping)` | overshoot for things that land; 210/19 soft, 300/18 lively |
| `decay(t, at, k)` | a flash that dies away: glows, borders, light |
| `part(name, { sharp })` · `box(html, w, h, sharp)` | extracted component · your own element |
| `find(v, 'row')` · `all(v, 'row')` | elements inside a part by their original class |
| `place(v, x, y, scale, opts)` | put an element on the stage by its anchor |
| `camera(v, [px, py], [x, y], scale, opts)` | film a component: this point of it, at this point of the stage |
| `keys(t, [[at, values, seconds], …])` | camera path; each move starts at `at` |
| `text(r, 'words', {…})` + `reveal(e, t, at, { until })` | words rise one after another |
| `trail` · `sweep` · `dust` · `floor` | wire with a travelling light · light across a surface · depth · ground glow |

## Smoothness

| Do | Because |
|---|---|
| overlap moves: the next begins at 60–70 % of the last | stop-start is what people call "choppy" |
| keep a drift under everything: 3–5 %/s scale or 1–2°/s | a landed scene without drift is a frozen picture |
| leave with `easeIn` over the last 0.3 s, enter with `snap` over 0.4 s | two scenes share one movement across the cut |
| push `dust` on both sides of the cut | the same streaks carry the eye over |
| pulse with an attack: `(1 - e^(-60d)) · e^(-8d)`, 1.1 % | a jump in one frame reads as a dropped frame |
| animate `transform`, `opacity`, `filter` | layout moves in whole pixels and shivers |
| 60 fps, 8 sub-frames per frame, shutter 0.55 | motion blur is what separates film from screen recording |
| add `fast: [[from, to]]` for quick moves far from a cut | the renderer uses 4 sub-frames in calm stretches, 8 near cuts |

## Sharp close-ups

Scaling a layer up magnifies its bitmap. Pass `sharp` = the largest scale the scene reaches, up to about 4–6 for a part: the element is
laid out at that size and scaled down, so text stays vector. In a dive (scale ×20 and more) nothing stays sharp: fade
the text out before the dive and dive into a flat colour.

## Depth

- `rx` 4–12°, `ry` ±6–16° for a hero panel. More than 25° only while moving.
- Three planes are enough: dust, subject, text. Give them different speeds.
- Light: one `sweep` per hero, on a kick. A glow on every card is noise.
- `filter: blur` on things leaving, never on something the viewer should read.
- Things made of glass or thin lines look like ghosts when faded on a white stage: scale and blur them out instead of using opacity.

## Text

- One size for hero lines (110–200 px at 1080p), one for secondary lines (40–60 px). Same place for lines that follow each other,
  and the first ends (`until`) before the second begins.
- `audit` flags lines that overlap, leave the 2 % safe area, or are gone before they can be read.
- Never put a line over a busy UI. Dim the UI (`light: .4`) or move it aside.

## Speed of rendering

About 25–35 screenshots per second with 5–6 browsers on a desktop with a GPU: a 72 s film took 12 minutes at full quality, 82 s as a draft.
Work in `still` and `sheet`, then `--draft`, and render full quality once. `--from`/`--to` renders one passage in full quality.
