/* Dogear · ui.js — sheets, toasts, animations, settings screen, navigation */
import { $, $$, h, lsSet, nn } from './util.js?v=28';
import { S, t } from './strings.js?v=28';
import { IDB, Store, saveFail } from './store.js?v=28';
import { loadDict, renderDictNote } from './dict.js?v=28';
import { aiErrText, gKey } from './ai.js?v=28';
import { renderVoices } from './speech.js?v=28';
import { FONTS, fontPicker, registerFont, useFont } from './fonts.js?v=28';
import { renderLib } from './library.js?v=28';
import { P, R, clip, goPage, layoutPages, pageOfPara } from './reader.js?v=28';
import { closeReview, renderCards } from './cards.js?v=28';
import { renderBackup } from './backup.js?v=28';
import { renderQuotes } from './quotes.js?v=28';
import { ST, achReady, renderProfile } from './achievements.js?v=28';
import { flag } from './stats.js?v=28';
import { addMenu, aiMissing, keySheet } from './addbook.js?v=28';
import { renderChallenge, renderGoals, renderLevel, renderWotd } from './goals.js?v=28';
import { DEF, KEY_RE, LIM, cleanText, isFontData } from './safety.js?v=28';

/* ============ UI basics ============ */
let toastT;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 3200); }
/* --- motion helpers: play a CSS animation class; hide after an exit animation --- */
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
function play(el, cls) {
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
}
function reveal(el, cls) { clearTimeout(el._t); el.classList.remove('out'); const was = el.hidden; el.hidden = false; if (was && cls && !reduced()) play(el, cls); }
function conceal(el, ms = 200, done) {
  if (el.hidden) { done?.(); return; }
  clearTimeout(el._t);
  if (reduced()) { el.hidden = true; done?.(); return; }
  el.classList.add('out');
  el._t = setTimeout(() => { el.classList.remove('out'); el.hidden = true; done?.(); }, ms);
}
function openSheet(nodes, modal = false) {
  $('#sheetIn').replaceChildren(...nn([].concat(nodes)));
  reveal($('#sheet'), 'enter');
  if (modal) reveal($('#scrim'), 'enter'); else conceal($('#scrim'), 160);
  $('#sheet').setAttribute('aria-modal', String(modal)); $('#sheet').scrollTop = 0;
}
function closeSheet() { clip.style.transform = ''; conceal($('#sheet'), 180); conceal($('#scrim'), 160); $$('#page .w.on').forEach(x => x.classList.remove('on')); }
function confirmSheet(msg, ok, fn) {
  openSheet([h('p', { class: 'trl', text: msg }), h('div', { class: 'acts' }, [
    h('button', { class: 'btn', text: t('cancel'), onclick: closeSheet }),
    h('button', { class: 'btn primary', text: ok, onclick: () => { closeSheet(); fn(); } })])], true);
}
const spinner = txt => h('div', { class: 'spin', text: txt });
function errView(e, retry) { return h('div', {}, [h('p', { class: 'err', text: aiErrText(e) }), retry && e?.code !== 'off' && e?.code !== 'not_granted' ? h('button', { class: 'btn', text: t('retry'), onclick: retry }) : null, e?.code === 'off' && aiMissing() ? h('button', { class: 'btn primary', type: 'button', text: '✦ ' + t('keyHow'), onclick: () => keySheet() }) : null]); }
function marked(s) { const p = h('span', { class: 'de' }); String(s || '').split('**').forEach((part, i) => p.append(i % 2 ? h('b', { text: part }) : part)); return p; }

function applyLang() {
  document.documentElement.lang = S.lang;
  $$('[data-i]:not(#page *)').forEach(el => { el.textContent = t(el.dataset.i); });
  $$('[data-ph]').forEach(el => { el.placeholder = t(el.dataset.ph); });
  $('#storeNote').textContent = t('books') + ' ' + t(Store.cloud ? 'cloud' : 'local');
  renderDictNote(); renderVoices();
}
function applySettings() {
  const r = document.documentElement;
  r.style.setProperty('--fs', S.size + 'px'); r.style.setProperty('--lh', S.lh);
  r.style.setProperty('--mx', (+S.mx || 0) + 'px'); r.style.setProperty('--pi', (+S.pi || 0) + 'em'); r.style.setProperty('--ps', (+S.ps || 0) + 'em');
  $('#reader').classList.toggle('noarrows', !S.arrows); $('#reader').classList.toggle('wide', !!S.wide); $('#rWide').classList.toggle('on', !!S.wide); $('#reader').classList.toggle('partop', S.par === 'top'); $('#parBar').hidden = S.par !== 'top';
  /* rebuilt to show current values, but not under the finger or keyboard focus of the one being changed */
  const tb = $('#typeBox'); if (tb && !tb.contains(document.activeElement)) tb.replaceChildren(...typeRows(), typePreview(), h('button', { class: 'lnk tyreset', type: 'button', text: '↺ ' + t('tyReset'), onclick: resetType }));
  if ($('#fontDel')) $('#fontDel').hidden = !FONTS.custom;
  r.dataset.skin = S.skin; lsSet('dg-skin', S.skin);
  if (S.skin === 'dark' && achReady && !ST().dark) setTimeout(() => flag('dark'), 0);
  useFont(S.rf); $('#page').classList.toggle('just', !!S.just);
  const fb = $('#fontBox'); if (fb) fb.replaceWith(Object.assign(fontPicker(), { id: 'fontBox' }));
  $('#page').classList.toggle('hl', !!S.hl);
  for (const [id, val] of [['#segLang', S.lang], ['#segTl', S.tl], ['#segLh', String(S.lh)], ['#segSkin', S.skin], ['#segHl', S.hl ? '1' : '0'], ['#segHard', S.hard ? '1' : '0'], ['#segPar', S.par || 'off'], ['#segArr', S.arrows ? '1' : '0'], ['#segSay', S.say ? '1' : '0'], ['#segWide', S.wide ? '1' : '0'], ['#segAi', S.aiP === 'gemini' ? 'gemini' : 'auto']])
    $$(id + ' button').forEach(b => b.classList.toggle('on', b.dataset.v === val));
  applyLang();
}
let setT;
const writeSettings = () => { setT = 0; const at = Date.now(); lsSet('dg-set', JSON.stringify(S)); lsSet('dg-set-at', String(at)); Store.put('kv', 'settings', { v: 2, at, ...S }).catch(saveFail); };
function saveSettings() { applySettings(); clearTimeout(setT); setT = setTimeout(writeSettings, 800); }
/* a change made just before closing or reloading the page is still saved */
const flushSettings = () => { if (setT) { clearTimeout(setT); writeSettings(); } };
addEventListener('pagehide', flushSettings);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushSettings(); });
/* − value + rows for the text settings */
function stepper(label, get, set, min, max, step, fmt = v => String(v)) {
  const out = h('output', { text: fmt(get()) });
  const go = d => { const v = Math.round(Math.min(max, Math.max(min, get() + d * step)) * 100) / 100; set(v); out.textContent = fmt(v); saveSettings(); relayout(); };
  return h('div', { class: 'row step' }, [h('span', { text: label }), h('div', { class: 'stepper' }, [
    h('button', { type: 'button', class: 'btn', text: '−', 'aria-label': '−', onclick: () => go(-1) }), out,
    h('button', { type: 'button', class: 'btn', text: '+', 'aria-label': '+', onclick: () => go(1) })])]);
}
const typeRows = () => [
  stepper(t('textSize'), () => S.size, v => { S.size = v; if (v >= 32) flag('big'); }, 12, 32, 1),
  stepper(t('lhL'), () => +S.lh, v => S.lh = v, 1.1, 2.2, .05, v => v.toFixed(2)),
  stepper(t('mxL'), () => +S.mx, v => S.mx = v, 0, 60, 2),
  stepper(t('piL'), () => +S.pi, v => S.pi = v, 0, 4, .1, v => v.toFixed(1)),
  stepper(t('psL'), () => +S.ps, v => S.ps = v, 0, 2, .1, v => v.toFixed(1))
];
/* a live sample of the reading text, with the same font, size, spacing and margins as the reader */
const typePreview = () => h('div', { class: 'typrev', 'aria-label': t('tyPrev') }, [h('small', { class: 'src', text: t('tyPrev') }),
  h('div', { class: 'typrev-page' + (S.just ? ' just' : '') }, [
    h('p', { text: 'Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do.' }),
    h('p', { text: 'So she was considering in her own mind, as well as she could, whether the pleasure of making a daisy-chain would be worth the trouble.' })])]);
/* back to the starting values of the text settings (the font stays) */
function resetType() {
  for (const k of ['size', 'lh', 'mx', 'pi', 'ps']) S[k] = DEF[k];
  document.activeElement?.blur?.(); saveSettings(); relayout(); toast(t('tyResetDone'));
}
function setFont(d) { S.size = Math.max(12, Math.min(32, S.size + d)); if (S.size >= 32) flag('big'); saveSettings(); relayout(); }
function relayout() { if (P.on && R.book && !$('#reader').hidden) requestAnimationFrame(() => { const p = R.p; layoutPages(); goPage(pageOfPara(p), false); }); }

async function renderUsage() {
  try { const e = await navigator.storage.estimate(); $('#usage').textContent = t('usage', (e.usage / 1048576).toFixed(1)); } catch { $('#usage').textContent = ''; }
}
const VIEWS = ['lib', 'cards', 'quotes', 'prof', 'set'];
let curView = 'lib';
function show(v) {
  const dir = Math.sign(VIEWS.indexOf(v) - VIEWS.indexOf(curView)); curView = v;
  for (const k of VIEWS) $('#v-' + k).hidden = k !== v;
  scrollTo(0, 0);
  if (dir && !reduced()) play($('#v-' + v), 'enter');
  $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  if (v === 'cards') renderCards();
  if (v === 'set') { renderUsage(); renderVoices(); renderBackup(); }
  if (v === 'cards') renderBackup();
  if (v === 'quotes') renderQuotes();
  if (v === 'prof') { renderProfile(); renderLevel(); renderGoals(); renderChallenge(); }
  if (v === 'lib') { renderWotd(); renderChallenge(); }
  scrollTo(0, 0);
}

/* the strip under the phone's clock and battery takes the colour of what is under it: the reader's top bar while
   a book is open, the page colour elsewhere (iPhone reads it from the theme-color tag) */
/* the colour the top will have once any fade is over: the bar is coloured only in the sepia skin, and not in quiet reading */
let probe = null;
function colorOf(v) {
  if (!probe) { probe = document.createElement('i'); probe.style.cssText = 'position:absolute;width:0;height:0;transition:none;pointer-events:none'; document.body.append(probe); }
  probe.style.background = v; return getComputedStyle(probe).backgroundColor;
}
function syncTopColor() {
  const m = document.querySelector('meta[name=theme-color]'); if (!m) return;
  const rd = $('#reader'), inBook = rd && !rd.hidden && !rd.classList.contains('quiet');
  const c = colorOf(inBook && document.documentElement.dataset.skin === 'sepia' ? 'var(--bar)' : 'var(--bg)');
  if (c && c !== 'rgba(0, 0, 0, 0)' && m.content !== c) m.content = c;
}
export function init() {
new MutationObserver(() => requestAnimationFrame(syncTopColor)).observe($('#reader'), { attributes: true, attributeFilter: ['hidden', 'class'] });
new MutationObserver(() => requestAnimationFrame(syncTopColor)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-skin', 'data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => requestAnimationFrame(syncTopColor));
requestAnimationFrame(syncTopColor);
$('#scrim').addEventListener('click', closeSheet);
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#sheet').hidden) closeSheet(); else if (!$('#review').hidden) closeReview(); } });
$$('#segLang button').forEach(b => b.onclick = () => { if (S.lang !== b.dataset.v) flag('lang'); S.lang = b.dataset.v; saveSettings(); renderLib(); renderCards(); });
$$('#segTl button').forEach(b => b.onclick = () => { if (S.tl !== b.dataset.v) flag('lang'); S.tl = b.dataset.v; saveSettings(); loadDict(); });
$('#fontBox').replaceWith(Object.assign(fontPicker(), { id: 'fontBox' }));
$$('#segLh button').forEach(b => b.onclick = () => { S.lh = +b.dataset.v; saveSettings(); });
$$('#segSkin button').forEach(b => b.onclick = () => { S.skin = b.dataset.v; saveSettings(); });
$$('#segHl button').forEach(b => b.onclick = () => { S.hl = b.dataset.v === '1'; saveSettings(); });
$$('.sz').forEach(b => b.onclick = () => setFont(+b.dataset.d));
$$('#segAi button').forEach(b => b.onclick = () => { S.aiP = b.dataset.v; saveSettings(); });
$('#fontFile').addEventListener('change', async e => {
  const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
  if (f.size > LIM.fileFont) { toast(t('fontBad')); return; }
  const name = cleanText(f.name, 200).replace(/\.(ttf|otf|woff2?)$/i, '').replace(/\[[^\]]*\]/g, '').replace(/[-_]+/g, ' ').trim().slice(0, 40) || 'My font';
  try { const data = await f.arrayBuffer(); if (!isFontData(data)) throw new Error('not a font'); await registerFont(name, data); await IDB.put('kv', 'font-custom', { name, data }); }
  catch (er) { console.warn(er); toast(t('fontBad')); return; }
  S.rf = 'custom'; saveSettings(); relayout(); toast(t('fontOk', name));
});
$('#fontDel').addEventListener('click', async () => {
  delete FONTS.custom; IDB.put('kv', 'font-custom', null).catch(() => {});
  if (S.rf === 'custom') S.rf = 'literata';
  saveSettings(); relayout();
});
$('#keyHow').addEventListener('click', () => keySheet());
$('#addBook').addEventListener('click', () => addMenu());
$('#goalRing').addEventListener('click', () => show('prof'));
$('#gKey').value = gKey();
$('#gKey').addEventListener('change', e => { const k = e.target.value.trim(); if (k && !KEY_RE.test(k)) { toast(t('badKey')); return; } lsSet('dg-gkey', k); });
$$('#nav button').forEach(b => b.onclick = () => { b.blur(); show(b.dataset.v); });
}

/* extra rows for the reader's Aa sheet, added by other modules (quiet.js) */
const AA_EXTRA = [];
export { AA_EXTRA, toastT, toast, reduced, play, reveal, conceal, openSheet, closeSheet, confirmSheet, spinner, errView, marked, applyLang, applySettings, syncTopColor, setT, saveSettings, stepper, typeRows, setFont, relayout, renderUsage, VIEWS, curView, show };
