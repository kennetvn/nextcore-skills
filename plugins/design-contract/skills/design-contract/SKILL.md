---
name: design-contract
description: "Hold a UI to a written contract and gate it with a lint. Use when a project has (or needs) a design 'soul' as tokens and rules: before writing CSS for a screen, when reviewing a prototype or PR for raw hex, !important, transition: all, duplicate classes, inconsistent class names or runaway animation, and when wiring a pre-commit / CI gate for HTML and CSS."
---

# design-contract — rules an agent can be held to

A look that lives only in a mock-up decays: the third screen invents a new orange, the fifth redefines `.card`,
the tenth spins a background loop that keeps a laptop fan running. A *contract* is the look written as rules a script
can check. Five rules, one gate (`scripts/design-contract-lint.mjs`), read the rules before you write CSS, run the gate before you hand over.

## The contract

| # | Rule | Gate rule id |
|---|---|---|
| 1 | **Token-only.** A colour is written once, as hex, in the token file (`:root`, `[data-theme]`, `@theme`). Everywhere else — CSS, inline `style`, SVG `fill`/`stroke`, strings in scripts — it is `var(--ds-…)` or `currentColor`. A page never redeclares a token. | `hex-outside-token` · `raw-color-fn` · `token-redeclared` · `undefined-var` |
| 2 | **Names.** `{scope}-{block}__{element}--{modifier}`: lowercase, hyphens inside a part, `__` for a part of a block, `--` for a variant. `is-*` / `has-*` / `js-*` are state hooks. One block, one stylesheet. | `class-name` |
| 3 | **One class, one address.** A bare `.block { }` is declared once. Context goes in a scoped selector (`.hero .block`), size in `@media`, state in `:hover` / `[aria-pressed]` — never a second `.block { }`. | `class-redeclared` |
| 4 | **No force.** No `!important` (one exception: switching motion off inside `prefers-reduced-motion`). Win by order or selector. | `important` |
| 5 | **Motion budget.** Animate only `transform` and `opacity` (`translate` `rotate` `scale` `visibility` too). Name the properties — never `transition: all`. An infinite loop runs only on `:hover`/`:focus`, or stops when idle (off-screen / tab hidden). Every page that moves has a `prefers-reduced-motion` block that turns it off. | `transition-all` · `motion-layout` · `motion-paint` · `loop-infinite` · `reduced-motion` |

Why each rule exists, the numbers behind the motion budget, and what the gate cannot see: `references/rules.md`.
The budget in one table: `references/motion-budget.md`.

## Use it

1. **Before CSS.** Open the token file. Need a colour, radius, space, duration that is not there? Add it **to the token file**
   with its role and the contrast you measured — not to the page. A starter token file: `templates/tokens.example.css`.
2. **While writing.** Pick the block name first (`acme-card`), write its elements as `acme-card__title`, variants as `--wide`.
   One block per file once the screen leaves the prototype.
3. **Before handing over.** From the project root:

   ```bash
   node <skill>/scripts/design-contract-lint.mjs src --tokens src/styles/tokens.css --scope acme
   ```

   Exit 1 on any error. `--strict` makes warnings fail too (use it for app code; a prototype may live with warnings).
   `--json` for tools, `--skip rule,rule` to switch a rule off *with a reason in the PR*.
4. **A prototype is allowed to be looser than the app.** `class-name` is a warning in `.html`, an error in `.css`;
   `raw-color-fn` (`rgba(0,0,0,.2)` shadows) and `motion-paint` (a colour fade on hover) are warnings everywhere. The hard
   errors — hex, `!important`, `transition: all`, layout animation, uncontrolled loops, no reduced-motion — hold from the first prototype,
   because they are the ones that are expensive to unpick later.
5. **Wire the gate** once: `references/adopting.md` (pre-commit, CI, a monorepo with several token files).

## Example run

`tests/fixtures/` holds a page that passes and a page that fails on purpose:

```text
$ design-contract-lint tests/fixtures/good --tokens tests/fixtures/good/tokens.css --scope acme --strict
design-contract-lint: 0 error(s), 0 warning(s) in 2 file(s) — ok

$ design-contract-lint tests/fixtures/bad/page.html --tokens tests/fixtures/good/tokens.css --scope acme
tests/fixtures/bad/page.html:9   error  hex-outside-token  #FF8A3D in "background" — use var(--token); hex lives only in the token file
tests/fixtures/bad/page.html:10  error  class-redeclared   .acme-card is already declared at tests/fixtures/bad/page.html:9 — one class, one address; …
tests/fixtures/bad/page.html:13  error  transition-all     transition on .acme-menu a animates every property — name them (transform, opacity)
…
design-contract-lint: 14 error(s), 3 warning(s) in 1 file(s) — FAIL
```

A real warm-palette landing page written to this contract: 0 errors with its token file; its first, hex-everywhere prototype: 44 errors.

## When the contract and the design disagree

The contract serves the look, not the other way round. A rule that blocks something the design really needs
(a brand gradient that must be an image, a third-party widget with its own colours) gets a documented exception —
`--skip <rule>` on that path, one line in the PR saying why — never a silent workaround such as `color: #fff` in a
variable named `--ds-white-ish`. If a rule is skipped on most files, the rule is wrong: change it in the contract.

## What this skill does not do

It does not pick colours, check contrast or spacing, run a browser, or measure frame rate. Contrast and layout are measured by
`nextcore-design` (`token-audit`, `design-card`); the gate here only guarantees that what you measured stays the only source.
