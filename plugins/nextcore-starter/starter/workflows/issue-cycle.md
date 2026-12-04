# Workflow: issue cycle (Received → work → Handoff)

Use for every task that has an issue. The issue is the record; chat is not.

1. **Claim.** `node .nextcore/tools/issue-claim.mjs claim <n> --as "<agent>·<machine>" --ttl 4h` (exit 2 = someone else holds it → pick another issue).
2. **Received** — comment BEFORE the first line of code:
   ```
   **Received**
   - Understanding: <the problem, one sentence, your words>
   - Plan: <steps; for 3+ steps say how each is checked>
   - Done when: <the checks you will show>
   - Risks: <what could break, what you will not touch>
   ```
3. **Work.** Stage explicit paths. Commit with the shape `.githooks/commit-msg` accepts (see `commit-message.md`). Two failed patches on one spot → `third-patch`, write the diagnosis, then continue.
4. **Handoff** — comment BEFORE you stop, even when unfinished:
   ```
   **Handoff**
   - Done: <commits / files / commands>
   - Evidence: <command + result: test, HTTP, number>
   - Moved to: <unfinished part → #n, one per line; "none">
   - Risks: <what the next agent needs to watch>
   ```
5. **Release.** `issue-claim release <n> --as "<same name>"`; fully done (every box ticked or moved to a #n) → add `--close`.

Done means the six points in `rules-core.md` rule 6 — name any point you did not reach.
