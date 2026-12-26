// filing-check: the right procedure for each kind of owner and platform, what a scan may and may not claim, and a gate that only
// opens for the exact dossier a person approved. Zero dependencies, no network outside 127.0.0.1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { cpSync, existsSync, mkdtempSync, readFileSync, utimesSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), skill = join(here, '..', 'skills', 'vn-ecommerce-filing');
const CHECK = join(skill, 'scripts', 'filing-check.mjs'), FIX = (d) => join(here, 'fixtures', d);
const { classify, requiredItems, addWorkingDays, dossierId, ITEMS } = await import(new URL('../skills/vn-ecommerce-filing/scripts/lib/rules.mjs', import.meta.url));
const { fold, linksOf } = await import(new URL('../skills/vn-ecommerce-filing/scripts/lib/scan.mjs', import.meta.url));
const TODAY = '2026-12-27', run = (...a) => spawnSync(process.execPath, [CHECK, ...a, '--today', TODAY], { encoding: 'utf8' });
const tmp = () => mkdtempSync(join(tmpdir(), 'filing-'));
const facts = (f = {}) => ({ onlyOnMarketplaces: false, othersCanSell: false, onlineOrdering: true, socialNetwork: false, integratesPlatforms: false, livestream: false, goods: true, services: false, accounts: true, holdsSellerMoney: false, prioritisesDisplay: false, autoContract: false, conditionalLines: [], ...f });
const shop = (kind, f, past) => ({ law: { checkedOn: TODAY }, platform: { url: 'https://shop.test', liveSince: '2026-08-03' }, scan: { on: TODAY }, owner: { kind, name: 'Gốm Bát Sen', taxCode: '0100000000', certificate: '0100000000, 2024-01-05, Hà Nội', address: 'Hà Nội', responsiblePerson: 'N. T. N.' }, facts: facts(f), evidence: { othersCanSell: 'no write route for a non-owner role', onlineOrdering: '/checkout', owner: 'certificate read' }, past, audit: {} });
const kase = (...a) => classify(shop(...a), TODAY);

test('--help prints the usage; a bad command, file or address exits 2', () => {
  const h = run('--help');
  assert.equal(h.status, 0); assert.ok(h.stdout.startsWith('filing-check '));
  for (const a of [['nope'], ['case', 'missing.json'], ['site', 'shop.test'], ['site', '--dir', join(FIX('good'), 'nope')]]) assert.equal(run(...a).status, 2, a.join(' '));
});

test('own shop with ordering ⇒ notification, confirmed by the province, 3 working days, for companies, households and individuals', () => {
  for (const kind of ['company', 'household', 'individual', 'private-enterprise']) {
    const c = kase(kind);
    assert.deepEqual([c.type, c.steps.length, c.steps[0].do, c.steps[0].days, c.blockers.length], ['direct', 1, 'file', 3, 0], kind);
    assert.match(c.steps[0].due, /OVERDUE: operating since 2026-08-03/); assert.match(c.steps[0].authority, /provincial/); assert.match(c.report.form, /08/); assert.match(c.report.due, /15 February 2027/);
  }
});

test('others can sell ⇒ registration with the Ministry, and only a legal entity may own it', () => {
  const c = kase('company', { othersCanSell: true });
  assert.deepEqual([c.type, c.steps[0].days, c.blockers.length], ['intermediary', 7, 0]); assert.match(c.steps[0].authority, /Ministry/);
  for (const kind of ['individual', 'household', 'private-enterprise']) assert.match(kase(kind, { othersCanSell: true }).blockers.join(), /only a legal entity/, kind);
  assert.equal(kase('company', { othersCanSell: true, onlineOrdering: false }).steps[0].days, 7, 'without ordering it is still a registration');
  assert.equal(kase('company', { socialNetwork: true, othersCanSell: true }).type, 'social'); assert.equal(kase('company', { integratesPlatforms: true }).type, 'integrated');
});

test('nothing to file: a brochure site, or a seller who is only on marketplaces', () => {
  const brochure = kase('company', { onlineOrdering: false, goods: false, services: true, accounts: false });
  assert.deepEqual([brochure.steps.length, brochure.report], [0, null]); assert.match(brochure.notes.join(), /Law 11\.1/);
  const ids = requiredItems(shop('company', { onlineOrdering: false, accounts: false })).map((i) => i.id);
  for (const id of ['owner-info', 'privacy', 'rights', 'complaints']) assert.ok(ids.includes(id), id);
  for (const id of ['price', 'returns', 'order-summary', 'seller-contract']) assert.ok(!ids.includes(id), id);
  assert.equal(kase('individual', { onlyOnMarketplaces: true }).type, 'none');
});

test('a foreign shop files with the Ministry only from a Vietnamese option, a .vn domain or 100,000 transactions', () => {
  assert.equal(kase('foreign', { vnTransactionsPerYear: 12000 }).steps.length, 0);
  assert.equal(requiredItems(shop('foreign', { vnTransactionsPerYear: 12000 })).length, 0); assert.equal(kase('foreign', { vietnameseOption: true, onlineOrdering: false }).steps.length, 0);
  const soon = shop('foreign', { vietnameseOption: true }); soon.platform.liveSince = 'not yet'; const s = classify(soon, TODAY).steps[0];
  assert.match(s.due, /before the Vietnamese option/); assert.match(s.form, /no scheme/); assert.match(s.law, /D 31, 33/);
  const big = kase('foreign', { vnTransactionsPerYear: 100000 }).steps[0];
  assert.match(big.due, /60 days/); assert.equal(big.days, 7);
});

test('confirmed before: transition, 20 working days, new owner, and a shop that let others in', () => {
  const old = { confirmedOn: '2023-05-04', as: 'notification' };
  const quiet = kase('company', {}, old).steps; assert.deepEqual([quiet.length, quiet[0].do, quiet[0].due], [1, 'amend', '2027-06-30']);
  const changed = kase('company', {}, { ...old, changes: [{ what: 'domain', on: '2026-10-20' }] });
  assert.equal(changed.steps[0].due, '2026-11-17'); assert.match(changed.notes.join(), /OVERDUE/);
  const undated = kase('company', {}, { ...old, changes: [{ what: 'domain' }] }); assert.match(undated.blockers.join(), /no date for "domain"/); assert.match(undated.steps[0].due, /unknown/);
  assert.deepEqual(kase('company', {}, { ...old, taxCodeChanged: true }).steps.map((s) => s.do), ['file', 'terminate']);
  assert.deepEqual(kase('company', { othersCanSell: true }, old).steps.map((s) => [s.do, s.days]), [['file', 7], ['terminate', 3]]);
  assert.equal(kase('company', {}, { confirmedOn: '2026-08-03', as: 'notification' }).steps.length, 0, 'confirmed under the new decree and unchanged: nothing to do');
  assert.match(kase('company', { othersCanSell: true }, { ...old, changes: [{ what: 'domain', on: '2026-10-20' }] }).notes.join(), /never got: domain on 2026-10-20/);
  assert.equal(addWorkingDays('2026-12-25', 1), '2026-12-28', 'weekends are skipped');
});

test('an open question never reads as "no": empty facts, a half-filled past and a date in another format stop the case, and never hang it', () => {
  for (const [d, why] of [[shop('company', { othersCanSell: null }), /facts\.othersCanSell has no answer/], [shop('', {}), /owner\.kind is empty/], [shop('company', {}, { confirmedOn: '2026-03-01', as: '' }), /past\.as must be/],
    [shop('company', {}, { confirmedOn: '', as: 'notification', changes: [{ what: 'domain', on: '2026-10-20' }] }), /Sent is not confirmed/], [shop('company', {}, { confirmedOn: '2026-03-01', as: 'notification', changes: [{ what: 'domain', on: '27/10/2026' }] }), /YYYY-MM-DD/]]) {
    const f = join(tmp(), 'filing.json'); writeFileSync(f, JSON.stringify(d));
    const r = spawnSync(process.execPath, [CHECK, 'case', f, '--today', TODAY], { encoding: 'utf8', timeout: 20000 });
    assert.equal(r.status, 1, r.stdout); assert.match(r.stdout, why); assert.doesNotMatch(r.stdout, /Nothing to file/);
  }
  assert.equal(spawnSync(process.execPath, [CHECK, 'case', 'x.json', '--today', '27/12/2026'], { encoding: 'utf8' }).status, 2);
});

test('the scan marks words as seen, never as pass, and leaves a hand-made pass alone', () => {
  const dir = tmp(), f = join(dir, 'filing.json'); writeFileSync(f, JSON.stringify({ ...shop('company'), audit: { privacy: { status: 'pass', evidence: 'read on 2026-12-27' } } }));
  const r = run('site', '--dir', FIX('good'), '--into', f); assert.equal(r.status, 0, r.stdout);
  const a = JSON.parse(readFileSync(f, 'utf8')).audit;
  assert.equal(a.privacy.status, 'pass'); assert.equal(a.returns.status, 'seen'); assert.match(a.returns.evidence, /giao-dich\.html/);
  assert.ok(!Object.entries(a).some(([k, v]) => k !== 'privacy' && v.status === 'pass'));
  assert.ok(ITEMS.filter((i) => i.topics).length > 10);
});

test('a page that changes after it was read is unread again, and the approval given for the old page is void', () => {
  const dir = tmp(), f = join(tmp(), 'filing.json'); cpSync(FIX('good'), dir, { recursive: true });
  writeFileSync(join(dir, 'lien-he.html'), '<title>Liên hệ</title><p>Gọi <a href="tel:0900000001">0900000001</a></p>'); writeFileSync(f, JSON.stringify(shop('company')));
  const read = () => JSON.parse(readFileSync(f, 'utf8')), site = () => run('site', '--dir', dir, '--into', f, '--today', TODAY), set = (d) => writeFileSync(f, JSON.stringify(d));
  const passAll = () => { const d = read(); for (const i of requiredItems(d)) d.audit[i.id] = { status: 'pass', evidence: 'read' }; set(d); };
  const check = () => run('gate', f, '--today', TODAY);
  site(); passAll(); assert.equal(check().status, 3); const yes = read(); yes.approval = { by: 'owner', on: TODAY, dossier: dossierId(yes) }; set(yes);
  assert.equal(site().status, 0); assert.equal(check().status, 0, 'the same site scanned again keeps the approval');
  for (const [page, from, to, item] of [['giao-dich.html', 'Đổi trả trong vòng 7 ngày', 'Đổi trả trong vòng 3 ngày', 'returns'], ['lien-he.html', /0900000001/g, '0900000002', 'identity-match']]) {
    const before = readFileSync(join(dir, page), 'utf8'); writeFileSync(join(dir, page), before.replace(from, to));
    const r = site(); assert.equal(r.status, 1); assert.match(r.stdout, new RegExp(`CHANGED {2}${item}: .*${page}`)); assert.equal(read().audit[item].status, 'seen'); assert.equal(check().status, 1);
    passAll(); assert.equal(check().status, 3, 'read again with the same words: still a new yes is needed');
    writeFileSync(join(dir, page), before); site(); passAll(); assert.equal(check().status, 0);
  }
  const old = filled(shop('company')); old.scan.on = '2026-12-20'; assert.match(gate(old).stdout, /last scanned on 2026-12-20/);
  utimesSync(join(dir, 'quyen.html'), 1765000000, 1765000000); site(); assert.match(check().stdout, /last scanned on 2025-12-06/, 'a folder is as old as its oldest page');
});

test('a policy named only in the menu is missing, and an unfinished dossier has no id to approve', () => {
  const dir = tmp(); writeFileSync(join(dir, 'index.html'), '<title>Shop</title><a href="/a">Chính sách giá đã bao gồm thuế</a> <a href="/b">Điều kiện giới hạn giao dịch</a><p>Xin chào</p>');
  const r = JSON.parse(run('site', '--dir', dir, '--json').stdout); assert.equal(r.rows.find((x) => x.id === 'limits').status, 'fail'); assert.equal(r.rows.find((x) => x.id === 'price').found, 0);
  const f = join(tmp(), 'filing.json'); writeFileSync(f, JSON.stringify(shop('company'))); assert.equal(JSON.parse(run('gate', f, '--json').stdout).id, '');
});

test('the scan catches a bad shop: missing contents, template text, a repealed decree, an old badge, sellers invited in', () => {
  const dir = tmp(), f = join(dir, 'filing.json'); writeFileSync(f, JSON.stringify(shop('individual')));
  const r = run('site', '--dir', FIX('bad'), '--into', f, '--json'), o = JSON.parse(r.stdout); assert.equal(r.status, 1);
  assert.ok(o.rows.filter((x) => x.status === 'fail').length >= 8);
  for (const s of ['sellers', 'template', 'oldLaw', 'badge', 'ordering']) assert.ok(o.signals.some((x) => x.signal === s), s);
  assert.ok(o.clash.some((x) => x.signal === 'sellers'), 'the facts say nobody else sells, the page invites them');
});

test('the scan crawls a live site from the home page, follows policy links and reports dead ones', async () => {
  const server = createServer((q, s) => { const f = join(FIX('good'), q.url === '/' ? 'index.html' : q.url.slice(1)); if (!existsSync(f) || q.url.includes('quyen')) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); s.end(readFileSync(f)); });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  try {
    const p = spawn(process.execPath, [CHECK, 'site', `http://127.0.0.1:${server.address().port}/`, '--json']); let out = ''; p.stdout.on('data', (d) => { out += d; });
    const code = await new Promise((ok) => p.on('close', ok)), o = JSON.parse(out);
    assert.equal(code, 1); assert.equal(o.pages, 6); assert.match(o.broken.join(), /quyen\.html \(404\)/); assert.equal(o.lang, 'vi');
    assert.equal(o.rows.find((x) => x.id === 'complaints').status, 'seen'); assert.equal(o.http.length, 0, 'loopback is not reported as missing HTTPS');
  } finally { server.close(); }
});

test('a page drawn by JavaScript is reported as unreadable, not as a site without policies', () => {
  const dir = tmp(); writeFileSync(join(dir, 'index.html'), '<!doctype html><html lang="vi"><body><div id="root"></div><script src="/a.js"></script></body></html>');
  const r = run('site', '--dir', dir); assert.match(r.stdout, /drawn by JavaScript/);
  assert.equal(fold('Đổi trả – HOÀN tiền').length, 'Đổi trả – HOÀN tiền'.length); assert.equal(linksOf('<a href="mailto:x">m</a><a href="/a">Đ</a>', 'https://s.test/').length, 1);
});

function filled(d) { for (const i of requiredItems(d)) d.audit[i.id] = { status: 'pass', evidence: 'https://shop.test/x' }; return d; };
function gate(d) { const f = join(tmp(), 'filing.json'); writeFileSync(f, JSON.stringify(d)); return run('gate', f); }

test('the gate: closed while anything is open, 3 when ready, 0 only for the dossier the person approved', () => {
  const d = filled(shop('company'));
  let r = gate(d); assert.equal(r.status, 3, r.stdout); assert.match(r.stdout, /not approved/);
  const id = dossierId(d); assert.match(r.stdout, new RegExp(id));
  d.approval = { by: 'owner', on: TODAY, dossier: id }; assert.equal(gate(d).status, 0);
  d.owner.address = 'Huế'; r = gate(d); assert.equal(r.status, 3); assert.match(r.stdout, /something changed after the person said yes/);
});

test('the gate stays shut for: words nobody read, a pass without evidence, an old law check, an open fact, a blocked owner', () => {
  const shut = (change, why) => { const d = filled(shop('company')); change(d); d.approval = { by: 'owner', on: TODAY, dossier: dossierId(d) }; const r = gate(d); assert.equal(r.status, 1, why); assert.match(r.stdout, why); };
  shut((d) => { d.audit.privacy = { status: 'seen', evidence: '/bao-mat' }; }, /nobody read them/);
  shut((d) => { d.audit.returns = { status: 'pass', evidence: '' }; }, /returns: pass without evidence/);
  shut((d) => { d.audit.livestream = undefined; delete d.audit['order-edit']; }, /order-edit: not checked/);
  shut((d) => { d.law.checkedOn = '2026-10-01'; }, /more than 30 days ago/);
  shut((d) => { d.facts.othersCanSell = null; }, /facts\.othersCanSell has no answer/);
  shut((d) => { d.evidence.othersCanSell = ''; }, /evidence\.othersCanSell is empty/);
  shut((d) => { d.owner.kind = 'individual'; d.facts.othersCanSell = true; filled(d); }, /only a legal entity/);
});

test('init writes the fact file once and never over an existing one', () => {
  const f = join(tmp(), 'filing.json'); assert.equal(run('init', f).status, 0);
  const d = JSON.parse(readFileSync(f, 'utf8')); assert.equal(d.facts.othersCanSell, null); assert.equal(run('gate', f).status, 1); assert.equal(run('init', f).status, 2);
});
