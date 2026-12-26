// Product-film engine: every frame is a pure function of music time t (seconds of the original track). Copy it, do not import it from a CDN.

/* ---------- numbers ---------- */
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const prog = (t, a, b) => clamp((t - a) / (b - a)) // 0 → 1 between two times
export const mix = (a, b, x) => a + (b - a) * x
export const easeOut = (x) => 1 - Math.pow(1 - x, 4)
export const snap = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -11 * x)) // lands fast on a hit, then settles
export const easeIn = (x) => x * x * x * x // leaving a scene: accelerate into the cut
export const easeInOut = (x) => (x < .5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2)
export const spring = (dt, k = 210, c = 19) => { if (dt <= 0) return 0; const w = Math.sqrt(k), z = Math.min(.999, c / (2 * w)), d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * dt) * (Math.cos(d * dt) + ((z * w) / d) * Math.sin(d * dt)) }
export const rand = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) } // seeded; Math.random() would flicker
export const decay = (t, at, k = 7) => (t >= at ? Math.exp(-(t - at) * k) : 0)

/* ---------- elements ---------- */
export const el = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild }
// sharp = the largest scale it will be shown at: the element is laid out that big and scaled down, so close-ups stay vector-crisp
const crisp = (v, r, s) => { r.style.zoom = s; const m = document.createElement('div'); m.style.cssText = `position:absolute;left:0;top:0;width:${v.w * s}px;height:${v.h * s}px;transform:scale(${1 / s});transform-origin:0 0`; m.append(r); v.append(m) }
export const box = (html, w, h, sharp = 1) => { const e = el('<div class="v"></div>'), r = el(`<div style="position:absolute;left:0;top:0;width:${w}px;height:${h}px">${html}</div>`); e.w = w; e.h = h; e.style.width = `${w}px`; e.style.height = `${h}px`; e.append(r); if (sharp > 1) crisp(e, r, sharp); return e }
export const find = (e, c) => e.querySelector(`[data-c~="${c}"]`) // class names of the original UI live in data-c
export const all = (e, c) => [...e.querySelectorAll(`[data-c~="${c}"]`)]

const STORE = {}; let serial = 0
// A clone of an extracted component; sharp as in box().
export const part = (name, { i = 0, sharp = 1 } = {}) => {
  if (!STORE[name]) throw new Error(`part "${name}" is not loaded — add it to parts: [] in scenes.js`)
  serial++; let h = STORE[name][i]
  for (const id of new Set([...h.matchAll(/ id="([^"]+)"/g)].map((x) => x[1]))) h = h.replaceAll(` id="${id}"`, ` id="${id}_${serial}"`).replaceAll(`#${id})`, `#${id}_${serial})`).replaceAll(`#${id}&quot;)`, `#${id}_${serial}&quot;)`).replaceAll(`href="#${id}"`, `href="#${id}_${serial}"`)
  const g = el(h), v = document.createElement('div'); v.className = 'v'; v.w = +g.dataset.w; v.h = +g.dataset.h; v.style.width = `${v.w}px`; v.style.height = `${v.h}px`
  const r = g.firstElementChild; v.root = r; v.append(r)
  if (sharp > 1) crisp(v, r, sharp)
  return v
}

/* ---------- placing and filming ---------- */
const fx = (blur, light) => `${blur > .15 ? `blur(${blur}px) ` : ''}${light !== 1 ? `brightness(${light})` : ''}`.trim() || 'none'
// put the element's anchor (ax, ay in 0–1) on the stage point x, y
export const place = (v, x, y, s = 1, { rx = 0, ry = 0, rz = 0, z = 0, ax = .5, ay = .5, o = 1, blur = 0, light = 1 } = {}) => {
  v.style.transformOrigin = `${ax * 100}% ${ay * 100}%`
  v.style.transform = `translate3d(${x - ax * v.w}px,${y - ay * v.h}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`
  v.style.opacity = o; v.style.filter = fx(blur, light)
}
// film a component: its own point (px, py) lands on the stage point x, y at scale s — use this for moves across one UI
export const camera = (v, [px, py], [x, y], s, { rx = 0, ry = 0, rz = 0, o = 1, blur = 0, light = 1 } = {}) => {
  v.style.transformOrigin = '0 0'
  v.style.transform = `translate(${x}px,${y}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s}) translate(${-px}px,${-py}px)`
  v.style.opacity = o; v.style.filter = fx(blur, light)
}
// keyframes [[time, [values], seconds], …]: each move starts at `time` and takes `seconds`; the last value holds
export const keys = (t, list) => { let v = [...list[0][1]]; for (const [at, to, d = .5] of list.slice(1)) { const q = easeInOut(prog(t, at, at + d)); v = v.map((a, i) => mix(a, to[i], q)) } return v }

/* ---------- words ---------- */
let AUDIT = null
export const text = (parent, s, { x, y, size, center = false, weight = 600, cls = '', shine = false }) => {
  const e = document.createElement('div'); e.className = `txt ${cls}`; e.style.cssText = `left:${x}px;top:${y}px;font-size:${size}px;font-weight:${weight};${center ? 'transform:translate(-50%,-50%);' : ''}`
  e.words = s.split(' ').map((w, i, a) => { const n = document.createElement('span'); n.className = `w${shine ? ' shine' : ''}`; n.textContent = w + (i < a.length - 1 ? ' ' : ''); e.append(n); return n })
  e.say = s; parent.append(e); return e
}
// words rise in one after another from `at`; `until` is when the line is gone
export const reveal = (e, t, at, { step = .055, dur = .5, rise = 38, until = 1e9, out = .16 } = {}) => {
  const k = 1 - prog(t, until - out, until), go = 1 - k
  e.words.forEach((n, i) => { const q = easeOut(prog(t, at + i * step, at + i * step + dur)), b = Math.max((1 - q) * 9, go * 7); n.style.opacity = clamp(q * 1.5) * k; n.style.transform = `translateY(${(1 - q) * rise - go * go * rise * .8}px)`; n.style.filter = b > .25 ? `blur(${b}px)` : 'none' })
  if (AUDIT) AUDIT.set(e, { at, until, ready: at + (e.words.length - 1) * step + dur * .45, on: k > .6 && t >= at + (e.words.length - 1) * step + dur * .45 })
}

/* ---------- light ---------- */
export const sweep = (v, radius = '16px') => { const q = el('<div class="sweep"><i></i></div>'); q.style.borderRadius = radius; v.append(q); const i = q.firstElementChild; return (x) => { i.style.left = `${mix(-40, 115, x)}%`; i.style.opacity = x > 0 && x < 1 ? 1 : 0 } }
export const floor = (parent) => parent.append(el('<div class="floor"></div>'))
// drifting dust; push > 0 streaks it outward (use on arrivals and exits so two scenes share one motion)
export const dust = (parent, seed = 1, n = 170) => {
  const c = document.createElement('canvas'), W = STAGE.w, H = STAGE.h; c.width = W; c.height = H; parent.prepend(c); const g = c.getContext('2d'), tint = getComputedStyle(parent).getPropertyValue('--film-dust').trim() || '#dfe5f2'
  return (t, push = 0) => {
    g.clearRect(0, 0, W, H); g.strokeStyle = g.fillStyle = tint
    for (let i = 0; i < n; i++) {
      const z = .35 + rand(i + seed * 91) * 1.1, x = (rand(i * 3 + seed) - .5) * W * 1.2 + t * 9 * z, y = (rand(i * 7 + seed) - .5) * H * 1.3, k = 1 + push * z, j = 1 + Math.max(0, push - .06) * z, r = z * 1.15
      g.globalAlpha = (.16 + .5 * rand(i * 11)) * z; g.beginPath()
      if (push > .1) { g.lineWidth = r * 1.4; g.moveTo(W / 2 + x * j, H / 2 + y * j); g.lineTo(W / 2 + x * k, H / 2 + y * k); g.stroke() } else { g.arc(W / 2 + x * k, H / 2 + y * k, r, 0, 7); g.fill() }
    }
  }
}
// a wire between two points and a light that travels it: trail(...)(head 0–1, tail 0–1) returns the head position
export const trail = (parent, [x0, y0], [x1, y1], bend = .28) => {
  const s = el(`<svg width="${STAGE.w}" height="${STAGE.h}" style="position:absolute;left:0;top:0;overflow:visible"><path fill="none" stroke="var(--film-line)" stroke-width="1.6"/><path fill="none" stroke="var(--film-ink)" stroke-width="3.4" stroke-linecap="round"/></svg>`), [w, l] = s.children, d = `M${x0} ${y0} Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + (y1 - y0) * bend} ${x1} ${y1}`
  w.setAttribute('d', d); l.setAttribute('d', d); parent.append(s); const L = w.getTotalLength(); w.style.strokeDasharray = L
  return (head, tail) => { const a = head * L, b = tail * L, q = w.getPointAtLength(a); w.style.strokeDashoffset = L - a; l.style.strokeDasharray = `${Math.max(.01, a - b)} ${L * 2}`; l.style.strokeDashoffset = -b; l.style.opacity = head > 0 && tail < 1 ? 1 : 0; return [q.x, q.y] }
}

/* ---------- the film ---------- */
export const STAGE = { w: 1920, h: 1080 }
const SCENES = [], WARN = []
let KICKS = [], BEATS = null
// t snapped to the nearest kick within `tol` seconds, else to the nearest tracked beat (a bar may have no kick there, the beat still counts).
// Throws outside the music, so a cut can never slide off it.
const grid = (t) => BEATS.beats.reduce((b, x) => (Math.abs(x - t) < Math.abs(b - t) ? x : b), 1e9)
export const on = (t, tol = .12) => { const k = KICKS.reduce((b, x) => (Math.abs(x[0] - t) < Math.abs(b[0] - t) ? x : b), [1e9]); if (Math.abs(k[0] - t) <= tol) return k[0]; const g = grid(t); if (Math.abs(g - t) <= Math.max(tol, BEATS.beat / 2)) return g; throw new Error(`no kick or beat near ${t.toFixed(3)} — nearest kick is ${k[0]}`) }
export const kicksIn = (a, b, min = 0) => KICKS.filter((k) => k[0] >= a - .01 && k[0] < b - .01 && k[1] >= min).map((k) => k[0])
// music time of the n-th beat after the drop (negative = before it, fractions = between beats)
export const beat = (n) => { const L = BEATS.beats, d = L.reduce((b, x, i) => (Math.abs(x - BEATS.drop) < Math.abs(L[b] - BEATS.drop) ? i : b), 0), i = Math.floor(n), at = (k) => (d + k < 0 ? L[0] + (d + k) * BEATS.beat : L[d + k] ?? L.at(-1) + (d + k - L.length + 1) * BEATS.beat); return Math.max(0, mix(at(i), at(i + 1), n - i)) }
export const music = () => BEATS
export const scene = (a, b, opts, build) => SCENES.push({ a, b, ...opts, build })

export async function film(cfg, compose) {
  const url = new URLSearchParams(location.search), may = document.getElementById('stage-move'), black = document.getElementById('fade'), white = document.getElementById('flash'), san = document.getElementById('stage')
  ;[STAGE.w, STAGE.h] = cfg.stage || [1920, 1080]; san.style.width = `${STAGE.w}px`; san.style.height = `${STAGE.h}px`; window.STAGE_SIZE = STAGE
  try {
    BEATS = await (await fetch(cfg.beats || 'beats.json')).json(); if (cfg.splice) { // after the splice the film clock runs on, so the kicks of the ending move onto it
      const [leave, land] = cfg.splice, move = (L, get, set) => [...L.filter((x) => get(x) < leave - .05), ...L.filter((x) => get(x) >= land - .05).map((x) => set(x, Math.round((get(x) - land + leave) * 1000) / 1000))]
      BEATS.kicks = move(BEATS.kicks, (k) => k[0], (k, t) => [t, k[1]]); BEATS.beats = move(BEATS.beats, (b) => b, (_, t) => t)
    }
    KICKS = BEATS.kicks
    await Promise.all((cfg.parts || []).map(async (n) => { const r = await fetch(`parts/${n}.html`); if (!r.ok) throw new Error(`parts/${n}.html is missing — run ui-extract`); let h = await r.text(); for (const [a, b] of cfg.replace || []) h = typeof a === 'string' ? h.replaceAll(a, b) : h.replace(a, b); STORE[n] = h.split(/\n(?=<div data-w)/) }))
    await Promise.all([...document.fonts].map((f) => f.load().catch(() => {})))
    compose(); SCENES.sort((x, y) => x.a - y.a)
    const start = cfg.start ?? SCENES[0].a, end = cfg.end ?? SCENES.at(-1).b, out = cfg.fade ?? .7
    for (let i = 0; i < SCENES.length; i++) {
      const s = SCENES[i], n = SCENES[i + 1]; if (n && n.a - s.b > .002) WARN.push(`empty stage from ${s.b.toFixed(2)} to ${n.a.toFixed(2)}`)
      if (i && !s.offbeat && !KICKS.some((k) => Math.abs(k[0] - s.a) <= .05) && Math.abs(grid(s.a) - s.a) > .03) WARN.push(`scene at ${s.a.toFixed(3)} does not start on a beat — use on(t), or say why with { offbeat: 'reason' }`)
      const r = document.createElement('div'); r.className = `scene${s.light ? ' light' : ''}`; r.style.display = 'block'; may.append(r); s.r = r; s.draw = s.build(r); r.style.display = 'none'
    }
    await Promise.all([...document.images].map((i) => i.decode().catch(() => WARN.push(`image did not load: ${i.src.slice(0, 90)}`)))); await document.fonts.ready
    const top = Math.max(.01, ...KICKS.map((k) => k[1])), amount = cfg.pulse ?? .011
    // the whole stage breathes with the kicks: 17 ms attack, slow release. Without the attack it reads as a stutter, not a beat.
    const pulse = (t) => { let s = 0; for (const [k, m] of KICKS) { const d = t - k; if (d >= 0 && d < .8) s = Math.max(s, (m / top) * (1 - Math.exp(-d * 60)) * Math.exp(-d * 8)) } return s }
    window.renderAt = (t) => {
      let fresh = false
      for (const s of SCENES) { const h = t >= s.a - 1e-6 && t < s.b - 1e-6, d = h ? 'block' : 'none'; if (s.r.style.display !== d) { s.r.style.display = d; fresh ||= h } if (h) s.draw(t) }
      may.style.transform = `scale(${1 + amount * (t >= (cfg.pulseFrom ?? BEATS.drop ?? start) ? pulse(t) : 0)})`
      white.style.opacity = Math.max(0, ...(cfg.flashes || []).map(([at, m]) => m * decay(t, at, 16)))
      black.style.opacity = Math.max(1 - prog(t, start, start + (cfg.fadeIn ?? .14)), out ? prog(t, end - out, end - .05) : 0)
      return fresh
    }
    // what the eye would catch in review: lines off the stage, lines on top of each other, lines nobody can finish reading
    window.audit = () => {
      const seen = new Map(), bad = new Set(WARN); AUDIT = new Map()
      for (let t = start; t < end; t += .05) {
        AUDIT.clear(); renderAt(t); const live = [...AUDIT].filter(([, i]) => i.on).map(([e]) => { const r = e.getBoundingClientRect(); return { e, r } })
        for (const [e, i] of AUDIT) { const s = SCENES.find((q) => q.r.contains(e)); seen.set(e, { ...i, end: Math.min(i.until, s.b) }) }
        const mx = STAGE.w * .02, my = STAGE.h * .02
        for (const { e, r } of live) if (r.left < mx || r.top < my || r.right > STAGE.w - mx || r.bottom > STAGE.h - my) bad.add(`"${e.say}" leaves the safe area`)
        for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const a = live[i].r, b = live[j].r, w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (w > 4 && h > Math.min(a.height, b.height) * .3) bad.add(`"${live[i].e.say}" and "${live[j].e.say}" overlap`) }
      }
      for (const [e, i] of seen) { const have = i.end - i.at, need = .2 + .09 * e.words.length; if (have < need) bad.add(`"${e.say}" is up for ${have.toFixed(2)} s — ${need.toFixed(2)} s is the floor for ${e.words.length} words`) }
      AUDIT = null; renderAt(start)
      const cuts = SCENES.length, len = end - start
      return { problems: [...bad], scenes: cuts, seconds: +len.toFixed(2), perScene: +(len / cuts).toFixed(2), lines: seen.size }
    }
    window.FILM = { start, end, music: cfg.music, splice: cfg.splice, cuts: SCENES.map((s) => s.a), offbeat: SCENES.filter((s) => s.offbeat).map((s) => s.a), fast: cfg.fast || [], stage: STAGE }
    renderAt(Number(url.get('t') ?? start)); window.READY = true
    if (url.has('play')) { // preview with sound: film.html?play, then click
      const a = new Audio(cfg.music || BEATS.music); a.currentTime = start; let from = null
      onclick = () => { if (!a.paused) return a.pause(); a.play(); from ??= 0; const f = () => { if (a.paused) return; if (cfg.splice && !from && a.currentTime >= cfg.splice[0]) { from = cfg.splice[1] - cfg.splice[0]; a.currentTime += from } const t = a.currentTime - from; if (t >= end) return a.pause(); renderAt(t); requestAnimationFrame(f) }; f() }
    }
  } catch (e) { window.FAILED = e.stack || String(e); console.error(e) }
}
