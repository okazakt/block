import assert from 'node:assert/strict'
import {autoPaths,autoDefaults,autoGroups,autoPool,autoProfile} from './courses.mjs'

for(const [language,groups] of Object.entries(autoGroups)){
 assert.ok(Object.values(groups).includes(autoDefaults[language]))
 for(const id of Object.values(groups))assert.ok(autoPaths[id].length)
}
const keys=Array.from({length:3},(_,i)=>Array.from({length:40},(_,j)=>'0'+i+'-'+j))
const practice={}
const estimate=kids=>autoProfile(keys,practice,{},kids)
assert.deepEqual(estimate(false),{index:0,percent:0})
practice[keys[0][0]]={result:'quick',run:100}
assert.equal(estimate(false).index,0)
for(const key of keys[0].slice(0,6))practice[key]={result:'quick'}
assert.equal(estimate(false).index,1)
assert.equal(estimate(true).index,0)
for(const key of keys[0].slice(6,12))practice[key]={result:'quick'}
assert.equal(estimate(true).index,1)
for(const key of keys[1].slice(0,20))practice[key]={result:'hinted'}
assert.equal(estimate(false).index,2)
for(const key of keys[1].slice(20,30))practice[key]={result:'ng'}
assert.equal(estimate(false).index,1)
const words=[0,0,0,1,2,1].map((band,i)=>({band,sense:String(i)}))
const times=new Map([['0',100],['1',101],['5',1000]])
function distribution(preset,trace=[true]){
 const counts=words.map(()=>0)
 for(let i=0;i<1000;i++){
  const [word]=autoPool(words,1,times,{'01':{result:'ng'}},trace,preset,false,500,()=>i/1000)
  counts[word.sense]++
 }
 return counts
}
assert.deepEqual(distribution('balanced'),[313,187,50,300,150,0])
assert.ok(distribution('review')[0]>distribution('newWords')[0])
assert.equal(distribution('balanced',[false,false])[4],0)
assert.ok(distribution('balanced',[false,false])[1]>distribution('balanced')[1])
assert.deepEqual(autoPool(words,1,times,{'01':{result:'ng'}},[],'custom',false,500,()=>.9),[words[0],words[1],words[3]])
