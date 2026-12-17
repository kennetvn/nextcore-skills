# Styling a screen with HABI · EmberGlow, step by step

[Tiếng Việt](GUIDE.vi.md) · [Cases](CASES.md) · [Tokens](tokens/tokens.css) · [Components](components/components.css) · [Demo](../../../../showcase/emberglow/demo/index.html)

EmberGlow is the design language of **HABI**, a small chain of rice-porridge shops in Saigon: warm, plain, a pot that has been on the
fire since 4 a.m. The public site speaks in dishes and opening hours; the back office speaks in numbers, tight and dense.
**One palette, two rhythms.** This guide is the order of work. Skip a step and the screen drifts.

Five layers: **1 foundation** (tokens) · **2 components** · **3 screen patterns** · **4 wording** · **5 fixed cases**.
Build bottom-up; never style at a higher layer what a lower layer already decides.

> Before any layer: [interface integrity](../../skills/nextcore-design/references/interface-integrity.md) — brand marks, true numbers, privacy, honest prompts. It outranks every style rule below.

## 0. What the screen is for, and which rhythm

Write one sentence: *who* opens it, *what* they decide. "A guest on a phone picks a dish and orders for pickup." "The owner sees which
shop lost money this month and why." Then pick the rhythm:

| | Public (guests) | Back office (owner, managers) |
|---|---|---|
| root | `.eg-root` | `.eg-root.eg-dense` |
| body text | 14–16 px | 13 px |
| controls | 44 px, pill buttons | 40 px (44 on touch), 10 px corners |
| titles | Lora 28–56 | Lora 20–28, one per screen |
| section gap | 56 px | 12–16 px |
| a card is | a dish: photo, name, price | a panel: a number and where it came from |

## 1. Real data, list the states

Public screens use the shop's real menu and prices. Back-office numbers are invented but must add up (revenue − costs = the profit row).
Never put a guest's name, phone number or address in a demo. Then list the states: **empty · loading · error · partial · full · long text ·
one item**. A state that cannot happen is written "n/a", not drawn. A number the shop does not have yet (wages before payroll exists) shows
**"no data yet"**, never an estimate. See [states](patterns/states.html).

## 2. Pick tokens, never values

| Need | Token | Rule |
|---|---|---|
| page / sunk block / card | `--eg-bg` / `--eg-bg-sunk` / `--eg-paper` | warm cream, never pure grey |
| text | `--eg-ink` · `--eg-ink2` · `--eg-ink3` | ink3 is the floor for hints (5.65:1 on bg) |
| ember (the brand orange) | `--eg-ember` | **fill only**: bowls, chart bars, meters. Never text, never under white text (2.83:1) |
| the primary action, emphasised words, focus | `--eg-ember-ink` | white on it is 6.58:1; hover `--eg-ember-deep` |
| state | `--eg-ok · bad · warn` + `-ink` + `-tint` | state only; text on a tint is always the `-ink` (≥ 5.4:1) |
| type | `--eg-serif` (Lora) titles · `--eg-sans` (Be Vietnam Pro) everything else | scale 12 · 13 · 14 · 16 · 20 · 28 · 40 · 56, nothing between |
| gaps | `--eg-sp-1…14` (4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 56) | |
| corners | `--eg-r-sm 6 · md 10 · lg 16 · pill` | public buttons pill, inputs md, cards lg |
| depth | `--eg-z-raise · float · modal` | warm brown shadows, no blur glass |
| motion | `--eg-t-fast .15 · base .2`, `--eg-ease` | colour/opacity only; honour reduced-motion |

Not on the list? You do not need it yet. A hex colour, a `15px` font or an `8px` radius in a screen file is a defect.

## 3. Build components, don't draw them

Use [components.css](components/components.css) as is: `eg-btn` (+ `--secondary · --ghost · --danger · --sm · --block`), `eg-field` /
`eg-input`, `eg-tabs`, `eg-seg`, `eg-dish`, `eg-panel` + `eg-kpi`, `eg-badge`, `eg-delta`, `eg-meter`, `eg-table`, `eg-dialog`, `eg-menu`,
`eg-toast`, `eg-state` / `eg-skel`. Each has a page with every state in [components/](components/button.html). Rules that decide most arguments:

- **Element resets live in `:where()`.** `.eg-root a { color: inherit }` outranks `.eg-btn` and turns button text dark (cases 1, 2).
- A **badge** is a state; a **delta** is a change and always sits next to the number it changes.
- A **dish card** shows photo, name, price, one action. A real photo fills the 4:3 box; no photo yet ⇒ the drawn bowl labelled
  "illustration", never stock (case 7). A cut-out bowl stays round in a fixed cream frame, nothing clipped at the rim (case 6).
- Tables: numbers right-aligned in tabular figures, the total row ruled in ink, a cell over its threshold tinted, missing data in ink3.
- Icons: inline SVG, 24 viewBox, stroke 1.8 (2 for 16 px), `currentColor`. No emoji anywhere: not in buttons, not in the logo.
- Need a variant that does not exist? Add it to the component file for everyone, not to the screen.

## 4. Assemble a screen pattern

| Pattern | Use for | Key rule |
|---|---|---|
| [landing](patterns/landing.html) | the public home | hero = one sentence about the pot + hours + 2 buttons; menu by tab; shops with "open until" |
| [back-office](patterns/back-office.html) | today's operations | 4 KPIs with delta, one chart, a "needs a look" list where every alert names the row that caused it |
| [pl-month](patterns/pl-month.html) | dense monthly table | flagged cells + one line of "why" per flag under the table |
| [sign-in](patterns/sign-in.html) | staff sign-in | paper card, real logo, error at the field with what happens next |
| [states](patterns/states.html) | empty, error, loading, toast, dialog, menu | every message says what happened and what to do |

## 5. Look, then fix

Open the page at **1440** and **390** in a real browser and look before any tool. Real example from building this system's own demo:

| Before | After |
|---|---|
| ![before 1440](../../../../showcase/emberglow/screenshots/before/landing-1440.png) | ![after 1440](../../../../showcase/emberglow/screenshots/landing-1440.png) |
| ![before 390](../../../../showcase/emberglow/screenshots/before/landing-390.png) | ![after 390](../../../../showcase/emberglow/screenshots/landing-390.png) |

What the look found: "Đặt món" in the nav was dark brown on dark orange (1.34:1) and the hero button 2.55:1; the lead sentence was glued to
the headline. Both came from one line: element resets written as `.eg-root a` / `.eg-root p` (specificity 0,1,1) beat `.eg-btn` and the
hero's margin (0,1,0). Moving every reset into `:where(.eg-root)` fixed both; the token table could not have shown it.

## 6. Run the gates

```js
// paste in the console of the page, at 390 and at 1440
// below 720 px every target is 44; on desktop buttons and inputs 40, tabs / segments / standalone links 32
const min = (e) => innerWidth < 720 ? 43.5 : e.closest('.eg-tabs,.eg-seg') || e.tagName === 'A' && !e.classList.contains('eg-btn') ? 31.5 : 39.5
const small = [...document.querySelectorAll('button,a,input,select,textarea')].filter(e => e.offsetParent && e.getBoundingClientRect().height < min(e))
const radii = [...new Set([...document.querySelectorAll('*')].map(e => getComputedStyle(e).borderTopLeftRadius))]
const fs = [...new Set([...document.querySelectorAll('body *')].map(e => getComputedStyle(e).fontSize))]
console.log({ overflowX: document.documentElement.scrollWidth > innerWidth, small, radii, fontSizes: fs })
```

Measure the 390 pass with touch emulation on: the `pointer: coarse` block is what lifts dense controls to 44 (case 2).

Pass when: no horizontal overflow · `small` is empty · radii ⊆ {0, 6, 10, 16, 999, 50 %} · font sizes on the scale · text
≥ 4.5:1 · no white text on `--eg-ember` · reduced motion stops every transition · each state from step 1 rendered once.
In the NextCore repo, `node scripts/design/kiem-hon.mjs <file> --he chaohabi` runs the same rules on a file.

## 7. Wording

Talk like the shop: short, warm, concrete. "Nồi cháo sườn nấu từ 4 giờ sáng, bưng ra còn bốc khói." Prices as `40.000đ`, hours as
`06:00 – 22:30`, real addresses. Back office: the fact, the cause, the next step ("Giá vốn Tân Bình 38 %: sườn nhập 145.000đ/kg, tháng trước
120.000đ"). Sentence case, no exclamation marks, no all-caps with letter-spacing, no "delicious", "premium" or "best in town".

## Same values in the app

The shop's app keeps these values as `--habi-*` (Vietnamese names) and classes `chaohabi-*`; this package uses `--eg-*` and `eg-*` so it can
sit next to other systems. The mapping is one to one: `--eg-ember` = `--habi-cam`, `--eg-ember-ink` = `--habi-cam-dam`, `--eg-ink3` =
`--habi-muc-nhat`, `--eg-bg` = `--habi-nen`, and so on (see [tokens.json](tokens/tokens.json)).
