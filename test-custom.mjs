import assert from 'node:assert/strict'
import {customDeck,customSense,parsePairs} from './custom.mjs'
import {beginnerPick,beginnerDraw,candidates,beginnerStart,initial,splitDeck,match} from './engine.mjs'
const text=Array.from({length:10},(_,i)=>'word'+i+',単語'+i).join('\n')
const rows=parsePairs(text)
assert.deepEqual(parsePairs('\ufeffleft\tright\r\n'+text.replaceAll(',','\t').replaceAll('\n','\r\n')),rows)
assert.throws(()=>parsePairs('"a,b","a""b"\n'+text),/comma/)
assert.throws(()=>parsePairs('a\tb,c\n'+text),/comma/)
assert.deepEqual(parsePairs('"a，b","a""b"\n'+text)[0],['a，b','a"b'])
const eight=rows.slice(0,8).map((row,i)=>row[i%2])
const multi=parsePairs(text+'\ntest,試験,'+eight.join(','))
assert.deepEqual(multi.at(-1).slice(2),eight)
assert.deepEqual(parsePairs(text+'\ntest,試験,'+eight.join('|')),multi)
assert.throws(()=>parsePairs(text+'\ntest,試験,'+eight.join(',')+',word8'),/limit/)
assert.throws(()=>parsePairs(text+'\ntest,試験,'+eight.join('|')+'|word8'),/limit/)
assert.throws(()=>parsePairs(text+'\ntest,試験,word0,"a,b"'),/comma/)
assert.deepEqual(parsePairs(text+'\ntest,試験,,word0,,word2,').at(-1),['test','試験','word0','word2'])
const expanded=customDeck({id:100001,rows:multi})
for(const face of expanded)for(const opposite of expanded)for(let i=0;i<10;i++){
 assert.equal(face[10].ban.has(opposite[i]),i<8)
 assert.equal(opposite[i].ban.has(face[10]),i<8)
 assert.equal(candidates(face,[opposite[i]]).flat().includes(face[10]),i>=8)
}
assert.throws(()=>parsePairs(text+'\nx,'),/columns/)
assert.throws(()=>parsePairs(text+'\n"invalid,x'),/columns/)
assert.throws(()=>parsePairs(text+'\n'+'あ'.repeat(21)+',x'),/length/)
assert.throws(()=>parsePairs('one,1'),/size/)
const id=100000
const deck=customDeck({id,rows})
assert.equal(deck[0][0].sense,customSense(id,rows[0]))
assert.notEqual(deck[0][0].sense,customSense(id+1,rows[0]))
assert(match(deck[0][0],deck[1][0]))
for(const pool of [deck,...splitDeck(deck)]){
 assert(initial(pool,true).length>=5)
 assert.equal(beginnerStart(pool,a=>a[0]).ids.length,1)
}

assert.throws(()=>parsePairs(text+'\nword0,単語0'),/duplicate/)
assert.throws(()=>parsePairs(text+'\nfoo,bar,missing'),/unknown/)
const extra=parsePairs('left,right,exclude\n'+text+'\nword0,other\nother,単語0\nbig,大きい,word0|単語1\nbank,word0')
const ext=customDeck({id,rows:extra})
assert.equal(customSense(id,extra[12]),customSense(id,['big','大きい']))
for(const [i,j] of [[0,10],[0,11],[0,13],[0,12],[10,12],[1,12],[12,13],[10,11]]){
 for(const [x,y] of [[i,j],[j,i]])for(const side of ext){
  const a=side[x]
  for(const face of ext){
   const b=face[y]
   assert(a.ban.has(b))
   assert(!match(a,b))
   assert(!candidates(face,[a]).flat().includes(b))
   assert.equal(beginnerDraw([[b],[b]],[{v:a,frozen:true}],{ids:[b.sense]},0),null)
  }
 }
}
assert(!ext[0][11].ban.has(ext[1][12]))
assert(candidates(ext[1],[ext[0][12]])[1].includes(ext[1][12]))
const large=Array.from({length:8000},(_,i)=>'same\t訳'+i).join('\n')
assert.throws(()=>parsePairs(large+'\nmore\t追加'),/size/)
const many=customDeck({id,rows:parsePairs(large)})
assert.equal(many[0].length,8000)
assert.deepEqual(candidates(many[1],[many[0][0]])[1],[many[1][0]])
const previous=v=>['quick','answered','ng'][v]
assert.equal(beginnerPick([0,1,2],previous,()=>.1),0)
assert.equal(beginnerPick([0,1,2],previous,()=>.3),2)
assert.equal(beginnerPick([1,2],previous,()=>.2),1)
const state={ids:rows.map(pair=>customSense(id,pair)),turn:10,memory:{[deck[0][0].sense]:{due:9,last:5}}}
assert.equal(beginnerDraw(deck,[],state,0,()=>.2),deck[0][0])
assert.notEqual(beginnerDraw(deck,[],state,0,()=>.5),deck[0][0])
