// Deterministic particles in board coordinates, shared by gameplay and export.
const tau=2*Math.PI,gold='#ffdb30'
const ease=p=>1-(1-p)**3
const spokes=Array.from({length:10},(_,i)=>{
 const a=i*Math.PI/5,r=i%2?.48:1
 return [r*Math.sin(a),-r*Math.cos(a)]
})
function star(ctx,x,y,r,color,angle){
 const c=Math.cos(angle)*r,s=Math.sin(angle)*r
 ctx.beginPath()
 for(const [u,v] of spokes)ctx.lineTo(x+c*u-s*v,y+s*u+c*v)
 ctx.closePath()
 ctx.strokeStyle='#a85712';ctx.lineWidth=1;ctx.stroke()
 ctx.fillStyle=color;ctx.fill()
}
function tier(n){
 return !n||n%5?0:n%100===0?4:n%30===0||n%50===0?3:n%10===0?2:1
}
export function fireTime(combo){return tier(combo)?1450:650}
export function fireworks(ctx,pair,combo,ms){
 if(ms<0||ms>=fireTime(combo))return
 const level=tier(combo),p=ms/650
 ctx.save()
 if(p<1){
  ctx.globalAlpha=1-p
  for(const b of pair){
   const x=b.x+b.w/2,y=b.y+b.h/2
   ctx.beginPath();ctx.arc(x,y,13+ease(p)*46,0,tau)
   ctx.strokeStyle='#ffbf19';ctx.lineWidth=5*(1-p);ctx.stroke()
   for(let i=0;i<13+level*3;i++){
    const a=i*2.4,r=(32+i%5*10)*ease(p)
    star(ctx,x+r*Math.cos(a),y+r*Math.sin(a)+48*p*p,4+i%5,i%3?gold:'#fff',p*4)
   }
  }
 }
 if(level&&ms>=40){
  const u=ms-40
  for(let j=0;j<level;j++){
   const h=(u-j*110)/950
   if(h<=0||h>=1)continue
   ctx.globalAlpha=1-h*h
   for(let i=0;i<24;i++){
    const a=i*tau/24,d=ease(h)*(i%2?51:73)
    star(ctx,[180,77,283,175][j]+Math.cos(a)*d,80+j%2*42+Math.sin(a)*d+55*h*h,5+i%4,[gold,'#ff638a','#5be8ff','white'][j],h*6)
   }
  }
  ctx.globalAlpha=Math.max(0,Math.min(1,(1200-u)/340))
  const k=ease(Math.min(1,u/160))+.18*Math.sin(Math.PI*Math.min(1,u/340))
  ctx.translate(180,40-u/110);ctx.scale(k,k)
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round'
  ctx.font='900 '+(23+level*4)+'px Arial,sans-serif'
  ctx.fillStyle=gold;ctx.strokeStyle='#15295a';ctx.lineWidth=6
  const label=combo+' COMBO!'
  ctx.strokeText(label,0,0,280);ctx.fillText(label,0,0,280)
 }
 ctx.restore()
}
