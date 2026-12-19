# Motion budget

Read when: you add a transition, an animation, a loop, or a scroll effect.

Motion is part of the contract because it is the one visual property that costs CPU/GPU *while the user is doing nothing*.

| Kind | Allowed properties | Duration (starting point — set yours in the token file) | Runs |
|---|---|---|---|
| Hover / press feedback | `transform`, `opacity` (colour fade = warning) | 150–250 ms, `ease-out`; a springy overshoot up to ~400 ms for playful brands | on the event |
| Enter ("appear") | `transform`, `opacity` | 300–500 ms | **once** per element, no repeat on scroll back |
| Ambient loop (a spinning badge, a floating icon) | `transform`, `opacity` | any | only while visible **and** the tab is shown; or only on `:hover`/`:focus` |
| Loading indicator | `transform`, `opacity` | any | until the work ends; it is state, not decoration |
| Layout change (accordion, drawer) | animate `transform`/`opacity` on a wrapper, or use `grid-template-rows` transitions only if you have measured them | 200–300 ms | on the event |

Never: `transition: all`, animating `width` / `height` / `top` / `left` / `margin` / `padding` / `font-size`, a
background-attachment parallax, a `setInterval` that writes to `style`.

## Reduced motion — not optional

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
}
```

This is the one place `!important` is allowed, and the gate looks for exactly this: a block that mentions `animation` or `transition`.
A JavaScript-driven animation (a canvas, a path that draws itself, a counter) asks `matchMedia('(prefers-reduced-motion: reduce)')`
and jumps to its end state; CSS cannot switch it off.

## Idle

A loop that runs while the page is off-screen or in a background tab is the cause of "this site makes my laptop fan spin".

```js
const io = new IntersectionObserver(([e]) => { el.style.animationPlayState = e.isIntersecting ? 'running' : 'paused'; });
io.observe(el);
document.addEventListener('visibilitychange', () => { el.style.animationPlayState = document.hidden ? 'paused' : 'running'; });
```

Set your own numeric target for an idle page (for example "CPU under 3 % with the tab open and untouched") and measure it
with the browser's performance panel or your own harness. The lint cannot measure it; it only refuses the pattern that
guarantees failing it.

## Check it

1. `design-contract-lint <page> --tokens <tokens.css> --strict` — zero findings.
2. Open the page, let it sit 30 s with DevTools → Performance recording: no frames while nothing moves.
3. Emulate `prefers-reduced-motion: reduce` (DevTools → Rendering): nothing moves, the page still works.
