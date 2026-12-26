# Storyboard — from facts to scenes

## 1. Collect facts first

Open the product, its docs and its changelog. Write one line per fact: **what it does · verb · the UI that proves it**.

| Fact | Verb | Proof on screen |
|---|---|---|
| Type one sentence, the job goes to every store | send | the composer, then the store list lighting up |
| Prices change everywhere at once | change | one number editing, five copies following |

Drop a line when you cannot show it in the real UI. Drop adjectives; the picture has to say "fast".

Count: film length ÷ 2.5 s = scenes you need. Fewer facts than that ⇒ make a shorter film, not slower scenes.

## 2. The arc

| Part | Beats (typical) | What happens |
|---|---|---|
| Hook | 4 before the drop | one human action in extreme close-up: typing a sentence, pressing a button |
| Drop | 1–2 | the product's name, or the biggest claim, in one frame |
| Promise | 8–16 | the main thing it does, start to finish, in the real UI |
| Proof | 16–32 | one feature per scene, each on its own kick; alternate close-up and wide |
| Breath | the song's breath | one quiet line of text, nothing else |
| Second push | 16–32 | faster: the surprising features, several devices, real screens |
| Recap | 4–8 | three or four earlier pictures again, one per kick |
| End card | ending hit | name and address; hold 3–4 s |

Put the best feature right after the drop, not at the end: many viewers leave before the middle.

## 3. Write the beat sheet before any code

One row per scene. If you cannot fill "moves" and "on the kick", the scene is a slide.

| Beat | Fact | Picture | Moves | On the kick | Line |
|---|---|---|---|---|---|
| −4…0 | you write one line | composer, macro | camera pulls back, dives into Send | — | — |
| 0…2 | name | white stage | word scales slowly | cut | Acme Menu |
| 2…8 | one menu, every store | menu card | camera orbits 24° | one row lands per kick | One menu. Every store. |

Lines: say what the viewer gets, not what the picture already shows. Two to five words. In the viewer's language, with full
diacritics. No exclamation marks.

## 4. Scene recipes

| Recipe | How | Use for |
|---|---|---|
| **Macro type-in** | `camera` close on the input at 2–3×, text by `slice(0, n)`, caret; pull back as it completes | the hook |
| **Dive through** | aim at a button, scale ×30 with `easeIn` in the last 0.45 s; the next scene starts in the button's colour | hook → drop |
| **Rows on kicks** | `kicksIn(a, b)`; each row springs in on its own kick with a short accent glow (`decay`) | lists, logs, checks |
| **Orbit** | one component, `keys` for rotation from −14° to +10° over the scene, light `sweep` once | showing a panel |
| **Fan out** | `trail` wires from a centre to nodes; the light arrives at a node on its kick, the node springs | dispatch, sync, integrations |
| **Before → after** | same component twice; the change happens on one kick, colour from red to accent | fixes, automation |
| **Counter** | number climbs with `easeOut`, tabular digits, stops on a kick | a number you really measured |
| **Device family** | laptop, tablet, phone enter one per kick, same content | "works everywhere" |
| **Real screens** | 2× screenshots of the app on tilted planes passing the camera, 1 beat each | proving size and depth |
| **Text only, light stage** | one line, slow 3 %/s scale | resetting the eye, the breath |
| **Recap** | three earlier parts at 0.4×, one per kick, then all leave | before the end card |

Alternate scale (macro ↔ wide), side (left ↔ right) and stage (dark ↔ light). Two scenes in a row with the same layout read
as one long scene.

## 5. Choosing the length

| Film | Scenes | Use |
|---|---|---|
| 15–20 s | 7–9 | one feature, social |
| 30 s | 12 | launch post |
| 60–75 s | 22–28 | product intro |
| > 90 s | — | make two films |
