#!/usr/bin/env node
// ui-extract — lift a real component out of a running page into one self-contained HTML part (computed styles inlined), ready to film.
//
//   ui-extract <url | page.html> --select ".card" --out parts/card.html
//              [--all] [--viewport 1440x900] [--before "js"] [--wait 1500] [--replace demo.json] [--shot page.jpg]
//              [--cookie name=value] [--before-file setup.js]
//   ui-extract <url> --parts parts.json [--viewport …] [--before "js" | --before-file setup.js] [--replace demo.json]
//
// --select    CSS selector of the component; --all takes every match (part(name, { i }) picks one)
// --viewport  WxH; use 390x844 for the phone layout
// --before    JavaScript to run in the page first: open a menu, pick a tab, remove a cookie bar
// --before-file  the same from a file, for anything longer than a line (runs before --before)
// --parts     JSON [{"select": ".card", "out": "parts/card.html", "all": true, "url": "…"}]: many parts in one browser.
//             "url" and "all" are optional; parts of the same url share one page load
// --wait      milliseconds to settle after load and after --before (default 1500)
// --replace   JSON [["real text","demo text"], …] applied to the result
// --cookie    a session cookie for a page behind a login (use a demo account, never a customer's)
// --shot      also save the viewport as a 2x JPEG texture; with only --shot, --select and --out are not needed
//
// Classes are kept in data-c, ids in data-id, so find(part, 'row') works in a scene. Images become data: URIs (one that
// does not answer with an image stays a link, and is listed). Closed <details> content is left out; select, checkbox,
// radio and range are redrawn as plain boxes.
// Every text that looks private (email, phone, IP, long id) is listed at the end: replace it before you render. Needs Chrome.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { cli, launch } from './lib/chrome.mjs';

const { opt, has, rest } = cli(import.meta.url, readFileSync);

function extract(sel, every) { // runs in the page
  const NS = 'http://www.w3.org/2000/svg', frame = document.createElement('iframe'); frame.style.cssText = 'position:absolute;width:0;height:0;border:0'; document.body.append(frame);
  const doc = frame.contentDocument, cache = {}, urls = new Set(), SKIP = /^(animation|transition|will-change|cursor|perspective-origin|transform-origin|-webkit-locale|user-select|scroll|overscroll|view-|inline-size|block-size|min-inline|min-block|max-inline|max-block|inset-|margin-(inline|block)|padding-(inline|block)|border-(inline|block|start|end)|content-visibility|text-size|--)/;
  const want = (u) => { if (u && !u.startsWith('data:') && !u.startsWith('#')) urls.add(u); };
  const base = (tag, svg) => { const k = (svg ? 's:' : '') + tag; if (!cache[k]) { const x = svg ? doc.createElementNS(NS, tag) : doc.createElement(tag); doc.body.append(x); const c = frame.contentWindow.getComputedStyle(x), o = {}; for (const p of c) o[p] = c.getPropertyValue(p); cache[k] = o; x.remove(); } return cache[k]; };
  // one line or several: compare where the middles of the text boxes sit. With a tight line-height the boxes of two lines
  // overlap, so "do they overlap" calls a two-line title one line
  const oneLine = (e) => { const g = document.createRange(), walk = document.createTreeWalker(e, 4), mid = [], tall = []; while (walk.nextNode()) { if (!walk.currentNode.data.trim()) continue; g.selectNodeContents(walk.currentNode); for (const q of g.getClientRects()) if (q.width) { mid.push(q.top + q.height / 2); tall.push(q.height); } } return mid.length > 0 && Math.max(...mid) - Math.min(...mid) < Math.min(...tall) / 2; };
  const css = (e, ps) => {
    const svg = e instanceof SVGElement && !ps, c = getComputedStyle(e, ps), d = svg ? base(e.tagName, true) : base(e.tagName === 'IMG' && !ps ? 'img' : 'div'), r = svg ? [] : [`box-sizing:${c.boxSizing}`]; // always written: the stage may use the other model
    for (const p of c) { if (SKIP.test(p)) continue; const v = c.getPropertyValue(p); if (v !== d[p]) r.push(`${p}:${v}`); }
    // a border style without its width draws a 3px box: a width of 0 equals the default of a plain div and was left out
    for (const side of ['top', 'right', 'bottom', 'left']) if (c.getPropertyValue(`border-${side}-style`) !== 'none' && !r.some((x) => x.startsWith(`border-${side}-width:`))) r.push(`border-${side}-width:${c.getPropertyValue(`border-${side}-width`)}`);
    for (const m of r.join(';').matchAll(/url\("([^"]+)"\)/g)) want(m[1]);
    if (!ps && /^(BUTTON|INPUT|SELECT)$/.test(e.tagName) && !/flex|grid/.test(c.display)) r.push('display:flex', 'align-items:center', `justify-content:${e.tagName === 'BUTTON' ? 'center' : 'flex-start'}`);
    if (!ps && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && oneLine(e)) r.push('white-space:nowrap'); // frozen widths round down: one line must stay one line
    if (c.transform !== 'none') r.push(`transform-origin:${c.transformOrigin}`);
    return r.join(';');
  };
  const div = (data, style, text) => { const x = document.createElement('div'); x.setAttribute('data-c', data); x.setAttribute('style', style); if (text) x.textContent = text; return x; };
  const control = (e, n) => { // native controls draw themselves; redraw what they show
    const c = getComputedStyle(e), native = c.appearance !== 'none';
    n.setAttribute('data-c', `${n.getAttribute('data-c') || ''} input`.trim());
    if (e.tagName === 'SELECT') { n.textContent = [...e.selectedOptions].map((o) => o.label).join(', ') + (native ? ' \u25BE' : ''); n.style.whiteSpace = 'nowrap'; n.style.overflow = 'hidden'; }
    else if (e.type === 'range') { const lo = Number(e.min || 0), hi = Number(e.max || 100), part = Math.round(((Number(e.value) - lo) / (hi - lo || 1)) * 100); const track = div('range-track', 'width:100%;height:4px;border-radius:2px;background:rgba(128,128,128,.35)'); track.append(div('range-fill', `width:${part}%;height:100%;border-radius:2px;background:${c.accentColor === 'auto' ? c.color : c.accentColor}`)); n.style.display = 'flex'; n.style.alignItems = 'center'; n.append(track); }
    else if (e.type === 'checkbox' || e.type === 'radio') { n.textContent = e.checked ? (e.type === 'radio' ? '\u25CF' : '\u2713') : ''; if (native) Object.assign(n.style, { display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1.5px solid ${c.color}`, borderRadius: e.type === 'radio' ? '50%' : '3px', fontSize: `${Math.round(parseFloat(c.height) * .8) || 10}px`, lineHeight: '1' }); }
    else n.textContent = e.type === 'password' ? '' : e.value || e.placeholder;
    return n;
  };
  const copy = (e, sprite) => {
    const fold = e.parentElement; if (fold?.tagName === 'DETAILS' && !fold.open && e.tagName !== 'SUMMARY') return null; // closed: not on screen
    if (e.nodeType === 3) return document.createTextNode(e.textContent);
    if (e.nodeType !== 1 || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME'].includes(e.tagName)) return null;
    if (e.tagName === 'BR') return document.createElement('br');
    if (e.tagName === 'use') { // inline the symbol with its computed styles: class rules of a sprite do not travel with its markup
      if (getComputedStyle(e).display === 'none') return null;
      let s = null; try { s = document.querySelector(e.getAttribute('href') || e.getAttribute('xlink:href') || 'none'); } catch {} if (!s) return null;
      const v = document.createElementNS(NS, 'svg'); if (s.getAttribute('viewBox')) v.setAttribute('viewBox', s.getAttribute('viewBox')); for (const a of ['x', 'y', 'width', 'height']) if (e.getAttribute(a)) v.setAttribute(a, e.getAttribute(a)); v.setAttribute('style', css(e));
      for (const k of s.tagName === 'symbol' ? s.childNodes : [s]) { const x = copy(k, true); if (x) v.append(x); }
      return v;
    }
    const svg = e instanceof SVGElement, cs = getComputedStyle(e); if (cs.display === 'none' && !svg) return null;
    const n = e.tagName === 'SELECT' ? document.createElement('div') : svg || e.tagName === 'IMG' ? e.cloneNode(false) : e.tagName === 'CANVAS' ? document.createElement('img') : document.createElement('div'); for (const a of ['class', 'style', 'srcset', 'sizes', 'loading']) n.removeAttribute(a);
    const cl = typeof e.className === 'string' ? e.className : e.className?.baseVal; if (cl) n.setAttribute('data-c', cl.trim().replace(/\s+/g, ' ')); if (e.id) { if (!sprite) n.setAttribute('data-id', e.id); if (!svg) n.removeAttribute('id'); }
    if (sprite || !e.closest('defs')) n.setAttribute('style', css(e));
    if (e.tagName === 'IMG') { n.setAttribute('src', e.currentSrc || e.src); want(e.currentSrc || e.src); }
    if (e.tagName === 'CANVAS') { try { n.src = e.toDataURL(); } catch { return null; } return n; }
    if (e.tagName === 'image') { const u = new URL(e.href.baseVal, document.baseURI).href; n.setAttribute('href', u); want(u); }
    if (['TEXTAREA', 'INPUT', 'SELECT'].includes(e.tagName)) return control(e, n);
    const pseudo = (ps) => { const c = getComputedStyle(e, ps); if (!svg && c.content && !['none', 'normal'].includes(c.content) && c.display !== 'none') n.append(div(ps.slice(2), css(e, ps), /^"/.test(c.content) ? c.content.slice(1, -1) : '')); };
    pseudo('::before'); for (const k of e.childNodes) { const x = copy(k, sprite); if (x) n.append(x); } pseudo('::after'); return n;
  };
  const found = [...document.querySelectorAll(sel)].filter((e) => e.getBoundingClientRect().width && !e.closest('details:not([open]) > :not(summary)')).slice(0, every ? 40 : 1);
  const html = found.map((e) => { const r = e.getBoundingClientRect(), n = copy(e); Object.assign(n.style, { position: 'relative', inset: 'auto', margin: '0' }); return `<div data-w="${r.width}" data-h="${r.height}">${n.outerHTML.replace(/\n/g, ' ')}</div>`; });
  frame.remove(); return { html: html.join('\n'), urls: [...urls], text: found.map((e) => e.innerText ?? e.textContent).join('\n'), sizes: found.map((e) => { const r = e.getBoundingClientRect(); return `${Math.round(r.width)}×${Math.round(r.height)}`; }), fonts: [...new Set(found.flatMap((e) => [e, ...e.querySelectorAll('*')]).map((e) => getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '')))] };
}

const PRIVATE = [['email', /[\w.+-]+@[\w-]+\.[\w.]+/g], ['ip', /\b\d{1,3}(?:\.\d{1,3}){3}\b/g], ['phone', /(?:\+?\d[\s.-]?){9,13}\b/g], ['key or id', /\b(?=[A-Za-z0-9_-]*\d)(?=[A-Za-z0-9_-]*[A-Za-z])[A-Za-z0-9_-]{16,}\b/g]];
const MIME = { svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif' };

// fetch a picture exactly as the page asked for it (whole URL, query included) and believe the answer, not the extension
const pictures = new Map();
async function picture(u, cookie) {
  if (!pictures.has(u)) pictures.set(u, (async () => {
    const ext = u.split(/[?#]/)[0].split('.').pop().toLowerCase();
    if (u.startsWith('file:')) { if (!MIME[ext]) return null; return `data:${MIME[ext]};base64,${readFileSync(fileURLToPath(u)).toString('base64')}`; }
    const r = await fetch(u, cookie ? { headers: { cookie } } : undefined); if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const said = (r.headers.get('content-type') || '').split(';')[0].trim().toLowerCase(), type = said.startsWith('image/') ? said : !said || said === 'application/octet-stream' ? MIME[ext] : null;
    if (!type) throw new Error(`not an image: ${said || 'no content type'}`);
    return `data:${type};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`;
  })());
  return pictures.get(u);
}

let b;
try {
  const src = rest[0], sel = opt('--select'), out = opt('--out'), shot = opt('--shot'), list = opt('--parts');
  const jobs = list ? JSON.parse(readFileSync(list, 'utf8')) : sel && out ? [{ select: sel, out }] : [];
  if ((!src && !jobs.every((j) => j.url)) || (!shot && !jobs.length)) throw new Error('give a page, plus --select and --out (or --parts, or --shot)');
  for (const j of jobs) if (!j.select || !j.out) throw new Error(`every entry of --parts needs "select" and "out": ${JSON.stringify(j)}`);
  const [w, h] = opt('--viewport', '1440x900').split('x').map(Number), wait = Number(opt('--wait', 1500)), full = (u) => (/^https?:|^file:/.test(u) ? u : pathToFileURL(resolve(u)).href), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const before = [opt('--before-file') && readFileSync(opt('--before-file'), 'utf8'), opt('--before')].filter(Boolean).join('\n;'), swaps = opt('--replace') ? JSON.parse(readFileSync(opt('--replace'), 'utf8')) : [], swap = (t) => swaps.reduce((s, [a, z]) => s.replaceAll(a, z), t);
  b = await launch(); const p = await b.page({ width: w, height: h, scale: shot ? 2 : 1, mobile: w < 500 });
  let at = null;
  const open = async (url) => {
    if (url === at) return; at = url;
    if (opt('--cookie')) { const [n, ...v] = opt('--cookie').split('='); await p.send('Network.setCookie', { name: n, value: v.join('='), url }); }
    await p.goto(url); await sleep(wait); await p.evaluate('document.fonts.ready.then(() => 1)');
    if (before) { await p.evaluate(`(async()=>{${before}\n})()`); await sleep(wait); }
  };
  const take = async (url, sel, out, every) => {
    await open(url);
    const r = await p.evaluate(`(${extract})(${JSON.stringify(sel)},${every})`); if (!r.html) throw new Error(`nothing visible matches ${sel}`);
    let html = swap(r.html); const text = swap(r.text), same = (u) => { try { return new URL(u).origin === new URL(url).origin; } catch { return false; } };
    for (const u of r.urls.sort((a, z) => z.length - a.length)) {
      try { const data = await picture(u, same(u) ? opt('--cookie') : undefined); if (data) html = html.replaceAll(swap(u.replaceAll('&', '&amp;')), () => data); }
      catch (e) { console.log(`  image kept as a link (${e.message}): ${u}`); }
    }
    mkdirSync(dirname(resolve(out)), { recursive: true }); writeFileSync(out, html);
    console.log(`${out}: ${r.sizes.length} part(s) ${r.sizes.slice(0, 4).join(', ')} · ${Math.round(html.length / 1024)} KB · fonts to load in film.html: ${r.fonts.join(', ')}`);
    const left = PRIVATE.flatMap(([k, re]) => [...new Set(text.match(re) || [])].map((m) => `  ${k}: ${m.trim()}`)); if (left.length) console.log(`check before you render — looks private, put a demo value in --replace:\n${left.join('\n')}`);
  };
  if (shot) {
    await open(full(src));
    if (swaps.length) await p.evaluate(`(()=>{const s=${JSON.stringify(swaps)},w=document.createTreeWalker(document.body,4);while(w.nextNode()){const n=w.currentNode;let v=n.data;for(const[a,b]of s)v=v.replaceAll(a,b);if(v!==n.data)n.data=v}})()`); mkdirSync(dirname(resolve(shot)), { recursive: true }); writeFileSync(shot, await p.shot()); console.log(`${shot}: ${w}×${h} at 2x`);
    if (swaps.length) at = null; // the page was rewritten: load it again before extracting
  }
  for (const j of jobs) await take(full(j.url || src), j.select, j.out, !!(j.all ?? has('--all')));
} catch (e) { console.error(`ui-extract: ${e.message}`); process.exitCode = 1; } finally { await b?.close(); }
