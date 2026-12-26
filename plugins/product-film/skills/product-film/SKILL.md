---
name: product-film
description: "Use when someone wants a product intro, launch or feature film cut to a song: motion graphics made from the real UI, any product, any music, landscape or portrait. Also when such a video feels slow, choppy, empty, off the beat, or its interface looks fake."
---

# product-film — the real product, cut on the beat

A film people watch twice has three things: the **real interface** (not a drawing of it), a **cut on the kick**, and **one new
fact about every two seconds**. Everything here serves those three. The film is a web page where every frame is a pure
function of music time, so it renders the same on every machine and you can fix one scene without touching the rest.

Needs Node ≥ 18, Chrome (or `CHROME_PATH`) and ffmpeg. No packages. `S` below is this skill's `scripts/` folder.

## The order of work

| # | Step | Done when |
|---|---|---|
| 1 | **Song.** `node S/beat-map.mjs song.mp3 --length 60` | you know the drop, the breaths, the ending, and a splice if the song is longer than the film |
| 2 | **Facts.** List what the product really does; give each fact one verb and one picture | one line per scene, about `length / 2.5` lines, every claim checked in the product |
| 3 | **Parts.** `node S/ui-extract.mjs <url> --select … --out parts/x.html` for each component | the parts look like the app, with demo names; the privacy list at the end of the output is empty |
| 4 | **Pilot.** Copy `template/` into a film folder, build the first 20–30 s, `--draft` | the person has seen it with sound and said yes to the *style* |
| 5 | **Whole film.** The other scenes, then `audit` → `sheet` → `--draft` → full render | `film-check` prints ok |
| 6 | **Hand over.** Say what you measured and what nobody has heard yet | the person approved this exact file; only then portrait cuts or publishing |

Nobody to ask (an unattended run)? Build the whole film, open the hand-over with "style approved by nobody", publish nothing.

Do step 4 before step 5 every time. A style nobody has approved, finished to the last frame, is the most expensive mistake here.

```bash
cp -r <skill>/template my-film && cp song.mp3 my-film/ && cd my-film
node S/beat-map.mjs song.mp3 --length 60          # writes beats.json (no song yet: beat-map demo.wav --demo 120)
node S/ui-extract.mjs source/card.html --select .card --out parts/card.html
node S/film-render.mjs audit .                    # off-beat scenes, cut-off / overlapping / unreadable text
node S/film-render.mjs sheet . sheet.jpg          # the whole film on one picture: look at it
node S/film-render.mjs film . draft.mp4 --draft   # seconds, not minutes
node S/film-render.mjs film . film.mp4            # 60 fps with motion blur
node S/film-check.mjs film.mp4          # judges the cuts listed in film.mp4.cuts.json
```

Live preview with sound: serve the folder and open `film.html?play`, then click. One frozen moment: `film.html?t=23.5`.

## The rules, with their numbers

| Rule | Number |
|---|---|
| **Start late.** Keep only a few beats before the drop | 4 beats, ≈ 2 s; a long intro loses the viewer |
| **Cut on a kick.** Every scene starts at `on(t)`, which throws when there is no beat | within 50 ms; `film-check` wants ≥ 80 % within 80 ms |
| **Keep the pace.** A scene is one idea | 2–3 s each, 24 scenes in 72 s; 11 scenes in 94 s was rejected as "too slow, says too little" |
| **Never stop.** After things land, the camera still drifts | no picture frozen > 0.5 s before the end card |
| **Text is short.** One line, 2–5 words, on its own beat | on screen ≥ 0.2 s + 0.09 s per word |
| **The stage breathes.** Whole-stage pulse on kicks, with a 17 ms attack | 1.1 % — a 1.4 % jump in one frame looked like a stutter |
| **Leave the way you enter.** A scene exits by accelerating into the cut; the next arrives from the same motion | last 0.3 s, `easeIn`; first 0.4 s, `snap` |
| **Light between dark.** One bright scene after 4–6 dark ones resets the eye | ≤ 3 full-screen flashes in any second |
| **Loudness once.** One static gain, no normaliser | −14 LUFS, true peak ≤ −1 dBFS |

## Read when

| Read | When |
|---|---|
| `references/storyboard.md` | step 2 and 4: turning facts into scenes, the arc of a film, scene recipes that worked |
| `references/music.md` | step 1: a song that is too long, drifts, has no clear drop or ending; splices; rights |
| `references/motion.md` | writing scenes: engine calls, making it smooth, sharp close-ups, transitions |
| `references/real-ui.md` | step 3: pages behind a login, demo data, icons and fonts, app screenshots, phone and island views |
| `references/review.md` | before showing anyone, and when someone says "slow", "choppy", "ugly", "empty": symptom → cause → fix |

## Fits any song and any product

- **Another song:** run `beat-map` again. Write scene times as beats (`B(8)`) or picks from `kicksIn(a, b)`, never as typed
  seconds, and the same scenes land on the new song. Then re-check the arc: the big claim belongs on the drop, the quiet
  line in a breath, the end card on an ending.
- **Another product:** change the fonts and tokens at the top of `film.html`, extract new parts, rewrite the facts. The look
  comes from the product; do not carry over the colours, the dust or the wires from the example because they are there.
- **Portrait:** `film({ stage: [1080, 1920] })` and re-place each scene. Re-compose, do not crop.

## Do not

- Do not draw a lookalike UI, in HTML, 3D or with an image model. Viewers who know the product see it at once.
- Do not show real customer names, emails, phone numbers, machine names or keys. Replace them at extraction.
- Do not claim what the product does not do yet, and do not invent numbers.
- Do not use a song without the right to publish it, and do not commit the music file.
- Do not say the sound is good: you measured it, you did not hear it. Name the seconds a person should listen to.
- Do not publish, or make other cuts, from praise. Wait for a clear yes to that exact file.

## Render less, not faster

A captured frame costs about 50 ms on a GPU and the JPEG quality does not change that; the time goes into how many frames
are captured. Cut that number:

1. `still` / `sheet` to check a scene, `film --draft --from --to` to check its motion.
2. The final `film` keeps 2 s parts in `<out.mp4>.parts`; after an edit only the parts that look different are rendered.
   Delete the folder when the film is delivered. `--no-cache` if a change is shorter than a quarter of a second.

