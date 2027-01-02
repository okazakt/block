import {dictionary,initial,match,candidates,draw,step} from './engine.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
// Small fixtures exercise synonyms and ambiguous spellings without shipping a second dictionary.
const rows=[
 ['meet','会う','meet'],['meat','肉','meet'],['big','大きい'],['large','大きい'],
 ['right','正しい'],['correct','正しい'],['right','権利'],['water','水'],['apple','りんご'],
 ['iron','鉄'],['steel','鋼'],['steal','盗む'],['light','軽い'],['flash','閃光'],
 ['May','5月'],['may','かもしれない'],['write','書く'],['bank','銀行'],['shore','岸'],['pale','青白い']
].map(([english,japanese,homophoneGroup])=>({english,japanese,homophoneGroup,level:1,meaningId:japanese}))
for(let i=0;i<360;i++)rows.push({english:'word'+i,japanese:'訳'+i,meaningId:i,level:1+i%3})
const decks=[1,2,3].map(l=>dictionary(rows,l))
for(const restrict of [true,false]){
 const [e,j]=dictionary(rows,3,restrict), E=s=>e.find(v=>v.label===s), J=s=>j.find(v=>v.label===s)
 assert(!match(E('meet'),J('肉')))
 assert(match(E('meat'),J('肉')))
 assert.equal(candidates(e,[E('meet')])[0].includes(E('meat')),!restrict)
 assert.equal(candidates(j,[E('meet')])[0].includes(J('肉')),!restrict)
 assert(!candidates(e,[E('big')]).flat().includes(E('large')))
 assert(!candidates(e,[J('正しい'),J('権利')]).flat().includes(E('right')))
 assert(!candidates(j,[E('right'),J('正しい')]).flat().includes(J('権利')))
}
let b={x:0,y:0,w:80,h:50},base={...b,y:50,h:600}
assert(!step([b],.1))
b.y=0
assert(step([b,base],1))
assert(!step([b],10)&&b.y===600)
let both=0,chosen=0,pairs=0,switched=0,held=0,first=0
function verify(board){
 assert.equal(new Set(board).size,board.length)
 for(const a of board){
  assert(!board.some(b=>a!==b&&a.ban.has(b)))
  assert(board.filter(b=>match(a,b)).length<=1)
 }
}
for(let i=0;i<1000;i++){
 const d=decks[i%3]
 let board=initial(d)
 verify(board)
 for(const lang of [0,1])assert.equal(board.filter(a=>a.lang===lang).length,8)
 assert(!board.some(a=>board.some(b=>match(a,b))))
 for(let k=0;k<10;k++){
  const {word,type,both:free,fallback}=draw(d[k%2],board)
  if(!word)held++
  assert.equal(word.lang,k%2)
  if(free){both++;chosen+=type}
  if(!k)first+=type
  switched+=+fallback
  pairs+=type
  board.push(word)
  verify(board)
  const mate=board.find(a=>match(word,a))
  assert.equal(+!!mate,type)
  if(mate)board=board.filter(a=>a!==word&&a!==mate)
 }
}
assert(first>0&&first<1000)
console.log({records:rows.length,levels:decks.map(d=>d[0].length),first,both,chosen,rate:chosen/both,actual:pairs/10000,switched,held})
const {landing}=await import('./engine.mjs')
const stack=[{x:0,w:130,h:46,y:604},{x:210,w:150,h:46,y:604}]
assert.equal(landing(80,46,stack).x,130)
assert.equal(landing(80,46,stack,0).x,0)
assert.equal(landing(80,46,stack,360).x,280)
assert.equal(landing(80,46,[{x:0,w:360,h:46,y:0}]),null)

// A 46px tile on a 538px stack stops exactly at the line.
for(const y of [65,66,67]){
 const support={x:0,y:y+46,w:80,h:650-y-46}
 const tile={x:0,y:0,w:80,h:46}
 assert.equal(step([support,tile],.1),false)
 assert.equal(step([support,tile],1),y<66)
 assert.equal(tile.y,y)
 assert(tile.rest)
}
const obstruction={x:0,y:0,h:46,w:360,rest:false}
assert.equal(landing(80,66,[obstruction]),null)
assert(!step([obstruction],.5))
assert(landing(80,66,[obstruction]))
const full={x:0,y:52,w:360,h:598}
assert(step([full],0))
// Crossing the warning line still leaves room for a single row.
assert.equal(landing(80,46,[full]).y,6)
assert.equal(landing(80,66,[{...full,y:66,h:584}]).y,0)
assert.equal(landing(80,66,[{...full,w:280}]).x,280)
assert.equal(landing(80,66,[{...full,w:281}]).y,-14)
const pos=landing(80,66,[full])
assert.equal(pos.y,-14)
assert(step([full,{x:pos.x,y:pos.y,w:80,h:66}],0))
const {pairRate,rescueWord,priorityPartner}=await import('./engine.mjs')
assert.deepEqual([16,21,26,31,36].map(pairRate),[.5,.6,.7,.8,.9])
for(const deck of decks){
 for(let i=0;i<100;i++){
  const board=initial(deck)
  const word=rescueWord(deck,board,i%2)
  assert.equal(board.filter(a=>match(a,word)).length,1)
  verify([...board,word])
 }
 const solo=deck[0].find(a=>deck[1].some(b=>match(a,b)))
 assert(match(solo,rescueWord(deck,[solo],0)))
 for(const n of [0,1,2])assert.equal(priorityPartner(deck,[solo],0,undefined,null,n,false),undefined)
 const fourth=priorityPartner(deck,[solo],0,undefined,solo,3,false)
 assert(match(solo,fourth))
 assert.equal(priorityPartner(deck,[solo,fourth],1,undefined,null,3,false),undefined)
 assert(match(solo,priorityPartner(deck,[solo],1,undefined,null,0,true)))
}

const version=fs.readFileSync('sw.js','utf8').match(/const version='(v[\d.]+)'/)[1]
assert(fs.readFileSync('index.html','utf8').includes('id="version">'+version+'<'))

// Synonyms share a ticket. Physical position and candidate order do not set age.
const {pickPartner}=await import('./engine.mjs')
const [en,ja]=decks[2]
const waiting=['大きい','肉','水'].map(label=>ja.find(v=>v.label===label))
const ages=new Map(waiting.map((v,i)=>[v,8-i*4]))
const options=candidates(en,waiting)[1]
assert(options.filter(w=>match(waiting[0],w)).length>=2)
const counts=[0,0,0]
for(let i=0;i<14000;i++){
 const word=pickPartner(options,[...waiting].reverse(),ages,()=>(i+.5)/14000)
 counts[waiting.findIndex(v=>match(v,word))]++
}
assert.deepEqual(counts,[9000,4000,1000])
console.log('Weighted tickets for ages 8, 4, 0:',counts)
for(const fn of [()=>draw(en,waiting,false,ages).word,()=>rescueWord([en,ja],waiting,0,ages)]){
 const seen=[0,0,0]
 for(let i=0;i<5000;i++){
  const w=fn(),index=waiting.findIndex(v=>match(v,w))
  if(index>=0)seen[index]++
 }
 console.log('Partner draws:',seen)
 assert(seen[0]>seen[1]&&seen[1]>seen[2]&&seen[2]>0)
}

const {pairPhase}=await import('./engine.mjs')
assert.deepEqual([0,19999,20000,29999,30000,39999,40000].map(pairPhase),
 ['live','live','warning','warning','frozen','frozen','frozen'])

// Only one unmatched tile: even at high pressure, immediate matches are gated.
const {excludeRecent}=await import('./engine.mjs')
const recent=waiting[0], older=waiting[1], other=en.find(v=>v.label==='apple')
let immediate=0
for(let i=0;i<10000;i++){
 const skip=excludeRecent(recent,(i+.5)/10000)
 const saved=rescueWord([en,ja],[recent],0,undefined,skip)
 if(saved){assert(match(saved,recent));immediate++}
 if(skip){
  const fresh=draw(en,[recent],false,undefined,skip)
  assert(fresh.word&&!match(fresh.word,recent))
 }
}
assert.equal(immediate,500)
console.log('Single unmatched tile, urgent draws:',immediate,'/ 10000')
assert(match(older,rescueWord([en,ja],[older,recent],0,undefined,recent)))
assert(match(other,rescueWord([en,ja],[other,recent],0,undefined,recent)))
assert(match(recent,rescueWord([en,ja],[recent],0)))

// Both endpoints may still have other valid answers.
const {retirePair}=await import('./engine.mjs')
let stage=dictionary(rows,3)
const right=stage[0].find(v=>v.label==='right')
const correct=stage[1].find(v=>v.label==='正しい')
stage=retirePair(stage,correct,right)
assert(stage[0].includes(right)&&stage[1].includes(correct))
assert(!candidates(stage[0],[correct]).flat().includes(right))
assert(!candidates(stage[1],[right]).flat().includes(correct))
assert(candidates(stage[1],[right])[1].some(v=>v.label==='権利'))
assert(match(right,correct))
for(const level of [1,2,3]){
 let pool=dictionary(rows,level)
 const seen=new Set()
 while(pool[0].length){
  const english=pool[0][0], japanese=rescueWord(pool,[english],1)
  assert(japanese)
  const key=english.label+'='+japanese.label
  assert(!seen.has(key))
  seen.add(key)
  pool=retirePair(pool,english,japanese)
 }
 assert(!pool[1].length)
 console.log('Cleared',level,seen.size)
}

const {config,setDifficulty}=await import('./engine.mjs')
for(const [mode,interval,speed,warn,freeze] of [['easy',7000,105,40000,60000],['hard',3000,200,15000,22000],['normal',4000,150,20000,30000]]){
 setDifficulty(mode)
 assert.equal(config.dropInterval,interval)
 const tile={x:0,y:0,w:52,h:46}
 step([tile],1)
 assert.equal(tile.y,speed)
 assert.equal(pairPhase(warn-1),'live')
 assert.equal(pairPhase(warn),'warning')
 assert.equal(pairPhase(freeze-1),'warning')
 assert.equal(pairPhase(freeze),'frozen')
 assert.equal(pairPhase(freeze+3600000),'frozen')
}

const {splitDeck,pairAge}=await import('./engine.mjs')
assert.deepEqual([0,7,8,11,12,15,16].map(pairRate),[.2,.2,.35,.35,.4,.4,.5])
for(const d of decks)for(let trial=0;trial<20;trial++){
 const [left,right]=splitDeck(d)
 for(const lang of [0,1]){
  const names=new Set(left[lang].map(v=>v.label))
  assert(!right[lang].some(v=>names.has(v.label)))
  assert.equal(left[lang].length+right[lang].length,d[lang].length)
 }
 for(const side of [left,right]){
  assert.equal(initial(side).length,16)
  assert(side.flat().every(v=>[...v.links].some(w=>side[1-v.lang].includes(w))))
 }
}
const oldTile={rest:true},later={rest:false}
assert.equal(pairAge(oldTile,later,80000,false),null)
later.rest=true
assert.equal(pairAge(oldTile,later,84000,false),0)
assert.equal(pairAge(oldTile,later,94000,false),10000)
assert.equal(pairAge({}, {}, 100000,true),0)

const {pace}=await import('./engine.mjs')
assert.deepEqual([0,9,10,20,30].map(n=>pace('easy',n).interval),[7000,7000,6000,5000,4000])
assert.equal(pace('easy',30).speed,pace('normal',0).speed)
for(const mode of ['easy','normal','hard']){
 for(let i=10;i<=100000;i+=10){
  const before=pace(mode,i-1),after=pace(mode,i)
  assert(after.speed>before.speed&&after.interval<before.interval&&after.interval>0)
 }
}

import {pairScore,config as scoring} from './engine.mjs'
assert.equal(pairScore(3000,true),90)
assert.equal(pairScore(scoring.freezeAfter/2,false),45)
assert.equal(pairScore(scoring.freezeAfter-1,false),2)

import {crowdFactor,studyRows,reviewList} from './engine.mjs'
assert.deepEqual([16,20,30,40,60].map(crowdFactor),[1,1,1.125,1.25,1.25])
const past={
 '0red':{label:'red',answers:'赤',lastExpired:1000,expired:1,lastWrong:2000,ng:4},
 '1赤':{label:'赤',answers:'red',lastHint:3000,success:3001,ok:1,hinted:1},
 '0blue':{label:'blue',answers:'青',lastWrong:4000,ng:1}
}
const filtered=key=>reviewList(studyRows(past),key).map(row=>row.labels[0])
assert.deepEqual(filtered('expired'),[])
assert.deepEqual(filtered('hinted'),['red'])
assert.deepEqual(filtered('ng'),['blue'])
past['0red'].lastWrong=3500
assert.deepEqual(filtered('ng'),['red','blue'])
assert.deepEqual(filtered('hinted'),[])
past['1赤'].success=5000
assert.deepEqual(filtered('ng'),['blue'])
assert.equal(filtered('all').length,2)
past['0blue'].lastExpired=4100
assert.deepEqual(filtered('expired'),['blue'])
Object.assign(past['0blue'],{lastHint:4200,success:4200,answerKind:'hinted'})
assert.deepEqual(filtered('hinted'),['blue'])
Object.assign(past['0blue'],{success:4250,answerKind:'answered'})
assert.deepEqual(filtered('answered'),['blue'])
past['0blue'].lastWrong=4300
assert.deepEqual(filtered('ng'),['blue'])

import {advancePair} from './engine.mjs'
for(const count of [16,30,40,50]){
 const a={},b={},factor=crowdFactor(count)
 pairAge(a,b,0,true)
 let now=0
 for(const [base,phase] of [[scoring.warnAfter,'warning'],[scoring.freezeAfter,'frozen'],[scoring.freezeAfter+10000,'frozen']]){
  const end=base+(factor-1)*Math.min(scoring.freezeAfter,base)
  assert.equal(pairPhase(advancePair(a,b,end,end-now,factor)),phase)
  assert.equal(pairAge(b,a,end,true),base)
  now=end
 }
}
{
 const a={},b={}
 pairAge(a,b,0,true)
 assert.equal(advancePair(a,b,5000,5000,1.25),4000)
 assert.equal(advancePair(a,b,8000,3000,1),7000)
 assert.equal(a.since,0)
}
{
 const a={},b={}
 pairAge(a,b,0,true)
 const end=scoring.warnAfter*crowdFactor(30)
 for(let t=100;t<=end;t+=100){
  assert.equal(pairPhase(advancePair(a,b,t,100,crowdFactor(30))),t===end?'warning':'live')
 }
}

import {previousPractice,notePractice,soloPicker,studyWeight} from './engine.mjs'
{
 const now=1800000000000
 const state=previousPractice(past)
 assert.equal(state['0red'].result,'quick')
 const sample=dictionary([{english:'red',japanese:'赤',meaningId:'r',level:1},{english:'blue',japanese:'青',meaningId:'b',level:1}])
 const [red,blue]=sample[0]
 assert.equal(studyWeight(undefined,now),1.5)
 for(const [result,base] of [['quick',.7],['ng',3],['expired',4],['hinted',2]]){
  const record={result,time:now,run:1}
  assert.equal(studyWeight(record,now),base)
  assert.ok(studyWeight(record,now+90*86400000)>studyWeight(record,now+7*86400000))
 }
 notePractice(state,sample[1][0],'quick',now)
 assert.equal(studyWeight(state['0red'],now),.3)
 notePractice(state,red,'ng',now)
 notePractice(state,red,'ng',now)
 assert.ok(studyWeight(state['0red'],now)>3)
 notePractice(state,red,'expired',now)
 notePractice(state,blue,'hinted',now)
 let roll=.6
 const sampler=soloPicker(sample,state,now,()=>roll)
 for(const pool of sample)assert.equal(sampler.choose(pool),pool[0])
 sampler.expired(red,10)
 assert.equal(sampler.choose(sample[0],12),blue)
 let replay=0
 for(let i=0;i<1000;i++){
  roll=(i+.5)/1000
  if(sampler.choose(sample[0],13)===red)replay++
 }
 assert.equal(replay,150)
 sampler.placed(red)
 roll=.6
 assert.equal(sampler.choose(sample[0],14),red)
}

const bans=JSON.parse(fs.readFileSync('conflicts.json'))
for(const level of [1,2,3]){
 const selected=rows
 const pool=dictionary(selected,level,true,bans)
 const [en,ja]=pool
 assert.equal(en.length,new Set(rows.filter(r=>r.level<=level).map(r=>r.english)).size)
 for(const a of pool.flat()){
  assert(a.links.size)
  for(const b of a.links)assert(!a.ban.has(b))
 }
 for(let iter=0;iter<10;iter++){
  const board=initial(pool)
  for(let k=0;k<32;k++){
   const {word}=draw(pool[k%2],board,k%6===0)
   if(!word)break
   assert(!board.some(a=>a.ban.has(word)||word.ban.has(a)))
   board.push(word)
  }
 }
 if(level===3){
  const get=s=>pool.flat().find(v=>v.label===s)
  for(const [x,y] of [['iron','steel'],['steel','steal'],['right','light'],['light','flash'],['May','may'],['write','right'],['big','large']]){
   const a=get(x),b=get(y)
   for(const u of [a,...a.links])for(const v of [b,...b.links]){
    if(!match(u,v))assert(!candidates(pool[v.lang],[u]).flat().includes(v),x+' '+y)
   }
  }
  assert(match(get('iron'),get('鉄'))&&match(get('steel'),get('鋼'))&&!match(get('iron'),get('鋼')))
 }
}

import {senseDeck} from './engine.mjs'
const senses=JSON.parse(fs.readFileSync('senses.json'))
const allRows=rows
for(let level=1;level<=3;level++){
 const scope=rows
 const pool=senseDeck(scope,level,bans,senses)
 const [en,jp]=pool
 assert.equal(en.length,jp.length)
 assert.equal(new Set(en.map(v=>v.sense)).size,en.length)
 for(const v of pool.flat()){
  const [mate]=v.links
  assert.equal(v.links.size,1)
  assert.equal(v.sense,mate.sense)
  assert(!v.ban.has(mate))
  assert(v.ban.has(v))
  for(const w of v.ban)assert(w.ban.has(v))
 }
 const [left,right]=splitDeck(pool)
 for(const lang of [0,1]){
  const labels=new Set(left[lang].map(v=>v.label))
  assert(!right[lang].some(v=>labels.has(v.label)))
 }
 for(const side of [pool,left,right]){
  const board=initial(side)
  for(let k=0;k<60;k++){
   const {word}=draw(side[k%2],board,k%5===0)
   if(!word)break
   assert(!board.some(w=>w.ban.has(word)))
   assert(!board.some(w=>w.lang===word.lang&&w.label===word.label))
   board.push(word)
   const mate=board.find(w=>match(w,word))
   if(mate)board.splice(board.indexOf(mate),1),board.pop()
  }
 }
 if(level!==3)continue
 const pair=(e,j)=>en.find(v=>v.sense===JSON.stringify([e,j]))
 const bank=pair('bank','銀行'),shore=pair('bank','川岸')
 const [money]=bank.links,[river]=shore.links
 assert(!match(bank,river)&&!match(shore,money))
 for(const first of [bank,money])for(const second of [shore,river])assert(first.ban.has(second))
 const rest=retirePair(pool,bank,money)
 assert(rest[0].includes(shore)&&rest[1].includes(river)&&!rest[0].includes(bank))
 const practice={}
 notePractice(practice,bank,'quick')
 notePractice(practice,river,'expired')
 assert.equal(practice['0'+bank.sense].result,'quick')
 assert.equal(practice['0'+shore.sense].result,'expired')
 assert(pair('iron','鉄').ban.has(pair('steel','鋼')))
 assert(pair('light','淡い').ban.has(pair('pale','青白い')))
 assert(pair('bank','川岸').ban.has(pair('shore','岸')))
 const previous=dictionary(allRows,9,true,bans)[0]
 const activeByWord=new Map()
 for(const v of en){
  if(!activeByWord.has(v.label))activeByWord.set(v.label,[])
  activeByWord.get(v.label).push(v)
 }
 for(const v of previous)for(const w of v.ban){
  if(w.lang||v===w)continue
  for(const x of activeByWord.get(v.label))for(const y of activeByWord.get(w.label))assert(x.ban.has(y))
 }

}

import {warningPeriod} from './engine.mjs'
for(const mode of ['easy','normal','hard']){
 setDifficulty(mode)
 const {warnAfter,freezeAfter}=scoring
 assert.deepEqual([0,.4,.65,.85,.99].map(p=>warningPeriod(warnAfter+(freezeAfter-warnAfter)*p)),[1600,1000,650,400,400])
}

for(const [mode,penalty] of [['easy',1],['normal',2],['hard',3]]){
 setDifficulty(mode)
 assert.equal(config.freezePenalty,penalty)
 assert.deepEqual([0,1,2,3,4,5,6].map(n=>pairScore(0,'preview',n)),[100,50,25,12,6,3,2])
 assert.equal(pairScore(config.freezeAfter/2,false,1),22)
 assert.equal(pairScore(config.freezeAfter-1,false,3),2)
}

import {nearestGlass} from './engine.mjs'
assert.equal(pairScore(0,false),89)
assert.equal(pairScore(0,true),90)
assert.equal(pairScore(0,'preview'),100)
const shapeAt=(x,y,glass=false)=>({x,y,w:70,h:46,glass})
const farGlass=shapeAt(260,500,true),closeGlass=shapeAt(0,100,true)
assert.equal(nearestGlass([farGlass,closeGlass],shapeAt(260,0),shapeAt(4,50)),closeGlass)
assert.equal(nearestGlass([farGlass,closeGlass],shapeAt(260,450),shapeAt(4,0)),farGlass)
assert.equal(nearestGlass([],shapeAt(0,0),shapeAt(0,60)),null)

{
 const skipped={x:0,y:0,w:60,h:46}
 const normal={x:70,y:0,w:60,h:46}
 const shelf={x:0,y:604,w:60,h:46,rest:true}
 step([skipped,normal,shelf],.2,100)
 assert.equal(skipped.y,normal.y)
 assert.equal(normal.y,20)
 step([skipped,shelf],6,100)
 assert.equal(skipped.y,558)
 step([skipped],.1,100)
 assert.equal(skipped.y,568)
}

{
 const deck=dictionary(['a','b','c'].map(english=>({english,japanese:english+'訳',meaningId:english,level:1})))
 const state={}
 notePractice(state,deck[0][0],'answered',100)
 for(const face of deck){
  const sample=roll=>soloPicker(deck,state,100,()=>roll,{answered:3,fresh:1}).choose(face)
  assert.equal(sample(.74),face[0])
  assert.notEqual(sample(.76),face[0])
  assert.equal(soloPicker(deck,state,100,()=>.88,{answered:10,fresh:0}).choose(face),face[0])
 }
 assert.equal(studyRows({a:{label:'a',answers:'a訳',success:100,answerKind:'answered'}})[0].result,'answered')
}

for(const mode of ['easy','normal','hard']){
 const skipped={x:0,y:0,w:60,h:46}
 const normal={x:70,y:0,w:60,h:46}
 for(const count of [0,10,30,100,500]){
  step([skipped,normal],.1,pace(mode,count).speed)
  assert.equal(skipped.y,normal.y)
 }
}

for(const mode of ['easy','normal','hard']){
 const opening=pace(mode,100)
 const late=pace(mode,600)
 assert(late.speed>opening.speed+200)
 assert(late.speed-pace(mode,590).speed>=4)
 assert(late.interval<pace(mode,590).interval)
}

import {series,periodKey} from './analytics.mjs'
assert.equal(periodKey(new Date(2026,0,1),'week'),'2025-12-29')
assert.equal(periodKey(new Date(2026,0,4),'week'),'2025-12-29')
assert.equal(periodKey(new Date(2026,0,5),'week'),'2026-01-05')
assert.equal(periodKey(new Date(2024,1,29),'month'),'2024-02-01')
{
 const a=series([{date:'2024-02-27',added:2,games:3,sum:75},{date:'2024-03-04',added:1}],'day',new Date(2024,2,4))
 assert.equal(a.length,7)
 assert.equal(a[0].avg,25)
 assert.equal(a[2].date,'2024-02-29')
 assert.deepEqual(a.map(p=>p.total),[2,2,2,2,2,2,3])
}

{
 const [blank,,,,,today]=series([{date:'2026-01-10',quick:3,answered:4,hinted:2,wrong:1,miss:5,ms:3659999}],'day',new Date(2026,0,10))
 assert.equal(blank.questions,0)
 assert.equal(today.questions,10)
 assert.equal(today.timeout,0)
 const split=series([{...today,timeout:2}],'day',new Date(2026,0,10)).at(-1)
 assert.equal(split.timeout,2)
 assert.equal(split.questions,12)
 assert.equal(today.ms,3600000)
}

import {encodeProgress,decodeProgress} from './engine.mjs'
{
 const save={level:1,history:{'0word':{ok:3,ng:1,last:300},'1語':{ng:0,ok:2,legacy:true}},practice:{'0word':{result:'quick',time:300,run:1}}}
 assert.deepEqual(decodeProgress(JSON.stringify(save)),save)
 assert.deepEqual(decodeProgress(encodeProgress(save)),save)
}

import {progressWriter,parseBackup} from './progress.mjs'
{
 const puts=[],warnings=[]
 let fail=true
 const db={transaction(){
  const tx={objectStore:store=>({put:(value,key)=>puts.push([store,key,value.n])})}
  queueMicrotask(()=>fail?tx.onabort():tx.oncomplete())
  return tx
 }}
 const data={history:{'0A':{n:2},'1A':{n:1},'0B':{n:1}},practice:{'0A':{n:1}}}
 const writer=progressWriter(db,data,flag=>warnings.push(flag))
 writer.mark({lang:0,sense:'A'},true)
 writer.mark({lang:0,sense:'A'})
 await assert.rejects(writer.drain())
 fail=false
 puts.length=0
 writer.flush()
 data.history['0A'].n++
 writer.mark({lang:0,sense:'A'})
 await writer.drain()
 assert.deepEqual(puts,[['history','0A',2],['practice','0A',1],['history','0A',3]])
 assert.deepEqual(warnings,[true,false,false])
 await assert.rejects(parseBackup(new Blob(['{}'])))
 await assert.rejects(parseBackup(new Blob(['{"format":"word-drop-learning-v1","created":"2026-01-01","records":{},"checksum":"invalid"}'])))
}

import {assistedTap} from './engine.mjs'
{
 const falling={left:100,top:100,right:170,bottom:145,rest:false}
 const hit=(x,y,...others)=>assistedTap([falling,...others],x,y,b=>b)
 assert.equal(hit(88,110),falling)
 assert.equal(hit(120,89),falling)
 assert.equal(hit(120,158),null)
 const below={...falling,top:169,bottom:214,rest:true}
 assert.equal(hit(120,89,below),null)
 assert.equal(hit(120,89,{...below,glass:true}),null)
 assert.equal(hit(120,89,{...below,rest:false}),null)
 assert.equal(hit(120,89,{...below,top:170}),falling)
 for(const flag of ['rest','glass','frozen']){
  falling[flag]=true
  assert.equal(hit(120,89),null)
  falling[flag]=false
 }
}

import {manualPaces} from './engine.mjs'
assert.deepEqual(manualPaces.map(p=>p.interval),[10000,8000,7000,6000,5000,4000,3000,2000,1500,1000])
assert(manualPaces.every((p,i)=>p.speed>0&&(!i||p.speed>manualPaces[i-1].speed)))

import {beginnerPressure,beginnerSkip,beginnerDraw,linkCopies,beginnerStart,beginnerPool,beginnerAttempt} from './engine.mjs'
{
 const pool=senseDeck(Array.from({length:9},(_,i)=>({english:'w'+i,japanese:'字'+i,blocked:[],level:1})),1,{},{extra:{},avoid:{},specific:{}},true)
 const first=items=>items[0]
 let state=beginnerStart(pool,first)
 assert.deepEqual(beginnerPool(pool,state).map(a=>a.length),[1,1])
 const [A,B,C]=pool[0].map(v=>v.sense)
 let now=0
 const answer=(id,quick=false,failed=[],timeout=false)=>beginnerAttempt(state,id,pool,first,quick,failed,now,timeout)
 answer(A);answer(A)
 assert.deepEqual(state.focus,[A,B])
 for(let i=0;i<10;i++)answer(A,true)
 assert(!state.memory[A].mastered)
 assert.equal(state.limit,2)
 answer(B,true)
 assert.equal(state.limit,3)
 answer(A)
 assert(state.memory[A].mastered)
 state=JSON.parse(JSON.stringify(state))
 answer(null,false,[A,A],true)
 assert.equal(state.memory[A].score,3)
 assert(!state.memory[A].mastered)
 assert(state.focus.includes(A))
 answer(null,false,[A,B])
 assert.equal(state.memory[A].score,1)
 assert.equal(state.limit,2)
 assert.equal(state.focus.length,2)
 state=beginnerStart(pool,first,v=>v.sense!==C)
 assert.deepEqual(state.focus,[C])
 assert(state.ids.includes(A))
 answer(A,true);answer(A,true)
 assert.equal(state.limit,1)
 for(const [count,gap,delay] of [[2,300,0],[8,300,0],[9,900,0],[9,300,13000],[10,2000,0]]){
  state=beginnerStart(pool,first)
  answer(A);answer(A)
  for(let n=0;n<count;n++)beginnerSkip(state,now+=gap)
  now+=delay
  answer(A);answer(B)
  assert.equal(state.limit,2)
 }
 state=beginnerStart(pool,first)
 answer(A);answer(A)
 for(let n=0;n<9;n++)beginnerSkip(state,now+=400)
 assert(state.skipUntil>now)
 answer(A);answer(B)
 assert.equal(state.limit,3)
 assert.equal(state.skipUntil,undefined)
 state=beginnerStart(pool,first)
 // A normal-speed cohort returns to one after practising three together.
 let reachedThree=false,cycled=false
 for(let i=0;i<40;i++){
  answer([...state.focus,...state.ids].find(id=>id!==state.previous)??state.ids[0])
  if(state.limit===3)reachedThree=true
  if(reachedThree&&state.limit===1&&state.focus.length)cycled=true
 }
 assert(cycled)
 // Clear each pair at the first opportunity, including with no quick bonus.
 for(const fast of [false,true]){
  const many=senseDeck(Array.from({length:100},(_,i)=>({english:'word'+i,japanese:'語'+i,blocked:[],level:1})),1,{},{extra:{},avoid:{},specific:{}},true)
  const run=beginnerStart(many,first)
  const seen=new Set()
  let live=[],drops=0,mixed=0,empty=0,next=0
  for(let step=0;step<210&&run.turn<100;step++){
   const v=beginnerDraw(beginnerPool(many,run),live,run,next,()=>0,many,drops)
   assert(v)
   next=1-v.lang
   live.push({v,arrived:step})
   const singles=linkCopies(live,step)
   if(singles.length===live.length){assert(++drops<=3);continue}
   drops=0
   if(new Set(live.filter(t=>run.focus.includes(t.v.sense)).map(t=>t.v.sense)).size>=3)mixed++
   live=singles
   if(!live.length)empty++
   seen.add(v.sense)
   beginnerAttempt(run,v.sense,many,first,fast)
  }
  console.log({fast,mixed,empty,seen:seen.size,turn:run.turn})
  assert.equal(run.turn,100)
  assert(mixed>=60&&empty<=5)
  assert(seen.size>=30)
  assert(run.momentum>=60)
  beginnerPressure(run,.49)
  assert(!run.crowded)
  beginnerPressure(run,.5)
  assert(run.crowded)
  assert.equal(run.momentum,0)
  beginnerPressure(run,.45)
  assert(run.crowded)
  const initialLimit=run.limit
  for(let i=0;i<8;i++)beginnerAttempt(run,run.focus[0],many,first,true)
  assert(run.limit<=initialLimit)
  assert.equal(run.momentum,0)
  beginnerPressure(run,.4)
  assert(!run.crowded)
  for(let i=0;i<30;i++)beginnerAttempt(run,run.focus[0],many,first)
  assert.equal(run.momentum,30)
  for(let i=0;i<2;i++)beginnerAttempt(run,null,many,first,false,[run.focus[0]])
  assert.equal(run.momentum,0)
  assert(run.recoverUntil>run.turn)
 }
 state=beginnerStart(pool,first)
 const stages=new Set()
 for(let i=0;i<120;i++){
  stages.add(state.limit)
  assert(state.focus.length<=state.limit&&state.limit<=6)
  const options=[...state.focus,...state.ids]
  answer(options.find(id=>id!==state.previous)??options[0],true)
 }
 assert(stages.has(3)&&stages.has(4))
 assert(pool[0].every(v=>state.memory[v.sense]?.mastered))
 state=beginnerStart(pool,first)
 const a=pool[0][0],b=[...a.links][0]
 const tiles=[a,a,b,b].map((v,i)=>({v,arrived:i}))
 linkCopies(tiles,123)
 assert.equal(tiles[0].mate,tiles[2])
 assert.equal(tiles[1].mate,tiles[3])
 assert.equal(beginnerDraw([[a],[b]],tiles,state,0,()=>0),a)
 const four=tiles.concat(tiles)
 assert.equal(beginnerDraw([[a],[b]],four,state,0,()=>0),null)
 const board=[]
 for(let n=0;n<40;n++){
  const v=beginnerDraw(pool.map(face=>face.slice(0,5)),board,state,n%2,()=>.8,pool)
  assert(v)
  board.push({v,arrived:n})
  linkCopies(board,n)
  if(n%10===9)for(const face of pool)for(const w of face.slice(0,5))
   assert.equal(board.filter(t=>t.v===w).length,(n+1)/10)
 }
 assert.notEqual(beginnerDraw(pool,tiles,state,0,()=>0),a)
 assert.equal(beginnerDraw([[a],[b]],four,state,0,()=>0,pool),null)
 for(const frozen of [false,true]){
  const rest=[tiles[1],tiles[2]]
  rest.forEach(t=>t.frozen=frozen)
  linkCopies(rest,456)
  assert.equal(rest[0].mate,rest[1])
  assert.equal(rest[0].since,123)
 }
 setDifficulty('beginner')
 assert.equal(pairPhase(20000),'warning')
 assert.equal(pairPhase(75000),'frozen')
 assert.deepEqual(pace('beginner',0),{level:0,interval:9000,speed:80})
 for(const count of [20,30,80,130,580]){
  const fast=pace('beginner',count),easy=pace('easy',count-20)
  assert.equal(fast.speed,easy.speed)
  assert.equal(fast.interval,easy.interval)
 }
 setDifficulty('normal')
}

import {appWindow,platform} from './install.mjs'
assert.equal(appWindow({standalone:true},()=>({matches:false})),true)
assert.equal(appWindow({},q=>({matches:q==='(display-mode: standalone)'})),true)
assert.equal(appWindow({},()=>({matches:false})),false)
assert.equal(platform({userAgent:'Macintosh',maxTouchPoints:5}),'ios')
assert.equal(platform({userAgent:'Android'}),'android')
assert.equal(platform({userAgent:'Macintosh',maxTouchPoints:0}),'desktop')

import {gamePace} from './engine.mjs'
for(const [count,ms] of [[0,9000],[10,7000],[20,5000],[30,4000],[50,3000],[80,2000],[120,1500],[180,1000],[250,750]]){
 assert.equal(gamePace('beginner',count,0,false,false).interval,ms)
}
for(const mode of ['beginner','easy','normal','hard']){
 const adult=n=>gamePace(mode,n,0,false,false)
 const kids=n=>gamePace(mode,n,0,false,true)
 assert.deepEqual(adult(0),pace(mode,0))
 assert.deepEqual(kids(0),adult(0))
 for(let n=10;n<=1000;n+=10){
  for(const get of [adult,kids]){
   const a=get(n-1),b=get(n)
   assert.deepEqual(a,get(n-10))
   assert(b.interval>0&&b.interval<a.interval&&b.speed>a.speed)
   assert.equal(b.level,n/10)
  }
  assert(kids(n).interval>adult(n).interval&&kids(n).speed<adult(n).speed)
  for(const duration of [0,5,10,'endless']){
   assert.deepEqual(gamePace(mode,n,duration,true,true,4),pace(mode,n))
   if(duration!==0)assert.deepEqual(gamePace(mode,n,duration,false,false,4),duration==='endless'?manualPaces[3]:pace(mode,n))
  }
 }
}

import {spaceBeginner,spacedOptions} from './engine.mjs'
{
 const pool=senseDeck(Array.from({length:12},(_,i)=>({english:'q'+i,japanese:'語'+i,level:1,blocked:[]})),1,{},{extra:{},avoid:{},specific:{}},true)
 const first=arr=>arr[0],unknown=()=>false
 const run=beginnerStart(pool,first)
 const [a,b,c]=pool[0],id=a.sense
 for(let i=1;i<=3;i++){
  beginnerAttempt(run,id,pool,first,false,[],i*1000)
  spaceBeginner(run,id,1,i*1000,i*1000+20000,pool,first,unknown)
  assert.equal(run.ids.includes(id),i<3)
 }
 assert.equal(run.memory[id].mastered,false)
 assert.equal(run.memory[id].restUntil,23000)
 assert(run.ids.length)
 const next=run.ids[0]
 beginnerAttempt(run,next,pool,first,true,[],4000)
 spaceBeginner(run,next,2,4000,64000,pool,first,unknown)
 assert(!run.ids.includes(next)&&!run.ids.includes(id))
 // Easy or a very small pool: never prioritize an early repeat over due items.
 const choices=[a,b,c],schedule=new Map(choices.map(v=>[v.sense,30000]))
 const history={['0'+a.sense]:{success:1000},['0'+b.sense]:{success:3000},['0'+c.sense]:{success:2000}}
 assert.deepEqual(spacedOptions(choices,schedule,history,4000),[a])
 schedule.set(b.sense,3500)
 assert.equal(spacedOptions(choices,schedule,history,4000),choices)
}
