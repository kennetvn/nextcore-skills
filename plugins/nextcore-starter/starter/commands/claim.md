---
description: Claim an issue and post the Received comment before any code
argument-hint: <issue number>
---
Follow `.nextcore/starter/workflows/issue-cycle.md` steps 1–2 for issue $ARGUMENTS:
run `node .nextcore/tools/issue-claim.mjs claim $ARGUMENTS --as "<your name>·<machine>"` (exit 2 → stop, pick another issue), then post the **Received** comment (Understanding · Plan · Done when · Risks) with `gh issue comment`. No code before both are done.
