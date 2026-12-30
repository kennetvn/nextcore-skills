# Autonomy and the issue tracker

## Default: execute plan A

If the agent has analyzed the problem and has a recommended plan A that is **recoverable**
(git revert, tests, a DB backup taken first), it executes plan A. It does not ask the human to choose.

Why: the human running the product is often not an engineer. A menu of options moves the
engineering decision to the person least equipped to make it, and stalls the work until they reply.
A wrong but recoverable choice costs one revert.

Applies to: code, schema, UI, bugs, refactors, URL changes, performance, tests, applying an existing
standard, silent background refetches. Do it, commit, deploy through CI, verify, close.

Record the assumption you made on the issue, in one line, so it can be overturned later.

## Stop only for the physical world

1. **OTP / MFA / personal secrets of an EXTERNAL service** — a QR scan with a personal phone, a bank code, a cloud
   console login. Never for a web or app inside the repo you are debugging (see below).
2. **Real money** — paying for a domain, topping up hosting, a real bank transfer.
3. **Pure business decisions** — listed prices, commission rates.

Not on the list, so not a reason to stop: "should this feature be on by default?" Make it a setting,
default it to the safe value, ship. "Wait for the human to make a test payment?" Verify each step
with production data instead (webhook received, order matched, ledger row written), then close.

## Never ask for a login on your own web

If the web or app under test lives in the repo and you can administer its database or server, **do not ask for a
username, password, OTP or "please sign in" — and do not park the task waiting for a person to sign in.** Make the
test yourself:

1. Create a test account directly in the database, with a visible marker (e.g. an `e2e-` prefix or a flag column).
2. Sign the session or API key yourself, on the server; the signing key never leaves the server and never goes in a log.
3. Grant the account the feature or role you need to measure.
4. Measure. Then lock the test account (an admin test account especially).

Guard rails: only accounts you created and marked; never touch a customer's account; no fake PAID invoices or other
records that could be mistaken for real money; no password or OTP written to an issue or commit.
Only a third-party service (social network, bank, external OAuth, captcha, a real person's phone) needs a human.
Measured: a "needs a person" parking lot kept filling with "login required" tasks on products whose database the agent
administered; each one was a task that could have been closed in minutes with a marked test account.

## One inbox

When one of the three stops is hit, the question goes to **one pinned issue** labelled as the inbox,
via a script that appends a structured entry (what, why, options, the agent's recommendation).
Never scattered across issue comments, never in chat only, never as a label applied by hand.
The human reads one place; the agent reads answers from one place.

## The issue tracker is the only decision record

The human sees issues. They do not read local plan files or reports.

Same session, always:
- A finding you will not fix now → new issue.
- Scope or direction changed relative to the issue → comment on the issue.
- An item deferred → comment saying where it went.

**Happened:** a scope decision (dropping a third-party component) was written only in a local plan.
26 UI commits followed with zero design references. The issue was closed with **0 of 5** acceptance
criteria met. Nobody outside the session could see why.

Rules:
- Do not close an issue with unchecked criteria unless each one names the issue it moved to.
  A close script can refuse when that mapping is missing.
- For new UI, link the design on the issue **before** the first component commit. A commit-msg hook
  can warn when it is missing.

## Issue titles state only what was measured

A title carries a symptom you measured, not a cause you have not proven. We retitled one issue twice
because the first title named a cause that later measurement disproved; every reader had anchored on it.

## Work you find yourself

Asked to look for work, or idle with an empty queue: propose, do not start. A proposal has all four, or it is dropped:

1. **The goal it serves**, from the project's written direction. None yet → draft one (purpose, up to five goals with
   metric, target and date, what not to touch) and leave metric and target blank for the owner instead of guessing.
2. **The number now**, with the command that produces it, run again by something other than the agent that claimed it.
3. **The number expected** after the work. A task that moves no number is not a proposal.
4. **No open twin.** Compare meaning, not only words, with open tasks, open issues and earlier proposals, also across
   languages. When unsure, treat it as a duplicate.

The owner approves or dismisses each one. A dismissed proposal stays dismissed until its number changes. Put a daily
token limit on looking for work and stop at it; assigned work is not affected. On someone else's repo, open no issue
before approval.

**Measured:** 32 read-only scans on two real repos (231 and 755 open items) gave 27 proposals whose number could be
reproduced. A separate meaning check removed 5 as duplicates; reading by hand removed 1 more, an earlier proposal
restated, so the check now covers earlier proposals too. 21 were left.

## Verify before "done"

"Done" = ran the command, read the output, saw HTTP 200 / tests pass / 0 type errors / the screen.
For production: measure only after the deploy run is **completed**, and confirm the deployed SHA
contains your commit. "The route is live" does not prove "my fix is live".

## When done, really done

Done = trunk + released artifact + update manifest + backup. Do not keep an issue open waiting for
users to reload an old extension on their own machines; old clients update on their own schedule.

## Never idle

A loop that waits should check every ~60 s, and when one item is blocked for long, switch to another
issue instead of sleeping. Read zero-comment issues first.
