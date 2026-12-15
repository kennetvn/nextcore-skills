import { writeFileSync } from 'node:fs'
const out = process.argv[2]
const CYCLE = 16
const L = [
  { t: 0.4, k: 'cmd', s: '$ npx -y -p github:kennetvn/nextcore-skills slop-check resources --warn-only' },
  { t: 2.2, k: 'err', s: 'ERROR  rooms.blade.php:1  [color-literal]    hex outside tokens — use var(--…)' },
  { t: 2.6, k: 'warn', s: 'warn   rooms.blade.php:1  [purple-gradient]  default AI gradient — use brand tokens' },
  { t: 3.0, k: 'err', s: 'ERROR  rooms.blade.php:1  [transition-all]   list the properties you animate' },
  { t: 3.4, k: 'warn', s: 'warn   rooms.blade.php:2  [emoji-icon]       use an icon set, not emoji' },
  { t: 3.8, k: 'err', s: 'ERROR  rooms.blade.php:3  [placeholder-data] use realistic sample data' },
  { t: 4.2, k: 'err', s: 'ERROR  rooms.blade.php:4  [break-all]        cuts identifiers in half' },
  { t: 4.8, k: 'sum', s: 'slop-check: 9 finding(s), 4 error(s)' },
  { t: 6.4, k: 'cmd', s: '$ npx -y -p github:kennetvn/nextcore-skills token-audit resources/sass/_tokens.scss' },
  { t: 8.0, k: 'err', s: 'ERROR  [contrast] light: $warning-fg on $warning   1.63:1 — needs 4.5:1 for body text' },
  { t: 8.4, k: 'err', s: 'ERROR  [contrast] light: $ink-muted on $bg         2.07:1 — needs 4.5:1 for body text' },
  { t: 9.6, k: 'note', s: '# zero dependencies · nothing installed in your app · nothing sent anywhere' },
]
const pct = (x) => ((x / CYCLE) * 100).toFixed(2)
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
let css = '', rows = ''
L.forEach((l, i) => {
  css += `@keyframes k${i}{0%,${pct(l.t)}%{opacity:0}${pct(l.t + 0.15)}%,93%{opacity:1}97%,100%{opacity:0}}.l${i}{animation:k${i} ${CYCLE}s linear infinite}\n`
  const y = 76 + i * 26
  if (l.k === 'cmd') {
    const [p, ...r] = [l.s.slice(0, 2), l.s.slice(2)]
    rows += `<text class="l${i}" x="28" y="${y}"><tspan class="p">${esc(p)}</tspan><tspan class="c">${esc(r.join(''))}</tspan></text>\n`
  } else {
    const tag = l.k === 'err' ? 'ERROR' : l.k === 'warn' ? 'warn' : null
    if (tag) rows += `<text class="l${i}" x="28" y="${y}" xml:space="preserve"><tspan class="${l.k}">${esc(l.s.slice(0, 5))}</tspan><tspan class="o">${esc(l.s.slice(5))}</tspan></text>\n`
    else rows += `<text class="l${i} ${l.k}" x="28" y="${y}">${esc(l.s)}</text>\n`
  }
})
const H = 76 + L.length * 26 + 14
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 ${H}" width="1200" height="${H}" role="img" aria-labelledby="t d">
<title id="t">slop-check and token-audit on a small Laravel view</title>
<desc id="d">Running slop-check on a Laravel view finds hex colours outside tokens, a default purple gradient, transition all, emoji icons, placeholder data and break-all: 9 findings, 4 errors. token-audit finds two text and background pairs below the 4.5 to 1 contrast ratio. Zero dependencies, nothing installed in the app, nothing sent anywhere.</desc>
<style>
text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace;font-size:16px;fill:#C9D1D9}
.p{fill:#56D364}.c{fill:#E6EDF3}.err{fill:#FF7B72;font-weight:700}.warn{fill:#E3B341;font-weight:700}.o{fill:#C9D1D9}
.sum{fill:#E6EDF3;font-weight:700}.note{fill:#8B949E}
${css}@media (prefers-reduced-motion:reduce){${L.map((_, i) => `.l${i}`).join(',')}{animation:none;opacity:1}}
</style>
<rect width="1200" height="${H}" rx="14" fill="#0D1117" stroke="#30363D"/>
<rect width="1200" height="40" rx="14" fill="#161B22"/><rect y="26" width="1200" height="14" fill="#161B22"/>
<circle cx="24" cy="20" r="6" fill="#FF5F57"/><circle cx="44" cy="20" r="6" fill="#FEBC2E"/><circle cx="64" cy="20" r="6" fill="#28C840"/>
<text x="600" y="25" text-anchor="middle" style="font-size:13px;fill:#8B949E">your project · any stack · about a minute</text>
${rows}</svg>
`
writeFileSync(out, svg)
console.log('ok', H)
