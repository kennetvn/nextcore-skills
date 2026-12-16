# Fixed cases: defect → rule → measurement

Each row is a defect that shipped or nearly shipped in the NextCore Browser, anonymised. The rule is what the system now says; the measurement
is what catches it before anyone sees it.

| # | Defect (what the user saw) | Root cause | Rule | Measurement |
|---|---|---|---|---|
| 1 | At 390 px a dialog broke engine names mid-word ("PowerShel/l") and cut a select and the footer sentence with "…". | `overflow-wrap: anywhere` on the name, an 88 px label column squeezing the select, `nowrap` + ellipsis on the summary. | Identifiers never use `anywhere` / `break-all`. At ≤ 480 px labels sit above fields and selects take a full row; footers wrap. | Screenshot at 390 of every dialog state: no word split, no `…` on a sentence. |
| 2 | A quota box showed "Tue, 08/12 06:09" and the "%" fell onto a second line, making the box taller than its design. | `toLocaleDateString` with `weekday: short` returned the long form; only the last span was `nowrap`. | Meta rows use a short fixed format; every span in a meta row is `nowrap`. | Header height equals the design's height; image similarity app↔prototype ≥ 0.95. |
| 3 | A user with "reduce motion" still saw the loading ring spin. | A selector with higher specificity (`:root[data-…] .ring`) beat the reduced-motion block. | The `prefers-reduced-motion` block repeats the highest-specificity selectors that animate. | Emulate reduced motion, read `getComputedStyle(el).animationName`: every element `none`. |
| 4 | CI went red on a chip: dark text was a hex literal. | `color: #1a1a1a` on an accent chip instead of the on-accent token. | Colour only through tokens. A hex in a screen file is a defect. | Token lint on the changed file: 0 hex outside the token file. |
| 5 | A list of jobs looked ragged: the mono column started at a different x in every row. | Each lane was its own grid; the last column was `auto`, so a wider state pill shifted the row. | Repeating rows share fixed column widths; only text columns flex. | Read `getBoundingClientRect().x` of column 3 in every row: identical. |
| 6 | At 390 px the app bar's search collapsed to an icon and sat on top of the navigation. | One grid row with three columns at every width. | The bar is two rows below 720 px; nothing overlaps at any width. | Screenshot at 390 and 1440; no element boxes intersect in the bar. |
| 7 | Bản mẫu HTML đặt html 14px nên token rem nhỏ hơn app 12,5 %; ảnh app so bản mẫu chỉ đạt SSIM 0,47. | Bản mẫu dùng cỡ chữ gốc 14px, app dùng 16px, nên mọi token rem ra px khác nhau. | Bản mẫu giữ cỡ chữ gốc html bằng app; không đổi cỡ gốc để cho vừa mẫu. | getComputedStyle(documentElement).fontSize của bản mẫu bằng của app; SSIM app↔mẫu ≥ 0,95. |

Cases 5 and 6 were found while building this system's own demo (see the before/after in [GUIDE.md](GUIDE.md#5-look-then-fix-the-step-people-skip)).
Add a case: defect, cause, the rule, the number that catches it. No ticket numbers, product or customer names.
