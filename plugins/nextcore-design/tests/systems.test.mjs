import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
const htmlFiles = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n)
  return statSync(p).isDirectory() ? htmlFiles(p) : n.endsWith('.html') ? [p] : []
})

test('design systems: every html page links stylesheets and images that exist', () => {
  const pages = [...htmlFiles(join(root, 'plugins/nextcore-design/systems')), ...htmlFiles(join(root, 'showcase'))]
  assert.ok(pages.length > 0, 'no pages found')
  const broken = []
  for (const f of pages) {
    const src = readFileSync(f, 'utf8')
    for (const m of src.matchAll(/(?:href|src)="([^"#?]+\.(?:css|png|svg|html))"/g)) {
      if (/^(https?:)?\/\//.test(m[1])) continue
      if (!existsSync(resolve(dirname(f), m[1]))) broken.push(`${f.replace(root, '')} → ${m[1]}`)
    }
  }
  assert.deepEqual(broken, [])
})

for (const sys of readdirSync(join(root, 'showcase')).filter((n) => statSync(join(root, 'showcase', n)).isDirectory())) {
  test(`design systems: ${sys} screenshots are 1440 and 390 wide PNGs, demo has the same pages`, () => {
    assert.ok(existsSync(join(root, 'plugins/nextcore-design/systems', sys, 'GUIDE.md')), `showcase/${sys} has no systems/${sys}/GUIDE.md`)
    const shots = readdirSync(join(root, 'showcase', sys, 'screenshots')).filter((n) => n.endsWith('.png'))
    for (const n of shots) assert.match(n, /-(1440|390)\.png$/)
    for (const n of shots) {
      const b = readFileSync(join(root, 'showcase', sys, 'screenshots', n))
      assert.equal(b.readUInt32BE(16), +n.match(/-(\d+)\.png$/)[1], `${n} width`)
    }
    const demo = readdirSync(join(root, 'showcase', sys, 'demo')).filter((n) => n.endsWith('.html')).map((n) => n.replace('.html', ''))
    for (const d of demo) for (const w of [1440, 390]) assert.ok(shots.includes(`${d}-${w}.png`), `missing screenshot ${sys}/${d}-${w}.png`)
  })
}
