/* Dogear · main.js — start-up: loads data and books, then shows the app */
import { DAY, clone, lsGet, lsSet } from './util.js?v=28';
import { S, __set_S } from './strings.js?v=28';
import { IDB, Store } from './store.js?v=28';
import { loadDict } from './dict.js?v=28';
import { FONTS, loadCustomFont } from './fonts.js?v=28';
import { sanitizeSettings } from './safety.js?v=28';
import { migrateShelf } from './readcredit.js?v=28';
import { applySettings, saveSettings } from './ui.js?v=28';
import { __set_books, __set_cards, books, rateBooks, renderLib } from './library.js?v=28';
import { setMode } from './reader.js?v=28';
import { indexKnown, renderBadge } from './cards.js?v=28';
import { renderBackup } from './backup.js?v=28';
import { __set_quotes } from './quotes.js?v=28';
import { ST, __set_BUILTIN, __set_achReady, checkAch, dayKey, keyDay, renderStreakChip } from './achievements.js?v=28';
import { checkLock } from './hardcore.js?v=28';
import { addFromCatalog, catalog, onShelf } from './addbook.js?v=28';
import { renderChallenge, renderWotd } from './goals.js?v=28';



export function init() {
/* ============ start ============ */
(async () => {
  try { const s = JSON.parse(lsGet('dg-set') || 'null'); if (s) __set_S({ ...S, ...s }); } catch {}
  if (S.font === 'sans' && !lsGet('dg-set')?.includes('"rf"')) S.rf = 'onest';
  if ((+S.dense || 0) < 2) { if (S.size <= 15) S.size = 20; S.dense = 2; }
  if (S.par === true) S.par = 'top'; else if (S.par === false) S.par = 'off';
  sanitizeSettings(S, Object.keys(FONTS));
  applySettings();
  await Store.init();
  /* the saved copy wins only if it is not older than this browser's own (a change made just before a reload is in localStorage first) */
  try { const s = await Store.get('kv', 'settings'); if (s && (+s.at || 0) >= (+lsGet('dg-set-at') || 0)) for (const k of Object.keys(S)) if (s[k] != null) S[k] = s[k]; } catch {}
  if ((+S.dense || 0) < 2) { if (S.size <= 15) S.size = 20; S.dense = 2; saveSettings(); }
  if (S.par === true) { S.par = 'top'; saveSettings(); } else if (S.par === false) S.par = 'off';
  sanitizeSettings(S, Object.keys(FONTS));
  applySettings(); setMode();
  loadDict();
  try { __set_books((await IDB.all('books')) || []); } catch { __set_books([]); }
  try { __set_cards((await Store.all('cards')) || []); } catch { __set_cards([]); }
  try { __set_quotes((await Store.all('quotes')) || []); } catch { __set_quotes([]); }
  for (const b of books) if (b.shelf === undefined) { b.shelf = (b.pct || 0) >= 99 ? 'done' : b.opened ? 'reading' : 'want'; IDB.put('books', b.id, clone(b)).catch(() => {}); }
  migrateShelf(books);   // books already on the Finished shelf keep counting as finished
  indexKnown(); renderLib(); renderBadge(); renderBackup();
  Store.migrate();
  setTimeout(rateBooks, 1500);
  /* built-in public-domain books: each is added once per device (a deleted one does not come back) */
  /* the starting shelf: one free book for every level, A1 to C2 */
  try {
    const cat = await catalog(); __set_BUILTIN(cat.map(b => b.title));
    for (const b of cat.filter(x => x.start)) {
      const flag = 'dg-bk-' + b.id; if (lsGet(flag)) continue;
      try { lsSet(flag, '1'); if (onShelf(b.title, b.author)) continue; await addFromCatalog(b); } catch {}
    }
  } catch {}
  /* streak, achievements; a long break earns a secret one */
  { const st = ST(), today = dayKey();
    if (st.last && st.last !== today && (keyDay(today) - keyDay(st.last)) / DAY >= 14) st.prod = 1;
    if (st.last !== today) { st.last = today; saveSettings(); } }
  __set_achReady(true); renderStreakChip(); checkLock(); checkAch(true); renderWotd(); renderChallenge();
  loadCustomFont();
  /* offline use on your own site; not inside Claude, where it is not available */
  if ('serviceWorker' in navigator && !/claude/i.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
}

export {  };
