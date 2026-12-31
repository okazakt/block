import assert from 'node:assert/strict'
import {movieY,movieHeader,highlights,edit,boardPoint,fullLength} from './highlights.mjs'

const log=highlights()
const tile={x:0,y:600,w:50,h:40,rest:true,v:{label:'apple'}}
for(let t=0;t<=600000;t+=100){
 tile.y=t>=250000&&t<260000?95:600
 const combo=t<100000||t>=150000?0:1+Math.floor((t-100000)/1000)
 log.capture(t,[tile],null,null,t,combo)
}
const clips=log.finish(50)
assert.equal(clips.peak.t,149000)
assert.equal(clips.break.t,150000)
assert.equal(clips.danger.frames.find(f=>f.t===250000).tiles[0].y,95)
assert.ok(clips.ending.frames.length<330)
for(const seconds of [15,30]){
 for(const key of ['open','start','peak','break','danger','recovery','ending']){
  const single=edit(clips,seconds,[key])
  assert.equal(single.scenes.length,1)
  const [shot]=single.scenes
  assert.ok(shot.start<=clips[key].t&&shot.end>=clips[key].t)
  assert.ok(Math.abs(shot.until-single.out+2400)<1)
 }
 assert.equal(edit(clips,seconds,['peak','break']).scenes.length,1)
 const {scenes,out,final}=edit(clips,seconds,['recovery','peak','ending'])
 assert.equal(out,seconds*1000)
 assert.equal(final.comboBest,50)
 assert.equal(scenes.length,2)
 assert.ok(scenes[0].start<=149000&&scenes[0].end>=149000)
 assert.ok(scenes[1].start<=260000&&scenes[1].end>=260000)
 assert.ok(scenes.at(-1).until<=out-2399)
 scenes.slice(1).forEach((s,i)=>{
  assert.ok(s.start>scenes[i].end)
  assert.equal(Math.round(s.at-scenes[i].until),520)
 })
}
const short=highlights()
short.capture(0,[],null,null,0,0)
short.capture(3000,[],null,null,0,0)
assert.equal(edit(short.finish(0),15).scenes.length,1)

for(const [angle,u,v] of [[0,.25,.5],[90,.5,.25],[180,.75,.5],[270,.5,.75]]){
 const rect={left:20,top:40,width:200,height:400}
 const point=boardPoint({clientX:20+u*200,clientY:40+v*400},rect,angle)
 assert.deepEqual(point,{x:90,y:325})
}
const hit=highlights()
const mate={...tile,x:120,v:{label:'りんご',lang:1}}
hit.touch(0,{x:7,y:624})
hit.capture(0,[tile,mate],null,tile,0,0,true)
hit.touch(200,{x:127,y:610})
hit.capture(200,[tile,mate],null,null,0,0,true)
hit.outcome(200,tile,mate,true,100)
hit.capture(200,[],null,null,100,1,true)
hit.capture(900,[],null,null,100,1,true)
const frames=hit.finish(1).ending.frames
assert.equal(frames[0].effects.length,1)
assert.equal(frames[2].effects[0].x,7)
assert.equal(frames[2].effects[1].x,127)
assert.deepEqual(frames[2].effects[2].pair.map(b=>b.lines[0]),['apple','りんご'])
assert.equal(frames[3].effects.length,0)

// A brief run can be exported without a long, static score card.
const brief=short.finish(0)
assert.equal(fullLength(brief),6)
const compact=edit(brief,fullLength(brief))
assert.equal(compact.out,6000)
assert.ok(Math.abs(compact.scenes.at(-1).until-3600)<1)

// A peak at the finish should leave enough preceding gameplay to fill the edit.
const late=highlights()
for(let t=0;t<=90000;t+=100)late.capture(t,[],null,null,0,t>=89000?1:0)
const ending=edit(late.finish(1),30)
assert.ok(ending.scenes.at(-1).until>=27599)

// Two hours of play, then a burst of forced captures at a stopped clock.
const marathon=highlights()
const stop=7200000
for(let t=0;t<=stop;t+=66)marathon.capture(t,[tile],null,null,0,0)
for(let i=0;i<4000;i++){
 marathon.touch(stop,{x:i,y:0})
 marathon.capture(stop,[tile],null,null,0,1,true)
}
const kept=marathon.finish(1)
assert.ok(kept.ending.frames.length<=1024)
assert.ok(kept.peak.frames.length<=384)
assert.ok(kept.ending.frames.at(-1).effects.length<=12)
assert.equal(kept.ending.frames.at(-1).effects.at(-1).x,3999)
assert.equal(edit(kept,30).scenes.at(-1).end,stop)

// Repeated frame references produce one cue per press. Fast taps overlap without delaying the second cue.
const taps=highlights()
for(let t=0;t<=12600;t+=50){
 if(t===600)taps.touch(t,{control:'skip'})
 if(t===1400)taps.touch(t,{control:'cancel'})
 if(t===2200||t===2350)taps.touch(t,{x:50,y:t/10})
 taps.capture(t,[],null,null,0,0,true)
}
const cues=edit(taps.finish(0),15).scenes[0].cues
assert.deepEqual(cues.map(c=>c.event.control),['skip','cancel',undefined,undefined])
assert.deepEqual(cues.map(c=>c.lead),[340,340,340,340])
assert.equal(cues[1].from,cues[0].event)
assert.equal(cues[3].from,null)
assert.ok(cues[3].event.t-cues[3].lead<cues[2].event.t)
const slowed=edit(taps.finish(0),30)
assert.notEqual(slowed.speed,1)
assert.equal(slowed.scenes[0].cues[3].lead,340)

const hudFrame={points:12345,ok:1234,t:5100}
assert.deepEqual(movieHeader(hudFrame,Infinity),['12,345','1,234','00:05','0'])
assert.deepEqual(movieHeader(hudFrame,10100),['12,345','1,234','00:05','1'])
assert.deepEqual(movieHeader(hudFrame,10101),['12,345','1,234','00:06','0'])

// A moving block has new lines and may shift index when a pair disappears.
const falling=highlights()
const drop={...tile,y:100,rest:false}
falling.capture(0,[tile,drop],null,null,0,0)
drop.y=120
falling.capture(100,[drop],null,null,100,1,false,1)
const [before,after]=falling.finish(1).ending.frames
assert.equal(movieY(before.tiles[1],1,before,after,50),110)
assert.equal(movieY(before.tiles[0],0,before,after,50),before.tiles[0].y)
assert.equal(movieY(after.tiles[0],0,after,null,101),120)

// Keep only audio from the chosen shots and cue the final card once.
const soundtrack=highlights()
for(let t=0;t<=40000;t+=100){
 if(t===1000)soundtrack.audio(t,'tap')
 if(t===20000)soundtrack.audio(t,'miss')
 if(t===39000)soundtrack.audio(t,'correct')
 if(t===40000)soundtrack.audio(t,'finish')
 soundtrack.capture(t,[],null,null,0,0)
}
const mix=edit(structuredClone(soundtrack.finish(0)),15,['open','ending'])
assert.deepEqual(mix.sounds.map(e=>e.name),['tap','correct','finish'])
assert.equal(mix.sounds[0].ms,1000)
assert.equal(mix.sounds[1].ms,mix.scenes[1].until-1000)
assert.equal(mix.sounds[2].ms,mix.scenes[1].until)

// A milestone outlives the floating points label, then expires.
const milestone=highlights()
milestone.capture(0,[tile,mate],null,null,0,9,true)
milestone.outcome(0,tile,mate,true,200,10)
milestone.capture(800,[],null,null,200,10,true)
milestone.capture(1500,[],null,null,200,10,true)
const tail=milestone.finish(10).ending.frames
assert.equal(tail.at(-2).effects[0].combo,10)
assert.equal(tail.at(-1).effects.length,0)
