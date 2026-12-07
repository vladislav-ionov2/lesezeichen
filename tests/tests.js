/* Dogear · tests that run in the browser against the real modules (no test framework needed) */
/* the same address as the app uses, so the tests share the app's modules */
/* the version number is read from the app's own page, so the tests never load a second copy of a module */
const V = '?v=' + ((await (await fetch('../index.html', { cache: 'no-store' })).text()).match(/\?v=(\d+)/) || [, '0'])[1];
const { S } = await import('../js/strings.js' + V);
const { DICT, loadDict, loadForms, dictLookup, lemmas } = await import('../js/dict.js' + V);
const { parseTxt, tidyChapters, __set_cards } = await import('../js/library.js' + V);
const { ctxOf, lvlCard, isDue } = await import('../js/cards.js' + V);
const { streakInfo, shiftDay } = await import('../js/achievements.js' + V);

const out = document.getElementById('out');
let pass = 0, fail = 0;
function test(name, fn) {
  return Promise.resolve().then(fn).then(() => { pass++; report(name, true); }, e => { fail++; report(name, false, e); });
}
function report(name, ok, e) {
  const li = document.createElement('li'); li.className = ok ? 'ok' : 'bad';
  li.textContent = (ok ? '✓ ' : '✗ ') + name + (e ? ' — ' + (e.message || e) : ''); out.append(li);
}
function eq(a, b, msg = '') { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg} expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
function ok(v, msg) { if (!v) throw new Error(msg || 'expected true'); }

/* the dictionary */
S.tl = 'ru';
await loadForms(); await loadDict('ru', true);
for (let i = 0; i < 100 && !DICT.ru; i++) await new Promise(r => setTimeout(r, 50));
const look = (w, s) => dictLookup(w, s);
await test('irregular forms lead to the dictionary form: went → go', () => { ok(lemmas('went').includes('go')); ok(['go', 'go home'].includes(look('went', 'She went home.').head)); eq(look('went', 'They went to bed early.').head.split(' ')[0], 'go'); });
await test('after a pronoun the verb wins: "I saw it" → see', () => eq(look('saw', 'I saw it there.').head, 'see'));
await test('after "a" the noun wins: "a saw" → saw', () => eq(look('saw', 'He took a saw.').head, 'saw'));
await test('phrasal verb from the sentence: "sat down" → sit down', () => eq(look('sat', 'Then he sat down to think.').head, 'sit down'));
await test('fixed expression with a possessive: "made up his mind" → make up one\'s mind', () => eq(look('mind', 'He made up his mind at last.').head, "make up one's mind"));
await test('contraction is explained: couldn\'t', () => ok(/could not/.test(look("couldn't", "He couldn't see.").note || '')));
await test('adverb in -ly that the dictionary lacks points to the adjective', () => { const e = look('angrily', 'He spoke angrily.'); ok(e && (e.head === 'angrily' || e.lyOf === 'angry'), JSON.stringify(e && e.head)); });
await test('translations come only in the chosen language', () => { const e = look('house', 'A big house.'); ok(e && e.lang === 'ru' && /[а-я]/i.test(e.tr)); });

/* the Ukrainian dictionary */
await loadDict('uk', true);
for (let i = 0; i < 100 && !DICT.uk; i++) await new Promise(r => setTimeout(r, 50));
S.tl = 'uk';
await test('Ukrainian: "yawned" → позіхати, in Ukrainian only', () => { const e = look('yawned', 'Buster Bear yawned.'); ok(e && e.lang === 'uk' && /позіха/.test(e.tr), JSON.stringify(e && e.tr)); });
await test('Ukrainian: "pick" means to choose or to pick, not a heel', () => { const e = look('pick', 'I pick flowers.'); ok(e && /вибира|збира/.test(e.tr) && !/каблук/.test(e.tr), e && e.tr); });
await test('Ukrainian: "way off" is read as one expression', () => { const e = look('way', 'He heard Sammy Jay way off in the distance.'); ok(e && e.head === 'way off' && /далеко/.test(e.tr), JSON.stringify(e && e.head)); });
await test('Ukrainian: common words the old file lacked are there', () => { for (const w of ['many', 'another', 'everything', 'less']) ok(look(w, `${w}`), w); });

/* Persian and Georgian: languages of translation only (the app itself stays in its own languages) */
for (const L of ['fa', 'ka']) { await loadDict(L, true); for (let i = 0; i < 100 && !DICT[L]; i++) await new Promise(r => setTimeout(r, 50)); }
S.tl = 'fa';
await test('Persian: "house" → خانه, in Persian script, Persian only', () => { const e = look('house', 'A big house.'); ok(e && e.lang === 'fa' && /خانه/.test(e.tr) && !/[а-я]/i.test(e.tr), JSON.stringify(e && e.tr)); });
await test('Persian: word forms reach the head: "attacked" → حمله کردن', () => { const e = look('attacked', 'They attacked the ship.'); ok(e && /حمله/.test(e.tr), JSON.stringify(e && e.tr)); });
await test('Persian: Arabic letters are written the Persian way (ی, ک), no vowel marks', () => { for (const w of ['book', 'man', 'year', 'thing', 'school']) { const e = look(w, w); ok(e && !/[يكًٌٍَُِّْ]/.test(e.tr), w + ' ' + (e && e.tr)); } });
await test('Persian: "date" has the day, the meeting and the fruit', () => { const e = look('date', 'What is the date?'); ok(/تاریخ/.test(e.tr) && /خرما/.test(e.tr), e.tr); });
S.tl = 'ka';
await test('Georgian: "house" → სახლი, in Georgian script only', () => { const e = look('house', 'A big house.'); ok(e && e.lang === 'ka' && /სახლი/.test(e.tr), JSON.stringify(e && e.tr)); });
await test('Georgian: months are there: November → ნოემბერი', () => { const e = look('November', 'a damp, drizzly November'); ok(e && /ნოემბერი/.test(e.tr), JSON.stringify(e && e.tr)); });
await test('Georgian: turkey the bird is not Turkey the country', () => { ok(/ინდაური/.test(look('turkey', 'a roast turkey').tr) && !/ინდაური/.test(look('Turkey', 'He went to Turkey.').tr)); });
S.tl = 'uk';
await test('Ukrainian: old literary sense first: "queer" → дивний', () => ok(/^дивний/.test(look('queer', 'What a queer thing!').tr)));
S.tl = 'ru';

/* Russian and German: rebuilt from fresh Wiktionary data, with literary senses and the words of the books */
await test('Russian: words the old file lacked: fancy, lovely, dreadful, gentle', () => { for (const w of ['fancy', 'lovely', 'dreadful', 'gentle', 'horrid', 'ashore']) ok(look(w, w), w); });
await test('Russian: "queer" means strange, no slang', () => { const e = look('queer', 'What a queer thing!'); ok(/^странный/.test(e.tr) && !/педик/.test(e.tr + JSON.stringify(e.more)), e.tr); });
await test('Russian: sea words of Moby Dick: harpooneers, whalemen, astern', () => { ok(/гарпун/.test(look('harpooneers', 'The harpooneers slept.').tr)); ok(/китобо/.test(look('whalemen', 'All whalemen know it.').tr)); ok(look('astern', 'far astern')); });
await loadDict('de', true);
for (let i = 0; i < 100 && !DICT.de; i++) await new Promise(r => setTimeout(r, 50));
S.tl = 'de';
await test('German: nouns keep their article: dog → der Hund, book → das Buch', () => { ok(/^der Hund/.test(look('dog', 'a dog').tr), look('dog', 'a dog').tr); ok(/^das Buch/.test(look('book', 'a book').tr)); });
await test('German: no dialect spellings: tree → der Baum only', () => { const e = look('tree', 'a tree'); ok(!/Bam|Baam/.test(e.tr), e.tr); });
await test('German: words the old file lacked: forth, beneath, peculiar, scarcely', () => { for (const w of ['forth', 'beneath', 'peculiar', 'scarcely', 'entirely', 'softly']) ok(look(w, w), w); });
S.tl = 'ru';
await test('other spellings and old forms: realised, centre, splendour, nothin, knowest', () => {
  for (const [w, h] of [['realised', 'realize'], ['centre', 'center'], ['splendour', 'splendor'], ['nothin', 'nothing'], ['knowest', 'know']]) { const e = look(w, w); ok(e && (e.head === w || e.formOf), w + ' → ' + JSON.stringify(e && e.head)); }
});
await test('nouns in -ness lead to the adjective: wretchedness → wretched', () => { const e = look('wretchedness', 'wretchedness'); ok(e && (e.head === 'wretchedness' || e.nessOf === 'wretched'), JSON.stringify(e && e.head)); });
await test('forms missing from the table: terrified → terrify, shipmates → shipmate', () => { ok(look('terrified', 'She was terrified.')); ok(look('shipmates', 'my shipmates')); });

/* plural forms in interface strings */
const { t } = await import('../js/strings.js' + V);
(await import('../js/addbook.js' + V)).init();
await test('plurals: 1 цитату, 3 цитати, 5 цитат; 1 quote, 2 quotes', () => {
  const was = S.lang;
  S.lang = 'uk'; eq([1, 3, 5, 21, 11].map(n => t('c_quotes', n)), ['Зберегти 1 цитату', 'Зберегти 3 цитати', 'Зберегти 5 цитат', 'Зберегти 21 цитату', 'Зберегти 11 цитат']);
  S.lang = 'ru'; eq(t('c_chap', 2), 'Дочитать 2 главы');
  S.lang = 'en'; eq([1, 2].map(n => t('c_quotes', n)), ['Save 1 quote', 'Save 2 quotes']);
  S.lang = was;
});

/* chapters in a TXT file */
const gut = `The Project Gutenberg eBook of Test

Title: Alice in Test Land

Author: Lewis Carroll

*** START OF THE PROJECT GUTENBERG EBOOK TEST ***

Contents

CHAPTER I. Down

CHAPTER II. Up

CHAPTER I.

Down the Hole

${'Alice was beginning to get very tired of sitting by her sister on the bank. '.repeat(8)}

CHAPTER II.

The Pool of Tears

[Illustration: Alice and the pool. _Page 5._]

${'Curiouser and curiouser, cried _Alice_, for the moment she quite forgot. '.repeat(8)}

*** END OF THE PROJECT GUTENBERG EBOOK TEST ***
license text that must not appear`;
const book = await parseTxt(new File([gut], 'test.txt', { type: 'text/plain' }));
await test('TXT: title and author from the Gutenberg header', () => { eq(book.title, 'Alice in Test Land'); eq(book.author, 'Lewis Carroll'); });
await test('TXT: picture captions and _italics_ marks are removed', () => ok(!book.chapters.some(c => c.paras.some(p => /Illustration|_Alice_/.test(p)))));
await test('TXT: Gutenberg header and licence are cut off', () => ok(!book.chapters.some(c => c.paras.some(p => /licen[cs]e|START OF/.test(p)))));
await test('TXT: chapter titles join number and name', () => eq(book.chapters.map(c => c.title), ['CHAPTER I. Down the Hole', 'CHAPTER II. The Pool of Tears']));
await test('tiny chapters (contents) join the next one', () => eq(tidyChapters([{ title: 'x', paras: ['#x'] }, { title: 'y', paras: ['#y', 'a'.repeat(400)] }]).length, 1));

/* cards */
await test('book sentence on a card gets the word marked', () => eq(ctxOf({ word: 'yawn', seen: ['yawned'], ctx: 'Buster Bear yawned as he lay.' }), 'Buster Bear **yawned** as he lay.'));
await test('card levels: new, learning, known', () => { eq(lvlCard({}), 1); eq(lvlCard({ reps: 1, ivl: 3 }), 2); eq(lvlCard({ reps: 5, ivl: 30 }), 3); });
await test('"very known" cards are never due', () => ok(!isDue({ vk: true, due: 0 })));

/* streak: 3 new cards a day */
const now = Date.now(), day = 864e5;
__set_cards([0, 1, 2].flatMap(d => [1, 2, 3].map(i => ({ id: `${d}-${i}`, created: now - d * day }))));
await test('three days with 3 new cards make a 3-day streak', () => eq(streakInfo().cur, 3));
__set_cards([1, 2].flatMap(d => [1, 2, 3].map(i => ({ id: `${d}-${i}`, created: now - d * day }))));
await test('today not done yet keeps yesterday\'s streak alive', () => eq(streakInfo().cur, 2));
await test('day keys move across months', () => eq(shiftDay('2026-03-01', -1), '2026-02-28'));

/* safety */
const SF = await import('../js/safety.js' + V);
await test('safety: settings from a backup cannot carry CSS, bad links or odd values', () => {
  const s = { ...S, lh: '1;background:url(https://evil.example)', size: 999, mx: -5, skin: '"><img>', gModel: '../../x', rf: 'nope',
    src: [{ name: 'ok', url: 'https://books.example/catalog.json' }, { name: 'js', url: 'javascript:alert(1)' }, { name: 'http', url: 'http://plain.example/c.json' }],
    goals: [{ t: 'min', n: 1e9 }, { t: 'evil', n: 1 }], st: JSON.parse('{"__proto__":{"polluted":1},"log":{}}'), extra: 'x' };
  SF.sanitizeSettings(s);
  eq([s.lh, s.size, s.mx, s.skin, s.gModel, s.rf], [S.lh, 32, 0, S.skin, S.gModel, S.rf]);
  eq(s.src.map(x => x.url), ['https://books.example/catalog.json']);
  eq(s.goals, [{ t: 'min', n: 1000 }]);
  ok(!('extra' in s) && ({}).polluted === undefined && !Object.prototype.hasOwnProperty.call(s.st, '__proto__'), 'polluted');
});
await test('safety: a backup may choose Persian or Georgian as the language of translation, nothing unknown', () => {
  for (const tl of ['fa', 'ka', 'de']) { const s = { tl }; SF.sanitizeSettings(s); eq(s.tl, tl); }
  const bad = { tl: 'xx' }; SF.sanitizeSettings(bad); ok(bad.tl !== 'xx', bad.tl);
});
await test('safety: only https links without passwords', () => {
  eq(['https://a.example/x', 'http://a.example', 'javascript:alert(1)', 'data:text/html,x', 'https://u:p@a.example/'].map(u => SF.httpsUrl(u)), ['https://a.example/x', '', '', '', '']);
});
await test('safety: books are cleaned and size-limited', () => {
  const b = SF.normalizeBook({ title: 'Evil‮txt.exe', author: 7, chapters: [{ title: 'One', paras: ['Hello\u0000 world', 42, null, '<img src=x onerror=alert(1)>'] }, 'junk'] });
  eq(b.title, 'Eviltxt.exe'); eq(b.author, ''); eq(b.chapters[0].paras, ['Hello world', '<img src=x onerror=alert(1)>']);
  let threw = false; try { SF.normalizeBook({ chapters: [] }); } catch { threw = true; } ok(threw, 'empty book accepted');
});
await test('safety: AI requests are limited per minute and cut to size', () => {
  let n = 0; const long = 'x'.repeat(SF.LIM.aiPrompt + 500);
  eq(SF.aiGate(long).length, SF.LIM.aiPrompt); n++;
  try { for (; n < 100; n++) SF.aiGate('hi'); } catch (e) { eq(e.code, 'rate_limited'); }
  eq(n, SF.LIM.aiPerMin);
});
await test('safety: only real font files are accepted', () => {
  ok(SF.isFontData(new Uint8Array([0, 1, 0, 0, 9]).buffer)); ok(SF.isFontData(new TextEncoder().encode('wOF2xx').buffer));
  ok(!SF.isFontData(new TextEncoder().encode('<svg onload=alert(1)>').buffer));
});
await test('safety: API keys must look like keys', () => { ok(SF.KEY_RE.test('AIzaSyD-abcdefghijklmnopqrstuv_123')); ok(!SF.KEY_RE.test('abc\r\nX-Evil: 1')); ok(!SF.KEY_RE.test('short')); });

/* fair reading credit */
const RC = await import('../js/readcredit.js' + V);
await test('credit: text ranges merge and count once', () => {
  let r = RC.addRange([], 10, 20); r = RC.addRange(r, 15, 30); r = RC.addRange(r, 40, 50); r = RC.addRange(r, 0, 5);
  eq(r, [[0, 5], [10, 30], [40, 50]]);
  eq(RC.covered(r, 0, 100), 35); eq(RC.covered(r, 12, 45), 23);
  eq(RC.addRange(r, 5, 10), [[0, 30], [40, 50]]);
  eq(RC.cleanRanges([[5, 1], 'x', [3, 9], [8, 12], [-1, 4], [NaN, 2]]), [[3, 12]]);
});
await test('credit: a book counts as finished only when enough of it is read', () => {
  const b = { shelf: 'done', lens: [600, 400], read: [[0, 500]] };
  ok(!RC.bookFinished(b), 'half read counted');
  b.read = [[0, 650]]; ok(RC.bookFinished(b), '65% not counted');
  ok(!RC.bookFinished({ ...b, shelf: 'reading' }), 'not on the shelf');
  ok(RC.bookFinished({ shelf: 'done', lens: [1000], read: [], doneLegacy: true }), 'older finished books must keep counting');
  ok(!RC.bookFinished({ shelf: 'done', lens: [1000], read: [[900, 1000]] }), 'jump to the end counted');
});
await test('credit: positions of paragraphs and chapters in the whole book', () => {
  eq(RC.paraOffsets('#Title\nab\ncd'), [1, 7, 10]);
  eq(RC.chunkBase({ lens: [10, 20, 30] }, 2), 30);
  eq(RC.chapterRanges({ lens: [100, 50], tocOff: [0, 60, 120] }), [[0, 60], [60, 120], [120, 150]]);
  ok(RC.MIN_PAGE_DWELL_SECONDS === 12 && RC.BOOK_DONE_MIN_SHARE === 0.6);
});

/* .2books */
const TB = await import('../js/twobooks.js' + V);
await test('.2books: tokens become text with spacing, punctuation and paragraphs kept', () => {
  eq(TB.paragraphs([['ONE', '', '\n\n'], ['It', '', ' '], ['was', '', ', '], ['he', '', '.\n\n'], ['Tall', '“', ', '], ['are', '', ''], ["n't", '', ' '], ['you', '', '?”']]),
    ['ONE', 'It was, he.', '“Tall, aren\'t you?”']);
  eq(TB.sentence([['Я', '', ' '], ['вижу', '', ' – '], ['дом', '', '.']]), 'Я вижу – дом.');
  eq(TB.paragraphs([['a', '', ' '], 'junk', null, [5, '', ' '], ['b', '', '']]), ['a b']);
});
await test('.2books: the ZIP is found after the 19-byte header, and only there', () => {
  eq(TB.zipStart(new Uint8Array([120, 50, 98, ...new Array(16).fill(7), 0x50, 0x4b, 3, 4, 0])), 19);
  eq(TB.zipStart(new TextEncoder().encode('just some text')), -1);
});
await test('.2books: a real-format sample imports with chapters, translation and cover', async () => {
  const res = await fetch('fixtures/sample.2books'); if (!res.ok) return;   // the sample is in the repository, not in every copy of the app
  const blob = await res.blob();
  const b = await TB.parse2Books(new File([blob], 'sample.2books'));
  eq([b.title, b.author, b.bi.lang, b.bi.title], ['Alice (test book)', 'Lewis Carroll', 'ru', 'Алиса (тестовая книга)']);
  eq(b.chapters.map(c => c.title), ['CHAPTER ONE', 'CHAPTER TWO']);
  eq(b.chapters[0].paras[0], '#ONE'); eq(b.chapters[0].pg, [0, 0, 1]);
  ok(b.chapters[0].paras[1].startsWith('Alice was beginning to get very tired of sitting by her sister on the bank, and of'), b.chapters[0].paras[1]);
  eq(b.chapters[1].paras, ['#TWO', '“Curiouser and curiouser!” cried Alice.']);
  ok(/^Глава 1 Алисе начинало/.test(b.bi.tr[0]) && b.bi.tr[2] === '', 'translation');
  eq([b.report.pages, b.report.noTr, b.report.skipped], [3, 1, 0]); ok(b.coverFile && b.coverFile.size > 100, 'cover');
});
await test('.2books: a file that is not a book is refused', async () => {
  let err = ''; try { await TB.parse2Books(new File(['hello'], 'x.2books')); } catch (e) { err = e.message; }
  eq(err, 'not_2books');
});

document.getElementById('sum').textContent = `${pass} passed, ${fail} failed`;
document.getElementById('sum').className = fail ? 'bad' : 'ok';
window.__done = { pass, fail };
