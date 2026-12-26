# Site audit: every item, how to check it, what fails

Read with the live site open. The ids match `audit` in `filing.json`; `filing-check case` lists the ones your platform needs. Check on the **live
address, signed out, in a clean browser, on a phone width and a desktop width**. Evidence = an address plus the sentence or a screenshot name.

`pass` needs evidence. `na` needs the reason ("goods only: no service"). `seen` comes from the scan and means "go and read it".

## Published contents

Each one is in Vietnamese, linked from the main screen under a label people recognise (D 17.1.a), on its own stable address, open without an account.

| Item | Must say | Often wrong |
|---|---|---|
| `owner-info` (D 4) | Organisation: name, head office, legal representative, certificate or decision number, date, place of issue. Individual: name, residence, tax code. Household business: its name, address and tax code | brand name instead of the legal name; old address; "MST updating". An individual's residence and tax code become public: tell the person before publishing |
| `privacy` (D 5) | purpose and scope of collection · scope of use · how long it is kept or how that is decided · who may see it · security measures · how to view and correct · how to ask for deletion or restriction · how data complaints are handled | copied text naming another firm; no retention time; "we never share" while analytics, payment, chat and delivery tools receive data |
| `rights` (D 6) | rights and duties of owner, seller and buyer, all three, including when an account is suspended or closed and how promotions are told before ordering | only the buyer's duties |
| `complaints` (D 7) | at least one online channel · the steps · **first-reply time and expected resolution time for each common kind of problem** · tools that help | "as soon as possible"; one phone number |
| `price` (D 8) | whether prices include tax, delivery, other costs; for sellers the fee table, how it is computed, from when; fee changes published 20 days ahead | silence on VAT |
| `limits` (D 9) | time, area, customer age or place, quantity, when service may stop. None ⇒ write that there are none | missing because "we have none" |
| `payment` (D 10) | each method explained · refund method · points: how earned, used, limits, never cash | methods listed that checkout does not offer |
| `display` (D 11) | main criteria that push items up or down, paid placement included | "featured" sold, not disclosed |
| `livestream` (D 12) | parties' rights and duties · identity check · opening accounts · when a stream is stopped · warning tool for risky goods · viewers' complaints during and after | |
| `delivery` (D 13) | methods and carriers · estimated time · areas · who informs the buyer on the way · inspection policy | |
| `returns` (D 14) | which goods · deadline · steps · method · **who pays each cost** | "non-refundable" with no lawful basis |
| `service-delivery` (D 15) | used on the platform: duration, devices, number at once, features, limits. Booked ahead: conditions and form at the place, term, change and cancel conditions, costs | cancellation rule differs between the policy page and the booking screen |
| `service-end` (D 16) | cases and consequences · when the contract ends and the fee (not stated ⇒ it ends when the buyer sends the notice) · steps and reply time · refund method | |
| `placement` | main screen link per content, distinct label, works on the app too | only in a menu that needs sign-in; one PDF |

## Flows: do them, do not read about them

| Item | Do | Pass when |
|---|---|---|
| `consent-account` (Law 11.4) | Open a new account | the four contents are linked and agreed to **before** the account exists; box not pre-ticked; time and text version stored. Every way in counts: phone, Google, checkout that creates an account |
| `order-summary` (Law 12.1) | Go to the last screen before ordering | item, kind, quantity · delivery or service method and time · promotion · price, tax, shipping, other as separate lines · payment method · agreement to the trading terms |
| `order-edit` (12.2) | Change each of them there | possible without starting again |
| `order-history` (12.3) | Open the order from the buyer's account | the same contents are there. Guest checkout ⇒ how does the guest reach them? Say so |
| `ordering-works` (3.8) | One real order, phone and desktop, then cancel and refund it by the published policy | it completes, the message arrives, the refund follows the page |
| `auto-contract` (Law 13) | Let the system confirm an order alone | contents shown first; log shows who, what, when |

Payment with real money ⇒ use the test mode or ask the person; never pay for them.

## True to the papers

| Item | Check |
|---|---|
| `identity-match` | legal name, address, tax code, representative are letter-for-letter the same on certificate, site, invoice, bank account name, form. Domain owner known (`rdap` / registrar); differs from the platform owner ⇒ a written authorisation or a transfer |
| `product-info` | five random products or services: origin, quality, mandatory label data, unit, real photos |
| `licences` | each conditional line has a valid licence, published on the site, name = owner |
| `badge-state` | no badge before the confirmation; an existing one opens a public record with this domain and owner |
| `clean-text` | no template text, lorem, other company, test product, `[company name]`, repealed decree |
| `reachable` | HTTPS, no 404, nothing covers the footer links or the badge (consent bar, chat bubble) at 390 and 1440 px |
| `keep-data` | products taken down still open for a year; contract data for 3 years (micro or innovative start-up firm, household business: 1 year, for at most 5 years from founding); backups follow |
| `takedown` | a named person and a mailbox read daily: authority's request ⇒ removed within 24 hours; keyword list applied before listings show |

## Personal data (Law 91/2025)

`personal-data` passes when: consent is given before collecting, for each purpose separately, by an action, not pre-ticked, not a condition for
something unrelated; it can be proved later; withdrawing is as easy; forms ask only what the purpose needs; ID photos and location have a reason,
a retention time and restricted access; marketing messages have their own consent. Small firms and household businesses have some exemptions
(art. 38): read them, do not assume them.

## Others sell here (registration)

| Item | Pass when |
|---|---|
| `seller-identity` | seller's identity verified electronically, mandatory from **2027-01-01** (D 52.2): person = full name, date of birth, personal ID number; organisation = name, address, ID number and its representative. Foreign sellers: passport or certificate. Store as little as the law allows, encrypted |
| `seller-public` | name and business address on each seller's page |
| `pre-moderation` | content is checked before it shows; banned and suspended goods blocked |
| `seller-contract` | the sample contract in the dossier is the text sellers accept in the product, version kept |
| `seller-fairness` | sellers can download listings (1 year) and contracts (3 years); 5 days notice before suspension; bad reviews not hidden |
| `money-holding` | holding, reconciliation, payout and withdrawal written in the contract and equal to what the code does; the licence question for payment services answered in writing |
| `staff`, `scheme` | see [dossier.md](dossier.md#registration-form-02-and-the-scheme) |
| `vn-representative` | foreign owner: appointment document valid, name and address published |

## After fixing

Publish, wait for caches, run `filing-check site <url> --into filing.json` again (it keeps your `pass` marks), and re-read every page you changed: a fixed page
is a new page. Policies that were written for this filing need the owner's yes on the numbers **before** they go live.
