import {senseDeck} from './engine.mjs'

export const courses=[
 [11,'こども はじめて','E1'],[12,'こども くらし','E2'],[13,'こども うごき','E3'],[14,'こども ぜんぶ','E1 E2 E3'],
 [21,'小学生 基礎','P1'],[22,'小学生 発展','P2'],
 [31,'中学 基礎','J1'],[32,'中学 標準','J2'],[33,'中学 発展','J3'],[34,'中学 すべて','J1 J2 J3'],
 [41,'高校 基礎','H1'],[42,'高校 標準','H2'],[43,'高校 発展','H3'],[44,'高校 すべて','H1 H2 H3 A1 A2'],
 [45,'難関大 論説','A1'],[46,'難関大 社会・科学','A2'],
 [51,'社会人からの入門','P1 P2'],[52,'日常英語','J1 J2'],
 [62,'マニアック多義語','R'],[70,'すべて','J1 J2 J3 H1 H2 H3 A1 A2 R']
]
export function buildCourse(id,parts,conflicts,senses){
 const seen=new Set(),rows=[]
 for(const [english,japanese,excluded,base] of parts.flat()){
  const key=JSON.stringify([english,japanese])
  if(seen.has(key))continue
  seen.add(key)
  rows.push({english,japanese,base,level:id,blocked:excluded?excluded.split('|'):[]})
 }
 const deck=senseDeck(rows,id,conflicts,{...senses,extra:{}},true)
 for(const [i,tile] of deck[1].entries()){
  if(rows[i].base){
   tile.verbBase=deck[0][i].verbBase=rows[i].base
  }
  tile.originalLabel=tile.label
  tile.label=japaneseDisplay(tile.label)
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
const nextRange={11:12,12:13,13:21,14:21,21:22,22:31,31:32,32:33,33:41,34:41,41:42,42:43,43:45,51:52}
export function studyAdvice({level,difficulty,ok,ng,expired,hinted,quick,seen,total,independent}){
 const attempts=ok+ng
 const accuracy=ok/attempts
 const intro=[11,14,21,31,51].includes(level)
 const easier=difficulty!=='easy'
 const next=courses.find(([id])=>id===nextRange[level])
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
  if(difficulty!=='hard'&&quick>=ok*.5)return '即答が多く、いい調子です！ 難易度を一段上げて挑戦してみましょう。'
 }
 if(quick>=ok*.5)return '半分以上の正解が即答でした！ この調子で、同じ範囲のいろいろな単語に挑戦しましょう。'
 return 'いい調子です！ もう少しこの範囲で、すぐに意味が浮かぶ単語を増やしていきましょう。'
}
