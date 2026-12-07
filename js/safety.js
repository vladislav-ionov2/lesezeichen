/* Dogear · safety.js — protection against harmful files, links, settings and runaway AI use.
   Everything the app takes from outside (books, backups, catalogs, settings from another device, AI answers)
   passes through here before it is stored or shown. Text is only ever shown as text, never as HTML. */
import { S } from './strings.js?v=28';

/* ---- limits ---- */
const LIM = {
  fileBook: 100 * 1048576,        // EPUB or TXT you upload
  fileBackup: 400 * 1048576,      // backup file (books included)
  fileFont: 15 * 1048576,
  download: 60 * 1048576,         // a book or catalog from your own source
  zipEntry: 40 * 1048576,         // one unpacked file inside an EPUB
  zipTotal: 200 * 1048576,        // all unpacked text of an EPUB
  zipFiles: 5000,
  bookChars: 40 * 1048576,        // text of one book
  chapters: 5000,
  para: 200000,                   // one paragraph
  cards: 100000, quotes: 20000, books: 1000, chunks: 5000,
  aiPrompt: 24000,                // characters sent to the AI at once
  aiPerMin: 40, aiPerDay: 3000,   // AI requests
  sources: 20
};

/* ---- text ---- */
/* removes invisible control characters and the direction overrides that can disguise text (e.g. a file name read backwards) */
const BAD_CH = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F‪-‮⁦-⁩﻿]/g;
const cleanText = (s, max = LIM.para) => typeof s === 'string' ? s.replace(BAD_CH, '').slice(0, max) : '';
const isStr = x => typeof x === 'string';

/* an API key is letters, digits, - and _ only: anything else is a paste mistake (or an attempt to smuggle text into a request) */
/* Gemini keys: the old ones start with AIza; keys made in AI Studio since May 2026 are "auth keys" that start with AQ. and contain dots */
const KEY_RE = /^[A-Za-z0-9_.\-]{20,300}$/;

/* ---- links ---- */
function httpsUrl(u, base) {
  try { const x = new URL(String(u), base); return x.protocol === 'https:' && !x.username && !x.password ? x.href : ''; } catch { return ''; }
}
/* reads a response but stops at a size limit, so a huge or endless download cannot freeze the page */
async function readCapped(r, max = LIM.download) {
  const n = +r.headers.get('content-length') || 0;
  if (n > max) throw new Error('too_big');
  if (!r.body?.getReader) { const b = await r.arrayBuffer(); if (b.byteLength > max) throw new Error('too_big'); return b; }
  const rd = r.body.getReader(), parts = []; let got = 0;
  for (;;) {
    const { done, value } = await rd.read(); if (done) break;
    got += value.byteLength; if (got > max) { rd.cancel().catch(() => {}); throw new Error('too_big'); }
    parts.push(value);
  }
  const out = new Uint8Array(got); let o = 0; for (const p of parts) { out.set(p, o); o += p.byteLength; }
  return out.buffer;
}
/* fetch for outside data: https only, no cookies, no referrer, size limit */
async function safeFetch(url, max = LIM.download) {
  const u = httpsUrl(url); if (!u) throw new Error('bad_url');
  const r = await fetch(u, { credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'follow', cache: 'no-cache' });
  if (!r.ok) throw new Error('http');
  if (r.url && !httpsUrl(r.url)) throw new Error('bad_url');   // a redirect to plain http
  return { buf: await readCapped(r, max), type: r.headers.get('content-type') || '', url: r.url || u };
}
const parseJSONBuf = buf => JSON.parse(new TextDecoder('utf-8').decode(buf));

/* ---- plain data ---- */
const BAD_KEYS = new Set(['__proto__', 'prototype', 'constructor']);
/* copies JSON-like data with limits on depth, size and dangerous keys */
function plain(v, depth = 6) {
  if (v == null) return v ?? null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'string') return cleanText(v, 4000);
  if (depth <= 0) return null;
  if (Array.isArray(v)) return v.slice(0, 5000).map(x => plain(x, depth - 1));
  if (typeof v === 'object') {
    const o = {}; let n = 0;
    for (const k of Object.keys(v)) { if (BAD_KEYS.has(k) || ++n > 5000) continue; o[k.slice(0, 100)] = plain(v[k], depth - 1); }
    return o;
  }
  return null;
}

/* ---- settings ---- */
const DEF = JSON.parse(JSON.stringify(S));   // defaults, before anything is loaded
const num = (v, lo, hi, d) => { const x = +v; return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d; };
const one = (v, list, d) => list.includes(v) ? v : d;
const GOAL_T = ['min', 'pages', 'words'];
/* keeps every setting inside its allowed values, whatever a backup, another device or old data says */
function sanitizeSettings(s, fonts = []) {
  for (const k of Object.keys(s)) if (!(k in DEF)) delete s[k];
  for (const k of Object.keys(DEF)) if (typeof DEF[k] === 'boolean') s[k] = typeof s[k] === 'boolean' ? s[k] : DEF[k];
  s.lang = one(s.lang, ['en', 'de', 'uk', 'ru'], DEF.lang); s.tl = one(s.tl, ['de', 'uk', 'ru', 'fa', 'ka'], DEF.tl);
  s.size = Math.round(num(s.size, 12, 32, DEF.size)); s.lh = num(s.lh, 1.1, 2.2, DEF.lh); s.mx = num(s.mx, 0, 60, DEF.mx);
  s.pi = num(s.pi, 0, 4, DEF.pi); s.ps = num(s.ps, 0, 2, DEF.ps); s.autoLen = one(+s.autoLen, [2, 3, 5], 3); s.dense = num(s.dense, 0, 9, 0);
  s.font = one(s.font, ['serif', 'sans'], DEF.font); s.skin = one(s.skin, ['auto', 'light', 'sepia', 'dark'], DEF.skin);
  s.aiP = one(s.aiP, ['auto', 'gemini'], DEF.aiP); s.biView = one(s.biView, ['par', 'off'], 'par'); s.foot = one(s.foot, ['pages', 'time'], 'pages'); s.mode = one(s.mode, ['auto', 'pages', 'scroll'], DEF.mode); s.par = one(s.par, ['off', 'top', 'para'], DEF.par);
  s.rf = one(s.rf, [...new Set(['literata', 'merri', 'ptserif', 'source', 'alegreya', 'onest', 'custom', ...fonts])], DEF.rf);
  s.gModel = isStr(s.gModel) && /^[a-z0-9][a-z0-9.\-]{0,60}$/i.test(s.gModel) ? s.gModel : DEF.gModel;
  s.voice = cleanText(s.voice, 300);
  s.shelves = Array.isArray(s.shelves) && s.shelves.every(x => x && isStr(x.id))
    ? s.shelves.slice(0, 30).map(x => ({ id: cleanText(x.id, 40), name: cleanText(x.name || '', 40) })) : JSON.parse(JSON.stringify(DEF.shelves));
  s.goals = Array.isArray(s.goals) ? s.goals.filter(g => g && GOAL_T.includes(g.t)).slice(0, 2).map(g => ({ t: g.t, n: Math.round(num(g.n, 1, 1000, 10)) })) : DEF.goals;
  s.src = Array.isArray(s.src) ? s.src.map(x => x && { name: cleanText(x.name, 40), url: httpsUrl(x.url) }).filter(x => x && x.url).slice(0, LIM.sources) : [];
  s.st = s.st && typeof s.st === 'object' && !Array.isArray(s.st) ? plain(s.st) : {};
  s.ach = s.ach && typeof s.ach === 'object' && !Array.isArray(s.ach) ? plain(s.ach, 2) : {};
  return s;
}

/* ---- books ---- */
/* a book from any file or source becomes { title, author, chapters: [{ title, paras: [text] }] } with limits */
function normalizeBook(b) {
  if (!b || !Array.isArray(b.chapters)) throw new Error('bad_book');
  let total = 0;
  const chapters = [];
  for (const ch of b.chapters.slice(0, LIM.chapters)) {
    if (!ch || !Array.isArray(ch.paras)) continue;
    const paras = [], pg = [], withPg = Array.isArray(ch.pg);
    ch.paras.forEach((p, k) => {
      const s = cleanText(p); if (!s || total > LIM.bookChars) return;
      total += s.length; if (total > LIM.bookChars) return;
      paras.push(s); if (withPg) pg.push(Number.isInteger(ch.pg[k]) && ch.pg[k] >= 0 ? ch.pg[k] : -1);   // page numbers stay with their paragraphs
    });
    if (paras.length) chapters.push(withPg ? { title: cleanText(ch.title || '', 200), paras, pg } : { title: cleanText(ch.title || '', 200), paras });
    if (total > LIM.bookChars) break;
  }
  if (!chapters.length) throw new Error('no_text');
  const bi = b.bi && Array.isArray(b.bi.tr) ? { lang: cleanText(String(b.bi.lang || ''), 5), title: cleanText(String(b.bi.title || ''), 200), author: cleanText(String(b.bi.author || ''), 120),
    tr: b.bi.tr.slice(0, 20000).map(x => cleanText(typeof x === 'string' ? x : '', 200000)) } : undefined;
  return { title: cleanText(b.title || '', 200).trim() || 'Book', author: cleanText(b.author || '', 120), chapters,
    cefr: /^(A1|A2|B1|B2|C1|C2)$/.test(b.cefr || '') ? b.cefr : undefined, verse: b.verse === true,
    bi, img: typeof b.img === 'string' ? b.img : undefined, desc: cleanText(String(b.desc || ''), 2000) || undefined };
}
/* real font files start with one of these signatures */
function isFontData(buf) {
  const a = new Uint8Array(buf.slice(0, 4)), s = String.fromCharCode(...a);
  return ['OTTO', 'true', 'typ1', 'wOFF', 'wOF2', 'ttcf'].includes(s) || (a[0] === 0 && a[1] === 1 && a[2] === 0 && a[3] === 0);
}

/* ---- AI use ---- */
/* a limit per minute and per day, so a loop or a stuck page cannot burn through your key or your Claude usage */
const AI_LOG = [];
let aiDay = '', aiDayN = 0;
function aiGate(prompt) {
  const now = Date.now(), d = new Date().toDateString();
  if (d !== aiDay) { aiDay = d; aiDayN = 0; }
  while (AI_LOG.length && now - AI_LOG[0] > 60000) AI_LOG.shift();
  if (AI_LOG.length >= LIM.aiPerMin || aiDayN >= LIM.aiPerDay) throw { code: 'rate_limited' };
  AI_LOG.push(now); aiDayN++;
  return String(prompt).slice(0, LIM.aiPrompt);
}

/* ---- content security policy (outside Claude; inside Claude the host sets its own) ---- */
function applyCSP() {
  if (/claude/i.test(location.hostname) || document.querySelector('meta[http-equiv="Content-Security-Policy"]')) return;
  const csp = [
    "default-src 'self'",
    "script-src 'self' https://cdnjs.cloudflare.com 'sha256-LtRuO6KYn0AtDvsBPP/1YwgZ0ktKv+5QQt7n5fc4naM='",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data: blob:",
    "img-src 'self' data: blob:",
    "media-src 'self' data: blob:",
    "connect-src 'self' https:",
    "object-src 'none'", "base-uri 'none'", "form-action 'none'", "frame-src 'none'", "worker-src 'self' blob:"
  ].join('; ');
  document.head.prepend(Object.assign(document.createElement('meta'), { httpEquiv: 'Content-Security-Policy', content: csp }));
}

export function init() { applyCSP(); }

export { DEF, KEY_RE, LIM, cleanText, isStr, httpsUrl, readCapped, safeFetch, parseJSONBuf, plain, sanitizeSettings, normalizeBook, isFontData, aiGate, applyCSP };
