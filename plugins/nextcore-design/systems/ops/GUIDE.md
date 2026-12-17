# Styling a screen with NextCore Ops, step by step

[Tiếng Việt](GUIDE.vi.md) · [Cases](CASES.md) · [Tokens](tokens/tokens.css) · [Components](components/components.css) · [Demo](../../../../showcase/ops/demo/index.html)

NextCore Ops is the design language of an operations console: plain, direct, compact. **A table is the main character.** Two frames share
one set of components: the **dashboard** (admin, devices, tables; eight colour themes, default Jetblack + Candy Blue) and the **home frame**
(public, sign-in, connect: warm black and one orange). Pick the frame first; never mix them on one screen.

Five layers: **1 foundation** (tokens) · **2 components** · **3 screen patterns** · **4 wording** · **5 fixed cases**.

> Before any layer: [interface integrity](../../skills/nextcore-design/references/interface-integrity.md) — brand marks, true numbers, privacy, honest prompts. It outranks every style rule below.

## 0. What the screen is for

One sentence: *who* opens it, *what* they decide. "An operator sees which devices need a person and why." Then the frame:

| | Dashboard | Home frame |
|---|---|---|
| root | `<html data-theme="jetblack">` | `<html data-theme="jetblack" data-frame="home">` |
| body face | Inter 14 | Be Vietnam Pro 14 |
| titles | Inter 600, 20 | Space Grotesk 600, 24 |
| controls | 32 px (44 on touch) | 32 px (44 on touch) |
| accent | Candy Blue fill, ink on it | orange fill, ink on it; orange text only in the lighter `accent-fg` |

## 1. Real data, list the states

Rows are real devices, jobs or accounts; numbers add up; no customer data in a demo. List the states: **empty · loading · error · partial · full ·
long text · one row · offline · a row that failed**. A state that cannot happen is written "n/a". A number you do not have shows "—", never an estimate.

## 2. Pick tokens, never values

| Need | Token | Rule |
|---|---|---|
| surface ladder | `--ops-bg` < `--ops-bg-sunken` · `--ops-surface` < `--ops-surface-2` | page, sidebar, card, raised (dialog, toast) |
| hover · press | `--ops-hover` · `--ops-press` | a fill, never opacity |
| lines | `--ops-border` (cards) · `--ops-divider` (table rows) · `--ops-border-strong` (controls, ≥ 3:1) | |
| text, four tiers | `--ops-text-hi` (names, KPI) · `--ops-text` (data) · `--ops-text-2` · `--ops-text-3` (≥ 4.6:1 on every surface) | each tier ≥ 1.33× the next |
| accent | `--ops-accent` fill, `--ops-accent-ink` on it, `--ops-accent-fg` as text or icon, `--ops-accent-soft` selected row | the fill is not text |
| state | `--ops-ok · warn · bad · info` + `-soft` | text on a soft fill is the state colour of the same theme; always a word beside the colour |
| type | `--ops-sans` · `--ops-mono` (ids, versions, counts, times) · `--ops-display` (home frame) | scale 12 · 13 · 14 · 16 · 20 · 24 |
| space · corners | `--ops-sp-1…10` (4 px steps) · `--ops-r-xs 4 · sm 8 · lg 12` | |
| themes | `data-theme` = jetblack · graphite · warm · forest · plum · contrast · paper · sand | switch the attribute, change nothing else |

A hex colour in a screen file is a defect; every theme is checked against AA (text ≥ 4.5, control borders ≥ 3), so a role token is always safe in all eight.

## 3. Build components, don't draw them

`ops-app` / `ops-side` / `ops-top` / `ops-main` (shell), `ops-btn` (+ `--secondary · --ghost · --danger · --block`), `ops-field` / `ops-input`, `ops-badge`,
`ops-card`, `ops-kpi`, `ops-seg`, `ops-table`, `ops-search`, `ops-dialog`, `ops-toast`, `ops-empty`, `ops-alert`, `ops-skel`. Each has a page in [components/](components/button.html).

- **Tables:** header 32, rows 36, ids in mono, numbers right-aligned in tabular figures, header sticky. A failed row has a 3 px edge **and** a status word.
- **Badges** are status words with a dot; colour never stands alone.
- **KPI:** a label, one number in mono, one line of context. Zero is grey and says "none", it is not an alarm.
- **An alert names the row that caused it**: device, time, what to do.
- Element resets live in `:where()`.

## 4. Assemble a screen pattern

| Pattern | Use for | Key rule |
|---|---|---|
| [overview](patterns/overview.html) | the first screen | 4 KPIs, alerts that name the cause, a table of only what needs a look |
| [devices](patterns/devices.html) | a full list | search + status filter + density switch above one table |
| [settings](patterns/settings.html) | a form | one column of groups, error at the field with the fix, save and undo |
| [sign-in](patterns/sign-in.html) | home frame | one card; the error says how many tries remain |
| [states](patterns/states.html) | empty, error, loading, dialog, toast | what happened, and the next action |

## 5. Look, then fix

Open at **1440** and **390**: [overview 1440](../../../../showcase/ops/screenshots/overview-1440.png) · [devices 390](../../../../showcase/ops/screenshots/devices-390.png) ·
[sign-in 1440](../../../../showcase/ops/screenshots/sign-in-1440.png). On a phone the sidebar becomes a scrolling row and the table scrolls inside its card; the page never scrolls sideways.

## 6. Run the gates

```js
// paste in the console at 390 (touch on) and 1440; below 820 px every tap area is 44, on desktop 32 (segments 28)
const min = (e) => innerWidth < 820 ? 43.5 : e.closest('.ops-seg,.ops-nav') ? 27.5 : 31.5
const small = [...document.querySelectorAll('button,a,input,select,textarea')].filter(e => e.offsetParent && e.getBoundingClientRect().height < min(e))
console.log({ overflowX: document.documentElement.scrollWidth > innerWidth, small,
  radii: [...new Set([...document.querySelectorAll('*')].map(e => getComputedStyle(e).borderTopLeftRadius))] })
```

Pass when: no horizontal overflow · `small` empty · radii ⊆ {0, 4, 8, 12, 50 %} · text ≥ 4.5:1 in the themes you ship · reduced motion stops every transition.
Measured on every demo page at 1440 and 390: 0 overflow, 0 small tap areas. In the NextCore repo: `node scripts/design/kiem-hon.mjs <file> --he ops`.

## 7. Wording

Plain and exact. The fact, the cause, the next step: "WSL-04 mất mạng từ 13:02. 3 việc đang chờ chuyển máy. Kiểm tra mạng hoặc chuyển việc sang LV-11."
Sentence case, no exclamation marks, no all-caps with letter-spacing, no slogans.

## Same values in the app

The production dashboard keeps these as `--bg`, `--surface`, `--text-hi`, `--accent`… without the `ops-` prefix; the map is one to one (`app.map` in [tokens.json](tokens/tokens.json)).
