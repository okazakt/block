import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {courses,buildCourse} from './courses.mjs'
import {splitDeck,initial,match} from './engine.mjs'
const json=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url)))
const conflicts=json('conflicts'),senses=json('senses'),counts=json('packs/counts')
const progress=json('packs/progress')
for(const key of Object.keys(counts))assert.deepEqual(progress[key],json('packs/'+key).map(row=>row.slice(0,2)))
for(const [id,label,names] of courses){
 const keys=names.split(' ')
 const deck=buildCourse(id,keys.map(k=>json('packs/'+k)),conflicts,senses)
 assert.equal(deck[0].length,keys.reduce((n,k)=>n+counts[k],0))
 for(const v of deck[0]){
  assert.equal(v.links.size,1)
  assert(!v.ban.has([...v.links][0]))
 }
 const teams=splitDeck(deck)
 console.log(label,deck[0].length,teams.map(t=>t[0].length))
 for(const pool of [deck,...teams])for(let i=0;i<(pool[0].length<100?50:1);i++){
  const board=initial(pool,true);assert(board.length>=10)
  for(const a of board)for(const b of board)if(a!==b)assert(!a.ban.has(b)&&!match(a,b))
 }
 const word=(en,ja)=>deck[0].find(v=>v.label===en&&[...v.links][0].label===ja)
 if(id===14){
  assert.equal(deck[0].length,120)
  assert(word('nose','はな').ban.has(word('flower','はな')))
 }
 if(id===70){
  const all=new Set(deck[0].map(v=>v.label))
  for(const k of Object.keys(counts))for(const [en] of json('packs/'+k))assert(all.has(en),en)
 }
 if([44,45,70].includes(id)){
  assert(word('infer','推論する').ban.has(word('deduce','演繹する')))
  assert(word('abstract','抽象的な').ban.has(word('abstract','要旨')))
  assert(word('mitigate','軽減する').ban.has(word('alleviate','和らげる')))
 }
 if([44,46,70].includes(id)){
  assert(word('navigate','道を見つけて進む').ban.has(word('navigate','うまく切り抜ける')))
  assert(word('subsidy','補助金'))
 }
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
