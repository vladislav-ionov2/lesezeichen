/* Dogear · library.js — library, shelves, EPUB and TXT import, chapter detection */
import { $, CHUNK, WRE, clone, h, hash, uid } from './util.js?v=28';
import { S, t } from './strings.js?v=28';
import { IDB, Store, saveFail } from './store.js?v=28';
import { ai, askJSON } from './ai.js?v=28';
import { closeSheet, confirmSheet, openSheet, saveSettings, toast } from './ui.js?v=28';
import { openBook } from './reader.js?v=28';
import { bump, checkAch } from './achievements.js?v=28';
import { LIM, cleanText, normalizeBook } from './safety.js?v=28';
import { noteFinish } from './readcredit.js?v=28';
import { parse2Books } from './twobooks.js?v=28';

/* ============ library ============ */
let books = [], cards = [];
const known = new Map();      // lowercased form -> level (1 learning, 2 learned)
const PAL = [['#ffe14d', '#16171c'], ['#2140c4', '#ffffff'], ['#16171c', '#ffe14d'], ['#c62f2f', '#ffffff'], ['#e9ecf5', '#2140c4'], ['#1d7a46', '#ffffff']];
/* the key that links a book to its saved progress; a renamed book keeps the key of its first title */
const bookKey = b => b.key0 || 'k' + hash(b.title).toString(36) + '_' + (b.words || 0);

/* ---- book level (CEFR) estimated by the AI from a few samples of the text ---- */
const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const pLevel = (title, author, sample) => `You are a strict examiner for English as a foreign language. Estimate the CEFR level a learner needs to read this book comfortably, judging vocabulary, grammar, sentence length and style from the samples.
Be strict: when it is between two levels, choose the higher one. Classic literature and philosophy are usually C1–C2.
Book: "${title}"${author ? ` by ${author}` : ''}
Samples:
${sample}
Return ONLY JSON: {"level":"A1|A2|B1|B2|C1|C2"}`;
const triedLevel = new Set(); let rating = false;
async function rateBooks() {
  if (rating) return; rating = true;
  try {
    for (const b of books) {
      if (b.cefr || triedLevel.has(b.id)) continue;
      triedLevel.add(b.id);
      if (!(await ai())) break;
      const parts = [];
      for (const c of [...new Set([0, Math.floor(b.n / 2), b.n - 1])]) {
        const d = await IDB.get('chunks', b.id + '_' + c).catch(() => null); if (!d) continue;
        const ps = d.t.split('\n').filter(x => x[0] !== '#' && x.length > 80);
        const mid = ps.slice(Math.floor(ps.length / 3), Math.floor(ps.length / 3) + 4).join(' ');
        if (mid) parts.push(mid.slice(0, 900));
      }
      if (!parts.length) continue;
      try {
        const r = await askJSON(pLevel(b.title, b.author, parts.map((x, i) => `[${i + 1}] ${x}`).join('\n')), null);
        let lv = String(r.level || '').toUpperCase().trim();
        if (!CEFR.includes(lv)) continue;
        b.cefr = lv; await IDB.put('books', b.id, clone(b)); renderLib();
      } catch (e) { if (e?.code === 'off' || e?.code === 'not_granted' || e?.code === 'bad_key') break; }
    }
  } finally { rating = false; }
}
/* ============ shelves ============ */
const DEF_SHELVES = [{ id: 'reading', name: '' }, { id: 'want', name: '' }, { id: 'done', name: '' }];
let curShelf = 'all';
const shelves = () => Array.isArray(S.shelves) ? S.shelves : DEF_SHELVES;
const shelfName = sh => sh.name || t('sh_' + sh.id) || sh.id;
function setShelves(list) { S.shelves = list; saveSettings(); }
async function moveBook(b, id) { if (id === 'done' && b.shelf !== 'done') b.doneAt = Date.now(); b.shelf = id; await IDB.put('books', b.id, clone(b)).catch(() => {}); renderLib(); checkAch(); noteFinish(b); }
function renderShelfBar() {
  const list = shelves(), count = id => books.filter(b => b.shelf === id).length;
  if (curShelf !== 'all' && !list.some(x => x.id === curShelf)) curShelf = 'all';
  const chip = (id, label, n) => h('button', { class: 'chip' + (curShelf === id ? ' on' : ''), type: 'button', onclick: () => { curShelf = id; renderLib(); } }, [label, h('span', { class: 'cnt', text: n })]);
  $('#shelfBar').replaceChildren(chip('all', t('all'), books.length), ...list.map(sh => chip(sh.id, shelfName(sh), count(sh.id))),
    h('button', { class: 'chip', type: 'button', title: t('shManage'), 'aria-label': t('shManage'), onclick: manageShelves, text: '✎' }));
}
function manageShelves() {
  const list = clone(shelves());
  const rows = h('div', { class: 'shlist' });
  const draw = () => rows.replaceChildren(...list.map((sh, i) => {
    const inp = h('input', { class: 'in', value: shelfName(sh), maxlength: '40' });
    inp.addEventListener('change', () => { const v = inp.value.trim(); if (v) { list[i] = { ...sh, name: v }; setShelves(clone(list)); renderLib(); } });
    return h('div', { class: 'shrow' }, [inp, h('button', { class: 'more', type: 'button', text: '×', title: t('del'), 'aria-label': t('del'), onclick: async () => {
      list.splice(i, 1); setShelves(clone(list));
      for (const b of books.filter(x => x.shelf === sh.id)) { b.shelf = ''; await IDB.put('books', b.id, clone(b)).catch(() => {}); }
      draw(); renderLib(); } })]);
  }));
  draw();
  const newIn = h('input', { class: 'in', placeholder: t('shNewPh'), maxlength: '40' });
  const addB = h('button', { class: 'btn', type: 'button', text: t('shAdd'), onclick: () => {
    const v = newIn.value.trim(); if (!v) return;
    list.push({ id: 's' + uid(), name: v }); newIn.value = ''; setShelves(clone(list)); draw(); renderLib(); } });
  newIn.addEventListener('keydown', e => { if (e.key === 'Enter') addB.click(); });
  openSheet([h('h3', { class: 'trl', text: t('shManage') }), rows, h('div', { class: 'addw' }, [newIn, addB])], true);
}
function bookMenu(b) {
  openSheet([
    h('h3', { class: 'trl', text: b.title }),
    h('span', { class: 'lbl', text: t('shMove') }),
    h('div', { class: 'opts' }, [...shelves().map(sh => h('button', { class: 'opt' + (b.shelf === sh.id ? ' on' : ''), type: 'button', text: shelfName(sh), onclick: () => { moveBook(b, sh.id); closeSheet(); } })),
      h('button', { class: 'opt' + (!b.shelf ? ' on' : ''), type: 'button', text: t('shNone'), onclick: () => { moveBook(b, ''); closeSheet(); } })]),
    h('div', { class: 'acts' }, [h('button', { class: 'btn', type: 'button', text: '✎ ' + t('bkEdit'), onclick: () => editBook(b) }),
      h('button', { class: 'btn g0', type: 'button', text: t('del'), onclick: () => confirmSheet(t('delBook', b.title), t('del'), () => deleteBook(b)) })])
  ], true);
}
/* ---- edit a book: title, author, cover colour or your own picture ---- */
const IMG_RE = /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/;
const coverOf = b => {
  const i = Number.isInteger(b.cv) && b.cv >= 0 && b.cv < PAL.length ? b.cv : hash((b.title0 || b.title) + b.id) % PAL.length;
  return PAL[i];
};
/* a picture is decoded by the browser and drawn again at a small size: only the pixels are kept,
   nothing else that was in the file */
async function coverImage(file) {
  if (!file || file.size > 10 * 1048576 || !/^image\/(jpeg|png|webp|gif)$/.test(file.type)) throw new Error('bad');
  const bmp = await createImageBitmap(file);
  if (!bmp.width || !bmp.height || bmp.width * bmp.height > 60e6) throw new Error('bad');
  const sc = Math.min(1, 480 / bmp.width, 720 / bmp.height);
  const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(bmp.width * sc)); cv.height = Math.max(1, Math.round(bmp.height * sc));
  cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height); bmp.close?.();
  const url = cv.toDataURL('image/jpeg', .82);
  if (!IMG_RE.test(url) || url.length > 600000) throw new Error('bad');
  return url;
}
function editBook(b) {
  const ti = h('input', { class: 'in', maxlength: '200', value: b.title }), au = h('input', { class: 'in', maxlength: '120', value: b.author || '' });
  let cv = Number.isInteger(b.cv) ? b.cv : -1, img = b.img || '';
  const prev = h('div', { class: 'cover small' }), sw = h('div', { class: 'swatches' });
  const draw = () => {
    const [bg, fg] = cv >= 0 ? PAL[cv] : coverOf({ ...b, cv: -1 });
    prev.style.setProperty('--cv', bg); prev.style.setProperty('--ct', fg);
    prev.style.backgroundImage = img && IMG_RE.test(img) ? `url("${img}")` : ''; prev.classList.toggle('img', !!img);
    prev.replaceChildren(h('span', { class: 'ct', text: ti.value.trim() || b.title }));
    [...sw.children].forEach((x, i) => x.classList.toggle('on', !img && i - 1 === cv));
    del.hidden = !img;
  };
  sw.append(h('button', { class: 'sw auto', type: 'button', title: t('skAuto'), text: 'A', onclick: () => { cv = -1; img = ''; draw(); } }),
    ...PAL.map(([bg, fg], i) => h('button', { class: 'sw', type: 'button', style: `--cv:${bg};--ct:${fg}`, 'aria-label': String(i + 1), onclick: () => { cv = i; img = ''; draw(); } })));
  const file = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp,image/gif', hidden: true, onchange: async e => {
    const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
    try { img = await coverImage(f); draw(); } catch { toast(t('bkCoverBad')); }
  } });
  const del = h('button', { class: 'lnk', type: 'button', text: t('bkCoverDel'), onclick: () => { img = ''; draw(); } });
  ti.oninput = draw;
  const save = async () => {
    const title = cleanText(ti.value.trim(), 200), author = cleanText(au.value.trim(), 120);
    if (!title) { ti.focus(); return; }
    if (!b.key0) b.key0 = bookKey(b);                       // progress stays linked after a rename
    if (!b.title0) b.title0 = b.title;
    b.title = title; b.author = author; b.cv = cv >= 0 ? cv : undefined; b.img = img && IMG_RE.test(img) ? img : undefined;
    try { await IDB.put('books', b.id, clone(b)); } catch (e) { saveFail(e); return; }
    closeSheet(); renderLib(); toast(t('bkSavedEd'));
  };
  openSheet([h('h3', { class: 'trl', text: t('bkEdit') }),
    h('label', { class: 'lbl', text: t('bkTitleL') }), ti, h('label', { class: 'lbl', text: t('bkAuthorL') }), au,
    h('span', { class: 'lbl', text: t('bkCoverL') }),
    h('div', { class: 'coveredit' }, [prev, h('div', {}, [sw, h('label', { class: 'btn' }, [h('span', { text: t('bkCoverImg') }), file]), del])]),
    h('div', { class: 'acts' }, [h('button', { class: 'btn', type: 'button', text: t('cancel'), onclick: closeSheet }), h('button', { class: 'btn primary', type: 'button', text: t('qSave'), onclick: save })])], true);
  draw();
}
function renderLib() {
  $('#loadingLib').hidden = true;
  const box = $('#books'); box.replaceChildren();
  $('#empty').hidden = books.length > 0;
  $('#shelfBar').hidden = !books.length; renderShelfBar();
  const shown = books.filter(b => curShelf === 'all' || b.shelf === curShelf);
  $('#shelfEmpty').hidden = !books.length || shown.length > 0;
  shown.sort((a, b) => (b.opened || b.added) - (a.opened || a.added)).forEach(b => {
    const [bg, fg] = coverOf(b);
    const pct = Math.round(b.pct || 0);
    const cover = h('button', { class: 'cover' + (b.img ? ' img' : ''), style: `--cv:${bg};--ct:${fg}`, 'aria-label': b.title, onclick: () => openBook(b.id) }, [
        h('span', { class: 'ct', text: b.title }), h('span', { class: 'rule' }), h('span', { class: 'ca', text: b.author || '' }),
        b.cefr ? h('span', { class: 'cefr', title: t('lvlTitle'), text: b.cefr }) : null,
        b.bi?.lang ? h('span', { class: 'bilang', text: 'EN · ' + b.bi.lang.toUpperCase() }) : null]);
    if (b.img && IMG_RE.test(b.img)) cover.style.backgroundImage = `url("${b.img}")`;
    box.append(h('article', { class: 'book' }, [cover,
      h('div', { class: 'binfo' }, [
        h('div', { class: 'bar' }, h('i', { style: `width:${pct}%` })), h('span', { class: 'pct', text: pct + '%' }),
        h('button', { class: 'more', type: 'button', 'aria-label': t('bookMenu'), title: t('bookMenu'), text: '⋯', onclick: () => bookMenu(b) })])
    ]));
  });
}
async function deleteBook(b) {
  try {
    await IDB.del('books', b.id);
    books = books.filter(x => x.id !== b.id); renderLib();
    for (let i = 0; i < b.n; i++) await IDB.del('chunks', b.id + '_' + i);
  } catch (e) { saveFail(e); }
}
let jszipP;
function loadJSZip() {
  return jszipP ||= new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    /* the browser checks that the file is exactly the published one (a changed or hacked copy is refused) */
    s.integrity = 'sha512-XMVd28F1oH/O71fzwBnV7HucLxVwtxf26XV8P4wPk26EDxuGZ91N8bsOttmnomcCD3CS5ZMRL50H0GgOHvegtg=='; s.crossOrigin = 'anonymous'; s.referrerPolicy = 'no-referrer';
    s.onload = () => res(window.JSZip); s.onerror = () => { jszipP = null; rej(new Error('jszip')); };
    document.head.append(s);
  });
}
const clean = s => s.replace(/­/g, '').replace(/[\s ]+/g, ' ').trim();
const xml = s => new DOMParser().parseFromString(s, 'application/xml');
function joinPath(base, href) {
  const parts = (base + decodeURIComponent(href.split('#')[0])).split('/'); const out = [];
  for (const p of parts) { if (p === '..') out.pop(); else if (p !== '.' && p !== '') out.push(p); }
  return out.join('/');
}
/* book markup is only read for its text: the XHTML namespace is renamed so the tags are plain data, and for broken files
   that need the HTML parser, scripts and on…= handlers are cut out first */
function inert(src, html) {
  src = src.replace(/xmlns(:[\w-]+)?\s*=\s*(["'])http:\/\/www\.w3\.org\/1999\/xhtml\2/g, 'xmlns$1="urn:dogear:text"');
  if (html) src = src.replace(/<script[\s\S]*?<\/script\s*>/gi, '').replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  return src;
}
const BLOCKS = 'p,div,h1,h2,h3,h4,h5,h6,li,blockquote,section,article,table,tr,pre,dl,dd,dt,ul,ol,figure';
function extract(root, out) {
  for (const el of root.children) {
    const tag = el.localName.toLowerCase();
    if (['script', 'style', 'head', 'nav', 'img', 'svg', 'math'].includes(tag)) continue;
    if (/^h[1-6]$/.test(tag)) { const s = clean(el.textContent); if (s) out.push('#' + s); continue; }
    if (el.querySelector(BLOCKS)) { extract(el, out); continue; }
    const s = clean(el.textContent); if (s) out.push(s);
  }
}
/* chapters: a chapter needs some text of its own; tiny ones (cover, title page, a table of contents line) join the next one */
function tidyChapters(chs, minBody = 300) {
  const out = []; let carry = [];
  for (const ch of chs) {
    const body = ch.paras.filter(p => p[0] !== '#').join(' ').length;
    if (body < minBody) { carry.push(...ch.paras); continue; }
    out.push({ title: ch.title, paras: [...carry.map(p => p[0] === '#' ? p.slice(1) : p), ...ch.paras] }); carry = [];
  }
  if (carry.length) { if (out.length) out[out.length - 1].paras.push(...carry.map(p => p[0] === '#' ? p.slice(1) : p)); else out.push({ title: (carry.find(p => p[0] === '#') || '').slice(1), paras: carry }); }
  return out;
}
async function parseEpub(file) {
  const JSZip = await loadJSZip();
  const zip = await JSZip.loadAsync(file);
  /* zip bombs: refuse archives that unpack into far too much */
  const entries = Object.values(zip.files);
  const size = f => +f?._data?.uncompressedSize || 0;
  if (entries.length > LIM.zipFiles || entries.reduce((a, f) => a + size(f), 0) > LIM.zipTotal) throw new Error('too_big');
  const read = async p => { const f = zip.file(p); if (!f) return null; if (size(f) > LIM.zipEntry) throw new Error('too_big'); return f.async('string'); };
  const cont = xml(await read('META-INF/container.xml'));
  const opfPath = cont.getElementsByTagName('rootfile')[0].getAttribute('full-path');
  const opf = xml(await read(opfPath));
  const base = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
  const meta = n => clean(opf.getElementsByTagNameNS('*', n)[0]?.textContent || '');
  const man = {}, props = {};
  for (const it of opf.getElementsByTagNameNS('*', 'item')) { man[it.getAttribute('id')] = it.getAttribute('href'); props[it.getAttribute('id')] = it.getAttribute('properties') || ''; }
  /* the book's own table of contents: EPUB 3 nav or EPUB 2 NCX → file → [labels] */
  const navOf = {};
  const addNav = (dir, href, label) => { label = clean(label || ''); if (!href || !label) return; const f = joinPath(dir, href); (navOf[f] = navOf[f] || []).push(label); };
  try {
    const navId = Object.keys(props).find(k => /\bnav\b/.test(props[k]));
    if (navId) {
      const p = joinPath(base, man[navId]), dir = p.includes('/') ? p.slice(0, p.lastIndexOf('/') + 1) : '';
      const doc = new DOMParser().parseFromString(inert(await read(p) || '', true), 'text/html');
      const nav = [...doc.querySelectorAll('nav')].find(n => /toc/.test(n.getAttribute('epub:type') || n.getAttribute('type') || n.id || '')) || doc.querySelector('nav');
      nav?.querySelectorAll('a[href]').forEach(a => addNav(dir, a.getAttribute('href'), a.textContent));
    }
    if (!Object.keys(navOf).length) {
      const tocId = opf.getElementsByTagNameNS('*', 'spine')[0]?.getAttribute('toc');
      const ncxHref = man[tocId] || Object.values(man).find(h => /\.ncx$/i.test(h));
      if (ncxHref) {
        const p = joinPath(base, ncxHref), dir = p.includes('/') ? p.slice(0, p.lastIndexOf('/') + 1) : '';
        const ncx = xml(await read(p));
        for (const np of ncx.getElementsByTagNameNS('*', 'navPoint')) {
          const lab = np.getElementsByTagNameNS('*', 'text')[0]?.textContent, src = np.getElementsByTagNameNS('*', 'content')[0]?.getAttribute('src');
          addNav(dir, src, lab);
        }
      }
    }
  } catch (e) { console.warn('epub toc', e); }
  const hasNav = Object.keys(navOf).length > 0;
  const chapters = [];
  for (const ref of opf.getElementsByTagNameNS('*', 'itemref')) {
    const href = man[ref.getAttribute('idref')]; if (!href) continue;
    const path = joinPath(base, href);
    const src = await read(path); if (src == null) continue;
    /* parsed as plain XML: the browser treats the book's tags as data only, so no handler or script in it is ever prepared to run */
    let doc = new DOMParser().parseFromString(inert(src), 'application/xml');
    if (doc.getElementsByTagName('parsererror').length) doc = new DOMParser().parseFromString(inert(src, true), 'text/html');
    const body = doc.getElementsByTagName('body')[0]; if (!body) continue;
    const paras = []; extract(body, paras); if (!paras.length) continue;
    const labels = navOf[path] || [];
    const heads = paras.filter(p => p[0] === '#');
    if (labels.length >= 2 && heads.length >= 2) {
      /* several chapters in one file: split at its headings */
      let cur = null, k = 0;
      const useLab = labels.length === heads.length;
      for (const p of paras) {
        if (p[0] === '#' && (!cur || cur.paras.some(x => x[0] !== '#'))) { cur = { title: useLab ? labels[k] : p.slice(1), paras: [] }; chapters.push(cur); k++; }
        if (!cur) { cur = { title: labels[0], paras: [] }; chapters.push(cur); }
        cur.paras.push(p);
      }
    } else if (!hasNav || labels.length || !chapters.length) {
      chapters.push({ title: labels[0] || (heads[0] || '').slice(1), paras });
    } else chapters[chapters.length - 1].paras.push(...paras);   // a file that is not in the contents continues the chapter
  }
  return { title: meta('title') || file.name.replace(/\.epub$/i, ''), author: meta('creator'), chapters: tidyChapters(chapters) };
}
async function parseTxt(file) {
  if (file.size > LIM.fileBook) throw new Error('too_big');
  const buf = await file.arrayBuffer();
  let txt = new TextDecoder('utf-8').decode(buf);
  if ((txt.match(/�/g) || []).length > 5) txt = new TextDecoder('windows-1252').decode(buf);
  txt = txt.replace(/\r\n?/g, '\n');
  const meta = k => (txt.slice(0, 20000).match(new RegExp(`^${k}:[ \\t]*(.+)$`, 'm')) || [])[1]?.trim() || '';   // Gutenberg header
  const isG = /START OF (?:THE|THIS) PROJECT GUTENBERG/i.test(txt);
  const gTitle = isG ? meta('Title') : '', gAuthor = isG ? meta('Author') : '';
  /* Project Gutenberg files: keep only the book between the START and END lines */
  const st = txt.match(/^\*{3}\s*START OF (?:THE|THIS) PROJECT GUTENBERG[^\n]*\n/im); if (st) txt = txt.slice(st.index + st[0].length);
  const en = txt.match(/^\*{3}\s*END OF (?:THE|THIS) PROJECT GUTENBERG/im); if (en) txt = txt.slice(0, en.index);
  const blocks = /\n\s*\n/.test(txt) ? txt.split(/\n\s*\n+/) : txt.split('\n');
  const NUM = '(?:[ivxlcdm]+|\\d{1,3}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|the first|first|second|third|last)';
  const HEAD = new RegExp(`^(?:(?:chapter|book|part|volume|act|section)\\s+${NUM}\\b|(?:prologue|epilogue|preface|introduction|foreword|afterword|appendix|conclusion)\\b|[IVXLCDM]{1,7}\\.?$|\\d{1,3}\\.?$)`, 'i');
  const chapters = []; let cur = { title: '', paras: [] }, lastHead = false;
  for (const b of blocks) {
    if (/^\s*\[Illustration/i.test(b)) continue;   // picture captions
    const s = clean(b).replace(/(?<![\w_])_([^_]{1,80}?)_(?![\w_])/g, '$1'); if (!s) continue;   // _italics_ markup
    if (s.length < 80 && HEAD.test(s)) {
      if (cur.paras.length) chapters.push(cur);
      cur = { title: s, paras: ['#' + s] }; lastHead = true; continue;
    }
    /* "CHAPTER I." followed by its name on the next short line */
    if (lastHead && s.length < 70 && !/[.…,;:]["'’”]?$/.test(s) && cur.paras.length === 1) {
      cur.title = `${cur.title.replace(/[.:]\s*$/, '')}. ${s}`; cur.paras = ['#' + cur.title]; lastHead = false; continue;
    }
    lastHead = false; cur.paras.push(s);
  }
  if (cur.paras.length) chapters.push(cur);
  return { title: gTitle || file.name.replace(/\.txt$/i, ''), author: gAuthor, chapters: tidyChapters(chapters) };
}
async function importFile(file) {
  if (file.size > LIM.fileBook) { toast(t('badFile')); return; }
  toast(t('importing'));
  let book;
  try {
    if (/\.2books$/i.test(file.name)) {
      book = await parse2Books(file);
      if (book.coverFile) { try { book.img = await coverImage(book.coverFile); } catch {} }
      if (book.report.skipped) toast(t('tbSkipped', book.report.skipped, book.report.pages));
    }
    else if (/\.epub$/i.test(file.name)) book = await parseEpub(file);
    else if (/\.txt$/i.test(file.name) || file.type === 'text/plain') book = await parseTxt(file);
    else throw new Error('type');
  } catch (e) { console.warn(e); toast(t(e?.message === 'no_gzip' ? 'tbOld' : 'badFile')); return; }
  const n0 = books.length; await saveBook(book);
  if (books.length > n0) bump('own');
}
async function saveBook(book) {
  try { book = normalizeBook(book); } catch { toast(t('noText')); return; }
  const chunks = [], toc = []; let cur = [], len = 0, words = 0;
  const flush = () => { if (cur.length) { chunks.push(cur.join('\n')); cur = []; len = 0; } };
  /* a bilingual book (.2books): where each page of the original ends, so its translation can follow it */
  const bi = book.bi && Array.isArray(book.bi.tr) ? book.bi : null, lastOfPage = new Map();
  book.chapters.forEach((ch, i) => {
    if (len > CHUNK * .6) flush();
    toc.push({ t: ch.title || `${t('chapter')} ${i + 1}`, c: chunks.length, p: cur.length });
    ch.paras.forEach((p, k) => {
      while (p.length > CHUNK) { flush(); chunks.push(p.slice(0, CHUNK)); p = p.slice(CHUNK); }
      if (len + p.length > CHUNK) flush();
      cur.push(p); len += p.length + 1; words += (p.match(WRE) || []).length;
      if (bi && Number.isInteger(ch.pg?.[k])) lastOfPage.set(ch.pg[k], [chunks.length, cur.length - 1]);
    });
  });
  flush();
  /* per piece of the book: [paragraph the translation follows, translated text] */
  const chunkTr = chunks.map(() => []);
  if (bi) for (const [pg, [c, i]] of lastOfPage) if (bi.tr[pg] && chunkTr[c]) chunkTr[c].push([i, bi.tr[pg]]);
  if (!chunks.length) { toast(t('noText')); return; }
  const id = uid();
  const meta = { id, title: book.title.slice(0, 200), author: book.author.slice(0, 120), n: chunks.length, toc: toc.slice(0, 600), words, pos: { c: 0, p: 0 }, pct: 0, added: Date.now(), opened: 0, rc: 1, read: [] };
  if (/^(A1|A2|B1|B2|C1|C2)$/.test(book.cefr || '')) meta.cefr = book.cefr;
  if (shelves().some(x => x.id === 'want')) meta.shelf = 'want';
  if (book.verse === true) meta.verse = true;
  if (bi) meta.bi = { lang: bi.lang, title: bi.title, author: bi.author };
  if (book.img && IMG_RE.test(book.img)) meta.img = book.img;
  if (book.desc) meta.desc = book.desc;
  try {
    for (let i = 0; i < chunks.length; i++) await IDB.put('chunks', id + '_' + i, chunkTr[i].length ? { t: chunks[i], tr: chunkTr[i] } : { t: chunks[i] });
    await IDB.put('books', id, meta);
  } catch (e) { saveFail(e); for (let i = 0; i < chunks.length; i++) IDB.del('chunks', id + '_' + i).catch(() => {}); return; }
  /* same book read before (on another device or before a re-upload): restore progress */
  try { const p = await Store.get('prog', bookKey(meta)); if (p?.pos) Object.assign(meta, { pos: p.pos, pct: p.pct || 0 }); } catch {}
  books.push(meta); renderLib(); toast(t('added'));
  rateBooks();
}

export function init() {
/* --- import --- */
$('#file').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (f) importFile(f); });
}

export function __set_cards(v) { return (cards = v); }
export function __set_books(v) { return (books = v); }

export { IMG_RE, coverOf, coverImage, editBook, books, cards, known, PAL, bookKey, CEFR, pLevel, triedLevel, rating, rateBooks, DEF_SHELVES, curShelf, shelves, shelfName, setShelves, moveBook, renderShelfBar, manageShelves, bookMenu, renderLib, deleteBook, jszipP, loadJSZip, clean, xml, joinPath, BLOCKS, extract, tidyChapters, parseEpub, parseTxt, importFile, saveBook };
