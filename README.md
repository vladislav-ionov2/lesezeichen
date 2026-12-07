# Lesezeichen

A small reader for German books that I built for my own use. I wanted to read real books instead of textbook texts without stopping every few lines to look up a word, so the app translates any word with one tap and turns the words I want to remember into flashcards.

**Live version:** see the link in the *About* section of this repository.

| Reading | Making a card | Reviewing |
|:---:|:---:|:---:|
| <img src="docs/reader.png" width="240" alt="Reading view with a word translation"> | <img src="docs/card.png" width="240" alt="Creating a flashcard with an example from the book"> | <img src="docs/review.png" width="240" alt="Flashcard review"> |

## What it does

- **Your own books.** Upload EPUB (without DRM) or plain-text files. Two public-domain classics are included so there is something to read right away: *Der Struwwelpeter* and *Also sprach Zarathustra*.
- **Three reading modes:** *Auto* (a page about three screens tall: scroll down within it, then turn the page), *Pages only* (swipe, tap the edges or use the arrow keys) and *Scroll only*. Page numbers and the current chapter are always shown.
- **Tap a word** to see its dictionary form, part of speech, pronunciation (IPA), difficulty level (A1–C2) and translation. Lookups use an offline dictionary, so they are instant, free and work without internet.
- **Real German grammar.** Inflected forms are traced back to the dictionary form: *Träumen* → *der Traum*, *ging* → *gehen*. Separable verbs are put back together from the sentence: in *„Er fing an zu weinen“*, tapping *fing* gives *anfangen*. Compound nouns are split when the whole word is missing: *Haustür* → *Haus + Tür*.
- **Sentence translation** of the current sentence or any selected text, done by an AI. This is optional.
- **Flashcards** with spaced repetition. Make cards from the book or by hand. The example sentence can come from the book itself, from the AI, or be your own.
- **Highlighting.** Words from your cards are marked in the text by how well you know them: red (new or forgotten), yellow (learning), green (known).
- **Book level.** Each book gets an estimated CEFR level (A1–C2) on its cover, judged by the AI from samples of the text.
- **Shelves:** *Reading*, *Want to read*, *Finished*, plus your own shelves; rename or delete any of them.
- **Export to Anki:** all cards (or the filtered ones) as a text file Anki can import, with the example sentence on the front and tags for level and book.
- **Backup to a file.** Cards, reading progress, settings and books can be saved into one file on the device and restored later, even after the browser data has been cleared.
- **Comfortable reading:** sepia, light and dark themes, adjustable text size and fonts, a table of contents, saved reading position, and text-to-speech with a choice of German voices.
- **English, Ukrainian or Russian interface**, with the translation language to match. Each language has its own offline dictionary; words a smaller dictionary lacks are looked up in the English one.

## How it works

The app is a static web page written in plain HTML, CSS and JavaScript. There is no framework and no build step, and it has no server of its own.

| Part | Approach |
|---|---|
| Book import | EPUB is unzipped with JSZip, the reading order is taken from the OPF spine, and paragraphs are extracted as plain text. No HTML from the book is ever inserted into the page. Books are split into parts of about 50,000 characters, so even long books open quickly. |
| Word lookup | 1. The word is mapped to its dictionary form with a table of German word forms (about 370,000 for the English dictionary, 90,000 for the Russian one). 2. Particles later in the same clause are checked to find separable verbs. 3. The dictionary is searched, then a compound split is tried. |
| Dictionaries | Open dictionaries (FreeDict/WikDict, Ding) converted from StarDict format into compact JSON. They are downloaded once and cached in IndexedDB. |
| Flashcards | A simplified SM-2 spaced-repetition schedule with three answers: *Don't know*, *Know*, *Easy*. |
| Storage | Books, cards, settings and reading progress are kept in the browser (IndexedDB and localStorage). Nothing is uploaded anywhere. A backup exports everything as one JSON file and restores it with a merge (newer card wins). |
| AI (optional) | Used only when you press a button. Words never need it. Outside Claude it calls the Gemini API with the user's own free key, which stays in the browser. Inside Claude it uses Claude. |

```
index.html      page structure
manifest.webmanifest, icons/   app name and icons for the home screen
style.css       layout and themes
app.js          all application logic
dict/           offline dictionaries and word-form tables (+ licenses)
books/          the built-in book
docs/           screenshots
```

## Run it locally

Any static web server works, for example:

```bash
python3 -m http.server
```

Then open `http://localhost:8000`. The page needs a server rather than opening `index.html` directly, because it loads the dictionary files with `fetch`.

## Known limitations

- Cards and progress are stored per device and browser. There is no automatic sync between devices; a backup file can be used to move them.
- The dictionaries do not cover every word. Rare words and names fall back to the optional AI.
- Browsers (especially Safari on iOS) may clear site data after long inactivity, so books might need to be uploaded again.
- Voice quality depends on the German voices installed on the device.

## How it was built

This is a personal project. I came up with the idea and the feature list, made the design decisions (offline dictionary instead of paid translation, storing everything on the device, the look of the app) and tested each version on my own devices. I wrote the code together with an AI coding assistant (Claude), which let me build something larger than I could have on my own at this stage.

## Credits and licenses

- German–Russian dictionary: [FreeDict](https://freedict.org/) + [WikDict](https://www.wikdict.com/), based on Wiktionary, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- German–English dictionary: [Ding](https://dict.tu-chemnitz.de/) via FreeDict, GNU GPL. Details in [`dict/LICENSES.md`](dict/LICENSES.md).
- German–Ukrainian dictionary: [Linguisto](https://sourceforge.net/projects/linguisto-de-uk/) by Volodymyr Vlad, Creative Commons Attribution.
- Word difficulty: estimated from the German frequency data of [wordfreq](https://github.com/rspeer/wordfreq) (CC BY-SA 4.0).
- Word forms: derived from the lemma data of [simplemma](https://github.com/adbar/simplemma) (MIT).
- Built-in book: Heinrich Hoffmann, *Der Struwwelpeter* (1845), public domain, text from [Wikisource](https://de.wikisource.org/wiki/Der_Struwwelpeter) via the Biblyx edition (text only; Biblyx claims no copyright in it), converted to `books/struwwelpeter.json`.
- Built-in book: Friedrich Nietzsche, *Also sprach Zarathustra* (1883–1885), public domain, text from [Project Gutenberg #7205](https://www.gutenberg.org/ebooks/7205).
- [JSZip](https://stuk.github.io/jszip/) (MIT), loaded from cdnjs.
