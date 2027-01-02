export const config={initialEnglishCount:8,initialJapaneseCount:8,immediateRate:.05,pairGenerationRate:.5,dropInterval:4000,fallSpeed:150,penaltyBlockCount:1,warnAfter:20000,freezeAfter:30000,freezePenalty:2,correctScore:100,incorrectScore:0,restrictHomophones:true,allowFallingSelection:true}
export const difficulties={
 beginner:{freezePenalty:1,label:'ビギナー',dropInterval:9000,fallSpeed:80,warnAfter:20000,freezeAfter:75000},
 easy:{freezePenalty:1,label:'イージー',dropInterval:7000,fallSpeed:105,warnAfter:40000,freezeAfter:60000},
 normal:{freezePenalty:2,label:'ノーマル',dropInterval:4000,fallSpeed:150,warnAfter:20000,freezeAfter:30000},
 hard:{freezePenalty:3,label:'ハード',dropInterval:3000,fallSpeed:200,warnAfter:15000,freezeAfter:22000}
}
export function setDifficulty(key){
 const {label,...timing}=difficulties[key]
 Object.assign(config,timing)
}
export const pick=a=>a[Math.floor(Math.random()*a.length)]
export const match=(a,b)=>a.lang!==b.lang&&a.links.has(b)
export function dictionary(rows,level=3,restrict=true,conflicts=null){
 const by=[new Map(),new Map()], groups=new Map(), meanings=new Map()
 for(const r of rows){
  const pair=[r.english,r.japanese].map((label,lang)=>{
   const map=by[lang]
   if(!map.has(label))map.set(label,{label,lang,links:new Set(),solved:new Set(),ban:new Set(),level:r.level})
   const v=map.get(label)
   v.level=Math.min(v.level,r.level)
   if(!meanings.has(r.meaningId))meanings.set(r.meaningId,new Set())
   meanings.get(r.meaningId).add(v)
   return v
  })
  if(restrict&&r.homophoneGroup){
   if(!groups.has(r.homophoneGroup))groups.set(r.homophoneGroup,[])
   groups.get(r.homophoneGroup).push(pair)
  }
 }
 for(const set of meanings.values())for(const a of set)for(const b of set)
   (a.lang===b.lang?a.ban:a.links).add(b)
 for(const group of groups.values())for(const p of group)for(const q of group)
   if(p[0]!==q[0])for(const a of p)for(const b of q)if(!match(a,b))a.ban.add(b)
 if(conflicts)excludeConflicts(by,conflicts)
 return by.map(map=>[...map.values()].filter(v=>v.level<=level))
}
// Roll once per actual drop. Reuse the exclusion if a preview is recalculated.
export function excludeRecent(word,roll=Math.random()){
 return roll<config.immediateRate?null:word
}
// Dictionary objects live for one run. Keep full links for answer review.
export function retirePair(deck,a,b){
 if(!match(a,b))throw Error('Invalid pair')
 a.solved.add(b)
 b.solved.add(a)
 const available=new Set(deck.flat())
 return deck.map(pool=>pool.filter(v=>[...v.links].some(w=>available.has(w)&&!v.solved.has(w))))
}
export function candidates(pool,board,excluded=null){
 const blocked=new Set(), single=new Set()
 for(const a of board){
  for(const b of a.ban)blocked.add(b)
  const taken=board.some(b=>match(a,b))
  for(const b of a.links){
   if(a.solved.has(b)||a===excluded||taken||single.has(b))blocked.add(b)
   else single.add(b)
  }
 }
 const lists=[[],[]]
 for(const v of pool)if(!blocked.has(v))lists[+single.has(v)].push(v)
 return lists
}
function openingTiles(dict,partial,choose){
 const out=[]
 for(const lang of [0,1]){
  const n=lang?config.initialJapaneseCount:config.initialEnglishCount
  for(let i=0;i<n;i++){
   const v=choose(candidates(dict[lang],out)[0],out)
   if(!v&&partial)break
   if(!v)throw Error('教材不足')
   out.push(v)
  }
 }
 return out
}
// In small decks a single high-conflict word can exhaust the second side.
// Prefer choices that leave the most options, without relaxing any exclusions.
const minOpening=10
function sparseOpening(dict){
 return openingTiles(dict,true,options=>{
  const available=new Set(options)
  let best,lowest=Infinity
  for(const word of options){
   let degree=0
   for(const other of word.ban)if(available.has(other))degree++
   if(degree<lowest){best=word;lowest=degree}
  }
  return best
 })
}
export function initial(dict,partial=false,choose=pick){
 let out=openingTiles(dict,partial,choose)
 if(partial&&out.length<minOpening&&dict[0].length>=minOpening&&dict[0].length<40){
  const alternative=sparseOpening(dict)
  if(alternative.length>out.length)out=alternative
 }
 if(out.some(a=>out.some(b=>match(a,b))))throw Error('初期ペア')
 for(let i=out.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[out[i],out[j]]=[out[j],out[i]]
 }
 return out
}
export function pairRate(count){
 if(count<8)return .2
 if(count<12)return .35
 if(count<16)return .4
 return Math.min(.9,config.pairGenerationRate+Math.max(0,count-16)*.02)
}
// Choose the waiting block first so synonyms do not multiply its chances.
export function pickPartner(options,board,ages=new Map(),random=Math.random){
 const groups=[]
 let total=0
 for(const v of board){
  const words=options.filter(w=>match(v,w))
  if(!words.length)continue
  total+=(1+(ages.get(v)??0)/4)**2
  groups.push({words,limit:total})
 }
 const ticket=random()*total
 const group=groups.find(g=>ticket<g.limit)
 return group&&pick(group.words)
}
export function rescueWord(deck,board,next,ages,excluded){
 for(const lang of [next,1-next]){
  const options=candidates(deck[lang],board,excluded)[1]
  if(options.length)return pickPartner(options,board,ages)
 }
}
// Prefer older partners but allow the most recent word on the fourth opportunity.
export function priorityPartner(deck,board,next,ages,excluded,misses,critical){
 if(misses<3&&!critical)return
 return rescueWord(deck,board,next,ages,excluded)||
  (misses>=3&&excluded?rescueWord(deck,board,next,ages):undefined)
}
export function draw(pool,board,penalty=false,ages,excluded,choose=pick){
 const lists=candidates(pool,board,excluded), want=+(!penalty&&Math.random()<pairRate(board.length))
 const type=lists[want].length?want:1-want
 const word=type?pickPartner(lists[1],board,ages):choose(lists[0])
 return {word,type,both:!!(lists[0].length&&lists[1].length),fallback:type!==want}
}
export const W=360,H=650,maxTileHeight=66,line=maxTileHeight
export function floor(b,blocks){
 let y=H
 for(const a of blocks)if(a!==b&&a.y>=b.y+b.h-.001&&a.x<b.x+b.w&&b.x<a.x+a.w)y=Math.min(y,a.y)
 return y-b.h
}
export function step(blocks,seconds,speed=config.fallSpeed,supports=[]){
 // Clearing tiles stop motion but never count as a settled landing or overflow.
 for(const b of blocks.sort((a,b)=>b.y-a.y)){
  const end=supports.length?Math.min(floor(b,blocks),floor(b,supports)):floor(b,blocks)
  b.y=Math.min(end,b.y+seconds*speed)
  b.rest=b.y===end&&(end+b.h===H||blocks.some(a=>a.rest&&a.y===end+b.h&&a.x<b.x+b.w&&b.x<a.x+a.w))
  if(b.rest)b.landed=true
 }
 return blocks.some(b=>b.rest&&b.y<line)
}

// Predict the final stack, including blocks still falling.
export function landing(width,height,board,target=null,supports=[]){
 const top=new Array(W).fill(H)
 for(const a of [...board].sort((a,b)=>b.y-a.y)){
  const y=Math.min(...top.slice(a.x,a.x+a.w))-a.h
  top.fill(y,a.x,a.x+a.w)
 }
 let best=null,overflow=null
 const settled=!supports.length&&board.every(a=>a.rest)
 for(let x=0;x<=W-width;x++){
  const y=Math.min(...top.slice(x,x+width))-height
  const distance=target===null?-y:Math.abs(x+width/2-target)
  if(supports.some(a=>a.y<height&&x<a.x+a.w&&a.x<x+width))continue
  if(board.some(a=>a.y<height&&x<a.x+a.w&&a.x<x+width)){
   // If the entire entry is blocked, wait for movement to end before
   // placing the incoming block flush against the fixed stack.
   if(settled&&(!overflow||distance<overflow.distance))overflow={x,y,distance}
  }else if(!best||distance<best.distance)best={x,y,distance}
 }
 return best??overflow
}

export function pairPhase(age){
 age=Math.round(age*1000)/1000 // Ignore sub-microsecond drift from fractional frame times.
 if(age>=config.freezeAfter)return 'frozen'
 if(age>=config.warnAfter)return 'warning'
 return 'live'
}

// Keep all spellings and translations connected by a shared answer on one side.
export function splitDeck(deck){
 const first=partitionDeck(deck)
 if(deck[0].length<2*minOpening||deck[0].length>=80)return first
 // Keep related words together. Retry only unusually constrained splits.
 let best=first,score=0
 for(let i=0;i<8;i++){
  const teams=i?partitionDeck(deck):first
  const size=Math.min(...teams.map(team=>sparseOpening(team).length))
  if(size>=minOpening)return teams
  if(size>score){best=teams;score=size}
 }
 return best
}
function partitionDeck(deck){
 const teams=[[[],[]],[[],[]]],seen=new Set(),allowed=new Set(deck.flat())
 const shuffled=[...deck[0]]
 for(let i=shuffled.length-1;i;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]
 }
 for(const first of shuffled){
  if(seen.has(first))continue
  const team=teams[+(teams[0][0].length>teams[1][0].length)]
  const queue=[first]
  for(const v of queue){
   if(seen.has(v)||!allowed.has(v))continue
   seen.add(v)
   team[v.lang].push(v)
   queue.push(...v.links,...(v.siblings||[]))
  }
 }
 return teams
}
export function pairAge(a,b,now,allowFalling){
 if(a.since==null){
  if(!allowFalling&&(!a.rest||!b.rest))return null
  a.since=b.since=now
 }
 return now-a.since-(a.relief||0)
}

// Preserve warning timers while moving through the three difficulty speeds.
export const manualPaces=[
 [10000,75],[8000,90],[7000,105],[6000,120],[5000,135],
 [4000,150],[3000,200],[2000,250],[1500,300],[1000,350]
].map(([interval,speed],level)=>({interval,speed,level}))

export function pace(mode,correct){
 const level=Math.floor(correct/10)
 // Two gentle opening steps, then the same progression as Easy.
 if(mode==='beginner'&&level<2)return {level,interval:9000-level*1000,speed:80+level*10}
 const steps=mode==='beginner'?level-2:level
 const n=steps+({beginner:0,easy:0,normal:3,hard:6})[mode]
 if(n<=3)return {level,interval:7000-n*1000,speed:105+15*n}
 if(n<=6)return {level,interval:Math.round(4000-(n-3)*1000/3),speed:150+(n-3)*50/3}
 // Keep the opening pace, then add a steady gain every ten answers.
 const factor=Math.sqrt(1+0.12*(n-6))+0.02*Math.max(0,steps-10)
 return {level,interval:3000/factor,speed:200*factor}
}

// Solo survival: [ten-pair steps, spawn interval in ms, descent in px/s].
// Each difficulty enters the curve at its existing opening pace.
const survivalCurve=[
 [0,9000,80],[1,7000,105],[2,5000,135],[3,4000,150],[5,3000,200],
 [8,2000,265],[12,1500,320],[18,1000,390],[25,750,465]
]
const survivalStart={beginner:0,easy:1,normal:3,hard:5}
export function gamePace(mode,correct,duration,duel,kids,manualStep){
 if(!duel&&duration==='endless')return manualPaces[manualStep-1]
 if(duel||duration!==0)return pace(mode,correct)
 const level=Math.floor(correct/10)
 const step=survivalStart[mode]+level*(kids ? 0.8 : 1)
 for(let i=1;i<survivalCurve.length;i++){
  const [end,interval,speed]=survivalCurve[i]
  if(step>end)continue
  const [start,ms,px]=survivalCurve[i-1]
  const fraction=(step-start)/(end-start)
  return {level,interval:ms+(interval-ms)*fraction,speed:px+(speed-px)*fraction}
 }
 const [end,interval,speed]=survivalCurve.at(-1)
 const extra=step-end
 return {level,interval:interval/(1+extra/21),speed:speed+10*extra}
}

// Only the incoming tile's first descent earns the full bonus.
export function pairScore(age,falling,mistakes=0){
 const remaining=Math.max(0,1-age/config.freezeAfter)
 const base=falling==="preview"?100:falling?90:2+Math.floor(87*remaining)
 return Math.max(2,Math.floor(base/2**mistakes))
}

// Shared by normal drops and the countdown before freezing.
export const crowdFactor=count=>1+Math.min(20,Math.max(0,count-20))/80

export function studyRows(history){
 const pairs=new Map()
 for(const [id,s] of Object.entries(history)){
  const labels=id.startsWith('0')?[s.label,s.answers]:[s.answers,s.label]
  const pair=id.slice(1).startsWith("custom/")?id.slice(1):JSON.stringify(labels)
  if(!pairs.has(pair))pairs.set(pair,{sense:id.slice(1),labels,stats:[],time:0,resultTime:0,result:'',priority:0})
  const row=pairs.get(pair)
  row.stats.push(s)
  row.time=Math.max(row.time,s.last||0)
  // Older builds wrote the hint and success timestamps separately within one tap.
  const hinted=s.lastHint&&Math.abs(s.success-s.lastHint)<100
  for(const [key,time] of [['ng',s.lastWrong],['expired',s.lastExpired],['hinted',s.lastHint],[s.answerKind||(hinted?'hinted':'quick'),s.success]]){
   if(time&&time>=row.resultTime){row.resultTime=time;row.result=key}
  }
 }
 for(const row of pairs.values()){
  // Paired events were stored on both tiles. Count them once.
  const count=key=>Math.max(...row.stats.map(s=>s[key]||0))
  const retries=3*count('expired')+2*count('ng')+count('hinted')
  const quick=Math.max(0,count('ok')-count('hinted'))
  row.priority=retries/(1+quick)
 }
 return [...pairs.values()].sort((a,b)=>b.time-a.time)
}
export function reviewList(rows,key){
 if(key==='all')return rows
 return rows.filter(row=>row.result===key&&!row.stats.some(s=>s.legacy)).sort((a,b)=>b.priority-a.priority||b.resultTime-a.resultTime)
}

// Apply crowd relief only until the pair freezes.
export function advancePair(a,b,now,dt,factor){
 const age=pairAge(a,b,now,true)
 const remaining=Math.max(0,config.freezeAfter-(age-dt))
 const extra=Math.min(dt/factor,remaining)*(factor-1)
 a.relief=b.relief=(a.relief||0)+extra
 return age-extra
}

// Solo practice is keyed by English word so either face gets the same weight.
export function previousPractice(history){
 const records={}
 for(const row of studyRows(history)){
  if(!row.result)continue
  const attempts=Math.max(...row.stats.map(s=>s[row.result==='quick'?'ok':row.result]||0))
  const mixed=row.stats.some(s=>s.ng||s.expired||s.hinted)
  for(const english of row.labels[0].split(' / ')){
   const key='0'+english
   if(records[key]?.time>=row.resultTime)continue
   records[key]={result:row.result,time:row.resultTime,run:row.result==='quick'&&mixed?1:Math.max(1,attempts)}
  }
 }
 return records
}
const englishFaces=v=>v.lang?[...v.links]:[v]
export function notePractice(records,v,result,time=Date.now()){
 for(const word of englishFaces(v)){
  const key='0'+(word.sense??word.label),old=records[key]
  records[key]={result,time,run:old?.result===result?old.run+1:1}
 }
}
export function studyWeight(record,now){
 if(!record)return 1.5
 const {result,time,run}=record
 const base={answered:1,quick:run>=2 ? 0.3 : 0.7,hinted:2,ng:3,expired:4}[result]
 const repeat=result==='ng'?Math.min(1.5,1+.1*(run-1)):1
 const days=Math.max(0,(now-time)/86400000)
 return base*repeat*(1+days/(days+60))
}
export const defaultMix={fresh:5,quick:1,answered:3,expired:10,ng:8,hinted:6}
// Apply the practice ratio only to new questions, never to a waiting partner.
export function practicePool(options,random=Math.random){
 const forms=options.filter(v=>v.verbBase)
 if(!forms.length||forms.length===options.length)return options
 return random()<.075?forms:options.filter(v=>!v.verbBase)
}
export function duelPick(options){
 return pick(practicePool(options))
}
export function soloPicker(deck,records,now=Date.now(),random=Math.random,mix,balance=false){
 const category=new Map(deck.flat().map(v=>[v,records['0'+(v.sense??englishFaces(v)[0].label)]?.result||'fresh']))
 const weights=new Map(deck.flat().map(v=>[v,Math.max(...englishFaces(v).map(w=>studyWeight(records['0'+(w.sense??w.label)],now)))]))
 // Each headword gets one turn per weighted round within its history category.
 // A blocked spelling keeps its turn. Only eligible senses enter the final draw.
 const turns=new Map()
 if(balance){
  const groups=new Map()
  for(const word of deck[0]){
   const key=category.get(word)+'/'+word.label
   if(!groups.has(key))groups.set(key,{uses:0,rate:0})
   const turn=groups.get(key)
   turn.rate=Math.max(turn.rate,weights.get(word))
   turns.set(word,turn)
   for(const jp of word.links)turns.set(jp,turn)
  }
  for(const turn of groups.values())turn.rank=random()/turn.rate
 }
 const retry=new Map()
 function choose(options,sequence=0,normal=true){
  const regular=[],ready=[]
  for(const v of options){
   if(!retry.has(v))regular.push(v)
   else if(sequence>=retry.get(v))ready.push(v)
  }
  if(ready.length&&(!regular.length||(normal&&random()<.15)))return ready[Math.floor(random()*ready.length)]
  if(!regular.length)return pick(options)
  // Sample a category first, then use recency within that category.
  let pool=regular
  if(mix){
   const buckets=new Map()
   for(const v of regular){
    const key=records['0'+v.sense]?.result||category.get(v)
    if(!mix[key])continue
    if(!buckets.has(key))buckets.set(key,[])
    buckets.get(key).push(v)
   }
   if(buckets.size){
    let draw=random()*[...buckets.keys()].reduce((sum,k)=>sum+mix[k],0)
    for(const [key,list] of buckets)if((draw-=mix[key])<0){pool=list;break}
   }
  }
  if(balance){
   pool=practicePool(pool,random)
   let first=turns.get(pool[0])
   for(const v of pool){
    const turn=turns.get(v)
    if(turn.rank<first.rank)first=turn
   }
   first.rank=(++first.uses+random())/first.rate
   pool=pool.filter(v=>turns.get(v)===first)
  }
  let ticket=random()*pool.reduce((sum,v)=>sum+weights.get(v),0)
  for(const v of pool)if((ticket-=weights.get(v))<0)return v
  return pool.at(-1)
 }
 return {choose,expired(v,sequence){retry.set(v,sequence+3)},placed(v){
  retry.delete(v)
  for(const w of v.links)retry.delete(w)
 }}
}
function excludeConflicts(by,conflicts){
 // Both faces of each card must have the same exclusions. Include every
 // spelling sharing a translation, but never suppress an actual answer.
 const families=new Map()
 for(const word of by[0].values()){
  if(families.has(word))continue
  const family=new Set([word])
  for(const tile of family){
   families.set(tile,family)
   for(const answer of tile.links)family.add(answer)
  }
  for(const a of family)for(const b of family)if(!match(a,b))a.ban.add(b)
 }
 for(const names of Object.values(conflicts)){
  const group=new Set(names.map(name=>families.get(by[0].get(name))).filter(Boolean))
  if(group.size<2)continue
  for(const f of group)for(const g of group)if(f!==g)
   for(const a of f)for(const b of g)a.ban.add(b)
 }
}

// The two faces of a question share a key, not an object with other senses.
const senseKey=(english,japanese)=>JSON.stringify([english,japanese])
export function senseDeck(rows,level,conflicts,senses,explicit=false){
 const deck=[[],[]],index=[new Map(),new Map()],known=new Set()
 function add(english,japanese,grade){
  const sense=senseKey(english,japanese)
  if(known.has(sense))return
  known.add(sense)
  const pair=[english,japanese].map((label,lang)=>{
   const tile={label,lang,sense,level:grade,links:new Set(),solved:new Set(),ban:new Set()}
   deck[lang].push(tile)
   return tile
  })
  for(const tile of pair){
   tile.links.add(pair[1-tile.lang])
   const map=index[tile.lang]
   if(!map.has(tile.label))map.set(tile.label,[])
   map.get(tile.label).push(pair)
  }
 }
 for(const r of rows)if(r.level<=level)add(r.english,r.japanese,r.level)
 for(const [word,translations] of Object.entries(senses.extra)){
  const base=index[0].get(word)
  if(base)for(const jp of translations)add(word,jp,base[0][0].level)
 }
 function separate(first,second){
  if(first===second)return
  for(const a of first)for(const b of second){a.ban.add(b);b.ban.add(a)}
 }
 function separateAll(group){
  for(let i=0;i<group.length;i++)for(let j=0;j<i;j++)separate(group[i],group[j])
 }
 // Equal spellings or translations stay on the same side of a duel.
 for(const map of index)for(const group of map.values()){
  separateAll(group)
  for(const pair of group)for(const v of pair){
   if(!v.siblings)v.siblings=new Set()
   for(const other of group)v.siblings.add(other[0])
  }
 }
 // Preserve prior exclusions, including those inherited via a shared Japanese label.
 if(explicit){
  // Keep exclusions local to the sense. Building transitive families across
  // thousands of polysemous entries would connect unrelated meanings.
  for(const r of rows){
   const pair=index[0].get(r.english).find(p=>p[1].label===r.japanese)
   for(const other of r.blocked)for(const b of index[0].get(other)||[])separate(pair,b)
  }
  for(const group of Object.values(conflicts))separateAll(group.flatMap(w=>index[0].get(w)||[]))
 }else{
 const [original]=dictionary(rows.filter(r=>r.level<=level),level,true,conflicts)
 for(const v of original)for(const w of v.ban){
  if(w.lang||v.label>=w.label)continue
  for(const a of index[0].get(v.label))for(const b of index[0].get(w.label))separate(a,b)
 }
 }
 // A possible alternative translation in either direction is a board
 // exclusion only. It must not silently become a correct answer.
 for(const [word,pairs] of index[0]){
  for(const jp of senses.avoid[word]||[]){
   const others=index[1].get(jp)
   if(others)for(const a of pairs)for(const b of others)separate(a,b)
  }
 }
 for(const [word,rules] of Object.entries(senses.specific)){
  for(const pair of index[0].get(word)||[]){
   for(const other of rules[pair[1].label]||[]){
    for(const b of index[0].get(other)||[])separate(pair,b)
   }
  }
 }
 for(const v of deck.flat())v.ban.add(v)
 return deck
}

// Full pulse periods. The final stage stays below three pulses per second.
export function warningPeriod(age){
 const progress=(age-config.warnAfter)/(config.freezeAfter-config.warnAfter)
 return progress>=.85?400:progress>=.65?650:progress>=.4?1000:1600
}

export function nearestGlass(board,a,b){
 let nearest=null,best=Infinity
 for(const t of board)if(t.glass){
  for(const v of [a,b]){
   const d=(v.x+v.w/2-t.x-t.w/2)**2+(v.y+v.h/2-t.y-t.h/2)**2
   if(d<best){nearest=t;best=d}
  }
 }
 return nearest
}

// Store repeated field names once per record shape. Keep old saves readable.
export function encodeProgress(data){
 const {history,practice,...settings}=data
 function pack(records){
  const groups=new Map()
  for(const id in records){
   const row=records[id],keys=Object.keys(row),signature=keys.join('\0')
   if(!groups.has(signature))groups.set(signature,[keys,[]])
   groups.get(signature)[1].push([id,...Object.values(row)])
  }
  return [...groups.values()]
 }
 return JSON.stringify({...settings,packedV1:[pack(history),pack(practice)]})
}
export function decodeProgress(raw){
 const data=JSON.parse(raw||'{}')
 if(data.packedV1){
  const unpack=groups=>{
   const records={}
   for(const [keys,rows] of groups)for(const row of rows){
    const record={}
    keys.forEach((key,i)=>{record[key]=row[i+1]})
    records[row[0]]=record
   }
   return records
  }
  ;[data.history,data.practice]=data.packedV1.map(unpack)
  delete data.packedV1
 }
 return data
}

// Client coordinates keep the tolerance constant under scaling and rotation.
// Two expanded targets must never overlap, even beside a noninteractive tile.
export function assistedTap(blocks,x,y,rectOf,margin=12){
 for(const tile of blocks){
  if(tile.rest||tile.glass||tile.frozen)continue
  const a=rectOf(tile)
  if(x<a.left-margin||x>a.right+margin||y<a.top-margin||y>a.bottom+margin)continue
  const isolated=blocks.every(other=>{
   if(other===tile)return true
   const b=rectOf(other)
   return Math.max(a.left-b.right,b.left-a.right,a.top-b.bottom,b.top-a.bottom)>2*margin
  })
  if(isolated)return tile
 }
 return null
}

// Beginner progress is local to a board. Keep only sense IDs in pause saves.
export function beginnerPool(pool,state){
 const allowed=new Set(state.ids)
 return pool.map(face=>face.filter(v=>allowed.has(v.sense)))
}
// Mix in successful answers from earlier games without granting mastery.
export function beginnerPick(options,result,random=Math.random){
 const review=[],other=[]
 for(const v of options){
  const previous=result(v)
  if(previous==='quick'||previous==='answered')review.push(v)
  else other.push(v)
 }
 const list=review.length&&(!other.length||random()<.3)?review:other
 return list[Math.floor(random()*list.length)]
}
// Keep a small review set alongside the current learning group. Store only
// IDs so pausing never serializes the dictionary or its circular links.
// Use hysteresis so a single row cannot repeatedly toggle pacing.
export function beginnerPressure(state,occupied){
 if(state.rules?.adaptive===false)return
 if(occupied>=.5){
  state.crowded=true
  state.momentum=0
 }else if(occupied<=.4)state.crowded=false
}
function steadyBeginner(state){
 return !state.crowded&&!(state.turn<state.recoverUntil)&&state.turn>=10&&state.recent.length===5&&state.recent.every(Boolean)
}
function refillBeginner(state,pool,choose,known){
 const {memory,focus,limit}=state
 const active=new Set(focus)
 const reviews=[],learning=[],waiting=[]
 const now=state.reviewClock||0
 for(const v of pool[0]){
  if(active.has(v.sense))continue
  if(memory[v.sense]?.restUntil>now){waiting.push(v);continue}
  if(memory[v.sense]?.mastered??known(v))reviews.push(v)
  else learning.push(v)
 }
 const selected=pool[0].filter(v=>active.has(v.sense))
 function fill(list,n,training){
  let available=list.filter(v=>selected.every(w=>!w.ban.has(v)))
  while(n-->0&&available.length){
   const pending=training?available.filter(v=>memory[v.sense]&&!memory[v.sense].mastered):[]
   const v=choose(pending.length?pending:available,training&&!pending.length&&steadyBeginner(state))
   selected.push(v)
   if(training)focus.push(v.sense)
   available=available.filter(w=>w.sense!==v.sense&&!v.ban.has(w))
  }
 }
 fill(learning,limit-focus.length,true)
 // Include older learned words periodically, even in a course with many known pairs.
 const overdue=reviews.filter(v=>memory[v.sense]?.due<=state.turn)
 if(overdue.length)fill(overdue,1,false)
 fill(reviews.filter(v=>!selected.includes(v)),Math.max(4,limit+2)-selected.length,false)
 // Small or mutually exclusive courses must still be playable.
 if(!selected.length&&waiting.length){
  const earliest=waiting.reduce((a,b)=>memory[a.sense].last<=memory[b.sense].last?a:b)
  selected.push(earliest)
  if(!memory[earliest.sense].mastered)focus.push(earliest.sense)
 }
 state.ids=selected.map(v=>v.sense)
}
export const practiceDefaults={group:'difficulty',copies:4,width:6,pace:'normal',adaptive:true,early:0}
export function practiceRules(values={}){
 const r={...practiceDefaults}
 for(const key of ['copies','width'])if(Number.isInteger(values[key])&&values[key]>=1&&values[key]<=6)r[key]=values[key]
 if(['slow','normal','fast'].includes(values.pace))r.pace=values.pace
 if(['on','off'].includes(values.group))r.group=values.group
 if([25,50].includes(values.early))r.early=values.early
 r.adaptive=values.adaptive!==false
 return r
}
export function beginnerStart(pool,choose,known=()=>false,rules=practiceDefaults){
 const state={ids:[],focus:[],rules,limit:rules.adaptive?1:rules.width,recent:[],memory:{},turn:0,fast:0,hits:[]}
 refillBeginner(state,pool,choose,known)
 return state
}
// Count only successful manual drops. A burst is a short-lived hint,
// never a correct answer. Keep timestamps out of long-term practice data.
export function beginnerSkip(state,now){
 const taps=state.skipTaps??=[]
 if(now-taps.at(-1)>1200)taps.length=0
 while(taps.length&&now-taps[0]>6000)taps.shift()
 taps.push(now)
 if(taps.length===9){
  state.skipUntil=now+12000
  taps.length=0
 }
}
export function clearBeginnerSkip(state){
 if(!state)return
 delete state.skipUntil
 delete state.skipTaps
}
export function beginnerAttempt(state,success,pool,choose,quick=false,misses=[],now=Infinity,timeout=false,known=()=>false){
 // Upgrade boards paused before staged learning was introduced.
 if(!state.focus)Object.assign(state,{limit:1,focus:state.ids.slice(0,1),hits:[],fast:0,recent:[]})
 const {memory,focus,recent,hits}=state
 const rules=state.rules??practiceDefaults
 const turn=++state.turn
 state.momentum=state.crowded?0:Math.max(0,Math.min(72,(state.momentum||0)+(success?1:-12)))
 recent.push(success||null)
 if(recent.length>5)recent.shift()
 if(!success){
  clearBeginnerSkip(state)
  state.fast=0
  state.mixed=0
  state.hits=[]
  if(rules.adaptive&&recent.filter(x=>!x).length>=2){
   state.momentum=0
   state.recoverUntil=turn+6
   state.limit=Math.max(1,state.limit-1)
   recent.length=0
  }
  const failed=[...new Set(misses)]
  for(const id of failed){
   const score=memory[id]?.score??(focus.includes(id)?0:4)
   memory[id]={score:Math.max(0,score-(timeout?1:2)),mastered:false,due:turn+2,last:turn,streak:0}
  }
  state.focus=[...new Set([...failed,...focus])].slice(0,state.limit)
  refillBeginner(state,pool,choose,known)
  return
 }
 const old=memory[success]
 const training=focus.includes(success)
 const spaced=!old||turn>=old.due
 const streak=quick?Math.min(4,(old?.streak||0)+Number(spaced)):0
 // A different successful answer must separate two recalls. A run of
 // identical answers can open stage two but cannot establish mastery.
 const recalled=!!old?.correct&&state.previous!==success
 const review=!training&&!old&&state.ids.includes(success)
 const score=Math.min(4,(old?.score??(review?4:0))+(quick?2:1))
 // Keep the separated recall requirement even during a strong run.
 const stable=rules.adaptive&&steadyBeginner(state)
 const accelerated=stable&&state.momentum>=60&&spaced
 const threshold=rules.pace==="fast"?2:rules.pace==="slow"?4:accelerated?2:stable?3:4
 const recalls=(old?.recalls||0)+Number(recalled)
 const mastered=!!old?.mastered||review||(score>=threshold&&recalled&&(rules.pace!=='slow'||recalls>=2))
 memory[success]={matches:(old?.matches||0)+1,score:mastered?4:score,mastered,recalls,correct:true,last:turn,streak,due:turn+[3,4,10,20,40][streak]}
 state.previous=success
 if(!training){
  if(!focus.length)refillBeginner(state,pool,choose,known)
  return
 }
 hits.push(success)
 if(quick)state.fast++
 const confident=state.fast>=2||now<state.skipUntil
 // Count distinct recalls, not a moving list of newly refilled slots.
 if(hits.length>12)hits.shift()
 const width=Math.min(state.limit,focus.length)
 const ready=hits.length>=Math.max(2,width+(confident?0:1))&&new Set(hits).size>=width
 if(mastered)focus.splice(focus.indexOf(success),1)
 if(state.limit>=3)state.mixed=(state.mixed||0)+1
 const sustained=stable&&state.momentum>=30
 const restart=rules.adaptive&&state.mixed>=(sustained?30:18)
 const grow=rules.adaptive&&state.limit<rules.width&&ready&&!state.crowded&&!(turn<state.recoverUntil)&&(state.limit<(sustained?5:stable?4:3)||confident&&state.limit<6)
 if(restart||grow){
  if(restart){
   state.limit=1
   state.mixed=0
   focus.splice(1)
  }else state.limit++
  state.expanded=true
  state.fast=hits.length=0
  clearBeginnerSkip(state)
 }
 // With just one study slot, rotate prompts to allow a separated recall.
 if(training&&!mastered&&rules.width===1&&focus.length===1&&hits.length>=2){
  const others=pool[0].filter(v=>v.sense!==success)
  const pending=others.filter(v=>memory[v.sense]?.mastered===false)
  const unseen=others.filter(v=>!(memory[v.sense]?.mastered??known(v)))
  if(others.length){
   focus[0]=choose(pending.length?pending:unseen.length?unseen:others).sense
   hits.length=0
   refillBeginner(state,pool,choose,known)
   return
  }
 }
 if(ready&&focus.length===1&&state.ids.length===1&&state.limit>1){
  // A custom pair may exclude every other entry. Rotate it out so
  // someone can answer a different pair before trying it again.
  const alternatives=pool[0].filter(v=>v.sense!==success)
  const current=pool[0].find(w=>w.sense===success)
  if(alternatives.length&&alternatives.every(v=>v.ban.has(current))){
   const other=alternatives.filter(v=>!(memory[v.sense]?.mastered??known(v)))
   if(other.length)focus[0]=choose(other).sense
  }
 }
 if(mastered||grow||restart||!focus.length||ready&&state.ids.length===1)refillBeginner(state,pool,choose,known)
}

// Rotate a learned word out of the active group without marking it mastered.
// The first few encounters may be close together. Subsequent reviews use
// the same due date as the memory model, including custom early reviews.
export function spaceBeginner(state,id,level,now,nextAt,pool,choose,known){
 state.reviewClock=now
 const m=state.memory[id]
 if(!m||!nextAt||nextAt<=now||level<2&&!m.mastered&&m.matches<3&&!m.recalls)return
 m.restUntil=nextAt
 if(!state.ids.includes(id))return
 state.focus=state.focus.filter(s=>s!==id)
 refillBeginner(state,pool,choose,known)
}

// If a small course has no new or due items, prefer the oldest answer
// instead of resetting the review clock of the most recent one again.
export function spacedOptions(options,schedule,history,now){
 if(options.length<2||options.some(v=>!(schedule.get(v.sense)>now)))return options
 let oldest=Infinity,group=[]
 for(const v of options){
  const row=history['0'+v.sense]
  const time=Math.max(row?.success||0,row?.lastWrong||0,row?.lastExpired||0)
  if(time<oldest){oldest=time;group=[]}
  if(time===oldest)group.push(v)
 }
 return group
}

// Pair each side in arrival order. A cross-match may leave two former partners.
export function linkCopies(tiles,now){
 const waiting=[]
 for(const t of tiles.slice().sort((a,b)=>a.arrived-b.arrived)){
  delete t.mate
  const i=waiting.findIndex(w=>!!w.frozen===!!t.frozen&&match(w.v,t.v))
  if(i<0){waiting.push(t);continue}
  const [a]=waiting.splice(i,1)
  a.mate=t
  const later=(a.since??now)>(t.since??now)?a:t
  a.since=t.since=later.since??now
  a.relief=t.relief=later.relief||0
 }
 for(const t of waiting){delete t.since;delete t.relief}
 return waiting
}

export function beginnerDraw(deck,tiles,state,next,random=Math.random,fullDeck=deck,unpairedDrops=0){
 const live=tiles.filter(t=>!t.frozen)
 const paired=new Set(live.flatMap(t=>t.mate?[t,t.mate]:[]))
 const singles=live.filter(t=>!paired.has(t)).sort((a,b)=>a.arrived-b.arrived)
 // Keep several prompts visible even when every match is cleared instantly.
 const partner=singles[0]
 const learningSingles=singles.filter(t=>state.focus?.includes(t.v.sense))
 const strained=state.crowded||state.turn<state.recoverUntil
 const goal=strained?1:Math.max(1,state.focus?.length||0)
 const automatic=state.focus&&state.rules?.adaptive!==false&&steadyBeginner(state)
 const reviewAfter=strained||state.rules?.pace==='slow'?1:
  state.rules?.pace==='fast'?5:automatic?(state.momentum>=30?5:4):2
 const extra=!strained&&state.ids.length>goal&&goal<3?1:0
 const mate=()=>{
  // Vary the answer order, but bound the wait for the oldest prompt.
  const candidates=singles.slice(0,Math.max(1,singles.length-1))
  const pick=state.waiting===partner.v.sense&&(state.waitCount||0)>=2?partner:
   candidates[Math.floor(random()*candidates.length)]
  state.waitCount=pick===partner?0:(state.waiting===partner.v.sense?state.waitCount:0)+1
  state.waiting=partner.v.sense
  return [...pick.v.links][0]
 }
 if(partner){
  if(!state.ids.includes(partner.v.sense))return [...partner.v.links][0]
  if(unpairedDrops>=3||(live.length===1&&!state.turn)||
    (learningSingles.length>=goal&&singles.length>=goal+extra&&
     (!(state.learningDraws>=reviewAfter)||singles.length>goal||state.ids.length===goal)))return mate()
  if(learningSingles.length&&learningSingles.length<goal)next=learningSingles[0].v.lang
 }

 const count=new Map()
 for(const {v} of tiles){
  if(!count.has(v.sense))count.set(v.sense,[0,0])
  count.get(v.sense)[v.lang]++
 }
 const safe=v=>tiles.every(t=>t.v.sense===v.sense||!v.ban.has(t.v))
 // After a demotion, let existing pairs clear before introducing more.
 const occupied=new Set(live.filter(t=>state.focus?.includes(t.v.sense)||
  state.memory?.[t.v.sense]?.mastered===false).map(t=>t.v.sense))
 const available=v=>!count.has(v.sense)&&safe(v)&&
  (!state.focus?.includes(v.sense)||occupied.size<state.limit)
 let options=deck[next].filter(available)
 if(!options.length&&partner)return mate()
 if(!options.length){
  // Fill evenly: allow a third or fourth copy only if every compatible
  // pair is already represented at least as often. Stones count too.
  const copies=deck[next].filter(v=>count.has(v.sense)&&safe(v))
  const load=v=>Math.max(...count.get(v.sense))
  const cap=state.rules?.copies??4
  const fewest=Math.min(cap,...copies.map(load))
  if(fewest===cap&&!state.focus){
   const probe=fullDeck[next].filter(available)
   if(probe.length)return probe[Math.floor(random()*probe.length)]
  }
  options=fewest<cap?copies.filter(v=>load(v)===fewest):[]
 }
 if(!options.length)return null
 const memory=state.memory||{},turn=state.turn||0
 if(state.focus?.length){
  const learning=options.filter(v=>state.focus.includes(v.sense))
  const review=options.filter(v=>!state.focus.includes(v.sense))
  if(learning.length&&(!review.length||!(state.learningDraws>=reviewAfter)||(!strained&&learningSingles.length<goal))){
   options=learning
   state.learningDraws=Math.min(reviewAfter,(state.learningDraws||0)+1)
  }else if(review.length){
   options=review
   state.learningDraws=0
  }
 }
 const recent=new Set(state.lastDraws||[])
 const spaced=options.filter(v=>!recent.has(v.sense))
 if(spaced.length)options=spaced
 const fresh=[],due=[],rest=[]
 for(const v of options){
  const m=memory[v.sense]
  if(!m)fresh.push(v)
  else if(m.due<=turn)due.push(v)
  else rest.push(v)
 }
 // Alternate introductions with the most overdue reviews. When all words
 // are still fresh in memory, recycle the least recently answered first.
 let list
 if(due.length&&(!fresh.length||!state.lastReview)){
  list=due
  state.lastReview=true
 }else{
  list=fresh.length?fresh:rest
  state.lastReview=false
 }
 if(list!==fresh){
  const key=list===due?'due':'last'
  const oldest=Math.min(...list.map(v=>memory[v.sense][key]))
  list=list.filter(v=>memory[v.sense][key]===oldest)
 }
 const chosen=list[Math.floor(random()*list.length)]
 state.lastDraws=[...(state.lastDraws||[]),chosen.sense].slice(-2)
 return chosen
}
