# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) · versioning: [SemVer](https://semver.org/).

## [Unreleased]

### Added
- `deploy-integration`: Kubernetes / Helm / Argo CD (GitOps) road in `references/channel-detection.md` + `references/gitops-argocd.md` and `templates/deploy-profile.gitops.example.json`, measured on a live `k3s v1.35.5` + `Helm v3.22.2` + `Argo CD v3.6.7` cluster (#44).
- `slop-check` rule `missing-a11y-name` (warn): icon-only `<button>` without `aria-label` / `aria-labelledby` / `title`, and `<img>` without `alt` (`alt=""` is fine) (#22).

### Fixed
- `slop-check`: stop `missing-a11y-name` from flagging prose or regex literals mentioning `<img>` without a source attribute, and stop `round-number` from matching `if (n > 4000) ...` comparisons (#9).
- `slop-check` rule `focus-removed` (warn): `outline: none` / `0` / Tailwind `outline-none` with no `:focus-visible` replacement for the same element (#21).
- `slop-check`: scan Phoenix HEEx/EEx (`.heex`, `.eex`), Go templ (`.templ`), MDX (`.mdx`) and Pug (`.pug`) templates, with two-way fixtures for each (#20).
- **token-audit** — read dark modes in Style Dictionary / Tokens Studio (`dark` sets), DTCG (`$extensions` modes), and Figma variable exports (`Dark` mode / `valuesByMode` + aliases). (#19)
- **token-audit** — read MUI / styled-components / Emotion theme objects (`createTheme({ palette })` or exported `theme.{js,ts}`) mapped to `--palette-<group>-<key>`, pairing `text.*` on `background.*` and `contrastText` on `main`. (#18)
- **token-audit** — read Jetpack Compose `.kt` `lightColorScheme(...)` / `darkColorScheme(...)` and `val X = Color(0xFF...)` definitions mapped to `--compose-<role>` with automatic `onX` on `X` pairing. (#17)
- **token-audit** — read Flutter `.dart` `ThemeData` / `ColorScheme` definitions (`Color(0xAARRGGBB)`, `Colors.<name>`, `darkTheme:` / `Brightness.dark`), auto-pairing `onX` on `X`. (#16)
- **token-audit** — read iOS asset catalog colour sets (`*.xcassets/**/*.colorset/Contents.json`) with sRGB / display-P3 floats, 0–255 ints, hex components, and `luminosity: dark` appearances. (#15)
- `nextcore-workflow` 1.5.7: "Work you find yourself" in `references/autonomy-and-issues.md`. A proposal carries a goal, a reproduced number, the expected change and a duplicate check; the owner approves.
- `docs/autopilot-ncb.md` and `.vi.md`: project direction and the proposal box in NextCore Browser 0.3.224.
- `vn-ecommerce-filing`: flow diagrams of the agent's checks and procedure (`docs/flow.vi.html`, three PNG pages, Vietnamese).

## [1.19.3] - 2026-12-27

### Fixed
- MoonSilver `toast()` still covered the composer for people who turned on reduced motion.

## [1.19.2] - 2026-12-27

### Added
- MoonSilver `mobile.js`: `growText(textarea)`, for engines without `field-sizing`. A strip of your own counts as docked with `data-dock`.

### Fixed
- MoonSilver `toast()` stood on the composer. It now measures the tab bar, composer, live line or sheet foot and moves when the keyboard opens.
- MoonSilver composer never grew: a fixed `height` beat `field-sizing: content`.

## [1.19.1] - 2026-12-27

### Added
- `mobile-audit`: rule `touch`, two boxed controls in the same pane with less than 4 px between them.

### Fixed
- MoonSilver `mobile.css`: a button that follows other content inside a sheet body keeps a 16 px gap (it stood on the last option).

## [1.19.0] - 2026-12-27

### Added
- **MoonSilver on a phone.** A second set of parts for a phone page, an installed web app or an app shell: `tokens/mobile.css` (five text sizes in
  rem, 48 px targets, safe area and keyboard as one dock), `components/mobile.css` (frame, tab bar with a raised middle place, sheet, ask card, hold to
  confirm, composer, live line, rail from 720 px), `components/mobile.js` (keyboard, sheet, hold, toast with Undo, allowance moon), a gallery and
  fourteen rules in `MOBILE.md` / `MOBILE.vi.md`. `tokens/tokens-light.css`: the light variant.
- **`mobile-audit`**: opens a page or a URL with a notch and a home bar, sweeps 320 to 480 px plus tablet widths over every state and text size, and reports
  sideways scroll, a dead band at the bottom, targets under 44 px, controls under the system bars, small, cut, tight, overlapping or pale text. No dependencies, uses the
  Chrome that is installed. Five new cases in MoonSilver's `CASES.md`.

### Changed
- **product-film renders only what changed.** `film-render film` keeps 2 s parts beside the film and reuses a part whose
  probe frames look the same (`--no-cache` to render everything). Parts are encoded once at delivery quality and joined
  by stream copy, so the second full-length encode is gone.

### Fixed
- **product-film, after the first film made by someone who did not write it.** `ui-extract`: pictures served by an image proxy
  (`/_next/image?url=…webp&w=640`) became the server's error text; `border-style: solid` without its width drew 3px boxes;
  `<br>` was lost and two-line titles were forced onto one; closed `<details>` content, every option of a `select` and every
  hidden sprite symbol (in black) were drawn. `film-check`: a fade counted as flashing, cuts between dark scenes were not
  seen and fast exits were counted as off-beat cuts; `film-render` now writes `<film>.cuts.json` and the check judges that.
  New: `ui-extract --parts` / `--before-file`, `beat-map --drop`, the `--film-dust` token.

### Added
- **vn-ecommerce-filing: a new skill and a gate.** Notify or register a website or app with the Vietnamese authority (thông báo / đăng ký
  website Bộ Công Thương), or change and close that filing. Written from the E-commerce Law 122/2025/QH15 and Decree 248/2026/ND-CP, in force since
  2026-07-01: agents asked without it quoted the repealed decrees, sent notifications to the Ministry instead of the province and gave 7
  working days for changes instead of 20. The order is law re-check, case from evidence, audit of the whole site, dossier, draft on the
  portal, the person's yes to that exact dossier, submit, follow-up. `filing-check` has `case` (type, procedure, authority, days, deadline,
  who may not own the platform), `site` (required contents on the public pages; it can say "seen" or "missing", never "pass") and `gate` (shut for an
  unread item, a pass without evidence, a law check older than 30 days or a site not scanned that day; a policy or contact page edited after
  the approval voids the approval). Five references, a one-page summary and
  a policy outline in Vietnamese. `descriptionsBudget` 3034 → 3440: the seventh description is always loaded.
- **product-film: a new skill and four tools.** A product intro film cut to any song, made from the product's real interface. `beat-map` (tempo, tracked beats, kicks, drop, breaths, endings, splices), `ui-extract` (real components with computed styles and demo data, a list of what looks private), `film-render` (audit, stills, contact sheet, 60 fps film with motion blur and music) and `film-check` (cuts against the beat, freezes, loudness, flashes), plus a working template and five references. Measured on a 72 s film: 26 of 26 visible cuts within 80 ms of the beat; on five songs from 80 to 149 BPM, 69–91 % of strong kicks sit on the tracked beats. Installed on request: `--skills film`.
- **nextcore-workflow: never ask for a login on your own web.** New section in `references/autonomy-and-issues.md` and one anti-pattern row in SKILL.md: a web or app in the repo whose database or server you administer gets a marked test account, a self-signed session and a self-granted feature to measure — no username, password or OTP requests, no parking the task for a person. Only third-party services need a human. Guard rails: marked accounts only, no customer accounts, no fake paid records, signing keys stay on the server, lock the test account after measuring.
- **design-contract: a new skill and a gate.** The look as five rules a script can check — colour only through tokens (hex lives in one file, a page never redeclares a token), class names `{scope}-{block}__{element}--{modifier}`, one class one address, no `!important` / `transition: all`, and a motion budget (transform and opacity, loops stop when idle, a `prefers-reduced-motion` block). `design-contract-lint` (zero dependencies, 13 rules, `--tokens` `--scope` `--strict` `--json` `--skip`) reads HTML and CSS: a tokenised warm-palette landing page passes with 0 errors, its hex-everywhere first prototype fails with 44. Fixtures: one good page, one page that breaks every rule, warn-only and edge cases; 11 tests. Install with `--skills contract`. The load map gained the route and the descriptions budget went 2400 → 2768 bytes for the fifth description. (Two load-map tests were already red on `main` before this change — nextcore-design's SKILL.md is 15,989 bytes against a 15 KB cap; not touched here.)
- **nextcore-workflow: read your gates' signals.** New section in `references/enforcement-tiers.md` and one line in SKILL.md §1: a gate bypassed more often than obeyed is a wrong rule; log refusals and bypasses; block on the real conflict, not a label; a CI check red 77% of the time carries no signal. New case `cases/process/a-gate-bypassed-more-than-obeyed-is-a-wrong-rule.md` (201 of 217 bypasses on one lock gate, 14 days).
- **App screenshot for directory listings.** `docs/screenshots/nextcore-browser-mcp-library.png` (NextCore Browser, MCP library screen, no account details) so MCP and plugin directories can link one real image.
- **Load map, routing test and byte budget.** `node scripts/load-map.mjs` measures what an agent opens for each kind of
  task (16 routes, in order, bytes and ≈ tokens, before → after); the table is in AGENTS.md §4 and `docs/load-map.json`
  holds the budgets. `npm test` fails when a route or the four descriptions grow past their budget, and checks that 40
  sample task sentences each route to one skill. nextcore-design's SKILL.md went from 19,136 to 13,881 bytes and
  nextcore-workflow's from 15,267 to 12,636: the long sections moved word for word into `references/` behind a "read when"
  line (a line-by-line diff of both skills found no rule lost). The small-UI route dropped 27%. (#48)
- **Cases from real incidents:** payments (a compensation state reconciliation had no marker for), a CDN edge serving old static files for 4 hours, a cross-schema delete cascade the counting account could not see, two AI-agent safety cases (a delete probe on a real row; a stuck approval that runs late), and the first Facebook playbook with a measured trap.
- **README in Spanish, Chinese, Japanese and Portuguese** (`README.es.md`, `.zh.md`, `.ja.md`, `.pt.md`), linked from the language line; prose translated, commands and numbers unchanged; native review welcome.
- **`issue-claim` on GitLab and Gitea / Forgejo.** The forge is read from `git remote origin` (or `--host`); one adapter
  per forge behind the same claim logic — GitLab through `glab api`, Gitea / Forgejo / Codeberg through REST with
  `$GITEA_TOKEN`; no new dependency. Tested with a stand-in `glab` and a local fake Gitea server (claim, collision,
  `release --close`, nested groups). `commit-trail` accepts GitLab's `group/sub/project#12`. (#46)
- **`nextcore-starter --agents cursor,copilot,windsurf`.** One marked block each in `.cursor/rules/nextcore-starter.mdc`
  (with `alwaysApply` frontmatter when the file is new), `.github/copilot-instructions.md` and `.windsurfrules`; a re-run
  replaces only the block, your own text stays. The default is still `claude,codex,gemini`. (#45)
- **deploy-profile-check reads GitLab CI and five PaaS providers.** Channel `gitlab` is compared with `.gitlab-ci.yml`
  (branches, `changes:`, `when: manual`, `$VARIABLES`, `tags:`); `paas` targets for Vercel, Netlify, Fly.io, Render and
  Railway are compared with their config (file exists, build command, app name) and must have a public URL in `verify`.
  Fixtures for a match and each drift, schema doc updated. (#42, #43)

### Changed
- **Repository layout.** Every tool keeps its command name — `npx -y -p github:kennetvn/nextcore-skills <tool>` and the
  `/plugin install …@nextcore` names work as before; only the files moved (`git mv`, history kept). A plugin holds what
  gets installed plus its own `tests/`; release CLIs live in `cli/`, repo maintenance in `scripts/`, design-system demos
  and screenshots in `showcase/<system>/` (never installed), long-form docs in `docs/`. README and README.vi are down to
  ≤ 120 lines; nothing was dropped, it moved to `docs/*.md`. The link test now checks `#anchors` too (it found 4 dead
  ones), and a layout test fails when a `*.test.mjs` is missing from `npm test` or sits outside `cli/tests/` /
  `plugins/<plugin>/tests/`. Design systems go in `plugins/nextcore-design/systems/<name>/`.

  | Old path | New path |
  |---|---|
  | `tools/nextcore.mjs` · `nextcore-install.mjs` · `nextcore-starter.mjs` · `telemetry.mjs` | `cli/…` (same names) |
  | `tools/cases-index.mjs` · `gen-demo-svg.mjs` | `scripts/…` |
  | `tests/hub.test.mjs` · `telemetry.test.mjs` | `cli/tests/…` |
  | `tests/hub.test.mjs` doc-drift + third-patch tests | `plugins/nextcore-workflow/tests/workflow-tools.test.mjs` |
  | `tests/workflow-github.test.mjs` · `workflow-commit-trail.test.mjs` · `fixtures/fake-gh.mjs` · `fixtures/drift/` | `plugins/nextcore-workflow/tests/…` |
  | `tests/starter.test.mjs` | `plugins/nextcore-starter/tests/starter.test.mjs` |
  | `tests/deploy-profile.test.mjs` · `fixtures/deploy/` | `plugins/deploy-integration/tests/…` |
  | README: Quick start (long), Install the skills | `docs/install.md` (+ `.vi.md`) |
  | README: The four skills | `docs/skills.md` |
  | README: The tools, Try it in one minute, Works with your stack | `docs/tools.md` |
  | README: What the install sends | `docs/telemetry.md` |
  | README: What changes, Why these rules exist, Built with, FAQ | `docs/faq.md` |
  | README: NextCore Browser, Who maintains this | `docs/autopilot-ncb.md` |
- **License: MIT → PolyForm Noncommercial 1.0.0.** Free for personal, study, research and noncommercial use; commercial use (selling, rebranding, paid services, inside a company's product) needs a separate license (https://nextcoreops.com/en/contact/). Releases up to `5872099` stay MIT. New `NOTICE` (required notice + MIT history + outside contributions still under MIT), `TRADEMARKS.md` (names and logos not licensed), `CLA.md` (contributors grant NextCore the right to relicense).

### Fixed
- **`nextcore update --check` cut its notes short on macOS.** It called `process.exit()` right after printing ~20 KB to a
  pipe; macOS pipes are async, so the reader got only the first version (CI: node 18 · macOS red on 2 of the last 3
  runs). It now waits for stdout to drain before exiting.

### Added
- **nextcore-design — two more design systems, PineGrid and NextCore Ops.** `systems/pinegrid/` (homestay booking: night strip, stay card, host sheet grid, light + dark, self-hosted Vietnamese Literata and IBM Plex Sans) and `systems/ops/` (operations console: eight dashboard themes copied from the app, compact table-first components, a warm public home frame). Each has tokens (+ `tokens.json` mapped one to one to the app), components with every state, five patterns, GUIDE.md / GUIDE.vi.md and CASES.md; demos and 1440 / 390 screenshots in `showcase/`. Measured on every demo page at both widths: 0 horizontal overflow, 0 tap areas under 44 px touch / 32 px desktop.
- **nextcore-design — second design system, HABI · EmberGlow.** `plugins/nextcore-design/systems/emberglow/`: tokens (`--eg-*`, one-to-one with the shop app's `--habi-*` in `tokens.json`), components with every state, five patterns (landing, back office, monthly P&L, sign-in, states), GUIDE (en/vi) and 9 fixed cases. Demo + 1440/390 screenshots in `showcase/emberglow/` use the shop's real menu and prices, no guest data. Building the demo caught the system's own reset bug (`.eg-root a` outranking `.eg-btn`, 1.34:1) — kept as the GUIDE's before/after. `systems.test.mjs` now checks screenshot parity for every system.
- **Anonymous install counter (opt-out).** `nextcore-install`, `nextcore-starter` and `nextcore all`/`update` send ONE GET to `api.nextcoreops.com/api/skills/ping` after a successful install: command, version, `--agent`, OS — nothing else (no IP / id / path stored). Off with `NEXTCORE_TELEMETRY=0` or `DO_NOT_TRACK=1`; never with `--dry-run`; silent on error, 1.5 s cap. README + AGENTS.md say what is sent; `tests/telemetry.test.mjs` proves env off ⇒ 0 calls.
- **token-audit** — read Android `values/colors.xml` and dark `values-night` palettes, including ARGB values and `@color` references.
- **token-audit** — read Style Dictionary and Tokens Studio JSON, flatten nested color groups, and resolve dot-path aliases.
- **nextcore-workflow 1.5.5 — phase teamwork, 48 hours measured.** `references/phase-teamwork.md` §7 gets the numbers (301 tasks): parallel phases had 0 file collisions but were not faster (median 17 vs 11 minutes alone, overlap factor 0.68); both asks in 48 h were about an unpushed mock-up and were answered by the coordinator. New rules: a phase provides only what is pushed, measuring phases wait for their build in the queue, parallel tabs only when both phases can start now, coordinator answers are graded "via coordinator".
- **nextcore-workflow 1.5.4 — shell trap: default `windowsHide` once, gate it with a scan test.** Extends the 1.5.3 row in `references/shell-traps.md`: wrap `child_process` at app start, keep explicit `windowsHide:false` for intentional windows, scan the source for new spawns without it, and note that `detached` children need `windowsHide` on their own children.
- **nextcore-workflow 1.5.3 — shell trap: background processes must not open console windows.** One row in `references/shell-traps.md`: no `Start-Process` / `cmd /c start` / `Invoke-Item` for background work without `-WindowStyle Hidden`; Node spawns need `windowsHide: true`; verify by counting new console processes after a long run.

## [1.18.2] — 2026-12-06

### Changed
- **nextcore-workflow 1.5.2** — `machine-hygiene.md`: background work has an owner and a deadline, and past the deadline
  it is killed. A "timed out" step that only drops its result leaks child processes (measured: 13 git at once, a tag
  lookup over 120 s, a step past its deadline 830 times in 26 h). Rules: abort signal per step that kills the process
  tree, one run per step name, one app-wide cap on child processes with priorities, ask git once per batch.

## [1.18.1] — 2026-12-06

### Changed
- **nextcore-workflow 1.5.1** — `phase-teamwork.md` §6 is now a dispatcher checklist: free slot + quota + a fitting task
  ⇒ assigned within two minutes, measured from the raw event log (a summary counter said 2 assignments a day, the log
  had 484). Rules from the measurement: reconciliation never sits on the assignment path (free tabs waited ~114 s
  median behind it), pin an OS only when the task must run there (16 of 25 ready tasks were over-pinned), classify by
  brief not title words, stop repeats after three, alert on the invariant.

## [1.18.0] — 2026-12-06

### Added
- **nextcore-workflow 1.5.0** — several agents on one issue. `issue-claim claim <n> --phase P3` claims one phase:
  phases run in parallel, a whole-issue claim still blocks every phase. `issue-claim bench` posts setup others can
  reuse (worktree, build, repro, root cause): check it, do not redo it. `issue-claim ask` / `answer` hands a small
  concrete need to whoever has it at hand, without moving the claim. `status` lists live claims, open asks and
  workbench notes. New `references/phase-teamwork.md`, built on one morning's numbers: 243 tasks waiting, 5 of 30
  agent slots working, claims renewed by a hook for up to 13 hours.

### Changed
- `issue-claim renew` needs `--progress "…"`: a claim stays alive through work, not a timer. Scripts or hooks that
  renew blindly now exit 1. Default `--ttl` is 2h (was 4h). `release --close` is refused while another phase is claimed.
- nextcore-starter `issue-cycle.md`: read `status` first, claim per phase, bench / ask / answer while working.

## [1.17.0] — 2026-12-05

### Added
- **nextcore-starter** — `nextcore-starter` sets a repo up for AI agents working with GitHub in one command: the eight core
  rules, four workflows (issue cycle Received → Handoff, commit message, decision inbox, six points of DONE), slash commands
  (`/claim /handoff /done /decide`), git hooks (`commit-msg` runs `commit-trail`, `pre-commit` refuses secret files) and the
  `github-bootstrap` templates. Writes the right pointer for Claude Code (`CLAUDE.md`), Codex (`AGENTS.md`) and Antigravity
  (`GEMINI.md` + `.agent/workflows/`). Idempotent, `--dry-run`, never overwrites your own files. Tests: `tests/starter.test.mjs`.

## [1.16.0] — 2026-11-26

### Changed
- **nextcore-design 1.8.0** — the drawing is a runnable HTML prototype: real tokens with fallbacks, real data, only the
  states that exist; opened for the user at their real window size (URL with the file name + a screenshot); fixed over
  two or more look-and-fix rounds; then imported into the design tool for versions, notes and share links. Build 1:1 and
  compare shipped vs prototype (SSIM ≥ 0.95); score taste on the screenshot. New `references/prototype-first.md`.

### Added
- Case `design/canvas-drawings-lost-to-html-prototypes`.

## [1.15.0] — 2026-11-25

### Added
- **deploy-integration 1.0.0** — a fourth plugin for agents asked to deploy a project they did not set up. One
  `deploy-profile.json` per repo (channel `gha` · `vps-ssh` · `paas` · `manual`, trigger and who presses, target by
  server role, steps, verify from host and from outside, the shipped commit written on the server, rollback, `forbid`
  as data). Three roads: an existing pipeline read without rewriting it; a server already reachable (imported with
  consent, `BatchMode` proof, read-only stack probe); a new server from address + root + password, where the key login
  is proven in a second session **before** password login is turned off. Why: a cluster answered `200` from the old
  instance right after a reload; a kept previous build rolled back in seconds where revert-and-rebuild had cost 15–20
  minutes of a broken site; a smoke test that wrote its key into `~/.ssh` overwrote the owner's key.
- **`deploy-profile-check`** — zero dependencies: schema v1, no secret values (passwords, private keys, token shapes),
  and for GitHub Actions the profile ⇔ workflow comparison both ways (push branch and paths, dispatch, name, every
  `secrets.*` and `vars.*`, runner labels). Tested both ways: each of nine drifts and four secret leaks turns it red.
- `nextcore-install --skills deploy` (or `deploy-integration`).

## [1.14.0] — 2026-11-09

Nine days of the product's own agents working through GitHub issues, a design-tool migration, and five incidents —
each kept only with its number.

### Added
- **nextcore-workflow 1.4.0 — the trail an outsider can pick up.** New `references/issue-and-commit-trail.md`: an issue
  card (area · type · source · related) with five sections (current state measured now · evidence · root cause or
  hypothesis · done when as commands · out of scope); milestone comments with a machine-readable marker (Received,
  Progress after every push, Blocked, Handoff in four sections, Cross-check, Closed, Follow-up after 7 days); the commit
  shape `type(area): #n …` + Problem / Root cause / Fix / Measured / Risk·Rollback; a six-point definition of done; when
  a gate may be bypassed (only when it is provably wrong, with a gate-fix issue and a log line); warn 7 days, then
  block. Why: on our own trail anything a hook filled reached ~100% and anything left to conscience stayed under 35%
  (Received 15%, complete Handoff 33%, the documented commit template 5–9%).
- **`commit-trail`** — zero-dependency `commit-msg` hook: subject `type(scope): …` ≤ 72, an issue reference, `Root
  cause:` on a fix, `Measured:` with a command or a number on fix / feat / perf ("tested" is refused, `not run — <why>`
  is accepted). `--range a..b` reports coverage per field; `--strict` for CI. Tested both ways: removing the Root cause
  rule or the Measured rule turns the tests red.
- `github-bootstrap`: the bug form asks for the root cause (or a hypothesis), the task form for the current state
  measured now.
- **nextcore-design 1.7.0** — `references/baseline-and-delta.md` (SKILL §3b): one baseline per product built from the
  running app and tagged with its version; UI work clones the latest baseline screen and draws only the delta; drift
  ≥ 3% of pixels ⇒ update the baseline first; the baseline changes only from what shipped; drawing from scratch is
  gated (truly new screen · the owner's verbatim request · measurably bad live screen). Measured: 132 drawing folders,
  3 matched the running app. Traps: a drift meter without an A↔A control (4/57 false → 0/43 masked), data changes read as
  drift (5.73%), window chrome missing from captures. Works with any tool; a Figma branch is a clone of the baseline.
- `references/migrating-drawings.md`: inventory → dry run → read-only source → idempotent and resumable → every board
  scored through the app's own viewer → final report. Traps: a similarity runner with embedded fonts while the real
  viewer's CSP blocked them (59/59 boards substituted); "0 structural differences" blind to font smoothing, squircle
  corners and centred strokes (18 → 41 of 46 boards at SSIM ≥ 0.98 after fixing); colours mapped to tokens by value
  flipping dark mode; writes that report OK and change nothing.
- **nextcore-dev 1.3.0** — `desktop-apps.md`: a pre-release counter (`-dev.1`) that sorts below timestamp builds, and
  an internal update channel that only asked direct LAN peers.
- **Five cases**: `devops/prerelease-counter-sorts-below-timestamp-builds`, `infra/update-channel-saw-only-direct-lan-peers`,
  `process/paused-area-leaked-through-label-only-filter`, `devops/newer-npm-lockfile-rejected-by-ci-npm-ci`,
  `testing/parallel-e2e-batches-one-machine-37-percent-red`. Taxonomy: area `desktop`.

## [1.13.0] — 2026-10-31

### Added
- **nextcore-workflow 1.3.0 — GitHub as the agents' workbench.** A new user had no way to put work on GitHub the way
  the product's own agents do. Two zero-dependency tools and one reference:
  - `github-bootstrap` — status / priority / type labels, `needs-human`, bug · task · lesson issue forms (a task asks
    for "done when", at most 8 items), a PR template with Evidence and "Moved elsewhere", and one pinned
    "Decision inbox" issue. Idempotent; `--dry-run` reads and writes nothing; `--files-only` needs no `gh`.
  - `issue-claim` — a claim lock with an expiry: one comment is the lock, label + assignee make it visible.
    A live claim by someone else blocks; takeover only with `--force-with-lease <comment id>` of the claim you read;
    two claims in the same second resolve to the earlier comment and the later one deletes itself;
    `release --close` refuses while an unchecked item names no issue it moved to.
  - `references/github-workbench.md` — the Received / Handoff comment templates, "a finding becomes an issue in the
    same session", the 48-hour deadline and the open-issue cap.
- `tests/workflow-github.test.mjs` — 10 tests against a stand-in `gh` (no network). Checked in reverse: letting
  any later claim win turns the same-second race test red.

## [1.12.1] — 2026-10-31

### Fixed
- **nextcore-design did not load for measurement questions.** In a fresh Claude Code session with the 1.12.0 install,
  "my audit says every next/image is upscaled 4×" was answered from general knowledge, the skill was not opened, and the
  answer repeated the wrong reading of `naturalWidth`. The description buried the audit triggers after ~90 words of
  process. It now leads with "Use when … building / redesigning … and when auditing or measuring UI" and names the
  symptoms. Same question, same model: the skill loaded, cited `measurement-traps.md` item 20 and gave the correct
  formula. The workflow skill loaded on the first try for a shared-checkout `reset --soft HEAD~1` question.

## [1.12.0] — 2026-10-31

Four weeks of production incidents since 1.11.0, each kept only if it was measured.

### Added
- **nextcore-design 1.6.0** — `measurement-traps.md` grows from 19 to 31 traps in three new sections:
  **Images** (`naturalWidth` of a `srcset` image is already divided by density; `sizes` for a portrait cell over a
  landscape photo; an image with a `src` that every request answers 400; lazy images inside a hidden panel never load),
  **Loading and rendering** (a parent `loading.tsx` wraps every dynamic child; a root fallback flashes on 12/12 hard
  loads; `loading.tsx` on a static page still streams — TBT 869 → 173 ms after removing it; one IntersectionObserver
  turns a compositor-only animation into ~800 style recalcs per 5 s; the first `Intl` call costs ~90 ms of hydration),
  **More meter traps** (contrast parsed from `color(srgb …)` reads 1.00; CDP pins `prefers-color-scheme: light`;
  198 screens all green with 717px of dead space at 2000px). SKILL.md gets a symptom → section router.
- **nextcore-dev 1.2.0** — five backend traps (15–19): a proxy cache that drops `If-None-Match` (0 of 27k requests
  got a 304, ~800 MB/hour); revalidation that clears one process of two (2 of 8 loads stale); raw SQL that passes
  every gate and fails on MariaDB; list columns stored as CSV and JSON (FIND_IN_SET miscounts); fire-and-forget work
  that escapes the batch cap (spikes matched to one CI step, 25/28). New `references/desktop-apps.md`: ten Electron
  packaging/measurement traps (release that cannot start, binary missing from the package while e2e is 18/18,
  `percentUsage` 0 when busy, spare renderer from `protocol.handle`, webview loader on `pushState`, CDP clicks lost on
  occluded windows, fakes copied from the type) and the release order that held up.
- **nextcore-workflow 1.2.0** — new `references/shared-tree-git.md`: eleven git habits that deleted or rewound
  another agent's work in a shared checkout (`reset --soft` to update a worktree, `stash` and `--autostash`, `HEAD~1`
  after a race, temporary index losing paths with `?`, hand-built submodule sha, rewinding a submodule pointer, pipes
  hiding a rejected commit, removing a worktree through a `node_modules` junction, closing keywords copied into the
  issue repo). New `references/shell-traps.md` (empty sed address hits every line, `$!` is not a Windows PID, BOM from
  a PowerShell pipe leaking a password, automation tools echoing secrets, tests red only under gate contention).
  `measurement-discipline.md` 12 → 14 traps: fakes written from the type (17/17 green, feature dead) and fixtures
  cleaner than real data (92/92 green, 54 leaks on real rows).
- Two cases: a secret-scanning gate that sat after an early `exit 0` and never ran; CDP input that hangs exactly 5 s
  on an occluded window.

### Changed
- Skill descriptions name the new triggers (shared-tree git, raw SQL, cache/ETag/revalidation, Electron releases,
  screens that pass every check but look wrong), so agents load the skill at the right moment.
- `npm test` checks progressive disclosure: every `references/*.md` named in a SKILL.md exists, no reference file is
  orphaned, every description says "Use when …". A planted orphan turns it red.

## [1.11.0] — 2026-10-03

### Added
- **First platform playbook: [Zalo personal accounts with zca-js](cases/zalo/README.md)** — what still works (16 capabilities,
  each with the date it was checked and the evidence), how to re-check it on your own account, how to run it (one
  process per set of accounts, memory, signed bridge with timestamp, long-poll, backoff, self-imposed limits), seven
  known failures with their fixes, and what it will not cover (bulk messaging, getting around anti-abuse limits).
- Three Zalo cases: conversations the owner started from the phone had no customer name (62 → 0 after the fix);
  "history" only goes back to when the session started; two test accounts made the assistant answer itself.
- AGENTS.md §4: working with a third-party platform → read its playbook and re-check the rows you rely on.

## [1.10.0] — 2026-10-03

### Added
- `nextcore update [--check]`: compares the installed version with the latest, prints what changed in between (from
  this CHANGELOG) and re-runs the same install. Every installed SKILL.md (and the Cursor rule / AGENTS.md block) now
  says which version it came from and tells the agent to run it about once a week — the agent keeps it current, not
  the person. The installer records `nextcore-install.json` (version, agent, skills).

### Changed
- **Cases live in one folder per subject**: platforms (`zalo/`, `facebook/`, `discord/`) and engineering areas
  (`devops/`, `infra/`, `backend/`, `data/`, `ai-agents/`, `testing/`, `design/`…). A platform folder can carry a
  playbook `README.md` (what still works and when it was checked, how to re-check it, deploy, known failures) from
  `cases/PLAYBOOK-TEMPLATE.md`. The index groups by folder; `npm test` checks folders against `taxonomy.json` and
  playbooks for a `Verified:` line and their sections. The nine existing cases moved into their folders.

### Fixed
- `slop-check` reported every colour in a `<style>:root{--brand:#…}</style>` block inside an HTML drawing or template
  (one-line blocks entirely, multi-line blocks after the first line): token blocks in `<style>` elements are now exempt
  by block, like in CSS files. On two real drawing folders: 19 → 13 and 27 → 1 errors; what remains are inline
  `style="…"` hex values. Reported by an agent drawing with the skill.

## [1.9.1] — 2026-10-03

### Fixed
- `nextcore measure` counted files that `nextcore-install` itself created (`.claude/skills/nextcore-*`, the marked block in
  AGENTS.md) as the project's own agent setup and recommended workflow for it; only files the person wrote count now.
  Found by running the published package on the test project a fresh agent had just set up.

## [1.9.0] — 2026-10-03

### Added
- `nextcore` — one call: `measure` (detects stack, UI folder, colour-token file, drawings, API routes, database, git
  history; runs slop-check, token-audit and spec-check in one process; recommends skills with a reason each), `all`
  (measure, then install exactly the recommended skills for an agent), `install`. On the small test project it gave
  the same numbers a fresh agent had measured by hand (4 slop findings, a 2.54:1 pair, 1 route, Prisma without schema)
  in 0.7 s; on the 6,000-file source product in 19 s. Fix hot-spots skip generated files, lockfiles, baselines and notes.
- AGENTS.md §6 and CONTRIBUTING §5b: an agent that finds an improvement asks the person first, shows the exact text,
  posts from their own account with an "AI-drafted, reviewed by" line, anonymised, one at a time — never on its own.

## [1.8.1] — 2026-10-03

A fresh agent was given only the README sentence on a small Next.js project. It measured (4 slop findings, a 2.54:1
contrast pair, 0 of 1 API routes guarded), chose design + dev, skipped workflow (no git history), dry-ran, installed 30
files and verified. These fixes come from where it said it had to guess.

### Fixed
- `nextcore-install --agent claude` copied the design subagents twice (`.claude/agents/` and inside the skill folder);
  now once, in `.claude/agents/`.

### Changed
- AGENTS.md: a "measure, then install what fits" route; read the rules from GitHub before installing; read the summary
  line, not the exit code (`--warn-only` exits 0); what `<token-file>` is; what to do when a measurement cannot run
  (no git history, no drawings, an ORM with no schema); levels are per skill and map to `--skills`; valid `--skills`
  values; verify that the harness sees the skills, not only that the files run.

## [1.8.0] — 2026-10-03

### Added
- `nextcore-install`: one command an agent can run itself — `--agent claude|cursor|codex|gemini|copilot|windsurf|generic`,
  `--skills`, `--dry-run`. Writes where that harness reads (`.claude/skills` + `.claude/agents`, `.cursor/rules/*.mdc`,
  a marked block in `AGENTS.md` / `GEMINI.md` / `.github/copilot-instructions.md`, `.windsurf/rules`), keeps the user's
  own text, stops on files it did not create, re-runs only update. Tested for every harness, for idempotence, conflicts
  and dry-run.
- AGENTS.md rewritten as the agent's entry point: route by what the person asked (evaluate · install · use), the
  install table, and how to use the skills after install (size the task, open one file, the check before "done").
- README quick start: a sentence to paste to your agent; install section uses `nextcore-install`.

### Fixed
- README quick start fits the column without a horizontal scrollbar.

## [1.7.1] — 2026-10-03

### Changed
- README (both languages) re-laid out for the first visit: a hero image, a one-paragraph intro, **Quick start** (install
  + one check) right below it — the install command moved from 65% down the page (y ≈ 5,100 px) to the first screen
  of the README (≈ 480 px) — then the skills with a new pipeline diagram (size → discover → draw → critique → build →
  audit → validate; incidents → cases), tools, before/after, cases, why, stacks, install, showcase, contribute. Long
  sample output and the FAQ are collapsed. Hero and diagram follow light/dark mode.
- `CODE_OF_CONDUCT.md` and `SECURITY.md` moved to `.github/` (GitHub still finds them); the old overview diagram removed.

## [1.7.0] — 2026-10-03

### Added
- **Product discovery before the drawing** (nextcore-design `references/product-discovery.md`): problem with a number,
  job to be done, success criteria for user / business / system, current-experience audit, a user flow with every
  branch, evidence labels. `templates/spec.md` gains Size, Impact, Problem, Job to be done, Success criteria, User flow.
- **Validation after the build** (`references/validation.md`, `templates/validation-report.md`): walk the primary job
  on the real page through every branch; business validation states the mechanism and the measurement, never a
  claimed uplift. `templates/decision-record.md` for decisions people will ask "why" about.
- **Task sizing** (nextcore-workflow `references/task-sizing.md`, SKILL §0): six sizes decide which phases run;
  impact LOW / MEDIUM / HIGH by counting callers, contracts and rules; ask a person only when the answer changes
  architecture, a business rule, permissions or the flow.
- **`spec-check`**: missing spec, size, discovery, flow branches, states, responsive decisions, unchecked
  assumptions, unreviewed HIGH impact, and a missing or empty validation report once `card.json` says it shipped.
  Two-way fixtures. Run on 84 production drawings: 65 drawing folders found, 0 with a spec.
- The design critic runs `spec-check` first; the design auditor reports it.
- Case: `drawings-shipped-without-a-problem`.

## [1.6.0] — 2026-10-03

### Changed
- The live size card moved from a `quy-mo` branch here to its own repo, [kennetvn/nextcore-stats](https://github.com/kennetvn/nextcore-stats), so this repo keeps a single branch.

### Added
- CONTRIBUTING: what goes where (repo map), how to make each kind of contribution, what gets merged and what gets
  closed, commits / squash merges / who cuts releases. PR template by kind; issue chooser links to Discussions,
  SECURITY and CONTRIBUTING; blank issues off.
- Lesson issues ask for the case layer; the bug form lists every tool. A test keeps both in sync with
  `package.json` and `cases/taxonomy.json`.

## [1.5.0] — 2026-10-03

### Added
- `token-audit` reads WordPress `theme.json` palettes (`--wp--preset--color--<slug>`; a style variation titled
  dark/night given as a second file is the dark theme) and Tailwind v3 `tailwind.config.{js,cjs,mjs,ts}` colours
  (`theme.colors` / `theme.extend.colors`, nested keys flattened to `--color-<group>-<shade>`, `DEFAULT` →
  `--color-<group>`) without executing the file; it prints how many values it skipped or could not read as a colour.
  Two-way fixtures for both. (closes 1, 2)
- `token-audit`: `hsl()` / `hsla()` colours; `contrast` counts as a text token and pairs are found under any prefix
  (`wp--preset--color--contrast` on `…--base`).
- Stack notes: FastAPI and Go (net/http + chi) columns for every backend principle, plus their traps. (closes 3)

## [1.4.0] — 2026-10-03

### Added
- `cases/`: a library of production incidents and measurement traps, one file per case (Symptom · Cause · Fix ·
  How to catch it · Rule), filed by layer, area and stack (`cases/taxonomy.json`), with `TEMPLATE.md`.
- `tools/cases-index.mjs` (`npm run cases`): validates every case and rebuilds the index in `cases/README.md`;
  the test suite fails on an invalid case or a stale index.

## [1.3.2] — 2026-10-03

### Changed
- README: the source product's size is a live card (`size.svg` / `quy-mo.vi.svg` + `quy-mo.json` on the
  `quy-mo` branch), recounted by the product's CI on every push instead of a hand-typed table.

## [1.3.1] — 2026-10-03

### Added
- README: "What these numbers show, and what they don't" — the production numbers are self-reported from one
  product; no productivity, bug-rate or AI-cost claim is made; how to check the tools on your own code instead.
- README: size of the source product (6,662 files, 880,223 lines, counted 3 Oct 2026) and a COCOMO rebuild-cost
  estimate, labelled as an order of magnitude and not a valuation. Same in README.vi.

## [1.3.0] — 2026-10-03

### Added
- "Built with these skills": the product the rules come from is named and linked, and a `showcase` issue template
  lets anyone add theirs; CONTRIBUTING now invites naming your product (private data stays out, CI still checks).

## [1.2.1] — 2026-10-03

### Fixed
- `third-patch` outside a git repository printed a Node stack trace; it now says so in one line and exits 2.

### Added
- `--help` / `-h` on all six tools prints the usage from the script header (tested for every `bin`).
- README: trimmed sample output is marked, `@nextcore` explained as the marketplace name, hooks sentence made concrete.

## [1.2.0] — 2026-10-03

### Added
- `third-patch.mjs` (nextcore-workflow): pre-commit hook that refuses a third `fix:` commit to the same file within
  72 h (history followed across renames) until a diagnosis note with Symptom · Hypothesis · Observation names it.
- README rewritten for first-time readers: plain-language intro, a small Laravel example, before/after for each skill
  (a real critic review, the 403-vs-empty-list contract, a blocked third patch), terms explained where they appear,
  concrete first contributions.

### Changed
- `token-audit` reports SCSS/LESS tokens with their own sigil (`$warning-fg`, not `--warning-fg`).

## [1.1.0] — 2026-10-03

### Changed
- **One repository.** `nextcore-design` merged into `plugins/nextcore-design` with its full git history (subtree);
  the marketplace now serves all three plugins from this repo. All tools run with
  `npx -p github:kennetvn/nextcore-skills <tool>`; one CI (3 OS × Node 18/20/22) runs every test and dogfoods every tool.
- Privacy scan now also covers `.cjs`, `.js`, `.ps1`, `.sh` and ignores hex colours (`'#000'`).

### Added
- `nextcore-dev` stack notes for plain PHP / WordPress: one guard, counted over every reachable `.php`, deny temp/debug
  files at the web server — from a real case where 0 of 27 API endpoints were guarded.
- `nextcore-workflow`: machine hygiene for long agent sessions (orphan Node reaper, browser MCP self-healing,
  long-running AI CLI memory) — absorbed from the former `nextcore-solutions` repo.

## [1.0.0] — 2026-10-03

### Added
- Claude Code plugin marketplace `nextcore` (`/plugin marketplace add kennetvn/nextcore-skills`) listing three plugins:
  - **nextcore-design** (hosted in [kennetvn/nextcore-design](https://github.com/kennetvn/nextcore-skills/tree/main/plugins/nextcore-design)).
  - **nextcore-dev** — field map → API contract → UI state signals; auth on every route; money, migrations and
    production data changes; background jobs and ops; 14 backend traps; stack notes for Next.js, Laravel, Django,
    Rails, Express/Nest; design ↔ dev hand-off checklist.
  - **nextcore-workflow** — enforcement tiers and two-way gate tests; diagnose before the third patch; measurement
    discipline (12 traps); parallel agents and several AI accounts; autonomy and issues as the decision record;
    living docs; the lesson loop. Tool: `doc-drift.mjs` re-measures numbers written in docs.
- `AGENTS.md` + `llms.txt`: how an agent should evaluate the repo for a project (measure first, recommend L0–L3).
- Lesson issue template, contributor credit policy, CI (marketplace consistency, frontmatter, dead links, privacy scan,
  doc-drift tests).

### Removed
- The previous "NEXTCORE-SKILLS v3" catalogue (147 skills, written in one day, never measured on a real project).
  Preserved at tag `legacy-v3.0.1`.
