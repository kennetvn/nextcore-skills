---
title: The avatar endpoint without a token returned "default silhouette" for 98 of 100 known-live profiles
date: 2026-12-08
layer: [code, data]
area: [integrations]
stack: [facebook-graph-api, nodejs]
kind: measurement-trap
skill: dev
---

## Symptom
A plan to detect dead or disabled Facebook profiles used `graph.facebook.com/<uid>/picture?redirect=false`: if the
answer says `is_silhouette: true`, call the profile dead. Measured on 205 UIDs, including 100 known to be alive: no real
photo for any of them, 98 silhouettes, and 2 errors saying a token is needed (error 104, 16-digit ids).

## Cause
Without an access token this endpoint returns the placeholder picture for every profile it can't show — live or not. The
silhouette carries no information about whether the account exists. Only `error.code 100` with `error_subcode 33` means
"the id does not exist"; code 100 with no subcode means "nonexisting field picture", an id of a different object type.

## Fix
The whole "dead profile" job built on the picture signal was dropped before it was written. Liveness comes from what the
automation itself sees: not-logged-in and `/checkpoint/` redirects on the acting account, and the platform's own error
codes — not from a public avatar.

## How to catch it
Before using a signal as a classifier, run it on a labelled sample with known positives and known negatives and print
the confusion table. Here: 100 known-alive → 98 flagged.

## Rule
Calibrate a detector on known-alive and known-dead examples before building on it; a signal that fires on everything
has an accuracy near zero.
