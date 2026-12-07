/* Dogear · strings.js — interface texts in four languages, settings, t() for translations */


/* ============ i18n ============ */
const T = {
  ru: {
    all: 'Все', weak: 'Слабо', medium: 'Средне', strong: 'Знаю', lvlTitle: 'Примерный уровень книги (оценка ИИ, с запасом)',
    modeL: 'Чтение', pageOf: 'стр. %s из %s', wordLvl: 'Сложность слова (по частоте в английском языке)',
    alignL: 'Выравнивание', alignJ: 'По ширине', alignL2: 'По левому краю',
    bkTitle: 'Резервная копия', bkText: 'Сохраняет карточки, прогресс чтения, настройки и (по желанию) книги в один файл на устройство. Если браузер всё сотрёт, восстановите из этого файла.', bkWithBooks: 'Вместе с книгами', bkMake: 'Сохранить копию', bkLoad: 'Восстановить из файла', bkReady: 'Файл готов: %s МБ', bkSaveFile: 'Сохранить файл', bkPreparing: 'Готовлю копию…', bkLast: 'Последняя копия: %s', bkNever: 'Копий ещё не было.', bkSaved: 'Копия сохранена', bkBad: 'Это не файл копии Dogear.', bkAsk: 'Восстановить из копии от %s? Карточек: %s, книг: %s. Существующие данные объединятся с копией.', bkRestore: 'Восстановить', bkDone: 'Восстановлено карточек: %s, книг: %s', bkNag: 'Вы давно не сохраняли резервную копию.', bkGo: 'Сохранить', bkFail: 'Не получилось сохранить файл.',
    toScroll: 'Листать прокруткой', toPages: 'Листать страницами', nowScroll: 'Режим: прокрутка вниз', nowPages: 'Режим: страницы',
    modeAuto: 'Авто', modePages: 'Только страницы', modeScroll: 'Только прокрутка',
    autoLenL: 'Длина страницы в «Авто» (экранов)',
    sh_reading: 'Читаю', sh_want: 'Буду читать', sh_done: 'Прочитано', shManage: 'Полки', shNewPh: 'Новая полка', shAdd: 'Добавить', shMove: 'Переложить на полку', shNone: 'Без полки', bookMenu: 'Книга', shEmpty: 'На этой полке пока пусто.', anki: 'Экспорт для Anki', ankiNone: 'Нет карточек для экспорта.', ankiDone: 'Выгружено карточек: %s. В Anki: Файл → Импорт.',
    lockOpen: 'Автоперелистывание включено: потяните дальше в конце страницы', lockShut: 'Автоперелистывание выключено',
    lib: 'Библиотека', cards: 'Карточки', settings: 'Настройки', libTitle: 'Мои книги',
    libSub: 'Английские книги с переводом в одно касание', add: 'Добавить книгу',
    emptyT: 'Полка пока пустая', emptyD: 'Загрузите книгу на английском в формате EPUB или TXT. Нажмите на любое слово, и появится перевод.',
    gutenberg: 'Бесплатные английские книги на Project Gutenberg',
    importing: 'Читаю книгу…', savingP: 'Сохраняю книгу: %s%', badFile: 'Не получилось прочитать файл. Подходят EPUB без защиты (DRM), TXT и .2books.',
    noText: 'В файле не нашлось текста.', added: 'Книга добавлена', del: 'Удалить', cancel: 'Отмена',
    delBook: 'Удалить книгу «%s»? Карточки останутся.', toc: 'Оглавление', next: 'Дальше', prev: 'Предыдущая часть',
    endBook: 'Конец книги', loadingBook: 'Открываю…', chunkErr: 'Не получилось загрузить эту часть книги.',
    trSent: 'Перевести предложение', addCard: 'В карточки', inCards: 'Уже в карточках', listen: 'Слушать',
    askAI: 'Уточнить у ИИ', aiLabel: 'ИИ, с учётом контекста', dictSrc: 'Словарь', notInDict: 'Этого слова нет в словаре.',
    aiOff: 'ИИ недоступен. Откройте приложение в Claude или добавьте бесплатный ключ Gemini в настройках.', badKey: 'Ключ Gemini не подошёл. Проверьте его в настройках.',
    aiL: 'ИИ для предложений и примеров', aiAuto: 'Claude', gemini: 'Gemini', gKeyPh: 'Ключ Gemini API', getKey: 'Получить бесплатный ключ', gNote: 'Ключ хранится только на этом устройстве и отправляется только в Google. На бесплатном тарифе Google может использовать запросы для улучшения своих моделей. Внутри Claude работает только ИИ Claude.', sampleCred: 'Встроенные книги: Торнтон Берджесс, «The Adventures of Buster Bear» (1916) и Льюис Кэрролл, «Alice’s Adventures in Wonderland» (1865), тексты из Project Gutenberg, общественное достояние.',
    aiBusy: 'Слишком много запросов. Подождите минуту и попробуйте снова.', aiErr: 'Не получилось получить ответ ИИ.',
    retry: 'Ещё раз', loading: 'Перевожу…', chooseEx: 'Пример для карточки', fromBook: 'Из книги',
    aiEx: 'Примеры от ИИ', moreAi: 'Ещё примеры от ИИ', save: 'Сохранить карточку', saved: 'Карточка сохранена', trLabel: 'Перевод',
    wordLabel: 'Английское слово', exLoading: 'Подбираю примеры…', noEx: 'Без примера', ownEx: 'Свой пример', ownExPh: 'Впишите своё предложение',
    ownExTr: 'Перевод примера (необязательно)', due: 'К повторению', total: 'Всего', review: 'Повторить',
    nothingDue: 'На сегодня всё повторено', show: 'Показать перевод', again: 'Не знаю', good: 'Знаю', easy: 'Легко',
    newCard: 'Новая карточка', search: 'Поиск по карточкам', needWord: 'Впишите слово и перевод.',
    noCards: 'Карточек пока нет. Нажмите на слово в книге и выберите «В карточки» или создайте карточку сами.',
    sessionDone: 'Готово! Повторено карточек:', close: 'Закрыть', uiLang: 'Язык приложения', tlLang: 'Переводить на', fbSrc: '%s · словарь',
    textSize: 'Размер текста', fontL: 'Шрифт для чтения', serif: 'С засечками', sans: 'Без засечек',
    spacing: 'Межстрочный интервал', storage: 'Где хранятся данные', theme: 'Тема',
    skAuto: 'Авто', skLight: 'Светлая', skSepia: 'Песочная', skDark: 'Тёмная',
    hlL: 'Подсвечивать слова из карточек', on: 'Да', off: 'Нет', voice: 'Голос озвучки', test: 'Прослушать',
    vAuto: 'Автоматически (лучший доступный)', vClaude: 'Голос Claude (естественный)',
    tipIos: 'Совет для iPhone: Настройки → Универсальный доступ → Устн. контент → Голоса → Английский → скачайте, например, «Serena (улучшенный)» или «Daniel (улучшенный)». Потом выберите его здесь.',
    tipLinux: 'На Linux встроенные голоса браузера звучат роботом. Выберите «Голос Claude» или откройте приложение в Chrome: там есть «Google UK English» и «Google US English».',
    tipOther: 'Голоса с пометкой Natural, Enhanced, Premium или Google звучат лучше всего.',
    dictL: 'Офлайн-словарь', dictOk: 'Установлен: %s слов. Перевод слов мгновенный, бесплатный и работает без интернета.',
    dictNo: 'Ещё не установлен. Пока слова переводит ИИ.', dictFb: 'Офлайн-словарь для этого языка не загрузился: слова показываются из запасного словаря, а точный перевод даёт кнопка ИИ.', dictLoading: 'Загружаю словарь…',
    books: 'Книги хранятся только на этом устройстве, в браузере.',
    cloud: 'Карточки, настройки и прогресс чтения хранятся в вашем аккаунте Claude и синхронизируются между устройствами. Видите их только вы.',
    local: 'Карточки тоже пока хранятся только на этом устройстве: облако аккаунта сейчас недоступно.',
    usage: 'Занято на устройстве: %s МБ', privacy: 'В ИИ уходят только слово или предложение, которые вы сами попросили уточнить.',
    removeCard: 'Удалить карточку «%s»?', quotaFull: 'Хранилище заполнено. Удалите старую книгу.',
    sel: 'Перевести выделенное', chapter: 'Глава', today: 'сегодня', inDays: 'через %s дн.', noVoice: 'Не нашлось английского голоса.',
    saveErr: 'Не получилось сохранить. Проверьте интернет.', part: 'часть %s из %s', notFound: 'Не похоже на английское слово.',
    edit: 'Изменить карточку', compound: '%s', moving: 'Переношу книги на устройство…',
    pos: { n: 'сущ.', v: 'глагол', adj: 'прил.', adv: 'нареч.', prep: 'предлог', pron: 'местоим.', conj: 'союз', num: 'числ.', int: 'междом.', art: 'артикль', ptcl: 'частица', det: 'определитель', phr: 'выражение', contr: 'сокращение', abbr: 'сокращ.' }, short: 'сокращение от «%s»', lyOf: 'наречие от «%s»', formOf: 'другое написание или старая форма «%s»', nessOf: 'существительное от «%s»', phrasal: 'фразовый глагол', more: 'Ещё', nameQ: 'С большой буквы: здесь это, скорее всего, имя.'
  },
  en: {
    all: 'All', weak: 'Weak', medium: 'Medium', strong: 'Known', lvlTitle: 'Estimated book level (AI estimate, on the strict side)',
    modeL: 'Reading', pageOf: 'p. %s of %s', wordLvl: 'Word difficulty (by how common it is in English)',
    alignL: 'Alignment', alignJ: 'Justified', alignL2: 'Left',
    bkTitle: 'Backup', bkText: 'Saves your cards, reading progress, settings and (optionally) books into one file on your device. If the browser wipes everything, restore from that file.', bkWithBooks: 'Include books', bkMake: 'Save a backup', bkLoad: 'Restore from file', bkReady: 'File ready: %s MB', bkSaveFile: 'Save file', bkPreparing: 'Preparing the backup…', bkLast: 'Last backup: %s', bkNever: 'No backup yet.', bkSaved: 'Backup saved', bkBad: 'This is not a Dogear backup file.', bkAsk: 'Restore the backup from %s? Cards: %s, books: %s. Your current data will be merged with it.', bkRestore: 'Restore', bkDone: 'Restored cards: %s, books: %s', bkNag: 'You have not saved a backup for a while.', bkGo: 'Back up', bkFail: 'Could not save the file.',
    toScroll: 'Switch to scrolling', toPages: 'Switch to pages', nowScroll: 'Mode: scrolling', nowPages: 'Mode: pages',
    modeAuto: 'Auto', modePages: 'Pages only', modeScroll: 'Scroll only',
    autoLenL: 'Page length in Auto (screens)',
    sh_reading: 'Reading', sh_want: 'Want to read', sh_done: 'Finished', shManage: 'Shelves', shNewPh: 'New shelf', shAdd: 'Add', shMove: 'Move to shelf', shNone: 'No shelf', bookMenu: 'Book', shEmpty: 'This shelf is empty.', anki: 'Export for Anki', ankiNone: 'No cards to export.', ankiDone: 'Exported %s {card|cards}. In Anki: File → Import.',
    lockOpen: 'Auto turn on: pull further at the end of the page', lockShut: 'Auto turn off',
    lib: 'Library', cards: 'Cards', settings: 'Settings', libTitle: 'My books',
    libSub: 'English books with one-tap translation', add: 'Add a book',
    emptyT: 'Your shelf is empty', emptyD: 'Upload an English book as EPUB or TXT. Tap any word to see its translation.',
    gutenberg: 'Free English books on Project Gutenberg',
    importing: 'Reading the book…', savingP: 'Saving the book: %s%', badFile: 'Could not read this file. DRM-free EPUB, TXT and .2books files work.',
    noText: 'No text found in this file.', added: 'Book added', del: 'Delete', cancel: 'Cancel',
    delBook: 'Delete “%s”? Your cards stay.', toc: 'Contents', next: 'Next', prev: 'Previous part',
    endBook: 'The end', loadingBook: 'Opening…', chunkErr: 'Could not load this part of the book.',
    trSent: 'Translate sentence', addCard: 'Add to cards', inCards: 'Already in cards', listen: 'Listen',
    askAI: 'Ask the AI', aiLabel: 'AI, in context', dictSrc: 'Dictionary', notInDict: 'This word is not in the dictionary.',
    aiOff: 'AI is unavailable. Open the app in Claude, or add a free Gemini key in Settings.', badKey: 'The Gemini key did not work. Check it in Settings.',
    aiL: 'AI for sentences and examples', aiAuto: 'Claude', gemini: 'Gemini', gKeyPh: 'Gemini API key', getKey: 'Get a free key', gNote: 'The key stays on this device and is sent only to Google. On the free tier Google may use requests to improve its models. Inside Claude, only Claude’s AI works.', sampleCred: 'Built-in books: Thornton W. Burgess, “The Adventures of Buster Bear” (1916), and Lewis Carroll, “Alice’s Adventures in Wonderland” (1865), texts from Project Gutenberg, public domain.',
    aiBusy: 'Too many requests. Wait a minute and try again.', aiErr: 'Could not get an AI answer.',
    retry: 'Try again', loading: 'Translating…', chooseEx: 'Example for the card', fromBook: 'From the book',
    aiEx: 'AI examples', moreAi: 'More AI examples', save: 'Save card', saved: 'Card saved', trLabel: 'Translation',
    wordLabel: 'English word', exLoading: 'Finding examples…', noEx: 'No example', ownEx: 'My own example', ownExPh: 'Type your own sentence',
    ownExTr: 'Example translation (optional)', due: 'Due', total: 'Total', review: 'Review',
    nothingDue: 'All caught up for today', show: 'Show answer', again: 'Don’t know', good: 'Know', easy: 'Easy',
    newCard: 'New card', search: 'Search cards', needWord: 'Enter a word and a translation.',
    noCards: 'No cards yet. Tap a word in a book and choose “Add to cards”, or make one yourself.',
    sessionDone: 'Done! Cards reviewed:', close: 'Close', uiLang: 'App language', tlLang: 'Translate into', fbSrc: '%s · dictionary',
    textSize: 'Text size', fontL: 'Reading font', serif: 'Serif', sans: 'Sans',
    spacing: 'Line spacing', storage: 'Where your data is kept', theme: 'Theme',
    skAuto: 'Auto', skLight: 'Light', skSepia: 'Sepia', skDark: 'Dark',
    hlL: 'Highlight words from my cards', on: 'On', off: 'Off', voice: 'Voice', test: 'Listen',
    vAuto: 'Automatic (best available)', vClaude: 'Claude voice (natural)',
    tipIos: 'iPhone tip: Settings → Accessibility → Spoken Content → Voices → English → download e.g. “Serena (Enhanced)” or “Daniel (Enhanced)”, then pick it here.',
    tipLinux: 'Built-in browser voices on Linux sound robotic. Pick “Claude voice”, or open the app in Chrome, which has “Google UK English” and “Google US English”.',
    tipOther: 'Voices marked Natural, Enhanced, Premium or Google sound best.',
    dictL: 'Offline dictionary', dictOk: 'Installed: %s words. Word lookups are instant, free and work offline.',
    dictNo: 'Not installed yet. The AI translates words for now.', dictFb: 'The offline dictionary for this language did not load: words come from the backup dictionary, and the AI button gives the exact translation.', dictLoading: 'Loading the dictionary…',
    books: 'Books are kept only on this device, in the browser.',
    cloud: 'Cards, settings and reading progress are kept in your Claude account and sync between devices. Only you can see them.',
    local: 'Cards are also only on this device for now: account storage is unavailable.',
    usage: 'Used on this device: %s MB', privacy: 'Only a word or sentence you ask the AI about is sent to it.',
    removeCard: 'Delete the card “%s”?', quotaFull: 'Storage is full. Delete an old book.',
    sel: 'Translate selection', chapter: 'Chapter', today: 'today', inDays: 'in %s d', noVoice: 'No English voice found.',
    saveErr: 'Could not save. Check your connection.', part: 'part %s of %s', notFound: 'That does not look like an English word.',
    edit: 'Edit card', compound: '%s', moving: 'Moving books to this device…',
    pos: { n: 'noun', v: 'verb', adj: 'adj.', adv: 'adv.', prep: 'prep.', pron: 'pron.', conj: 'conj.', num: 'num.', int: 'interj.', art: 'article', ptcl: 'particle', det: 'determiner', phr: 'phrase', contr: 'contraction', abbr: 'abbr.' }, short: 'short for “%s”', lyOf: 'adverb from “%s”', formOf: 'another spelling or old form of “%s”', nessOf: 'noun from “%s”', phrasal: 'phrasal verb', more: 'Also', nameQ: 'Capitalised: here it is probably a name.'
  },
  de: {
    all: 'Alle', weak: 'Schwach', medium: 'Mittel', strong: 'Sicher', lvlTitle: 'Geschätztes Niveau des Buchs (KI-Schätzung, eher streng)',
    modeL: 'Lesen', pageOf: 'S. %s von %s', wordLvl: 'Schwierigkeit des Worts (danach, wie häufig es im Englischen ist)',
    alignL: 'Ausrichtung', alignJ: 'Blocksatz', alignL2: 'Linksbündig',
    bkTitle: 'Sicherung', bkText: 'Speichert deine Karten, den Lesefortschritt, die Einstellungen und (auf Wunsch) die Bücher in einer Datei auf dem Gerät. Wenn der Browser alles löscht, stellst du es aus dieser Datei wieder her.', bkWithBooks: 'Bücher mitsichern', bkMake: 'Sicherung speichern', bkLoad: 'Aus Datei wiederherstellen', bkReady: 'Datei fertig: %s MB', bkSaveFile: 'Datei speichern', bkPreparing: 'Sicherung wird vorbereitet…', bkLast: 'Letzte Sicherung: %s', bkNever: 'Noch keine Sicherung.', bkSaved: 'Sicherung gespeichert', bkBad: 'Das ist keine Dogear-Sicherungsdatei.', bkAsk: 'Sicherung vom %s wiederherstellen? Karten: %s, Bücher: %s. Deine jetzigen Daten werden damit zusammengeführt.', bkRestore: 'Wiederherstellen', bkDone: 'Wiederhergestellt – Karten: %s, Bücher: %s', bkNag: 'Du hast länger keine Sicherung gespeichert.', bkGo: 'Sichern', bkFail: 'Die Datei konnte nicht gespeichert werden.',
    toScroll: 'Zum Scrollen wechseln', toPages: 'Zu Seiten wechseln', nowScroll: 'Modus: Scrollen', nowPages: 'Modus: Seiten',
    modeAuto: 'Auto', modePages: 'Nur Seiten', modeScroll: 'Nur Scrollen',
    autoLenL: 'Seitenlänge in „Auto“ (Bildschirme)',
    sh_reading: 'Lese ich', sh_want: 'Will ich lesen', sh_done: 'Gelesen', shManage: 'Regale', shNewPh: 'Neues Regal', shAdd: 'Hinzufügen', shMove: 'In Regal verschieben', shNone: 'Kein Regal', bookMenu: 'Buch', shEmpty: 'Dieses Regal ist leer.', anki: 'Für Anki exportieren', ankiNone: 'Keine Karten zum Exportieren.', ankiDone: '%s {Karte|Karten} exportiert. In Anki: Datei → Importieren.',
    lockOpen: 'Automatisch umblättern an: am Seitenende weiterziehen', lockShut: 'Automatisch umblättern aus',
    lib: 'Bibliothek', cards: 'Karten', settings: 'Einstellungen', libTitle: 'Meine Bücher',
    libSub: 'Englische Bücher mit Übersetzung per Fingertipp', add: 'Buch hinzufügen',
    emptyT: 'Dein Regal ist leer', emptyD: 'Lade ein englisches Buch als EPUB oder TXT hoch. Tippe auf ein beliebiges Wort, um die Übersetzung zu sehen.',
    gutenberg: 'Kostenlose englische Bücher bei Project Gutenberg',
    importing: 'Buch wird gelesen…', savingP: 'Buch wird gespeichert: %s%', badFile: 'Diese Datei konnte nicht gelesen werden. EPUB ohne DRM, TXT und .2books funktionieren.',
    noText: 'In dieser Datei wurde kein Text gefunden.', added: 'Buch hinzugefügt', del: 'Löschen', cancel: 'Abbrechen',
    delBook: '„%s“ löschen? Deine Karten bleiben erhalten.', toc: 'Inhalt', next: 'Weiter', prev: 'Vorheriger Teil',
    endBook: 'Ende', loadingBook: 'Wird geöffnet…', chunkErr: 'Dieser Teil des Buchs konnte nicht geladen werden.',
    trSent: 'Satz übersetzen', addCard: 'Zu den Karten', inCards: 'Schon in den Karten', listen: 'Anhören',
    askAI: 'KI fragen', aiLabel: 'KI, im Kontext', dictSrc: 'Wörterbuch', notInDict: 'Dieses Wort steht nicht im Wörterbuch.',
    aiOff: 'Die KI ist nicht verfügbar. Öffne die App in Claude oder trage in den Einstellungen einen kostenlosen Gemini-Schlüssel ein.', badKey: 'Der Gemini-Schlüssel hat nicht funktioniert. Prüfe ihn in den Einstellungen.',
    aiL: 'KI für Sätze und Beispiele', aiAuto: 'Claude', gemini: 'Gemini', gKeyPh: 'Gemini-API-Schlüssel', getKey: 'Kostenlosen Schlüssel holen', gNote: 'Der Schlüssel bleibt auf diesem Gerät und wird nur an Google gesendet. Im kostenlosen Tarif darf Google die Anfragen zur Verbesserung seiner Modelle nutzen. Innerhalb von Claude funktioniert nur die KI von Claude.', sampleCred: 'Mitgelieferte Bücher: Thornton W. Burgess, „The Adventures of Buster Bear“ (1916), und Lewis Carroll, „Alice’s Adventures in Wonderland“ (1865), Texte von Project Gutenberg, gemeinfrei.',
    aiBusy: 'Zu viele Anfragen. Warte eine Minute und versuche es noch einmal.', aiErr: 'Die KI hat nicht geantwortet.',
    retry: 'Noch einmal', loading: 'Wird übersetzt…', chooseEx: 'Beispiel für die Karte', fromBook: 'Aus dem Buch',
    aiEx: 'KI-Beispiele', moreAi: 'Weitere KI-Beispiele', save: 'Karte speichern', saved: 'Karte gespeichert', trLabel: 'Übersetzung',
    wordLabel: 'Englisches Wort', exLoading: 'Beispiele werden gesucht…', noEx: 'Kein Beispiel', ownEx: 'Eigenes Beispiel', ownExPh: 'Schreib deinen eigenen Satz',
    ownExTr: 'Übersetzung des Beispiels (optional)', due: 'Fällig', total: 'Gesamt', review: 'Wiederholen',
    nothingDue: 'Für heute alles wiederholt', show: 'Antwort zeigen', again: 'Weiß ich nicht', good: 'Weiß ich', easy: 'Leicht',
    newCard: 'Neue Karte', search: 'Karten durchsuchen', needWord: 'Gib ein Wort und eine Übersetzung ein.',
    noCards: 'Noch keine Karten. Tippe in einem Buch auf ein Wort und wähle „Zu den Karten“, oder leg selbst eine an.',
    sessionDone: 'Fertig! Wiederholte Karten:', close: 'Schließen', uiLang: 'Sprache der App', tlLang: 'Übersetzen ins', fbSrc: '%s · Wörterbuch',
    textSize: 'Textgröße', fontL: 'Leseschrift', serif: 'Serifen', sans: 'Serifenlos',
    spacing: 'Zeilenabstand', storage: 'Wo deine Daten gespeichert sind', theme: 'Design',
    skAuto: 'Auto', skLight: 'Hell', skSepia: 'Sepia', skDark: 'Dunkel',
    hlL: 'Wörter aus meinen Karten markieren', on: 'An', off: 'Aus', voice: 'Stimme', test: 'Anhören',
    vAuto: 'Automatisch (beste verfügbare)', vClaude: 'Claude-Stimme (natürlich)',
    tipIos: 'Tipp fürs iPhone: Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Englisch → z. B. „Serena (Erweitert)“ oder „Daniel (Erweitert)“ laden und hier auswählen.',
    tipLinux: 'Die eingebauten Browserstimmen klingen unter Linux nach Roboter. Wähle „Claude-Stimme“ oder öffne die App in Chrome, dort gibt es „Google UK English“ und „Google US English“.',
    tipOther: 'Stimmen mit Natural, Enhanced, Premium oder Google im Namen klingen am besten.',
    dictL: 'Offline-Wörterbuch', dictOk: 'Installiert: %s Wörter. Nachschlagen geht sofort, kostet nichts und funktioniert offline.',
    dictNo: 'Noch nicht installiert. Vorerst übersetzt die KI die Wörter.', dictFb: 'Das Offline-Wörterbuch für diese Sprache wurde nicht geladen: Wörter kommen aus dem Ersatzwörterbuch, die genaue Übersetzung liefert der KI-Knopf.', dictLoading: 'Wörterbuch wird geladen…',
    books: 'Bücher werden nur auf diesem Gerät im Browser gespeichert.',
    cloud: 'Karten, Einstellungen und Lesefortschritt liegen in deinem Claude-Konto und werden zwischen deinen Geräten abgeglichen. Nur du siehst sie.',
    local: 'Auch die Karten liegen vorerst nur auf diesem Gerät: Der Kontospeicher ist gerade nicht erreichbar.',
    usage: 'Auf diesem Gerät belegt: %s MB', privacy: 'An die KI geht nur das Wort oder der Satz, nach dem du selbst fragst.',
    removeCard: 'Die Karte „%s“ löschen?', quotaFull: 'Der Speicher ist voll. Lösche ein altes Buch.',
    sel: 'Auswahl übersetzen', chapter: 'Kapitel', today: 'heute', inDays: 'in %s T.', noVoice: 'Keine englische Stimme gefunden.',
    saveErr: 'Speichern fehlgeschlagen. Prüfe deine Verbindung.', part: 'Teil %s von %s', notFound: 'Das sieht nicht nach einem englischen Wort aus.',
    edit: 'Karte bearbeiten', compound: '%s', moving: 'Bücher werden auf dieses Gerät verschoben…',
    pos: { n: 'Nomen', v: 'Verb', adj: 'Adj.', adv: 'Adv.', prep: 'Präp.', pron: 'Pron.', conj: 'Konj.', num: 'Num.', int: 'Interj.', art: 'Artikel', ptcl: 'Partikel', det: 'Determinativ', phr: 'Wendung', contr: 'Kurzform', abbr: 'Abk.' }, short: 'Kurzform von „%s“', lyOf: 'Adverb zu „%s“', formOf: 'andere Schreibweise oder alte Form von „%s“', nessOf: 'Nomen zu „%s“', phrasal: 'Phrasal Verb', more: 'Auch', nameQ: 'Großgeschrieben: hier wohl ein Name.'
  },
  uk: {
    all: 'Усі', weak: 'Слабо', medium: 'Середньо', strong: 'Знаю', lvlTitle: 'Орієнтовний рівень книжки (оцінка ШІ, із запасом)',
    modeL: 'Читання', pageOf: 'с. %s з %s', wordLvl: 'Складність слова (за частотою в англійській мові)',
    alignL: 'Вирівнювання', alignJ: 'По ширині', alignL2: 'По лівому краю',
    bkTitle: 'Резервна копія', bkText: 'Зберігає картки, прогрес читання, налаштування і (за бажанням) книжки в один файл на пристрій. Якщо браузер усе зітре, відновіть із цього файлу.', bkWithBooks: 'Разом із книжками', bkMake: 'Зберегти копію', bkLoad: 'Відновити з файлу', bkReady: 'Файл готовий: %s МБ', bkSaveFile: 'Зберегти файл', bkPreparing: 'Готую копію…', bkLast: 'Остання копія: %s', bkNever: 'Копій ще не було.', bkSaved: 'Копію збережено', bkBad: 'Це не файл копії Dogear.', bkAsk: 'Відновити з копії від %s? Карток: %s, книжок: %s. Наявні дані об’єднаються з копією.', bkRestore: 'Відновити', bkDone: 'Відновлено карток: %s, книжок: %s', bkNag: 'Ви давно не зберігали резервну копію.', bkGo: 'Зберегти', bkFail: 'Не вдалося зберегти файл.',
    toScroll: 'Гортати прокручуванням', toPages: 'Гортати сторінками', nowScroll: 'Режим: прокручування вниз', nowPages: 'Режим: сторінки',
    modeAuto: 'Авто', modePages: 'Лише сторінки', modeScroll: 'Лише прокручування',
    autoLenL: 'Довжина сторінки в «Авто» (екранів)',
    sh_reading: 'Читаю', sh_want: 'Буду читати', sh_done: 'Прочитано', shManage: 'Полиці', shNewPh: 'Нова полиця', shAdd: 'Додати', shMove: 'Перекласти на полицю', shNone: 'Без полиці', bookMenu: 'Книжка', shEmpty: 'На цій полиці поки порожньо.', anki: 'Експорт для Anki', ankiNone: 'Немає карток для експорту.', ankiDone: 'Вивантажено карток: %s. В Anki: Файл → Імпорт.',
    lockOpen: 'Автогортання увімкнено: потягніть далі в кінці сторінки', lockShut: 'Автогортання вимкнено',
    lib: 'Бібліотека', cards: 'Картки', settings: 'Налаштування', libTitle: 'Мої книжки',
    libSub: 'Англійські книжки з перекладом в один дотик', add: 'Додати книжку',
    emptyT: 'Полиця поки порожня', emptyD: 'Завантажте книжку англійською у форматі EPUB або TXT. Торкніться будь-якого слова, і з’явиться переклад.',
    gutenberg: 'Безкоштовні англійські книжки на Project Gutenberg',
    importing: 'Читаю книжку…', savingP: 'Зберігаю книжку: %s%', badFile: 'Не вдалося прочитати файл. Підходять EPUB без захисту (DRM), TXT і .2books.',
    noText: 'У файлі не знайшлося тексту.', added: 'Книжку додано', del: 'Видалити', cancel: 'Скасувати',
    delBook: 'Видалити книжку «%s»? Картки залишаться.', toc: 'Зміст', next: 'Далі', prev: 'Попередня частина',
    endBook: 'Кінець книжки', loadingBook: 'Відкриваю…', chunkErr: 'Не вдалося завантажити цю частину книжки.',
    trSent: 'Перекласти речення', addCard: 'До карток', inCards: 'Уже в картках', listen: 'Слухати',
    askAI: 'Уточнити в ШІ', aiLabel: 'ШІ, з урахуванням контексту', dictSrc: 'Словник', notInDict: 'Цього слова немає в словнику.',
    aiOff: 'ШІ недоступний. Відкрийте застосунок у Claude або додайте безкоштовний ключ Gemini в налаштуваннях.', badKey: 'Ключ Gemini не підійшов. Перевірте його в налаштуваннях.',
    aiL: 'ШІ для речень і прикладів', aiAuto: 'Claude', gemini: 'Gemini', gKeyPh: 'Ключ Gemini API', getKey: 'Отримати безкоштовний ключ', gNote: 'Ключ зберігається лише на цьому пристрої й надсилається лише до Google. На безкоштовному тарифі Google може використовувати запити для покращення своїх моделей. Усередині Claude працює лише ШІ Claude.', sampleCred: 'Вбудовані книжки: Торнтон Берджесс, «The Adventures of Buster Bear» (1916) і Льюїс Керролл, «Alice’s Adventures in Wonderland» (1865), тексти з Project Gutenberg, суспільне надбання.',
    aiBusy: 'Забагато запитів. Зачекайте хвилину й спробуйте знову.', aiErr: 'Не вдалося отримати відповідь ШІ.',
    retry: 'Ще раз', loading: 'Перекладаю…', chooseEx: 'Приклад для картки', fromBook: 'З книжки',
    aiEx: 'Приклади від ШІ', moreAi: 'Ще приклади від ШІ', save: 'Зберегти картку', saved: 'Картку збережено', trLabel: 'Переклад',
    wordLabel: 'Англійське слово', exLoading: 'Добираю приклади…', noEx: 'Без прикладу', ownEx: 'Свій приклад', ownExPh: 'Впишіть своє речення',
    ownExTr: 'Переклад прикладу (необов’язково)', due: 'До повторення', total: 'Усього', review: 'Повторити',
    nothingDue: 'На сьогодні все повторено', show: 'Показати переклад', again: 'Не знаю', good: 'Знаю', easy: 'Легко',
    newCard: 'Нова картка', search: 'Пошук у картках', needWord: 'Впишіть слово й переклад.',
    noCards: 'Карток поки немає. Торкніться слова в книжці й виберіть «До карток» або створіть картку самі.',
    sessionDone: 'Готово! Повторено карток:', close: 'Закрити', uiLang: 'Мова застосунку', tlLang: 'Перекладати на', fbSrc: '%s · словник',
    textSize: 'Розмір тексту', fontL: 'Шрифт для читання', serif: 'Із засічками', sans: 'Без засічок',
    spacing: 'Міжрядковий інтервал', storage: 'Де зберігаються дані', theme: 'Тема',
    skAuto: 'Авто', skLight: 'Світла', skSepia: 'Пісочна', skDark: 'Темна',
    hlL: 'Підсвічувати слова з карток', on: 'Так', off: 'Ні', voice: 'Голос озвучення', test: 'Прослухати',
    vAuto: 'Автоматично (найкращий доступний)', vClaude: 'Голос Claude (природний)',
    tipIos: 'Порада для iPhone: Параметри → Доступність → Озвучений вміст → Голоси → Англійська → завантажте, наприклад, «Serena (покращений)» або «Daniel (покращений)». Потім виберіть його тут.',
    tipLinux: 'На Linux вбудовані голоси браузера звучать як робот. Виберіть «Голос Claude» або відкрийте застосунок у Chrome: там є «Google UK English» і «Google US English».',
    tipOther: 'Найкраще звучать голоси з позначкою Natural, Enhanced, Premium або Google.',
    dictL: 'Офлайн-словник', dictOk: 'Встановлено: %s слів. Переклад слів миттєвий, безкоштовний і працює без інтернету.',
    dictNo: 'Ще не встановлено. Поки слова перекладає ШІ.', dictFb: 'Офлайн-словник для цієї мови не завантажився: слова показуються із запасного словника, а точний переклад дає кнопка «Уточнити в ШІ».', dictLoading: 'Завантажую словник…',
    books: 'Книжки зберігаються лише на цьому пристрої, у браузері.',
    cloud: 'Картки, налаштування й прогрес читання зберігаються у вашому акаунті Claude і синхронізуються між пристроями. Бачите їх лише ви.',
    local: 'Картки теж поки зберігаються лише на цьому пристрої: сховище акаунта зараз недоступне.',
    usage: 'Зайнято на пристрої: %s МБ', privacy: 'До ШІ надходить лише слово чи речення, яке ви самі попросили уточнити.',
    removeCard: 'Видалити картку «%s»?', quotaFull: 'Сховище заповнене. Видаліть стару книжку.',
    sel: 'Перекласти виділене', chapter: 'Розділ', today: 'сьогодні', inDays: 'через %s дн.', noVoice: 'Не знайшлося англійського голосу.',
    saveErr: 'Не вдалося зберегти. Перевірте інтернет.', part: 'частина %s з %s', notFound: 'Не схоже на англійське слово.',
    edit: 'Змінити картку', compound: '%s', moving: 'Переношу книжки на пристрій…',
    pos: { n: 'ім.', v: 'дієслово', adj: 'прикм.', adv: 'присл.', prep: 'прийм.', pron: 'займ.', conj: 'спол.', num: 'числ.', int: 'вигук', art: 'артикль', ptcl: 'частка', det: 'означник', phr: 'вираз', contr: 'скорочення', abbr: 'скороч.' }, short: 'скорочення від «%s»', lyOf: 'прислівник від «%s»', formOf: 'інше написання або давня форма «%s»', nessOf: 'іменник від «%s»', phrasal: 'фразове дієслово', more: 'Ще', nameQ: 'З великої літери: тут це, найімовірніше, ім’я.'
  }
};
/* ---- strings for quotes, profile, streak and achievements ---- */
const T2 = {
  ru: {
    quotes: 'Цитаты', profile: 'Профиль', addQuote: 'В цитаты', qSent: '❝ Предложение в цитаты', qSaved: 'Цитата сохранена', qHave: 'Эта цитата уже сохранена',
    noQuotes: 'Цитат пока нет. Выделите текст в книге и нажмите «В цитаты».', qSearch: 'Поиск по цитатам', qOpen: 'Открыть в книге', qTr: 'Перевести',
    qNote: 'Заметка', qNotePh: 'Ваша мысль о цитате', qDel: 'Удалить эту цитату?', qGone: 'Этой книги больше нет на устройстве.', qSave: 'Сохранить',
    streakN: 'дней подряд', streak1: 'день подряд', streak2: 'дня подряд', streakToday: 'Сегодня: %s из 3 новых слов', streakDone: 'Сегодня засчитано',
    streakHint: 'Добавляйте в карточки 3 новых слова в день, и огонёк будет гореть.', best: 'Лучшая серия: %s',
    stBooks: 'Прочитано книг', stWords: 'Выучено слов', stCards: 'Карточек', stQuotes: 'Цитат', stRev: 'Повторений',
    achTitle: 'Достижения', achGot: '%s из %s', achNew: 'Новое достижение!', achMany: 'Новых достижений: %s', achOk: 'Класс!', achAt: 'Получено %s',
    secret: '???', secretD: 'Секретное достижение. Как его получить, узнаете сами.',
    cat_books: 'Книги', cat_words: 'Слова', cat_streak: 'Серия', cat_quotes: 'Цитаты', cat_misc: 'Разное',
    d_books: 'Книг на полке «Прочитано»: %s', d_words: 'Выученных (зелёных) слов: %s', d_streak: 'Дней подряд: %s', d_quotes: 'Сохранённых цитат: %s',
    d_card1: 'Сделать первую карточку', d_rev: 'Повторить карточки %s раз', d_owl: 'Читать после полуночи', d_lark: 'Читать до 7 утра',
    d_binge: 'Прочитать 50 страниц за один день', d_brain: 'Дочитать книгу уровня C1 или C2', d_own: 'Загрузить свою книгу',
    d_backup: 'Сохранить резервную копию', d_ai: 'Спросить ИИ 50 раз', d_fish: 'Посмотреть одно и то же слово 5 раз',
    d_prod: 'Вернуться после перерыва в 14 дней', d_dog: 'Нажать на слово «dog» в книге',
    toDone: 'На полку «Прочитано»', movedDone: 'Книга на полке «Прочитано»'
  },
  uk: {
    quotes: 'Цитати', profile: 'Профіль', addQuote: 'До цитат', qSent: '❝ Речення до цитат', qSaved: 'Цитату збережено', qHave: 'Цю цитату вже збережено',
    noQuotes: 'Цитат поки немає. Виділіть текст у книжці й натисніть «До цитат».', qSearch: 'Пошук у цитатах', qOpen: 'Відкрити в книжці', qTr: 'Перекласти',
    qNote: 'Нотатка', qNotePh: 'Ваша думка про цитату', qDel: 'Видалити цю цитату?', qGone: 'Цієї книжки більше немає на пристрої.', qSave: 'Зберегти',
    streakN: 'днів поспіль', streak1: 'день поспіль', streak2: 'дні поспіль', streakToday: 'Сьогодні: %s із 3 нових слів', streakDone: 'Сьогодні зараховано',
    streakHint: 'Додавайте до карток 3 нові слова на день, і вогник горітиме.', best: 'Найкраща серія: %s',
    stBooks: 'Прочитано книжок', stWords: 'Вивчено слів', stCards: 'Карток', stQuotes: 'Цитат', stRev: 'Повторень',
    achTitle: 'Досягнення', achGot: '%s із %s', achNew: 'Нове досягнення!', achMany: 'Нових досягнень: %s', achOk: 'Клас!', achAt: 'Отримано %s',
    secret: '???', secretD: 'Секретне досягнення. Як його отримати, дізнаєтеся самі.',
    cat_books: 'Книжки', cat_words: 'Слова', cat_streak: 'Серія', cat_quotes: 'Цитати', cat_misc: 'Різне',
    d_books: 'Книжок на полиці «Прочитано»: %s', d_words: 'Вивчених (зелених) слів: %s', d_streak: 'Днів поспіль: %s', d_quotes: 'Збережених цитат: %s',
    d_card1: 'Зробити першу картку', d_rev: 'Повторити картки %s разів', d_owl: 'Читати після опівночі', d_lark: 'Читати до 7 ранку',
    d_binge: 'Прочитати 50 сторінок за один день', d_brain: 'Дочитати книжку рівня C1 або C2', d_own: 'Завантажити свою книжку',
    d_backup: 'Зберегти резервну копію', d_ai: 'Запитати ШІ 50 разів', d_fish: 'Подивитися те саме слово 5 разів',
    d_prod: 'Повернутися після перерви у 14 днів', d_dog: 'Натиснути на слово «dog» у книжці',
    toDone: 'На полицю «Прочитано»', movedDone: 'Книжка на полиці «Прочитано»'
  },
  en: {
    quotes: 'Quotes', profile: 'Profile', addQuote: 'Save quote', qSent: '❝ Save sentence as quote', qSaved: 'Quote saved', qHave: 'This quote is already saved',
    noQuotes: 'No quotes yet. Select text in a book and tap “Save quote”.', qSearch: 'Search quotes', qOpen: 'Open in book', qTr: 'Translate',
    qNote: 'Note', qNotePh: 'Your thought about the quote', qDel: 'Delete this quote?', qGone: 'This book is no longer on this device.', qSave: 'Save',
    streakN: 'day streak', streak1: 'day streak', streak2: 'day streak', streakToday: 'Today: %s of 3 new words', streakDone: 'Today counts',
    streakHint: 'Add 3 new words to your cards each day to keep the flame alive.', best: 'Best streak: %s',
    stBooks: 'Books read', stWords: 'Words learned', stCards: 'Cards', stQuotes: 'Quotes', stRev: 'Reviews',
    achTitle: 'Achievements', achGot: '%s of %s', achNew: 'New achievement!', achMany: 'New achievements: %s', achOk: 'Nice!', achAt: 'Unlocked %s',
    secret: '???', secretD: 'A secret achievement. Find out how to get it yourself.',
    cat_books: 'Books', cat_words: 'Words', cat_streak: 'Streak', cat_quotes: 'Quotes', cat_misc: 'Other',
    d_books: 'Books on the “Finished” shelf: %s', d_words: 'Words learned (green): %s', d_streak: 'Days in a row: %s', d_quotes: 'Quotes saved: %s',
    d_card1: 'Make your first card', d_rev: 'Review cards %s times', d_owl: 'Read after midnight', d_lark: 'Read before 7 am',
    d_binge: 'Read 50 pages in one day', d_brain: 'Finish a C1 or C2 book', d_own: 'Upload your own book',
    d_backup: 'Save a backup', d_ai: 'Ask the AI 50 times', d_fish: 'Look up the same word 5 times',
    d_prod: 'Come back after a 14-day break', d_dog: 'Tap the word “dog” in a book',
    toDone: 'Move to “Finished”', movedDone: 'The book is on the “Finished” shelf'
  },
  de: {
    quotes: 'Zitate', profile: 'Profil', addQuote: 'Als Zitat', qSent: '❝ Satz als Zitat speichern', qSaved: 'Zitat gespeichert', qHave: 'Dieses Zitat ist schon gespeichert',
    noQuotes: 'Noch keine Zitate. Markiere Text in einem Buch und tippe auf „Als Zitat“.', qSearch: 'Zitate durchsuchen', qOpen: 'Im Buch öffnen', qTr: 'Übersetzen',
    qNote: 'Notiz', qNotePh: 'Dein Gedanke zum Zitat', qDel: 'Dieses Zitat löschen?', qGone: 'Dieses Buch ist nicht mehr auf dem Gerät.', qSave: 'Speichern',
    streakN: 'Tage in Folge', streak1: 'Tag in Folge', streak2: 'Tage in Folge', streakToday: 'Heute: %s von 3 neuen Wörtern', streakDone: 'Heute geschafft',
    streakHint: 'Leg jeden Tag 3 neue Wörter als Karten an, dann brennt die Flamme weiter.', best: 'Beste Serie: %s',
    stBooks: 'Gelesene Bücher', stWords: 'Gelernte Wörter', stCards: 'Karten', stQuotes: 'Zitate', stRev: 'Wiederholungen',
    achTitle: 'Erfolge', achGot: '%s von %s', achNew: 'Neuer Erfolg!', achMany: 'Neue Erfolge: %s', achOk: 'Stark!', achAt: 'Erhalten am %s',
    secret: '???', secretD: 'Ein geheimer Erfolg. Wie man ihn bekommt, findest du selbst heraus.',
    cat_books: 'Bücher', cat_words: 'Wörter', cat_streak: 'Serie', cat_quotes: 'Zitate', cat_misc: 'Sonstiges',
    d_books: 'Bücher im Regal „Gelesen“: %s', d_words: 'Gelernte (grüne) Wörter: %s', d_streak: 'Tage in Folge: %s', d_quotes: 'Gespeicherte Zitate: %s',
    d_card1: 'Die erste Karte anlegen', d_rev: 'Karten %s-mal wiederholen', d_owl: 'Nach Mitternacht lesen', d_lark: 'Vor 7 Uhr lesen',
    d_binge: '50 Seiten an einem Tag lesen', d_brain: 'Ein Buch auf C1 oder C2 zu Ende lesen', d_own: 'Ein eigenes Buch hochladen',
    d_backup: 'Eine Sicherung speichern', d_ai: 'Die KI 50-mal fragen', d_fish: 'Dasselbe Wort 5-mal nachschlagen',
    d_prod: 'Nach 14 Tagen Pause zurückkommen', d_dog: 'Im Buch auf das Wort „dog“ tippen',
    toDone: 'Ins Regal „Gelesen“', movedDone: 'Das Buch steht im Regal „Gelesen“'
  }
};
const DEF_SHELVES0 = [{ id: 'reading', name: '' }, { id: 'want', name: '' }, { id: 'done', name: '' }];
const NAV = (navigator.language || 'en').slice(0, 2).toLowerCase();
let S = { spread: false, foot: 'pages', bookPct: true, quietSeen: false, peek: true, lang: ['de', 'uk', 'ru'].includes(NAV) ? NAV : 'en', tl: ['uk', 'ru'].includes(NAV) ? NAV : 'de', size: 20, font: 'serif', lh: 1.35, mx: 22, pi: 1.5, ps: 0.4, arrows: true, skin: 'sepia', hl: true, voice: '', aiP: 'auto', gModel: 'gemini-3.5-flash-lite', pages: true, mode: 'auto', autoLen: 3, autoTurn: false, shelves: DEF_SHELVES0, rf: 'literata', just: true, dense: 0, st: {}, ach: {}, hard: false, par: 'off', say: true, wide: false, goals: [{ t: 'min', n: 10 }], src: [], biView: 'par' };
/* plural forms in a string: {one|few|many} in ru/uk, {one|other} in en/de, chosen by the first number given */
function pick(n, f) {
  n = Math.abs(+n) || 0;
  if (f.length < 3) return n === 1 ? f[0] : f[1] ?? f[0];
  const a = n % 10, b = n % 100;
  return a === 1 && b !== 11 ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2];
}
const t = (k, ...a) => {
  let s = (T[S.lang] || T.en)[k] ?? T.en[k] ?? k;
  const n = a.find(x => typeof x === 'number' || /^\d+$/.test(x));
  if (n !== undefined) s = s.replace(/\{([^{}]*\|[^{}]*)\}/g, (_, f) => pick(n, f.split('|')));
  a.forEach(x => { s = s.replace('%s', x); });
  return s;
};
/* for Ukrainian the name carries a style note: models otherwise slip into Russian-like wording */
const LNAME = () => ({ de: 'German', ru: 'Russian', uk: 'Ukrainian (modern standard Ukrainian as a native speaker writes it, with no Russianisms or surzhyk)',
  /* Persian: the written standard of Iran, in Persian script, with the zero-width non-joiner where the spelling needs it */
  fa: 'Persian (Farsi: the modern written standard of Iran, in Persian script, not transliterated, with the zero-width non-joiner where standard spelling needs it, as in می‌خواهم and کتاب‌ها; neutral written style, not colloquial Tehrani)',
  ka: 'Georgian (modern standard literary Georgian in the Mkhedruli script, not transliterated)' })[S.tl] || 'German';
const TLNAME = { de: 'Deutsch', uk: 'Українська', ru: 'Русский', fa: 'فارسی', ka: 'ქართული' };

export function init() {
for (const l of Object.keys(T2)) Object.assign(T[l], T2[l]);
/* the first line in Settings */
Object.assign(T.en, { safeLine: 'A protected reader for learning languages: your books, cards and progress stay private — no sign-up, no ads, no tracking. Only what you ask to translate goes to a translation service.' });
Object.assign(T.de, { safeLine: 'Ein geschützter Reader zum Sprachenlernen: Bücher, Karten und Fortschritt bleiben privat – ohne Anmeldung, Werbung und Tracking. Zum Übersetzungsdienst geht nur, was du selbst übersetzen lässt.' });
Object.assign(T.uk, { safeLine: 'Захищена читалка для вивчення мов: книжки, картки й прогрес залишаються лише вашими — без реєстрації, реклами й стеження. До сервісу перекладу йде лише те, що ви самі попросили перекласти.' });
Object.assign(T.ru, { safeLine: 'Защищённая читалка для изучения языков: книги, карточки и прогресс остаются только вашими — без регистрации, рекламы и слежки. В сервис перевода уходит лишь то, что вы сами попросили перевести.' });
/* fair reading credit (readcredit.js) */
Object.assign(T.en, { doneNotYet: 'The book is on the “Finished” shelf. It will count for achievements once at least %s% of it has been read.' });
Object.assign(T.de, { doneNotYet: 'Das Buch steht im Regal „Gelesen“. Für Erfolge zählt es, sobald mindestens %s% davon gelesen sind.' });
Object.assign(T.uk, { doneNotYet: 'Книжка на полиці «Прочитано». До досягнень вона піде, коли буде прочитано хоча б %s%.' });
Object.assign(T.ru, { doneNotYet: 'Книга на полке «Прочитано». В достижения она пойдёт, когда будет прочитано хотя бы %s%.' });
/* go to page (gotopage.js) */
Object.assign(T.en, { goT: 'Go to page', goBtn: 'Go', goBad: 'Enter a number from 1 to %s', goBack: '↩ Back to p. %s', goHint: 'A jump does not count as reading.' });
Object.assign(T.de, { goT: 'Zu Seite springen', goBtn: 'Springen', goBad: 'Gib eine Zahl von 1 bis %s ein', goBack: '↩ Zurück zu S. %s', goHint: 'Ein Sprung zählt nicht als Lesen.' });
Object.assign(T.uk, { goT: 'Перейти на сторінку', goBtn: 'Перейти', goBad: 'Введіть число від 1 до %s', goBack: '↩ Повернутися на с. %s', goHint: 'Перехід не зараховується як прочитане.' });
Object.assign(T.ru, { goT: 'Перейти на страницу', goBtn: 'Перейти', goBad: 'Введите число от 1 до %s', goBack: '↩ Вернуться на с. %s', goHint: 'Переход не засчитывается как прочтение.' });
/* text settings: sample and reset */
Object.assign(T.en, { tyPrev: 'Preview', tyReset: 'Reset to defaults', tyResetDone: 'Text settings are back to the defaults' });
Object.assign(T.de, { tyPrev: 'Vorschau', tyReset: 'Auf Standard zurücksetzen', tyResetDone: 'Texteinstellungen zurückgesetzt' });
Object.assign(T.uk, { tyPrev: 'Попередній перегляд', tyReset: 'Скинути до типових', tyResetDone: 'Налаштування тексту скинуто до типових' });
Object.assign(T.ru, { tyPrev: 'Как будет выглядеть', tyReset: 'Сбросить по умолчанию', tyResetDone: 'Настройки текста сброшены' });
/* editing a book */
Object.assign(T.en, { bkEdit: 'Edit book', bkTitleL: 'Title', bkAuthorL: 'Author', bkCoverL: 'Cover', bkCoverImg: '＋ Your own picture', bkCoverDel: 'Remove picture', bkCoverBad: 'That does not look like a picture (JPG, PNG, WebP or GIF up to 10 MB).', bkSavedEd: 'Saved' });
Object.assign(T.de, { bkEdit: 'Buch bearbeiten', bkTitleL: 'Titel', bkAuthorL: 'Autor', bkCoverL: 'Umschlag', bkCoverImg: '＋ Eigenes Bild', bkCoverDel: 'Bild entfernen', bkCoverBad: 'Das sieht nicht nach einem Bild aus (JPG, PNG, WebP oder GIF bis 10 MB).', bkSavedEd: 'Gespeichert' });
Object.assign(T.uk, { bkEdit: 'Змінити книжку', bkTitleL: 'Назва', bkAuthorL: 'Автор', bkCoverL: 'Обкладинка', bkCoverImg: '＋ Своє зображення', bkCoverDel: 'Прибрати зображення', bkCoverBad: 'Це не схоже на зображення (підходять JPG, PNG, WebP або GIF до 10 МБ).', bkSavedEd: 'Збережено' });
Object.assign(T.ru, { bkEdit: 'Изменить книгу', bkTitleL: 'Название', bkAuthorL: 'Автор', bkCoverL: 'Обложка', bkCoverImg: '＋ Своя картинка', bkCoverDel: 'Убрать картинку', bkCoverBad: 'Это не похоже на картинку (подходят JPG, PNG, WebP или GIF до 10 МБ).', bkSavedEd: 'Сохранено' });
/* .2books: bilingual books */
Object.assign(T.en, { biL: 'Book translation %s', biPar: 'Side by side', biOff: 'Original only', tbSkipped: '%s of %s pages could not be read and were left out.', tbOld: 'This browser cannot unpack .2books pages. Update it (Safari 16.4+, Chrome 80+).' });
Object.assign(T.de, { biL: 'Übersetzung des Buchs %s', biPar: 'Parallel', biOff: 'Nur Original', tbSkipped: '%s von %s Seiten ließen sich nicht lesen und fehlen.', tbOld: 'Dieser Browser kann .2books-Seiten nicht entpacken. Bitte aktualisieren (Safari 16.4+, Chrome 80+).' });
Object.assign(T.uk, { biL: 'Переклад книжки %s', biPar: 'Паралельно', biOff: 'Лише оригінал', tbSkipped: '%s з %s сторінок не вдалося прочитати, їх пропущено.', tbOld: 'Цей браузер не вміє розпаковувати сторінки .2books. Оновіть його (Safari 16.4+, Chrome 80+).' });
Object.assign(T.ru, { biL: 'Перевод книги %s', biPar: 'Параллельно', biOff: 'Только оригинал', tbSkipped: 'Не получилось прочитать %s из %s страниц, они пропущены.', tbOld: 'Этот браузер не умеет распаковывать страницы .2books. Обновите его (Safari 16.4+, Chrome 80+).' });
/* short label for the bottom bar: the full word does not fit on a phone */
Object.assign(T.en, { navSet: 'Settings' }); Object.assign(T.de, { navSet: 'Optionen' }); Object.assign(T.uk, { navSet: 'Параметри' }); Object.assign(T.ru, { navSet: 'Настройки' });
}

export function __set_S(v) { return (S = v); }

export { T, T2, DEF_SHELVES0, NAV, S, t, LNAME, TLNAME };
