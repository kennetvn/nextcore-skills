## Every screen = at least 5 artboards, on three widths (moved from SKILL §4)

| Artboard | Must contain |
|---|---|
| **Empty** | icon + a specific instruction + a primary action (never a blank screen) |
| **Loading** | an **in-flow** skeleton shaped like the real content (no full-screen spinner, no `position:fixed; inset:0` overlay) |
| **Data** | **real-looking** sample data — real local names, organic numbers (1,247 not 1,000), varied dates |
| **Error** | inline field error under the field + a toast for the action; plain sentence, no exclamation mark |
| **Success** | confirmation toast or a state change |

Also consider **partial · permission denied · offline · long / unexpected content**, and the **interactive**
states that matter (hover, focus-visible, pressed, disabled, loading) — on touch there is no hover, so every
hover-only affordance needs a visible alternative. Draw them or rule them out in the spec with a reason.

**Device matrix — three widths, not one.** Draw 1280–1440 (desktop), **768 (tablet)** and 390 (phone) whenever the
layout changes shape, not just shrinks. Tablet is the one everybody skips: measured on 56 production drawings,
only 5 had a tablet artboard — and tablet is where two-column layouts break.
