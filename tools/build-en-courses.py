"""Run with a directory containing wn-data-{eng,jpn}.tab (see SOURCES.txt).
Requires SudachiPy and sudachidict_core. Then run node build-progress-index.mjs.
"""
from pathlib import Path
import sys
inputs = Path(sys.argv[1]).resolve()
from sudachipy import dictionary
import collections,json,re,os
os.chdir(Path(__file__).resolve().parents[1])
def load(k):return json.load(open('packs/'+k+'.json'))
counts=load('counts')
def save(k,rows):
 counts[k]=len(rows)
 open('packs/'+k+'.json','w').write(json.dumps(rows,ensure_ascii=False,separators=(',',':'))+'\n')
kana="""apple あっぷる banana ばなな camera かめら tomato とまと lemon れもん hotel ほてる taxi たくしー bus ばす cake けーき coffee こーひー milk みるく cookie くっきー
orange おれんじ juice じゅーす melon めろん ice-cream あいすくりーむ chocolate ちょこれーと pizza ぴざ salad さらだ soup すーぷ sandwich さんどいっち cheese ちーず butter ばたー yogurt よーぐると
piano ぴあの guitar ぎたー violin ばいおりん drum どらむ tennis てにす soccer さっかー golf ごるふ ball ぼーる team ちーむ sports すぽーつ
door どあ table てーぶる chair ちぇあ sofa そふぁ bed べっど lamp らんぷ curtain かーてん desk ですく pen ぺん pencil ぺんしる notebook のーとぶっく card かーど
robot ろぼっと rocket ろけっと radio らじお computer こんぴゅーたー mouse まうす keyboard きーぼーど internet いんたーねっと game げーむ video びでお
shirt しゃつ skirt すかーと coat こーと dress どれす sweater せーたー jacket じゃけっと belt べると bag ばっぐ socks そっくす
panda ぱんだ koala こあら penguin ぺんぎん lion らいおん gorilla ごりら hamster はむすたー
park ぱーく tunnel とんねる elevator えれべーたー restaurant れすとらん pool ぷーる museum みゅーじあむ
shower しゃわー shampoo しゃんぷー brush ぶらし towel たおる cup かっぷ bottle ぼとる glass ぐらす spoon すぷーん fork ふぉーく knife ないふ""".split()
h=[[x,y,''] for x,y in zip(kana[::2],kana[1::2])]
save('NH',h);save('NK',[[x,''.join(chr(ord(c)+96) if 'ぁ'<=c<='ん' else c for c in y),b] for x,y,b in h])
def words(lang):
 d=collections.defaultdict(set)
 for line in open(inputs / f'wn-data-{lang}.tab'):
  v=line.strip().split('\t')
  if len(v)==3 and v[1].endswith('lemma'):d[v[0]].add(v[2].replace('_',' '))
 return d
j,e=map(words,['jpn','eng'])
jp=collections.defaultdict(set)
for k in j.keys()&e.keys():
 for w in j[k]:jp[w].update(e[k])
t=dictionary.Dictionary().tokenizer()
r=load('readings')
def hira(x):return ''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in x)
def read(y):return r.get(y) or ''.join(hira(m.reading_form()) if re.search('[一-龥々]',m.surface()) else hira(m.surface()) for m in t.tokenize(y))
a={}
for s in 'P1 P2 J1 J2 J3 H1 H2 H3'.split():
 for x,y,b,*_ in load(s):
  if not s.startswith('P') and (x not in jp.get(y,[]) or len(y)<2):continue
  if not re.fullmatch('[ぁ-んァ-ヶー一-龥々]{1,7}',y) or not re.fullmatch('[a-zA-Z -]{1,15}',x):continue
  z=read(y)
  if re.fullmatch('[ぁ-んー]{1,10}',z):a.setdefault(y,[x,y,b,z])
basic=set(a) & {y for k in ['P1','P2'] for _,y,*_ in load(k)}
for item in """train 電車 でんしゃ
homework 宿題 しゅくだい
ticket 切符 きっぷ
entrance 入口 いりぐち
exit 出口 でぐち
toilet トイレ といれ
hospital 病院 びょういん
doctor 医者 いしゃ
station 駅 えき
chopsticks 箸 はし
bridge 橋 はし
umbrella 傘 かさ
Japan 日本 にほん
Japanese 日本語 にほんご
English 英語 えいご
breakfast 朝ご飯 あさごはん
dinner 晩ご飯 ばんごはん
school 学校 がっこう
student 学生 がくせい
teacher 先生 せんせい
library 図書館 としょかん
subway 地下鉄 ちかてつ
airport 空港 くうこう
wallet 財布 さいふ
convenience-store コンビニ こんびに
bath お風呂 おふろ
rice ご飯 ごはん
money お金 おかね
name 名前 なまえ
today 今日 きょう
tomorrow 明日 あした
yesterday 昨日 きのう""".splitlines():
 x,y,z=item.split()
 basic.add(y)
 a[y]=[x.replace('-',' '),y,a.get(y,['','',''])[2],z]
# Use unambiguous English cues when an isolated English lemma is misleading.
for y, cue in {
 '携帯電話':'cell phone','外国人':'foreigner','荷物':'luggage','文字':'character',
 '田舎':'countryside','思う':'think','品物':'goods','商品':'product','主人':'master',
 '分かる':'understand','近い':'near','覚える':'memorize','危険':'danger',
 '冷たい':'cold to touch','寒い':'cold weather','見る':'see','楽器':'instrument',
 '面白い':'interesting','歩く':'to walk','散歩':'a stroll','絵を描く':'draw'
}.items():
 if y in a:a[y][0]=cue
base=[v for y,v in a.items() if y in basic]
everyday=set("""学校 教室 教科書 大学 高校 中学校 小学校 生徒 入学 卒業 教育 留学 文学 体育 国語 漢字 文字 言葉 会話 発音 作文 辞書 英会話 練習 問題 用意 予定 仕事 会社 会社員 社員 工場 店員 郵便局 銀行 警察署
家事 料理 食事 食堂 食品 食料 食器 台所 砂糖 塩 胡椒 紅茶 緑茶 お茶 弁当 牛肉 豚肉 鶏肉 寿司 刺身 醤油 豆腐 玉ねぎ 玉子 人参 飲み物 食べ物 買い物 値段 商品 品物 注文 料金 現金 小銭 会計
月曜日 火曜日 水曜日 木曜日 金曜日 土曜日 日曜日 今月 来月 先月 先週 今週 来週 去年 今年 来年 昨夜 今夜 今朝 毎日 毎朝 毎晩 毎週 毎月 毎年 来春 午前 正午 半分 一緒 最初 最後 今度 何時 何分 時刻 時代
両親 兄 姉 弟 妹 祖父 祖母 孫 子供 子ども 大人 男性 女性 友人 主人 夫 妻 結婚 家庭 親切 元気 病気 怪我 薬 眼鏡 帽子 洋服 靴 靴下 洗濯 掃除 石鹸 写真 写真機 携帯電話 番号 住所 荷物 切手 封筒
自転車 自動車 飛行場 船 乗り物 運転 交通 交差点 信号 道路 階段 建物 玄関 近所 町 都市 田舎 国 海外 外国 外国人 大使館 出発 到着 散歩 温泉 景色 海岸 自然 空気 台風 地震 晴れ 曇り 天気予報
野球 水泳 運動場 趣味 試合 休み 昼休み 夏休み 冬休み 音 楽器 歌手 映画館 漫画 小説 雑誌 人気 有名 好き 嫌い 大好き 上手 下手 大丈夫 大切 便利 簡単 静か 安全 危険 必要 無料 自由
高い 安い 長い 短い 大きい 小さい 暑い 寒い 暖かい 涼しい 冷たい おいしい 早い 速い 遅い 良い 悪い 新しい 古い 楽しい 嬉しい 悲しい 忙しい 難しい 面白い 近い 遠い 強い 弱い 見る 聞く 話す 貸す 借りる 帰る 帰宅 会う 泳ぐ 起きる 寝る 違う 乗る 降りる 待つ 入る 出る 教える 習う 忘れる 覚える 使う 選ぶ 探す 分かる 思う""".split())
chars=collections.Counter(''.join(a))
def rank(v):
 x,y,b,z=v
 k=re.findall('[一-龥]',y)
 return len(z)+len(k)*2+sum(10/(1+chars[c]) for c in k)+(0 if k else 3)
second=[v for y,v in a.items() if y in everyday-basic]
remaining=sorted([v for y,v in a.items() if y not in everyday|basic],key=rank)

def thirds(rows):
 return [rows[i*len(rows)//3:(i+1)*len(rows)//3] for i in range(3)]

def compounds(rows):
 return [[y,z,''] for x,y,b,z in rows if re.fullmatch('[一-龥々]{2,4}',y)]

for i,rows in enumerate([base,second]+thirds(remaining),1):
 save('NV'+str(i),rows)
for i,rows in enumerate([compounds(base)]+thirds(compounds(second+remaining)),1):
 save('NC'+str(i),rows)
open('packs/counts.json','w').write(json.dumps(counts,separators=(',',':'))+'\n')
