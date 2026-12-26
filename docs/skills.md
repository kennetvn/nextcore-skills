# The five skills

[← README](../README.md) · [Tiếng Việt](skills.vi.md)

## The five skills

![How the skills fit together: size → discover → spec + draw → critique → contract → build 1:1 → audit → validate; incidents become cases, rules and checks.](pipeline.svg)

**[nextcore-design](../plugins/nextcore-design/README.md)** — for anyone shipping UI. Size the task and discover first
(the problem, the job to be done, every branch of the flow), then a spec and a drawing in 5 states × 3 widths, a
review by a separate *critic* agent, a 1:1 build, and validation that a user can actually finish the job. Changing a
screen that already exists starts from a **baseline** cloned from the live app, and only the delta is drawn. Two words you'll meet: a **design card** is a short checklist attached to each design
(which feature, which page, why, built yet, plus measured devices, states, colours and fonts); a **squint test** shows
each design small, in grayscale and without shadows to check the important things still stand out.
It never picks colours or fonts for you — it keeps the design system you have.

**[nextcore-dev](../plugins/nextcore-dev/skills/nextcore-dev/SKILL.md)** — for backend and full-stack work. Turns the
design's list of fields into an API contract (one response shape, error codes the UI maps to states), auth on every
route proved by a counting check, money as decimals, hand-written migrations, safe production data fixes, one system
for background jobs, 14 backend traps, and notes for Next.js, Laravel, Django, Rails, Express/Nest, plain PHP and
WordPress.

**[nextcore-workflow](../plugins/nextcore-workflow/skills/nextcore-workflow/SKILL.md)** — for whoever runs the agents.
Rules a machine can check become git hooks you install, each proved by making it fail once on purpose; a diagnosis before the
third fix; evidence before "done"; several agents on one repo without overwriting each other's work; decisions written
on issues — an issue card, Received / Progress / Handoff comments, commits that state the root cause and what was
measured, a six-point definition of done; numbers in docs that get re-measured; cleaning up the machine after long
agent sessions.

**[deploy-integration](../plugins/deploy-integration/skills/deploy-integration/SKILL.md)** — for any agent asked to
deploy. It learns the project's own path before acting: one `deploy-profile.json` per repo (channel, trigger, target,
steps, verify, rollback, what not to touch), three roads — an existing pipeline read without rewriting it, a server the
agent can already reach, a new server from an address + root + password with the lock-out-safe order — and
`deploy-profile-check`, which fails when the profile and the workflow drift apart or when a secret value sneaks in.

**[design-contract](../plugins/design-contract/skills/design-contract/SKILL.md)** — for any project that has (or needs)
a written look. The look becomes five rules a script can check: colour only through tokens (hex lives in one file), class names
`{scope}-{block}__{element}--{modifier}`, one class one address, no `!important` / `transition: all`, and a motion budget
(transform and opacity only, loops stop when idle, a `prefers-reduced-motion` block). `design-contract-lint` reads HTML and
CSS, prints `file:line  rule  message`, exits 1 on an error; prototypes may keep warnings, app code runs it with `--strict`.
It does not pick colours or measure contrast — that stays with `nextcore-design`.

**[product-film](../plugins/product-film/skills/product-film/SKILL.md)** — for anyone launching a product. A 15–75 s intro
film cut to any song and made from the real interface, not a drawing of it. `beat-map` finds the tempo, drop, kicks, breaths
and a splice to a real ending; `ui-extract` lifts components out of the running app and lists what looks private; scenes are
pure functions of music time; `film-render` audits, previews and renders at 60 fps with motion blur; `film-check` measures
cuts against the beat, freezes, loudness and flashes. Needs Chrome and ffmpeg. The numbers come from a film whose first versions were rejected
before one was approved. It does not judge the music by ear and does not publish.

**[vn-ecommerce-filing](../plugins/vn-ecommerce-filing/skills/vn-ecommerce-filing/SKILL.md)** — for anyone selling through a website or app in
Vietnam. Most guides online still describe the decrees repealed on 2026-07-01, so the skill starts by re-checking the law. It then
decides the case from evidence (who can write a product, where a contract is concluded, who the owner is), audits the whole site
against each required content and flow, builds the dossier and fills the draft. The person signs in, reads one page and says yes to
that dossier; only then is it sent. Afterwards: badge, annual report, the 20-working-day clock on changes. `filing-check` holds the
rules: `case`, `site`, `gate`. It is a working method, not legal advice.
