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
