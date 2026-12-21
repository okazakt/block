import {warningPeriod,senseDeck,migrateSenses,vocabulary,previousPractice,notePractice,soloPicker,config as C,dictionary,initial,draw,step,match,W,H,line,rescueWord,landing,pairPhase,excludeRecent,retirePair,difficulties,setDifficulty,splitDeck,pairAge,advancePair,pace,pairScore,crowdFactor,studyRows,reviewList} from './engine.mjs'
const $=id=>document.getElementById(id)
const modal=$('modal'),field=$('field')
// Storage stays independent of the service worker's release-specific caches.
const storageKey='drop1'
const data={history:{},level:1,faceToFace:false,difficulty:'easy',...JSON.parse(localStorage.getItem(storageKey)||'{}')}
if(!Object.hasOwn(difficulties,data.difficulty))data.difficulty='easy'
setDifficulty(data.difficulty)
delete data.restrict
delete data.fall
delete data.flipped
// The play surface includes the gutters and safe areas around the field.
function guardGesture(e){
 if($('play').hidden||modal.open)return
 if(e.type==='touchmove'&&e.touches.length<2)return
 if(e.cancelable)e.preventDefault()
}
for(const event of ['gesturestart','gesturechange','gestureend','touchmove','dblclick','contextmenu','selectstart','dragstart']){
 document.addEventListener(event,guardGesture,{passive:false,capture:true})
}
const save=()=>localStorage.setItem(storageKey,JSON.stringify(data))
if(![0,5,10].includes(data.duration))data.duration=0
data.duelMode??='fixed'
const choices={
 duelMode:['対戦形式',[['fixed','5ラウンド'],['survival','エンドレス']]],
 level:['学習レベル',[[1,'中1'],[2,'中1〜中2'],[3,'中1〜中3'],[4,'高校 Lv.1 基礎'],[5,'高校 Lv.2 標準'],[6,'高校 Lv.3 中上級'],[7,'高校 Lv.4 発展・学術'],[8,'高校 全範囲'],[9,'中高 全範囲']]],
 difficulty:['難易度',Object.entries(difficulties).map(([key,d])=>[key,d.label])],
 duration:['モード',[[0,'エンドレス'],[5,'5分間'],[10,'10分間']]]
}
function bindChoice(button,key,back=()=>modal.close()){
 const [title,options]=choices[key]
 button.setAttribute('aria-haspopup','dialog')
 button.innerHTML='<span>'+title+'</span><span class="value">'+options.find(([v])=>v===data[key])[1]+'</span>'
 button.onclick=()=>{
  popup(title,'<div id="options"></div>',{'戻る':back})
  for(const [value,label] of options){
   const option=document.createElement('button')
   option.textContent=label
   if(key==='level'&&value>3){
    const desc=document.createElement('small')
    desc.textContent=['NGSL 1〜1,000位','NGSL 1,001〜2,000位','NGSL 2,001〜2,800位','NAWL 全957語','Lv.1〜4・3,757語','重複を除く3,976語'][value-4]
    option.append(desc)
   }
   option.setAttribute('aria-pressed',value===data[key])
   option.onclick=()=>{
    data[key]=value
    if(key==='difficulty')setDifficulty(value)
    save()
    bindChoice($(key),key)
    back()
   }
   $('options').append(option)
  }
  const selected=$('options').querySelector('[aria-pressed=true]')
  selected.focus({preventScroll:true})
  if(key==='level'){
   $('options').className='ranges'
   selected.scrollIntoView({block:'nearest'})
  }
 }
}
for(const key of Object.keys(choices))bindChoice($(key),key)
const timingSummary=()=>`落下間隔 ${C.dropInterval/1000}秒　警告 ${C.warnAfter/1000}秒　凍結 ${C.freezeAfter/1000}秒（＋${C.freezePenalty}個）`

const date=t=>t?new Date(t).toLocaleString('ja-JP'):'—'
const clock=t=>[Math.floor(t/60000),Math.floor(t/1000)%60].map(v=>String(v).padStart(2,'0')).join(':')
function popup(title,body,buttons={'閉じる':()=>modal.close()}){
 modal.classList.remove('history')
 modal.innerHTML='<h2>'+title+'</h2>'+body
 for(const [label,fn] of Object.entries(buttons)){
  const b=document.createElement('button')
  b.textContent=label;b.onclick=fn;modal.append(b)
 }
 modal.querySelector('button').className='yellow'
 modal.showModal();modal.scrollTop=0
}
data.bests??={}
const gameNames={0:'エンドレス',5:'5分間',10:'10分間',fixed:'対戦・5ラウンド',survival:'対戦・エンドレス'}
function recordKey(mode,level=data.level,difficulty=data.difficulty){
 return [mode,level,difficulty].join('/')
}
function award(score,player=''){
 const key=recordKey(battle?data.duelMode:data.duration)
 const old=data.bests[key]
 if(old&&score<=old.score)return ''
 data.bests[key]={score,player,time:Date.now()}
 save()
 if(!score)return ''
 return '<div class="award" role="status">★ '+(player?player+'　':'')+(old?'最高得点更新！':'初記録おめでとう！')+'<small>'+score+' 点'+(old?'　前回より ＋'+(score-old.score)+' 点':'')+'</small></div>'
}
$('records').onclick=()=>{
 let html='<small>この端末の記録です。対戦は両者のうち高い得点を記録します。</small>'
 for(const [mode,name] of Object.entries(gameNames)){
  let entries=''
  for(const [level,grade] of choices.level[1])for(const [difficulty,rank] of choices.difficulty[1]){
   const best=data.bests[recordKey(mode,level,difficulty)]
   if(!best)continue
   entries+='<div class="bestLine"><span>'+grade+'・'+rank+'</span><b>'+best.score+' 点</b><small>'+date(best.time)+'　'+best.player+'</small></div>'
  }
  html+='<div class="bestGroup">'+name+'</div>'+(entries||'<small>記録なし</small>')
 }
 popup('最高得点',html,{'タイトルへ':()=>modal.close()})
 modal.prepend(modal.querySelector('button'))
 modal.firstChild.className='backRecords'
}
$('help').onclick=()=>popup('遊び方',`<span class="sample">apple</span> ＋ <span class="sample jp">りんご</span><ol><li>ひとりでは苦手な単語や長く解いていない単語を優先します。対戦は学習履歴を使わず、個人の履歴にも残りません。</li><li>ひとりの時間制は、指定時間まで生き残ればクリアです。10問正解するごとに落下が速くなります。盤面が20個を超えると、通常の落下間隔と、警告・凍結までの時間が少しずつ延びます（40個で最大25％）。</li><li>銀色の★ブロックは通常落下の約5％。ペアで消すと5秒間、落下と凍結が止まります。点滅は続き、その間も回答できます。タイムと対戦の残り時間は進みます。</li><li>左下は今消せるペア数です。最初はペアがありません。開始時は英語から交互に${C.dropInterval/1000}秒ごとに落ちてきます。</li><li>上の白い形は空きの大きい場所に自動で並びます。上の帯をタップかドラッグすると落下位置を変更できます。点線の枠は着地予想です。</li><li>同じ意味の青と赤を順にタップ。どちらが先でもOK！ ペアが揃ったときの落下中は100点。着地後はペアが揃ってから凍結までの残り時間に応じて、最低2点まで下がります。同じ英単語でも意味が違えば別の問題です。同じつづりの問題は同時には出ません。</li><li>選択中は盤面の枠が黄色になります。同じ色で選び直し、違う色で回答します。選択したブロック、上の「選択中 ×」、盤面内外の背景のどれかをタップすると解除できます。</li><li>通常は両方を選べるようになってから${C.warnAfter/1000}秒で片方がオレンジ色に点滅し、凍結が近づくほど速くなります。${C.freezeAfter/1000}秒で両方が灰色になり、${C.freezePenalty}個追加されます。凍結中は選べず、10秒後に得点なしで消えます。凍結で消えたペアは再登場します。</li><li>間違えると、選んだ2枚はそれぞれ誤答1回ごとに正解時の得点が半分になります（小数点以下切り捨て、最低2点）。ブロックが1個自動で追加され、予告の形が更新されます。積み上がるほどペアが出やすくなります。赤線を越えて止まると、ペアを選べる状態から${C.dropInterval/1000}秒間が最後のチャンス。ペアがなければ終了しません。</li></ol>`)
function settings(){
 popup('設定','<div id="settingRow"></div><small id="timing"></small><small>盤面が20個を超えると、落下間隔と警告・凍結までの時間が最大25％延びます。</small><div id="sourceRow"></div>')
 const sourceButton=document.createElement('button')
 sourceButton.textContent='教材の出典・ライセンス'
 sourceButton.onclick=showSources
 $('sourceRow').append(sourceButton)
 const row=document.createElement('button')
 row.className='level'
 bindChoice(row,'difficulty',settings)
 $('settingRow').append(row)
 $('timing').textContent=timingSummary()
}
async function showSources(){
 modal.classList.add('history')
 modal.innerHTML='<div class="historyTop"><h2>教材の出典</h2><button id="backSettings">設定に戻る</button></div><div id="credits" tabindex="0"></div>'
 $('backSettings').onclick=settings
 $('backSettings').focus()
 const panel=$('credits')
 const cards=[
  ['中学校の英単語','okazakt / study','中学英語教材から単語を抜き出し、ブロックに収まるよう一部の和訳を短くしました。'],
  ['高校の英単語','NGSL 1.2 ・ NAWL 1.2','NGSLの上位2,800語を3段階に分け、NAWLの957語を発展・学術に収録しています。'],
  ['和訳と同時出現の制御','EJDict ・ WordNet ・ 日本語WordNet','英和辞書の訳語と日英の同義語データを照合し、紛らわしい組み合わせを同じ盤面に出さないようにしています。']
 ]
 for(const [title,name,body] of cards){
  const card=document.createElement('article')
  card.innerHTML='<h3>'+title+'</h3><strong>'+name+'</strong><p>'+body+'</p>'
  panel.append(card)
 }
 const details=document.createElement('details')
 details.innerHTML='<summary>出典URL・利用条件の全文</summary><pre>読み込み中…</pre>'
 panel.append(details)
 const text=details.querySelector('pre')
 try{
  const response=await fetch('SOURCES.txt')
  if(!response.ok)throw Error()
  text.textContent=await response.text()
 }catch{
  text.textContent='全文を取得できませんでした。通信環境をご確認ください。'
 }
}
$('settings').onclick=settings
const historyViews=[
 ['all','すべて','最近出た単語から表示'],
 ['expired','時間切れ','直近で時間切れになった単語・苦手順'],
 ['ng','誤答','直近で間違えた単語・苦手順'],
 ['hinted','ヒント後','直近で点滅後に正解した単語・苦手順']
]
function historyDetail({labels,stats,result}){
 const detail=document.createElement('details')
 const summary=document.createElement('summary')
 for(const text of labels){
  const cell=document.createElement('span')
  cell.textContent=text
  summary.append(cell)
 }
 detail.append(summary)
 const status=document.createElement('small')
 status.textContent=(stats.some(s=>s.legacy)?'旧版の合算記録　':'直近の結果　')+({quick:'即答',hinted:'ヒント後',expired:'時間切れ',ng:'誤答'}[result]||'未回答')
 detail.append(status)
 for(const s of stats){
  const info=document.createElement('small')
  info.textContent=[
   s.label+'　出現 '+s.n+'回　平均 '+(s.ok?(s.ms/s.ok/1000).toFixed(1)+'秒':'—'),
   '正解 '+s.ok+'回（うちヒント後 '+(s.hinted||0)+'回）',
   '誤答 '+s.ng+'回　時間切れ '+(s.expired||0)+'回',
   '最終出現 '+date(s.last),'最終正解 '+date(s.success),
   s.lastHint&&'最終ヒント後正解 '+date(s.lastHint),
   s.lastExpired&&'最終時間切れ '+date(s.lastExpired),
   s.lastWrong&&'最終誤答 '+date(s.lastWrong)
  ].filter(Boolean).join('\n')
  detail.append(info)
 }
 return detail
}
$('stats').onclick=()=>{
 modal.classList.add('history')
 modal.innerHTML='<div class="historyTop"><h2>学習履歴</h2><button id="backHome" autofocus>タイトルへ</button></div><div id="filters" role="group" aria-label="履歴の絞り込み"></div><small id="historyNote"></small><div class="columns"><span>英単語</span><span>和訳</span></div><div id="entries"></div>'
 $('backHome').onclick=()=>modal.close()
 const list=$('entries')
 const history=studyRows(data.history)
 for(const [key,label,note] of historyViews){
  const items=reviewList(history,key)
  const button=document.createElement('button')
  button.dataset.view=key
  button.textContent=label
  const count=document.createElement('span')
  count.textContent=items.length+'件'
  button.append(count)
  $('filters').append(button)
  button.onclick=()=>{
   for(const btn of $('filters').children)btn.setAttribute('aria-pressed',String(btn===button))
   $('historyNote').textContent=note
   const fragment=document.createDocumentFragment()
   for(const item of items)fragment.append(historyDetail(item))
   list.replaceChildren(items.length?fragment:key==='all'?'プレイするとここに記録されます。':label+'の記録はありません。')
   list.scrollTop=0
   if(data.historyView!==key){data.historyView=key;save()}
  }
 }
 const buttons=[...$('filters').children]
 ;(buttons.find(btn=>btn.dataset.view===data.historyView)||buttons[0]).click()
 modal.showModal()
}
let screenLock=null,requesting=false
function needsScreen(){
 return !document.hidden&&(active||waiting||reviewing)
}
async function syncScreen(){
 if(!needsScreen()){
  const old=screenLock
  screenLock=null
  if(old)await old.release().catch(()=>{})
  return
 }
 if(!navigator.wakeLock||screenLock||requesting)return
 requesting=true
 try{
  const lock=await navigator.wakeLock.request('screen')
  if(!needsScreen()){await lock.release();return}
  screenLock=lock
  lock.addEventListener('release',()=>{
   if(screenLock===lock)screenLock=null
  })
 }catch{
  // Power saving and platform policies can deny a screen lock.
 }finally{requesting=false}
}
window.addEventListener('pageshow',syncScreen)
document.addEventListener('pointerdown',()=>{if(!screenLock&&needsScreen())syncScreen()})

let durationLimit=Infinity,finalTitle=''
const currentPace=()=>pace(data.difficulty,ok)
const generation={fallback:0,held:0}
let deck,blocks,elapsed,due,next,chosen,ok,ng,points,groups,active=false,last,locked,pending,rows
const ctx=document.createElement('canvas').getContext('2d')
ctx.font='bold 16px Arial,sans-serif'
function make(v){
 const el=document.createElement('div')
 el.className='tile'+(v.lang?' jp':'')
 let lines=['']
 for(const c of v.label){
  if(ctx.measureText(lines.at(-1)+c).width>91)lines.push('')
  lines[lines.length-1]+=c
 }
 if(lines.length===2&&lines[1].length<3){
  const cut=Math.ceil(v.label.length/2)
  const parts=[v.label.slice(0,cut),v.label.slice(cut)]
  if(parts.every(t=>ctx.measureText(t).width<=91))lines=parts
 }
 if(v.label==='understand')lines=['under','stand']
 if(v.label==='supermarket')lines=['super','market']
 if(v.label==='environment')lines=['environ','ment']
 const w=Math.max(52,Math.ceil(Math.max(...lines.map(s=>ctx.measureText(s).width)))+20),h=46+20*(lines.length-1)
 el.textContent=lines.join('\n');el.style.width=w-2+'px';el.style.height=h-2+'px'
 const b={el,v,w,h,y:0,rest:false,mistakes:0}
 el.onpointerdown=e=>{if(e.isPrimary&&e.button===0){e.stopPropagation();select(b)}}
 el.onclick=e=>{e.stopPropagation();if(e.detail===0)select(b)}
 return b
}
let sequence=0,excluded=null,practice
data.practice??=previousPractice(data.history)
function learn(v,result){
 if(!battle)notePractice(data.practice,v,result)
}
function missed(a,b){
 if(a.missRecorded)return
 a.missRecorded=true
 learn(a.v.lang?b.v:a.v,'expired')
}
const ages=()=>new Map(blocks.map(b=>[b.v,sequence-b.arrived]))
function place(b,pos,init=false){
 excluded=init?null:excludeRecent(b.v)
 if(!init)sequence++
 practice?.placed(b.v)
 b.arrived=sequence
 const v=b.v
 b.x=pos.x
 if(init){b.y=pos.y;b.rest=true}
 const partner=blocks.find(a=>match(a.v,v))
 if(partner){
  pairAge(partner,b,elapsed,true)
  // Only the older tile owns the timer, even after gravity reorders the board.
  partner.mate=b
 }
 const key=v.lang+v.sense
 const history=battle?{}:data.history
 b.s=history[key]??={label:v.label,answers:[...v.links].map(a=>a.label).join(' / '),n:0,ok:0,ng:0,ms:0}
 b.s.n++;b.s.last=Date.now()
 blocks.push(b);field.append(b.el)
 return true
}
const rail=document.createElement('div'), shape=document.createElement('div'), ghost=document.createElement('div')
rail.id='rail';shape.id='shape';ghost.id='ghost'
rail.append(shape)
const cancelSelection=document.createElement('button')
cancelSelection.id='cancelSelection'
cancelSelection.textContent='選択中 ×'
cancelSelection.setAttribute('aria-label','選択を解除')
cancelSelection.onpointerdown=e=>e.stopPropagation()
cancelSelection.onclick=clear
rail.tabIndex=0
rail.setAttribute('role','slider')
rail.setAttribute('aria-label','落下位置')
rail.setAttribute('aria-valuemax',W)
let preview,target,drag
function aim(){
 if(!preview)return
 const {w,h}=preview
 const pos=landing(w,h,blocks,target)
 preview.pos=pos
 ghost.hidden=!pos
 const x=pos?.x??0
 cancelSelection.classList.toggle('left',x+w/2>W/2)
 shape.style.cssText='width:'+(w-2)+'px;height:'+(h-2)+'px;left:'+(x+1)+'px'
 ghost.style.cssText=shape.style.cssText+';top:'+((pos?.y??0)+1)+'px'
 rail.setAttribute('aria-valuenow',Math.round(x+w/2))
}
function move(e){
 const r=rail.getBoundingClientRect()
 const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
 target=W*({0:x,90:y,180:1-x,270:1-y}[angle])
 aim()
}
rail.onpointerdown=e=>{
 e.stopPropagation()
 if(!active||!preview||!e.isPrimary)return
 drag=e.pointerId;rail.setPointerCapture(drag);move(e)
}
rail.onpointermove=e=>{if(active&&drag===e.pointerId)move(e)}
rail.onlostpointercapture=()=>{drag=null}
rail.onkeydown=e=>{
 if(!active||!preview?.pos||!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault()
 target=preview.pos.x+preview.w/2+(e.key==='ArrowLeft'?-8:8)
 aim()
}
let deadline=null
const danger=()=>blocks.some(a=>a.rest&&a.y<=line+66)
const paired=b=>blocks.some(a=>match(a.v,b.v))
function prepare(penalty=false,force=false){
 const board=blocks.map(a=>a.v)
 const urgent=force||danger()
 const word=urgent&&rescueWord(deck,board,next,ages(),excluded)
 const result=word?{word}:draw(deck[next],board,penalty,ages(),excluded,practice?options=>practice.choose(options,sequence,!penalty):undefined)
 if(!result.word)return null
 const b=make(result.word)
 b.urgent=urgent
 b.fallback=result.fallback
 b.pos=landing(b.w,b.h,blocks,penalty?null:target)
 return b
}
function reserve(){
 preview=prepare()
 if(!preview){
  // A nearly completed stage can run out of words in one language.
  const word=rescueWord(deck,blocks.map(a=>a.v),next,ages())
  if(word){preview=make(word);preview.urgent=true}
 }
 shape.hidden=!preview
 if(!preview){generation.held++;ghost.hidden=true;return}
 aim()
}
function spawn(penalty){
 if(!penalty)aim()
 let b=penalty?(prepare(true)??preview):preview
 if(!b?.pos)return false
 // A manual move or a recently landed tile can change the risk after preview.
 if(!b.urgent&&(danger()||b.pos.y<line)&&!paired(b)){
  b=prepare(penalty,true)
  if(!b?.pos)return false
 }
 b.y=Math.min(0,b.pos.y)
 if(!penalty&&Math.random()<.05){
  b.rare=true
  b.el.classList.add('rare')
 }
 place(b,b.pos)
 step(blocks,0)
 if(b.fallback)generation.fallback++
 if(!penalty){target=null;drag=null}
 next=1-b.v.lang;save();reserve();return true
}
let burst=0,stopLeft=0
function tickPairs(dt,factor){
 const expired=new Set()
 for(const a of blocks){
  const b=a.mate
  if(!b)continue
  const age=advancePair(a,b,elapsed,dt,factor)
  const phase=pairPhase(age)
  if(phase==='warning'){
   const period=warningPeriod(age)
   if(period!==a.period){
    a.period=period
    a.el.style.setProperty('--pulse',period+'ms')
   }
  }
  if(phase===a.phase)continue
  a.phase=phase
  a.el.classList.toggle('warning',phase==='warning')
  if(phase==='frozen'){
   if(chosen===a||chosen===b)clear()
   for(const t of [a,b]){
    t.frozen=true
    t.el.classList.add('frozen')
   }
   missed(a,b)
   const frozenAt=Date.now()
   for(const t of [a,b]){
    t.s.expired=(t.s.expired||0)+1
    t.s.lastExpired=frozenAt
   }
   save()
   record(groups.missed,a,b)
   burst+=C.freezePenalty
   const msg=document.createElement('div')
   msg.className='pop freezeNotice'
   msg.textContent='凍結　＋'+C.freezePenalty+'個'
   field.append(msg);setTimeout(()=>msg.remove(),1300)
  }else if(phase==='expired'){
   expired.add(a);expired.add(b)
  }
 }
 if(expired.size){
  for(const t of expired){
   practice?.expired(t.v,sequence)
   t.el.remove()
  }
  save()
  blocks=blocks.filter(t=>!expired.has(t))
  step(blocks,0)
  if(!preview)reserve()
  else aim()
 }
}
function lastChance(){
 const available=blocks.filter(b=>!b.frozen)
 const playable=available.some(a=>available.some(b=>match(a.v,b.v)))
 if(!playable){
  if(deadline!==null)due=elapsed+currentPace().interval
  deadline=null
  if(blocks.some(a=>!a.rest))return
  // With no room left, put a matching tile in the top strip if necessary.
  const board=blocks.map(a=>a.v)
  const word=rescueWord(deck,board,next,ages(),excluded)??rescueWord(deck,board,next,ages())
  if(!word){
   if(blocks.some(b=>b.frozen))return
   // No valid translation in either language: refresh the stack, preserving score.
   clear();blocks.forEach(b=>b.el.remove());blocks=[]
   for(const v of initial(deck,true,practice?.choose)){const b=make(v);place(b,landing(b.w,b.h,blocks),true)}
  }else{
   const b=make(word),pos=landing(b.w,b.h,blocks)
   b.y=Math.min(0,pos.y)
   place(b,pos);next=1-word.lang
  }
  save();reserve();due=elapsed+currentPace().interval
  return
 }
 if(deadline===null)deadline=elapsed+C.dropInterval
 rail.style.setProperty('--remaining',Math.max(0,(deadline-elapsed)/C.dropInterval)*100+'%')
 if(elapsed>=deadline)finish()
}
let reviewing=false,answer=null
const hint=document.createElement('div')
hint.id='reviewHint'
hint.setAttribute('aria-live','polite')
function clear(){
 chosen?.el.classList.remove('chosen')
 answer?.el.classList.remove('answer')
 chosen=answer=null
 if(reviewing)hint.textContent=blocks.some(paired)?'正解モード　調べたいブロックをタップ':'全ペア消去！ 残った単語もタップで確認できます'
}
function review(){
 modal.close()
 reviewing=true;syncScreen()
 for(const t of blocks)t.el.classList.remove('warning','frozen')
 rail.hidden=ghost.hidden=true
 field.append(hint)
 boardInfo()
 $('pause').textContent='結果へ'
 $('pause').setAttribute('aria-label','結果へ')
 clear()
}
function endReview(){
 reviewing=false;syncScreen()
 clear()
 hint.remove()
 rail.hidden=false
 $('pause').textContent='Ⅱ'
 $('pause').setAttribute('aria-label','一時停止')
}
const categories={missed:'消せなかった単語',wrong:'間違えた単語',slow:'時間がかかった単語',quick:'即答'}
function record(group,a,b){
 const words=b?(a.v.lang?[b,a]:[a,b]).map(t=>t.v.label):translation(a)
 group.set(JSON.stringify(words),words)
}
function translation(tile){
 const {label}=tile.v
 const answers=[...tile.v.links].map(v=>v.label).join(' / ')
 return tile.v.lang?[answers,label]:[label,answers]
}
function wordRow(words){
 const row=document.createElement('div')
 row.className='wordRow'
 for(const text of words){
  const cell=document.createElement('span')
  cell.textContent=text
  row.append(cell)
 }
 return row
}
function showPair(words,note){
 const status=document.createElement('small')
 status.textContent=note
 hint.replaceChildren(wordRow(words),status)
}
function recap(groups,board){
 // Keep the final pairs even after they are removed in answer mode.
 for(const a of board)if(a.mate)record(groups.missed,a,a.mate)
 return Object.entries(categories).map(([key,label])=>{
  const items=groups[key]
  const heading=label+'　'+items.size+'件'
  if(!items.size)return '<div class="emptyGroup">'+heading+'</div>'
  const rows=[...items.values()].map(words=>wordRow(words).outerHTML).join('')
  return '<details class="recap"><summary>'+heading+'</summary><div class="columns"><span>英単語</span><span>和訳</span></div>'+rows+'</details>'
 }).join('')
}
function reveal(b){
 if(!blocks.includes(b))return
 const previous=chosen
 if(b===answer){
  const pair=previous.v.lang?[b,previous]:[previous,b]
  for(const tile of pair)tile.el.remove()
  blocks=blocks.filter(t=>!pair.includes(t))
  clear()
  boardInfo()
  showPair(pair.map(t=>t.v.label),blocks.some(paired)?'✓ 正解':'✓ 全ペア消去！')
  return
 }
 clear()
 if(b===previous)return
 chosen=b
 chosen.el.classList.add('chosen')
 answer=blocks.find(t=>match(t.v,b.v))
 if(answer){
  answer.el.classList.add('answer')
  hint.textContent='光っている答えをタップして消そう'
 }else showPair(translation(b),'盤面に相手なし')
}
// Settle the clock before dispatching any tap or movement at the boundary.
for(const type of ['pointerdown','pointermove','keydown','click']){
 document.addEventListener(type,e=>{
  if(!active||(!battle&&!Number.isFinite(durationLimit)))return
  advance(performance.now())
  if(!active){e.stopImmediatePropagation();e.preventDefault()}
 },true)
}
// Clear on the empty board and the gutters, including the safe-area margins.
document.addEventListener('pointerdown',e=>{
 if(!chosen||(!active&&!reviewing)||modal.open||!e.isPrimary||e.button!==0)return
 if(!e.target.closest('.tile,#rail,button,dialog'))clear()
})
function select(b){
 if(reviewing)return reveal(b)
 if(!active||b.frozen||elapsed<locked||!blocks.includes(b))return
 const a=chosen;clear()
 if(a===b)return
 if(!a||a.v.lang===b.v.lang){chosen=b;b.el.classList.add('chosen');return}
 locked=elapsed+240
 const good=match(a.v,b.v)
 const incoming=a.mate===b?b:a
 const gained=good?pairScore(pairAge(a,b,elapsed,true),!incoming.rest&&!incoming.landed,a.mistakes+b.mistakes):C.incorrectScore
 points+=gained
 const msg=document.createElement('div')
 msg.className='pop';msg.textContent=good?'+'+gained:'×  1個追加'
 msg.style.left=Math.min(b.x,235)+'px';msg.style.top=Math.max(50,b.y)+'px'
 field.append(msg);setTimeout(()=>msg.remove(),660)
 if(good){
  if(deadline!==null)due=elapsed+currentPace().interval
  deadline=null
  if(a.rare||b.rare)stopLeft=5000
  const previous=currentPace()
  ok++
  const updated=currentPace()
  if(updated.level!==previous.level){
   due=elapsed+Math.max(0,due-elapsed)*updated.interval/previous.interval
   msg.textContent+='　速度UP'
   msg.style.left=Math.min(b.x,158)+'px'
  }
  const answeredAt=Date.now()
  const hinted=a.phase==='warning'||b.phase==='warning'
  learn(a.v.lang?b.v:a.v,hinted?'hinted':'quick')
  record(hinted?groups.slow:groups.quick,a,b)
  deck=retirePair(deck,a.v,b.v)
  blocks=blocks.filter(t=>t!==a&&t!==b)
  for(const t of [a,b]){
   if(hinted){
    t.s.hinted=(t.s.hinted||0)+1
    t.s.lastHint=answeredAt
   }
   t.el.remove();t.s.ok++;t.s.success=answeredAt;t.s.ms+=elapsed-t.since
  }
  step(blocks,0)
  if(!deck[0].length){
   if(battle){
    deck=battle.decks[battle.side]
    for(const v of deck.flat())v.solved.clear()
   }else{
    deck=makeDeck()
    practice=soloPicker(deck,data.practice)
   }
   reserve()
  }
  if(!preview||!deck[preview.v.lang].includes(preview.v))reserve()
  else aim()
 }else{
  ng++
  for(const t of [a,b]){
   learn(t.v,'ng')
   t.mistakes++
   t.s.ng++;t.s.lastWrong=Date.now();t.el.classList.add('bad');setTimeout(()=>t.el.classList.remove('bad'),310)
   record(groups.wrong,t)
  }
  pending+=C.penaltyBlockCount
 }
 save()
}
// The safe rectangle is measured in physical screen coordinates before rotation.
const safe=document.createElement('div')
safe.id='safeInsets'
document.body.append(safe)
let flipped=false,angle=0
function resize(){
 const viewport=window.visualViewport
 const width=viewport?.width||innerWidth,height=viewport?.height||innerHeight
 const landscape=width>height&&matchMedia('(pointer:coarse)').matches
 const orientation=screen.orientation?.angle??window.orientation??0
 const base=landscape?(orientation===270||orientation===-90?90:-90):orientation===180?180:0
 angle=(base+(flipped?180:0)+360)%360
 const css=getComputedStyle(safe)
 const [top,right,bottom,left]=['Top','Right','Bottom','Left'].map(k=>parseFloat(css['padding'+k])||0)
 const w=width-left-right,h=height-top-bottom
 const logicalWidth=landscape?h:w,logicalHeight=landscape?w:h
 const root=document.documentElement.style
 const set=(k,v)=>root.setProperty('--'+k,v+'px')
 set('cx',(viewport?.offsetLeft||0)+left+w/2)
 set('cy',(viewport?.offsetTop||0)+top+h/2)
 set('lw',logicalWidth);set('lh',logicalHeight)
 set('vw',logicalWidth/100);set('vh',logicalHeight/100)
 set('bgW',landscape?height+Math.abs(top-bottom):width+Math.abs(left-right));set('bgH',landscape?width+Math.abs(left-right):height+Math.abs(top-bottom))
 root.setProperty('--angle',angle+'deg')
 if($('play').hidden)return
 const scale=Math.max(.1,Math.min((logicalWidth-24)/W,(logicalHeight-149)/(H+78),1.32))
 $('frame').style.paddingTop=78*scale+'px'
 $('frame').style.width=W*scale+'px';$('frame').style.height=H*scale+'px'
 $('boardInfo').style.width=document.querySelector('header').style.width=W*scale+6+'px'
 field.style.transform='scale('+scale+')'
}
function lockPortrait(){
 try{screen.orientation?.lock?.('portrait-primary')?.catch(()=>{})}catch{}
}
function syncView(){
 flipped=!!(battle?.side===1&&data.faceToFace)
 resize()
}
function settleView(){
 if(window.scrollY||window.scrollX)window.scrollTo(0,0)
 resize()
 requestAnimationFrame(resize)
 setTimeout(resize,350)
 setTimeout(resize,800)
}
window.addEventListener('resize',resize)
window.addEventListener('orientationchange',settleView)
window.addEventListener('pageshow',settleView)
screen.orientation?.addEventListener?.('change',settleView)
window.visualViewport?.addEventListener('resize',resize)
window.visualViewport?.addEventListener('scroll',resize)
if(window.ResizeObserver)new ResizeObserver(resize).observe(safe,{box:'border-box'})
function boardInfo(){
 const count=blocks.filter(t=>t.mate&&(reviewing||!t.frozen)).length
 if($('pairCount').textContent!==String(count))$('pairCount').textContent=count
 $('stopInfo').hidden=reviewing||stopLeft<=0
 if(stopLeft>0)$('stopInfo').textContent='Ⅱ 停止中 '+(Math.ceil(stopLeft/100)/10).toFixed(1)+'秒'
}
function render(){
 boardInfo()
 for(const b of blocks)b.el.style.transform='translate('+(b.x+1)+'px,'+(b.y+1)+'px)'
 $('speed').textContent='正解'
 $('score').textContent=points;$('count').textContent=ok;$('time').textContent=battle?(Math.ceil((battle.round*TURN-elapsed)/100)/10).toFixed(1):Number.isFinite(durationLimit)?clock(Math.ceil((durationLimit-elapsed)/1000)*1000):clock(elapsed)
 $('time').classList.toggle('hurry',(battle?battle.round*TURN:durationLimit)-elapsed<=5000)
}
function loop(){
 advance(performance.now())
 requestAnimationFrame(loop)
}
function advance(now){
 if(waiting){
  remainingWait=Math.max(0,remainingWait-Math.max(0,now-last));last=now
  $('handoff').textContent=Math.ceil(remainingWait/1000)
  if(!remainingWait)playTurn()
  return
 }
 if(!active)return
 const limit=battle?battle.round*TURN:durationLimit
 const until=Math.min(limit,elapsed+Math.max(0,now-last))
 last=now
 // Substep long frames without letting the outgoing player exceed the turn limit.
 while(active&&elapsed<until){
  const dt=Math.min(100,until-elapsed)
  elapsed=Math.min(until,elapsed+dt)
  if(!battle&&elapsed>=limit){
   render();finish(data.duration+'分間クリア！');return
  }
  // Keep answering and turn clocks live while board time is suspended.
  const stopped=Math.min(stopLeft,dt)
  if(stopped){
   stopLeft-=stopped
   due+=stopped
   if(deadline!==null)deadline+=stopped
   for(const tile of blocks)if(tile.since!=null)tile.relief=(tile.relief||0)+stopped
  }
  if(dt>stopped)simulate(dt-stopped)
 }
 if(!active)return
 render()
 if(battle&&elapsed>=limit)turnEnd()
}
function simulate(dt){
  // Keep the existing fraction of the countdown when the board changes.
  const factor=crowdFactor(blocks.length)
  if(deadline===null)due+=dt*(1-1/factor)
  rail.style.setProperty('--remaining',Math.max(0,(due-elapsed)/currentPace().interval)*100+'%')
  tickPairs(dt,factor)
  // Spawn in a single frame where possible. Retry only after the entry clears.
  while(burst>0){
   if(blocks.some(b=>b.rest&&b.y<line)||!spawn(true))break
   burst--
  }
  if(!preview&&!blocks.some(paired)){
   // Remaining words can conflict when only a few pairs are left.
   clear();blocks.forEach(b=>b.el.remove());blocks=[]
   reserve()
   due=elapsed+currentPace().interval
  }
  const moving=blocks.some(b=>!b.rest)
  const over=step(blocks,dt/1000,currentPace().speed)
  if(moving&&preview&&(!preview.pos||blocks.every(b=>b.rest)||blocks.some(b=>!b.rest&&b.y<100)))aim()
  rail.classList.toggle('critical',over)
  if(over)lastChance()
  else if(deadline!==null){deadline=null;due=elapsed+currentPace().interval}
  else if(burst>0){ /* Wait for entry space before resuming normal drops. */ }
  else if(pending){if(spawn(true)||!preview)pending--}
  else if(elapsed>=due&&spawn(false))due+=currentPace().interval
}
const TURN=30000,WAIT=4000,ROUNDS=5
const labels=['先攻','後攻']
let battle=null,versus=false,waiting=false,remainingWait=0
function mode(value){
 versus=value
 $('duration').hidden=value
 $('duelMode').hidden=!value
 $('solo').setAttribute('aria-pressed',String(!value))
 $('duel').setAttribute('aria-pressed',String(value))
 $('start').textContent=value?'▶　対戦スタート':'▶　スタート'
}
$('solo').onclick=()=>mode(false)
$('duel').onclick=()=>mode(true)
function snapshot(){
 return {deck,blocks,elapsed,due,next,chosen,ok,ng,points,groups,locked,pending,
  sequence,excluded,preview,target,deadline,burst,stopLeft}
}
function restore(state){
 ;({deck,blocks,elapsed,due,next,chosen,ok,ng,points,groups,locked,pending,
  sequence,excluded,preview,target,deadline,burst,stopLeft}=state)
 drag=null
 field.replaceChildren(rail,ghost,cancelSelection,...blocks.map(b=>b.el))
 rail.classList.toggle('critical',deadline!==null)
 shape.hidden=ghost.hidden=!preview
 aim();render()
}
function statusBar(){
 $('player').hidden=!battle
 $('timeTitle').textContent=battle?'残り秒':data.duration?'残り時間':'タイム'
 $('time').className=battle?'turn':''
 if(battle){
  document.body.dataset.side=battle.side
  $('side').textContent=labels[battle.side]
  $('round').textContent=battle.round+'/'+(battle.survival?'∞':ROUNDS)
 }else delete document.body.dataset.side
 syncView()
}
function start(){
 if(battle){battle=null;statusBar()}
 if(!versus){begin();return}
 popup('ふたり対戦',`<p>先攻は青、後攻はオレンジ。各30秒で落下中でも停止し、4秒で交代します。次の自分の番で同じ位置から再開します。</p>
 <fieldset id="seating"><legend>交代方法</legend>
 <label><input type="radio" name="seat" value="pass"><span>手渡し<small>画面の向きを変えずに端末を渡す</small></span></label>
 <label><input type="radio" name="seat" value="face"><span>向かい合う<small>端末を置いたまま交代時に180°回転</small></span></label>
 </fieldset><small>${data.duelMode==='survival'?'エンドレス対決。先にゲームオーバーになった方が負けです。':'全5ラウンドの合計点で勝負。ゲームオーバー時はそのラウンドの後攻までで終了します。'}</small>`,{'先攻から開始':begin,'タイトルへ':home})
 modal.querySelector('[value="'+(data.faceToFace?'face':'pass')+'"]').checked=true
 $('seating').onchange=e=>{data.faceToFace=e.target.value==='face';save()}
}
function begin(){
 durationLimit=!versus&&data.duration?data.duration*60000:Infinity
 lockPortrait()
 modal.close()
 active=false;waiting=false
 $('home').hidden=true;$('play').hidden=false
 const all=makeDeck()
 battle=versus?{survival:data.duelMode==='survival',side:0,round:1,states:[],decks:splitDeck(all),ended:false}:null
 statusBar()
 if(battle)passTo(0)
 else{newBoard(all);resume()}
}
function newBoard(pool){
 deadline=null;chosen=null;rail.classList.remove('critical')
 field.replaceChildren(rail,ghost,cancelSelection);target=drag=null;blocks=[];groups=Object.fromEntries(Object.keys(categories).map(key=>[key,new Map()]))
 stopLeft=burst=sequence=elapsed=next=ok=ng=points=locked=pending=0;due=C.dropInterval
 deck=pool
 practice=battle?null:soloPicker(deck,data.practice)
 for(const v of initial(deck,false,practice?.choose)){const b=make(v);place(b,landing(b.w,b.h,blocks),true)}
 reserve();save();render()
}
function passTo(side){
 active=false;waiting=true;remainingWait=WAIT;syncScreen()
 battle.side=side
 statusBar()
 document.body.classList.add('passing')
 const scores=battle.states.map((s,i)=>labels[i]+' '+s.points+'点').join('　')
 popup(labels[side]+'の番です','第'+battle.round+'ラウンド ／ '+(battle.survival?'∞':ROUNDS)+'<b id="handoff">4</b>開始までの秒数<br><small>'+scores+'</small>',{'一時停止':pause})
 last=performance.now()
}
function playTurn(){
 waiting=false
 document.body.classList.remove('passing')
 modal.close()
 const state=battle.states[battle.side]
 if(state)restore(state)
 else newBoard(battle.decks[battle.side])
 resume()
}
function turnEnd(ended=false){
 active=false
 battle.ended ||= ended
 battle.states[battle.side]=snapshot()
 if(ended&&battle.survival){
  battle.loser=battle.side
  return results()
 }
 if(!battle.side)return passTo(1)
 if(battle.ended||(!battle.survival&&battle.round===ROUNDS))return results()
 battle.round++
 passTo(0)
}
function results(){
 syncScreen()
 const [a,b]=battle.states
 const winner=battle.survival?labels[1-battle.loser]+'の勝ち！':a.points===b.points?'引き分け':labels[+(a.points<b.points)]+'の勝ち！'
 const high=Math.max(a.points,b?.points??0)
 const player=b?.points===a.points?'両者':labels[+(high>a.points)]
 const summary=battle.states.map((s,i)=>'<p>'+labels[i]+'　<strong>'+s.points+' 点</strong>　正解 '+s.ok+'　誤答 '+s.ng+'</p>'+recap(s.groups,s.blocks)).join('')
 const buttons={'もう一度対戦':start,'先攻の正解モード':()=>inspectSide(0)}
 if(b)buttons['後攻の正解モード']=()=>inspectSide(1)
 buttons['タイトルへ']=home
 popup(winner,award(high,player)+(battle.survival?'<small>'+labels[battle.loser]+'がゲームオーバー</small>':'')+summary,buttons)
}
function inspectSide(side){
 battle.side=side;statusBar();restore(battle.states[side]);review()
}
function home(){
 active=waiting=false;battle=null;syncScreen()
 document.body.classList.remove('passing')
 statusBar();modal.close();$('play').hidden=true;$('home').hidden=false
 if(updateReady)location.reload()
}
function resume(){modal.close();last=performance.now();active=true;syncScreen()}
function finish(title='ゲームオーバー'){
 if(battle)return turnEnd(true)
 for(const a of blocks)if(a.mate)missed(a,a.mate)
 save()
 active=false;syncScreen();finalTitle=title
 popup(title,award(points)+'<strong>'+points+' 点　'+clock(elapsed)+'</strong><p>正解 '+ok+' 回　誤答 '+ng+' 回　正答率 '+(ok+ng?Math.round(100*ok/(ok+ng))+'%':'—')+'</p>'+recap(groups,blocks),{'正解モード':review,'再挑戦':start,'タイトルへ':home})
}
function pause(){
 if(waiting){
  waiting=false;syncScreen()
  popup('交代を一時停止','次は'+labels[battle.side]+'です',{'交代を再開':()=>passTo(battle.side),'タイトルへ':home})
  return
 }
 if(!active)return
 advance(performance.now())
 if(!active){if(waiting)pause();return}
 active=false;syncScreen();popup('一時停止',clock(elapsed)+'　'+points+' 点',{'つづける':resume,'タイトルへ':home})
}
$('pause').onclick=()=>{
 if(reviewing){endReview();if(battle)return results();finish(finalTitle)}
 else pause()
}
modal.oncancel=e=>{if($('credits')){e.preventDefault();settings();return}if(!$('play').hidden)e.preventDefault()}
document.onvisibilitychange=()=>{if(document.hidden)pause();syncScreen()}
syncView()
$('start').disabled=true
let updateReady=false
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 const sw=navigator.serviceWorker
 const checkVersion=()=>sw.controller?.postMessage('version')
 sw.addEventListener('message',({data})=>{
  if(data?.wordDropVersion&&data.wordDropVersion!==$('version').textContent){
   updateReady=true
   if(!$('home').hidden)location.reload()
  }
 })
 sw.addEventListener('controllerchange',checkVersion)
 sw.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  checkVersion()
  function watchUpdate(){
   reg.waiting?.postMessage('activate')
   const worker=reg.installing
   worker?.addEventListener('statechange',()=>{
    if(worker.state==='installed')worker.postMessage('activate')
   })
  }
  watchUpdate()
  reg.addEventListener('updatefound',watchUpdate)
  const refresh=()=>{if(navigator.onLine)reg.update().catch(()=>{})}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})
  window.addEventListener('online',refresh)
 }).catch(()=>{})
}
let senior,conflicts,senses
function makeDeck(){
 return senseDeck(vocabulary(rows,senior,data.level),data.level,conflicts,senses)
}
Promise.all(['words.json','senior.json','conflicts.json','senses.json'].map(path=>fetch(path).then(r=>r.json()))).then(d=>{
 ;[rows,senior,conflicts,senses]=d
 migrateSenses(data,vocabulary(rows,senior,9))
 save()
 $('start').disabled=false;$('start').onclick=start;requestAnimationFrame(loop)
}).catch(()=>popup('教材を読み込めません','通信を確認し、再読み込みしてください。'))
