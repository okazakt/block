import {storagePrefix} from './environment.mjs'
import {playMusic} from './music.mjs'
// Each cue uses the selected short sample. Pitch offsets are in semitones.
export const cues={
 menu:['メニュー決定','Menu','메뉴',.35,0],
 start:['スタート','Start','시작',.65,0,4,7],
 tap:['ブロック選択','Select','선택',.36,3],
 cancel:['選択解除','Deselect','선택 취소',.32,1,-5],
 skip:['スキップ','Skip','건너뛰기',.37,9,2],
 drop:['落下開始','Drop','낙하',.2,-3],
 land:['着地','Landing','착지',.18,-9],
 correct:['正解・ペア消去','Match','정답',.63,0,7],
 quick:['即答','Quick match','빠른 정답',.63,4,11,16],
 combo:['5コンボごと','Every 5 combos','5콤보마다',.66,0,4,7,12],
 miss:['誤答','Miss','오답',.52,-4,-10],
 hint:['ヒント表示','Hint','힌트',.29,9,7],
 hinted:['ヒント後の正解','After hint','힌트 후 정답',.5,0,4],
 expired:['時間切れ','Timeout','시간 초과',.44,0,-5,-9],
 stone:['時間切れペアの処理','Stone pair','돌 짝',.39,-9,-2],
 glass:['透明ブロック消去','Glass cleared','유리 제거',.37,12,7,14],
 rare:['銀色ブロック出現','Silver tile','은색 블록',.41,7,12,19],
 faster:['速度アップ','Faster','속도 증가',.44,-2,3,7],
 slower:['速度ダウン','Slower','속도 감소',.44,7,3,-2],
 danger:['ピンチ突入','Danger','위기',.48,-5,-5],
 pause:['一時停止','Pause','일시 정지',.4,5,0],
 resume:['再開','Resume','계속',.4,0,5],
 turn:['対戦の交代','Switch player','순서 교대',.52,-2,5,2],
 end:['ゲームオーバー','Game over','게임 오버',.57,4,0,-3,-8],
 finish:['クリア・任意終了','Finish','완료',.57,0,4,7,9],
 record:['自己ベスト','New record','신기록',.62,0,7,12,16,19]
}
const defaults={
 menu:'B',start:'A',tap:'B',cancel:'B',skip:'A',drop:'-',land:'-',
 correct:'B',quick:'B',combo:'B',miss:'B',hint:'-',hinted:'B',
 expired:'-',stone:'B',glass:'-',rare:'-',faster:'C',slower:'C',
 danger:'-',pause:'B',resume:'B',turn:'B',end:'B',finish:'B',record:'B'
}
export const banks='ABC-'
const tracks={sky:'Pixel Plaza',moon:'Moonlit Village',dash:'Arcade Dash'}
// Keep the existing balance through the default (45). Higher settings
// provide extra headroom for listening alongside other apps.
export function liveBoost(level){
 return 1+4*Math.max(0,(level-45)/55)**2
}

// Web Audio clamps a WaveShaper's input at +/-1, so scale the mix down
// first. Leave quiet sounds untouched and round off only the peaks.
export function playbackBus(ctx){
 const mix=ctx.createGain(),limit=ctx.createWaveShaper()
 mix.gain.value=1/16
 limit.curve=Float32Array.from({length:8193},(_,i)=>{
  const x=(i-4096)/256
  if(Math.abs(x)<=.65)return x
  return Math.sign(x)*(.65+.30*Math.tanh((Math.abs(x)-.65)/.30))
 })
 mix.connect(limit).connect(ctx.destination)
 return mix
}

export function soundEngine(logCue){
 const key=storagePrefix+'pairwords-sound-1'
 let prefs={}
 try{prefs=JSON.parse(localStorage.getItem(key))||{}}catch{}
 const config={fx:45,bgm:30,fxOn:true,bgmOn:true,...prefs,choices:{...defaults,...prefs.choices}}
 function persist(){try{localStorage.setItem(key,JSON.stringify(config))}catch{}}
 if(!Object.hasOwn(tracks,config.track))config.track='sky'
 let generation=0,cueCount=0
 let ctx,beat,music,output
 const buffers={},active=new Set(),last={}
 // Set ambient before constructing Web Audio and before resuming after interruption.
 // Do not activate a playback session, request a microphone or use silent media.
 function unlock(){
  try{
   if(navigator.audioSession&&navigator.audioSession.type!=='ambient')navigator.audioSession.type='ambient'
  }catch{}
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)()
    output=playbackBus(ctx)
    music=ctx.createGain()
    music.connect(output)
    music.gain.value=config.bgm/100
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
   return true
  }catch{return false}
 }
 function load(id){
  return buffers[id]??=fetch('./sounds/'+id+'.wav')
   .then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
   .then(bytes=>ctx.decodeAudioData(bytes))
   .catch(()=>{delete buffers[id];return null})
 }
 function silence(){
  generation++
  for(const node of active)node.stop()
  active.clear()
 }
 async function cue(name,preview){
  cueCount++
  const bank=preview||config.choices[name]
  if(!cues[name]||!bank||bank==='-'||document.hidden)return
  const now=performance.now()
  if(!preview&&now-last[name]<(name==='danger'?3000:name==='hint'?1500:65))return
  last[name]=now
  if(!preview){
   logCue?.(name)
   if(!config.fxOn||!config.fx)return
  }
  if(preview){silence();if(!unlock())return}
  if(!ctx)return
  const ticket=generation
  const buffer=await load(bank)
  if(ticket!==generation||!buffer||document.hidden||(!preview&&(!config.fxOn||!config.fx||performance.now()-now>450)))return
  // External music isn't in the export, so this boost is live only.
  const level=config.fx||45
  schedule(name,bank,buffer,output,active,ctx.currentTime,level*liveBoost(level))
 }
 function schedule(name,bank,buffer,output,nodes,start,level){
  const [,,,volume,...notes]=cues[name]
  const long=['start','end','finish','record','turn','danger'].includes(name)
  const spacing=long ? .133 : bank==='B' ? .058 : bank==='C' ? .088 : .074
  const length=long ? .29 : notes.length===1 ? .115 : .17
  const gainLevel=volume*level/100
  notes.forEach((note,i)=>{
   const at=start+i*spacing
   const node=ctx.createBufferSource(),gain=ctx.createGain()
   node.buffer=buffer
   node.playbackRate.value=2**(note/12)
   gain.gain.setValueAtTime(gainLevel,at)
   gain.gain.setValueAtTime(gainLevel,at+length*.58)
   gain.gain.linearRampToValueAtTime(0,at+length)
   node.connect(gain).connect(output)
   node.onended=()=>nodes.delete(node)
   nodes.add(node)
   node.start(at);node.stop(at+length)
  })
 }
 // Export has its own output bus. Never capture the microphone, preview,
 // external music or any unrelated sounds playing on the device.
 async function movieAudio(plan,selection){
  if(!selection.fx&&!selection.bgm)return null
  if(!unlock()||!ctx.createMediaStreamDestination)throw Error('Audio recording unavailable')
  if(ctx.state!=='running')await ctx.resume()
  const events=selection.fx?plan.sounds.filter(e=>config.choices[e.name]!=='-'):[]
  const samples={}
  await Promise.all([...new Set(events.map(e=>config.choices[e.name]))].map(async bank=>{
   samples[bank]=await load(bank)
   if(!samples[bank])throw Error('Missing sound')
  }))
  const dest=ctx.createMediaStreamDestination(),bus=ctx.createGain()
  bus.connect(dest)
  const nodes=new Set()
  let tune
  return {
   track:dest.stream.getAudioTracks()[0],
   start(){
    const now=ctx.currentTime,end=now+plan.out/1000
    bus.gain.setValueAtTime(1,end-.65)
    bus.gain.linearRampToValueAtTime(0,end)
    if(selection.bgm){
     const level=ctx.createGain()
     level.gain.value=(config.bgm||30)/100
     level.connect(bus)
     tune=playMusic(ctx,level,config.track)
    }
    for(const {name,ms} of events){
     const bank=config.choices[name]
     schedule(name,bank,samples[bank],bus,nodes,now+ms/1000,config.fx||45)
    }
   },
   stop(){
    tune?.stop()
    for(const node of nodes)node.stop()
    bus.disconnect()
    dest.stream.getTracks().forEach(t=>t.stop())
   }
  }
 }
 function background(on,volume=config.bgmOn?config.bgm:0){
  if(music)music.gain.value=volume/100
  if(!on||!volume||document.hidden){
   beat?.stop();beat=null;return
  }
  if(!ctx||beat)return
  beat=playMusic(ctx,music,config.track)
 }
 function prime(){
  if((config.fxOn&&config.fx||config.bgmOn&&config.bgm)&&unlock()){
   if(config.fxOn&&config.fx)for(const b of "ABC")load(b)
  }
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){silence();background(false)}
 })
 return {get cueCount(){return cueCount},config,movieAudio,persist,unlock,prime,cue,background,silence}
}

export function soundPanel(root,engine,lang=0,kids=false){
 const {config,persist,prime,cue,background,silence}=engine
 const tr=(ja,en,ko)=>[ja,en,ko][lang]
 root.className='soundPanel'
 root.innerHTML='<p></p><div class="levels"></div><button class="listen"></button><h3></h3><div class="soundRows"></div><button class="copySound"></button><textarea readonly hidden></textarea>'
 root.querySelector('p').textContent=tr('音楽アプリと一緒に使うときはBGMをオフに。A・B・Cを押すと試聴して選択できます。オフ・音量0でも試聴音が鳴ります。','Turn music off to listen to another app. Tap A, B or C to hear and select, even when off or at volume 0.','다른 앱 음악과 함께 들으려면 BGM을 끄세요. 꺼져 있거나 음량이 0이어도 A, B, C를 누르면 소리를 듣고 선택할 수 있어요.')
 const picker=document.createElement('select')
 picker.setAttribute('aria-label',tr('BGMの曲','Music track','배경 음악 선택'))
 for(const [id,title] of Object.entries(tracks))picker.add(new Option(title,id))
 picker.value=config.track
 const listen=root.querySelector('.listen')
 listen.before(picker)
 picker.onchange=()=>{
  background(false)
  config.track=picker.value
  persist()
  area.hidden=true
  if(preview){engine.unlock();background(true,config.bgm||20)}
 }
 let preview=false
 const refresh=()=>{listen.textContent=preview?tr('■ BGM停止','■ Stop music','■ BGM 정지'):tr('▶ BGM試聴','▶ Preview music','▶ BGM 미리 듣기')}
 refresh()
 for(const key of ['fx','bgm']){
  const label=document.createElement('label')
  label.textContent=key==='fx'?tr(kids?'こうかおん':'効果音','Effects','효과음'):'BGM'
  const slider=document.createElement('input'),value=document.createElement('output')
  slider.type='range';slider.min=0;slider.max=100;slider.step=5
  slider.value=config[key]
  value.textContent=slider.value
  slider.oninput=()=>{
   area.hidden=true
   config[key]=Number(slider.value)
   value.textContent=slider.value
   persist()
   if(key==='bgm'&&preview){
    if(!config.bgm)preview=false
    background(preview,config.bgm);refresh()
   }
   if(key==='fx'&&!config.fx)silence()
  }
  slider.onchange=()=>{
   if(!config.fxOn||!config.fx)return
   prime()
   cue(key==='fx'?'tap':'menu')
  }
  const toggle=document.createElement('button'),flag=key+'On'
  toggle.type='button'
  toggle.setAttribute('role','switch')
  toggle.setAttribute('aria-label',label.textContent)
  const update=()=>{
   toggle.textContent=config[flag]?'ON':'OFF'
   toggle.setAttribute('aria-checked',String(config[flag]))
  }
  toggle.onclick=()=>{
   config[flag]=!config[flag]
   if(!config[flag]){
    if(key==='fx')silence()
    else{preview=false;background(false);refresh()}
   }
   area.hidden=true;update();persist()
  }
  update()
  const row=document.createElement('div')
  label.append(slider,value)
  row.append(label,toggle)
  root.querySelector('.levels').append(row)
 }
 listen.onclick=()=>{
  preview=!preview
  if(preview)engine.unlock()
  background(preview,config.bgm||20);refresh()
 }
 root.querySelector('h3').textContent=tr('A 木音　B 電子音　C ガラス　– 無音','A Wood · B Arcade · C Glass · – Off','A 나무 · B 전자음 · C 유리 · – 끄기')
 const area=root.querySelector('textarea')
 for(const [name,info] of Object.entries(cues)){
  const row=document.createElement('div')
  const title=document.createElement('span')
  title.textContent=info[lang]
  row.append(title)
  function update(){
   for(const b of row.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.bank===config.choices[name]))
  }
  for(const bank of banks){
   const b=document.createElement('button')
   b.dataset.bank=bank
   b.textContent=bank==='-'?'–':bank
   b.setAttribute('aria-label',info[lang]+' '+bank)
   b.onclick=()=>{
    config.choices[name]=bank;persist()
    area.hidden=true
    if(bank==='-')silence()
    else cue(name,bank)
    update()
   }
   row.append(b)
  }
  update()
  root.querySelector('.soundRows').append(row)
 }
 const copy=root.querySelector('.copySound')
 copy.textContent=tr('選択結果をコピー','Copy choices','선택 결과 복사')
 copy.onclick=async()=>{
  area.value=Object.entries(cues).map(([k,v])=>v[lang]+' '+config.choices[k]).join('\n')+'\nFX '+config.fx+(config.fxOn?'':' OFF')+' / BGM '+config.bgm+(config.bgmOn?'':' OFF')+' '+tracks[config.track]
  area.hidden=false;area.select()
  try{await navigator.clipboard.writeText(area.value)}catch{}
 }
 return ()=>{preview=false;background(false);silence()}
}
