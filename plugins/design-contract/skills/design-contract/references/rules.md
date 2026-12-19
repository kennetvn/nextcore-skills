# The contract, rule by rule

Read when: you are about to argue with the gate, add an exception, or write the contract for a new product.

Every rule below has the same shape — **what it forbids · why · how the gate decides · what it cannot see**. The gate is
`scripts/design-contract-lint.mjs`; each rule id is what it prints and what `--skip` takes.

## 1. Token-only colour

**`hex-outside-token` (error)** — a hex colour (`#fff`, `#FFC83D`, `#FFC83D80`) outside a custom-property declaration in a token scope.
- *Why.* A palette change must be one edit. Every literal hex is a copy that the edit will miss, and the miss shows up as one
  orange that is slightly different on one screen.
- *Decides.* Token scope = `:root`, `html`, `:host` (with attribute/class/pseudo suffixes such as `:root[data-theme=dark]`),
  a bare `[data-theme=…]`, a bare `.dark` / `.light`, `@theme`, `@property`, or **any** file passed with `--tokens`. Only a
  custom-property declaration (`--x: #fff`) is exempt there; `color: #fff` inside `:root` is still an error. Also scanned: `style=""`,
  SVG `fill` / `stroke` / `stop-color` / `flood-color` / `lighting-color` / `color` attributes, and quoted hex strings
  in inline `<script>`. Skipped: comments, `url(#fragment)`.
- *Cannot see.* A colour assembled in JS from numbers, a hex in an external `.js`, an image. A quoted `'#add'` in a script that is an
  element id will be reported — rename the id or `--skip` that file.

**`raw-color-fn` (warning)** — `rgb(0 0 0 / .2)`, `rgba(…)`, `hsl(…)`, `oklch(…)` with literal numbers.
- *Why.* Same copy problem as hex, but shadows and scrims are everywhere in prototypes, so it nags instead of blocking. Prefer
  `color-mix(in srgb, var(--ds-ink) 14%, transparent)` or a shadow token. Not reported: `rgb(var(--x) / .5)`, relative colour (`from`), `color-mix`.

**`token-redeclared` (error, needs `--tokens`)** — a page or component stylesheet declares a custom property the token file already owns.
- *Why.* Two definitions mean the page you are looking at is not the product. The token file wins everywhere or nowhere.
- *Decides.* Declared in a token scope, outside a `--tokens` file, same name as a token there.
  Component-local custom properties (`--c`, `--tilt`) are fine — that is how a button variant swaps its colours.

**`undefined-var` (error)** — `var(--x)` with no fallback and no declaration of `--x` in the page + its linked stylesheets + `setProperty('--x', …)` in its scripts.
- *Why.* An undefined variable computes to nothing: the declaration silently vanishes, the element loses its background, and no error is shown anywhere.

## 2. Names — `{scope}-{block}__{element}--{modifier}`

**`class-name` (error in `.css`, warning in `.html`)**
- *Why.* The scope keeps your classes apart from a framework's and from a widget someone embeds; `__` / `--` make the
  structure readable from the class alone, so "what breaks if I delete this block" is a grep.
- *Decides.* Each part: lowercase letters/digits, single hyphens inside. At most one `__` and one `--`. With `--scope acme`, the class must
  be `acme` or start `acme-`. `is-*`, `has-*`, `js-*` are state/behaviour hooks and are not checked. Attribute selectors are not classes.
  Classes in `class=""` attributes are checked as well as in selectors. A class containing `{`, `$`, `<` or `%` (a template expression) is skipped.
- *Why a warning in HTML.* A prototype is drawn fast; names are fixed when it becomes app code (the `.css` is the gate).
  Use `--strict` to make it fail in HTML too.

## 3. One class, one address

**`class-redeclared` (error)** — a rule whose selector is exactly `.block` (alone, or as one member of a list) outside any `@media` /
`@supports` / `@layer`, declared twice in the same page (including its linked stylesheets).
- *Why.* The second declaration silently wins by order, the first one stays in the file as a lie, and moving either file reshuffles the page.
- *Allowed.* `.block:hover`, `.block[aria-pressed=true]`, `.parent .block`, `@media (…) { .block { } }`.
- *Cannot see.* The same class declared in two stylesheets that are never loaded together; a declaration in a `<style>` that is
  injected by script.

## 4. No force

**`important` (error)** — `!important` anywhere, except in a rule inside `@media (prefers-reduced-motion …)`.
- *Why.* It ends the specificity conversation by making the next override louder; the codebase then ratchets one way.
- *The exception.* "Switch off every animation and transition" must beat every component rule, which is the one case where force is the point.

## 5. Motion budget

See `motion-budget.md` for the table. Rule ids:

| id | severity | fires on |
|---|---|---|
| `transition-all` | error | `transition: all …`, `transition-property: all`, or a transition that names no property (`transition: .3s`) |
| `motion-layout` | error | a transition or `@keyframes` frame that animates `width`, `height`, `min-/max-*`, `top/left/right/bottom`, `inset`, `margin*`, `padding*`, border widths, `font-size`, `line-height`, `letter-spacing`, `flex*`, `grid*`, `gap`, `display`, `position` |
| `motion-paint` | warning | the same for any other property (`background`, `color`, `box-shadow`, `border-color`, `filter`, `clip-path`…) |
| `loop-infinite` | error | `animation: … infinite` on a selector that is not `:hover` / `:focus` / `:focus-visible` / `:focus-within` / `:active`, when the page has no idle pause |
| `reduced-motion` | error | any transition, animation or `@keyframes`, and no `@media (prefers-reduced-motion)` |
| `reduced-motion-empty` | warning | the reduced-motion block exists but contains no `animation` / `transition` declaration |

- *Idle pause* = the page's scripts mention `IntersectionObserver` or `visibilitychange`, or its CSS sets `animation-play-state`.
  The gate checks the **presence** of a mechanism, not that it works — a loop you wired to an observer still needs one look in the
  browser (`references/motion-budget.md`, "Check it").
- A `var(--t)` as a whole transition value cannot be read statically and is skipped, not flagged.
- Why layout is an error and paint a warning: layout work happens on the main thread every frame and drags everything below it; a
  colour change on hover repaints one element for 200 ms. Both break "only transform and opacity", only one breaks the page.

## What the gate does not judge

Contrast, type scale, spacing rhythm, tap-target size, copy, whether a screen is good. A contract that claims to catch those is
a contract nobody trusts. Measure them where they are measured (`nextcore-design`) and keep the *result* in the token file.

## Writing the contract for a new product

1. Pick the **scope** (`acme`, 2–6 lowercase letters) and the **token prefix** (`--ds-`).
2. Write the token file first: colour roles (background, surface, ink, ink-soft, one accent per job), radii, spacing step, shadow
   kinds (two is plenty), durations and easings. Put the *measured* contrast next to each text/background pair in a comment.
3. Decide which warnings your project promotes to errors (`--strict` for app code is the usual answer).
4. Put the command in pre-commit and CI (`adopting.md`), run it on the existing code once, and decide: fix, or record a ratchet
   (`adopting.md`, "An existing codebase").
