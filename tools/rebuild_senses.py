"""Recompute Japanese WordNet exclusions from local dictionary sources."""
import collections
import json
import sys
import zipfile
from pathlib import Path

wn, omw, ej = map(Path, sys.argv[1:4])
def read(path):
    return json.loads(Path(path).read_text(encoding='utf8'))

data = read('senses.json')
words = collections.defaultdict(set)
for row in read('words.json') + read('senior.json'):
    if 'japanese' in row:
        words[row['english']].add(row['japanese'])
for word, senses in data['extra'].items():
    words[word].update(senses)
translations = collections.defaultdict(set)
for word, labels in words.items():
    for label in labels:
        translations[label].add(word)

# WordNet orders senses by frequency in its tagged corpus when available.
index = collections.defaultdict(list)
for path in wn.glob('index.*'):
    for line in path.read_text().splitlines():
        if not line or line.startswith(' '):
            continue
        word, pos, count, *fields = line.split()
        if word in words:
            for rank, offset in enumerate(fields[-int(count):], 1):
                index[offset+'-'+pos].append((word, rank))

gloss = {}
for path in ej.glob('*.txt'):
    for line in path.read_text().splitlines():
        word, _, text = line.partition('\t')
        if word in words:
            gloss[word] = text.replace('『','').replace('』','')
lemmas = collections.defaultdict(set)
with zipfile.ZipFile(omw) as archive:
    for line in archive.open('omw-1.4/jpn/wn-data-jpn.tab'):
        fields = line.decode().strip().split('\t')
        if len(fields)==3 and fields[1]=='jpn:lemma' and fields[0] in index:
            lemmas[fields[0]].add(fields[2])

avoid = collections.defaultdict(set)
for synset, labels in lemmas.items():
    for word, rank in index[synset]:
        for label in labels & translations.keys():
            if not translations[label] - {word}:
                continue
            # Require support for rarer senses, to limit unrelated exclusions.
            if rank == 1 or labels & words[word] or (len(label)>1 and label in gloss.get(word,'')):
                avoid[word].add(label)
# Exclude the Japanese adverb for "now" from the unrelated 'hardly' rule.
avoid['hardly'].discard('今')
data['avoid'] = {k:sorted(v) for k,v in sorted(avoid.items())}
Path('senses.json').write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n')
print(sum(map(len,avoid.values())), 'English/Japanese exclusion rules')
