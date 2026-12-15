# Fixed cases: defect → rule → measurement

Each row is a defect that shipped or nearly shipped on the booking site or this system's own demo. The rule is what the system now says;
the measurement is what catches it before a guest sees it.

| # | Defect (what people saw) | Root cause | Rule | Measurement |
|---|---|---|---|---|
| 1 | Titles showed "ồ" and "ề" with the grave accent floating beside the circumflex ("Nhà Đô`i Thông"). | A display serif (first Newsreader, then stock Literata) without precomposed glyphs for stacked Vietnamese marks. | Titles are the self-hosted Vietnamese build of Literata; body is IBM Plex Sans. A lint blocks other families. | Render "Nhà Đồi Thông, Hồ Xuân" at 28 px and look; `document.fonts` lists only Literata and IBM Plex Sans. |
| 2 | White text on the old bright-blue button was 3.39:1. | A light fill with hard-coded white text. | Primary buttons use `--pg-ridge` with `--pg-on-ridge` (9.7:1); the pair flips in dark. | Contrast of every button label ≥ 4.5:1 in light and dark. |
| 3 | The footer used the pine as text on a dark block, about 1.4:1. | A brand colour reused as text on a surface that was dark in both modes. | A dark block inside a light page re-declares the pine locally (`--pg-forest` / `--pg-forest-fg`). | Contrast of every text colour on each surface it can sit on, both modes. |
| 4 | A search page counted a place as "free" when at least one availability row said free. | Draft logic read rows, not the engine's rule. | No availability row means free (the booking engine's rule); the demo and the app share one counting function. | Count free places for a fixed period from the engine and from the page: equal. |
| 5 | The month calendar showed "3 left" on a night that was really full. | Rooms priced 0 were counted. | A room priced 0 is not for sale, so it is never counted; the host sheet shows a fix button instead. | Count of cells with price 0 among counted rooms: 0. |
| 6 | Labels in capitals with letter-spacing, and 10–11 px chip text. | Habit from generic dashboards. | Sentence case; 12 px is the floor. | The gate flags spaced capitals and any font under 12 px. |
| 7 | A guest was shown "MA_PHONG_CHET" (an internal code) as an error. | The raw error string was rendered. | Errors say what happened and what to do, in the guest's words; internal codes never reach the page. | Grep the rendered error strings for upper-case snake codes: 0. |

Add a case: defect, cause, the rule, the number that catches it. No ticket numbers, commit hashes or guest data.
