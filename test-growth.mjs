import assert from 'node:assert/strict'
import {growthStep} from './growth.mjs'
const start=100000
let row={ok:0}
for(const [i,sec] of [0,20,60,180,360,900,1800,3600,10800,32400,86400,259200,604800,1209600,2592000].entries()){
 const now=(row.success??start)+sec*1000
 assert.equal(growthStep(row,now,true).level,i)
 const step=growthStep(row,now)
 assert.equal(step.level,i+1)
 row={...step,ok:i+1,success:now}
}
assert.equal(growthStep(row,row.success+1e10).level,15)
const old={ok:8,success:start}
assert.equal(growthStep(old,start+10000).percent,25)
assert.equal(growthStep(old,start+20000).level,2)

// A stack held in mid-air does not trigger landing, danger or game over.
import {step,landing} from './engine.mjs'
const support={x:10,y:105.25,h:45,w:80}
const above={x:10,y:60.25,h:45,w:80,rest:true}
const stack={...above,y:15.25}
const clearLane={...above,x:90,y:20,rest:false}
const tiles=[above,stack,clearLane]
assert.equal(step(tiles,.5,100,[support]),false)
assert.deepEqual([above.y,stack.y,clearLane.y],[60.25,15.25,70])
assert(!above.rest&&!stack.rest)
step(tiles,.1,100)
assert.deepEqual([above.y,stack.y],[70.25,25.25])
const incoming={x:40,y:0,h:45,w:80}
step([incoming],1,200,[support])
assert.equal(incoming.y,60.25)
assert(!incoming.landed)
step([incoming],.1,200)
assert.equal(incoming.y,80.25)
assert.equal(landing(360,45,[],null,[{...support,y:10}]),null)
assert.equal(landing(80,45,[],null,[{...support,y:10}]).x,90)

import {recallWeight} from './growth.mjs'
const tile=(lang,label)=>({v:{lang,label,sense:label,links:new Set()}})
const cue=tile(0,'apple'),target=tile(1,'りんご')
cue.v.links.add(target.v)
target.v.links.add(cue.v)
const candidates=['梨','桃','柿'].map(word=>tile(1,word))
const when=500000
const weight=(extras,history={})=>recallWeight(cue,target,[cue,target,...extras],history,when,false)
assert.equal(weight([{glass:true},{frozen:true},tile(1,'りんご'),tile(0,'pear')]),0)
assert.equal(weight([candidates[0],candidates[0]]),weight([candidates[0]]))
assert(weight([candidates[0]])>weight([candidates[0]],{'0梨':{level:15}}))
assert(weight(candidates,{'1梨':{lastWrong:when-5000}})<weight(candidates))
assert.equal(weight(candidates),1)
cue.phase='warning'
assert.equal(recallWeight(target,cue,candidates,{},when,false),1)
assert.equal(growthStep({},when,false,0).level,1)
assert.equal(growthStep(old,when,false,0).level,1)
assert.equal(growthStep(old,when,false,weight(candidates)).level,2)
assert.equal(growthStep({...old,lastWrong:when-1000},when).level,1)

import {flagMiss,dueWord,retryDelay} from './growth.mjs'
const stats={level:7,percent:70},miss={}
const word={sense:'one',ban:new Set([target.v])}
const queue=new Map([[word.sense,{word,record:miss}]])
flagMiss(miss,stats,start,start)
assert.equal(stats.level,7)
assert.equal(retryDelay,180000)
assert.equal(dueWord(queue,[],start+retryDelay-1),null)
assert.equal(dueWord(queue,[target],start+retryDelay),null)
assert.equal(dueWord(queue,[{v:word}],start+retryDelay),null)
assert.equal(dueWord(queue,[],start+retryDelay),word)
flagMiss(miss,stats,miss.checkAt+50,start)
assert.equal(stats.level,7)
flagMiss(miss,stats,miss.checkAt,miss.checkAt)
assert.deepEqual(stats,{level:5,percent:0,carry:0,peakLevel:7})
flagMiss(miss,stats,miss.checkAt,miss.checkAt)
assert.equal(stats.level,2)
flagMiss(miss,stats,miss.checkAt,miss.checkAt)
assert.equal(stats.level,1)
const leap=(level,weight=1)=>growthStep({level,success:start},start+30*86400000,false,weight).level
assert.equal(leap(1),2)
assert.equal(leap(3),6)
assert.equal(leap(10),11)
assert.equal(leap(13),14)
assert.equal(leap(14),15)
assert.equal(leap(4,.5),4)

import {studyPool,nextReview} from './growth.mjs'
const fresh={sense:'fresh'},review={sense:'review'},later={sense:'later'}
const pool=[fresh,review,later]
const schedule=new Map([['review',start],['later',start+1]])
for(const [style,count] of [['newWords',80],['balanced',50],['review',20]]){
 const sample=Array.from({length:100},(_,i)=>studyPool(pool,schedule,start,style,()=>i/100)[0])
 assert.equal(sample.filter(v=>v===fresh).length,count)
 assert.equal(sample.filter(v=>v===review).length,100-count)
 assert.deepEqual(studyPool([later],schedule,start,style),[later])
 assert.deepEqual(studyPool([later,review],schedule,start,style),[review])
}
assert.deepEqual(studyPool(pool,schedule,start,'custom'),[fresh,review])
assert.equal(nextReview(),0)
assert.equal(nextReview({level:1,success:start}),start+20000)
assert.equal(nextReview({level:3,success:start}),start+180000)
assert.equal(nextReview({level:15,success:start}),start+2592000000)
assert.equal(nextReview({level:15},{time:start,result:'ng'}),start+retryDelay)

import {memoryList,memoryState} from './growth.mjs'
import {studyRows} from './engine.mjs'
import {combineTargets,series} from './analytics.mjs'
const unlearned=memoryState([{ok:0}],null,start)
const legacy=memoryState([{ok:1,success:start}],null,start+20000)
const pending=memoryState([{level:4,percent:28,success:start},{checkAt:start+300000}],null,start+200000)
assert.equal(legacy.level,1)
assert(legacy.ready&&!pending.ready&&!unlearned.ready)
const levels=[legacy,pending,unlearned]
assert.deepEqual(memoryList(levels,'due','default'),[legacy])
assert.deepEqual(memoryList(levels,'4','default'),[pending])
assert.deepEqual(memoryList(levels,'all','high'),[pending,legacy,unlearned])
assert.deepEqual(memoryList(levels,'all','due'),[legacy,pending,unlearned])
const sample={label:'book',answers:'本',ok:1}
assert.equal(studyRows({'0custom/1/book':sample,'0custom/2/book':sample}).length,2)
const date='2026-02-10'
const totals=combineTargets([{date,promoted:2,demoted:0}],[{date,promoted:4,demoted:1}])
assert.equal(totals[0].promoted,6)
assert.equal(totals[0].demoted,1)
assert.equal(series([{date}],'day',new Date(date+'T12:00:00')).at(-1).promoted,undefined)

import {practiceRules,beginnerStart,beginnerAttempt,beginnerDraw,beginnerPool,beginnerPressure} from './engine.mjs'
assert.equal(nextReview({level:1,success:start},null,25),start+15000)
assert.equal(nextReview({level:1,success:start},null,50),start+10000)
assert.equal(nextReview(null,{result:'ng',time:start},50),start+180000)
let saved={level:8,success:start}
for(let i=1;i<=6;i++){
 const now=start+i*3600000
 saved={...growthStep(saved,now),success:now}
 if(i===3)assert.equal(saved.percent,50)
}
assert.equal(saved.level,9)
assert.equal(practiceRules({copies:0,width:20}).copies,4)
const demo=[[],[]]
for(let i=0;i<20;i++){
 const sides=[0,1].map(lang=>({sense:'s'+i,lang,ban:new Set()}))
 for(const v of sides){v.links=new Set([sides[1-v.lang]]);demo[v.lang].push(v)}
}
const choose=words=>words[0]
for(const cap of [1,2,3,4,5,6]){
 const state=beginnerStart(demo,choose,undefined,practiceRules({copies:cap,width:1}))
 const active=beginnerPool(demo,state),board=[]
 for(let i=0;i<cap;i++){
  const v=beginnerDraw(active,board,state,0)
  assert(v)
  board.push({v,mate:{v:active[1][0]}},{v:active[1][0],mate:{v}})
 }
 assert.equal(beginnerDraw(active,board,state,0),null)
 const first=state.focus[0]
 for(let i=0;i<2;i++)beginnerAttempt(state,first,demo,choose,true)
 assert.notEqual(state.focus[0],first)
}
for(const pace of ['fast','normal','slow']){
 const state=beginnerStart(demo,choose,undefined,practiceRules({adaptive:false,width:3,pace}))
 beginnerPressure(state,.9)
 assert(!state.crowded)
 for(const id of ['s0','s1','s0'])beginnerAttempt(state,id,demo,choose)
 assert.equal(state.memory.s0.mastered,pace==='fast')
 for(let i=0;i<2;i++)beginnerAttempt(state,null,demo,choose,false,['s1'])
 assert.equal(state.limit,3)
}

import {bestLevel,rewardState,courseBadge} from './growth.mjs'
assert.equal(bestLevel(stats),7)
assert.equal(bestLevel({ok:1}),1)
assert.equal(bestLevel({level:20}),0)
const collection={}
for(let n=0;n<40;n++)collection["0"+n]={level:5}
const whole=Array.from({length:10},(_,i)=>'0'+i)
assert.deepEqual(courseBadge(whole,collection),{rank:3,missing:0})
assert.deepEqual(courseBadge([...whole,'missing'],collection),{rank:3,missing:1})
assert.equal(courseBadge([...whole,'missing','another'],collection).rank,2)
assert.equal(courseBadge([],{}).rank,0)
assert.equal(courseBadge(['a','a','b'],{a:{level:6}}).rank,1)
assert.equal(courseBadge(['a'],{a:{level:6}}).rank,4)

import {goals} from './growth.mjs'
const first=rewardState(collection)
assert.deepEqual(first.values,[5,40,40,0,0,0,200])
assert.equal(first.tickets.length,first.earned.reduce((a,b)=>a+b))
assert.equal(rewardState(collection,undefined,3).tickets.length,first.tickets.length-3)
assert.deepEqual(rewardState({},first.earned).tickets,[])
assert.deepEqual(rewardState(collection,first.earned).tickets,[])
assert.equal(goals.flat().length,215)

import {randomCostume} from './growth.mjs'
{
 let seed=549
 const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const counts=[0,0,0,0,0]
 const limits=[72,45,8,14,9,30,7,7,6,13,6]
 const seen=limits.map(()=>new Set())
 for(let i=0;i<20000;i++){
  const look=randomCostume(rng)
  assert.notEqual(look[10],3)
  look.forEach((x,j)=>{assert.ok(x>=0&&x<limits[j]);seen[j].add(x)})
  const [face,h,e,m,,eyes,brow,shadow,cheek]=look
  const beard=[2,3,8].includes(m)||face>=21&&face<24
  const masculine=beard||[2,3,23,31].includes(h)||m===5||eyes>=17&&eyes<=21||[2,6].includes(brow)
  const feminine=[9,13,15,16,17,18,19,20,21,22,26,28,30,32].includes(h)||[4,8,9].includes(e)||m===4||m>=9||[1,12,13,14,15,16].includes(eyes)||brow===4||shadow||[1,3,4].includes(cheek)
  assert.ok(!(masculine&&feminine))
  assert.ok(!(beard&&[15,18,19,21,22,27,28,30].includes(h)))
  assert.ok(!(e>0&&e<8&&(eyes||shadow)))
  counts[[h,e,m,eyes,brow,shadow,cheek,...look.slice(9)].filter(Boolean).length]++
 }
 assert.deepEqual(seen.map(x=>x.size),[66,...limits.slice(1,-1),5])
 for(let i=18;i<24;i++)assert.ok(!seen[0].has(i))
 counts.forEach((n,i)=>assert.ok(Math.abs(n/20000-[0,.55,.35,.09,.01][i])<.015))
 console.log('Random costume counts',counts)
}

import {partRank,drawsLeft,wardrobe,pairLooks,drawPart,ownsPart,baseLook} from './growth.mjs'
{
 const a=baseLook(),b=baseLook();b[0]=0
 const w=wardrobe({studioLook:a})
 assert.deepEqual(pairLooks(w),[a,a])
 w.slots=[a,null,b]
 assert.deepEqual(pairLooks(w,()=>0),[a,b])
 assert.deepEqual(pairLooks(w,()=>.99),[b,a])
 w.slots.fill(null)
 for(const look of pairLooks(w))look.forEach((id,k)=>assert.ok(ownsPart(w.parts,k,id)))
}
for(const rng of [()=>0,()=>.999999,Math.random]){
 const w=wardrobe({})
 assert.deepEqual(w.parts,[49,0])
 assert.deepEqual(w.slots,['random',null,null])
 assert.deepEqual(pairLooks(w,rng).map(l=>l[0]).sort(),[0,49])
 for(let i=0;i<215;i++){
  assert.equal(drawsLeft(w),215-i)
  const before=[w.parts.length,w.slots.length]
  const result=drawPart(w,i%7,rng)
  if(!result.plus)assert.equal(result.rank,partRank(result.slot*100+result.id))
  if(result.plus)assert.deepEqual(result,{plus:1})
  else assert.ok(Number.isInteger(result.slot)&&Number.isInteger(result.id))
  assert.deepEqual([w.parts.length-before[0],w.slots.length-before[1]],result.plus?[0,1]:[1,0])
  assert.ok(result)
  assert.equal(new Set(w.parts).size,w.parts.length)
  if(i>=152)assert.equal(w.slots.length,20)
  if(i>=164)assert.equal(w.parts.filter(k=>k>=1000).length,4)
  for(const item of pairLooks(w))item.forEach((id,k)=>assert.ok(ownsPart(w.parts,k,id)))
 }
 assert.equal(w.parts.length,200)
 assert.equal(drawPart(w,0),undefined)
 const data={wardrobe:{...w,mascots:false},drawQueue:[]}
 assert.equal(drawsLeft(wardrobe(data)),58)
 assert.equal(data.drawQueue.length,0)
 assert.equal(wardrobe(data).slots.length,20)
 assert.equal(data.drawQueue.length,0)
}
{
 const previous=goals.map((g,i)=>g.length-(i>0&&i<6?3:0))
 const history=Object.fromEntries(Array.from({length:20000},(_,i)=>['0'+i,{level:15}]))
 const updated=rewardState(history,previous)
 assert.equal(updated.tickets.length,15)
 assert.equal(rewardState(history,updated.earned).tickets.length,0)
}
{
 // v1.53.25 counted expansions, including double and bonus awards.
 const old={...wardrobe({}),expanded:2,slots:['random',null,null,null,null,baseLook()]}
 const w=wardrobe({wardrobe:old})
 assert.equal(drawsLeft(w),212)
 while(drawsLeft(w))assert.ok(drawPart(w,0))
 assert.equal(w.slots.length,20)
 assert.deepEqual(w.slots[5],baseLook())
 assert.equal(w.parts.length,200)
}

import {adaptivePool} from './growth.mjs'
{
 const [fresh,due,weak,long,waiting]=['a','b','c','d','e'].map(sense=>({sense}))
 const now=200000000
 const schedule=new Map([['b',now-1],['c',now-10],['d',now-1],['e',now+10]])
 const history={'0b':{level:4},'0c':{level:1},'0d':{level:10}}
 const pick=(r,recent=[],occupied=0,targets=[],gacha=false)=>adaptivePool([fresh,due,weak,long,waiting],schedule,history,{'0c':{result:'ng'}},recent,occupied,targets,gacha,now,()=>r)
 const quick=Array(24).fill(2)
 assert.deepEqual(pick(.65,quick),[fresh])
 assert.deepEqual(pick(.65,quick,.5),[weak])
 assert.deepEqual(pick(.65,[0,0,1,1]),[weak])
 assert.deepEqual(pick(.95),[due,weak,long])
 assert.deepEqual(pick(.55,quick,0,[15,30,10,5,goals[4][0]-1,0,100],true),[long])
 schedule.set('b',1)
 assert.deepEqual(pick(.6),[due])
}
