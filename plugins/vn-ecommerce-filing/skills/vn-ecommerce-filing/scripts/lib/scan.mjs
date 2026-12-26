// Reads the public pages of a site and says where the words of each required content are. It finds text; it does not judge it.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// lower case without diacritics, same length as the input, so an index in one is an index in the other
export const fold = (s) => s.replace(/[^\x00-\x7f]/g, (c) => { const b = c.normalize('NFD')[0]; return b === 'đ' || b === 'Đ' ? 'd' : b; }).toLowerCase();
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '-', mdash: '-', copy: '(c)' };
const decode = (s) => s.replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10) || 32)).replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
export const textOf = (html) => decode(html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')).normalize('NFC').replace(/\s+/g, ' ').trim();
export const linksOf = (html, base) => [...html.matchAll(/<a\b[^>]*?href\s*=\s*["']([^"'#]+)[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi)].flatMap(([, h, t]) => { try { const u = new URL(decode(h), base); return /^https?:$/.test(u.protocol) ? [{ url: u.href, text: textOf(t) }] : []; } catch { return []; } });

const POLICY = /chinh sach|dieu khoan|dieu kien giao dich|quyen va nghia vu|quy (che|dinh)|bao mat|rieng tu|du lieu ca nhan|khieu nai|doi tra|hoan tien|policy|policies|terms|privacy|refund|legal/;
const INFO = /giao hang|van chuyen|thanh toan|lien he|gioi thieu|ve chung toi|huong dan (mua|dat)|shipping|delivery|payment|contact|about/;
const FLOW = /dang ky|gio hang|dat (hang|phong|lich)|ban hang|doi tac|register|signup|sign-up|cart|checkout|seller|partner|host|book/;
const ASSET = /\.(?:png|jpe?g|webp|gif|svg|ico|pdf|zip|mp4|css|js|xml|json|woff2?)(?:\?|$)/i;

const get = async (url) => {
  try {
    const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'filing-check', accept: 'text/html' } });
    return { url: r.url, asked: url, status: r.status, html: /html/.test(r.headers.get('content-type') || '') ? await r.text() : '' };
  } catch (e) { return { url, asked: url, status: 0, html: '', error: e.cause?.code || e.name }; }
};
const key = (u) => u.replace(/\/$/, '');
const rank = (l) => { let path = l.url; try { path = decodeURIComponent(new URL(l.url).pathname); } catch {} const t = fold(`${l.text} ${path.replace(/[-_/]/g, ' ')}`); return POLICY.test(t) ? 0 : INFO.test(t) ? 1 : FLOW.test(t) ? 2 : 3; };

export async function crawl(start, max = 40) {
  const home = await get(start), pages = [home], seen = new Set([start, home.url].map(key));
  if (!home.html) return pages;
  const host = new URL(home.url).host;
  const take = (list, depth) => list.filter((l) => new URL(l.url).host === host && !ASSET.test(l.url) && !seen.has(key(l.url)) && seen.add(key(l.url))).map((l) => ({ ...l, r: rank(l), depth }));
  let queue = take(linksOf(home.html, home.url), 1).sort((a, b) => a.r - b.r);
  while (queue.length && pages.length < max) {
    const batch = queue.splice(0, Math.min(6, max - pages.length)), got = await Promise.all(batch.map((l) => get(l.url)));
    got.forEach((p, i) => pages.push({ ...p, linkText: batch[i].text }));
    // one level deeper only through pages that look like a policy index
    const deeper = got.flatMap((p, i) => (batch[i].r === 0 && batch[i].depth === 1 && p.html ? take(linksOf(p.html, p.url).filter((l) => rank(l) === 0), 2) : []));
    queue = [...queue, ...deeper].sort((a, b) => a.r - b.r);
  }
  return pages;
}

const isHome = (f) => /^(index|home)\./i.test(f);
export const fromDir = (dir) => readdirSync(dir).filter((f) => /\.html?$/i.test(f)).sort((a, b) => isHome(b) - isHome(a) || a.localeCompare(b)).map((f) => ({ url: f, asked: f, status: 200, html: readFileSync(join(dir, f), 'utf8') }));
// a folder of saved pages is as old as its oldest page
export const savedOn = (dir) => new Date(Math.min(...readdirSync(dir).filter((f) => /\.html?$/i.test(f)).map((f) => statSync(join(dir, f)).mtimeMs)) + 7 * 36e5).toISOString().slice(0, 10);

// menus name every policy; the words count only outside a link (an e-mail or phone link is content)
const unlinked = (html) => textOf(html.replace(/<a\b[^>]*?href\s*=\s*["'](?!mailto:|tel:)[^"']*["'][^>]*>[\s\S]*?<\/a>/gi, ' | '));
const quote = (text, m) => `"${text.slice(Math.max(0, m.index - 30), m.index + Math.min(160, Math.max(m[0].length, 60)) + 30).trim()}"`;
const SIGNALS = {
  ordering: [/them vao gio|gio hang|dat hang|mua ngay|dat phong|dat lich|thanh toan (ngay|don)|add to cart|checkout|book now/, 'a buyer may be able to order'],
  sellers: [/dang ky (ban hang|gian hang|nguoi ban|doi tac)|kenh nguoi ban|tro thanh (doi tac|nguoi ban|chu nha|host)|mo (gian hang|shop)|dang (tin|san pham|phong) (ban|mien phi|cho thue|cua ban)|become a (seller|host|partner|vendor)|seller cent/, 'other people may be able to sell or list'],
  livestream: [/livestream|phat truc tiep/, 'livestream selling'],
  oldLaw: [/52\/2013|85\/2021|47\/2014\/tt|59\/2015\/tt|13\/2023\/nd/, 'a repealed decree or circular is quoted'],
  template: [/lorem ipsum|\[ ?(ten|dia chi|so |email|ngay|dien thoai|cong ty|website|your|company|name|address)(?! ?protected)[^\]]{0,60}\]|cong ty abc|your company|example\.com|xxx+/, 'template text left in the page'],
};

export function inspect(pages, items) {
  const ok = pages.filter((p) => p.html).map((p) => { const text = textOf(p.html), body = unlinked(p.html), title = textOf((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(p.html) || [])[1] || ''); return { ...p, text, low: fold(text), body, bodyLow: fold(body), r: rank({ url: p.url, text: `${p.linkText || ''} ${title}` }) }; });
  if (ok[0]) ok[0].r = 3;
  const home = ok[0], thin = ok.filter((p) => p.text.length < 300 && /<script/i.test(p.html)).map((p) => p.url);
  const rows = items.filter((i) => i.topics).map((i) => {
    const names = Object.keys(i.topics);
    // a page that names a policy in its address or title beats the home page, which mentions everything once
    const best = ok.map((p) => ({ p, hit: names.flatMap((n) => { const m = i.topics[n].exec(p.bodyLow); return m ? [[n, m]] : []; }) }))
      .sort((a, b) => b.hit.length - a.hit.length || a.p.r - b.p.r || (a.p === home) - (b.p === home) || a.p.text.length - b.p.text.length)[0];
    const found = best ? best.hit.map(([n]) => n) : [], missing = names.filter((n) => !found.includes(n));
    return { id: i.id, law: i.law, found: found.length, of: names.length, missing, url: found.length ? best.p.url : '', chars: found.length ? best.p.body.length : 0, quote: found.length ? quote(best.p.body, best.hit[0][1]) : '', status: missing.length ? 'fail' : 'seen' };
  });
  const signals = Object.entries(SIGNALS).flatMap(([signal, [re, means]]) => ok.flatMap((p) => { const m = re.exec(p.low); return m ? [{ signal, means, url: p.url, quote: quote(p.text, m) }] : []; }).slice(0, 3));
  const badges = new Set();
  for (const p of ok) for (const [, href] of p.html.matchAll(/href\s*=\s*["']([^"']*(?:online\.gov\.vn|dichvucong\.moit\.gov\.vn)[^"']*)["']/gi)) if (!badges.has(href)) { badges.add(href); signals.push({ signal: 'badge', means: 'a government badge or link is on the site', url: p.url, quote: href }); }
  return {
    pages: ok.length, rows, signals, thin,
    // only pages that should hold still: a home page changes with every product
    text: Object.fromEntries(ok.filter((p) => p.r <= 1).map((p) => [p.url, createHash('sha256').update(p.text).digest('hex').slice(0, 12)])),
    lang: (home?.html.match(/<html[^>]*\blang\s*=\s*["']?([\w-]+)/i) || [])[1] || '',
    broken: pages.filter((p) => p.status === 0 || p.status >= 400).map((p) => `${p.asked} (${p.error || p.status})`),
    http: ok.filter((p) => p.url.startsWith('http:') && !/^http:\/\/(localhost|127\.)/.test(p.url)).map((p) => p.url),
  };
}
