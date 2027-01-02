import assert from 'node:assert/strict'
import {similar,rotation,recordContrast} from './variation.mjs'
import {recallWeight} from './growth.mjs'
for(const [a,b] of [['quiet','quite'],['Loose','lose'],['form','from'],['밤','밥'],['가','카'],['달','딸'],['고','구'],['밤','바']]){
 assert(similar(a,b))
 assert(similar(b,a))
}
for(const [a,b] of [['quiet','QUIET'],['가','무'],['a','b'],['apple','quiet'],['猫','犬'],['🐻','🧸']])assert(!similar(a,b))
const word=(label,lang,sense)=>({label,lang,sense,links:new Set(),ban:new Set(),solved:new Set()})
function pair(label,meaning){
 const a=word(label,0,label),b=word(meaning,1,label)
 a.links.add(b);b.links.add(a)
 return [{v:a},{v:b}]
}
const [answer,cue]=pair('quiet','静かな'),[other]=pair('quite','かなり'),[plain]=pair('apple','りんご')
const all=[answer,cue,other],log=[]
const t=500000
assert(recallWeight(cue,answer,all,{},t,false)>recallWeight(cue,answer,[cue,answer,plain],{},t,false))
assert.equal(recallWeight(answer,cue,all,{},t,false),0)
recordContrast(log,cue,other,[cue,other],false,t)
assert.equal(log.length,0)
recordContrast(log,cue,other,all,false,t)
assert.equal(log.length,1)
recordContrast(log,cue,answer,all,true,t+10000)
assert.equal(log[0].left,2)
const data={language:'JP',history:{}}
const deck=[[answer.v,other.v],[cue.v]]
const start=()=>rotation(data,deck,false,()=>0)
const find=(time,schedule=new Map())=>start().contrast([{...cue,checkPrompt:true}],schedule,log,time,0,0,true)
assert.equal(find(t+179999),undefined)
assert.equal(find(t+180000),other.v)
assert.equal(find(t+180000,new Map([['quite',t+190000]])),undefined)
other.v.ban.add(cue.v)
assert.equal(find(t+180000),undefined)
other.v.ban.clear()
recordContrast(log,cue,answer,all,true,t+180000)
recordContrast(log,cue,answer,all,true,t+181000)
assert.equal(log[0].left,1)
recordContrast(log,cue,answer,all,true,t+360000)
assert.equal(log.length,0)
assert.equal(start().contrast([answer],new Map(),[],t,0,0),undefined)
data.history={'0quiet':{level:4},'0quite':{level:5}}
assert.equal(start().contrast([answer],new Map(),[],t,0,0),other.v)
const words=Array.from({length:25},(_,sense)=>({sense}))
const first=start()
words.slice(0,15).forEach(first.show)
const second=start()
assert.notEqual(first.theme(0),second.theme(0))
assert.notEqual(second.theme(0),second.theme(20))
assert.deepEqual(second.vary(words,new Map(),t),words.slice(3))
words.slice(4,7).forEach(second.show)
assert.deepEqual(second.vary(words,new Map(),t),words.slice(15))
assert.deepEqual(second.vary(words.slice(0,2),new Map(),t),words.slice(0,2))
assert(second.vary(words,new Map([[0,1]]),t).includes(words[0]))
assert.equal(data.rotations.JP.length,6)
const prior=JSON.stringify(data)
rotation(data,deck,true)
assert.equal(JSON.stringify(data),prior)
console.log('variation tests passed')
