import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {courses,buildCourse} from './courses.mjs'
import {splitDeck,initial,match} from './engine.mjs'
const json=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url)))
const conflicts=json('conflicts'),senses=json('senses'),counts=json('packs/counts')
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
 if(id===11)assert(word('nose','はな').ban.has(word('flower','はな')))
 if(id===61)assert(word('went','行く（過去）')&&word('gone','行く（過去分詞）'))
 if(id===70)assert(word('big','大きい').ban.has(word('large','広い')))
}
import {soloPicker} from './engine.mjs'
const sample=buildCourse(31,[[['get','得る',''],['get','なる',''],['apple','りんご','']]],{}, {avoid:{},specific:{}})
const picker=soloPicker(sample,{},0,Math.random,{fresh:5},true)
const selected=Array.from({length:200},(_,i)=>picker.choose(sample[i%2]))
assert.equal(selected.filter(v=>JSON.parse(v.sense)[0]==='get').length,100)
