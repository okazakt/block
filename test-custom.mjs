import assert from 'node:assert/strict'
import {customDeck,customSense,parsePairs} from './custom.mjs'
import {beginnerStart,initial,splitDeck,match} from './engine.mjs'
const text=Array.from({length:10},(_,i)=>'word'+i+',単語'+i).join('\n')
const rows=parsePairs(text)
assert.deepEqual(parsePairs('\ufeffleft\tright\r\n'+text.replaceAll(',','\t').replaceAll('\n','\r\n')),rows)
assert.deepEqual(parsePairs('"a,b","a""b"\n'+text)[0],['a,b','a"b'])
assert.throws(()=>parsePairs(text+'\nword0,other'),/duplicate/)
assert.throws(()=>parsePairs(text+'\nother,単語0'),/duplicate/)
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
 assert.equal(beginnerStart(pool,a=>a[0]).ids.length,5)
}
