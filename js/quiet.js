/* Dogear · quiet.js — quiet reading (a tap on the page hides the bars), the footer (page number or minutes
   to the end of the chapter, a thin chapter line), the book's share read in the corner, and the shadow of a page turn */
import { $, h } from './util.js?v=28';
import { S, T, t } from './strings.js?v=28';
import { AA_EXTRA, saveSettings, syncTopColor, toast } from './ui.js?v=28';
import { P, R, clip, page, pageInfo } from './reader.js?v=28';
import { bookLen, chapterRanges } from './readcredit.js?v=28';

const TQ = {
  ru: { footL: 'Внизу страницы', footPages: 'Номер страницы', footTime: 'Время до конца главы', minChap: '%s до конца главы', minBook: '%s до конца книги', mins: '%s мин', hrs: '%s ч %s мин', lessMin: 'меньше минуты', quietTip: 'Тихий режим. Нажмите на страницу, чтобы вернуть панели.', pctL: 'Процент прочитанного', bookPctT: 'Прочитано от всей книги' },
  uk: { footL: 'Унизу сторінки', footPages: 'Номер сторінки', footTime: 'Час до кінця розділу', minChap: '%s до кінця розділу', minBook: '%s до кінця книжки', mins: '%s хв', hrs: '%s год %s хв', lessMin: 'менше хвилини', quietTip: 'Тихий режим. Натисніть на сторінку, щоб повернути панелі.', pctL: 'Відсоток прочитаного', bookPctT: 'Прочитано від усієї книжки' },
  en: { footL: 'At the bottom', footPages: 'Page number', footTime: 'Time left in chapter', minChap: '%s left in chapter', minBook: '%s left in book', mins: '%s min', hrs: '%s h %s min', lessMin: 'under a minute', quietTip: 'Quiet mode. Tap the page to bring the bars back.', pctL: 'Share of the book read', bookPctT: 'Share of the whole book read' },
  de: { footL: 'Unten auf der Seite', footPages: 'Seitenzahl', footTime: 'Zeit bis Kapitelende', minChap: 'noch %s im Kapitel', minBook: 'noch %s im Buch', mins: '%s Min.', hrs: '%s Std. %s Min.', lessMin: 'unter einer Minute', quietTip: 'Ruhiger Modus. Tippe auf die Seite, um die Leisten zurückzuholen.', pctL: 'Gelesener Anteil', bookPctT: 'Gelesener Anteil des ganzen Buchs' }
};
for (const l of Object.keys(TQ)) Object.assign(T[l], TQ[l]);

/* about 170 words a minute: a calm pace for reading in a foreign language (900 characters with spaces) */
const CHARS_PER_MINUTE = 900;

/* ---- quiet reading ---- */
const reader = () => $('#reader');
function setQuiet(on) {
  const r = reader(); if (!r || r.classList.contains('quiet') === on) return;
  r.classList.toggle('quiet', on);
  syncTopColor();   // the strip under the phone's clock: the page colour while quiet
  if (on && !S.quietSeen) { S.quietSeen = true; saveSettings(); toast(t('quietTip')); }
}
const toggleQuiet = () => setQuiet(!reader().classList.contains('quiet'));

/* ---- where the reader is, in characters of the whole book ---- */
function posNow() {
  const b = R.book; if (!b?.lens?.length || !R.paraOff) return null;
  return (R.base || 0) + (R.paraOff[R.p] || 0);
}
const fmtMin = m => m < 1 ? t('lessMin') : m < 60 ? t('mins', Math.round(m)) : t('hrs', Math.floor(m / 60), Math.round(m % 60));
function chapterAt(b, pos) {
  for (const [a, z] of chapterRanges(b)) if (pos >= a && pos < z) return [a, z];
  return null;
}

/* ---- the footer and the corner percentage ---- */
function drawFoot(pct) {
  const b = R.book; if (!b) return;
  const pos = posNow(), ch = pos == null ? null : chapterAt(b, pos);
  /* thin line: how far into this chapter (the whole book when it has no chapters) */
  const [a, z] = ch || [0, bookLen(b)];
  const share = pos != null && z > a ? Math.min(1, Math.max(0, (pos - a) / (z - a))) : null;
  const line = $('#chapLine b'); if (line) line.style.width = share == null ? '0' : (share * 100).toFixed(1) + '%';
  /* page number, or minutes to the end of the chapter */
  if (S.foot === 'time' && pos != null && P.on) {
    const left = Math.max(0, (z - pos) / CHARS_PER_MINUTE);
    $('#pageNo').textContent = t(ch ? 'minChap' : 'minBook', fmtMin(left));
  }
  /* the book's share read, rounded down like an e-reader, so 100 % only at the very end */
  const el = $('#bookPct');
  if (el) {
    const v = Number.isFinite(pct) ? Math.floor(pct) : Math.floor(b.pct || 0);
    el.textContent = v + '%'; el.title = t('bookPctT'); el.classList.toggle('on', S.bookPct !== false);
  }
}

/* ---- a page turn: a soft shadow on the edge the page leaves from ---- */
let turnT = 0;
function shade(dir) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  clip.classList.remove('turn-next', 'turn-prev'); void clip.offsetWidth;
  clip.classList.add(dir > 0 ? 'turn-next' : 'turn-prev');
  clearTimeout(turnT); turnT = setTimeout(() => clip.classList.remove('turn-next', 'turn-prev'), 500);
}

/* rows for the Aa sheet */
function footRows(segOf) {
  return [
    h('div', { class: 'row col' }, [h('span', { text: t('footL') }), segOf([['pages', t('footPages')], ['time', t('footTime')]], () => S.foot === 'time' ? 'time' : 'pages', v => { S.foot = v; setTimeout(() => { $('#reader').dispatchEvent(new Event('dg:foot')); }, 0); })]),
    h('div', { class: 'row' }, [h('span', { text: t('pctL') }), segOf([[true, t('on')], [false, t('off')]], () => S.bookPct !== false, v => { S.bookPct = v; setTimeout(() => drawFoot(), 0); })])
  ];
}

export function init() {
  document.addEventListener('dg:pos', e => drawFoot(e.detail?.pct));
  document.addEventListener('dg:turn', e => { if (P.on) shade(e.detail?.dir || 1); });
  $('#reader').addEventListener('dg:foot', () => pageInfo());
  AA_EXTRA.push(footRows);
  /* a tap on the page outside a word, a selection or a swipe: quiet reading on or off */
  let busy = false;   // a card or bubble was open when the tap started: that tap only closes it
  /* on window, so it runs before anything that closes the card or bubble on the same touch */
  addEventListener('pointerdown', () => { busy = !$('#sheet').hidden || !$('#peek').hidden; }, true);
  page.addEventListener('click', e => {
    if (busy || e.target.closest('.w, a, button, .fin')) return;
    if (P.suppressClick) return;
    const sel = getSelection(); if (sel && !sel.isCollapsed && sel.toString().trim()) return;
    toggleQuiet();
  });
  /* in quiet mode the empty top band brings the bars back too */
  $('#reader .rbar').addEventListener('click', e => { if (reader().classList.contains('quiet')) { e.stopPropagation(); e.preventDefault(); setQuiet(false); } }, true);
  /* leaving the book shows the bars again for next time */
  new MutationObserver(() => { if (reader().hidden) setQuiet(false); }).observe(reader(), { attributes: true, attributeFilter: ['hidden'] });
}

export { setQuiet, toggleQuiet, drawFoot, footRows, posNow, CHARS_PER_MINUTE };
