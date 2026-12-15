---
title: After a deploy the favicon and share image stayed old for up to 4 hours — the origin was already right
date: 2026-12-07
layer: [infra, devops]
area: [frontend, seo]
stack: [cloudflare, nextjs]
kind: measurement-trap
skill: dev
---

## Symptom
A new favicon and Open Graph images were deployed, but `curl` on the public URLs still returned the old files; the
old hexagon icon was still served by some edge locations hours later. It looked like a failed deploy.

## Cause
The static files carried `Cache-Control: max-age=14400` (4 hours). The CDN edge keeps each file until its own age
reaches that, per location, so the old bytes disappear at a different minute everywhere (`cf-cache-status: HIT` with a
growing `age` header). There was no API token for purging in the repo, the CI secrets or on the server, so the agent
could not purge.

## Fix
Prove the deploy on the origin by asking for the file with a throw-away query (`/favicon.ico?nc=<number>`): a cache
MISS returns the origin's bytes, and the hash matched the new file. For the edge, compute `max-age − age` from the
headers and re-check at that time instead of redeploying.

## How to catch it
Before calling a deploy broken, compare the hash of the file with and without a query string, and read `cf-cache-status`
and `age`. Same hash with the query = origin is right and the rest is waiting.

## Rule
"Prod still serves the old asset" is a cache question first. Verify the origin with a cache-busting query, report the
expected edge expiry, and give static assets a short max-age or versioned names if you cannot purge.
