# Cases

Things that broke, or measured wrong, while AI agents built and ran a production app — each with the symptom, the
cause, the fix with numbers, a way to catch it, and the rule an agent should follow next time.

The skills say *what* to do; cases show *why*, on a specific stack. Experience is shared, not code: every case is
written from scratch, without the product's source or data.

**One folder per subject.** Platforms you integrate with — `zalo/`, `facebook/`, `discord/` — and engineering areas —
`devops/`, `infra/`, `backend/`, `data/`, `ai-agents/`, `testing/`, `design/`… A platform folder starts with a
**playbook** (`README.md`): what still works and when it was last checked, how to re-check it yourself, how to deploy
it, the failures seen so far. The cases next to it are single incidents: symptom with numbers, cause, fix, how to
catch it, the rule.

Each case also carries **layer**, **area** and **stack** in its frontmatter, so it can be found from any direction.
Lists and meanings: [taxonomy.json](taxonomy.json).

New case: copy [TEMPLATE.md](TEMPLATE.md) to `cases/<category>/<slug>.md`; new platform: start its folder with
[PLAYBOOK-TEMPLATE.md](PLAYBOOK-TEMPLATE.md) as `README.md`. Then `npm run cases` and `npm test` (fields, sections,
the index, nothing private). Cases from other teams are welcome — open a
[lesson issue](https://github.com/kennetvn/nextcore-skills/issues/new?template=lesson.yml) or a PR.

## Index

<!-- cases:start -->
30 cases in 12 folders. Newest first in each folder.

### [zalo](zalo/) — Zalo — official OA API and unofficial personal-account libraries (zca-js)

**Playbook:** [Zalo personal accounts with zca-js — playbook](zalo/README.md) — verified zca-js 2.1.2 · Node ≥ 18.18 · 2026-10-03

| Case | Layer | Stack | Kind |
|---|---|---|---|
| ["Message history" from the unofficial Zalo library only goes back to when the session was created](zalo/history-only-since-the-session-started.md) | code, data | zca-js | measurement-trap |
| [Conversations the account owner started from the phone had no customer name — the sender name was the owner's](zalo/outgoing-first-conversation-has-no-name.md) | code, data | zca-js, nodejs | incident |
| [Two test accounts on the same workspace made the AI assistant answer itself, about every 4 seconds](zalo/two-test-accounts-bots-answered-each-other.md) | ai-agents, process | zca-js, llm | incident |

### [facebook](facebook/) — Facebook / Messenger / Graph API and browser automation on Facebook

**Playbook:** [Facebook Graph API and browser automation — playbook](facebook/README.md) — verified Graph API (unversioned public endpoints) · browser + Node worker · 2026-12-08

| Case | Layer | Stack | Kind |
|---|---|---|---|
| [The avatar endpoint without a token returned "default silhouette" for 98 of 100 known-live profiles](facebook/avatar-endpoint-without-token-says-everyone-is-dead.md) | code, data | facebook-graph-api, nodejs | measurement-trap |

### [payments](payments/) — payment gateways, bank transfer matching, money flows

| Case | Layer | Stack | Kind |
|---|---|---|---|
| [Four customer transfers refunded in service days stayed "mismatched" because reconciliation had no marker for them](payments/compensated-customer-transfers-had-no-reconciliation-marker.md) | data, process | mariadb, nodejs, bank-webhook | incident |

### [ai-agents](ai-agents/) — LLM calls, tool use, agents writing or running the code

| Case | Layer | Stack | Kind |
|---|---|---|---|
| [A command stuck in an SSH approval queue ran later, after the agent had already sent a replacement](ai-agents/approval-queue-runs-a-stuck-command-late.md) | ai-agents, process | ssh, claude-code | measurement-trap |
| [An agent probing "does this delete get refused?" on a real production row deleted the root of a region tree](ai-agents/delete-probe-on-a-real-prod-row-detached-63-children.md) | ai-agents, data | mariadb, claude-code | incident |
| [A scene index that is clamped instead of rejected shows the right picture on the wrong sentence](ai-agents/video-cue-index-silently-clamped.md) | code, testing | html, ffmpeg, nodejs | measurement-trap |
| [An off-the-shelf command blocker for coding agents was wrong 12 times out of 12 on our real history](ai-agents/backtest-command-guard-on-transcripts.md) | ai-agents, process | claude-code, git | measurement-trap |
| [In a multi-step generateText call, r.text is only the last step, so the model's apology was dropped](ai-agents/ai-sdk-multistep-text-is-last-step.md) | ai-agents, code | vercel-ai-sdk, typescript | incident |

### [backend](backend/) — server code, ORM, request handling

| Case | Layer | Stack | Kind |
|---|---|---|---|
| [The documented Prisma singleton created three connection pools per process in Next.js production](backend/prisma-singleton-three-pools-nextjs.md) | performance, code | prisma, nextjs, mysql | incident |

### [frontend](frontend/) — client rendering, routing, state

| Case | Layer | Stack | Kind |
|---|---|---|---|
| [After a deploy the favicon and share image stayed old for up to 4 hours — the origin was already right](frontend/cdn-edge-kept-old-icons-four-hours-after-deploy.md) | infra, devops | cloudflare, nextjs | measurement-trap |
| [A browser extension that "needed pairing" still injected scripts on every page before sign-in, and two social accounts were locked](frontend/extension-ran-before-sign-in-and-got-accounts-locked.md) | code | chromium, manifest-v3 | incident |

### [data](data/) — exports, backfills, migrations, data correctness

| Case | Layer | Stack | Kind |
|---|---|---|---|
| [Deleting one parent row would have cascaded into 65 foreign keys in another schema that the deleting user could not see](data/delete-cascade-crosses-schemas-the-counting-user-cannot-see.md) | data | mariadb, nodejs | measurement-trap |
| [mysql batch output turned TO_BASE64 line breaks into a literal backslash-n and silently corrupted 60% of a backfill](data/mysql-batch-escapes-base64-newlines.md) | data | mysql, nodejs, shell | measurement-trap |

### [design](design/) — screens, drawings, specs, design process

| Case | Layer | Stack | Kind |
|---|---|---|---|
| [Approved canvas drawings looked worse than the agents' plain HTML pages](design/canvas-drawings-lost-to-html-prototypes.md) | process, ai-agents | html, design-canvas | measurement-trap |
| [56 screens shipped from approved drawings, none of which said what problem they solved](design/drawings-shipped-without-a-problem.md) | process, ai-agents | nextjs, claude-design | measurement-trap |

### [devops](devops/) — CI/CD, deploys, process managers, runners

| Case | Layer | Stack | Kind |
|---|---|---|---|
| [A lockfile written by npm 11 on a laptop failed `npm ci` on the CI runner's npm 10 — twice in eight days](devops/newer-npm-lockfile-rejected-by-ci-npm-ci.md) | devops | npm, github-actions, nextjs | incident |
| [Renaming internal builds from a timestamp to a counter would have stopped every machine from auto-updating](devops/prerelease-counter-sorts-below-timestamp-builds.md) | devops, code | semver, electron, nodejs | measurement-trap |
| [A self-hosted CI runner's Turbopack cache grew to 8.1 GB and crashed the CSS loader](devops/ci-turbopack-cache-crashed-postcss.md) | devops, performance | nextjs, turbopack, github-actions | incident |
| [PM2 reload sends SIGINT, so a SIGTERM-only shutdown handler never ran](devops/pm2-reload-sends-sigint.md) | devops, code | pm2, nodejs, nextjs | incident |

### [infra](infra/) — web server, reverse proxy, cache, OS

| Case | Layer | Stack | Kind |
|---|---|---|---|
| [Two machines on the same network never saw each other's internal build — the update channel only asked direct LAN peers](infra/update-channel-saw-only-direct-lan-peers.md) | infra, testing | electron, nodejs | incident |
| [nginx `if ($var)` treats the string "0" as false, so a header block let "0" through](infra/nginx-if-zero-is-false.md) | infra | nginx, nextjs | measurement-trap |
| [A panel's default nginx config cached /api responses for every site on the server](infra/panel-nginx-default-cached-api.md) | infra | nginx, aapanel, nextjs | incident |

### [testing](testing/) — tests and gates that pass or fail for the wrong reason

| Case | Layer | Stack | Kind |
|---|---|---|---|
| [Our pre-commit secret check had never run, because it sat after an early exit](testing/secret-gate-after-early-exit-never-ran.md) | testing, devops | git, bash | incident |
| [Two end-to-end batches on one machine turned 37% of suites red, and a third of the red was not the code](testing/parallel-e2e-batches-one-machine-37-percent-red.md) | testing, ai-agents | electron, playwright | measurement-trap |
| [CDP mouse input hangs exactly 5 s and the click is lost when the page navigated while its window was occluded](testing/cdp-input-hangs-on-occluded-window-after-navigation.md) | testing, infra | chromium-cdp | measurement-trap |
| [A test with a hard-coded month turned red for everyone at midnight on the 1st](testing/hard-coded-month-test-time-bomb.md) | testing | vitest, typescript | incident |

### [process](process/) — how people and agents work together

| Case | Layer | Stack | Kind |
|---|---|---|---|
| [A claim-lock gate was bypassed 201 times in 14 days, and every written reason was "the files do not overlap"](process/a-gate-bypassed-more-than-obeyed-is-a-wrong-rule.md) | process, ai-agents | git, github | measurement-trap |
| [A paused code area kept receiving agent work because the filter read only the issue label](process/paused-area-leaked-through-label-only-filter.md) | ai-agents, process | github, nodejs | incident |

### By stack

- **aapanel** — [A panel's default nginx config cached /api responses for every site on the server](infra/panel-nginx-default-cached-api.md)
- **bank-webhook** — [Four customer transfers refunded in service days stayed "mismatched" because reconciliation had no marker for them](payments/compensated-customer-transfers-had-no-reconciliation-marker.md)
- **bash** — [Our pre-commit secret check had never run, because it sat after an early exit](testing/secret-gate-after-early-exit-never-ran.md)
- **chromium** — [A browser extension that "needed pairing" still injected scripts on every page before sign-in, and two social accounts were locked](frontend/extension-ran-before-sign-in-and-got-accounts-locked.md)
- **chromium-cdp** — [CDP mouse input hangs exactly 5 s and the click is lost when the page navigated while its window was occluded](testing/cdp-input-hangs-on-occluded-window-after-navigation.md)
- **claude-code** — [A command stuck in an SSH approval queue ran later, after the agent had already sent a replacement](ai-agents/approval-queue-runs-a-stuck-command-late.md) · [An off-the-shelf command blocker for coding agents was wrong 12 times out of 12 on our real history](ai-agents/backtest-command-guard-on-transcripts.md) · [An agent probing "does this delete get refused?" on a real production row deleted the root of a region tree](ai-agents/delete-probe-on-a-real-prod-row-detached-63-children.md)
- **claude-design** — [56 screens shipped from approved drawings, none of which said what problem they solved](design/drawings-shipped-without-a-problem.md)
- **cloudflare** — [After a deploy the favicon and share image stayed old for up to 4 hours — the origin was already right](frontend/cdn-edge-kept-old-icons-four-hours-after-deploy.md)
- **design-canvas** — [Approved canvas drawings looked worse than the agents' plain HTML pages](design/canvas-drawings-lost-to-html-prototypes.md)
- **electron** — [Renaming internal builds from a timestamp to a counter would have stopped every machine from auto-updating](devops/prerelease-counter-sorts-below-timestamp-builds.md) · [Two machines on the same network never saw each other's internal build — the update channel only asked direct LAN peers](infra/update-channel-saw-only-direct-lan-peers.md) · [Two end-to-end batches on one machine turned 37% of suites red, and a third of the red was not the code](testing/parallel-e2e-batches-one-machine-37-percent-red.md)
- **facebook-graph-api** — [The avatar endpoint without a token returned "default silhouette" for 98 of 100 known-live profiles](facebook/avatar-endpoint-without-token-says-everyone-is-dead.md)
- **ffmpeg** — [A scene index that is clamped instead of rejected shows the right picture on the wrong sentence](ai-agents/video-cue-index-silently-clamped.md)
- **git** — [An off-the-shelf command blocker for coding agents was wrong 12 times out of 12 on our real history](ai-agents/backtest-command-guard-on-transcripts.md) · [A claim-lock gate was bypassed 201 times in 14 days, and every written reason was "the files do not overlap"](process/a-gate-bypassed-more-than-obeyed-is-a-wrong-rule.md) · [Our pre-commit secret check had never run, because it sat after an early exit](testing/secret-gate-after-early-exit-never-ran.md)
- **github** — [A claim-lock gate was bypassed 201 times in 14 days, and every written reason was "the files do not overlap"](process/a-gate-bypassed-more-than-obeyed-is-a-wrong-rule.md) · [A paused code area kept receiving agent work because the filter read only the issue label](process/paused-area-leaked-through-label-only-filter.md)
- **github-actions** — [A self-hosted CI runner's Turbopack cache grew to 8.1 GB and crashed the CSS loader](devops/ci-turbopack-cache-crashed-postcss.md) · [A lockfile written by npm 11 on a laptop failed `npm ci` on the CI runner's npm 10 — twice in eight days](devops/newer-npm-lockfile-rejected-by-ci-npm-ci.md)
- **html** — [A scene index that is clamped instead of rejected shows the right picture on the wrong sentence](ai-agents/video-cue-index-silently-clamped.md) · [Approved canvas drawings looked worse than the agents' plain HTML pages](design/canvas-drawings-lost-to-html-prototypes.md)
- **llm** — [Two test accounts on the same workspace made the AI assistant answer itself, about every 4 seconds](zalo/two-test-accounts-bots-answered-each-other.md)
- **manifest-v3** — [A browser extension that "needed pairing" still injected scripts on every page before sign-in, and two social accounts were locked](frontend/extension-ran-before-sign-in-and-got-accounts-locked.md)
- **mariadb** — [An agent probing "does this delete get refused?" on a real production row deleted the root of a region tree](ai-agents/delete-probe-on-a-real-prod-row-detached-63-children.md) · [Deleting one parent row would have cascaded into 65 foreign keys in another schema that the deleting user could not see](data/delete-cascade-crosses-schemas-the-counting-user-cannot-see.md) · [Four customer transfers refunded in service days stayed "mismatched" because reconciliation had no marker for them](payments/compensated-customer-transfers-had-no-reconciliation-marker.md)
- **mysql** — [The documented Prisma singleton created three connection pools per process in Next.js production](backend/prisma-singleton-three-pools-nextjs.md) · [mysql batch output turned TO_BASE64 line breaks into a literal backslash-n and silently corrupted 60% of a backfill](data/mysql-batch-escapes-base64-newlines.md)
- **nextjs** — [The documented Prisma singleton created three connection pools per process in Next.js production](backend/prisma-singleton-three-pools-nextjs.md) · [56 screens shipped from approved drawings, none of which said what problem they solved](design/drawings-shipped-without-a-problem.md) · [A self-hosted CI runner's Turbopack cache grew to 8.1 GB and crashed the CSS loader](devops/ci-turbopack-cache-crashed-postcss.md) · [A lockfile written by npm 11 on a laptop failed `npm ci` on the CI runner's npm 10 — twice in eight days](devops/newer-npm-lockfile-rejected-by-ci-npm-ci.md) · [PM2 reload sends SIGINT, so a SIGTERM-only shutdown handler never ran](devops/pm2-reload-sends-sigint.md) · [After a deploy the favicon and share image stayed old for up to 4 hours — the origin was already right](frontend/cdn-edge-kept-old-icons-four-hours-after-deploy.md) · [nginx `if ($var)` treats the string "0" as false, so a header block let "0" through](infra/nginx-if-zero-is-false.md) · [A panel's default nginx config cached /api responses for every site on the server](infra/panel-nginx-default-cached-api.md)
- **nginx** — [nginx `if ($var)` treats the string "0" as false, so a header block let "0" through](infra/nginx-if-zero-is-false.md) · [A panel's default nginx config cached /api responses for every site on the server](infra/panel-nginx-default-cached-api.md)
- **nodejs** — [A scene index that is clamped instead of rejected shows the right picture on the wrong sentence](ai-agents/video-cue-index-silently-clamped.md) · [Deleting one parent row would have cascaded into 65 foreign keys in another schema that the deleting user could not see](data/delete-cascade-crosses-schemas-the-counting-user-cannot-see.md) · [mysql batch output turned TO_BASE64 line breaks into a literal backslash-n and silently corrupted 60% of a backfill](data/mysql-batch-escapes-base64-newlines.md) · [PM2 reload sends SIGINT, so a SIGTERM-only shutdown handler never ran](devops/pm2-reload-sends-sigint.md) · [Renaming internal builds from a timestamp to a counter would have stopped every machine from auto-updating](devops/prerelease-counter-sorts-below-timestamp-builds.md) · [The avatar endpoint without a token returned "default silhouette" for 98 of 100 known-live profiles](facebook/avatar-endpoint-without-token-says-everyone-is-dead.md) · [Two machines on the same network never saw each other's internal build — the update channel only asked direct LAN peers](infra/update-channel-saw-only-direct-lan-peers.md) · [Four customer transfers refunded in service days stayed "mismatched" because reconciliation had no marker for them](payments/compensated-customer-transfers-had-no-reconciliation-marker.md) · [A paused code area kept receiving agent work because the filter read only the issue label](process/paused-area-leaked-through-label-only-filter.md) · [Conversations the account owner started from the phone had no customer name — the sender name was the owner's](zalo/outgoing-first-conversation-has-no-name.md)
- **npm** — [A lockfile written by npm 11 on a laptop failed `npm ci` on the CI runner's npm 10 — twice in eight days](devops/newer-npm-lockfile-rejected-by-ci-npm-ci.md)
- **playwright** — [Two end-to-end batches on one machine turned 37% of suites red, and a third of the red was not the code](testing/parallel-e2e-batches-one-machine-37-percent-red.md)
- **pm2** — [PM2 reload sends SIGINT, so a SIGTERM-only shutdown handler never ran](devops/pm2-reload-sends-sigint.md)
- **prisma** — [The documented Prisma singleton created three connection pools per process in Next.js production](backend/prisma-singleton-three-pools-nextjs.md)
- **semver** — [Renaming internal builds from a timestamp to a counter would have stopped every machine from auto-updating](devops/prerelease-counter-sorts-below-timestamp-builds.md)
- **shell** — [mysql batch output turned TO_BASE64 line breaks into a literal backslash-n and silently corrupted 60% of a backfill](data/mysql-batch-escapes-base64-newlines.md)
- **ssh** — [A command stuck in an SSH approval queue ran later, after the agent had already sent a replacement](ai-agents/approval-queue-runs-a-stuck-command-late.md)
- **turbopack** — [A self-hosted CI runner's Turbopack cache grew to 8.1 GB and crashed the CSS loader](devops/ci-turbopack-cache-crashed-postcss.md)
- **typescript** — [In a multi-step generateText call, r.text is only the last step, so the model's apology was dropped](ai-agents/ai-sdk-multistep-text-is-last-step.md) · [A test with a hard-coded month turned red for everyone at midnight on the 1st](testing/hard-coded-month-test-time-bomb.md)
- **vercel-ai-sdk** — [In a multi-step generateText call, r.text is only the last step, so the model's apology was dropped](ai-agents/ai-sdk-multistep-text-is-last-step.md)
- **vitest** — [A test with a hard-coded month turned red for everyone at midnight on the 1st](testing/hard-coded-month-test-time-bomb.md)
- **zca-js** — ["Message history" from the unofficial Zalo library only goes back to when the session was created](zalo/history-only-since-the-session-started.md) · [Conversations the account owner started from the phone had no customer name — the sender name was the owner's](zalo/outgoing-first-conversation-has-no-name.md) · [Two test accounts on the same workspace made the AI assistant answer itself, about every 4 seconds](zalo/two-test-accounts-bots-answered-each-other.md)
<!-- cases:end -->
