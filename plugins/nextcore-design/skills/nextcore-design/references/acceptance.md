## Acceptance — drawing vs running page (moved from SKILL §8)

- **Versions:** never overwrite D1; duplicate to D2. Commits say which version they implement.
- **Before/after:** screenshot production BEFORE the change and AFTER the deploy completes, same width,
  same theme, same URL. Any metric that got worse rejects the change.
- **Match table:** compare code to drawing with `getComputedStyle` (token names, absolute font sizes,
  spacing ±2px, all 5 states). Every mismatch is fixed in code or becomes D(n+1).
- **Real data:** map every field to its API/DB source before drawing; draw with edge-case data from
  production (longest name, empty optional field, huge number).
- **Priority order when auditing:** accessibility (contrast, keyboard, aria) → tap targets ≥44px →
  performance (images, CLS) → layout per breakpoint → type & colour → motion → forms → navigation →
  charts. A failure higher up blocks checking lower items.
- **Before asking for approval:** `../scripts/design-card.mjs <drawings> --tokens … --fonts … --app … --strict`
  must pass (phone + tablet + desktop, 4 states, ≥85% colours on token, brand fonts only, routes exist).
- **Validate, not only verify** (MEDIUM+): walk the primary job on the real page from the real entry point, phone first,
  through every flow branch; count steps and decisions; for the business goal write the expected mechanism and the
  measurement (event, baseline, date) — never a claimed uplift. `../templates/validation-report.md`,
  `validation.md`. A screen that matches its drawing can still be one the user cannot finish.
- Open the real page at 390 / 768 / 1440 and **look at the screenshot**; also read
  `measurement-traps.md` — most "it passed" reports come from a wrong measurement. Symptom router:
  blurry or missing images → §Images (20–23) · wrong skeleton, flash, slow TBT → §Loading (24–28) · contrast ~1.00,
  dark mode "not working", all-green audit that still looks wrong → §More meter traps (29–31).
