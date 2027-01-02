import {drawJelly} from './jelly.mjs'
import {similar} from './variation.mjs'
// Seconds required to advance from each level.
const intervals=[0,20,60,180,360,900,1800,3600,10800,32400,86400,259200,604800,1209600,2592000]
// Count distinct plausible answers across from the cue. A blinking tile
// provides the cue regardless of tap order. Never credit unchosen words.
export function recallWeight(a,b,tiles,history,now,quick){
 const prompt=b.phase==='warning'?b:a
 const answer=prompt===a?b:a
 const alternatives=new Map()
 for(const t of tiles){
  if(t.glass||t.frozen||t.v.lang!==answer.v.lang||prompt.v.links.has(t.v))continue
  const label=t.v.label.trim().toLowerCase()
  if(label===answer.v.label.trim().toLowerCase())continue
  const s=t.s||history[t.v.lang+t.v.sense]
  const other=history[(1-t.v.lang)+t.v.sense]
  const recent=Math.max(...[s,other].flatMap(r=>[r?.success||0,r?.lastWrong||0,r?.lastExpired||0]))
  const age=recent?(now-recent)/1000:Infinity
  const level=history['0'+t.v.sense]?.level||0
  const weight=(age<20?.15:age<60?.4:age<180?.7:1)*(level>=12?.4:level>=8?.7:1)
  // Only the answer side can demonstrate discrimination. Keep the
  // recency discount and the existing maximum credit per answer.
  const difficulty=similar(answer.v.label,label)?1.8:1
  alternatives.set(label,Math.min(weight*difficulty,alternatives.get(label)??Infinity))
 }
 if(!alternatives.size)return 0
 const challenge=[...alternatives.values()].reduce((sum,n)=>sum+n,0)
 return Math.min(1,.15+challenge*.3+(quick?.1:0))
}
export function growthStep(row,now,retry=false,weight=1){
 const lv=Number.isInteger(row?.level)&&row.level>=1&&row.level<=15?row.level:row?.ok?1:0
 const from=lv===15?100:lv&&Number.isInteger(row.percent)&&row.percent>=0&&row.percent<100?row.percent:0
 const previous=Math.max(row?.success||0,row?.lastWrong||0,row?.lastExpired||0)
 const gap=previous?Math.max(0,(now-previous)/1000):0
 const credit=gap>=intervals[lv]?100:50*gap/intervals[lv]
 // Carry sub-percent credit across short reviews. A forced choice earns none.
 const carry=row?.carry>=0&&row.carry<1?Number(row.carry):0
 const raw=retry||lv===15?0:!lv?100:credit*weight+carry
 const gain=Math.floor(raw+1e-9)
 const to=Math.min(100,from+gain)
 const up=lv<15&&to===100
 // Require a prior measured level. Discount skipped intervals by half,
 // cap the gain and stop at the first day before granting long-term levels.
 let level=lv+Number(up)
 if(up&&row.level>=2&&weight>=.85&&gap>=intervals[lv]){
  const reached=intervals.filter(sec=>sec<=gap).length
  level=Math.min(lv<11?11:15,lv+3,level+Math.floor((reached-level)/2))
 }
 return {lv,from,to,level,percent:up?0:to,carry:up||lv===15?0:Math.max(0,raw-gain)}
}
export const growthTime=1240
export const growthVisualTime=growthTime+510
function popJelly(g,u,side,color){
 const tone=({'#237be3':'#008aff','#e94058':'#ff3863','#9de3ff':'#64c8f5','#ffb9d4':'#ff93bc'})[color]||color
 function oval(x,y,a,b,fill){
  g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2)
  g.fillStyle=fill;g.fill()
 }
 g.globalAlpha=(1-u)**2
 oval(0,0,61+31*u,37+36*u,'#ffffff77')
 g.lineWidth=4*(1-u);g.strokeStyle='#fff';g.stroke()
 g.globalAlpha=1-u*u
 for(let j=0;j<15;j++){
  const a=2*Math.PI*j/15+side*.26,d=(1-(1-u)**4)*(.58+.42*Math.sin(j*71)**2)
  const x=Math.cos(a)*(31+59*d),y=Math.sin(a)*(18+57*d)+25*u*u
  const r=(1-u*.75)*(2+j%5)
  oval(x,y,r,r,tone+'ba')
  g.lineWidth=1;g.strokeStyle=tone;g.stroke()
  oval(x-r*.3,y-r*.4,r*.32,r*.24,'#fff')
 }
}
const ink='#15295a',gold='#ffdb30',clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-clamp(x))**3
export function drawGrowth(g,pair,step,ms,colors){
 if(!step||ms<0||ms>=growthVisualTime)return
 const {lv,from,to}=step,t=ms/1000,stage=lv
 function box(x,y,w,h,r,c){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()
 }
 for(const b of pair){
 const j=+!!b.side,w=b.w-2,h=b.h-2
 const progress=Math.round(from+(to-from)*ease(t/.43))
 const up=lv<15&&to===100&&t>=.43
 g.save()
 g.translate(b.x+b.w/2,b.y+b.h/2)
 if(ms>=growthTime){
  g.scale(w/122,h/70)
  popJelly(g,(ms-growthTime)/510,j,b.rare?'#abc2dc':colors[j])
  g.restore()
  continue
 }
 const inflate=clamp((ms-growthTime+105)/105)**2
 g.scale(1+inflate*.15,1+inflate*.26)
 if(!b.rare)drawJelly(g,-w/2,-h/2,w,h,colors[j])
 else{
 box(-w/2,-h/2,w,h,10,j?'#902038':'#153874')
 box(-w/2+2,-h/2+2,w-4,h-4,8,b.rare?'#cbd9ed':colors[j])
 box(-w/2+6,-h/2+2,w-12,3,2,'#ffffff59')
 box(-w/2+6,h/2-6,w-12,4,2,'#0002')
 }
 g.scale(1,Math.min(1,(h-3)/40))

 if(t<.74){
  const width=w-14
  const title=up?'Lv.'+step.level+' ↑':('Lv.'+lv+'  '+progress+'%')
  g.font='900 '+(up?16:14)+'px Arial,sans-serif'
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
  g.strokeStyle=ink;g.lineWidth=2.5;g.strokeText(title,0,-7,w-7)
  g.fillStyle=up?gold:'white';g.fillText(title,0,-7,w-7)
  box(-width/2-2,3,width+4,12,5,ink)
  function fill(v,c){if(v)box(-width/2,5,width*v/100,8,3,c)}
  fill(progress,gold);fill(from,'#58f1ce')
  if(progress>from)box(width*(progress/100-.5)-2,5,3,8,1,'white')
 }else{
  const id=j&&step.partner||step.effect
  const look=step.looks?.[j]||step.look||(id?rewardLook(id,j):[j?0:5,0,0,0])
  const scale=Math.min(.86,(w+5)/78)
  g.scale(scale,scale)
  costume(g,look,(t-.74)*2)
 }
 g.restore()
}
}

// A miss is provisional until a fresh prompt has been attempted after the delay.
export const retryDelay=180000
export function flagMiss(record,levelRow,now,shown){
 const confirmed=record.checkAt>0&&shown>=record.checkAt&&now>=shown
 const loss=confirmed?(record.confirmed?3:2):0
 if(loss&&levelRow?.level>1){
  levelRow.peakLevel=bestLevel(levelRow)
  levelRow.level=Math.max(1,levelRow.level-loss)
  levelRow.percent=0
  levelRow.carry=0
 }
 if(confirmed)record.confirmed=true
 record.checkAt=now+retryDelay
}
export function dueWord(queue,tiles,now){
 let pick=null,oldest=Infinity
 for(const [sense,{word,record}] of queue){
  if(!record.checkAt||record.checkAt>now||record.checkAt>=oldest)continue
  if(tiles.some(t=>sense===t.v.sense||word.ban.has(t.v)))continue
  oldest=record.checkAt
  pick=word
 }
 return pick
}

// Priorities apply only to eligible prompts. Matching partners bypass this filter.
export const freshShare={balanced:.5,newWords:.8,review:.2}
export function nextReview(row,record,early=0){
 if(!record&&!row?.success)return 0
 const level=Number.isInteger(row?.level)&&row.level>0&&row.level<=15?row.level:1
 const delay=['ng','expired'].includes(record?.result)?retryDelay:intervals[Math.min(level,intervals.length-1)]*1000*(1-early/100)
 return Math.max(record?.time||0,row?.success||0,row?.lastWrong||0,row?.lastExpired||0)+delay
}
export function studyPool(options,schedule,now,style,random=Math.random){
 const fresh=[],due=[]
 for(const v of options){
  const time=schedule.get(v.sense)
  if(!time)fresh.push(v)
  else if(time<=now)due.push(v)
 }
 if(style==='custom')return fresh.length||due.length?fresh.concat(due):options
 if(!fresh.length)return due.length?due:options
 if(!due.length)return fresh
 return random()<freshShare[style]?fresh:due
}

// Each row groups both sides of a pair. Only the front owns level progress.
export function memoryState(stats,record,now){
 const progress=stats.find(s=>Number.isInteger(s.level)&&s.level>0&&s.level<=15)
 const level=progress?.level??(stats.some(s=>s.ok)?1:0)
 const success=Math.max(...stats.map(s=>s.success||0))
 const check=Math.max(...stats.map(s=>s.checkAt||0))
 const due=check||nextReview({level,success,lastWrong:Math.max(...stats.map(s=>s.lastWrong||0)),
  lastExpired:Math.max(...stats.map(s=>s.lastExpired||0))},record)
 return {level,percent:level===15?100:progress?.percent||0,due,ready:due>0&&due<=now}
}
export function memoryList(rows,filter,order){
 const items=rows.filter(r=>filter==='all'||(filter==='due'?r.ready:r.level===Number(filter)))
 if(order==='low'||order==='high'){
  const sign=order==='low'?1:-1
  items.sort((a,b)=>sign*(a.level-b.level||a.percent-b.percent))
 }else if(order==='due')items.sort((a,b)=>(a.due||Infinity)-(b.due||Infinity))
 return items
}

// Only the front record owns a pair's progress. Achievements survive demotion.
export function bestLevel(row){
 if(!row)return 0
 const valid=n=>Number.isInteger(n)&&n>0&&n<=15?n:0
 return Math.max(valid(row.peakLevel),valid(row.level),row.ok?1:0)
}
export function courseBadge(keys,history){
 const unique=new Set(keys)
 const levels=Array.from(unique,k=>bestLevel(history[k]))
 let rank=0,missing=0
 for(const [level,percent] of [[1,50],[2,80],[4,90],[6,100]]){
  const reached=levels.filter(n=>n>=level).length
  if(!levels.length||reached*100<levels.length*percent)break
  rank++
  missing=levels.length-reached
 }
 return {rank,missing}
}

const milestones=[1,3,5,10,20,25,50,100,200,300,500,750,1000,1500,2000,2500,3000,4000,5000,6000,7500,9000,10000,12500,15000,17500,20000]
export const goals=[
 Array.from({length:14},(_,i)=>i+2),
 milestones.filter(n=>n>=10&&![20,300,750,1500].includes(n)),
 milestones.filter(n=>n>=5&&n<=15000&&n!==20),
 milestones.filter(n=>n>=3&&n<=10000&&n!==25),
 milestones.filter(n=>n<=10000&&![25,300].includes(n)),
 milestones.filter(n=>n<=5000),
 [10,20,35,50,75,100,200,350,500,750,1000,1250,1500,2000,2500,3000,4000,5000,7500,10000,15000,20000,25000,30000,40000,50000,60000,75000,90000,100000,125000,150000,200000]
]
// Additional milestones on each vocabulary/retention track.
for(const track of goals.slice(1,6)){
 track.push(30,60,125,15,40,75,150,250,400,600,900,1250,1750)
 track.sort((a,b)=>a-b)
}
export function rewardState(history,previous=[],legacy=0){
 const values=goals.map(()=>0)
 for(const key in history){
  if(key[0]!=='0')continue
  const lv=bestLevel(history[key])
  values[0]=Math.max(values[0],lv)
  for(let i=1;i<=5;i++)if(lv>=[0,1,3,7,11,15][i])values[i]++
  values[6]+=lv
 }
 const tickets=[]
 const earned=goals.map((targets,i)=>{
  const n=Math.max(previous[i]||0,targets.filter(x=>x<=values[i]).length)
  for(let j=previous[i]||0;j<n;j++)tickets.push(i)
  return n
 })
 // Credit prior unlocks against retroactive awards, preserving harder draws.
 tickets.sort((a,b)=>bonus(a)-bonus(b))
 return {values,earned,tickets:tickets.slice(legacy)}
}
const bonus=i=>[0,0,1,2,3,4,0][i]
export const rarities=['NORMAL','RARE','SUPER RARE','EPIC']
export const rarity=id=>(id-1)%4

// Small facial gestures in a 54 x 38 box. No particles or tile movement.
export function portrait(g,id,phase,eyes=0,mouth=0,customEye=null){
 const row=Math.floor(id/6),kind=id%6
 const pulse=Math.sin(Math.PI*phase),blink=Math.abs(phase-.55)<.07
 const pen='#142652',rose='#ff9a9a'
 function rect(x,y,w,h,c=pen){
  g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)
 }
 function line(points,color=pen,width=2.5){
  g.beginPath();g.strokeStyle=color;g.lineWidth=width;g.lineJoin='round';g.lineCap='round'
  for(const [x,y] of points)g.lineTo(x,y)
  g.stroke()
 }
 const gap=[12,10,11,9][row],look=[0,3,-3,0,2,0][kind]*pulse
 const y=[-2,-4,-3,-2][row],wide=[4,2.7,2,2.5][row]
 g.save()
 for(const s of [-1,1]){
  const x=gap*s
  if(row===3&&!eyes){
   line([[x-6,y-5],[x-3,y-7],[x+4,y-7],[x+6,y-4],[x+6,y+2],[x+3,y+5],[x-4,y+5],[x-6,y+2],[x-6,y-5]],kind%2?'#603328':pen,1.6)
   rect(-3,y-2,6,2)
   line([[x+s*8,y+2],[x+s*11,y+3]],pen,1.4)
  }
  if(row===2||kind===4){
   const by=y-9+(kind===4?s*2*pulse:0)
   line([[x-s*4,by+(kind===3?3:0)],[x+s*4,by-1]],pen,row===2?3:2)
  }
  if((kind===0&&s===1&&pulse>.54)||(kind===5&&pulse>.35)){
   line([[x-4,y],[x,y-3],[x+4,y]])
  }else if(blink&&kind!==0&&kind!==1||kind===3&&row===3){
   line([[x-3,y],[x+3,y+1]])
  }else if(!customEye?.(x,y,look,kind===1?-3*pulse:0)){
   const h=kind===3?3:row===0?9:row===1?7:5
   const cy=y-(kind===1?3*pulse:0)
   if(kind===1||kind===2)rect(x-5,y-5,10,10,'#fffdf3')
   rect(x-wide+look,cy-h/2,Math.round(2*wide),h)
   if(h>=7)rect(x+look-2,cy-h/2,2,2,'white')
  }
  if(row===0||kind===2||kind===5)rect(x+s*3-3,5,6,3,rose)
  if(row===1&&kind===2)for(let k=0;k<3;k++)rect(x+s*6+k*2-2,4,1,5,'#ab3c52')
 }
 if(mouth===4||mouth>=10){g.restore();return}
 const m=row===0?10:8
 if(kind===1||kind===3&&row===0){
  const h=3+Math.round(pulse*4)
  rect(-3,m-1,6,h)
  if(h>5)rect(-2,m+2,4,2,rose)
 }else if(kind===5){
  rect(-6,m-2,12,6);rect(-4,m+4,8,2);rect(-4,m+2,8,3,rose)
 }else if(kind===4)line([[-5,m+1],[1,m+1],[5,m-3*pulse]])
 else if(kind===3)line([[-4,m],[4,m]])
 else line([[-5,m-1],[0,m+1+pulse*2],[5,m-1]])
 if(row===3&&kind>=3&&!mouth)for(const s of [-1,1])line([[s,5],[s*4,4],[s*8,6],[s*10,5]],'#f6f2da',3)
 g.restore()
}

// Preview wardrobe. Coordinates are relative to the centre of a 78 x 48 tile.
export function costume(g,[id,h,e,m,trait=0,iris=0,brow=0,shadow=0,blush=0,lens=0,fx=0],t){
 if(m>=5)m++ // Skip the retired mouth slot for freckles.
 t=t**[1,1.6,.68,1,1.15,.8,1.45,.76,1.24][trait]
 const lipstick=m===4||m>=10&&m<=14
 const p=Math.sin(t*Math.PI),w=Math.sin(t*Math.PI*2),white='#fffdf3',red='#d72b55',aqua='#18a8d5',brown='#663931',dark='#25203b'
 const box=(x,y,width,height,c=ink,r=1)=>{
  g.fillStyle=c;g.beginPath();g.roundRect(x,y,width,height,r);g.fill()
 }
 const oval=(x,y,rx,ry,c=ink)=>{
  g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fillStyle=c;g.fill()
 }
 const path=(c,...pts)=>{
  g.beginPath()
  for(const [x,y] of pts)g.lineTo(x,y)
  g.closePath();g.fillStyle=c;g.fill()
 }
 const stroke=(c,width,...pts)=>{
  g.beginPath();g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.strokeStyle=c
  for(const [x,y] of pts)g.lineTo(x,y)
  g.stroke()
 }
 const ring=(x,y,r,c,width=2)=>{
  g.beginPath();g.arc(x,y,r,0,7);g.lineWidth=width;g.strokeStyle=c;g.stroke()
 }
 const sides=[-1,1]
 g.save()
 if(m===9){g.translate(0,-4);g.scale(.92,.78)}
 if(h===2||h===4){g.translate(0,6);g.scale(.94,.87)}
 else if(h)g.translate(0,3)
 // Personality changes the timing, glance and pose independently of the outfit.
 const gaze=[0,-2.1*p,0,1.8*w,0,2*p,0,-2*w,0][trait]
 const lift=[0,1.6*p,-1,0,0,-1,0,-2*p,0][trait]
 if(trait===1)g.rotate(.13*p)
 if(trait===2)g.translate(0,-2*Math.abs(w))
 if(trait===3)g.rotate(.12*w)
 if(trait===4)g.scale(1,.95)
 if(trait===5)g.rotate(-.12*p)
 if(trait===6)g.translate(0,2*p)
 if(trait===7)g.translate(2*w,0)
 if(trait===8)g.rotate(.055*w)
 const redHeart=(x,y,r)=>{
  g.save();g.translate(x,y);g.scale(r,r)
  g.beginPath();g.moveTo(0,1);g.bezierCurveTo(-2,-.3,-.65,-1.5,0,-.55);g.bezierCurveTo(.65,-1.5,2,-.3,0,1);g.fillStyle=red;g.fill()
  g.restore()
 }
 function drawEye(x,y,dx=0,dy=0){
  if(!iris&&!trait&&!lens)return false
  const s=Math.sign(x)
  g.save();g.translate(x,y)
  if(trait===3&&s>0&&p>.75){
   stroke(ink,2.2,[-4,1],[0,-2],[4,1]);g.restore();return true
  }
  if(trait===4)stroke(ink,2,[-4*s,-5],[4*s,-9])
  if(trait===5)stroke(ink,1.8,[-4*s,-7],[4*s,-7-2*s])
  if(trait===8)stroke(brown,1.6,[-4*s,-8],[4*s,-6])
  if(trait===6)g.scale(1,.63)
  if(trait===2)g.scale(1,1.12)
  const u=Math.max(-3,Math.min(3,dx+gaze)),v=dy+lift
  const dye=lens===11&&s<0?'#b26b30':lenses[lens]
  if(lens&&!iris){
   const tint=dye
   oval(0,0,6,5.5,white)
   oval(u*.6,v*.6,4.7,5.1,tint)
   ring(u*.6,v*.6,4.6,dark,1)
   oval(u*.6,v*.6,2.2,3,dark)
   oval(-1.4,-2,1.4,1.4,white)
   oval(2.1,1,1,1,white)
   g.restore();return true
  }
  if(iris>=22){
   if(iris===22||iris===23){
    oval(0,0,5.8,6,white)
    oval(u,v,4.5,5,dye||(iris===22?'#935532':s===1?'#13718d':'#946221'))
    oval(u,v,2.7,3.4,dark);oval(u-1.5,v-2,1.5,1.5,white)
   }else if(iris===24){
    stroke(ink,2.7,[-5,1],[0,-2],[5,1])
   }else if(iris===25){
    oval(0,0,6,6,'#fff6ca');ring(0,0,6,brown)
    oval(u,v,3.5,4,dark);oval(u+1,v-2,1,1,white)
   }else if(iris===26){
    stroke(ink,2.2,[-4,0],[0,3],[4,0])
    oval(4*s,5,1.7,2.2,aqua)
   }else if(iris===27){
    box(-6,-5,12,10,dark,3);box(-4,-1,8,2,'#54ffe0')
   }else if(iris===28){
    ring(0,0,6,ink);ring(0,0,3,ink,1.5);oval(0,0,1,1)
   }else{
    oval(0,0,6,5,ink);stroke(white,2,[-4,0],[0,-2],[4,0])
   }
   g.restore();return true
  }
  if(iris>=12){
   // Mirror the upper lid and lashes together, keeping the gaze in screen coordinates.
   g.scale(s,1)
   const kind=iris-12
   if(kind<5){
    g.rotate([.34,-.34,0,.08,-.16][kind])
    const tall=kind===2?7:kind===4?4:5.6
    const tint=dye||['#ac5588','#613eb6','#088bba','#865226','#302064'][kind]
    oval(0,0,6.5,tall,white)
    g.save();g.clip()
    oval(u*s,v,4.5,tall+1,tint)
    oval(u*s,v-1,3,tall*.8,dark)
    oval(u*s+1,v+3,2.5,1.6,kind===2?'#88edff':'#ffa8dc')
    oval(-1.6,-2.1,1.9,1.9,white);oval(2.3,1,1,1,white)
    g.restore()
    stroke(dark,1.9,[-6,-1],[-4,-tall+1],[0,-tall],[5,-tall+1],[7,-tall])
    for(let j=0;j<(kind===3?2:3);j++)stroke(dark,1.25,[2+j*1.9,1-tall],[3.5+j*2.2,-tall-1.7+j*.3])
    if(kind===2||kind===4)for(let j=0;j<2;j++)stroke(dark,1,[3+j*2,tall-1-j],[4+j*2,tall+.7-j])
   }else{
    const n=kind-5
    const rise=[-4,-7,-1,0,-5][n],inner=[-1,0,-5,-2,-2][n]
    const bottom=[5,3,6,2,4][n]
    path(white,[-6,inner],[6,rise],[5,bottom-1],[0,bottom],[-5,bottom-1])
    g.save();g.clip()
    oval(u*s,v,n===2?4.7:n===3?1.7:3.2,5,dye||(n===4?'#ab331b':ink))
    if(n!==3)oval(u*s-1,v-.8,1,1,white)
    g.restore()
    stroke(dark,n===1?3:2,[-6,inner],[0,(inner+rise)/2-.7],[7,rise])
    stroke(dark,1,[1,bottom],[5,bottom-1],[6,bottom-2])
    if(n===4)for(let j=0;j<3;j++)stroke(brown,1,[6+j*2,2],[7+j*2,5])
   }
   g.restore();return true
  }
  if(iris===3||iris===4)g.rotate(s*(iris===3?-.34:.3))
  const color=dye||[ink,'#593492','#086396',dark,brown,'#004e46',ink,ink,ink,ink,ink,ink][iris]
  if(iris===6)oval(u,v,1.9,2.4,color)
  else if(iris===7)redHeart(0,0,5)
  else if(iris===8){
   oval(0,0,6.8,6.8,'#fff');ring(0,0,6.8,ink,1.4)
  }else if(iris===9){
   box(-5,-1,10,4,white);box(u-2,-1,4,4);box(-6,-3,12,2)
  }else if(iris===10){
   stroke(ink,2.5,[-4,-4],[4,4]);stroke(ink,2.5,[-4,4],[4,-4])
  }else if(iris===11){
   box(-5,-4,10,8);box(-3,-6,6,12);box(-3,-3,3,3,white);box(1,1,3,3,aqua)
  }else{
   const ry=iris===1?6:iris===3?3:4.5
   oval(0,0,6,ry,white)
   g.save();g.clip()
   oval(u,v,iris===5?1.6:4,ry+1,color)
   if(iris!==5){
    oval(u,v-1,2.4,ry*.75,dark)
    if(iris===1||iris===2)oval(u+1,v+3,2,1.5,iris===1?'#e899ff':'#68edff')
    oval(u-1.4,v-2,iris===1?2:1.25,iris===1?2:1.3,white)
    if(iris===1)oval(u+2,v,1,1,white)
   }
   g.restore()
   if(iris)stroke(ink,1.7,[-5*s,-ry+2],[0,-ry],[5*s,-ry+1],[7*s,-ry-1])
  }
  g.restore();return true
 }
 for(const s of sides){
  const x=s*11
  if(shadow){
   const c=['','#af64c7','#ed627a','#3679d2','#a56039','#343453','#129a91'][shadow]
   oval(x,-8,7,3.6,c)
   stroke(c,2,[x,-7],[x+s*9,-10])
  }
  if(blush===1||trait===1)oval(16*s,5,5,2.7,'#ef486caa')
  if(blush===2)for(let j=0;j<3;j++)stroke('#be3b54',1.5,[s*(13+j*3),3],[s*(12+j*3),7])
  if(blush===3)redHeart(s*17,6,3.5)
  if(blush===4)oval(15*s,5,5,3,'#ff863d')
 }
 if(id===49||id===0){
  // Title mascots: rectangular eyes, stepped smile and pink cheeks.
  for(const side of sides){
   const x=side*11
   if(id===0&&side===1){g.fillStyle=ink;g.fillRect(x-4,-4,9,3)}
   else if(!drawEye(x,-3)){
    g.fillStyle=ink
    g.fillRect(x-2.5,-8,5,10)
   }
   if(!blush&&trait!==1){g.fillStyle='#ffadc2';g.fillRect(side*14-4,2,8,3)}
  }
  if(!lipstick&&m!==1){
   g.fillStyle=ink
   g.fillRect(-5,3,10,3);g.fillRect(-3,6,6,2)
  }
 }
 else if(id<24)portrait(g,id,t,e,m,drawEye)
 // I–L: start with an everyday face and let the expression develop.
 else if(id>=48){
  const k=id-48
  const beat=Math.sin(2*Math.PI*t)
  const onset=clamp((t-.16)*5)*clamp((.96-t)*6)
  const blink=t>.78&&t<.85
  const focus=[16,18,19].includes(k)
  const soft=[2,3,9,10,11,13].includes(k)
  const tilt=[9,11,15,16,23].includes(k)
  g.save()
  if(tilt)g.rotate(.15*onset)
  if(k===12)g.translate(0,3*Math.sin(Math.PI*onset))
  if(k===6)g.translate(0,-Math.abs(beat)*3)
  if(k===21)g.translate(-3*onset,1)
  const gap=k===5||k===9?12:k===17||k===18?8:10
  for(const s of sides){
   const x=gap*s
   const eye=(...pts)=>stroke(ink,2.2,...pts.map(([u,v])=>[x+u*s,v-3]))
   const lid=k===22||k===23&&s===-1
   const smile=[1,3,8,12,13].includes(k)
   const closed=k===6||k===2&&t>.22||((smile||k===7)&&onset>.52&&(!iris&&!trait&&!lens||t>.67))
   if(closed||blink&&k!==20){
    const bend=closed?(smile||k===6?-3:2):0
    eye([-4,0],[0,bend],[4,0])
   }else{
    let dx=0,dy=0
    if(k===4)dx=3*beat
    if(k===5)dy=-2*onset
    if(k===9||k===14){dx=-3*onset;dy=2*onset}
    if(k===11||k===15||k===23)dx=3*onset
    if(k===16){dx=2.8*beat;dy=-2}
    if(k===17)dy=t<.36?2:-2*onset
    if(k===19)dx=-2*s*onset
    if(k===21||k===22)dx=-3*onset
    if(!drawEye(x,-3,dx,dy)){
     const radius=soft?3.6:k===20?4.5:2.8
     if(dx||dy||k===20)oval(x,-3,6,5,white)
     oval(x+dx,dy-3,radius,lid?1.6:radius+.6)
     if(!lid)oval(x+dx-.7,dy-4.5,1,1.15,white)
     if(lid)eye([-5,-2],[5,-2])
    }
   }
   if(k===10||k===11||k===14)eye([-4,-9],[1,-7],[4,-7])
   if(k===7||k===8||k===18||k===19)eye([-4,-5-onset],[4,-9])
   if(k===16||k===23||k===21)eye([-4,-6],[4,-7-s*3*onset])
   if(k===17||k===20)eye([-4,-8-onset*2],[0,-10-onset*2],[4,-9-onset*2])
   if(!blush&&(soft||k===6||k===14))oval(15*s,4,3+onset,1.6,'#ed7890')
   if(k===9||k===14)for(let n=0;n<3;n++)stroke('#ae425e',1,[s*(13+n*2),4],[s*(12+n*2),7])
  }
  const lip=(...pts)=>stroke(ink,2.3,...pts)
  if(!lipstick){
  if(k===0)lip([-3,8],[3,8])
  else if(k===2){
   lip([-5,7],[0,9+p],[5,7])
   for(const s of sides)eyeBrow(s)
   function eyeBrow(s){stroke(ink,1.6,[s*6,-9],[s*12,-10+p])}
   g.save();g.globalAlpha=p
   const x=9+10*t
   for(const [u,v,r] of [[0,0,2],[4,-2,3],[7,1,3],[4,2,2]])oval(x+u,8+v,r,r,white)
   g.restore()
  }else if(k===6){
   box(-8,4,16,10,ink,5);box(-6,4,12,3,white,2);oval(0,11,4,2,'#ff8198')
   for(const s of sides)oval(14*s,5,4,2,'#f1637a')
  }else if(k===11||k===15||k===20){
   oval(0,8,3,k===20?3+3*onset:2+onset)
  }else if(k===8||k===17&&onset>.6){
   box(-6,5,12,4+5*onset,ink,3);box(-4,7+3*onset,8,2+onset,'#f57784',2)
  }else if(k===7||k===23)lip([-5,8],[2,9],[6,8-4*onset])
  else if(k===14||k===16||k===21)lip([-6,9],[0,7],[3,8+2*onset],[6,7])
  else if(k===18||k===19||k===22)lip([-5,9],[0,8],[5,9])
  else if(trait===1)lip([-2,8],[0,9],[2,8])
  else if(trait===2||trait===3){box(-6,6,12,6,ink,3);box(-4,6,8,3,white)}
  else if(trait===4||trait===5)lip([-5,8],[2,8],[6,5])
  else lip([-5,7],[0,8+(k===4?0:3*onset)],[5,7])
  }
  if(k===5||k===17)for(const s of sides){
   stroke(white,2,[18*s,-6],[s*(18+5*onset),-6-3*onset])
  }
  if(k===13){
   const y=8-5*onset
   path('#db315f',[22,y+5],[17,y],[18,y-3],[20,y-3],[22,y-1],[24,y-3],[27,y-2],[27,y],[22,y+5])
  }
  if(k===18)box(-4,7,8,2,white)
  if(k===21)stroke(ink,1.5,[-3,3],[0,1],[3,3])
  if(k===22)stroke(ink,1.5,[15,1],[19,1])
  g.restore()
 }
 else{
  const k=id-24
  if(k===9){
   const shade=g.createLinearGradient(0,-16,0,5)
   shade.addColorStop(0,'#364598');shade.addColorStop(1,'#42a9f500')
   box(-20,-16,40,21,shade,6)
   oval(18,2+4*p,2,3,white)
  }
  if(k===0)g.translate(0,1.6*w)
  if(k===10)g.translate(w,0)
  if(k===16){
   const snap=Math.exp(-(((t-.53)*10)**2))
   g.translate(0,-3*p+8*snap);g.rotate(.23*snap)
   if(t>.45&&t<.93){
    const d=(t-.45)*2
    for(const j of [-1,0,1]){
     stroke(white,2.3,[9+d*10,7+j*3],[15+d*14,9+j*(5+d*4)])
     oval(19+14*d,10+j*(6+5*d),2,1.5,aqua)
    }
   }
  }
  for(const s of sides){
   const x=10*s,y=-3
   const eye=(...pts)=>stroke(ink,2.3,...pts.map(([u,v])=>[x+u*s,y+v]))
   if([0,1,3,13,17,18].includes(k))eye([-4,0],[0,2],[4,0])
   else if([6,8,10,16].includes(k))eye([-4,-4],[3,0],[-4,3])
   else if([5,14,19,20].includes(k))eye([-4,1],[0,-2],[4,1])
   else if(k===9){
    for(let j=0;j<3;j++)box(x-5+j*4,-9,2,8,ink)
   }else if(k===15){
    const spiral=[]
    for(let a=0;a<13;a+=.3)spiral.push([x+.46*a*Math.cos(a+w),y+.46*a*Math.sin(a+w)])
    stroke(ink,1.7,...spiral)
   }else if(k===22)eye([-5,-2],[5,-2],[5,0],[-5,0])
   else if(!drawEye(x,y)){
    const size=[2,4,7,11,12,17,23].includes(k)?5:3
    oval(x,y,size,size+1)
    oval(x-1,y-2,1.3,1.6,white)
    if(k===2||k===23)oval(x+2,y+1,1+p,1,white)
   }
   if([2,4,5,6,7].includes(k)){
    const d=(t+(s+1)*.13)%1
    const tx=x+4*s
    box(tx-2,1,4,k===4?13:3,'#5bcdff')
    oval(tx,2+13*d,2.4*(1-d*.6),3,'#289ade')
    box(tx-1,1+13*d,1,2,white)
   }
   if([3,5,13,14,19,21].includes(k))oval(15*s,5,4,2,'#ef7192')
   if([2,4,7,12,23].includes(k))eye([-5,-8],[5,-5])
   if([8,9,10,11].includes(k))eye([-5,-4],[5,-8])
  }
  const mouth=(...pts)=>stroke(ink,2.2,...pts)
  if(!lipstick){
  if(k===17)mouth([-4,10],[0,11],[4,10])
  else if([0,1,4,12,16,23].includes(k)){
   oval(0,8,k===0?2:4+p*2,k===0?2+p:3+p*3)
   if(k===1||k===4)oval(0,10,3,1+p,red)
  }else if([2,3,7,8,11].includes(k))mouth([-5,10],[0,7-w],[5,10])
  else if([6,10,15].includes(k))mouth([-7,10],[-4,6],[0,10],[4,6],[7,10])
  else if(k===9)oval(0,9,4,2+p)
  else if(k===22)box(-5,8,10,2)
  else if(k===13||k===21)mouth([-2,5],[2,7],[-2,9],[2,11])
  else if(k===18||k===20){
   box(-7,5,14,7,ink,3);box(-4,8,8,4+3*p,'#ee4265',3)
  }else{
   mouth([-6,6],[0,9+p],[6,6])
   if(k===19)box(-5,6,10,3,white)
  }
  }
  if(k===0||k===3){g.font='bold 8px monospace';g.fillStyle=ink;g.fillText('z',21,-5-6*t);g.fillText('Z',26,-10-6*t)}
  if(k===11)for(const s of sides)oval(18*s,7,3+2*p,4,'#f37682')
  if(k===12)oval(21,7*t-8,2,4,aqua)
  if(k===17){
   const r=2.5+3.5*p
   stroke(ink,1.6,[-2,2],[0,0],[3,2])
   oval(3+r,2,r,r,'#b4ecffde');ring(3+r,2,r,white,1)
   oval(3+r,0,1,1,white)
  }
  if(k===21)redHeart(8+7*t,7-6*t,3+3*p)
 }
 // Headwear and hairstyles
 if(h===1){
  path('#eda629',[-24,0],[-21,-18],[-8,-23],[13,-22],[22,-16],[24,1],[17,-11],[6,-15],[-9,-13],[-20,-8])
  path('#ffe36a',[-21,-10],[-18,-19],[5,-24],[20,-18],[15,-12],[5,-17],[-4,-9],[-3,-15])
 }else if(h===2){
  path(dark,[-26,5],[-27,-14],[-21,-23],[-3,-30],[24,-32],[34,-26],[32,-16],[20,-12],[-15,-13],[-20,-6],[-21,4])
  oval(23,-22,13,10,dark)
  stroke('#625984',3,[-21,-17],[-7,-24],[13,-28],[25,-28],[30,-25],[31,-21],[26,-18],[23,-22])
  stroke('#aaa0c0',1.6,[-10,-26],[6,-29],[18,-30])
  stroke('#50496e',2,[-20,-12],[-7,-18],[12,-21])
  path(dark,[17,-15],[25,-16],[22,5],[18,-4])
 }else if(h===3){
  path(brown,[-22,-4],[-20,-17],[-8,-23],[8,-22],[3,-15],[-15,-11])
  path(brown,[9,-22],[20,-18],[23,-5],[11,-14])
  stroke('#ad704c',2,[-14,-16],[2,-20])
 }else if(h===4){
  for(let j=-6;j<=6;j++){
   const angle=j*.32,x=29*Math.sin(angle),y=-3-21*Math.cos(angle)
   oval(x,y,9,9,dark)
   oval(x,y-1,6,6,j%2?'#45314f':'#382941')
   oval(x-2,y-3,2,1.5,'#614364')
  }
  for(let j=-3;j<=3;j++)oval(j*6,-18+j*j*.46,6,6,dark)
 }else if(h===5||h===6){
  box(-17,-23,34,12,h===5?red:ink,6)
  box(h===5?-16:-24,-15,42+(h===6?6:0),4,h===5?'#aa244a':dark,2)
  box(-11,-20,8,3,h===5?white:gold)
 }else if(h===7){
  box(-18,-22,36,10,'#198b80',5);box(-21,-16,42,5,'#27b998')
  oval(0,-23,4,3,white)
 }else if(h===8){
  for(const s of sides){
   path(dark,[s*9,-13],[s*21,-25],[s*24,-8])
   path('#ff849c',[s*15,-14],[s*20,-20],[s*21,-11])
  }
 }else if(h===9){
  for(const s of sides)path(red,[12,-16],[12+s*10,-23],[12+s*10,-9])
  oval(12,-16,4,4,gold)
 }else if(h===10){
  stroke(dark,4,[-23,-1],[-20,-14],[-10,-20],[10,-20],[20,-14],[23,-1])
  for(const s of sides)box(s*24-4,-8,8,15,'#6c4cc4',3)
 }else if(h===11){
  for(const x of [-12,0,12])oval(x,-19,8,6,white)
  box(-17,-19,34,8,white)
  box(-17,-14,34,3,'#bacee9')
 }else if(h===12){
  box(-22,-17,44,5,red)
  path(red,[20,-14],[30,-21],[27,-15],[32,-10])
  box(-21,-16,40,1,'#ff7990')
 }else if(h===13){
  path('#9c5818',[-20,-21],[-10,-16],[0,-26],[10,-16],[20,-21],[16,-11],[-16,-11])
  path(gold,[-19,-21],[-9,-16],[0,-26],[9,-16],[19,-21],[15,-13],[-15,-13])
  path('#c53884',[0,-23],[4,-18],[0,-14],[-4,-18])
  for(const x of [-13,-7,7,13])oval(x,-15,1.6,1.6,white)
 }else if(h===14){
  path('#573798',[-23,-9],[-20,-19],[-8,-25],[10,-25],[21,-18],[24,-10])
  path('#815bcb',[-24,-16],[22,-16],[23,-10],[-24,-10])
  path('#573798',[21,-13],[33,-22],[29,-13],[35,-6])
  for(let x=-16;x<=16;x+=8)path(white,[x,-15],[x+2,-13],[x,-11],[x-2,-13])
 }else if(h>=27){
  if(h<=31){
   const hair=[dark,'#82432e','#954b2e',dark,'#ae2550'][h-27]
   if(h===31){
    for(const s of sides)for(let i=0;i<3;i++)stroke('#64516d',1.8,[s*13,-12+i*3],[s*18,-14+i*3])
    path('#641131',[-8,-10],[-9,-22],[-5,-19],[-5,-27],[0,-23],[5,-29],[5,-21],[10,-24],[7,-10])
    path('#ff4363',[-5,-11],[-6,-20],[-2,-17],[2,-25],[3,-17],[7,-20],[4,-11])
    stroke('#ffac66',2,[0,-12],[1,-18])
   }else{
    path(hair,[-24,-4],[-21,-17],[-9,-24],[10,-24],[21,-17],[24,-4],[14,-13],[-14,-13])
    for(const s of sides){
     g.save();g.scale(s,1)
     if(h===27){
      for(let i=0;i<4;i++){
       const x=18+i*4
       stroke(hair,4,[x-8,-18],[x,-9],[x+1,4],[x-1,16-i%2*6])
       box(x-2,6-i%2*3,4,3,i%2?gold:aqua)
      }
   }else if(h===28){
      for(let i=0;i<8;i++){
       const a=i*.29
       oval(22*Math.sin(a),-18*Math.cos(a),4,4,hair)
       stroke('#f3aa6c',1.5,[22*Math.sin(a)-2,-18*Math.cos(a)-1],[22*Math.sin(a)+1,-18*Math.cos(a)+1])
      }
      box(16,6,7,4,red)
     }else if(h===29){
      for(let i=0;i<8;i++){
       const x=24*Math.sin(i*.36),y=-17*Math.cos(i*.36)
       oval(x,y,6,6,hair);stroke('#da8955',1.5,[x-3,y],[x-2,y-3],[x+1,y-3])
      }
     }else{
      box(21,-12,6,29,hair);box(16,-11,6,14,hair)
      box(0,-19,18,8,hair);box(3,-12,1,2,'#907396')
      stroke('#705581',2,[18,-16],[23,-10],[24,1])
     }
     g.restore()
    }
   }
  }else if(h===32){
   stroke('#307456',3,[-21,-6],[-14,-16],[2,-20],[17,-14],[21,-7])
   for(const x of [-14,0,14]){
    const y=x?-14:-19
    for(let i=0;i<5;i++)oval(x+4*Math.cos(1.257*i),y+4*Math.sin(1.257*i),3,3,x?white:'#ea527f')
    oval(x,y,2.5,2.5,gold)
   }
  }else if(h===33){
   box(-18,-24,36,12,brown,7);box(-27,-15,54,5,'#593525',3)
   for(let i=-12;i<=12;i+=6)stroke('#c48d55',2,[i,-22],[i+3,-16])
   stroke(gold,1.6,[16,9],[25,18]);ring(12,5,7,'#944d1d',2.5)
  }else if(h===34){
   oval(-5,-18,21,7,'#ae3040');box(-19,-14,34,4,dark)
   stroke(dark,3,[-6,-21],[-3,-25])
   for(const [x,c] of [[18,red],[22,gold],[19,aqua]])oval(x,x===22?5:x===19?10:1,2,2,c)
  }else if(h===35){
   box(-24,-12,48,16,white,6)
   for(const s of sides){
    box(s*11-9,-10,18,12,'#bdf6ffb0',4)
    stroke(aqua,1.8,[s*17,-9],[s*10,-3])
   }
   box(13,-15,7,4,aqua)
  }else if(h===36){
   box(-24,-18,48,7,'#155fad',3);box(-23,-15,46,2,white)
   stroke('#155fad',4,[-5,-11],[24,-12],[30,-9])
   for(const s of sides)box(15*s-4,5,8,3,dark)
  }else if(h<=40){
   for(const s of sides){
    g.save();g.scale(s,1)
    if(h===37){oval(22,-5,7,15,brown);oval(23,-3,4,10,'#b16249')}
    if(h===38){oval(14,-15,6,11,white);oval(14,-16,3,8,'#f59ab6')}
    if(h===39){path('#cc5d24',[9,-13],[24,-26],[21,-5]);path(white,[14,-13],[21,-20],[20,-10])}
    if(h===40){oval(17,-15,8,8,dark);oval(18,-15,3,3,'#6b5674');oval(10,-3,8,7,'#24183766')}
    g.restore()
   }
   oval(0,3,3.4,2.4,h===38?'#d33a6c':dark)
  }else if(h===41||h===43||h===44){
   for(const s of sides){
    g.save();g.scale(s,1);g.translate(18,2);g.rotate(-.13*w)
    if(h===41){
     for(const a of [-.92,.76]){
      g.save();g.rotate(a)
      const r=a<0?13:9
      oval(r-1,0,r,6,'#386594');oval(r-1,0,r-1,5,a<0?'#79ffe0':'#caa0ff')
      stroke(white,1.4,[1,0],[r*1.6,-1]);oval(r*1.35,2,2,1,white)
      g.restore()
     }
     stroke('#5c3479',1.6,[-12,-15],[-9,-21],[-4,-23]);oval(-4,-23,2,2,'#8c47ae')
    }else if(h===43){
     path('#7d9fc1',[0,1],[6,-8],[21,-15],[18,-4],[11,6],[4,10])
     for(let i=0;i<4;i++){
      const x=20-i*3,y=-13+5*i
      stroke('#7395bd',5,[2,1+i*2],[x,y])
      stroke(white,3.8,[2,i*2],[x,y-1])
     }
    }else{
     path('#491d4c',[0,4],[5,-7],[20,-9],[16,-2],[20,8],[12,5],[9,12],[4,7],[0,10])
     path('#b62655',[2,4],[6,-5],[16,-7],[12,2],[8,7],[5,4])
     path('#620f39',[-13,-12],[-6,-16],[2,-25],[1,-15],[-3,-10])
     stroke('#fb4357',3,[-9,-13],[-3,-16],[0,-21])
    }
    g.restore()
   }
   if(h===43){g.beginPath();g.ellipse(0,-20+w,14,4,0,0,7);g.strokeStyle='#ac6013';g.lineWidth=4;g.stroke();g.strokeStyle='#fff79c';g.lineWidth=2;g.stroke()}
   if(h===44){stroke('#6b1239',2,[9,12],[15,17],[24,16],[28,10]);path(red,[23,10],[32,10],[28,4])}
  }else if(h===42){
   path('#50399a',[-17,-13],[-6,-26],[10,-24],[17,-18],[6,-20],[16,-11])
   box(-25,-14,50,5,'#322262',3);box(-5,-15,10,6,gold)
  }
 }else if(h>=15){
  const [hair,light]=[
   ['#382339','#75445c'],['#854630','#db9163'],['#422233','#a65a70'],
   ['#733d27','#bc7c48'],['#363255','#8179aa'],['#a54753','#e08977'],
   ['#543028','#bc7958'],['#3e2842','#835778'],['#5b3829','#a36a40'],
   ['#272c46','#505978'],['#6c4357','#ba7a98'],['#383045','#856396']
  ][h-15]
  // Keep the eyes clear and use the space beside the cheeks for longer cuts.
  for(const s of sides){
   g.save();g.scale(s,1)
   if(h===15||h===16||h===22){
    const len=h===15?17:h===16?7:12
    path(hair,[12,-20],[21,-17],[25,-8],[26,len],[17,len-2],[20,len-6],[19,-8])
    stroke(light,1.6,[21,-11],[23,-5],[23,len-5])
    if(h===22)for(let i=0;i<4;i++)oval(23+i%2*2,-5+6*i,5,5,hair)
   }else if(h===17||h===18||h===19){
    oval(23,-13,5,7,hair)
    if(h===17){
     oval(26,-16,9,8,hair)
     stroke(light,2,[20,-20],[25,-22],[29,-20])
    }else if(h===18){
     g.translate(25,-10);g.rotate(-.12*w)
     for(let i=0;i<5;i++){
      oval(i%2*3,i*5,4,4,hair)
      stroke(light,1.4,[i%2*3-1,i*5-1],[i%2*3+1,i*5+1])
     }
     box(-3,21,7,3,red);path(hair,[0,24],[-4,29],[4,29])
    }else{
     path(hair,[22,-16],[31,-14],[35,-5],[32,8],[36,14],[28,10],[26,-6],[22,-9])
     stroke(light,2,[28,-11],[31,-6],[30,5])
     box(21,-16,4,8,'#ec5479')
    }
   }else if(h===20){
    oval(20,-8,5,10,hair)
    stroke(hair,6,[22,-5],[22,4],[27,7],[31,4])
    stroke(light,1.7,[21,-7],[21,3],[26,6])
   }else if(h===21&&s===1){
    path(hair,[14,-20],[25,-24],[34,-18],[33,0],[37,9],[29,6],[26,-9],[20,-13])
    stroke(light,2,[24,-20],[30,-17],[31,-2]);box(18,-22,4,10,red)
   }else if(h===23||h===25){
    for(let i=0;i<5;i++)oval(19-i*4,-14-i%2*3,h===23?6:7,h===23?5:7,hair)
    oval(21,-8,4,h===23?7:10,hair)
   }else path(hair,[15,-17],[23,-13],[20,0],[17,-11])
   g.restore()
  }
  path(hair,[-21,-9],[-21,-16],[-13,-23],[3,-25],[16,-22],[22,-14],[19,-8],[13,-14],[-12,-14])
  if([15,17,19,26].includes(h)){
   for(let j=-2;j<=2;j++)path(hair,[6*j-4,-18],[6*j+4,-18],[6*j+3,-11],[6*j-3,-10])
  }else if(h===24){
   for(const s of sides)path(hair,[0,-20],[s*18,-18],[s*16,-8],[s*5,-11])
  }else path(hair,[-18,-12],[9,-21],[4,-13],[-12,-9])
  if(h===26)oval(0,-21,9,5,hair)
  stroke(light,2,[-14,-18],[-8,-21],[-3,-21])
 }
 const gap=[12,10,11,9][Math.floor(id/6)]||10
 for(const s of sides){
  const x=gap*s
  if(blush===5)for(const [x,y] of [[9,5],[12,7],[15,4],[18,6],[15,9]])oval(s*x,y,1.1,1.1,brown)
  if([1,2,3,4].includes(e))box(-4,-5,8,2,dark)
  if(brow){
   const outer=[0,-10,-12,-8,-11,-7,-13][brow]
   const inner=[0,-10,-9,-11,-11,-12,-8][brow]
   stroke(brow===4?'#833361':dark,brow===2?3.6:2,[s*(gap-4),inner],[x,Math.min(inner,outer)-(brow===3?2:0)],[s*(gap+5),outer])
  }
  if(e===1){
   box(x-8,-9,16,11,dark,4);stroke('#87cce9',2,[x-5,-6],[x,-6])
  }else if(e===2||e===3)ring(x,-3,7,e===2?brown:dark)
  else if(e===4){g.strokeStyle='#a31e43';g.lineWidth=2;g.strokeRect(x-7,-9,14,12)}
  else if(e===5){box(x-8,-7,16,9,'#733696',4);stroke(white,1.5,[x-4,-2],[x,-5])}
  else if(e===6&&s===1){ring(x,-3,7,'#9c5a13');stroke('#a56d26',1,[x+7,-2],[x+9,12])}
  else if(e===7&&s===-1){stroke(dark,2,[-22,-11],[19,4]);oval(x,-3,7,6,dark)}
  if(m===1)stroke(white,1.5,[s*19,0],[s*10,6])
  else if(m===2)stroke(brown,4,[s,5],[s*5,4],[s*10,7],[s*14,5])
  else if(m===3){
   for(const [u,v] of [[14,6],[12,9],[15,10],[10,12],[6,13],[3,15],[8,16],[12,14],[16,13],[1,18]])
    stroke('#483441',1.3,[u*s,v],[(u+.7)*s,v+1.7])
  }
  else if(m===6)path('#275899',[0,15],[s*10,11],[s*10,19])
 }
 if(m===1){box(-12,2,24,12,white,3);for(const y of [5,9])box(-9,y,18,1,'#a9cfea')}
 if(m===9){
  for(const s of sides){
   path('#bdcfdf',[s*15,4],[s*8,12],[0,13],[0,31],[s*10,24])
   path(white,[s*15,4],[s*7,12],[0,12],[w*2,33],[s*7,23],[s*10,21])
   stroke('#b6c7d8',1.3,[s*7,14],[s*4,23])
   stroke(white,3.4,[s,5],[s*6,4],[s*12,9],[s*19,11])
  }
 }
 if(lipstick){
  const [color,width,depth]={
   4:['#cd264b',6,3],10:['#df6280',6,2.5],11:['#922346',7,2.2],
   12:['#e05e43',5.5,2.1],13:['#b73059',4.4,3.4],14:['#913970',6.5,2.6]
  }[m]
  const happy=[38,43,49,51,54,56,60,61].includes(id)
  const sad=[26,28,30,31,32,34,35,59].includes(id)
  const open=[1,5,7,11,13,17,19,23,25,28,36,40,47,54,56,65,68].includes(id)
  const edge=sad?2:happy?-1.8:-.6
  g.save();g.translate(0,8.5)
  g.beginPath();g.moveTo(-width,edge)
  g.bezierCurveTo(-width*.45,0,-width*.45,-depth*1.45,0,-depth*.65)
  g.bezierCurveTo(width*.45,-depth*1.45,width*.45,0,width,edge)
  g.bezierCurveTo(width*.5,depth*1.35,-width*.5,depth*1.35,-width,edge)
  g.fillStyle=color;g.fill()
  if(open)oval(0,.2,width*.56,.7+p, '#63233c')
  else{
   g.beginPath();g.moveTo(-width,edge)
   g.quadraticCurveTo(0,-edge*.65,width,edge)
   g.strokeStyle='#77223c';g.lineWidth=.8;g.stroke()
  }
  if(m===10||m===12)oval(-1,1.4,1.6,.5,'#ffd3be')
  g.restore()
 }
 if(m===7)oval(0,2,5,4,red)
 if(m===8){box(-20,13,40,6,'#da3855',3);box(9,13,5,8,white)}
 if(e===3)oval(0,2,5,5,'#ea8555')
 g.restore()
 overlay(g,fx,t)
}


// Cosmetic style constraints apply to the sampler only, never to manual edits.
// Slot indices match the face studio. The default face and temperament cost no accessory slots.
const styleParts=[
 {1:[2,3,23,31],3:[2,3,5,8],5:[17,18,19,20,21],6:[2,6]},
 {1:[9,13,15,16,17,18,19,20,21,22,26,28,30,32],2:[4,8,9],3:[4,9,10,11,12,13,14],5:[1,12,13,14,15,16],6:[4],7:[1,2,3,4,5,6],8:[1,3,4]}
]
export function randomCostume(random=Math.random,owned){
 const pick=list=>list[Math.floor(random()*list.length)]
 const style=random()<.5?0:1
 const exclude=styleParts[1-style]
 const allowed=(slot,id)=>!owned||ownsPart(owned,slot,id)
 const face=pick(faceIds.filter(i=>allowed(0,i)))
 const look=[face,0,0,0,pick([0,1,2,3,4,5,6,7,8].filter(i=>allowed(4,i))),0,0,0,0,0,0]
 const r=random(),limit=r<.55?1:r<.90?2:r<.99?3:4
 const slots=[[1,46,44],[2,10,7],[3,11,13],[5,21,29],[6,5,6],[7,3,6],[8,4,5],[9,10,12],[10,18,5]]

 const beard=()=>[2,3,8].includes(look[3])
 function compatible(slot,id){
  if(!allowed(slot,id)||slot===10&&id===3)return false // Retired overlay ID
  if(slot===9&&(look[2]>0&&look[2]<8||look[5]))return false
  if(look[9]&&(slot===2&&id<8||slot===5))return false
  if(exclude[slot]?.includes(id))return false
  if(slot===1){
   if(id===27&&beard())return false
   if([33,35,36,37,38,39,40].includes(id)&&(look[2]||look[3]||look[8]))return false
   if([10,15,16,17,18,19,20,22,27,28,29,30].includes(id)&&look[2]>=8)return false
  }
  if([33,35,36,37,38,39,40].includes(look[1])&&[2,3,8].includes(slot))return false
  if(slot===2&&id>=8&&[10,15,16,17,18,19,20,22,27,28,29,30].includes(look[1]))return false
  if(slot===3&&[2,3,8].includes(id)&&look[1]===27)return false
  if(slot===2&&id<8&&(look[5]||look[7]))return false
  if([5,7].includes(slot)&&look[2]&&look[2]<8)return false
  return true
 }
 for(let n=0;n<limit&&slots.length;){
  let roll=random()*slots.reduce((sum,s)=>sum+s[1],0)
  const [slot,,max]=slots.splice(slots.findIndex(s=>(roll-=s[1])<0),1)[0]
  const choices=Array.from({length:max},(_,i)=>i+1).filter(id=>compatible(slot,id))
  if(choices.length){look[slot]=pick(choices);n++}
 }
 return look
}

// Each reward keeps its existing identifier and rarity.
export const rewardHats=[5,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,31,32,33,34,35,36,37,38,39,40,41,42]
export function rewardLook(id,side=0){
 const n=Math.floor((id-1)/4)
 return [[49,54,51,56,0,57,38,43][(n+side*3)%8],rewardHats[n],0,0,0,0,0,0,0,0,[1,2,0,4][rarity(id)]]
}
export const lenses=['','#452720','#bb6618','#408855','#328dbf','#88929c','#613bac','#12a8a4','#d23a7b','#c02b25','#ecae27','#2170bf','#91daad']
function overlay(g,type,t){
 if(!type||type===3)return
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const a=(t+i/3+(s>0?.12:0))%1
  const x=s*(26+6*Math.sin(a*7+i)),y=21-43*a
  const size=Math.sin(Math.PI*a)
  g.save();g.translate(x,y);g.scale(size,size)
  if(type===1){
   g.rotate(a*1.5)
   g.beginPath()
   for(let j=0;j<8;j++){
    const r=j%2?2:7
    g.lineTo(Math.cos(j*Math.PI/4)*r,Math.sin(j*Math.PI/4)*r)
   }
   g.closePath();g.strokeStyle='#c17b11';g.lineWidth=1.8;g.stroke();g.fillStyle=i===1?'white':'#ffeb48';g.fill()
  }else if(type===2){
   g.beginPath();g.moveTo(0,6);g.bezierCurveTo(-14,-3,-4,-9,0,-4);g.bezierCurveTo(4,-9,14,-3,0,6)
   g.strokeStyle='white';g.lineWidth=2;g.stroke();g.fillStyle=i===1?'#ff6892':'#da1645';g.fill()
  }else if(type===5){
   // Five rounded cherry blossom petals drifting past the cheeks.
   g.rotate(s*a*3)
   for(let j=0;j<5;j++){
    g.rotate(Math.PI*2/5)
    g.beginPath();g.moveTo(0,0)
    g.bezierCurveTo(-5,-3,-3,-9,0,-6)
    g.bezierCurveTo(3,-9,5,-3,0,0)
    g.fillStyle=i===1?'#fff1fa':'#ffb6d7';g.fill()
    g.strokeStyle='#ce497c';g.lineWidth=.8;g.stroke()
   }
   g.beginPath();g.arc(0,0,2,0,7);g.fillStyle='#ffcb36';g.fill()
  }else{
   g.beginPath();g.arc(0,0,6,0,7);g.fillStyle='#75effe99';g.fill();g.strokeStyle='white';g.lineWidth=1.5;g.stroke()
   g.fillStyle='white';g.fillRect(-3,-3,2,2)
  }
  g.restore()
 }
}

// Stable category/value keys keep the collection independent of display order.
const faceIds=Array.from({length:66},(_,i)=>i<18?i:i+6)
const catalog=[0,44,7,13,8,29,6,6,5,12,5].flatMap((max,k)=>
 (k===0?faceIds:k===10?[1,2,4,5]:Array.from({length:max},(_,i)=>i+1)).map(i=>k*100+i))
export const partRank=key=>key%rarities.length
export const ownsPart=(parts,k,i)=>k!==0&&!i||parts.includes(k*100+i)
export const baseLook=()=>[49,0,0,0,0,0,0,0,0,0,0]
const formerStarter=[
 [49,48,50,51,52,53,38,43,54,55,56,0,1,2,3,4,5,24,25,32,39,47],
 [1,3,5,7,8,9,15,16,23,24],[1,2],[1,2,4],[1,2,3],
 [1,2,3,4,6,9,12,17],[1,2],[1,2],[1,2],[1,2,3,4,5],[1]
].flatMap((ids,k)=>ids.map(i=>k*100+i))
const legacyUpgrades=[1,2,1,2,1,2,2,2,2,2]
export function wardrobe(data){
 if(data.wardrobe?.mascots)return data.wardrobe
 const old=data.wardrobe,legacy=data.effectIds||[]
 const slots=old?.slots||[data.studioLook?.slice()||'random',null,null]
 const parts=new Set([49,0])
 function keep(look){
  look.forEach((v,k)=>{if(catalog.includes(k*100+v))parts.add(k*100+v)})
 }
 for(const look of slots)if(Array.isArray(look))keep(look)
 const expanded=old?.expanded??Math.min(5,Math.floor(legacy.length/12))
 if(old){
  for(const key of old.parts)if(!formerStarter.includes(key))parts.add(key)
 }else{
  for(const id of legacy){keep(rewardLook(id));keep(rewardLook(id,1))}
  for(const n of legacyUpgrades.slice(0,expanded))slots.push(...Array(n).fill(null))
  for(const key of catalog){
   if(parts.size>=2+legacy.length-expanded)break
   parts.add(key)
  }
 }
 return data.wardrobe={mascots:true,slots,parts:[...parts]}
}
export function drawsLeft(w){
 return catalog.length-w.parts.length+Math.max(0,20-w.slots.length)
}
export function drawPart(w,axis,random=Math.random){
 const n=w.parts.length-2+w.slots.length-3
 const missing=catalog.filter(key=>!w.parts.includes(key))
 // One slot per nine draws, with a gap between adjacent windows.
 const index=w.slots.length-3
 const start=index*9+2,end=(index+1)*9
 if(w.slots.length<20&&(!missing.length||n>=start&&random()<1/Math.max(1,end-n))){
  w.slots.push(null)
  return {plus:1}
 }
 if(!missing.length)return
 // Spread the four overlays out while varying the order and exact draw.
 const effects=missing.filter(key=>key>=1000)
 const remaining=[18,65,115,165][4-effects.length]-n
 const overlayDue=effects.length&&n>=[0,18,65,115][4-effects.length]&&random()<1/Math.max(1,remaining)
 const candidates=overlayDue?effects:missing.filter(key=>key<1000)
 const b=bonus(axis)
 const pools=rarities.map((_,i)=>(candidates.length?candidates:missing).filter(key=>partRank(key)===i))
 const weights=[55-10*b,30,12+6*b,3+4*b].map((v,i)=>pools[i].length?v:0)
 let roll=random()*weights.reduce((a,v)=>a+v,0)
 const rank=weights.findIndex(v=>(roll-=v)<0)
 const pool=pools[rank],key=pool[Math.floor(random()*pool.length)]
 w.parts.push(key)
 return {rank,slot:Math.floor(key/100),id:key%100}
}
export function pairLooks(w,random=Math.random){
 const choices=w.slots.filter(Boolean)
 if(!choices.length)choices.push('random')
 function pick(){
  const index=Math.floor(random()*choices.length)
  const value=choices.length>1?choices.splice(index,1)[0]:choices[0]
  return value==='random'?randomCostume(random,w.parts):value.slice()
 }
 const bothRandom=choices.every(v=>v==='random')
 const left=pick(),right=pick()
 if(w.parts.length===2&&bothRandom&&left[0]===right[0])right[0]=left[0]===49?0:49
 return [left,right]
}

// Only use eligible words within the course band chosen by the course picker.
// An attempt is 0 for a miss/timeout, 1 for a match, 2 for a quick match.
export function adaptivePool(options,schedule,history,practice,recent,occupied,targets,gacha,now=Date.now(),random=Math.random,theme=null){
 const fresh=[],due=[],weak=[],long=[],overdue=[],bonus=[]
 const n=recent.length
 const errors=recent.filter(x=>!x).length
 const pressure=occupied>=.5||errors>=Math.max(2,n*.2)
 const gaps=targets.map((value,i)=>(goals[i].find(x=>x>value)??Infinity)-value)
 let nearest=Infinity
 for(const v of options){
  const time=schedule.get(v.sense)||0
  if(time>now)continue
  const key='0'+v.sense,row=history[key],peak=bestLevel(row)
  const lv=row?.level??(row?.ok?1:0)
  if(!time)fresh.push(v)
  else{
   due.push(v)
   if(['ng','expired'].includes(practice[key]?.result))weak.push(v)
   if(lv===10)long.push(v)
   if(now-time>=86400000)overdue.push(v)
  }
  if(!targets.length||lv<peak||lv>=15)continue
  const axis=[0,1,3,7,11,15].indexOf(lv+1)
  const gap=Math.min(gaps[6],lv>=targets[0]?gaps[0]:Infinity,axis>0?gaps[axis]:Infinity)
  if(gap<nearest){nearest=gap;bonus.length=0}
  if(gap===nearest)bonus.push(v)
 }
 if(!due.length&&!fresh.length)return options
 if(!pressure&&Number.isFinite(nearest)&&bonus.length&&(gacha||nearest<=2)&&random()<(gacha ? .75 : .12))return bonus
 const speed=recent.filter(x=>x===2).length/(n+6)
 const backlog=Math.min(.2,due.length/200)
 const bias=theme==='new'?.15:['review','weak','recall'].includes(theme)?-.15:0
 const share=pressure ? .12 : Math.max(.12,Math.min(.82,.45+.55*speed-errors/(n+6)-backlog+bias))
 const returning=n<6&&overdue.length
 if(fresh.length&&(!due.length||random()<(returning?Math.min(.2,share):share)))return fresh
 if(weak.length&&random()<(pressure||theme==='weak' ? .85 : .45))return weak
 if((returning||theme==='recall'&&overdue.length)&&random()<.7)return overdue
 if(long.length&&random()<.4)return long
 return due
}
