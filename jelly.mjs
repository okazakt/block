// The 122 x 70 clear jelly from the A study. All surfaces use the same
// normalized contour, lighting and reflections, independent of label length.
const points=Array.from({length:128},(_,n)=>{
 const a=n*Math.PI/64,p=v=>Math.sign(v)*Math.abs(v)**.39
 return [p(Math.cos(a)),p(Math.sin(a))]
})
const colors={
 '#237be3':['#c9ffff','#42c7ff','#0075e9','#0049b7','#60edff','#104b9b'],
 '#e94058':['#fff4fb','#ff9bb5','#f73167','#c70849','#ffbdbf','#a31d49'],
 '#9de3ff':['#f5ffff','#bdecff','#9de3ff','#48aee7','#baffff','#287cb3'],
 '#ffb9d4':['#fffafd','#ffd3e3','#ffb9d4','#e571a2','#ffe4df','#c65882'],
 clear:['#ffffffac','#ffffff55','#ffffff0c','#00000035','#ffffff9c','#00000068']
}
function palette(color){
 if(colors[color])return colors[color]
 const shade=f=>'#'+color.slice(1).match(/../g).map(s=>{
  const v=parseInt(s,16)
  return Math.round(v+(f>0?255-v:v)*f).toString(16).padStart(2,'0')
 }).join('')
 return [shade(.88),shade(.34),color,shade(-.28),shade(.55),shade(-.47)]
}
export const settleMs=390
export function drawJelly(c,x,y,w,h,color,motion,time=0,glass=false){
 const stops=palette(color)
 const air=motion?.air||0
 const age=motion?.land==null?1:Math.max(0,Math.min(1,(time-motion.land)/settleMs))
 const impact=age<1?motion.force:0
 // The base stays pinned. Compression travels from the lower shoulders
 // towards the crown, then eases back without lifting the contact edge.
 const pulse=t=>t<=0||t>=1?0:Math.sin(Math.PI*t**.62)**2
 const squash=impact*pulse(age)
 function deform(u,v){
  if(motion?.warp)return motion.warp(u,v)
  if(motion?.depth){
   const f=motion.depth
   return [u*(1+.18*f*(1-v*v)),v*(1-f*(.09+.32*(1-u*u)**2))]
  }
  if(motion?.dir){
   const {dir,overlap,shake}=motion
   const edge=((1+dir*u)/2)**3
   return [u-dir*(overlap+shake*2.6)*2/(w+2)*edge*(1-v*v),v*(1+.08*shake*(1-u*u))]
  }
  const top=(1-v)*.5
  const wave=impact*pulse((age-.105*top*(1-u*u))/.895)
  const bow=1-v*v
  return [u*(1+bow*(.05*squash-.045*air)),v+top*wave*(.25+.115*(1-u*u))]
 }
 c.save()
 c.translate(x+w/2,y+h/2)
 c.scale((w-2)/122,(h-2)/70)
 const path=new Path2D()
 for(const [u,v] of points){
  const [a,b]=deform(u,v)
  path.lineTo(61*a,35*b)
 }
 path.closePath()
 const g=c.createLinearGradient(0,-35+11*squash,0,35)
 ;[0,.18,.53,.86,1].forEach((p,j)=>g.addColorStop(p,stops[j]))
 const opacity=c.globalAlpha
 if(glass&&color!=='clear')c.globalAlpha=opacity*.23
 c.fillStyle=g;c.fill(path)
 c.globalAlpha=opacity*(glass?.66:1)
 c.lineWidth=2;c.strokeStyle=stops[5];c.stroke(path)
 c.clip(path);c.scale(.94,.88)
 c.strokeStyle='#ffffff63';c.lineWidth=1.6;c.stroke(path)
 function oval(x,y,rx,ry,fill,angle=0){
  const [u,v]=deform(x/61,y/35)
  c.beginPath();c.ellipse(u*61,v*35,rx,ry*(1-.18*squash),angle,0,Math.PI*2)
  c.fillStyle=fill;c.fill()
 }
 if(motion?.gloss==='rim'){
  oval(-29,-32,18,2.1,'#ffffffcf',-.055)
  oval(-54,-19,2.2,5,'#fff9',.25)
  oval(35,32,12,1.8,'#ffffffb0',-.11)
  oval(47,-27,2,2,'#ffffff99')
  oval(41,-30,1.4,1.4,'#ffffff99')
  c.restore()
  return
 }
 oval(-26,-23,19,3.4,'#ffffffcf',-.12)
 oval(-49,-15,3,5,'#fff9',.45)
 oval(38,23,13,2.3,'#ffffffb0',-.27)
 for(let j=0;j<4;j++){
  const r=1+j*.48
  oval(33+j*5,-20+j%2*5,r,r,'#ffffff60')
  c.strokeStyle='white';c.lineWidth=.7;c.stroke()
 }
 c.restore()
}

// Same pressure curve for the live canvas and the recorded match.
export function pressure(age,release,solo){
 const depth=Math.sin(Math.min(1,age/105)*Math.PI/2)*(1-Math.min(1,release/260)**2)**3
 return {depth:depth*(solo?1:1.35)}
}
export function contact(tile,source,depth,age,release){
 const dir=tile.x<source.x?1:-1
 const gap=dir===1?source.x-tile.x-tile.w:tile.x-source.x-source.w
 const offset=Math.abs(tile.y+tile.h/2-source.y-source.h/2)
 const reach=.09*source.w*depth-3
 if(gap<0||gap>=reach||offset>=Math.min(source.h,tile.h)*.65)return null
 const weight=1-offset/(Math.min(source.h,tile.h)*.65)
 const ripple=t=>Math.sin(t/32)*Math.exp(-t/135)
 return {dir,overlap:(reach-gap)*weight,shake:1.35*weight*(ripple(age)-ripple(release))}
}
