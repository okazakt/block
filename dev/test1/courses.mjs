import {senseDeck} from './engine.mjs'

export const courses=[
 [15,'こども ひらがな','K1'],[16,'こども カタカナ','K2'],
 [11,'こども はじめて','E1'],[12,'こども くらし','E2'],[13,'こども うごき','E3'],[14,'こども ぜんぶ','E1 E2 E3'],
 [21,'小学生 基礎','P1'],[22,'小学生 発展','P2'],
 [31,'中学 基礎','J1'],[32,'中学 標準','J2'],[33,'中学 発展','J3'],[34,'中学 すべて','J1 J2 J3'],
 [41,'高校 基礎','H1'],[42,'高校 標準','H2'],[43,'高校 発展','H3'],[47,'高校 基礎〜発展','H1 H2 H3'],
 [45,'高校 難関大標準','A1'],[46,'高校 難関大発展','A2'],[44,'高校 基礎〜難関大発展','H1 H2 H3 A1 A2'],
 [51,'社会人からの入門','P1 P2'],[52,'日常英語','J1 J2'],
 [62,'マニアック多義語','R'],[70,'すべて','J1 J2 J3 H1 H2 H3 A1 A2 R']
]
export const koreanCourses=[
 [201,'ハングル入門','KRH'],[202,'ハングル練習','KRP'],
 [203,'韓国語 入門','KR1'],[204,'韓国語 初級','KR2'],[205,'韓国語 中級','KR3'],
 [206,'日常生活','KRD'],[207,'旅行・交通','KRT'],[208,'食事・グルメ','KRF'],
 [209,'買い物','KRS'],[210,'ドラマ・恋愛','KRL'],[211,'K-POP・推し活','KRM'],
 [212,'韓国語 すべて','KR1 KR2 KR3']
]
const koreanEnglishNames=['Hangul Basics','Hangul Practice','Korean Starter','Korean Beginner','Intermediate','Daily Life','Travel','Food & Dining','Shopping','K-Drama','K-Pop','All Korean']
export const englishKorean=koreanCourses.map(([id,,packs],i)=>[id+100,koreanEnglishNames[i],id===202?packs:packs.replaceAll('KR','EK')])
export const kidsKorean=[
 [221,'えと よみ','KRHC'],[222,'えで れんしゅう','KRPC'],[223,'かんこくご と ひらがな','KRC']
]
export const englishKidsKorean=[
 [321,'Hangul Hints','EKHC'],[322,'Hangul Pictures','KRPC'],[323,'Korean Words','EKC']
]
export const isKoreanPicture=id=>[201,202,221,222,301,302,321,322].includes(id)
export function buildCourse(id,parts,conflicts,senses){
 const seen=new Set(),rows=[]
 for(const [english,japanese,excluded,base] of parts.flat()){
  const key=JSON.stringify([english,japanese])
  if(seen.has(key))continue
  seen.add(key)
  rows.push({english,japanese,...(id>=121?{reading:base}:{base}),level:id,blocked:excluded?excluded.split('|'):[]})
 }
 const deck=senseDeck(rows,id,conflicts,{...senses,extra:{}},true)
 for(const [i,tile] of deck[1].entries()){
  if(rows[i].base){
   tile.verbBase=deck[0][i].verbBase=rows[i].base
  }
  tile.originalLabel=tile.label
  if(rows[i].reading)deck[id>=200&&id<400?0:1][i].reading=rows[i].reading
  if(id<100)tile.label=japaneseDisplay(tile.label)
 }
 return deck
}

// Convert only complete numerical expressions. The original spelling remains
// the key for conflicts, history and analytics (e.g. 十分な is not 10分な).
const numberLabels=new Map([['ゼロ','0'],['零度','0度'],['零点','0点'],['零の','0の'],
 ['百','100'],['千','1,000'],['百万','100万'],['十億','10億'],['一兆','1兆']])
const digits='〇一二三四五六七八九'
for(let i=1;i<=99;i++){
 const tens=Math.floor(i/10)
 const kanji=(tens>1?digits[tens]:'')+(tens?'十':'')+(i%10?digits[i%10]:'')
 numberLabels.set(kanji,String(i))
}
for(const [kanji,value] of [...numberLabels]){
 if(!/^[一二三四五六七八九十百千万億兆]+$/.test(kanji))continue
 for(const suffix of ['の','つの','月','番目の','位','回','倍','倍に','倍の','倍になる','倍にする','代の若者','分の一']){
  numberLabels.set(kanji+suffix,suffix==='分の一'?'1/'+value:value+suffix)
 }
}
export function japaneseDisplay(label){
 return numberLabels.get(label)??label
}

// Only recommend a named progression where the courses form a sequence.
const nextRange={201:202,202:203,203:204,204:205,11:12,12:13,13:21,14:21,21:22,22:31,31:32,32:33,33:41,34:41,41:42,42:43,43:45,47:45,45:46,51:52}
export function studyAdvice({level,difficulty,ok,ng,expired,hinted,quick,seen,total,independent}){
 const attempts=ok+ng
 const accuracy=ok/attempts
 const intro=[11,14,21,31,51].includes(level)
 const easier=difficulty==='normal'||difficulty==='hard'
 const next=[...courses,...koreanCourses].find(([id])=>id===nextRange[level])
 if(attempts<10)return 'まずは一歩ずつ！ 正解モードで気になる単語の意味を確かめてみましょう。'
 if(accuracy<.6){
  if(!easier&&intro)return '少しずつ覚えていけば大丈夫！ 繰り返し挑戦して、知っている単語を増やしていきましょう！'
  const action=easier?'難易度を下げて、繰り返し挑戦してみましょう！':'焦らず繰り返し挑戦してみましょう！'
  return action+(intro?'':' 学習範囲を少し下げてみてもいいかもしれません。')
 }
 if(expired>=.2*(expired+ok))return easier?'時間切れが多めでした。難易度を下げて、読む時間を増やしてみましょう！':'正解モードで、時間切れになったペアをおさらいしてみましょう！'
 if(hinted>=ok*.3)return 'ヒントを活かせています！ 学習履歴の「ヒント後」を見直して、次は自力での正解を目指しましょう。'
 if(accuracy<.8)return '半分以上正解できました！ 学習履歴の「誤答」から、気になる単語を復習しましょう。'
 if(accuracy>=.95&&seen>=total*.8&&independent>=seen*.9&&hinted<=ok*.1&&expired===0){
  if(next)return 'この範囲でしっかり正解できています！ 次は「'+next[1]+'」に挑戦してみましょう！'
  if(difficulty!=='hard'&&difficulty!=='beginner'&&quick>=ok*.5)return '即答が多く、いい調子です！ 難易度を一段上げて挑戦してみましょう。'
 }
 if(quick>=ok*.5)return '半分以上の正解が即答でした！ この調子で、同じ範囲のいろいろな単語に挑戦しましょう。'
 return 'いい調子です！ もう少しこの範囲で、すぐに意味が浮かぶ単語を増やしていきましょう。'
}

// Reviewed spelling variants only. Keep other meanings of the English word separate.
export const spellingPairs=[
 ['plane','ひこうき','飛行機'],
 ['banana','ばなな','バナナ'],
 ['giraffe','きりん','キリン'],
 ['water','みず','水'],
 ['dog','いぬ','犬'],
 ['cat','ねこ','猫'],
 ['bird','とり','鳥'],
 ['fish','さかな','魚'],
 ['horse','うま','馬'],
 ['pig','ぶた','豚'],
 ['rabbit','うさぎ','ウサギ'],
 ['bear','くま','クマ'],
 ['mouse','ねずみ','ネズミ'],
 ['tree','き','木'],
 ['flower','はな','花'],
 ['tomato','とまと','トマト'],
 ['bread','ぱん','パン'],
 ['milk','ぎゅうにゅう','牛乳'],
 ['egg','たまご','卵'],
 ['cake','けーき','ケーキ'],
 ['eye','め','目'],
 ['ear','みみ','耳'],
 ['nose','はな','鼻'],
 ['mouth','くち','口'],
 ['hand','て','手'],
 ['foot','あし','足'],
 ['sun','たいよう','太陽'],
 ['moon','つき','月'],
 ['star','ほし','星'],
 ['sky','そら','空'],
 ['rain','あめ','雨'],
 ['snow','ゆき','雪'],
 ['red','あか','赤'],
 ['blue','あお','青'],
 ['green','みどり','緑'],
 ['white','しろ','白'],
 ['black','くろ','黒'],
 ['yellow','きいろ','黄色'],
 ['car','くるま','車'],
 ['book','ほん','本'],
 ['pencil','えんぴつ','鉛筆'],
 ['notebook','のーと','ノート'],
 ['school','がっこう','学校'],
 ['family','かぞく','家族'],
 ['room','へや','部屋'],
 ['house','いえ','家'],
 ['grass','くさ','草'],
 ['leaf','は','葉'],
 ['fruit','くだもの','果物'],
 ['vegetable','やさい','野菜'],
 ['rice','こめ','米'],
 ['meat','にく','肉'],
 ['father','ちち','父'],
 ['mother','はは','母'],
 ['baby','あかちゃん','赤ちゃん'],
 ['friend','ともだち','友達'],
 ['boy','おとこのこ','男の子'],
 ['girl','おんなのこ','女の子'],
 ['head','あたま','頭'],
 ['face','かお','顔'],
 ['arm','うで','腕'],
 ['desk','つくえ','机'],
 ['chair','いす','椅子'],
 ['bed','べっど','ベッド'],
 ['door','どあ','ドア'],
 ['window','まど','窓'],
 ['garden','にわ','庭'],
 ['kitchen','だいどころ','台所'],
 ['teacher','せんせい','先生'],
 ['cloud','くも','雲'],
 ['wind','かぜ','風'],
 ['river','かわ','川'],
 ['sea','うみ','海'],
 ['mountain','やま','山'],
 ['park','こうえん','公園'],
 ['train','れっしゃ','列車'],
 ['ball','ぼーる','ボール'],
 ['back','せなか','背中'],
 ['body','からだ','体'],
 ['spring','はる','春'],
 ['run','はしる','走る'],
 ['take','とる','取る'],
 ['make','つくる','作る'],
 ['hold','もつ','持つ'],
 ['draw','えをかく','絵を描く'],
 ['play','あそぶ','遊ぶ'],
 ['start','はじめる','始める'],
 ['finish','おえる','終える'],
 ['birthday','たんじょうび','誕生日'],
 ['work','はたらく','働く'],
 ['learn','まなぶ','学ぶ'],
 ['study','べんきょうする','勉強する'],
 ['buy','かう','買う'],
 ['sell','うる','売る'],
 ['bring','もってくる','持ってくる'],
 ['carry','はこぶ','運ぶ'],
 ['question','しつもん','質問'],
 ['answer','こたえる','答える'],
 ['weather','てんき','天気'],
 ['go','いく','行く'],
 ['come','くる','来る'],
 ['walk','あるく','歩く'],
 ['stop','とまる','止まる'],
 ['sit','すわる','座る'],
 ['stand','たつ','立つ'],
 ['eat','たべる','食べる'],
 ['drink','のむ','飲む'],
 ['sleep','ねむる','眠る'],
 ['open','あける','開ける'],
 ['close','しめる','閉める'],
 ['read','よむ','読む'],
 ['write','かく','書く'],
 ['sing','うたう','歌う'],
 ['letter','てがみ','手紙'],
 ['time','じかん','時間'],
 ['name','なまえ','名前'],
 ['night','よる','夜'],
 ['fall','あき','秋'],
 ['music','おんがく','音楽'],
]
const alternate=new Map()
for(const [en,kana,standard] of spellingPairs){
 const a='0'+JSON.stringify([en,kana]),b='0'+JSON.stringify([en,standard])
 alternate.set(a,b)
 alternate.set(b,a)
}
export function progressResult(practice,key){
 const other=alternate.get(key)
 const a=practice[key],b=other&&practice[other]
 if(!b)return a?.result
 if(!a)return b.result
 return (a.time>b.time||a.time===b.time&&key<other?a:b).result
}

// Check both faces and linked kana spellings before the current answer is recorded.
// A more recent mistake can replace the practice result, but never the lifetime count.
export function firstCorrect(history,practice,key,result){
 const correct=r=>r==='quick'||r==='answered'||r==='hinted'
 if(!correct(result))return false
 const solved=k=>history[k]?.ok>0||history['1'+k.slice(1)]?.ok>0||correct(practice[k]?.result)
 const other=alternate.get(key)
 return !solved(key)&&(!other||!solved(other))
}

// Distinct IDs keep records per language/age while sharing the original sense keys.
export const autoPaths={
 90:[21,22,31,32,33,41,42,43,45,46,62],
 91:[15,16,11,12,13,21,22,31,32,33],
 190:[101,103,102,104,111,121,112,122,113,123,114,124,125],
 191:[105,101,103,102,104,106,107,108,109,110,117,118],
 290:[201,202,203,204,205],291:[221,222,223],
 390:[301,302,303,304,305],391:[321,322,323],
 490:[401,403,402,404,411,433,412,434,413,435,414],
 491:[401,403,402,404,417,418,423],
 590:[501,503,504,505],591:[501,523],690:[601]
}
export const autoGroups={
 JP:{en:90,ko:290},'JPこども':{en:91,ko:291},
 EN:{en:190,ko:390},'EN-kids':{en:191,ko:391},
 KO:{ja:490,english:590},'KO-kids':{ja:491,english:591,hangul:690}
}
export const autoDefaults={JP:90,'JPこども':91,EN:190,'EN-kids':191,KO:490,'KO-kids':690}

// Estimate readiness from distinct pairs, never from repeated taps on a single pair.
// Quick answers can move experienced learners ahead without crediting unseen words.
export function autoProfile(stages,practice,history,kids=false){
 const scores=stages.map(keys=>{
  let successes=0,fast=0,errors=0,stable=0
  for(const key of keys){
   const p=practice[key],row=history[key]
   if(p?.result==='ng'||p?.result==='expired'){errors++;continue}
   if(!p?.result&&!row?.ok&&!row?.level)continue
   successes++
   if(p?.result==='quick')fast++
   if(row?.level>=3||p?.mastered)stable++
  }
  const accuracy=successes/Math.max(1,successes+errors)
  const goal=Math.min(keys.length,kids?32:20)
  const evidence=Math.max((successes+stable*.5)/Math.max(1,goal),fast/(kids?12:6))
  return Math.min(1,evidence,accuracy/(kids?.85:.8))
 })
 let index=0
 for(let i=0;i<scores.length;i++)if(scores[i]>=1)index=Math.min(i+1,scores.length-1)
 return {index,percent:Math.floor(scores[index]*100)}
}

export function autoPool(options,index,schedule,practice,recent,preset,kids,now=Date.now(),random=Math.random,theme=null){
 const due=[],weak=[],current=[],next=[],earlier=[],later=[],waiting=[]
 const struggling=recent.slice(-6).filter(ok=>!ok).length>=2
 for(const v of options){
  const time=schedule.get(v.sense)
  if(time>now){waiting.push(v);continue}
  if(time){
   const result=practice['0'+v.sense]?.result
   if(result==='ng'||result==='expired')weak.push(v)
   else due.push(v)
  }else if(v.band===index)current.push(v)
  else if(v.band<index)earlier.push(v)
  else if(v.band===index+1)next.push(v)
  else later.push(v)
 }
 // Let the regular custom picker apply its own category weights across
 // eligible reviews and a single sampled band of new material.
 if(preset==='custom'){
  const fresh=current.length?current:earlier.length?earlier:next
  const probe=recent.length&&!struggling&&next.length&&random()<(kids?.05:.15)*(theme==='stretch'?2:1)
  const selected=probe?next:earlier.length&&random()<.1?earlier:fresh
  if(due.length||weak.length||selected.length)return due.concat(weak,selected)
 }
 const fresh=preset==='newWords'?80:preset==='review'?20:50
 const challenge=struggling||!recent.length?0:kids?5:15
 const probe=challenge*fresh/50
 const weights=struggling?[35,40,20,0,5]:[.625*(100-fresh),.375*(100-fresh),fresh*.9-probe,probe,fresh*.1]
 const buckets=[due,weak,current,next,earlier]
 let r=random()*weights.reduce((sum,w,i)=>sum+(buckets[i].length?w:0),0)
 for(const [i,list] of buckets.entries())if(list.length&&(r-=weights[i])<0)return list
 if(waiting.length)return waiting
 if(next.length)return next
 return later.length?later:options
}
