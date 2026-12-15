# FAQ, evidence and who uses it

[← README](../README.md) · [Tiếng Việt](faq.vi.md)

## What changes when an agent follows the skills

**Design: every state is drawn and reviewed before any code.** Without the skill an agent codes one happy-path screen
at desktop width. With it, the agent writes a short spec, draws empty / loading / error / success at phone, tablet and
desktop width with your colours and fonts only, and a **second agent** reviews the drawing. A real review, trimmed:

```text
VERDICT: revise
BLOCKING
1. all 6 artboards · body text — uses a font the product doesn't ship → use the brand font token
3. no 768 px artboard — the header row (4 filter chips + button ≈ 560 px) cannot fit a tablet
4. grayscale view · "Copy hand-over" button — turns into a grey block as heavy as the filter chips:
   the hierarchy depends on colour alone → make the selected chip an outline, give the button its own row
```

**Backend: a failure looks like a failure to the UI.** Without the skill:

```js
// a user without access gets 200 and an empty list — the screen says "No bookings yet"
if (!canView) return Response.json([])
```

With `nextcore-dev`, every UI state has exactly one backend signal:

```js
if (!canView) return fail(403, 'FORBIDDEN', 'You can only see bookings for your own properties')
// UI: data: [] → Empty state · FORBIDDEN → Permission state · success: false → Error state
```

**Running agents: the third quick fix needs a diagnosis.** With the workflow skill's pre-commit hook:

```text
$ git commit -m "fix: cart total again"
third-patch: BLOCKED — src/cart.js already has 2 fix commits in the last 72h:
    2ac251f fix: cart total again
    6828023 fix: cart total rounding
Write a diagnosis before patching again: docs/diagnosis/<area>.md naming the file, with three sections —
  ## Symptom · ## Hypothesis · ## Observation
```

## Why these rules exist

Each one was added after the opposite happened on the live product and was measured:

| What happened | Rule that came out of it |
|---|---|
| 56 screen designs: 51 had no tablet layout, 29 used under 85% brand colours, 20 used a font the product doesn't ship | draw 3 widths; measure every design (*design card*) before approval |
| a permission error returned as HTTP 200 + empty list, so users saw "no data" instead of "no access" | one response shape; one backend signal per UI state |
| an auth check printed "OK" while skipping 53% of the route files | a gate must print what it checked ("728/739 routes, 11 exempt") |
| on a PHP service, 0 of 27 API endpoints checked the caller; two "temporary" upload endpoints let anyone overwrite PHP code | guard every endpoint and count them, on every stack |
| a background job reported SUCCESS for 23 days while its connection was dead | a job's status must reflect failures |
| 473 extension releases in 90 days, 2 commits that found a root cause; one feature took 11 releases of symptom patches | third patch to the same spot needs a diagnosis |
| docs said "76 routes without auth"; the real count was 0 | numbers in docs carry a date and get re-measured |

### What these numbers show, and what they don't

They come from one product, measured by the people who built it. They show that the problems are real and that the
tools find them. They are **not** independent evidence that the skills make a team faster:

| Shown | Not shown |
|---|---|
| the incidents above happened on a live product and were counted from its git, CI and logs | "productivity +X%", "bugs −Y%", "AI cost −Z%" — there is no controlled before/after, so we don't claim any |
| `slop-check`, `token-audit`, `third-patch` find these problems — you can check that on your own code in a minute | that the rules fit every team; they were tuned on one codebase |
| the tools have tests in CI (3 OS × Node 18/20/22) | outside review — the repo is new and nobody outside has reproduced these numbers yet |

The fastest way to judge it: run the tools on your repository and count what they flag that you agree with. If you
measure a before/after on a real project, [add it](https://github.com/kennetvn/nextcore-skills/issues/new?template=showcase.yml)
— that is the evidence this README can't supply on its own.

## Built with these skills

| Product | What it is | Stack |
|---|---|---|
| [homestaynextcore.org](https://homestaynextcore.org) | homestay booking in Vietnam, plus browser extensions for its operators; where every rule here was measured | Next.js, Prisma, MySQL, Chrome extensions |
| [NextCore Browser](https://nextcoreops.com/en/nextcore-browser/) | desktop app for running many browser profiles side by side, each with its own sign-ins, cookies and proxy; AI agents drive it over MCP. Every screen drawn before it was coded, with these skills | Electron, React, TypeScript, Playwright, MCP; Windows, macOS, Linux |

Using the skills or tools on something real? [Add your product](https://github.com/kennetvn/nextcore-skills/issues/new?template=showcase.yml)
— one line on what it is, your stack, and (if you have one) a number that changed. Lessons from products listed here
carry the product's name next to the rule they created.

### homestaynextcore.org and NextCore Browser by size

[![Size of homestaynextcore.org, its browser extensions and NextCore Browser: files, lines, pages, API routes, models, MCP tools, releases, commits and a COCOMO rebuild-cost estimate](https://raw.githubusercontent.com/kennetvn/nextcore-stats/main/size.svg)](https://raw.githubusercontent.com/kennetvn/nextcore-stats/main/quy-mo.json)

Recounted by CI on every push to the product (and daily), so it moves as the product grows; raw numbers in
[quy-mo.json](https://raw.githubusercontent.com/kennetvn/nextcore-stats/main/quy-mo.json). Git-tracked files only, non-blank lines; archived extension versions, generated
bundles, planning notes and images left out. Three code bases in one count: the web app, its browser extensions and the
NextCore Browser desktop app (its own MCP tools counted by name, releases by version tag). Built by one owner directing AI coding agents, with these skills written
along the way.

The cost rows are what the standard COCOMO model (basic, organic; the one `scc` prints) says it would take to rebuild
this from scratch — not a market price, revenue or a valuation. Read it as an order of magnitude: COCOMO counts lines,
and AI-written code tends to have more lines per feature than hand-written code, so it overstates. The gap between that
estimate and what actually happened is not a measurement of what the skills did — see
[what these numbers show](#what-these-numbers-show-and-what-they-dont).

## FAQ

<details>
<summary><b>Do I need Claude Code?</b></summary>

No. The skills are Markdown any agent can follow; the tools are Node scripts.

</details>

<details>
<summary><b>What is "Claude Design" in the docs?</b></summary>

Anthropic's canvas for drawing screens. You don't need it: the design tools
read plain `.html` mockups from any source.

</details>

<details>
<summary><b>Is my code sent anywhere?</b></summary>

No. Every tool reads local files and prints a report.

</details>

<details>
<summary><b>Where do the numbers come from?</b></summary>

From [homestaynextcore.org](https://homestaynextcore.org): its repository, CI and
production logs (the code is private). The rules are written so you don't need to know that product to use them.

</details>

<details>
<summary><b>What happened to `kennetvn/nextcore-design` and the old 147-skill catalogue?</b></summary>

The design repo was merged into
`plugins/nextcore-design` with its full history. The old catalogue (never measured on a real project) is kept at tag
[`legacy-v3.0.1`](https://github.com/kennetvn/nextcore-skills/tree/legacy-v3.0.1).

</details>
