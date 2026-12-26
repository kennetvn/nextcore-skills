#!/usr/bin/env node
// ui-extract — lift a real component out of a running page into one self-contained HTML part (computed styles inlined), ready to film.
//
//   ui-extract <url | page.html> --select ".card" --out parts/card.html
//              [--all] [--viewport 1440x900] [--before "js"] [--wait 1500] [--replace demo.json] [--shot page.jpg]
//              [--cookie name=value]
//
// --select    CSS selector of the component; --all takes every match (part(name, { i }) picks one)
// --viewport  WxH; use 390x844 for the phone layout
// --before    JavaScript to run in the page first: open a menu, pick a tab, remove a cookie bar
// --wait      milliseconds to settle after load and after --before (default 1500)
// --replace   JSON [["real text","demo text"], …] applied to the result
// --cookie    a session cookie for a page behind a login (use a demo account, never a customer's)
// --shot      also save the viewport as a 2x JPEG texture; with only --shot, --select and --out are not needed
//
// Classes are kept in data-c, ids in data-id, so find(part, 'row') works in a scene. Images become data: URIs.
// Every text that looks private (email, phone, IP, long id) is listed at the end: replace it before you render. Needs Chrome.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { cli, launch } from './lib/chrome.mjs';

const { opt, has, rest } = cli(import.meta.url, readFileSync);

function extract(sel, every) { // runs in the page
  const NS = 'http://www.w3.org/2000/svg', frame = document.createElement('iframe'); frame.style.cssText = 'position:absolute;width:0;height:0;border:0'; document.body.append(frame);
  const doc = frame.contentDocument, cache = {}, SKIP = /^(animation|transition|will-change|cursor|perspective-origin|transform-origin|-webkit-locale|user-select|scroll|overscroll|view-|inline-size|block-size|min-inline|min-block|max-inline|max-block|inset-|margin-(inline|block)|padding-(inline|block)|border-(inline|block|start|end)|content-visibility|text-size|--)/;
  const base = (tag, svg) => { const k = (svg ? 's:' : '') + tag; if (!cache[k]) { const x = svg ? doc.createElementNS(NS, tag) : doc.createElement(tag); doc.body.append(x); const c = frame.contentWindow.getComputedStyle(x), o = {}; for (const p of c) o[p] = c.getPropertyValue(p); cache[k] = o; x.remove(); } return cache[k]; };
  const css = (e, ps) => {
    const svg = e instanceof SVGElement && !ps, c = getComputedStyle(e, ps), d = svg ? base(e.tagName, true) : base(e.tagName === 'IMG' && !ps ? 'img' : 'div'), r = svg ? [] : [`box-sizing:${c.boxSizing}`]; // always written: the stage may use the other model
    for (const p of c) { if (SKIP.test(p)) continue; const v = c.getPropertyValue(p); if (v !== d[p]) r.push(`${p}:${v}`); }
    if (!ps && /^(BUTTON|INPUT)$/.test(e.tagName) && !/flex|grid/.test(c.display)) r.push('display:flex', 'align-items:center', `justify-content:${e.tagName === 'INPUT' ? 'flex-start' : 'center'}`);
    if (!ps && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) { const g = document.createRange(); g.selectNodeContents(e); const ys = [...g.getClientRects()].filter((q) => q.width); if (ys.length && Math.max(...ys.map((q) => q.top)) < Math.min(...ys.map((q) => q.bottom))) r.push('white-space:nowrap'); } // frozen widths round down: one line must stay one line
    if (c.transform !== 'none') r.push(`transform-origin:${c.transformOrigin}`);
    return r.join(';');
  };
  const copy = (e) => {
    if (e.nodeType === 3) return document.createTextNode(e.textContent);
    if (e.nodeType !== 1 || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME'].includes(e.tagName)) return null;
    if (e.tagName === 'use') { const s = document.querySelector(e.getAttribute('href') || e.getAttribute('xlink:href') || 'none'); if (!s) return null; const v = document.createElementNS(NS, 'svg'); if (s.getAttribute('viewBox')) v.setAttribute('viewBox', s.getAttribute('viewBox')); for (const a of ['x', 'y', 'width', 'height']) if (e.getAttribute(a)) v.setAttribute(a, e.getAttribute(a)); v.innerHTML = s.innerHTML; return v; }
    const svg = e instanceof SVGElement, cs = getComputedStyle(e); if (cs.display === 'none' && !svg) return null;
    const n = svg || e.tagName === 'IMG' ? e.cloneNode(false) : e.tagName === 'CANVAS' ? document.createElement('img') : document.createElement('div'); for (const a of ['class', 'style', 'srcset', 'sizes', 'loading']) n.removeAttribute(a);
    const cl = typeof e.className === 'string' ? e.className : e.className?.baseVal; if (cl) n.setAttribute('data-c', cl.trim().replace(/\s+/g, ' ')); if (e.id) { n.setAttribute('data-id', e.id); if (!svg) n.removeAttribute('id'); }
    if (!e.closest('defs')) n.setAttribute('style', css(e));
    if (e.tagName === 'IMG') n.src = e.currentSrc || e.src;
    if (e.tagName === 'CANVAS') { try { n.src = e.toDataURL(); } catch { return null; } return n; }
    if (e.tagName === 'image') n.setAttribute('href', new URL(e.href.baseVal, document.baseURI).href);
    if (e.tagName === 'TEXTAREA' || e.tagName === 'INPUT') { n.setAttribute('data-c', `${n.getAttribute('data-c') || ''} input`.trim()); n.textContent = e.type === 'password' ? '' : e.value || e.placeholder; return n; }
    const pseudo = (ps) => { const c = getComputedStyle(e, ps); if (!svg && c.content && !['none', 'normal'].includes(c.content) && c.display !== 'none') { const s = document.createElement('div'); s.setAttribute('data-c', ps.slice(2)); s.setAttribute('style', css(e, ps)); s.textContent = /^"/.test(c.content) ? c.content.slice(1, -1) : ''; n.append(s); } };
    pseudo('::before'); for (const k of e.childNodes) { const x = copy(k); if (x) n.append(x); } pseudo('::after'); return n;
  };
  const found = [...document.querySelectorAll(sel)].filter((e) => e.getBoundingClientRect().width).slice(0, every ? 40 : 1);
  const html = found.map((e) => { const r = e.getBoundingClientRect(), n = copy(e); Object.assign(n.style, { position: 'relative', inset: 'auto', margin: '0' }); return `<div data-w="${r.width}" data-h="${r.height}">${n.outerHTML.replace(/\n/g, ' ')}</div>`; });
  frame.remove(); return { html: html.join('\n'), text: found.map((e) => e.innerText ?? e.textContent).join('\n'), sizes: found.map((e) => { const r = e.getBoundingClientRect(); return `${Math.round(r.width)}×${Math.round(r.height)}`; }), fonts: [...new Set(found.flatMap((e) => [e, ...e.querySelectorAll('*')]).map((e) => getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '')))] };
}

const PRIVATE = [['email', /[\w.+-]+@[\w-]+\.[\w.]+/g], ['ip', /\b\d{1,3}(?:\.\d{1,3}){3}\b/g], ['phone', /(?:\+?\d[\s.-]?){9,13}\b/g], ['key or id', /\b(?=[A-Za-z0-9_-]*\d)(?=[A-Za-z0-9_-]*[A-Za-z])[A-Za-z0-9_-]{16,}\b/g]];
const MIME = { svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif' };

let b;
try {
  const src = rest[0], sel = opt('--select'), out = opt('--out'), shot = opt('--shot'); if (!src || (!shot && !(sel && out))) throw new Error('give a page, plus --select and --out (or --shot)');
  const [w, h] = opt('--viewport', '1440x900').split('x').map(Number), wait = Number(opt('--wait', 1500)), url = /^https?:|^file:/.test(src) ? src : pathToFileURL(resolve(src)).href, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  b = await launch(); const p = await b.page({ width: w, height: h, scale: shot ? 2 : 1, mobile: w < 500 }); if (opt('--cookie')) { const [n, ...v] = opt('--cookie').split('='); await p.send('Network.setCookie', { name: n, value: v.join('='), url }); }
  await p.goto(url); await sleep(wait); await p.evaluate('document.fonts.ready.then(() => 1)');
  if (opt('--before')) { await p.evaluate(`(async()=>{${opt('--before')}})()`); await sleep(wait); }
  const swaps = opt('--replace') ? JSON.parse(readFileSync(opt('--replace'), 'utf8')) : [];
  if (shot) { if (swaps.length) await p.evaluate(`(()=>{const s=${JSON.stringify(swaps)},w=document.createTreeWalker(document.body,4);while(w.nextNode()){const n=w.currentNode;let v=n.data;for(const[a,b]of s)v=v.replaceAll(a,b);if(v!==n.data)n.data=v}})()`); mkdirSync(dirname(resolve(shot)), { recursive: true }); writeFileSync(shot, await p.shot()); console.log(`${shot}: ${w}×${h} at 2x`); }
  if (sel && out) {
    const r = await p.evaluate(`(${extract})(${JSON.stringify(sel)},${has('--all')})`); if (!r.html) throw new Error(`nothing visible matches ${sel}`);
    let html = r.html, text = r.text; for (const [a, z] of swaps) { html = html.replaceAll(a, z); text = text.replaceAll(a, z); }
    const urls = [...new Set([...html.matchAll(/(?:file|https?):\/\/[^"'()\s<>\\]+?\.(?:svg|png|jpe?g|webp|gif|avif)(?:\?[^"'()\s<>\\]*)?(?=["')&\s])/g)].map((m) => m[0]))];
    for (const u of urls) { try { const ext = u.split('?')[0].split('.').pop().toLowerCase(), buf = u.startsWith('file:') ? readFileSync(fileURLToPath(u)) : Buffer.from(await (await fetch(u.replace(/&amp;/g, '&'))).arrayBuffer()); html = html.replaceAll(u, `data:${MIME[ext]};base64,${buf.toString('base64')}`); } catch (e) { console.log(`  image kept as a link (${e.message}): ${u}`); } }
    mkdirSync(dirname(resolve(out)), { recursive: true }); writeFileSync(out, html);
    console.log(`${out}: ${r.sizes.length} part(s) ${r.sizes.slice(0, 4).join(', ')} · ${Math.round(html.length / 1024)} KB · fonts to load in film.html: ${r.fonts.join(', ')}`);
    const left = PRIVATE.flatMap(([k, re]) => [...new Set(text.match(re) || [])].map((m) => `  ${k}: ${m.trim()}`)); if (left.length) console.log(`check before you render — looks private, put a demo value in --replace:\n${left.join('\n')}`);
  }
} catch (e) { console.error(`ui-extract: ${e.message}`); process.exitCode = 1; } finally { await b?.close(); }
