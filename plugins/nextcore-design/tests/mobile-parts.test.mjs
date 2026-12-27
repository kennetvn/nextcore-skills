import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { findChrome } from '../skills/nextcore-design/scripts/mobile-audit.mjs'

const ms = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'systems/moonsilver')
const css = ['tokens/tokens.css', 'tokens/mobile.css', 'components/mobile.css'].map((f) => readFileSync(join(ms, f), 'utf8')).join('')
const chrome = findChrome()

// The parts run in a real page: it is served here, imports the module as an app would, and posts back what it measured.
const page = (script) => `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>${css}</style>
<div class="ms-m-app ms-m-app--rail" id="app"><main class="ms-m-scroll"><p>text</p></main><div class="ms-m-live"><p><b>Running</b></p></div>
<form class="ms-m-comp"><div class="ms-m-comp__box"><i></i><textarea rows="1"></textarea></div></form><nav class="ms-m-tabs"><button class="ms-m-tabs__i">Chat</button></nav></div>
<script type="module">
const $ = (s) => document.querySelector(s), app = $('#app'), root = document.documentElement, box = (s) => $(s).getBoundingClientRect()
const settle = () => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 60)))
const out = {}
try { const parts = await import('/mobile.js'), { toast } = parts; ${script} } catch (e) { out.error = String(e.stack ?? e) }
await fetch('/result', { method: 'POST', body: JSON.stringify(out) })
</script>`

const run = async (width, script, flags = []) => {
  let done
  const result = new Promise((r) => { done = r })
  const server = createServer(async (req, res) => {
    if (req.url === '/result') { let s = ''; for await (const c of req) s += c; res.end(); done(JSON.parse(s)); return }
    if (req.url === '/mobile.js') { res.setHeader('content-type', 'text/javascript'); res.end(readFileSync(join(ms, 'components/mobile.js'))); return }
    res.setHeader('content-type', 'text/html; charset=utf-8')
    res.end(page(script))
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const profile = mkdtempSync(join(tmpdir(), 'mobile-parts-'))
  const child = spawn(chrome, [...(process.env.CI ? ['--no-sandbox'] : []), '--headless=new', '--disable-gpu', '--no-first-run', ...flags, `--user-data-dir=${profile}`,
    `--window-size=${width},900`, `http://127.0.0.1:${server.address().port}/`], { stdio: 'ignore' })
  const limit = setTimeout(() => done({ error: 'timed out' }), 60000)
  try {
    const r = await result
    assert.equal(r.error, undefined, r.error)
    return r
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
const inPage = (name, body) => test(name, { skip: chrome ? false : 'no Chrome on this machine', timeout: 180000 }, body)
const above = ([bottom, top], what) => assert.ok(bottom <= top - 8 && bottom > top - 40, `${what}: the toast ends at ${bottom}, the dock starts at ${top}`)

inPage('toast: stands above whatever is docked at the bottom, and moves with it', async () => {
  await Promise.all([[600], [1000], [600, ['--force-prefers-reduced-motion']]].map(async ([width, flags]) => {
    const r = await run(width, `
      toast(app, 'Sent', { undo: () => {}, ms: 60000 })
      out.phone = [box('.ms-m-toast').bottom, box('.ms-m-live').top]
      root.style.setProperty('--ms-kb', '336px'); root.dataset.kb = 'open'; await settle()
      out.keyboard = [box('.ms-m-toast').bottom, box('.ms-m-live').top]
      $('.ms-m-live').remove(); await settle()
      out.noLiveLine = [box('.ms-m-toast').bottom, box('.ms-m-comp').top]
      root.style.removeProperty('--ms-kb'); delete root.dataset.kb
      app.insertAdjacentHTML('beforeend', '<div class="ms-m-scrim" data-open><section class="ms-m-sheet"><div class="ms-m-sheet__b">x</div><footer class="ms-m-sheet__f"><button class="ms-m-btn">Go</button></footer></section></div>')
      toast(app, 'Saved')
      out.sheet = [box('.ms-m-toast').bottom, box('.ms-m-sheet__f').top]
      out.count = document.querySelectorAll('.ms-m-toast').length`, flags)
    for (const k of ['phone', 'keyboard', 'noLiveLine', 'sheet']) above(r[k], `${width} px${flags ? ', reduced motion' : ''}, ${k}`)
    assert.equal(r.count, 1)
  }))
})

inPage('toast: an app adds its own docked strip with data-dock, and a sheet without a foot is safe from the keyboard', async () => {
  const r = await run(600, `
    $('.ms-m-live').insertAdjacentHTML('beforebegin', '<div data-dock style="flex:none;height:56px">3 answers wanted</div>')
    toast(app, 'Sent')
    out.own = [box('.ms-m-toast').bottom, box('[data-dock]').top]
    app.insertAdjacentHTML('beforeend', '<div class="ms-m-scrim" data-open><section class="ms-m-sheet"><div class="ms-m-sheet__b">x</div></section></div>')
    root.style.setProperty('--ms-kb', '336px'); root.dataset.kb = 'open'; toast(app, 'Saved'); await settle()
    out.noFoot = [box('.ms-m-toast').bottom, innerHeight - 336]`)
  above(r.own, 'own strip')
  above(r.noFoot, 'sheet without a foot')
})

inPage('composer: grows with the text to five lines, with and without field-sizing', async () => {
  const r = await run(600, `
    const area = $('textarea')
    const size = async (n) => { area.value = Array(n).fill('line').join(String.fromCharCode(10)); area.dispatchEvent(new Event('input')); await settle(); return { box: area.offsetHeight, text: area.scrollHeight } }
    const all = async () => ({ one: await size(1), three: await size(3), ten: await size(10), back: await size(1) })
    out.modern = await all()
    area.style.fieldSizing = 'fixed'; CSS.supports = () => false; parts.growText(area)
    out.older = await all()`)
  for (const [k, v] of Object.entries(r)) {
    assert.equal(v.one.box, 48, `${k}: one line`)
    assert.ok(v.three.box >= 90 && v.three.text <= v.three.box, `${k}: three lines need ${v.three.text} px, the box has ${v.three.box}`)
    assert.ok(v.ten.box >= 130 && v.ten.box <= 150 && v.ten.text > v.ten.box, `${k}: ten lines give a box of ${v.ten.box}`)
    assert.equal(v.back.box, 48, `${k}: shrinks again`)
  }
})
