# Facebook Graph API and browser automation — playbook

What one team learned running moderation and posting automation around Facebook groups from a browser
extension and a server job. Experience, not code. This playbook is short on purpose: it lists only what was measured
and links the incidents; rows that were not measured are marked `untested`.

Verified: Graph API (unversioned public endpoints) · browser + Node worker · 2026-12-08

## Read this first

- **Automation on Facebook may breach its terms.** The accounts you act with can be limited or disabled. Nothing here
  helps to get around rate limits or checks.
- **You handle personal data.** User ids, group membership and cookies are personal data; keep them out of logs, issues
  and prompts.
- Calls here use the page's own web requests or public Graph endpoints, not an approved app review. Expect any of them
  to change without notice.

## Status

| Capability | Status | Checked | Evidence / notes |
|---|---|---|---|
| Public avatar endpoint as a "is this profile alive" signal | broken | 2026-12-08 | 100 known-live profiles → 0 real photos, 98 silhouettes, 2 need-a-token errors — [case](avatar-endpoint-without-token-says-everyone-is-dead.md) |
| Error code 100 + subcode 33 means "id does not exist" | works | 2026-12-08 | the only code in the sample that said so; code 100 alone means a different object type |
| Everything else (group actions, posting, tokens) | untested | | not measured for this playbook |

## Audit it yourself

1. Take 50–100 ids you know are alive and a few you know are gone.
2. Call the endpoint, print counts of `is_silhouette`, error codes and subcodes per group.
3. Only trust a signal whose counts separate the two groups.

## Deploy

Not covered yet.

## Known failures

| Symptom | Cause | Fix | Case |
|---|---|---|---|
| 98 of 100 live profiles look dead | picture endpoint without token returns the placeholder for everyone | do not use it as a liveness check | [avatar-endpoint-without-token-says-everyone-is-dead](avatar-endpoint-without-token-says-everyone-is-dead.md) |

## Open questions

- Which errors from group actions reliably mean "account limited" versus "target gone" — to be measured on logged
  action results, not guessed.
