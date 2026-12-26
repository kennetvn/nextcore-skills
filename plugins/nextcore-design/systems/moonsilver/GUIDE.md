# Styling a screen with MoonSilver, step by step

[Tiếng Việt](GUIDE.vi.md) · [Cases](CASES.md) · [Tokens](tokens/tokens.css) · [Components](components/components.css) · [Demo](../../../../showcase/moonsilver/demo/index.html) · **[Phone](MOBILE.md)**

MoonSilver is the design language of **NextCore Browser**: a calm control room for one person running many jobs at once.
Dark, deep, a few meaningful lights. This guide is the order of work. Skip a step and the screen drifts.

Before any layer: [interface integrity](../../skills/nextcore-design/references/interface-integrity.md) — brand marks, true numbers, privacy, honest prompts. It outranks every style rule below.

Five layers: **1 foundation** (tokens) · **2 components** · **3 screen patterns** · **4 wording** · **5 fixed cases**.
Build bottom-up; never style at a higher layer what a lower layer already decides.

## 0. What the screen is for

Write one sentence: *who* opens it, *what* they decide here. "A person checks which jobs failed overnight and reruns one."
If you need two sentences, it is two screens. The sentence becomes the page title's job and decides the one primary button.

## 1. Read the brief, list the states

Write the data first, real shape, invented values: 4 rows, one failed, one waiting. Then list the states this screen can be in:
**empty · loading · error · partial · full · long text · one item**. A state that cannot happen is written "n/a", not drawn.
The demo's [states pattern](patterns/states.html) shows the three that people forget.

## 2. Pick tokens — never values

| Need | Token | Rule |
|---|---|---|
| page / block / card surface | `--ms-void` / `--ms-deep` / `--ms-s1` | ~70 / 20 / 10 % of the screen |
| text | `--ms-ink` · `--ms-ink2` · `--ms-ink3` | body ink2 or better; ink3 only for hints (≥ 4.5:1 on void) |
| the one primary action | `--ms-btn` | ≤ 3 % of the screen, **one per screen** |
| highlight (a word in the title, the selected tab) | `--ms-acc*` | ≤ 5 % |
| state | `--ms-ok · bad · wait · skip` | state only, never decoration |
| gaps | `--ms-sp-1…7` (4 · 8 · 12 · 16 · 24 · 32 · 48) | nothing between the steps |
| corners | `--ms-r-sm 6 · md 10 · lg 14 · pill` | button/input md, card/lane/dialog lg |
| control height | `--ms-h-sm 32 · md 36 · lg 44` | touch (≤ 720 px) is 44, always |
| depth | `--ms-z-flat · raise · float` | blur only on bars and floating layers |
| motion | `--ms-t-fast .15 · base .25`, `--ms-ease` | transform / opacity only; honour reduced-motion |

Not on the list? You do not need it yet. A hex colour, a `13px` gap or a `7px` radius in a screen file is a defect.

## 3. Build components, don't draw them

Use [components.css](components/components.css) as is: `ms-btn`, `ms-field`/`ms-input`/`ms-select`, `ms-tabs`, `ms-pill`/`ms-chip`,
`ms-card`, `ms-table`, `ms-lane`, `ms-menu`, `ms-dialog`, `ms-toast`, `ms-state`/`ms-skel`. Each has a page with every state in
[components/](components/button.html). Rules that decide most arguments:

- A **pill** is a state; a **chip** is a value. Never both for the same fact.
- A **card** is the click target — no button inside it. A **lane** is a row of a job: number · name + sub · numbers · state.
- A dialog has at most two actions, the primary on the right. A toast is one line of fact; an error stays until dismissed.
- Icons: 16 px (20 px in an empty state), 1.75 stroke, `currentColor`, outline. No emoji as icons.
- Need a variant that does not exist? Add it to the component file for everyone, not to the screen.

## 4. Assemble a screen pattern

Pick the nearest of [app-frame](patterns/app-frame.html) · [list](patterns/list.html) · [detail](patterns/detail.html) ·
[settings](patterns/settings.html) · [states](patterns/states.html). Header: left = one-line title + a sentence + numbers + at most 2 buttons;
the page's visual centre goes right. Card grid: `repeat(auto-fill, minmax(min(100%, 272px), 1fr))`, gap 12.

## 5. Look, then fix (the step people skip)

Open the page at **1440** and **390** in a real browser and look at it for a minute before any tool. Then list what you see, not what you meant.
Real example, first render of the app frame:

| Before | After |
|---|---|
| ![before 1440](../../../../showcase/moonsilver/screenshots/before/app-frame-1440.png) | ![after 1440](../../../../showcase/moonsilver/screenshots/app-frame-1440.png) |
| ![before 390](../../../../showcase/moonsilver/screenshots/before/app-frame-390.png) | ![after 390](../../../../showcase/moonsilver/screenshots/app-frame-390.png) |

What the look found: (1) the "07:30 · 3 steps" column drifted left and right row by row — each lane was its own grid with an `auto` last
column, so a wider pill moved everything. Fix: the state column is a fixed `148px`. (2) at 390 the search box collapsed to an icon and sat
on top of the nav. Fix: below 720 px the bar becomes two rows. (3) at 390 the state pill stretched across the card; fix `justify-self: start`.
None of the three is visible in a token table. All three are visible in one minute of looking.

## 6. Run the gates

Measure in the page, not in your head (see [CASES.md](CASES.md) for what each number once caught):

```js
// paste in the console of the page; run it while sweeping the width 320 → 2560 in 8 px steps, not only at 390 and 1440
const bad = [...document.querySelectorAll('button,a,input,select,textarea')].filter(e => e.getBoundingClientRect().height < 32)
const radii = [...new Set([...document.querySelectorAll('*')].map(e => getComputedStyle(e).borderTopLeftRadius))]
console.log({ overflowX: document.documentElement.scrollWidth > innerWidth, smallTargets: bad.length, radii })
```

Looking at 1440 and 390 is for the eye. Measuring is a sweep: devices come in every width, so a check at two or four fixed widths misses the break between them. Sweep the width 320 → 2560 px in 8 px steps, then each `@media`/`@container` breakpoint −1 / 0 / +1 px, then zoom 125 % and 150 %, OS text size 200 %, and a short window (600 px tall). Report failures as ranges («breaks 1088–1136 px»), not points. Image similarity against the prototype only applies at widths that have a prototype.

Pass when: no text box overflows its parent anywhere on the page (scrollWidth ≤ clientWidth for every element) · no horizontal overflow · 0 targets under 32 px (0 under 44 at ≤ 720) · radii ⊆ {0, 6, 10, 14, 999} · text ≥ 4.5:1 ·
`prefers-reduced-motion` turns every animation off · each state in step 1 rendered once.

## 7. Wording

Say the job, not the slogan: "4 jobs, 1 failed overnight." Real numbers with a date. A feature that is not there says "Coming" or is not shown.
Sentence case, no exclamation marks, no em-dash decoration, no all-caps with letter-spacing. Demo data is invented and anonymous.
