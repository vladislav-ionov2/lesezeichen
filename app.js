{
/* ============ helpers ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function h(tag, attrs, kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k === 'value') e.value = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of [].concat(kids ?? [])) {
    if (c == null || c === false) continue;
    e.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return e;
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clone = o => o == null ? o : JSON.parse(JSON.stringify(o));
const nn = a => a.filter(x => x != null && x !== false);
const DAY = 864e5;
const WRE = /[A-Za-zÀ-ÖØ-öø-ÿẞ]+(?:[-'’][A-Za-zÀ-ÖØ-öø-ÿẞ]+)*/g;
const CHUNK = 50000;
const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const lsGet = k => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

/* ============ i18n ============ */
const T = {
  ru: {
    all: 'Все', weak: 'Плохо', medium: 'Средне', strong: 'Хорошо', lvlTitle: 'Примерный уровень книги (оценка ИИ, с запасом)',
    modeL: 'Чтение', pageOf: 'стр. %s из %s', wordLvl: 'Сложность слова (по частоте в немецком языке)',
    alignL: 'Выравнивание', alignJ: 'По ширине', alignL2: 'По левому краю',
    bkTitle: 'Резервная копия', bkText: 'Сохраняет карточки, прогресс чтения, настройки и (по желанию) книги в один файл на устройство. Если браузер всё сотрёт, восстановите из этого файла.', bkWithBooks: 'Вместе с книгами', bkMake: 'Сохранить копию', bkLoad: 'Восстановить из файла', bkReady: 'Файл готов: %s МБ', bkSaveFile: 'Сохранить файл', bkPreparing: 'Готовлю копию…', bkLast: 'Последняя копия: %s', bkNever: 'Копий ещё не было.', bkSaved: 'Копия сохранена', bkBad: 'Это не файл копии Lesezeichen.', bkAsk: 'Восстановить из копии от %s? Карточек: %s, книг: %s. Существующие данные объединятся с копией.', bkRestore: 'Восстановить', bkDone: 'Восстановлено: %s карточек, %s книг', bkNag: 'Вы давно не сохраняли резервную копию.', bkGo: 'Сохранить', bkFail: 'Не получилось сохранить файл.',
    toScroll: 'Листать прокруткой', toPages: 'Листать страницами', nowScroll: 'Режим: прокрутка вниз', nowPages: 'Режим: страницы',
    modeAuto: 'Авто', modePages: 'Только страницы', modeScroll: 'Только прокрутка',
    autoLenL: 'Длина страницы в «Авто» (экранов)',
    sh_reading: 'Читаю', sh_want: 'Буду читать', sh_done: 'Прочитано', shManage: 'Полки', shNewPh: 'Новая полка', shAdd: 'Добавить', shMove: 'Переложить на полку', shNone: 'Без полки', bookMenu: 'Книга', shEmpty: 'На этой полке пока пусто.', anki: 'Экспорт для Anki', ankiNone: 'Нет карточек для экспорта.', ankiDone: 'Выгружено карточек: %s. В Anki: Файл → Импорт.',
    lockOpen: 'Автоперелистывание включено: потяните дальше в конце страницы', lockShut: 'Автоперелистывание выключено',
    lib: 'Библиотека', cards: 'Карточки', settings: 'Настройки', libTitle: 'Мои книги',
    libSub: 'Немецкие книги с переводом в одно касание', add: 'Добавить книгу',
    emptyT: 'Полка пока пустая', emptyD: 'Загрузите книгу на немецком в формате EPUB или TXT. Нажмите на любое слово, и появится перевод.',
    gutenberg: 'Бесплатные немецкие книги на Project Gutenberg',
    importing: 'Читаю книгу…', savingP: 'Сохраняю книгу: %s%', badFile: 'Не получилось прочитать файл. Подходят EPUB без защиты (DRM) и TXT.',
    noText: 'В файле не нашлось текста.', added: 'Книга добавлена', del: 'Удалить', cancel: 'Отмена',
    delBook: 'Удалить книгу «%s»? Карточки останутся.', toc: 'Оглавление', next: 'Дальше', prev: 'Предыдущая часть',
    endBook: 'Конец книги', loadingBook: 'Открываю…', chunkErr: 'Не получилось загрузить эту часть книги.',
    trSent: 'Перевести предложение', addCard: 'В карточки', inCards: 'Уже в карточках', listen: 'Слушать',
    askAI: 'Уточнить у ИИ', aiLabel: 'ИИ, с учётом контекста', dictSrc: 'Словарь', notInDict: 'Этого слова нет в словаре.',
    aiOff: 'ИИ недоступен. Откройте приложение в Claude или добавьте бесплатный ключ Gemini в настройках.', badKey: 'Ключ Gemini не подошёл. Проверьте его в настройках.',
    aiL: 'ИИ для предложений и примеров', aiAuto: 'Claude', gemini: 'Gemini', gKeyPh: 'Ключ Gemini API', getKey: 'Получить бесплатный ключ', gNote: 'Ключ хранится только на этом устройстве и отправляется только в Google. На бесплатном тарифе Google может использовать запросы для улучшения своих моделей. Внутри Claude работает только ИИ Claude.', sampleCred: 'Встроенные книги: Генрих Гофман, «Der Struwwelpeter» (1845, текст из Wikisource) и Фридрих Ницше, «Also sprach Zarathustra» (1883–1885), текст из Project Gutenberg (№ 7205), общественное достояние.',
    aiBusy: 'Слишком много запросов. Подождите минуту и попробуйте снова.', aiErr: 'Не получилось получить ответ ИИ.',
    retry: 'Ещё раз', loading: 'Перевожу…', chooseEx: 'Пример для карточки', fromBook: 'Из книги',
    aiEx: 'Примеры от ИИ', moreAi: 'Ещё примеры от ИИ', save: 'Сохранить карточку', saved: 'Карточка сохранена', trLabel: 'Перевод',
    wordLabel: 'Немецкое слово', exLoading: 'Подбираю примеры…', noEx: 'Без примера', ownEx: 'Свой пример', ownExPh: 'Впишите своё предложение',
    ownExTr: 'Перевод примера (необязательно)', due: 'К повторению', total: 'Всего', review: 'Повторить',
    nothingDue: 'На сегодня всё повторено', show: 'Показать перевод', again: 'Не знаю', good: 'Знаю', easy: 'Легко',
    newCard: 'Новая карточка', search: 'Поиск по карточкам', needWord: 'Впишите слово и перевод.',
    noCards: 'Карточек пока нет. Нажмите на слово в книге и выберите «В карточки» или создайте карточку сами.',
    sessionDone: 'Готово! Повторено карточек:', close: 'Закрыть', uiLang: 'Язык приложения и перевода',
    textSize: 'Размер текста', fontL: 'Шрифт для чтения', serif: 'С засечками', sans: 'Без засечек',
    spacing: 'Межстрочный интервал', storage: 'Где хранятся данные', theme: 'Тема',
    skAuto: 'Авто', skLight: 'Светлая', skSepia: 'Песочная', skDark: 'Тёмная',
    hlL: 'Подсвечивать слова из карточек', on: 'Да', off: 'Нет', voice: 'Голос озвучки', test: 'Прослушать',
    vAuto: 'Автоматически (лучший доступный)', vClaude: 'Голос Claude (естественный)',
    tipIos: 'Совет для iPhone: Настройки → Универсальный доступ → Устн. контент → Голоса → Немецкий → скачайте «Anna (улучшенный)». Потом выберите её здесь.',
    tipLinux: 'На Linux встроенные голоса браузера звучат роботом. Выберите «Голос Claude» или откройте приложение в Chrome: там есть «Google Deutsch».',
    tipOther: 'Голоса с пометкой Natural, Enhanced, Premium или Google звучат лучше всего.',
    dictL: 'Офлайн-словарь', dictOk: 'Установлен: %s слов. Перевод слов мгновенный, бесплатный и работает без интернета.',
    dictNo: 'Ещё не установлен. Пока слова переводит ИИ.', dictFb: 'Для этого языка офлайн-словаря пока нет: слова мгновенно переводятся на английский, а точный перевод даёт кнопка ИИ.', dictLoading: 'Загружаю словарь…',
    books: 'Книги хранятся только на этом устройстве, в браузере.',
    cloud: 'Карточки, настройки и прогресс чтения хранятся в вашем аккаунте Claude и синхронизируются между устройствами. Видите их только вы.',
    local: 'Карточки тоже пока хранятся только на этом устройстве: облако аккаунта сейчас недоступно.',
    usage: 'Занято на устройстве: %s МБ', privacy: 'В ИИ уходят только слово или предложение, которые вы сами попросили уточнить.',
    removeCard: 'Удалить карточку «%s»?', quotaFull: 'Хранилище заполнено. Удалите старую книгу.',
    sel: 'Перевести выделенное', chapter: 'Глава', today: 'сегодня', inDays: 'через %s дн.', noVoice: 'Не нашлось немецкого голоса.',
    saveErr: 'Не получилось сохранить. Проверьте интернет.', part: 'часть %s из %s', notFound: 'Не похоже на немецкое слово.',
    edit: 'Изменить карточку', compound: 'Составное слово: %s', moving: 'Переношу книги на устройство…',
    pos: { n: 'сущ.', v: 'глагол', adj: 'прил.', adv: 'нареч.', prep: 'предлог', pron: 'местоим.', conj: 'союз', num: 'числ.', int: 'междом.', art: 'артикль', ptcl: 'частица' }
  },
  en: {
    all: 'All', weak: 'Weak', medium: 'Medium', strong: 'Known', lvlTitle: 'Estimated book level (AI estimate, on the strict side)',
    modeL: 'Reading', pageOf: 'p. %s of %s', wordLvl: 'Word difficulty (by how common it is in German)',
    alignL: 'Alignment', alignJ: 'Justified', alignL2: 'Left',
    bkTitle: 'Backup', bkText: 'Saves your cards, reading progress, settings and (optionally) books into one file on your device. If the browser wipes everything, restore from that file.', bkWithBooks: 'Include books', bkMake: 'Save a backup', bkLoad: 'Restore from file', bkReady: 'File ready: %s MB', bkSaveFile: 'Save file', bkPreparing: 'Preparing the backup…', bkLast: 'Last backup: %s', bkNever: 'No backup yet.', bkSaved: 'Backup saved', bkBad: 'This is not a Lesezeichen backup file.', bkAsk: 'Restore the backup from %s? Cards: %s, books: %s. Your current data will be merged with it.', bkRestore: 'Restore', bkDone: 'Restored: %s cards, %s books', bkNag: 'You have not saved a backup for a while.', bkGo: 'Back up', bkFail: 'Could not save the file.',
    toScroll: 'Switch to scrolling', toPages: 'Switch to pages', nowScroll: 'Mode: scrolling', nowPages: 'Mode: pages',
    modeAuto: 'Auto', modePages: 'Pages only', modeScroll: 'Scroll only',
    autoLenL: 'Page length in Auto (screens)',
    sh_reading: 'Reading', sh_want: 'Want to read', sh_done: 'Finished', shManage: 'Shelves', shNewPh: 'New shelf', shAdd: 'Add', shMove: 'Move to shelf', shNone: 'No shelf', bookMenu: 'Book', shEmpty: 'This shelf is empty.', anki: 'Export for Anki', ankiNone: 'No cards to export.', ankiDone: 'Exported %s cards. In Anki: File → Import.',
    lockOpen: 'Auto turn on: pull further at the end of the page', lockShut: 'Auto turn off',
    lib: 'Library', cards: 'Cards', settings: 'Settings', libTitle: 'My books',
    libSub: 'German books with one-tap translation', add: 'Add a book',
    emptyT: 'Your shelf is empty', emptyD: 'Upload a German book as EPUB or TXT. Tap any word to see its translation.',
    gutenberg: 'Free German books on Project Gutenberg',
    importing: 'Reading the book…', savingP: 'Saving the book: %s%', badFile: 'Could not read this file. DRM-free EPUB and TXT files work.',
    noText: 'No text found in this file.', added: 'Book added', del: 'Delete', cancel: 'Cancel',
    delBook: 'Delete “%s”? Your cards stay.', toc: 'Contents', next: 'Next', prev: 'Previous part',
    endBook: 'The end', loadingBook: 'Opening…', chunkErr: 'Could not load this part of the book.',
    trSent: 'Translate sentence', addCard: 'Add to cards', inCards: 'Already in cards', listen: 'Listen',
    askAI: 'Ask the AI', aiLabel: 'AI, in context', dictSrc: 'Dictionary', notInDict: 'This word is not in the dictionary.',
    aiOff: 'AI is unavailable. Open the app in Claude, or add a free Gemini key in Settings.', badKey: 'The Gemini key did not work. Check it in Settings.',
    aiL: 'AI for sentences and examples', aiAuto: 'Claude', gemini: 'Gemini', gKeyPh: 'Gemini API key', getKey: 'Get a free key', gNote: 'The key stays on this device and is sent only to Google. On the free tier Google may use requests to improve its models. Inside Claude, only Claude’s AI works.', sampleCred: 'Built-in books: Heinrich Hoffmann, “Der Struwwelpeter” (1845, text from Wikisource) and Friedrich Nietzsche, “Also sprach Zarathustra” (1883–1885), text from Project Gutenberg (#7205), public domain.',
    aiBusy: 'Too many requests. Wait a minute and try again.', aiErr: 'Could not get an AI answer.',
    retry: 'Try again', loading: 'Translating…', chooseEx: 'Example for the card', fromBook: 'From the book',
    aiEx: 'AI examples', moreAi: 'More AI examples', save: 'Save card', saved: 'Card saved', trLabel: 'Translation',
    wordLabel: 'German word', exLoading: 'Finding examples…', noEx: 'No example', ownEx: 'My own example', ownExPh: 'Type your own sentence',
    ownExTr: 'Example translation (optional)', due: 'Due', total: 'Total', review: 'Review',
    nothingDue: 'All caught up for today', show: 'Show answer', again: 'Don’t know', good: 'Know', easy: 'Easy',
    newCard: 'New card', search: 'Search cards', needWord: 'Enter a word and a translation.',
    noCards: 'No cards yet. Tap a word in a book and choose “Add to cards”, or make one yourself.',
    sessionDone: 'Done! Cards reviewed:', close: 'Close', uiLang: 'App and translation language',
    textSize: 'Text size', fontL: 'Reading font', serif: 'Serif', sans: 'Sans',
    spacing: 'Line spacing', storage: 'Where your data is kept', theme: 'Theme',
    skAuto: 'Auto', skLight: 'Light', skSepia: 'Sepia', skDark: 'Dark',
    hlL: 'Highlight words from my cards', on: 'On', off: 'Off', voice: 'Voice', test: 'Listen',
    vAuto: 'Automatic (best available)', vClaude: 'Claude voice (natural)',
    tipIos: 'iPhone tip: Settings → Accessibility → Spoken Content → Voices → German → download “Anna (Enhanced)”, then pick it here.',
    tipLinux: 'Built-in browser voices on Linux sound robotic. Pick “Claude voice”, or open the app in Chrome, which has “Google Deutsch”.',
    tipOther: 'Voices marked Natural, Enhanced, Premium or Google sound best.',
    dictL: 'Offline dictionary', dictOk: 'Installed: %s words. Word lookups are instant, free and work offline.',
    dictNo: 'Not installed yet. The AI translates words for now.', dictFb: 'There is no offline dictionary for this language yet: words are translated into English instantly, and the AI button gives the exact translation.', dictLoading: 'Loading the dictionary…',
    books: 'Books are kept only on this device, in the browser.',
    cloud: 'Cards, settings and reading progress are kept in your Claude account and sync between devices. Only you can see them.',
    local: 'Cards are also only on this device for now: account storage is unavailable.',
    usage: 'Used on this device: %s MB', privacy: 'Only a word or sentence you ask the AI about is sent to it.',
    removeCard: 'Delete the card “%s”?', quotaFull: 'Storage is full. Delete an old book.',
    sel: 'Translate selection', chapter: 'Chapter', today: 'today', inDays: 'in %s d', noVoice: 'No German voice found.',
    saveErr: 'Could not save. Check your connection.', part: 'part %s of %s', notFound: 'That does not look like a German word.',
    edit: 'Edit card', compound: 'Compound: %s', moving: 'Moving books to this device…',
    pos: { n: 'noun', v: 'verb', adj: 'adj.', adv: 'adv.', prep: 'prep.', pron: 'pron.', conj: 'conj.', num: 'num.', int: 'interj.', art: 'article', ptcl: 'particle' }
  },
  uk: {
    all: 'Усі', weak: 'Погано', medium: 'Середньо', strong: 'Добре', lvlTitle: 'Орієнтовний рівень книжки (оцінка ШІ, із запасом)',
    modeL: 'Читання', pageOf: 'с. %s з %s', wordLvl: 'Складність слова (за частотою в німецькій мові)',
    alignL: 'Вирівнювання', alignJ: 'По ширині', alignL2: 'По лівому краю',
    bkTitle: 'Резервна копія', bkText: 'Зберігає картки, прогрес читання, налаштування і (за бажанням) книжки в один файл на пристрій. Якщо браузер усе зітре, відновіть із цього файлу.', bkWithBooks: 'Разом із книжками', bkMake: 'Зберегти копію', bkLoad: 'Відновити з файлу', bkReady: 'Файл готовий: %s МБ', bkSaveFile: 'Зберегти файл', bkPreparing: 'Готую копію…', bkLast: 'Остання копія: %s', bkNever: 'Копій ще не було.', bkSaved: 'Копію збережено', bkBad: 'Це не файл копії Lesezeichen.', bkAsk: 'Відновити з копії від %s? Карток: %s, книжок: %s. Наявні дані об’єднаються з копією.', bkRestore: 'Відновити', bkDone: 'Відновлено: %s карток, %s книжок', bkNag: 'Ви давно не зберігали резервну копію.', bkGo: 'Зберегти', bkFail: 'Не вдалося зберегти файл.',
    toScroll: 'Гортати прокручуванням', toPages: 'Гортати сторінками', nowScroll: 'Режим: прокручування вниз', nowPages: 'Режим: сторінки',
    modeAuto: 'Авто', modePages: 'Лише сторінки', modeScroll: 'Лише прокручування',
    autoLenL: 'Довжина сторінки в «Авто» (екранів)',
    sh_reading: 'Читаю', sh_want: 'Буду читати', sh_done: 'Прочитано', shManage: 'Полиці', shNewPh: 'Нова полиця', shAdd: 'Додати', shMove: 'Перекласти на полицю', shNone: 'Без полиці', bookMenu: 'Книжка', shEmpty: 'На цій полиці поки порожньо.', anki: 'Експорт для Anki', ankiNone: 'Немає карток для експорту.', ankiDone: 'Вивантажено карток: %s. В Anki: Файл → Імпорт.',
    lockOpen: 'Автогортання увімкнено: потягніть далі в кінці сторінки', lockShut: 'Автогортання вимкнено',
    lib: 'Бібліотека', cards: 'Картки', settings: 'Налаштування', libTitle: 'Мої книжки',
    libSub: 'Німецькі книжки з перекладом в один дотик', add: 'Додати книжку',
    emptyT: 'Полиця поки порожня', emptyD: 'Завантажте книжку німецькою у форматі EPUB або TXT. Торкніться будь-якого слова, і з’явиться переклад.',
    gutenberg: 'Безкоштовні німецькі книжки на Project Gutenberg',
    importing: 'Читаю книжку…', savingP: 'Зберігаю книжку: %s%', badFile: 'Не вдалося прочитати файл. Підходять EPUB без захисту (DRM) і TXT.',
    noText: 'У файлі не знайшлося тексту.', added: 'Книжку додано', del: 'Видалити', cancel: 'Скасувати',
    delBook: 'Видалити книжку «%s»? Картки залишаться.', toc: 'Зміст', next: 'Далі', prev: 'Попередня частина',
    endBook: 'Кінець книжки', loadingBook: 'Відкриваю…', chunkErr: 'Не вдалося завантажити цю частину книжки.',
    trSent: 'Перекласти речення', addCard: 'До карток', inCards: 'Уже в картках', listen: 'Слухати',
    askAI: 'Уточнити в ШІ', aiLabel: 'ШІ, з урахуванням контексту', dictSrc: 'Словник', notInDict: 'Цього слова немає в словнику.',
    aiOff: 'ШІ недоступний. Відкрийте застосунок у Claude або додайте безкоштовний ключ Gemini в налаштуваннях.', badKey: 'Ключ Gemini не підійшов. Перевірте його в налаштуваннях.',
    aiL: 'ШІ для речень і прикладів', aiAuto: 'Claude', gemini: 'Gemini', gKeyPh: 'Ключ Gemini API', getKey: 'Отримати безкоштовний ключ', gNote: 'Ключ зберігається лише на цьому пристрої й надсилається лише до Google. На безкоштовному тарифі Google може використовувати запити для покращення своїх моделей. Усередині Claude працює лише ШІ Claude.', sampleCred: 'Вбудовані книжки: Генріх Гофман, «Der Struwwelpeter» (1845, текст із Wikisource) і Фрідріх Ніцше, «Also sprach Zarathustra» (1883–1885), текст із Project Gutenberg (№ 7205), суспільне надбання.',
    aiBusy: 'Забагато запитів. Зачекайте хвилину й спробуйте знову.', aiErr: 'Не вдалося отримати відповідь ШІ.',
    retry: 'Ще раз', loading: 'Перекладаю…', chooseEx: 'Приклад для картки', fromBook: 'З книжки',
    aiEx: 'Приклади від ШІ', moreAi: 'Ще приклади від ШІ', save: 'Зберегти картку', saved: 'Картку збережено', trLabel: 'Переклад',
    wordLabel: 'Німецьке слово', exLoading: 'Добираю приклади…', noEx: 'Без прикладу', ownEx: 'Свій приклад', ownExPh: 'Впишіть своє речення',
    ownExTr: 'Переклад прикладу (необов’язково)', due: 'До повторення', total: 'Усього', review: 'Повторити',
    nothingDue: 'На сьогодні все повторено', show: 'Показати переклад', again: 'Не знаю', good: 'Знаю', easy: 'Легко',
    newCard: 'Нова картка', search: 'Пошук у картках', needWord: 'Впишіть слово й переклад.',
    noCards: 'Карток поки немає. Торкніться слова в книжці й виберіть «До карток» або створіть картку самі.',
    sessionDone: 'Готово! Повторено карток:', close: 'Закрити', uiLang: 'Мова застосунку й перекладу',
    textSize: 'Розмір тексту', fontL: 'Шрифт для читання', serif: 'Із засічками', sans: 'Без засічок',
    spacing: 'Міжрядковий інтервал', storage: 'Де зберігаються дані', theme: 'Тема',
    skAuto: 'Авто', skLight: 'Світла', skSepia: 'Пісочна', skDark: 'Темна',
    hlL: 'Підсвічувати слова з карток', on: 'Так', off: 'Ні', voice: 'Голос озвучення', test: 'Прослухати',
    vAuto: 'Автоматично (найкращий доступний)', vClaude: 'Голос Claude (природний)',
    tipIos: 'Порада для iPhone: Параметри → Доступність → Озвучений вміст → Голоси → Німецька → завантажте «Anna (покращений)». Потім виберіть її тут.',
    tipLinux: 'На Linux вбудовані голоси браузера звучать як робот. Виберіть «Голос Claude» або відкрийте застосунок у Chrome: там є «Google Deutsch».',
    tipOther: 'Найкраще звучать голоси з позначкою Natural, Enhanced, Premium або Google.',
    dictL: 'Офлайн-словник', dictOk: 'Встановлено: %s слів. Переклад слів миттєвий, безкоштовний і працює без інтернету. Слова, яких у ньому немає, показуються з англійського словника.',
    dictNo: 'Німецько-українського офлайн-словника поки немає. Слова перекладає ШІ.', dictFb: 'Німецько-українського офлайн-словника поки немає, тому слова миттєво перекладаються англійською, а український переклад дає кнопка «Уточнити в ШІ».', dictLoading: 'Завантажую словник…',
    books: 'Книжки зберігаються лише на цьому пристрої, у браузері.',
    cloud: 'Картки, налаштування й прогрес читання зберігаються у вашому акаунті Claude і синхронізуються між пристроями. Бачите їх лише ви.',
    local: 'Картки теж поки зберігаються лише на цьому пристрої: сховище акаунта зараз недоступне.',
    usage: 'Зайнято на пристрої: %s МБ', privacy: 'До ШІ надходить лише слово чи речення, яке ви самі попросили уточнити.',
    removeCard: 'Видалити картку «%s»?', quotaFull: 'Сховище заповнене. Видаліть стару книжку.',
    sel: 'Перекласти виділене', chapter: 'Розділ', today: 'сьогодні', inDays: 'через %s дн.', noVoice: 'Не знайшлося німецького голосу.',
    saveErr: 'Не вдалося зберегти. Перевірте інтернет.', part: 'частина %s з %s', notFound: 'Не схоже на німецьке слово.',
    edit: 'Змінити картку', compound: 'Складене слово: %s', moving: 'Переношу книжки на пристрій…',
    pos: { n: 'ім.', v: 'дієслово', adj: 'прикм.', adv: 'присл.', prep: 'прийм.', pron: 'займ.', conj: 'спол.', num: 'числ.', int: 'вигук', art: 'артикль', ptcl: 'частка' }
  }
};
const DEF_SHELVES0 = [{ id: 'reading', name: '' }, { id: 'want', name: '' }, { id: 'done', name: '' }];
let S = { lang: 'en', size: 15, font: 'serif', lh: 1.35, skin: 'sepia', hl: true, voice: '', aiP: 'auto', gModel: 'gemini-3.5-flash-lite', pages: true, mode: 'auto', autoLen: 3, autoTurn: false, shelves: DEF_SHELVES0, rf: 'literata', just: true, dense: 0 };
const t = (k, ...a) => { let s = (T[S.lang] || T.ru)[k] ?? T.ru[k] ?? k; a.forEach(x => { s = s.replace('%s', x); }); return s; };
const LNAME = () => ({ en: 'English', ru: 'Russian', uk: 'Ukrainian' })[S.lang] || 'English';

/* ============ storage ============
   Books: always in this browser (IndexedDB).
   Cards, settings, progress: in the Claude account when available, else in this browser. */
const IDB = {
  db: null, mem: { books: new Map(), chunks: new Map(), cards: new Map(), kv: new Map(), prog: new Map() },
  async open() {
    try {
      this.db = await new Promise((res, rej) => {
        const r = indexedDB.open('lesezeichen', 2);
        r.onupgradeneeded = () => { for (const s of ['books', 'chunks', 'cards', 'kv', 'prog']) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s); };
        r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
      });
    } catch { this.db = null; }
  },
  run(s, mode, fn) {
    if (!this.db) return Promise.resolve(fn(null, this.mem[s]));
    return new Promise((res, rej) => {
      const tx = this.db.transaction(s, mode); const r = fn(tx.objectStore(s));
      tx.oncomplete = () => res(r && 'result' in r ? r.result : undefined); tx.onerror = () => rej(tx.error);
    });
  },
  get(s, id) { return this.run(s, 'readonly', (st, m) => st ? st.get(id) : m.get(id)); },
  put(s, id, v) { return this.run(s, 'readwrite', (st, m) => st ? st.put(v, id) : void m.set(id, v)); },
  del(s, id) { return this.run(s, 'readwrite', (st, m) => st ? st.delete(id) : void m.delete(id)); },
  all(s) { return this.run(s, 'readonly', (st, m) => st ? st.getAll() : [...m.values()]); }
};
const CLOUD = new Set(['cards', 'kv', 'prog']);
const Store = {
  cloud: false, c: null, q: Promise.resolve(),
  async init() {
    await IDB.open();
    try { navigator.storage?.persist?.(); } catch {}
    if (!window.claude?.use) return;
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
      const id = db && user ? await user.id() : null;
      if (!db || !id) return;
      const base = db.doc(`data/users/${id}/lib`);
      this.c = { books: base.collection('books'), chunks: base.collection('chunks'), cards: base.collection('cards'), prog: base.collection('prog'), kv: db.doc(`data/users/${id}/settings`) };
      const snap = await Promise.race([this.c.kv.get(), sleep(10000).then(() => { throw new Error('timeout'); })]);
      if (!snap.exists) await this.c.kv.set({ v: 2 });
      this.cloud = true;
    } catch (e) { console.warn('account storage unavailable', e); }
  },
  on(s) { return this.cloud && CLOUD.has(s); },
  ser(fn) { const p = this.q.then(fn); this.q = p.catch(() => {}); return p; },
  async get(s, id) {
    if (!this.on(s)) return IDB.get(s, id);
    const d = s === 'kv' ? await this.c.kv.get() : await this.c[s].doc(id).get();
    return d.exists ? clone(d.data()) : null;
  },
  put(s, id, v) {
    if (!this.on(s)) return IDB.put(s, id, clone(v));
    return this.ser(() => s === 'kv' ? this.c.kv.set(clone(v)) : this.c[s].doc(id).set(clone(v)));
  },
  del(s, id) { return this.on(s) ? this.ser(() => this.c[s].doc(id).delete()) : IDB.del(s, id); },
  async all(s) {
    if (!this.on(s)) return IDB.all(s);
    const snap = await this.c[s].limit(1000).get();
    return snap.docs.map(d => clone(d.data()));
  },
  /* version 1 kept books in the account: move them to this device once */
  async migrate() {
    if (!this.cloud) return;
    let old = [];
    try { old = (await this.c.books.limit(200).get()).docs.map(d => clone(d.data())); } catch { return; }
    if (!old.length) return;
    toast(t('moving'));
    for (const b of old) {
      try {
        if (!(await IDB.get('books', b.id))) {
          for (let i = 0; i < b.n; i++) {
            const d = await this.c.chunks.doc(b.id + '_' + i).get();
            if (d.exists) await IDB.put('chunks', b.id + '_' + i, clone(d.data()));
          }
          await IDB.put('books', b.id, b);
          books.push(b);
        }
        for (let i = 0; i < b.n; i++) await this.ser(() => this.c.chunks.doc(b.id + '_' + i).delete());
        await this.ser(() => this.c.books.doc(b.id).delete());
      } catch (e) { console.warn('migrate', e); }
    }
    renderLib();
  }
};
function saveFail(e) { toast(e?.code === 'quota_exceeded' || e?.name === 'QuotaExceededError' ? t('quotaFull') : t('saveErr')); }

/* ============ offline dictionary ============ */
const DICT = { ru: null, en: null, uk: null }, FORMSL = { ru: null, en: null, uk: null }, DSTATE = { ru: 'idle', en: 'idle', uk: 'idle' };
const DICT_V = 1;
const dictReady = () => !!(DICT[S.lang] || DICT.en);
async function fetchJSON(url) { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.json(); }
let LEVELS = null;
async function loadLevels() { if (LEVELS) return; try { LEVELS = await fetchJSON('dict/levels.json'); } catch { LEVELS = {}; } }
/* CEFR guess for a word from how common it is; words outside the list count as C2 */
function wordLevel(head) {
  if (!LEVELS || !head) return '';
  const b = head.replace(/^(der|die|das|sich)\s+/i, '');
  const n = LEVELS[b] || LEVELS[b.toLowerCase()] || LEVELS[b[0].toUpperCase() + b.slice(1)] || 6;
  return ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'][n - 1];
}
const lvlPill = head => { const l = wordLevel(head); return l ? h('span', { class: 'wlvl wl' + l[0], title: t('wordLvl'), text: l }) : null; };
async function loadDict(lang = S.lang) {
  loadLevels();
  if (DICT[lang] || DSTATE[lang] === 'loading' || DSTATE[lang] === 'missing') return;
  DSTATE[lang] = 'loading'; renderDictNote();
  try {
    const key = `dict-${lang}-${DICT_V}`;
    let pack = null;
    try { pack = await IDB.get('kv', key); } catch {}
    if (!pack) {
      const [d, f] = await Promise.all([fetchJSON(`dict/de-${lang}.json`), fetchJSON(`dict/forms-${lang}.json`)]);
      pack = { d, f };
      IDB.put('kv', key, pack).catch(() => {});
    }
    const m = new Map();
    for (const [lem, fs] of Object.entries(pack.f)) for (const x of fs.split('|')) if (!m.has(x)) m.set(x, lem);
    DICT[lang] = pack.d; FORMSL[lang] = m; DSTATE[lang] = 'ok';
  } catch (e) { console.warn('dictionary', e); DSTATE[lang] = 'missing'; }
  renderDictNote();
  if (lang !== 'en') loadDict('en');   // English as a backup for words the own dictionary lacks
}
function renderDictNote() {
  const st = DSTATE[S.lang] === 'missing' && DICT.en ? 'fallback' : DSTATE[S.lang];
  $('#dictCred').textContent = 'FreeDict + WikDict / Wiktionary (CC BY-SA 4.0), Ding (GPL), Linguisto (CC BY), simplemma.';
  $('#dictNote').textContent = st === 'ok' ? t('dictOk', Object.keys(DICT[S.lang]).length.toLocaleString()) : st === 'fallback' ? t('dictFb') : st === 'loading' ? t('dictLoading') : t('dictNo');
}
const PARTS = ['ab', 'an', 'auf', 'aus', 'bei', 'dar', 'durch', 'ein', 'empor', 'entgegen', 'fern', 'fest', 'fort', 'heim', 'her', 'heran', 'herauf', 'heraus', 'herbei', 'herein', 'herum', 'herunter', 'hervor', 'hin', 'hinauf', 'hinaus', 'hinein', 'hinunter', 'hinzu', 'kennen', 'los', 'mit', 'nach', 'nieder', 'statt', 'teil', 'um', 'vor', 'voran', 'voraus', 'vorbei', 'vorüber', 'weg', 'weiter', 'wieder', 'zu', 'zurecht', 'zurück', 'zusammen'];
function sepParticles(sent, word) {
  if (!sent) return [];
  const toks = [...sent.matchAll(/[\p{L}]+|[.,;:!?…–—]/gu)].map(m => m[0]);
  const i = toks.findIndex(x => x === word); if (i < 0) return [];
  const out = [];
  for (let j = i + 1; j < toks.length && !/^[.,;:!?…–—]$/.test(toks[j]); j++) if (PARTS.includes(toks[j].toLowerCase())) out.unshift(toks[j].toLowerCase());
  return out;
}
let LK = 'en';   // dictionary used by the current lookup
function entry(head) { const e = head && DICT[LK]?.[head]; return e ? { head, pos: e[0] || '', g: e[1] || '', tr: e[2], gram: e[3] || '', ipa: e[4] || '' } : null; }
function lemmaOf(w) { const F = FORMSL[LK]; if (!F || !w) return null; return F.get(w) || F.get(w.toLowerCase()) || null; }
function dictLookup(word, sent) {
  for (const L of [S.lang, 'en']) {
    if (!DICT[L]) continue;
    LK = L; const r = lookupIn(word, sent);
    if (r) return { ...r, lang: L };
    if (L === 'en') break;
  }
  return null;
}
function lookupIn(word, sent) {
  const lw = word.toLowerCase(), cap = lw[0].toUpperCase() + lw.slice(1);
  const lem = lemmaOf(word) || lemmaOf(cap);
  const c = [];
  const add = x => { if (x && !c.includes(x)) c.push(x); };
  for (const part of sepParticles(sent, word)) { add(part + (lem || lw).toLowerCase()); add(part + lw); }
  const zu = lw.match(new RegExp(`^(${PARTS.join('|')})zu(\\p{L}{3,})$`, 'u')); if (zu) add(zu[1] + zu[2]);
  add(word); add(lem); add(cap); add(lw); add(lemmaOf(lw)); add(lemmaOf(cap));
  for (const x of c) { const e = entry(x); if (e) return e; }
  if (word[0] !== cap[0] || lw.length < 8) return null;   // compounds: only capitalised nouns
  for (let i = 3; i <= lw.length - 4; i++) {           // compound noun: Haus|tür
    const tail = lw.slice(i), tc = tail[0].toUpperCase() + tail.slice(1);
    const e = entry(tc) || entry(lemmaOf(tc) || '');
    if (e && e.pos !== 'n') continue;
    if (e) {
      const head = lw.slice(0, i).replace(/s$/, ''), hc = head[0].toUpperCase() + head.slice(1);
      const he = entry(hc) || entry(head);
      return { ...e, parts: [he ? `${hc} (${he.tr.split(/[;,]/)[0]})` : hc, `${e.head} (${e.tr.split(/[;,]/)[0]})`] };
    }
  }
  return null;
}
const ART = { m: 'der', f: 'die', n: 'das' };
const headWithArt = e => e.pos === 'n' && ART[e.g] ? `${ART[e.g]} ${e.head}` : e.head;
const posName = p => (T[S.lang].pos || {})[p] || p || '';

/* ============ AI (Claude inside the page, only on request) ============ */
let AI;
let CLAUDE_AI, DL = null;
if (window.claude?.use) claude.use('downloads').then(d => { DL = d; }).catch(() => {});
async function claudeAI() { if (CLAUDE_AI === undefined) CLAUDE_AI = window.claude?.use ? await claude.use('sample') : null; return CLAUDE_AI; }
const gKey = () => (lsGet('lz-gkey') || '').trim();
async function gemini(prompt) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(S.gModel || 'gemini-3.5-flash-lite')}:generateContent`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': gKey() },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] })
  }).catch(() => { throw { code: 'net' }; });
  if (r.status === 429) throw { code: 'rate_limited' };
  if (r.status === 400 || r.status === 401 || r.status === 403) throw { code: 'bad_key' };
  if (!r.ok) throw { code: 'http' };
  const j = await r.json();
  return { text: (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('') };
}
async function ai() {
  if (S.aiP === 'gemini' && gKey()) return (p, o) => gemini(p).then(r => { o?.onText?.({ text: r.text }); return r; });
  const c = await claudeAI(); if (c) return c;
  if (gKey()) return (p, o) => gemini(p).then(r => { o?.onText?.({ text: r.text }); return r; });
  return null;
}
const cache = new Map();
function parseJ(x) { if (x && typeof x === 'object') return x; const m = String(x).match(/\{[\s\S]*\}/); return JSON.parse(m ? m[0] : x); }
async function askJSON(prompt, key) {
  if (key && cache.has(key)) return cache.get(key);
  const s = await ai(); if (!s) throw { code: 'off' };
  const { text } = await s(prompt, { modelTier: 'quick' });
  const v = parseJ(text); if (key) cache.set(key, v); return v;
}
async function askText(prompt, key, onText) {
  if (key && cache.has(key)) { const v = cache.get(key); onText?.(v); return v; }
  const s = await ai(); if (!s) throw { code: 'off' };
  const r = await s(prompt, { modelTier: 'quick', onText: onText ? ({ text }) => onText(text) : undefined });
  if (key) cache.set(key, r.text); return r.text;
}
function aiErrText(e) { return e?.code === 'bad_key' ? t('badKey') : e?.code === 'off' || e?.code === 'not_granted' ? t('aiOff') : e?.code === 'rate_limited' ? t('aiBusy') : t('aiErr'); }
const pWord = (w, s) => `You are a precise German–${LNAME()} learner's dictionary.
Word as it appears in the text: "${w}"
${s ? `The sentence it appears in: "${s}"` : 'There is no context sentence.'}
Return ONLY a JSON object, no other text:
{"lemma": dictionary form; nouns WITH article ("der Hund"); verbs as infinitive; if the word is part of a separable or reflexive verb in this sentence (e.g. "fängt ... an", "freut sich"), give the full verb ("anfangen", "sich freuen"),
"pos": part of speech in ${LNAME()}, 1–2 words,
"translation": the best ${LNAME()} translation for THIS context, 1–4 words,
"alts": up to 3 other common ${LNAME()} translations (array, may be empty),
"gram": a short German grammar hint: nouns: plural ("die Hunde"); verbs: three forms ("fängt an – fing an – hat angefangen"); adjectives: comparative; otherwise "",
"note": one short sentence in ${LNAME()} if the meaning here is idiomatic or tricky, otherwise "",
"german": true if this is a German word, else false}`;
const pEx = (lemma, tr) => `Write 3 example sentences in German for a learner's flashcard for "${lemma}" (meaning: "${tr}").
They must sound natural: everyday German a native speaker really says, using the word's most frequent collocations and typical situations. Level A2–B2, 5–14 words each, three different situations.
Wrap the form of the word used in each sentence in double asterisks, like **Hund**.
Return ONLY JSON: {"examples":[{"de":"…","tr":"${LNAME()} translation"}]}`;
const pTr = txt => `Translate this German text into ${LNAME()}. Keep the meaning, tone and style, and make it sound natural. Output only the translation.\n\n${txt}`;

/* ============ speech ============ */
let TTS;
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isLinux = /Linux/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent);
const vScore = v => (/premium|enhanced|natural|neural|online|siri|google|verbessert|erweitert/i.test(v.name) ? 10 : 0) - (/espeak|mbrola|festival|pico/i.test(v.name + v.voiceURI) ? 10 : 0) + (v.localService ? 0 : 1);
function deVoices() { try { return speechSynthesis.getVoices().filter(v => /^de([-_]|$)/i.test(v.lang)).sort((a, b) => vScore(b) - vScore(a)); } catch { return []; } }
function pickVoice() {
  if (S.voice === 'claude') return 'claude';
  const vs = deVoices();
  if (S.voice) { const v = vs.find(x => x.voiceURI === S.voice); if (v) return v; }
  if (vs[0] && vScore(vs[0]) > 0) return vs[0];
  if (isLinux) return 'claude';
  return vs[0] || null;          // null: let the device pick its own German voice (iPhone often lists none at first)
}
const hasSS = () => { try { return 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function'; } catch { return false; } };
function speakBrowser(text, v) {
  const ss = speechSynthesis;
  if (ss.speaking || ss.pending) ss.cancel();   // cancelling when idle makes iOS Safari drop the next phrase
  const u = new SpeechSynthesisUtterance(text);
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'de-DE';
  u.rate = .92;
  ss.resume();
  ss.speak(u);
}
async function speak(text) {
  const v = pickVoice();
  if (v !== 'claude' && hasSS()) { try { speakBrowser(text, v); return; } catch {} }
  if (TTS === undefined) TTS = window.claude?.use ? await claude.use('tts') : null;
  if (TTS) { TTS.speak(text, { language: 'de' }).catch(() => { if (hasSS()) speakBrowser(text, deVoices()[0] || null); }); return; }
  if (hasSS()) speakBrowser(text, deVoices()[0] || null); else toast(t('noVoice'));
}
function renderVoices() {
  const sel = $('#voiceSel'); const vs = deVoices();
  sel.replaceChildren(h('option', { value: '', text: t('vAuto') }), h('option', { value: 'claude', text: t('vClaude') }),
    ...vs.map(v => h('option', { value: v.voiceURI, text: `${v.name} (${v.lang})` })));
  sel.value = S.voice && (S.voice === 'claude' || vs.some(v => v.voiceURI === S.voice)) ? S.voice : '';
  $('#voiceTip').textContent = isIOS ? t('tipIos') : isLinux ? t('tipLinux') : t('tipOther');
}
try { speechSynthesis.addEventListener('voiceschanged', renderVoices); speechSynthesis.getVoices(); } catch {}
$('#voiceSel').addEventListener('change', e => { S.voice = e.target.value; saveSettings(); });
$('#voiceTest').addEventListener('click', () => speak('Guten Morgen! Wie geht es dir heute?'));
const icoSpeak = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.innerHTML = '<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'; return s; };
const speakBtn = text => h('button', { class: 'ico', type: 'button', 'aria-label': t('listen'), title: t('listen'), onclick: e => { e.stopPropagation(); speak(typeof text === 'function' ? text() : text); } }, icoSpeak());

/* ============ reading fonts (free Google Fonts; loaded only when chosen) ============ */
const FONTS = {
  literata: { name: 'Literata', css: "'Literata',Georgia,serif" },
  merri: { name: 'Merriweather', css: "'Merriweather',Georgia,serif", q: 'Merriweather:ital,wght@0,400;0,700;1,400' },
  ptserif: { name: 'PT Serif', css: "'PT Serif',Georgia,serif", q: 'PT+Serif:ital,wght@0,400;0,700;1,400' },
  source: { name: 'Source Serif', css: "'Source Serif 4',Georgia,serif", q: 'Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,700;1,8..60,400' },
  alegreya: { name: 'Alegreya', css: "'Alegreya',Georgia,serif", q: 'Alegreya:ital,wght@0,400;0,700;1,400' },
  onest: { name: 'Onest', css: "'Onest',system-ui,sans-serif" }
};
const fontLoaded = new Set(['literata', 'onest']);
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

/* ============ UI basics ============ */
let toastT;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 3200); }
/* --- motion helpers: play a CSS animation class; hide after an exit animation --- */
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
function play(el, cls) {
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
}
function reveal(el, cls) { clearTimeout(el._t); el.classList.remove('out'); const was = el.hidden; el.hidden = false; if (was && cls && !reduced()) play(el, cls); }
function conceal(el, ms = 200, done) {
  if (el.hidden) { done?.(); return; }
  clearTimeout(el._t);
  if (reduced()) { el.hidden = true; done?.(); return; }
  el.classList.add('out');
  el._t = setTimeout(() => { el.classList.remove('out'); el.hidden = true; done?.(); }, ms);
}
function openSheet(nodes, modal = false) {
  $('#sheetIn').replaceChildren(...nn([].concat(nodes)));
  reveal($('#sheet'), 'enter');
  if (modal) reveal($('#scrim'), 'enter'); else conceal($('#scrim'), 160);
  $('#sheet').setAttribute('aria-modal', String(modal)); $('#sheet').scrollTop = 0;
}
function closeSheet() { clip.style.transform = ''; conceal($('#sheet'), 180); conceal($('#scrim'), 160); $$('#page .w.on').forEach(x => x.classList.remove('on')); }
$('#scrim').addEventListener('click', closeSheet);
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#sheet').hidden) closeSheet(); else if (!$('#review').hidden) closeReview(); } });
function confirmSheet(msg, ok, fn) {
  openSheet([h('p', { class: 'trl', text: msg }), h('div', { class: 'acts' }, [
    h('button', { class: 'btn', text: t('cancel'), onclick: closeSheet }),
    h('button', { class: 'btn primary', text: ok, onclick: () => { closeSheet(); fn(); } })])], true);
}
const spinner = txt => h('div', { class: 'spin', text: txt });
function errView(e, retry) { return h('div', {}, [h('p', { class: 'err', text: aiErrText(e) }), retry && e?.code !== 'off' && e?.code !== 'not_granted' ? h('button', { class: 'btn', text: t('retry'), onclick: retry }) : null]); }
function marked(s) { const p = h('span', { class: 'de' }); String(s || '').split('**').forEach((part, i) => p.append(i % 2 ? h('b', { text: part }) : part)); return p; }

function applyLang() {
  document.documentElement.lang = S.lang;
  $$('[data-i]:not(#page *)').forEach(el => { el.textContent = t(el.dataset.i); });
  $$('[data-ph]').forEach(el => { el.placeholder = t(el.dataset.ph); });
  $('#storeNote').textContent = t('books') + ' ' + t(Store.cloud ? 'cloud' : 'local');
  renderDictNote(); renderVoices();
}
function applySettings() {
  const r = document.documentElement;
  r.style.setProperty('--fs', S.size + 'px'); r.style.setProperty('--lh', S.lh);
  r.dataset.skin = S.skin; lsSet('lz-skin', S.skin);
  useFont(S.rf); $('#page').classList.toggle('just', !!S.just);
  const fb = $('#fontBox'); if (fb) fb.replaceWith(Object.assign(fontPicker(), { id: 'fontBox' }));
  $('#page').classList.toggle('hl', !!S.hl);
  $('#szOut').textContent = S.size;
  for (const [id, val] of [['#segLang', S.lang], ['#segLh', String(S.lh)], ['#segSkin', S.skin], ['#segHl', S.hl ? '1' : '0'], ['#segAi', S.aiP === 'gemini' ? 'gemini' : 'auto']])
    $$(id + ' button').forEach(b => b.classList.toggle('on', b.dataset.v === val));
  applyLang();
}
let setT;
function saveSettings() { applySettings(); clearTimeout(setT); setT = setTimeout(() => { lsSet('lz-set', JSON.stringify(S)); Store.put('kv', 'settings', { v: 2, ...S }).catch(saveFail); }, 800); }
function setFont(d) { S.size = Math.max(12, Math.min(32, S.size + d)); saveSettings(); relayout(); }
function relayout() { if (P.on && R.book && !$('#reader').hidden) requestAnimationFrame(() => { const p = R.p; layoutPages(); goPage(pageOfPara(p), false); }); }
$$('#segLang button').forEach(b => b.onclick = () => { S.lang = b.dataset.v; saveSettings(); loadDict(); renderLib(); renderCards(); });
$('#fontBox').replaceWith(Object.assign(fontPicker(), { id: 'fontBox' }));
$$('#segLh button').forEach(b => b.onclick = () => { S.lh = +b.dataset.v; saveSettings(); });
$$('#segSkin button').forEach(b => b.onclick = () => { S.skin = b.dataset.v; saveSettings(); });
$$('#segHl button').forEach(b => b.onclick = () => { S.hl = b.dataset.v === '1'; saveSettings(); });
$$('.sz').forEach(b => b.onclick = () => setFont(+b.dataset.d));
$$('#segAi button').forEach(b => b.onclick = () => { S.aiP = b.dataset.v; saveSettings(); });
$('#gKey').value = gKey();
$('#gKey').addEventListener('change', e => { lsSet('lz-gkey', e.target.value.trim()); });

async function renderUsage() {
  try { const e = await navigator.storage.estimate(); $('#usage').textContent = t('usage', (e.usage / 1048576).toFixed(1)); } catch { $('#usage').textContent = ''; }
}
const VIEWS = ['lib', 'cards', 'set'];
let curView = 'lib';
function show(v) {
  const dir = Math.sign(VIEWS.indexOf(v) - VIEWS.indexOf(curView)); curView = v;
  for (const k of VIEWS) $('#v-' + k).hidden = k !== v;
  scrollTo(0, 0);
  if (dir && !reduced()) play($('#v-' + v), 'enter');
  $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  if (v === 'cards') renderCards();
  if (v === 'set') { renderUsage(); renderVoices(); renderBackup(); }
  if (v === 'cards') renderBackup();
  scrollTo(0, 0);
}
$$('#nav button').forEach(b => b.onclick = () => { b.blur(); show(b.dataset.v); });

/* ============ library ============ */
let books = [], cards = [];
const known = new Map();      // lowercased form -> level (1 learning, 2 learned)
const PAL = [['#ffe14d', '#16171c'], ['#2140c4', '#ffffff'], ['#16171c', '#ffe14d'], ['#c62f2f', '#ffffff'], ['#e9ecf5', '#2140c4'], ['#1d7a46', '#ffffff']];
const bookKey = b => 'k' + hash(b.title).toString(36) + '_' + (b.words || 0);

/* ---- book level (CEFR) estimated by the AI from a few samples of the text ---- */
const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const pLevel = (title, author, sample) => `You are a strict examiner for German as a foreign language. Estimate the CEFR level a learner needs to read this book comfortably, judging vocabulary, grammar, sentence length and style from the samples.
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
async function moveBook(b, id) { b.shelf = id; await IDB.put('books', b.id, clone(b)).catch(() => {}); renderLib(); }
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
    h('div', { class: 'acts' }, h('button', { class: 'btn g0', type: 'button', text: t('del'), onclick: () => confirmSheet(t('delBook', b.title), t('del'), () => deleteBook(b)) }))
  ], true);
}
function renderLib() {
  $('#loadingLib').hidden = true;
  const box = $('#books'); box.replaceChildren();
  $('#empty').hidden = books.length > 0;
  $('#shelfBar').hidden = !books.length; renderShelfBar();
  const shown = books.filter(b => curShelf === 'all' || b.shelf === curShelf);
  $('#shelfEmpty').hidden = !books.length || shown.length > 0;
  shown.sort((a, b) => (b.opened || b.added) - (a.opened || a.added)).forEach(b => {
    const [bg, fg] = PAL[hash(b.title + b.id) % PAL.length];
    const pct = Math.round(b.pct || 0);
    box.append(h('article', { class: 'book' }, [
      h('button', { class: 'cover', style: `--cv:${bg};--ct:${fg}`, onclick: () => openBook(b.id) }, [
        h('span', { class: 'ct', text: b.title }), h('span', { class: 'rule' }), h('span', { class: 'ca', text: b.author || '' }),
        b.cefr ? h('span', { class: 'cefr', title: t('lvlTitle'), text: b.cefr }) : null]),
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

/* --- import --- */
$('#file').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (f) importFile(f); });
let jszipP;
function loadJSZip() {
  return jszipP ||= new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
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
async function parseEpub(file) {
  const JSZip = await loadJSZip();
  const zip = await JSZip.loadAsync(file);
  const cont = xml(await zip.file('META-INF/container.xml').async('string'));
  const opfPath = cont.getElementsByTagName('rootfile')[0].getAttribute('full-path');
  const opf = xml(await zip.file(opfPath).async('string'));
  const base = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
  const meta = n => clean(opf.getElementsByTagNameNS('*', n)[0]?.textContent || '');
  const man = {};
  for (const it of opf.getElementsByTagNameNS('*', 'item')) man[it.getAttribute('id')] = it.getAttribute('href');
  const chapters = [];
  for (const ref of opf.getElementsByTagNameNS('*', 'itemref')) {
    const href = man[ref.getAttribute('idref')]; if (!href) continue;
    const zf = zip.file(joinPath(base, href)); if (!zf) continue;
    const src = await zf.async('string');
    let doc = new DOMParser().parseFromString(src, 'application/xhtml+xml');
    if (doc.getElementsByTagName('parsererror').length) doc = new DOMParser().parseFromString(src, 'text/html');
    const body = doc.getElementsByTagName('body')[0]; if (!body) continue;
    const paras = []; extract(body, paras);
    if (paras.length) chapters.push({ title: (paras.find(p => p[0] === '#') || '').slice(1), paras });
  }
  return { title: meta('title') || file.name.replace(/\.epub$/i, ''), author: meta('creator'), chapters };
}
async function parseTxt(file) {
  const buf = await file.arrayBuffer();
  let txt = new TextDecoder('utf-8').decode(buf);
  if ((txt.match(/�/g) || []).length > 5) txt = new TextDecoder('windows-1252').decode(buf);
  txt = txt.replace(/\r\n?/g, '\n');
  const blocks = /\n\s*\n/.test(txt) ? txt.split(/\n\s*\n+/) : txt.split('\n');
  const chapters = []; let cur = { title: '', paras: [] };
  const HEAD = /^(kapitel|teil|buch|chapter|erstes|zweites|drittes|[ivxlc]+\.?$|\d{1,3}\.?$)/i;
  for (const b of blocks) {
    const s = clean(b); if (!s) continue;
    if (s.length < 60 && HEAD.test(s)) { if (cur.paras.length) chapters.push(cur); cur = { title: s, paras: ['#' + s] }; }
    else cur.paras.push(s);
  }
  if (cur.paras.length) chapters.push(cur);
  return { title: file.name.replace(/\.txt$/i, ''), author: '', chapters };
}
async function importFile(file) {
  toast(t('importing'));
  let book;
  try {
    if (/\.epub$/i.test(file.name)) book = await parseEpub(file);
    else if (/\.txt$/i.test(file.name) || file.type === 'text/plain') book = await parseTxt(file);
    else throw new Error('type');
  } catch (e) { console.warn(e); toast(t('badFile')); return; }
  return saveBook(book);
}
async function saveBook(book) {
  const chunks = [], toc = []; let cur = [], len = 0, words = 0;
  const flush = () => { if (cur.length) { chunks.push(cur.join('\n')); cur = []; len = 0; } };
  book.chapters.forEach((ch, i) => {
    if (len > CHUNK * .6) flush();
    toc.push({ t: ch.title || `${t('chapter')} ${i + 1}`, c: chunks.length, p: cur.length });
    for (let p of ch.paras) {
      while (p.length > CHUNK) { flush(); chunks.push(p.slice(0, CHUNK)); p = p.slice(CHUNK); }
      if (len + p.length > CHUNK) flush();
      cur.push(p); len += p.length + 1; words += (p.match(WRE) || []).length;
    }
  });
  flush();
  if (!chunks.length) { toast(t('noText')); return; }
  const id = uid();
  const meta = { id, title: book.title.slice(0, 200), author: book.author.slice(0, 120), n: chunks.length, toc: toc.slice(0, 600), words, pos: { c: 0, p: 0 }, pct: 0, added: Date.now(), opened: 0 };
  if (/^(A1|A2|B1|B2|C1|C2)$/.test(book.cefr || '')) meta.cefr = book.cefr;
  if (shelves().some(x => x.id === 'want')) meta.shelf = 'want';
  if (book.verse === true) meta.verse = true;
  try {
    for (let i = 0; i < chunks.length; i++) await IDB.put('chunks', id + '_' + i, { t: chunks[i] });
    await IDB.put('books', id, meta);
  } catch (e) { saveFail(e); for (let i = 0; i < chunks.length; i++) IDB.del('chunks', id + '_' + i).catch(() => {}); return; }
  /* same book read before (on another device or before a re-upload): restore progress */
  try { const p = await Store.get('prog', bookKey(meta)); if (p?.pos) Object.assign(meta, { pos: p.pos, pct: p.pct || 0 }); } catch {}
  books.push(meta); renderLib(); toast(t('added'));
  rateBooks();
}

/* ============ reader ============ */
const R = { book: null, c: 0, p: 0, paras: [], saveT: 0 };
const scroller = $('#scroller'), page = $('#page');
page.lang = 'de';
async function openBook(id) {
  const b = books.find(x => x.id === id); if (!b) return;
  R.book = b; $('#rTitle').textContent = b.title;
  if ((!b.shelf || b.shelf === 'want') && shelves().some(x => x.id === 'reading')) b.shelf = 'reading';
  reveal($('#reader'), 'enter'); document.body.style.overflow = 'hidden';
  try { const p = await Store.get('prog', bookKey(b)); if (p?.pos && (p.at || 0) > (b.at || 0)) Object.assign(b, { pos: p.pos, pct: p.pct, at: p.at }); } catch {}
  await ensureLens(b);
  await loadChunk(b.pos?.c || 0, b.pos?.p || 0);
  b.opened = Date.now(); savePos(true);
}
function lvlOf(w) { return known.get(w.toLowerCase()) || 0; }
function tokenize(text, el) {
  let last = 0;
  for (const m of text.matchAll(WRE)) {
    if (m.index > last) el.append(text.slice(last, m.index));
    const sp = document.createElement('span');
    const l = lvlOf(m[0]); sp.className = l ? 'w l' + l : 'w';
    sp.textContent = m[0]; el.append(sp);
    last = m.index + m[0].length;
  }
  if (last < text.length) el.append(text.slice(last));
}
async function loadChunk(c, p = 0) {
  closeSheet();
  page.replaceChildren(spinner(t('loadingBook')));
  let d = null;
  try { d = await IDB.get('chunks', R.book.id + '_' + c); } catch {}
  if (!d) { page.replaceChildren(h('p', { class: 'err', text: t('chunkErr') }), h('button', { class: 'btn', text: t('retry'), onclick: () => loadChunk(c, p) })); return; }
  R.c = c;
  page.classList.toggle('verse', !!R.book.verse);
  const frag = document.createDocumentFragment();
  if (c > 0) frag.append(h('div', { class: 'pnav' }, h('button', { class: 'btn', text: '↑ ' + t('prev'), onclick: () => loadChunk(c - 1, 1e9) })));
  R.paras = d.t.split('\n').map((s, i) => {
    const isH = s[0] === '#';
    const el = document.createElement(isH ? 'h2' : 'p'); el.dataset.n = i;
    tokenize(isH ? s.slice(1) : s, el); frag.append(el); return el;
  });
  frag.append(c < R.book.n - 1
    ? h('div', { class: 'pnav' }, h('button', { class: 'btn primary big', text: t('next') + ' →', onclick: () => loadChunk(c + 1, 0) }))
    : h('p', { class: 'fin', text: '— ' + t('endBook') + ' —' }));
  page.replaceChildren(frag);
  const target = R.paras[Math.min(p, R.paras.length - 1)];
  if (P.on) { await nextFrame(); layoutPages(); goPage(p === 'last' ? P.n - 1 : pageOfPara(Math.min(p, R.paras.length - 1)), false); return; }
  requestAnimationFrame(() => { scroller.scrollTop = p > 0 && target ? target.offsetTop - 16 : 0; trackPos(); });
}

/* ============ page mode: the chapter is laid out in CSS columns, one column per page ============ */
const MODE_KEY = { auto: 'modeAuto', pages: 'modePages', scroll: 'modeScroll' };
const P = { on: false, hy: false, i: 0, n: 1, w: 0, starts: [], drag: null, lastWheel: 0 };
const clip = $('#clip');
const nextFrame = () => new Promise(r => requestAnimationFrame(() => r()));
function setMode() {
  if (!['auto', 'pages', 'scroll'].includes(S.mode)) S.mode = S.pages === false ? 'scroll' : 'auto';
  P.on = S.mode !== 'scroll'; P.hy = S.mode === 'auto';
  $('#rMode').title = $('#rMode').ariaLabel = t('modeL') + ': ' + t(MODE_KEY[S.mode]);
  $('#rMode').dataset.mode = S.mode;
  $('#reader').classList.toggle('paged', P.on);
  $('#reader').classList.toggle('hybrid', P.hy);
  clip.scrollTop = 0; drawLock();
  if (!P.on) { page.style.transform = ''; page.style.transition = ''; }
  if (R.book && !$('#reader').hidden) loadChunk(R.c, R.p);
}
function layoutPages() {
  const W = clip.clientWidth, H = Math.round((scroller.clientHeight - 34) * (P.hy ? (+S.autoLen || 3) : 1));   // auto mode: a page is a bit taller than the screen
  const G = Math.round(Math.max(30, Math.min(40, W * .05)));   // margins hold the page-turn strips
  page.style.setProperty('--pw', (W - 2 * G) + 'px'); page.style.setProperty('--gap', (2 * G) + 'px');
  page.style.setProperty('--ph', H + 'px'); page.style.setProperty('--g', G + 'px');
  P.w = W;
  page.style.transition = 'none'; page.style.transform = 'none';
  const left = page.getBoundingClientRect().left;
  const at = el => { const r = el.getClientRects()[0]; return r ? Math.max(0, Math.floor((r.left - left + 2) / W)) : 0; };
  P.starts = R.paras.map(at);
  let last = page.lastElementChild;
  while (last && !last.getClientRects().length) last = last.previousElementSibling;
  const rs = last ? last.getClientRects() : [];
  const byRect = rs.length ? Math.floor((rs[rs.length - 1].left - left + 2) / W) + 1 : 1;
  P.n = Math.max(1, byRect, Math.round(page.scrollWidth / W));
}
/* iPhone keeps scrolling by inertia after a flick; switch scrolling off for a moment so the new page really starts at the top */
function settleScroll(toBottom) {
  const put = () => { clip.scrollTop = toBottom ? clip.scrollHeight : 0; };
  clip.style.overflowY = 'hidden'; put();
  requestAnimationFrame(() => { put(); clip.style.overflowY = ''; put(); });
  P.settleUntil = Date.now() + 450;
  for (const ms of [80, 200, 400]) setTimeout(() => { if (!P.touching && Date.now() <= P.settleUntil + 20) put(); }, ms);
}
function pageOfPara(i) { return P.starts[Math.max(0, i)] || 0; }
/* the paragraph at the top of page pg: the first one that starts there, or the one carried over from the page before */
function paraOfPage(pg) {
  let lo = 0, hi = P.starts.length - 1, r = P.starts.length;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (P.starts[m] >= pg) { r = m; hi = m - 1; } else lo = m + 1; }
  if (r < P.starts.length && P.starts[r] === pg) return r;
  return Math.max(0, r - 1);
}
function goPage(i, animate = true, toBottom = false) {
  if (i < 0) { if (R.c > 0) { P.toBottom = toBottom; loadChunk(R.c - 1, 'last'); } else goPage(0); return; }
  if (i >= P.n) { if (R.c < R.book.n - 1) loadChunk(R.c + 1, 0); else goPage(P.n - 1); return; }
  P.i = i;
  page.style.transition = animate && !reduced() ? 'transform .42s cubic-bezier(.22,.8,.25,1)' : 'none';
  page.style.transform = `translateX(${-i * P.w}px)`;
  if (P.hy) { const tb = toBottom || P.toBottom; P.toBottom = false; settleScroll(tb); }
  R.p = paraOfPage(i);
  pageInfo();
  clearTimeout(R.saveT); R.saveT = setTimeout(savePos, 1500);
}
function chapterNow() {
  let name = '';
  for (const e of R.book?.toc || []) { if (e.c < R.c || (e.c === R.c && e.p <= R.p)) name = e.t; else break; }
  return name;
}
function pageInfo() {
  const b = R.book; if (!b) return;
  const lens = b.lens || [], tot = lens.reduce((a, x) => a + x, 0), here = lens[R.c] || 1;
  const cpp = here / P.n, before = lens.slice(0, R.c).reduce((a, x) => a + x, 0);
  const cur = Math.round(before / cpp) + P.i + 1, all = Math.max(cur, Math.round(tot / cpp));
  const pct = Math.min(100, (R.c + (P.i + 1) / P.n) / b.n * 100);
  $('#rProg').style.width = pct + '%';
  $('#rPct').textContent = [Math.round(pct) + '%', chapterNow()].filter(Boolean).join(' — ');
  $('#pageNo').textContent = tot ? t('pageOf', cur, all) : `${P.i + 1} / ${P.n}`;
}
async function ensureLens(b) {
  if (b.lens?.length === b.n) return;
  const lens = [];
  for (let i = 0; i < b.n; i++) { const d = await IDB.get('chunks', b.id + '_' + i).catch(() => null); lens.push(d?.t?.length || 0); }
  b.lens = lens; IDB.put('books', b.id, clone(b)).catch(() => {});
}
/* swipe and tap zones */
clip.addEventListener('pointerdown', e => {
  if (!P.on || e.button > 0) return;
  P.drag = { x: e.clientX, y: e.clientY, t: Date.now(), dx: 0, moving: false };
});
clip.addEventListener('pointermove', e => {
  const d = P.drag; if (!d) return;
  d.dx = e.clientX - d.x; const dy = e.clientY - d.y;
  if (!d.moving && Math.abs(d.dx) > 10 && Math.abs(d.dx) > Math.abs(dy) * 1.3) { d.moving = true; page.style.transition = 'none'; }
  if (d.moving) page.style.transform = `translateX(${-P.i * P.w + d.dx}px)`;
});
const endDrag = () => {
  const d = P.drag; P.drag = null; if (!d || !d.moving) return;
  P.suppressClick = true; setTimeout(() => P.suppressClick = false, 50);
  const fast = Math.abs(d.dx) / Math.max(1, Date.now() - d.t) > .45;
  if (Math.abs(d.dx) > P.w * .18 || (fast && Math.abs(d.dx) > 24)) goPage(P.i + (d.dx < 0 ? 1 : -1)); else goPage(P.i);
};
clip.addEventListener('pointerup', endDrag); clip.addEventListener('pointercancel', endDrag);
clip.addEventListener('wheel', e => {
  if (!P.on) return;
  if (P.hy && Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
    if (!S.autoTurn) return;                                       // locked: the wheel only scrolls the page
    const atBottom = clip.scrollTop + clip.clientHeight >= clip.scrollHeight - 2, atTop = clip.scrollTop <= 1;
    if (!((e.deltaY > 0 && atBottom) || (e.deltaY < 0 && atTop))) { P.edge = 0; return; }
    e.preventDefault();
    const now = Date.now(); if (now - P.lastWheel < 500) return;
    P.lastWheel = now;
    if (++P.edge < 2) return;                                      // a second push at the edge turns the page
    P.edge = 0; goPage(P.i + (e.deltaY > 0 ? 1 : -1), true, e.deltaY < 0); return;
  }
  e.preventDefault();
  const now = Date.now(); if (now - P.lastWheel < 450) return;
  const v = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  if (Math.abs(v) < 12) return;
  P.lastWheel = now; goPage(P.i + (v > 0 ? 1 : -1));
}, { passive: false });
document.addEventListener('keydown', e => {
  if (!P.on || $('#reader').hidden || !$('#sheet').hidden || /input|textarea|select/i.test(e.target.tagName)) return;
  if (P.hy && ['ArrowDown', 'ArrowUp'].includes(e.key)) return;
  if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); goPage(P.i + 1); }
  else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); goPage(P.i - 1); }
});
clip.addEventListener('touchstart', e => {
  P.touching = true; P.settleUntil = 0;
  if (!P.hy || !S.autoTurn || e.touches.length !== 1) { P.pull = null; return; }
  P.pull = { y: e.touches[0].clientY, x: e.touches[0].clientX, bottom: clip.scrollTop + clip.clientHeight >= clip.scrollHeight - 2, top: clip.scrollTop <= 1 };
}, { passive: true });
clip.addEventListener('touchend', e => {
  P.touching = false;
  const pl = P.pull; P.pull = null; if (!pl || P.drag?.moving) return;
  const t0 = e.changedTouches[0], dy = t0.clientY - pl.y, dx = t0.clientX - pl.x;
  if (Math.abs(dx) > Math.abs(dy)) return;
  if (pl.bottom && dy < -70) goPage(P.i + 1);                       // pulled up past the end of the page
  else if (pl.top && dy > 70) goPage(P.i - 1, true, true);          // pulled down past the start
}, { passive: true });
function drawLock() { const b = $('#autoLock'); b.classList.toggle('open', !!S.autoTurn); b.title = b.ariaLabel = t(S.autoTurn ? 'lockOpen' : 'lockShut'); }
$('#autoLock').onclick = () => { S.autoTurn = !S.autoTurn; saveSettings(); drawLock(); toast(t(S.autoTurn ? 'lockOpen' : 'lockShut')); };
let resizeT;
addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { if (P.on && R.book && !$('#reader').hidden) { const p = R.p; layoutPages(); goPage(pageOfPara(p), false); } }, 150); });
function trackPos() {
  const top = scroller.scrollTop + 40, ps = R.paras; if (!ps.length || !R.book) return;
  let lo = 0, hi = ps.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (ps[m].offsetTop + ps[m].offsetHeight < top) lo = m + 1; else hi = m; }
  R.p = lo;
  const pct = Math.min(100, (R.c + lo / ps.length) / R.book.n * 100);
  $('#rProg').style.width = pct + '%';
  $('#rPct').textContent = [Math.round(pct) + '%', chapterNow()].filter(Boolean).join(' — ');
  clearTimeout(R.saveT); R.saveT = setTimeout(savePos, 2500);
}
let scrollRaf = 0;
scroller.addEventListener('scroll', () => { if (!scrollRaf) scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; trackPos(); }); }, { passive: true });
function savePos(force) {
  const b = R.book; if (!b) return;
  const pct = Math.min(100, (R.c + R.p / Math.max(1, R.paras.length)) / b.n * 100);
  if (!force && b.pos?.c === R.c && b.pos?.p === R.p) return;
  b.pos = { c: R.c, p: R.p }; b.pct = pct; b.at = Date.now();
  IDB.put('books', b.id, clone(b)).catch(() => {});
  Store.put('prog', bookKey(b), { pos: b.pos, pct, at: b.at }).catch(() => {});
}
$('#rBack').onclick = () => { savePos(); closeSheet(); renderLib(); conceal($('#reader'), 220, () => { document.body.style.overflow = ''; R.book = null; }); };
$('#rToc').onclick = () => {
  const toc = R.book?.toc || [];
  openSheet([h('h3', { class: 'trl', text: t('toc') }), h('ul', { class: 'toc' }, toc.map(e =>
    h('li', {}, h('button', { class: e.c === R.c && e.p <= R.p ? 'cur' : '', text: e.t, onclick: () => loadChunk(e.c, e.p) }))))], true);
};
function segOf(list, cur, set) {
  return h('div', { class: 'seg' }, list.map(([v, label]) => h('button', { class: cur() === v ? 'on' : '', text: label, onclick: ev => {
    set(v); saveSettings(); $$('button', ev.target.parentNode).forEach(x => x.classList.toggle('on', x === ev.target)); } })));
}
$('#rAa').onclick = () => {
  const out = h('output', { text: S.size });
  openSheet([
    h('div', { class: 'row' }, [h('span', { text: t('theme') }), segOf([['auto', t('skAuto')], ['light', t('skLight')], ['sepia', t('skSepia')], ['dark', t('skDark')]], () => S.skin, v => S.skin = v)]),
    h('div', { class: 'row' }, [h('span', { text: t('textSize') }), h('div', { class: 'seg' }, [
      h('button', { text: 'A−', onclick: () => { setFont(-1); out.textContent = S.size; } }), out,
      h('button', { text: 'A+', onclick: () => { setFont(1); out.textContent = S.size; } })])]),
    h('div', { class: 'row col' }, [h('span', { text: t('fontL') }), fontPicker()]),
    h('div', { class: 'row' }, [h('span', { text: t('alignL') }), segOf([[true, t('alignJ')], [false, t('alignL2')]], () => !!S.just, v => { S.just = v; relayout(); })]),
    h('div', { class: 'row col' }, [h('span', { text: t('modeL') }), segOf([['auto', t('modeAuto')], ['pages', t('modePages')], ['scroll', t('modeScroll')]], () => S.mode, v => { S.mode = v; setTimeout(setMode, 0); })]),
    h('div', { class: 'row' }, [h('span', { text: t('autoLenL') }), segOf([[2, '2×'], [3, '3×'], [5, '5×']], () => +S.autoLen || 3, v => { S.autoLen = v; if (P.hy) setTimeout(setMode, 0); })]),
    h('div', { class: 'row' }, [h('span', { text: t('hlL') }), segOf([[true, t('on')], [false, t('off')]], () => S.hl, v => S.hl = v)])
  ], true);
};

/* tap a word */
page.addEventListener('click', e => {
  const sel = getSelection();
  if (sel && !sel.isCollapsed && sel.toString().trim()) return;
  if (P.suppressClick) return;
  const w = e.target.closest('.w');
  if (w) { openWord(w); return; }
  if (!$('#sheet').hidden) { closeSheet(); return; }
  if (P.on && !e.target.closest('button')) {
    const r = clip.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
    if (x < .3) goPage(P.i - 1); else if (x > .7) goPage(P.i + 1);
  }
});
$('#rMode').onclick = () => { S.mode = { auto: 'pages', pages: 'scroll', scroll: 'auto' }[S.mode] || 'auto'; saveSettings(); setMode(); toast(t('modeL') + ': ' + t(MODE_KEY[S.mode])); };
$('#zoneL').onclick = () => goPage(P.i - 1);
$('#zoneR').onclick = () => goPage(P.i + 1);

const SENT_RE = /[^.!?…]+(?:[.!?…]+["»«“”'’)]*|$)\s*/g;
function sentenceAt(el, w) {
  const text = el.textContent;
  let off = 0;
  try { const r = document.createRange(); r.setStart(el, 0); r.setEnd(w, 0); off = r.toString().length; } catch {}
  SENT_RE.lastIndex = 0; let m;
  while ((m = SENT_RE.exec(text))) { if (off >= m.index && off < m.index + m[0].length) return m[0].trim(); if (!m[0]) break; }
  return text.trim().slice(0, 600);
}
function openWord(w) {
  $$('#page .w.on').forEach(x => x.classList.remove('on')); w.classList.add('on');
  wordSheet(w.textContent, sentenceAt(w.parentElement, w), R.book?.title || '');
  requestAnimationFrame(() => {
    const sh = $('#sheet').getBoundingClientRect(), r = w.getBoundingClientRect();
    if (r.bottom <= sh.top - 12) return;
    if (P.hy) clip.scrollBy({ top: r.bottom - sh.top + 60, behavior: 'smooth' });
    else if (P.on) clip.style.transform = `translateY(${-Math.min(r.top - 70, r.bottom - sh.top + 40)}px)`;
    else scroller.scrollBy({ top: r.bottom - sh.top + 60, behavior: 'smooth' });
  });
}
function wordSheet(word, sent, src) {
  const title = h('h3', { text: word }), orig = h('span', { class: 'orig' });
  const body = h('div', {});
  const aiBox = h('div', {});
  const addB = h('button', { class: 'btn primary', text: t('addCard') });
  const aiB = h('button', { class: 'btn', text: '✦ ' + t('askAI') });
  const sentB = h('button', { class: 'btn', text: t('trSent') });
  const sentBox = h('div', { class: 'sent', hidden: true });
  let info = { word, tr: '', pos: '', gram: '', sent, surface: word, src };
  const setAdd = () => {
    const has = cards.find(c => c.word.toLowerCase() === info.word.toLowerCase());
    addB.textContent = has ? '✓ ' + t('inCards') : t('addCard');
    addB.className = has ? 'btn' : 'btn primary';
    addB.onclick = () => cardSheet(has ? { ...info, card: has } : info);
  };
  openSheet([h('div', { class: 'wh' }, [h('div', {}, [title, orig]), speakBtn(() => info.word)]), body, aiBox,
    h('div', { class: 'acts' }, [addB, sent ? sentB : null, aiB]), sentBox]);
  const showAI = (auto) => {
    aiB.hidden = true;
    aiBox.replaceChildren(spinner(t('loading')));
    askJSON(pWord(word, sent), `${S.lang}|w|${word}|${sent}`).then(r => {
      if (r.german === false && !r.translation) { aiBox.replaceChildren(h('p', { class: 'err', text: t('notFound') })); return; }
      const lemma = String(r.lemma || word);
      if (auto) { title.replaceChildren(...nn([lemma, lvlPill(lemma)])); if (lemma.toLowerCase() !== word.toLowerCase()) orig.textContent = word; }
      if (auto || !info.tr) info = { ...info, word: lemma, tr: r.translation || '', pos: r.pos || '', gram: r.gram || '' };
      aiBox.replaceChildren(...nn([
        auto ? null : h('p', { class: 'src', text: '✦ ' + t('aiLabel') }),
        auto || lemma !== info.word ? h('p', { class: 'gram', text: [auto ? r.pos : lemma, r.gram].filter(Boolean).join(' · ') }) : null,
        h('p', { class: 'trl', text: r.translation || '' }),
        r.alts?.length ? h('p', { class: 'alts', text: r.alts.join(', ') }) : null,
        r.note ? h('p', { class: 'tnote', text: r.note }) : null]));
      setAdd();
    }).catch(e => { aiB.hidden = false; aiBox.replaceChildren(errView(e, () => showAI(auto))); });
  };
  const fromDict = () => {
    const e = dictLookup(word, sent);
    if (!e) { body.replaceChildren(h('p', { class: 'muted', text: t('notInDict') })); setAdd(); return false; }
    const head = headWithArt(e);
    title.replaceChildren(...nn([head, e.ipa ? h('span', { class: 'ipa', text: ` [${e.ipa}]` }) : null, lvlPill(e.head)]));
    if (e.head.toLowerCase() !== word.toLowerCase()) orig.textContent = word;
    info = { ...info, word: head, tr: e.tr.split(/;\s*/)[0], pos: posName(e.pos), gram: e.gram };
    body.replaceChildren(...nn([
      h('p', { class: 'gram', text: [posName(e.pos), e.gram].filter(Boolean).join(' · ') }),
      e.parts ? h('p', { class: 'tnote', text: t('compound', e.parts.join(' + ')) }) : null,
      h('p', { class: 'trl', text: e.tr.split(/;\s*/).slice(0, 5).join('; ') }),
      e.lang !== S.lang ? h('p', { class: 'src', text: 'English · ' + t('dictSrc') }) : null]));
    setAdd(); return true;
  };
  aiB.onclick = () => showAI(false);
  sentB.onclick = () => { sentB.hidden = true; sentBox.hidden = false; translateInto(sentBox, sent); };
  if (dictReady()) fromDict();
  else if (DSTATE[S.lang] === 'loading' || DSTATE.en === 'loading') {
    body.replaceChildren(spinner(t('dictLoading')));
    const wait = setInterval(() => { if (DSTATE[S.lang] !== 'loading' && DSTATE.en !== 'loading') { clearInterval(wait); if (!dictReady() || !fromDict()) showAI(true); } }, 100);
  } else showAI(true);
}
function translateInto(box, text) {
  const tt = h('p', { class: 'tt' });
  box.replaceChildren(h('p', { class: 'de', text }), tt);
  tt.replaceChildren(spinner(t('loading')));
  askText(pTr(text), `${S.lang}|t|${text}`, txt => { tt.textContent = txt; })
    .then(txt => { tt.textContent = txt; })
    .catch(e => tt.replaceChildren(errView(e, () => translateInto(box, text))));
}

/* selection → translate */
let selT;
document.addEventListener('selectionchange', () => {
  clearTimeout(selT);
  selT = setTimeout(() => {
    const sel = getSelection(), txt = sel?.toString().trim() || '';
    const inPage = sel?.rangeCount && page.contains(sel.getRangeAt(0).commonAncestorContainer);
    $('#selBtn').hidden = !(inPage && txt.length > 1 && txt.length < 3000 && !$('#reader').hidden);
  }, 250);
});
$('#selBtn').addEventListener('click', () => {
  const txt = getSelection().toString().replace(/\s+/g, ' ').trim(); if (!txt) return;
  $('#selBtn').hidden = true;
  const box = h('div', {}); openSheet([box]); translateInto(box, txt);
});

/* ============ card editor (from a book, by hand, or editing) ============ */
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const bare = w => w.replace(/^(der|die|das|sich)\s+/i, '');
function markWord(sentence, forms) {
  for (const f of forms.filter(Boolean)) {
    const re = new RegExp(`(^|[^\\p{L}])(${escRe(f)})(?=$|[^\\p{L}])`, 'iu');
    if (re.test(sentence)) return sentence.replace(re, '$1**$2**');
  }
  return null;
}
function bookSentences(forms, skip) {
  const out = [];
  for (const p of R.paras || []) {
    const tx = p.textContent; SENT_RE.lastIndex = 0; let m;
    while ((m = SENT_RE.exec(tx)) && out.length < 3) {
      if (!m[0]) break;
      const s = m[0].trim(); if (s === skip || s.length > 220) continue;
      const mk = markWord(s, forms); if (mk) out.push(mk);
    }
    if (out.length >= 3) break;
  }
  return out;
}
function cardSheet(info = {}) {
  const old = info.card || null;
  const wIn = h('input', { class: 'in', value: old?.word || info.word || '', autocapitalize: 'off', spellcheck: 'false', autocomplete: 'off' });
  const trIn = h('input', { class: 'in', value: old?.tr || info.tr || '' });
  let trTouched = !!(old || info.tr);
  trIn.addEventListener('input', () => { trTouched = true; });
  let gram = old?.gram || info.gram || '', pos = old?.pos || info.pos || '';
  wIn.addEventListener('input', () => {
    const e = dictLookup(wIn.value.trim(), '');
    if (e) { gram = e.gram; pos = posName(e.pos); if (!trTouched) trIn.value = e.tr.split(/;\s*/)[0]; }
  });
  let choice = old?.ex ? { de: old.ex, tr: old.exTr || '' } : null;
  const opts = h('div', { class: 'opts' });
  const select = (ex, b) => { choice = ex; $$('.opt', b.closest('#sheetIn') || opts).forEach(x => x.classList.toggle('on', x === b)); b.classList.add('on'); };
  const mk = (ex, tag) => {
    const b = h('button', { class: 'opt', type: 'button', onclick: () => select(ex, b) },
      ex ? [tag ? h('span', { class: 'tag', text: tag }) : null, marked(ex.de), ex.tr ? h('small', { text: ex.tr }) : null] : h('span', { text: t('noEx') }));
    if (choice && ex && ex.de === choice.de) b.classList.add('on');
    return b;
  };
  const forms = [info.surface, bare(wIn.value)];
  if (old?.ex) opts.append(mk({ de: old.ex, tr: old.exTr || '' }));
  if (info.sent) { const de = markWord(info.sent, forms) || info.sent; if (de !== old?.ex) opts.append(mk({ de, tr: '' }, t('fromBook'))); }
  if (R.book && info.sent) bookSentences(forms, info.sent).forEach(de => opts.append(mk({ de, tr: '' }, t('fromBook'))));
  /* own example */
  const ownIn = h('textarea', { class: 'in', placeholder: t('ownExPh') });
  const ownTr = h('input', { class: 'in', placeholder: t('ownExTr') });
  const ownB = h('div', { class: 'opt', tabindex: '0' }, [h('span', { class: 'tag', text: t('ownEx') }), ownIn, ownTr]);
  const ownChoice = () => ({ de: markWord(ownIn.value.trim(), [bare(wIn.value)]) || ownIn.value.trim(), tr: ownTr.value.trim(), own: true });
  ownB.addEventListener('click', () => select(ownChoice(), ownB));
  for (const el of [ownIn, ownTr]) el.addEventListener('input', () => select(ownChoice(), ownB));
  const noneB = mk(null);
  if (!choice && info.sent && opts.firstChild) opts.firstChild.click();
  else if (!choice) noneB.classList.add('on');
  opts.append(ownB, noneB);

  const exBox = h('div', { class: 'opts' });
  const aiExB = h('button', { class: 'lnk', type: 'button', text: '✦ ' + t('aiEx') });
  aiExB.onclick = () => {
    const w = wIn.value.trim(); if (!w) { toast(t('needWord')); return; }
    aiExB.disabled = true; const sp = spinner(t('exLoading')); exBox.prepend(sp);
    askJSON(pEx(w, trIn.value), null).then(r => {
      sp.remove(); aiExB.disabled = false; aiExB.textContent = '✦ ' + t('moreAi');
      (r.examples || []).filter(x => x && x.de).slice(0, 3).reverse().forEach(x => exBox.prepend(mk({ de: String(x.de), tr: String(x.tr || '') }, '✦')));
    }).catch(e => { sp.remove(); aiExB.disabled = false; exBox.prepend(errView(e)); });
  };
  const saveB = h('button', { class: 'btn primary big', type: 'button', text: t('save') });
  saveB.onclick = async () => {
    const word = wIn.value.trim(), tr = trIn.value.trim();
    if (!word || !tr) { toast(t('needWord')); return; }
    if (choice?.own) choice = ownChoice();
    saveB.disabled = true;
    const dup = old || cards.find(c => c.word.toLowerCase() === word.toLowerCase());
    const card = dup ? { ...dup } : { id: uid(), created: Date.now(), due: Date.now(), ivl: 0, ease: 2.5, reps: 0, seen: [] };
    Object.assign(card, { word, tr, pos, gram, ex: choice?.de || '', exTr: choice?.tr || '', src: card.src || info.src || '', upd: Date.now() });
    const sf = (info.surface || '').toLowerCase();
    card.seen = card.seen || [];
    if (sf && !card.seen.includes(sf)) card.seen.push(sf);
    try { await Store.put('cards', card.id, card); } catch (e) { saveB.disabled = false; saveFail(e); return; }
    cards = cards.filter(c => c.id !== card.id).concat(card);
    indexKnown(); markKnown(); renderBadge(); closeSheet(); toast(t('saved'));
    if (!$('#v-cards').hidden) renderCards();
  };
  openSheet(nn([
    h('div', { class: 'wh' }, [h('h3', { text: old ? t('edit') : (info.word ? info.word : t('newCard')) }), speakBtn(() => wIn.value)]),
    h('label', { class: 'fld' }, [h('span', { text: t('wordLabel') }), wIn]),
    h('label', { class: 'fld' }, [h('span', { text: t('trLabel') }), trIn]),
    h('span', { class: 'lbl', text: t('chooseEx') }), exBox, opts, aiExB,
    h('div', { class: 'acts' }, [old ? h('button', { class: 'btn g0', type: 'button', text: t('del'), onclick: () => confirmSheet(t('removeCard', old.word), t('del'), () => removeCard(old)) }) : null, saveB])
  ]), true);
  if (!info.word && !old) wIn.focus();
}
/* 1 = weak (new or forgotten), 2 = medium, 3 = known well (holds for 3+ weeks) */
const lvlCard = c => (c.ivl || 0) >= 21 ? 3 : (c.reps || 0) > 0 ? 2 : 1;
function indexKnown() {
  known.clear();
  for (const c of cards) {
    const l = lvlCard(c), b = bare(c.word).toLowerCase();
    const forms = [...(c.seen || [])]; if (!b.includes(' ')) forms.push(b);
    for (const f of forms) known.set(f, Math.max(known.get(f) || 0, l));
  }
}
function markKnown() { $$('#page .w').forEach(w => { const l = lvlOf(w.textContent); for (const n of [1, 2, 3]) w.classList.toggle('l' + n, l === n); }); }
async function removeCard(c) {
  try { await Store.del('cards', c.id); cards = cards.filter(x => x.id !== c.id); indexKnown(); markKnown(); renderCards(); renderBadge(); } catch (e) { saveFail(e); }
}

/* ============ cards list + review ============ */
const isDue = c => (c.due || 0) <= Date.now();
function renderBadge() { const n = cards.filter(isDue).length; $('#badge').hidden = !n; $('#badge').textContent = n > 99 ? '99+' : n; }
let lvlFilter = 0;
function renderCards() {
  const due = cards.filter(isDue).length;
  $('#dueN').textContent = due; $('#totN').textContent = cards.length;
  $('#startRev').disabled = !due;
  $('#startRev').textContent = due ? t('review') : t('nothingDue');
  const q = $('#cSearch').value.trim().toLowerCase();
  const counts = [0, 0, 0, 0]; cards.forEach(c => counts[lvlCard(c)]++);
  $('#lvlChips').replaceChildren(...[[0, t('all'), cards.length], [1, t('weak'), counts[1]], [2, t('medium'), counts[2]], [3, t('strong'), counts[3]]].map(([n, label, k]) =>
    h('button', { class: 'chip' + (lvlFilter === n ? ' on' : ''), type: 'button', onclick: () => { lvlFilter = n; renderCards(); } },
      [n ? h('span', { class: 'lvl l' + n }) : null, label, h('span', { class: 'cnt', text: k })])));
  const list = cards.filter(c => (!q || c.word.toLowerCase().includes(q) || (c.tr || '').toLowerCase().includes(q)) && (!lvlFilter || lvlCard(c) === lvlFilter))
    .sort((a, b) => lvlCard(a) - lvlCard(b) || (a.due || 0) - (b.due || 0));
  $('#noCards').hidden = cards.length > 0;
  $('#cardList').replaceChildren(...list.map(c => {
    const d = Math.ceil(((c.due || 0) - Date.now()) / DAY);
    return h('li', {}, [
      h('span', { class: 'lvl l' + lvlCard(c) }),
      speakBtn(c.word),
      h('div', { class: 'cw', role: 'button', tabindex: '0', onclick: () => cardSheet({ card: c }), onkeydown: e => { if (e.key === 'Enter') cardSheet({ card: c }); } }, [h('b', { text: c.word }), h('span', { text: c.tr })]),
      h('span', { class: 'when', text: d <= 0 ? t('today') : t('inDays', d) }),
      h('button', { class: 'more', 'aria-label': t('del'), title: t('del'), text: '×', onclick: () => confirmSheet(t('removeCard', c.word), t('del'), () => removeCard(c)) })]);
  }));
}
$('#cSearch').addEventListener('input', renderCards);
$('#newCard').addEventListener('click', () => cardSheet({}));
/* Anki: tab-separated text with Anki's file headers; front = word + example, back = translation */
function visibleCards() {
  const q = $('#cSearch').value.trim().toLowerCase();
  return cards.filter(c => (!q || c.word.toLowerCase().includes(q) || (c.tr || '').toLowerCase().includes(q)) && (!lvlFilter || lvlCard(c) === lvlFilter))
    .sort((a, b) => lvlCard(a) - lvlCard(b) || (a.due || 0) - (b.due || 0));
}
const escH = x => String(x || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const cell = x => x.replace(/[\t\r\n]+/g, ' ');
$('#ankiBtn').addEventListener('click', async () => {
  const list = visibleCards(); if (!list.length) { toast(t('ankiNone')); return; }
  const lvlTag = ['', 'weak', 'medium', 'known'];
  const rows = list.map(c => {
    const ex = c.ex ? escH(c.ex).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>') : '';
    const front = `<b>${escH(c.word)}</b>` + (ex ? `<br><br><i>${ex}</i>` : '');
    const back = escH(c.tr) + (c.gram ? `<br><small>${escH(c.gram)}</small>` : '') + (c.exTr ? `<br><br><i>${escH(c.exTr)}</i>` : '');
    const tags = ['lesezeichen', lvlTag[lvlCard(c)], c.src ? 'book::' + c.src.replace(/[^\p{L}\p{N}]+/gu, '_').slice(0, 40) : ''].filter(Boolean).join(' ');
    return [cell(front), cell(back), tags].join('\t');
  });
  const text = ['#separator:tab', '#html:true', '#notetype:Basic', '#deck:Lesezeichen', '#tags column:3', ...rows].join('\n') + '\n';
  const d = new Date(), pad = n => String(n).padStart(2, '0');
  const f = new File([text], `lesezeichen-anki-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.txt`, { type: 'text/plain' });
  if (await giveFile(f)) toast(t('ankiDone', list.length));
});

const RV = { q: [], done: 0, flipped: false };
$('#startRev').onclick = () => {
  RV.q = cards.filter(isDue).sort((a, b) => a.due - b.due).slice(0, 50); RV.done = 0;
  if (!RV.q.length) return;
  reveal($('#review'), 'enter'); document.body.style.overflow = 'hidden'; showCard();
};
function closeReview() { indexKnown(); renderCards(); renderBadge(); conceal($('#review'), 220, () => { document.body.style.overflow = ''; }); }
$('#revClose').onclick = closeReview;
function showCard() {
  const box = $('#revBody'); RV.flipped = false;
  $('#revLeft').textContent = RV.q.length ? String(RV.q.length) : '';
  if (!RV.q.length) {
    box.replaceChildren(h('div', { class: 'done' }, [h('p', { text: t('sessionDone') }), h('b', { text: RV.done })]),
      h('button', { class: 'btn primary big', text: t('close'), onclick: closeReview }));
    indexKnown(); return;
  }
  const c = RV.q[0];
  const exPlain = c.ex ? c.ex.replace(/\*\*/g, '') : c.word;
  const front = h('div', { class: 'fc face' }, [h('div', { class: 'word', text: c.word }), speakBtn(exPlain), c.ex ? h('p', {}, marked(c.ex)) : null]);
  const backF = h('div', { class: 'fc face back' }, [
    h('div', { class: 'word sm', text: c.word }), speakBtn(exPlain),
    h('p', { class: 'trl', text: c.tr }), c.gram ? h('p', { class: 'gram', text: c.gram }) : null,
    c.ex ? h('p', {}, marked(c.ex)) : null, c.exTr ? h('p', { class: 'ext', text: c.exTr }) : null]);
  const flipper = h('div', { class: 'flip' }, [front, backF]);
  const card = h('div', { class: 'card3d' }, flipper);
  const showB = h('button', { class: 'btn primary big', text: t('show') });
  const grades = h('div', { class: 'grades', hidden: true }, [[0, 'again'], [2, 'good'], [3, 'easy']].map(([g, k]) =>
    h('button', { class: 'btn g' + g, text: t(k), onclick: () => grade(g) })));
  const flip = () => {
    if (RV.flipped) return;
    RV.flipped = true; flipper.classList.add('flipped'); if (!reduced()) play(card, 'lift'); showB.parentNode.hidden = true; reveal(grades, 'enter');
  };
  showB.onclick = flip; card.onclick = e => { if (!e.target.closest('button')) flip(); };
  box.replaceChildren(card, h('div', { class: 'grades' }, showB), grades);
  if (!reduced()) play(card, 'enter');
}
async function grade(g) {
  const c = RV.q.shift(), now = Date.now();
  if (g === 0) { c.reps = 0; c.ivl = 0; c.ease = Math.max(1.3, c.ease - .2); c.due = now; RV.q.push(c); }
  else {
    c.ivl = g === 3 ? (c.reps ? Math.round(Math.max(1, c.ivl) * c.ease * 1.3) : 4) : (c.reps === 0 ? 1 : c.reps === 1 ? 3 : Math.round(c.ivl * c.ease));
    if (g === 3) c.ease += .15;
    c.reps++; c.due = now + c.ivl * DAY - 36e5; RV.done++;
  }
  c.upd = now;
  const cur = $('#revBody .card3d');
  if (cur && !reduced()) { $$('#revBody .grades button').forEach(b => b.disabled = true); cur.classList.add(g === 0 ? 'outR' : 'outL'); setTimeout(showCard, 200); }
  else showCard();
  Store.put('cards', c.id, c).catch(saveFail);
}
document.addEventListener('keydown', e => {
  if ($('#review').hidden || !RV.q.length) return;
  if (e.key === ' ' && !RV.flipped) { e.preventDefault(); $('#revBody .btn.primary')?.click(); }
  else if (RV.flipped && { '1': 0, '2': 2, '3': 3 }[e.key] !== undefined) grade({ '1': 0, '2': 2, '3': 3 }[e.key]);
});

/* ============ backup: one JSON file on the device ============ */
const BK = { file: null };
const fmtDate = ms => new Date(ms).toLocaleDateString(S.lang === 'en' ? 'en-GB' : S.lang, { day: 'numeric', month: 'long', year: 'numeric' });
function renderBackup() {
  const last = +(lsGet('lz-lastbk') || 0);
  $('#bkLast').textContent = last ? t('bkLast', fmtDate(last)) : t('bkNever');
  $('#bkNag').hidden = !(cards.length >= 5 && Date.now() - last > 7 * DAY);
}
async function buildBackup() {
  const withBooks = $('#bkBooks').checked;
  const data = { app: 'lesezeichen', v: 1, at: Date.now(), settings: { ...S }, cards: clone(cards),
    prog: books.map(b => ({ key: bookKey(b), pos: b.pos, pct: b.pct, at: b.at || 0 })), books: [] };
  if (withBooks) for (const b of books) {
    const chunks = [];
    for (let i = 0; i < b.n; i++) { const d = await IDB.get('chunks', b.id + '_' + i).catch(() => null); chunks.push(d?.t || ''); }
    data.books.push({ meta: clone(b), chunks });
  }
  const d = new Date(), pad = n => String(n).padStart(2, '0');
  const name = `lesezeichen-backup-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.json`;
  return new File([JSON.stringify(data)], name, { type: 'application/json' });
}
function backupSaved() { lsSet('lz-lastbk', String(Date.now())); BK.file = null; $('#bkMake').textContent = t('bkMake'); renderBackup(); toast(t('bkSaved')); }
$('#bkMake').addEventListener('click', async () => {
  const btn = $('#bkMake');
  if (!BK.file) {                       // step 1: build the file (reading books takes a moment)
    btn.disabled = true; btn.textContent = t('bkPreparing');
    try { BK.file = await buildBackup(); } catch (e) { console.warn(e); btn.disabled = false; btn.textContent = t('bkMake'); toast(t('bkFail')); return; }
    btn.disabled = false; btn.textContent = t('bkSaveFile') + ' · ' + (BK.file.size / 1048576).toFixed(1) + ' MB';
    toast(t('bkReady', (BK.file.size / 1048576).toFixed(1)));
    return;
  }
  if (await giveFile(BK.file)) backupSaved();   // step 2: hand it over, straight from this tap
});
/* save a file on the device: Claude's download, the iPhone share sheet, or a normal browser download */
async function giveFile(f) {
  if (DL) {
    try { await DL.save({ filename: f.name, data: f }); return true; }
    catch (e) { if (e?.code !== 'declined') toast(t('bkFail')); return false; }
  }
  try {
    if (isIOS && navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); return true; }
  } catch (e) { if (e?.name === 'AbortError') return false; }
  const url = URL.createObjectURL(f), a = h('a', { href: url, download: f.name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
  return true;
}
$('#bkBooks').addEventListener('change', () => { BK.file = null; $('#bkMake').textContent = t('bkMake'); });
$('#bkGo').addEventListener('click', () => { show('set'); setTimeout(() => $('#backup').scrollIntoView({ behavior: 'smooth', block: 'center' }), 100); });
$('#bkFile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  let data;
  try { data = JSON.parse(await f.text()); } catch { toast(t('bkBad')); return; }
  if (data?.app !== 'lesezeichen' || !Array.isArray(data.cards)) { toast(t('bkBad')); return; }
  const nb = Array.isArray(data.books) ? data.books.length : 0;
  confirmSheet(t('bkAsk', fmtDate(+data.at || Date.now()), data.cards.length, nb), t('bkRestore'), () => restoreBackup(data));
});
const isStr = x => typeof x === 'string';
async function restoreBackup(data) {
  let nc = 0, nbk = 0;
  /* settings: only known keys with the right type */
  if (data.settings && typeof data.settings === 'object')
    for (const k of Object.keys(S)) if (data.settings[k] != null && typeof data.settings[k] === typeof S[k]) S[k] = data.settings[k];
  if (!Array.isArray(S.shelves) || !S.shelves.every(x => x && isStr(x.id) && isStr(x.name ?? ''))) S.shelves = clone(DEF_SHELVES);
  else S.shelves = S.shelves.slice(0, 30).map(x => ({ id: x.id.slice(0, 40), name: String(x.name || '').slice(0, 40) }));
  saveSettings();
  /* cards: merge by id, newer wins */
  for (const c of data.cards) {
    if (!c || !isStr(c.id) || !isStr(c.word) || !isStr(c.tr)) continue;
    const card = { id: c.id.slice(0, 40), word: c.word.slice(0, 120), tr: c.tr.slice(0, 300), pos: isStr(c.pos) ? c.pos : '', gram: isStr(c.gram) ? c.gram : '',
      ex: isStr(c.ex) ? c.ex.slice(0, 600) : '', exTr: isStr(c.exTr) ? c.exTr.slice(0, 600) : '', src: isStr(c.src) ? c.src.slice(0, 200) : '',
      seen: Array.isArray(c.seen) ? c.seen.filter(isStr).slice(0, 20) : [], created: +c.created || Date.now(), due: +c.due || Date.now(),
      ivl: +c.ivl || 0, ease: +c.ease || 2.5, reps: +c.reps || 0, upd: +c.upd || 0 };
    const ex = cards.find(x => x.id === card.id);
    if (ex && (ex.upd || 0) > card.upd) continue;
    try { await Store.put('cards', card.id, card); } catch (e) { saveFail(e); break; }
    cards = cards.filter(x => x.id !== card.id).concat(card); nc++;
  }
  /* books: add the ones this device does not have */
  for (const bk of Array.isArray(data.books) ? data.books : []) {
    const m = bk?.meta; if (!m || !isStr(m.id) || !isStr(m.title) || !Array.isArray(bk.chunks)) continue;
    if (books.some(b => b.id === m.id || bookKey(b) === bookKey(m))) continue;
    const meta = { id: m.id.slice(0, 40), title: m.title.slice(0, 200), author: isStr(m.author) ? m.author.slice(0, 120) : '', n: bk.chunks.length,
      toc: Array.isArray(m.toc) ? m.toc.filter(e => e && isStr(e.t)).map(e => ({ t: e.t.slice(0, 200), c: +e.c || 0, p: +e.p || 0 })).slice(0, 600) : [],
      words: +m.words || 0, pos: { c: +m.pos?.c || 0, p: +m.pos?.p || 0 }, pct: +m.pct || 0, at: +m.at || 0, added: +m.added || Date.now(), opened: +m.opened || 0,
      cefr: CEFR.includes(m.cefr) ? m.cefr : undefined, shelf: isStr(m.shelf) ? m.shelf.slice(0, 40) : '' };
    try {
      for (let i = 0; i < bk.chunks.length; i++) await IDB.put('chunks', meta.id + '_' + i, { t: isStr(bk.chunks[i]) ? bk.chunks[i] : '' });
      await IDB.put('books', meta.id, meta);
    } catch (e) { saveFail(e); break; }
    books.push(meta); nbk++;
  }
  /* reading progress for books already here */
  for (const pr of Array.isArray(data.prog) ? data.prog : []) {
    const b = books.find(x => bookKey(x) === pr?.key);
    if (b && (+pr.at || 0) > (b.at || 0) && pr.pos) { b.pos = { c: +pr.pos.c || 0, p: +pr.pos.p || 0 }; b.pct = +pr.pct || 0; b.at = +pr.at; IDB.put('books', b.id, clone(b)).catch(() => {}); }
  }
  indexKnown(); renderLib(); renderCards(); renderBadge(); renderBackup();
  toast(t('bkDone', nc, nbk));
}

/* ============ start ============ */
(async () => {
  try { const s = JSON.parse(lsGet('lz-set') || 'null'); if (s) S = { ...S, ...s }; } catch {}
  if (S.font === 'sans' && !lsGet('lz-set')?.includes('"rf"')) S.rf = 'onest';
  if (!S.dense) { if (S.size >= 16) S.size = 15; if (S.lh >= 1.4) S.lh = 1.35; S.dense = 1; }
  applySettings();
  await Store.init();
  try { const s = await Store.get('kv', 'settings'); if (s) for (const k of Object.keys(S)) if (s[k] != null) S[k] = s[k]; } catch {}
  if (!S.dense) { if (S.size >= 16) S.size = 15; if (S.lh >= 1.4) S.lh = 1.35; S.dense = 1; saveSettings(); }
  applySettings(); setMode();
  loadDict();
  try { books = (await IDB.all('books')) || []; } catch { books = []; }
  try { cards = (await Store.all('cards')) || []; } catch { cards = []; }
  for (const b of books) if (b.shelf === undefined) { b.shelf = (b.pct || 0) >= 99 ? 'done' : b.opened ? 'reading' : 'want'; IDB.put('books', b.id, clone(b)).catch(() => {}); }
  indexKnown(); renderLib(); renderBadge(); renderBackup();
  Store.migrate();
  setTimeout(rateBooks, 1500);
  /* built-in public-domain books: each is added once per device (a deleted one does not come back) */
  for (const [file, flag] of [['books/struwwelpeter.json', 'lz-bk-struwwelpeter'], ['books/zarathustra.json', 'lz-sample']]) {
    if (lsGet(flag)) continue;
    try {
      const r = await fetch(file); if (!r.ok) continue;
      const bk = await r.json(); lsSet(flag, '1');
      if (books.some(x => x.title === bk.title && x.author === bk.author)) continue;
      await saveBook(bk);
    } catch {}
  }
})();
}
