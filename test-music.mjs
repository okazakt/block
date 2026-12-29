import assert from 'node:assert/strict'
import {score,playMusic} from './music.mjs'
const saved=globalThis.setInterval
try{
 for(const [name,duration] of Object.entries({sky:80,moon:96,dash:80})){
  const {bars,step}=score(name)
  assert.equal(bars.length*8*step,duration)
  for(const b of bars){
   assert.match(b.line,/^[1-7a-d.-]{8}$/)
   assert.ok(b.root>=0&&b.root<=6)
  }
  let tick
  globalThis.setInterval=fn=>{tick=fn;return 0}
  const notes=[]
  const ctx={currentTime:0,
   createGain:()=>({gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}}),
   createOscillator:()=>({frequency:{exponentialRampToValueAtTime(){}},connect:()=>({connect(){}}),
    start(t){notes.push([t,this.frequency.value])},stop(){this.onended()}})}
  const music=playMusic(ctx,{},name)
  for(let t=0;t<duration;t+=.08){ctx.currentTime=t;tick()}
  assert.ok(notes.some(([t,f])=>Math.abs(t-duration-.04)<.001&&f===notes[0][1]))
  music.stop()
 }
}finally{globalThis.setInterval=saved}
