# Review — before anyone watches

## The four passes

1. **`audit`** — machine-readable faults: scene not on a beat, empty stage, text cut off, overlapping, gone too soon. Must be clean.
2. **`sheet --every .5`** — look at the whole film as one picture. Two neighbours the same ⇒ too slow. An empty cell ⇒ a
   scene that starts too late. Cannot tell what a cell is about ⇒ the scene says nothing.
3. **`still`** at 2–3 moments per scene, full size: truncated text, wrong names, ghost edges, blurry text, clashing captions.
   Look just after each cut and just before the next: that is where faults hide.
4. **`--draft` + `film-check`**, then the full render and `film-check` again. Watch `--from/--to` excerpts of fast passages.

Read stills with a vision model or your own eyes, one by one. A check you did not look at is not a check.

## When someone says…

| They say | Usually | Fix |
|---|---|---|
| "too slow", "says too little" | scenes over 3.5 s, one fact per 8 s | halve the scenes' length, double the facts; start 4 beats before the drop |
| "choppy", "not smooth" | moves stop before the next begins; pulse without attack; no motion blur; frozen after landing | overlap, drift, attack; render at 60 fps with 8 samples |
| "ugly", "not our product" | a drawn lookalike, foreign fonts and colours | extract the real UI, load its fonts, use its tokens |
| "like slides" | element fades in, waits, fades out | give every scene a camera move and something that happens on a kick |
| "the start drags" | the song's intro kept whole | cut to 4 beats before the drop |
| "I could not read it" | long lines, text over UI, two lines at once | 2–5 words, dim the UI, one line at a time |
| "off the beat" | times typed by hand, or taken from a fixed grid | `on(t)`, `kicksIn` |
| "blurry" | bitmap scaled up | `sharp`, 2× screenshots |

When a whole version is rejected, do not polish it. Name what the person liked in an earlier version, go back to
that, and show 20–30 s of the new style before building the rest.

## What the tools cannot tell you

- Whether the song's mood fits, whether a splice cuts a vocal, whether the opening pulls you in. A person listens: name the
  exact seconds (start, splice, ending).
- Whether a claim is true. Check it in the product on the day you render.
- `film-check` counts only hard cuts it can see. A dive or a match cut is not a missed cut, and a fast zoom may be listed as one.

## Hand-over

File path, length, size, what `film-check` printed, seconds to listen to, music rights, and what is not done. Keep the film
folder (without music and extracted parts that hold private data) in the project: the next version starts from it.
