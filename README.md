# Dogear

**[▶ Open Dogear](https://vladislav-ionov2.github.io/Dogear/)** · [Русская версия этого описания](README.ru.md)

**A private reader for English books: tap any word to see its translation, keep the words you want as flashcards, and watch your vocabulary grow.**

Translations into **German, Ukrainian, Russian, Persian and Georgian**. Interface in **English, German, Ukrainian and Russian**. Free, no sign-up, no ads, no tracking. Everything is stored in your own browser.

![Dogear on a phone: the library, a word card, parallel translation and the profile](docs/screenshots/hero.png)

---

## Contents

- [What it does](#what-it-does)
- [A tour in screenshots](#a-tour-in-screenshots)
- [How to use it](#how-to-use-it)
- [How it works inside](#how-it-works-inside)
- [Security and privacy](#security-and-privacy)
- [Run it yourself](#run-it-yourself)
- [Your own book source](#your-own-book-source)
- [Tests](#tests)
- [Project structure](#project-structure)
- [Known limitations](#known-limitations)
- [How it was built](#how-it-was-built)
- [Credits and licenses](#credits-and-licenses)

---

## What it does

You open a book and read. When a word stops you, tap it: the meaning shows up in a small bubble right above it, already turned into its dictionary form. Tap *saw* and you get *see*. Tap *mind* in "made up his mind" and you get the whole expression, *make up one's mind*. The dictionaries ship with the app, so this part works offline and costs nothing.

Words worth keeping go into flashcards together with the sentence you met them in, so later you review the word in its sentence, not on its own. Reviews are spaced out like in Anki, and you can export everything to Anki if that's where you already study.

The shelf starts with one book per level, A1 to C2, and the catalog has 23 public-domain classics. You can also open your own EPUB (without DRM), TXT and bilingual `.2books` files. Translations go into German, Ukrainian, Russian, Persian or Georgian.

When the dictionary isn't enough, the AI can translate the whole sentence, explain its grammar, tell you where a word comes from, or put a translation under every paragraph like a bilingual edition. Inside Claude it just works; anywhere else you paste a free Gemini key once.

A few things I cared about while building it:

- **It should feel like reading a book, not using an app.** Tap the page and the bars fade out, leaving only the text. A word's meaning appears right above it, not in a window over the page. Chapters open with the first line in small caps, like in print.
- **The numbers are honest.** A page only counts if it stayed on screen long enough to be read, so flipping through a book doesn't earn you anything.
- **Your reading stays yours.** No account, no server. Everything lives in your browser, and a backup file moves it to another device.

There is also a streak, daily goals and 57 achievements, some of them secret, plus a "hardcore" mode for people who want the app to be strict with them.

---

## A tour in screenshots

### Library and catalog

<p>
<img src="docs/screenshots/01-library.png" width="260" alt="Library with the starting shelf">
<img src="docs/screenshots/13-add-book.png" width="260" alt="Add a book: from the device, from the catalog or from your own source">
<img src="docs/screenshots/14-catalog.png" width="260" alt="Catalog of free books by level">
</p>

The library shows your books as covers, each with its level and reading progress. Shelves (*Reading*, *Want to read*, *Finished* and your own) keep them in order. The ⋯ menu moves a book between shelves and edits its title, author and cover: a colour or your own picture. At the top: the daily goal ring, the streak and the word of the day (tap it to reveal the translation). **Add a book** opens three ways in: a file from your device, the built-in catalog (23 books, A1 to C2), or your own source.

### Tap a word

<p>
<img src="docs/screenshots/02-word.png" width="260" alt="Word card for 'yawned': yawn, verb, Ukrainian translation">
<img src="docs/screenshots/03-expression.png" width="260" alt="The expression 'way off' found in the sentence">
<img src="docs/screenshots/15-dark.png" width="260" alt="Reader in the dark theme">
</p>

Tap *yawned*, and Dogear shows **yawn**: the IPA, the level (C1 here), the part of speech that fits this sentence and the translation, with the other meanings below. It recognises phrasal verbs and fixed expressions from the sentence itself: tap *way* in "Sammy Jay **way off** in the distance", and you get the expression *way off* → "far away", with *way* on its own underneath. From the card you can add the word to your flashcards (the book sentence goes with it), translate the whole sentence, ask the AI, save the sentence as a quote, or open the etymology and the grammar of the sentence. Words already in your cards are underlined in the text: a dotted line while you learn them, a thin line once you know them.

### Parallel translation

<p>
<img src="docs/screenshots/04-parallel.png" width="260" alt="Ukrainian translation under each English paragraph">
</p>

Turn on *Parallel translation → Under paragraphs*, and the book reads like a bilingual edition. The AI translates the page you are on and one page ahead, so you rarely wait, and finished chapters are saved on the device. The other mode, *On top*, translates only the sentence you tap and lights up the word inside it.

### Flashcards

<p>
<img src="docs/screenshots/05-cards.png" width="260" alt="Cards list with levels and search">
<img src="docs/screenshots/06-review-question.png" width="260" alt="Review: the question side">
<img src="docs/screenshots/07-review-answer.png" width="260" alt="Review: the answer with the sentence from the book">
</p>

Every card keeps the sentence it came from. Reviews follow spaced repetition: *Don't know* brings the card back in the same session, *Know* and *Easy* push it further each time (1 day, 3 days, then longer and longer). Cards are **red** (new), **yellow** (learning) or **green** (known, 3 weeks or more between reviews). Once a word is half known, it is asked as a gap in its book sentence. A green word can be marked "★ Very known" and retired for good. Export to Anki keeps the sentence and the level as tags.

### Profile, statistics, achievements

<p>
<img src="docs/screenshots/08-profile.png" width="260" alt="Streak, daily goal and vocabulary level">
<img src="docs/screenshots/09-stats.png" width="260" alt="Statistics for the week with a chart">
<img src="docs/screenshots/10-achievements.png" width="260" alt="Achievements with their pictures">
</p>

- **Streak:** a day counts when you add 3 new words.
- **Daily goals:** one or two of them (minutes, pages or new words), shown as rings.
- **Vocabulary level:** estimated from your green words, with how many you still need for the next level.
- **Statistics:** for the day, week, month and all time, with charts.
- **Achievements:** 57 of them, each with its own picture. Many are secret until you find them, and some are cruel.

### Quotes and settings

<p>
<img src="docs/screenshots/11-quotes.png" width="260" alt="Saved quotes with translation">
<img src="docs/screenshots/12-settings.png" width="260" alt="Settings, with the privacy line at the top">
</p>

Quotes can be searched, translated, given a note, read aloud and opened at their place in the book. Settings hold the theme, the translation and interface languages, fonts (including your own font file), text layout, page-turn arrows, voice, the AI, the offline dictionary, backup and where your data is kept.

### On a big screen

![Reading across the whole window on a laptop](docs/screenshots/17-desktop-wide.png)

On a computer, **Widen** stretches the page across the whole window. If you prefer two pages side by side, like an open book, turn on *Aa → Spread (two pages)*. Arrow keys, a two-finger swipe on the trackpad and clicks on the page edges turn pages.

<details>
<summary>The library on a computer</summary>

![The library on a laptop](docs/screenshots/16-desktop-library.png)

</details>

---

### While you read

- **Quick look:** a tap on a word shows its meaning in a small bubble right above it. Tap the bubble for the full card. Prefer the card straight away? *Aa → Tap a word for → Card*.
- **Quiet reading:** tap the page anywhere outside a word, and the bars, the page number and the percentage fade away, leaving only the text. Tap again to bring them back. The page edges still turn pages.
- **The bottom of the page** shows the page number or the minutes left in the chapter (*Aa → At the bottom*), with a thin line for how far into the chapter you are. The share of the whole book read sits small in the bottom right corner, like on an e-reader.
- **Chapters open like a printed book:** the first line in small caps and an ornament under the heading.
- **Calm marks:** words from your cards are underlined, dotted while you learn them and with a thin line once you know them. Only the tapped word is filled.

## How to use it

1. **Open the app**: [vladislav-ionov2.github.io/Dogear](https://vladislav-ionov2.github.io/Dogear/). On a phone, *Share → Add to Home Screen* puts it on your home screen like an app.
2. **Choose languages** in *Settings*: *Translate into* (German, Ukrainian, Russian, Persian or Georgian) and *App language*.
3. **Open a book** from the shelf, or tap **Add a book** for the catalog or your own EPUB/TXT file.
4. **Read and tap** words you don't know. Press **Add to cards** for the ones worth keeping.
5. **Review** in the *Cards* tab when the badge shows due cards. A few minutes a day is enough.
6. **Optional: turn on the AI** for sentence translation, parallel text, etymology and grammar:
   - inside Claude it works on its own;
   - anywhere else: *Settings → How to connect the AI*. Create a free key in Google AI Studio and paste it in. That takes about two minutes.
7. **Make a backup** now and then (*Settings → Backup*). Your data lives in the browser, and the backup file lets you move it to another device.

### Settings worth knowing

| Setting | What it does |
|---|---|
| **Reading mode** | *Auto* (tall pages you scroll inside), *Pages only* or *Scroll only*. |
| **Page-turn arrows** | Arrows at the page edges. Without them, swipe or use the keyboard. Tapping the text never turns the page by accident: it switches quiet reading on or off. |
| **Say the word when tapped** | Pronounces every word you tap. |
| **Highlight words from my cards** | Dotted and thin underlines in the text. |
| **Tap a word for** | *Bubble* (a quick look above the word) or *Card* (the full card at once). |
| **At the bottom** | *Page number* or *Time left in chapter*. |
| **Share of the book read** | The small percentage in the bottom right corner. |
| **Mode: Peaceful / Hardcore** | Hardcore is for those who don't fear the consequences. Sometimes life throws trouble your way. |
| **Text and layout** | Font, size (20 by default), line spacing, side margins, paragraph indent and spacing between paragraphs, with a live preview and *Reset to defaults*. Margins never leave less than 240 px for the text. |

---

## How it works inside

**No server.** Dogear is a static web app in plain HTML, CSS and JavaScript ES modules: no framework and no build step. Books, cards, quotes and settings are stored in the browser (IndexedDB and localStorage). Inside Claude, cards and settings are also kept in your Claude account, so they sync between devices.

**Offline dictionaries.** There is one compact file per language (`dict/en-de.json`, `en-ru.json`, `en-uk.json`), between 36,000 and 56,000 entries. All three are built from recent Wiktionary data (the Langle packs, 2026); about 500 old and literary meanings per language were written by hand, and German nouns carry their article. Persian (`en-fa.json`, about 14,000 entries) and Georgian (`en-ka.json`, about 16,000) are smaller: they combine Wiktionary lists read in both directions with about 4,000 meanings per language written or checked by hand, and the online and AI translation cover the rest. Persian follows the modern written standard of Iran and is shown right to left. Each entry holds the pronunciation and, for every part of speech, its translations and grammar notes (*went – gone*). `forms.json` maps about 17,000 English words to their inflected forms. `levels.json` gives each word a CEFR level estimated from how common it is.

**What happens when you tap a word:**

1. The tapped form is traced back to its dictionary form (*leaves* → *leaf* or *leave*). Contractions (*couldn't*), *-ly* adverbs, British spellings (*centre*, *realised*), old and spoken forms (*knowest*, *nothin'*) and nouns in *-ness* are handled too.
2. The words around it are tried as a phrasal verb (*sat down* → *sit down*, *gave it up* → *give up*) and as a fixed expression of 2–5 words. In expressions, possessives become *one's* and objects become *someone*.
3. The part of speech is chosen from the context: after *a / the / his* a noun, after *I / he / to / will* a verb.
4. A capitalised word in mid-sentence is probably a name, and the card says so.
5. If nothing is found, the AI is asked. Without an AI, the free MyMemory service is asked, always for your chosen language only.

**Books.** EPUB files are unpacked with JSZip. The book's own table of contents splits the chapters, and tiny pieces (cover, title page) are merged into the next chapter. In TXT files, chapter headings like *CHAPTER IV. The Pool of Tears* are found automatically. For Project Gutenberg files, the licence text is removed and the title and author are taken from the header. A book is stored in pieces of about 50,000 characters, so even *Moby-Dick* opens instantly.

**Pages.** Text is laid out in CSS columns, and turning a page moves one column width. Your position is saved per paragraph, so it survives changes of font and size. Tap the page number at the bottom to **go to any page**: a slider and a number field, the chapter name while you slide, and a *Back to p. N* button after the jump.

**Fair counting** ([`js/readcredit.js`](js/readcredit.js)). Pages, reading time, finished chapters and finished books cannot be farmed by flipping through:

- **A page counts after 12 seconds on screen** (`MIN_PAGE_DWELL_SECONDS`). The timer pauses while the app or tab is hidden or the screen is off, while a settings, contents or go-to-page window is open, and after 90 seconds without any touch.
- **The same text counts only once per book.** What was read is stored as ranges of character positions, so it stays right when pages are laid out again (another font, margins, turning the screen). Flipping back and forth earns nothing.
- **A finished book counts** for statistics and achievements only when at least 60% of its text was read (`BOOK_DONE_MIN_SHARE`). Jumping to the last page and pressing *Finished* still moves the book to that shelf, but it does not count. The 60% leaves room for skipped introductions, notes and appendices. The same rule applies to chapters, for the daily challenges.
- **Nothing earned before is taken away.** Books that were already on the Finished shelf keep counting, the text before your saved position counts as read, and statistics and achievements stay as they were.

**AI.** Prompts are short and ask for JSON. Answers are cached, and the parallel translation of finished chapters is stored on the device.

---

## Bilingual .2books files

Dogear opens `.2books` files: bilingual books, such as those you have in your own 2books account. Import them with *Add a book → From this device*. The file is read on your device and nothing is uploaded. No books from 2books come with Dogear.

- **The format, as found in a real file:**
  - 19 bytes of header ("x2b" and 16 bytes), then an ordinary ZIP;
  - `meta.json` — titles, authors, descriptions and languages of the original and the translation;
  - `cover.jpg` — the cover;
  - `toc.json` — chapters with their first page;
  - `pages/N.json.gz` — one gzip-packed JSON per page, with the tokens of the original (`tokens1`) and of the translation (`tokens2`).
- **How the text is built:** a token's text is `before + word + after`, and line breaks end paragraphs. Fields whose meaning is not documented are not used.
- **Storage:** the original is stored like any other book, so tapping a word, the dictionary, cards, quotes, page numbers, progress and fair counting all work as usual. The translation is stored page by page, right after the original page it belongs to.
- **Reading:** the **RU** button in the top bar (or *Aa → Book translation*) switches between side-by-side and original only.
- **Why page by page:** the translation in this format has no paragraph breaks of its own, and its sentences do not match the original one to one (in the test book, only 23 of 188 pages have the same number of sentences). So the translation of a page follows that whole page.
- **Checked on a real book with 188 pages and 32 chapters:**
  - all pages and every character of the original are kept, and all 188 page translations;
  - the cover, title and author are there;
  - the position is kept after a reload;
  - the book reads offline.

## Security and privacy

All protection lives in one module, [`js/safety.js`](js/safety.js). Everything that comes from outside passes through it: books, backups, catalogs, settings from another device and AI answers.

- **Text is never treated as code.** Books, cards, quotes, notes and AI answers are always shown as plain text, so scripts hidden in them cannot run. EPUB chapters are read as inert data. Broken files that need the HTML parser have their scripts and `on…=` handlers removed first.
- **Content Security Policy** on your own site: scripts come only from the app itself and from cdnjs, with no plugins, frames or form posts. JSZip is checked against its published SHA-512 hash (Subresource Integrity), so a changed copy is refused. No referrer is sent to other sites.
- **Limits on files:** books up to 100 MB. EPUB archives that unpack into more than 200 MB (zip bombs) are refused. Font files must really be fonts.
- **Backups and synced settings are checked field by field:** every setting is brought back into its allowed range, unknown fields are dropped, `__proto__` tricks are removed, and only `https://` links are kept.
- **Your own sources:** only `https://`, no cookies or referrer sent, downloads capped at 60 MB.
- **AI limits:** at most 40 requests a minute and 3,000 a day, and long text is cut to 24,000 characters. A stuck page cannot burn through your key or your Claude usage.
- **Your Gemini key** stays in this browser and is sent only to Google, in a request header. It never goes into a backup, and the app accepts only something that looks like a key.
- **Online translation (MyMemory)** is used only when there is no offline translation and no AI, and only the word or phrase you asked about is sent (at most 400 characters).

The tests include real attack files: books and backups with hidden scripts, a zip bomb, a fake font and `javascript:` links. None of them can run code or break the app.

---

## Run it yourself

The app is a set of static files, so any web server works:

```bash
git clone https://github.com/vladislav-ionov2/Dogear.git
cd Dogear
python3 -m http.server 8000
```

Open `http://localhost:8000`. Opening `index.html` straight from the disk will not work, because the browser needs a server to load modules and dictionary files.

**Publish on GitHub Pages:** *Settings → Pages → Deploy from a branch → main / root*. After a minute, the app is at `https://<your-name>.github.io/<repo>/`.

**After an update:** the files are loaded with a version mark (`?v=17`), so browsers fetch the new version. If something still looks old, reload the page with the cache cleared.

**Offline:** on your own site, [`sw.js`](sw.js) keeps the app's files after the first visit. Then the app opens without internet, and the books stored on the device can be read. Dictionaries and fonts are kept the first time they are used. When you raise the `?v=` number, change `VERSION` in `sw.js` to the same number.

---

## Your own book source

Put a `catalog.json` on any website that allows loading from other sites (CORS; GitHub Pages does). Then add its link under *Add a book → My sources*:

```json
{
  "name": "My library",
  "books": [
    { "title": "The Time Machine", "author": "H. G. Wells", "cefr": "C1", "year": 1895, "words": 32000, "url": "books/time-machine.epub" }
  ]
}
```

- `url` points to an EPUB or TXT file. It can be relative to the catalog, and it must use `https://`.
- `cefr` (A1–C2), `year` and `words` are optional.

---

## Tests

Start the local server and open `http://localhost:8000/tests/`. There are 55 tests, and they run against the real modules and dictionaries:

- **Dictionary:** word forms, the part of speech from context, phrasal verbs, expressions with possessives, contractions, *-ly* adverbs, other spellings and old forms, translations only in the chosen language.
- **Russian and German dictionaries:** words the old files lacked, no slang for *queer*, sea words of *Moby Dick*, German articles (*der Hund*, *das Buch*), no dialect spellings.
- **Ukrainian dictionary:** *yawned* → позіхати, *pick*, *way off*, words the old file lacked, the old literary sense of *queer*.
- **Persian and Georgian dictionaries:** Persian script with ی and ک and no vowel marks, word forms (*attacked*), all senses of *date*, months in Georgian, *turkey* the bird apart from *Turkey* the country.
- **Books:** removal of the Gutenberg header and licence, chapter titles, picture captions and `_italics_` marks.
- **Cards and streak:** card levels, *Very known* cards never coming due, the streak across days and months.
- **Plural forms** in Ukrainian, Russian and English.
- **Safety:** cleaning of settings, `https`-only links, cleaning of books, AI limits, font checks, key format.

---

## Project structure

```
index.html          page structure
style.css           layout, themes and animations
manifest.webmanifest, icons/   the app icon and home-screen install

js/app.js           entry point: loads every module, then runs each module's setup in order
js/safety.js        protection: limits, cleaning of incoming data, CSP, AI rate limit
js/util.js          small helpers (elements, ids, local storage)
js/strings.js       interface texts in four languages, settings, plural forms
js/store.js         storage in the browser (and in the Claude account when available)
js/dict.js          offline dictionaries, word forms, phrasal verbs, expressions
js/ai.js            AI calls (Claude or Gemini) and prompts
js/speech.js        pronunciation and voices
js/fonts.js         reading fonts and your own font
js/ui.js            sheets, messages, animations, settings, navigation
js/library.js       library, shelves, EPUB/TXT import, chapter detection
js/reader.js        the reader, pages and the word card
js/parallel.js      parallel translation
js/cards.js         flashcards and reviews
js/quotes.js        quotes
js/backup.js        backup file, Anki export, achievement pictures
js/achievements.js  streak, profile, achievements
js/stats.js         daily log, statistics, secret achievements
js/readcredit.js    fair counting of pages, reading time, chapters and finished books
js/gotopage.js      the go-to-page window
js/quiet.js         quiet reading, the footer (page or minutes left), the book percentage, the page-turn shadow
js/peek.js          the quick translation bubble above a tapped word
js/twobooks.js      import of bilingual .2books files
js/goals.js         daily goals, challenges, vocabulary level, word of the day
js/hardcore.js      hardcore mode and the lock screen
js/addbook.js       the AI key guide, the add-book menu, the catalog, your own sources
js/main.js          start-up

dict/               offline dictionaries, word forms, word levels, LICENSES.md
books/              catalog.json and the catalog's books (public domain, JSON)
tests/              the browser tests
docs/screenshots/   the pictures in this README
```

Every module first only defines its functions. The setup code (event handlers, start-up) runs from its `init()`, which `js/app.js` calls in a fixed order.

---

## Known limitations

- **Without an AI** (outside Claude and without a Gemini key), parallel translation, etymology and grammar explanations are not available. Word lookups still work offline.
- **Inside Claude** the page cannot reach other websites. Your own sources, Gemini and MyMemory therefore work only in the regular web version.
- **Outside Claude**, cards and progress belong to one browser on one device. A backup file moves them.
- **.2books:** the translation comes after each page of the original, not after each paragraph, because the format does not pair them more finely. Footnotes and annotations in the format are not shown yet; the test book had none.
- **Dictionaries are built from Wiktionary.** Very rare words and slang may be missing, and the AI covers those.
- **Persian and Georgian** are languages of translation only, not of the interface, and their dictionaries are smaller than the other three: about 1 word in 40 of a classic book is not in them, against 1 in 200 for German, Ukrainian and Russian. Online translation and the AI fill the gap.
- **Hardcore mode** can be escaped by clearing the browser's data. That is your conscience's business.

---

## How it was built

A personal project. I came up with the idea and the features and tested everything on my own devices and with friends. The code was written together with an AI coding assistant (Claude).

---

## Credits and licenses

- **Dictionaries:** English Wiktionary (CC BY-SA), via the Langle packs (en-de, en-ru, en-uk), the Open DSL Dictionary Project and Vuizur/Wiktionary-Dictionaries; the FrequencyWords list (CC BY-SA, for Persian); German articles from german-nouns (CC BY-SA); Linguisto (CC BY); word forms from lemminflect and simplemma (MIT); word levels from wordfreq (CC BY-SA). Details are in [`dict/LICENSES.md`](dict/LICENSES.md).
- **Books:** public domain, from Project Gutenberg (via the GITenberg mirrors and the NLTK corpus).
- **Libraries:** [JSZip](https://stuk.github.io/jszip/) (MIT), loaded from cdnjs. Fonts from Google Fonts (SIL Open Font License).
