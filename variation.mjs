// Keep English and Hangul in separate alphabets. NFD separates onset, vowel
// and final consonant, so a one-syllable word is not automatically a neighbor.
function spelling(text){
 const s=text.trim().normalize('NFC').toLowerCase()
 if(/^[a-z]{3,24}$/.test(s))return s
 if(/^[가-힣]{1,12}$/.test(s))return s.normalize('NFD')
 return ''
}
function near(a,b){
 if(!a||!b||a===b||Math.abs(a.length-b.length)>1||(a[0]<='z')!==(b[0]<='z'))return false
 if(a.length>b.length)return near(b,a)
 let i=0
 while(i<a.length&&a[i]===b[i])i++
 if(a.length<b.length)return a.slice(i)===b.slice(i+1)
 return a.slice(i+1)===b.slice(i+1)||
  (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))
}
export const similar=(a,b)=>near(spelling(a),spelling(b))

// A confusion requires the correct spelling to have actually been visible.
export function recordContrast(log,a,b,tiles,correct,now){
 const cue=b.phase==='warning'?b:a,answer=cue===a?b:a
 if(cue.frozen||answer.frozen)return
 const visible=tiles.filter(t=>t&&!t.glass&&!t.frozen&&t.v.lang===answer.v.lang)
 const target=visible.find(t=>cue.v.links.has(t.v))
 if(!target)return
 if(correct){
  for(const entry of log){
   if(entry.id!==target.v.sense||entry.side!==answer.v.lang||entry.due>now)continue
   if(!visible.some(t=>t.v.sense===entry.other))continue
   entry.left--
   entry.due=now+180000
  }
  for(let i=log.length-1;i>=0;i--)if(log[i].left<=0)log.splice(i,1)
 }else if(similar(target.v.label,answer.v.label)){
  const i=log.findIndex(e=>e.id===target.v.sense&&e.other===answer.v.sense&&e.side===answer.v.lang)
  if(i>=0)log.splice(i,1)
  log.unshift({id:target.v.sense,other:answer.v.sense,side:answer.v.lang,due:now+180000,left:2})
  if(log.length>64)log.pop()
 }
}

const themes=['new','review','weak','contrast','recall','stretch']
export function rotation(data,deck,resuming,random=Math.random){
 const sessions=data.rotations??={}
 const runs=sessions[data.language]??=[]
 if(!resuming||!runs.length){
  const choices=themes.filter(t=>t!==runs[0]?.theme)
  runs.unshift({theme:choices[Math.floor(random()*choices.length)],words:[]})
  runs.length=Math.min(6,runs.length)
 }
 const [run,previous]=runs
 const rates=[0,.35,.6,.8,1,1]
 const recent=new Map()
 for(let i=runs.length-1;i>0;i--)for(const id of runs[i].words)recent.set(id,i)
 const seen=new Set(run.words),start=new Set(previous?.words.slice(0,3))
 let repeats=run.words.slice(0,10).filter(id=>recent.get(id)===1).length
 const theme=ok=>themes[(themes.indexOf(run.theme)+Math.floor(ok/20))%themes.length]
 function show(v){
  if(seen.has(v.sense))return
  if(seen.size<10&&recent.get(v.sense)===1)repeats++
  seen.add(v.sense)
  if(run.words.length<500)run.words.push(v.sense)
 }
 function vary(pool,schedule,now,opening=[]){
  if(pool.length<2)return pool
  // Opening tiles are shuffled after being picked, so cover the whole batch.
  const early=seen.size<10
  const cap=early&&repeats+opening.filter(v=>recent.get(v.sense)===1).length>=3
  const picks=[],fallback=[]
  for(const v of pool){
   const id=v.sense,age=recent.get(id),time=schedule.get(id)
   const due=time&&time<=now
   if(early&&!due&&(start.has(id)||(cap&&age===1)))continue
   fallback.push(v)
   const familiar=time||data.history['0'+id]||data.history['1'+id]
   let rate=familiar?1.3:1.5
   if(age)rate=due?1.1:rates[age]
   if(random()*1.5<rate)picks.push(v)
  }
  return picks.length?picks:fallback.length?fallback:pool
 }
 const keys=new WeakMap()
 const key=v=>{
  if(!keys.has(v))keys.set(v,spelling(v.label))
  return keys.get(v)
 }
 // Only probe an unmatched spelling once. Never interrupt a rescue or
 // introduce a forbidden combination, a sleeping review or an extra copy.
 const probed=new WeakSet()
 function contrast(tiles,schedule,log,now,ok,band,checking){
  const free=v=>!tiles.some(t=>t.v.sense===v.sense||v.ban.has(t.v)||t.v.ban.has(v))
  for(const t of tiles){
   if(t.frozen||probed.has(t)||tiles.some(u=>t.v.links.has(u.v)))continue
   probed.add(t)
   const problem=log.find(e=>e.id===t.v.sense&&e.due<=now)
   if(checking&&(!t.checkPrompt||!problem))continue
   const v=problem&&problem.side!==t.v.lang?[...t.v.links][0]:t.v
   const s=key(v)
   if(!s)continue
   const level=data.history['0'+v.sense]?.level||0
   const chance=level>=8 ? .4 : level>=5 ? .25 : .12
   if(!problem&&(level<3||random()>chance*(theme(ok)==='contrast'?1.6:1)))continue
   const matches=[]
   for(const u of deck[v.lang]){
    if(problem&&u.sense!==problem.other)continue
    if(!problem&&((data.history['0'+u.sense]?.level||0)<3||u.band>band))continue
    if(schedule.get(u.sense)>now||u.solved.size||!near(s,key(u))||!free(u))continue
    matches.push(u)
   }
   if(matches.length)return matches[Math.floor(random()*matches.length)]
  }
 }
 return {show,vary,contrast,theme}
}
