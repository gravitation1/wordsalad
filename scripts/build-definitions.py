"""Build compact, offline English glosses from Kaikki's enwiktionary extracts.

Run python3 scripts/build-definitions.py /path/to/downloads [en fr ...]
The directory should contain English.jsonl.gz, French.jsonl.gz, etc. from
https://kaikki.org/dictionary/{Language}/kaikki.org-dictionary-{Language}.jsonl.gz
See public/dictionaries/LICENSES.md for data credits and licensing.
"""

import gzip
import json
import sys
from collections import defaultdict
from pathlib import Path

LISTS = Path(__file__).resolve().parents[1] / 'public/dictionaries'
LANGUAGES = dict(en='English', fr='French', es='Spanish', de='German',
                 it='Italian', pt='Portuguese', nl='Dutch')
PARTS = dict(noun='noun', verb='verb', adj='adjective', adv='adverb',
             pron='pronoun', det='determiner', prep='preposition',
             conj='conjunction', intj='interjection', num='numeral',
             particle='particle', article='article', postp='postposition',
             name='proper noun', contraction='contraction', prefix='prefix')
SKIP = {'slur', 'no-gloss'}
UNCOMMON = {'offensive', 'vulgar', 'obscene', 'derogatory', 'rare', 'archaic', 'dated', 'obsolete', 'dialectal', 'nonstandard',
            'historical', 'slang', 'figuratively', 'abbreviation', 'UK'}


def build(source, lang):
    words = (LISTS / f'{lang}.txt').read_text().splitlines()
    # Preserve surface forms, including accents and German noun capitalization.
    keys = {w if lang == 'de' else w.lower(): w for w in words}
    if lang == 'en':
        # The game's ASCII spellings sometimes differ from the source titles.
        titles = json.loads((LISTS.parents[1] / 'src/game/englishTitles.json').read_text())
        for word, title in titles.items():
            if word.lower() in keys:
                keys[title] = keys.pop(word.lower())
    senses = defaultdict(list)
    forms = defaultdict(list)
    with gzip.open(source / f'{LANGUAGES[lang]}.jsonl.gz') as stream:
        for line in stream:
            item = json.loads(line)
            word, pos = item['word'], item['pos']
            if pos not in PARTS or item['lang_code'] != lang:
                continue
            # Except in German, the game uppercases every form. Prefer the
            # lowercase entry, keeping title-case terms as a fallback.
            if lang != 'de' and word.istitle() and word.lower() in keys:
                keys[word] = keys[word.lower()]
            # Also keep lemmas outside the playable list if they explain a
            # playable inflection (many short roots aren't playable).
            inflections = [f['form'] for f in item.get('forms', [])
                           if f.get('form') in keys and f['form'] != word
                           and not SKIP.intersection(f.get('tags', []))
                           and not {'alternative', 'romanization', 'archaic',
                                    'obsolete', 'rare'}.intersection(f.get('tags', []))]
            if word not in keys and not inflections and not any(
                    f.get('form') in keys for f in item.get('forms', [])):
                continue
            for form in inflections:
                forms[form].append((pos, word))
            for sense in item.get('senses', []):
                tags = set(sense.get('tags', []))
                if SKIP & tags or not sense.get('glosses'):
                    continue
                gloss = ' '.join(sense['glosses'][-1].split()).replace('. .', '.')
                if not gloss or len(gloss) > 600 or 'http' in gloss:
                    continue
                refs = sense.get('form_of') or sense.get('alt_of')
                root = refs[0]['word'] if refs else None
                # Stable ordering retains source order within each priority.
                rank = 4 if UNCOMMON & tags else 0
                senses[word].append((rank, pos, gloss, root))

    def meaning(root, pos):
        matches = [s for s in senses.get(root, []) if s[1] == pos and not s[3]]
        return min(matches, key=lambda s: s[0])[2] if matches else None

    entries = {}
    for word, key in keys.items():
        if key in entries:
            continue
        candidates = []
        for rank, pos, text, root in senses[word]:
            if root and root != word:
                gloss = meaning(root, pos)
                if gloss:
                    # Fold repeated grammatical descriptions into one sense.
                    candidates.append((rank, [PARTS[pos], gloss, root]))
                    continue
                rank += 3
            entry = [PARTS[pos], text]
            if lang != 'de' and word != word.lower():
                entry.append(word)
            candidates.append((rank, entry))
        if not candidates:
            for pos, root in forms[word]:
                if gloss := meaning(root, pos):
                    candidates.append((0, [PARTS[pos], gloss, root]))

        selected = []
        for rank, entry in sorted(candidates, key=lambda c: c[0]):
            if selected and (rank >= 3 or any(e[1] == entry[1] for e in selected)):
                continue
            selected.append(entry)
            if len(selected) == 2:
                break
        if selected:
            entries[key] = selected

    if len(entries) < len(words) * 0.75:
        raise ValueError(f'Unexpectedly low coverage for {lang}: {len(entries)}')
    data = json.dumps(entries, ensure_ascii=False, separators=(',', ':')).encode()
    output = LISTS / 'definitions' / f'{lang}.json.gz'
    output.parent.mkdir(exist_ok=True)
    output.write_bytes(gzip.compress(data, compresslevel=9, mtime=0))
    print(f'{lang}: {len(entries)}/{len(words)} words, {output.stat().st_size} bytes', flush=True)


if __name__ == '__main__':
    for code in sys.argv[2:] or LANGUAGES:
        build(Path(sys.argv[1]), code)
