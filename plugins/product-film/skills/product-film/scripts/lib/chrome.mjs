// A minimal Chrome driver over --remote-debugging-pipe (Node >= 18, no packages, no open port) plus a static file server.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, normalize, extname, sep } from 'node:path';

export function findChrome() {
  const E = process.env, list = [E.CHROME_PATH,
    ...['PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA'].flatMap((k) => (E[k] ? [join(E[k], 'Google/Chrome/Application/chrome.exe'), join(E[k], 'Microsoft/Edge/Application/msedge.exe'), join(E[k], 'Chromium/Application/chrome.exe')] : [])),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ...['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'].flatMap((n) => [`/usr/bin/${n}`, `/usr/local/bin/${n}`, `/snap/bin/${n}`])];
  const f = list.find((p) => p && existsSync(p));
  if (!f) throw new Error('no Chrome / Chromium / Edge found — set CHROME_PATH to the browser executable');
  return f;
}

const alive = new Set();
const killAll = () => { for (const b of alive) b.kill(); };
process.on('exit', killAll);
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { killAll(); process.exit(130); });

export async function launch() {
  const dir = mkdtempSync(join(tmpdir(), 'product-film-'));
  const p = spawn(findChrome(), ['--headless=new', '--remote-debugging-pipe', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking', '--mute-audio', '--hide-scrollbars', '--force-color-profile=srgb', '--ignore-gpu-blocklist', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []), ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], windowsHide: true });
  const wait = new Map(), heard = []; let id = 0, buf = [], dead = null;
  const fail = (e) => { dead = e; for (const { no } of wait.values()) no(e); wait.clear(); };
  p.on('error', fail); p.on('exit', () => fail(new Error('Chrome closed')));
  p.stdio[3].on('error', () => {});
  p.stdio[4].on('data', (d) => {
    let i; while ((i = d.indexOf(0)) >= 0) {
      buf.push(d.subarray(0, i)); d = d.subarray(i + 1); const m = JSON.parse(Buffer.concat(buf).toString('utf8')); buf = [];
      if (m.id) { const w = wait.get(m.id); wait.delete(m.id); if (m.error) w?.no(new Error(`${w.method}: ${m.error.message}`)); else w?.ok(m.result); } else for (const h of heard) h(m);
    }
    if (d.length) buf.push(d);
  });
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { if (dead) return no(dead); wait.set(++id, { ok, no, method }); p.stdio[3].write(`${JSON.stringify({ id, method, params, sessionId })}\0`); });
  const b = {
    kill() { alive.delete(b); try { p.kill('SIGKILL'); } catch {} try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {} },
    async close() { await Promise.race([send('Browser.close').catch(() => {}), new Promise((r) => setTimeout(r, 2000))]); if (p.exitCode === null) await Promise.race([new Promise((r) => p.once('exit', r)), new Promise((r) => setTimeout(r, 2000))]); b.kill(); },
    async page({ width = 1920, height = 1080, scale = 1, mobile = false } = {}) {
      const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
      const s = (m, a) => send(m, a, sessionId), errors = [];
      heard.push((m) => { if (m.sessionId === sessionId && m.method === 'Runtime.exceptionThrown') { const x = m.params.exceptionDetails; errors.push(x.exception?.description || x.text); } });
      await Promise.all([s('Page.enable'), s('Runtime.enable'), s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile })]);
      const evaluate = async (expression) => { const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
      return {
        send: s, errors, evaluate,
        size: (w, h) => s('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: scale, mobile }),
        async goto(url, ms = 45000) {
          let done; const load = new Promise((r) => { done = r; }), h = (m) => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') done(); }; heard.push(h);
          const r = await s('Page.navigate', { url }); if (r.errorText) throw new Error(`${url}: ${r.errorText}`);
          let t; await Promise.race([load, new Promise((_, no) => { t = setTimeout(() => no(new Error(`${url}: not loaded after ${ms / 1000} s`)), ms); })]); clearTimeout(t); heard.splice(heard.indexOf(h), 1);
        },
        async waitFor(expr, ms = 60000) { const t0 = Date.now(); for (;;) { if (await evaluate(`!!(${expr})`)) return; if (errors.length) throw new Error(errors[0]); if (Date.now() - t0 > ms) throw new Error(`timed out waiting for ${expr}`); await new Promise((r) => setTimeout(r, 60)); } },
        shot: async (format = 'jpeg') => Buffer.from((await s('Page.captureScreenshot', { format, ...(format === 'jpeg' ? { quality: 96 } : {}), optimizeForSpeed: true })).data, 'base64'),
      };
    },
  };
  alive.add(b); return b;
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4' };
export async function serve(root) {
  const srv = createServer((q, r) => {
    const f = normalize(join(root, decodeURIComponent(q.url.split('?')[0])));
    if (!f.startsWith(normalize(root) + sep) || !existsSync(f) || !statSync(f).isFile()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' }); createReadStream(f).pipe(r);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${srv.address().port}`, close: () => { srv.closeAllConnections?.(); srv.close(); } };
}

export function cli(url, readFileSync) { // prints the header comment for --help, returns { opt, has, rest }
  const a = process.argv.slice(2);
  if (!a.length || a.includes('--help') || a.includes('-h')) { const l = readFileSync(new URL(url), 'utf8').split(/\r?\n/).slice(1); console.log(l.slice(0, l.findIndex((x) => !x.startsWith('//'))).map((x) => x.replace(/^\/\/ ?/, '')).join('\n')); process.exit(a.length ? 0 : 2); }
  const FLAGS = new Set(['--draft', '--json', '--all', '--allow-offbeat', '--scan']), rest = [], o = {};
  for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) { if (FLAGS.has(a[i])) o[a[i]] = true; else o[a[i]] = a[++i]; } else rest.push(a[i]);
  return { opt: (n, d) => o[n] ?? d, has: (n) => n in o, rest };
}
