/* Dogear · twobooks.js — import of .2books files (bilingual books).

   What the format looks like (checked on a real file, not guessed):
   - 19 bytes before the ZIP archive: the text "x2b" and 16 more bytes, then an ordinary ZIP;
   - meta.json   — titles, authors, descriptions and languages: main (the original) and secondary (the translation);
   - cover.jpg   — the cover;
   - toc.json    — { chapters: [{ title, page }], pages: N };
   - pages/N.json.gz — one gzip-packed JSON per page:
       tokens1: original tokens  [word, before, after, …]   e.g. ["It", "", " ", 11, 0]
       tokens2: translated tokens [word, before, after]     e.g. ["Я", "", " "]
       sentences, version, footnotes1/2, annotations1/2.
   A token's text is before + word + after; "after" carries spaces, punctuation and paragraph breaks (\n).
   Only these three fields are used; the other fields' meaning is not documented, so they are ignored.
   The translation has no paragraph breaks of its own, and its sentences do not line up one to one with the
   original (checked: equal counts on 23 of 188 pages), so it is kept page by page: each page of the original
   is followed by its translation, which is how the format itself pairs them. */
import { LIM, cleanText } from './safety.js?v=28';

const SUPPORTED_PAGE_VERSIONS = [1, 2];   // page.version values seen and tested
const MAX_PAGE_BYTES = 8 * 1048576;       // one unpacked page; real pages are a few kB

/* the ZIP may come after a short header: find the ZIP's first entry signature near the start */
function zipStart(bytes) {
  for (let i = 0; i < Math.min(bytes.length - 4, 1024); i++) if (bytes[i] === 0x50 && bytes[i + 1] === 0x4b && bytes[i + 2] === 0x03 && bytes[i + 3] === 0x04) return i;
  return -1;
}
/* gzip → text, with a size limit; the browser's own decompressor (Safari 16.4+, Chrome 80+, Firefox 113+) */
async function gunzip(u8) {
  if (typeof DecompressionStream === 'undefined') throw new Error('no_gzip');
  const rd = new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
  const parts = []; let n = 0;
  for (;;) {
    const { done, value } = await rd.read(); if (done) break;
    n += value.byteLength; if (n > MAX_PAGE_BYTES) { rd.cancel().catch(() => {}); throw new Error('too_big'); }
    parts.push(value);
  }
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.byteLength; }
  return new TextDecoder('utf-8').decode(out);
}
const isTok = t => Array.isArray(t) && typeof t[0] === 'string';
const tokText = t => (typeof t[1] === 'string' ? t[1] : '') + t[0] + (typeof t[2] === 'string' ? t[2] : '');
/* original tokens → paragraphs (a line break inside "before" or "after" ends a paragraph) */
function paragraphs(tokens) {
  return tokens.filter(isTok).map(tokText).join('').split(/\n+/).map(s => s.replace(/[ \t]+/g, ' ').trim()).filter(Boolean);
}
const sentence = tokens => tokens.filter(isTok).map(tokText).join('').replace(/\s+/g, ' ').trim();

async function parse2Books(file) {
  const buf = new Uint8Array(await file.arrayBuffer());
  const at = zipStart(buf);
  if (at < 0) throw new Error('not_2books');
  const JSZip = await (await import('./library.js?v=28')).loadJSZip();
  /* JSZip reads archives with bytes in front as well; the slice keeps it independent of that */
  const zip = await JSZip.loadAsync(at ? buf.subarray(at) : buf);
  const entry = n => zip.file(n);
  const size = f => +f?._data?.uncompressedSize || 0;
  if (Object.keys(zip.files).length > LIM.zipFiles) throw new Error('too_big');
  const json = async n => { const f = entry(n); if (!f) return null; if (size(f) > MAX_PAGE_BYTES) throw new Error('too_big'); try { return JSON.parse(await f.async('string')); } catch { return null; } };

  const meta = (await json('meta.json')) || {};
  const toc = (await json('toc.json')) || {};
  const main = meta.main || {}, second = meta.secondary || {};
  /* pages: pages/0.json.gz … in number order */
  const pageNames = Object.keys(zip.files).map(n => n.match(/^pages\/(\d+)\.json(\.gz)?$/)).filter(Boolean).sort((a, b) => a[1] - b[1]);
  if (!pageNames.length) throw new Error('no_pages');
  const pages = []; let skipped = 0, noTr = 0, total = 0;
  for (const m of pageNames) {
    const f = entry(m[0]);
    try {
      const raw = m[2] ? await gunzip(await f.async('uint8array')) : await f.async('string');
      const pg = JSON.parse(raw);
      if (!Array.isArray(pg?.tokens1)) throw new Error('shape');
      if (pg.version != null && !SUPPORTED_PAGE_VERSIONS.includes(pg.version) && !pg.tokens1.every(isTok)) throw new Error('version');
      const paras = paragraphs(pg.tokens1).map(s => cleanText(s));
      const tr = Array.isArray(pg.tokens2) ? cleanText(sentence(pg.tokens2), 200000) : '';
      if (!tr) noTr++;
      total += paras.reduce((s, x) => s + x.length, 0) + tr.length;
      if (total > LIM.bookChars) throw new Error('too_big');
      pages[+m[1]] = { paras, tr };
    } catch (e) { if (e.message === 'too_big') throw e; skipped++; }
  }
  /* chapters from the table of contents: chapter i covers its start page up to the next chapter */
  const marks = (Array.isArray(toc.chapters) ? toc.chapters : [])
    .filter(c => c && Number.isInteger(c.page) && c.page >= 0 && c.page < pages.length)
    .map(c => ({ title: cleanText(String(c.title || ''), 200).trim(), page: c.page }))
    .sort((a, b) => a.page - b.page);
  if (!marks.length || marks[0].page > 0) marks.unshift({ title: '', page: 0 });
  const chapters = marks.map((mk, i) => {
    const end = i + 1 < marks.length ? marks[i + 1].page : pages.length;
    const paras = [], pg = [];
    for (let p = mk.page; p < end; p++) {
      const page = pages[p]; if (!page) continue;
      page.paras.forEach((s, k) => {
        /* the first short line of a chapter that is part of its title ("ONE" in "CHAPTER ONE") is shown as a heading */
        const head = p === mk.page && k === 0 && s.length <= 60 && mk.title && mk.title.toLowerCase().includes(s.toLowerCase());
        paras.push(head ? '#' + s : s); pg.push(p);
      });
    }
    return { title: mk.title, paras, pg };
  }).filter(ch => ch.paras.length);
  return {
    title: cleanText(String(main.title || file.name.replace(/\.2books$/i, '')), 200),
    author: cleanText(String(main.author || ''), 120),
    chapters,
    /* the book's own translation, page by page; pg on each chapter tells which page a paragraph belongs to */
    bi: { lang: String(second.lang || '').toLowerCase().slice(0, 5), title: cleanText(String(second.title || ''), 200), author: cleanText(String(second.author || ''), 120), tr: pages.map(p => p?.tr || '') },
    desc: cleanText(String(main.description || ''), 2000),
    coverFile: entry('cover.jpg') ? new File([await entry('cover.jpg').async('uint8array')], 'cover.jpg', { type: 'image/jpeg' }) : null,
    report: { pages: pageNames.length, skipped, noTr, chapters: chapters.length, monolingual: !!meta.isMonolingual }
  };
}

export function init() {}

export { parse2Books, paragraphs, sentence, zipStart, gunzip, SUPPORTED_PAGE_VERSIONS };
