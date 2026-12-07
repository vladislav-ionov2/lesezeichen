/* Dogear · goals.js — daily goals, hardcore challenges, vocabulary level, word of the day */
import { $, h } from './util.js?v=28';
import { S, T, t } from './strings.js?v=28';
import { speakBtn } from './speech.js?v=28';
import { openSheet, play, reduced, saveSettings, toast } from './ui.js?v=28';
import { cards } from './library.js?v=28';
import { chapterNow, segOf } from './reader.js?v=28';
import { lvlCard } from './cards.js?v=28';
import { FLAME, INK, PICS } from './backup.js?v=28';
import { quotes } from './quotes.js?v=28';
import { ACH, ST, __set_achVal, achVal, dayKey, greenN, shiftDay, streakInfo } from './achievements.js?v=28';
import { LOG } from './stats.js?v=28';
import { T9 } from './addbook.js?v=28';

/* ============ daily goals, hardcore challenges, vocabulary level, word of the day ============ */
const todayLog = () => LOG()[dayKey()] || {};
const newToday = () => cards.filter(c => c.created && dayKey(c.created) === dayKey()).length;
const quotesToday = () => quotes.filter(q => dayKey(q.at) === dayKey()).length;
/* today's progress for a goal or challenge type */
function progressOf(type) {
  const d = todayLog();
  switch (type) {
    case 'min': return Math.floor((d.sec || 0) / 60);
    case 'pages': return d.pg || 0;
    case 'words': return newToday();
    case 'green': return d.green || 0;
    case 'rev': return d.rev || 0;
    case 'quotes': return quotesToday();
    case 'phr': return d.phr || 0;
    case 'clean': return d.cleanMax || 0;
    case 'chap': return d.chap || 0;
  }
  return 0;
}
const GOAL_OPTS = { min: [5, 10, 15, 20, 30, 45, 60], pages: [5, 10, 20, 30, 50], words: [3, 5, 10, 15, 20] };
const goals = () => (Array.isArray(S.goals) ? S.goals : (S.goals = [{ t: 'min', n: 10 }])).filter(g => g && GOAL_OPTS[g.t]).slice(0, 2);
const goalLabel = g => `${t('g_' + g.t)}: ${t('goalProg', Math.min(g.n, progressOf(g.t)), g.n)}`;
/* rings like an activity watch: the outer one for the first goal, the inner one for the second */
function ringsSvg(size = 34) {
  const gs = goals(), cols = ['#2f9e5b', '#2f6fd6'];
  const parts = gs.map((g, i) => {
    const r = 14 - i * 5.5, c = 2 * Math.PI * r, f = Math.min(1, progressOf(g.t) / g.n);
    return `<circle cx="17" cy="17" r="${r}" fill="none" stroke="${cols[i]}" stroke-opacity=".2" stroke-width="4"/>${f > 0 ? `<circle cx="17" cy="17" r="${r}" fill="none" stroke="${cols[i]}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${c * f} ${c}" transform="rotate(-90 17 17)"/>` : ''}`;
  }).join('');
  return `<svg viewBox="0 0 34 34" width="${size}" height="${size}" aria-hidden="true">${parts}</svg>`;
}
const goalsMet = () => goals().length > 0 && goals().every(g => progressOf(g.t) >= g.n);
function renderRing() {
  const el = $('#goalRing'); if (!el) return;
  el.innerHTML = ringsSvg(30); el.title = el.ariaLabel = goals().map(goalLabel).join(' · ');
  el.classList.toggle('full', goalsMet());
}
function goalTick() {
  renderRing();
  const st = ST(), k = dayKey();
  const gd = st.goalDays && typeof st.goalDays === 'object' ? st.goalDays : (st.goalDays = {});
  if (goalsMet() && !gd[k]) {
    gd[k] = 1; saveSettings(); toast(t('goalDone'));
    const el = $('#goalRing'); if (el && !reduced()) play(el, 'pulse');
  }
  chTick();
}
function goalSheet() {
  const pick = (idx) => {
    const cur = goals()[idx];
    const typeSeg = segOf([...(idx ? [['', t('gNone')]] : []), ['min', t('g_min')], ['pages', t('g_pages')], ['words', t('g_words')]], () => cur?.t || '', v => {
      const gs = goals().slice();
      if (!v) gs.splice(idx, 1); else gs[idx] = { t: v, n: GOAL_OPTS[v][1] };
      S.goals = gs.filter(Boolean); saveSettings(); goalSheet();
    });
    const numSeg = cur ? segOf(GOAL_OPTS[cur.t].map(n => [n, String(n)]), () => cur.n, v => { const gs = goals().slice(); gs[idx] = { ...cur, n: v }; S.goals = gs; saveSettings(); renderGoals(); }) : null;
    return h('div', { class: 'row col' }, [h('span', { text: t(idx ? 'goal2' : 'goal1') }), typeSeg, numSeg]);
  };
  openSheet([h('h3', { class: 'trl', text: t('goalT') }), pick(0), goals().length ? pick(1) : null], true);
}
function renderGoals() {
  const box = $('#goalBox'); if (!box) return;
  const ring = h('div', { class: 'bigring' + (goalsMet() ? ' full' : '') }); ring.innerHTML = ringsSvg(84);
  box.replaceChildren(h('div', { class: 'goalhead' }, [ring, h('div', {}, [h('b', { text: t('goalT') }),
    ...goals().map((g, i) => h('p', { class: 'gline gl' + i, text: goalLabel(g) })),
    h('button', { class: 'lnk', type: 'button', text: t('goalEdit'), onclick: goalSheet })])]));
  renderRing();
}

/* ---- hardcore: a challenge every day, drawn from a small bag, harder as the streak grows ---- */
const CH_POOL = { pages: [10, 20, 30], green: [2, 3, 5], words: [5, 8, 12], rev: [20, 40, 60], min: [10, 20, 30], quotes: [1, 2, 3], phr: [2, 3, 5], clean: [10, 15, 25], chap: [1, 1, 2] };
function seeded(str) { let h0 = 2166136261; for (const ch of str) { h0 ^= ch.charCodeAt(0); h0 = Math.imul(h0, 16777619); } return () => { h0 += 0x6D2B79F5; let x = Math.imul(h0 ^ h0 >>> 15, 1 | h0); x ^= x + Math.imul(x ^ x >>> 7, 61 | x); return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
function todayChallenge() {
  if (!S.hard) return null;
  const st = ST(), k = dayKey();
  if (st.ch && st.ch.d === k) return st.ch;
  const rnd = seeded(k + '|dogear|' + (st.chSeed || (st.chSeed = Math.random().toString(36).slice(2, 8))));
  const keys = Object.keys(CH_POOL), key = keys[Math.floor(rnd() * keys.length)];
  const cur = streakInfo().cur, tier = cur >= 30 ? 2 : cur >= 7 ? 1 : 0;
  st.ch = { d: k, k: key, n: CH_POOL[key][tier], done: false }; saveSettings();
  return st.ch;
}
function chTick() {
  const ch = todayChallenge(); renderChallenge();
  if (!ch || ch.done || progressOf(ch.k) < ch.n) return;
  const st = ST(); ch.done = true; st.chDone = (st.chDone || 0) + 1; saveSettings();
  toast(t('chDone'));
}
/* yesterday's unfinished challenge costs 30 minutes, once */
function chJudge() {
  const st = ST(), k = dayKey();
  if (st.ch && st.ch.d < k) {
    if (S.hard && !st.ch.done && st.ch.d === shiftDay(k, -1)) {   // only yesterday's; after a longer break the streak rules apply
      const until = Date.now() + 30 * 6e4;
      if (!st.lock || st.lock.until < until) st.lock = { until, ch: true };
    }
    st.ch = null; saveSettings();
  }
}
function renderChallenge() {
  const ch = S.hard ? todayChallenge() : null;
  for (const id of ['#chBox', '#chLib']) {
    const box = $(id); if (!box) continue;
    if (!ch) { box.hidden = true; continue; }
    const v = Math.min(ch.n, progressOf(ch.k));
    const fl = h('span', { class: 'chico' }); fl.innerHTML = FLAME();
    box.hidden = false;
    box.classList.toggle('done', !!ch.done);
    box.replaceChildren(fl, h('div', { class: 'chtext' }, [h('small', { text: t('chT') }), h('b', { text: t('c_' + ch.k, ch.n) }),
      h('span', { class: 'bar' }, h('i', { style: `width:${v / ch.n * 100}%` }))]), h('span', { class: 'chnum', text: ch.done ? '✓' : `${v}/${ch.n}` }));
  }
}

/* the name of the chapter being read, for the reader's top bar */
function chapTrack() {
  const chap = chapterNow();
  /* finished chapters are counted in readcredit.js, only when enough of the chapter was really read */
  return chap;
}
/* ---- estimated vocabulary level from the words you know well ---- */
const LV_BANDS = [['A1', 0], ['A2', 150], ['B1', 400], ['B2', 900], ['C1', 1800], ['C2', 3500]];
function renderLevel() {
  const box = $('#lvlBox'); if (!box) return;
  const g = greenN();
  let i = 0; while (i + 1 < LV_BANDS.length && g >= LV_BANDS[i + 1][1]) i++;
  const [name, from] = LV_BANDS[i], next = LV_BANDS[i + 1];
  const frac = next ? (g - from) / (next[1] - from) : 1;
  box.replaceChildren(h('div', { class: 'lvlhead' }, [h('span', { class: 'lvlbig', text: name + (next && frac >= .5 ? '+' : '') }),
    h('div', {}, [h('b', { text: t('lvlT') }), h('span', { class: 'bar' }, h('i', { style: `width:${Math.round(frac * 100)}%` })),
      h('small', { text: next ? t('lvlNext', next[0], next[1] - g) : t('lvlTop') })])]));
}

/* ---- word of the day: one of your cards that you are about to forget ---- */
function renderWotd() {
  const box = $('#wotd'); if (!box) return;
  const pool = cards.filter(c => !c.vk && lvlCard(c) < 3).sort((a, b) => (a.due || 0) - (b.due || 0)).slice(0, 12);
  if (!pool.length) { box.hidden = true; return; }
  const c = pool[Math.floor(seeded(dayKey() + 'w')() * pool.length)];
  const tr = h('span', { class: 'wtr blur', text: c.tr, title: t('wotdTap') });
  tr.onclick = () => tr.classList.remove('blur');
  box.hidden = false;
  box.replaceChildren(h('small', { text: t('wotdT') }), h('div', { class: 'wrow' }, [h('b', { text: c.word }), speakBtn(c.word), tr]));
}
export function init() {
/* goals and challenges in the achievements */
Object.assign(PICS, {
  goal7: `<circle cx="32" cy="32" r="24" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="32" cy="32" r="16" fill="#e2452b" stroke="${INK}" stroke-width="2"/><circle cx="32" cy="32" r="8" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="32" cy="32" r="3" fill="#e2452b"/><path d="M32 32L54 10M48 8l6 2 2 6" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  goal30: `<circle cx="32" cy="32" r="24" fill="none" stroke="#2f9e5b" stroke-opacity=".25" stroke-width="7"/><circle cx="32" cy="32" r="24" fill="none" stroke="#2f9e5b" stroke-width="7" stroke-linecap="round" stroke-dasharray="120 151" transform="rotate(-90 32 32)"/><circle cx="32" cy="32" r="13" fill="none" stroke="#2f6fd6" stroke-opacity=".25" stroke-width="7"/><circle cx="32" cy="32" r="13" fill="none" stroke="#2f6fd6" stroke-width="7" stroke-linecap="round" stroke-dasharray="82 82" transform="rotate(-90 32 32)"/>`,
  ch1: `<rect x="12" y="12" width="40" height="40" rx="8" fill="#fff" stroke="${INK}" stroke-width="2.5" transform="rotate(-8 32 32)"/><g fill="${INK}"><circle cx="22" cy="24" r="4"/><circle cx="32" cy="33" r="4"/><circle cx="42" cy="42" r="4"/></g>`,
  ch7: `<path d="M18 44V28q0-4 4-4t4 4v-6q0-4 4-4t4 4v4q0-4 4-4t4 4v4q0-4 4-4t4 4v12q0 14-14 14h-6q-10 0-14-12z" fill="#f2c9a0" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M8 18l6 4M10 8l6 8M20 4l2 8" stroke="#e2452b" stroke-width="3" stroke-linecap="round"/>`,
  ch30: `<rect x="14" y="16" width="36" height="30" rx="6" fill="#9aa3ad" stroke="${INK}" stroke-width="2.5"/><circle cx="25" cy="29" r="4" fill="#e2452b"/><circle cx="39" cy="29" r="4" fill="#e2452b"/><path d="M24 39h16" stroke="${INK}" stroke-width="2.5"/><path d="M32 16V8M28 8h8" stroke="${INK}" stroke-width="2.5"/><path d="M20 46v10M44 46v10M14 56h12M38 56h12" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  ch100: `<path d="M20 12q12-8 24 0q6 8 4 20l-4 14q-4 10-12 10t-12-10l-4-14q-2-12 4-20z" fill="#f2c9a0" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 16q14-10 28 0l-2 6q-12-6-24 0z" fill="#3b2a20"/><path d="M24 30h6M34 30h6" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/><path d="M22 44q10 8 20 0" stroke="${INK}" stroke-width="2.5" fill="none"/><path d="M20 40l4 10M44 40l-4 10" stroke="${INK}" stroke-width="2"/>`
});
ACH.push(
  { id: 'goal7', cat: 'goals', goal: 7, pic: 'goal7', d: 'd_goal', name: ['Дисциплина — моё второе имя', 'Дисципліна — моє друге ім’я', 'Discipline Unlocked', 'Disziplin ist mein zweiter Vorname'] },
  { id: 'goal30', cat: 'goals', goal: 30, pic: 'goal30', d: 'd_goal', name: ['Сигма-распорядок', 'Сигма-розпорядок', 'Sigma Routine', 'Morgenroutine-Guru'] },
  { id: 'ch1', cat: 'goals', goal: 1, pic: 'ch1', d: 'd_ch', name: ['Челлендж принят', 'Челендж прийнято', 'Challenge Accepted', 'Challenge angenommen'] },
  { id: 'ch7', cat: 'goals', goal: 7, pic: 'ch7', d: 'd_ch', name: ['Неделя без поблажек', 'Тиждень без поблажок', 'No Days Off', 'Keine Ausreden'] },
  { id: 'ch30', cat: 'goals', goal: 30, pic: 'ch30', d: 'd_ch', name: ['Машина', 'Машина', 'Absolute Unit', 'Maschine'] },
  { id: 'ch100', cat: 'goals', goal: 100, pic: 'ch100', d: 'd_ch', name: ['Гигачад', 'Гігачад', 'Gigachad', 'Gigachad'] }
);
{
  const order = ['books', 'words', 'streak', 'quotes', 'goals', 'misc', 'evil'];
  ACH.sort((a, b) => order.indexOf(a.cat) - order.indexOf(b.cat) || (a.cat === 'misc' ? (a.secret ? 1 : 0) - (b.secret ? 1 : 0) : a.goal - b.goal));   // in “Other” the open ones come before the secrets
  const achVal1 = achVal;
  __set_achVal((a, si) => a.cat !== 'goals' ? achVal1(a, si)
    : a.id.startsWith('goal') ? Object.keys(ST().goalDays || {}).length : (ST().chDone || 0));
}
for (const l of Object.keys(T9)) T[l].sampleCred = T9[l].builtinCred;
}

export { todayLog, newToday, quotesToday, progressOf, GOAL_OPTS, goals, goalLabel, ringsSvg, goalsMet, renderRing, goalTick, goalSheet, renderGoals, CH_POOL, seeded, todayChallenge, chTick, chJudge, renderChallenge, chapTrack, LV_BANDS, renderLevel, renderWotd };
