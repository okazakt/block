import {drawJelly,pressure} from './jelly.mjs'
import {storagePrefix} from './environment.mjs'
import {drawGrowth,growthTime,growthVisualTime} from './growth.mjs'
import {fireTime,fireworks} from './fireworks.mjs'
import {iceTexture,paintTheme,labelEdge,inks,palettes,scenery} from './appearance.mjs'
import {numberText} from './analytics.mjs'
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
function compact(frames,limit,anchor){
 while(frames.length>limit){
  const end=frames.length-1
  let n=0
  for(let i=0;i<end;i++)if(i%2===0||frames[i]===anchor)frames[n++]=frames[i]
  frames[n++]=frames[end]
  frames.length=n
 }
 return frames
}
export function highlights(){
 const tail=[],clips={},cache=new WeakMap()
 let audio=[],resultSound
 let last=-Infinity,peak=0,run,crisis,effects=[]
 function windowAt(t,after){
  // Keep enough context for one continuous 30s edit, even near the end.
  return {t,end:t+after,anchor:tail.at(-1),frames:compact(tail.slice(),clipLimit)}
 }
 function capture(t,blocks,preview,chosen,points,combo,force=false,ok=0,due=t,interval=1,critical=false,skipDisabled=false){
  if(!force&&t-last<65)return
  last=t
  let top=H
  function tile(b){
   if(b.rest)top=Math.min(top,b.y)
   const state=b===chosen?'chosen':b.frozen?'stone':b.glass?'glass':b.phase==='warning'?'warning':''
   const frozen=!!b.frozen,answer=b.el?.classList.contains('answer')
   let item=cache.get(b)
   if(!item||item.motion!==b.el?.gelMotion||item.x!==b.x||item.y!==b.y||item.state!==state||item.frozen!==frozen||item.answer!==answer){
    const el=b.el
    const verb=el?.firstElementChild?.querySelector('span')
    const annotation=verb?.textContent
    const small=el?.querySelector?.('small')
    const lines=item?.lines??(small?
     [el.firstChild.textContent,small.textContent]:(el?.textContent||b.v?.label||'').split('\n'))
    const skin=item&&item.frozen===frozen?item.skin:
     {classes:Array.from(el?.classList||[]).filter(c=>['jp','frozen','rare','glass','thawed','reviewWord','romaji','stacked','withReading'].includes(c)).join(' ')}
    item={skin,frozen,answer,note:!!small,motion:el?.gelMotion,x:b.x,y:b.y,w:b.w,h:b.h,lines,annotation,wrap:!!verb?.previousElementSibling,size:parseFloat(el?.style.fontSize)||16,
     side:b.v?.lang??b.thawSide,state,rare:b.rare}
    cache.set(b,item)
   }
   return item
  }
  const tiles=blocks.map(tile)
  if(preview)tiles.push(tile(preview))
  if(effects.some(e=>t-e.t>=e.duration))effects=effects.filter(e=>t-e.t<e.duration)
  audio=audio.filter(e=>t-e.t<1200)
  const f={audio,t,points,combo,tiles,effects,ok,critical,skipDisabled,selected:!!chosen,gauge:Math.max(0,Math.min(1,(due-t)/interval))}
  tail.push(f)
  while(tail.length>1&&tail[1].t<t-32000)tail.shift()
  compact(tail,tailLimit)
  for(const c of new Set([...Object.values(clips),run,crisis])){
   if(c&&t<=c.end){c.frames.push(f);compact(c.frames,clipLimit,c.anchor)}
  }
  clips.open??=windowAt(t,28000)
  if(combo===1&&tail.at(-2)?.combo!==1)run=windowAt(t,24000)
  if(combo>peak){
   peak=combo
   delete clips.break
   if(run)clips.start=run
   clips.peak=windowAt(t,4000)
  }
  if(!combo&&peak&&tail.at(-2)?.combo===peak){
   clips.break=windowAt(t,5000)
  }
  if(top<=line+maxTileHeight&&!crisis)crisis=windowAt(t,18000)
  if(crisis&&top>line+2*maxTileHeight){
   clips.danger=crisis
   clips.recovery=windowAt(t,6000)
   crisis=null
  }
 }
 return {capture,
  audio(t,name){
   if(['end','finish','record'].includes(name))resultSound=name
   else if(!['pause','resume','menu'].includes(name))audio=[...audio.slice(-47),{t,name}]
  },
  touch(t,pos){
   if(pos.control==='skip')effects=effects.map(e=>e.growth?{...e,skipFace:true}:e)
   effects=[...effects.slice(1-effectLimit),{t,...pos,duration:420}]},
  outcome(t,a,b,good,gained,combo=0,growth=null,press=null){
   effects=[...effects.slice(1-effectLimit),{t,press,pair:[cache.get(a),cache.get(b)],good,gained,combo,growth,duration:Math.max(growth?growthVisualTime:660,fireTime(combo))}]
  },
  finish(best){return {best,resultSound,...clips,ending:{t:last,frames:tail}}}}
}

// Select in game time, merge overlaps and leave an explicit cut between jumps.
export function fullLength(clips){
 // Include a score card and keep very short runs close to real time.
 return Math.ceil((clips.ending.t-clips.open.t+2400)/1000)
}
export function edit(clips,seconds,selection=['ending']){
 const out=seconds*1000,budget=out-2400
 const keys=[...new Set(selection)].filter(k=>clips[k]?.frames).slice(0,2)
 if(!keys.length)keys.push('ending')
 // Keep events close to the end of the shot, with time to see the outcome.
 function shot(key,length){
  const c=clips[key],frames=c.frames
  const first=frames[0].t,last=frames.at(-1).t
  const before=key==='open'?0:key==='ending'?length:
   key==='start'||key==='danger'?length*.25:length-Math.min(length*.4,3000)
  const start=Math.max(first,Math.min(c.t-before,last-length))
  return {start,end:Math.min(last,start+length),frames}
 }
 const scenes=keys.map(k=>shot(k,(budget-520*(keys.length-1))/keys.length))
  .sort((a,b)=>a.start-b.start)
 if(scenes.length===2&&scenes[1].start<=scenes[0].end+100){
  // Nearby choices share one uninterrupted shot instead of replaying words.
  const frames=[...new Set(scenes.flatMap(s=>s.frames))].sort((a,b)=>a.t-b.t)
  const last=frames.at(-1).t
  const start=Math.max(frames[0].t,Math.min(last-budget,Math.max(...scenes.map(s=>s.end))-budget))
  scenes.splice(0,2,{start,end:Math.min(last,start+budget),frames})
 }
 const cuts=Math.max(0,scenes.length-1)*520
 const length=scenes.reduce((n,s)=>n+s.end-s.start,0)
 const sounds=[]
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
  // Samples share recent events so thinning long recordings preserves cues.
  const heard=new Set()
  for(const frame of s.frames)for(const e of frame.audio||[]){
   if(heard.has(e)||e.t<s.start||e.t>s.end)continue
   heard.add(e)
   sounds.push({name:e.name,ms:cursor+(e.t-s.start)/speed})
  }
  s.at=cursor
  s.until=cursor+=(s.end-s.start)/speed
  cursor+=520
 }
 if(clips.resultSound)sounds.push({name:clips.resultSound,ms:scenes.at(-1).until})
 return {scenes,speed,out,sounds,final:{...clips.ending.frames.at(-1),comboBest:clips.best}}
}

function clock(ms){
 const s=Math.floor(ms/1000)
 return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')
}
// Rasterize a sheet of the game's own CSS elements once per edit. Never draw
// foreignObject images directly to the recording canvas (WebKit may taint it).
async function gameSprites(plan,kids,hud){
 const width=hud.width||330
 const sheet=document.createElement('div')
 sheet.className=kids?'kids':''
 sheet.style.cssText='position:relative;--vh:8px'
 paintTheme(sheet,hud.colors,hud.text)
 const css=document.createElement('style')
 const rules=Array.from(document.styleSheets).find(s=>s.href?.endsWith('/style.css')).cssRules
 css.textContent=Array.from(rules,r=>r.cssText).filter(r=>!r.includes('url(')).join('\n')+
  '\n*{animation:none!important;transition:none!important}'
 sheet.append(css)
 const cells=new Map(),cols=1024
 let x=0,y=0,row=0
 function add(key,el,w,h){
  if(cells.has(key))return
  if(x+w+8>cols){x=0;y+=row;row=0}
  if(y+h>2016)return
  el.style.cssText+=';position:absolute;left:'+(x+4)+'px;top:'+(y+4)+'px;width:'+w+'px'
  sheet.append(el)
  cells.set(key,[x,y,w+8,h+8])
  row=Math.max(row,h+8)
  x+=w+8
 }
 const tiles=new Map(),footers=new Map(),headers=new Map()
 for(const s of plan.scenes)for(const f of s.frames){
  if(f.t<s.start-250||f.t>s.end+250)continue
  for(const b of f.tiles)tiles.set(b.skin,b)
  footers.set(footerKey(f),f)
  headers.set(headerKey(f,hud),f)
 }
 for(const [key,b] of tiles){
  if(!key)continue
  const el=document.createElement('div')
  el.className='tile '+key.classes
  if(!b.frozen&&!b.rare)el.classList.add('jelly')
  el.style.height=b.h-2+'px'
  el.style.fontSize=b.size+'px'
  if(b.annotation){
   const label=document.createElement('span'),note=document.createElement('span')
   label.append(b.lines[0].slice(0,-b.annotation.length))
   if(b.wrap)label.append(document.createElement('br'))
   note.style.fontSize='11px'
   note.textContent=b.annotation
   label.append(note);el.append(label)
  }else if(b.note){
   const note=document.createElement('small')
   note.textContent=b.lines[1]
   el.append(b.lines[0],note)
  }else el.textContent=b.lines.join('\n')
  add(key,el,b.w-2,b.h-2)
 }
 for(const [key,f] of footers){
  const el=document.getElementById('boardInfo').cloneNode(true)
  const get=id=>el.querySelector('#'+id)
  get('combo').hidden=!f.combo
  get('combo').classList.toggle('longCombo',f.combo>=1000)
  get('comboNumber').textContent=f.combo.toLocaleString('en-US')
  get('skip').disabled=f.skipDisabled
  get('skip').hidden=false
  get('cancelSelection').disabled=!f.selected
  get('playRange').textContent=hud.range
  get('playDifficulty').textContent=hud.difficulty
  add(key,el,width,60)
 }
 for(const key of headers.keys()){
  const el=document.querySelector('#play header').cloneNode(true)
  const values=key.split('|')
  for(const [i,id] of ['score','count','time'].entries()){
   const b=el.querySelector('#'+id)
   b.textContent=values[i]
   b.classList.toggle('compact',compactNumber(i,values[i]))
  }
  el.querySelector('#time').classList.toggle('hurry',values[3]==='1')
  el.querySelector('#player').hidden=true
  el.querySelector('#pause').textContent='Ⅱ'
  add(key,el,width,64)
 }
 // Check the actual raster scale inside foreignObject. A successful decode
 // alone doesn't guarantee CSS pixels align with SVG source coordinates.
 const height=Math.ceil(y+row)+8
 for(const left of [0,cols-8]){
  const marker=document.createElement('div')
  marker.style.cssText='position:absolute;left:'+left+'px;top:'+(height-8)+'px;width:8px;height:8px;background:#12e58c'
  sheet.append(marker)
 }
 const xml=new XMLSerializer().serializeToString(sheet)
 async function raster(d){
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+cols*d+'" height="'+height*d+'" viewBox="0 0 '+cols+' '+height+'"><foreignObject width="'+cols+'" height="'+height+'">'+xml+'</foreignObject></svg>'
  const img=new Image()
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
  await img.decode()
  const surface=document.createElement('canvas')
  surface.width=cols*d;surface.height=height*d
  const c=surface.getContext('2d',{willReadFrequently:true})
  c.drawImage(img,0,0)
  for(const x of [4,cols-4]){
   const [r,g,b,a]=c.getImageData(x*d,(height-4)*d,1,1).data
   if(a<250||r>55||g<190||b<100||b>180)throw Error('Misaligned game graphics')
  }
  // Freeze pixels before recording so a deferred SVG redraw cannot change
  // which header, footer or tile is sampled between frames.
  const pixels=c.getImageData(0,0,surface.width,surface.height)
  surface.width=surface.width
  c.putImageData(pixels,0,0)
  return (ctx,key,left,top,ratio=1,vertical=ratio)=>{
   const cell=cells.get(key)
   if(!cell)return false
   const [sx,sy,w,h]=cell
   ctx.imageSmoothingEnabled=true
   ctx.drawImage(surface,sx*d,sy*d,w*d,h*d,left-4*ratio,top-4*vertical,w*ratio,h*vertical)
   ctx.imageSmoothingEnabled=false
   return true
  }
 }
 return raster(2).catch(()=>raster(1))
}
function footerKey(f){return 'footer:'+f.combo+':'+!!f.selected+':'+!!f.skipDisabled}
function compactNumber(index,value){
 return index===0?value.length>=7:index===1&&value.length>=5
}
export function movieHeader(f,limit){
 const remaining=Number.isFinite(limit)?Math.max(0,limit-f.t):Infinity
 const time=remaining===Infinity?f.t:Math.ceil(remaining/1000)*1000
 return [numberText(f.points),numberText(f.ok),clock(time),remaining<=5000?'1':'0']
}
function headerKey(f,hud){
 return movieHeader(f,hud.limit).join('|')
}

// Reuse the title artwork. SVG images loaded from data URLs cannot fetch
// relative image references, so draw the character strip separately.
async function movieLogo(){
 const svg=document.getElementById('logo').cloneNode(true)
 svg.querySelector('svg').remove()
 svg.setAttribute('width','660')
 svg.setAttribute('height','474')
 const letters=new Image(),characters=new Image()
 letters.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))
 characters.src='logo.png'
 await Promise.all([letters.decode(),characters.decode()])
 return {letters,characters}
}

// A tile keeps its skin object across position samples, even after a clear
// changes the array order. Array indices alone cannot identify it.
export function movieY(b,i,f,next,t){
 if(!next||next.t<=f.t||!b.skin)return b.y
 const n=next.tiles[i]?.skin===b.skin?next.tiles[i]:next.tiles.find(v=>v.skin===b.skin)
 if(!n||n.x!==b.x||n.y<b.y||b.y<0||n.y-b.y>Math.max(60,next.t-f.t))return b.y
 return b.y+(n.y-b.y)*Math.min(1,Math.max(0,(t-f.t)/(next.t-f.t)))
}

function painter(canvas,kids,hud,sky=new Image()){
 let sprite
 const ctx=canvas.getContext('2d')
 // Keep the layout close to the phone's portrait viewport.
 const aspect=Math.max(.45,Math.min(9/16,hud.aspect||9/16))
 canvas.height=2*Math.round(canvas.width/aspect/2)
 ctx.scale(canvas.height/720,canvas.height/720)
 ctx.translate((canvas.width*720/canvas.height-405)/2,0)
 const navy='#132957',gold='#ffe34e',white='#fffdf4'
 function box(x,y,w,h,color,r=9){
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.roundRect(x,y,w,h,r)
  ctx.fill()
 }
 function text(value,x,y,size,color=white,width=370,edge=null){
  ctx.font='bold '+size+'px Arial,sans-serif'
  ctx.fillStyle=color
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  if(edge){
   ctx.save()
   ctx.strokeStyle=edge;ctx.lineWidth=1.64;ctx.lineJoin='round'
   ctx.strokeText(value,x,y,width)
   ctx.restore()
  }
  ctx.fillText(value,x,y,width)
 }
 if(!sky.src)sky.src=hud.background||'sky.png'
 const inkColors=hud.text||hud.colors&&inks(hud.colors)
 function backdrop(x=0,y=0,k=1){
  if(!sky.naturalWidth)return
  const zoom=Math.max(405/sky.naturalWidth,720/sky.naturalHeight)
  const w=sky.naturalWidth*zoom,h=sky.naturalHeight*zoom
  ctx.drawImage(sky,((405-w)/2-x)/k,((720-h)/2-y)/k,w/k,h/k)
 }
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
 function tile(b,y,time=0,press=null){
  const {x,w,h,state,side,lines}=b
  const color=(hud.colors||palettes[+!!kids])[+!!side]
  if(!b.frozen&&!b.rare){
   drawJelly(ctx,x+1,y+1,w-2,h-2,side==null?'clear':color,press||b.motion,time,state==='glass')
   if(state==='glass'&&!lines.some(Boolean))return
  }
  if(sprite?.(ctx,b.skin,x+1,y+1)){
   if(state==='chosen'||state==='warning'||b.answer){
    ctx.beginPath();ctx.roundRect(x+2,y+2,w-4,h-4,10)
    ctx.strokeStyle=b.answer?'#00ad72':state==='chosen'?'#ffdf30':'#fff'
    ctx.lineWidth=4;ctx.stroke()
   }
   return
  }
  if(b.frozen)ctx.drawImage(iceTexture(),x+1,y+1,w-2,h-2)
  else if(b.rare){
   box(x+1,y+1,w-2,h-2,side?'#902038':'#153874',10)
   box(x+3,y+3,w-6,h-6,'#cbd9ed',8)
  }
  if(state==='chosen'||state==='warning'){
   ctx.beginPath();ctx.roundRect(x+2,y+2,w-4,h-4,10)
   ctx.strokeStyle=state==='chosen'?gold:'#fff';ctx.lineWidth=4;ctx.stroke()
  }
  const ink=state==='glass'||b.frozen?navy:b.rare?'#101e37':inkColors?inkColors[+!!side]:kids?navy:'white'
  const edge=state==='glass'||b.frozen||b.rare?null:labelEdge(color,ink==='white'?'#ffffff':ink)
  const labelText=(...args)=>text(...args,edge)
  if(b.annotation){
   const main=lines[0].slice(0,-b.annotation.length)
   if(b.wrap){
    labelText(main,x+w/2,y+h/2-11,b.size,ink,w-10)
    labelText(b.annotation,x+w/2,y+h/2+9,11,ink,w-10)
   }else{
    ctx.font='bold '+b.size+'px Arial,sans-serif'
    const mw=ctx.measureText(main).width
    ctx.font='bold 11px Arial,sans-serif'
    const aw=ctx.measureText(b.annotation).width
    const ratio=Math.min(1,(w-10)/(mw+aw))
    labelText(main,x+w/2-aw*ratio/2,y+h/2-1,b.size,ink,mw*ratio)
    labelText(b.annotation,x+w/2+mw*ratio/2,y+h/2+1,11,ink,aw*ratio)
   }
   return
  }
  lines.forEach((label,i)=>labelText(label,x+w/2,y+h/2-1+(i-(lines.length-1)/2)*20,
   i&&h<60?12:b.size,ink,w-10))
 }
 function effect(e,t){
  if(e.good&&e.combo)fireworks(ctx,e.pair,e.combo,t-e.t)
  if(e.growth)return
  const k=(t-e.t)/(e.pair?660:e.duration)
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

  const ratio=(W*scale+6)/(hud.width||330)
  const values=movieHeader(f,hud.limit)
  if(!sprite?.(ctx,values.join('|'),left-3,9,ratio,Math.min(ratio,.94))){
   panel(left-3,9,W*scale+6,52)
   const xs=[96,157,229]
   for(const [i,title] of [hud.score,hud.count,hud.time].entries()){
    const x=xs[i],value=values[i]
    text(title,x,23,11,navy,56)
    ctx.font='900 '+(compactNumber(i,value)?16:20)+'px monospace'
    ctx.fillStyle=i===2&&values[3]==='1'?'#c52640':navy
    ctx.fillText(value,x,42,i===2?79:59)
   }
   yellow(288,18,40,32,'Ⅱ')
  }
  let gain
  for(const e of f.effects)if(e.growth&&t>=e.t&&t-e.t<600)gain=e
  if(gain){
   box(70,15,52,15,navy,5)
   text('+'+gain.gained,96,23,11,gold,49)
  }
  const selected=f.tiles.some(b=>b.state==='chosen')
  ctx.save()
  ctx.translate(left,top)
  ctx.scale(scale,scale)
  box(-4,-82,W+8,H+91,navy,14)
  box(-3,-81,W+6,H+84,selected?gold:navy,12)
  ctx.beginPath();ctx.roundRect(0,-78,W,H+78,10);ctx.clip()
  // Preserve the translucent playfield over the original pixel scenery.
  backdrop(left,top,scale)
  box(0,-78,W,H+78,'#f4ffffbc',0)
  box(0,-78,W,78,f.critical?'#892c48':'#224480',0)
  for(let y=-72;y<H;y+=12){
   ctx.fillStyle=y<0?'#ffffff42':'#31558918'
   for(let x=6;x<W;x+=12)ctx.fillRect(x,y,1.6,1.6)
  }
  box(0,-4,W*f.gauge,4,gold,0)
  if(f.critical)text('DANGER!',f.tiles.at(-1)?.x>130?62:293,-40,15)
  for(let x=0;x<W;x+=12)box(x,line,6,2,'#dc3854',0)
  for(const e of f.effects)if(e.growth&&!e.skipFace){
   const age=t-e.t,delay=e.press?.ms||0
   if(age<delay){
    tile(e.pair[0],e.pair[0].y,t)
    tile(e.pair[1],e.pair[1].y,t,pressure(age,Math.max(0,age-105),e.press.solo))
   }else drawGrowth(ctx,e.pair,e.growth,age>=growthTime?age:(age-delay)*growthTime/(growthTime-delay),hud.colors||palettes[+!!kids])
  }
  for(const [i,b] of f.tiles.entries()){
   tile(b,movieY(b,i,f,next,t),t)
  }
  for(const e of f.effects)if(e.pair)effect(e,t)
  ctx.restore()
  const live=cues.filter(({event:e,lead,from})=>t>=e.t-(from?620:lead)&&t<e.t+e.duration)
  const footer=sprite?.(ctx,footerKey(f),left-3,654,ratio,Math.min(ratio,1.04))
  for(const control of ['cancel','skip']){
   const cancel=control==='cancel'
   const hit=live.some(({event:e})=>t>=e.t&&t<e.t+200&&(e.control===control||(cancel&&e.cancel)))
   if(!hit&&(footer||cancel&&!selected))continue
   const x=cancel?left-3:263
   if(hit)box(x-3,652,89,42,white,14)
   yellow(x,hit?657:654,83,32,cancel?hud.cancel:'SKIP ▼▼')
  }
  if(!footer&&f.combo){
   ctx.strokeStyle=navy;ctx.lineWidth=4;ctx.lineJoin='round'
   for(const [label,y,size,color] of [[f.combo,663,20,gold],['COMBO',681,11,white]]){
    ctx.font='bold '+size+'px Arial,sans-serif'
    ctx.strokeText(label,203,y)
    text(label,203,y,size,color)
   }
  }
  for(const {event:e,lead,from} of live){
   const {x,y}=position(e)
   if(t<e.t)gather(x,y,1-(e.t-t)/lead,from&&position(from))
   else effect({...e,x,y},t)
  }
  if(footer)return
  box(left-3,696,99,18,'#15295ae6')
  text('pairwords.xyz',left+46,705,12)

  ctx.font="bold 11px Arial,sans-serif"
  const chars=Array.from(hud.range)
  while(chars.length&&ctx.measureText(chars.join("")+"…"+hud.difficulty).width>166)chars.pop()
  const label=chars.join("")
  text(label+(label===hud.range?"":"…")+hud.difficulty,257,705,11,white,166)
 }
 function overlay(plan){
  const center=top+H*scale*(plan.bandPosition+.5)/5
  const height=plan.author?57:38
  const y=center-height/2+19
  ctx.save()
  ctx.globalAlpha=.94
  box(80,y-19,245,height,'#102653bc',11)
  box(202,y-13,1,26,'#ffffff70',0)
  for(const [i,[title,value]] of [[hud.finalScore||'FINAL SCORE',plan.final.points],['MAX COMBO',plan.final.comboBest]].entries()){
   const x=202.5+(i?60:-60)
   text(title,x,y-9,10,white,88)
   text(numberText(value),x,y+7,18,gold,108)
  }
  if(plan.author)text(plan.author,202.5,y+27,13,white,225)
  ctx.restore()
 }
 return (plan,ms)=>{
  sprite=plan.sprite
  box(0,0,405,720,'#73caff',0)
  backdrop()
  const s=plan.scenes.find(s=>ms<s.until)
  if(!s){
   if(plan.logo){
    ctx.drawImage(plan.logo.characters,0,0,104,27,99,51,208,54)
    ctx.drawImage(plan.logo.letters,93,51,220,158)
   }else text('PairWords',203,149,42,navy)
   const blue=ctx.createLinearGradient(0,222,0,403)
   blue.addColorStop(0,'#285298')
   blue.addColorStop(1,navy)
   panel(57,222,292,354)
   box(60,225,286,174,blue,10)
   text('SCORE',203,251,17)
   for(const x of [100,306])text('✦',x,252,17,gold)
   const score=plan.final.points
   text(numberText(score),203,303,55,gold,263)
   box(68,338,270,54,'#102651',11)
   const stats=[['MAX COMBO',numberText(plan.final.comboBest)],
    [hud.count||'正解',numberText(plan.final.ok)],[hud.playTime||'プレイ時間',clock(plan.final.t)]]
   for(const [i,[name,value]] of stats.entries()){
    const x=113+i*90
    if(i)box(x-45,348,1,34,'#47618e',0)
    text(name,x,352,12,white,80)
    text(value,x,375,21,gold,81)
   }
   const labels=hud.labels||['言語','学習範囲','難易度','モード']
   const rows=[hud.language,hud.range,hud.difficulty?.replace(/^\s*\/\s*/,''),hud.mode]
   if(hud.preset)rows.push(hud.preset)
   ctx.save()
   for(const [i,v] of rows.entries()){
    const spacing=hud.preset?32:40,y=425+i*spacing
    if(i)box(76,y-spacing/2,254,1,'#cdd9ec',0)
    ctx.textBaseline='middle'
    ctx.fillStyle='#46608b';ctx.textAlign='left';ctx.font='bold 13px sans-serif'
    ctx.fillText(labels[i]??hud.presetTitle,77,y,74)
    ctx.fillStyle=navy;ctx.textAlign='right';ctx.font='bold 16px sans-serif'
    let value=v||'–'
    if(ctx.measureText(value).width>171){
     ctx.font='bold 14px sans-serif'
     const chars=Array.from(value)
     if(ctx.measureText(value).width>171){
      while(chars.length&&ctx.measureText(chars.join('')+'…').width>171)chars.pop()
      value=chars.join('')+'…'
     }
    }
    ctx.fillText(value,328,y,171)
   }
   ctx.restore()
  }else if(ms<s.at){
   box(0,0,405,720,navy,0)
   text('▶▶  '+clock(s.start),203,350,42,gold)
  }else{
   const t=s.start+(ms-s.at)*plan.speed
   let i=s.frames.length-1
   while(i>0&&s.frames[i].t>t)i--
   board(s.frames[i],s.frames[i+1],t,s.cues)
  }
  if(s)overlay(plan)
  if(!s&&plan.author){
   box(60,599,285,35,navy,10)
   text(plan.author,202,617,17,white,265)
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

function movieFormats(){
 if(!globalThis.MediaRecorder||!globalThis.HTMLCanvasElement?.prototype.captureStream)return []
 return ['video/mp4;codecs=avc1.42E028','video/mp4','video/webm;codecs=vp8','video/webm']
  .filter(m=>!MediaRecorder.isTypeSupported||MediaRecorder.isTypeSupported(m))
}

export function canSuggestMovie(clips){
 // Count only recorded gameplay, excluding the score card and pre-reload time.
 return clips.ending.t-clips.open.t>=15000&&movieFormats().length>0
}

export function movieButton(clips,options,restart=0,sound){
 const {en,ko,kids,custom,resumed,hud}=options
 const tr=(ja,eng,kr)=>ko?kr:en?eng:ja
 const button=document.createElement('button')
 button.id='highlights'
 button.textContent='▶ '+tr(kids?'どうがを みる':'ダイジェスト動画','Highlights','하이라이트 영상')
 const note=document.createElement('small')
 note.textContent=tr(kids?'プレイどうがを ほぞんできるよ。タイトルに もどったり、もういちど あそんだりすると ほぞんできなくなるよ。':'プレイ動画が保存できます。再挑戦やタイトルに戻った後は保存できません。','Save your gameplay video here. You can’t save it after retrying or returning to the title.','플레이 영상을 저장할 수 있어요. 다시 도전하거나 타이틀로 돌아가면 저장할 수 없어요.')
 button.append(note)
 button.onclick=()=>{
  const dialog=document.createElement('dialog')
  dialog.id='movie'
  dialog.addEventListener("pointerdown",()=>dialog.classList.add("pointerInput"),true)
  dialog.addEventListener("keydown",()=>dialog.classList.remove("pointerInput"),true)
  dialog.innerHTML='<div class="popupBody"><h2 tabindex="-1" autofocus></h2><canvas width="864" height="1536"></canvas><video controls playsinline muted hidden></video><div class="length"><button>15s</button><button>30s</button></div><small></small><div class="movieActions"><button></button><button></button></div><div role="status"></div></div><button class="back"></button>'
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
  const names={
   open:resumed?tr('再開直後','After resume','재개 직후'):tr('開始直後','Opening','시작'),
   start:tr('コンボ開始','Combo start','콤보 시작'),
   peak:tr('最高コンボ','Best combo','최고 콤보'),
   break:tr('コンボ終了','Combo end','콤보 종료'),
   danger:tr('ピンチ','Danger','위기'),
   recovery:tr('ピンチからの回復','Comeback','위기 탈출'),
   ending:tr('終了直前','Finish','마지막')
  }
  const keys=Object.keys(names).filter(k=>clips[k]).sort((a,b)=>clips[a].t-clips[b].t)
  const picker=document.createElement('fieldset')
  picker.innerHTML='<legend></legend><select></select><select></select>'
  picker.querySelector('legend').textContent=tr('見どころ（1〜2つ・時間順）','Highlights (1–2 in time order)','주요 장면 (시간순 1~2개)')
  const [first,second]=picker.querySelectorAll('select')
  second.add(new Option(tr('追加なし（1シーン）','One scene only','한 장면만'),'' ))
  for(const [i,select] of [first,second].entries()){
   select.setAttribute('aria-label',tr('見どころ','Highlight','주요 장면')+' '+(i+1))
   for(const k of keys)select.add(new Option(clock(clips[k].t)+'  '+names[k],k))
  }
  first.value=options.selection?.[0]||(clips.peak?'peak':clips.recovery?'recovery':'ending')
  second.value=options.selection?.[1]||''
  dialog.querySelector('.length').before(picker)
  first.onchange=second.onchange=()=>choose(seconds===full&&full!==15&&full!==30?(full<15?15:30):seconds)
  const audioChoices=document.createElement('fieldset')
  audioChoices.className='movieAudio'
  const title=document.createElement('legend')
  title.textContent=tr('動画に入れる音','Include in video','영상에 넣을 소리')
  audioChoices.append(title)
  options.audio??={fx:!!(sound?.config.fxOn&&sound.config.fx),bgm:!!(sound?.config.bgmOn&&sound.config.bgm)}
  for(const key of ['fx','bgm']){
   const label=document.createElement('label'),input=document.createElement('input')
   input.type='checkbox';input.checked=options.audio[key];input.name=key
   input.onchange=()=>{
    options.audio[key]=input.checked
    if(file)choose(seconds)
   }
   const name=key==='fx'?tr(kids?'こうかおん':'効果音','Effects','효과음'):tr('BGM','Music','BGM')
   const volume=sound?.config[key]||(key==='fx'?45:30)
   label.append(input,name+' '+volume)
   audioChoices.append(label)
  }
  if(sound)dialog.querySelector('.movieActions').before(audioChoices)
  const look=document.createElement('fieldset')
  look.className='movieLook'
  const legend=document.createElement('legend')
  legend.textContent=tr('動画だけの設定','Video appearance only','영상 전용 설정')
  look.append(legend)
  picker.after(look)
  options.look??={}
  function selector(key,name,names){
   const label=document.createElement('label'),select=document.createElement('select')
   label.append(name,select);look.append(label)
   select.name=key
   select.add(new Option(tr('プレイ時','As played','플레이 설정'),''))
   names.forEach((label,i)=>select.add(new Option(label,String(i))))
   select.value=options.look[key]??''
   select.onchange=()=>{options.look[key]=select.value;choose(seconds)}
   return select
  }
  const colorSelect=selector('colors',tr('ブロック','Blocks','블록'),[
   tr('青・赤','Blue / red','파랑 · 빨강'),tr('水色・ピンク','Sky blue / pink','하늘색 · 분홍'),tr('黄色・黄緑','Yellow / lime','노랑 · 연두')])
  const inkSelect=selector('text',tr('文字','Text','글자'),[
   tr('白','White','흰색'),tr('紺・えんじ','Navy / maroon','남색 · 자주'),tr('濃紺','Dark navy','진한 남색')])
  const sceneSelect=selector('scene',tr('背景','Background','배경'),[
   tr('青空','Blue sky','푸른 하늘'),tr('夕焼け','Sunset','노을'),tr('星空','Starry sky','별밤')])
  const positions=document.createElement('fieldset')
  positions.className='moviePositions'
  const heading=document.createElement('legend')
  heading.textContent=tr('成績の帯の位置（上から順に）','Score band · top to bottom','기록 표시 위치 (위에서 아래로)')
  positions.append(heading)
  video.after(positions)
  if(!Number.isInteger(options.bandPosition)||options.bandPosition<0||options.bandPosition>4)options.bandPosition=0
  function showPosition(){
   positions.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===options.bandPosition)))
  }
  for(let i=0;i<5;i++){
   const b=document.createElement('button')
   b.textContent=[tr('上','Top','상단'),tr('中上','↑','중상'),tr('中央','Mid','중앙'),tr('中下','↓','중하'),tr('下','Low','하단')][i]
   b.onclick=()=>{
    if(options.bandPosition===i)return
    options.bandPosition=i;showPosition()
    if(file){choose(seconds);return}
    plan.bandPosition=i
    if(!raf)play(false)
   }
   positions.append(b)
  }
  showPosition()
  const authorKey=storagePrefix+'movieAuthor:'+ (kids?'kids':'adult')
  let saved={}
  try{saved=JSON.parse(localStorage.getItem(authorKey))||{}}catch{}
  const credit=document.createElement('fieldset')
  credit.className='movieCredit'
  const enable=document.createElement('input'),account=document.createElement('input')
  enable.type='checkbox'
  enable.checked=restart?!!options.author:saved.show===true
  account.type='text';account.maxLength=32;account.placeholder='@yourname'
  account.autocomplete='off';account.autocapitalize='off';account.spellcheck=false
  account.setAttribute('aria-label',tr('SNSアカウント名','Social handle','SNS 계정명'))
  account.name='handle'
  const network=document.createElement('select')
  network.setAttribute('aria-label',tr('SNSの種類','Social network','SNS 종류'))
  network.add(new Option(tr('指定なし（アカウント名のみ）','Handle only','계정명만 표시'),'none'))
  for(const name of ['X','TikTok','Instagram','Facebook','YouTube','Threads','Bluesky'])network.add(new Option(name,name))
  network.add(new Option(tr('その他（自由入力）','Other (custom)','기타 (직접 입력)'),'other'))
  const customName=account.cloneNode()
  customName.name='network'
  customName.maxLength=20
  customName.placeholder=tr('メディア名','Network name','미디어 이름')
  customName.setAttribute('aria-label',customName.placeholder)
  const handles=new Map(Object.entries(saved.handles||{}).filter(([,v])=>typeof v==='string'))
  if(!handles.has('none')&&typeof saved.name==='string')handles.set('none',saved.name)
  const resumeCredit=restart&&options.author?(options.credit||{network:'none',handle:options.author}):null
  network.value=(resumeCredit||saved).network||'none'
  if(network.selectedIndex<0)network.selectedIndex=0
  customName.value=(resumeCredit?.custom??saved.custom) || ''
  const key=()=>network.value==='other'?'other:'+customName.value.trim().toLowerCase():network.value
  function loadHandle(){
   customName.hidden=network.value!=='other'
   account.value=handles.get(key())||''
  }
  loadHandle()
  if(resumeCredit)account.value=resumeCredit.handle
  const toggle=document.createElement('label')
  toggle.append(enable,tr('SNS情報を動画に表示','Show social handle in video','영상에 SNS 정보 표시'))
  const help=document.createElement('small')
  help.textContent=tr('SNSごとのアカウント名と表示設定をこの端末に保存します。','Handles and display preferences are saved on this device.','SNS별 계정명과 표시 설정은 이 기기에 저장됩니다.')
  credit.append(toggle,network,customName,account,help)
  look.after(credit)
  const visibleName=()=>{
   const name=account.value.trim()
   if(!enable.checked||!name)return ''
   const prefix=network.value==='none'?'':network.value==='other'?customName.value.trim():network.value
   return prefix?prefix+'  '+name:name
  }
  network.onchange=customName.oninput=()=>{loadHandle();updateCredit()}
  enable.onchange=account.oninput=updateCredit
  function updateCredit(){
   if(account.value.trim())handles.set(key(),account.value)
   else handles.delete(key())
   try{localStorage.setItem(authorKey,JSON.stringify({network:network.value,custom:customName.value,handles:Object.fromEntries(handles),show:enable.checked}))}
   catch{help.textContent=tr('端末に保存できません','Device storage unavailable','기기에 저장할 수 없어요')}
   if(plan.author===visibleName())return
   if(file){choose(seconds);return}
   plan.author=visibleName()
   if(!raf)play(false)
  }
  function lockChoices(locked){
   positions.disabled=credit.disabled=locked
   look.disabled=locked
   audioChoices.disabled=locked
   first.disabled=second.disabled=locked
   for(const option of choices.values())option.disabled=locked
  }
  dialog.querySelector('h2').textContent=button.firstChild.textContent
  if(hud.preset){
   const policy=document.createElement('small')
   policy.className='resultPreset'
   policy.textContent=hud.presetTitle+' · '+hud.preset
   dialog.querySelector('h2').after(policy)
  }
  back.textContent=tr(kids?'もどる':'戻る','Back','뒤로')
  back.onclick=()=>dialog.close()
  let draw
  function videoStyle(){
   const view={...hud}
   if(colorSelect.value!=='')view.colors=palettes[colorSelect.value]
   view.text=inkSelect.value===''?hud.text||inks(hud.colors||palettes[+!!kids]):inks(palettes[inkSelect.value])
   if(sceneSelect.value!=='')view.background=scenery(Number(sceneSelect.value))
   dialog.querySelector('small').textContent=[
    view.background?.startsWith('data:image/jpeg')?tr('背景の写真も動画に映ります。','Your background photo appears in the video.','배경 사진도 영상에 표시돼요.'):'',
    resumed?tr('再起動後の場面のみ','Scenes since reopening only','다시 연 이후 장면만'):'',
    custom?tr('教材の内容が映ります。共有前に確認してください。','Check custom content before sharing.','공유 전에 맞춤 교재 내용을 확인하세요.'):''
   ].join(' ')
   const sky=new Image()
   sky.src=view.background||'sky.png'
   const loaded=sky.decode().catch(()=>{sky.src='sky.png';return sky.decode()})
   draw=painter(canvas,kids,{...view,finalScore:tr(kids?'さいしゅうスコア':'最終スコア','FINAL SCORE','최종 점수'),playTime:tr(kids?'じかん':'プレイ時間','Play time','플레이 시간')},sky)
   return {view,loaded}
  }
  const logo=movieLogo().catch(()=>null)
  const types=movieFormats()
  let recordingAudio,raf,plan,rec,url,file,seconds,watchdog,completed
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
  const message='PairWords #pairwords\nhttps://pairwords.xyz/'
  const copy=document.createElement('button')
  copy.textContent=tr('投稿文をコピー（URL付き）','Copy caption with link','게시글 복사 (URL 포함)')
  const sharing=document.createElement('div')
  sharing.hidden=true
  const hint=document.createElement('small')
  hint.textContent=tr('投稿文が入らない場合は、コピーして貼り付けてください。','If the caption is missing, copy and paste it.','문구가 빠지면 복사해 붙여 넣어 주세요.')
  sharing.append(copy,hint)
  dialog.querySelector('.movieActions').after(sharing)
  copy.onclick=async()=>{
   try{await navigator.clipboard.writeText(message);status.textContent=tr('コピーしました','Copied','복사했어요')}
   catch{window.prompt(tr('投稿文をコピー','Copy caption','게시글 복사'),message)}
  }
  share.onclick=async()=>{
   const payload={files:[file],text:message}
   try{await navigator.share(navigator.canShare(payload)?payload:{files:[file]})}
   catch(e){if(e.name!=='AbortError')status.textContent=tr('保存して共有してください','Save first to share','저장 후 공유하세요')}
  }
  function stopAudio(){
   recordingAudio?.stop()
   recordingAudio=null
  }
  function clean(){
   stopAudio()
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
    else if(!recording)raf=null
    else if(recording&&rec?.state==='recording'){
     completed=true
     rec.stop()
    }
   }
   tick()
  }
  function choose(n,whole=false){
   clean()
   release()
   seconds=n
   // The full-run shortcut uses the entire continuous tail.
   if(whole){first.value='ending';second.value=''}
   if(first.value===second.value)second.value=''
   for(const o of second.options)o.disabled=o.value===first.value
   options.selection=[first.value,second.value].filter(Boolean)
   plan=edit(clips,n,options.selection)
   plan.bandPosition=options.bandPosition
   plan.author=visibleName()
   const current=plan
   const {view,loaded}=videoStyle()
   current.ready=Promise.all([logo,gameSprites(plan,kids,view).catch(()=>null),loaded]).then(([art,draw])=>{current.logo=art;current.sprite=draw})
   lockChoices(false)
   for(const [length,option] of choices){
    option.classList.toggle('yellow',length===n)
    option.setAttribute('aria-pressed',String(length===n))
   }
   save.textContent=create
   save.disabled=!types.length
   sharing.hidden=share.hidden=true
   status.textContent=types.length?(full<n-2?tr('短いプレイは結果を長めに表示します','Short runs show the score longer.','짧은 플레이는 결과를 더 오래 표시합니다.'):''):tr('この環境では再生のみ対応','Preview only on this device','이 기기에서는 미리보기만 가능')
   current.ready.then(()=>{if(dialog.open&&plan===current&&!rec)play(false)})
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
   lockChoices(true)
   save.disabled=true
   const id=jobId=Date.now()+'-'+Math.random()
   const audioReady=sound?.movieAudio(plan,options.audio).catch(()=>false)
   const selectedCredit=plan.author?{network:network.value,custom:network.value==='other'?customName.value:undefined,handle:account.value}:null
   const job={id,time:Date.now(),clips,options:{...options,author:plan.author,credit:selectedCredit},seconds}
   await plan.ready
   const stored=await movieStore(store=>{store.put(job,jobKey);return true}).catch(()=>false)
   const audio=await audioReady
   preparing=false
   if(!dialog.open||jobId!==id){if(audio)audio.stop();forgetMovie(id);return}
   if(audio===false)return fail(tr('音声を準備できません。再試行するか、音を両方オフにしてください。','Audio unavailable. Retry or disable both sounds.','오디오 준비 실패. 다시 시도하거나 소리를 모두 꺼 주세요.'))
   if(!stored)jobId=null
   save.disabled=false
   if(document.hidden){audio?.stop();retryOnReturn=true;return}
   recordingAudio=audio
   let stream
   try{
    stream=canvas.captureStream(30)
    if(audio)stream.addTrack(audio.track)
    // Safari and Chromium can advertise a format without an available encoder.
    draw(plan,0)
    const formats=audio?['video/mp4;codecs="avc1.42E028,mp4a.40.2"','video/mp4','video/webm;codecs=vp8,opus','video/webm']:types
    for(const mimeType of formats){
     try{
      const candidate=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:6000000})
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
     stopAudio()
     clearTimeout(watchdog)
     stream.getTracks().forEach(t=>t.stop())
     rec=null
     if(!chunks.length||!completed)return fail()
     const format=(chunks[0].type||recorder.mimeType).split(';')[0]
     file=new File(chunks,['pairwords',seconds+'s.'+format.split('/')[1]].join('-'),{type:format})
     release()
     url=URL.createObjectURL(file)
     lockChoices(false)
     canvas.hidden=true
     video.hidden=false
     video.muted=!audio
     video.src=url
     video.onerror=()=>{
      if(!file)return
      video.hidden=true
      canvas.hidden=false
      play(false)
     }
     save.textContent=tr(kids?'ほぞん':'動画を保存','Save video','영상 저장')
     sharing.hidden=false
     share.hidden=!navigator.canShare?.({files:[file]})
     status.textContent=format.split('/')[1].toUpperCase()
    }
    lockChoices(true)
    save.textContent=cancel
    completed=false
    watchdog=setTimeout(()=>fail(),plan.out+12000)
    audio?.start()
    play(true)
   }catch{stream?.getTracks().forEach(t=>t.stop());fail()}
  }
  for(const [n,option] of choices)option.onclick=()=>{
   if(file&&seconds===n&&!video.hidden){
    video.currentTime=0
    video.play().catch(()=>{})
   }else choose(n,n===full&&n!==15&&n!==30)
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
  dialog.querySelector("h2").focus({preventScroll:true})
  choose(restart||Math.min(full,15),!restart&&full<15)
  if(restart)save.click()
 }
 return button
}
