"""Build PairWords KR packs from the six Korean Basic Dictionary XML ZIPs.
Pass a directory holding the 2026-12-19 archives. Run node build-progress-index.mjs
afterwards. Source and adapted vocabulary: CC BY-SA 2.0 KR, see SOURCES.txt.
"""
from pathlib import Path
import sys,os,collections,json,zipfile,re,random
import xml.etree.ElementTree as ET

archives=sorted(Path(sys.argv[1]).resolve().rglob('*krdict_xml_20261219_part*of6.zip'),key=lambda p:p.name[-8:])
os.chdir(Path(__file__).resolve().parents[1])
assert len(archives)==6
tags={}
src=[]
def get(e,k):
 return next((a.get('val','') for a in e.iterfind('feat') if a.get('att')==k),'')
for path in archives:
 with zipfile.ZipFile(path) as z:
  for f in z.namelist():
   for _,e in ET.iterparse(z.open(f)):
    if e.tag!='LexicalEntry':continue
    l=get(e,'vocabularyLevel')
    if l in ('초급','중급') and get(e,'lexicalUnit')=='단어':
     uid=e.get('val')
     tags[uid]=get(e,'semanticCategory')+' '+get(e,'subjectCategiory')
     w=get(e.find('Lemma'),'writtenForm')
     pr=[get(v,'pronunciation') for v in e.findall('WordForm') if get(v,'type')=='발음']
     ja=next((get(v,'lemma') for v in e.iterfind('Sense/Equivalent') if get(v,'language')=='일본어'),'')
     j=re.sub('^[ぁ-んー]+【([^】]+)】',r'\1',ja.split('。')[0].strip())
     if '・' in j and '【' in ja:j=j.split('・')[0]
     if any(pr) and re.fullmatch('[가-힣]{1,6}',w) and re.fullmatch('[一-龥々ぁ-んァ-ヶー]{1,7}',j):
      src.append(dict(id=uid,ko=w,level=l,pos=get(e,'partOfSpeech'),pronunciation=pr[0],draft=j,source=ja))
    e.clear()
src.sort(key=lambda x:x['level']!='초급')
pics="""🐶개犬 🐱고양이猫 🐰토끼うさぎ 🐻곰クマ 🐼판다パンダ 🐴말馬 🐷돼지豚 🐮소牛 🐑양羊 🐘코끼리ゾウ
🐒원숭이サル 🐯호랑이トラ 🦁사자ライオン 🦊여우キツネ 🦒기린キリン 🐍뱀ヘビ 🐸개구리カエル 🐢거북이カメ 🐟물고기魚 🐦새鳥
🍎사과りんご 🍌바나나バナナ 🍇포도ぶどう 🍉수박スイカ 🍓딸기いちご 🍑복숭아桃 🍋레몬レモン 🍊귤みかん 🍅토마토トマト 🥕당근にんじん
🥒오이きゅうり 🥔감자じゃがいも 🌽옥수수とうもろこし 🧅양파玉ねぎ 🍞빵パン 🥚달걀卵 🧀치즈チーズ 🍚밥ご飯 🍜라면ラーメン 🍰케이크ケーキ
🥛우유牛乳 ☕커피コーヒー 🍺맥주ビール 🍕피자ピザ 🧂소금塩 🍬사탕あめ 🍯꿀はちみつ 🥄숟가락スプーン 🥢젓가락箸 🥤주스ジュース
🌳나무木 🌸꽃花 🌙달月 ⭐별星 ☀️해太陽 🌧️비雨 ☁️구름雲 🌈무지개虹 ⛄눈사람雪だるま 🔥불火
🏠집家 🏫학교学校 🏥병원病院 🏔️산山 🚗자동차自動車 🚌버스バス 🚕택시タクシー 🚲자전거自転車 ✈️비행기飛行機 🚆기차列車
👀눈目 👃코鼻 👄입口 👂귀耳 ✋손手 🦶발足 ❤️사랑愛 👶아기赤ちゃん 👪가족家族 🎁선물贈り物
👒모자帽子 👟신발靴 👓안경眼鏡 ☂️우산傘 🎒가방かばん 🧦양말靴下 ⌚시계時計 🔑열쇠鍵 📖책本 ✏️연필鉛筆
⚽축구サッカー ⚾야구野球 🎸기타ギター 🎹피아노ピアノ 📷카메라カメラ 📱휴대폰携帯電話 💻컴퓨터パソコン 🪑의자椅子 🛏️침대ベッド 🎤마이크マイク"""
P={w:(e,j) for e,w,j in re.findall('([^가-힣 ]+?)([가-힣]+)([^가-힣 ]+)',pics.replace('\n',' '))}
assert len(P)==100
intro="""안녕하세요こんにちは 감사합니다ありがとう 미안해요ごめんなさい 네はい 아니요いいえ 안녕バイバイ 괜찮아요大丈夫です 주세요ください 잘자요おやすみ 반가워요会えて嬉しい
나私 저私（丁寧） 우리私たち 너君 친구友達 사람人 남자男性 여자女性 아이子ども 이름名前
아버지父 어머니母 아빠パパ 엄마ママ 형兄（男性から） 오빠兄（女性から） 누나姉（男性から） 언니姉（女性から） 동생弟や妹 할머니祖母
오늘今日 내일明日 어제昨日 지금今 아침朝 점심昼食 저녁夕方 밤夜 시간時間 주말週末
월요일月曜日 화요일火曜日 수요일水曜日 목요일木曜日 금요일金曜日 토요일土曜日 일요일日曜日 매일毎日 올해今年 다음次
하나ひとつ 둘ふたつ 셋みっつ 넷よっつ 다섯いつつ 여섯むっつ 일곱ななつ 여덟やっつ 아홉ここのつ 열とお
여기ここ 거기そこ 저기あそこ 어디どこ 언제いつ 왜なぜ 누구だれ 뭐何 어떻게どうやって 얼마いくら
앞前 뒤後ろ 위上 아래下 안中 밖外 오른쪽右側 왼쪽左側 옆隣 사이間
한국韓国 일본日本 한국어韓国語 일본어日本語 영어英語 서울ソウル 나라国 외국外国 여행旅行 지도地図
역駅 지하철地下鉄 공항空港 호텔ホテル 길道 화장실トイレ 식당食堂 가게店 시장市場 편의점コンビニ
돈お金 카드カード 가격値段 표切符 여권パスポート 짐荷物 방部屋 문ドア 창문窓 물水
고기肉 생선食用の魚 과일果物 채소野菜 음식食べ物 김치キムチ 김밥のり巻き 차お茶 국汁物 설탕砂糖
사진写真 영화映画 음악音楽 노래歌 드라마ドラマ 춤ダンス 공연公演 가수歌手 배우俳優 팬ファン
선생님先生 학생学生 회사会社 일仕事 공부勉強 질문質問 대답返事 전화電話 번호番号 주소住所
봄春 여름夏 가을秋 겨울冬 날씨天気 바다海 강川 하늘空 바람風 공원公園
가다行く 오다来る 먹다食べる 마시다飲む 보다見る 듣다聞く 말하다話す 읽다読む 쓰다書く 자다寝る
일어나다起きる 앉다座る 걷다歩く 뛰다走る 만나다会う 사다買う 팔다売る 주다あげる 받다受け取る 기다리다待つ
하다する 있다ある 없다ない 알다知っている 모르다知らない 배우다習う 만들다作る 열다開ける 닫다閉める 좋아하다好む
좋다良い 나쁘다悪い 크다大きい 작다小さい 많다多い 적다少ない 비싸다高価だ 싸다安い 맛있다おいしい 맛없다まずい
덥다暑い 춥다寒い 예쁘다きれいだ 귀엽다かわいい 쉽다簡単だ 어렵다難しい 빠르다速い 느리다遅い 가깝다近い 멀다遠い"""
def parse(s):return dict(re.fullmatch('([가-힣]+)(.+)',x).groups() for x in s.split())
base={w:j for w,(e,j) in P.items()}|parse(intro)
assert len(base)==300,len(base)
extra=parse("""콘서트コンサート 아이돌アイドル 응원応援 무대ステージ 앨범アルバム 신곡新曲 가사歌詞 안무振り付け 댄스ダンス 멤버メンバー 데뷔デビュー 그룹グループ 공연장公演会場 팬미팅ファンミーティング 응원봉ペンライト 매진売り切れ 예매前売り予約 사인회サイン会 최애一番の推し 굿즈グッズ 티켓チケット 음원音源 생방송生放送 컴백カムバック 포토카드フォトカード 연습생練習生 뮤직비디오音楽ビデオ 관객観客 좌석座席 인기人気 노래방カラオケ""")
fix=parse('줄거리あらすじ 한류韓流 소감感想 남녀男女 참외マクワウリ 주무시다お休みになる 바닥床 목도리マフラー 흐리다曇っている 영화관映画館 사랑하다愛する')
D={}; synonyms=collections.defaultdict(set)
for x in src:
 w=x['ko']; j=x['draft']
 if x['pos'] not in '명사 동사 형용사 부사'.split():continue
 if not re.fullmatch('[가-힣ː]+',x['pronunciation']):continue
 if len(j)==1 and x['pos']!='명사' or j.startswith(('御','為')):continue
 if w not in D:D[w]=x
 synonyms[w].update(re.findall('【([^】]+)】',x['source']))
pron={x['ko']:x['pronunciation'] for x in reversed(src)}
pron.update({'눈':'눈','말':'말','사과':'사과','배':'배','차':'차','읽다':'익따','있다':'읻따','없다':'업따','좋다':'조타','맛있다':'마싣따','맛없다':'마덥따','안녕하세요':'안녕하세요','감사합니다':'감사함니다','괜찮아요':'괜차나요','잘자요':'잘자요','반가워요':'반가워요','고양이':'고양이','학교':'학꾜','응원봉':'응원봉','안무':'안무','최애':'최애','연습생':'연습쌩'})
# Approximate the dictionary's surface pronunciation in Japanese kana.
kana=['アイウエオ','カキクケコ','ガギグゲゴ','ナニヌネノ','タティトゥテト'.replace('ティトゥ','チツ'),'ダヂヅデド','ラリルレロ','マミムメモ','パピプペポ','バビブベボ','サシスセソ','チャ チ チュ チェ チョ'.split(),'ジャ ジ ジュ ジェ ジョ'.split(),'ハヒフヘホ']
def reading(w):
 out='';prev=0
 for i,ch in enumerate(pron.get(w,w).replace('ː','')):
  if not '가'<=ch<='힣':continue
  a,t=divmod(ord(ch)-44032,28);c,v=divmod(a,21)
  voiced=i and prev in [0,4,8,16,21]
  k=[2 if voiced else 1,1,3,5 if voiced else 4,4,6,7,9 if voiced else 8,8,10,10,0,12 if voiced else 11,11,11,1,4,8,13][c]
  if i and prev==0 and c in [1,4,8,10,13] and not out.endswith('ッ'):out+='ッ'
  row=kana[k]
  j=[0,3,0,3,4,3,4,3,4,0,3,3,4,2,4,3,1,2,2,1,1][v]
  if v in (2,3,6,7,12,17):
   y={0:'ャ',3:'ェ',4:'ョ',2:'ュ'}[j]
   syl=({'ャ':'ヤ','ェ':'イェ','ョ':'ヨ','ュ':'ユ'}[y] if not k else row[1]+y)
  elif v in (9,10,11,14,15,16):
   y={0:'ァ',3:'ェ',4:'ォ',1:'ィ'}[j]
   syl='ワ' if not k and v==9 else row[2]+y
  elif v==19 and k==0:syl='ウィ'
  elif j==1 and k in (4,5):syl='ティ' if k==4 else 'ディ'
  elif j==2 and k in (4,5):syl='トゥ' if k==4 else 'ドゥ'
  else:syl=row[j]

  out+=syl+('' if not t else 'ン' if t in [4,5,6,21] else 'ル' if t==8 else 'ム' if t==16 else 'プ' if t in [17,18,26] else 'ク' if t in [1,2,3,9,24] else 'ッ')
  prev=t
 return manual.get(w,out)
manual=parse('거북이コブギ 뒤トゥイ 뛰다ティダ 편의점ピョニジョム 여권ヨックォン 엄마オンマ 메뉴メニュー 고맙다コマプタ 어머니オモニ 할머니ハルモニ 문ムン 식당シクタン 회의フェイ 의사ウィサ 학교ハッキョ 영화관ヨンファグァン 사과サグァ 개ケ 안녕하세요アンニョンハセヨ 감사합니다カムサハムニダ 괜찮아요ケンチャナヨ 좋아하다チョアハダ 축구チュック 읽다イクタ 한국ハングク 한국어ハングゴ 일본어イルボノ 일본イルボン 고양이コヤンイ 우유ウユ 귀クィ 시계シゲ 의자ウィジャ 저녁チョニョク 토끼トッキ 코끼리コッキリ 돼지テジ 포도ポド 딸기タルギ 떡볶이トッポッキ 김밥キンパプ 오빠オッパ 언니オンニ 할머니ハルモニ 할아버지ハラボジ 동생トンセン 커피コピ 물ムル 빵パン 치즈チジュ 피자ピジャ 컴퓨터コンピュト')
def tag(w):return tags[D[w]['id']] if w in D else ''
topics=['주생활|일상생활|주거|가사|가족|건강|날씨','교통|여행|위치|길찾기|숙박','식생활|요리|음식','물건 사기|의생활|경제 수단|쇼핑','감정|인간관계|연애|결혼|성격','대중 문화|공연과 감상|음악']
def score(w):
 t=tag(w)
 return (not any(re.search(x,t) for x in topics), t.endswith(' '),len(w)+len(D[w]['draft'])/2,randoms[w])
random.seed(42)
randoms={w:random.random() for w in D}
pools=[base,{},dict(extra)]
for i,l in enumerate(['초급','중급'],1):
 for w in sorted(D,key=score):
  x=D[w]
  if x['level']!=l or w in base or w in extra or len(w)>5 or len(reading(w))>10:continue
  pools[i][w]=fix.get(w,x['draft'])
  if len(pools[i])==[0,1500,2000][i]:break
allw=base|pools[1]|pools[2]
subjects=['집 방 문 전화 의자 침대 친구 가족 학교 아침 물 책 집안일','공항 역 비행기 버스 택시 여행 여권 호텔 지도 기차 지하철 길 표 짐 주소','밥 고기 물 차 우유 주스 커피 숟가락 젓가락 식당 음식 과일 채소 김치 김밥','가격 가게 돈 카드 시장 편의점 선물 모자 가방 신발 시계 사다 팔다 비싸다 싸다','사랑 사랑하다 좋아하다 배우 드라마 영화 만나다 친구 선물 남자 여자 기다리다 미안해요','가수 음악 노래 춤 공연 팬 무대 기타 피아노 마이크 사진']
groups=[]
for i,rx in enumerate(topics):
 a=subjects[i].split()+ (list(extra) if i==5 else [])+[w for w in allw if re.search(rx,tag(w))]
 if i==5:a=[w for w in a if w in extra or w in subjects[5].split() or re.search("歌|流行|応援|曲|入場|出演|演奏|開催|演出|音楽|観覧|感想|順位|感動|動画|アルバム|文化|作詞|歌詞|韓流|鍵盤|リクエスト|字幕|歌謡|音楽|高音|低音|登場",allw.get(w,""))]
 groups.append({w:allw[w] for w in dict.fromkeys(a) if w in allw})
idx=collections.defaultdict(set)
for w,j in allw.items():
 for gloss in synonyms[w]|{j}:idx[gloss].add(w)
def row(w,j):
 ban=set().union(*(idx[g] for g in synonyms[w]|{j}))-{w}
 return [w.replace('잘자요','잘 자요'),j,'|'.join(sorted(ban)),reading(w)]
def write(k,v):
 print(k,len(v))
 c[k]=len(v)
 Path('packs/'+k+'.json').write_text(json.dumps(v,ensure_ascii=False,separators=(',',':'))+'\n')
c=json.load(open('packs/counts.json'))
for key,pool in zip('123DTFSLM',pools+groups):write('KR'+key,[row(w,j) for w,j in pool.items()])
write('KRH',[[w,e+' '+reading(w),''] for w,(e,j) in P.items()])
practice="""🦆오리 🐔닭 🐣병아리 🐺늑대 🦓얼룩말 🦌사슴 🐿️다람쥐 🐭쥐 🦇박쥐 🦉부엉이
🐧펭귄 🐬돌고래 🐳고래 🦈상어 🐙문어 🦀게 🦐새우 🦑오징어 🐌달팽이 🦋나비
🐝벌 🐜개미 🦟모기 🐞무당벌레 🕷️거미 🦖공룡 🦔고슴도치 🦘캥거루 🦍고릴라 🐊악어
🍍파인애플 🥝키위 🫐블루베리 🍒체리 🍆가지 🥦브로콜리 🌶️고추 🧄마늘 🍄버섯 🥜땅콩
🥐크루아상 🍔햄버거 🍟감자튀김 🌭핫도그 🍣초밥 🍤새우튀김 🥟만두 🍫초콜릿 🍦아이스크림 🍪과자
🧊얼음 💧물 🍵차 🍷와인 🍴포크 🥣그릇 🔪칼 🍳프라이팬 🧈버터 🍜국수
🌍지구 🌊파도 ⛵배 🏝️섬 🌋화산 🏜️사막 ⚡번개 🌪️회오리바람 ❄️눈송이 🌻해바라기
🌵선인장 🍁단풍잎 🌹장미 🌲소나무 🛣️도로 🚇지하철 🚁헬리콥터 🚀로켓 🚑구급차 🚒소방차
🚓경찰차 🏨호텔 🏦은행 🏭공장 ⛺텐트 🚪문 🪟창문 🚽변기 🛁욕조 🧼비누
🪥칫솔 🧻휴지 🧹빗자루 🧲자석 ✂️가위 🔨망치 🔒자물쇠 💡전구 🔋건전지 📺텔레비전"""
practice=practice.replace('🍜국수','🥗샐러드')
more={x.group(2):x.group(1) for x in re.finditer(r'([^가-힣\s]+)([가-힣]+)',practice)}
practiceRows={w:e for w,(e,j) in P.items()}|more
assert len(set(practiceRows.values()))==len(practiceRows)==200
write('KRP',[[w,e,''] for w,e in practiceRows.items()])
Path('packs/counts.json').write_text(json.dumps(c,separators=(',',':'))+'\n')
