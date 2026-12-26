// The filing rules as data and pure functions: which procedure a platform needs, what must be true on it first, and
// whether a dossier may go to the person. Sources and dates: references/law-status.md. Law = 122/2025/QH15, D = Decree 248/2026/ND-CP.
import { createHash } from 'node:crypto';

export const RULES_DATE = '2026-12-27';
const LEGAL_ENTITY = ['company', 'organisation', 'foreign'];
export const OWNER_KINDS = [...LEGAL_ENTITY, 'private-enterprise', 'household', 'individual'];
export const NOTIFY = { name: 'notification (thông báo)', authority: "provincial People's Committee, through the Department of Industry and Trade (Sở Công Thương)", days: 3, form: 'Form 01', codes: { new: '1.115417', amend: '1.115418', end: '1.115419' }, law: 'Law 14.1; D 23, 24, Appendix I.I' };
export const REGISTER = { name: 'registration (đăng ký)', authority: 'Ministry of Industry and Trade (Bộ Công Thương)', days: 7, form: 'Form 02 + scheme Form 05', codes: {}, law: 'Law 14.2; D 25-30, Appendix I.II' };
const FOREIGN_DIRECT = { ...REGISTER, form: 'Form 02 + the document appointing a legal entity in Viet Nam (no scheme)', law: 'Law 27.1-2; D 31, 33, Appendix I.II' };
const FOREIGN_OTHERS = { ...REGISTER, form: 'Form 02 + scheme Form 05 + authorisation in Viet Nam + deposit proof where it applies', law: 'Law 27.3-5; D 32, 34-39, Appendix I.II' };
const TRANSITION_FROM = '2026-07-01', TRANSITION_END = '2027-06-30';

export const addWorkingDays = (iso, n) => {
  const d = new Date(`${iso}T00:00:00Z`);
  while (n > 0) { d.setUTCDate(d.getUTCDate() + 1); if (d.getUTCDay() % 6) n--; }
  return d.toISOString().slice(0, 10);
};
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

export function platformType(f) {
  return f.integratesPlatforms ? 'integrated' : f.socialNetwork ? 'social' : f.othersCanSell ? 'intermediary' : 'direct';
}

const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const DECIDING = ['othersCanSell', 'onlineOrdering', 'socialNetwork', 'integratesPlatforms'];
const unanswered = (v) => v === null || v === undefined;

// → { type, needed, steps: [{ do, name, authority, days, form, code, law, due }], blockers, notes, report }
export function classify(d, today) {
  const f = d.facts || {}, kind = d.owner?.kind, foreign = kind === 'foreign', past = d.past?.confirmedOn ? d.past : null, live = /^\d/.test(d.platform?.liveSince || '') ? d.platform.liveSince : past?.confirmedOn || '';
  const r = { type: platformType(f), needed: false, steps: [], blockers: [], notes: [], report: null };
  const step = (what, p, due, why) => r.steps.push({ do: what, name: p.name, authority: p.authority, days: p.days, form: p.form, code: p.codes[{ file: 'new', amend: 'amend', terminate: 'end' }[what]] || 'read it on the portal', law: p.law, due, why });
  if (f.onlyOnMarketplaces) { r.type = 'none'; r.notes.push('Sells only on platforms owned by others: the platform owner files. This seller keeps the seller duties of Law 21.'); return r; }
  // an unanswered question must not read as "no"
  for (const k of DECIDING) if (unanswered(f[k])) r.blockers.push(`facts.${k} has no answer: the case can change with it`);
  if (!kind) r.blockers.push(`owner.kind is empty: ${OWNER_KINDS.join(', ')}`);
  else if (!OWNER_KINDS.includes(kind)) r.blockers.push(`owner.kind "${kind}" is not one of: ${OWNER_KINDS.join(', ')}`);
  for (const [k, v] of [['platform.liveSince', d.platform?.liveSince], ['past.confirmedOn', past?.confirmedOn], ...(past?.changes || []).map((c, i) => [`past.changes[${i}].on`, c.on])]) if (v && !isDate(v) && !(k === 'platform.liveSince' && v === 'not yet')) r.blockers.push(`${k} "${v}": write dates as YYYY-MM-DD${k === 'platform.liveSince' ? ' (the first real order in the database), or "not yet"' : ''}`);
  if (!past && (d.past?.record || d.past?.as || d.past?.changes?.length)) r.blockers.push('past.confirmedOn is empty, but the file mentions an earlier filing. Sent is not confirmed: look it up on the portal. Confirmed ⇒ write the date; still open ⇒ continue that dossier, not a second one; ended or rejected ⇒ clear "past" and file new');
  if (past && !['notification', 'registration'].includes(past.as)) r.blockers.push('past.as must be "notification" or "registration": read it on the old record');
  if (r.blockers.length) return r;

  const others = r.type !== 'direct';
  let need = others || !!f.onlineOrdering, p = others ? REGISTER : NOTIFY, due = 'must be confirmed before the platform operates';
  if (foreign) {
    p = others ? FOREIGN_OTHERS : FOREIGN_DIRECT;
    const reach = f.vietnameseOption || f.vnDomain ? 'option' : (f.vnTransactionsPerYear || 0) >= 100000 ? 'volume' : '';
    if (reach === 'option') due = 'must be confirmed before the Vietnamese option or the .vn domain goes live';
    else if (reach === 'volume') due = 'within 60 days of the 100,000th transaction of the year';
    if (need && !reach) { need = false; r.notes.push('Foreign platform outside Law 27.1 (no Vietnamese option, no .vn domain, under 100,000 transactions a year with buyers in Viet Nam): nothing to file now. Count the transactions; run this again with vietnameseOption true before adding Vietnamese.'); }
    else if (!need) r.notes.push('A foreign direct platform without online ordering is outside Law 27.1: nothing to file.');
    else r.notes.push('Foreign platform: representative, legal entity and deposit rules are in references/cases.md, and a lawyer reads the dossier first.');
  }
  if (others && !LEGAL_ENTITY.includes(kind)) r.blockers.push(`Other people can sell or list here, so its type is ${r.type}, and only a legal entity may own one (Law 14.2). The owner is ${kind === 'individual' ? 'an individual' : kind === 'household' ? 'a household business' : 'a private enterprise (doanh nghiệp tư nhân), which is not a legal entity'}. Either others really stop selling here, or a company or other legal entity becomes the owner. Do not file it as direct sales.`);
  if (!need && !others && !foreign) r.notes.push('No online ordering: no notification and no yearly report. The four contents of Law 11.1 and the personal-data rules still apply. A form that concludes a contract (booking, deposit, "order now") is ordering: when in doubt ask the Department in writing.');
  r.needed = need;

  if (need && !past) {
    const late = live && live <= today && !(foreign && due.startsWith('within'));
    step('file', p, late ? `OVERDUE: operating since ${live} without a confirmation` : due, 'never confirmed');
    if (late) r.notes.push('Already operating: file as soon as the site is true. Whether ordering pauses until the confirmation is the owner\'s decision; tell them it is not allowed to run unconfirmed.');
  }
  const limitsMissed = (past?.changes || []).map((c) => `${c.what}${c.on ? ` on ${c.on}` : ''}`);
  if (past) {
    const as = p === NOTIFY ? 'notification' : 'registration', old = past.as === 'notification' ? NOTIFY : foreign ? p : REGISTER, changes = past.changes || [], before = past.confirmedOn < TRANSITION_FROM;
    const limits = changes.filter((c) => c.on).map((c) => ({ what: c.what, on: c.on, by: addWorkingDays(c.on, 20) })).sort((x, y) => x.by.localeCompare(y.by));
    if (past.taxCodeChanged || past.ownerChanged) { if (need) step('file', p, 'must be confirmed before the new owner operates', 'new owner or tax code, new dossier'); step('terminate', old, 'the day the new owner takes over', 'the owner or its tax code changed (D 23.4, 25.4)'); }
    else if (need && past.as !== as) { step('file', p, 'now, and the new way of selling waits for the confirmation', `confirmed as a ${past.as}, but the platform is now ${r.type}`); step('terminate', old, 'after the new confirmation', 'the old record no longer describes the platform'); r.notes.push('Until the new confirmation the platform may only do what the old record says: others stop selling, new functions stay off.'); }
    else if (need && (changes.length || before)) {
      const undated = changes.filter((c) => !c.on).map((c) => c.what);
      if (undated.length) r.blockers.push(`past.changes: no date for "${undated.join('", "')}". The 20 working days count from it, so the deadline is unknown until it is there`);
      const by = limits[0]?.by || TRANSITION_END;
      const why = [limits.length && `20 working days from "${limits[0].what}" on ${limits[0].on} (public holidays not taken off, so the real limit can only be later)`, limits.length > 1 && `same dossier: ${limits.slice(1).map((l) => `${l.what} (${l.by})`).join(', ')}`, before && `confirmed before ${TRANSITION_FROM}: bring the record under Decree 248 by ${TRANSITION_END} (Law 41, D 53)`].filter(Boolean).join('; ');
      step('amend', p, undated.length ? 'unknown until every change has a date' : by, why);
      if (limits.length && by < today) r.notes.push(`OVERDUE since ${by}: file as soon as the site is true, with the true date of the change.`);
    } else if (!need) r.notes.push(`The platform no longer needs its ${past.as}: ask the authority whether to terminate the record.`);
  }
  if (past && limitsMissed.length && !r.steps.some((s) => s.do === 'amend')) r.notes.push(`Changes the old record never got: ${limitsMissed.join(', ')}. Declare them with their true dates and ask the authority whether it wants a change on the old record first.`);
  if (need) {
    const next = Number(today.slice(0, 4)) + (today.slice(5) < '02-15' ? 0 : 1), first = live ? Math.max(next, Number(live.slice(0, 4)) + 1) : 0;
    r.report = { form: { direct: 'Form 08', intermediary: 'Form 09', social: 'Form 10', integrated: 'Form 11' }[r.type], due: first ? `before 15 February ${first}, for the year before, then every year` : 'before 15 February of the year after it starts operating, then every year', law: 'D 22.1' };
  }
  return r;
}

const ordering = (f) => !!f.onlineOrdering, goods = (f) => ordering(f) && !!f.goods, services = (f) => ordering(f) && !!f.services, others = (f) => platformType(f) !== 'direct';
// `topics` = what the text must cover; the patterns run on lower-case text without diacritics and only say "the words are there".
export const ITEMS = [
  { id: 'owner-info', law: 'Law 11.1.a; D 4', what: 'Owner name, head office, legal representative (or the individual\'s name and residence), certificate number + date + place, or the tax code of an individual or household', topics: { name: /cong ty|ho kinh doanh|chu so huu|chu quan|doanh nghiep/, address: /dia chi|tru so/, number: /ma so thue|mst|giay chung nhan dang ky|gcn|gpkd|dkkd/, 'date and place': /ngay cap|cap ngay|noi cap|do .{3,80} cap|cap lan dau/ } },
  { id: 'privacy', law: 'Law 11.1.b; D 5', what: 'Privacy policy with all eight points', topics: { purpose: /muc dich.{0,60}(thu thap|su dung|xu ly)|thu thap.{0,60}muc dich/, 'scope of use': /pham vi.{0,30}(su dung|thu thap)/, retention: /thoi (gian|han).{0,20}luu (tru|giu)|luu (tru|giu).{0,40}(ngay|thang|nam)/, 'who can access': /(tiep can|chia se|cung cap).{0,60}(ben thu ba|to chuc|ca nhan|doi tac|co quan)/, security: /bien phap.{0,40}(bao mat|bao ve|an ninh|an toan)|ma hoa/, 'view and correct': /(xem|truy cap|kiem tra).{0,40}(chinh sua|sua doi|cap nhat)|chinh sua.{0,40}(du lieu|thong tin)/, 'delete or restrict': /(xoa|huy|han che xu ly).{0,50}(du lieu|thong tin)/, complaints: /(khieu nai|phan anh).{0,120}(du lieu|thong tin|bao mat)|(du lieu|thong tin|bao mat).{0,120}(khieu nai|phan anh)/ } },
  { id: 'rights', law: 'Law 11.1.c; D 6', what: 'Rights and duties of the owner, the seller and the buyer', topics: { 'rights and duties': /quyen (va|&) (nghia vu|trach nhiem)/, buyer: /nguoi mua|khach hang|nguoi tieu dung/, 'seller or owner': /nguoi ban|chu quan|chung toi/ } },
  { id: 'complaints', law: 'Law 11.1.d; D 7', what: 'Complaints: an online channel, the steps, first-reply and resolution time per common issue, the tools', topics: { complaint: /khieu nai|phan anh/, 'online channel': /email|zalo|bieu mau|truc tuyen|hotline|@/, steps: /buoc 1|buoc mot|trinh tu|quy trinh/, times: /(trong (vong|thoi han)|thoi han).{0,40}(gio|ngay)/ } },
  { id: 'placement', law: 'Law 11.2; D 17.1.a', what: 'Each content open from the main screen, visibly labelled, in Vietnamese, without signing in' },
  { id: 'price', when: ordering, law: 'D 8', what: 'Price policy: says whether prices include tax, shipping and other costs; seller fees with 20 days notice of change', topics: { price: /chinh sach.{0,12}gia|gia (ban|niem yet|san pham|phong|dich vu)/, 'tax included or not': /(da|chua|khong) bao gom.{0,60}(thue|vat|phi)|gom.{0,20}thue|vat/ } },
  { id: 'limits', when: ordering, law: 'D 9', what: 'Conditions and limits: time, area, customers, quantity, availability; if there are none, say so', topics: { limits: /(dieu kien|gioi han|han che).{0,80}(cung cap|ban hang|dich vu|dat|giao dich)/ } },
  { id: 'payment', when: ordering, law: 'D 10', what: 'Payment methods explained, refund method, rules of points (never cash)', topics: { methods: /(phuong thuc|hinh thuc|chinh sach).{0,12}thanh toan/, refund: /hoan (tien|lai|tra)/ } },
  { id: 'display', when: (f) => ordering(f) && !!f.prioritisesDisplay, law: 'Law 15.1.đ; D 11', what: 'The main criteria that push items up or down, paid placement included', topics: { ranking: /uu tien hien thi|tieu chi.{0,30}(hien thi|sap xep)|thu tu hien thi/ } },
  { id: 'livestream', when: (f) => !!f.livestream, law: 'D 12', what: 'Livestream selling rules with all six points', topics: { livestream: /livestream|phat truc tiep/ } },
  { id: 'delivery', when: goods, law: 'D 13', what: 'Delivery: methods and carriers, times, areas, who tells the buyer about the parcel, inspection on receipt', topics: { delivery: /(chinh sach|phuong thuc|hinh thuc).{0,20}(giao hang|van chuyen)/, times: /giao.{0,120}(ngay|gio)/, inspection: /kiem (hang|tra hang)|dong kiem/ } },
  { id: 'returns', when: goods, law: 'D 14', what: 'Returns and refunds: conditions, deadline, process, method, who pays', topics: { returns: /doi tra|tra hang/, deadline: /(trong (vong|thoi han)|thoi han).{0,40}ngay|\d+ ngay/, 'who pays': /(chi phi|phi).{0,60}(doi|tra|hoan|van chuyen)/ } },
  { id: 'service-delivery', when: services, law: 'D 15', what: 'How the service is provided: used on the platform (duration, devices, features, limits) or booked ahead (conditions, place, term, change, cancel, costs)', topics: { service: /(cung cap|su dung|dieu kien|chinh sach).{0,40}dich vu|nhan phong|dat (phong|lich|cho)/, 'change or cancel': /huy (phong|lich|dich vu|dat|goi|don)|doi (lich|ngay|phong|goi)/ } },
  { id: 'service-end', when: services, law: 'D 16', what: 'Ending the service: cases and consequences, when the contract ends, reply time, refund method', topics: { ending: /cham dut|huy (phong|dich vu|dat|hop dong)/, refund: /hoan (tien|lai|tra)/ } },
  { id: 'consent-account', when: (f) => !!f.accounts, law: 'Law 11.4', what: 'The user agrees to the operating terms before the account is opened: a real choice, not pre-ticked, stored with time and version' },
  { id: 'order-summary', when: ordering, law: 'Law 12.1', what: 'Before "order": item and quantity, delivery or service time, promotion, amount split into price, tax, shipping and other, payment method, and agreement to the trading terms' },
  { id: 'order-edit', when: ordering, law: 'Law 12.2', what: 'The buyer can review and change those contents before ordering' },
  { id: 'order-history', when: ordering, law: 'Law 12.3', what: 'After ordering, the same contents open from the buyer\'s account' },
  { id: 'ordering-works', when: ordering, law: 'Law 3.8; D 23.1', what: 'One real order from start to end on the live site, in a clean browser, phone and desktop' },
  { id: 'auto-contract', when: (f) => !!f.autoContract, law: 'Law 13', what: 'Automated contracts: contents shown first, traceable, stored' },
  { id: 'keep-data', law: 'Law 16.1.d, 16.2.b-c', what: 'Listings stay reachable 1 year; contracts 3 years (1 year for a micro or innovative start-up firm and a household business, for at most 5 years from founding)' },
  { id: 'identity-match', law: 'D 24; Form 01/02 part 5', what: 'Name, address, tax code and representative are the same on the site, on the certificate, on the form; the domain owner is known' },
  { id: 'product-info', when: (f) => !!(f.goods || f.services), law: 'Law 16.1.c', what: 'Mandatory label, origin and quality information on every product or service page' },
  { id: 'licences', when: (f) => (f.conditionalLines || []).length > 0, law: 'Law 16.1.b; D 24.1.b, 27.1.b', what: 'Valid licence for each conditional business line, published on the site and copied into the dossier' },
  { id: 'badge-state', law: 'D Appendix I', what: 'No "Đã thông báo / Đã đăng ký" badge before this platform and domain are confirmed; an old badge opens a record that matches' },
  { id: 'clean-text', law: 'Law 11.2, 15.1.a', what: 'No template text, other company\'s name, test product, or repealed law on any public page' },
  { id: 'reachable', law: 'D 17.1.a', what: 'HTTPS; every policy page answers 200 without an account; nothing (consent bar, chat bubble) covers the links on phone or desktop' },
  { id: 'personal-data', law: 'Law 91/2025/QH15; Decree 356/2025', what: 'Consent before collecting, one per purpose, not pre-ticked, provable, as easy to withdraw; no more data than needed' },
  { id: 'takedown', law: 'D 17.1.c-d', what: 'Someone owns the 24-hour removal on an authority\'s request and the keyword list' },
  { id: 'seller-identity', when: others, law: 'Law 17.1.c; D 18.1.a-b, 52.2', what: 'Electronic identity check of sellers (and livestreamers), mandatory from 2027-01-01' },
  { id: 'seller-public', when: others, law: 'D 18.1.c', what: 'Each seller\'s name and address public' },
  { id: 'pre-moderation', when: others, law: 'D 18.1.d', what: 'Seller content is checked before it shows' },
  { id: 'seller-contract', when: others, law: 'D 27.1.đ', what: 'Sample contract between seller and owner, the same one sellers really accept' },
  { id: 'seller-fairness', when: others, law: 'Law 17.2', what: 'Data export for sellers, 5 days notice before a suspension, reviews shown complete' },
  { id: 'money-holding', when: (f) => others(f) && !!f.holdsSellerMoney, law: 'D 26.2.b', what: 'How seller money is held, reconciled, paid out and withdrawn, written in the seller contract; payment-intermediary licence question answered by a lawyer or the bank' },
  { id: 'staff', when: others, law: 'D 26.1.a', what: 'A named person in charge of e-commerce' },
  { id: 'scheme', when: others, law: 'D 26.1.b, 30; Form 05', what: 'The e-commerce scheme describes this platform as it runs, with working test accounts' },
  { id: 'vn-representative', foreign: true, law: 'Law 27-28; D 31-35', what: 'Authorised entity or representative in Viet Nam, with the appointment document' },
];
// a foreign platform outside Law 27.1 has no duties under this law yet
const outside = (d) => d.owner?.kind === 'foreign' && !d.past?.confirmedOn && !(d.facts?.vietnameseOption || d.facts?.vnDomain || (d.facts?.vnTransactionsPerYear || 0) >= 100000);
export const requiredItems = (d) => d.facts?.onlyOnMarketplaces || outside(d) ? [] : ITEMS.filter((i) => (i.when ? i.when(d.facts || {}) : true) && (!i.foreign || d.owner?.kind === 'foreign'));

const FACTS = ['othersCanSell', 'onlineOrdering', 'socialNetwork', 'integratesPlatforms', 'livestream', 'goods', 'services', 'accounts', 'holdsSellerMoney', 'prioritisesDisplay', 'autoContract', 'conditionalLines'];
export const PROOF = { othersCanSell: 'who can create or change a listing, price or order (routes, roles, rows in the database)', onlineOrdering: 'where a contract is concluded, or that no such step exists', owner: 'the certificate or tax record you read' };
export const dossierId = (d) => createHash('sha256').update(JSON.stringify([d.platform, d.owner, d.facts, d.evidence, d.past, Object.entries(d.audit || {}).map(([k, v]) => [k, v?.status, v?.evidence]).sort(), Object.entries(d.scan?.all || {}).sort()])).digest('hex').slice(0, 10);

// → { id, ready, approved, problems: [text], case }
export function gate(d, today) {
  const c = classify(d, today), problems = [...c.blockers], f = d.facts || {}, o = d.owner || {};
  const checked = d.law?.checkedOn, files = c.steps.length > 0;
  if (!checked) problems.push('law.checkedOn is empty: re-check references/law-status.md against the official sources and write the date');
  else if (!isDate(checked)) problems.push(`law.checkedOn "${checked}": write dates as YYYY-MM-DD`);
  else if (daysBetween(checked, today) < 0) problems.push(`law.checkedOn ${checked} is in the future`);
  else if (daysBetween(checked, today) > 30) problems.push(`the law was last checked on ${checked}, more than 30 days ago: check again`);
  for (const k of FACTS) if (unanswered(f[k]) && !DECIDING.includes(k)) problems.push(`facts.${k} has no answer`);
  for (const [k, w] of Object.entries(PROOF)) if (!String(d.evidence?.[k] || '').trim()) problems.push(`evidence.${k} is empty: ${w}`);
  if (!f.onlyOnMarketplaces) {
    if (!d.platform?.url && !d.platform?.app) problems.push('platform.url or platform.app is empty');
    if (files && !d.past?.confirmedOn && !d.platform?.liveSince) problems.push('platform.liveSince is empty: the date it started taking orders, or "not yet"');
    for (const k of files ? ['name', 'taxCode', 'address', 'responsiblePerson'] : ['name']) if (!o[k]) problems.push(`owner.${k} is empty${k === 'taxCode' && o.kind === 'foreign' ? ': the tax or business number of its home country' : ''}`);
    if (files && o.kind !== 'individual' && !o.certificate) problems.push('owner.certificate is empty: number, date and place of issue');
  }
  // the declaration is about the site as it is on the day it is sent
  if (files && d.platform?.url && d.scan?.on !== today) problems.push(`the live site was ${d.scan?.on ? `last scanned on ${d.scan.on}` : 'never scanned'}: run "site ${d.platform.url} --into <this file>" today (or save the rendered pages again and use --dir)`);
  for (const i of requiredItems(d)) {
    const a = d.audit?.[i.id], proof = String(a?.evidence || '').trim();
    if (!a || !a.status || a.status === 'todo') problems.push(`${i.id}: not checked (${i.law}) — ${i.what}`);
    else if (a.status === 'seen') problems.push(`${i.id}: the words were found, nobody read them. Read ${proof || 'the page'} and set pass or fail`);
    else if (a.status === 'fail') problems.push(`${i.id}: FAIL (${i.law}) — ${proof || i.what}`);
    else if (!['pass', 'na'].includes(a.status)) problems.push(`${i.id}: status "${a.status}" is not pass, fail, na, seen or todo`);
    else if (!proof) problems.push(`${i.id}: ${a.status} without evidence`);
  }
  const id = dossierId(d), ap = d.approval;
  const approved = !!(ap?.by && ap?.on && ap?.dossier === id);
  // no id before it is ready: nobody should be asked to approve an unfinished dossier
  return { id: problems.length ? '' : id, case: c, files, ready: problems.length === 0, approved, approvalNote: ap?.dossier && ap.dossier !== id ? `the approval is for dossier ${ap.dossier}; this one is ${id}: something changed after the person said yes` : '', problems };
}
