---
title: A claim-lock gate was bypassed 201 times in 14 days, and every written reason was "the files do not overlap"
date: 2026-12-18
layer: [process, ai-agents]
area: [integrations]
stack: [git, github]
kind: measurement-trap
skill: workflow
---

## Symptom
A repo run by many parallel AI agents had a commit gate that blocked a commit when another session held a lock on the
same issue, the same slice name, or a whole directory. An audit of 14 days found 217 gate bypasses; **201 (93%)** were this one
gate, peaking at 34 / 42 / 47 a day. The reasons agents wrote when they bypassed it were always the same: "locked by
another slice, files do not overlap", "the lock covers the whole directory, 0 files in common". Only 4 of the 201
left any trace in the commit message. The gate also kept no record of the times it refused, so nobody could say how many of its
blocks were right. Meanwhile three other commit gates were bypassed 12 times in total.

## Cause
The gate decided on *labels* (issue number, slice name, lock without a declared file list) instead of on the thing it
protects: two sessions editing the same file. A label match is a weak proxy, so most blocks were false, and agents learned
that the quick way through is an environment variable. A second leak: locks of finished work lingered (a hand-off had been posted, the
session was gone) until a time-to-live ran out, so even a correct label match often pointed at nobody.

## Fix
- Block only when the files staged for commit really intersect the file paths the lock declares; a lock that declares no
  paths, or that only shares an issue number, no longer blocks. Shared directories (`tests/`) are never a lock.
- A lock whose owner already posted a hand-off, or whose time-to-live ran out, counts as released; dead locks are swept after 2 hours instead of 6.
- Every refusal **and** every bypass appends one line (gate, issue, reason, machine, session) to a ledger that is pushed in the
  background to one git ref per machine (`refs/<ledger>/<machine>`), so any machine can count them later without a server.
- Before: a commit that touched files outside the locked set was blocked on issue/slice/directory match. After: it passes; the
  same commit with an overlapping file is still blocked. A test plants the overlap and the non-overlap and fails when the
  rule is made permissive again.

## How to catch it
Count bypasses per gate per week from the ledger (or from the shell history of the bypass variable). A gate whose
bypass count exceeds the number of times it was obeyed is wrong, not the people. Read the written reasons: when one
sentence repeats, it is the rule's missing exception. Also check the gate writes down its own refusals; a gate with no refusal log
cannot be tuned.

## Rule
Measure how often a gate is bypassed and why before you tighten it; a gate that is bypassed more often than obeyed is a wrong rule, so change the rule instead of punishing the bypass. Block on the real conflict (the same file), not on a label that merely correlates with it, and log both the refusals and the bypasses.
