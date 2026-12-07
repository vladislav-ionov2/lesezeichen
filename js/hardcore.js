/* Dogear · hardcore.js — more achievements, hardcore mode and the lock screen */
import { $, $$, h } from './util.js?v=28';
import { S, T, t } from './strings.js?v=28';
import { closeSheet, conceal, reveal, saveSettings } from './ui.js?v=28';
import { INK, PICS, picSvg } from './backup.js?v=28';
import { ACH, ST, achName, achReady, checkAch, dayKey, plural, shiftDay, streakInfo } from './achievements.js?v=28';
import { FLAGS } from './stats.js?v=28';
import { chJudge } from './goals.js?v=28';

/* ============ more word and streak achievements; hardcore mode ============ */
const T4 = {
  ru: { hardL: 'Режим', peace: 'Мирный', hard: 'Хардкор', hardTip: 'Иногда жизнь подкидывает неприятности. Хардкор — для тех, кто не боится последствий. Выбирай с умом.',
    lockT3: 'Серия ждала тебя каждый день. Теперь подожди и ты.', lockT7: 'Ушёл, когда было трудно, а вернулся к готовому? Так не работает.', lockLeft: 'Откроется через', lockLost: 'Потерянная серия: %s',
    d_bet3: 'Бросить серию из 3–6 дней в режиме хардкор', d_bet7: 'Бросить серию из 7+ дней в режиме хардкор', cat_evil: 'Позор' },
  uk: { hardL: 'Режим', peace: 'Мирний', hard: 'Хардкор', hardTip: 'Іноді життя підкидає неприємності. Хардкор — для тих, хто не боїться наслідків. Обирай з розумом.',
    lockT3: 'Серія чекала на тебе щодня. Тепер почекай і ти.', lockT7: 'Пішов, коли було важко, а повернувся на все готове? Так не працює.', lockLeft: 'Відкриється через', lockLost: 'Втрачена серія: %s',
    d_bet3: 'Кинути серію з 3–6 днів у режимі хардкор', d_bet7: 'Кинути серію з 7+ днів у режимі хардкор', cat_evil: 'Ганьба' },
  en: { hardL: 'Mode', peace: 'Peaceful', hard: 'Hardcore', hardTip: 'Sometimes life throws trouble your way. Hardcore is for those who don’t fear the consequences. Choose wisely.',
    lockT3: 'Your streak waited for you every day. Now it is your turn to wait.', lockT7: 'You left when it got hard and came back for the glory? It doesn’t work like that.', lockLeft: 'Opens in', lockLost: 'Lost streak: %s',
    d_bet3: 'Drop a 3–6 day streak in hardcore mode', d_bet7: 'Drop a streak of 7+ days in hardcore mode', cat_evil: 'Hall of Shame' },
  de: { hardL: 'Modus', peace: 'Friedlich', hard: 'Hardcore', hardTip: 'Manchmal hält das Leben böse Überraschungen bereit. Hardcore ist für alle, die keine Konsequenzen fürchten. Wähle weise.',
    lockT3: 'Deine Serie hat jeden Tag auf dich gewartet. Jetzt wartest du.', lockT7: 'Abgehauen, als es schwer wurde, und jetzt zum Feiern zurück? So läuft das nicht.', lockLeft: 'Öffnet sich in', lockLost: 'Verlorene Serie: %s',
    d_bet3: 'Im Hardcore-Modus eine Serie von 3–6 Tagen verlieren', d_bet7: 'Im Hardcore-Modus eine Serie ab 7 Tagen verlieren', cat_evil: 'Schandecke' }
};
const T5 = {
  ru: { parL: 'Параллельный перевод', parTip: 'Под каждым абзацем появляется его перевод, как в книгах-билингвах. Переводит ИИ по мере чтения, готовые главы сохраняются.', parWait: 'Перевожу главу…', onlineSrc: 'Онлайн-перевод (MyMemory)', alone: 'Отдельно', privacy2: 'Если слова нет в офлайн-словаре, а ИИ не подключён, слово отправляется в бесплатный сервис перевода MyMemory.' },
  uk: { parL: 'Паралельний переклад', parTip: 'Під кожним абзацом з’являється його переклад, як у книжках-білінгвах. Перекладає ШІ під час читання, готові розділи зберігаються.', parWait: 'Перекладаю розділ…', onlineSrc: 'Онлайн-переклад (MyMemory)', alone: 'Окремо', privacy2: 'Якщо слова немає в офлайн-словнику, а ШІ не підключено, слово надсилається до безкоштовного сервісу перекладу MyMemory.' },
  en: { parL: 'Parallel translation', parTip: 'A translation appears under every paragraph, like a bilingual book. The AI translates as you read, and finished chapters are saved.', parWait: 'Translating the chapter…', onlineSrc: 'Online translation (MyMemory)', alone: 'On its own', privacy2: 'If a word is not in the offline dictionary and no AI is connected, the word is sent to the free MyMemory translation service.' },
  de: { parL: 'Paralleltext', parTip: 'Unter jedem Absatz erscheint seine Übersetzung, wie in einem zweisprachigen Buch. Die KI übersetzt beim Lesen, fertige Kapitel werden gespeichert.', parWait: 'Kapitel wird übersetzt…', onlineSrc: 'Online-Übersetzung (MyMemory)', alone: 'Einzeln', privacy2: 'Steht ein Wort nicht im Offline-Wörterbuch und ist keine KI verbunden, wird es an den kostenlosen Übersetzungsdienst MyMemory geschickt.' }
};
const T6 = {
  ru: { parTop: 'Сверху', parPara: 'Под абзацами', parHint: 'Нажмите на слово — здесь появится перевод всего предложения', arrowsL: 'Стрелки для перелистывания', mxL: 'Отступ по краям', piL: 'Отступ начала абзаца', psL: 'Отступ между абзацами', lhL: 'Межстрочный интервал' },
  uk: { parTop: 'Згори', parPara: 'Під абзацами', parHint: 'Натисніть на слово — тут з’явиться переклад усього речення', arrowsL: 'Стрілки для гортання', mxL: 'Відступ по краях', piL: 'Відступ початку абзацу', psL: 'Відступ між абзацами', lhL: 'Міжрядковий інтервал' },
  en: { parTop: 'On top', parPara: 'Under paragraphs', parHint: 'Tap a word and the translation of the whole sentence appears here', arrowsL: 'Page-turn arrows', mxL: 'Side margins', piL: 'Paragraph indent', psL: 'Space between paragraphs', lhL: 'Line spacing' },
  de: { parTop: 'Oben', parPara: 'Unter den Absätzen', parHint: 'Tippe auf ein Wort, dann erscheint hier die Übersetzung des ganzen Satzes', arrowsL: 'Pfeile zum Umblättern', mxL: 'Seitenränder', piL: 'Einzug am Absatzanfang', psL: 'Abstand zwischen Absätzen', lhL: 'Zeilenabstand' }
};
const T7 = {
  ru: { sayL: 'Озвучивать слово при нажатии', wideL: 'Расширить', wideTip: 'Для больших экранов: одна страница на всю ширину окна.', spreadL: 'Разворот (две страницы)' },
  uk: { sayL: 'Озвучувати слово під час натискання', wideL: 'Розширити', wideTip: 'Для великих екранів: одна сторінка на всю ширину вікна.', spreadL: 'Розворот (дві сторінки)' },
  en: { sayL: 'Say the word when tapped', wideL: 'Widen', wideTip: 'For big screens: one page across the whole window.', spreadL: 'Spread (two pages)' },
  de: { sayL: 'Wort beim Antippen vorlesen', wideL: 'Verbreitern', wideTip: 'Für große Bildschirme: eine Seite über die ganze Fensterbreite.', spreadL: 'Doppelseite (zwei Seiten)' }
};
const T8 = {
  ru: { etyB: 'Этимология', gramB: 'Грамматика в предложении', fontAdd: '＋ Загрузить свой шрифт', fontAddTip: 'Файл .ttf, .otf, .woff или .woff2. Шрифт хранится только на этом устройстве.', fontBad: 'Этот файл не похож на шрифт.', fontDel: 'Убрать свой шрифт', fontOk: 'Шрифт «%s» установлен' },
  uk: { etyB: 'Етимологія', gramB: 'Граматика в реченні', fontAdd: '＋ Завантажити свій шрифт', fontAddTip: 'Файл .ttf, .otf, .woff або .woff2. Шрифт зберігається лише на цьому пристрої.', fontBad: 'Цей файл не схожий на шрифт.', fontDel: 'Прибрати свій шрифт', fontOk: 'Шрифт «%s» встановлено' },
  en: { etyB: 'Etymology', gramB: 'Grammar in this sentence', fontAdd: '＋ Upload your own font', fontAddTip: 'A .ttf, .otf, .woff or .woff2 file. The font stays on this device only.', fontBad: 'This file does not look like a font.', fontDel: 'Remove your font', fontOk: 'Font “%s” installed' },
  de: { etyB: 'Etymologie', gramB: 'Grammatik im Satz', fontAdd: '＋ Eigene Schrift hochladen', fontAddTip: 'Eine .ttf-, .otf-, .woff- oder .woff2-Datei. Die Schrift bleibt nur auf diesem Gerät.', fontBad: 'Diese Datei sieht nicht nach einer Schrift aus.', fontDel: 'Eigene Schrift entfernen', fontOk: 'Schrift „%s“ installiert' }
};

const box64 = (txt, fill, col) => `<rect x="8" y="12" width="48" height="44" rx="6" fill="#fff" stroke="${INK}" stroke-width="2.5"/><rect x="8" y="12" width="48" height="12" rx="6" fill="${fill}" stroke="${INK}" stroke-width="2.5"/><path d="M20 8v8M44 8v8" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><text x="32" y="48" font-size="${txt.length > 2 ? 17 : 20}" font-weight="800" font-family="sans-serif" text-anchor="middle" fill="${col}">${txt}</text>`;
let lockTick = 0;
function checkLock() {
  chJudge();
  const st = ST(), today = dayKey(), si = streakInfo();
  /* the last day that counted, before today */
  let d = shiftDay(today, -1), guard = 0;
  while (!si.ok(d) && guard++ < 400) d = shiftDay(d, -1);
  if (guard < 400 && d !== shiftDay(today, -1) && st.punished !== d) {
    let len = 0, k = d; while (si.ok(k) && len < 999) { len++; k = shiftDay(k, -1); }
    st.punished = d;                          // each lost streak is judged once
    if (len >= 3 && S.hard) {
      const big = len >= 7;
      st.lock = { until: Date.now() + (big ? 12 * 36e5 : 30 * 6e4), big, len };
      st[big ? 'bet7' : 'bet3'] = 1;
    }
    saveSettings();
  }
  showLock();
}
function showLock() {
  const L = ST().lock, box = $('#lockScr');
  if (!L || L.until <= Date.now()) { clearInterval(lockTick); if (!box.hidden) { conceal(box, 400); checkAch(); } return; }
  const a = ACH.find(x => x.id === (L.big ? 'bet7' : 'bet3'));
  const pic = h('div', { class: 'lockpic' }); pic.innerHTML = picSvg(a.pic);
  if (L.ch) {
    const clock2 = h('b', { class: 'lockclock' });
    const draw2 = () => { const s2 = Math.max(0, Math.ceil((L.until - Date.now()) / 1000)); clock2.textContent = `${Math.floor(s2 / 60)}:${String(s2 % 60).padStart(2, '0')}`; if (s2 <= 0) showLock(); };
    box.replaceChildren(h('div', { class: 'lockin' }, [pic, h('p', { class: 'lockach', text: t('chT') }), h('h2', { text: t('chFail') }), h('p', { class: 'lockleft', text: t('lockLeft') }), clock2]));
    draw2(); clearInterval(lockTick); lockTick = setInterval(draw2, 1000);
    if (box.hidden) { reveal(box, 'enter'); closeSheet(); }
    return;
  }
  const clock = h('b', { class: 'lockclock' });
  const draw = () => {
    const s = Math.max(0, Math.ceil((L.until - Date.now()) / 1000));
    clock.textContent = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((x, i) => i ? String(x).padStart(2, '0') : String(x)).join(':');
    if (s <= 0) showLock();
  };
  box.replaceChildren(h('div', { class: 'lockin' }, [pic, h('p', { class: 'lockach', text: achName(a) }), h('h2', { text: t(L.big ? 'lockT7' : 'lockT3') }),
    h('p', { class: 'locklost', text: t('lockLost', `${L.len} ${plural(L.len)}`) }), h('p', { class: 'lockleft', text: t('lockLeft') }), clock]));
  draw(); clearInterval(lockTick); lockTick = setInterval(draw, 1000);
  if (box.hidden) { reveal(box, 'enter'); closeSheet(); }
}

export function init() {
for (const l of Object.keys(T4)) Object.assign(T[l], T4[l]);
for (const l of Object.keys(T5)) Object.assign(T[l], T5[l]);
for (const l of Object.keys(T6)) Object.assign(T[l], T6[l]);
for (const l of Object.keys(T7)) Object.assign(T[l], T7[l]);
for (const l of Object.keys(T8)) Object.assign(T[l], T8[l]);
Object.assign(PICS, {
  w10: `<rect x="24" y="14" width="16" height="42" fill="#d9a066" stroke="${INK}" stroke-width="2.5"/><path d="M22 14l10-10 10 10z" fill="#8a5a2b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="24" r="6" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M32 24v-4M32 24h3" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><path d="M28 34h8M28 40h8M28 46h8" stroke="${INK}" stroke-width="2"/><path d="M6 56h52" stroke="${INK}" stroke-width="2.5"/><path d="M10 56v-8h10v8M44 56v-6h10v6" fill="#c0392b" stroke="${INK}" stroke-width="2"/>`,
  w50: `<path d="M6 10h28a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H18l-6 6v-6H6a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3z" fill="#fff" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M58 28H30a3 3 0 0 0-3 3v14a3 3 0 0 0 3 3h16l6 6v-6h6a3 3 0 0 0 3-3V31a3 3 0 0 0-3-3z" fill="#ffe14d" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><text x="19" y="25" font-size="13" font-weight="800" font-family="sans-serif" text-anchor="middle" fill="#e0592e">?!</text><text x="44" y="43" font-size="13" font-weight="800" font-family="sans-serif" text-anchor="middle" fill="#2f6fd6">ok</text>`,
  w250: `<rect x="18" y="4" width="28" height="56" rx="6" fill="#33363d" stroke="${INK}" stroke-width="2.5"/><rect x="22" y="10" width="20" height="40" rx="2" fill="#dfeffc"/><text x="32" y="25" font-size="9" font-weight="800" font-family="sans-serif" text-anchor="middle" fill="#2f6fd6">EN</text><path d="M28 30l4 4 4-4" stroke="#e0592e" stroke-width="2.5" fill="none" stroke-linecap="round"/><text x="32" y="45" font-size="9" font-weight="800" font-family="sans-serif" text-anchor="middle" fill="#1d8a57">RU</text>`,
  w500: `<circle cx="20" cy="22" r="12" fill="#2f6fd6" stroke="${INK}" stroke-width="2.2"/><circle cx="44" cy="22" r="12" fill="#e0592e" stroke="${INK}" stroke-width="2.2"/><circle cx="32" cy="42" r="12" fill="#ffe14d" stroke="${INK}" stroke-width="2.2"/><text x="20" y="26" font-size="10" font-weight="800" font-family="sans-serif" text-anchor="middle" fill="#fff">Hi</text><text x="44" y="26" font-size="9" font-weight="800" font-family="sans-serif" text-anchor="middle" fill="#fff">Hallo</text><text x="32" y="46" font-size="9" font-weight="800" font-family="sans-serif" text-anchor="middle" fill="${INK}">Привіт</text>`,
  w2500: `<rect x="12" y="8" width="40" height="50" rx="4" fill="#1d4f91" stroke="${INK}" stroke-width="2.5"/><path d="M12 50h40v8H16a4 4 0 0 1-4-4z" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M16 53h32" stroke="#ccc" stroke-width="1.5"/><text x="32" y="34" font-size="15" font-weight="800" font-family="Georgia,serif" text-anchor="middle" fill="#ffe14d">A–Z</text><path d="M20 14h24" stroke="#ffe14d" stroke-width="2"/>`,
  w10000: `<path d="M14 14h30v40H14z" fill="#f4ead3" stroke="${INK}" stroke-width="2.5"/><path d="M19 24h18M19 30h20M19 36h14" stroke="#9b8d6e" stroke-width="2" stroke-linecap="round"/><path d="M54 6q-14 6-20 34l3 1q8-20 17-35z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M36 38l-3 8" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/><circle cx="20" cy="48" r="4" fill="#c0392b"/>`,
  s14: box64('14', '#2f6fd6', '#2f6fd6'),
  s50: `<path d="M32 4c2 8 12 12 12 24a12 12 0 0 1-24 0c0-6 4-10 6-12 0 4 2 6 4 6 0-6-2-12 2-18z" fill="#ff8a2b" stroke="${INK}" stroke-width="2.2"/><path d="M32 40v10a6 6 0 0 0 12 0v-3" stroke="#6b7280" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M44 47l-3 3" stroke="#6b7280" stroke-width="3.5" stroke-linecap="round"/>`,
  s100: `<circle cx="32" cy="30" r="22" fill="#e8b923" stroke="${INK}" stroke-width="2.5"/><circle cx="32" cy="30" r="16" fill="none" stroke="#fff4cf" stroke-width="2"/><text x="32" y="36" font-size="16" font-weight="800" font-family="sans-serif" text-anchor="middle" fill="${INK}">100</text><path d="M20 48l-6 12 8-3 4 6 4-11M44 48l6 12-8-3-4 6-4-11" fill="#c0392b" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`,
  s365: box64('365', '#1d8a57', '#1d8a57'),
  s999: `<path d="M10 30l8-14 7 10 7-16 7 16 7-10 8 14z" fill="#e8b923" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><rect x="10" y="30" width="44" height="8" fill="#e8b923" stroke="${INK}" stroke-width="2.5"/><circle cx="32" cy="22" r="3" fill="#c0392b"/><path d="M18 40q14 26 28 0" fill="#2b2b33" stroke="${INK}" stroke-width="2.5"/><circle cx="26" cy="46" r="3" fill="#e2452b"/><circle cx="38" cy="46" r="3" fill="#e2452b"/>`,
  bet3: `<path d="M32 22c1 5 8 8 8 16a8 8 0 0 1-16 0c0-4 3-7 4-8 0 3 1 4 3 4 0-4-1-8 1-12z" fill="#6b7280" stroke="${INK}" stroke-width="2.2"/><path d="M30 18q-6-5 0-9t0-8M36 16q5-4 0-8" stroke="#9aa3ad" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M18 56h28" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><text x="50" y="30" font-size="14" font-weight="800" font-family="sans-serif" fill="#c0392b">?</text>`,
  bet7: `<path d="M32 10c2 8 12 12 12 24a12 12 0 0 1-24 0c0-6 4-10 6-12 0 4 2 6 4 6 0-6-2-12 2-18z" fill="#4b5563" stroke="${INK}" stroke-width="2.2"/><path d="M33 14l-4 12 6 4-5 10 3 8" stroke="#e2452b" stroke-width="2.5" fill="none" stroke-linejoin="round"/><rect x="8" y="44" width="48" height="14" rx="3" fill="#c0392b" stroke="${INK}" stroke-width="2.2"/><path d="M12 51h40" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/>`
});
ACH.push(
  { id: 'w10', cat: 'words', goal: 10, pic: 'w10', name: ['London is the capital of Great Britain', 'London is the capital of Great Britain', 'My Name Is Jeff', 'Ich bin ein Berliner'] },
  { id: 'w50', cat: 'words', goal: 50, pic: 'w50', name: ['Моя твоя понимать', 'Моя твоя розуміти', 'Me Speak Good English', 'Ich nix verstehen'] },
  { id: 'w250', cat: 'words', goal: 250, pic: 'w250', name: ['Гугл-переводчик на минималках', 'Гугл-перекладач на мінімалках', 'Certified Yapper', 'Sprachtalent'] },
  { id: 'w500', cat: 'words', goal: 500, pic: 'w500', name: ['Полиглот на минималках', 'Поліглот на мінімалках', 'Big Vocab Energy', 'Wortakrobat'] },
  { id: 'w2500', cat: 'words', goal: 2500, pic: 'w2500', name: ['Ходячий словарь', 'Ходячий словник', 'Walking Dictionary', 'Wandelndes Wörterbuch'] },
  { id: 'w10000', cat: 'words', goal: 10000, pic: 'w10000', name: ['Шекспир нервно курит', 'Шекспір нервово курить', 'Shakespeare Who?', 'Goethe wer?'] },
  { id: 's14', cat: 'streak', goal: 14, pic: 's14', name: ['Подозрительно стабильно', 'Підозріло стабільно', 'Suspiciously Consistent', 'Verdächtig konsequent'] },
  { id: 's50', cat: 'streak', goal: 50, pic: 's50', name: ['Подсел', 'Підсів', 'Hooked', 'Süchtig'] },
  { id: 's100', cat: 'streak', goal: 100, pic: 's100', name: ['Сотка', 'Сотка', 'Keep It 100', 'Hundert Prozent'] },
  { id: 's365', cat: 'streak', goal: 365, pic: 's365', name: ['Год без выходных', 'Рік без вихідних', 'Main Character of the Year', 'Jahresabo'] },
  { id: 's999', cat: 'streak', goal: 999, pic: 's999', name: ['Финальный босс', 'Фінальний бос', 'Final Boss', 'Endgegner'] },
  { id: 'bet3', cat: 'evil', goal: 1, pic: 'bet3', d: 'd_bet3', evil: true, secret: true, name: ['А ты где был?', 'А ти де був?', 'Where Were You?', 'Wo warst du?'] },
  { id: 'bet7', cat: 'evil', goal: 1, pic: 'bet7', d: 'd_bet7', evil: true, secret: true, name: ['Изменникам нет пощады', 'Зрадникам пощади немає', 'No Mercy for Traitors', 'Keine Gnade für Verräter'] }
);
ACH.sort((a, b) => ['books', 'words', 'streak', 'quotes', 'misc', 'evil'].indexOf(a.cat) - ['books', 'words', 'streak', 'quotes', 'misc', 'evil'].indexOf(b.cat) || (a.cat === 'misc' ? 0 : a.goal - b.goal));
FLAGS.bet3 = 'bet3';
FLAGS.bet7 = 'bet7';
/* ---- hardcore: a dropped streak locks the app ---- */
$$('#segHard button').forEach(b => b.onclick = () => { S.hard = b.dataset.v === '1'; saveSettings(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && achReady) checkLock(); });
}

export { T4, T5, T6, T7, T8, box64, lockTick, checkLock, showLock };
