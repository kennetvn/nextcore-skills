# Styling a screen with PineGrid, step by step

[Tiếng Việt](GUIDE.vi.md) · [Cases](CASES.md) · [Tokens](tokens/tokens.css) · [Components](components/components.css) · [Demo](../../../../showcase/pinegrid/demo/index.html)

PineGrid is the design language of a homestay booking site in Da Lat: pine green, early-morning sun, and a strip of nights you read like
a calendar pinned at the front desk. A guest needs three answers fast: **which nights are free, what the real price is, and whether
someone has to confirm.** Public pages are airy; the host's pages are denser. Light and dark are both first-class.

Five layers: **1 foundation** (tokens) · **2 components** · **3 screen patterns** · **4 wording** · **5 fixed cases**.
Build bottom-up; never restyle at a higher layer what a lower layer already decides.

> Before any layer: [interface integrity](../../skills/nextcore-design/references/interface-integrity.md) — brand marks, true numbers, privacy, honest prompts. It outranks every style rule below.

## 0. What the screen is for

Write one sentence: *who* opens it, *what* they decide. "A guest picks two nights and learns which places still have a room."
"A host sees which sheet cell is empty and what that means for booking." Then pick the rhythm: public screens use 16 px body and
44 px controls; host screens use 14 px and 40 px on desktop (44 on touch).

## 1. Real data, list the states

Prices are what the guest pays (fees included), never the room's base price. Empty calendar cells in a host sheet mean *bookable*, so
draw them as such. Demo names and numbers are invented but must add up; never put a guest's name, phone or address in a demo.
List the states: **empty · loading · error · partial · full · long text · one item · offline · calendar not re-checked**. A state that
cannot happen is written "n/a", not drawn.

## 2. Pick tokens, never values

| Need | Token | Rule |
|---|---|---|
| page / card / sunk block | `--pg-paper` / `--pg-surface` / `--pg-sunk` | light and dark share the keys |
| text | `--pg-ink` · `--pg-ink2` · `--pg-ink3` | ink3 is the floor for hints (≥ 5.2:1 on every surface) |
| action, link | `--pg-ridge` (+ `-hover`), text on it `--pg-on-ridge` | white on ridge 9.7:1 in light; the pair flips in dark |
| the warm point | `--pg-dawn` · `-soft` · `-ink` | picked night, price tag. Never a button fill under white text |
| availability | `--pg-free` · `--pg-few` · `--pg-full` + `-soft` + `-ink` | state only; text on a soft fill is the `-ink` |
| dark block in a light page | `--pg-forest` / `--pg-forest-fg` | footer, emphasis |
| type | `--pg-serif` (Literata) titles · `--pg-sans` (IBM Plex Sans) rest · `--pg-mono` codes and money columns | scale 12 · 14 · 16 · 18 · 21 · 28 · 38; nothing under 12 |
| gaps · corners | `--pg-sp-1…14` (4 px steps) · `--pg-r-sm 4 · md 8 · lg 12` | cell and chip 4, button and input 8, card 12 |
| motion | `--pg-t-fast` · `--pg-t-base`, `--pg-ease` | state changes only; no infinite loops; reduced motion stops everything |

Not on the list? You do not need it yet. A hex colour or a `15px` font in a screen file is a defect. Hex lives only in `tokens.css`.

## 3. Build components, don't draw them

Use [components.css](components/components.css) as is: `pg-btn` (+ `--secondary · --ghost · --danger · --block`), `pg-field` / `pg-input`,
`pg-chip`, `pg-nights` + `pg-night`, `pg-stay` (whole card is the link), `pg-panel` + `pg-kpi`, `pg-seg`, `pg-table`, `pg-dialog`,
`pg-toast`, `pg-state` / `pg-skel`. Every one has a page with its states in [components/](components/button.html).

- **Night strip:** one cell per night. Free (solid green) · few (amber) · full (struck, sunk) · open (outlined green: an empty sheet cell,
  which the engine treats as free) · picked (dawn frame). Colour is never the only signal: full is struck, open is outlined.
- **Stay card:** photo, name, address, nights, the price the guest pays with "per night, cheapest room still free" and the total,
  one count chip. A calendar not re-checked gets the line "Lịch chưa kiểm lại · nhân viên xác nhận đơn".
- **Whole card is the tap area** (a link, not a button inside a card). Inline links in a table get the `pg-btn--ghost` size.
- Element resets live in `:where()`, so any component class wins.
- Need a variant that does not exist? Add it to the component file for everyone, not to the screen.

## 4. Assemble a screen pattern

| Pattern | Use for | Key rule |
|---|---|---|
| [search](patterns/search.html) | find a place with free nights | one sentence with the real counts; legend; nearest alternative when a place is full |
| [stay-detail](patterns/stay-detail.html) | one place | rooms × nights grid, price with fees, check-in and out times |
| [hold](patterns/hold.html) | hold a room | say who confirms and that nothing is charged yet; error at the field |
| [host-sheet](patterns/host-sheet.html) | host's synced calendar | empty = bookable; a price-0 room or a removed sheet code has a fix button |
| [states](patterns/states.html) | empty, error, offline, not re-checked, success | every message says what happened and what to do |

## 5. Look, then fix

Open the page at **1440** and **390** in a real browser and look before any tool: [search 1440](../../../../showcase/pinegrid/screenshots/search-1440.png)
· [search 390](../../../../showcase/pinegrid/screenshots/search-390.png) · [host sheet 390](../../../../showcase/pinegrid/screenshots/host-sheet-390.png).
The look found this system's first defect before any gate did: Google's Literata drew "Đồ" with a detached grave accent (CASES #1).
The fix was the self-hosted Vietnamese build in `assets/fonts/`.

## 6. Run the gates

```js
// paste in the console, at 390 (touch emulation on) and at 1440
// below 820 px every tap area is 44; on desktop buttons and inputs 40, segments and standalone links 28
const min = (e) => innerWidth < 820 ? 43.5 : e.closest('.pg-seg') ? 27.5 : 39.5
const small = [...document.querySelectorAll('button,a,input,select,textarea')].filter(e => e.offsetParent && e.getBoundingClientRect().height < min(e))
const radii = [...new Set([...document.querySelectorAll('*')].map(e => getComputedStyle(e).borderTopLeftRadius))]
console.log({ overflowX: document.documentElement.scrollWidth > innerWidth, small, radii })
```

Pass when: no horizontal overflow · `small` empty · radii ⊆ {0, 4, 8, 12, 50 %} · text ≥ 4.5:1 in light **and** dark · no font under 12 px ·
reduced motion stops every transition · each state from step 1 rendered once. Measured on every demo page at 1440 and 390: 0 overflow, 0 small
tap areas. In the NextCore repo, `node scripts/design/kiem-hon.mjs <file> --he org` runs the same rules on a file.

## 7. Wording

Sentence case, concrete numbers, no exclamation marks, no slogans. Right: "42 chỗ ở còn phòng cả 2 đêm 20/12 và 21/12, trong đó 9 chỗ cần
nhân viên xác nhận đơn." Wrong: "Khám phá trải nghiệm nghỉ dưỡng tuyệt vời!". Errors say what happened and what the guest can do. Never show internal
codes or table names to a guest.

## Same values in the app

The production app keeps these as `--ds-*` (English names); `--pg-*` and `pg-*` here let the package sit beside other systems. The map is one
to one, see `app.map` in [tokens.json](tokens/tokens.json): `--pg-ridge` = `--ds-primary`, `--pg-paper` = `--ds-cream`, `--pg-free` = `--ds-success`, and so on.
The fonts in `assets/fonts/` are SIL OFL builds of Literata and IBM Plex Sans.
