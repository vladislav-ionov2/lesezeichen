/* Dogear · reader.js — the reader: pages, scrolling, tapping words, the word card */
import { $, $$, WRE, clone, h, nn } from './util.js?v=28';
import { LNAME, S, TLNAME, t } from './strings.js?v=28';
import { IDB, Store } from './store.js?v=28';
import { DSTATE, FORMS, dictLookup, dictReady, headWithArt, lemmas, lvlPill, normQ, posName } from './dict.js?v=28';
import { ai, askJSON, askText, pTr, pWord } from './ai.js?v=28';
import { speak, speakBtn } from './speech.js?v=28';
import { FONTS } from './fonts.js?v=28';
import { AA_EXTRA, closeSheet, conceal, errView, openSheet, reduced, relayout, reveal, saveSettings, spinner, toast, typeRows } from './ui.js?v=28';
import { bookKey, books, cards, known, moveBook, renderLib, shelves } from './library.js?v=28';
import { cardSheet } from './cards.js?v=28';
import { markQuotes, saveQuote, selAt } from './quotes.js?v=28';
import { ST, bumpAI, bumpLook, checkAch, dayKey } from './achievements.js?v=28';
import { chunkBase, migrateBook, noteFinish, paraOffsets, resetView } from './readcredit.js?v=28';
import { flag, logAdd } from './stats.js?v=28';
import { parIdle, parSoon, parallel, topWord } from './parallel.js?v=28';
import { chapTrack } from './goals.js?v=28';

/* ============ reader ============ */
const R = { book: null, c: 0, p: 0, paras: [], saveT: 0 };
const WORD_TAP = { fn: null };   // set by peek.js: a quick look before the full card
let scroller, page;
async function openBook(id, at) {
  const b = books.find(x => x.id === id); if (!b) return;
  { const st = ST(), k = dayKey(); if (!st.opened || st.opened.d !== k) st.opened = { d: k, ids: [] }; if (!st.opened.ids.includes(id)) st.opened.ids.push(id); if (st.opened.ids.length >= 3) flag('caesar'); else saveSettings(); }
  R.book = b; $('#rTitle').textContent = b.title;
  if ((!b.shelf || b.shelf === 'want') && shelves().some(x => x.id === 'reading')) b.shelf = 'reading';
  reveal($('#reader'), 'enter'); document.body.style.overflow = 'hidden';
  try { const p = await Store.get('prog', bookKey(b)); if (p?.pos && (p.at || 0) > (b.at || 0)) Object.assign(b, { pos: p.pos, pct: p.pct, at: p.at }); } catch {}
  await ensureLens(b);
  if (!(b.rc >= 1)) { const d = await IDB.get('chunks', b.id + '_' + (b.pos?.c || 0)).catch(() => null); if (migrateBook(b, d?.t)) IDB.put('books', b.id, clone(b)).catch(() => {}); }
  await loadChunk(at ? at.c : b.pos?.c || 0, at ? at.p : b.pos?.p || 0);
  b.opened = Date.now(); savePos(true);
}
/* the book's own translation: the button in the top bar shows its language and whether it is on */
function drawBi() {
  const b = $('#rBi'); if (!b) return;
  b.hidden = !R.book?.bi;
  if (!R.book?.bi) return;
  const on = S.biView !== 'off', lang = (R.book.bi.lang || '').toUpperCase() || '⇄';
  b.textContent = lang; b.classList.toggle('on', on);
  b.title = b.ariaLabel = t('biL', lang) + ': ' + t(on ? 'biPar' : 'biOff');
}
function setBi(v) {
  S.biView = v; saveSettings(); drawBi();
  if (R.book) { const p = R.p; loadChunk(R.c, p); }
  toast(t('biL', (R.book?.bi?.lang || '').toUpperCase()) + ': ' + t(v === 'off' ? 'biOff' : 'biPar'));
}
function lvlOf(w) { return known.get(w.toLowerCase()) || 0; }
function tokenize(text, el) {
  let last = 0;
  for (const m of text.matchAll(WRE)) {
    if (m.index > last) el.append(text.slice(last, m.index));
    const sp = document.createElement('span');
    const l = lvlOf(m[0]); sp.className = l ? 'w l' + l : 'w';
    sp.textContent = m[0]; el.append(sp);
    last = m.index + m[0].length;
  }
  if (last < text.length) el.append(text.slice(last));
}
async function loadChunk(c, p = 0) {
  closeSheet();
  page.replaceChildren(spinner(t('loadingBook')));
  /* a piece of the book that does not come at once (storage still busy, connection being reopened) is asked for
     again a few times before an error is shown; the error has a button to try again */
  let d = null;
  const bk0 = R.book;
  for (const wait of [0, 250, 700, 1500]) {
    if (wait) await new Promise(r => setTimeout(r, wait));
    if (R.book !== bk0) return;
    try { d = await IDB.get('chunks', R.book.id + '_' + c); } catch {}
    if (d?.t != null) break;
  }
  if (!d) { page.replaceChildren(h('div', { class: 'chunkerr' }, [h('p', { class: 'err', text: t('chunkErr') }), h('button', { class: 'btn primary', type: 'button', text: t('retry'), onclick: () => loadChunk(c, p) })])); return; }
  R.c = c; R.base = chunkBase(R.book, c); R.paraOff = paraOffsets(d.t); resetView();
  page.classList.toggle('verse', !!R.book.verse);
  const frag = document.createDocumentFragment();
  if (c > 0) frag.append(h('div', { class: 'pnav' }, h('button', { class: 'btn', text: '↑ ' + t('prev'), onclick: () => loadChunk(c - 1, 1e9) })));
  /* a bilingual book (.2books): its own translation follows each page of the original, unless switched off */
  const biTr = R.book.bi && S.biView !== 'off' && Array.isArray(d.tr) ? new Map(d.tr.filter(x => Array.isArray(x) && typeof x[1] === 'string').map(x => [x[0], x[1]])) : null;
  R.paras = d.t.split('\n').map((s, i) => {
    const isH = s[0] === '#';
    const el = document.createElement(isH ? 'h2' : 'p'); el.dataset.n = i;
    tokenize(isH ? s.slice(1) : s, el); frag.append(el);
    if (biTr?.has(i)) frag.append(h('div', { class: 'bitr', lang: R.book.bi.lang || undefined, text: biTr.get(i) }));
    return el;
  });
  const bk = R.book;
  frag.append(c < R.book.n - 1
    ? h('div', { class: 'pnav' }, h('button', { class: 'btn primary big', text: t('next') + ' →', onclick: () => loadChunk(c + 1, 0) }))
    : h('div', { class: 'fin' }, [h('p', { text: '— ' + t('endBook') + ' —' }), bk.shelf !== 'done' && shelves().some(x => x.id === 'done')
      ? h('button', { class: 'btn primary', type: 'button', text: '✓ ' + t('toDone'), onclick: async ev => { ev.currentTarget.remove(); await moveBook(bk, 'done'); if (!noteFinish(bk)) toast(t('movedDone')); } }) : null]));
  page.replaceChildren(frag);
  markQuotes();
  if (S.par === 'para' && !(R.book.bi && S.biView !== 'off')) parallel(c);   // the book's own translation replaces the AI one
  parIdle(); drawBi();
  const target = R.paras[Math.min(p, R.paras.length - 1)];
  if (P.on) { await nextFrame(); layoutPages(); goPage(p === 'last' ? P.n - 1 : pageOfPara(Math.min(p, R.paras.length - 1)), false); return; }
  requestAnimationFrame(() => { scroller.scrollTop = p > 0 && target ? target.offsetTop - 16 : 0; trackPos(); });
}

/* ============ page mode: the chapter is laid out in CSS columns, one column per page ============ */
const MODE_KEY = { auto: 'modeAuto', pages: 'modePages', scroll: 'modeScroll' };
const P = { on: false, hy: false, i: 0, n: 1, w: 0, starts: [], drag: null, lastWheel: 0 };
let clip;
const nextFrame = () => new Promise(r => requestAnimationFrame(() => r()));
function setMode() {
  if (!['auto', 'pages', 'scroll'].includes(S.mode)) S.mode = S.pages === false ? 'scroll' : 'auto';
  P.on = S.mode !== 'scroll'; P.hy = S.mode === 'auto';
  $('#rMode').title = $('#rMode').ariaLabel = t('modeL') + ': ' + t(MODE_KEY[S.mode]);
  $('#rMode').dataset.mode = S.mode;
  $('#reader').classList.toggle('paged', P.on);
  $('#reader').classList.toggle('hybrid', P.hy);
  clip.scrollTop = 0; drawLock();
  if (!P.on) { page.style.transform = ''; page.style.transition = ''; }
  if (R.book && !$('#reader').hidden) loadChunk(R.c, R.p);
}
const padR = () => parseFloat(getComputedStyle(clip).paddingRight) || 0;   // the room that hides iPhone's scroll bar
function layoutPages() {
  const W = clip.clientWidth - padR();
  /* wide mode on a big screen: one page across the whole window; with "spread" two columns side by side, like an open book */
  const two = S.wide && S.spread && W >= 900;
  /* auto mode: a page is a few screens tall and scrolls; with two columns a page must fit the screen, or the reader would scroll down the left column and back up for the right one */
  const H = Math.round(clip.clientHeight * (P.hy && !two ? (+S.autoLen || 3) : 1));
  /* side margins: the arrows need a little room; on a narrow screen the text column keeps at least 240 px */
  const G = Math.round(Math.min(Math.max(S.arrows ? 28 : 0, +S.mx || 0, two ? 36 : 0), Math.max(8, ((two ? W / 2 : W) - 240) / 2)));
  page.style.setProperty('--pw', (two ? W / 2 - 2 * G : W - 2 * G) + 'px'); page.style.setProperty('--gap', (2 * G) + 'px');
  page.style.setProperty('--ph', H + 'px'); page.style.setProperty('--g', G + 'px');
  P.w = W;
  page.style.transition = 'none'; page.style.transform = 'none';
  const left = page.getBoundingClientRect().left;
  const at = el => { const r = el.getClientRects()[0]; return r ? Math.max(0, Math.floor((r.left - left + 2) / W)) : 0; };
  P.starts = R.paras.map(at);
  let last = page.lastElementChild;
  while (last && !last.getClientRects().length) last = last.previousElementSibling;
  const rs = last ? last.getClientRects() : [];
  const byRect = rs.length ? Math.floor((rs[rs.length - 1].left - left + 2) / W) + 1 : 1;
  P.n = Math.max(1, byRect, Math.round(page.scrollWidth / W));
  notePages();
}
/* iPhone keeps scrolling by inertia after a flick; switch scrolling off for a moment so the new page really starts at the top */
function settleScroll(toBottom) {
  const put = () => { clip.scrollTop = toBottom ? clip.scrollHeight : 0; };
  clip.style.overflowY = 'hidden'; put();
  requestAnimationFrame(() => { put(); clip.style.overflowY = ''; put(); });
  P.settleUntil = Date.now() + 450;
  for (const ms of [80, 200, 400]) setTimeout(() => { if (!P.touching && Date.now() <= P.settleUntil + 20) put(); }, ms);
}
function pageOfPara(i) { return P.starts[Math.max(0, i)] || 0; }
/* the paragraph at the top of page pg: the first one that starts there, or the one carried over from the page before */
function paraOfPage(pg) {
  let lo = 0, hi = P.starts.length - 1, r = P.starts.length;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (P.starts[m] >= pg) { r = m; hi = m - 1; } else lo = m + 1; }
  if (r < P.starts.length && P.starts[r] === pg) return r;
  return Math.max(0, r - 1);
}
function goPage(i, animate = true, toBottom = false) {
  if (i < 0) { if (R.c > 0) { P.toBottom = toBottom; loadChunk(R.c - 1, 'last'); } else goPage(0); return; }
  if (i >= P.n) { if (R.c < R.book.n - 1) loadChunk(R.c + 1, 0); else goPage(P.n - 1); return; }
  if (i !== P.i) { parIdle(); if (animate) document.dispatchEvent(new CustomEvent('dg:turn', { detail: { dir: i > P.i ? 1 : -1 } })); }   // the strip on top goes away; the page edge casts a shadow
  P.i = i;
  page.style.transition = animate && !reduced() ? 'transform .42s cubic-bezier(.22,.8,.25,1)' : 'none';
  page.style.transform = `translateX(${-i * P.w}px)`;
  if (P.hy) { const tb = toBottom || P.toBottom; P.toBottom = false; settleScroll(tb); }
  R.p = paraOfPage(i);
  pageInfo(); if (S.par === 'para') parSoon();
  clearTimeout(R.saveT); R.saveT = setTimeout(savePos, 1500);
}
/* pages, reading time and finished chapters are counted in readcredit.js, by time on screen, once per piece of text */
function chapterNow() {
  let name = '';
  for (const e of R.book?.toc || []) { if (e.c < R.c || (e.c === R.c && e.p <= R.p)) name = e.t; else break; }
  return name;
}
/* page numbers for the whole book. Pieces already laid out with the current settings and screen use their
   real page count; the others are estimated from the average text per page seen so far. So numbers stay
   steady while reading, and a jump lands exactly on the page asked for. */
const layoutKey = () => [S.size, S.lh, S.mx, S.pi, S.ps, S.rf, S.just, S.wide, S.spread, S.arrows, S.mode, S.autoLen, clip.clientWidth, clip.clientHeight].join('|');
function notePages() {
  const b = R.book; if (!b || !P.on) return;
  const k = layoutKey();
  if (!R.pages || R.pages.book !== b.id || R.pages.key !== k) R.pages = b.pgc?.key === k ? { book: b.id, key: k, n: { ...b.pgc.n } } : { book: b.id, key: k, n: {} };
  R.pages.n[R.c] = P.n;
  b.pgc = { key: k, n: R.pages.n };   // kept with the book, so page numbers stay the same after a reload
}
function pageModel() {
  const b = R.book; if (!b) return null;
  const lens = b.lens || [], tot = lens.reduce((a, x) => a + x, 0);
  const known = R.pages && R.pages.book === b.id && R.pages.key === layoutKey() ? R.pages.n : { [R.c]: P.n };
  let kc = 0, kp = 0;
  for (const [c, n] of Object.entries(known)) { kc += lens[c] || 0; kp += n; }
  const cpp = Math.max(1, kp ? kc / kp : (lens[R.c] || 1) / Math.max(1, P.n));
  const pagesOf = c => known[c] ?? Math.max(1, Math.round((lens[c] || 0) / cpp));
  const starts = []; let s = 0;
  for (let c = 0; c < lens.length; c++) { starts.push(s); s += pagesOf(c); }
  const cur = (starts[R.c] || 0) + P.i + 1, all = Math.max(cur, s);
  return { cpp, cur, all, tot, starts, pagesOf };
}
function pageInfo() {
  const b = R.book; if (!b) return;
  const { cur, all, tot } = pageModel();
  const pct = Math.min(100, (R.c + (P.i + 1) / P.n) / b.n * 100);
  $('#rProg').style.width = pct + '%';
  $('#rPct').textContent = [Math.round(pct) + '%', chapTrack()].filter(Boolean).join(' — ');
  $('#pageNo').textContent = tot ? t('pageOf', cur, all) : `${P.i + 1} / ${P.n}`;
  document.dispatchEvent(new CustomEvent('dg:pos', { detail: { pct } }));   // the footer follows the position
}
/* lengths of the book's pieces and where each chapter starts in the whole text (for page numbers, the go-to-page slider and finished chapters) */
async function ensureLens(b) {
  const toc = b.toc || [];
  if (b.lens?.length === b.n && b.tocOff?.length === toc.length) return;
  const lens = [], offs = [];
  for (let i = 0; i < b.n; i++) { const d = await IDB.get('chunks', b.id + '_' + i).catch(() => null); lens.push(d?.t?.length || 0); offs.push(paraOffsets(d?.t || '')); }
  b.lens = lens;
  b.tocOff = toc.map(e => chunkBase(b, e.c) + ((offs[e.c] || [])[Math.max(0, e.p)] || 0));
  IDB.put('books', b.id, clone(b)).catch(() => {});
}
/* text is being selected (a long press, or the handles of a selection): fingers then move the selection, not the page */
const selecting = () => { try { const s = getSelection(); return !!(s && !s.isCollapsed && s.rangeCount && page.contains(s.getRangeAt(0).commonAncestorContainer)); } catch { return false; } };
const HOLD_MS = 350;   // a finger held this long without moving starts a selection, not a swipe
const endDrag = (e) => {
  const d = P.drag; P.drag = null; if (!d || !d.moving) return;
  P.suppressClick = true; setTimeout(() => P.suppressClick = false, 50);
  /* the system took the touch over (it started selecting text): put the page back, never turn it */
  if (e?.type === 'pointercancel' || selecting()) { goPage(P.i); return; }
  const fast = Math.abs(d.dx) / Math.max(1, Date.now() - d.t) > .45;
  if (Math.abs(d.dx) > P.w * .18 || (fast && Math.abs(d.dx) > 24)) goPage(P.i + (d.dx < 0 ? 1 : -1)); else goPage(P.i);
};
function drawLock() { const b = $('#autoLock'); b.classList.toggle('open', !!S.autoTurn); b.title = b.ariaLabel = t(S.autoTurn ? 'lockOpen' : 'lockShut'); }
let resizeT;
function trackPos() {
  if (S.par === 'para') parSoon();
  const top = scroller.scrollTop + 40, ps = R.paras; if (!ps.length || !R.book) return;
  let lo = 0, hi = ps.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (ps[m].offsetTop + ps[m].offsetHeight < top) lo = m + 1; else hi = m; }
  R.p = lo;
  const pct = Math.min(100, (R.c + lo / ps.length) / R.book.n * 100);
  $('#rProg').style.width = pct + '%';
  $('#rPct').textContent = [Math.round(pct) + '%', chapTrack()].filter(Boolean).join(' — ');
  document.dispatchEvent(new CustomEvent('dg:pos', { detail: { pct } }));
  clearTimeout(R.saveT); R.saveT = setTimeout(savePos, 2500);
}
let scrollRaf = 0;
function savePos(force) {
  const b = R.book; if (!b) return;
  const pct = Math.min(100, (R.c + R.p / Math.max(1, R.paras.length)) / b.n * 100);
  if (!force && b.pos?.c === R.c && b.pos?.p === R.p) return;
  b.pos = { c: R.c, p: R.p }; b.pct = pct; b.at = Date.now();
  IDB.put('books', b.id, clone(b)).catch(() => {});
  Store.put('prog', bookKey(b), { pos: b.pos, pct, at: b.at }).catch(() => {});
}
function segOf(list, cur, set) {
  return h('div', { class: 'seg' }, list.map(([v, label]) => h('button', { class: cur() === v ? 'on' : '', text: label, onclick: ev => {
    set(v); saveSettings(); $$('button', ev.target.parentNode).forEach(x => x.classList.toggle('on', x === ev.target)); } })));
}

const SENT_RE = /[^.!?…]+(?:[.!?…]+["»«“”'’)]*|$)\s*/g;
function sentenceAt(el, w) {
  const text = el.textContent;
  let off = 0;
  try { const r = document.createRange(); r.setStart(el, 0); r.setEnd(w, 0); off = r.toString().length; } catch {}
  SENT_RE.lastIndex = 0; let m;
  while ((m = SENT_RE.exec(text))) { if (off >= m.index && off < m.index + m[0].length) return m[0].trim(); if (!m[0]) break; }
  return text.trim().slice(0, 600);
}
function openWord(w) {
  if (S.say) speak(w.textContent, true);
  $$('#page .w.on').forEach(x => x.classList.remove('on')); w.classList.add('on');
  wordSheet(w.textContent, sentenceAt(w.parentElement, w), R.book?.title || '');
  requestAnimationFrame(() => {
    const sh = $('#sheet').getBoundingClientRect(), r = w.getBoundingClientRect();
    if (r.bottom <= sh.top - 12) return;
    if (P.hy) clip.scrollBy({ top: r.bottom - sh.top + 60, behavior: 'smooth' });
    else if (P.on) clip.style.transform = `translateY(${-Math.min(r.top - 70, r.bottom - sh.top + 40)}px)`;
    else scroller.scrollBy({ top: r.bottom - sh.top + 60, behavior: 'smooth' });
  });
}
function wordSheet(word, sent, src) {
  const title = h('h3', { text: word }), orig = h('span', { class: 'orig' });
  const body = h('div', {});
  const aiBox = h('div', {});
  const addB = h('button', { class: 'btn primary', text: t('addCard') });
  const aiB = h('button', { class: 'btn', text: '✦ ' + t('askAI') });
  const sentB = h('button', { class: 'btn', text: t('trSent') });
  const sentBox = h('div', { class: 'sent', hidden: true });
  const moreBox = h('div', { class: 'morebox' });
  const askMore = (kind, btn) => {
    $$('.aimore .btn', btn.parentElement).forEach(x => x.classList.toggle('on', x === btn));
    const lemma = info.word || word;
    const prompt = kind === 'ety'
      ? `Explain the etymology of the English word "${lemma}" to a language learner, in ${LNAME()}: where it comes from (language and root), how its meaning developed, and 1–2 related English words; mention a related ${LNAME()} or German word if there is a real connection. 3–5 short sentences, plain text, no headings, no markdown.`
      : `Explain the grammar of this English sentence to a learner, in ${LNAME()}: "${sent}"
Focus on the word "${word}": its form, its role in the sentence, and why this form is used here (tense, construction, phrasal verb or idiom if any). Then break the sentence down briefly: subject, verb, objects, clauses. Up to 8 short lines, plain text, lines may start with "• ", no markdown.`;
    const tx = h('div', { class: 'moretext' });
    moreBox.replaceChildren(h('p', { class: 'src', text: '✦ ' + t(kind === 'ety' ? 'etyB' : 'gramB') }), tx);
    tx.replaceChildren(spinner(t('loading'))); bumpAI();
    askText(prompt, `${S.tl}|${kind}|${lemma}|${kind === 'ety' ? '' : sent}`, x => { tx.textContent = x; })
      .then(x => { tx.textContent = x; requestAnimationFrame(() => moreBox.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' })); })
      .catch(e => tx.replaceChildren(errView(e, () => askMore(kind, btn))));
  };
  const etyB = h('button', { class: 'btn', type: 'button', text: '✦ ' + t('etyB'), onclick: () => askMore('ety', etyB) });
  const gramB = h('button', { class: 'btn', type: 'button', text: '✦ ' + t('gramB'), onclick: () => askMore('gram', gramB) });
  const qSentB = h('button', { class: 'lnk', type: 'button', text: t('qSent'), onclick: () => { qSentB.disabled = true; saveQuote(sent); } });
  bumpLook(normQ(word));
  let info = { word, tr: '', pos: '', gram: '', sent, surface: word, src };
  const setAdd = () => {
    const has = cards.find(c => c.word.toLowerCase() === info.word.toLowerCase());
    addB.textContent = has ? '✓ ' + t('inCards') : t('addCard');
    addB.className = has ? 'btn' : 'btn primary';
    addB.onclick = () => cardSheet(has ? { ...info, card: has } : info);
  };
  openSheet([h('div', { class: 'wh' }, [h('div', {}, [title, orig]), speakBtn(() => info.word)]), body, aiBox,
    h('div', { class: 'acts' }, [addB, sent ? sentB : null, aiB]), sent && R.book ? qSentB : null, sentBox,
    h('div', { class: 'aimore' }, [etyB, sent ? gramB : null]), moreBox]);
  const showAI = (auto) => {
    aiB.hidden = true; bumpAI();
    aiBox.replaceChildren(spinner(t('loading')));
    askJSON(pWord(word, sent), `${S.tl}|w|${word}|${sent}`).then(r => {
      if (r.english === false && !r.translation) { aiBox.replaceChildren(h('p', { class: 'err', text: t('notFound') })); return; }
      const lemma = String(r.lemma || word);
      if (auto) { title.replaceChildren(...nn([lemma, lvlPill(lemma)])); if (lemma.toLowerCase() !== word.toLowerCase()) orig.textContent = word; }
      if (auto || !info.tr) info = { ...info, word: lemma, tr: r.translation || '', pos: r.pos || '', gram: r.gram || '' };
      aiBox.replaceChildren(...nn([
        auto ? null : h('p', { class: 'src', text: '✦ ' + t('aiLabel') }),
        auto || lemma !== info.word ? h('p', { class: 'gram', text: [auto ? r.pos : lemma, r.gram].filter(Boolean).join(' · ') }) : null,
        h('p', { class: 'trl', text: r.translation || '' }),
        r.alts?.length ? h('p', { class: 'alts', text: r.alts.join(', ') }) : null,
        r.note ? h('p', { class: 'tnote', text: r.note }) : null]));
      setAdd();
    }).catch(e => { aiB.hidden = false; aiBox.replaceChildren(errView(e, () => showAI(auto))); });
  };
  const fromDict = () => {
    const e = dictLookup(word, sent);
    if (!e) { missing(); return true; }
    const head = headWithArt(e);
    title.replaceChildren(...nn([head, e.ipa ? h('span', { class: 'ipa', text: ` [${e.ipa}]` }) : null, lvlPill(e.head)]));
    if (e.head.toLowerCase() !== normQ(word).toLowerCase()) orig.textContent = word;
    info = { ...info, word: head, tr: e.tr.split(/;\s*/)[0], pos: e.phrasal ? t('phrasal') : posName(e.pos), gram: e.gram };
    if (e.head.includes(' ')) { logAdd('phr', 1); checkAch(); }
    body.replaceChildren(...nn([
      h('p', { class: 'gram', text: [e.phrasal ? t('phrasal') : posName(e.pos), e.gram].filter(Boolean).join(' · ') }),
      e.note ? h('p', { class: 'tnote', text: e.note }) : null,
      e.lyOf ? h('p', { class: 'tnote', text: t('lyOf', e.lyOf) }) : null,
      e.formOf ? h('p', { class: 'tnote', text: t('formOf', e.formOf) }) : null,
      e.nessOf ? h('p', { class: 'tnote', text: t('nessOf', e.nessOf) }) : null,
      e.parts ? h('p', { class: 'tnote', text: t('compound', e.parts.join(' + ')) }) : null,
      h('p', { class: 'trl', text: e.tr.split(/;\s*/).slice(0, 5).join('; ') }),
      e.hint ? h('p', { class: 'alts' }, [h('b', { text: e.hint.head + ': ' }), e.hint.tr.split(/;\s*/).slice(0, 3).join('; ')]) : null,
      e.alone ? h('p', { class: 'alts' }, [h('b', { text: `${t('alone')}: ${e.alone.head} — ` }), e.alone.tr.split(/;\s*/).slice(0, 3).join('; ')]) : null,
      ...(e.more || []).slice(0, 2).map(m => h('p', { class: 'alts' }, [h('b', { text: posName(m[0]) + ': ' }), m[1].split(/;\s*/).slice(0, 3).join('; ') + (m[2] ? ` (${m[2]})` : '')])),
      e.lang !== S.tl ? h('p', { class: 'src', text: t('fbSrc', TLNAME[e.lang]) }) : null]));
    setAdd(); return true;
  };
  /* not in the dictionary: the AI if there is one, otherwise a free online translator, always in the chosen language */
  const missing = async () => {
    body.replaceChildren(spinner(t('loading')));
    let s0 = null; try { s0 = await ai(); } catch {}
    if (s0) { body.replaceChildren(); showAI(true); return; }
    const q = lemmas(normQ(word).toLowerCase())[0] || normQ(word);
    const tr = await onlineWord(q).catch(() => '');
    if (!tr) { body.replaceChildren(h('p', { class: 'muted', text: t('notInDict') })); setAdd(); return; }
    if (q.toLowerCase() !== normQ(word).toLowerCase()) { title.textContent = q; orig.textContent = word; info = { ...info, word: q }; }
    info = { ...info, tr };
    body.replaceChildren(h('p', { class: 'trl', text: tr }), h('p', { class: 'src', text: t('onlineSrc') }));
    setAdd();
  };
  aiB.onclick = () => showAI(false);
  sentB.onclick = () => { sentB.hidden = true; sentBox.hidden = false; translateInto(sentBox, sent); };
  if (dictReady()) fromDict();
  else if (DSTATE[S.tl] === 'loading' || !FORMS) {
    body.replaceChildren(spinner(t('dictLoading')));
    const t0 = Date.now(); const wait = setInterval(() => { if ((DSTATE[S.tl] !== 'loading' && FORMS) || Date.now() - t0 > 20000) { clearInterval(wait); if (!dictReady() || !fromDict()) missing(); } }, 100);
  } else missing();
}
const onlineCache = new Map();
async function onlineWord(q) {
  if (window.claude?.use) return '';                      // inside Claude the page cannot reach other sites
  const key = S.tl + '|' + q.toLowerCase(); if (onlineCache.has(key)) return onlineCache.get(key);
  q = String(q).slice(0, 400);   // the service's limit; nothing more than the word or phrase leaves the device
  if (onlineCache.size > 500) onlineCache.clear();
  const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=en|${S.tl}`, { credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!r.ok) return '';
  const j = await r.json();
  let tr = String(j?.responseData?.translatedText || '').trim();
  if (!tr || tr.toLowerCase() === q.toLowerCase() || /MYMEMORY|QUERY LENGTH|INVALID/i.test(tr)) tr = '';
  onlineCache.set(key, tr); return tr;
}
function translateInto(box, text) {
  const tt = h('p', { class: 'tt' });
  box.replaceChildren(h('p', { class: 'de', text }), tt);
  tt.replaceChildren(spinner(t('loading'))); bumpAI();
  askText(pTr(text), `${S.tl}|t|${text}`, txt => { tt.textContent = txt; })
    .then(txt => { tt.textContent = txt; })
    .catch(e => tt.replaceChildren(errView(e, () => translateInto(box, text))));
}

/* selection → translate or save as a quote */
const SELQ = { text: '', at: null };
let selT;

export function init() {
scroller = $('#scroller');
page = $('#page');
page.lang = 'en';
clip = $('#clip');
/* swipe and tap zones */
clip.addEventListener('pointerdown', e => {
  if (!P.on || e.button > 0) return;
  const d = P.drag = selecting() ? null : { x: e.clientX, y: e.clientY, t: Date.now(), dx: 0, moving: false };
  if (d && e.pointerType !== 'mouse') setTimeout(() => { if (P.drag === d && !d.moving) P.drag = null; }, HOLD_MS);   // held still: a selection starts
});
clip.addEventListener('pointermove', e => {
  const d = P.drag; if (!d) return;
  d.dx = e.clientX - d.x; const dy = e.clientY - d.y;
  if (!d.moving && selecting()) { P.drag = null; return; }
  if (!d.moving && Math.abs(d.dx) > 10 && Math.abs(d.dx) > Math.abs(dy) * 1.3) { d.moving = true; page.style.transition = 'none'; }
  if (d.moving && selecting()) { P.drag = null; goPage(P.i); return; }
  if (d.moving) page.style.transform = `translateX(${-P.i * P.w + d.dx}px)`;
});
clip.addEventListener('pointerup', endDrag);
clip.addEventListener('pointercancel', endDrag);
clip.addEventListener('wheel', e => {
  if (!P.on) return;
  if (P.hy && Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
    if (!S.autoTurn) return;                                       // locked: the wheel only scrolls the page
    const atBottom = clip.scrollTop + clip.clientHeight >= clip.scrollHeight - 2, atTop = clip.scrollTop <= 1;
    if (!((e.deltaY > 0 && atBottom) || (e.deltaY < 0 && atTop))) { P.edge = 0; return; }
    e.preventDefault();
    const now = Date.now(); if (now - P.lastWheel < 500) return;
    P.lastWheel = now;
    if (++P.edge < 2) return;                                      // a second push at the edge turns the page
    P.edge = 0; goPage(P.i + (e.deltaY > 0 ? 1 : -1), true, e.deltaY < 0); return;
  }
  e.preventDefault();
  const now = Date.now(); if (now - P.lastWheel < 450) return;
  const v = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  if (Math.abs(v) < 12) return;
  P.lastWheel = now; goPage(P.i + (v > 0 ? 1 : -1));
}, { passive: false });
document.addEventListener('keydown', e => {
  if (!P.on || $('#reader').hidden || !$('#sheet').hidden || /input|textarea|select/i.test(e.target.tagName)) return;
  if (P.hy && ['ArrowDown', 'ArrowUp'].includes(e.key)) return;
  if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); goPage(P.i + 1); }
  else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); goPage(P.i - 1); }
});
clip.addEventListener('touchstart', e => {
  P.touching = true; P.settleUntil = 0;
  if (!P.hy || !S.autoTurn || e.touches.length !== 1) { P.pull = null; return; }
  P.pull = { y: e.touches[0].clientY, x: e.touches[0].clientX, bottom: clip.scrollTop + clip.clientHeight >= clip.scrollHeight - 2, top: clip.scrollTop <= 1 };
}, { passive: true });
clip.addEventListener('touchend', e => {
  P.touching = false;
  const pl = P.pull; P.pull = null; if (!pl || P.drag?.moving || selecting()) return;
  const t0 = e.changedTouches[0], dy = t0.clientY - pl.y, dx = t0.clientX - pl.x;
  if (Math.abs(dx) > Math.abs(dy)) return;
  if (pl.bottom && dy < -70) goPage(P.i + 1);                       // pulled up past the end of the page
  else if (pl.top && dy > 70) goPage(P.i - 1, true, true);          // pulled down past the start
}, { passive: true });
$('#autoLock').onclick = () => { S.autoTurn = !S.autoTurn; saveSettings(); drawLock(); toast(t(S.autoTurn ? 'lockOpen' : 'lockShut')); };
addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { if (P.on && R.book && !$('#reader').hidden) { const p = R.p; layoutPages(); goPage(pageOfPara(p), false); } }, 150); });
scroller.addEventListener('scroll', () => { if (!scrollRaf) scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; trackPos(); }); }, { passive: true });
$('#rBack').onclick = () => { savePos(); closeSheet(); renderLib(); conceal($('#reader'), 220, () => { document.body.style.overflow = ''; R.book = null; }); };
$('#rToc').onclick = () => {
  const toc = R.book?.toc || [];
  openSheet([h('h3', { class: 'trl', text: t('toc') }), h('ul', { class: 'toc' }, toc.map(e =>
    h('li', {}, h('button', { class: e.c === R.c && e.p <= R.p ? 'cur' : '', text: e.t, onclick: () => loadChunk(e.c, e.p) }))))], true);
};
$('#rAa').onclick = () => {
  openSheet([
    h('div', { class: 'row' }, [h('span', { text: t('theme') }), segOf([['auto', t('skAuto')], ['light', t('skLight')], ['sepia', t('skSepia')], ['dark', t('skDark')]], () => S.skin, v => S.skin = v)]),
    h('div', { class: 'row' }, [h('span', { text: t('fontL') }), (() => { const sel = h('select', { class: 'in fontsel', onchange: e => { S.rf = e.target.value; saveSettings(); relayout(); } }, Object.entries(FONTS).map(([id, f]) => h('option', { value: id, text: f.name, style: `font-family:${f.css}` }))); sel.value = S.rf; return sel; })()]),
    ...typeRows(),
    h('div', { class: 'row' }, [h('span', { text: t('alignL') }), segOf([[true, t('alignJ')], [false, t('alignL2')]], () => !!S.just, v => { S.just = v; relayout(); })]),
    h('div', { class: 'row col' }, [h('span', { text: t('modeL') }), segOf([['auto', t('modeAuto')], ['pages', t('modePages')], ['scroll', t('modeScroll')]], () => S.mode, v => { S.mode = v; setTimeout(setMode, 0); })]),
    h('div', { class: 'row' }, [h('span', { text: t('autoLenL') }), segOf([[2, '2×'], [3, '3×'], [5, '5×']], () => +S.autoLen || 3, v => { S.autoLen = v; if (P.hy) setTimeout(setMode, 0); })]),
    R.book?.bi ? h('div', { class: 'row' }, [h('span', { text: t('biL', (R.book.bi.lang || '').toUpperCase()) }), segOf([['par', t('biPar')], ['off', t('biOff')]], () => S.biView === 'off' ? 'off' : 'par', v => setTimeout(() => setBi(v), 0))]) : null,
    h('div', { class: 'row' }, [h('span', { text: t('hlL') }), segOf([[true, t('on')], [false, t('off')]], () => S.hl, v => S.hl = v)]),
    h('div', { class: 'row' }, [h('span', { text: t('sayL') }), segOf([[true, t('on')], [false, t('off')]], () => !!S.say, v => { S.say = v; })]),
    h('div', { class: 'row widerow' }, [h('span', { text: t('wideL') }), segOf([[true, t('on')], [false, t('off')]], () => !!S.wide, v => { S.wide = v; setTimeout(() => { if (R.book) loadChunk(R.c, R.p); }, 0); })]),
    h('div', { class: 'row widerow' }, [h('span', { text: t('spreadL') }), segOf([[true, t('on')], [false, t('off')]], () => !!S.spread, v => { S.spread = v; if (v && !S.wide) S.wide = true; setTimeout(() => { if (R.book) loadChunk(R.c, R.p); }, 0); })]),
    ...AA_EXTRA.flatMap(f => f(segOf)),
    h('div', { class: 'row' }, [h('span', { text: t('arrowsL') }), segOf([[true, t('on')], [false, t('off')]], () => !!S.arrows, v => { S.arrows = v; relayout(); })]),
    h('div', { class: 'row col' }, [h('span', { text: t('parL') }), segOf([['off', t('off')], ['top', t('parTop')], ['para', t('parPara')]], () => S.par || 'off', v => { S.par = v; setTimeout(() => { if (R.book) loadChunk(R.c, R.p); }, 0); })])
  ], true);
};
/* tap a word */
page.addEventListener('click', e => {
  const sel = getSelection();
  if (sel && !sel.isCollapsed && sel.toString().trim()) return;
  if (P.suppressClick) return;
  const w = e.target.closest('.w');
  if (w && S.par === 'top' && $('#sheet').hidden) { if (w.classList.contains('on')) { w.classList.remove('on'); parIdle(); } else topWord(w); return; }
  if (w && w.classList.contains('on') && !$('#sheet').hidden) { closeSheet(); return; }   // the same word again closes the translation
  if (w) { if (WORD_TAP.fn?.(w)) return; openWord(w); return; }   // the quick bubble (peek.js) may take the tap
  if (!$('#sheet').hidden) { closeSheet(); return; }
});
$('#rBi').onclick = () => setBi(S.biView === 'off' ? 'par' : 'off');
$('#rMode').onclick = () => { S.mode = { auto: 'pages', pages: 'scroll', scroll: 'auto' }[S.mode] || 'auto'; saveSettings(); setMode(); toast(t('modeL') + ': ' + t(MODE_KEY[S.mode])); };
$('#zoneL').onclick = () => goPage(P.i - 1);
$('#zoneR').onclick = () => goPage(P.i + 1);
$('#qBtn').addEventListener('click', () => { const txt = SELQ.text; conceal($('#selBar'), 150); try { getSelection().removeAllRanges(); } catch {} saveQuote(txt, SELQ.at); });
document.addEventListener('selectionchange', () => {
  clearTimeout(selT);
  selT = setTimeout(() => {
    const sel = getSelection(), txt = sel?.toString().trim() || '';
    const inPage = sel?.rangeCount && page.contains(sel.getRangeAt(0).commonAncestorContainer);
    const show = inPage && txt.length > 1 && txt.length < 3000 && !$('#reader').hidden;
    if (show) { SELQ.text = txt; SELQ.at = selAt(); }
    if (show) reveal($('#selBar'), 'enter'); else conceal($('#selBar'), 150);
  }, 250);
});
$('#selBtn').addEventListener('click', () => {
  const txt = getSelection().toString().replace(/\s+/g, ' ').trim(); if (!txt) return;
  conceal($('#selBar'), 150);
  const box = h('div', {}); openSheet([box]); translateInto(box, txt);
});
}

export { R, WORD_TAP, scroller, page, openBook, lvlOf, tokenize, loadChunk, MODE_KEY, P, clip, nextFrame, setMode, layoutPages, settleScroll, pageOfPara, paraOfPage, goPage, chapterNow, pageModel, pageInfo, ensureLens, endDrag, drawLock, resizeT, trackPos, scrollRaf, savePos, segOf, drawBi, setBi, SENT_RE, sentenceAt, openWord, wordSheet, onlineCache, onlineWord, translateInto, SELQ, selT };
