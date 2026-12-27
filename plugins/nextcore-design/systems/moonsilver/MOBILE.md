# MoonSilver on a phone

[Tiếng Việt](MOBILE.vi.md) · [Tokens](tokens/mobile.css) · [Components](components/mobile.css) · [Behaviour](components/mobile.js) · [Gallery](components/mobile.html) · [Desktop guide](GUIDE.md)

One layer for a phone page, an installed web app and an app shell with a web view. It does not shrink the desktop screen: it is a second set of
parts with the same colours, type family and tone. Load order: `tokens/tokens.css`, `tokens/mobile.css`, `components/components.css`,
`tokens/tokens-light.css` (only when there is a light mode), `components/mobile.css`, then `mobile.js`.

Reading line for every phone screen: **one hand, standing up, five seconds, a bad connection.**

## 1. The shell: `.ms-m-app`

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-visual">
<div class="ms-m-app ms-m-app--rail">
  <header class="ms-m-top">…</header>
  <div class="ms-m-ban">…</div>          <!-- only while the link is down -->
  <main class="ms-m-scroll">…</main>
  <div class="ms-m-live">…</div>         <!-- only while an agent works -->
  <form class="ms-m-comp">…</form>       <!-- only on a chat screen -->
  <nav class="ms-m-tabs">…</nav>
</div>
```

| Rule | Why | Measured by |
|---|---|---|
| The shell is `position: fixed; inset: 0`, never `100vh` | `100vh` is the height without the browser bars; the difference shows up as a dead strip under the tab bar | `band` |
| The safe area is spent once: the top bar pays the notch, the last bar pays the home indicator | Two owners give a double gap, none puts a button under the bar | `under` |
| Read insets as `var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px))` | On Android `env()` is wrong before WebView 140, so a shell injects the variable; the web falls back to `env()` | `under` |
| One element scrolls; the page never does | Bars stay, pull-to-refresh and rubber-banding stay inside the list | `side` |

## 2. Fourteen rules

1. **Thumb first.** What people do all day sits in the lower third: tab bar, composer, the main button of a sheet. The top bar holds a title
   and at most two icons.
2. **Tab bar: 3 to 5 places, one word each, never hidden**, except behind the keyboard or a sheet. Places, not actions. The one place that matters most
   may sit in the middle on the raised disc (`__i--main`). The disc is lit only while you are there: a bright disc on every screen outshines the button that matters on it. A badge only counts what waits for the person. [HIG tab bars]
3. **A sheet for a task, a push for a place.** One sheet at a time. The title and the close button stay on top, the main button stays at the bottom, the middle scrolls.
   Dragging down closes it; if something was typed, ask first. [HIG sheets]
4. **The composer rides on the keyboard.** Text in an input is at least 16 px, or iOS zooms the page. The tab bar leaves while the keyboard is open. The gap below is the
   larger of keyboard and home indicator (`--ms-dock`), never the sum. In a shell, set the keyboard plugin to resize `none` and pass its `willShow` event to `watchKeyboard`.
5. **Five sizes, in `rem`:** 28 · 20 · 16 · 14 · 12. Nothing under 12. People enlarge text; the layout has to survive 130 % without a cut word.
6. **Text wraps, it is never cut.** No `…`, no line clamp on something a person must decide on. Rows grow.
7. **48 × 48 px to touch, 8 px between.** The picture may be smaller, the hit area may not. In a settings list the whole row is the switch. [Android accessibility, HIG 44 pt]
8. **Every touch answers within 100 ms** with a pressed state. Hover is a bonus for a mouse; nothing is reachable by hover only. `touch-action: manipulation` on every control.
9. **Tables and code scroll inside their own box**, the first column stays. The page never moves sideways. Keep swipes away from the screen edge: that edge belongs to the system "back".
10. **Say how old the numbers are.** When the link drops, keep the last data on screen with its time and a way to reconnect, and lock every button that acts on the machine. A message that was not sent yet says so and stays.
11. **What cannot be undone is held, not tapped.** Show the full command, say the consequence in one line, then `ms-m-hold` (0.7 s) and the phone's own face or finger check. No swipe to
    approve, no approve button in a notification. Every other answer waits five seconds behind an Undo (`toast(…, { undo })`). A choice is never pre-selected, and a decision about
    something to look at stays locked until it was opened.
12. **A notification never carries the secret part.** Name who asks and which job, not the command, address or amount. The action on it is the harmless one: later, or deny after the unlock check. One per matter. [HIG notifications]
13. **Motion is news.** Press 0.1 s, push 0.28 s, sheet 0.32 s, only `transform` and `opacity`. The ring around a working agent turns three times on every new step and then rests. Nothing loops
    forever: it costs battery and says nothing.
14. **From 720 px the tab bar becomes a rail** and the content keeps a readable width of 760 px. Foldables, tablets and a phone held sideways get this without a second design.

## 3. Parts

| Part | Class | Note |
|---|---|---|
| Top bar | `ms-m-top`, `--large` | large = a place; small = a chat or a pushed screen |
| Grouped list | `ms-m-group` > `ms-m-row` (`--plain`) | lead 40 px, text, trail; sub line in `__s` |
| Ask card | `ms-m-ask`, `ms-m-opt`, `ms-m-pair` | who, what exactly, what happens, two answers |
| Hold button | `ms-m-hold` + `holdToConfirm()` | the fill is the countdown, letting go cancels |
| Agent mark | `ms-m-mark`, `--run` | the provider's official logo; the ring means it works |
| Live line | `ms-m-live` | what runs this second and the way to stop it |
| Composer | `ms-m-comp`, `ms-m-send` | `rows="1"`; grows to five lines, then scrolls inside. `growText(textarea)` does it on engines without `field-sizing` |
| Sheet | `ms-m-scrim` > `ms-m-sheet` + `openSheet()` | `--large` for a form with typing |
| Allowance | `moon(left)` | the lit area is exactly the share that is left; the number says "left" beside it. Never a decoration: on an empty screen half a moon reads as 50 % |
| Banner | `ms-m-ban` | link down, or a question that waits while the agent goes on |
| Toast | `toast()` | one line; with `undo` it holds the answer for five seconds. Stands above whatever is docked and moves with it; put `data-dock` on a strip of your own |

An empty screen is not a picture with a slogan: show what just finished, or three things worth starting. One icon means one thing across the app (gear = the app, sliders = what is on this screen).

## 4. Measure: `mobile-audit`

```bash
npx -y -p github:kennetvn/nextcore-skills mobile-audit page.html --states "#home,#chat,#sheet" --text 100,130
```

It opens the page with a notch and a home bar, sweeps the width from 320 to 480 px in 8 px steps, then 720, 768 and 932, and reports ten rules by width band: `side` · `band` ·
`tap` · `under` · `small` · `cut` · `tight` · `touch` · `stack` · `contrast` (and exits 1 on any finding). Give it every state: a sheet that is never opened is never measured.

A clean run does not mean it looks good. Then look at the picture at 390 px, and at the real thing on a real phone: keyboard open, one bar of signal, text enlarged, reduced motion.

## 5. In an app shell

- Edge to edge is the only mode on Android 16. Let the shell inject `--safe-area-inset-*`, and never call `blur()` on resize: from WebView 139 the keyboard changes the visual viewport.
- A store refuses an app that is only a web page in a frame. Real native parts: notifications with an action, keys in the system key store, face or finger check, camera for a pairing code.
- Start where the person left. The launch screen looks like the first screen, without text.

## Sources

Apple HIG: [tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) · [sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) ·
[accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) · [typography](https://developer.apple.com/design/human-interface-guidelines/typography) ·
[notifications](https://developer.apple.com/design/human-interface-guidelines/managing-notifications) · [launching](https://developer.apple.com/design/human-interface-guidelines/launching).
Android: [touch targets](https://support.google.com/accessibility/android/answer/7101858) ·
[insets in a WebView](https://developer.android.com/develop/ui/views/layout/webapps/understand-window-insets).
[App Store review 4.2](https://developer.apple.com/app-store/review/guidelines/#minimum-functionality).
