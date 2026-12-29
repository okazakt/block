"""Run in project root with SudachiPy + sudachidict_core. See SOURCES.txt."""
import json,re
from sudachipy import dictionary
t=dictionary.Dictionary().tokenizer()
def hira(x):
 return ''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in x)
readings={}
for k in '123':
 for word,j,*_ in json.load(open('packs/KR'+k+'.json')):
  y=''.join(hira(m.reading_form()) if re.search('[一-龥々]',m.surface()) else hira(m.surface()) for m in t.tokenize(j))
  if j!=y:readings[word]=y
for word,reading in {'말':'うま','달':'つき','해':'たいよう','사람':'ひと','생선':'しょくようのさかな','저':'わたし','오빠':'あに','언니':'あね','체하다':'しょくたいする','물고기':'さかな','형':'あに','누나':'あね','돈':'おかね','열':'じゅう'}.items():
 if word in readings:readings[word]=reading
with open('packs/ko-ja-readings.json','w') as f:json.dump(readings,f,ensure_ascii=False,separators=(',',':'))
