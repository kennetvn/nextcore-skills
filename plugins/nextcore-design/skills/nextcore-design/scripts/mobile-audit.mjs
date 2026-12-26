#!/usr/bin/env node
// mobile-audit — measures a page the way a phone shows it, over every width instead of two or three.
//
//   mobile-audit <page.html | http://localhost:…> [--states "#home,#chat"] [--widths 320-480/8,720,768,932] [--height 844]
//                [--text 100,200] [--inset 59,34] [--allow-clamp] [--json out.json]
//
// It opens the page in a frame, sweeps the width, gives it a notch and a home bar (--safe-area-inset-*), and reports by width band:
//   side      content or a control leaves the screen sideways (boxes that scroll sideways on purpose are fine)
//   band      a dead strip under the page: the shell is shorter than the screen
//   tap       a control whose real hit area is under 44 x 44
//   under     a control sits under the status bar or the home bar
//   small     text under 12 px, or an input under 16 px (iOS zooms the page on focus)
//   cut       text that is cut off, sideways or by a line clamp
//   tight     text closer than 6 px to the edge of the box it is painted on
//   stack     text painted on top of other text
//   touch     two boxed controls with no gap between them
//   contrast  text under 4.5:1 (3:1 when large)
// Exit 0 = clean, 1 = findings, 2 = could not run. Zero dependencies; needs a local Chrome, Edge or Chromium (CHROME_PATH).
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, extname, join, normalize, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const argv = process.argv.slice(2)
const opt = (name, dflt) => { const i = argv.indexOf('--' + name); return i < 0 ? dflt : argv[i + 1] }
const flag = (name) => argv.includes('--' + name)

export function parseWidths(spec) {
  const out = new Set()
  for (const part of spec.split(',').map((s) => s.trim()).filter(Boolean)) {
    const m = part.match(/^(\d+)(?:-(\d+)(?:\/(\d+))?)?$/)
    if (!m) throw new Error(`widths: «${part}» is not N, N-M or N-M/step`)
    const from = +m[1], to = +(m[2] ?? m[1]), step = +(m[3] ?? 8)
    for (let w = from; w <= to; w += step) out.add(w)
    out.add(to)
  }
  return [...out].sort((a, b) => a - b)
}

/** 320,328,336,400 with step 8 ⇒ "320–336, 400" */
export function bands(widths, all) {
  const at = widths.map((w) => all.indexOf(w)).sort((a, b) => a - b)
  const out = []
  for (const i of at) {
    const last = out[out.length - 1]
    if (last && i === last[1] + 1) last[1] = i
    else out.push([i, i])
  }
  return out.map(([a, b]) => (a === b ? `${all[a]}` : `${all[a]}–${all[b]}`)).join(', ')
}

// ---- runs inside the wrapper page -------------------------------------------------------------------------------------------------
async function sweep(cfg) {
  const frame = document.createElement('iframe')
  frame.style.cssText = `border:0;position:fixed;left:0;top:0;width:${cfg.widths[0]}px;height:${cfg.height}px`
  document.body.append(frame)
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const found = new Map()
  const name = (e) => {
    const c = typeof e.className === 'string' ? e.className.trim().split(/\s+/).slice(0, 2).join('.') : ''
    const t = (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)
    return e.tagName.toLowerCase() + (e.id ? '#' + e.id : c ? '.' + c : '') + (t ? ` «${t}»` : '')
  }
  const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
  const rgba = (s) => { const m = s.match(/[\d.]+/g); return m ? [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]] : [0, 0, 0, 0] }
  const over = (t, b) => [0, 1, 2].map((i) => t[i] * t[3] + b[i] * (1 - t[3]))

  const measure = (win, W, state, text) => {
    const doc = win.document, H = cfg.height
    const add = (rule, el, note = '') => {
      const key = [state, text, rule, name(el), rule === 'contrast' ? note : ''].join('|')
      if (!found.has(key)) found.set(key, { state, text, rule, el: name(el), note, widths: [] })
      const f = found.get(key)
      if (!f.widths.includes(W)) f.widths.push(W)
    }
    const shown = (e, r = e.getBoundingClientRect()) => {
      if (r.width < 1 || r.height < 1) return false
      return e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : win.getComputedStyle(e).visibility !== 'hidden'
    }
    const sideScroller = (e) => { for (let p = e.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(win.getComputedStyle(p).overflowX) && p.scrollWidth > p.clientWidth) return p; return null }
    const clipped = (e) => { for (let p = e.parentElement; p && p !== doc.body; p = p.parentElement) { const s = win.getComputedStyle(p); if (s.overflowX !== 'visible' || s.overflowY !== 'visible') { const a = p.getBoundingClientRect(), b = e.getBoundingClientRect(); if (b.right <= a.left || b.left >= a.right || b.bottom <= a.top || b.top >= a.bottom) return true } } return false }
    const all = [...doc.body.querySelectorAll('*')].filter((e) => !e.closest('svg, script, style, template') || e.tagName === 'svg')
    const modal = [...doc.querySelectorAll('[aria-modal="true"]')].filter((e) => shown(e)).pop()
    const live = modal ? all.filter((e) => modal.contains(e)) : all

    if (doc.documentElement.scrollWidth > W + 1) add('side', doc.documentElement, `page is ${doc.documentElement.scrollWidth} wide`)
    const low = doc.elementFromPoint(W / 2, H - 2)
    if (doc.documentElement.scrollHeight <= H && (!low || low === doc.documentElement || low === doc.body)) {
      const bottom = Math.max(0, ...all.filter((e) => shown(e)).map((e) => e.getBoundingClientRect().bottom))
      if (bottom < H - 1) add('band', doc.body, `${Math.round(H - bottom)} px empty at the bottom`)
    }
    const inks = [], boxes = []
    for (const e of live) {
      const r = e.getBoundingClientRect()
      if (!shown(e, r)) continue
      const cs = win.getComputedStyle(e)
      if ((r.right > W + 1 || r.left < -1) && !sideScroller(e) && !clipped(e) && cs.position !== 'fixed') {
        const visual = e.tagName === 'svg' || e.childElementCount === 0 || e.matches('button, a, input, select, textarea')
        if (visual && !(() => { for (let p = e.parentElement; p; p = p.parentElement) if (win.getComputedStyle(p).overflowX === 'hidden' && p.getBoundingClientRect().right <= W + 1 && p.getBoundingClientRect().left >= -1) return !e.textContent.trim(); return false })()) add('side', e)
      }
      const control = e.matches('button, a[href], input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="tab"], [role="switch"], [role="radio"], [role="checkbox"]')
      const boxed = (rgba(cs.backgroundColor)[3] > 0.02 || cs.backgroundImage !== 'none' || (parseFloat(cs.borderTopWidth) > 0 && rgba(cs.borderTopColor)[3] > 0.02)) && parseFloat(cs.borderTopLeftRadius) >= 4
      if (control && boxed && !clipped(e)) boxes.push({ e, r, pane: (() => { for (let p = e.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(win.getComputedStyle(p).overflowY)) return p; return null })() })
      if (control && !e.disabled && !clipped(e) && cs.pointerEvents !== 'none') {
        const wrap = e.closest('label') || e
        let box = wrap.getBoundingClientRect()
        if (box.width < 44 || box.height < 44) {
          if (box.top < 0 || box.bottom > H || box.left < 0 || box.right > W) { wrap.scrollIntoView({ block: 'center', inline: 'center' }); box = wrap.getBoundingClientRect() }
          const cx = box.left + box.width / 2, cy = box.top + box.height / 2
          const hit = (x, y) => { const t = doc.elementFromPoint(Math.min(W - 1, Math.max(0, x)), Math.min(H - 1, Math.max(0, y))); return t && (t === wrap || wrap.contains(t)) }
          const w = box.width >= 44 || (hit(cx - 21, cy) && hit(cx + 21, cy)), h = box.height >= 44 || (hit(cx, cy - 21) && hit(cx, cy + 21))
          const inText = e.tagName === 'A' && cs.display === 'inline'
          if (!(w && h) && !inText) add('tap', e, `${Math.round(box.width)} x ${Math.round(box.height)}`)
        }
        const b = e.getBoundingClientRect(), scroller = (() => { for (let p = e.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(win.getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight + 1) return true; return false })()
        if (!scroller && b.bottom <= H && b.top >= 0) {
          if (b.top + b.height / 2 < cfg.inset[0]) add('under', e, 'under the status bar')
          if (b.top + b.height / 2 > H - cfg.inset[1]) add('under', e, 'under the home bar')
        }
      }
      if (e.matches('input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea') && parseFloat(cs.fontSize) < 16) add('small', e, `input ${cs.fontSize}`)
      const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
      if (!own || clipped(e)) continue
      if (parseFloat(cs.fontSize) < 12) add('small', e, cs.fontSize)
      if (cs.overflowX !== 'visible' && !/auto|scroll/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 1) add('cut', e, 'sideways')
      if (cs.webkitLineClamp !== 'none' && e.scrollHeight > e.clientHeight + 2 && !cfg.allowClamp) add('cut', e, `after ${cs.webkitLineClamp} lines`)
      const range = doc.createRange(), rects = []
      for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { range.selectNodeContents(n); rects.push(...range.getClientRects()) }
      const ink = { left: Math.min(...rects.map((q) => q.left)), top: Math.min(...rects.map((q) => q.top)), right: Math.max(...rects.map((q) => q.right)), bottom: Math.max(...rects.map((q) => q.bottom)) }
      ink.width = ink.right - ink.left
      const seen = { l: ink.left, t: ink.top, r: ink.right, b: ink.bottom }
      let layer = null
      for (let p = e.parentElement; p; p = p.parentElement) {
        const s = win.getComputedStyle(p)
        if (s.overflowX !== 'visible' || s.overflowY !== 'visible') { const q = p.getBoundingClientRect(); seen.l = Math.max(seen.l, q.left); seen.t = Math.max(seen.t, q.top); seen.r = Math.min(seen.r, q.right); seen.b = Math.min(seen.b, q.bottom) }
        if (!layer && s.position === 'fixed') layer = p
      }
      inks.push({ e, layer, ...seen })
      for (let p = e; p && p !== doc.documentElement; p = p.parentElement) {
        const s = win.getComputedStyle(p)
        if (!(rgba(s.backgroundColor)[3] > 0.02 || s.backgroundImage !== 'none' || parseFloat(s.borderLeftWidth) > 0)) continue
        const box = p.getBoundingClientRect()
        const flush = Math.min(ink.left - box.left, box.right - ink.right)
        const badge = box.height <= 24 && parseFloat(s.borderTopLeftRadius) >= box.height / 2 - 1 // a counter, its text is centred
        if (!badge && ink.width > 0 && flush < 5.5 && !sideScroller(e) && ink.right <= box.right + 1 && !(s.display === 'inline')) add('tight', e, `${Math.max(0, Math.round(flush))} px from the edge`)
        break
      }
      const layers = []
      let solid = null, picture = false
      for (let p = e; p; p = p.parentElement) {
        const s = win.getComputedStyle(p)
        if (s.backgroundImage !== 'none') { picture = true; break }
        const c = rgba(s.backgroundColor)
        if (c[3] >= 0.999) { solid = c; break }
        if (c[3] > 0) layers.push(c)
      }
      if (picture || e.disabled || e.closest(':disabled, [aria-disabled="true"]')) continue
      let bg = solid ? solid.slice(0, 3) : [255, 255, 255]
      for (const l of layers.reverse()) bg = over(l, bg)
      const fg = over(rgba(cs.color), bg), a = lum(fg), b = lum(bg)
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), px = parseFloat(cs.fontSize)
      if (ratio < (px >= 24 || (px >= 18.6 && +cs.fontWeight >= 700) ? 3 : 4.5)) add('contrast', e, ratio.toFixed(2))
    }
    boxes.forEach((a, i) => {
      for (const b of boxes.slice(i + 1)) {
        if (a.pane !== b.pane || a.e.contains(b.e) || b.e.contains(a.e)) continue // a card scrolling under a fixed foot is not a neighbour
        const across = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), down = Math.max(a.r.top, b.r.top) - Math.min(a.r.bottom, b.r.bottom)
        if (across > Math.min(a.r.width, b.r.width) / 2 && down > -4 && down < 4) add('touch', b.e, `${Math.round(down)} px under ${name(a.e)}`)
      }
    })
    inks.forEach((a, i) => {
      for (const b of inks.slice(i + 1)) {
        const w = Math.min(a.r, b.r) - Math.max(a.l, b.l), h = Math.min(a.b, b.b) - Math.max(a.t, b.t)
        if (w < 4 || h < 4 || a.layer !== b.layer || a.e.contains(b.e) || b.e.contains(a.e)) continue
        if (w * h > 0.2 * Math.min((a.r - a.l) * (a.b - a.t), (b.r - b.l) * (b.b - b.t))) add('stack', b.e, 'on top of ' + name(a.e))
      }
    })
  }

  for (const state of cfg.states) {
    for (const text of cfg.text) {
      await new Promise((r) => { frame.onload = r; frame.src = 'about:blank' })
      await new Promise((r) => { frame.onload = r; frame.src = cfg.page + state })
      const win = frame.contentWindow, root = win.document.documentElement
      root.style.setProperty('--safe-area-inset-top', cfg.inset[0] + 'px')
      root.style.setProperty('--safe-area-inset-bottom', cfg.inset[1] + 'px')
      if (text !== 100) root.style.fontSize = text + '%'
      await win.document.fonts?.ready
      await wait(500)
      for (const W of text === 100 ? cfg.widths : cfg.widths.filter((w) => w <= 480 && w % 40 === 0)) {
        frame.style.width = W + 'px'
        await wait(60)
        measure(win, W, state, text)
      }
    }
  }
  return [...found.values()]
}

// ---- runner ---------------------------------------------------------------------------------------------------------------------------
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2' }

export function findChrome() {
  return [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean).find((p) => existsSync(p))
}

export async function audit(target, { states = [''], widths = parseWidths('320-480/8,720,768,932'), height = 844, text = [100], inset = [59, 34], allowClamp = false, root } = {}) {
  const chrome = findChrome()
  if (!chrome) throw new Error('no Chrome, Edge or Chromium found (set CHROME_PATH)')
  const remote = /^https?:/.test(target) ? new URL(target) : null
  const file = remote ? null : resolve(target)
  const base = file ? resolve(root ?? dirname(file)) : null
  let done
  const result = new Promise((r) => { done = r })
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    if (path === '/__result') { let s = ''; for await (const c of req) s += c; res.end('ok'); done(JSON.parse(s)); return }
    if (path === '/__audit') {
      const page = remote ? remote.pathname + remote.search : '/' + file.slice(base.length + 1).split(sep).map(encodeURIComponent).join('/')
      const cfg = { page, states, widths, height, text, inset, allowClamp }
      res.setHeader('content-type', TYPES['.html'])
      res.end(`<!doctype html><meta charset="utf-8"><body style="margin:0"><script>${sweep.toString()}\nsweep(${JSON.stringify(cfg)}).then((r) => ({ found: r }), (e) => ({ error: String(e && e.stack || e) })).then((r) => fetch('/__result', { method: 'POST', body: JSON.stringify(r) }))</script>`)
      return
    }
    try {
      if (remote) {
        const r = await fetch(new URL(req.url, remote.origin))
        res.writeHead(r.status, { 'content-type': r.headers.get('content-type') ?? 'application/octet-stream' })
        res.end(Buffer.from(await r.arrayBuffer()))
        return
      }
      const f = normalize(join(base, path))
      if (!f.startsWith(base) || !statSync(f).isFile()) throw 0
      res.setHeader('content-type', TYPES[extname(f)] ?? 'application/octet-stream')
      res.end(readFileSync(f))
    } catch { res.statusCode = 404; res.end() }
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const profile = mkdtempSync(join(tmpdir(), 'mobile-audit-'))
  const sandbox = process.env.CI ? ['--no-sandbox'] : []
  const child = spawn(chrome, [...sandbox, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', `--user-data-dir=${profile}`,
    `--window-size=${Math.max(...widths) + 40},${height + 40}`, `http://127.0.0.1:${server.address().port}/__audit`], { stdio: 'ignore' })
  const limit = setTimeout(() => done({ error: 'timed out' }), 60000 + states.length * text.length * widths.length * 700)
  try {
    const r = await result
    if (r.error) throw new Error(r.error)
    return r.found
  } finally {
    clearTimeout(limit)
    const gone = new Promise((r) => child.once('exit', r))
    child.kill()
    await Promise.race([gone, new Promise((r) => setTimeout(r, 3000))])
    server.closeAllConnections?.()
    server.close()
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }) } catch { /* Chrome still holds a lock file; the OS clears its temp folder */ }
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const target = argv.find((a, i) => !a.startsWith('--') && !(i && /^--(states|widths|height|text|inset|json|root)$/.test(argv[i - 1])))
  if (!target || flag('help')) {
    console.log('mobile-audit — sweep a phone page for what a thumb and an eye would trip on\n\nusage: mobile-audit <page.html | url> [--states "#a,#b"] [--widths 320-480/8,768] [--height 844] [--text 100,200] [--inset 59,34] [--allow-clamp] [--root dir] [--json out.json]')
    process.exit(flag('help') ? 0 : 2)
  }
  try {
    const widths = parseWidths(opt('widths', '320-480/8,720,768,932'))
    const states = opt('states', '').split(',').map((s) => s.trim())
    const found = await audit(target, { states, widths, height: +opt('height', 844), text: opt('text', '100').split(',').map(Number), inset: opt('inset', '59,34').split(',').map(Number), allowClamp: flag('allow-clamp'), root: opt('root') })
    if (opt('json')) writeFileSync(opt('json'), JSON.stringify(found, null, 1))
    for (const f of found) console.log(`${f.rule.padEnd(8)} ${(f.state || '(page)').padEnd(12)} ${f.text === 100 ? '' : `text ${f.text}% `}${bands(f.widths, widths)} px · ${f.el}${f.note ? ` · ${f.note}` : ''}`)
    console.log(`${found.length ? '✗' : '✓'} ${basename(target)}: ${found.length} finding(s) over ${widths.length} widths x ${states.length} state(s)`)
    process.exit(found.length ? 1 : 0)
  } catch (e) {
    console.error('mobile-audit: ' + e.message)
    process.exit(2)
  }
}
