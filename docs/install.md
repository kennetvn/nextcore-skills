# Install

[← README](../README.md) · [Tiếng Việt](install.vi.md)

## Quick start

```bash
# Claude Code — add the skills
/plugin marketplace add kennetvn/nextcore-skills
/plugin install nextcore-design@nextcore      # also: nextcore-dev, nextcore-workflow, deploy-integration, design-contract, product-film, vn-ecommerce-filing

# Any project, any stack — measure, see what fits (nothing installed, nothing sent)
npx -y -p github:kennetvn/nextcore-skills nextcore measure
```

**Or let your agent do it** — paste this to Claude Code, Cursor, Codex, Gemini CLI, Copilot or Windsurf:

```text
Read https://github.com/kennetvn/nextcore-skills/blob/main/AGENTS.md, measure this project,
tell me which skills fit and why, then install those for yourself.
```

**New repo, working with GitHub?** One command installs the starter — core rules, issue/commit/decision/done workflows,
slash commands and git hooks that block a commit without its cause and measurement (Claude Code, Codex, Antigravity):

```bash
npx -y -p github:kennetvn/nextcore-skills nextcore-starter            # --dry-run first if you like; --github adds labels + inbox
```

Install by hand for other agents: [install the skills](#install-the-skills). Sample output and the other six tools:
[try it in one minute](tools.md#try-it-in-one-minute).

## Install the skills

```bash
# Claude Code
/plugin marketplace add kennetvn/nextcore-skills
/plugin install nextcore-design@nextcore      # and/or nextcore-dev@nextcore, nextcore-workflow@nextcore
```

`@nextcore` is the marketplace name from the first command, not a version.

Measure and install only what fits, in one call: `nextcore all --agent <agent>`. Or install chosen skills — it writes
where that agent reads, keeps your own files, and re-running only updates:

```bash
# --agent claude · cursor · codex · gemini · copilot · windsurf · generic
npx -y -p github:kennetvn/nextcore-skills nextcore-install --agent cursor --skills design
npx -y -p github:kennetvn/nextcore-skills nextcore-install --agent codex --dry-run
```

Claude Code → `.claude/skills/` + `.claude/agents/` · Cursor → `.cursor/rules/*.mdc` · Codex → `AGENTS.md` · Gemini CLI →
`GEMINI.md` · Copilot → `.github/copilot-instructions.md` · Windsurf → `.windsurf/rules/`; skill files in `.nextcore/`.
Stay current with `nextcore update` — installed skills tell the agent to run it about once a week, and it shows what
changed before it updates. What an agent should do after installing: [AGENTS.md §4](../AGENTS.md#4-use--after-install).

| You are… | Start with |
|---|---|
| a developer whose UI keeps getting re-patched | `slop-check` + `token-audit` with `--warn-only`, then nextcore-design for the next new screen |
| a backend developer handed mockups | nextcore-dev: [hand-off checklist](../plugins/nextcore-dev/skills/nextcore-dev/references/handoff.md) and [API contract](../plugins/nextcore-dev/skills/nextcore-dev/references/api-contract.md) |
| a PHP / WordPress / Django / Rails team | nextcore-dev [stack notes](../plugins/nextcore-dev/skills/nextcore-dev/references/stacks.md) — plain PHP: how to guard and count every endpoint |
| running several AI agents on one repo | nextcore-workflow: [parallel agents](../plugins/nextcore-workflow/skills/nextcore-workflow/references/parallel-agents.md) and `third-patch` |
| tracking agents' work on GitHub | nextcore-workflow: [issue and commit trail](../plugins/nextcore-workflow/skills/nextcore-workflow/references/issue-and-commit-trail.md), `github-bootstrap`, `issue-claim`, `commit-trail` |
| changing a screen that already exists, or leaving an old design tool | nextcore-design: [baseline and delta](../plugins/nextcore-design/skills/nextcore-design/references/baseline-and-delta.md) · [migrating drawings](../plugins/nextcore-design/skills/nextcore-design/references/migrating-drawings.md) |
| an AI agent asked "is this useful for my project?" | [AGENTS.md](../AGENTS.md): measure the project first, then recommend |
