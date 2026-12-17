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

## 2. Name the kind of work first — each has its own baseline

| Kind | Starting point | Compared against | Done when |
|---|---|---|---|
| **New** | data + an idea, no screen yet | targets written before drawing, and how the job is done today without the screen | every target met, the job is faster than today's way |
| **Upgrade** | a screen that works; structure stays | the current screen, same build, same data (§3) | no metric worse, every «improves» line proven |
| **Rebuild** | a screen whose structure is thrown away | the current screen **and** a list of everything it does (§2b) | parity list complete, beats the old screen on every user metric |

Write the kind in the first line of the brief. If unsure between upgrade and rebuild: does the layout, navigation or data model
change? Yes ⇒ rebuild.

### 2a. New — no old screen, so set the bar before drawing

There is no before-picture, so the baseline is written down first:

1. **The job and today's way.** One sentence for the job. Then how people do it now without this screen (another screen,
   a spreadsheet, a chat, by hand): steps, minutes, errors. That is the «before» column.
2. **The data, real.** Map every field to its source (API, table, column), with real volumes: how many rows, the longest
   name, empty and null cases, how fresh. A screen designed on invented data breaks on the first real account.
3. **Targets, as numbers:** steps to the main action, time to first useful content, load budget (LCP/TBT, bytes), smallest
   and largest width, states that must exist. Written before the prototype, not fitted to it afterwards.
4. **Directions, not one guess.** When the idea is open, prototype 2–3 directions that differ in **structure**
   (not colour) and pick with reasons; when it is clear, one.
5. **Done** = every target met on the real build, and the before/after table shows the job beats today's way.

### 2b. Rebuild — throwing the structure away is allowed, losing things is not

A rebuild may replace layout, navigation, components, even the data flow, when the old structure is the reason the screen
cannot get better. Write that reason down with numbers; «it looks dated» is not one.

1. **Inventory the old screen** as in §3, plus a **parity list**: every action, field, filter, shortcut, link-in,
   notification, permission rule and edge case it handles today. Read the code and the usage data, not only the pixels.
2. Mark each parity item **keep · move (to where) · drop (why, and who agreed)**. Nothing disappears silently.
3. **What the new structure makes possible** that the old could not: the reason for the rebuild, as measurable lines.
4. **Way across:** old links and saved state still land somewhere sensible; if users have habits (positions, shortcuts),
   say what replaces them. Large changes ship behind a switch, with the old screen kept until the new one wins.
5. **Done** = parity list all keep/move items work, before/after table shows no user metric worse, and the reason for the
   rebuild is proven by a number.

## 3. An upgrade is measured against what exists — and must win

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

## 4. Check it yourself before anyone else does

Before reporting, run the full loop on the real build (not only the prototype):

1. Open it in a real browser/app at the reference widths, look for a minute, write what you see.
2. Width sweep + state walk + keyboard walk + reduced-motion.
3. Prototype ↔ build image similarity at the prototype widths (after calibration).
4. Before/after table, every row filled.
5. Fix what you found and repeat. Stop only when a full pass finds nothing, or three passes in a row improve no number
   (then list the remaining risk).

The report carries the table, the screenshots and the remaining risks. «Done, please check» without them is not a report.
