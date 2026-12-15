---
title: A browser extension that "needed pairing" still injected scripts on every page before sign-in, and two social accounts were locked
date: 2026-12-06
layer: [code]
area: [browser-extension, security]
stack: [chromium, manifest-v3]
kind: incident
skill: dev
---

## Symptom

An operator installed an automation extension, saw a pairing prompt, ignored it, and opened the target site. Within
hours the platform flagged the automation as spam and locked two accounts that were expensive to rebuild. The extension
had never been paired, so "not signed in" was assumed to mean "inert".

A scan of the browser profiles on the machine showed what really ran: 17 profiles loaded a hand-unpacked copy straight
from a shared git working tree (4 releases behind trunk, no update path), 2 more loaded an agent's scratch worktree.

## Cause

Three separate holes, each enough on its own:

1. **Static `content_scripts` in `manifest.json`.** 6 groups matched the whole target site, 2 of them in the `MAIN`
   world at `document_start`. Chrome injects these at install, before any extension code can ask "is there a session?".
   Hooking `fetch`, synthetic scroll/focus/mouse events and auto-closing popups all started with zero authentication.
2. **A gate that reacted after the fact.** The only check was the 401/403 handler: an unpaired extension still loaded
   its modules, started alarms and pollers, made its first call, took a 401 and then backed off for 30 minutes.
3. **Loading from a source tree.** Profiles remembered an unpacked path in their secure preferences, so removing the
   flag from the launcher did not unload it.

## Fix

- Removed every static content script. The service worker registers them with `scripting.registerContentScripts` only
  after a valid session, unregisters them on sign-out / revoke / expiry, and reloads the open target tabs.
- Two-tier service worker: tier 0 (always) reads the session, listens for sign-in, sets the icon. Tier 1 (modules,
  alarms, pollers, telemetry) loads only when the session is valid; leftover alarms are cleared when it is not.
- The launcher passes `--disable-extensions-except=<allow-list>` so remembered unpacked copies stay off; the managed
  copy is installed and updated by the app from the build.
- Measured on a clean profile for all 9 extensions of the family, 60 s each: unpaired = 0 registered scripts, 0 alarms,
  0 requests except the pairing endpoint (one every ~2.5 s). After pairing: 86 alarms and 25 registered scripts in
  total, i.e. everything that had been running un-gated.

## How to catch it

- `grep -c content_scripts manifest.json` must be 0 for an extension that must be authenticated.
- Test per extension: fresh profile, no session ⇒ `scripting.getRegisteredContentScripts()` is `[]`,
  `alarms.getAll()` is `[]`, and the only network request is the pairing endpoint. Run it as a unit test with a mocked
  `chrome.*` and once on a real profile (read the numbers from the extension's own page, not by evaluating inside the
  service worker — that hung on a recent Chrome).
- Look at where profiles load from: `Secure Preferences` → `extensions.settings.*.path`.

## Rule

An extension that acts on a third-party site must do nothing until a revocable, account-bound session exists: no static
content scripts, no alarms, no polling, no calls other than the sign-in handshake. "Needs pairing" is not a gate if the
manifest already injected code.
