import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { audit, bands, findChrome, parseWidths } from '../skills/nextcore-design/scripts/mobile-audit.mjs'

const plugin = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ms = join(plugin, 'systems/moonsilver')

test('mobile-audit: widths and bands', () => {
  assert.deepEqual(parseWidths('320-336/8,720'), [320, 328, 336, 720])
  assert.deepEqual(parseWidths('320-330/8'), [320, 328, 330])
  assert.throws(() => parseWidths('abc'), /N, N-M/)
  assert.equal(bands([320, 328, 336, 400], [320, 328, 336, 344, 400]), '320–336, 400')
})

test('MoonSilver mobile: no endless motion, no viewport heights, every token exists', () => {
  const css = readFileSync(join(ms, 'components/mobile.css'), 'utf8')
  assert.doesNotMatch(css, /\binfinite\b/)
  assert.doesNotMatch(css, /100(vh|dvh|svh)/)
  const defined = new Set([...[ 'tokens/tokens.css', 'tokens/mobile.css' ].map((f) => readFileSync(join(ms, f), 'utf8')).join('\n').matchAll(/(--ms-[\w-]+)\s*:/g)].map((m) => m[1]))
  const missing = [...new Set([...css.matchAll(/var\((--ms-[\w-]+)/g)].map((m) => m[1]))].filter((t) => !defined.has(t))
  assert.deepEqual(missing, [])
})

test('MoonSilver light: every colour token of the dark set that a phone screen uses has a light value', () => {
  const light = readFileSync(join(ms, 'tokens/tokens-light.css'), 'utf8')
  for (const t of ['void', 'deep', 's1', 's2', 's3', 'line', 'line2', 'ink', 'ink2', 'ink3', 'acc', 'acc-ink', 'acc-rgb', 'btn', 'btn-ink', 'bad']) assert.match(light, new RegExp(`--ms-${t}:`), t)
})

const chrome = findChrome()
test('mobile-audit: finds what a phone user sees, and passes the gallery', { skip: chrome ? false : 'no Chrome on this machine', timeout: 180000 }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'mobile-audit-'))
  const page = (css, body) => { const f = join(dir, 'p.html'); writeFileSync(f, `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:16px/1.5 sans-serif}${css}</style>${body}`); return f }
  const rules = async (f) => new Set((await audit(f, { widths: [390] })).map((x) => x.rule))
  try {
    const bad = await rules(page('.s{height:700px;background:#fff}b{display:block;width:120px;overflow:hidden;white-space:nowrap}i{display:block;margin-top:-20px}.c{color:#bbb;background:#fff;padding:12px}.t{font-size:10px;padding:12px}.e{background:#eee}.w{width:600px}.g{display:block;height:48px;border:1px solid black;border-radius:10px;margin:0}',
      '<div class="s"><button style="width:20px;height:20px;padding:0" aria-label="x"></button><b>a long line that is cut in the middle</b><p style="margin:0">one line of text here</p><i>one line of text here</i><p class="c">pale</p><p class="t">tiny</p><p class="e">flush</p><input style="font-size:13px"><button class="g">one</button><button class="g">two</button><button class="w">wide</button></div>'))
    for (const r of ['side', 'band', 'tap', 'small', 'cut', 'tight', 'touch', 'stack', 'contrast']) assert.ok(bad.has(r), `missed ${r}: found ${[...bad]}`)
    const good = await rules(page('main{position:fixed;inset:0;padding:70px 1rem 40px;background:white;color:black}button{min-height:48px;padding:0 16px}', '<main><p>Fine</p><button>Go</button></main>'))
    assert.deepEqual([...good], [])
  } finally { rmSync(dir, { recursive: true, force: true }) }
  const gallery = await audit(join(ms, 'components/mobile.html'), { root: ms, widths: [320, 390, 480, 768], states: ['#home', '#chat', '#sheet', '#home~light', '#chat~light'] })
  assert.deepEqual(gallery.map((f) => `${f.rule} ${f.state} ${f.el}`), [])
})
