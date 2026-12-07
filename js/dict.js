/* Dogear · dict.js — offline dictionaries, word forms, phrasal verbs and fixed expressions */
import { $, h } from './util.js?v=28';
import { S, T, t } from './strings.js?v=28';
import { IDB } from './store.js?v=28';

const ROOT = new URL('../', import.meta.url).href;   // the app's folder, wherever this module is loaded from

/* ============ offline dictionary ============
   One dictionary per translation language (dict/en-de.json, en-ru.json, en-uk.json):
   head -> [ipa, [[pos, "tr1, tr2; tr3", gram], ...]]  (parts of speech, most common first)
   One shared table of word forms (dict/forms.json): head -> "form|form|…" */
const TLS = ['de', 'uk', 'ru', 'fa', 'ka'];
const DICT = { de: null, ru: null, uk: null, fa: null, ka: null }, DSTATE = { de: 'idle', ru: 'idle', uk: 'idle', fa: 'idle', ka: 'idle' };
let FORMS = null;                 // form -> [heads]
const DICT_V = 2;   // raise it when dictionary files change, so phones download them again
const FB = () => S.tl === 'de' ? 'ru' : 'de';     // backup dictionary for words the own one lacks
const dictReady = () => !!(FORMS && DICT[S.tl]);
/* copies of older dictionary versions kept on the phone: a few megabytes each, no longer used */
function dropOld(prefix) { for (let v = 1; v < DICT_V; v++) IDB.del('kv', prefix + v).catch(() => {}); }
async function fetchJSON(url) { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.json(); }
let LEVELS = null;
async function loadLevels() { if (LEVELS) return; try { LEVELS = await fetchJSON(ROOT + 'dict/levels.json'); } catch { LEVELS = {}; } }
/* CEFR guess for a word from how common it is; words outside the list count as C2 */
function wordLevel(head) {
  if (!LEVELS || !head) return '';
  const b = head.replace(/^to\s+/i, '');
  const n = LEVELS[b] || LEVELS[b.toLowerCase()] || (b.includes(' ') ? LEVELS[b.split(' ')[0].toLowerCase()] : 0) || 6;
  return ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'][n - 1];
}
const lvlPill = head => { const l = wordLevel(head); return l ? h('span', { class: 'wlvl wl' + l[0], title: t('wordLvl'), text: l }) : null; };
async function loadForms() {
  if (FORMS) return;
  let f = null;
  try { f = await IDB.get('kv', `forms-${DICT_V}`); } catch {}
  if (!f) { f = await fetchJSON(ROOT + 'dict/forms.json'); IDB.put('kv', `forms-${DICT_V}`, f).catch(() => {}); dropOld('forms-'); }
  const m = new Map();
  for (const [lem, fs] of Object.entries(f)) for (const x of fs.split('|')) { const a = m.get(x); if (a) a.push(lem); else m.set(x, [lem]); }
  FORMS = m;
}
async function loadDict(lang = S.tl, backup = false) {
  loadLevels();
  if (DICT[lang] || DSTATE[lang] === 'loading' || DSTATE[lang] === 'missing') return;
  DSTATE[lang] = 'loading'; renderDictNote();
  try {
    const key = `dict-en-${lang}-${DICT_V}`;
    let d = null;
    try { d = await IDB.get('kv', key); } catch {}
    if (!d) { d = await fetchJSON(`${ROOT}dict/en-${lang}.json`); IDB.put('kv', key, d).catch(() => {}); dropOld(`dict-en-${lang}-`); }
    await loadForms();
    DICT[lang] = d; DSTATE[lang] = 'ok';
  } catch (e) { console.warn('dictionary', e); DSTATE[lang] = 'missing'; }
  renderDictNote();
}
function renderDictNote() {
  if (!$('#dictNote')) return;
  const st = DSTATE[S.tl];
  $('#dictCred').textContent = 'Wiktionary (CC BY-SA), via Langle, open-dsl-dict and Vuizur/Wiktionary-Dictionaries; german-nouns (CC BY-SA); FrequencyWords (CC BY-SA); Linguisto (CC BY); lemminflect, simplemma; wordfreq.';
  $('#dictNote').textContent = st === 'ok' ? t('dictOk', Object.keys(DICT[S.tl]).length.toLocaleString()) : st === 'fallback' ? t('dictFb') : st === 'loading' ? t('dictLoading') : t('dictNo');
}

/* ---- English grammar helpers ---- */
const DET = new Set(['a', 'an', 'the', 'my', 'your', 'his', 'her', 'its', 'our', 'their', 'this', 'that', 'these', 'those', 'some', 'any', 'no', 'every', 'each', 'another', 'much', 'many', 'few', 'little', 'several', 'such', 'what', 'which', 'whose']);
const SUBJ = new Set(['i', 'you', 'he', 'she', 'it', 'we', 'they', 'who', 'has', 'have', 'had', 'was', 'were', 'is', 'are', 'am', 'be', 'been', 'being', "hasn't", "haven't", "hadn't", "wasn't", "weren't", 'never', 'just', 'also', 'then', 'not', 'always', 'often', 'still', 'already', 'once', 'soon', 'only', 'and']);
const MODAL = new Set(['to', 'will', 'would', 'can', 'could', 'shall', 'should', 'may', 'might', 'must', 'do', 'does', 'did', "don't", "didn't", "doesn't", "won't", "can't", "couldn't", "wouldn't", "shouldn't", 'let', "let's"]);
const ADVP = ['up', 'down', 'out', 'off', 'on', 'in', 'away', 'back', 'over', 'through', 'around', 'round', 'about', 'along', 'by', 'forward', 'apart', 'aside', 'ahead', 'together', 'across', 'behind', 'under'];
const PREPP = ['for', 'with', 'into', 'onto', 'upon', 'after', 'at', 'to', 'from', 'of', 'like'];   // these only give a hint: "got to his feet" is not "get to"
const CONTR = { "can't": 'can', "won't": 'will', "shan't": 'shall', "ain't": 'be', "i'm": 'I', "let's": 'let' };
const normQ = w => w.replace(/’/g, "'");
const tokensOf = sent => [...String(sent || '').matchAll(/[\p{L}]+(?:['’][\p{L}]+)*|[.,;:!?…–—"“”()]/gu)].map(m => normQ(m[0]));
let LK = 'de';   // dictionary used by the current lookup
function raw(head) { return head && DICT[LK]?.[head] || null; }
/* entry with its parts of speech; `pref` puts the part of speech that fits the sentence first */
function entry(head, pref) {
  const e = raw(head); if (!e) return null;
  let items = e[1].slice();
  if (pref) { const i = items.findIndex(x => pref.includes(x[0])); if (i > 0) items = [items[i], ...items.slice(0, i), ...items.slice(i + 1)]; }
  const [pos, tr, gram] = items[0];
  return { head, pos, tr, gram: gram || '', ipa: e[0] || '', more: items.slice(1) };
}
const lemmas = w => (FORMS && w && (FORMS.get(w) || FORMS.get(w.toLowerCase()))) || [];
function dictLookup(word, sent) {
  for (const L of [S.tl]) {
    if (!DICT[L]) continue;
    LK = L; const r = lookupIn(word, sent);
    if (r) return { ...r, lang: L };
  }
  return null;
}
function lookupIn(word0, sent) {
  const word = normQ(word0), lw = word.toLowerCase();
  const toks = tokensOf(sent), low = toks.map(x => x.toLowerCase());
  let i = low.indexOf(lw);
  const prev = i > 0 ? low[i - 1] : '', next = i >= 0 ? low.slice(i + 1, i + 5) : [];
  const stop = next.findIndex(x => !/\p{L}/u.test(x)); const after = stop < 0 ? next : next.slice(0, stop);
  /* what part of speech fits here */
  const nounish = DET.has(prev) || /^(\p{L}+'s)$/u.test(prev);
  const verbish = MODAL.has(prev) || SUBJ.has(prev) || (i > 0 && /^\p{Ll}/u.test(word) && /^\p{Lu}/u.test(toks[i - 1]) && !/[.!?"“]/.test(toks[i - 2] || '.'));
  const capMid = i > 0 && /^\p{Lu}/u.test(word) && !/^[.!?…"“(]$/.test(toks[i - 1]);
  const pref = nounish || capMid ? ['n', 'adj'] : verbish ? ['v'] : /(ed|ing)$/.test(lw) ? ['v', 'adj'] : null;
  /* contractions: couldn't, she's, they'll, Buster's */
  let base = word, note = '';
  const ct = lw.match(/^(\p{L}+?)(n't|'s|'re|'ve|'ll|'d|'m)$/u);
  if (CONTR[lw]) { base = CONTR[lw]; note = t('short', lw === "can't" ? 'cannot' : lw === "won't" ? 'will not' : lw === "shan't" ? 'shall not' : lw === "i'm" ? 'I am' : lw === "let's" ? 'let us' : base + ' not'); }
  else if (ct) {
    base = ct[1];
    const full = { "n't": ' not', "'re": ' are', "'ve": ' have', "'ll": ' will', "'d": ' would / had', "'m": ' am' }[ct[2]];
    if (full) note = t('short', base + full);
  }
  const lb = base.toLowerCase(), lems = lemmas(lb);
  /* 1. phrasal verbs and fixed phrases: give up, sit down, of course, a lot */
  const vheads = [lb, ...lems];
  let hint = null;                       // look for, look after: shown as an extra line
  for (const v of vheads) {
    for (let k = Math.min(after.length, 3); k >= 1; k--) {
      const ps = after.slice(0, k);
      const cands = [`${v} ${ps.join(' ')}`];
      if (k >= 2 && ADVP.includes(ps[k - 1])) cands.push(`${v} ${ps[k - 1]}`);          // give it up
      for (const c of cands) {
        const last = c.split(' ').pop();
        const adv = ADVP.includes(last) && !(k === 1 && PREPP.includes(last) && !ADVP.includes(after[1] || ''));
        if (!adv && !(PREPP.includes(last) && k === 1)) continue;
        const e = entry(c, ['v']);
        if (!e || e.pos !== 'v') continue;
        if (adv && !['in', 'on', 'over', 'through', 'by', 'about', 'around', 'across', 'under', 'behind'].includes(last)) return { ...e, phrasal: true, note };
        hint = hint || { head: c, tr: e.tr };
      }
    }
  }
  /* fixed expressions of 2–5 words that include the tapped word: at once, all right, made up his mind → make up one's mind */
  if (i >= 0) {
    const POSS = new Set(['my', 'your', 'his', 'her', 'its', 'our', 'their']);
    const forms = (x, k) => { const a = [x]; if (k === 0) for (const l of lemmas(x)) if (!a.includes(l)) a.push(l); if (POSS.has(x)) a.push("one's"); if (['me', 'him', 'her', 'us', 'them', 'you'].includes(x)) a.push('someone'); return a; };
    const words = low.map(x => /\p{L}/u.test(x) ? x : null);
    let best = null;
    for (let len = 5; len >= 2 && !best; len--) for (let st = Math.max(0, i - len + 1); st <= i && !best; st++) {
      const span = words.slice(st, st + len); if (span.length < len || span.includes(null)) continue;
      let cands = [''];
      span.forEach((x, k) => { const f = forms(x, k); cands = cands.flatMap(cc => f.map(y => (cc ? cc + ' ' : '') + y)).slice(0, 24); });
      for (const cnd of cands) { const e = raw(cnd) && entry(cnd); if (e && !(len === 2 && ['n', 'adj'].includes(e.pos) && st === i - 1 && DET.has(words[st]))) { best = e; break; } }
    }
    if (best) { const one = entry(lb, pref) || entry(lems[0] || '', pref); return { ...best, phrasal: best.pos === 'v' && best.head.includes(' '), note, alone: one && one.head !== best.head ? one : null }; }
  }
  /* 2. the word itself or its dictionary form; after "I/he/to/will" the verb wins (saw → see) */
  const c = [];
  const add = x => { if (x && !c.includes(x)) c.push(x); };
  const self = [base, lb];
  if (verbish && lems.length) { lems.forEach(add); self.forEach(add); }
  else { self.forEach(add); lems.forEach(add); }
  if (base !== word) add(word);
  const name = capMid && lb !== 'i';
  for (const x of c) {
    const e = entry(x, pref); if (!e) continue;
    const other = lems.find(l => l !== x && l !== e.head);          // thought → also think
    if (!hint && other) { const o = entry(other, ['v']); if (o) hint = { head: o.head, tr: o.tr }; }
    return { ...e, note: name ? t('nameQ') : note, hint };
  }
  if (hint) { const e = entry(hint.head, ['v']); if (e) return { ...e, phrasal: true, note }; }
  /* 3. hyphenated words: pine-tree → pine tree, or its parts */
  if (lb.includes('-')) {
    const sp = entry(lb.replace(/-/g, ' '), pref); if (sp) return sp;
    const parts = lb.split('-').filter(Boolean);
    const pe = parts.map(p => entry(p) || entry(lemmas(p)[0] || ''));
    const last = pe[pe.length - 1];
    if (last) return { ...last, parts: parts.map((p, k) => pe[k] ? `${p} (${pe[k].tr.split(/[;,]/)[0]})` : p) };
  }
  /* 4. adverbs in -ly that the dictionary lacks: angrily → angry */
  if (/ly$/.test(lb) && lb.length > 4) {
    const st = lb.slice(0, -2);
    for (const a of [st, st.replace(/i$/, 'y'), st + 'e', lb.slice(0, -1) + 'e', st.replace(/al$/, ''), lb.replace(/ically$/, 'ic')]) {
      const e = entry(a, ['adj']); if (e) return { ...e, lyOf: a };
    }
  }
  /* 5. other spellings and old forms the dictionary lacks: realised → realize, centre → center, splendour → splendor,
     nothin → nothing, knowest → know; and nouns in -ness: eagerness → eager */
  for (const v of altSpellings(lb)) {
    for (const x of [v, ...lemmas(v)]) { const e = entry(x, pref); if (e) return { ...e, formOf: x }; }
    if (/ly$/.test(v)) { const e = entry(v.slice(0, -2), ['adj']) || entry(v.slice(0, -3) + 'y', ['adj']); if (e) return { ...e, lyOf: e.head }; }
  }
  /* 6. word forms missing from the forms table: terrified → terrify, wakened → waken, shipmates → shipmate, whalemen → whaleman */
  for (const x of stems(lb)) { const e = entry(x, pref); if (e) return e; }
  const ness = lb.match(/^(\p{L}{3,}?)(i?)ness$/u);
  if (ness) for (const a of [ness[1] + (ness[2] ? 'y' : ''), ness[1] + ness[2]]) { const e = entry(a, ['adj']); if (e) return { ...e, nessOf: a }; }
  return null;
}
function stems(w) {
  const out = [];
  const add = x => { if (x && x.length > 2 && x !== w && !out.includes(x)) out.push(x); };
  let m;
  if ((m = w.match(/^(\p{L}+?)ied$/u))) add(m[1] + 'y');
  if ((m = w.match(/^(\p{L}+?)([bcdfgklmnprstvz])\2(ed|ing|er|est)$/u))) add(m[1] + m[2]);
  if ((m = w.match(/^(\p{L}{2,}?)(ed|ing)$/u))) { add(m[1]); add(m[1] + 'e'); }
  if ((m = w.match(/^(\p{L}+?)ies$/u))) add(m[1] + 'y');
  if ((m = w.match(/^(\p{L}+?)men$/u))) add(m[1] + 'man');
  if ((m = w.match(/^(\p{L}+?(?:s|x|z|ch|sh))es$/u))) add(m[1]);
  if ((m = w.match(/^(\p{L}{2,}?[^s'])s$/u))) add(m[1]);
  if ((m = w.match(/^(\p{L}{2,}?)(er|est)$/u))) { add(m[1]); add(m[1] + 'e'); }
  return out;
}
/* British, old and spoken spellings, turned into the forms dictionaries list */
function altSpellings(w) {
  const out = new Set();
  const add = x => { if (x && x !== w && x.length > 2) out.add(x); };
  if (/in$/.test(w) && w.length > 3) add(w + 'g');                          // nothin, sittin
  if (/[^aeiou]est$/.test(w) && w.length > 5) { add(w.slice(0, -3)); add(w.slice(0, -2)); }   // knowest, sayest
  if (/eth$/.test(w) && w.length > 5) { add(w.slice(0, -3)); add(w.slice(0, -2)); add(w.slice(0, -3) + 's'); }   // cometh, maketh
  const sp = [[/our(s|ed|ing|ite|ites|able|ably|less)?$/, 'or$1'], [/([^aeiou])tre(s|d)?$/, '$1ter$2'], [/is(e|ed|es|ing|ation|ations|er|ers)$/, 'iz$1'],
    [/yse(s|d)?$/, 'yze$1'], [/([aeiou])ll(ed|ing|er|ers)$/, '$1l$2'], [/ilful(ly)?$/, 'illful$1'], [/ence$/, 'ense'], [/^grey/, 'gray'], [/^gaol/, 'jail'],
    [/^despatch/, 'dispatch'], [/ogue$/, 'og'], [/eable$/, 'able'], [/^connexion/, 'connection'], [/^shew/, 'show'], [/^ancle/, 'ankle']];
  for (const [re, to] of sp) if (re.test(w)) add(w.replace(re, to));
  return [...out];
}
const headWithArt = e => e.head;
const posName = p => ((T[S.lang] || T.en).pos || {})[p] || p || '';

export function init() {

}

export { TLS, DICT, DSTATE, FORMS, DICT_V, FB, dictReady, fetchJSON, LEVELS, loadLevels, wordLevel, lvlPill, loadForms, loadDict, renderDictNote, DET, SUBJ, MODAL, ADVP, PREPP, CONTR, normQ, tokensOf, LK, raw, entry, lemmas, dictLookup, lookupIn, headWithArt, posName };
