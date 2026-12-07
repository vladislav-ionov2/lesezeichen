/* Dogear · ai.js — AI calls (Claude inside Claude, Gemini with your own key) and prompts */
import { lsGet } from './util.js?v=28';
import { LNAME, S, t } from './strings.js?v=28';
import { KEY_RE, aiGate } from './safety.js?v=28';

/* ============ AI (Claude inside the page, only on request) ============ */
let AI;
let CLAUDE_AI, DL = null;
async function claudeAI() { if (CLAUDE_AI === undefined) CLAUDE_AI = window.claude?.use ? await claude.use('sample') : null; return CLAUDE_AI; }
const gKey = () => { const k = (lsGet('dg-gkey') || '').trim(); return KEY_RE.test(k) ? k : ''; };
/* Google retires models and new projects do not get every model, so when one is missing the next is tried,
   and the one that answered is remembered */
const MODELS = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.5-flash-lite'];
const modelList = () => [...new Set([lsGet('dg-gmodel-ok'), S.gModel, ...MODELS].filter(m => m && /^[a-z0-9][a-z0-9.\-]{0,60}$/i.test(m)))];
/* Google's own words about what went wrong, short and as plain text */
async function gErr(r) { try { const j = await r.json(); return String(j?.error?.message || '').replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, ' ').slice(0, 220); } catch { return ''; } }
async function gemini(prompt) {
  let last = { code: 'http' };
  for (const m of modelList()) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': gKey() },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] })
    }).catch(() => { throw { code: 'net' }; });
    if (r.ok) {
      try { localStorage.setItem('dg-gmodel-ok', m); } catch {}
      const j = await r.json();
      return { text: (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('') };
    }
    const msg = await gErr(r);
    if (r.status === 429) throw { code: 'rate_limited', msg };
    /* a model this key cannot use: try the next one */
    if (r.status === 404 || (r.status === 403 && /model|permission/i.test(msg) && !/api key|unauthenticated|token/i.test(msg))) { last = { code: 'http', msg }; continue; }
    if (r.status === 400 || r.status === 401 || r.status === 403) throw { code: 'bad_key', msg };
    throw { code: 'http', msg };
  }
  throw last;
}
async function ai() {
  if (S.aiP === 'gemini' && gKey()) return (p, o) => gemini(p).then(r => { o?.onText?.({ text: r.text }); return r; });
  const c = await claudeAI(); if (c) return c;
  if (gKey()) return (p, o) => gemini(p).then(r => { o?.onText?.({ text: r.text }); return r; });
  return null;
}
const cache = new Map();
const remember = (k, v) => { cache.set(k, v); if (cache.size > 800) cache.delete(cache.keys().next().value); };   // memory stays small
function parseJ(x) { if (x && typeof x === 'object') return x; const m = String(x).match(/\{[\s\S]*\}/); return JSON.parse(m ? m[0] : x); }
async function askJSON(prompt, key) {
  if (key && cache.has(key)) return cache.get(key);
  const s = await ai(); if (!s) throw { code: 'off' };
  const { text } = await s(aiGate(prompt), { modelTier: 'quick' });
  const v = parseJ(text); if (key) remember(key, v); return v;
}
async function askText(prompt, key, onText) {
  if (key && cache.has(key)) { const v = cache.get(key); onText?.(v); return v; }
  const s = await ai(); if (!s) throw { code: 'off' };
  const r = await s(aiGate(prompt), { modelTier: 'quick', onText: onText ? ({ text }) => onText(text) : undefined });
  if (key) remember(key, r.text); return r.text;
}
function aiErrText(e) { return e?.code === 'bad_key' ? t('badKey') + (e.msg ? ` (Google: ${e.msg})` : '') : e?.code === 'off' || e?.code === 'not_granted' ? t('aiOff') : e?.code === 'rate_limited' ? t('aiBusy') : t('aiErr') + (e?.msg ? ` (Google: ${e.msg})` : ''); }
const pWord = (w, s) => `You are a precise English–${LNAME()} learner's dictionary.
Word as it appears in the text: "${w}"
${s ? `The sentence it appears in: "${s}"` : 'There is no context sentence.'}
Return ONLY a JSON object, no other text:
{"lemma": dictionary form: verbs as the bare infinitive without "to", nouns in the singular; if the word is part of a phrasal verb or a fixed phrase in this sentence (e.g. "gave ... up", "looking forward to", "of course"), give the whole phrase ("give up", "look forward to", "of course"),
"pos": part of speech in ${LNAME()}, 1–2 words,
"translation": the best ${LNAME()} translation for THIS context, 1–4 words${LNAME() === 'German' ? ', German nouns with their article ("der Hund")' : ''},
"alts": up to 3 other common ${LNAME()} translations (array, may be empty),
"gram": a short English grammar hint: irregular verbs: the three forms ("go – went – gone"); nouns with an irregular plural: the plural ("pl. children"); irregular comparison: ("good – better – best"); otherwise "",
"note": one short sentence in ${LNAME()} if the meaning here is idiomatic or tricky, otherwise "",
"english": true if this is an English word, else false}`;
const pEx = (lemma, tr) => `Write 3 example sentences in English for a learner's flashcard for "${lemma}" (meaning: "${tr}").
They must sound natural: everyday English a native speaker really says, using the word's most frequent collocations and typical situations. Level A2–B2, 5–14 words each, three different situations.
Wrap the form of the word used in each sentence in double asterisks, like **dog**.
Return ONLY JSON: {"examples":[{"en":"…","tr":"${LNAME()} translation"}]}`;
const pTr = txt => `Translate this English text into ${LNAME()}. Keep the meaning, tone and style, and make it sound natural. Output only the translation.\n\n${txt}`;

export function init() {
if (window.claude?.use) claude.use('downloads').then(d => { DL = d; }).catch(() => {});
}

export { AI, CLAUDE_AI, DL, claudeAI, gKey, gemini, ai, cache, parseJ, askJSON, askText, aiErrText, pWord, pEx, pTr };
