/* Dogear · fonts.js — reading fonts */
import { $$, h } from './util.js?v=28';
import { S } from './strings.js?v=28';
import { IDB } from './store.js?v=28';
import { applySettings, relayout, saveSettings } from './ui.js?v=28';

/* ============ reading fonts (free Google Fonts; loaded only when chosen) ============ */
const FONTS = {
  literata: { name: 'Literata', css: "'Literata',Georgia,serif" },
  merri: { name: 'Merriweather', css: "'Merriweather',Georgia,serif", q: 'Merriweather:ital,wght@0,400;0,700;1,400' },
  ptserif: { name: 'PT Serif', css: "'PT Serif',Georgia,serif", q: 'PT+Serif:ital,wght@0,400;0,700;1,400' },
  source: { name: 'Source Serif', css: "'Source Serif 4',Georgia,serif", q: 'Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,700;1,8..60,400' },
  alegreya: { name: 'Alegreya', css: "'Alegreya',Georgia,serif", q: 'Alegreya:ital,wght@0,400;0,700;1,400' },
  onest: { name: 'Onest', css: "'Onest',system-ui,sans-serif" }
};
const fontLoaded = new Set(['literata', 'onest', 'custom']);
/* your own font file, kept in this browser */
async function registerFont(name, data) {
  const ff = new FontFace('DogearCustom', data);
  await ff.load(); document.fonts.add(ff);
  FONTS.custom = { name, css: "'DogearCustom',Georgia,serif" };
}
async function loadCustomFont() {
  try { const f = await IDB.get('kv', 'font-custom'); if (f?.data) { await registerFont(f.name, f.data); applySettings(); relayout(); } } catch (e) { console.warn('font', e); }
}
function useFont(id) {
  const f = FONTS[id] || FONTS.literata;
  if (f.q && !fontLoaded.has(id)) {
    fontLoaded.add(id);
    document.head.append(h('link', { rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?family=${f.q}&display=swap` }));
  }
  document.documentElement.style.setProperty('--rfont', f.css);
}
const fontPicker = () => h('div', { class: 'fonts' }, Object.entries(FONTS).map(([id, f]) =>
  h('button', { type: 'button', class: 'fontb' + (S.rf === id ? ' on' : ''), style: `font-family:${f.css}`, onclick: ev => {
    S.rf = id; saveSettings(); relayout(); $$('.fontb', ev.target.closest('.fonts')).forEach(x => x.classList.toggle('on', x === ev.currentTarget)); } }, [h('b', { text: 'Ag' }), f.name])));

export function init() {

}

export { FONTS, fontLoaded, registerFont, loadCustomFont, useFont, fontPicker };
