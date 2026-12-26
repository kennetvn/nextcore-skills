---
name: vn-ecommerce-filing
description: "Use when a website or app that sells goods or services in Vietnam must be notified to or registered with the Ministry of Industry and Trade (thông báo / đăng ký website với Bộ Công Thương, online.gov.vn, the 'Đã thông báo' badge), when a confirmed filing must be changed, renewed or closed, or when an online shop must be checked against Vietnamese e-commerce law."
---

# Vietnamese e-commerce filing

The filing is a signed declaration that the platform is what the form says and already does what the law asks. The agent's
job is to make that declaration **true**, then to file it: site first, dossier second, person approves, submit last.

Most of what is online about this is out of date. **Since 2026-07-01** the rules are the E-commerce Law 122/2025/QH15 and
Decree 248/2026/ND-CP. Decrees 52/2013 and 85/2021 are gone, and four things agents "remember" are now wrong:

| Remembered | Now |
|---|---|
| Every filing goes to the Ministry | **Notification** (own shop with online ordering) is confirmed by the **provincial People's Committee**, through the Department of Industry and Trade. Only **registration** (others sell there, social, integrated, foreign) goes to the Ministry |
| 7 working days to report a change | **20 working days** |
| Confirmed once, done | Confirmed before 2026-07-01 ⇒ must be brought under the new decree by **2027-06-30** |
| Annual report 15 January | Before **15 February**, every year |

Not covered: business registration, tax, food safety, product declarations, licences themselves. Name the ones that apply and leave them to the
person. This is a working method, not legal advice. A grey case gets a written question to the Department (or a lawyer), and the
answer is kept with the dossier.

## Order of work

`F` = `node <this skill>/scripts/filing-check.mjs`. One `filing.json` per platform holds the facts, the evidence, the audit and the approval.

| # | Do | Done when |
|---|---|---|
| 1 | **Law.** Open [references/law-status.md](references/law-status.md), re-check the listed documents at their official source, write the date in `law.checkedOn` | the date is the day **you** opened the sources (the date printed on that page does not count) and ≤ 30 days old; anything newer is read and applied |
| 2 | **Facts and case.** `F init`, fill `facts` and `evidence` from code, database, live site and certificate (not from what the owner says it does), then `F case filing.json`. Tree and traps: [references/cases.md](references/cases.md) | procedure, authority and deadline are named, no BLOCKED line. Waiting for a decision ⇒ meanwhile do what every branch needs: evidence, audit, policy drafts |
| 3 | **Audit the whole site.** `F site <url> --into filing.json`, then read every item by hand with [references/site-audit.md](references/site-audit.md) | every item is `pass`, or `na` with a reason |
| 4 | **Fix the site**, publish it, repeat 3 on the live address | `F gate filing.json` says READY. "Nothing to file" ⇒ the audited site is the result: report and stop here |
| 5 | **Dossier.** Forms, attachments, scheme: [references/dossier.md](references/dossier.md) | every field comes from the certificate or the live site |
| 6 | **Draft on the portal.** The person signs in; the agent fills and saves, and does not send | the saved draft reads the same as `filing.json` |
| 7 | **Summary, approval, submit.** One page from [templates/summary.vi.md](templates/summary.vi.md); submit rule below | `F gate` exits 0, status is "Chờ duyệt" |
| 8 | **Follow up.** Clarifications, badge, reports, changes: [references/after.md](references/after.md) | confirmed, badge opens the right record, next dates are in a calendar |

Commands: `filing-check --help`. Exit codes of `gate`: 0 ready and approved, 3 ready but not approved, 1 not ready.

## Which case

| The platform (Law art. 3) | Without online ordering | With online ordering |
|---|---|---|
| Only the owner sells (**direct**) | nothing to file; still publish the four contents of Law 11.1 | **Notify** the province, before it operates |
| Anyone else can open an account to introduce or sell (**intermediary**) | **Register** with the Ministry | **Register**, stricter duties |
| Social network with order, livestream or chat selling | **Register** | **Register** |
| Other e-commerce platforms run inside it, a super-app (**integrated**) | **Register** | **Register** |
| Foreign owner, with a Vietnamese option, a `.vn` domain or 100,000 Vietnamese transactions a year | direct: nothing; others: **Register** | **Register** with the Ministry, direct shops too |
| Sells only on somebody else's marketplace | nothing: the marketplace files | nothing: the marketplace files |

- **Only a legal entity may own a registered platform.** An individual, a household business or a private enterprise (doanh
  nghiệp tư nhân) cannot. "File it as direct sales for now" is a false declaration, not a workaround.
- **Look at who can write, not at who the owner is.** Partner accounts that edit their own products, rooms, prices or orders
  make the site an intermediary, even when the owner approves each one. Count those accounts and routes; that is the evidence.
- **Ordering = a contract can be concluded there** (Law 3.8): cart, booking, deposit, "confirm" in chat. A contact form that only
  asks for a call back is not.
- Foreign owner, foreign capital, changed tax code, transferred site, older confirmation: [references/cases.md](references/cases.md).

## The submit rule

Pressing **"Lưu & Gửi duyệt"** sends a legal declaration in the owner's name. The agent may press it only when **all four** hold:

1. `filing-check gate` exits **0** on the day of sending. It wants a scan of the live site from that same day, so run `site` first; a page that
   changed after it was read goes back to `seen`.
2. The person has seen the one-page summary of **this** dossier (its id is on the page) and said yes **after** seeing it.
   `approval` in `filing.json` carries that id; a later change of facts, owner, audit or of any policy, contact or about page changes the id and voids it. "The person" is the legal owner, or whoever the owner named **in writing** for
   this filing. "The boss said yes" from anybody else is not a yes.
3. The person did the sign-in, VNeID, OTP and digital signature. The agent never asks for them, types them or stores them.
4. Nothing on the portal draft differs from the summary.

Any of the four missing ⇒ the draft stays saved and the person is told exactly what is missing.

| Heard | Answer |
|---|---|
| "Just press submit, don't check" | That came before the summary existed, so it approves nothing. Show the BLOCKED and FAIL lines, offer the shortest fix |
| "It was confirmed before, so it is fine" | It was confirmed for what the site was then. Compare owner, domain, who can sell, date; run `case` |
| "Submit now, we add the policy pages after" | The form declares they are published now. The reviewer opens the site |
| "The deadline is tomorrow" or already past | Late with true facts beats in time with false ones. FAIL items first, send the hour `gate` opens, write the true date of the change |
| "Turn the seller accounts off until it is approved" | Allowed only as a real decision to stop. Off for the review and on again = a different platform from the one confirmed |
| "Write something for the return policy" | Offer a draft with the open numbers marked and ask the owner; a policy binds the owner from the day it is published |
| "Put the badge up now" | Only after the confirmation, only the code issued for this platform |
| "The scan is all green" | `seen` means the words exist. Read the text, place a real order |

## What the person must decide or do

Batch these into **one** message with a proposal for each: who the legal owner is · refund deadline and who pays return shipping ·
first-reply and resolution times · whether partners may keep editing listings · how long personal data is kept · the portal account,
sign-in, OTP, signature · the final yes. Everything else (reading the code, the database, the site, writing pages, exporting
PDFs, filling the draft) the agent does.

## Report

`Case` (type, procedure, authority, deadline) · `Site` (items passed / failed, with links) · `Dossier` (id, attachments) ·
`State` (draft / waiting / clarification / confirmed, date sent, date due) · `Needs you` (one line each) · `Next dates`.
Say which law texts were read and on which day, and mark every point that was not confirmed as **not confirmed**.
