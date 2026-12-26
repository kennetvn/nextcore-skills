# Real UI — lifting the product onto the stage

`ui-extract` copies a component with its computed styles into one HTML file. It looks like the app because it *is* the app,
and it stays editable: text, rows and icons can move one by one, which a screenshot cannot do.

```bash
node S/ui-extract.mjs https://app.example/orders --select ".order-card" --out parts/order.html --replace demo.json
node S/ui-extract.mjs prototype.html --select ".row" --all --out parts/rows.html        # part('rows', { i: 2 })
node S/ui-extract.mjs https://app.example --select ".sheet" --viewport 390x844 --before "document.querySelector('.menu').click()" --out parts/sheet.html
node S/ui-extract.mjs https://app.example --shot shots/home.jpg --replace demo.json     # whole screen, 2x, as a texture
node S/ui-extract.mjs https://app.example --parts parts.json --before-file setup.js      # many parts, one browser
```

`parts.json`: `[{ "select": ".card", "out": "parts/card.html", "all": true, "url": "…" }]`; `url` and `all` are optional.
Consent banners and lazy content go in `setup.js`: remove the banner, scroll the page down and back.

## Which source

| You have | Use |
|---|---|
| a runnable prototype or component gallery | best: no login, demo data already there |
| the live app, public page | the URL |
| the live app behind a login | a **demo account** and `--cookie name=value`; never a customer's session |
| a desktop or mobile app | its web renderer if it has one; otherwise 2× screenshots as textures (`<img>` in `box`), full-size and moving |
| only a drawing | ask for the real thing first. Filming a drawing promises a product that does not exist |

Extract the smallest component that proves the fact. A whole page at 1920 px is unreadable for the two seconds it is shown.

## What is redrawn, and what is lost

Native controls draw themselves, so `select`, checkbox, radio and range become plain boxes with the same value: style them
in the scene if they are the hero. Closed `<details>` content is left out. A picture the server refuses stays a link and is
printed (`image kept as a link (HTTP 400)`): fix that before rendering, the film must not depend on the network.

Known limits: hover and focus styles only exist if you open them with `--before`; CSS animations are frozen at the moment of
extraction; a sprite in another file (`icons.svg#id`) is not followed.

## Demo data

1. Run once. The tool lists what looks private: emails, IPs, phones, long ids. Names of people, customers, machines and
   projects it cannot recognise: read the text yourself.
2. Write `demo.json`: `[["Real Customer Ltd", "Riverside Café"], …]`. Longest strings first, so a part of a name does not
   replace inside another.
3. Extract again with `--replace` and look at the result. Text that is an image or drawn on a canvas is not replaced.

Use believable data in the viewer's language: real-looking names with diacritics, uneven numbers, `example` domains. The
widths are frozen at extraction, so a longer demo name gets cut: set `e.style.width = 'max-content'` on it, or pick a shorter one.

## Fixing a part in the scene

| Symptom | Fix |
|---|---|
| wrong font | load the product's font files in `film.html`, every weight; the tool prints the family names |
| the part is empty or shifted | it was positioned by its parent: extract the parent, or reset `left`, `right`, `top` and give it a width |
| no background | the colour belonged to an ancestor: set it on `v.root` |
| an icon is missing | icon in an external sprite: inline the sprite in the page with `--before` |
| hidden element, menu, hover state | open it with `--before` |
| text clips by a letter | the fonts are not loaded in `film.html`, so a wider fallback is used |
| two copies clash (gradients) | always clone with `part()`: it renames ids |
| scrolled list | set the scroll position in `--before`; the clone starts at the top, so shift its inner element with a transform |

## Phone, island, tray and other surfaces

Extract each surface at its own viewport and put it in a plain device frame (rounded box, thin border, no brand marks).
Screens inside a frame move; the frame stays quiet. Show the same item on two surfaces in one scene, that is the fact.
