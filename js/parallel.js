/* Dogear · parallel.js — parallel translation: under paragraphs, and the strip on top */
import { $, $$, h } from './util.js?v=28';
import { LNAME, S, t } from './strings.js?v=28';
import { IDB } from './store.js?v=28';
import { dictLookup, dictReady, lemmas, normQ, posName } from './dict.js?v=28';
import { ai, aiErrText, askJSON } from './ai.js?v=28';
import { speak } from './speech.js?v=28';
import { closeSheet, reduced, relayout, saveSettings, toast } from './ui.js?v=28';
import { cards } from './library.js?v=28';
import { P, R, loadChunk, onlineWord, openWord, paraOfPage, scroller, sentenceAt } from './reader.js?v=28';
import { cardSheet } from './cards.js?v=28';
import { bumpAI, bumpLook, checkAch } from './achievements.js?v=28';
import { logAdd } from './stats.js?v=28';
import { aiMissing, keySheet } from './addbook.js?v=28';

/* ============ parallel translation under paragraphs: always the page you are on and one page ahead ============ */
const PAR = { c: -1, book: null, src: [], tr: [], slots: [], busy: false, warned: false, run: 0 };
const parKey = c => `par|${R.book.id}|${S.tl}|${c}`;
async function parallel(c) {
  const run = ++PAR.run;
  Object.assign(PAR, { c, book: R.book, src: R.paras.map(el => el.textContent), tr: [], busy: false, warned: false });
  PAR.slots = R.paras.map((el, i) => { const p = h('p', { class: 'par' + (el.localName === 'h2' ? ' parh' : ''), 'data-for': i, lang: S.tl }); el.after(p); return p; });
  try { PAR.tr = (await IDB.get('kv', parKey(c))) || []; } catch {}
  if (run !== PAR.run) return;
  parRefill(); parEnsure();
}
function parRefill() {
  const keep = R.p, top = !P.on ? R.paras[keep]?.getBoundingClientRect().top : null;
  PAR.slots.forEach((p, i) => { if (PAR.tr[i] && p.textContent !== PAR.tr[i]) { p.textContent = PAR.tr[i]; p.classList.remove('wait'); } });
  if (P.on) relayout();
  else { const nt = R.paras[keep]?.getBoundingClientRect().top; if (nt != null && top != null) scroller.scrollTop += nt - top; }
}
/* paragraphs on the current page and the next one */
function parRange() {
  const n = R.paras.length; if (!n) return [0, -1];
  if (P.on) {
    const lo = paraOfPage(P.i);
    let hi = lo; while (hi + 1 < n && (P.starts[hi + 1] ?? 1e9) <= P.i + 1) hi++;
    return [lo, Math.min(n - 1, hi + 1)];
  }
  const lim = scroller.scrollTop + scroller.clientHeight * 2.2;
  let hi = R.p; while (hi + 1 < n && R.paras[hi + 1].offsetTop < lim) hi++;
  return [R.p, hi];
}
let parEnsT = 0;
const parSoon = () => { clearTimeout(parEnsT); parEnsT = setTimeout(parEnsure, 250); };
async function parEnsure() {
  if (S.par !== 'para' || PAR.c !== R.c || PAR.book !== R.book || PAR.busy) return;
  const [lo, hi] = parRange();
  const todo = []; for (let i = lo; i <= hi; i++) if (!PAR.tr[i] && PAR.src[i]?.trim()) todo.push(i);
  if (!todo.length) return;
  let s0 = null; try { s0 = await ai(); } catch {}
  if (!s0) { if (!PAR.warned) { PAR.warned = true; if (aiMissing()) keySheet(); else toast(t('aiOff')); } return; }
  todo.forEach(i => PAR.slots[i]?.classList.add('wait'));
  PAR.busy = true; const run = PAR.run;
  try {
    /* batches of about 3000 characters */
    const batches = []; let cur = [], len = 0;
    for (const i of todo) { if (cur.length && (len + PAR.src[i].length > 3000 || cur.length >= 30)) { batches.push(cur); cur = []; len = 0; } cur.push(i); len += PAR.src[i].length; }
    if (cur.length) batches.push(cur);
    for (const bt of batches) {
      if (run !== PAR.run || S.par !== 'para') return;
      const items = bt.map(i => PAR.src[i]);
      const r = await askJSON(`Translate these ${items.length} English paragraphs of a book into ${LNAME()} for a parallel bilingual edition.
Translate each paragraph separately, faithfully and naturally, keeping names, tone and style. Keep the count and order exactly: one translation per paragraph.
Return ONLY JSON: {"t":["…"]} with exactly ${items.length} strings.

${JSON.stringify(items)}`);
      if (run !== PAR.run) return;
      const out = Array.isArray(r?.t) ? r.t : [];
      bt.forEach((i, k) => { if (typeof out[k] === 'string' && out[k].trim()) PAR.tr[i] = out[k].trim(); });
      IDB.put('kv', parKey(PAR.c), PAR.tr).catch(() => {});
      parRefill();
    }
  } catch (e) {
    if (run === PAR.run) { PAR.slots.forEach(p => p.classList.remove('wait')); toast(aiErrText(e)); }
    return;
  } finally { if (run === PAR.run) PAR.busy = false; }
  parSoon();            // you may have turned the page meanwhile
}
const setWide = v => { S.wide = v; saveSettings(); if (R.book && !$('#reader').hidden) setTimeout(() => loadChunk(R.c, R.p), 0); };

/* ============ 2books-style strip: the translated sentence on top, the tapped word lit up in it ============ */
let topRun = 0;
const topCache = new Map();
/* hide the strip: it shows only after a word is tapped */
const BAR = { on: false, y: 0 };
const scrollPos = () => P.hy ? $('#clip').scrollTop : scroller.scrollTop;
function parIdle() {
  topRun++;
  $$('#page .w.on').forEach(x => x.classList.remove('on'));
  const b = $('#parBar'); if (!b) return;
  BAR.on = false; b.classList.remove('show'); b.setAttribute('aria-hidden', 'true');
}
function parShow() {
  const b = $('#parBar'); if (!b) return;
  b.style.setProperty('--pbTop', ($('#reader .rbar')?.offsetHeight || 56) + 'px');
  BAR.on = true; BAR.y = scrollPos(); b.classList.add('show'); b.removeAttribute('aria-hidden');
}
/* scrolling the text by more than a few pixels hides the strip */
function parOnScroll() { if (BAR.on && Math.abs(scrollPos() - BAR.y) > 24) parIdle(); }
function markInto(el, txt) {
  /* "… [[работу]] …" → text with the marked part lit up */
  const parts = String(txt).split(/\[\[|\]\]/);
  el.replaceChildren(...parts.map((p, i) => i % 2 ? h('mark', { text: p }) : document.createTextNode(p)));
  return el.querySelector('mark');
}
/* a sentence longer than the strip scrolls so that the marked word is in the middle */
function centerMark(box, m) {
  if (!m) { box.scrollTo({ top: 0 }); return; }
  const lh = parseFloat(getComputedStyle(box).lineHeight) || 23;
  const y = Math.round((m.offsetTop - box.clientHeight / 2 + m.offsetHeight / 2) / lh) * lh;   // whole lines, no half line at the edge
  box.scrollTo({ top: Math.max(0, y), behavior: reduced() ? 'auto' : 'smooth' });
}
async function topWord(w) {
  $$('#page .w.on').forEach(x => x.classList.remove('on')); w.classList.add('on');
  const run = ++topRun, word = w.textContent, sent = sentenceAt(w.parentElement, w);
  if (S.say) speak(word, true);
  bumpLook(normQ(word));
  const pb1 = $('#pb1'), pb2 = $('#pb2');
  parShow();
  /* line 2: the word from the dictionary, a button for the cards, tap for the full card */
  const e = dictReady() ? dictLookup(word, sent) : null;
  if (e && e.head.includes(' ')) { logAdd('phr', 1); checkAch(); }
  let head = e ? e.head : (lemmas(normQ(word).toLowerCase())[0] || normQ(word)), trw = e ? e.tr.split(/;\s*/)[0] : '';
  const line2 = () => {
    const has = cards.find(c => c.word.toLowerCase() === head.toLowerCase());
    const add = h('button', { class: 'pbadd' + (has ? ' has' : ''), type: 'button', text: has ? '✓' : '+', 'aria-label': t(has ? 'inCards' : 'addCard'),
      onclick: ev => { ev.stopPropagation(); cardSheet(has ? { word: head, tr: trw, sent, surface: word, card: has } : { word: head, tr: trw, pos: e ? (e.phrasal ? t('phrasal') : posName(e.pos)) : '', gram: e?.gram || '', sent, surface: word, src: R.book?.title || '' }); } });
    pb2.replaceChildren(add, h('span', { class: 'pbtx' }, [h('b', { text: head }), e?.ipa ? h('span', { class: 'ipa', text: ` [${e.ipa}]` }) : '', ' — ',
      e ? e.tr.split(/;\s*/).slice(0, 4).join('; ') : (trw || '…')]));
  };
  line2();
  pb2.onclick = () => { closeSheet(); openWord(w); };
  /* line 1: the whole sentence, translated, the word marked */
  const key = `${S.tl}|ps|${sent}|${word}`;
  pb1.replaceChildren(h('span', { class: 'pbwait', text: '…' }));
  let tr = topCache.get(key);
  if (!tr) try { tr = await IDB.get('kv', key); } catch {}
  if (!tr) {
    let s0 = null; try { s0 = await ai(); } catch {}
    if (s0) {
      try {
        bumpAI();
        const r = await askJSON(`Translate this English sentence into ${LNAME()} naturally and accurately.
In your translation, wrap the word or words that translate "${word}" in double square brackets, [[like this]]. Mark only that one place.
Return ONLY JSON: {"t":"…"}

Sentence: ${JSON.stringify(sent)}`);
        tr = String(r?.t || '').trim();
      } catch (er) { if (run === topRun) pb1.replaceChildren(h('span', { class: 'pbhint', text: aiErrText(er) })); return; }
    } else {
      /* no AI: a free online translation of the sentence, the word found by its dictionary meaning */
      const plain = sent.length <= 480 ? await onlineWord(sent).catch(() => '') : '';
      if (plain) {
        const stems = (e ? e.tr.split(/[;,]\s*/) : [trw]).map(x => x.replace(/^(der|die|das|sich) /, '').toLowerCase().slice(0, Math.max(3, Math.min(5, x.length - 2)))).filter(x => x.length >= 3);
        const wordsIn = plain.split(/(\s+)/);
        const k = wordsIn.findIndex(x => stems.some(st => x.toLowerCase().replace(/^[«"„(]/, '').startsWith(st)));
        if (k >= 0) wordsIn[k] = wordsIn[k].replace(/^([«"„(]?)(.+?)([.,;:!?»"“)]*)$/, '$1[[$2]]$3');
        tr = wordsIn.join('');
      }
    }
    if (tr) { topCache.set(key, tr); IDB.put('kv', key, tr).catch(() => {}); }
  }
  if (run !== topRun) return;
  if (!tr) { pb1.replaceChildren(h('span', { class: 'pbhint', text: t('aiOff') })); return; }
  topCache.set(key, tr);
  const m = markInto(pb1, tr);
  if (!e && m) { trw = m.textContent; line2(); }
  requestAnimationFrame(() => centerMark(pb1, m));
}

export function init() {
$$('#segPar button').forEach(b => b.onclick = () => { S.par = b.dataset.v; saveSettings(); });
$$('#segArr button').forEach(b => b.onclick = () => { S.arrows = b.dataset.v === '1'; saveSettings(); relayout(); });
$$('#segSay button').forEach(b => b.onclick = () => { S.say = b.dataset.v === '1'; saveSettings(); });
$$('#segWide button').forEach(b => b.onclick = () => setWide(b.dataset.v === '1'));
scroller.addEventListener('scroll', parOnScroll, { passive: true });
$('#clip').addEventListener('scroll', parOnScroll, { passive: true });
$('#parBar').setAttribute('aria-hidden', 'true');
$('#rWide').onclick = () => { setWide(!S.wide); toast(t('wideL') + ': ' + t(S.wide ? 'on' : 'off')); };
}

export { PAR, parKey, parallel, parRefill, parRange, parEnsT, parSoon, parEnsure, setWide, topRun, topCache, parIdle, parShow, markInto, centerMark, topWord };
