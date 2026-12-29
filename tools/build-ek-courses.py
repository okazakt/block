"""Generate Korean courses for EN and child modes. Run after build-kr-courses.py
from the project root, passing the directory of six dictionary ZIPs.
Run node build-progress-index.mjs afterward. See SOURCES.txt for CC BY-SA 2.0 KR.
"""
import sys,pathlib
archives=sorted(pathlib.Path(sys.argv[1]).rglob('*krdict_xml_20261219_part*of6.zip'))
assert len(archives)==6
import re,json,glob,zipfile,collections,html
d=collections.defaultdict(list)
for f in archives:
 z=zipfile.ZipFile(f)
 for n in z.namelist():
  for e in z.read(n).decode().split('<LexicalEntry ')[1:]:
   def feat(x,k):
    m=re.search('att="'+k+'" val="([^"]*)',x)
    return html.unescape(m[1]) if m else ''
   w=feat(e,'writtenForm')
   for s in e.split('<Sense ')[1:]:
    eq={feat(t,'language'):feat(t,'lemma') for t in s.split('<Equivalent>')[1:]}
    if eq.get('영어'):d[w].append([eq.get('일본어',''),eq['영어'],feat(e,'pronunciation'),feat(e,'vocabularyLevel')])
import json,re,collections
D=d
def read(k):return json.load(open('packs/'+k+'.json'))
rows=sum([read('KR'+k) for k in '123'],[])
def norm(j):return ''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in j)
def candidates(w,j):
 def key(x):
  a,b,p,l=x
  return (norm(j) in norm(a),l in ['초급','중급'],l=='초급')
 return sorted(D.get(w,[]),key=key,reverse=True)
E={}
for w,j,*_ in rows:
 c=candidates(w,j)
 s=c[0][1].split(';')[0].strip() if c else '?'
 E[w]=s
for line in """안녕하세요 hello
감사합니다 thank you
미안해요 sorry
안녕 bye
괜찮아요 it's okay
주세요 please give
잘자요 good night
반가워요 nice to meet you
너 you
누구 who
어떻게 how
있다 exist
없다 absent
이틀 two days
시 city
팬미팅 fan meeting
응원봉 light stick
포토카드 photo card
뮤직비디오 music video
분식점 snack bar
커피 coffee
국내 domestic
오거리 five-way junction
싫어지다 come to dislike
입학 enrollment
중학생 middle schooler
유학생 student abroad
국물 broth
차비 fare
술자리 drinks party
자가용 private car
외출복 outdoor clothes
여행가 traveler
체하다 get indigestion
대중교통 public transit
어려워하다 find difficult
맘껏 freely
연회비 annual fee
정들다 grow attached
전자계산기 calculator
국제공항 intl. airport
정반대되다 be opposite
출현시키다 bring out
달걀 egg
책 book
내일 tomorrow
내년 next year
동생 younger sibling
사람 person
매일 every day
얼마 how much
생선 fish
국 soup
식당 restaurant
사진 photo
전화 phone
맛없다 not tasty
공짜 free
영하 below zero
하숙비 boarding fee
택배 delivery
오랜만 long time
학생증 student ID
오래간만 long time
그저께 2 days ago
병문안 hospital visit
초등학생 primary pupil
통화 phone call
통화되다 get through
실례하다 be rude
할부 installments
편식 picky eating
친정 wife's family
문병 sick visit
장단점 pros and cons
외숙모 aunt
뒷모습 back view
노약자 elderly or weak
책임감 responsibility
영양제 supplement
교통편 transport
외갓집 maternal family
교통수단 transport
귀성 homecoming
곡명 song title
코앞 right ahead
건더기 solids
바늘대 needle shaft
발아래 underfoot
승하차 getting on/off
아래윗집 neighbors
실망감 disappointment
통화료 call charge
실습비 training fee
계획성 planning
밥물 cooking water
하숙방 rented room
짝꿍 partner
모자간 mother and son
모녀간 mother and child
건넛마을 village across
모기향 mosquito coil
귀성하다 go home
공공요금 utility bills
편식하다 eat selectively
귀국하다 return home
안경다리 glasses arm
눌러쓰다 pull hat down
노랫가락 melody
버려두다 abandon
전기밥솥 rice cooker
노약자석 priority seat""".splitlines():
 w,s=line.split(' ',1);E['잘 자요' if w=='잘자요' else w]=s
E['모녀간']='mother & daughter'
def rr(w,j):
 c=candidates(w,j)
 p=(c and c[0][2]) or w
 p=re.sub('[^가-힣]','',p)
 out=''
 for i,ch in enumerate(p):
  a,b=divmod(ord(ch)-44032,588);v,t=divmod(b,28)
  if len(p)==len(w) and a in [1,4,8,10,13]:
   original=(ord(w[i])-44032)//588
   if original==a-1:a=original
  out+='g kk n d tt r m b pp s ss - j jj ch k t p h'.split()[a].replace('-','')+'a ae ya yae eo e yeo ye o wa wae oe yo u wo we wi yu eu ui i'.split()[v]+'- k k k n n n t l k m l l l p l m p p t t ng t t k t p t'.split()[t].replace('-','')
 return re.sub(r'(.)\1\1',r'\1\1',out.replace('lr','ll'))
g=collections.defaultdict(set)
for w,j,*_ in rows:
 for term in [E[w]]+(candidates(w,j)[0][1].split(';') if candidates(w,j) else []):
  if term.strip():g[term.strip().lower()].add(w)
ban=collections.defaultdict(set)
for key in ['형 오빠','누나 언니','나 저','아빠 아버지','엄마 어머니','고기 생선 물고기','책 도서','크다 커다랗다','자동차 차','밥 쌀','안녕 안녕하세요','여기 이곳','거기 그곳','노래 가요']:
 g[key]=set(key.split())&E.keys()
for group in g.values():
 for w in group:ban[w]|=group-{w}
counts=read('counts')
def write(k,a):
 counts[k]=len(a)
 open('packs/'+k+'.json','w').write(json.dumps(a,ensure_ascii=False,separators=(',',':'))+'\n')
for k in '123DTFSLM':
 write('EK'+k,[[w,E[w],'|'.join(sorted(ban[w])),rr(w,j)] for w,j,*_ in read('KR'+k)])
write('EKH',[[w,e.split()[0]+' '+rr(w,j),''] for (w,e,_),(x,j,*_) in zip(read('KRH'),rows) if w==x])
kana='いぬ ねこ うさぎ くま ぱんだ うま ぶた うし ひつじ ぞう さる とら らいおん きつね きりん へび かえる かめ さかな とり りんご ばなな ぶどう すいか いちご もも れもん みかん とまと にんじん きゅうり じゃがいも とうもろこし たまねぎ ぱん たまご ちーず ごはん らーめん けーき ぎゅうにゅう こーひー びーる ぴざ しお あめ はちみつ すぷーん はし じゅーす き はな つき ほし たいよう あめ にじまえ にじ ゆきだるま ひ いえ がっこう びょういん やま くるま ばす たくしー じてんしゃ ひこうき でんしゃ め はな くち みみ て あし あい あかちゃん かぞく おくりもの ぼうし くつ めがね かさ かばん くつした とけい かぎ ほん えんぴつ さっかー やきゅう ぎたー ぴあの かめら けいたいでんわ ぱそこん いす べっど まいく'.replace('にじまえ','くも').split()
def kid(a):return [r for r in a if r[0] not in ['맥주','와인','칼']]
for k in ['KRH','EKH','KRP']:write(k+'C',kid(read(k)))
write('EKC',kid(read('EK1')[:100]))
write('KRC',kid([[w,k,b,p] for (w,j,b,p),k in zip(rows,kana)]))
print(len(kana),counts['EKH'])
open('packs/counts.json','w').write(json.dumps(counts,separators=(',',':'))+'\n')
