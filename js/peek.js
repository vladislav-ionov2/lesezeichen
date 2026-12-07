/* Dogear · peek.js — the quick translation bubble: a tap on a word shows its meaning in one line right above it;
   a tap on the bubble opens the full word card. Turning off in Aa brings back the card on the first tap. */
import { $, $$ } from './util.js?v=28';
import { S, T, t } from './strings.js?v=28';
import { AA_EXTRA } from './ui.js?v=28';
import { dictLookup, dictReady, normQ } from './dict.js?v=28';
import { speak } from './speech.js?v=28';
import { bumpLook, checkAch } from './achievements.js?v=28';
import { logAdd } from './stats.js?v=28';
import { WORD_TAP, openWord, sentenceAt } from './reader.js?v=28';

const TP = {
  ru: { peekL: 'Перевод по нажатию', peekOn: 'Облачко', peekOff: 'Карточка', peekMore: 'Открыть карточку слова' },
  uk: { peekL: 'Переклад за натисканням', peekOn: 'Хмаринка', peekOff: 'Картка', peekMore: 'Відкрити картку слова' },
  en: { peekL: 'Tap a word for', peekOn: 'Bubble', peekOff: 'Card', peekMore: 'Open the word card' },
  de: { peekL: 'Antippen zeigt', peekOn: 'Blase', peekOff: 'Karte', peekMore: 'Wortkarte öffnen' }
};
for (const l of Object.keys(TP)) Object.assign(T[l], TP[l]);

let cur = null;   // the word the bubble belongs to
const box = () => $('#peek');

function hide() {
  const b = box(); if (!b || b.hidden) return;
  b.hidden = true; if (cur) cur.classList.remove('on'); cur = null;
}
/* place the bubble above the word, or below it when there is no room under the top bar */
function place(w) {
  const b = box(), rd = $('#reader').getBoundingClientRect(), r = w.getBoundingClientRect();
  const top0 = ($('#reader .rbar')?.getBoundingClientRect().bottom || 0) - rd.top + 6;
  const bw = b.offsetWidth, bh = b.offsetHeight, W = rd.width;
  const cx = r.left - rd.left + r.width / 2;
  const left = Math.max(8, Math.min(W - bw - 8, cx - bw / 2));
  let top = r.top - rd.top - bh - 10, below = false;
  if (top < top0) { top = r.bottom - rd.top + 10; below = true; }
  b.classList.toggle('below', below);
  b.style.left = left + 'px'; b.style.top = top + 'px';
  b.style.setProperty('--px', Math.max(14, Math.min(bw - 14, cx - left)) + 'px');
}

/* true when the bubble took the tap; false lets the full card open as before */
function peek(w) {
  if (!S.peek) return false;
  if (cur === w && !box().hidden) { hide(); return true; }    // the same word again: put the bubble away
  if (!dictReady()) return false;
  const word = w.textContent, sent = sentenceAt(w.parentElement, w);
  const e = dictLookup(word, sent); if (!e) return false;       // nothing offline: the card can ask online or the AI
  if (S.say) speak(word, true);
  bumpLook(normQ(word));
  if (e.head.includes(' ')) { logAdd('phr', 1); checkAch(); }
  $$('#page .w.on').forEach(x => x.classList.remove('on')); w.classList.add('on'); cur = w;
  const b = box();
  b.querySelector('.pk-w').textContent = e.head;
  b.querySelector('.pk-t').textContent = e.tr.split(/;\s*/)[0];
  b.setAttribute('aria-label', t('peekMore'));
  b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  place(w);
  return true;
}
function more() { const w = cur; if (!w) return; box().hidden = true; cur = null; openWord(w); }

export function init() {
  WORD_TAP.fn = peek;
  const b = box();
  b.addEventListener('click', e => { e.stopPropagation(); more(); });
  b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); more(); } });
  /* anything else puts it away: a tap outside, scrolling, turning the page, leaving the book */
  document.addEventListener('pointerdown', e => { if (!box().hidden && !e.target.closest('#peek, #page .w')) hide(); }, true);
  document.addEventListener('dg:pos', hide);
  document.addEventListener('dg:turn', hide);
  $('#clip').addEventListener('scroll', hide, { passive: true });
  addEventListener('resize', hide);
  new MutationObserver(() => { if ($('#reader').hidden || !$('#sheet').hidden) hide(); }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['hidden'] });
  AA_EXTRA.push(segOf => [h2row(segOf)]);
}
function h2row(segOf) {
  const row = document.createElement('div'); row.className = 'row';
  const label = document.createElement('span'); label.textContent = t('peekL');
  row.append(label, segOf([[true, t('peekOn')], [false, t('peekOff')]], () => S.peek !== false, v => { S.peek = v; hide(); }));
  return row;
}

export { peek, hide as hidePeek };
