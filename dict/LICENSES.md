# Dictionary data licenses

The files in this folder are converted, compact versions of the following open data. Only the format was changed and some entries were left out.

## en-de.json, en-ru.json, en-uk.json

Mainly from the English–German, English–Russian and English–Ukrainian packs of the Langle browser extension, version 2026.1206 (https://www.npmjs.com/package/@langle/en-de, @langle/en-ru, @langle/en-uk; https://github.com/stkhat/langle), CC BY-SA 4.0. The packs are built from the translation tables of the English Wiktionary (extracted by wiktextract, published by kaikki.org), the German Wiktionary's English entries (for German), Wikidata labels (CC0) and some AI-written meanings; see their READMEs for details. Senses were trimmed to at most four per part of speech, slang senses were left out where a word has others, dialect spellings were left out where a standard word stands next to them, and the format was changed.

Kept from earlier versions of these files: pronunciations, irregular forms, phrases the packs lack, and the main meaning of a noun where a pack lacks it (dog → der Hund). Those earlier versions came from the English Wiktionary lists of Matthias Buchmeier (version 2015-01-02), as published by the Open DSL Dictionary Project (https://github.com/open-dsl-dict/wiktionary-dict), CC BY-SA 3.0 or GFDL; and, for Ukrainian, from the "Ukrainian-English Wiktionary dictionary" by Vuizur (https://github.com/Vuizur/Wiktionary-Dictionaries, Wiktionary data, CC BY-SA) and the German–Ukrainian dictionary by Volodymyr Vlad (Linguisto, https://sourceforge.net/projects/linguisto-de-uk/, Creative Commons Attribution).

German articles (der, die, das) come from german-nouns by Gregor Weichbrodt (https://github.com/gambolputty/german-nouns), a list compiled from the German Wiktionary, CC BY-SA 4.0.

About 500 meanings per language were written by hand for this app: old and literary senses common in classic books (queer = "strange", fancy = "imagine", ye, ere, thou…) and words of the bundled books that the open data lacks (harpooneer, coracle, entreat…).

Shared under CC BY-SA 4.0.

## en-fa.json, en-ka.json

Persian (en-fa.json) and Georgian (en-ka.json) are languages of translation only; they are smaller than the three dictionaries above, and the online and AI translation fill in what they lack.

- Persian: the English–Persian list of Matthias Buchmeier (English Wiktionary, version 2015-01-02), as published by the Open DSL Dictionary Project (https://github.com/open-dsl-dict/wiktionary-dict), CC BY-SA 3.0 or GFDL; and the "Persian-English Wiktionary dictionary" by Vuizur (https://github.com/Vuizur/Wiktionary-Dictionaries, Wiktionary data, CC BY-SA), read in reverse (Persian → English turned into English → Persian). Where several Persian words fit, the commoner comes first, by the Persian list of FrequencyWords by Hermit Dave (https://github.com/hermitdave/FrequencyWords, built from OpenSubtitles, CC BY-SA 4.0). Spelling follows the modern standard of Iran: Persian ی and ک, the zero-width non-joiner where it belongs, no vowel marks; colloquial, dialect and archaic senses were left out.
- Georgian: the "Georgian-English Wiktionary dictionary" by Vuizur (same project and license), read in reverse; dialect, archaic and slang senses were left out.
- About 4,000 meanings in each language were written or corrected by hand for this app: the commonest words of English, and words of the bundled books that the open data lacks.
- Pronunciations, parts of speech and irregular forms come from the English side of the dictionaries above.

Shared under CC BY-SA 4.0.

## forms.json

Word form → dictionary form table made with lemminflect (https://github.com/bjascob/LemmInflect, MIT License) and the English data of simplemma (https://github.com/adbar/simplemma, MIT License). Irregular verb forms, plurals and comparisons in the dictionaries come from lemminflect.

## levels.json

Word difficulty levels (A1–C1; words not listed count as C2), estimated from word frequencies in the English data of wordfreq (https://github.com/rspeer/wordfreq) by Robyn Speer, CC BY-SA 4.0. Shared under the same license.

## Books

All books are in the public domain. *The Adventures of Buster Bear* and *Alice's Adventures in Wonderland* come from the NLTK Gutenberg corpus; the other catalog books from the GITenberg mirrors of Project Gutenberg on GitHub. Only the format was changed (chapters and paragraphs as JSON); Project Gutenberg's header and licence text were removed, as the Project Gutenberg licence allows for public-domain texts that no longer carry its trademark.
