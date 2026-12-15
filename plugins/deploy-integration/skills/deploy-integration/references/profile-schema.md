# Deploy profile — schema v1

One file, `deploy-profile.json`, at the root of the repo it describes, committed with the code. Not in a local-only
folder: the profile has to change in the same commit as the pipeline it describes, and the checker has to see both.

Checked by `deploy-profile-check` (exit 1 on any error). Template: [deploy-profile.example.json](../templates/deploy-profile.example.json).

## Top level

| Key | Type | Required | Meaning |
|---|---|---|---|
| `version` | `1` | yes | schema version |
| `project` | string | no | a short name |
| `forbid` | string[] | no | rules for every target, written as data ("site X on the same server is not ours — do not touch") |
| `targets` | object[] | yes, ≥ 1 | one entry per thing that gets deployed (web app, static site, worker…) |

## Target

| Key | Type | Required | Meaning |
|---|---|---|---|
| `id` | kebab-case | yes, unique | `web`, `docs`, `worker` |
| `app` | string | no | what runs, in one line (framework, process name, port) |
| `channel` | `gha` · `gitlab` · `vps-ssh` · `paas` · `manual` | yes | how a deploy happens |
| `repoPath` | path | no (`.`) | where the app lives in this repo (a sub-folder or submodule); workflow and PaaS paths start here |
| `trigger.push` | `{ branch, paths[] }` | when it deploys on push | `paths` copied exactly, negations included (`!docs/**`) |
| `trigger.dispatch` | boolean | yes for `gha` | the pipeline can be started by hand |
| `trigger.dispatchInputs` | string[] | no | the inputs, one line each |
| `trigger.who` | string | no | who presses: "push to main", "a person runs `make deploy`" |
| `gha.repo` | `owner/name` | no | where the workflow runs, when not obvious |
| `gha.workflow` | path | yes for `gha` | relative to `repoPath` |
| `gha.name` | string | no | the workflow's `name:`; checked when present |
| `gha.runsOn` | string[] | recommended | every runner label that can run a deploy job |
| `gha.secrets` | NAME[] | yes for `gha` | every `secrets.X` the workflow reads (not `GITHUB_TOKEN`) — checked both ways |
| `gha.vars` | NAME[] | yes for `gha` | every `vars.X` the workflow reads — checked both ways |
| `gha.flags` | `{ NAME: text }` | no | a gate variable and its **measured** state ("unset ⇒ off, read with `gh variable get` on <date>") |
| `gitlab.workflow` | path | no (`.gitlab-ci.yml`) | relative to `repoPath` |
| `gitlab.runsOn` | string[] | recommended | every runner `tags:` entry that can run a deploy job |
| `gitlab.vars` | NAME[] | yes for `gitlab` | every `$VARIABLE` the file reads and does not define itself (not `CI_*` / `GITLAB_*`) — checked both ways |
| `host.role` | string | yes for `vps-ssh` (or `address`) | `web` · `db` · `runner` · `backup` · your own |
| `host.address` | string | no | fallback when no role registry exists |
| `host.user` · `host.path` · `host.hostKey` | string | no | deploy user, app directory, host key fingerprint (`SHA256:…`) |
| `paas.provider` | `vercel` · `netlify` · `fly` · `render` · `railway` · other | for `paas` | other values are accepted with a warning (only the config file's existence is checked) |
| `paas.config` | path | no (the provider's file) | `vercel.json` · `netlify.toml` · `fly.toml` · `render.yaml` · `railway.json`; must exist, relative to `repoPath` |
| `paas.build` | string | no | the build command; must equal the one in the config (`buildCommand`, netlify `[build] command`) |
| `paas.app` | string | recommended for `fly` · `render` | the app / service name; must be the `app =` (fly) or a service `name:` (render) in the config |
| `steps` | string[] | no | the pipeline in order, one line each |
| `verify[]` | `{ url, expect, via?, note? }` | yes, ≥ 1 | `expect` is an HTTP status; `via` = `host` (asked on the server) or `public` (from outside) |
| `deployedSha` | `{ file, expect }` | recommended | where the running commit is written, so verify checks the version, not only the status |
| `rollback.how` | string | yes | how to go back, in words |
| `rollback.auto` | boolean | no | the pipeline rolls back by itself on a failed health check |
| `rollback.command` | string | no | the one command a person or agent runs |
| `forbid` | string[] | no | rules for this target only |

## Secrets

Names only, in `UPPER_SNAKE`. The checker fails on:

- a value under any key whose name says password / pwd / secret / token / private key / api key / credential;
- a pasted private key (`-----BEGIN … PRIVATE KEY-----`);
- strings shaped like common tokens (GitHub, cloud access keys, API keys).

A password given for a first login (road 3) is used once in memory and never written anywhere, including this file.

## What "matches the workflow" means (`gha`)

| Profile | Workflow | Rule |
|---|---|---|
| `trigger.push` present | `on.push` present | both or neither |
| `trigger.push.branch` | `on.push.branches` | listed |
| `trigger.push.paths` | `on.push.paths` | same set |
| `trigger.dispatch` | `on.workflow_dispatch` | same truth value |
| `gha.name` | `name:` | equal |
| `gha.secrets` | every `secrets.X` outside comments | same set |
| `gha.vars` | every `vars.X` outside comments | same set |
| `gha.runsOn` | file text | each label appears |

## What "matches" means (`gitlab`)

| Profile | `.gitlab-ci.yml` | Rule |
|---|---|---|
| `trigger.push.branch` | `$CI_COMMIT_BRANCH == "x"` / `only:` / `refs:` | listed (skipped when the file uses `$CI_DEFAULT_BRANCH`) |
| `trigger.push.paths` | every `changes:` list | same set |
| `trigger.dispatch` | `when: manual` | same truth value |
| `gitlab.vars` | `$NAME` / `${NAME}` outside comments, minus `CI_*`, `GITLAB_*`, shell basics and names the file sets itself | same set |
| `gitlab.runsOn` | every `tags:` list | each label listed |

## What "matches" means (`paas`)

| Profile | Config file | Rule |
|---|---|---|
| `paas.config` (or the provider default) | the file | exists |
| `paas.build` | `buildCommand` (vercel, railway `build.buildCommand`, render) · `[build] command` (netlify) | equal |
| `paas.app` | `app =` (fly) · `name:` (render) | listed |
| `verify[]` | — | at least one entry that is not `via: host` |

The comparison is textual on purpose (no YAML library, zero dependencies): it catches the drift that happens in
practice — a path added to the filter, a new secret, a renamed workflow — and stays readable when it fires.
