# Core rules (nextcore-starter)

Eight rules for any repo where AI agents write code. Each one has a gate or a check you can run; the rule text stays short on purpose.

1. **Draw before you code (UI).** A runnable HTML prototype with real data comes first; the app code follows the prototype. No UI built in a vacuum.
2. **Diagnose before the third patch.** Two patches on the same spot without a proven cause → stop, write `Symptom · Hypothesis · Observation`, then fix. Check: `third-patch`.
3. **Evidence before "done".** Run the command, read the output, quote it. "Should work" is not a result; `Measured: not run — <reason>` is an honest gap.
4. **Several agents, one tree, no overwrites.** Stage explicit paths (never `git add -A` / `.`), `git pull --rebase` before every push, leave another agent's files alone, claim an issue before working on it (`issue-claim`).
5. **Decisions live on the issue.** A question for a human, a scope change, a deferral → an issue comment (or the Decision inbox issue), not chat. The issue is the only place the next session and the human look.
6. **DONE has six points.** (1) root cause fixed, (2) something now blocks the recurrence (test / gate / check), (3) measured for real, (4) it reached the user (deployed / visible), (5) handoff written on the issue, (6) numbers in docs re-measured. Missing a point → not done; say which.
7. **Numbers in docs expire.** A measured number carries a marker `<!--measured: name=value @date-->` and gets re-counted (`doc-drift`). No marker, no number.
8. **A commit says the cause and the measurement.** `type(scope): #issue summary`, then `Problem / Root cause / Fix / Measured`. Checked by the `commit-msg` hook (`commit-trail`).

How the rules are enforced here: `.githooks/commit-msg` (rule 8, and rule 4's issue reference) and `.githooks/pre-commit` (rules 4 and 7); the rest are workflows in `.nextcore/starter/workflows/`.
