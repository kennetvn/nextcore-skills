# UI definition of done — the whole team's job, and never a step back

[Tiếng Việt](ui-definition-of-done.vi.md)

«Make the interface» means the finished, checked work of a full product team. The person asking should never have to list
the roles or come back to test it. If you hand it over and they find a bug you could have measured, it was not done.

## 1. Every UI request includes every role — unasked

| Role | Owes | Measured by |
|---|---|---|
| UX | the job the screen serves, the flow, the states (empty · loading · error · partial · full · long text · one item) | one-sentence job; every state built once |
| UI | hierarchy, layout, the design system's tokens and components, [interface integrity](interface-integrity.md) | token/slop/integrity checks; squint test |
| Motion | entrance, feedback, state changes per the system's motion rules; stops when idle; reduced-motion honoured | storyboard table; computed animations |
| Performance | fast first paint, no layout shift, no idle CPU, light images | LCP / TBT / CLS; idle CPU; bytes |
| Accessibility | contrast, targets, keyboard, focus, screen-reader names | scripts + a keyboard walk |
| QA | it works at every width and in every state, with real data and the longest real strings | width sweep (`measurement-traps.md`), state walk, before/after table |

None of these is optional because the request did not name it.

## 2. An upgrade is measured against what exists — and must win

Before drawing anything, **inventory the current screen** (same build, same data, same window):

1. Screenshots at the reference widths, plus a width sweep for breakages.
2. What is on it: every block, its order, what the user does there, what data it shows and from where.
3. What is wrong with it, as a list: bugs (overflow, cut text, overlap, broken states), layout (dead space, misalignment,
   wrong grouping), colour/contrast, missing marks, misleading numbers, slow load, janky or missing motion.
4. Numbers: LCP/TBT/CLS (or time-to-interactive in an app), idle CPU, overflow count, contrast failures, small targets,
   steps to finish the main job.

Then write **«this upgrade improves …»**: each line names a defect from the inventory or a number that will move.
An upgrade with no line is a repaint. Do not ship it.

After building, measure **the same things under the same conditions** and put them side by side:

| Metric | Before | After | |
|---|---|---|---|
| steps to the main action | 4 | 2 | better |
| text overflows in the sweep | 7 | 0 | better |
| LCP | 1.9 s | 2.4 s | **worse ⇒ not done** |

**Any metric worse ⇒ the upgrade is not done.** Fix it, or show why the trade is right and get it accepted before calling it
done. «New» is not a reason; «looks more modern» is not a reason. A redesign may throw away the old structure, but it must
beat the old screen on every line that matters to the user.

## 3. Check it yourself before anyone else does

Before reporting, run the full loop on the real build (not only the prototype):

1. Open it in a real browser/app at the reference widths, look for a minute, write what you see.
2. Width sweep + state walk + keyboard walk + reduced-motion.
3. Prototype ↔ build image similarity at the prototype widths (after calibration).
4. Before/after table, every row filled.
5. Fix what you found and repeat. Stop only when a full pass finds nothing, or three passes in a row improve no number
   (then list the remaining risk).

The report carries the table, the screenshots and the remaining risks. «Done, please check» without them is not a report.
