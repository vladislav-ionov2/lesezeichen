/* Dogear · achievements.js — streak, profile, achievements and their pictures */
import { $, h, lsGet } from './util.js?v=28';
import { S, t } from './strings.js?v=28';
import { conceal, openSheet, play, reduced, reveal, saveSettings, show } from './ui.js?v=28';
import { books, cards } from './library.js?v=28';
import { lvlCard } from './cards.js?v=28';
import { FLAME, fmtDate, picSvg } from './backup.js?v=28';
import { quotes } from './quotes.js?v=28';
import { logAdd, renderStats } from './stats.js?v=28';
import { goalTick, renderGoals, renderLevel } from './goals.js?v=28';
import { bookFinished } from './readcredit.js?v=28';

/* ============ streak, stats, achievements ============ */
const dayKey = (ms = Date.now()) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const keyDay = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const shiftDay = (k, n) => { const d = keyDay(k); d.setDate(d.getDate() + n); return dayKey(d.getTime()); };
const ST = () => (S.st && typeof S.st === 'object' ? S.st : (S.st = {}));
function cardDays() { const m = new Map(); for (const c of cards) { if (!c.created) continue; const k = dayKey(c.created); m.set(k, (m.get(k) || 0) + 1); } return m; }
function streakInfo() {
  const m = cardDays(), today = dayKey(), ok = k => (m.get(k) || 0) >= 3;
  let k = ok(today) ? today : shiftDay(today, -1), cur = 0;
  while (ok(k) && cur < 999) { cur++; k = shiftDay(k, -1); }
  let best = 0, run = 0, prev = null;
  for (const d of [...m.keys()].filter(ok).sort()) { run = prev && shiftDay(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  return { cur: Math.min(999, cur), best: Math.min(999, Math.max(best, cur)), today: m.get(today) || 0, ok, m };
}
let BUILTIN = ['The Adventures of Buster Bear', "Alice's Adventures in Wonderland"];
const greenN = () => cards.filter(c => lvlCard(c) === 3).length;
/* finished books that count: on the "Finished" shelf and really read (see readcredit.js) */
const doneBooks = () => books.filter(bookFinished);
const N = { ru: 'ru', uk: 'uk', en: 'en', de: 'de' };
/* name: [ru, uk, en, de] */
const ACH = [
  { id: 'b1', cat: 'books', goal: 1, pic: 'b1', name: ['Вкатун', 'Перший пішов', 'Hello There', 'Neuland'] },
  { id: 'b10', cat: 'books', goal: 10, pic: 'b10', name: ['Студент', 'Вічний студент', 'Big Brain Time', 'Ehrenmann'] },
  { id: 'b25', cat: 'books', goal: 25, pic: 'b25', name: ['Завсегдатай библиотеки', 'Завсідник бібліотеки', 'Main Character Energy', 'Leseratte'] },
  { id: 'b50', cat: 'books', goal: 50, pic: 'b50', name: ['Ходячая энциклопедия', 'Ходяча енциклопедія', 'Built Different', 'Klugscheißer'] },
  { id: 'b100', cat: 'books', goal: 100, pic: 'b100', name: ['Аристократ', 'Аристократ', 'A Gentleman and a Scholar', 'Bildungsbürger'] },
  { id: 'b250', cat: 'books', goal: 250, pic: 'b250', name: ['Книжный червь', 'Книжковий хробак', 'Touch Grass? Never.', 'Bücherwurm'] },
  { id: 'w100', cat: 'words', goal: 100, pic: 'w100', name: ['«Как дела?»', '«Як справи?»', 'How Do You Do, Fellow Kids?', 'Läuft bei dir'] },
  { id: 'w1000', cat: 'words', goal: 1000, pic: 'w1000', name: ['Шаурму, пожалуйста', 'Паляницю, будь ласка', 'A cup of cappuccino, please!', 'Ein Brötchen, bitte'] },
  { id: 'w5000', cat: 'words', goal: 5000, pic: 'w5000', name: ['За гранью добра и зла', 'По той бік добра і зла', 'Beyond Good and Evil', 'Jenseits von Gut und Böse'] },
  { id: 's3', cat: 'streak', goal: 3, pic: 's3', name: ['Проходимец', 'Пройдисвіт', 'Just Passing Through', 'Durchreisender'] },
  { id: 's7', cat: 'streak', goal: 7, pic: 's7', name: ['Постоянный клиент', 'Постійний клієнт', 'The Usual, Sir?', 'Stammkunde'] },
  { id: 's30', cat: 'streak', goal: 30, pic: 's30', name: ['Местный житель', 'Місцевий', 'Local Legend', 'Urgestein'] },
  { id: 'q1', cat: 'quotes', goal: 1, pic: 'q1', name: ['Волчья мудрость', 'Вовча мудрість', 'Sigma Grindset', 'Kalenderspruch'] },
  { id: 'q10', cat: 'quotes', goal: 10, pic: 'q10', name: ['Статус в аське', 'Статус в асьці', 'Facebook Status, 2009', 'WhatsApp-Status'] },
  { id: 'q50', cat: 'quotes', goal: 50, pic: 'q50', name: ['Пацан сказал — пацан процитировал', 'Пацан сказав — пацан процитував', 'Quote Me on That', 'Zitat Ende'] },
  { id: 'q100', cat: 'quotes', goal: 100, pic: 'q100', name: ['Сам себе Конфуций', 'Сам собі Конфуцій', 'Confucius Says', 'Konfuzius sagt'] },
  { id: 'card1', cat: 'misc', goal: 1, pic: 'card1', d: 'd_card1', name: ['Первая ласточка', 'Перша ластівка', 'First Swallow', 'Der erste Schritt'] },
  { id: 'rev1000', cat: 'misc', goal: 1000, pic: 'rev1000', d: 'd_rev', name: ['Повторение — мать учения', 'Повторення — мати навчання', 'Practice Makes Perfect', 'Übung macht den Meister'] },
  { id: 'owl', cat: 'misc', goal: 1, pic: 'owl', d: 'd_owl', name: ['Сова', 'Сова', 'Night Owl', 'Nachteule'] },
  { id: 'lark', cat: 'misc', goal: 1, pic: 'lark', d: 'd_lark', name: ['Жаворонок', 'Жайворонок', 'Early Bird', 'Der frühe Vogel'] },
  { id: 'binge', cat: 'misc', goal: 50, pic: 'binge', d: 'd_binge', name: ['Книжный запой', 'Книжковий запій', 'Binge Reader', 'Lesemarathon'] },
  { id: 'brain', cat: 'misc', goal: 1, pic: 'brain', d: 'd_brain', name: ['Галактический мозг', 'Галактичний мозок', 'Galaxy Brain', 'Galaxy Brain'] },
  { id: 'own', cat: 'misc', goal: 1, pic: 'own', d: 'd_own', name: ['Со своим самоваром', 'Зі своїм салом', 'BYOB: Bring Your Own Book', 'Selbst mitgebracht'] },
  { id: 'backup', cat: 'misc', goal: 1, pic: 'backup', d: 'd_backup', name: ['Параноик', 'Параноїк', 'Paranoid', 'Sicher ist sicher'] },
  { id: 'ai50', cat: 'misc', goal: 50, pic: 'ai', d: 'd_ai', name: ['Помощь зала', 'Допомога залу', 'Ask the Audience', 'Publikumsjoker'] },
  { id: 'fish', cat: 'misc', goal: 5, pic: 'fish', d: 'd_fish', secret: true, name: ['Золотая рыбка', 'Золота рибка', 'Goldfish Memory', 'Goldfischgedächtnis'] },
  { id: 'prod', cat: 'misc', goal: 1, pic: 'prod', d: 'd_prod', secret: true, name: ['Блудный сын', 'Блудний син', 'The Prodigal Son', 'Der verlorene Sohn'] },
  { id: 'dog', cat: 'misc', goal: 1, pic: 'dog', d: 'd_dog', secret: true, name: ["Who's a good boy?", "Who's a good boy?", "Who's a good boy?", "Who's a good boy?"] }
];
const achName = a => a.name[{ ru: 0, uk: 1, en: 2, de: 3 }[S.lang] ?? 2];
const achDesc = a => a.d ? t(a.d, a.goal) : t('d_' + a.cat, a.goal);
function achVal(a, si) {
  const st = ST();
  switch (a.cat) {
    case 'books': return doneBooks().length;
    case 'words': return greenN();
    case 'streak': return si.best;
    case 'quotes': return quotes.length;
  }
  switch (a.id) {
    case 'card1': return cards.length;
    case 'rev1000': return Math.max(st.rev || 0, cards.reduce((x, c) => x + (c.reps || 0), 0));
    case 'owl': return st.owl ? 1 : 0;
    case 'lark': return st.lark ? 1 : 0;
    case 'binge': return Math.max(0, ...Object.values(st.pg || {}));
    case 'brain': return doneBooks().some(b => /^C[12]$/.test(b.cefr || '')) ? 1 : 0;
    case 'own': return Math.max(st.own || 0, books.filter(b => !BUILTIN.includes(b.title)).length);
    case 'backup': return (st.bk || 0) || (lsGet('dg-lastbk') ? 1 : 0);
    case 'ai50': return st.ai || 0;
    case 'fish': return Math.max(0, ...Object.values(st.look || {}));
    case 'prod': return st.prod ? 1 : 0;
    case 'dog': return st.dog ? 1 : 0;
  }
  return 0;
}
const achOf = () => (S.ach && typeof S.ach === 'object' ? S.ach : (S.ach = {}));
let achReady = false, achT = 0;
function checkAch(now) {
  if (!achReady) return;
  if (!now) { clearTimeout(achT); achT = setTimeout(() => checkAch(true), 250); return; }
  const got = achOf(), si = streakInfo(), fresh = [];
  for (const a of ACH) if (!got[a.id] && achVal(a, si) >= a.goal) { got[a.id] = Date.now(); fresh.push(a); }
  renderStreakChip(); goalTick();
  if (!$('#v-prof').hidden) { renderProfile(); renderLevel(); renderGoals(); }
  if (!fresh.length) return;
  saveSettings();
  celebrate(fresh);
}
/* counters kept in settings */
function bump(k, n = 1) { const st = ST(); st[k] = (st[k] || 0) + n; saveSettings(); checkAch(); }
function bumpAI() { bump('ai'); }
function bumpLook(w) {
  const st = ST(), k = String(w || '').toLowerCase(); if (!k) return;
  const look = st.look && typeof st.look === 'object' ? st.look : (st.look = {});
  look[k] = (look[k] || 0) + 1; logAdd('look', 1, false);
  const keys = Object.keys(look);
  if (keys.length > 800) for (const x of keys) if (look[x] < 2) delete look[x];
  if (/^dogs?$/.test(k)) st.dog = 1;
  saveSettings(); checkAch();
}
let pgSaveT = 0;
function bumpPages(n = 1) {
  const st = ST(), k = dayKey();
  const pg = st.pg && typeof st.pg === 'object' ? st.pg : (st.pg = {});
  pg[k] = (pg[k] || 0) + n; logAdd('pg', n, false);
  for (const d of Object.keys(pg)) if (d < shiftDay(k, -14)) delete pg[d];
  clearTimeout(pgSaveT); pgSaveT = setTimeout(() => { saveSettings(); checkAch(); }, 1500);
}
function readingClock() {
  const hr = new Date().getHours(), st = ST();
  if (hr < 4 && !st.owl) { st.owl = 1; saveSettings(); checkAch(); }
  else if (hr >= 4 && hr < 7 && !st.lark) { st.lark = 1; saveSettings(); checkAch(); }
}

/* ---- unlock animation: the grey badge turns over and lights up ---- */
const celebQ = [];
let celebOn = false;
function celebrate(list) {
  if (list.length > 3) celebQ.push({ many: list }); else celebQ.push(...list.map(a => ({ a })));
  if (!celebOn) nextCeleb();
}
function nextCeleb() {
  const it = celebQ.shift(); const box = $('#achPop');
  if (!it) { celebOn = false; conceal(box, 220); return; }
  celebOn = true;
  const ok = h('button', { class: 'btn primary big', type: 'button', text: t('achOk'), onclick: nextCeleb });
  let body;
  if (it.many) {
    body = [h('p', { class: 'aptitle', text: t('achMany', it.many.length) }),
      h('div', { class: 'apgrid' }, it.many.map((a, i) => { const d = h('div', { class: 'apmini', style: `--d:${i * 70}ms`, title: achName(a) }); d.innerHTML = picSvg(a.pic); return d; }))];
  } else {
    const a = it.a;
    const coin = h('div', { class: 'coin' }, [h('div', { class: 'cface locked' }), h('div', { class: 'cface' })]);
    coin.children[0].innerHTML = picSvg(a.pic); coin.children[1].innerHTML = picSvg(a.pic);
    body = [h('p', { class: 'aptitle', text: t('achNew') }), coin, h('h3', { class: 'apname', text: achName(a) }), h('p', { class: 'apdesc', text: achDesc(a) })];
  }
  const conf = h('div', { class: 'confetti' });
  if (!reduced()) for (let i = 0; i < 28; i++) {
    const c = ['#e2452b', '#ffc233', '#2f6fd6', '#1d8a57', '#7b4fd8', '#f49ac1'][i % 6];
    conf.append(h('i', { style: `--x:${(Math.random() * 2 - 1) * 170}px;--y:${-120 - Math.random() * 160}px;--r:${Math.random() * 720 - 360}deg;--c:${c};--dl:${Math.random() * 120}ms` }));
  }
  const card = h('div', { class: 'apcard' }, [conf, ...body, ok]);
  box.replaceChildren(card);
  reveal(box, 'enter');
  if (!reduced()) play(card, 'pop');
  setTimeout(() => ok.focus(), 350);
}

/* ---- profile view ---- */
function plural(n) {
  if (S.lang === 'ru' || S.lang === 'uk') { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? t('streak1') : a >= 2 && a <= 4 && (b < 12 || b > 14) ? t('streak2') : t('streakN'); }
  if (S.lang === 'de') return n === 1 ? t('streak1') : t('streakN');
  return t('streakN');
}
function renderStreakChip() {
  const si = streakInfo(), el = $('#streakChip'); if (!el) return;
  el.innerHTML = FLAME(); el.append(h('b', { text: si.cur }));
  el.classList.toggle('cold', !si.ok(dayKey()));
  el.title = el.ariaLabel = `${si.cur} ${plural(si.cur)}`;
}
function renderProfile() {
  const si = streakInfo(), got = achOf();
  /* streak */
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const k = shiftDay(dayKey(), -i);
    days.push(h('div', { class: 'wd' + (si.ok(k) ? ' on' : '') + (i === 0 ? ' now' : '') }, [h('i'), h('span', { text: keyDay(k).toLocaleDateString(S.lang, { weekday: 'narrow' }) })]));
  }
  const fl = h('div', { class: 'bigflame' + (si.ok(dayKey()) ? '' : ' cold') }); fl.innerHTML = FLAME();
  $('#streakBox').replaceChildren(
    h('div', { class: 'sthead' }, [fl, h('div', {}, [h('b', { class: 'stnum', text: si.cur }), h('span', { class: 'stlab', text: plural(si.cur) })])]),
    h('div', { class: 'week' }, days),
    h('div', { class: 'today' }, [h('div', { class: 'bar' }, h('i', { style: `width:${Math.min(100, si.today / 3 * 100)}%` })),
      h('span', { text: si.today >= 3 ? '✓ ' + t('streakDone') : t('streakToday', si.today) })]),
    h('p', { class: 'tip', text: t('best', si.best) + ' · ' + t('streakHint') }));
  renderStats();
  /* achievements */
  const nGot = ACH.filter(a => got[a.id]).length;
  $('#achCount').textContent = t('achGot', nGot, ACH.length);
  const box = $('#achBox'); box.replaceChildren();
  for (const cat of ['books', 'words', 'streak', 'quotes', 'goals', 'misc', 'evil']) {
    if (cat === 'evil' && !ACH.some(a => a.cat === 'evil' && got[a.id])) continue;   // the hall of shame appears only once you are in it
    box.append(h('h3', { class: 'achcat', text: t('cat_' + cat) }));
    box.append(h('div', { class: 'achgrid' }, ACH.filter(a => a.cat === cat).map(a => {
      const on = !!got[a.id], hide = a.secret && !on, v = Math.min(a.goal, achVal(a, si));
      const pic = h('div', { class: 'apic' + (on ? '' : ' locked') }); pic.innerHTML = hide ? '<svg viewBox="0 0 64 64"><text x="32" y="44" font-size="34" font-weight="700" text-anchor="middle" fill="currentColor">?</text></svg>' : picSvg(a.pic);
      if (!on) pic.append(h('span', { class: 'lockb', 'aria-hidden': 'true' }, lockIco()));
      return h('button', { class: 'ach' + (on ? ' on' : '') + (a.evil ? ' evil' : ''), type: 'button', onclick: () => achSheet(a) }, [pic,
        h('span', { class: 'aname', text: hide ? t('secret') : achName(a) }),
        on ? h('span', { class: 'adate', text: fmtDate(got[a.id]) })
          : a.goal > 1 && !hide ? h('span', { class: 'aprog' }, [h('span', { class: 'bar' }, h('i', { style: `width:${v / a.goal * 100}%` })), h('small', { text: `${v.toLocaleString(S.lang)} / ${a.goal.toLocaleString(S.lang)}` })]) : null]);
    })));
  }
}
function lockIco() { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.innerHTML = '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'; return s; }
function achSheet(a) {
  const got = achOf()[a.id], hide = a.secret && !got, si = streakInfo(), v = Math.min(a.goal, achVal(a, si));
  const pic = h('div', { class: 'apic big' + (got ? '' : ' locked') }); pic.innerHTML = hide ? '' : picSvg(a.pic);
  if (!got) pic.append(h('span', { class: 'lockb' }, lockIco()));
  openSheet([h('div', { class: 'achsh' }, [pic,
    h('h3', { class: 'apname', text: hide ? t('secret') : achName(a) }),
    h('p', { class: 'apdesc', text: hide ? t('secretD') : achDesc(a) }),
    got ? h('p', { class: 'tip', text: t('achAt', fmtDate(got)) })
      : a.goal > 1 && !hide ? h('div', { class: 'aprog wide' }, [h('span', { class: 'bar' }, h('i', { style: `width:${v / a.goal * 100}%` })), h('small', { text: `${v} / ${a.goal}` })]) : null])], true);
}

export function init() {
$('#streakChip').addEventListener('click', () => show('prof'));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#achPop').hidden) nextCeleb(); });
}

export function __set_achVal(v) { return (achVal = v); }
export function __set_BUILTIN(v) { return (BUILTIN = v); }
export function __set_achReady(v) { return (achReady = v); }

export { dayKey, keyDay, shiftDay, ST, cardDays, streakInfo, BUILTIN, greenN, doneBooks, N, ACH, achName, achDesc, achVal, achOf, achReady, achT, checkAch, bump, bumpAI, bumpLook, pgSaveT, bumpPages, readingClock, celebQ, celebOn, celebrate, nextCeleb, plural, renderStreakChip, renderProfile, lockIco, achSheet };
