# Fixed cases: defect → rule → measurement

Each row is a defect measured on the production dashboard. The rule is what the system now says; the measurement is what catches it.
The list is short on purpose: only defects that actually shipped.

| # | Defect (what people saw) | Root cause | Rule | Measurement |
|---|---|---|---|---|
| 1 | Secondary and tertiary text read as one grey: two tiers in practice, and the dimmest failed AA on some surfaces. | Tiers picked by eye, 1.03–1.41× apart. | Four text tiers, each ≥ 1.33× the next; the dimmest (`text-3`) ≥ 4.6:1 on every surface of every theme. | Contrast of each tier on `bg`, `surface`, `surface-2`, `bg-sunken` in all eight themes. |
| 2 | On dark themes the state colours were brighter than the secondary text, so the status shouted louder than the data. | State colours tuned for the accent, not for the table. | On dark themes states sit near 8:1, never above `text-hi`; fills are the `-soft` tints. | State text contrast against its `-soft` fill between 4.5 and 9:1. |

Add a case: defect, cause, the rule, the number that catches it. No ticket numbers, commit hashes or customer data.
