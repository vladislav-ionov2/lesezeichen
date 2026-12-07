/* Dogear · addbook.js — AI key help, add-book menu, catalog, own sources */
import { $, h, lsSet } from './util.js?v=28';
import { S, T, t } from './strings.js?v=28';
import { fetchJSON } from './dict.js?v=28';
import { gKey } from './ai.js?v=28';
import { closeSheet, confirmSheet, openSheet, saveSettings, spinner, toast } from './ui.js?v=28';
import { CEFR, books, parseEpub, parseTxt, saveBook } from './library.js?v=28';
import { KEY_RE, LIM, cleanText, httpsUrl, parseJSONBuf, safeFetch } from './safety.js?v=28';

/* ============ strings for the key hint, the add-book menu, the catalog, cards, goals and challenges ============ */
const T9 = {
  ru: {
    srcHttps: 'Нужна безопасная ссылка, начинающаяся с https://', srcMax: 'Источников уже слишком много', keyT: 'Включите ИИ за 2 минуты', keyS1: 'Откройте Google AI Studio (кнопка ниже) и войдите в свой Google-аккаунт.', keyS2: 'Нажмите «Create API key» и скопируйте ключ.', keyS3: 'Вставьте ключ сюда и нажмите «Сохранить».',
    keyOpen: 'Открыть Google AI Studio', keyNote: 'Ключ бесплатный и хранится только на этом устройстве. На бесплатном тарифе Google может использовать запросы для улучшения своих моделей.', keySaved: 'Ключ сохранён, ИИ включён', keyHow: 'Как подключить ИИ',
    addT: 'Добавить книгу', fromDev: 'С устройства', fromDevD: 'EPUB, TXT или .2books из файлов', catT: 'Каталог', catD: 'Бесплатные книги по уровням', srcT: 'Мои источники', srcAdd: '＋ Добавить источник', srcName: 'Название (например, мой сайт)', srcUrl: 'Ссылка на catalog.json', srcErr: 'Не получилось открыть этот источник.', srcDel: 'Удалить источник «%s»?', srcEmpty: 'В этом источнике нет книг.',
    catAdd: 'Добавить', catHave: '✓ На полке', catPages: '≈ %s стр.', catAdding: 'Добавляю…', builtinCred: 'Встроенные книги и книги каталога — общественное достояние, тексты из Project Gutenberg.',
    ctxL: 'Из книги', vk: 'Больше не повторять', vkOn: 'Слово больше не будет в повторениях', vkTag: 'точно знаю', vkChip: 'Точно знаю', vkUndo: 'Вернуть в повторения', clozeHint: 'Какое слово пропущено?',
    goalT: 'Цель на день', goalEdit: 'Изменить цели', goal1: 'Первая цель', goal2: 'Вторая цель', gNone: 'Нет', g_min: 'Минуты чтения', g_pages: 'Страницы', g_words: 'Новые слова', goalDone: 'Цель на день выполнена!', goalProg: '%s из %s',
    chT: 'Челлендж дня', chDone: 'Челлендж выполнен!', chFail: 'Вчерашний челлендж провален. Минус 30 минут.', chHard: 'Только в хардкоре',
    c_pages: 'Прочитать %s страниц', c_green: 'Довести %s {слово|слова|слов} до зелёного', c_words: 'Добавить %s {новое слово|новых слова|новых слов}', c_rev: 'Повторить %s карточек', c_min: 'Читать %s минут', c_quotes: 'Сохранить %s {цитату|цитаты|цитат}', c_phr: 'Найти %s {фразовый глагол или выражение|фразовых глагола или выражения|фразовых глаголов или выражений}', c_clean: '%s повторений подряд без «Не знаю»', c_chap: 'Дочитать %s {главу|главы|глав}',
    lvlT: 'Примерный уровень словаря', lvlNext: 'До %s: ещё %s {выученное слово|выученных слова|выученных слов}', lvlTop: 'Максимальный уровень', wotdT: 'Слово дня', wotdTap: 'нажмите, чтобы увидеть перевод',
    cat_goals: 'Цели и челленджи', d_goal: 'Выполнить цель на день %s раз', d_ch: 'Выполнить %s {челлендж|челленджа|челленджей}'
  },
  uk: {
    srcHttps: 'Потрібне безпечне посилання, що починається з https://', srcMax: 'Джерел уже забагато', keyT: 'Увімкніть ШІ за 2 хвилини', keyS1: 'Відкрийте Google AI Studio (кнопка нижче) й увійдіть у свій Google-акаунт.', keyS2: 'Натисніть «Create API key» і скопіюйте ключ.', keyS3: 'Вставте ключ сюди й натисніть «Зберегти».',
    keyOpen: 'Відкрити Google AI Studio', keyNote: 'Ключ безкоштовний і зберігається лише на цьому пристрої. На безкоштовному тарифі Google може використовувати запити для покращення своїх моделей.', keySaved: 'Ключ збережено, ШІ увімкнено', keyHow: 'Як підключити ШІ',
    addT: 'Додати книжку', fromDev: 'З пристрою', fromDevD: 'EPUB, TXT або .2books із файлів', catT: 'Каталог', catD: 'Безкоштовні книжки за рівнями', srcT: 'Мої джерела', srcAdd: '＋ Додати джерело', srcName: 'Назва (наприклад, мій сайт)', srcUrl: 'Посилання на catalog.json', srcErr: 'Не вдалося відкрити це джерело.', srcDel: 'Видалити джерело «%s»?', srcEmpty: 'У цьому джерелі немає книжок.',
    catAdd: 'Додати', catHave: '✓ На полиці', catPages: '≈ %s стор.', catAdding: 'Додаю…', builtinCred: 'Вбудовані книжки й книжки каталогу — суспільне надбання, тексти з Project Gutenberg.',
    ctxL: 'З книжки', vk: 'Більше не повторювати', vkOn: 'Слово більше не буде в повтореннях', vkTag: 'знаю напевно', vkChip: 'Знаю напевно', vkUndo: 'Повернути в повторення', clozeHint: 'Яке слово пропущено?',
    goalT: 'Мета на день', goalEdit: 'Змінити цілі', goal1: 'Перша мета', goal2: 'Друга мета', gNone: 'Немає', g_min: 'Хвилини читання', g_pages: 'Сторінки', g_words: 'Нові слова', goalDone: 'Мету на день виконано!', goalProg: '%s із %s',
    chT: 'Челендж дня', chDone: 'Челендж виконано!', chFail: 'Учорашній челендж провалено. Мінус 30 хвилин.', chHard: 'Лише в хардкорі',
    c_pages: 'Прочитати %s сторінок', c_green: 'Довести %s {слово|слова|слів} до зеленого', c_words: 'Додати %s {нове слово|нові слова|нових слів}', c_rev: 'Повторити %s карток', c_min: 'Читати %s хвилин', c_quotes: 'Зберегти %s {цитату|цитати|цитат}', c_phr: 'Знайти %s {фразове дієслово або вираз|фразові дієслова або вирази|фразових дієслів або виразів}', c_clean: '%s повторень поспіль без «Не знаю»', c_chap: 'Дочитати %s {розділ|розділи|розділів}',
    lvlT: 'Приблизний рівень словника', lvlNext: 'До %s: ще %s {вивчене слово|вивчені слова|вивчених слів}', lvlTop: 'Максимальний рівень', wotdT: 'Слово дня', wotdTap: 'натисніть, щоб побачити переклад',
    cat_goals: 'Цілі й челенджі', d_goal: 'Виконати мету на день %s разів', d_ch: 'Виконати %s {челендж|челенджі|челенджів}'
  },
  en: {
    srcHttps: 'Use a secure link that starts with https://', srcMax: 'You already have too many sources', keyT: 'Turn on the AI in 2 minutes', keyS1: 'Open Google AI Studio (button below) and sign in with your Google account.', keyS2: 'Tap “Create API key” and copy the key.', keyS3: 'Paste the key here and tap “Save”.',
    keyOpen: 'Open Google AI Studio', keyNote: 'The key is free and stays on this device only. On the free tier Google may use requests to improve its models.', keySaved: 'Key saved, the AI is on', keyHow: 'How to connect the AI',
    addT: 'Add a book', fromDev: 'From this device', fromDevD: 'EPUB, TXT or .2books from your files', catT: 'Catalog', catD: 'Free books by level', srcT: 'My sources', srcAdd: '＋ Add a source', srcName: 'Name (e.g. my website)', srcUrl: 'Link to catalog.json', srcErr: 'Could not open this source.', srcDel: 'Delete the source “%s”?', srcEmpty: 'This source has no books.',
    catAdd: 'Add', catHave: '✓ On the shelf', catPages: '≈ %s pages', catAdding: 'Adding…', builtinCred: 'Built-in and catalog books are in the public domain; texts from Project Gutenberg.',
    ctxL: 'From the book', vk: 'Never review again', vkOn: 'This word will not come up in reviews again', vkTag: 'very known', vkChip: 'Very known', vkUndo: 'Back to reviews', clozeHint: 'Which word is missing?',
    goalT: 'Daily goal', goalEdit: 'Change goals', goal1: 'First goal', goal2: 'Second goal', gNone: 'None', g_min: 'Reading minutes', g_pages: 'Pages', g_words: 'New words', goalDone: 'Daily goal done!', goalProg: '%s of %s',
    chT: 'Challenge of the day', chDone: 'Challenge done!', chFail: 'Yesterday’s challenge failed. 30 minutes off.', chHard: 'Hardcore only',
    c_pages: 'Read %s pages', c_green: 'Bring %s words to green', c_words: 'Add %s new words', c_rev: 'Review %s cards', c_min: 'Read for %s minutes', c_quotes: 'Save %s {quote|quotes}', c_phr: 'Find %s {phrasal verb or expression|phrasal verbs or expressions}', c_clean: '%s reviews in a row without “Don’t know”', c_chap: 'Finish %s {chapter|chapters}',
    lvlT: 'Estimated vocabulary level', lvlNext: 'To %s: %s more learned {word|words}', lvlTop: 'Top level', wotdT: 'Word of the day', wotdTap: 'tap to see the translation',
    cat_goals: 'Goals and challenges', d_goal: 'Reach the daily goal %s times', d_ch: 'Complete %s {challenge|challenges}'
  },
  de: {
    srcHttps: 'Bitte einen sicheren Link mit https:// verwenden', srcMax: 'Du hast schon zu viele Quellen', keyT: 'KI in 2 Minuten einschalten', keyS1: 'Öffne Google AI Studio (Knopf unten) und melde dich mit deinem Google-Konto an.', keyS2: 'Tippe auf „Create API key“ und kopiere den Schlüssel.', keyS3: 'Füge den Schlüssel hier ein und tippe auf „Speichern“.',
    keyOpen: 'Google AI Studio öffnen', keyNote: 'Der Schlüssel ist kostenlos und bleibt nur auf diesem Gerät. Im kostenlosen Tarif darf Google die Anfragen zur Verbesserung seiner Modelle nutzen.', keySaved: 'Schlüssel gespeichert, KI ist an', keyHow: 'So verbindest du die KI',
    addT: 'Buch hinzufügen', fromDev: 'Von diesem Gerät', fromDevD: 'EPUB, TXT oder .2books aus deinen Dateien', catT: 'Katalog', catD: 'Freie Bücher nach Niveau', srcT: 'Meine Quellen', srcAdd: '＋ Quelle hinzufügen', srcName: 'Name (z. B. meine Website)', srcUrl: 'Link zu catalog.json', srcErr: 'Diese Quelle ließ sich nicht öffnen.', srcDel: 'Die Quelle „%s“ löschen?', srcEmpty: 'Diese Quelle hat keine Bücher.',
    catAdd: 'Hinzufügen', catHave: '✓ Im Regal', catPages: '≈ %s Seiten', catAdding: 'Wird hinzugefügt…', builtinCred: 'Mitgelieferte Bücher und Katalogbücher sind gemeinfrei; Texte von Project Gutenberg.',
    ctxL: 'Aus dem Buch', vk: 'Nie mehr wiederholen', vkOn: 'Dieses Wort kommt nicht mehr in den Wiederholungen', vkTag: 'sehr bekannt', vkChip: 'Sehr bekannt', vkUndo: 'Zurück in die Wiederholungen', clozeHint: 'Welches Wort fehlt?',
    goalT: 'Tagesziel', goalEdit: 'Ziele ändern', goal1: 'Erstes Ziel', goal2: 'Zweites Ziel', gNone: 'Keins', g_min: 'Leseminuten', g_pages: 'Seiten', g_words: 'Neue Wörter', goalDone: 'Tagesziel geschafft!', goalProg: '%s von %s',
    chT: 'Challenge des Tages', chDone: 'Challenge geschafft!', chFail: 'Die Challenge von gestern ist gescheitert. 30 Minuten Pause.', chHard: 'Nur im Hardcore-Modus',
    c_pages: '%s Seiten lesen', c_green: '%s Wörter auf Grün bringen', c_words: '%s neue Wörter hinzufügen', c_rev: '%s Karten wiederholen', c_min: '%s Minuten lesen', c_quotes: '%s {Zitat|Zitate} speichern', c_phr: '%s Phrasal Verbs oder Wendungen finden', c_clean: '%s Wiederholungen am Stück ohne „Weiß ich nicht“', c_chap: '%s Kapitel zu Ende lesen',
    lvlT: 'Geschätztes Wortschatzniveau', lvlNext: 'Bis %s: noch %s gelernte {Wort|Wörter}', lvlTop: 'Höchstes Niveau', wotdT: 'Wort des Tages', wotdTap: 'tippen für die Übersetzung',
    cat_goals: 'Ziele und Challenges', d_goal: 'Das Tagesziel %s-mal schaffen', d_ch: '%s {Challenge|Challenges} schaffen'
  }
};

/* ============ AI key: a short how-to when the AI is needed but not connected ============ */
function keySheet() {
  const inp = h('input', { class: 'in', type: 'password', autocomplete: 'off', spellcheck: 'false', placeholder: t('gKeyPh') }); inp.value = gKey();
  openSheet([h('h3', { class: 'trl', text: t('keyT') }),
    h('ol', { class: 'keysteps' }, [h('li', { text: t('keyS1') }), h('li', { text: t('keyS2') }), h('li', { text: t('keyS3') })]),
    h('a', { class: 'btn', href: 'https://aistudio.google.com/apikey', target: '_blank', rel: 'noopener', text: t('keyOpen') + ' ↗' }),
    inp,
    h('div', { class: 'acts' }, [h('button', { class: 'btn primary', type: 'button', text: t('qSave'), onclick: () => {
      const k = inp.value.trim(); if (!k) return;
      if (!KEY_RE.test(k)) { toast(t('badKey')); inp.focus(); return; }
      lsSet('dg-gkey', k); $('#gKey').value = k; closeSheet(); toast(t('keySaved'));
    } })]),
    h('p', { class: 'tip', text: t('keyNote') })], true);
}
const aiMissing = () => !window.claude?.use && !gKey();

/* ============ add a book: from the device, from the catalog, from your own sources ============ */
let CATALOG = null;
async function catalog() { if (!CATALOG) CATALOG = await fetchJSON('books/catalog.json'); return CATALOG; }
const onShelf = (title, author) => books.some(b => (b.title === title || b.title0 === title) && (!author || !b.author || b.author === author));
const ADDICO = {
  dev: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  cat: '<path d="M4 5h4v14H4zM10 5h4v14h-4zM16 6l3.5-1 2.5 13.5-3.5 1z"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>'
};
function addMenu() {
  const item = (icon, title, sub, fn) => { const ic = h('span', { class: 'addico' }); ic.innerHTML = `<svg viewBox="0 0 24 24">${ADDICO[icon]}</svg>`; return h('button', { class: 'addit', type: 'button', onclick: fn }, [ic, h('span', {}, [h('b', { text: title }), sub ? h('small', { text: sub }) : null])]); };
  const srcs = (Array.isArray(S.src) ? S.src : []);
  openSheet([h('h3', { class: 'trl', text: t('addT') }),
    item('dev', t('fromDev'), t('fromDevD'), () => { closeSheet(); $('#file').click(); }),
    item('cat', t('catT'), t('catD'), () => catalogSheet()),
    srcs.length ? h('p', { class: 'achcat', text: t('srcT') }) : null,
    ...srcs.map((s, i) => h('div', { class: 'srcrow' }, [item('web', s.name, s.url.replace(/^https?:\/\//, ''), () => sourceSheet(s)),
      h('button', { class: 'more', type: 'button', text: '×', 'aria-label': t('del'), onclick: () => confirmSheet(t('srcDel', s.name), t('del'), () => { S.src = srcs.filter((_, k) => k !== i); saveSettings(); }) })])),
    h('button', { class: 'lnk', type: 'button', text: t('srcAdd'), onclick: () => addSourceSheet() })], true);
}
function addSourceSheet() {
  const nm = h('input', { class: 'in', placeholder: t('srcName'), maxlength: '40' }), url = h('input', { class: 'in', type: 'url', maxlength: '600', placeholder: 'https://…/catalog.json', autocapitalize: 'off', spellcheck: 'false' });
  openSheet([h('h3', { class: 'trl', text: t('srcAdd').replace(/^＋\s*/, '') }), h('label', { class: 'lbl', text: t('srcName') }), nm, h('label', { class: 'lbl', text: t('srcUrl') }), url,
    h('div', { class: 'acts' }, h('button', { class: 'btn primary', type: 'button', text: t('qSave'), onclick: () => {
      const u = httpsUrl(url.value.trim()); if (!u) { url.focus(); toast(t('srcHttps')); return; }   // only secure https links
      if ((Array.isArray(S.src) ? S.src : []).length >= LIM.sources) { toast(t('srcMax')); return; }
      S.src = [...(Array.isArray(S.src) ? S.src : []), { name: cleanText(nm.value.trim(), 40) || new URL(u).hostname, url: u }];
      saveSettings(); addMenu();
    } }))], true);
}
function bookRow(b, add) {
  const have = onShelf(b.title, b.author);
  const btn = h('button', { class: have ? 'btn' : 'btn primary', type: 'button', text: have ? t('catHave') : t('catAdd'), disabled: have });
  btn.onclick = async () => {
    btn.disabled = true; btn.textContent = t('catAdding');
    try { await add(b); btn.textContent = t('catHave'); btn.className = 'btn'; }
    catch (e) { console.warn(e); btn.disabled = false; btn.textContent = t('catAdd'); toast(t('srcErr')); }
  };
  return h('li', { class: 'catrow' }, [h('span', { class: 'cefr', text: b.cefr || '?' }),
    h('div', { class: 'catinfo' }, [h('b', { text: b.title }), h('small', { text: [b.author, b.year, b.words ? t('catPages', Math.max(1, Math.round(b.words / 250))) : ''].filter(Boolean).join(' · ') })]), btn]);
}
function levelList(list, add) {
  let lv = 'all';
  const ul = h('ul', { class: 'catlist' }), chips = h('div', { class: 'chips' });
  const draw = () => {
    chips.replaceChildren(...['all', ...CEFR].map(l => h('button', { class: 'chip' + (lv === l ? ' on' : ''), type: 'button', text: l === 'all' ? t('all') : l, onclick: () => { lv = l; draw(); } })));
    ul.replaceChildren(...list.filter(b => lv === 'all' || b.cefr === lv).map(b => bookRow(b, add)));
  };
  draw(); return [chips, ul];
}
async function addFromCatalog(b) {
  if (!/^books\/[a-z0-9-]+\.json$/.test(b.file || '')) throw new Error('bad_path');   // only the app's own book files
  const bk = await fetchJSON(b.file);
  await saveBook({ ...bk, cefr: b.cefr });
}
async function catalogSheet() {
  let list = [];
  try { list = await catalog(); } catch { toast(t('srcErr')); return; }
  openSheet([h('h3', { class: 'trl', text: t('catT') }), ...levelList(list, addFromCatalog), h('p', { class: 'tip', text: t('builtinCred') })], true);
}
/* your own source: a catalog.json on any website that allows loading from other sites (CORS) */
async function sourceSheet(src) {
  openSheet([h('h3', { class: 'trl', text: src.name }), spinner(t('loading'))], true);
  let data;
  try { data = parseJSONBuf((await safeFetch(src.url, 5 * 1048576)).buf); }
  catch { openSheet([h('h3', { class: 'trl', text: src.name }), h('p', { class: 'err', text: t('srcErr') })], true); return; }
  const list = (Array.isArray(data) ? data : data?.books || []).filter(b => b && typeof b.title === 'string' && typeof b.url === 'string').slice(0, 2000)
    .map(b => ({ title: cleanText(b.title, 200), author: cleanText(String(b.author || ''), 120), cefr: CEFR.includes(b.cefr || b.level) ? (b.cefr || b.level) : '', year: Math.round(+b.year) || '', words: Math.max(0, +b.words || 0), url: httpsUrl(b.url, src.url) }))
    .filter(b => b.url);
  if (!list.length) { openSheet([h('h3', { class: 'trl', text: src.name }), h('p', { class: 'muted', text: t('srcEmpty') })], true); return; }
  const add = async b => {
    const got = await safeFetch(b.url, LIM.download);
    const blob = new Blob([got.buf], { type: got.type.split(';')[0] }); let name = 'book';
    try { name = decodeURIComponent(new URL(got.url).pathname.split('/').pop()) || 'book'; } catch {}
    const file = new File([blob], /\.(epub|txt)$/i.test(name) ? name : name + (/epub/.test(blob.type) ? '.epub' : '.txt'), { type: blob.type });
    const book = /\.epub$/i.test(file.name) ? await parseEpub(file) : await parseTxt(file);
    book.title = b.title || book.title; book.author = b.author || book.author; if (b.cefr) book.cefr = b.cefr;
    await saveBook(book);
  };
  openSheet([h('h3', { class: 'trl', text: src.name }), ...levelList(list, add)], true);
}

export function init() {
for (const l of Object.keys(T9)) Object.assign(T[l], T9[l]);
}

export { T9, keySheet, aiMissing, CATALOG, catalog, onShelf, ADDICO, addMenu, addSourceSheet, bookRow, levelList, addFromCatalog, catalogSheet, sourceSheet };
