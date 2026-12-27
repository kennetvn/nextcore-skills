// NextCore Browser · MoonSilver — mobile behaviour, no dependencies. Works in a page, an installed web app and a WebView shell.

/** Writes the keyboard height to --ms-kb and data-kb="open" on <html>. A shell passes its own keyboard events through `native`
 *  ({ onShow(cb(height)), onHide(cb) }): they fire before the slide, so the composer moves with the keyboard and not after it. */
export function watchKeyboard({ native, root = document.documentElement, view = window.visualViewport } = {}) {
  const set = (h) => {
    const px = h > 80 ? Math.round(h) : 0 // below 80 px it is a browser bar, not a keyboard
    root.style.setProperty('--ms-kb', px + 'px')
    if (px) root.dataset.kb = 'open'
    else delete root.dataset.kb
  }
  if (native) {
    native.onShow(set)
    native.onHide(() => set(0))
    return set
  }
  if (!view) return set
  const read = () => set(view.scale > 1.05 ? 0 : window.innerHeight - view.height - view.offsetTop)
  view.addEventListener('resize', read)
  view.addEventListener('scroll', read)
  read()
  return set
}

/** Opens a sheet that is already in the DOM as .ms-m-scrim > .ms-m-sheet. Returns close(). Closes by dragging down, tapping outside, Escape
 *  or the system back button. `dirty()` true ⇒ `confirm()` is asked first, so typed text is never lost to a swipe. */
export function openSheet(scrim, { onClose, dirty = () => false, confirm = () => true } = {}) {
  const sheet = scrim.querySelector('.ms-m-sheet')
  const before = document.activeElement
  let y0 = null, dy = 0, t0 = 0, closed = false
  const shut = () => {
    if (closed) return
    closed = true
    scrim.removeAttribute('data-open')
    removeEventListener('keydown', key)
    setTimeout(() => { onClose?.(); before?.focus?.({ preventScroll: true }) }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 320)
  }
  const ask = () => { if (!dirty() || confirm()) shut(); else back() }
  const back = () => { delete sheet.dataset.dragging; sheet.style.setProperty('--drag', '0px') }
  const key = (e) => { if (e.key === 'Escape') ask() }
  sheet.setAttribute('role', 'dialog')
  sheet.setAttribute('aria-modal', 'true')
  for (const h of sheet.querySelectorAll('.ms-m-sheet__grab, .ms-m-sheet__h')) {
    h.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return
      y0 = e.clientY; dy = 0; t0 = e.timeStamp
      h.setPointerCapture(e.pointerId)
      sheet.dataset.dragging = ''
    })
    h.addEventListener('pointermove', (e) => {
      if (y0 === null) return
      dy = Math.max(0, e.clientY - y0)
      sheet.style.setProperty('--drag', dy + 'px')
    })
    const end = (e) => {
      if (y0 === null) return
      const fast = dy / Math.max(1, e.timeStamp - t0) > 0.6
      y0 = null
      back()
      if (e.type === 'pointerup' && (dy > sheet.offsetHeight * 0.3 || (fast && dy > 24))) ask()
    }
    h.addEventListener('pointerup', end)
    h.addEventListener('pointercancel', end)
  }
  scrim.addEventListener('click', (e) => { if (e.target === scrim) ask() })
  addEventListener('keydown', key)
  requestAnimationFrame(() => { scrim.setAttribute('data-open', ''); sheet.querySelector('h2')?.setAttribute('tabindex', '-1'); sheet.querySelector('h2')?.focus({ preventScroll: true }) })
  return shut
}

/** Hold-to-confirm for what cannot be undone. Finger, pen, mouse, Space/Enter all have to stay down for --ms-m-t-hold. */
export function holdToConfirm(button, onConfirm) {
  let timer = null
  const ms = parseFloat(getComputedStyle(button).getPropertyValue('--ms-m-t-hold')) * 1000 || 700
  const stop = () => { clearTimeout(timer); timer = null; delete button.dataset.holding }
  const start = () => {
    if (timer || button.disabled) return
    button.dataset.holding = ''
    timer = setTimeout(() => { stop(); navigator.vibrate?.(20); onConfirm() }, ms)
  }
  button.addEventListener('pointerdown', start)
  for (const t of ['pointerup', 'pointerleave', 'pointercancel', 'blur', 'keyup']) button.addEventListener(t, stop)
  button.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); start() } })
  button.addEventListener('contextmenu', (e) => e.preventDefault())
}

/** Lets a composer grow with its text where the engine has no field-sizing (older WebKit and Android WebViews). Elsewhere CSS does it. */
export function growText(area) {
  if (CSS.supports('field-sizing', 'content')) return () => {}
  const fit = () => { area.style.height = 'auto'; area.style.height = area.scrollHeight + 'px' }
  area.addEventListener('input', fit)
  fit()
  return fit
}

// Top of the block docked at the bottom edge: the foot of the open sheet, else tab bar, composer, live line and [data-dock], as long as they touch.
const dockTop = (host, edge) => {
  const sheet = [...host.querySelectorAll('.ms-m-scrim[data-open] > .ms-m-sheet')].at(-1)
  const parts = sheet ? sheet.querySelectorAll('.ms-m-sheet__f') : host.querySelectorAll('.ms-m-tabs, .ms-m-comp, .ms-m-live, [data-dock]')
  const boxes = [...parts].filter((e) => sheet || !e.closest('.ms-m-sheet')).map((e) => [e, e.getBoundingClientRect()])
    .filter(([e, r]) => r.height && !(e.matches('.ms-m-tabs') && r.height > r.width)) // the rail stands beside the page, not under it
  return boxes.sort(([, a], [, b]) => b.bottom - a.bottom).reduce((top, [, r]) => (r.bottom >= top - 1 ? Math.min(top, r.top) : top), edge)
}

/** A line above the dock, whatever is docked: it moves when the keyboard opens or the composer grows. A strip of your own joins with `data-dock`. With `undo` it carries a button and waits `ms` before `done` runs, so an answer given with a wrong tap never leaves the phone. */
export function toast(host, text, { undo, label = 'Undo', done, ms = undo ? 5000 : 2600 } = {}) {
  host.querySelector('.ms-m-toast')?.finish?.()
  const el = document.createElement('div')
  el.className = 'ms-m-toast'
  el.setAttribute('role', 'status')
  el.append(text)
  const place = () => {
    const edge = el.getBoundingClientRect().bottom + parseFloat(getComputedStyle(el).bottom), top = dockTop(host, edge)
    el.style.bottom = top < edge ? `calc(${edge - top}px + var(--ms-sp-3))` : ''
  }
  const watch = new ResizeObserver(place) // the scrolling part shrinks whenever something docked grows
  const leave = () => { clearTimeout(timer); watch.disconnect(); el.remove() }
  el.finish = () => { leave(); done?.() }
  const timer = setTimeout(el.finish, ms)
  if (undo) {
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'ms-m-btn ms-m-press', textContent: label })
    b.onclick = () => { leave(); undo() }
    el.append(b)
  }
  host.append(el)
  place()
  for (const e of host.querySelectorAll('.ms-m-scroll, .ms-m-sheet__b')) watch.observe(e)
  return el
}

/** SVG of a moon whose lit area is exactly `left` (0…1) of the disc. Never use it as a picture: a moon always reads as an allowance. */
export function moon(left, { low = 0.05, label = '' } = {}) {
  const p = Math.min(1, Math.max(0, left)), r = 14, rx = (Math.abs(2 * p - 1) * r).toFixed(2)
  const lit = p >= 0.995 ? `<circle class="ms-moon__l" cx="16" cy="16" r="${r}"/>`
    : p <= 0.005 ? '' : `<path class="ms-moon__l" d="M16 2A14 14 0 0 1 16 30A${rx} 14 0 0 ${p < 0.5 ? 0 : 1} 16 2Z"/>`
  return `<svg class="ms-moon${p <= low ? ' ms-moon--low' : ''}" viewBox="0 0 32 32" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><circle class="ms-moon__d" cx="16" cy="16" r="${r}"/>${lit}</svg>`
}
