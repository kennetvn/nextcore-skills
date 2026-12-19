# Adopting the gate

Read when: you are wiring `design-contract-lint` into a repo, or the first run on existing code prints hundreds of lines.

## Pre-commit and CI

```bash
# package.json
"scripts": { "lint:design": "design-contract-lint src --tokens src/styles/tokens.css --scope acme --strict" }
```

Pre-commit: run it on the staged `.css` / `.html` only —

```bash
git diff --cached --name-only --diff-filter=ACM | grep -E '\.(css|html)$' | xargs node path/to/design-contract-lint.mjs --tokens src/styles/tokens.css --scope acme
```

CI: one step `npm run lint:design`. The exit code is the contract: 0 clean, 1 findings, 2 bad arguments.

Run it from a clone of this repo without installing: `node plugins/design-contract/skills/design-contract/scripts/design-contract-lint.mjs …`;
installed with `nextcore-install --skills contract`, it is under `.claude/skills/design-contract/scripts/` (or `.nextcore/design-contract/scripts/`).

## Several token files

Repeat `--tokens`: `--tokens src/styles/tokens.css --tokens src/styles/tokens-dark.css`. Each is a token file (hex allowed in
custom-property declarations, owner of the names it declares). A page that links stylesheets by relative `<link>` has them loaded
automatically; stylesheets reached through `@import`, a bundler or a CDN are not followed — pass them as arguments.

## An existing codebase

The first run on code that predates the contract finds hundreds of hex colours. Do not turn the gate off, and do not fix everything in one PR.

1. Run once with `--json`, count errors per rule: that is the baseline.
2. Fix the cheap, high-signal rules first in their own PRs: `important`, `transition-all`, `reduced-motion`, `loop-infinite`.
3. Move colours: one PR per screen, hex → `var(--ds-*)` (add the missing token to the token file with its measured contrast).
4. Until the repo is clean, gate **new and changed files only** (the pre-commit one-liner above). A repo-wide ratchet works too:
   store the error count per rule in a file and fail when any count goes up.
5. When a rule reaches zero, remove it from the "allowed to fail" list. Never raise a count to make a PR pass.

## Exceptions, honestly

`--skip rule` applies to the whole run, so scope it by path: lint the exception directory in a separate invocation with its
own `--skip`, and say why in the commit message. A third-party widget stylesheet you vendor belongs in that directory; your own
screens never do.

## What a green run proves

That the rules in `rules.md` hold in the files that were read. It does not prove the page looks right, is accessible, or is fast.
It makes the next review start from design questions instead of "who wrote `#ff8a3d` here".
