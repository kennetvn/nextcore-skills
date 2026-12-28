<p align="center"><img src="docs/hero.svg" width="100%" alt="nextcore-skills — AI agents that ship UI and APIs that hold up. Skills and zero-dependency checks learned on a live product: design, dev, workflow."></p>

Four skills an AI coding agent follows — **design**, **dev**, **workflow**, **deploy** — a **starter** that sets a repo
up for agents in one command, and twelve small checks you can run on your own project in a minute: Next.js, Laravel,
plain PHP, Django, Rails, Vue, anything that renders HTML. Learned on [homestaynextcore.org](https://homestaynextcore.org),
a live booking platform that AI agents built and still run.

[![License: PolyForm Noncommercial](https://img.shields.io/badge/license-PolyForm%20Noncommercial-0293DA.svg)](LICENSE)
[![test](https://github.com/kennetvn/nextcore-skills/actions/workflows/test.yml/badge.svg)](https://github.com/kennetvn/nextcore-skills/actions/workflows/test.yml)
[![Node ≥18](https://img.shields.io/badge/node-%E2%89%A518-16181D.svg)](package.json)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-0293DA.svg)](package.json)
[![Discord](https://img.shields.io/badge/Discord-NextCore%20Community-5865F2?logo=discord&logoColor=white)](https://discord.gg/44kwwBSSae)
[Tiếng Việt](README.vi.md) · [Español](README.es.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Português](README.pt.md)

![Running slop-check on a Laravel view: 9 findings, 4 errors (hex outside tokens, default purple gradient, transition all, emoji icons, placeholder data, break-all); token-audit: two text/background pairs below 4.5:1 contrast. Zero dependencies, nothing sent anywhere.](docs/demo.svg)

## What's inside

| | For | What it does |
|---|---|---|
| **[nextcore-design](plugins/nextcore-design/README.md)** | anyone shipping UI | discover and spec first, draw 5 states × 3 widths before code, a separate critic agent, a 1:1 build, validation; keeps your colours and fonts |
| **[nextcore-dev](plugins/nextcore-dev/skills/nextcore-dev/SKILL.md)** | backend, full-stack | the design's fields become an API contract; auth on every route, counted; money as decimals; safe data fixes; one job system |
| **[nextcore-workflow](plugins/nextcore-workflow/skills/nextcore-workflow/SKILL.md)** | whoever runs the agents | diagnosis before the third fix, evidence before "done", parallel agents without collisions, an issue and commit trail on GitHub |
| **[deploy-integration](plugins/deploy-integration/skills/deploy-integration/SKILL.md)** | any agent asked to deploy | learns the project's own deploy path into one `deploy-profile.json` and checks it never drifts from the workflow |
| **[design-contract](plugins/design-contract/skills/design-contract/SKILL.md)** | anyone who wants a look held steady across screens | the look as rules a script checks: token-only colour, `{scope}-{block}__{element}--{modifier}` names, one class one address, no hex / `!important` / `transition: all`, a motion budget; `design-contract-lint` gates HTML and CSS |
| **[product-film](plugins/product-film/skills/product-film/SKILL.md)** | anyone launching a product | an intro film cut to any song, made from the real interface: map the beat, extract real components with demo data, compose, render at 60 fps, measure cuts, freezes and loudness |
| **[vn-ecommerce-filing](plugins/vn-ecommerce-filing/skills/vn-ecommerce-filing/SKILL.md)** | anyone selling on a website or app in Vietnam | notify or register it with the authority (thông báo / đăng ký Bộ Công Thương) under the law in force since July 2026: the right case from evidence, the whole site audited first, the dossier, nothing sent before a person approves that exact dossier · [flow diagram (Vietnamese)](plugins/vn-ecommerce-filing/docs/flow-1.vi.png) |

<p align="center"><a href="https://github.com/kennetvn/nextcore-skills/releases/download/film-demo/nextcore-browser-intro.mp4"><img src="docs/product-film-demo.jpg" width="100%" alt="Made with product-film: the NextCore Browser intro, 72 s. Click to watch."></a><br><sub>Made with product-film: the NextCore Browser intro, 72 s. Click to watch.</sub></p>
| **`nextcore-starter`** | a new repo on GitHub | core rules, slash commands and git hooks that block a commit without its cause and measurement |
| **17 tools** | CI, pre-commit, a one-minute try | `slop-check` · `token-audit` · `design-card` · `design-review` · `spec-check` · `doc-drift` · `third-patch` · `github-bootstrap` · `issue-claim` · `commit-trail` · `deploy-profile-check` · `design-contract-lint` · `beat-map` · `ui-extract` · `film-render` · `film-check` · `filing-check` |

More on each skill: [docs/skills.md](docs/skills.md). Every check, its options and sample output: [docs/tools.md](docs/tools.md).

## Install in one command

```bash
# Claude Code — add the marketplace, then the skills you want
/plugin marketplace add kennetvn/nextcore-skills
/plugin install nextcore-design@nextcore      # also: nextcore-dev, nextcore-workflow, deploy-integration, design-contract, product-film, vn-ecommerce-filing

# Any agent: measure the project (read-only), then install only what fits
npx -y -p github:kennetvn/nextcore-skills nextcore measure
npx -y -p github:kennetvn/nextcore-skills nextcore all --agent claude   # cursor · codex · gemini · copilot · windsurf · generic

# A new repo on GitHub: rules, workflows, slash commands, git hooks (--dry-run first if you like)
npx -y -p github:kennetvn/nextcore-skills nextcore-starter
```

**Or let your agent do it** — paste this to Claude Code, Cursor, Codex, Gemini CLI, Copilot or Windsurf:

```text
Read https://github.com/kennetvn/nextcore-skills/blob/main/AGENTS.md, measure this project,
tell me which skills fit and why, then install those for yourself.
```

Where each agent's files go, updating, and who should start where: [docs/install.md](docs/install.md). Install commands
send one anonymous count (command, version, agent, OS); `NEXTCORE_TELEMETRY=0` turns it off — [docs/telemetry.md](docs/telemetry.md).

## Design systems

Ready-made design systems ship inside nextcore-design, under `plugins/nextcore-design/systems/<name>/` (tokens,
components, patterns and a guide the agent follows). Their HTML demos and 1440 / 390 px screenshots live in
`showcase/<name>/`, outside the plugin, so an install never pulls images. Names: [TRADEMARKS.md](TRADEMARKS.md).

| System | For | Guide · demo |
|---|---|---|
| **NextCore Browser · MoonSilver** | a dark control room for one person running many jobs | [guide](plugins/nextcore-design/systems/moonsilver/GUIDE.md) · [demo](showcase/moonsilver/demo/index.html) |
| **HABI · EmberGlow** | a warm shop: public menu site + dense back office, one palette, two rhythms | [guide](plugins/nextcore-design/systems/emberglow/GUIDE.md) · [demo](showcase/emberglow/demo/index.html) |
| **PineGrid** | a homestay booking site: pine green, a strip of nights you read like a calendar, light + dark | [guide](plugins/nextcore-design/systems/pinegrid/GUIDE.md) · [demo](showcase/pinegrid/demo/index.html) |
| **NextCore Ops** | an operations console: compact, a table as the main character, eight themes + a warm public frame | [guide](plugins/nextcore-design/systems/ops/GUIDE.md) · [demo](showcase/ops/demo/index.html) |

![MoonSilver app frame at 1440 px](showcase/moonsilver/screenshots/app-frame-1440.png)
![EmberGlow back office at 1440 px](showcase/emberglow/screenshots/back-office-1440.png)

## Where to go next

| You want… | Read |
|---|---|
| to know if this fits your project | `nextcore measure`, then [docs/install.md](docs/install.md) |
| what changes when an agent follows the skills, and where the numbers come from | [docs/faq.md](docs/faq.md) |
| the incidents behind the rules, by layer, area and stack | [cases/](cases/README.md) |
| the rules held while agents run on their own, across machines and AI accounts | [docs/autopilot-ncb.md](docs/autopilot-ncb.md) |
| to evaluate or install as an AI agent | [AGENTS.md](AGENTS.md) |
| what changed between versions | [CHANGELOG.md](CHANGELOG.md) |

## Repository layout

```text
plugins/<plugin>/          what gets installed — skills, agents, and the plugin's own tests/
  nextcore-design/systems/ design systems (tokens, components, patterns, guides)
cli/                       nextcore · nextcore-install · nextcore-starter · telemetry (+ tests/)
scripts/                   repo maintenance: cases-index, gen-demo-svg
showcase/<system>/         HTML demos and screenshots — never installed
cases/                     one incident per file
docs/                      install, skills, tools, telemetry, FAQ, autopilot (+ .vi)
```

## Contribute

**Start with [CONTRIBUTING.md](CONTRIBUTING.md)** — what we take, where each kind of contribution goes (case, rule,
check, stack note, showcase), how to make it pass `npm test`, and what gets closed. Good first contributions:

- run `slop-check` on your project and report anything it flags that is actually fine;
- add your framework to the [stack notes](plugins/nextcore-dev/skills/nextcore-dev/references/stacks.md);
- add a case from your own stack to [cases/](cases/README.md) — Laravel, Django, Go and Rails are still empty;
- using the skills on something real? [Add your product](https://github.com/kennetvn/nextcore-skills/issues/new?template=showcase.yml).

Every accepted contribution is credited in the CHANGELOG and next to the rule it created
([details](CONTRIBUTING.md#6-how-contributions-are-credited)). Teams that run agents can let them submit lessons
automatically ([lesson loop](plugins/nextcore-workflow/skills/nextcore-workflow/references/lesson-loop.md)).

[![Contributors](https://contrib.rocks/image?repo=kennetvn/nextcore-skills)](https://github.com/kennetvn/nextcore-skills/graphs/contributors)

## Credits

Written in our own words (no code copied), with ideas learned from these MIT projects:
[Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) ·
[Nutlope/hallmark](https://github.com/nutlope/hallmark) ·
[alchaincyf/huashu-design](https://github.com/alchaincyf/huashu-design) ·
[nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) ·
[anthropics/skills](https://github.com/anthropics/skills) `frontend-design`.

## License

[PolyForm Noncommercial 1.0.0](LICENSE): free for personal, study, research and noncommercial use; none of it needs a
NextCore Ops product or account. Using it to make money (selling, rebranding, paid services, inside a company's product)
needs a [commercial license](https://nextcoreops.com/en/contact/). Releases up to commit `5872099` stay MIT. Names and
logos: [TRADEMARKS.md](TRADEMARKS.md). Contributors: [CLA.md](CLA.md). See [NOTICE](NOTICE).
