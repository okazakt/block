import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {englishCourses,kidsOnly} from './en.mjs'
import {englishKorean,kidsKorean,englishKidsKorean,isKoreanPicture,courses,buildCourse,koreanCourses} from './courses.mjs'
import {splitDeck,initial,match,candidates,beginnerDraw} from './engine.mjs'
const json=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url)))
const conflicts=json('conflicts'),senses=json('senses'),counts=json('packs/counts')
const progress=json('packs/progress')
for(const key of Object.keys(counts))assert.deepEqual(progress[key],json('packs/'+key).map(row=>row.slice(0,2)))
for(const [id,label,names] of [...courses,...englishCourses,...kidsOnly,...koreanCourses,...kidsKorean,...englishKorean,...englishKidsKorean]){
 const keys=names.split(' ')
 const deck=buildCourse(id,keys.map(k=>json('packs/'+k)),conflicts,senses)
 assert.equal(deck[0].length,keys.reduce((n,k)=>n+counts[k],0))
 for(const v of deck[0]){
  assert.equal(v.links.size,1)
  assert(!v.ban.has([...v.links][0]))
 }
 if(id>=300&&!isKoreanPicture(id))for(const v of deck[0])assert.match(v.reading,/^[a-z]+$/)
 if(id>=203&&id<300&&!isKoreanPicture(id))for(const v of deck[0])assert.match(v.reading,/^[ァ-ヺー]+$/)
 if(id>=121&&id<200)for(const v of deck[1]){
  assert.match(v.reading,/^[ぁ-んー]+$/)
  assert(!v.verbBase)
 }
 if(id>=111&&id<=115)for(const v of deck[1])assert(!v.reading)
 const teams=splitDeck(deck)
 console.log(label,deck[0].length,teams.map(t=>t[0].length))
 for(const pool of [deck,...teams])for(let i=0;i<(pool[0].length<100?50:1);i++){
  const board=initial(pool,true);assert(board.length>=10)
  for(const a of board)for(const b of board)if(a!==b)assert(!a.ban.has(b)&&!match(a,b))
 }
 const word=(en,ja)=>deck[0].find(v=>v.label===en&&[...v.links][0].label===ja)
 if(id===13){
  // A real duel split where picking take, play, stop and start left only nine tiles.
  const labels='go stand walk study make take bring play close sing fall open stop drink start carry run eat answer sleep'.split(' ')
  const left=labels.map(name=>deck[0].find(v=>v.label===name))
  const order='fall take play sing walk answer stop start'.split(' ')
  const board=initial([left,left.map(v=>[...v.links][0])],true,options=>
   order.map(name=>options.find(v=>v.label===name)).find(Boolean)||options[0])
  assert(board.length>=10)
  for(const a of board)for(const b of board)if(a!==b)assert(!a.ban.has(b)&&!match(a,b))
 }
 if(id===14){
  assert.equal(deck[0].length,120)
  assert(word('nose','はな').ban.has(word('flower','はな')))
 }
 if(id===70){
  const all=new Set(deck[0].map(v=>v.label))
  for(const k of Object.keys(counts).filter(k=>!k.startsWith('K')&&!k.startsWith('N')&&!k.startsWith('EK')))for(const [en] of json('packs/'+k))assert(all.has(en),en)
 }
 if(id===45) {
  assert(word('reflective','思索的な').ban.has(word('reflective','光を反射する')))
  assert(word('priceless','非常に貴重な').ban.has(word('invaluable','非常に貴重な')))
 }
 if(id===46){
  assert(word('stature','身長').ban.has(word('stature','社会的地位')))
  assert(word('pedestrian','歩行者').ban.has(word('pedestrian','平凡な')))
  assert(word('sinister','不吉な').ban.has(word('ominous','不吉な')))
 }
 if(id===45){
  assert(word('transcript','成績証明書').ban.has(word('transcript','発言の書き起こし')))
  assert(word('diligent','勤勉な').ban.has(word('industrious','勤勉な')))
 }
 if(id===46){
  assert(word('complimentary','無料の').ban.has(word('complimentary','称賛の')))
  assert(word('conservatory','音楽学校').ban.has(word('conservatory','温室')))
 }
 if(id===44)assert(word('complimentary','無料の').ban.has(word('complementary','互いに補う')))
 if(id===45){
  assert(word('narrowly','かろうじて').ban.has(word('narrowly','限定的に')))
  assert(word('gracious','礼儀正しい').ban.has(word('courteous','礼儀正しい')))
 }
 if(id===46)assert(word('radiant','光を放つ').ban.has(word('radiant','喜びに満ちた')))
 if(id===47)assert.equal(deck[0].length,8091)
 if(id===44)assert.equal(deck[0].length,9391)
 if(id===45||id===46)assert.equal(deck[0].length,650)
 if([44,46,70].includes(id)){
  assert(word('stringent','厳格な').ban.has(word('rigorous','厳密な')))
  assert(word('mediation','調停').ban.has(word('arbitration','仲裁')))
 }
 if([44,45,70].includes(id)){
  assert(word('discriminate','差別する').ban.has(word('discriminate','見分ける')))
  if(id!==45)assert(word('inclination','傾向').ban.has(word('propensity','傾向')))
  assert(word('converse','逆の').ban.has(word('converse','会話する')))
  if(id!==45)assert(word('tangible','触れられる').ban.has(word('palpable','はっきり感じられる')))
  assert(word('infer','推論する').ban.has(word('deduce','演繹する')))
  assert(word('abstract','抽象的な').ban.has(word('abstract','要旨')))
  assert(word('mitigate','軽減する').ban.has(word('alleviate','和らげる')))
 }
 if([44,45,70].includes(id)){
  assert(word('astronomical','莫大な').ban.has(word('astronomical','天文学の')))
  assert(word('landslide','圧勝').ban.has(word('landslide','地滑り')))
  assert(word('navigate','道を見つけて進む').ban.has(word('navigate','うまく切り抜ける')))
  assert(word('subsidy','補助金'))
 }
 if([44,70].includes(id))assert(word('perennial','多年生の').ban.has(word('perennial','長年続く')))
 if(id===70)assert(word('attribute','属性').ban.has(word('attribute','～に帰する')))
 if(id===11)assert(word('nose','はな').ban.has(word('flower','はな')))
 if(id===31)assert(word('went','行く（過去）')&&!word('gone','行く（過去分詞）'))
 if(id===32)assert(word('gone','行く（過去分詞）'))
 if(id===34||id===70){
  const family=[word('go','行く'),word('went','行く（過去）'),word('gone','行く（過去分詞）')]
  for(const a of family)for(const b of family)if(a!==b){
   for(const x of [a,...a.links])for(const y of [b,...b.links])assert(x.ban.has(y))
  }
 }
 if(id<30)assert(!deck[0].some(v=>v.verbBase))
 if(id>=31&&id<=44)assert(deck[0].some(v=>v.verbBase))
 if(id===70)assert(word('big','大きい').ban.has(word('large','広い')))
}
import {soloPicker} from './engine.mjs'
const sample=buildCourse(31,[[['get','得る',''],['get','なる',''],['apple','りんご','']]],{}, {avoid:{},specific:{}})
const picker=soloPicker(sample,{},0,Math.random,{fresh:5},true)
const selected=Array.from({length:200},(_,i)=>picker.choose(sample[i%2]))
assert.equal(selected.filter(v=>JSON.parse(v.sense)[0]==='get').length,100)
import {japaneseDisplay} from './courses.mjs'
const numbers=buildCourse(31,[json('packs/J1')],json('conflicts'),json('senses'))
for(const [en,original,display] of [['one','一','1'],['one','一つの','1つの'],['nineteen','十九','19'],['nineteen','十九の','19の'],['May','五月','5月'],['second','二番目の','2番目の']]){
 const jp=numbers[1].find(v=>v.sense===JSON.stringify([en,original]))
 assert.equal(jp.label,display)
 assert.equal(jp.originalLabel,original)
 assert(match(jp,[...jp.links][0]))
}
for(const label of ['一緒に','十分な','一般的な','三角形','万力','一度'])assert.equal(japaneseDisplay(label),label)

import {practicePool} from './engine.mjs'
assert(!courses.some(([id])=>id===61))
const mixed=[{verbBase:'go'},{}]
assert.equal(practicePool(mixed,()=>.07)[0],mixed[0])
assert.equal(practicePool(mixed,()=>.08)[0],mixed[1])
assert.equal(practicePool([mixed[0]],()=>.9)[0],mixed[0])
const forms=['J1','J2','J3','H1','H2','H3'].flatMap(key=>json('packs/'+key)).filter(r=>r[3])
assert.equal(new Set(forms.map(r=>r[3])).size,133)
assert.equal(new Set(forms.map(r=>JSON.stringify(r.slice(0,2)))).size,191)

import {studyAdvice} from './courses.mjs'
const adviceFor=changes=>studyAdvice({level:32,difficulty:'normal',ok:4,ng:6,quick:0,hinted:0,expired:0,seen:90,total:100,independent:85,...changes})
assert.match(adviceFor({}),/難易度を下げ.*学習範囲/)
assert.doesNotMatch(adviceFor({difficulty:'easy'}),/難易度/)
assert.doesNotMatch(adviceFor({difficulty:'easy',level:51}),/下げ/)
assert.doesNotMatch(adviceFor({ok:0,ng:2}),/下げ/)
assert.match(adviceFor({ok:20,ng:0}),/中学 発展/)
assert.doesNotMatch(adviceFor({ok:20,ng:0,seen:20,independent:20}),/中学 発展/)
assert.match(adviceFor({ok:20,ng:0,hinted:10}),/ヒント後/)
assert.match(adviceFor({ok:20,ng:0,expired:6}),/時間切れ/)

import {progressResult,spellingPairs} from './courses.mjs'
{
 const id=pair=>'0'+JSON.stringify(pair)
 const kids=[...progress.E1,...progress.E2,...progress.E3]
 const school=[...progress.P1,...progress.P2]
 const practice=Object.fromEntries(school.map(pair=>[id(pair),{time:1,result:'quick'}]))
 assert.equal(spellingPairs.length,119)
 for(const pair of kids)assert.equal(progressResult(practice,id(pair)),'quick')
 for(const [en,kana,standard] of spellingPairs){
  const a=id([en,kana]),b=id([en,standard])
  practice[a]={time:2,result:'ng'}
  assert.equal(progressResult(practice,b),'ng')
  practice[b]={time:3,result:'expired'}
  assert.equal(progressResult(practice,a),'expired')
 }
 assert.equal(progressResult(practice,id(['plane','平面'])),undefined)
 assert.equal(progressResult(practice,id(['spring','ばね'])),undefined)
}

import {languageFor,adultCourses,childCourses,showReadings} from './kids.mjs'
assert.deepEqual(adultCourses(courses).map(([id])=>id),[21,22,31,32,33,34,41,42,43,47,45,46,44,51,52,62,70])
assert.equal(languageFor(null,['en-US','ja-JP']),'EN')
assert.equal(languageFor('JPこども',['ja']),'JPこども')
assert.equal(languageFor('invalid',['ko']),'KO')
const kana='あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'
for(const key of ['K1','K2']){
 const script=text=>key==='K1'?text:text.replace(/[ぁ-ん]/gu,c=>String.fromCharCode(c.charCodeAt(0)+96))
 assert.equal(new Map(progress[key]).get('🏔️🏔️🏔️'),script('さんみゃく'))
 assert.equal(new Map(progress[key]).get('🤔'),script('びみょう'))
 const words=progress[key].map(row=>row[1])
 const sounds=[...kana+'がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽっー']
 for(const first of 'きしちにひみりぎじびぴ')for(const small of 'ゃゅょ')sounds.push(first+small)
 for(const sound of sounds)assert(words.some(w=>w.includes(script(sound))),key+' missing '+script(sound))
 assert.equal(new Set(words).size,words.length)
 assert.equal(new Set(progress[key].map(row=>row[0])).size,words.length)
 for(const [prompt,word] of progress[key]){
  assert.match(prompt,/^(?:\p{Extended_Pictographic}\uFE0F?|[0-9]\uFE0F\u20E3)+$/u)
  assert.match(word,key==='K1'?/^[ぁ-んー]+$/:/^[ァ-ヶー]+$/)
 }
 assert.equal(new Map(progress[key]).get('🐶'),key==='K1'?'いぬ':'イヌ')
 assert.equal(new Map(progress[key]).get('⛄'),key==='K1'?'ゆきだるま':'ユキダルマ')
}
const readings=json('packs/readings')
assert.deepEqual(childCourses(courses).map(([id])=>id),[15,16,11,12,13,14,21,22,31,32,33,34])
for(const [id,,packs] of childCourses(courses)){
 const deck=buildCourse(id,packs.split(' ').map(k=>json('packs/'+k)),conflicts,senses)
 const ids=deck[1].map(v=>v.sense)
 showReadings(deck,readings)
 assert.deepEqual(deck[1].map(v=>v.sense),ids)
 if(id!==16)for(const v of deck[1])assert.doesNotMatch(v.label,/[一-龥ァ-ヶ]/u)
 if(id===15||id===16){
  const tile=emoji=>deck[0].find(v=>v.label===emoji)
  assert(tile('🐱').ban.has(tile('🐱💬')))
  assert(tile('🏔️').ban.has(tile('🏔️🏔️🏔️')))
  assert(tile('🏔️🏔️🏔️').ban.has(tile('🏔️')))
 }
 if(id===31){
  const word=name=>deck[0].find(v=>v.label===name)
  assert(word('paper').ban.has(word('hair')))
  assert.equal([...word('went').links][0].label,'いく（かこ）')
 }
}

assert.equal(languageFor('EN',['ja']),'EN')
assert.equal(languageFor('JP',['en-US']),'JP')
assert.equal(new Map(progress.NH).get('🐶 inu'),'いぬ')
assert.equal(new Map(progress.NK).get('🐶 inu'),'イヌ')
assert.equal(new Map(progress.NV1).get('apple'),'りんご')
assert.equal(new Map(progress.NC1).get('宿題'),'しゅくだい')
assert.equal(languageFor('EN-kids',['ja']),'EN-kids')
for(const [guided,pictures] of [['NH','K1'],['NK','K2']]){
 assert.deepEqual(progress[guided].map(([x,y])=>[x.split(' ')[0],y]),progress[pictures])
}
assert.equal(new Map(progress.NE).get('🐶'),'dog')
assert.equal(new Map(progress.NS).get('犬'),'いぬ')
assert.equal(new Map(progress.NW).get('学校'),'がっこう')
assert.equal(languageFor('EN-kids',['en-US']),'EN-kids')
const alphabet=new Set(progress.NE.flatMap(([,word])=>[...word]))
assert.equal([...alphabet].sort().join(''),'abcdefghijklmnopqrstuvwxyz')
import {combineTargets} from './analytics.mjs'
const [mixedTargets]=combineTargets([{date:'2026-12-28',ms:1000,games:2,sum:14,added:2,high:10,maxCombo:1}],[{date:'2026-12-28',ms:500,games:1,sum:9,added:1,high:9,maxCombo:3}])
assert.deepEqual([mixedTargets.ms,mixedTargets.games,mixedTargets.sum,mixedTargets.added,mixedTargets.high,mixedTargets.maxCombo],[1500,3,23,3,10,3])
const krWords=new Set(['KR1','KR2','KR3'].flatMap(k=>progress[k].map(JSON.stringify)))
assert.equal(krWords.size,3800)
for(const k of ['KRD','KRT','KRF','KRS','KRL','KRM'])for(const pair of progress[k])assert(krWords.has(JSON.stringify(pair)))
const ekWords=new Map(['EK1','EK2','EK3'].flatMap(k=>progress[k]))
assert.equal(ekWords.size,3800)
for(const k of ['EKD','EKT','EKF','EKS','EKL','EKM','EKC'])for(const [w,e] of progress[k])assert.equal(ekWords.get(w),e)
for(const [, ,key] of [...kidsKorean,...englishKidsKorean]){
 for(const [w] of progress[key])assert(!['맥주','와인','칼'].includes(w))
}
assert.equal(new Map(progress.EKHC).get('개'),'🐶 gae')
assert.equal(new Map(progress.KRC).get('개'),'いぬ')
assert.equal(json('packs/EK1').find(([w])=>w==='학교')[3],'hakgyo')

import * as KO from './ko.mjs'
assert.equal(languageFor(null,['ko-KR','en']),'KO')
assert.equal(languageFor('KO-kids',['ja']),'KO-kids')
const koReads=json('packs/ko-ja-readings')
for(const list of [[...KO.japanese,...KO.english],[...KO.kidsJapanese,...KO.kidsEnglish,...KO.hangul]]){
 assert.equal(new Set(list.map(r=>r[0])).size,list.length)
 for(const [id,name,packs] of list){
  const parts=packs.split(' ').map(k=>KO.localizePack(json('packs/'+k),KO.needsReading(id)?koReads:null))
  const deck=buildCourse(id,parts,conflicts,senses)
  assert.equal(deck[0].length,parts.flat().length,name)
  for(const v of deck[0])assert(!v.reading)
  if(KO.needsReading(id))for(const v of deck[1])assert.match(v.reading||v.label,/^[ぁ-んー]+$/,name+' '+v.label)
  if(id===433)assert.equal(deck[1].find(v=>v.label==='学校').reading,'がっこう')
  if(id===442||id===512)assert.equal(deck[0].length,3800)
  assert(initial(deck,true).length>0)
 }
}

for(const [key,id] of [['K1',15],['K2',16],['NH',101],['NK',102]]){
 const deck=buildCourse(id,[json('packs/'+key)],conflicts,senses)
 const tile=emoji=>deck[0].find(v=>v.label.split(' ')[0]===emoji)
 assert.equal([...tile('🐛').links][0].label,['K1','NH'].includes(key)?'いもむし':'イモムシ')
 if(key.startsWith('N'))assert.equal(tile('🐛').label,'🐛 imomushi')
 for(const [left,right] of [['🐱','🐱💬'],['🏔️','🏔️🏔️🏔️'],['🐻','🧸']]){
  for(const [a,b] of [[tile(left),tile(right)],[tile(right),tile(left)]]){
   for(const v of [a,...a.links])for(const w of [b,...b.links]){
    assert(!candidates([w],[v]).flat().includes(w))
    assert.equal(beginnerDraw([[w],[w]],[{v,frozen:true}],{ids:[w.sense]},w.lang),null)
   }
  }
 }
}

import {firstCorrect} from './courses.mjs'
{
 const key='0'+JSON.stringify(['music','音楽'])
 const kana='0'+JSON.stringify(['music','おんがく'])
 for(const result of ['quick','answered','hinted']){
  assert(firstCorrect({}, {},key,result))
  assert(firstCorrect({[key]:{ok:0}},{[key]:{result:'expired'}},key,result))
  assert(!firstCorrect({[key]:{ok:1}},{[key]:{result:'ng'}},key,result))
  assert(!firstCorrect({[kana]:{ok:1}}, {},key,result))
  assert(!firstCorrect({'1custom':{ok:1}}, {},'0custom',result))
  assert(!firstCorrect({}, {[key]:{result:'hinted'}},key,result))
 }
 for(const result of ['ng','expired'])assert(!firstCorrect({}, {},key,result))
}
