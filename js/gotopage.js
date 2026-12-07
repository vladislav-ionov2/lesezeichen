/* Dogear · gotopage.js — "Go to page": tap the page number at the bottom of the reader.
   A slider and a number field choose the page; the chapter is shown while sliding. After a jump a
   "Back to p. N" button returns to where you were. A jump is not reading: pages only count by time
   on screen (readcredit.js), and the window pauses that clock while it is open. */
import { $, h } from './util.js?v=28';
import { t } from './strings.js?v=28';
import { IDB } from './store.js?v=28';
import { closeSheet, conceal, openSheet, reveal } from './ui.js?v=28';
import { P, R, goPage, loadChunk, pageModel, savePos } from './reader.js?v=28';
import { chunkBase, paraOffsets } from './readcredit.js?v=28';

let backTo = null, backT = 0;

/* page N of the whole book → position in the text → piece of the book and paragraph */
function where(n, m) {
  const b = R.book, lens = b.lens || [];
  let c = 0;
  while (c < m.starts.length - 1 && m.starts[c + 1] < n) c++;
  const i = n - 1 - m.starts[c], frac = Math.min(1, Math.max(0, i / Math.max(1, m.pagesOf(c))));
  const off = Math.floor(frac * (lens[c] || 0));
  return { c, i, off, g: chunkBase(b, c) + off };
}
function chapterAt(g) {
  const b = R.book, offs = b.tocOff || [], toc = b.toc || [];
  let name = toc[0]?.t || b.title || '';   // before the first chapter: the first chapter's (or the book's) name
  for (let i = 0; i < offs.length && offs[i] <= g; i++) name = toc[i]?.t || name;
  return name;
}
async function jump(n) {
  const m = pageModel(); if (!m) return;
  n = Math.min(m.all, Math.max(1, Math.round(n)));
  if (n === m.cur) return;
  backTo = { c: R.c, p: R.p, i: P.i, cur: m.cur, book: R.book };
  const { c, off } = where(n, m);
  let p = 0;
  try { const d = await IDB.get('chunks', R.book.id + '_' + c); const offs = paraOffsets(d?.t); while (p < offs.length - 1 && offs[p + 1] <= off) p++; } catch {}
  await loadChunk(c, p);
  /* fine-tune inside the piece so the page number shown is the one asked for */
  if (P.on) {
    /* the estimate of page numbers gets better once a piece is laid out: if page n now belongs to the piece
       before or after, go there (a few steps at most), then pick the page inside the piece */
    for (let k = 0; k < 4; k++) {
      const mm = pageModel(), i = n - 1 - mm.starts[R.c];
      if (i < 0 && R.c > 0) { await loadChunk(R.c - 1, 'last'); continue; }
      if (i >= P.n && R.c < R.book.n - 1) { await loadChunk(R.c + 1, 0); continue; }
      goPage(Math.min(P.n - 1, Math.max(0, i)), false); break;
    }
  }
  savePos(true);
  showBack();
}
function showBack() {
  const btn = $('#goBack'); if (!btn || !backTo) return;
  btn.textContent = t('goBack', backTo.cur);
  reveal(btn, 'enter');
  clearTimeout(backT); backT = setTimeout(hideBack, 60000);
}
function hideBack() { clearTimeout(backT); const btn = $('#goBack'); if (btn && !btn.hidden) conceal(btn, 160); }
async function goBack() {
  const to = backTo; backTo = null; hideBack();
  if (!to || to.book !== R.book) return;
  await loadChunk(to.c, to.p);
  if (P.on) goPage(Math.min(P.n - 1, to.i), false);
  savePos(true);
}
function goSheet() {
  const m = pageModel(); if (!m) return;
  const chap = h('p', { class: 'gochap' }), err = h('p', { class: 'err goerr', hidden: true });
  const range = h('input', { type: 'range', class: 'gorange', min: '1', max: String(m.all), step: '1', 'aria-label': t('goT') });
  const num = h('input', { type: 'number', class: 'in gonum', min: '1', max: String(m.all), step: '1', inputmode: 'numeric', 'aria-label': t('goT') });
  const go = h('button', { class: 'btn primary', type: 'button', text: t('goBtn') });
  range.value = num.value = String(m.cur);
  const show = n => { chap.textContent = chapterAt(where(n, m).g) || ' '; };
  const valid = () => { const v = Number(num.value); const ok = Number.isInteger(v) && v >= 1 && v <= m.all; err.hidden = ok; err.textContent = ok ? '' : t('goBad', m.all); go.disabled = !ok; return ok ? v : null; };
  range.oninput = () => { num.value = range.value; valid(); show(+range.value); };
  num.oninput = () => { const v = valid(); if (v) { range.value = String(v); show(v); } };
  const submit = () => { const v = valid(); if (!v) { num.focus(); return; } closeSheet(); jump(v); };
  go.onclick = submit;
  num.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } };
  show(m.cur);
  openSheet([h('h3', { class: 'trl', text: t('goT') }), chap,
    h('div', { class: 'gorow' }, [range, h('div', { class: 'gonumw' }, [num, h('span', { class: 'muted', text: '/ ' + m.all })])]),
    err, h('p', { class: 'tip', text: t('goHint') }),
    h('div', { class: 'acts' }, [h('button', { class: 'btn', type: 'button', text: t('cancel'), onclick: closeSheet }), go])], true);
}

export function init() {
  $('#pageNo').addEventListener('click', () => { if (P.on && R.book) goSheet(); });
  $('#goBack').addEventListener('click', goBack);
  $('#rBack').addEventListener('click', () => { backTo = null; hideBack(); });
}

export { where, chapterAt, jump, goBack, goSheet, hideBack };
