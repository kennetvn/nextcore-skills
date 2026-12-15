---
title: Four customer transfers refunded in service days stayed "mismatched" because reconciliation had no marker for them
date: 2026-12-10
layer: [data, process]
area: [payments]
stack: [mariadb, nodejs, bank-webhook]
kind: incident
skill: dev
---

## Symptom
A 90-day bank-transfer reconciliation kept reporting 4 mismatches (exit code 1) after the owner had already decided
how to make the customers whole: 4 transfers of 300,000 ₫ each (1,200,000 ₫) that customers had paid and could not use
— two went to orders that were later deleted, one was a double payment, one landed on a cancelled order. The
compensation (paid-plan days) was already credited, yet the same 4 rows stayed red.

## Cause
The reconciliation script knew two handled-markers only: "attached to an order" (writes revenue) and "internal
transfer" (not customer money). "Customer's money, compensated with a service, no invoice" fitted neither. The only
shortcut that needed no code change was the internal marker — which would have turned customer money into "internal
money" in every revenue and cash report.

## Fix
A third marker, written at the **start** of the webhook row's result field (`startsWith`, not `includes`, so text a
customer typed in the transfer note can't hide a real mismatch), counted and summed on its own line, excluded from both
revenue and mismatches. Applied by a script that, in one transaction, locks the 4 rows and refuses to run unless each
still matches its old result text, transaction id and amount; it keeps the old result after the marker. Dry-run
(with rollback) first, backup table and file dump before applying, a `--revert` mode.
Mismatches 4 → 0, exit code 1 → 0, "4 compensated (1,200,000 ₫)" shown separately. Revenue untouched: paid-invoice
count and sum (1,282 · 895,501,629 ₫), collected orders, and the max id of invoices, orders and wallet ledger were
identical before and after.

## How to catch it
When a reconciliation stays red after a human decision, ask which *state* the decision created and whether the
script has a name for it. Check the invariants after the fix, not just the red count: revenue sum, row counts and max
ids before = after.

## Rule
Every money state a person can decide on needs its own marker in the reconciliation; never reuse "internal" to make a
number go green. Match markers with a prefix test, and prove a data fix changed only the rows you named.
