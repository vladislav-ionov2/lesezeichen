/* Dogear · backup.js — backup to a file, Anki export */
import { $, DAY, clone, h, lsGet, lsSet, uid } from './util.js?v=28';
import { S, t } from './strings.js?v=28';
import { IDB, Store, saveFail } from './store.js?v=28';
import { DL } from './ai.js?v=28';
import { isIOS } from './speech.js?v=28';
import { confirmSheet, saveSettings, show, toast } from './ui.js?v=28';
import { CEFR, DEF_SHELVES, IMG_RE, __set_cards, bookKey, books, cards, renderLib } from './library.js?v=28';
import { indexKnown, renderBadge, renderCards } from './cards.js?v=28';
import { quotes } from './quotes.js?v=28';
import { bump, checkAch } from './achievements.js?v=28';
import { LIM, cleanText, sanitizeSettings } from './safety.js?v=28';
import { cleanRanges } from './readcredit.js?v=28';
import { FONTS } from './fonts.js?v=28';

/* ============ backup: one JSON file on the device ============ */
const BK = { file: null };
const fmtDate = ms => new Date(ms).toLocaleDateString(S.lang === 'en' ? 'en-GB' : S.lang, { day: 'numeric', month: 'long', year: 'numeric' });
function renderBackup() {
  const last = +(lsGet('dg-lastbk') || 0);
  $('#bkLast').textContent = last ? t('bkLast', fmtDate(last)) : t('bkNever');
  $('#bkNag').hidden = !(cards.length >= 5 && Date.now() - last > 7 * DAY);
}
async function buildBackup() {
  const withBooks = $('#bkBooks').checked;
  const data = { app: 'dogear', v: 1, at: Date.now(), settings: { ...S }, cards: clone(cards), quotes: clone(quotes),
    prog: books.map(b => ({ key: bookKey(b), pos: b.pos, pct: b.pct, at: b.at || 0 })), books: [] };
  if (withBooks) for (const b of books) {
    const chunks = [];
    /* a piece with the book's own translation (.2books) is kept as { t, tr }, any other as plain text */
    for (let i = 0; i < b.n; i++) { const d = await IDB.get('chunks', b.id + '_' + i).catch(() => null); chunks.push(d?.tr?.length ? { t: d.t || '', tr: d.tr } : d?.t || ''); }
    data.books.push({ meta: clone(b), chunks });
  }
  const d = new Date(), pad = n => String(n).padStart(2, '0');
  const name = `dogear-backup-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.json`;
  return new File([JSON.stringify(data)], name, { type: 'application/json' });
}
function backupSaved() { bump('bk'); lsSet('dg-lastbk', String(Date.now())); BK.file = null; $('#bkMake').textContent = t('bkMake'); renderBackup(); toast(t('bkSaved')); }
/* save a file on the device: Claude's download, the iPhone share sheet, or a normal browser download */
async function giveFile(f) {
  if (DL) {
    try { await DL.save({ filename: f.name, data: f }); return true; }
    catch (e) { if (e?.code !== 'declined') toast(t('bkFail')); return false; }
  }
  try {
    if (isIOS && navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); return true; }
  } catch (e) { if (e?.name === 'AbortError') return false; }
  const url = URL.createObjectURL(f), a = h('a', { href: url, download: f.name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
  return true;
}
const isStr = x => typeof x === 'string';
async function restoreBackup(data) {
  let nc = 0, nbk = 0;
  /* settings: only known keys with the right type */
  if (data.settings && typeof data.settings === 'object')
    for (const k of Object.keys(S)) if (data.settings[k] != null && typeof data.settings[k] === typeof S[k]) S[k] = data.settings[k];
  if (!Array.isArray(S.shelves) || !S.shelves.every(x => x && isStr(x.id) && isStr(x.name ?? ''))) S.shelves = clone(DEF_SHELVES);
  sanitizeSettings(S, Object.keys(FONTS));   // every value back inside its allowed range
  saveSettings();
  /* cards: merge by id, newer wins */
  for (const c of data.cards.slice(0, LIM.cards)) {
    if (!c || !isStr(c.id) || !isStr(c.word) || !isStr(c.tr)) continue;
    const card = { id: c.id.slice(0, 40), word: c.word.slice(0, 120), tr: c.tr.slice(0, 300), pos: cleanText(c.pos, 40), gram: cleanText(c.gram, 200),
      ex: isStr(c.ex) ? c.ex.slice(0, 600) : '', exTr: isStr(c.exTr) ? c.exTr.slice(0, 600) : '', src: isStr(c.src) ? c.src.slice(0, 200) : '',
      seen: Array.isArray(c.seen) ? c.seen.filter(isStr).map(x => x.slice(0, 40)).slice(0, 20) : [], created: +c.created || Date.now(), due: +c.due || Date.now(),
      ivl: +c.ivl || 0, ease: +c.ease || 2.5, reps: +c.reps || 0, upd: +c.upd || 0, ctx: isStr(c.ctx) ? c.ctx.slice(0, 600) : '', vk: !!c.vk };
    const ex = cards.find(x => x.id === card.id);
    if (ex && (ex.upd || 0) > card.upd) continue;
    try { await Store.put('cards', card.id, card); } catch (e) { saveFail(e); break; }
    __set_cards(cards.filter(x => x.id !== card.id).concat(card)); nc++;
  }
  /* quotes: merge by id */
  for (const q of Array.isArray(data.quotes) ? data.quotes.slice(0, LIM.quotes) : []) {
    if (!q || !isStr(q.id) || !isStr(q.text) || !isStr(q.book) || quotes.some(x => x.id === q.id)) continue;
    const nq = { id: q.id.slice(0, 40), text: q.text.slice(0, 2000), book: q.book.slice(0, 40), title: isStr(q.title) ? q.title.slice(0, 200) : '', author: isStr(q.author) ? q.author.slice(0, 120) : '',
      chap: isStr(q.chap) ? q.chap.slice(0, 200) : '', c: +q.c || 0, p: +q.p || 0, at: +q.at || Date.now(), tr: isStr(q.tr) ? q.tr.slice(0, 4000) : '', note: isStr(q.note) ? q.note.slice(0, 2000) : '' };
    try { await Store.put('quotes', nq.id, nq); quotes.push(nq); } catch (e) { saveFail(e); break; }
  }
  /* books: add the ones this device does not have */
  for (const bk of Array.isArray(data.books) ? data.books.slice(0, LIM.books) : []) {
    const m = bk?.meta; if (!m || !isStr(m.id) || !isStr(m.title) || !Array.isArray(bk.chunks) || bk.chunks.length > LIM.chunks) continue;
    if (books.some(b => b.id === m.id || bookKey(b) === bookKey(m))) continue;
    const meta = { id: /^[a-z0-9]{4,40}$/i.test(m.id) ? m.id : uid(), title: cleanText(m.title, 200), author: cleanText(m.author, 120), n: bk.chunks.length,
      toc: Array.isArray(m.toc) ? m.toc.filter(e => e && isStr(e.t)).map(e => ({ t: cleanText(e.t, 200), c: +e.c || 0, p: +e.p || 0 })).slice(0, 600) : [],
      words: +m.words || 0, pos: { c: +m.pos?.c || 0, p: +m.pos?.p || 0 }, pct: +m.pct || 0, at: +m.at || 0, added: +m.added || Date.now(), opened: +m.opened || 0,
      cefr: CEFR.includes(m.cefr) ? m.cefr : undefined, shelf: isStr(m.shelf) ? m.shelf.slice(0, 40) : '', doneAt: +m.doneAt || 0,
      /* what was really read (fair reading credit) travels with the book */
      read: cleanRanges(m.read), rc: 1, pf: Math.min(1, Math.max(0, +m.pf || 0)), chDone: Array.isArray(m.chDone) ? m.chDone.filter(Number.isInteger).slice(0, 2000) : [], doneLegacy: m.doneLegacy === true,
      /* edited title and cover */
      title0: isStr(m.title0) ? cleanText(m.title0, 200) : undefined, key0: isStr(m.key0) && /^k[a-z0-9]+_\d+$/.test(m.key0) ? m.key0 : undefined,
      cv: Number.isInteger(m.cv) && m.cv >= 0 && m.cv < 6 ? m.cv : undefined, img: isStr(m.img) && m.img.length < 600000 && IMG_RE.test(m.img) ? m.img : undefined,
      /* bilingual book (.2books) */
      bi: m.bi && typeof m.bi === 'object' ? { lang: cleanText(String(m.bi.lang || ''), 5), title: cleanText(String(m.bi.title || ''), 200), author: cleanText(String(m.bi.author || ''), 120) } : undefined, desc: isStr(m.desc) ? cleanText(m.desc, 2000) : undefined };
    try {
      for (let i = 0; i < bk.chunks.length; i++) {
        const ch = bk.chunks[i], tr = Array.isArray(ch?.tr) ? ch.tr.filter(x => Array.isArray(x) && Number.isInteger(x[0]) && x[0] >= 0 && isStr(x[1])).slice(0, 5000).map(x => [x[0], cleanText(x[1], 200000)]) : [];
        await IDB.put('chunks', meta.id + '_' + i, tr.length ? { t: cleanText(isStr(ch) ? ch : ch?.t, 200000), tr } : { t: cleanText(isStr(ch) ? ch : ch?.t, 200000) });
      }
      await IDB.put('books', meta.id, meta);
    } catch (e) { saveFail(e); break; }
    books.push(meta); nbk++;
  }
  /* reading progress for books already here */
  for (const pr of Array.isArray(data.prog) ? data.prog.slice(0, LIM.books * 5) : []) {
    const b = books.find(x => bookKey(x) === pr?.key);
    if (b && (+pr.at || 0) > (b.at || 0) && pr.pos) { b.pos = { c: +pr.pos.c || 0, p: +pr.pos.p || 0 }; b.pct = +pr.pct || 0; b.at = +pr.at; IDB.put('books', b.id, clone(b)).catch(() => {}); }
  }
  indexKnown(); renderLib(); renderCards(); renderBadge(); renderBackup(); checkAch();
  toast(t('bkDone', nc, nbk));
}

/* ---- achievement pictures: small drawings, 64×64 ---- */
const INK = '#2b2622';
const PICS = {
  b1: `<rect x="10" y="44" width="44" height="6" rx="3" fill="#e0592e" stroke="${INK}" stroke-width="2.5"/><circle cx="18" cy="54" r="4" fill="#ffe14d" stroke="${INK}" stroke-width="2.5"/><circle cx="46" cy="54" r="4" fill="#ffe14d" stroke="${INK}" stroke-width="2.5"/><g transform="rotate(-8 32 30)"><rect x="18" y="18" width="28" height="22" rx="3" fill="#2f6fd6" stroke="${INK}" stroke-width="2.5"/><path d="M22 18v22" stroke="${INK}" stroke-width="2.5"/><path d="M27 26h14M27 31h10" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></g><path d="M6 36h6M4 42h6" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`,
  b10: `<rect x="14" y="30" width="36" height="26" rx="3" fill="#c0392b" stroke="${INK}" stroke-width="2.5"/><path d="M20 30v26" stroke="${INK}" stroke-width="2.5"/><path d="M32 8 6 18l26 10 26-10z" fill="#33363d" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 22v7c4 4 28 4 32 0v-7" fill="#33363d" stroke="${INK}" stroke-width="2.5"/><path d="M52 20v12" stroke="#ffcc33" stroke-width="2.5"/><circle cx="52" cy="34" r="3" fill="#ffcc33"/>`,
  b25: `<rect x="8" y="14" width="48" height="36" rx="5" fill="#f4ead3" stroke="${INK}" stroke-width="2.5"/><path d="M14 24h20M14 31h24M14 38h16" stroke="#9b8d6e" stroke-width="2.5" stroke-linecap="round"/><circle cx="45" cy="38" r="8" fill="none" stroke="#c0392b" stroke-width="2.5"/><path d="M41 38l3 3 5-6" stroke="#c0392b" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="8" y="14" width="48" height="6" rx="3" fill="#2f6fd6"/>`,
  b50: `<rect x="16" y="8" width="32" height="36" rx="3" fill="#1d8a57" stroke="${INK}" stroke-width="2.5"/><path d="M22 8v36" stroke="${INK}" stroke-width="2.5"/><circle cx="31" cy="22" r="2.5" fill="#fff"/><circle cx="41" cy="22" r="2.5" fill="#fff"/><path d="M30 30q6 5 12 0" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M26 44l-4 10M40 44l4 10" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M16 56h8M42 56h8" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  b100: `<rect x="12" y="8" width="40" height="48" rx="4" fill="#5b2a86" stroke="${INK}" stroke-width="2.5"/><path d="M18 8v48" stroke="${INK}" stroke-width="2.5"/><circle cx="40" cy="26" r="7" fill="#dfeffc" stroke="#e8b923" stroke-width="2.5"/><circle cx="27" cy="26" r="2.5" fill="#fff"/><path d="M46 31q4 8 0 16" stroke="#e8b923" stroke-width="1.8" fill="none"/><path d="M22 40q5-6 11-1q6-5 11 1q-5 3-11 0q-6 3-11 0z" fill="#f4ead3" stroke="${INK}" stroke-width="1.5"/>`,
  b250: `<rect x="8" y="34" width="48" height="22" rx="3" fill="#b5462a" stroke="${INK}" stroke-width="2.5"/><path d="M8 42h48" stroke="#f4ead3" stroke-width="2"/><path d="M22 36q0-20 14-22q12 0 12 12" stroke="#69b34c" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="44" cy="22" r="4" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="52" cy="22" r="4" fill="none" stroke="${INK}" stroke-width="2"/><path d="M48 22h0" stroke="${INK}" stroke-width="2"/><circle cx="44" cy="22" r="1.4" fill="${INK}"/><circle cx="52" cy="22" r="1.4" fill="${INK}"/>`,
  w100: `<path d="M8 14h48a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4H26l-10 10v-10H8a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="20" cy="29" r="3.5" fill="#2f6fd6"/><circle cx="32" cy="29" r="3.5" fill="#2f6fd6"/><path d="M42 24q6 0 6 4t-5 4v3" stroke="#e0592e" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="43" cy="39" r="1.8" fill="#e0592e"/>`,
  w1000: `<ellipse cx="28" cy="40" rx="22" ry="14" fill="#e4a853" stroke="${INK}" stroke-width="2.5"/><path d="M14 36q6-6 12 0M26 33q6-6 12 0" stroke="#a8692b" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M42 8h16v14l-8 6-8-6z" fill="#fff" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M46 14h8M46 18h6" stroke="#c0392b" stroke-width="2" stroke-linecap="round"/><path d="M50 28v6" stroke="${INK}" stroke-width="1.5"/>`,
  w5000: `<path d="M8 34q2-16 16-14l-2 8q-8-2-14 6z" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M56 34q-2-16-16-14l2 8q8-2 14 6z" fill="#3b3b44" stroke="${INK}" stroke-width="2"/><rect x="20" y="22" width="24" height="30" rx="3" fill="#7b4fd8" stroke="${INK}" stroke-width="2.5"/><path d="M25 22v30" stroke="${INK}" stroke-width="2.5"/><path d="M22 22l-3-9 7 6M42 22l3-9-7 6" fill="#d63a2f" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="32" cy="9" rx="9" ry="3" fill="none" stroke="#e8b923" stroke-width="2.5"/>`,
  s3: `<path d="M12 56L44 14" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"/><circle cx="46" cy="18" r="12" fill="#d63a2f" stroke="${INK}" stroke-width="2.5"/><circle cx="41" cy="14" r="2" fill="#fff"/><circle cx="50" cy="20" r="2" fill="#fff"/><circle cx="44" cy="24" r="2" fill="#fff"/><path d="M38 10q8-4 14 2" stroke="${INK}" stroke-width="2.5" fill="none"/>`,
  s7: `<rect x="6" y="14" width="52" height="36" rx="5" fill="#fff4cf" stroke="${INK}" stroke-width="2.5"/><g fill="#2f6fd6" stroke="${INK}" stroke-width="1.6"><circle cx="16" cy="26" r="5"/><circle cx="28" cy="26" r="5"/><circle cx="40" cy="26" r="5"/><circle cx="52" cy="26" r="5" fill="#fff4cf"/><circle cx="16" cy="40" r="5"/><circle cx="28" cy="40" r="5"/><circle cx="40" cy="40" r="5"/></g><path d="M49 37l3 3 6-7" stroke="#1d8a57" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  s30: `<path d="M8 30L32 10l24 20" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 28v26h40V28" fill="#f2c27b" stroke="${INK}" stroke-width="2.5"/><path d="M8 30L32 10l24 20z" fill="#c0392b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><rect x="18" y="34" width="16" height="12" fill="#fff8d6" stroke="${INK}" stroke-width="2"/><path d="M21 36v8M25 37v7M29 35v9" stroke="#2f6fd6" stroke-width="2.5"/><rect x="40" y="38" width="8" height="16" fill="#8a5a2b" stroke="${INK}" stroke-width="2"/>`,
  q1: `<circle cx="50" cy="15" r="9" fill="#ffe14d" stroke="${INK}" stroke-width="2"/><path d="M12 58V46q0-10 8-15l4-9-2-9 6 6 4-3 9-6 3 3-6 6q4 7 0 15q6 8 6 26z" fill="#6b7280" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 58q-6-2-6-10q4 4 8 4" fill="#6b7280" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="31" cy="22" r="1.8" fill="#fff"/><path d="M38 33q-4 4-10 4" stroke="${INK}" stroke-width="2" fill="none"/>`,
  q10: `<rect x="18" y="4" width="28" height="56" rx="6" fill="#4a90c2" stroke="${INK}" stroke-width="2.5"/><rect x="22" y="10" width="20" height="18" rx="2" fill="#bfe6a0" stroke="${INK}" stroke-width="1.8"/><text x="32" y="25" font-size="14" font-family="Georgia,serif" text-anchor="middle" fill="${INK}">❝</text><path d="M18 32h28" stroke="${INK}" stroke-width="2"/><g fill="${INK}"><circle cx="26" cy="40" r="1.6"/><circle cx="32" cy="40" r="1.6"/><circle cx="38" cy="40" r="1.6"/><circle cx="26" cy="46" r="1.6"/><circle cx="32" cy="46" r="1.6"/><circle cx="38" cy="46" r="1.6"/><circle cx="26" cy="52" r="1.6"/><circle cx="32" cy="52" r="1.6"/><circle cx="38" cy="52" r="1.6"/></g>`,
  q50: `<path d="M14 26h28q8 0 10 6H14z" fill="#2b2b33" stroke="${INK}" stroke-width="2"/><path d="M16 26q2-14 16-14t14 14" fill="#2b2b33" stroke="${INK}" stroke-width="2"/><text x="32" y="58" font-size="34" font-weight="700" font-family="Georgia,serif" text-anchor="middle" fill="#e0592e">❝❞</text>`,
  q100: `<path d="M12 22l20-14 20 14z" fill="#d63a2f" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="30" r="10" fill="#f2c9a0" stroke="${INK}" stroke-width="2.5"/><path d="M27 29h3M34 29h3" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M24 34q8 30 16 0q-8 4-16 0z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
  card1: `<path d="M6 30q14-10 26-2q10-16 26-14q-10 6-14 16l8 14q-10-2-16-10q-12 8-30-4z" fill="#2f4fa8" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 30q10 6 18 2" stroke="#fff" stroke-width="2.5" fill="none"/><circle cx="48" cy="18" r="1.8" fill="#fff"/>`,
  rev1000: `<path d="M48 22A18 18 0 0 0 16 26" stroke="#2f6fd6" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M48 10v12H36" stroke="#2f6fd6" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 42a18 18 0 0 0 32-4" stroke="#1d8a57" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M16 54V42h12" stroke="#1d8a57" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  owl: `<circle cx="50" cy="12" r="6" fill="#ffe14d"/><path d="M14 20l6 8h24l6-8v30q-18 12-36 0z" fill="#8a5a2b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="24" cy="34" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="40" cy="34" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="24" cy="34" r="3" fill="${INK}"/><circle cx="40" cy="34" r="3" fill="${INK}"/><path d="M29 42l3 4 3-4z" fill="#e8b923"/>`,
  lark: `<path d="M4 50h56" stroke="${INK}" stroke-width="2.5"/><path d="M14 50a18 18 0 0 1 36 0" fill="#ffb347" stroke="${INK}" stroke-width="2.5"/><path d="M32 22v-8M14 28l-6-5M50 28l6-5" stroke="#e8902b" stroke-width="3" stroke-linecap="round"/><path d="M22 26q6-6 10 0q4-6 10 0" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  binge: `<rect x="10" y="44" width="40" height="10" rx="2" fill="#2f6fd6" stroke="${INK}" stroke-width="2.2"/><rect x="14" y="34" width="36" height="10" rx="2" fill="#e0592e" stroke="${INK}" stroke-width="2.2"/><rect x="8" y="24" width="38" height="10" rx="2" fill="#1d8a57" stroke="${INK}" stroke-width="2.2"/><rect x="16" y="14" width="30" height="10" rx="2" fill="#e8b923" stroke="${INK}" stroke-width="2.2"/><path d="M52 16q4 4 0 8M57 12q6 8 0 16" stroke="#c0392b" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  brain: `<path d="M32 14q-12-6-18 4q-8 4-4 14q-2 10 8 12q4 8 14 4q10 4 14-4q10-2 8-12q4-10-4-14q-6-10-18-4z" fill="#f49ac1" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M32 14v34M22 24q4 4 0 8M42 24q-4 4 0 8M24 40q4-2 8 0M40 40q-4-2-8 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M6 8l5 5M58 8l-5 5M32 2v6M4 30h4M56 30h4" stroke="#7b4fd8" stroke-width="3" stroke-linecap="round"/>`,
  own: `<path d="M24 10h16l-2 6H26z" fill="#c9a24a" stroke="${INK}" stroke-width="2"/><path d="M18 18h28q4 16-2 26H20q-6-10-2-26z" fill="#e8b923" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M46 30h8v6h-6" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="M14 26q-6 4 0 10" stroke="${INK}" stroke-width="2.5" fill="none"/><path d="M22 44l-4 10h28l-4-10" fill="#c9a24a" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="30" r="4" fill="#fff4cf" stroke="${INK}" stroke-width="1.5"/>`,
  backup: `<path d="M12 34q20-34 40 0z" fill="#c9ced6" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 26l6 4M26 18l4 8M38 18l-3 8M48 26l-6 4" stroke="#fff" stroke-width="2"/><circle cx="32" cy="46" r="12" fill="#f2c9a0" stroke="${INK}" stroke-width="2.5"/><circle cx="27" cy="44" r="2" fill="${INK}"/><circle cx="37" cy="44" r="2" fill="${INK}"/><path d="M28 52q4-2 8 0" stroke="${INK}" stroke-width="2" fill="none"/>`,
  ai: `<circle cx="16" cy="40" r="7" fill="#f2c9a0" stroke="${INK}" stroke-width="2"/><circle cx="32" cy="38" r="7" fill="#e4a873" stroke="${INK}" stroke-width="2"/><circle cx="48" cy="40" r="7" fill="#f2c9a0" stroke="${INK}" stroke-width="2"/><path d="M6 58q10-12 20 0M22 58q10-14 20 0M38 58q10-12 20 0" fill="#2f6fd6" stroke="${INK}" stroke-width="2"/><path d="M27 10q5-6 10 0t-5 8v3" stroke="#e0592e" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="32" cy="26" r="1.8" fill="#e0592e"/>`,
  fish: `<path d="M10 34q14-16 34 0q-20 16-34 0z" fill="#ff8c2b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M44 34l12-10v20z" fill="#ff8c2b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="20" cy="31" r="2.5" fill="${INK}"/><circle cx="14" cy="16" r="3" fill="none" stroke="#4a90c2" stroke-width="2"/><circle cx="20" cy="8" r="2" fill="none" stroke="#4a90c2" stroke-width="2"/><text x="40" y="18" font-size="12" font-weight="700" font-family="sans-serif" fill="#4a90c2">?</text>`,
  prod: `<rect x="12" y="24" width="40" height="30" rx="4" fill="#8a5a2b" stroke="${INK}" stroke-width="2.5"/><path d="M24 24v-6h16v6" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="M12 36h40" stroke="${INK}" stroke-width="2"/><rect x="28" y="32" width="8" height="8" rx="1" fill="#e8b923" stroke="${INK}" stroke-width="1.5"/><circle cx="46" cy="12" r="6" fill="#d63a2f"/><path d="M43 12h6M46 9v6" stroke="#fff" stroke-width="2"/>`,
  dog: `<path d="M18 22q14-12 28 0v18q-14 14-28 0z" fill="#d9a066" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 22q-10 0-10 14q6 2 10-4z" fill="#8a5a2b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M46 22q10 0 10 14q-6 2-10-4z" fill="#8a5a2b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="26" cy="30" r="2.5" fill="${INK}"/><circle cx="38" cy="30" r="2.5" fill="${INK}"/><ellipse cx="32" cy="38" rx="4" ry="3" fill="${INK}"/><path d="M32 41v3q-3 4-6 1M32 44q3 4 6 1" stroke="${INK}" stroke-width="2" fill="none"/><path d="M30 47q2 6 4 0" fill="#e86a8a"/>`
};
const picSvg = id => `<svg viewBox="0 0 64 64" aria-hidden="true">${PICS[id] || ''}</svg>`;
let flameN = 0;
const FLAME = () => { const id = 'fl' + (++flameN); return `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e2452b"/><stop offset="1" stop-color="#ffc233"/></linearGradient></defs><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z" fill="url(#${id})"/></svg>`; };

export function init() {
$('#bkMake').addEventListener('click', async () => {
  const btn = $('#bkMake');
  if (!BK.file) {                       // step 1: build the file (reading books takes a moment)
    btn.disabled = true; btn.textContent = t('bkPreparing');
    try { BK.file = await buildBackup(); } catch (e) { console.warn(e); btn.disabled = false; btn.textContent = t('bkMake'); toast(t('bkFail')); return; }
    btn.disabled = false; btn.textContent = t('bkSaveFile') + ' · ' + (BK.file.size / 1048576).toFixed(1) + ' MB';
    toast(t('bkReady', (BK.file.size / 1048576).toFixed(1)));
    return;
  }
  if (await giveFile(BK.file)) backupSaved();   // step 2: hand it over, straight from this tap
});
$('#bkBooks').addEventListener('change', () => { BK.file = null; $('#bkMake').textContent = t('bkMake'); });
$('#bkGo').addEventListener('click', () => { show('set'); setTimeout(() => $('#backup').scrollIntoView({ behavior: 'smooth', block: 'center' }), 100); });
$('#bkFile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  if (f.size > LIM.fileBackup) { toast(t('bkBad')); return; }
  let data;
  try { data = JSON.parse(await f.text()); } catch { toast(t('bkBad')); return; }
  if (data?.app !== 'dogear' || !Array.isArray(data.cards)) { toast(t('bkBad')); return; }
  const nb = Array.isArray(data.books) ? data.books.length : 0;
  confirmSheet(t('bkAsk', fmtDate(+data.at || Date.now()), data.cards.length, nb), t('bkRestore'), () => restoreBackup(data));
});
}

export { BK, fmtDate, renderBackup, buildBackup, backupSaved, giveFile, isStr, restoreBackup, INK, PICS, picSvg, flameN, FLAME };
