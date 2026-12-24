# Word-list licenses

The game code is licensed separately (see the repository's `LICENSE`). The
word lists below are derived data files; each carries its own license,
scoped to that file. None of these licenses extends to the game code:
distributing code alongside independently licensed data files is what the
GPL itself calls "mere aggregation" (GPLv2 §2; GPLv3 §5).

Each list was produced by filtering its source lexicon to common words
(an OpenSubtitles-derived frequency floor via
[FrequencyWords](https://github.com/hermitdave/FrequencyWords), MIT),
removing group-targeting slurs, and normalizing spelling forms. The lists
are free to copy and modify under their respective licenses.

## en.txt — public domain sources

Derived from the ENABLE list (public domain) restricted to
[12dicts](http://wordlist.aspell.net/12dicts/) `3of6all` (released without
restriction). No license obligations.

## fr.txt — CC BY-SA

Derived from [Lexique 3.83](http://www.lexique.org) by Boris New and
Christophe Pallier (license:
[CC BY-SA](https://creativecommons.org/licenses/by-sa/4.0/)). Modified as
described above. This file is distributed under CC BY-SA 4.0.

## es.txt — MPL 1.1

Derived from the RLA-ES Spanish hunspell dictionary
([LibreOffice dictionaries](https://github.com/LibreOffice/dictionaries/tree/master/es),
tri-licensed GPLv3 / LGPLv3 / MPL 1.1), expanded to inflected forms. We
elect the MPL 1.1 option; this file is distributed under
[MPL 1.1](licenses/MPL-1.1.txt).

## it.txt — GPLv3

Derived from the Italian hunspell dictionary by Gianluca Turconi, Davide
Prina, Andrea Pescetti, and LibreItalia
([LibreOffice dictionaries](https://github.com/LibreOffice/dictionaries/tree/master/it_IT),
GNU GPL 3), expanded to inflected forms. This file is distributed under
the [GPLv3](licenses/GPLv3.txt); its preferred modifiable form is the
list itself.

## pt.txt — LGPLv3

Derived from VERO (Vocabulário Ortográfico) by Raimundo Santos Moura
([LibreOffice dictionaries](https://github.com/LibreOffice/dictionaries/tree/master/pt_BR),
LGPLv3 / MPL), expanded to inflected forms. This file is distributed
under the [LGPLv3](licenses/LGPLv3.txt).

## nl.txt — CC BY 3.0

Derived from the [OpenTaal word list](https://github.com/OpenTaal/opentaal-wordlist)
(Revised BSD or CC BY 3.0; attribution: © OpenTaal). We elect
[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Modified as
described above.

## de.txt — GPLv2 / GPLv3

Derived from the igerman98 dictionary by Björn Jacke (de_DE_frami,
[LibreOffice dictionaries](https://github.com/LibreOffice/dictionaries/tree/master/de),
GPLv2 / GPLv3), expanded to inflected forms, with common person and place
names removed. This file is distributed under the
[GPLv2](licenses/GPLv2.txt) or [GPLv3](licenses/GPLv3.txt) at your
option; its preferred modifiable form is the list itself.

## definitions/*.json.gz — CC BY-SA 4.0

The definition packs adapt text by [English Wiktionary contributors](https://en.wiktionary.org/wiki/Wiktionary:Copyrights)
from the October 1, 2026 dump, extracted using
[Wiktextract via Kaikki.org](https://kaikki.org/dictionary/). The English
entries for GOTH and GOTHS were adapted separately from
[Wiktionary’s entry for goth](https://en.wiktionary.org/wiki/goth). The packs are
distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
The game links each word and referenced lemma back to its source entry, where
the page history identifies contributors.

The extraction script selects up to two senses for playable words, prioritizes
general usage, normalizes whitespace and punctuation, and supplies base-word
meanings for inflections and alternate forms where available. It omits examples,
quotations, pronunciations, and most annotations. The packs are independent of
the playable lists and their licenses.
