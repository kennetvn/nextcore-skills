# Dossier and portal

Read when `filing-check gate` says READY. Portal steps are from the Department's guides of 2026-07-23 and 2026-08-14; menus move, so follow the
screen and update this page when it differs.

## The account

1. The decree names the National Public Service Portal; the Department's own guide files through <https://dichvucong.moit.gov.vn>, whose account
   also opens <https://online.gov.vn/> ("DÀNH CHO DOANH NGHIỆP" → "Đăng nhập bằng tài khoản"). Follow the guide in force that day.
2. The account belongs to the **owner**, with a mailbox the owner reads. An agency's account means the owner misses the 60-day and 30-day letters.
3. New account ⇒ it is approved by email first. Plan a day or two; do not count it in the 3 or 7 working days.
4. First time: "Chỉnh sửa thông tin DN" → "Danh sách dịch vụ Công" → choose "Thủ tục thông báo, đăng ký TMĐT" → "Lưu thông tin" → home → "Khai báo".

The person signs in. A session somebody left open is fine for drafting once the name shown on the portal is the owner's; it is not an approval. The agent works in that open browser session, never with a stored password, and leaves OTP, VNeID and signing to the person.

## Where to click

| | Notification | Registration |
|---|---|---|
| Left menu | "Nền tảng TMĐT kinh doanh trực tiếp có đặt hàng trực tuyến" | "Nền tảng trung gian, mạng xã hội hoạt động thương mại điện tử, nền tảng thương mại điện tử tích hợp" |
| Then | "Tạo hồ sơ mới" | "Tạo hồ sơ mới" |
| Attachments | screenshots of the pages, saved as **PDF, one per document name** | PDFs **digitally signed**, one per document |
| Send | "Lưu & Gửi duyệt" ⇒ "Chờ duyệt" | the same |
| Answer | 3 working days | 7 working days |

- Fill **from `filing.json` and the live site**, never from memory. Tick "same person" at the top right only if the responsible person really is the legal representative.
- Save after each part. The portal answers slowly and blocks quick repeated loads: one page at a time, wait, no reload loop.
- An unfinished old draft may not be deletable: finish one, note the numbers of the others, submit only the complete one.
- Hosting company not in the list ⇒ "Khác" and the name found through RDAP for the server address, not the DNS or CDN company.

## Form 01: notification

| Field | Source |
|---|---|
| Owner name; certificate number, date, place; head office; email | certificate, letter for letter; the mailbox of the portal account |
| Legal representative and responsible person: name, title, ID number, address, phone, email | the person types the ID numbers; the agent does not keep them |
| Procedure: notify / change / end | `filing-check case` |
| Website address, domain owner, logo, hosting; each app: name, system, download link, logo | live site, RDAP, stores |
| Goods or services | what is sold today, in the words of the certificate and of the conditional-line list |
| Languages | every language a visitor can choose |
| Privacy · complaints · price · payment · conditions · delivery, returns, refunds (goods) · service delivery, ending, refunds (services) · other | short text equal to the page, plus the page address |
| Commitment | the reason for the submit rule: it makes the owner answer for every line above |

**Attachments:** print each policy from the live page to its own PDF, address and date visible, owner block included, text selectable. Name them after the
portal's document names. Add licences for conditional lines, unless the portal already pulls them from a national database.
The decree lists nothing else for a notification (D 24.1): no certified copies, no scheme, no digital signature mentioned in the guide. The portal asks for more ⇒ give it, and note it here.

## Registration: Form 02 and the scheme

Form 02 adds: tax code, the person in charge of e-commerce, the complaint-system person (large platforms), platform type, functions (ordering, livestream,
automated contracts, chat with contract confirmation). Attach licences, the livestream rules if any, the sample contract between seller and
platform, and the **scheme (Form 05)**, all describing the product as it runs:

| Section | Write from |
|---|---|
| I. Organisation: capital, foreign element, licences, structure, staff | certificate, shareholder list, contracts |
| II. Model: type, functions, area, goods; who takes part; **addresses and test accounts for admin, seller, buyer** | make three accounts with sample data, sign in with each once before sending; no real customer data behind them |
| II. Processes: buying, selling, livestream, affiliates, integration, ordering and payment, moderation, order handling, violations, complaints | walk each flow in the product and draw what happens, not what is planned |
| II. Technical: servers, backup, **information security level 3 at least**, listing data 1 year, contract data 3 years, livestream 1 year, automatic takedown, continuity | the configuration. The form asks for a system at level 3 or higher; whether its approval must exist on the day of filing is not written: ask the Ministry's line, and start it early |
| Revenue and fees | the published fee table |
| III. Operating rules · IV. Livestream rules | the pages on the site |

Holding sellers' money: the contract states how it is held, reconciled and paid out (D 26.2.b).

A scheme copied from another firm is the usual reason for a clarification request. Every claim in it must be reachable with the test accounts.

## Change and end

- **Change:** same menu, open the confirmed record, change only what changed, attach proof (new certificate, screenshot of the new domain). The rest must still be true: re-run the audit.
- **End:** reason (closed, transferred, new tax code) and proof. Take the badge off the site the same day.

## Before pressing send

1. `filing-check gate filing.json` today ⇒ exit 0.
2. Read the saved draft back from the portal, field by field, against `filing.json` and [the summary](../templates/summary.vi.md).
3. Open every attachment.
4. The four conditions of the submit rule hold. Send once, then record: status, dossier number, time, day the answer is due.
