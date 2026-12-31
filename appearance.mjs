import {storagePrefix} from './environment.mjs'
export const palettes=[['#237be3','#e94058'],['#9de3ff','#ffb9d4'],['#ffdf45','#a5e34b']]
const key=kids=>storagePrefix+'pairwords-look-'+(kids?'kids':'standard')
const scenes=['sky.png']
export function scenery(n){
 if(scenes[n])return scenes[n]
 const night=n===2,c=document.createElement('canvas')
 c.width=384;c.height=320
 const g=c.getContext('2d'),sky=g.createLinearGradient(0,0,0,320)
 ;(night?['#152052','#563e91','#ed91b7']:['#ff9279','#ffcd91','#ffedbd']).forEach((s,i)=>sky.addColorStop(i/2,s))
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 rect(0,0,384,320,sky)
 if(night)for(let i=1;i<96;i++){
  const x=i*97%384,y=i*i*13%188
  rect(x,y,1,1,'#fff')
  if(i%7===0){rect(x-1,y,3,1,'#fff');rect(x,y-1,1,3,'#fff')}
 }
 for(let y=-16;y<=16;y++){
  const w=Math.round(Math.sqrt(256-y*y))
  rect(128-w,57+y,w*2,1,night?'#f8f3d4':'#fff6c7')
 }
 for(let i=0;i<9;i++){
  const x=i*71%384,y=32+i*43%152
  rect(x,y,53,4,'#fff4');rect(x+11,y-5,31,5,'#fff4')
 }
 for(let layer=0;layer<3;layer++)for(let x=0;x<384;x+=2){
  const y=192+layer*28+Math.round(25*Math.sin(x*.047+layer*2)+9*Math.sin(x*.11+layer))
  rect(x,y,2,320-y,(night?['#513b85','#36366a','#192c54']:['#ef8573','#bb6276','#694a73'])[layer])
 }
 rect(0,271,384,49,night?'#293f77':'#a86183')
 for(let i=1;i<110;i++)rect(i*83%384,272+i*i%48,4+i%21,1,'#ffffff40')
 return scenes[n]=c.toDataURL()
}
export function appearance(kids){
 let pref={}
 try{pref=JSON.parse(localStorage.getItem(key(kids)))||{}}catch{}
 const colors=pref.colors||palettes[+kids]
 const scene=pref.scene||0
 return {colors,text:pref.text,scene,background:scene===3?pref.photo:scenery(scene),photo:pref.photo}
}
export function inks(colors){
 if(colors.join()===palettes[0].join())return ['#ffffff','#ffffff']
 if(colors.join()===palettes[1].join())return ['#153d65','#632042']
 return colors.map(hex=>{
  const [r,g,b]=hex.slice(1).match(/../g).map(v=>(parseInt(v,16)/255)**2.2)
  return .213*r+.715*g+.072*b>.22?'#101f38':'#ffffff'
 })
}
export function paintTheme(node,colors,customText){
 if(!colors)return
 const text=customText||inks(colors)
 node.classList.add('theme')
 node.classList.toggle('customInk',!!customText)
 node.classList.toggle('kids',colors.join()===palettes[1].join())
 node.classList.toggle('tinted',!palettes.slice(0,2).some(p=>p.join()===colors.join()))
 colors.forEach((color,i)=>{
  node.style.setProperty('--face'+i,color)
  node.style.setProperty('--ink'+i,text[i])
 })
}
export function appearancePanel(root,kids,tr){
 const prefs=appearance(kids)
 const add=(tag,label,parent=root)=>{
  const el=document.createElement(tag)
  el.textContent=label;parent.append(el);return el
 }
 add('h3',tr('ブロックの色','Block colors','블록 색상'))
 const row=add('div','');row.className='samples'
 const buttons=palettes.map((colors,i)=>{
  const b=add('button','',row)
  b.setAttribute('aria-label',tr('配色','Palette','색상')+' '+(i+1))
  colors.forEach((color,j)=>{const sample=add('span',j?'B':'A',b);sample.style.background=color;sample.style.color=inks(colors)[j]})
  b.onclick=()=>{prefs.colors=colors.slice();prefs.text=undefined;save()}
  return b
 })
 const controls=add('div','')
 controls.className='colorPairs'
 const pairs=[0,1].map(i=>{
  const box=add('div','',controls)
  const sample=add('strong',i?'B':'A',box)
  function picker(name,key){
   const label=add('label',name,box)
   const input=add('input','',label)
   input.type='color'
   input.setAttribute('aria-label',sample.textContent+' '+name)
   input.oninput=()=>{
    prefs[key]=(prefs[key]||inks(prefs.colors)).slice()
    prefs[key][i]=input.value
    previewColors()
   }
   input.onchange=()=>{input.oninput();save()}
   return input
  }
  return {sample,fill:picker(tr('ブロック','Block','블록'),'colors'),ink:picker(tr('文字','Text','글자'),'text')}
 })
 function previewColors(){
  const text=prefs.text||inks(prefs.colors)
  pairs.forEach(({sample,fill,ink},i)=>{
   sample.style.background=fill.value=prefs.colors[i]
   sample.style.color=ink.value=text[i]
  })
 }
 add('small',tr('銀色ブロックの色は変わりません。','Silver blocks keep their colors.','은색 블록은 바뀌지 않아요.'))
 add('h3',tr('プレイ中の背景','Game background','게임 배경'))
 const list=add('div','');list.className='samples'
 const images=[0,1,2,3].map(i=>{
  const b=add('button','',list)
  b.setAttribute('aria-label',tr('背景','Background','배경')+' '+(i+1))
  b.onclick=()=>{prefs.scene=i;save()}
  return b
 })
 const file=add('input','');file.type='file';file.accept='image/*';file.hidden=true
 const choose=add('button',tr('写真を選ぶ','Choose photo','사진 선택'))
 choose.onclick=()=>file.click()
 const remove=add('button',tr('写真を削除','Remove photo','사진 삭제'))
 remove.onclick=()=>{delete prefs.photo;if(prefs.scene===3)prefs.scene=0;save()}
 add('small',tr('写真はこの端末に保存され、プレイ動画にも映ります。','Photos stay on this device and appear in saved videos.','사진은 이 기기에 저장되며 영상에도 표시돼요.'))
 const status=add('div','');status.setAttribute('role','status')
 function render(){
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',!prefs.text&&prefs.colors.join()===palettes[i].join()))
  previewColors()
  images.forEach((b,i)=>{
   b.hidden=i===3&&!prefs.photo
   b.style.backgroundImage='url("'+(i===3?prefs.photo||'':scenery(i))+'")'
   b.setAttribute('aria-pressed',i===prefs.scene)
  })
  remove.hidden=!prefs.photo
 }
 function save(){
  const {colors,text,scene,photo}=prefs
  try{localStorage.setItem(key(kids),JSON.stringify({colors,text,scene,photo}));status.textContent=''}
  catch{Object.assign(prefs,appearance(kids));status.textContent=tr('保存容量が不足しています','Storage full','저장 공간이 부족해요')}
  render()
 }
 file.onchange=async()=>{
  const [f]=file.files;if(!f)return
  const img=new Image(),url=URL.createObjectURL(f)
  choose.disabled=true
  try{
   img.src=url;await img.decode()
   const c=document.createElement('canvas'),scale=Math.min(1,1440/Math.max(img.width,img.height))
   c.width=Math.max(1,img.width*scale);c.height=Math.max(1,img.height*scale)
   c.getContext('2d').drawImage(img,0,0,c.width,c.height)
   prefs.photo=c.toDataURL('image/jpeg',.82);prefs.scene=3;save()
  }catch{status.textContent=tr('写真を読み込めません','Cannot load photo','사진을 불러올 수 없어요')}
  finally{URL.revokeObjectURL(url);file.value='';choose.disabled=false}
 }
 render()
}
