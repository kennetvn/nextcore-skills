---
name: nextcore-design
description: "Design-first discipline and UI measurement for AI agents. Use when building or redesigning a page or component, when changing the layout of a screen that already exists, on desktop or mobile (clone the live baseline, draw only the delta), when migrating drawings from another design tool, when the user shares a reference image or says the UI looks generic / like a template / flat / AI-made, and when auditing or measuring UI: images blurry or reported as upscaled, wrong skeleton or loading flash, slow TBT, contrast reading ~1.00, dark mode not applying, dead space at wide viewports."
---

# nextcore-design — draw first, code second

> Building a layout from zero in code and patching it turn by turn (colour, spacing, breakpoints…) is the
> slowest way to reach a good UI. Draw it first, agree on the drawing, then copy the drawing into code.
>
> **Sequence:** size → discover (problem, job, success criteria, flow) → define (spec) → architect (information
> hierarchy) → design (**runnable HTML prototype**, §0) → **open it for the user** → critique (separate agent) →
> implement 1:1 → audit (scripts) → visual review → **validate** (can the user finish the job? how will the business
> goal be measured?) → iterate only on measured gaps.
> Build the right screen before building the screen right. You are a designer who can code, not a coder who decorates.

## §00 Interface integrity — non-negotiable, before style

Every screen, in every design system: (1) a third-party name in a logo slot shows that owner's official mark from the shared
logo library, never initials, a generic icon or your own logo; (2) numbers are true or absent, never summed across pools,
units or providers; (3) personal identifiers masked by default, revealed on hover/focus; secrets show a short tail only;
(4) ask people only what only people can decide; (5) no text cut or outside its box at any width (sweep, not fixed widths);
(6) labels say what is true about the data; (7) contrast, targets, keyboard, reduced motion. Rules, reasons and measurements:
`references/interface-integrity.md` (vi: `interface-integrity.vi.md`). Integrity beats taste when they collide.

## §01 Definition of done — every role, never a step back, checked before handing over

«Make the UI» always means UX + UI + motion + performance + accessibility + QA, whether or not the request names them.
Name the kind first: **new** (set numeric targets and today's way before drawing), **upgrade**, or **rebuild** (structure may go, but a parity list of everything the old screen does is marked keep/move/drop and the reason is proven by a number). An upgrade starts with an inventory of the current screen (blocks, layout, bugs, numbers) and a list of what it will
improve; after building, the same metrics under the same conditions go side by side; **any metric worse ⇒ not done**.
Run the whole check loop on the real build yourself before reporting; the report carries the before/after table,
screenshots and remaining risks. Full text: `references/ui-definition-of-done.md` (vi: `ui-definition-of-done.vi.md`).

## §0 The drawing is a runnable HTML prototype — design tools store and review it

Why (measured, 2026-11): drawings made in a canvas tool looked worse than plain HTML prototypes, and the drawing checker scored compliance, not quality. Evidence and the replacement flow: `references/prototype-first.md`.

1. **Build one self-contained HTML file** per screen in the drawing folder: real tokens (`var(--token, fallback)`),
   **real data** (read-only from the app/API/DB, anonymised), the longest real strings, only the states that really
   happen (empty · loading · error · data · hover/focus), the screen's main width and its narrowest width.
2. **Open it for the user right away** — in their browser / app profile, at their real window size (never shrink the
   viewport for them), through a local static server when `file://` is blocked. Hand back the URL **with the file
   name visible** and a screenshot. The user judges the running prototype, not a description of it.
3. **Look, then fix — at least two rounds**: screenshot, read the image, fix. No clipped «…» text, no overflow, no line
   break that cuts a meaning; check with a script (scrollWidth > clientWidth on every text node), not by eye.
4. **Store it in the design tool** (import the static HTML with `<script>` removed) for versions, notes and share
   links. States that do not apply get a note «not applicable — reason» instead of a filler drawing.
5. **Build 1:1 from the prototype** and compare a screenshot of the shipped screen with the prototype at the same
   width (SSIM ≥ 0.95, or list every difference with its reason).
6. **Score taste, not only rules**, on the real screenshot: clear hierarchy (where does the eye land first) · even
   spacing · every string readable in full · consistent status colours · no internal words shown to customers (tool
   names, file paths, "tokens").

Canvas drawing tools stay useful for small edits and annotations on a stored screen; do not build new screens there.

## §1 When drawing first is mandatory

| Draw first | No drawing needed |
|---|---|
| A NEW page or component | Changing one string or one token |
| Re-laying out an existing page | Fixing a measured bug (overflow, tap target) |
| The user shares a reference image / link | Changing content inside an existing layout |
| The user says "looks like a template / bland / flat" | Adding one row to an existing table |

## §2 Read the brief BEFORE drawing — stops "a different style every time" and LLM defaults

0. **Size, then discover.** Write `Size:` (`nextcore-workflow` → `references/task-sizing.md`). MEDIUM and larger
   answer the problem (with a number), the job to be done, success criteria for user / business / system, an audit of
   the current experience (reuse · extend · replace · preserve) and a user flow with every branch — error, recovery,
   cancel, permission, expired, offline — before any artboard: `references/product-discovery.md`.
   **Spec** (`templates/spec.md`): goal, user, primary action, the 9 information-hierarchy questions, field
   map, states, responsive structure. Label every claim **FACT / ASSUMPTION / HYPOTHESIS / DECISION** — never invent
   research. Inventory the existing product first; reuse it and name its inconsistencies instead of starting a
   second design system. Every non-content element gets a one-phrase **"why"** (hierarchy, status, scanning…) or is
   removed. Details: `references/design-thinking.md`. Ready-made systems exist: for a NextCore Browser screen follow
   `systems/moonsilver/GUIDE.md`, for a shop site or its back office (warm, public + dense admin) `systems/emberglow/GUIDE.md`
   (tokens → components → patterns → look-then-fix → measure) instead of inventing tokens.

1. **One reading line** at the top of the artboard (also for redesigns):
   `Reading as: <screen kind> for <who uses it>, <feel>, layout type <named skeleton>.`
2. **Three dials, 1–10**, written right below: `variance` (symmetric ↔ experimental) · `motion`
   (static ↔ animated) · `density` (airy ↔ packed). Suggested defaults: dashboard/CRM `3/2/8` ·
   public marketing page `6/4/4`. Two drawings of the same product area must use the same dials —
   mismatched dials are the #1 source of "every redesign looks like a different product".
3. **New screens add 5 form questions** (skip for redesigns): role of the screen (entry / transition /
   data) · viewing distance (phone in hand / laptop) · temperature (calm / urgent / authoritative) ·
   capacity (what is understood in a 5-second glance) · **one motif taken from the content itself**
   that no other area of the product has.
4. **Two passes.** Write the plan (skeleton + dials + answers) → **self-review: does this plan look like
   the default layout any model would produce for a similar brief?** If yes, revise the plan, then draw.
5. **Vague brief or no reference ⇒ draw 3 directions that differ in LAYOUT** (not 3 recolours), let the
   human pick, and record why. Clear brief ⇒ one direction.

## §3 One master canvas, sources in the repo, a card on every drawing

The repo holds the originals (`design/<slug>/` + `card.json`); one master canvas per product, a page per area; every drawing carries a design card — orange means fix it before asking for approval. Read when you create, move or review drawings: `references/canvas-workflow.md`.

## §3b Existing screen? Clone the live baseline, draw only the delta

Clone the latest baseline screen, check drift against the live screen first, draw only the delta. A from-scratch drawing needs a measured reason (a truly new screen, the owner's verbatim redesign request, or a live screen that measurably fails), never an opinion. Read when you change a screen that exists: `references/baseline-and-delta.md`.

## §4 Every screen = at least 5 artboards

Empty · Loading (in-flow skeleton) · Data (real-looking) · Error (inline + toast) · Success — on three widths: 1280–1440, 768, 390. Table, the extra states and the tablet trap: `references/states-and-devices.md` — read before you draw a screen.

## §5 Lock the tokens INSIDE the drawing

The drawing uses no free colours. Use exactly the project's variables so coding is just copying:

```
body text           var(--ds-ink) / --ds-ink-soft / --ds-ink-muted
brand-coloured text var(--ds-primary-ink)        ← not the brand BACKGROUND colour
primary button      bg var(--ds-primary) + text var(--ds-primary-fg)
text on -soft fills var(--ds-<tone>-ink)         (info / success / warning / danger)
spacing             var(--ds-space-N)            (one scale, no magic px)
```

Read exact values from the token source file, **not from a table in some doc** — tables drift (a real
case: a spacing table documented every value at 2× the truth). Before drawing, run
`scripts/token-audit.mjs <tokens.css>`: it checks WCAG contrast of every text/background pair **in every theme**
and flags near-white / near-black tokens that have no dark-mode value (they vanish in dark mode).

Fonts are part of the brand DNA too: only the product's families. Measured on 56 production drawings, 20 used a
font the product does not ship (an agent "picking something nicer").

Backgrounds should not be one flat colour; glass needs something behind it (glass on a flat background is
invisible glass). Text over an image needs a scrim **measured at the text position**.

## §6 Self-check for "AI slop" before sharing the link

`scripts/slop-check.mjs` catches the ✓ items mechanically. Full list: `references/slop-tells.md`.

- ✓ hex / `rgb()` outside the token file · ✓ emoji used as icons · ✓ `transition: all`
- ✓ `word-break: break-all` (breaks emails, phone numbers, order codes in half)
- ✓ fake data: "John Doe", "Lorem ipsum", round 1,000 / 50,000, dates on the 1st of January
- ✓ purple–blue gradient not in the tokens · ✓ italic headings / a second font injected for emphasis
  (emphasise with **weight or colour of the SAME font**)
- ✓ `grid-template-columns: 1fr` (= `minmax(auto,1fr)` ⇒ horizontal page scroll; write `minmax(0,1fr)`)
- ✓ pixel patches: odd spacing (7px, 11px) or off-scale negative margins — fix the layout, not the pixels
- more than 3 corner radii on one screen · ≥6 identical cards when the content is not uniform
- tracked-out ALL-CAPS eyebrow on every section · centred hero when the reading line did not ask for it
- three identical "feature" columns · 01/02/03 numbering when the content has no order

## §6b Critique, separately — then the squint tests

A different agent critiques the drawing before any code (`agents/design-critic.md`: `ship` or `revise`, each point cites artboard + element); then run `scripts/design-review.mjs` (25% / 50% / grayscale / no-decoration views). If hierarchy disappears without colour, fix type, spacing, grouping — not colour. Stop rule and the squint tests: `references/agent-pipeline.md`.

## §7 Hand-off to code

Hand over with the drawing: DOM tree + class names (BEM `block__element--modifier`), TypeScript props,
the list of tokens used (names, not values), and anti-truncation notes for identifiers.

While coding: **follow the drawing's layout and proportions 100%**; do not re-layout mid-build. If the
drawing is wrong, fix the drawing first (D1 → D2), then the code.

## §8 Acceptance — drawing vs running page

Same-condition before/after screenshots (any metric worse rejects the change); compare computed style to the drawing; `scripts/design-card.mjs … --strict` must pass before you ask for approval; MEDIUM+ also validate the job end to end. Checklist, audit priority order, match table: `references/acceptance.md` — read before saying done. Auditing or measuring? Read `references/measurement-traps.md` (blurry images §20–23 · wrong skeleton, flash, slow TBT §24–28 · contrast ~1.00, dark mode "not working", an all-green audit that still looks wrong §29–31).

## §9 Kill-list

- ❌ Handing over UI that was not checked on the real build, or an «upgrade» with any metric worse than before (§01)
- ❌ Breaking interface integrity (§00): placeholder or redrawn brand marks, invented or summed numbers, unmasked personal data, asking the user to do the machine's job
- ❌ Writing TSX/CSS before there is a drawing (except §1 right column)
- ❌ Drawing an existing screen from a blank artboard; cloning a baseline nobody checked for drift
- ❌ Scoring a migration through a renderer nicer than the one users open; skipping the dark render
- ❌ Drawing only the data state and skipping the other 4
- ❌ Hex colours or Tailwind colour utilities in the drawing
- ❌ Placeholder data; one avatar reused for many people
- ❌ Cliché copy ("Elevate", "Seamless", "Unlock"), Title Case everywhere, exclamation marks in errors
- ❌ Re-laying out while coding without updating the drawing
- ❌ Saying "done" without same-condition before/after screenshots
- ❌ Drawing a field that has no data source
- ❌ Asking for approval while the design card is orange; drawing without a tablet artboard
- ❌ Critiquing your own drawing and calling it reviewed; claiming "users prefer…" without evidence
- ❌ Drawing a MEDIUM+ screen before the problem, the job and the flow branches are written
- ❌ Calling a built MEDIUM+ feature done without a validation report; claiming conversion went up without data
- ❌ Fixing a layout with pixel nudges (`margin-top:-7px; translateY(3px)`); calling a design "perfect"

## §10 Tools (zero dependencies, Node ≥18)

| Script | Answers | Typical use |
|---|---|---|
| `scripts/slop-check.mjs <src>` | does the code carry "AI slop" tells or pixel patches? (11 rules) | pre-commit / CI on UI source |
| `scripts/token-audit.mjs <tokens.css> [--src <dir>]` | do my tokens pass contrast in every theme? any token missing a dark value? any `var()` that resolves to nothing? | when tokens change; CI |
| `scripts/design-card.mjs <drawings> --tokens … --fonts … [--app …]` | is each drawing complete and on-brand? | before asking for approval |
| `scripts/design-review.mjs <drawings> [--shot review.png]` | does the hierarchy survive distance, grayscale and no decoration? | critic + visual review |
| `scripts/spec-check.mjs <drawings>` | is discovery written for the task's size, every flow branch covered, every assumption checkable, a validation report present once built? | before drawing; before calling it done |

Agents: `agents/design-critic.md` · `agents/design-auditor.md`. Templates: `templates/spec.md` · `templates/card.json` ·
`templates/validation-report.md` · `templates/decision-record.md` ·
`templates/report.md` (end every meaningful design task with it: decisions, structure, states, responsive,
accessibility, what was measured, **remaining risks**).
