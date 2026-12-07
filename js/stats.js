/* Dogear · stats.js — daily log, reading time, statistics, secret achievements */
import { $, h } from './util.js?v=28';
import { S, T, t } from './strings.js?v=28';
import { saveSettings } from './ui.js?v=28';
import { cards } from './library.js?v=28';
import { clip, scroller } from './reader.js?v=28';
import { INK, PICS } from './backup.js?v=28';
import { quotes } from './quotes.js?v=28';
import { ACH, ST, __set_achVal, achVal, checkAch, dayKey, doneBooks, greenN, keyDay, shiftDay, streakInfo } from './achievements.js?v=28';

/* ============ daily log: reading time, pages, lookups, reviews ============ */
const T3 = {
  ru: { statsT: 'Статистика', pDay: 'День', pWeek: 'Неделя', pMonth: 'Месяц', pAll: 'Всё время', mTime: 'Время чтения', mPages: 'Страниц', mNew: 'Новых слов', mRev: 'Повторений', mLook: 'Слов посмотрено', mQuotes: 'Цитат', mBooks: 'Прочитано книг', mGreen: 'Выучено слов', minU: 'мин', hU: 'ч', chD: 'Минуты чтения по дням', chM: 'Часы чтения по месяцам', chH: 'Минуты чтения по часам',
    d_caesar: 'Открыть 3 разные книги за один день', d_lang: 'Переключить язык', d_tts: 'Послушать произношение 10 раз', d_del: 'Удалить карточку', d_dark: 'Включить тёмную тему', d_again: 'Нажать «Не знаю» 10 раз за одно повторение', d_easy: 'Нажать «Легко» 20 раз подряд', d_big: 'Выкрутить текст на максимум', d_longq: 'Сохранить цитату длиннее 500 знаков', d_hour: 'Читать 60 минут за один день' },
  uk: { statsT: 'Статистика', pDay: 'День', pWeek: 'Тиждень', pMonth: 'Місяць', pAll: 'Увесь час', mTime: 'Час читання', mPages: 'Сторінок', mNew: 'Нових слів', mRev: 'Повторень', mLook: 'Слів переглянуто', mQuotes: 'Цитат', mBooks: 'Прочитано книжок', mGreen: 'Вивчено слів', minU: 'хв', hU: 'год', chD: 'Хвилини читання по днях', chM: 'Години читання по місяцях', chH: 'Хвилини читання по годинах',
    d_caesar: 'Відкрити 3 різні книжки за один день', d_lang: 'Перемкнути мову', d_tts: 'Послухати вимову 10 разів', d_del: 'Видалити картку', d_dark: 'Увімкнути темну тему', d_again: 'Натиснути «Не знаю» 10 разів за одне повторення', d_easy: 'Натиснути «Легко» 20 разів поспіль', d_big: 'Викрутити текст на максимум', d_longq: 'Зберегти цитату довшу за 500 знаків', d_hour: 'Читати 60 хвилин за один день' },
  en: { statsT: 'Statistics', pDay: 'Day', pWeek: 'Week', pMonth: 'Month', pAll: 'All time', mTime: 'Reading time', mPages: 'Pages', mNew: 'New words', mRev: 'Reviews', mLook: 'Words looked up', mQuotes: 'Quotes', mBooks: 'Books finished', mGreen: 'Words learned', minU: 'min', hU: 'h', chD: 'Minutes read per day', chM: 'Hours read per month', chH: 'Minutes read per hour',
    d_caesar: 'Open 3 different books in one day', d_lang: 'Switch the language', d_tts: 'Listen to a pronunciation 10 times', d_del: 'Delete a card', d_dark: 'Turn on the dark theme', d_again: 'Press “Don’t know” 10 times in one review', d_easy: 'Press “Easy” 20 times in a row', d_big: 'Turn the text size all the way up', d_longq: 'Save a quote longer than 500 characters', d_hour: 'Read for 60 minutes in one day' },
  de: { statsT: 'Statistik', pDay: 'Tag', pWeek: 'Woche', pMonth: 'Monat', pAll: 'Gesamt', mTime: 'Lesezeit', mPages: 'Seiten', mNew: 'Neue Wörter', mRev: 'Wiederholungen', mLook: 'Nachgeschlagen', mQuotes: 'Zitate', mBooks: 'Gelesene Bücher', mGreen: 'Gelernte Wörter', minU: 'Min.', hU: 'Std.', chD: 'Leseminuten pro Tag', chM: 'Lesestunden pro Monat', chH: 'Leseminuten pro Stunde',
    d_caesar: 'An einem Tag 3 verschiedene Bücher öffnen', d_lang: 'Die Sprache wechseln', d_tts: '10-mal die Aussprache anhören', d_del: 'Eine Karte löschen', d_dark: 'Das dunkle Design einschalten', d_again: 'In einer Wiederholung 10-mal „Weiß ich nicht“ drücken', d_easy: '20-mal hintereinander „Leicht“ drücken', d_big: 'Die Schrift ganz groß stellen', d_longq: 'Ein Zitat mit über 500 Zeichen speichern', d_hour: 'An einem Tag 60 Minuten lesen' }
};
const FLAGS = { caesar: 'caesar', lang: 'lang', del: 'del', dark: 'dark', again: 'again', easy: 'easy', big: 'big', longq: 'longq' };
let achVal0;
function flag(k) { const st = ST(); if (st[k]) return; st[k] = 1; saveSettings(); checkAch(); }

const LOG = () => { const st = ST(); return st.log && typeof st.log === 'object' ? st.log : (st.log = {}); };
function logAdd(field, n = 1, save = true) {
  const k = dayKey(), L = LOG(), d = L[k] || (L[k] = {});
  d[field] = (d[field] || 0) + n;
  const hr = new Date().getHours();
  if (field === 'sec') { const hh = d.hs || (d.hs = []); hh[hr] = (hh[hr] || 0) + n; }
  if (save) saveSettings();
}
/* reading time: counted while the book is open, the page is visible and you touched it in the last 90 s */
let lastAct = 0, tickN = 0;

/* ---- statistics by period ---- */
let statP = 'week';
function periodDays(p) {
  const today = dayKey();
  if (p === 'day') return [today];
  const n = p === 'week' ? 7 : 30, out = [];
  for (let i = n - 1; i >= 0; i--) out.push(shiftDay(today, -i));
  return out;
}
const fmtMin = sec => { const m = Math.round(sec / 60); return m >= 60 ? `${Math.floor(m / 60)} ${t('hU')} ${m % 60} ${t('minU')}` : `${m} ${t('minU')}`; };
function renderStats() {
  const L = LOG(), all = statP === 'all', days = all ? null : new Set(periodDays(statP));
  const inP = ms => all || days.has(dayKey(ms));
  const sum = f => Object.entries(L).reduce((x, [k, d]) => x + (all || days.has(k) ? d[f] || 0 : 0), 0);
  const pages = sum('pg') + (all ? 0 : 0), rev = all ? Math.max(sum('rev'), achVal(ACH.find(a => a.id === 'rev1000'), streakInfo())) : sum('rev');
  const tiles = [
    [fmtMin(sum('sec')), 'mTime'], [pages, 'mPages'], [cards.filter(c => c.created && inP(c.created)).length, 'mNew'], [rev, 'mRev'],
    [sum('look'), 'mLook'], [quotes.filter(q => inP(q.at)).length, 'mQuotes'],
    [all ? doneBooks().length : doneBooks().filter(b => b.doneAt && inP(b.doneAt)).length, 'mBooks']
  ];
  if (all) tiles.push([greenN(), 'mGreen']);
  const seg = h('div', { class: 'seg statseg' }, [['day', 'pDay'], ['week', 'pWeek'], ['month', 'pMonth'], ['all', 'pAll']].map(([v, k]) =>
    h('button', { class: statP === v ? 'on' : '', type: 'button', text: t(k), onclick: () => { statP = v; renderStats(); } })));
  /* chart: per hour today, per day for a week or month, per month for all time */
  let bars = [], title = '';
  if (statP === 'day') {
    const hs = L[dayKey()]?.hs || [];
    bars = Array.from({ length: 24 }, (_, i) => [hs[i] || 0, i % 6 === 0 ? String(i) : '']); title = t('chH');
    bars = bars.map(([v, l]) => [Math.round(v / 60), l]);
  } else if (!all) {
    const ds = periodDays(statP);
    bars = ds.map((k, i) => [Math.round((L[k]?.sec || 0) / 60), statP === 'week' ? keyDay(k).toLocaleDateString(S.lang, { weekday: 'short' }) : (i % 5 === 4 ? String(keyDay(k).getDate()) : '')]);
    title = t('chD');
  } else {
    const m = new Map();
    for (const [k, d] of Object.entries(L)) { const mk = k.slice(0, 7); m.set(mk, (m.get(mk) || 0) + (d.sec || 0)); }
    const now = new Date(); const ms = [];
    for (let i = 11; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); ms.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`); }
    bars = ms.map(mk => [Math.round((m.get(mk) || 0) / 360) / 10, new Date(+mk.slice(0, 4), +mk.slice(5) - 1, 1).toLocaleDateString(S.lang, { month: 'narrow' })]);
    title = t('chM');
  }
  const max = Math.max(1, ...bars.map(b => b[0]));
  const chart = h('div', { class: 'chart' }, [h('p', { class: 'chtitle', text: title }), h('div', { class: 'bars' + (bars.length > 12 ? ' dense' : '') }, bars.map(([v, l], i) =>
    h('div', { class: 'bcol', title: String(v) }, [h('span', { class: 'bv', text: v && bars.length <= 12 ? String(v) : '' }), h('i', { style: `height:${v / max * 100}%;--d:${i * 18}ms` }), h('small', { text: l })])))]);
  $('#statBox').replaceChildren(h('h2', { class: 'sttitle', text: t('statsT') }), seg,
    h('div', { class: 'stats' }, tiles.map(([n, k]) => h('div', { class: 'stat' }, [h('b', { text: typeof n === 'number' ? n.toLocaleString(S.lang) : n }), h('span', { text: t(k) })]))),
    chart);
}

export function init() {
for (const l of Object.keys(T3)) Object.assign(T[l], T3[l]);
Object.assign(PICS, {
  caesar: `<path d="M14 40q-6-14 4-26M50 40q6-14-4-26" stroke="#1d8a57" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#5cb85c" stroke="${INK}" stroke-width="1.5"><ellipse cx="12" cy="30" rx="3" ry="6" transform="rotate(-20 12 30)"/><ellipse cx="13" cy="20" rx="3" ry="6" transform="rotate(20 13 20)"/><ellipse cx="20" cy="13" rx="3" ry="6" transform="rotate(50 20 13)"/><ellipse cx="52" cy="30" rx="3" ry="6" transform="rotate(20 52 30)"/><ellipse cx="51" cy="20" rx="3" ry="6" transform="rotate(-20 51 20)"/><ellipse cx="44" cy="13" rx="3" ry="6" transform="rotate(-50 44 13)"/></g><rect x="18" y="42" width="10" height="14" rx="1" fill="#e0592e" stroke="${INK}" stroke-width="2"/><rect x="27" y="38" width="10" height="18" rx="1" fill="#2f6fd6" stroke="${INK}" stroke-width="2"/><rect x="36" y="44" width="10" height="12" rx="1" fill="#e8b923" stroke="${INK}" stroke-width="2"/>`,
  lang: `<circle cx="26" cy="34" r="18" fill="#4a90c2" stroke="${INK}" stroke-width="2.5"/><path d="M8 34h36M26 16q-10 18 0 36M26 16q10 18 0 36" stroke="#fff" stroke-width="2" fill="none"/><path d="M38 6h20a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-9l-6 6v-6h-5a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z" fill="#fff" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><text x="48" y="19" font-size="10" font-weight="700" font-family="sans-serif" text-anchor="middle" fill="#e0592e">A文</text>`,
  tts: `<circle cx="24" cy="30" r="14" fill="#f2c9a0" stroke="${INK}" stroke-width="2.5"/><circle cx="20" cy="27" r="2" fill="${INK}"/><path d="M26 34q-4 6-8 0z" fill="#c0392b" stroke="${INK}" stroke-width="1.5"/><path d="M14 44v12h20V44" fill="#2f6fd6" stroke="${INK}" stroke-width="2.5"/><path d="M44 22q6 8 0 16M50 16q12 14 0 28" stroke="#e0592e" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  del: `<path d="M16 24h32l-3 32H19z" fill="#9aa3ad" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 24h40M26 24v-6h12v6" stroke="${INK}" stroke-width="2.5" fill="none"/><path d="M26 32v18M32 32v18M38 32v18" stroke="${INK}" stroke-width="2"/><rect x="34" y="4" width="20" height="14" rx="2" fill="#fff" stroke="${INK}" stroke-width="2" transform="rotate(20 44 11)"/>`,
  dark: `<circle cx="34" cy="28" r="18" fill="#2b2b44" stroke="${INK}" stroke-width="2.5"/><circle cx="42" cy="22" r="14" fill="var(--soft,#eee)"/><path d="M12 58L34 30" stroke="#e2452b" stroke-width="5" stroke-linecap="round"/><path d="M10 60l6-6" stroke="#555" stroke-width="7" stroke-linecap="round"/><circle cx="18" cy="16" r="1.5" fill="#ffe14d"/><circle cx="54" cy="44" r="1.5" fill="#ffe14d"/>`,
  again: `<circle cx="32" cy="38" r="18" fill="#f2c9a0" stroke="${INK}" stroke-width="2.5"/><circle cx="26" cy="36" r="3" fill="#fff" stroke="${INK}" stroke-width="1.5"/><circle cx="38" cy="34" r="4" fill="#fff" stroke="${INK}" stroke-width="1.5"/><circle cx="26" cy="36" r="1.2" fill="${INK}"/><circle cx="39" cy="35" r="1.6" fill="${INK}"/><path d="M26 47q6-3 12 1" stroke="${INK}" stroke-width="2" fill="none"/><text x="14" y="16" font-size="14" font-weight="700" font-family="sans-serif" fill="#e0592e">?</text><text x="28" y="12" font-size="12" font-weight="700" font-family="sans-serif" fill="#2f6fd6">?</text><text x="44" y="18" font-size="14" font-weight="700" font-family="sans-serif" fill="#1d8a57">?</text>`,
  easy: `<circle cx="32" cy="34" r="20" fill="#ffd34d" stroke="${INK}" stroke-width="2.5"/><path d="M14 28h36" stroke="${INK}" stroke-width="2.5"/><path d="M16 28h12v4a6 6 0 0 1-12 0zM36 28h12v4a6 6 0 0 1-12 0z" fill="${INK}"/><path d="M24 44q8 6 16 0" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  big: `<circle cx="20" cy="36" r="11" fill="#dfeffc" stroke="${INK}" stroke-width="3"/><circle cx="44" cy="36" r="11" fill="#dfeffc" stroke="${INK}" stroke-width="3"/><path d="M31 36h2M9 34L4 26M55 34l5-8" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><text x="32" y="18" font-size="16" font-weight="800" font-family="Georgia,serif" text-anchor="middle" fill="#e0592e">A+</text>`,
  longq: `<path d="M14 10h32v44H14z" fill="#f4ead3" stroke="${INK}" stroke-width="2.5"/><ellipse cx="14" cy="10" rx="5" ry="3" fill="#d9c79f" stroke="${INK}" stroke-width="2"/><ellipse cx="46" cy="54" rx="5" ry="3" fill="#d9c79f" stroke="${INK}" stroke-width="2"/><path d="M20 18h20M20 24h20M20 30h20M20 36h20M20 42h14" stroke="#9b8d6e" stroke-width="2.5" stroke-linecap="round"/><text x="52" y="22" font-size="18" font-family="Georgia,serif" fill="#e0592e">❞</text>`,
  hour: `<path d="M18 8h28M18 56h28" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M20 8q0 16 12 24q-12 8-12 24h24q0-16-12-24q12-8 12-24z" fill="#fff8d6" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 50q8-8 16 0z" fill="#e8b923"/><path d="M27 18h10l-5 8z" fill="#e8b923"/>`
});
ACH.find(a => a.id === 'backup').secret = true;
ACH.push(
  { id: 'caesar', cat: 'misc', goal: 1, pic: 'caesar', d: 'd_caesar', secret: true, name: ['Гай Юлий Цезарь', 'Гай Юлій Цезар', 'Main Quest? Side Quests.', 'Multitasking-Meister'] },
  { id: 'lang', cat: 'misc', goal: 1, pic: 'lang', d: 'd_lang', secret: true, name: ['Ду ю спик инглиш?', 'Ду ю спік інгліш?', '¿Hablas español?', 'Do you speak English?'] },
  { id: 'tts', cat: 'misc', goal: 10, pic: 'tts', d: 'd_tts', secret: true, name: ['Говорящая голова', 'Говорюча голова', 'Talking Head', 'Sprechender Kopf'] },
  { id: 'del', cat: 'misc', goal: 1, pic: 'del', d: 'd_del', secret: true, name: ['Не очень-то и хотелось', 'Не дуже й хотілося', 'Never Liked You Anyway', 'Brauch ich eh nicht'] },
  { id: 'dark', cat: 'misc', goal: 1, pic: 'dark', d: 'd_dark', secret: true, name: ['Тёмная сторона', 'Темний бік', 'Come to the Dark Side', 'Die dunkle Seite der Macht'] },
  { id: 'again', cat: 'misc', goal: 1, pic: 'again', d: 'd_again', secret: true, name: ['Ничего не понял, но очень интересно', 'Нічого не зрозумів, але дуже цікаво', 'I Have No Idea What I’m Doing', 'Ich verstehe nur Bahnhof'] },
  { id: 'easy', cat: 'misc', goal: 1, pic: 'easy', d: 'd_easy', secret: true, name: ['Изи катка', 'Ізі катка', 'Too Easy', 'Easy Peasy'] },
  { id: 'big', cat: 'misc', goal: 1, pic: 'big', d: 'd_big', secret: true, name: ['Где мои очки?', 'Де мої окуляри?', 'Where Are My Glasses?', 'Wo ist meine Brille?'] },
  { id: 'longq', cat: 'misc', goal: 1, pic: 'longq', d: 'd_longq', secret: true, name: ['Это не цитата, это глава', 'Це не цитата, це розділ', 'That’s Not a Quote, That’s a Chapter', 'Das ist kein Zitat, das ist ein Kapitel'] },
  { id: 'hour', cat: 'misc', goal: 60, pic: 'hour', d: 'd_hour', name: ['Залип', 'Залип', 'Lost Track of Time', 'Versunken'] }
);
achVal0 = achVal;
__set_achVal((a, si) => {
  const st = ST();
  if (FLAGS[a.id]) return st[FLAGS[a.id]] ? 1 : 0;
  if (a.id === 'tts') return st.tts || 0;
  if (a.id === 'hour') return Math.round(Math.max(0, ...Object.values(LOG()).map(d => d.sec || 0)) / 60);
  if (a.id === 'binge') return Math.max(achVal0(a, si), ...Object.values(LOG()).map(d => d.pg || 0));
  return achVal0(a, si);
});
for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true, capture: true });
scroller.addEventListener('scroll', () => { lastAct = Date.now(); }, { passive: true });
clip.addEventListener('scroll', () => { lastAct = Date.now(); }, { passive: true });
/* reading time is counted in readcredit.js, together with pages, by the same rules */
}

export { T3, FLAGS, achVal0, flag, LOG, logAdd, lastAct, tickN, statP, periodDays, fmtMin, renderStats };
