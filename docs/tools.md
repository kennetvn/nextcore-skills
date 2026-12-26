# The tools

[← README](../README.md) · [Tiếng Việt](tools.vi.md)

## The tools

| Tool | Checks | Use it |
|---|---|---|
| `slop-check` | 11 signs of autopilot UI code: hard-coded colours, the default purple gradient, `transition: all`, emoji icons, fake sample data, pixel patches… | in CI on templates / CSS |
| `token-audit` | text/background colour pairs meet WCAG contrast in light **and** dark mode; colours missing a dark version; `var()` that points to nothing | when colours change |
| `design-card` | each design has phone/tablet/desktop, the 4 states, brand colours and fonts, and a page that exists | before approving a design |
| `design-review` | an HTML sheet (and screenshot) of each design small, grayscale and undecorated | reviewing a design |
| `spec-check` | the thinking before the drawing and after the build: task size, problem, job to be done, every flow branch, checkable assumptions, a validation report once it ships | before drawing; before calling it done |
| `doc-drift` | numbers written in docs that are no longer true | at session start, in CI |
| `third-patch` | blocks a third fix to the same file in 72 h without a diagnosis note | pre-commit hook |
| `github-bootstrap` | turns a repo into the agents' workbench: status / priority labels, issue forms with "done when", a PR template, one pinned decision inbox; idempotent, `--dry-run` | once per repo |
| `issue-claim` | a claim lock on an issue with an expiry (comment + label + assignee), takeover only with `--force-with-lease`; `release --close` refuses unchecked items that name no issue; works on GitHub (`gh`), GitLab (`glab`) and Gitea / Forgejo (REST, `$GITEA_TOKEN`) — the forge is read from `git remote origin`, or `--host` | before starting / after handing off an issue |
| `deploy-profile-check` | a deploy profile still matches its workflow (push branch and paths, dispatch, name, every `secrets.*` / `vars.*` both ways, runner labels; GitLab CI `.gitlab-ci.yml`; Vercel / Netlify / Fly.io / Render / Railway config) and holds no password, key or token | in CI next to the deploy workflow |
| `commit-trail` | commit messages name the issue, a fix states its root cause, a fix / feature / perf change shows the command it ran and the number — "tested" is refused; `--range` reports coverage of your history; pure git, so it works on any forge (`#12`, `group/sub/project#12`) | `commit-msg` hook; a report before turning it on |
| `design-contract-lint` | HTML and CSS against the design contract: hex outside the token file, a page redeclaring a token, `var()` that nothing defines, `!important`, `transition: all`, layout animation, infinite loops that never stop, no `prefers-reduced-motion` block, a class declared twice, class names off `{scope}-{block}__{element}--{modifier}` | pre-commit and CI on `src/`; on a prototype before showing it |
| `beat-map` | any music file: tempo, every beat (also when it drifts), kicks, drop, sections, breaths, endings, and splices for a target length; needs ffmpeg | before planning a film |
| `ui-extract` | lifts a component out of a running page with its computed styles, swaps in demo data, lists emails, phones, IPs and ids left in the text; needs Chrome | for every UI a film shows |
| `film-render` | a film folder: `audit` (off-beat scenes, empty stage, text cut off / overlapping / too short to read), `still`, `sheet`, `film`; needs Chrome and ffmpeg | while building a film |
| `film-check` | a finished video: cuts within 80 ms of the beat, frozen picture, loudness and true peak, more than 3 flashes a second; needs ffmpeg | before showing it to anyone |
| `filing-check` | a site or app that sells in Vietnam: `case` (which procedure, who confirms, deadline), `site` (which required contents the public pages have), `gate` (opens only for a complete audit and the dossier the person approved) | before notifying, registering or changing a filing |

Run any of them with `npx -y -p github:kennetvn/nextcore-skills <tool> …`; `<tool> --help` prints its options. All are plain Node ≥18 with no dependencies, and each is tested both ways: it must catch a bad example
and stay silent on a good one.

## Try it in one minute

```bash
npx -y -p github:kennetvn/nextcore-skills slop-check resources --warn-only
npx -y -p github:kennetvn/nextcore-skills token-audit resources/sass/_tokens.scss
```

The first run downloads the package (≈20 s, no dependencies to install). Point `slop-check` at your templates/CSS
folder; point `token-audit` at the file where your colours are defined (CSS custom properties or SCSS/LESS variables —
skip it if you have none). Output on a small Laravel view:

<details>
<summary>Sample output on a small Laravel view</summary>

```text
ERROR  resources/views/rooms.blade.php:1  [color-literal] hex outside tokens — use var(--…)
warn   resources/views/rooms.blade.php:1  [purple-gradient] default AI gradient — use brand tokens
ERROR  resources/views/rooms.blade.php:1  [transition-all] list the properties you animate
warn   resources/views/rooms.blade.php:2  [emoji-icon] use an icon set, not emoji
ERROR  resources/views/rooms.blade.php:3  [placeholder-data] use realistic sample data
ERROR  resources/views/rooms.blade.php:4  [break-all] cuts identifiers in half — widen the box or shrink text
warn   resources/sass/_tokens.scss:6      [pixel-patch] off-scale spacing looks like a pixel patch
…  (2 more warnings trimmed)
slop-check: 9 finding(s), 4 error(s)

ERROR  [contrast] light: $warning-fg on $warning
        1.63:1 (X-fg on X) — needs 4.5:1 for body text
ERROR  [contrast] light: $ink-muted on $bg
        2.07:1 (text on surface) — needs 4.5:1 for body text
```

</details>

On the 2,226-file production app these rules come from, `slop-check` reported 4,932 findings in 2 seconds. On an old
codebase that is normal: run it with `--warn-only`, fix new code first, and let the number go down.

## Works with your stack

| Stack | `slop-check` reads | `token-audit` reads | Pages for `design-card` |
|---|---|---|---|
| Next.js / React / Remix | `.tsx .jsx .css` | CSS custom properties, Tailwind v4 `@theme`, Tailwind v3 `tailwind.config.js` | `--app src/app` or `--app pages` |
| Laravel / plain PHP / WordPress | `.blade.php .php .css .scss` | SCSS `$vars`, CSS custom properties, WordPress `theme.json` palette | `--routes routes/web.php` |
| Symfony / Craft | `.twig` | CSS / SCSS | `--routes routes.txt` |
| Django / Flask | `.html .jinja .j2` | CSS / SCSS | `--routes routes.txt` |
| Rails | `.erb` | CSS / SCSS | `bin/rails routes > routes.txt` |
| Vue / Nuxt / Svelte / Astro | `.vue .svelte .astro` | CSS custom properties | `--routes routes.txt` |
| Shopify / Jekyll / Eleventy | `.liquid .njk .hbs` | CSS / SCSS | `--routes routes.txt` |
| ASP.NET | `.cshtml .razor` | CSS / SCSS | `--routes routes.txt` |
