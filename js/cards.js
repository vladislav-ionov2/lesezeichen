/* Dogear · cards.js — flashcards: editor, list, review with spaced repetition */
import { $, $$, DAY, h, nn, uid } from './util.js?v=28';
import { t } from './strings.js?v=28';
import { Store, saveFail } from './store.js?v=28';
import { dictLookup, posName } from './dict.js?v=28';
import { askJSON, pEx } from './ai.js?v=28';
import { speakBtn } from './speech.js?v=28';
import { closeSheet, conceal, confirmSheet, errView, marked, openSheet, play, reduced, reveal, saveSettings, spinner, toast } from './ui.js?v=28';
import { __set_cards, cards, known } from './library.js?v=28';
import { R, SENT_RE, lvlOf } from './reader.js?v=28';
import { giveFile } from './backup.js?v=28';
import { ST, bumpAI, checkAch, dayKey } from './achievements.js?v=28';
import { LOG, flag, logAdd } from './stats.js?v=28';

/* ============ card editor (from a book, by hand, or editing) ============ */
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const bare = w => w.replace(/^to\s+/i, '');
function markWord(sentence, forms) {
  for (const f of forms.filter(Boolean)) {
    const re = new RegExp(`(^|[^\\p{L}])(${escRe(f)})(?=$|[^\\p{L}])`, 'iu');
    if (re.test(sentence)) return sentence.replace(re, '$1**$2**');
  }
  return null;
}
function bookSentences(forms, skip) {
  const out = [];
  for (const p of R.paras || []) {
    const tx = p.textContent; SENT_RE.lastIndex = 0; let m;
    while ((m = SENT_RE.exec(tx)) && out.length < 3) {
      if (!m[0]) break;
      const s = m[0].trim(); if (s === skip || s.length > 220) continue;
      const mk = markWord(s, forms); if (mk) out.push(mk);
    }
    if (out.length >= 3) break;
  }
  return out;
}
function cardSheet(info = {}) {
  const old = info.card || null;
  const wIn = h('input', { class: 'in', maxlength: '120', value: old?.word || info.word || '', autocapitalize: 'off', spellcheck: 'false', autocomplete: 'off' });
  const trIn = h('input', { class: 'in', maxlength: '300', value: old?.tr || info.tr || '' });
  let trTouched = !!(old || info.tr);
  trIn.addEventListener('input', () => { trTouched = true; });
  let gram = old?.gram || info.gram || '', pos = old?.pos || info.pos || '';
  wIn.addEventListener('input', () => {
    const e = dictLookup(wIn.value.trim(), '');
    if (e) { gram = e.gram; pos = posName(e.pos); if (!trTouched) trIn.value = e.tr.split(/;\s*/)[0]; }
  });
  let choice = old?.ex ? { de: old.ex, tr: old.exTr || '' } : null;
  const opts = h('div', { class: 'opts' });
  const select = (ex, b) => { choice = ex; $$('.opt', b.closest('#sheetIn') || opts).forEach(x => x.classList.toggle('on', x === b)); b.classList.add('on'); };
  const mk = (ex, tag) => {
    const b = h('button', { class: 'opt', type: 'button', onclick: () => select(ex, b) },
      ex ? [tag ? h('span', { class: 'tag', text: tag }) : null, marked(ex.de), ex.tr ? h('small', { text: ex.tr }) : null] : h('span', { text: t('noEx') }));
    if (choice && ex && ex.de === choice.de) b.classList.add('on');
    return b;
  };
  const forms = [info.surface, bare(wIn.value)];
  if (old?.ex) opts.append(mk({ de: old.ex, tr: old.exTr || '' }));
  if (info.sent) { const de = markWord(info.sent, forms) || info.sent; if (de !== old?.ex) opts.append(mk({ de, tr: '' }, t('fromBook'))); }
  if (R.book && info.sent) bookSentences(forms, info.sent).forEach(de => opts.append(mk({ de, tr: '' }, t('fromBook'))));
  /* own example */
  const ownIn = h('textarea', { class: 'in', maxlength: '600', placeholder: t('ownExPh') });
  const ownTr = h('input', { class: 'in', maxlength: '600', placeholder: t('ownExTr') });
  const ownB = h('div', { class: 'opt', tabindex: '0' }, [h('span', { class: 'tag', text: t('ownEx') }), ownIn, ownTr]);
  const ownChoice = () => ({ de: markWord(ownIn.value.trim(), [bare(wIn.value)]) || ownIn.value.trim(), tr: ownTr.value.trim(), own: true });
  ownB.addEventListener('click', () => select(ownChoice(), ownB));
  for (const el of [ownIn, ownTr]) el.addEventListener('input', () => select(ownChoice(), ownB));
  const noneB = mk(null);
  if (!choice && info.sent && opts.firstChild) opts.firstChild.click();
  else if (!choice) noneB.classList.add('on');
  opts.append(ownB, noneB);

  const exBox = h('div', { class: 'opts' });
  const aiExB = h('button', { class: 'lnk', type: 'button', text: '✦ ' + t('aiEx') });
  aiExB.onclick = () => {
    const w = wIn.value.trim(); if (!w) { toast(t('needWord')); return; }
    aiExB.disabled = true; bumpAI(); const sp = spinner(t('exLoading')); exBox.prepend(sp);
    askJSON(pEx(w, trIn.value), null).then(r => {
      sp.remove(); aiExB.disabled = false; aiExB.textContent = '✦ ' + t('moreAi');
      (r.examples || []).map(x => x && { de: x.en || x.de, tr: x.tr }).filter(x => x && x.de).slice(0, 3).reverse().forEach(x => exBox.prepend(mk({ de: String(x.de), tr: String(x.tr || '') }, '✦')));
    }).catch(e => { sp.remove(); aiExB.disabled = false; exBox.prepend(errView(e)); });
  };
  const saveB = h('button', { class: 'btn primary big', type: 'button', text: t('save') });
  saveB.onclick = async () => {
    const word = wIn.value.trim(), tr = trIn.value.trim();
    if (!word || !tr) { toast(t('needWord')); return; }
    if (choice?.own) choice = ownChoice();
    saveB.disabled = true;
    const dup = old || cards.find(c => c.word.toLowerCase() === word.toLowerCase());
    const card = dup ? { ...dup } : { id: uid(), created: Date.now(), due: Date.now(), ivl: 0, ease: 2.5, reps: 0, seen: [] };
    Object.assign(card, { word, tr, pos, gram, ex: choice?.de || '', exTr: choice?.tr || '', src: card.src || info.src || '', ctx: card.ctx || (info.sent || '').slice(0, 600), upd: Date.now() });
    const sf = (info.surface || '').toLowerCase();
    card.seen = card.seen || [];
    if (sf && !card.seen.includes(sf)) card.seen.push(sf);
    try { await Store.put('cards', card.id, card); } catch (e) { saveB.disabled = false; saveFail(e); return; }
    __set_cards(cards.filter(c => c.id !== card.id).concat(card));
    indexKnown(); markKnown(); renderBadge(); closeSheet(); toast(t('saved')); checkAch();
    if (!$('#v-cards').hidden) renderCards();
  };
  openSheet(nn([
    h('div', { class: 'wh' }, [h('h3', { text: old ? t('edit') : (info.word ? info.word : t('newCard')) }), speakBtn(() => wIn.value)]),
    h('label', { class: 'fld' }, [h('span', { text: t('wordLabel') }), wIn]),
    h('label', { class: 'fld' }, [h('span', { text: t('trLabel') }), trIn]),
    h('span', { class: 'lbl', text: t('chooseEx') }), exBox, opts, aiExB,
    old && (old.vk || lvlCard(old) === 3) ? h('button', { class: 'lnk', type: 'button', text: old.vk ? t('vkUndo') : '★ ' + t('vk'), onclick: () => setVK(old, !old.vk) }) : null,
    h('div', { class: 'acts' }, [old ? h('button', { class: 'btn g0', type: 'button', text: t('del'), onclick: () => confirmSheet(t('removeCard', old.word), t('del'), () => removeCard(old)) }) : null, saveB])
  ]), true);
  if (!info.word && !old) wIn.focus();
}
/* 1 = weak (new or forgotten), 2 = medium, 3 = known well (holds for 3+ weeks) */
const lvlCard = c => (c.ivl || 0) >= 21 ? 3 : (c.reps || 0) > 0 ? 2 : 1;
function indexKnown() {
  known.clear();
  for (const c of cards) {
    const l = lvlCard(c), b = bare(c.word).toLowerCase();
    const forms = [...(c.seen || [])]; if (!b.includes(' ')) forms.push(b);
    for (const f of forms) known.set(f, Math.max(known.get(f) || 0, l));
  }
}
function markKnown() { $$('#page .w').forEach(w => { const l = lvlOf(w.textContent); for (const n of [1, 2, 3]) w.classList.toggle('l' + n, l === n); }); }
async function removeCard(c) {
  try { await Store.del('cards', c.id); flag('del'); __set_cards(cards.filter(x => x.id !== c.id)); indexKnown(); markKnown(); renderCards(); renderBadge(); checkAch(); } catch (e) { saveFail(e); }
}

/* ============ cards list + review ============ */
const isDue = c => !c.vk && (c.due || 0) <= Date.now();
/* "very known": a green word that never comes up in reviews again */
async function setVK(c, on) {
  c.vk = !!on; c.upd = Date.now();
  try { await Store.put('cards', c.id, c); } catch (e) { saveFail(e); return; }
  closeSheet(); toast(on ? t('vkOn') : t('vkUndo')); renderCards(); renderBadge();
}
/* the book sentence with the word marked, for the card */
function ctxOf(c) {
  const sx = c.ctx || c.ex || ''; if (!sx) return '';
  if (sx.includes('**')) return sx;
  const forms = [...new Set([c.word, ...(c.seen || [])].filter(Boolean).map(x => x.replace(/^to\s+/i, '')))].sort((a, b) => b.length - a.length);
  for (const f of forms) {
    const re = new RegExp(`(^|[^\\p{L}])(${escRe(f)})(?![\\p{L}])`, 'iu');
    const m = sx.match(re); if (m) { const i = m.index + m[1].length; return sx.slice(0, i) + '**' + m[2] + '**' + sx.slice(i + m[2].length); }
  }
  return '';
}
function clozeView(sx) { const p = h('p', { class: 'cloze' }); sx.split('**').forEach((part, i) => p.append(i % 2 ? h('span', { class: 'gap', text: '\u2009'.repeat(2) + '_____' + '\u2009'.repeat(2) }) : part)); return p; }
function renderBadge() { const n = cards.filter(isDue).length; $('#badge').hidden = !n; $('#badge').textContent = n > 99 ? '99+' : n; }
let lvlFilter = 0;
function renderCards() {
  const due = cards.filter(isDue).length;
  $('#dueN').textContent = due; $('#totN').textContent = cards.length;
  $('#startRev').disabled = !due;
  $('#startRev').textContent = due ? t('review') : t('nothingDue');
  const q = $('#cSearch').value.trim().toLowerCase();
  const counts = [0, 0, 0, 0]; cards.forEach(c => counts[lvlCard(c)]++);
  const nvk = cards.filter(c => c.vk).length;
  $('#lvlChips').replaceChildren(...[[0, t('all'), cards.length], [1, t('weak'), counts[1]], [2, t('medium'), counts[2]], [3, t('strong'), counts[3]], ...(nvk ? [[4, '★ ' + t('vkChip'), nvk]] : [])].map(([n, label, k]) =>
    h('button', { class: 'chip' + (lvlFilter === n ? ' on' : ''), type: 'button', onclick: () => { lvlFilter = n; renderCards(); } },
      [n && n < 4 ? h('span', { class: 'lvl l' + n }) : null, label, h('span', { class: 'cnt', text: k })])));
  const list = cards.filter(c => (!q || c.word.toLowerCase().includes(q) || (c.tr || '').toLowerCase().includes(q)) && (!lvlFilter || (lvlFilter === 4 ? c.vk : lvlCard(c) === lvlFilter)))
    .sort((a, b) => lvlCard(a) - lvlCard(b) || (a.due || 0) - (b.due || 0));
  $('#noCards').hidden = cards.length > 0;
  $('#cardList').replaceChildren(...list.map(c => {
    const d = Math.ceil(((c.due || 0) - Date.now()) / DAY);
    return h('li', {}, [
      h('span', { class: 'lvl l' + lvlCard(c) }),
      speakBtn(c.word),
      h('div', { class: 'cw', role: 'button', tabindex: '0', onclick: () => cardSheet({ card: c }), onkeydown: e => { if (e.key === 'Enter') cardSheet({ card: c }); } }, [h('b', { text: c.word }), h('span', { text: c.tr })]),
      h('span', { class: 'when', text: c.vk ? '★' : d <= 0 ? t('today') : t('inDays', d) }),
      h('button', { class: 'more', 'aria-label': t('del'), title: t('del'), text: '×', onclick: () => confirmSheet(t('removeCard', c.word), t('del'), () => removeCard(c)) })]);
  }));
}
/* Anki: tab-separated text with Anki's file headers; front = word + example, back = translation */
function visibleCards() {
  const q = $('#cSearch').value.trim().toLowerCase();
  return cards.filter(c => (!q || c.word.toLowerCase().includes(q) || (c.tr || '').toLowerCase().includes(q)) && (!lvlFilter || lvlCard(c) === lvlFilter))
    .sort((a, b) => lvlCard(a) - lvlCard(b) || (a.due || 0) - (b.due || 0));
}
const escH = x => String(x || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const cell = x => x.replace(/[\t\r\n]+/g, ' ');

const RV = { q: [], done: 0, flipped: false };
function closeReview() { indexKnown(); renderCards(); renderBadge(); checkAch(); conceal($('#review'), 220, () => { document.body.style.overflow = ''; }); }
function showCard() {
  const box = $('#revBody'); RV.flipped = false;
  $('#revLeft').textContent = RV.q.length ? String(RV.q.length) : '';
  if (!RV.q.length) {
    box.replaceChildren(h('div', { class: 'done' }, [h('p', { text: t('sessionDone') }), h('b', { text: RV.done })]),
      h('button', { class: 'btn primary big', text: t('close'), onclick: closeReview }));
    indexKnown(); return;
  }
  const c = RV.q[0];
  const exPlain = c.ex ? c.ex.replace(/\*\*/g, '') : c.word;
  const ctx = ctxOf(c), ctxPlain = ctx.replace(/\*\*/g, ''), lv = lvlCard(c);
  const cloze = lv >= 2 && ctx.includes('**');
  const front = cloze
    ? h('div', { class: 'fc face' }, [h('p', { class: 'src', text: t('clozeHint') }), clozeView(ctx), h('p', { class: 'trl sm', text: c.tr })])
    : h('div', { class: 'fc face' }, [h('div', { class: 'word', text: c.word }), speakBtn(exPlain), c.ex ? h('p', {}, marked(c.ex)) : null]);
  const vkB = lv === 3 ? h('button', { class: 'lnk vkb', type: 'button', text: '★ ' + t('vk'), onclick: async ev => {
    ev.stopPropagation(); c.vk = true; c.upd = Date.now(); RV.q.shift(); RV.done++;
    Store.put('cards', c.id, c).catch(saveFail); toast(t('vkOn')); showCard(); } }) : null;
  const backF = h('div', { class: 'fc face back' }, [
    h('div', { class: 'word sm', text: c.word }), speakBtn(c.word),
    h('p', { class: 'trl', text: c.tr }), c.gram ? h('p', { class: 'gram', text: c.gram }) : null,
    ctx ? h('div', { class: 'ctx' }, [h('p', { class: 'src', text: t('ctxL') + (c.src ? ' · ' + c.src : '') }), h('div', { class: 'ctxrow' }, [h('p', {}, marked(ctx)), speakBtn(ctxPlain)])]) : null,
    c.ex && c.ex !== ctx && c.ex.replace(/\*\*/g, '') !== ctxPlain ? h('p', {}, marked(c.ex)) : null, c.exTr ? h('p', { class: 'ext', text: c.exTr }) : null, vkB]);
  const flipper = h('div', { class: 'flip' }, [front, backF]);
  const card = h('div', { class: 'card3d' }, flipper);
  const showB = h('button', { class: 'btn primary big', text: t('show') });
  const grades = h('div', { class: 'grades', hidden: true }, [[0, 'again'], [2, 'good'], [3, 'easy']].map(([g, k]) =>
    h('button', { class: 'btn g' + g, text: t(k), onclick: () => grade(g) })));
  const flip = () => {
    if (RV.flipped) return;
    RV.flipped = true; flipper.classList.add('flipped'); if (!reduced()) play(card, 'lift'); showB.parentNode.hidden = true; reveal(grades, 'enter');
  };
  showB.onclick = flip; card.onclick = e => { if (!e.target.closest('button')) flip(); };
  box.replaceChildren(card, h('div', { class: 'grades' }, showB), grades);
  if (!reduced()) play(card, 'enter');
}
async function grade(g) {
  const c = RV.q.shift(), now = Date.now(), wasGreen = lvlCard(c) === 3;
  if (g === 0) { c.reps = 0; c.ivl = 0; c.ease = Math.max(1.3, c.ease - .2); c.due = now; RV.q.push(c); }
  else {
    c.ivl = g === 3 ? (c.reps ? Math.round(Math.max(1, c.ivl) * c.ease * 1.3) : 4) : (c.reps === 0 ? 1 : c.reps === 1 ? 3 : Math.round(c.ivl * c.ease));
    if (g === 3) c.ease += .15;
    c.reps++; c.due = now + c.ivl * DAY - 36e5; RV.done++;
  }
  c.upd = now; ST().rev = (ST().rev || 0) + 1; logAdd('rev', 1, false);
  if (!wasGreen && lvlCard(c) === 3) logAdd('green', 1, false);
  { const d = LOG()[dayKey()]; d.cleanRun = g === 0 ? 0 : (d.cleanRun || 0) + 1; d.cleanMax = Math.max(d.cleanMax || 0, d.cleanRun); }
  RV.again = g === 0 ? (RV.again || 0) + 1 : RV.again || 0; RV.easyRun = g === 3 ? (RV.easyRun || 0) + 1 : 0;
  if (RV.again >= 10) flag('again'); if (RV.easyRun >= 20) flag('easy');
  saveSettings();
  const cur = $('#revBody .card3d');
  if (cur && !reduced()) { $$('#revBody .grades button').forEach(b => b.disabled = true); cur.classList.add(g === 0 ? 'outR' : 'outL'); setTimeout(showCard, 200); }
  else showCard();
  Store.put('cards', c.id, c).catch(saveFail);
}

export function init() {
$('#cSearch').addEventListener('input', renderCards);
$('#newCard').addEventListener('click', () => cardSheet({}));
$('#ankiBtn').addEventListener('click', async () => {
  const list = visibleCards(); if (!list.length) { toast(t('ankiNone')); return; }
  const lvlTag = ['', 'weak', 'medium', 'known'];
  const rows = list.map(c => {
    const ex = c.ex ? escH(c.ex).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>') : '';
    const front = `<b>${escH(c.word)}</b>` + (ex ? `<br><br><i>${ex}</i>` : '');
    const back = escH(c.tr) + (c.gram ? `<br><small>${escH(c.gram)}</small>` : '') + (c.exTr ? `<br><br><i>${escH(c.exTr)}</i>` : '');
    const tags = ['dogear', lvlTag[lvlCard(c)], c.src ? 'book::' + c.src.replace(/[^\p{L}\p{N}]+/gu, '_').slice(0, 40) : ''].filter(Boolean).join(' ');
    return [cell(front), cell(back), tags].join('\t');
  });
  const text = ['#separator:tab', '#html:true', '#notetype:Basic', '#deck:Lesezeichen', '#tags column:3', ...rows].join('\n') + '\n';
  const d = new Date(), pad = n => String(n).padStart(2, '0');
  const f = new File([text], `dogear-anki-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.txt`, { type: 'text/plain' });
  if (await giveFile(f)) toast(t('ankiDone', list.length));
});
$('#startRev').onclick = () => {
  RV.q = cards.filter(isDue).sort((a, b) => a.due - b.due).slice(0, 50); RV.done = 0; RV.again = 0; RV.easyRun = 0;
  if (!RV.q.length) return;
  reveal($('#review'), 'enter'); document.body.style.overflow = 'hidden'; showCard();
};
$('#revClose').onclick = closeReview;
document.addEventListener('keydown', e => {
  if ($('#review').hidden || !RV.q.length) return;
  if (e.key === ' ' && !RV.flipped) { e.preventDefault(); $('#revBody .btn.primary')?.click(); }
  else if (RV.flipped && { '1': 0, '2': 2, '3': 3 }[e.key] !== undefined) grade({ '1': 0, '2': 2, '3': 3 }[e.key]);
});
}

export { escRe, bare, markWord, bookSentences, cardSheet, lvlCard, indexKnown, markKnown, removeCard, isDue, setVK, ctxOf, clozeView, renderBadge, lvlFilter, renderCards, visibleCards, escH, cell, RV, closeReview, showCard, grade };
