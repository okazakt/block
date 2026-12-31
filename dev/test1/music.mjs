// Original chip scores. Each row is a bar of eighth notes in C major / A minor.
// A dash holds the previous note, a dot leaves space, a..d are degrees 8..11.
const tunes={
 sky:{bpm:120,form:'ABACD',parts:[
  '15634125 3-5.6-53 6-a-765. 3-21.35. 2-46a-64 3-5-76.5 4-32.46. 2.4-6.42 5--.232.',
  '64162541 6.aa-765 3--.567. a-6-45.3 6-42.46. 4.6-a-b. c-a-57.6 4.31.46. 5---.353',
  '41263525 a-6.5-43 3.513-5. 4-6-b-76 a--.53.1 7-5-32.5 6.4-6-a. b-76.424 5--.7-2.',
  '15642551 3.56a-5. 7-2-57.5 a-65.313 4-6-4.31 2.46a-64 5-73.53. 2--.57.2 1---.5.2']},
 moon:{bpm:80,form:'ABCA',parts:[
  '64312561 6---.3-5 a--.6--- 5-3-.2-3 1----.35 4--.6-4- 2---.7-- 6--.3-2- 3----.5-',
  '42163545 4---.6-a b--a6--- 5--.31-- 3----.32 7---.5-3 2--.5--- 6-a-6--4 5---.7--',
  '31642435 7-3--.5- a---.c-- d--c.a-6 4---.1-- 2--4.6-- a---.6-4 3-5--.7- 2---.5--']},
 dash:{bpm:144,form:'ABCBAD',parts:[
  '64156345 6.3-65.3 4.6a.64. 5-3.1.35 7.57-b.5 a.6-a.63 7-5.37.5 4.6-a6.4 5-72.57.',
  '24613546 2.4.6-42 6-4.16.a a.3-6.5. 3.5a-c.5 7.3.5-37 b-75.2.5 4.6a.64. 6--.35.3',
  '65413256 c-a.6.3. b.57-b.7 a.64.1.4 5-3.15.3 7.5.37.5 6-42.4.6 7.25.75. a--.63.5',
  '41625436 4.16.a64 5.35-c.a 6.36.53. 2-46-a.4 b.7-52.5 a-64.1.6 7.537-5. 6---.3.5']}
}
const scale=[0,2,4,5,7,9,11]
function pitch(d){return 60+scale[d%7]+12*Math.floor(d/7)}
export function score(id){
 const {form,bpm,parts}=tunes[id]
 const bars=[]
 Array.from(form).forEach((section,index)=>{
  const [roots,...lines]=parts[section.charCodeAt(0)-65].split(' ')
  lines.forEach((line,j)=>{
   bars.push({style:id,root:Number(roots[j])-1,line,variation:index%3})
  })
 })
 return {bars,step:30/bpm}
}
export function playMusic(ctx,out,id){
 // Match full-loop integrated loudness to Pixel Plaza before user volume.
 const trim=10**({sky:0,moon:-2.9,dash:.9}[id]/20)
 const {bars,step}=score(id)
 let at=ctx.currentTime+.04,bar=0,slot=0
 const voices=new Set()
 function note(type,midi,length,level){
  level*=trim
  const osc=ctx.createOscillator(),env=ctx.createGain()
  osc.type=type
  osc.frequency.value=440*2**((midi-69)/12)
  const end=at+length
  env.gain.setValueAtTime(0,at)
  env.gain.linearRampToValueAtTime(level,at+(id==='moon' ? .008 : .018))
  env.gain.exponentialRampToValueAtTime(level*.35,end-.014)
  env.gain.linearRampToValueAtTime(0,end)
  osc.connect(env).connect(out)
  voices.add(osc)
  osc.onended=()=>voices.delete(osc)
  osc.start(at);osc.stop(end)
 }
 function tick(){
  // Schedule on the audio clock, never play missed notes in a burst.
  const now=ctx.currentTime
  if(at<now-2)at=now+.02
  while(at<now+.35){
   const {style,root,line,variation}=bars[bar]
   const calm=style==='moon',fast=style==='dash'
   const d=parseInt(line[slot],16)
   if(at>=now){
    if(d){
     let held=1
     while(line[slot+held]==='-')held++
     const key=pitch(d-1)
     note('sine',key,step*(held-.12),calm ? .19 : .15)
     if(calm||slot%4===0)note('triangle',key+12,step*held,calm ? .046 : .026)
    }
    // Keep the fast pulse in the bass and leave space for game cues.
    if(slot%(fast?2:4)===0){
     const fifth=slot===4||(fast&&slot===6)
     note('triangle',pitch(root+(fifth?4:0))-24,step*(fast?1.55:3.7),calm ? .19 : .14)
    }
    if(slot%2===1&&(!fast||slot%4===1)){
     const offsets=variation===1?[4,2,7,4]:[2,4,7,4]
     note('sine',pitch(root+offsets[(slot-1)/2]),step*(fast?1.2:1.7),calm ? .065 : .048)
    }
   }
   at+=step
   if(++slot===8){slot=0;bar=(bar+1)%bars.length}
  }
 }
 tick()
 const timer=setInterval(tick,80)
 return {stop(){
  clearInterval(timer)
  for(const voice of voices)voice.stop()
  voices.clear()
 }}
}
