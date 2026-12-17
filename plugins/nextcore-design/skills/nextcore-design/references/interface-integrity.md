# Interface integrity — what a screen owes the people who use it

[Tiếng Việt](interface-integrity.vi.md)

Style rules decide whether a screen looks right. Integrity rules decide whether it **tells the truth, respects other people's
property and respects the user's attention and privacy**. A screen can pass every token and contrast check and still fail here:
a made-up balance, a competitor's logo redrawn, an email leaked in every screenshot, a pop-up that asks the user to do the
machine's job.

These seven rules apply to every design system in this package and to every surface: prototype, app, website, report, video.
They outrank taste. Each one exists because it shipped wrong at least once; each has a measurement so it does not depend on
anyone remembering it.

## 1. Respect other people's brands

A name of a third-party product or company inside a logo slot (row, card, chip, tab, picker) shows **that owner's official mark**.

- Take the mark from the owner's brand page first, then a curated source (svgl.app, Wikimedia). Record the source and date.
- Do not redraw, recolour, stretch, crop, outline, add a coloured shadow, or combine it with other text into a new lock-up.
  Keep its clear space and put it on a background it was designed for.
- Never fall back to: two-letter initials, a generic icon (key, box, plug), your own product's logo, or a character such as «^».
- Missing mark ⇒ add it to the shared logo library with its source. Do not ship the screen with a placeholder.
- One library, one registry, one component (`<BrandLogo id>` / `data-brand="…"`). No per-screen copies.

*Measure:* every element whose text matches a registry name and sits in a logo slot has a sibling mark with a matching
`data-brand`; 0 logo slots containing 1–3 letters; 0 generic icons next to a brand name.

## 2. Numbers are true or absent

- Never invent a figure. If a provider does not expose a balance, say «not readable» and why, and show what *is* known
  (e.g. spend counted locally, labelled as such).
- Never add quantities that are not the same thing: percentages of different pools, balances of different providers,
  dollars and request counts, free and paid credit. One row per pool, each in its own unit.
- Every measured number carries when it was measured. Illustrative data in a prototype is labelled «illustrative».
- A summary cell answers a question a person actually asks («how many can I use now», «which one runs out first»).
  A number nobody can act on is noise.

*Measure:* 0 totals that mix pools, units or providers; every live figure has a timestamp in view or in its tooltip.

## 3. Private by default

- Personal identifiers (email, phone, ID numbers) are masked by default: first two characters, a blurred block of fixed length,
  then the domain. The masked DOM does not contain the real value, so screenshots and screen-shares are safe.
- Reveal is deliberate and local: hover or keyboard focus on one value, or an explicit «show» control for that panel.
- Secrets (tokens, keys) show only a short tail (`…a3f9`), never in full, never in logs, issues or prototypes.

*Measure:* with the default view, 0 elements whose text contains a full stored identifier; 0 full secrets anywhere in the DOM.

## 4. Ask people only what only people can decide

- A prompt that asks the user to act must be about a decision the system cannot make. If automation will do it anyway,
  report it («assigned P2 to machine B»), do not ask.
- A button says exactly what it does. «Take» on something the user will not do themselves is a lie; «Assign now» is true.
- One fact is said once. No warning banner that restates what a disabled control already explains; banners are for errors
  the user can act on now.

*Measure:* with automation on, 0 prompts for actions automation performs; ≤ 1 banner per screen, and it has an action.

## 5. Text is content, not decoration

- A sentence is never cut with «…»; an identifier is never cut or split mid-word. Give it room, wrap at a legal point
  (before `@`, at a space), or reveal on hover. Never overlap a neighbour.
- No text leaves its box at **any** width. Devices come in every width, so the check is a sweep (320 → 2560 px, every
  breakpoint ±1 px, zoom 125/150 %, OS text 200 %), not two or four fixed widths.

*Measure:* page-wide script during the sweep: 0 elements with `scrollWidth > clientWidth`, 0 text rects outside their parent,
0 ellipses on sentences; failures reported as width ranges.

## 6. Labels say what is true about the thing

- Do not attach a location, owner or state the data does not have (a machine name on an account that is synced to every
  machine; «yours» on something the team shares).
- State and value are different things: pill = state, chip = value. A label is plain text, not a box that looks like input.
- A status cell is one line; secondary facts go to a tooltip, not a second line that grows every row.

*Measure:* 0 location/owner labels on shared data; every row in a table has the same height.

## 7. Everyone can use it

Text contrast ≥ 4.5:1, targets ≥ 32 px (44 px on touch), every action reachable by keyboard with a visible focus ring,
`prefers-reduced-motion` stops every animation. Not optional, not «later».

*Measure:* contrast and target scripts during the sweep; keyboard walk of every control; reduced-motion emulation reads
`animationName: none` everywhere.

---

**When rules collide** — integrity beats style: an off-palette brand colour inside a third-party mark is correct; a pretty
total that adds incompatible numbers is wrong.

**Adding a rule** — only from a defect that shipped or nearly shipped, with the measurement that catches it. Record the case
in the design system's `CASES.md`.
