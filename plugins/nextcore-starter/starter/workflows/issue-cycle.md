# Workflow: issue cycle (Received → work → Handoff)

Use for every task that has an issue. The issue is the record; chat is not.

1. **Claim.** Read `node .nextcore/tools/issue-claim.mjs status <n>` first (live claims, open asks, workbench notes). Then
   `issue-claim claim <n> --as "<agent>·<machine>" --ttl 2h`, or `--phase P3` when the issue has phases so other agents
   can take the other phases (exit 2 = that scope is held → take another phase or issue). Renew only with
   `--progress "…"`; nothing to report → release.
2. **Received** — comment BEFORE the first line of code:
   ```
   **Received**
   - Understanding: <the problem, one sentence, your words>
   - Plan: <steps; for 3+ steps say how each is checked>
   - Done when: <the checks you will show>
   - Risks: <what could break, what you will not touch>
   ```
3. **Work.** Stage explicit paths. Commit with the shape `.githooks/commit-msg` accepts (see `commit-message.md`). Two failed patches on one spot → `third-patch`, write the diagnosis, then continue.
   Reuse what another phase set up (a `bench` note): check it, do not redo it. Set up something costly yourself →
   `issue-claim bench <n> --note "…"`. Stuck on one small thing another agent has at hand →
   `issue-claim ask <n> --need "…"` and keep going on what does not depend on it. Before new work, answer open asks
   on issues you already have context for.
4. **Handoff** — comment BEFORE you stop, even when unfinished:
   ```
   **Handoff**
   - Done: <commits / files / commands>
   - Evidence: <command + result: test, HTTP, number>
   - Moved to: <unfinished part → #n, one per line; "none">
   - Risks: <what the next agent needs to watch>
   ```
5. **Release.** `issue-claim release <n> [--phase P3] --as "<same name>"`; fully done (every box ticked or moved to a #n, no other phase claimed) → add `--close`.

Done means the six points in `rules-core.md` rule 6 — name any point you did not reach.
