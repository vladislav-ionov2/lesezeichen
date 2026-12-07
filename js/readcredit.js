/* Dogear · readcredit.js — fair reading credit.
   Pages, reading time, finished chapters and finished books are counted here and nowhere else, so quick
   page-flipping cannot farm statistics, goals, challenges or achievements.

   How a page is counted:
   - Once a second the reader looks at which part of the book's text is on screen: a range of character
     positions in the whole book, not a page number, so it stays valid when pages are laid out again
     (another font, size, margins, screen turned).
   - The same range for MIN_PAGE_DWELL_SECONDS of active reading earns it. The timer only runs while the
     reader is in front: not while the app or tab is hidden or the screen is off (Page Visibility API),
     not while a settings, contents or go-to-page window covers it, not after 90 s without any touch.
   - Text is credited once per book. Pages are added for the text that had not been credited before,
     so flipping back and forth earns nothing. */
import { $ } from './util.js?v=28';
import { S, t } from './strings.js?v=28';
import { IDB } from './store.js?v=28';
import { saveSettings, toast } from './ui.js?v=28';
import { R, P, clip, scroller } from './reader.js?v=28';
import { ST, bumpPages, checkAch, readingClock } from './achievements.js?v=28';
import { lastAct, logAdd } from './stats.js?v=28';

/* ---- the rules, in one place ---- */
const MIN_PAGE_DWELL_SECONDS = 12;     // seconds a page must stay on screen before it counts
const BOOK_DONE_MIN_SHARE = 0.6;       // share of a book's text that must be credited before it counts as finished
const CHAPTER_DONE_MIN_SHARE = 0.6;    // the same for a chapter (challenges "finish N chapters")
const IDLE_LIMIT_SECONDS = 90;         // no touch, key or scroll for this long: the reader is probably away
const SAME_VIEW_SHARE = 0.5;           // a view that still shares half of its text with the last one is the same page

/* ---- ranges of credited text: sorted, non-overlapping [start, end) pairs ---- */
function addRange(list, a, b) {
  if (!(b > a)) return list || [];
  const out = []; let placed = false;
  for (const [x, y] of list || []) {
    if (y < a) out.push([x, y]);
    else if (x > b) { if (!placed) { out.push([a, b]); placed = true; } out.push([x, y]); }
    else { a = Math.min(a, x); b = Math.max(b, y); }
  }
  if (!placed) out.push([a, b]);
  return out;
}
function covered(list, a, b) {
  let n = 0;
  for (const [x, y] of list || []) { if (y <= a) continue; if (x >= b) break; n += Math.min(b, y) - Math.max(a, x); }
  return n;
}
/* only well-formed ranges survive (old data, backups) */
function cleanRanges(v) {
  if (!Array.isArray(v)) return [];
  let out = [];
  for (const r of v.slice(0, 20000)) if (Array.isArray(r) && Number.isFinite(+r[0]) && Number.isFinite(+r[1]) && +r[1] > +r[0] && +r[0] >= 0) out = addRange(out, +r[0], +r[1]);
  return out;
}

/* ---- where things are in the whole book ---- */
const bookLen = b => (b?.lens || []).reduce((s, x) => s + x, 0);
const chunkBase = (b, c) => (b?.lens || []).slice(0, c).reduce((s, x) => s + x, 0);
/* start of every line of a chunk's text, as shown on the page (a heading's leading # is not shown) */
function paraOffsets(text) {
  const out = []; let o = 0;
  for (const line of String(text || '').split('\n')) { out.push(o + (line[0] === '#' ? 1 : 0)); o += line.length + 1; }
  return out;
}
/* chapters as [start, end) in the whole book, from the table of contents */
function chapterRanges(b) {
  const offs = b?.tocOff || [], total = bookLen(b), out = [];
  for (let i = 0; i < offs.length; i++) out.push([offs[i], i + 1 < offs.length ? offs[i + 1] : total]);
  return out.filter(([a, z]) => z > a);
}
const share = (b, a, z) => z > a ? covered(b.read, a, z) / (z - a) : 0;
/* a book counts as finished for statistics and achievements only if enough of it was really read;
   books that were on the "Finished" shelf before this rule keep counting */
function bookFinished(b) {
  if (!b || b.shelf !== 'done') return false;
  if (b.doneLegacy) return true;
  const total = bookLen(b);
  return total > 0 && covered(b.read, 0, total) >= BOOK_DONE_MIN_SHARE * total;
}

/* ---- what is on screen right now ---- */
function caretAt(x, y) {
  if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); return p ? { node: p.offsetNode, off: p.offset } : null; }
  if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); return r ? { node: r.startContainer, off: r.startOffset } : null; }
  return null;
}
/* position in the whole book of the text under a point, or null if there is no book text there */
function posAt(x, y) {
  const el = document.elementFromPoint(x, y)?.closest?.('#page [data-n]');
  if (!el) return null;
  const c = caretAt(x, y); if (!c || !el.contains(c.node)) return null;
  let off = 0;
  try { const r = document.createRange(); r.setStart(el, 0); r.setEnd(c.node, c.off); off = r.toString().length; } catch { return null; }
  const n = +el.dataset.n;
  return R.base + (R.paraOff[n] || 0) + off;
}
function visibleRange() {
  if (!R.book || !R.paraOff) return null;
  const el = P.on ? clip : scroller, box = el.getBoundingClientRect();
  const padRight = parseFloat(getComputedStyle(el).paddingRight) || 0;   // the room past the screen edge that hides the scroll bar
  const bar = $('#pageBar')?.getBoundingClientRect();
  const bottom = Math.min(box.bottom, bar && bar.height ? bar.top : box.bottom) - 4, top = box.top + 4;
  if (bottom - top < 40) return null;
  const G = parseFloat(getComputedStyle($('#page')).getPropertyValue('--g')) || 16;
  const cols = P.on && S.wide && S.spread && clip.clientWidth >= 900 ? 2 : 1, colW = (box.width - padRight) / cols;
  let a = Infinity, z = -Infinity;
  for (let k = 0; k < cols; k++) {
    const xs = [box.left + k * colW + G + 4, box.left + k * colW + colW / 2, box.left + (k + 1) * colW - G - 4];
    let first = null, last = null;
    for (let y = top; y < bottom && first == null; y += 8) for (const x of xs) { const p = posAt(x, y); if (p != null) { first = p; break; } }
    for (let y = bottom; y > top && last == null; y -= 8) for (const x of [...xs].reverse()) { const p = posAt(x, y); if (p != null) { last = p; break; } }
    if (first != null) a = Math.min(a, first);
    if (last != null) z = Math.max(z, last + 1);
  }
  return z > a ? { a, b: z, cols } : null;
}

/* ---- is the reader really in front of the eyes ---- */
function modalOpen() {
  const sh = $('#sheet');
  return (sh && !sh.hidden && sh.getAttribute('aria-modal') === 'true')
    || ['#review', '#lockScr', '#achPop'].some(s => { const e = $(s); return e && !e.hidden; });
}
function active() {
  return !!R.book && !$('#reader').hidden && document.visibilityState === 'visible' && !modalOpen()
    && Date.now() - lastAct < IDLE_LIMIT_SECONDS * 1000;
}

/* ---- the clock ---- */
const V = { a: 0, b: 0, cols: 1, ms: 0, done: false, book: null };
let lastTick = 0, secMs = 0, saveT = 0;
/* a new page on screen (turned, jumped, scrolled away, laid out again): its timer starts from zero */
function resetView() { V.a = V.b = 0; V.ms = 0; V.done = false; }
function tick() {
  const now = Date.now(), dt = lastTick ? Math.min(2000, now - lastTick) : 0;
  lastTick = now;
  if (!active()) return;
  const r = visibleRange(); if (!r) return;
  const same = V.book === R.book && V.b > V.a && Math.min(V.b, r.b) - Math.max(V.a, r.a) >= SAME_VIEW_SHARE * Math.min(V.b - V.a, r.b - r.a);
  if (!same) { Object.assign(V, { a: r.a, b: r.b, cols: r.cols, ms: 0, done: false, book: R.book }); }
  V.ms += dt; secMs += dt;
  if (secMs >= 15000) { logAdd('sec', 15, false); secMs -= 15000; if (Math.random() < .25) checkAch(); }
  if (!V.done && V.ms >= MIN_PAGE_DWELL_SECONDS * 1000) { V.done = true; credit(r); }
}
/* the text on screen has been read: credit what is new */
function credit(r) {
  const b = R.book; if (!b) return;
  const len = r.b - r.a; if (len < 20) return;
  b.read = cleanRanges(b.read);
  const fresh = len - covered(b.read, r.a, r.b);
  if (Array.isArray(window.__dgCredits)) window.__dgCredits.push({ t: Date.now(), book: b.title, a: r.a, b: r.b, fresh });   // for tests only
  b.read = addRange(b.read, r.a, r.b);
  if (fresh > 0) {
    /* pages: new text measured in this screen's page size, with the remainder kept for next time */
    b.pf = (+b.pf || 0) + fresh / (len / r.cols);
    const n = Math.floor(b.pf + 1e-9);
    if (n > 0) { b.pf -= n; bumpPages(n); readingClock(); }
    chapters(b, r);
    if (b.shelf === 'done' && !b.doneLegacy) checkAch();
  }
  clearTimeout(saveT); saveT = setTimeout(() => IDB.put('books', b.id, JSON.parse(JSON.stringify(b))).catch(() => {}), 1200);
}
/* a chapter is finished once enough of it is read and the reader has reached its end */
function chapters(b, r) {
  const done = Array.isArray(b.chDone) ? b.chDone : (b.chDone = []);
  chapterRanges(b).forEach(([a, z], i) => {
    if (done.includes(i) || r.b < z - Math.max(40, (z - a) * .05)) return;
    if (share(b, a, z) >= CHAPTER_DONE_MIN_SHARE) { done.push(i); logAdd('chap', 1, false); checkAch(); }
  });
}

/* ---- one-time move from the old counting ---- */
/* earlier versions counted pages by turning them; to keep what was earned:
   - a book already on the "Finished" shelf keeps counting as finished;
   - for a book in progress, the text up to the saved position counts as read;
   - statistics, goals and unlocked achievements are left untouched. */
function migrateBook(b, chunkText) {
  if (b.rc >= 1) return false;
  if (b.pos && (b.pos.c > 0 || b.pos.p > 0)) {
    const offs = paraOffsets(chunkText), end = chunkBase(b, b.pos.c) + (offs[Math.min(b.pos.p, offs.length - 1)] || 0);
    if (end > 0) b.read = addRange(cleanRanges(b.read), 0, end);
  }
  b.rc = 1;
  return true;
}
/* runs once per device, on the first start with the new rules: books then on the Finished shelf keep counting */
function migrateShelf(books) {
  const st = ST(); if (st.rcMig) return 0;
  let n = 0;
  for (const b of books) if (b.shelf === 'done' && !b.doneLegacy) { b.doneLegacy = true; n++; IDB.put('books', b.id, JSON.parse(JSON.stringify(b))).catch(() => {}); }
  st.rcMig = Date.now(); saveSettings();
  return n;
}
/* moving a book to "Finished" is always allowed; if it does not count yet, say why */
function noteFinish(b) {
  if (b.shelf !== 'done' || bookFinished(b)) return false;
  toast(t('doneNotYet', Math.round(BOOK_DONE_MIN_SHARE * 100)));
  return true;
}

export function init() {
  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', () => { lastTick = 0; });
}

export { MIN_PAGE_DWELL_SECONDS, BOOK_DONE_MIN_SHARE, CHAPTER_DONE_MIN_SHARE, IDLE_LIMIT_SECONDS, addRange, covered, cleanRanges, bookLen, chunkBase, paraOffsets, chapterRanges, bookFinished, visibleRange, resetView, tick, credit, migrateBook, migrateShelf, noteFinish, V };
