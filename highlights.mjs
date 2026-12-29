import {W,H,line,maxTileHeight} from './engine.mjs'

// Use the same logical coordinates for rotated phones and the upright clip.
export function boardPoint(event,rect,angle){
 const u=(event.clientX-rect.left)/rect.width,v=(event.clientY-rect.top)/rect.height
 const [x,y]=[[u,v],[v,1-u],[1-u,1-v],[1-v,u]][angle/90]
 return {x:x*W,y:y*H}
}

// Keep only a rolling tail and bounded windows around candidate highlights.
// Tile snapshots never retain DOM nodes or the original vocabulary graph.
// Time limits alone do not bound bursts of taps, especially during tutorials
// where the game clock can stand still. Thin samples while keeping endpoints.
const tailLimit=1024,clipLimit=384,effectLimit=12
function compact(frames,limit){
 while(frames.length>limit){
  const end=frames.length-1
  let n=0
  for(let i=0;i<end;i+=2)frames[n++]=frames[i]
  frames[n++]=frames[end]
  frames.length=n
 }
 return frames
}
export function highlights(){
 const tail=[],clips={},cache=new WeakMap()
 let last=-Infinity,peak=0,run,crisis,effects=[]
 function windowAt(t,before,after){
  return {t,end:t+after,frames:compact(tail.filter(f=>f.t>=t-before),clipLimit)}
 }
 function capture(t,blocks,preview,chosen,points,combo,force=false,ok=0,due=t,interval=1,critical=false){
  if(!force&&t-last<65)return
  last=t
  let top=H
  function tile(b){
   if(b.rest)top=Math.min(top,b.y)
   const state=b===chosen?'chosen':b.frozen?'stone':b.glass?'glass':b.phase==='warning'?'warning':''
   let item=cache.get(b)
   if(!item||item.x!==b.x||item.y!==b.y||item.state!==state){
    const el=b.el
    const lines=item?.lines??(el?.lastElementChild?.tagName==='SMALL'?
     [el.firstChild.textContent,el.lastElementChild.textContent]:(el?.textContent||b.v?.label||'').split('\n'))
    item={x:b.x,y:b.y,w:b.w,h:b.h,lines,size:parseFloat(el?.style.fontSize)||16,
     side:b.v?.lang,state,rare:b.rare}
    cache.set(b,item)
   }
   return item
  }
  const tiles=blocks.map(tile)
  if(preview)tiles.push(tile(preview))
  if(effects.some(e=>t-e.t>=e.duration))effects=effects.filter(e=>t-e.t<e.duration)
  const f={t,points,combo,tiles,effects,ok,critical,gauge:Math.max(0,Math.min(1,(due-t)/interval))}
  tail.push(f)
  while(tail.length>1&&tail[1].t<t-32000)tail.shift()
  compact(tail,tailLimit)
  for(const c of new Set([...Object.values(clips),run,crisis])){
   if(c&&t<=c.end){c.frames.push(f);compact(c.frames,clipLimit)}
  }
  clips.open??=windowAt(t,0,6000)
  if(combo===1&&tail.at(-2)?.combo!==1)run=windowAt(t,1300,4200)
  if(combo>peak){
   peak=combo
   delete clips.break
   if(run)clips.start=run
   clips.peak=windowAt(t,8500,3000)
  }
  if(!combo&&peak&&tail.at(-2)?.combo===peak){
   clips.break=windowAt(t,1200,2600)
  }
  if(top<=line+maxTileHeight&&!crisis)crisis=windowAt(t,1600,4500)
  if(crisis&&top>line+2*maxTileHeight){
   clips.danger=crisis
   clips.recovery=windowAt(t,4200,1800)
   crisis=null
  }
 }
 return {capture,
  touch(t,pos){effects=[...effects.slice(1-effectLimit),{t,...pos,duration:420}]},
  outcome(t,a,b,good,gained){
   effects=[...effects.slice(1-effectLimit),{t,pair:[cache.get(a),cache.get(b)],good,gained,duration:660}]
  },
  finish(best){return {best,...clips,ending:{t:last,frames:tail}}}}
}

// Select in game time, merge overlaps and leave an explicit cut between jumps.
export function fullLength(clips){
 // Include a score card and keep very short runs close to real time.
 return Math.ceil((clips.ending.t-clips.open.t+2400)/1000)
}
export function edit(clips,seconds){
 const out=seconds*1000, budget=out-2400
 const long=seconds===30
 const parts=[]
 function take(c,before,after){
  if(!c)return
  const frames=c.frames
  const start=Math.max(frames[0].t,c.t-before)
  const end=Math.min(frames.at(-1).t,c.t+after)
  if(end>start)parts.push({start,end,frames})
 }
 if(clips.ending.t-clips.ending.frames[0].t<=budget&&clips.open.t===clips.ending.frames[0].t){
  take(clips.ending,budget,0)
 }else{
  take(clips.open,0,long?3000:1700)
  take(clips.start,800,long?2600:1100)
  take(clips.peak,long?5300:2800,long?2700:2000)
  take(clips.break,900,long?2500:1900)
  if(long||!clips.peak){
   take(clips.danger,700,2200)
   take(clips.recovery,2400,1000)
  }
  // Extend the tail to fill the budget even if the peak overlaps the ending.
  let from=clips.ending.t-(long?5800:2900)
  let remaining=budget-(clips.ending.t-from)
  for(const p of parts.sort((a,b)=>b.end-a.end)){
   if(p.start>=from)continue
   if(p.end<from){
    remaining-=520+p.end-p.start
   }else{
    remaining-=from-p.start
    from=p.start
   }
  }
  take(clips.ending,clips.ending.t-from+Math.max(0,remaining),0)
 }
 const scenes=[]
 for(const p of parts.sort((a,b)=>a.start-b.start)){
  const prev=scenes.at(-1)
  if(prev&&p.start<=prev.end+100){
   prev.end=Math.max(prev.end,p.end)
   prev.frames=[...new Set([...prev.frames,...p.frames])].sort((a,b)=>a.t-b.t)
  }else scenes.push(p)
 }
 const cuts=Math.max(0,scenes.length-1)*520
 const length=scenes.reduce((n,s)=>n+s.end-s.start,0)
 const speed=Math.max(0.65,length/(budget-cuts))
 let cursor=0
 for(const s of scenes){
  // Derive the lead-in from the recorded press, never across a cut.
  const taps=new Set()
  for(const frame of s.frames){
   for(const e of frame.effects)if(!e.pair&&e.t>=s.start&&e.t<=s.end)taps.add(e)
  }
  // All timings are in the original game clock. Fast taps overlap freely.
  const ordered=[...taps].sort((a,b)=>a.t-b.t)
  s.cues=ordered.map((event,i)=>{
   const previous=ordered[i-1]
   const from=previous&&event.t-previous.t>=620?previous:null
   return {event,lead:340,from}
  })
  s.at=cursor
  s.until=cursor+=(s.end-s.start)/speed
  cursor+=520
 }
 return {scenes,speed,out,final:{...clips.ending.frames.at(-1),comboBest:clips.best}}
}

function clock(ms){
 const s=Math.floor(ms/1000)
 return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')
}
function painter(canvas,kids,hud){
 const ctx=canvas.getContext('2d')
 ctx.scale(canvas.width/405,canvas.height/720)
 const navy='#132957',gold='#ffe34e',white='#fffdf4'
 function box(x,y,w,h,color,r=9){
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.roundRect(x,y,w,h,r)
  ctx.fill()
 }
 function text(value,x,y,size,color=white,width=370){
  ctx.font='bold '+size+'px Arial,sans-serif'
  ctx.fillStyle=color
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillText(value,x,y,width)
 }
 const sky=new Image()
 sky.src='sky.png'
 ctx.imageSmoothingEnabled=false
 const scale=.78,left=(405-W*scale)/2,top=73+78*scale
 function panel(x,y,w,h,fill=white,shadow='#cfdaf0'){
  box(x,y,w,h+4,navy,12)
  box(x+3,y+3,w-6,h-6,shadow,9)
  box(x+3,y+3,w-6,h-10,fill,9)
 }
 function yellow(x,y,w,h,label){
  panel(x,y,w,h,gold,'#ffae20')
  text(label,x+w/2,y+h/2-1,12,navy,w-12)
 }
 function tile(b,y){
  const {x,w,h,state,side,lines}=b
  const fill=state==='stone'?'#697585':state==='glass'?'#b9e2ef99':b.rare?'#8895ae':
   kids?(side?'#ffb9d4':'#9de3ff'):side?'#e83f56':'#237be3'
  const edge=state==='chosen'?gold:state==='warning'?'#ff8700':side?'#902038':'#153874'
  const pad=state==='chosen'?5:3
  box(x+1,y+1,w-2,h-2,edge,10)
  box(x+pad,y+pad,w-2*pad,h-2*pad,fill,7)
  box(x+5,y+pad,w-10,3,'#ffffff52',2)
  box(x+5,y+h-pad-4,w-10,4,'#0002',2)
  if(state==='glass')return
  const ink=kids&&!b.rare&&state!=='stone'?navy:'white'
  lines.forEach((label,i)=>text(label,x+w/2,y+h/2-1+(i-(lines.length-1)/2)*20,
   i&&h<60?12:b.size,ink,w-10))
 }
 function effect(e,t){
  const k=(t-e.t)/e.duration
  if(k<0||k>=1)return
  ctx.save()
  if(!e.pair){
   ctx.globalAlpha=1-k
   ctx.beginPath()
   ctx.arc(e.x,e.y,13+24*k,0,Math.PI*2)
   ctx.lineWidth=3;ctx.strokeStyle=gold;ctx.stroke()
  }else{
   const p=Math.min(1,k*2)
   for(const b of e.pair){
    if(p===1)break
    const x=b.x+b.w/2,y=b.y+b.h/2
    ctx.save()
    ctx.translate(x,y)
    ctx.globalAlpha=1-p*p
    if(e.good){
     for(let i=0;i<8;i++){
      const a=i*Math.PI/4,r=12+p*38
      text('✦',Math.cos(a)*r,Math.sin(a)*r,16,i%2?gold:'white')
     }
     const z=1-p*p
     ctx.scale(z,z)
     ctx.translate(-x,-y)
     tile(b,b.y)
    }else text('×',0,0,42,gold)
    ctx.restore()
   }
   const b=e.pair[1]
   const x=Math.min(W-44,Math.max(44,b.x+b.w/2)),y=Math.max(-20,b.y)-44*k
   ctx.globalAlpha=Math.min(1,2*(1-k))
   const label=e.good?'+'+e.gained:'×'
   ctx.lineWidth=5;ctx.strokeStyle=white;ctx.font='bold 23px Arial,sans-serif'
   ctx.strokeText(label,x,y)
   text(label,x,y,23,navy)
  }
  ctx.restore()
 }
 // Draw cues in video coordinates so sparks can approach from outside the board.
 function position(e){
  if(e.control)return {x:e.control==='skip'?304.5:left+38.5,y:670}
  return {x:Math.max(6,Math.min(399,left+e.x*scale)),y:Math.max(6,Math.min(714,top+e.y*scale))}
 }
 function gather(x,y,p,origin){
  ctx.save()
  ctx.translate(x,y)
  ctx.globalAlpha=Math.min(1,(origin?(p+280/340):p)*6,(1-p)*7)
  for(let j=0;j<9;j++){
   const angle=j*2.4+(1-p)*.65
   let r=(1-p)*(40+j%4*9)
   ctx.save()
   if(origin){
    // Stagger the stars along an arc. Spread, then converge during the last 340 ms.
    const u=Math.max(0,1-(1-p)*340/(620-j*12))
    const arc=Math.sin(Math.PI*u)
    ctx.translate((origin.x-x)*(1-u)**2,(origin.y-y)*(1-u)**2-arc*29)
    r=arc*(12+j%4*5)
   }
   const size=3+2*Math.sin(p*Math.PI+j)**2
   ctx.rotate(angle)
   ctx.translate(r,0)
   ctx.beginPath()
   ctx.moveTo(0,0);ctx.lineTo(Math.min(1,1-p)*10,0)
   ctx.strokeStyle='#fffadbba';ctx.lineWidth=1.6;ctx.stroke()
   ctx.rotate(-angle)
   ctx.beginPath()
   for(let i=0;i<8;i++){
    const d=i%2?size*.33:size
    ctx.lineTo(d*Math.cos(i*Math.PI/4),d*Math.sin(i*Math.PI/4))
   }
   ctx.closePath()
   ctx.strokeStyle='#8e550b';ctx.lineWidth=1.5;ctx.stroke()
   ctx.fillStyle=j%3?gold:'#fff';ctx.fill()
   ctx.restore()
  }
  ctx.restore()
 }
 function board(f,next,t,cues){

  panel(left-3,10,W*scale+6,52)
  const time=Number.isFinite(hud.limit)?Math.ceil((hud.limit-t)/1000)*1000:t
  for(const [x,title,value] of [[101,hud.score,f.points.toLocaleString('en-US')],[163,hud.count,f.ok],[231,hud.time,clock(time)]]){
   text(title,x,24,10,navy,56)
   text(value,x,43,18,navy,63)
  }
  yellow(288,18,40,32,'Ⅱ')
  const selected=f.tiles.some(b=>b.state==='chosen')
  ctx.save()
  ctx.translate(left,top)
  ctx.scale(scale,scale)
  box(-4,-82,W+8,H+91,navy,14)
  box(-3,-81,W+6,H+84,selected?gold:navy,12)
  ctx.beginPath();ctx.roundRect(0,-78,W,H+78,10);ctx.clip()
  // Preserve the translucent playfield over the original pixel scenery.
  if(sky.naturalWidth)ctx.drawImage(sky,(-337.5-left)/scale,-top/scale,1080/scale,720/scale)
  box(0,-78,W,H+78,'#f4ffffbc',0)
  box(0,-78,W,78,f.critical?'#892c48':'#224480',0)
  for(let y=-72;y<H;y+=12){
   ctx.fillStyle=y<0?'#ffffff42':'#31558918'
   for(let x=6;x<W;x+=12)ctx.fillRect(x,y,1.6,1.6)
  }
  box(0,-4,W*f.gauge,4,gold,0)
  if(f.critical)text('DANGER!',f.tiles.at(-1)?.x>130?62:293,-40,15)
  for(let x=0;x<W;x+=12)box(x,line,6,2,'#dc3854',0)
  for(const [i,b] of f.tiles.entries()){
   const n=next?.tiles[i]
   const moving=n&&n.lines===b.lines&&n.x===b.x&&n.y>=b.y&&n.y-b.y<60&&next.t>f.t
   tile(b,moving?b.y+(n.y-b.y)*(t-f.t)/(next.t-f.t):b.y)
  }
  for(const e of f.effects)if(e.pair)effect(e,t)
  ctx.restore()
  const live=cues.filter(({event:e,lead,from})=>t>=e.t-(from?620:lead)&&t<e.t+e.duration)
  for(const control of ['cancel','skip']){
   const cancel=control==='cancel'
   const hit=live.some(({event:e})=>t>=e.t&&t<e.t+200&&(e.control===control||(cancel&&e.cancel)))
   if(cancel&&!selected&&!hit)continue
   const x=cancel?left-3:263
   if(hit)box(x-3,652,89,42,white,14)
   yellow(x,hit?657:654,83,32,cancel?hud.cancel:'SKIP ▼▼')
  }
  if(f.combo){
   box(164,652,77,38,'#15295acc')
   text(f.combo,203,663,20,gold)
   text('COMBO',203,681,11)
  }
  for(const {event:e,lead,from} of live){
   const {x,y}=position(e)
   if(t<e.t)gather(x,y,1-(e.t-t)/lead,from&&position(from))
   else effect({...e,x,y},t)
  }
  box(left-3,696,99,18,'#15295ae6')
  text('pairwords.xyz',left+46,705,12)
  box(169,696,177,18,'#15295ae6')
  ctx.font="bold 11px Arial,sans-serif"
  const chars=Array.from(hud.range)
  while(chars.length&&ctx.measureText(chars.join("")+"…"+hud.difficulty).width>166)chars.pop()
  const label=chars.join("")
  text(label+(label===hud.range?"":"…")+hud.difficulty,257,705,11,white,166)
 }
 return (plan,ms)=>{
  box(0,0,405,720,'#73caff',0)
  if(sky.naturalWidth)ctx.drawImage(sky,-337.5,0,1080,720)
  const s=plan.scenes.find(s=>ms<s.until)
  if(!s){
   box(24,156,357,373,navy,22)
   text('PAIRWORDS',203,219,41)
   for(const x of [56,349])text('✦',x,219,23,gold)
   text('SCORE',203,286,18)
   const age=ms-(plan.scenes.at(-1)?.until??0)
   const score=Math.round(plan.final.points*Math.min(1,age/650))
   text(score.toLocaleString('en-US'),203,340,60,gold,320)
   text('MAX COMBO',203,418,18)
   text(plan.final.comboBest,203,464,40,gold)
  }else if(ms<s.at){
   box(0,0,405,720,navy,0)
   text('▶▶  '+clock(s.start),203,350,42,gold)
  }else{
   const t=s.start+(ms-s.at)*plan.speed
   let i=s.frames.length-1
   while(i>0&&s.frames[i].t>t)i--
   board(s.frames[i],s.frames[i+1],t,s.cues)
  }
  if(!s||ms<s.at){box(97,656,212,42,navy,16);text('pairwords.xyz',203,677,24)}
 }
}

// Only the in-flight export is durable. Structured cloning preserves shared
// tile references. Never write video data to the user's study history.
const jobKey='export'
function movieStore(operation){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('pairwords-movie-'+location.pathname,1)
  open.onupgradeneeded=()=>open.result.createObjectStore('jobs')
  open.onerror=()=>reject(open.error)
  open.onsuccess=()=>{
   const db=open.result
   try{
    const tx=db.transaction('jobs','readwrite')
    const store=tx.objectStore('jobs')
    const read=store.get(jobKey)
    let result
    read.onsuccess=()=>{
     try{result=operation(store,read.result)}
     catch{tx.abort()}
    }
    tx.oncomplete=()=>resolve(result)
    tx.onabort=()=>reject(tx.error)
   }catch(error){reject(error)}
   finally{db.close()}
  }
 })
}
export function forgetMovie(id){
 return movieStore((store,job)=>{
  if(job?.id===id)store.delete(jobKey)
 }).catch(()=>{})
}
export function pendingMovie(language){
 return movieStore((store,job)=>{
  if(!job)return
  if(job.options?.language!==language||Date.now()-job.time>86400000){
   store.delete(jobKey)
   return
  }
  return job
 }).catch(()=>null)
}

export function movieButton(clips,options,restart=0){
 const {en,ko,kids,custom,resumed,hud}=options
 const tr=(ja,eng,kr)=>ko?kr:en?eng:ja
 const button=document.createElement('button')
 button.id='highlights'
 button.textContent='▶ '+tr(kids?'どうがを みる':'ダイジェスト動画','Highlights','하이라이트 영상')
 const note=document.createElement('small')
 note.textContent=tr(kids?'プレイどうがを ほぞんできるよ。タイトルに もどったり、もういちど あそんだりすると ほぞんできなくなるよ。':'プレイ動画が保存できます。結果画面を離れると、このプレイ動画は保存できなくなります。','Save your gameplay video here. You can’t save it after retrying or returning to the title.','플레이 영상을 저장할 수 있어요. 다시 도전하거나 타이틀로 돌아가면 저장할 수 없어요.')
 button.append(note)
 button.onclick=()=>{
  const dialog=document.createElement('dialog')
  dialog.id='movie'
  dialog.innerHTML='<div class="popupBody"><h2></h2><canvas width="720" height="1280"></canvas><video controls playsinline muted hidden></video><div class="length"><button>15s</button><button>30s</button></div><small></small><div class="movieActions"><button></button><button></button></div><div role="status"></div></div><button class="back"></button>'
  document.body.append(dialog)
  const canvas=dialog.querySelector('canvas')
  const [short,long,save,share,back]=dialog.querySelectorAll('button')
  const status=dialog.querySelector('[role=status]')
  const video=dialog.querySelector('video')
  const full=fullLength(clips)
  const choices=new Map([[15,short],[30,long]])
  if(full<30&&full!==15){
   const quick=document.createElement('button')
   quick.textContent=tr('全編','Full','전체')+' '+full+'s'
   short.before(quick)
   choices.set(full,quick)
  }
  dialog.querySelector('h2').textContent=button.firstChild.textContent
  dialog.querySelector('small').textContent=[
   resumed?tr('再起動後の場面のみ','Scenes since reopening only','다시 연 이후 장면만'):'',
   custom?tr('教材の内容が映ります。共有前に確認してください。','Check custom content before sharing.','공유 전에 맞춤 교재 내용을 확인하세요.'):''
  ].join(' ')
  back.textContent=tr(kids?'もどる':'戻る','Back','뒤로')
  back.onclick=()=>dialog.close()
  const draw=painter(canvas,kids,hud)
  const types=window.MediaRecorder&&canvas.captureStream?
   ['video/mp4;codecs=avc1.42E01F','video/mp4','video/webm;codecs=vp8','video/webm']
    .filter(m=>!MediaRecorder.isTypeSupported||MediaRecorder.isTypeSupported(m)):[]
  let raf,plan,rec,url,file,seconds,watchdog,completed
  let jobId,preparing=false,retryOnReturn=false
  function release(){
   if(jobId)forgetMovie(jobId)
   jobId=null
  }
  const unavailable=tr('一時保存できません。作成中はアプリを閉じないでください。','Recovery unavailable. Keep the app open.','임시 저장이 안 됩니다. 앱을 닫지 마세요.')
  const ready=tr('この画面のまま動画の完成をお待ちください','Keep this screen open until the video is ready.','영상이 완성될 때까지 이 화면을 유지하세요.')
  const paused=tr('作成を中断しました。もう一度作成できます。','Creation interrupted. You can try again.','제작이 중단되었습니다. 다시 시도하세요.')
  const cancel=tr('作成を中止','Cancel export','제작 취소')
  const create=tr(kids?'どうがを つくる':'動画を作成','Create video','영상 만들기')
  share.textContent=tr(kids?'おくる':'共有','Share','공유')
  share.onclick=async()=>{
   try{await navigator.share({files:[file]})}
   catch(e){if(e.name!=='AbortError')status.textContent=tr('保存して共有してください','Save first to share','저장 후 공유하세요')}
  }
  function clean(){
   cancelAnimationFrame(raf)
   clearTimeout(watchdog)
   if(url){
    video.pause()
    video.removeAttribute('src')
    video.load()
    URL.revokeObjectURL(url)
   }
   video.hidden=true
   canvas.hidden=false
   url=file=null
   if(rec){
    rec.onerror=rec.onstop=null
    if(rec.state!=='inactive')rec.stop()
    rec.stream.getTracks().forEach(t=>t.stop())
    rec=null
   }
  }
  function play(recording){
   cancelAnimationFrame(raf)
   const start=performance.now()
   function tick(){
    const ms=performance.now()-start
    draw(plan,ms)
    if(recording){
     const progress=Math.min(seconds,Math.floor(ms/1000))+' / '+seconds+' s · '+(jobId?ready:unavailable)
     if(status.textContent!==progress)status.textContent=progress
    }
    if(ms<plan.out)raf=requestAnimationFrame(tick)
    else if(recording&&rec?.state==='recording'){
     completed=true
     rec.stop()
    }
   }
   tick()
  }
  function choose(n){
   clean()
   release()
   seconds=n
   plan=edit(clips,n)
   for(const [length,option] of choices){
    option.disabled=false
    option.classList.toggle('yellow',length===n)
    option.setAttribute('aria-pressed',String(length===n))
   }
   save.textContent=create
   save.disabled=!types.length
   share.hidden=true
   status.textContent=types.length?(full<n-2?tr('短いプレイは結果を長めに表示します','Short runs show the score longer.','짧은 플레이는 결과를 더 오래 표시합니다.'):''):tr('この環境では再生のみ対応','Preview only on this device','이 기기에서는 미리보기만 가능')
   play(false)
  }
  function fail(message){
   choose(seconds)
   status.textContent=message||tr('動画を作成できませんでした','Could not create video','영상 제작 실패')
  }
  save.onclick=async()=>{
   if(rec)return fail(paused)
   if(file){
    const a=document.createElement('a')
    a.href=url;a.download=file.name;a.click()
    return
   }
   if(preparing)return
   preparing=true
   for(const option of choices.values())option.disabled=true
   save.disabled=true
   const id=jobId=Date.now()+'-'+Math.random()
   const job={id,time:Date.now(),clips,options,seconds}
   const stored=await movieStore(store=>{store.put(job,jobKey);return true}).catch(()=>false)
   preparing=false
   if(!dialog.open||jobId!==id){forgetMovie(id);return}
   if(!stored)jobId=null
   save.disabled=false
   if(document.hidden){retryOnReturn=true;return}
   let stream
   try{
    stream=canvas.captureStream(30)
    // Safari and Chromium can advertise a format without an available encoder.
    draw(plan,0)
    for(const mimeType of types){
     try{
      const candidate=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:3500000})
      candidate.start()
      rec=candidate
      break
     }catch{ /* try the next supported container */ }
    }
    if(!rec)throw new Error('No video encoder')
    const recorder=rec
    const chunks=[]
    rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
    rec.onerror=()=>fail()
    rec.onstop=()=>{
     clearTimeout(watchdog)
     stream.getTracks().forEach(t=>t.stop())
     rec=null
     if(!chunks.length||!completed)return fail()
     const format=(chunks[0].type||recorder.mimeType).split(';')[0]
     file=new File(chunks,['pairwords',seconds+'s.'+format.split('/')[1]].join('-'),{type:format})
     release()
     url=URL.createObjectURL(file)
     for(const option of choices.values())option.disabled=false
     canvas.hidden=true
     video.hidden=false
     video.src=url
     video.onerror=()=>{
      if(!file)return
      video.hidden=true
      canvas.hidden=false
      play(false)
     }
     save.textContent=tr(kids?'ほぞん':'動画を保存','Save video','영상 저장')
     share.hidden=!navigator.canShare?.({files:[file]})
     status.textContent=format.split('/')[1].toUpperCase()
    }
    for(const option of choices.values())option.disabled=true
    save.textContent=cancel
    completed=false
    watchdog=setTimeout(()=>fail(),plan.out+12000)
    play(true)
   }catch{stream?.getTracks().forEach(t=>t.stop());fail()}
  }
  for(const [n,option] of choices)option.onclick=()=>{
   if(file&&seconds===n&&!video.hidden){
    video.currentTime=0
    video.play().catch(()=>{})
   }else choose(n)
  }
  const interrupt=()=>{
   if(!dialog.open)return
   if(document.hidden&&rec&&!completed){
    retryOnReturn=true
    clean()
   }else if(!document.hidden&&retryOnReturn){
    retryOnReturn=false
    save.click()
   }
  }
  document.addEventListener('visibilitychange',interrupt)
  dialog.onclose=()=>{
   document.removeEventListener('visibilitychange',interrupt)
   release()
   clean()
   dialog.remove()
  }
  dialog.showModal()
  choose(restart||Math.min(full,15))
  if(restart)save.click()
 }
 return button
}
