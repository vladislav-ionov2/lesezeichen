/* Dogear · quotes.js — saved quotes */
import { $, $$, h, uid } from './util.js?v=28';
import { S, t } from './strings.js?v=28';
import { Store, saveFail } from './store.js?v=28';
import { askText, pTr } from './ai.js?v=28';
import { speakBtn } from './speech.js?v=28';
import { closeSheet, confirmSheet, errView, openSheet, spinner, toast } from './ui.js?v=28';
import { books } from './library.js?v=28';
import { R, chapterNow, openBook } from './reader.js?v=28';
import { fmtDate } from './backup.js?v=28';
import { bumpAI, checkAch } from './achievements.js?v=28';
import { flag } from './stats.js?v=28';

/* ============ quotes ============ */
let quotes = [];
let qBook = 'all';
const normWS = s => String(s || '').replace(/\s+/g, ' ').trim();
async function saveQuote(text, at) {
  text = normWS(text).slice(0, 2000);
  if (!text || !R.book) return;
  if (text.length >= 500) flag('longq');
  if (quotes.some(q => q.book === R.book.id && q.text === text)) { toast(t('qHave')); return; }
  const q = { id: uid(), text, book: R.book.id, title: R.book.title, author: R.book.author || '', chap: chapterNow(), c: at?.c ?? R.c, p: at?.p ?? R.p, at: Date.now(), tr: '', note: '' };
  try { await Store.put('quotes', q.id, q); } catch (e) { saveFail(e); return; }
  quotes.push(q); markQuotes(); toast(t('qSaved'));
  checkAch();
}
/* the start of the selection: chunk and paragraph */
function selAt() {
  const sel = getSelection(); if (!sel?.rangeCount) return null;
  let n = sel.getRangeAt(0).startContainer; if (n.nodeType !== 1) n = n.parentElement;
  const p = n?.closest?.('#page [data-n]');
  return { c: R.c, p: p ? +p.dataset.n : R.p };
}
/* soft highlight of saved quotes in the open chunk (CSS Highlight API where available) */
function markQuotes() {
  const list = quotes.filter(q => R.book && q.book === R.book.id && q.c === R.c);
  const ranges = [];
  for (const q of list) {
    const start = R.paras[q.p]; if (!start) continue;
    const map = []; let txt = '';
    for (let i = q.p; i < Math.min(R.paras.length, q.p + 12); i++) {
      const w = document.createTreeWalker(R.paras[i], NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) for (let k = 0; k < n.data.length; k++) {
        const ch = /\s/.test(n.data[k]) ? ' ' : n.data[k];
        if (ch === ' ' && txt.endsWith(' ')) continue;
        txt += ch; map.push([n, k]);
      }
      if (!txt.endsWith(' ')) { txt += ' '; map.push(null); }
    }
    const i = txt.indexOf(q.text); if (i < 0) continue;
    const a = map[i], b = map[i + q.text.length - 1]; if (!a || !b) continue;
    try { const r = document.createRange(); r.setStart(a[0], a[1]); r.setEnd(b[0], b[1] + 1); ranges.push(r); } catch {}
  }
  try { if (window.CSS?.highlights && typeof Highlight === 'function') { CSS.highlights.set('dgq', new Highlight(...ranges)); return; } } catch {}
  $$('#page .w.qt').forEach(x => x.classList.remove('qt'));
  for (const r of ranges) $$('#page .w').forEach(w => { if (r.intersectsNode(w)) w.classList.add('qt'); });
}
function renderQuotes() {
  const s = $('#qSearch').value.trim().toLowerCase();
  const titles = [...new Map(quotes.map(q => [q.book, q.title])).entries()];
  if (qBook !== 'all' && !titles.some(([id]) => id === qBook)) qBook = 'all';
  $('#qChips').hidden = titles.length < 2;
  $('#qChips').replaceChildren(...[['all', t('all'), quotes.length], ...titles.map(([id, ti]) => [id, ti, quotes.filter(q => q.book === id).length])].map(([id, label, n]) =>
    h('button', { class: 'chip' + (qBook === id ? ' on' : ''), type: 'button', onclick: () => { qBook = id; renderQuotes(); } }, [h('span', { class: 'cl', text: label }), h('span', { class: 'cnt', text: n })])));
  const list = quotes.filter(q => (qBook === 'all' || q.book === qBook) && (!s || (q.text + ' ' + q.tr + ' ' + q.note + ' ' + q.title).toLowerCase().includes(s)))
    .sort((a, b) => b.at - a.at);
  $('#noQuotes').hidden = quotes.length > 0;
  $('#qList').replaceChildren(...list.map((q, i) => {
    const trP = h('p', { class: 'qtr', text: q.tr || '', hidden: !q.tr });
    const noteP = h('p', { class: 'qnote', text: q.note || '', hidden: !q.note });
    const trB = h('button', { class: 'lnk', type: 'button', text: '✦ ' + t('qTr'), hidden: !!q.tr });
    trB.onclick = () => {
      trB.disabled = true; trP.hidden = false; trP.replaceChildren(spinner(t('loading'))); bumpAI();
      askText(pTr(q.text), `${S.tl}|t|${q.text}`, x => { trP.textContent = x; })
        .then(x => { q.tr = x; trP.textContent = x; trB.hidden = true; Store.put('quotes', q.id, q).catch(saveFail); })
        .catch(e => { trB.disabled = false; trP.replaceChildren(errView(e)); });
    };
    const li = h('li', { class: 'quote', style: `--d:${Math.min(i, 8) * 35}ms` }, [
      h('blockquote', {}, [h('p', { class: 'qtext', text: q.text }), trP, noteP]),
      h('div', { class: 'qmeta' }, [h('b', { text: q.title }), q.chap && q.chap !== q.title ? ' · ' + q.chap : '', ' · ' + fmtDate(q.at)]),
      h('div', { class: 'qacts' }, [
        h('button', { class: 'lnk', type: 'button', text: t('qOpen') + ' →', onclick: () => openQuote(q) }), trB,
        h('button', { class: 'lnk', type: 'button', text: t('qNote'), onclick: () => noteSheet(q) }),
        speakBtn(q.text),
        h('button', { class: 'more', type: 'button', text: '×', title: t('del'), 'aria-label': t('del'), onclick: () => confirmSheet(t('qDel'), t('del'), async () => {
          try { await Store.del('quotes', q.id); } catch (e) { saveFail(e); return; }
          quotes = quotes.filter(x => x.id !== q.id); renderQuotes(); }) })])
    ]);
    return li;
  }));
}
function noteSheet(q) {
  const ta = h('textarea', { class: 'in', maxlength: '2000', placeholder: t('qNotePh') }); ta.value = q.note || '';
  openSheet([h('h3', { class: 'trl', text: t('qNote') }), h('p', { class: 'qtext sm', text: q.text }), ta,
    h('div', { class: 'acts' }, h('button', { class: 'btn primary', type: 'button', text: t('qSave'), onclick: async () => {
      q.note = ta.value.trim().slice(0, 2000); closeSheet();
      try { await Store.put('quotes', q.id, q); } catch (e) { saveFail(e); }
      renderQuotes(); } }))], true);
  setTimeout(() => ta.focus(), 250);
}
async function openQuote(q) {
  if (!books.some(b => b.id === q.book)) { toast(t('qGone')); return; }
  await openBook(q.book, { c: q.c, p: q.p });
}

export function init() {
$('#qSearch').addEventListener('input', renderQuotes);
}

export function __set_quotes(v) { return (quotes = v); }

export { quotes, qBook, normWS, saveQuote, selAt, markQuotes, renderQuotes, noteSheet, openQuote };
