import {drawJelly,settleMs,pressure,contact} from './jelly.mjs'
import {rotation,recordContrast} from './variation.mjs'
import {adaptivePool,drawsLeft,wardrobe,drawPart,ownsPart,baseLook,pairLooks,randomCostume,costume,goals,rarities,partRank,rewardState,bestLevel,courseBadge,memoryState,memoryList,studyPool,nextReview,flagMiss,dueWord,recallWeight,growthStep,growthTime,growthVisualTime,drawGrowth} from './growth.mjs'
import {fireTime,fireworks} from './fireworks.mjs'
import {preview as testEnvironment,storagePrefix} from './environment.mjs'
import {appearance,appearancePanel,paintTheme} from './appearance.mjs'
import {soundEngine,soundPanel} from './sound.mjs'
const sound=soundEngine(name=>replay?.audio(elapsed,name))
// Capture the original control before a dialog rebuilds its DOM. Only play
// the fallback after the action, so its own cue (even muted) takes priority.
const menuClicks=new WeakMap()
document.addEventListener('click',e=>{
 if(!e.isTrusted)return
 const button=e.target.closest('button,summary,[role="button"],[role="tab"],input[type="button"],input[type="submit"]')
 if(button?.matches(':disabled,[aria-disabled="true"]'))return
 if(button?.closest('.soundRows,.listen,.tile'))return
 sound.prime()
 if(button&&button.onclick!==start&&!button.matches('#skip,#cancelSelection')){
  menuClicks.set(e,sound.cueCount)
 }
},true)
document.addEventListener('click',e=>{
 if(menuClicks.get(e)!==sound.cueCount)return
 sound.prime()
 sound.cue('menu')
})
import {highlights,movieButton,canSuggestMovie,boardPoint,pendingMovie,forgetMovie} from './highlights.mjs'
let replay,reopened,resultClips
function recordFrame(force=false){
 replay?.capture(elapsed,frozenReviews.size?blocks.filter(b=>!frozenReviews.has(b)).concat([...frozenReviews.values()]):blocks,preview,chosen,points,combo,force,ok,due,currentPace().interval,rail.classList.contains("critical"),!canSkip())
}
import {library,customManager,isCustom,customSense,customDeck} from './custom.mjs'
import * as KO from './ko.mjs'
import {installGuide} from './install.mjs'
import * as EN from './en.mjs'
import {languageFor,adultCourses,childCourses,showReadings,reading,guides,labels as childLabels} from './kids.mjs'
import {autoGroups,autoPaths,autoDefaults,autoPool,autoProfile,englishKorean,kidsKorean,englishKidsKorean,isKoreanPicture,firstCorrect,progressResult,courses,koreanCourses,buildCourse,japaneseDisplay} from './courses.mjs'
import {loadProgress,progressWriter,exportProgress,parseBackup,restoreProgress} from './progress.mjs'
import {analytics,analysisView,numberText,answerColors} from './analytics.mjs'
let statsStore,scored=false
import {spaceBeginner,spacedOptions,practiceDefaults,practiceRules,beginnerPressure,beginnerSkip,clearBeginnerSkip,beginnerPick,linkCopies,beginnerDraw,beginnerPool,beginnerStart,beginnerAttempt,manualPaces,duelPick,assistedTap,decodeProgress,defaultMix,nearestGlass,warningPeriod,previousPractice,notePractice,soloPicker,config as C,initial,draw,step,match,W,H,line,maxTileHeight,priorityPartner,rescueWord,landing,pairPhase,excludeRecent,retirePair,difficulties,setDifficulty,splitDeck,pairAge,advancePair,gamePace,pairScore,crowdFactor,studyRows,reviewList} from './engine.mjs'
const silverRate=0.01
const $=id=>document.getElementById(id)
const modal=$('modal'),field=$('field')
// Storage stays independent of the service worker's release-specific caches.
const storageKey=storagePrefix+'drop1'
const data={history:{},level:null,faceToFace:false,difficulty:'beginner',duration:0,...decodeProgress(localStorage.getItem(storageKey))}
if(!Object.hasOwn(difficulties,data.difficulty))data.difficulty='easy'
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
let writer,lastSettings
function storageWarning(failed){
 if(!failed){$('saveWarning')?.remove();return}
 if($('saveWarning'))return
 const warning=document.createElement('div')
 warning.id='saveWarning'
 warning.setAttribute('role','alert')
 warning.textContent=(ko?'저장 공간과 브라우저 설정을 확인해 주세요.':en?'Unable to save. Check available space and browser storage.':'保存できませんでした。空き容量とブラウザの保存設定をご確認ください。')
 document.body.append(warning)
}
function save(){
 if(!writer)return
 writer.flush()
 const {history,practice,...settings}=data
 const raw=JSON.stringify(settings)
 if(raw===lastSettings)return
 try{localStorage.setItem(storageKey,raw);lastSettings=raw}
 catch{storageWarning(true)}
}
if(![0,5,10,'endless'].includes(data.duration))data.duration=0
if(!Number.isInteger(data.speedStep)||!manualPaces[data.speedStep-1])data.speedStep=5
data.duelMode??='fixed'
data.language=languageFor(data.language,navigator.languages?.length?navigator.languages:[navigator.language||'ja'])
import {telemetry} from './telemetry.mjs'
const usage=telemetry(data.language)
data.level??=autoDefaults[data.language]
const child=data.language==='JPこども'
const koKids=data.language==='KO-kids'
const ko=koKids||data.language==='KO'
const enKids=data.language==='EN-kids'||koKids
const en=ko||enKids||data.language==='EN'
const jp=data.language==='JP'
const kidsLanguage=id=>id==='JPこども'||id==='EN-kids'||id==='KO-kids'
if(jp||data.language==='EN'||data.language==='KO'){
 const publisher=document.querySelector('meta[name="google-adsense-account"]')?.content
 if(!testEnvironment&&publisher){
  const ads=document.createElement('script')
  ads.async=true
  ads.crossOrigin='anonymous'
  ads.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+publisher
  document.head.append(ads)
 }
}
data.difficultyByLanguage??={}
if(!Object.hasOwn(data.difficultyByLanguage,data.language)&&kidsLanguage(data.language)&&data.difficulty==='easy')data.difficulty='beginner'
data.difficultyByLanguage[data.language]=data.difficulty
setDifficulty(data.difficulty)
const beginner=()=>data.difficulty==='beginner'
const custom=library()
const customUI=customManager({state:custom,popup,settings,refresh:refreshCourses,en,ko})
const customNames=()=>custom.items.map(({id,title})=>[id,title,'custom'+id])
const customColumns=ko?['앞면','뒷면']:en?['Front','Back']:['おもて','うら']
const targetOf=id=>isCustom(id)?'custom':id>=400?KO.target(id):id>=200?'ko':'en'
const target=()=>targetOf(data.level)
const primary=ko?(koKids?KO.kidsJapanese:KO.japanese):enKids?EN.kidsCourses:en?EN.englishCourses:child?childCourses(courses):adultCourses(courses)
const secondary=ko?(koKids?KO.kidsEnglish:KO.english):enKids?englishKidsKorean:en?englishKorean:child?kidsKorean:koreanCourses
const groupsByLanguage=ko?{ja:primary,english:secondary,...(koKids?{hangul:KO.hangul}:{})}:{en:primary,ko:secondary}
const autoCourses=new Map()
const autoLabel=ko?'맞춤 학습':en?'Auto':'おまかせ'
for(const [scope,list] of Object.entries(groupsByLanguage)){
 const id=autoGroups[data.language][scope]
 const path=autoPaths[id].map(n=>list.find(r=>r[0]===n))
 const row=[id,autoLabel,path.map(r=>r[2]).join(' ')]
 autoCourses.set(id,{path,row})
 groupsByLanguage[scope]=[row,...list]
}
const automatic=()=>autoCourses.has(data.level)
// A pair shared by multiple courses (e.g. P1 and J1) counts only at its first stage.
function autoStages(id){
 const route=autoCourses.get(id)
 if(!route.stages){
  const seen=new Set()
  route.stages=route.path.map(row=>progressKeys[row[2]].filter(key=>{
   if(seen.has(key))return false
   seen.add(key)
   return true
  }))
 }
 return route.stages
}
function estimate(id){
 const path=autoCourses.get(id).path
 const result=autoProfile(autoStages(id),data.practice,data.history,kidsLanguage(data.language))
 const {index}=result
 const name=path[index][1]
 const description=wording(child?'いまは「'+name+'」が ちゅうしん':'現在：'+name+'が中心','Current focus: '+name,'현재 학습 중심: '+name)
 return {...result,name,description}
}
let autoIndex=0
if(custom.visible)groupsByLanguage.custom=customNames()
const ranges=Object.values(groupsByLanguage).flat()
const customPrefix=()=>ko?"맞춤: ":en?"Custom: ":"カスタム: "
const rangeName=()=>automatic()?autoPrefix()+autoLabel:(isCustom(data.level)?customPrefix():"")+(ranges.find(([id])=>id===data.level)??courses.find(([id])=>id===data.level))[1]
const ui=text=>ko?KO.labels[text]??text:en?EN.labels[text]??text:child?childLabels[text]??text:text
const kanaGame=(level=data.level)=>[15,16,103,104,105,403,404,501].includes(level)
const courseById=id=>autoCourses.get(id)?.row??[...customNames(),...KO.courses,...courses,...koreanCourses,...englishKorean,...kidsKorean,...englishKidsKorean,...EN.englishCourses,...EN.kidsOnly].find(([key])=>key===id)
const columns=()=>automatic()?wording(['おもて','うら'],['Front','Back'],['앞면','뒷면']):isCustom(data.level)?customColumns:ko?KO.columns(data.level):target()==='ko'?(en?['Korean',isKoreanPicture(data.level)?'Picture':'English']:[child?'かんこくご':'韓国語',isKoreanPicture(data.level)?(child?'え':'絵・読み'):child?'ひらがな':'日本語']):en?(kanaGame()?['Picture','Name']:EN.guidedKana(data.level)?['Picture','Kana']:EN.isKanji(data.level)?['Kanji','Reading']:['English','Japanese']):kanaGame()?['え','なまえ']:child?['えいご','にほんご']:['英単語','和訳']
let readings
$('language').textContent='🌐 '+data.language
$('language').onclick=()=>openLanguage()
function openLanguage(back=()=>modal.close()){
 popup('ことば / Language','<div id="options"></div>',{'戻る':back})
 for(const [id,title] of [['JP','JP　日本語'],['JPこども','JPこども　にほんご'],['EN','EN　English'],['EN-kids','EN-kids　English'],['KO','KO　한국어'],['KO-kids','KO-kids　어린이']]){
  const b=document.createElement('button')
  b.textContent=title
  b.setAttribute('aria-pressed',id===data.language)
  b.onclick=()=>{
   if(data.language===id)return back()
   data.levels??={}
   data.levels[data.language]=data.level
   data.difficultyByLanguage[data.language]=data.difficulty
   const saved=data.difficultyByLanguage[id]
   data.difficulty=Object.hasOwn(difficulties,saved)?saved:'beginner'
   data.language=id
   data.level=data.levels[id]??autoDefaults[id]
   save()
   if(kidsLanguage(id)&&usage.eligible){
    for(const button of $('options').children)button.disabled=true
    return usage.switchKids(()=>location.reload())
   }
   location.reload()
  }
  $('options').append(b)
 }
}
if(child){
 document.body.classList.add('kids')
 document.querySelector('.tag').textContent='ことばあわせゲーム'
 for(const id of ['help','stats','settings','duel'])$(id).lastChild.textContent=ui($(id).lastChild.textContent)
 $('cancelSelection').textContent='やめる ×'
 $('skip').firstChild.textContent='はやく '
 $('pause').setAttribute('aria-label','ひとやすみ')
}
if(en){
 if(enKids)document.body.classList.add('kids')
 document.documentElement.lang=ko?'ko':'en'
 document.title=ko?'PairWords | 영어 단어 게임과 일본어 공부｜어린이 한글 놀이':'PairWords | Japanese and Korean vocabulary games for beginners and kids'
 document.querySelector('meta[name=description]').content=ko?'PairWords는 떨어지는 낱말과 뜻을 짝지어 지우는 단어 게임입니다. 브라우저에서 영어 단어와 일본어를 공부하고, 어린이 모드에서는 그림으로 한글을 익힐 수 있어요.':'Match falling words with their meanings or pictures in PairWords. Play in your browser to learn Japanese or Korean, or choose EN-kids for picture matching games.'
 document.querySelector('.tag').textContent=ko?'낱말 짝 맞추기':'Word Matching Game'
 for(const [id,label] of Object.entries(ko?{solo:'혼자 하기',duel:'둘이 하기',help:'게임 방법',stats:'학습 기록',settings:'설정',start:'▶ 시작',cancelSelection:'선택 취소 ×'}:{solo:'Solo',duel:'Two players',help:'How to play',stats:enKids?'My progress':(ko?'학습 기록':'History'),settings:(ko?'설정':'Settings'),start:enKids?'▶ Play':(ko?'▶ 시작':'▶ Start'),cancelSelection:'Clear ×'}))$(id).lastChild.textContent=label
 $('score').parentElement.firstChild.textContent=ko?'점수':(ko?'점수':'Score')
 $('pause').setAttribute('aria-label',(ko?'일시 정지':'Pause'))
}
if(ko)$('skip').firstChild.textContent='건너뛰기 '
const choices={
 duelMode:['対戦形式',[['fixed','5ラウンド'],['survival','エンドレス']]],
 level:['学習範囲',ranges],
 difficulty:['難易度',Object.entries(difficulties).map(([key,d])=>[key,d.label])],
 duration:['モード',[[5,'5分間'],[10,'10分間'],[0,'サバイバル'],['endless','エンドレス']]]
}
if(!ranges.some(([id])=>id===data.level))data.level=koKids?601:ko?401:enKids?105:en?101:child?15:31
let packCounts,progressKeys
function syncCustomIndex(){
 for(const key of Object.keys(progressKeys))if(key.startsWith('custom')){delete progressKeys[key];delete packCounts[key]}
 for(const {id,rows} of custom.items){
  packCounts['custom'+id]=rows.length
  progressKeys['custom'+id]=rows.map(pair=>'0'+customSense(id,pair))
 }
}
function refreshCourses(){
 if(custom.visible)groupsByLanguage.custom=customNames()
 else delete groupsByLanguage.custom
 ranges.splice(0,ranges.length,...Object.values(groupsByLanguage).flat())
 if(!ranges.some(([id])=>id===data.level))data.level=jp?31:koKids?601:primary[0][0]
 loaded=null
 syncCustomIndex()
 bindChoice($('level'),'level')
 save()
}
function languageTabs(anchor,current,select,all=false){
 const tabs=document.createElement('div')
 tabs.className='studyLanguages'
 tabs.setAttribute('role','group')
 tabs.setAttribute('aria-label',en?(ko?'학습 언어':'Study language'):'学習言語')
 const labels=ko?[['all','전체'],['ja','일본어'],['english','영어'],...(koKids?[['hangul','한글']]:[])]:[['all',en?'All':child?'ぜんぶ':'すべて'],['en',en?(enKids?'English & Japanese':'Japanese'):child?'かな・えいご':'英語'],['ko',en?'Korean':child?'かんこくご':'韓国語']]
 if(custom.visible&&custom.items.length)labels.push(['custom',customUI.name])
 for(const [key,label] of labels){
  if(key==='all'&&!all)continue
  const b=document.createElement('button')
  b.textContent=label
  b.dataset.target=key
  b.setAttribute('aria-pressed',key===current)
  b.onclick=()=>{if(key!==current)select(key)}
  tabs.append(b)
 }
 anchor.after(tabs)
}
function autoPrefix(){
 if(ko)return {ja:'일본어',english:'영어',hangul:'한글'}[target()]+' / '
 if(target()==='ko')return en?'KO / ':child?'かんこくご／':'韓国語／'
 return en?(enKids?'EN & JP / ':'JP / '):child?'かな・えいご／':'英語／'
}
function bindChoice(button,key,back=()=>modal.close()){
 const [title,options]=choices[key]
 button.setAttribute('aria-haspopup','dialog')
 const prefix=key==='level'&&automatic()?autoPrefix():key==='level'&&isCustom(data.level)?customPrefix():key==='level'&&en&&target()==='ko'&&!/^(Hangul|Korean|All Korean)/.test(rangeName())?'KO / ':key==='level'&&jp?(target()==='ko'?(data.level>=206&&data.level<=211?'韓国語／':''):'英語／'):''
 const valueLabel=options.find(([v])=>v===data[key])[1]
 button.innerHTML='<span></span><span class="value"></span>'
 button.firstChild.textContent=ui(title)
 button.lastChild.textContent=prefix+(key==='level'&&isCustom(data.level)?valueLabel:ui(valueLabel))
 button.onclick=event=>{
  const keyboard=event.detail===0
  popup(title,'<div id="options"></div>',{'戻る':back})
  if(key==='level'){
   languageTabs(modal.querySelector('h2'),target(),to=>{
    data.targets??={}
    data.targets[data.language+target()]=data.level
    const last=data.targets[data.language+to]??(jp?data.targets[to]:null)
    data.level=ranges.some(([id])=>id===last&&targetOf(id)===to)?last:groupsByLanguage[to][0][0]
    save()
    bindChoice(button,key,back)
    button.click()
   })
  }
  if(key==='level'&&target()!=='custom'&&((jp&&target()==='en')||data.language==='EN'||data.language==='KO')){
   const invite=document.createElement('button')
   invite.id='kidsInvite'
   invite.textContent=ko?'🌐 어린이용 학습은 언어에서 KO-kids를 선택하세요 ›':en?"🌐 For kids’ courses, choose EN-kids in Language ›":'🌐 こども向け教材は言語選択で「JPこども」を選んでください ›'
   invite.onclick=()=>openLanguage(()=>button.click())
   $('options').before(invite)
  }
  const totals=key==='level'&&progressKeys?packProgress():null
  for(const [value,label] of options){
   if(key==='level'&&targetOf(value)!==target())continue
   const option=document.createElement('button')
   option.textContent=key==='level'&&isCustom(value)?customPrefix()+label:ui(label)
   if(key==='difficulty'&&value==='beginner'){
    const desc=document.createElement('small')
    desc.textContent=en?(ko?'새 단어를 하나씩 익히고 복습해요.':'Start with one new pair and build up with review.'):child?'あたらしい ことばは ひとつから すこしずつ':'練習する単語は1組から。復習を交えながら少しずつ追加'
    option.append(desc)
   }
   if(key==='duration'&&(value===0||value==='endless')){
    const desc=document.createElement('small')
    desc.textContent=en?(value===0?(ko?'점점 빨라져요':'Speeds up as you play'):(ko?'쉬는 동안 속도 조절':'Pause to change speed')):child?(value===0?'だんだん はやくなる':'はやさを かえられる'):value===0?'時間無制限・自動で加速':'時間無制限・ポーズで速度調整'
    option.append(desc)
   }
   if(key==='level'&&value===44)option.className='fullHighSchool'
   if(key==='level'&&autoCourses.has(value)&&progressKeys){
    option.className='fullHighSchool autoCourse'
    const desc=document.createElement('small')
    desc.textContent=versus?wording('対戦は学習履歴を使わずに出題','Matches do not use study history','대전에서는 학습 기록을 사용하지 않아요'):estimate(value).description
    option.textContent='⭐ '+label+(en?' · ':'・')+wording(child?'じどうで えらぶよ':'習熟度に合わせて出題','Adapts to your progress','실력에 맞춰 출제')
    option.append(desc)
   }else if(key==='level'&&packCounts){
    const desc=document.createElement('small')
    const parts=courseById(value)[2].split(' ')
    desc.textContent=parts.reduce((sum,k)=>sum+packCounts[k],0).toLocaleString('ja-JP')+(en?(ko?'쌍':' pairs'):child?' くみ':' 組')
    option.append(desc)
    if(totals){
     const bar=document.createElement('span')
     bar.className='courseBar'
     const counts=Object.fromEntries(entries.map(([k])=>[k,parts.reduce((n,id)=>n+totals[id][k],0)]))
     bar.innerHTML=segments(counts)
     bar.setAttribute('role','img')
     bar.setAttribute('aria-label',entries.map(([k,name])=>ui(name)+' '+counts[k]+(en?(ko?'쌍':' pairs'):'組')).join('、'))
     option.append(bar)
     const {rank,missing}=courseBadge(parts.flatMap(k=>progressKeys[k]),data.history)
     if(rank){
      const badge=document.createElement('span')
      badge.className='courseBadge rank'+rank
      const name=wording(['','ブロンズ','シルバー','ゴールド','マスター'],['','Bronze','Silver','Gold','Master'],['','브론즈','실버','골드','마스터'])[rank]
      badge.textContent=['','🥉','🥈','🥇','👑'][rank]+name
      if(missing)badge.textContent+=' · Lv.'+[0,1,2,4,6][rank]+wording('未達',' ',' 미달 ')+numberText(missing)+wording('組',' left','쌍')
      option.append(badge)
     }
    }
   }
   option.setAttribute('aria-pressed',value===data[key])
   option.onclick=()=>{
    data[key]=value
    if(key==='difficulty'){setDifficulty(value);data.difficultyByLanguage[data.language]=value}
    save()
    bindChoice($(key),key)
    back()
   }
   $('options').append(option)
  }
  const selected=$('options').querySelector('[aria-pressed=true]')
  if(keyboard)selected.focus({preventScroll:true})
  if(key==='level'){
   $('options').className='ranges'
   if(target()==='custom'){
    $('options').classList.add('customRanges')
   }else if(target()==='ko'){
    const note=document.createElement('small')
    note.textContent=en?'Readings in Latin letters are a guide to pronunciation.':child?'カタカナは よみかたの めやすだよ。':'カタカナは発音の目安です。すべては入門・初級・中級の語彙をまとめた範囲です。'
    $('options').before(note)
   }
   else if(en&&(!ko||target()==='ja')){
    const note=document.createElement('small')
    note.textContent=ko?'🐶 inu → いぬ 순서로 익힌 뒤 그림만 보고 맞혀 보세요.':'Try 🐶 inu → いぬ first, then 🐶 → いぬ.'
    $('options').before(note)
   }
   selected.scrollIntoView({block:'nearest'})
  }
 }
}
for(const key of Object.keys(choices))bindChoice($(key),key)

const date=t=>t?new Date(t).toLocaleString(en?(ko?'ko-KR':'en-US'):'ja-JP'):'—'
const clock=t=>[Math.floor(t/60000),Math.floor(t/1000)%60].map(v=>String(v).padStart(2,'0')).join(':')
function popup(title,body,buttons={'閉じる':()=>modal.close()}){
 modal.classList.remove('history')
 modal.innerHTML='<h2>'+ui(title)+'</h2><div class="popupBody">'+body+'</div><div class="actions"></div>'
 const actions=modal.lastElementChild
 for(const [label,fn] of Object.entries(buttons)){
  const b=document.createElement('button')
  b.textContent=ui(label);b.onclick=fn;actions.append(b)
 }
 actions.firstChild.className='yellow'
 const content=modal.querySelector('.popupBody')
 const result=content.querySelector('.resultCard')
 if(result||content.querySelector('#options,#installGuide,#settingsLanguage,.custom')){
  // Otherwise showModal can focus the first summary and scroll past the score.
  const heading=modal.firstElementChild
  heading.tabIndex=-1
  heading.autofocus=true
  if(result?.classList.contains('celebrate')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
   content.dataset.stage='score'
 }
 modal.showModal();modal.scrollTop=0
 if(content.querySelector('#settingsLanguage,.custom'))modal.firstElementChild.focus({preventScroll:true})
 if(result){
  content.scrollTop=0
  if(content.dataset.stage)presentResult(content)
 }
}
data.bests??={}
data.comboBests??={}
function recordKey(mode,level=data.level,difficulty=data.difficulty){
 return [mode,level,difficulty].join('/')
}
function award(score,player='',isCombo=false){
 const key=recordKey(battle?data.duelMode:data.duration)
 const records=isCombo?data.comboBests:data.bests
 const old=records[key]
 if((old&&score<=old.score)||(isCombo&&!score))return ''
 records[key]={score,player,time:Date.now()}
 save()
 if(!score)return ''
 const title=en?(isCombo?(ko?'최고 콤보 달성!':'New combo record!'):(ko?'최고 점수 달성!':'New high score!')):child?(isCombo?'さいこうコンボ！':'さいこうてん！'):isCombo?(old?'最高コンボ更新！':'初コンボ記録おめでとう！'):(old?'最高得点更新！':'初記録おめでとう！')
 const unit=isCombo?' COMBO':en?(ko?'점':' pts'):child?' てん':' 点'
 return '<div class="award" role="status">★ '+(player?player+'　':'')+title+'<small>'+numberText(score)+unit+(old?(en?'  +':child?'　まえより ＋':'　前回より ＋')+numberText(score-old.score)+unit:'')+'</small></div>'
}
$('help').onclick=()=>ko?popup('遊び方',KO.help):en?popup('遊び方',enKids?EN.kidsHelp:EN.help):child?popup('あそびかた','<p>かんこくごは 개 と 🐶 ケ、🐶、いぬ を あわせよう！</p><p>🐶 ↔ いぬ　🐱 ↔ ネコ</p><p>えと おなじ なまえを さがそう。</p><p>🍎 apple ＋ りんご</p><p>えいごでは、みずいろと ピンクの ペアを さがそう。うえで まっている あいだも おせるよ。</p><p>いしに なったら、いしと みどりに ひかる あいてを おしてね。Ⅱで ひとやすみ。</p>'):popup('遊び方',`<span class="sample">${target()==='ko'?'사과':'apple'}</span> ＋ <span class="sample jp">りんご</span><ol>
<li>「学習範囲」の上部で英語と韓国語を切り替えられます。履歴や分析のタブは次のプレイに影響しません。</li>
<li>ハングル入門では「개」と「🐶 ケ」を、練習では「개」と「🐶」を合わせます。カタカナは発音の目安です。</li>
<li>違う色のブロックから同じ意味のペアを選ぼう。上の待機中なら100点、落下中は90点、着地後は残り時間に応じて89〜2点です。</li>
<li>右下のSKIP ▼▼を押すと、待ち時間だけを飛ばし、今の速度ですぐに落下を始めます。落下中も回答でき、次の単語を落とす空きがあれば続けてSKIPできます。</li>
<li>ポーズで「保存済み」と表示されたら、そのまま閉じても同じ端末の同じアプリから再開できます。「タイトルへ」でプレイを終了すると、続きからは遊べません。</li>
<li>ひとりプレイでは「タイトルへ」でも学習履歴が残り、プレイ時間・回答・時間切れが学習分析に反映されます。得点・最高コンボ・プレイ回数も記録するには「終了して結果へ」を選んでください。</li>
<li>選択中は黄色の枠が付きます。選んだ単語、背景、左下の「選択解除 ×」で解除できます。</li>
<li>連続正解でコンボ！ 1回目は＋10点、2回目は＋20点と、毎回コンボ数×10点が加算されます。誤答か時間切れでリセットされます。</li>
<li>誤答すると2枚目と同じ形の透明ブロックが1個落ちます。誤答したブロックの得点は毎回半減します（最低2点）。</li>
<li>ペアが盤面に揃うと通常は${C.warnAfter/1000}秒でオレンジに点滅し、${C.freezeAfter/1000}秒で時間切れになり、ペアが石に変わって、透明ブロックが${C.freezePenalty}個落ちます。点滅は時間切れが近いほど速くなります。</li>
<li>石をタップすると、対になる石が緑に光ります。光った石をタップして復習すると、2枚とも透明になります。復習するまで石は残ります。復習は得点になりません。</li>
<li>正解するたびに、消したペアのどちらかに一番近い透明ブロックを1つ消せます。</li>
<li>銀色ブロックの出現率は${silverRate*100}％です。正解すると落下中も含めて透明ブロックが全部消えます。</li>
<li>ひとり用のエンドレスではポーズ中に速度を10段階で調整できます。落下間隔と落ちる速さは自分で変えるまで一定です。ほかのモードは10問正解ごとに加速します。混雑時は警告・時間切れまでの時間と、定速モード以外の落下間隔が最大25％延びます。</li>
<li>赤い点線は2行ブロックの高さを示す警告の目安です。DANGER! 中は空きが少ないほど背景の赤い点滅が速くなります。点線を越えても続けられます。落下時に待機ブロックが入る場所がどこにもないと、そのブロックが点滅してゲームオーバーになります。</li>
<li>時間制は指定時間まで生き残ればクリア。対戦は個人の学習履歴を使いません。${duelRule}</li></ol>`)
$('help').addEventListener('click',()=>{
 const guide=document.createElement('a')
 guide.href=ko?'guide-ko.html':en?'guide-en.html':'guide-ja.html'
 guide.textContent=ko?'학습 가이드':en?'Learning guide':child?'べんきょうの しかた':'学習ガイド'
 modal.querySelector('.popupBody').append(guide)
})
data.mix??={...defaultMix}
data.rules=practiceRules(data.rules??{})
const customRules=()=>data.preset==='custom'?data.rules:practiceDefaults
function staged(){
 const group=battle?'difficulty':customRules().group
 return group==='difficulty'?beginner():group==='on'
}
const mixNames={fresh:'新規単語',quick:'即答',answered:'通常正解',expired:'時間切れ',ng:'誤答',hinted:'ヒント後正解'}
const installation=installGuide({modal,popup,settings,en,child,ko})
const wording=(ja,eng,kr)=>ko?kr:en?eng:ja
const presetTitle=wording(child?'だしかた':'出題方針','Practice','출제 방식')
const presets={
 auto:[wording('⭐ おまかせ','⭐ Auto','⭐ 자동'),wording(child?'あそびかたに あわせて だすよ':'正解の速さや復習時期、盤面に合わせて調整','Adapt to recall speed, reviews and board space.','정답 속도와 복습 시기, 쌓인 블록에 맞춰 조절해요.')],
 balanced:[wording('バランス','Balanced','균형'),wording(child?'あたらしい ことばと おさらいを はんぶんずつ':'新しい単語と復習を半分ずつ','Mix new pairs and reviews equally.','새 단어와 복습을 반반씩 섞어요.')],
 newWords:[wording(child?'あたらしく':'新出優先','New first','새 단어 우선'),wording(child?'あたらしい ことばを たくさん':'新しい単語を約8割に','Aim for 80% new pairs.','새 단어를 약 80% 출제해요.')],
 review:[wording(child?'おさらい':'定着優先','Review first','복습 우선'),wording(child?'おぼえた ことばを もういちど':'復習時期を迎えた単語を約8割に','Aim for 80% reviews when due.','복습할 때가 된 단어를 약 80% 출제해요.')],
 gacha:[wording(child?'🎁 ガチャ':'🎁 ガチャ優先','🎁 Draw first','🎁 뽑기 우선'),wording(child?'つぎの ガチャを めざそう':'次のガチャ目標に近づくペアを優先','Favor pairs that bring the next draw closer.','다음 뽑기 목표에 가까워지는 짝을 먼저 연습해요.')],
 custom:[wording('カスタム','Custom','맞춤'),wording('出題優先度と練習方法を調整','Tune priorities and practice rules','출제 비중과 연습 방식 조절')]
}
if(!Object.hasOwn(presets,data.preset))data.preset=Object.keys(defaultMix).some(k=>data.mix[k]!==defaultMix[k])?'custom':'auto'
function usePreset(id){
 data.preset=id
 $('preset').firstChild.textContent=presetTitle
 $('preset').lastChild.textContent=presets[id][0].replace(/^⭐ /,"")
}
usePreset(data.preset)
$('preset').onclick=()=>{
 popup(presetTitle,'<div id="options" class="presets"></div><small id="presetHint"></small>',{'戻る':()=>modal.close()})
 for(const [id,[name,note]] of Object.entries(presets)){
  const button=document.createElement('button'),desc=document.createElement('small')
  button.setAttribute('aria-pressed',id===data.preset)
  desc.textContent=note
  button.append(name,desc)
  button.onclick=()=>{usePreset(id);save();if(id==='custom')customPractice();else modal.close()}
  $('options').append(button)
 }
 $('presetHint').textContent=wording(child?'ことばが すくないときは ほかの ことばも でるよ。':'割合は両方の候補があるときの目安です。ビギナーでは練習する単語を選ぶときに使います。','Ratios apply when both groups are available. In Beginner, this guides the choice of practice words.','두 종류가 모두 있을 때의 비율이에요. 첫걸음에서는 연습 단어를 고를 때 적용해요.')
}
const friendButton=()=>copyButton(wording(child?'ともだちに おしえる（URLをコピー）':'友達へ紹介する（URLをコピー）','Invite a friend (copy URL)','친구에게 소개하기 (URL 복사)'),'https://pairwords.xyz/')
const tagButton=(label,tag)=>copyButton(label+' '+tag,tag)
function copyButton(title,value){
 const button=document.createElement('button')
 button.className='copyTag'
 button.textContent=title
 button.setAttribute('aria-live','polite')
 let timer
 button.onclick=async()=>{
  try{await navigator.clipboard.writeText(value)}
  catch{
   const input=document.createElement('textarea')
   input.value=value;input.readOnly=true;button.after(input);input.select()
   let copied=false
   try{copied=document.execCommand('copy')}catch{}
   input.remove()
   if(!copied){window.prompt(wording('コピーしてください','Copy this text','복사해 주세요'),value);return}
  }
  clearTimeout(timer)
  button.textContent=wording('コピーしました','Copied','복사했어요')+' ✓'
  timer=setTimeout(()=>button.textContent=title,1700)
 }
 return button
}
function ruleControls(){
 const panel=document.createElement('div')
 panel.id='practiceRules'
 const t=wording
 const title=document.createElement('h3')
 title.textContent=t(child?'れんしゅうの しかた':'カスタムの練習設定','Custom practice','맞춤 연습 설정')
 panel.append(title)
 const controls={}
 function add(key,label,items){
  const line=document.createElement('label'),select=document.createElement('select')
  controls[key]=select
  select.dataset.rule=key
  for(const [value,text] of items)select.add(new Option(text,value))
  select.onchange=()=>{
   data.rules[key]=items[select.selectedIndex][0]
   if(['copies','width','adaptive','pace'].includes(key))data.rules.group='on'
   usePreset('custom');refresh();save()
  }
  line.append(label,select);panel.append(line)
 }
 add('early',t('復習の前倒し','Early review','복습 앞당기기'),[[0,t('原則なし','Avoid','기본 시점')],[25,'25%'],[50,'50%']])
 const earlyNote=document.createElement('small')
 earlyNote.textContent=t('前倒しは出題だけに適用。履歴の復習予定と昇格基準は変わりません。','Early review changes when pairs can appear. Review dates and level requirements stay the same.','앞당기기는 출제에만 적용돼요. 복습 예정일과 승급 기준은 유지돼요.')
 panel.append(earlyNote)
 add('group',t(child?'すこしずつ':'段階練習','Small groups','단계별 연습'),[['difficulty',t('難易度に従う','By difficulty','난이도에 따라')],['on','ON'],['off','OFF']])
 const help=document.createElement('small')
 help.textContent=t(child?'オンにすると すこしずつ おぼえるよ。':'通常はビギナーで段階練習を使います。以下の変更で、どの難易度でも空の盤面から段階練習を始めます。','By default only Beginner uses small groups. Editing the options below enables them at any difficulty, starting with an empty board.','기본은 첫걸음에서만 단계별로 연습해요. 아래 항목을 바꾸면 모든 난이도에서 빈 보드로 단계별 연습을 시작해요.')
 panel.append(help)
 const counts=Array.from({length:6},(_,i)=>[i+1,String(i+1)])
 add('copies',t(child?'おなじ ブロック':'同じブロックの上限','Copies per side','같은 블록 최대'),[[1,t('重複なし','No duplicates','중복 없음')],...counts.slice(1)])
 add('adaptive',t('語数の自動調整','Adapt group size','단어 수 조절'),[[true,'ON'],[false,'OFF']])
 add('width',t('練習語数','Group size','연습 단어 수'),counts)
 add('pace',t('新出ペース','New word pace','새 단어 속도'),[['slow',t('ゆっくり','Slow','느리게')],['normal',t('標準','Standard','보통')],['fast',t('速め','Fast','빠르게')]])
 const hint=document.createElement('small')
 panel.append(hint)
 function refresh(){
  for(const [key,select] of Object.entries(controls))select.value=String(data.rules[key])
  hint.textContent=data.rules.adaptive?t('練習語数を上限に、1種類から調整します。','Start with one word and grow up to the group size.','한 단어부터 설정한 수까지 조절해요.'):t('練習語数を固定します。復習語は別枠です。','Fixed group size. Reviews are extra.','연습 단어 수는 고정되며 복습은 별도예요.')
 }
 refresh()
 $('priority').append(panel)
 return refresh
}
function customPractice(){
 popup(presets.custom[0],'<div id="priority"><h3>'+(en?(ko?'출제 비중｜혼자 하기':'Solo priorities'):child?'でやすさ｜ひとりのとき':'出題優先度｜ひとり用')+'</h3><div id="mix"></div><small id="mixNote"></small></div>',{'戻る':()=>$('preset').onclick()})
 const sliders=[]
 function refresh(){
  const total=Object.values(data.mix).reduce((sum,w)=>sum+w,0)
  for(const [key,input,output] of sliders){
   input.value=data.mix[key]
   output.textContent=input.value+'　'+(total?(100*input.value/total).toFixed(1)+'%':'—')
  }
  $('mixNote').textContent=en?(ko?'숫자가 클수록 자주 나와요. 모두 0이면 기본값을 사용해요. 내려앉기 전에 맞히면 즉답이에요.':'Higher values make these pairs appear more often. Set all to zero to use the defaults. Early means matched before landing.'):child?'すうじが おおきいほど よく でるよ。':(total?'重み 0〜10 と配分の目安。':'全項目が0のため標準配分を使います。')+'直近の結果で分類します。即答は着地前、通常正解は着地後からヒント前です。出せる分類に配分し、候補がなければ他の単語で補います。ペアの補充と同じゲーム内の再出題は別枠です。'
 }
 for(const [key,name] of Object.entries(mixNames)){
  const label=document.createElement('label'),input=document.createElement('input'),output=document.createElement('output')
  input.type='range';input.min=0;input.max=10;input.step=1;input.setAttribute('aria-label',ui(name))
  input.oninput=()=>{data.mix[key]=Number(input.value);usePreset('custom');refresh();save()}
  sliders.push([key,input,output])
  label.append(ui(name),input,output);$('mix').append(label)
 }
 refresh()
 const refreshRules=ruleControls()
 const defaults=document.createElement('button')
 defaults.textContent=child?'もとに もどす':(en?(ko?'출제 비중 초기화':'Reset priorities'):'出題優先度を初期値に戻す')
 defaults.onclick=()=>{data.mix={...defaultMix};data.rules={...practiceDefaults};refreshRules();usePreset('custom');refresh();save()}
 $('priority').append(defaults)
}
function settings(){
 popup('設定','<button id="settingsLanguage"></button><div id="sourceRow"></div>')
 $('settingsLanguage').textContent='🌐 '+(en?(ko?'언어':'Language'):child?'ことば':'言語')+'　'+data.language
 $('settingsLanguage').onclick=()=>openLanguage(settings)
 installation.addSettings($('settingsLanguage'))
 const manage=document.createElement('button')
 manage.id='customManage'
 manage.textContent=customUI.title
 manage.onclick=customUI.manage
 $('settingsLanguage').after(manage)
 const audioSettings=document.createElement('button')
 audioSettings.id='audioSettings'
 audioSettings.textContent=ko?'효과음 · BGM':en?'Sound & Music':child?'こうかおん・BGM':'効果音・BGM'
 const look=document.createElement('button')
 look.id='appearanceSettings'
 look.textContent=wording(child?'いろと はいけい':'ブロックの色と背景','Block colors & background','블록 색상과 배경')
 look.onclick=()=>{
  popup(look.textContent,'<div id="looks"></div>',{'戻る':settings})
  appearancePanel($('looks'),child||enKids,wording)
 }
 const touch=document.createElement('button')
 touch.id='touchSettings'
 function touchLabel(){
  touch.textContent=wording(child?'おしたとき':'押したときの動き','Block press','블록 누르기')+'　'+
   (data.soloPress?wording(child?'ひとつだけ':'本体だけ','Pressed only','해당 블록만'):wording(child?'つよめ':'強め','Strong','강하게'))
  touch.setAttribute('aria-pressed',String(!data.soloPress))
 }
 touchLabel()
 touch.onclick=()=>{data.soloPress=!data.soloPress;touchLabel();save()}
 manage.before(audioSettings,look,touch)
 audioSettings.onclick=()=>{
  let stop
  popup(audioSettings.textContent,'<div id="audioPanel"></div>',{'戻る':()=>{
   modal.removeEventListener('close',stop)
   stop();settings()
  }})
  stop=soundPanel($('audioPanel'),sound,ko?2:en?1:0,child||enKids)
  modal.addEventListener('close',stop,{once:true})
 }
 const sourceButton=document.createElement('button')
 sourceButton.textContent=(child?'きょうざいについて':(en?(ko?'학습 자료 출처 및 이용 조건':'Sources & licenses'):'教材の出典・ライセンス'))
 sourceButton.onclick=showSources
 const reset=document.createElement('button')
 reset.textContent=child?'あそびかたを もういちど':(en?(ko?'도움말 다시 보기':'Reset tutorials'):'チュートリアルをリセット')
 reset.onclick=()=>{
  data.lessons={}
  save()
  reset.textContent=(child?'つぎから また おしえるよ':(en?(ko?'다음 게임부터 도움말이 나와요':'Tutorials reset'):'次のプレイから再案内します'))
  reset.disabled=true
 }
 const backup=document.createElement('button')
 backup.textContent=(child?'きろくの バックアップ':(en?(ko?'학습 기록 백업 및 복원':'Back up or restore'):'学習履歴のバックアップ・復元'))
 backup.onclick=backupMenu
 const feedback=document.createElement('div')
 feedback.id='feedback'
 const contact=document.createElement('h3')
 contact.textContent=wording('Xでのご要望・不具合報告','Suggestions & bug reports on X','X로 건의 및 오류 신고')
 const instructions=document.createElement('small')
 instructions.textContent=wording('下のタグをコピーして、投稿に添えてください。','Copy a tag below and add it to your post.','아래 태그를 복사해 게시물에 넣어 주세요.')
 $('sourceRow').append(backup,sourceButton,reset,friendButton(),feedback)
 feedback.append(contact,instructions,
  tagButton(wording('要望タグをコピー','Copy request tag','요청 태그 복사'),'#pairwords_req'),
  tagButton(wording('不具合タグをコピー','Copy bug tag','버그 태그 복사'),'#pairwords_bug'))
 if(usage.eligible){
  const consent=document.createElement('button')
  consent.id='analyticsSettings'
  consent.textContent=(en?(ko?'분석용 쿠키':'Analytics cookies'):'分析用Cookie')+' · '+(usage.enabled?'ON':'OFF')
  consent.onclick=()=>analyticsChoice(settings)
  $('settingsLanguage').after(consent)
  consent.after(kidsAnalyticsNotice())
 }else $('settingsLanguage').after(kidsAnalyticsNotice())
}
function kidsAnalyticsNotice(){
 const note=document.createElement('p')
 note.className='kidsAnalyticsNotice'
 note.textContent=en?(ko?'동의하셔도 어린이 모드에서는 Google 애널리틱스를 사용하지 않습니다.':'Even if you agree, Google Analytics is off in Kids mode.'):
  '同意済みでも、こどもモードではGoogle アナリティクスによる分析は行いません。'
 return note
}
function analyticsChoice(back){
 const choose=allow=>()=>{usage.choose(allow);back()}
 popup(en?(ko?'분석용 쿠키':'Analytics cookies'):'分析用Cookie',(en?
  (ko?'학습 자료와 난이도 개선을 위해 Google 애널리틱스 쿠키로 학습 진도, 오답 수, 재방문을 분석해도 될까요? 거부해도 앱 실행과 어린이 모드 전환은 쿠키 없이 Google에 알립니다. 설정에서 언제든 변경할 수 있어요.':'Help us improve the lessons and difficulty levels. May we use Google Analytics cookies? We measure solo course progress, errors and repeat visits. Without cookies, we still notify Google of app opens and switches to Kids. Change your choice anytime in Settings.'):
  '教材と難易度の改善にご協力ください。<p>Google アナリティクスのCookieを使って、学習の進み具合や誤答数、継続状況を分析してもよいですか？</p>')+
  (en?'':'<p>同意しない場合も、起動とこどもモードへの切り替えをCookieなしでGoogleに通知します。同意は設定からいつでも変更できます。</p>')+
  '<p><a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer">'+(en?(ko?'Google의 데이터 사용 방법':'How Google uses data'):'Googleのデータ利用について')+'</a></p>',
  {[en?(ko?'동의하지 않음':'No cookies'):'同意しない']:choose(false),[en?(ko?'동의함 (만 18세 이상)':'Agree (18+)'):'同意する（18歳以上）']:choose(true)})
 modal.querySelector('.popupBody a').parentElement.before(kidsAnalyticsNotice())
 modal.lastElementChild.firstChild.classList.remove('yellow')
}
let backupBusy=false,downloadUrl
function releaseBackup(){
 if(downloadUrl)URL.revokeObjectURL(downloadUrl)
 downloadUrl=null
}
modal.addEventListener('close',releaseBackup)
async function prepareBackup(){
 await writer.drain()
 return statsStore.connection()
}
function backupMenu(){
 releaseBackup()
 popup('学習データ','<div id="transfer">'+(ko?'<p>학습 기록과 통계를 저장합니다. 설정과 최고 기록은 제외됩니다. 파일을 안전하게 보관하세요.</p><button id="makeBackup">백업 만들기</button><button id="readBackup">파일로 복원</button>':en?'<p>Export your learning history and stats. Settings and personal records are excluded. Keep your file private.</p><button id="makeBackup">Create backup</button><button id="readBackup">Restore from file</button>':'<p>単語ごとの学習履歴、出題に使う学習結果、日・週・月の分析をまとめて保存します。</p><small>設定と最高得点は対象外です。ファイルには学習内容が含まれます。ご自身で保管してください。</small><button id="makeBackup">バックアップを作成</button><button id="readBackup">ファイルから復元</button>')+'<input id="backupFile" type="file" accept=".json,application/json" hidden></div>',{'設定に戻る':settings})
 $('makeBackup').onclick=async()=>{
  if(backupBusy)return
  busyTransfer((en?(ko?'백업 준비 중…':'Preparing backup…'):'ファイルを作成しています…'))
  try{
   const blob=await exportProgress(await prepareBackup())
   downloadUrl=URL.createObjectURL(blob)
   popup('バックアップ',ko?'<p>학습 기록을 복원할 때 이 파일이 필요합니다.</p><a id="downloadBackup">파일 저장</a>':en?'<p>Keep this JSON file for restoring your history.</p><a id="downloadBackup">Save file</a>':'<p>下のボタンから端末に保存してください。</p><a id="downloadBackup">ファイルを保存</a><small>復元にはこのJSONファイルを使います。</small>',{'戻る':backupMenu})
   const link=$('downloadBackup')
   link.href=downloadUrl
   link.download='pairwords-'+new Date().toISOString().slice(0,19).replaceAll(':','-')+'.json'
  }catch{transferError((en?(ko?'백업할 수 없습니다. 저장 공간을 확인해 주세요.':'Could not create the backup. Check storage.'):'作成できませんでした。保存容量をご確認ください。'))}
  finally{backupBusy=false}
 }
 $('readBackup').onclick=()=>$('backupFile').click()
 $('backupFile').onchange=async e=>{
  const file=e.target.files[0]
  if(!file||backupBusy)return
  busyTransfer((en?(ko?'파일 확인 중…':'Checking file…'):'ファイルを確認しています…'))
  try{
   const {created,records}=await parseBackup(file)
   const count=studyRows(Object.fromEntries(records.history)).length
   const days=records.totals.filter(([key])=>key[0]==='*/*/*'&&key[1]==='day').length
   popup('復元の確認',ko?'<p>'+date(Date.parse(created))+' · '+count+'쌍 · '+days+'일</p>모든 학습 기록과 통계가 교체됩니다. 먼저 백업해 주세요.':en?'<p>'+date(Date.parse(created))+' · '+count+' pairs · '+days+' days</p><p>This replaces all study history and stats. Back up your current data first.</p>':'<p>作成日　'+date(Date.parse(created))+'</p><strong>学習履歴 '+numberText(count)+'組　分析 '+numberText(days)+'日分</strong><p class="duelNote">現在の学習履歴と分析はすべてファイルの内容に置き換わります。元に戻すには、事前にバックアップを保存してください。</p>',{
    'キャンセル':backupMenu,
    '置き換えて復元':async()=>{
     if(backupBusy)return
     busyTransfer((en?(ko?'복원 중…':'Restoring…'):'復元しています…'))
     try{
      await restoreProgress(await prepareBackup(),data,records)
      popup('復元しました',ko?count+'쌍과 통계를 복원했어요.':en?count+' pairs and statistics restored.':'<p>学習履歴 '+numberText(count)+'組と分析データを復元しました。</p>',{'学習履歴へ':openHistory,'設定へ':settings})
     }catch{transferError((en?(ko?'복원하지 못했습니다. 저장 공간을 확인해 주세요.':'Restore failed. Check storage.'):'復元できませんでした。保存容量をご確認ください。'))}
     finally{backupBusy=false}
    }
   })
  }catch{transferError((en?(ko?'PairWords 백업 파일을 선택해 주세요.':'Invalid file. Choose a PairWords backup.'):'このファイルは読み込めません。PairWordsで作成したバックアップを選んでください。'))}
  finally{backupBusy=false}
 }
}
function busyTransfer(message){
 backupBusy=true
 popup('学習データ','<p role="status">'+message+'</p>')
 modal.querySelector('.actions').hidden=true
}
function transferError(text){
 popup('学習データ','<p>'+text+(ko?'</p><small>학습 기록은 변경되지 않았습니다.</small>':en?'</p><small>No records were changed.</small>':'</p><small>現在の記録は変更されていません。</small>'),{'戻る':backupMenu})
}
async function showSources(){
 modal.classList.add('history')
 modal.innerHTML='<div class="historyTop"><h2>教材の出典</h2><button id="backSettings">設定に戻る</button></div><div id="credits" tabindex="0"></div>'
 $('backSettings').onclick=settings
 $('backSettings').focus()
 const panel=$('credits')
 if(en){
  modal.querySelector('h2').textContent=(ko?'자료 출처':'Sources')
  $('backSettings').textContent=(ko?'설정':'Settings')
 }
 const cards=ko?[
  ['한국어 대역 어휘','국립국어원 한국어기초사전','어휘와 번역을 선별하고 수정했습니다. CC BY-SA 2.0 KR'],
  ['일본어 읽기','PairWords · SudachiDict','자동 생성한 읽기에는 오류가 있을 수 있습니다. 그림은 기기에 따라 달라요.']
 ]:en?[
  ['Korean','National Institute of Korean Language · Korean Basic Dictionary','Adapted vocabulary, English translations and pronunciation guides. CC BY-SA 2.0 KR.'],
  ['Japanese vocabulary','PairWords · WordNet · SudachiDict','Adapted from our school courses. Readings are machine-assisted. Levels are estimates, not exam classifications.'],
  ['Kana practice','PairWords','Picture drills use Japanese readings in Latin letters. Emoji appearance varies by device.']
 ]:[
  ['韓国語','国立国語院 韓国語基礎辞典（2026年12月19日版）','語彙と訳を選び、カタカナの読みを追加しました。韓国語教材は CC BY-SA 2.0 KR です。'],
  ['英単語と和訳','NGSL 1.2 ・ NAWL 1.2 ・ WordNet ・ wordfreq','見出し語を選び、生成AIによる訳案をもとに語義ごとに整理しました。難易度は独自の目安です。教材は試作中です。'],
  ['和訳と同時出現の制御','EJDict ・ WordNet ・ 日本語WordNet','英和辞書の訳語と日英の同義語データを照合し、紛らわしい組み合わせを同じ盤面に出さないようにしています。']
 ]
 for(const [title,name,body] of cards){
  const card=document.createElement('article')
  card.innerHTML='<h3>'+title+'</h3>'+(name?'<strong>'+name+'</strong>':'')+'<p>'+body+'</p>'
  panel.append(card)
 }
 const details=document.createElement('details')
 details.innerHTML=ko?'<summary>출처 및 이용 조건 (일본어 / 영어)</summary><pre>불러오는 중…</pre>':en?'<summary>Sources and licenses (Japanese / English)</summary><pre>Loading…</pre>':'<summary>出典URL・利用条件の全文</summary><pre>読み込み中…</pre>'
 panel.append(details)
 const text=details.querySelector('pre')
 try{
  const response=await fetch('SOURCES.txt')
  if(!response.ok)throw Error()
  text.textContent=await response.text()
 }catch{
  text.textContent=(ko?'인터넷 연결을 확인해 주세요.':en?'Unable to load sources. Check your internet connection.':'全文を取得できませんでした。通信環境をご確認ください。')
 }
}
$('settings').onclick=settings
const historyViews=[
 ['all','すべて',(en?(ko?'최근 학습 순':'Most recent first'):'最近出た単語から表示')],
 ['expired','時間切れ',(en?(ko?'시간 초과 · 어려운 순':'Recent timeouts · hardest first'):'直近で時間切れになった単語・苦手順')],
 ['ng','誤答',(en?(ko?'오답 · 어려운 순':'Recent mistakes · hardest first'):'直近で間違えた単語・苦手順')],
 ['hinted','ヒント後',(en?(ko?'힌트 후 정답 · 어려운 순':'Matched after a hint · hardest first'):'直近で点滅後に正解した単語・苦手順')]
]
function historyDetail({labels,stats,result,due,ready}){
 const detail=document.createElement('details')
 const summary=document.createElement('summary')
 for(const text of [labels[0],viewing==='custom'?labels[1]:child?reading(...labels,readings):japaneseDisplay(labels[1])]){
  const cell=document.createElement('span')
  cell.textContent=text
  summary.append(cell)
 }
 const badge=document.createElement('b')
 badge.className='memoryBadge'
 summary.append(badge)
 detail.append(summary)
 const status=document.createElement('small')
 const latest={answered:'通常正解',quick:'即答',hinted:'ヒント後',expired:'時間切れ',ng:'誤答'}[result]||'未回答'
 status.textContent=en?(ko?'최근 결과 · ':'Latest · ')+ui(latest):(child?'さいごの けっか　':stats.some(s=>s.legacy)?'旧版の合算記録　':'直近の結果　')+ui(latest)
 const progress=stats.find(s=>Number.isInteger(s.level)&&s.level>0&&s.level<=15)
 const level=progress?.level??(stats.some(s=>s.ok)?1:0)
 badge.textContent='Lv.'+level
 if(ready)badge.classList.add('ready')
 status.textContent+=' · Lv.'+level+(level===15?' 👑':' · '+(progress?.percent||0)+'%')
 if(stats.some(s=>s.checkAt>0))status.textContent+=' · '+(ko?'복습 예정':en?'Review pending':child?'もういちど':'再確認待ち')
 if(due)status.textContent+='\n'+wording(child?'おさらい':'復習予定','Review','복습 예정')+' '+date(due)
 detail.append(status)
 for(const s of stats){
  const info=document.createElement('small')
  info.textContent=ko?[s.label+' · 출제 '+s.n+'회','정답 '+s.ok+' · 힌트 '+(s.hinted||0),'오답 '+s.ng+' · 시간 초과 '+(s.expired||0),'최근 학습 '+date(s.last),'최근 정답 '+date(s.success)].join('\n'):en?[s.label+' · Seen '+s.n+' times','Correct '+s.ok+' · Hinted '+(s.hinted||0),'Wrong '+s.ng+' · Timeouts '+(s.expired||0),'Last seen '+date(s.last),'Last correct '+date(s.success)].join('\n'):child?[
   s.label===labels[1]?reading(...labels,readings):s.label,
   'せいかい '+numberText(s.ok)+'かい　ヒントあり '+numberText(s.hinted||0)+'かい',
   'まちがい '+numberText(s.ng)+'かい　じかんぎれ '+numberText(s.expired||0)+'かい'
  ].join('\n'):[
   s.label+'　出現 '+numberText(s.n)+'回　平均 '+(s.ok?(s.ms/s.ok/1000).toFixed(1)+'秒':'—'),
   '正解 '+numberText(s.ok)+'回（うちヒント後 '+numberText(s.hinted||0)+'回）',
   '誤答 '+numberText(s.ng)+'回　時間切れ '+numberText(s.expired||0)+'回',
   '最終出現 '+date(s.last),'最終正解 '+date(s.success),
   s.lastHint&&'最終ヒント後正解 '+date(s.lastHint),
   s.lastExpired&&'最終時間切れ '+date(s.lastExpired),
   s.lastWrong&&'最終誤答 '+date(s.lastWrong)
  ].filter(Boolean).join('\n')
  detail.append(info)
 }
 return detail
}
let viewing
$('stats').onclick=()=>{
 viewing=target()
 if(data.lastStudyScreen==='analysis')openAnalysis()
 else openHistory()
}
function showStudy(){
 const heading=modal.querySelector('.historyTop h2')
 heading.tabIndex=-1
 heading.autofocus=true
 if(!modal.open)modal.showModal()
 heading.focus({preventScroll:true})
}
function openAnalysis(){
 const scope=viewing
 const levels=choices.level[1].filter(([id])=>scope==='all'||targetOf(id)===scope)
 data.lastStudyScreen='analysis'
 save()
 modal.classList.add('history')
 analysisView(modal,statsStore,[
  ['全モード',choices.duration[1]],['全難易度',choices.difficulty[1]],['全学習範囲',levels]
 ].map(([name,values])=>[ui(name),values.map(([k,v])=>[k,isCustom(k)?customPrefix()+v:ui(v)])]),openHistory,{high:data.bests,maxCombo:data.comboBests,distribution},ui,en,scope,ko)
 languageTabs(modal.querySelector('.historyTop'),scope,to=>{viewing=to;openAnalysis()},true)
 showStudy()
}
function memoryRows(scope,course='*'){
 const keys=course!=='*'?new Set(courseById(Number(course))[2].split(' ').flatMap(k=>progressKeys[k])):null
 const visible=scope!=='all'&&(ko||scope==='ko')?new Set(groupsByLanguage[scope].flatMap(([, ,packs])=>packs.split(' ').flatMap(k=>progressKeys[k]))):null
 const scoped=Object.fromEntries(Object.entries(data.history).filter(([id])=>{
  const key='0'+id.slice(1)
  if(keys)return keys.has(key)
  if(scope==='all')return true
  if(id.slice(1).startsWith('custom/')!==(scope==='custom'))return false
  return !visible||visible.has(key)
 }))
 const now=Date.now()
 return studyRows(scoped).filter(row=>keys||scope!=='en'||!/[가-힣]/.test(row.labels[0])).map(row=>
  Object.assign(row,memoryState(row.stats,data.practice['0'+row.sense],now)))
}
function distribution(panel,course){
 const rows=memoryRows(viewing,course),counts=Array(16).fill(0)
 for(const row of rows)counts[row.level]++
 const title=document.createElement('strong'),note=document.createElement('small')
 title.textContent=wording('現在の記憶レベル','Current memory levels','현재 기억 레벨')+' · '+numberText(rows.length)+wording('組',' pairs','쌍')
 note.textContent=wording('履歴にある組が対象です。期間・モード・難易度はグラフにのみ適用されます。','Recorded pairs only. Period, mode and difficulty apply to the graph only.','학습 기록에 있는 쌍 기준입니다. 기간, 모드, 난이도는 그래프에만 적용됩니다.')
 const grid=document.createElement('div')
 grid.className='memoryGrid'
 counts.forEach((n,i)=>{
  const cell=document.createElement('div'),label=document.createElement('small'),count=document.createElement('b')
  label.textContent='Lv.'+i
  count.textContent=numberText(n)
  const pct=rows.length?100*n/rows.length:0
  cell.append(label,count,document.createTextNode(n&&pct<1?'<1%':Math.round(pct)+'%'))
  if(n)cell.className='filled'
  grid.append(cell)
 })
 panel.replaceChildren(title,grid,note)
}
function openHistory(){
 if(!viewing||viewing==='all'||!modal.classList.contains('history'))viewing=target()
 if(data.lastStudyScreen==='analysis'){data.lastStudyScreen='history';save()}
 modal.classList.add('history')
 modal.innerHTML='<div class="historyTop"><h2>学習履歴</h2><button id="analysisOpen">学習分析へ</button><button id="backHome">タイトルへ</button></div><div id="filters" role="group" aria-label="履歴の絞り込み"></div><small id="historyNote"></small><div class="columns"><span>'+(child?'え・えいご':'絵・英単語')+'</span><span>'+(child?'もじ・いみ':'文字・和訳')+'</span></div><div id="entries"></div>'
 $('analysisOpen').onclick=openAnalysis
 $('backHome').onclick=()=>modal.close()
 const list=$('entries')
 if(child){
  modal.querySelector('h2').textContent='きろく'
  $('analysisOpen').textContent='ぶんせきへ'
 }
 if(en){
  modal.querySelector('h2').textContent=(ko?'학습 기록':'History')
  $('analysisOpen').textContent=(ko?'학습 분석':'Stats')
  $('backHome').textContent=(ko?'홈으로':'Home')
  $('filters').setAttribute('aria-label',(ko?'기록 필터':'Filter history'))
  modal.querySelector('.columns').innerHTML='<span>Prompt</span><span>Match</span>'
 }
 {
  languageTabs(modal.querySelector('.historyTop'),viewing,to=>{viewing=to;openHistory()})
  if(viewing==='custom')modal.querySelector('.columns').innerHTML=customColumns.map(s=>'<span>'+s+'</span>').join('')
  else if(ko)modal.querySelector('.columns').innerHTML='<span>문제</span><span>짝</span>'
  else if(viewing==='ko')modal.querySelector('.columns').innerHTML=en?'<span>Korean</span><span>Match</span>':child?'<span>かんこくご</span><span>こたえ</span>':'<span>韓国語</span><span>絵・読み・和訳</span>'
 }
 const history=memoryRows(viewing)
 const controls=document.createElement('div')
 controls.id='memoryControls'
 const picker=(title,choices)=>{
  const el=document.createElement('select')
  el.setAttribute('aria-label',title)
  for(const [value,text] of choices)el.add(new Option(text,value))
  controls.append(el)
  return el
 }
 const dueLabel=wording(child?'おさらい':'復習時期','Due now','복습할 때')
 const filter=picker(wording('記憶レベル','Memory level','기억 레벨'),[
  ['all',wording(child?'ぜんぶ':'全レベル','All levels','전체 레벨')],
  ['due',dueLabel+' ('+history.filter(r=>r.ready).length+')'],
  ...Array.from({length:16},(_,i)=>[i,'Lv.'+i+' ('+history.filter(row=>row.level===i).length+')'])
 ])
 const order=picker(wording('並び順','Sort order','정렬'),[
  ['default',wording(child?'いつものじゅん':'標準の順序','Default order','기본순')],
  ['low',wording('Lv. 低い順','Level ↑','낮은 레벨순')],
  ['high',wording('Lv. 高い順','Level ↓','높은 레벨순')],
  ['due',wording('復習が早い順','Review date ↑','복습일순')]
 ])
 $('filters').after(controls)
 const levelHeading=document.createElement('span')
 levelHeading.textContent='Lv.'
 modal.querySelector('.columns').append(levelHeading)
 function redraw(){
 $('filters').replaceChildren()
 const filtered=memoryList(history,filter.value,'default')
 for(const [key,label,note] of historyViews){
  const items=memoryList(reviewList(filtered,key),"all",order.value)
  const button=document.createElement('button')
  button.dataset.view=key
  button.textContent=ui(label)
  const count=document.createElement('span')
  count.textContent=numberText(items.length)+(en?'':child?'けん':'件')
  button.append(count)
  $('filters').append(button)
  button.onclick=()=>{
   for(const btn of $('filters').children)btn.setAttribute('aria-pressed',String(btn===button))
   $('historyNote').textContent=child?(key==='all'?'あたらしい じゅん':'にがてな じゅん'):note
   if(filter.value!=='all'||order.value!=='default')$('historyNote').textContent=wording('該当','Matches','결과')+' '+numberText(items.length)+' · '+wording('緑は復習時期','Green = due','초록색은 복습할 때')
   list.onscroll=null
   list.replaceChildren()
   list.scrollTop=0
   let cursor=0
   function appendPage(){
    const fragment=document.createDocumentFragment()
    for(const item of items.slice(cursor,cursor+60))fragment.append(historyDetail(item))
    list.append(fragment)
    cursor+=60
    if(cursor>=items.length)list.onscroll=null
   }
   list.onscroll=()=>{
    if(list.scrollTop+list.clientHeight>=list.scrollHeight-300)appendPage()
   }
   if(items.length)appendPage()
   else list.textContent=filter.value!=='all'?wording('該当する記録はありません。','No matching records.','해당 기록이 없어요.'):key==='all'?(en?(ko?'게임을 하면 학습 기록이 여기에 나와요.':'Play a game to see your history here.'):'プレイするとここに記録されます。'):en?(ko?'해당 기록이 없어요.':'No matching records.'):label+'の記録はありません。'
   if(data.historyView!==key){data.historyView=key;save()}
  }
 }
 const buttons=[...$('filters').children]
 ;(buttons.find(btn=>btn.dataset.view===data.historyView)||buttons[0]).click()
 }
 filter.onchange=()=>{
  data.historyView='all'
  if(filter.value==='due')order.value='due'
  redraw()
 }
 if(['low','high','due'].includes(data.historyOrder))order.value=data.historyOrder
 order.onchange=()=>{data.historyOrder=order.value;save();redraw()}
 redraw()
 showStudy()
}
let screenLock=null,requesting=false
let screenRetry=null,retryDelay=1000
function retryScreen(){
 if(!needsScreen()||screenRetry!==null)return
 screenRetry=setTimeout(()=>{
  screenRetry=null
  syncScreen()
 },retryDelay)
 retryDelay=Math.min(60000,retryDelay*2)
}
function needsScreen(){
 return !document.hidden&&(active||waiting||reviewing)
}
async function syncScreen(){
 if(!active)document.body.classList.remove('dangerPulse')
 if(!needsScreen()){
  clearTimeout(screenRetry)
  screenRetry=null
  retryDelay=1000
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
  if(lock.released){retryScreen();return}
  clearTimeout(screenRetry)
  screenRetry=null
  screenLock=lock
  const acquired=performance.now()
  lock.addEventListener('release',()=>{
   if(screenLock!==lock)return
   screenLock=null
   if(performance.now()-acquired>10000)retryDelay=1000
   retryScreen()
  })
 }catch{
  // Power saving may temporarily deny the request. Back off between retries.
  retryScreen()
 }finally{requesting=false}
}
window.addEventListener('pageshow',syncScreen)
document.addEventListener('pointerdown',()=>{if(!screenLock&&needsScreen())syncScreen()})

let durationLimit=Infinity,finalTitle=''
const manualSpeed=()=>!battle&&data.duration==='endless'
const speedKey=()=>beginner()?'beginnerSpeed':'speedStep'
const speedLimit=()=>manualPaces.length
if(!Number.isInteger(data.beginnerSpeed)||!manualPaces[data.beginnerSpeed-1])data.beginnerSpeed=1
const currentPace=()=>gamePace(data.difficulty,ok,data.duration,!!battle,child||enKids,data[speedKey()])
const generation={fallback:0,held:0}
let fullDeck,deck,blocks,elapsed,due,next,chosen,ok,ng,points,combo,maxCombo,groups,active=false,last,locked,pending
const ctx=document.createElement('canvas').getContext('2d')
ctx.font='bold 16px Arial,sans-serif'
function verbLayout(el,meaning,suffix){
 const note=document.createElement('span')
 note.textContent=suffix
 note.style.fontSize='11px'
 ctx.save()
 ctx.font='bold '+note.style.fontSize+' Arial,sans-serif'
 const noteWidth=ctx.measureText(suffix).width
 ctx.restore()
 const mainWidth=ctx.measureText(meaning).width
 // Leave room for the border even on silver blocks. Keep the annotation intact.
 const wrap=mainWidth+noteWidth>136
 const label=document.createElement('span')
 label.append(meaning)
 if(wrap)label.append(document.createElement('br'))
 label.append(note)
 el.append(label)
 return {w:Math.ceil(wrap?Math.max(mainWidth,noteWidth):mainWidth+noteWidth)+16,h:wrap?maxTileHeight:46}
}
function standardLayout(el,v){
 if(kanaGame(v.sourceCourse)&&!v.lang){
  el.textContent=v.label
  el.style.fontSize='28px'
  el.style.lineHeight='34px'
  return {w:Math.max(54,Array.from(v.label.replace(/[\uFE0F\u20E3]/gu,'')).length*34+16),h:46}
 }
 let lines=[v.label]
 if(en&&['ko','english'].includes(target())&&v.lang&&ctx.measureText(v.label).width>91){
  const words=v.label.split(' ')
  if(words.length>1){
   const splits=words.slice(1).map((_,i)=>[words.slice(0,i+1).join(' '),words.slice(i+1).join(' ')])
   const width=pair=>Math.max(...pair.map(x=>ctx.measureText(x).width))
   lines=splits.sort((a,b)=>width(a)-width(b))[0]
  }
 }else if(v.lang&&ctx.measureText(v.label).width>91){
  const chars=v.label.match(/.\uFE0F?/gu)||[]
  let cut=1
  while(cut<chars.length-1&&ctx.measureText(chars.slice(0,cut+1).join('')).width<=91)cut++
  const split=i=>[chars.slice(0,i).join(''),chars.slice(i).join('')]
  lines=split(cut)
  const balanced=split(Math.ceil(chars.length/2))
  const form=v.label.indexOf("（")
  if(form>0&&v.label.endsWith("）"))lines=split(form)
  else if(ctx.measureText(lines[1]).width>91||
     (lines[1].length<3&&balanced.every(t=>ctx.measureText(t).width<=91)))lines=balanced
 }
 const w=Math.max(52,Math.ceil(Math.max(...lines.map(s=>ctx.measureText(s).width)))+20),h=lines.length===1?46:maxTileHeight
 el.textContent=lines.join('\n')
 return {w,h}
}
function tileLayout(el,v){
 if(isCustom(data.level)){
  const chars=Array.from(v.label)
  const lines=ctx.measureText(v.label).width<=144?[v.label]:[chars.slice(0,Math.ceil(chars.length/2)).join(''),chars.slice(Math.ceil(chars.length/2)).join('')]
  const width=Math.max(...lines.map(s=>ctx.measureText(s).width))
  el.textContent=lines.join('\n')
  if(width>155)el.style.fontSize=Math.floor(16*155/width)+'px'
  return {w:Math.ceil(Math.max(36,Math.min(width,155)))+20,h:lines.length===1?46:maxTileHeight}
 }
 const source=v.sourceCourse??data.level
 if(!v.lang&&EN.guidedKana(ko?source-300:source)&&v.label.includes(' ')){
  const [picture,sound]=v.label.split(' ')
  const note=document.createElement('small')
  note.textContent=sound
  el.append(document.createTextNode(picture),note)
  const icons=Array.from(picture.replace(/[\uFE0F\u20E3]/gu,'')).length
  const stacked=sound.length>5||icons>1
  el.classList.add('romaji')
  if(stacked)el.classList.add('stacked')
  const iconWidth=icons*28
  const textWidth=Math.ceil(ctx.measureText(sound).width)
  return {w:(stacked?Math.max(iconWidth,textWidth):iconWidth+textWidth+4)+18,h:stacked?maxTileHeight:46}
 }
 if((isKoreanPicture(source)||source===601)&&v.lang){
  const [picture,hint]=v.label.split(' ')
  el.textContent=picture
  el.style.fontSize='26px'
  el.style.lineHeight='30px'
  if(!hint)return {w:56,h:46}
  const note=document.createElement('small')
  note.textContent=hint
  el.append(note)
  el.classList.add('stacked','romaji')
  return {w:Math.max(56,hint.length*(en?9:15)+20),h:maxTileHeight}
 }
 if((en||target()==='ko')&&v.reading&&v.label!==v.reading){
  const note=document.createElement('small')
  note.textContent=v.reading
  el.append(document.createTextNode(v.label),note)
  el.classList.add('withReading')
  ctx.save()
  ctx.font='bold 12px Arial,sans-serif'
  const width=ctx.measureText(v.reading).width
  ctx.restore()
  return {w:Math.ceil(Math.max(width,ctx.measureText(v.label).width,36))+20,h:46}
 }
 const form=v.lang&&v.verbBase&&v.label.match(/^(.+)(（(?:過去|過去分詞|過去・過去分詞|かこ|かこぶんし|かこ・かこぶんし)）)$/)
 if(form)return verbLayout(el,form[1],form[2])
 return standardLayout(el,v)
}
function make(v){
 const el=document.createElement('div')
 el.className='tile'+(v.lang?' jp':'')
 const {w,h}=tileLayout(el,v)
 el.style.width=w-2+'px';el.style.height=h-2+'px'
 const b={el,v,w,h,y:0,rest:false,mistakes:0,shown:Date.now()}
 el.onpointerdown=e=>{if(e.isPrimary&&e.button===0){e.stopPropagation();select(b,e)}}
 el.onclick=e=>{e.stopPropagation();if(e.detail===0)select(b)}
 return b
}
let sequence=0,unpairedDrops=0,excluded=null,practice
data.practice??=previousPractice(data.history)
let sessionStudy,variety
function learn(v,result){
 if(battle)return
 const key='0'+v.sense
 if(!sessionStudy.before.has(key))sessionStudy.before.set(key,progressResult(data.practice,key))
 if(firstCorrect(data.history,data.practice,key,result))sessionStudy.firstSolved=(sessionStudy.firstSolved??0)+1
 if(result!=='ng')sessionStudy[result]++
 notePractice(data.practice,v,result)
 if(automatic()){
  const recent=sessionStudy.autoRecent??=[]
  recent.push(result!=='ng'&&result!=='expired')
  if(recent.length>6)recent.shift()
  if(v.band>=autoIndex||result==='ng'||result==='expired')autoIndex=estimate(data.level).index
 }
 scheduleWord(v)
 if(beginnerState&&beginnerState.memory[v.sense])data.practice[key].mastered=beginnerState.memory[v.sense].mastered
 writer.mark(v,true)
}
const entries=[['answered','正解済み'],['hinted','ヒント後正解'],['wrong','誤答'],['timeout','時間切れ'],['fresh','未回答']]
const categoryOf=result=>({quick:'answered',answered:'answered',hinted:'hinted',ng:'wrong',expired:'timeout'})[result]??'fresh'
function packProgress(){
 return Object.fromEntries(Object.entries(progressKeys).map(([id,keys])=>{
  const counts=Object.fromEntries(entries.map(([k])=>[k,0]))
  for(const key of keys)counts[categoryOf(progressResult(data.practice,key))]++
  return [id,counts]
 }))
}
function segments(counts){
 return entries.map(([key])=>'<i style="flex:'+counts[key]+';background:'+answerColors[key]+'"></i>').join('')
}
function rangeSummary(counts,total){
 const label=rangeName().replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 let rows=''
 for(const [key,name] of entries){
  const n=counts[key],percent=n*100/total
  const ratio=percent>0&&percent<1?(en?'&lt;1%':'1%未満'):percent>99&&percent<100?(en?'&gt;99%':'99%超'):Math.round(percent)+'%'
  rows+='<li style="--tone:'+answerColors[key]+'"><span>'+ui(name)+'</span><b>'+numberText(n)+(en?'':child?'くみ':'組')+'</b><span>'+ratio+'</span></li>'
 }
 const n=sessionStudy.firstSolved??0
 const title=ko?'이번 첫 정답':en?'First solves this game':child?'こんかい はじめてとけた':'今回初めて解けた組'
 const unit=ko?'쌍':en?'':child?'くみ':'組'
 const raised=Object.keys(sessionStudy.raised||{}).length
 rows='<li class="firstSolved" style="--tone:transparent"><span>'+wording(child?'レベルが あがった':'今回昇格した組','Pairs leveled up','이번에 레벨 업')+'</span><b>'+numberText(raised)+unit+'</b></li>'+rows
 // First solves overlap the status categories, so exclude them from percentages.
 rows='<li class="firstSolved" style="--tone:transparent"><span>'+title+'</span><b>'+numberText(n)+unit+'</b></li>'+rows
 const summary='<footer class="rangeSummary"><b>'+label
 if(ko)return summary+' · '+numberText(total)+'쌍</b><div aria-hidden="true">'+segments(counts)+'</div><ul>'+rows+'</ul><small>각 짝의 최근 결과입니다. 시간 초과는 오답보다 우선합니다. 다시 도전하면 기록이 바뀝니다.</small></footer>'
 if(en)return summary+' · '+numberText(total)+' pairs</b><div aria-hidden="true">'+segments(counts)+'</div><ul>'+rows+'</ul><small>Latest attempt per pair. A timeout takes priority over a mistake. Try the pair again to update its status.</small></footer>'
 if(child)return summary+'　'+numberText(total)+'くみ</b><div aria-hidden="true">'+segments(counts)+'</div><ul>'+rows+'</ul></footer>'
 return summary+'　全'+numberText(total)+'組</b><div aria-hidden="true">'+segments(counts)+'</div><ul>'+rows+'</ul><small>同じブロックで解き直しても誤答のままです。時間切れが優先され、再出題時の結果で更新されます。正解済みは即答と通常正解の合計です。割合は四捨五入のため、合計が100%にならない場合があります。</small></footer>'
}
function courseProgress(){
 const {before}=sessionStudy
 const counts={answered:0,hinted:0,wrong:0,timeout:0,fresh:0}
 let improved=0,first=0
 for(const v of fullDeck[0]){
  const key='0'+v.sense
  const result=progressResult(data.practice,key)
  const category=categoryOf(result)
  counts[category]++
  if(!result)continue
  if(before.has(key)&&!before.get(key))first++
  if(category==='answered'){
   if(['expired','ng','hinted'].includes(before.get(key)))improved++
  }
 }
 const total=fullDeck[0].length,seen=total-counts.fresh,independent=counts.answered
 return {total,seen,independent,improved,first,counts}
}
function studyTip(fresh){
 const {expired,quick}=sessionStudy
 const attempts=ok+ng+expired
 const t=wording
 const {preset}=data
 const now=Date.now()
 const dueNow=fullDeck[0].some(v=>{
  const key='0'+v.sense
  const at=nextReview(data.history[key],data.practice[key])
  return at>0&&at<=now
 })
 if(preset==='auto'&&attempts>=5){
  if(expired+ng>=attempts*.2)return t(child?'ひかった ことばから さがそう！':'おまかせでは、ミスが続くと新出を控えます。点滅したペアから探しましょう。','Auto eases up on new pairs after misses. Look for flashing blocks first.','자동은 실수가 이어지면 새 단어를 줄여요. 깜박이는 블록부터 찾아보세요.')
  if(dueNow)return t(child?'おまかせで おさらいも しよう！':'復習時期のペアがあります。おまかせを続けて、時間を置いても思い出せるか試しましょう。','Stay on Auto to revisit pairs that are due.','자동으로 복습할 짝을 다시 맞혀 보세요.')
  if(fresh)return t(child?'おまかせで つぎの ことばに あおう！':'おまかせでは即答が増えると新しいペアが出やすくなります。まずは正確に合わせましょう。','Auto adds more new pairs as you get quicker. Focus on accuracy first.','자동은 즉답이 늘면 새 단어를 늘려요. 먼저 정확하게 맞혀 보세요.')
 }
 if(preset==='gacha'&&attempts>=5&&ok/attempts>=.8)return t(child?'すこし やすんで また ガチャを めざそう！':'ガチャ優先でも復習時期は変わりません。時間を置いてから再挑戦すると、記憶レベルを上げるチャンスです。','Draw first keeps review intervals. Try again after a break to build memory levels.','뽑기 우선도 복습 간격은 같아요. 잠시 후 다시 도전해 기억 레벨을 올려 보세요.')
 if(attempts<5)return t(child?'こたえあわせで ことばを みてみよう！':'正解モードで気になったペアを確認し、同じ出題方針でもう一度試してみましょう。','Check the pairs in Answer mode and try the same preset again.','정답 모드에서 짝을 확인하고 같은 출제 방식으로 다시 해 보세요.')
 if(expired>=attempts*.2){
  if(beginnerState&&preset==='custom'&&data.rules.pace==='fast')
   return t(child?'あたらしい ことばを ゆっくり だしてみよう。':'時間切れが多めです。カスタムの「新出ペース」を標準に戻してみましょう。','Several pairs timed out. Try Normal for New word pace in Custom.','시간 초과가 많아요. 맞춤에서 새 단어 속도를 표준으로 바꿔 보세요.')
  return t(child?'ひかった ことばから さがそう！':'時間切れが多めです。点滅したブロックの相手から探してみましょう。','Several pairs timed out. Look for the flashing block’s partner first.','시간 초과가 많아요. 깜박이는 블록의 짝부터 찾아보세요.')
 }
 if(ng/attempts>=.2){
  if(preset!=='review'&&dueNow)return t(child?'「おさらい」で もういちど あわせよう！':'誤答が多めです。次は「定着優先」で復習時期のペアを練習しましょう。','Try Review first to revisit pairs that are due after a tricky round.','오답이 많았어요. 다음에는 복습 우선으로 복습할 짝을 연습해 보세요.')
  return t(child?'まちがえた ことばを あとで もういちど！':'正解モードで間違えたペアを確認し、少し時間を置いて再挑戦しましょう。','Check missed pairs in Answer mode, then try again after a break.','정답 모드에서 틀린 짝을 확인하고 잠시 후 다시 도전해 보세요.')
 }
 if(preset==='custom'&&beginnerState&&data.rules.pace!=='fast'&&quick>=ok*.6&&attempts>=10)
  return t(child?'あたらしい ことばを もうすこし はやく だしてみよう！':'即答が多いので、カスタムの「新出ペース」を一段上げてみましょう。','Lots of quick matches! Raise New word pace one step in Custom.','즉답이 많아요! 맞춤에서 새 단어 속도를 한 단계 높여 보세요.')
 if(dueNow&&preset!=='review'&&(preset==='newWords'||!fresh))
  return t(child?'つぎは「おさらい」で おぼえているか ためそう！':'復習時期のペアがあります。次は「定着優先」で思い出せるか試しましょう。','Some pairs are due. Try Review first to test your recall.','복습할 짝이 있어요. 복습 우선으로 기억나는지 확인해 보세요.')
 if(fresh&&preset!=='newWords'&&!dueNow&&attempts>=10&&ok/attempts>=.9)
  return t(child?'「あたらしく」で もっと ことばに であおう！':'正解が安定しています。「新出優先」でまだ答えていないペアに挑戦しましょう。','You’re matching accurately. Try New first for more unseen pairs.','정확하게 맞히고 있어요. 새 단어 우선으로 새로운 짝에 도전해 보세요.')
 if(dueNow&&preset==='review')return t(child?'「おさらい」で また あわせてみよう！':'まだ復習時期のペアがあります。「定着優先」を続けてみましょう。','More pairs are due. Keep using Review first.','아직 복습할 짝이 있어요. 복습 우선을 이어 가세요.')
 if(fresh&&!dueNow&&preset==='newWords')return t(child?'「あたらしく」で つぎの ことばに ちょうせん！':'まだ未回答のペアがあります。「新出優先」を続けて、復習時期が来たら「バランス」に切り替えましょう。','Keep using New first for unseen pairs. Switch to Balanced when reviews are due.','새 단어 우선으로 새 짝을 더 만나고 복습할 때가 되면 균형으로 바꿔 보세요.')
 if(fresh)return t(child?'「バランス」で あたらしい ことばと おさらいを いっしょに！':'「バランス」なら、新しいペアに取り組みながら復習時期に合わせておさらいできます。','Use Balanced to mix new pairs with reviews that are due.','균형으로 새 단어와 복습할 짝을 함께 연습해 보세요.')
 return t(child?'すこし やすんで また おもいだせるかな？':'少し時間を置いてから「定着優先」で、覚えたペアを思い出せるか試しましょう。','Take a break, then try Review first to see what you remember.','잠시 쉬었다가 복습 우선으로 기억나는지 확인해 보세요.')
}
function adviceCard(){
 const {total,improved,first,counts}=courseProgress()
 const progress=improved?'前回苦戦した'+numberText(improved)+'組に、今回はヒントなしで正解！ ':
  first?'新しく'+numberText(first)+'組に挑戦しました！ ':''
 const message=(automatic()?estimate(data.level).description+(en?'. ':'。'):'')+studyTip(counts.fresh)
 return '<aside class="advice"><b>★ '+(en?(ko?'학습 도움말':'Study tip'):child?'ひとこと': '学習アドバイス')+'</b><div class="adviceLine">'+(child||en?'':progress)+message+'</div>'+rangeSummary(counts,total)+'</aside>'
}
async function presentResult(content){
 const animations=content.getAnimations({subtree:true})
 await Promise.allSettled(animations.map(animation=>animation.finished))
 if(!content.isConnected||!modal.open)return
 const advice=content.querySelector('.advice')
 if(!advice||matchMedia('(prefers-reduced-motion: reduce)').matches){
  delete content.dataset.stage
  return
 }
 content.dataset.stage='comment'
 const line=advice.querySelector('.adviceLine')
 const text=line.textContent
 // Keep the complete text in the layout so the review list never moves.
 const chars=Array.from(text)
 const step=Math.min(35,2600/chars.length)
 line.replaceChildren(...chars.map((char,i)=>{
  const span=document.createElement('span')
  span.textContent=char
  span.style.setProperty('--reveal',i*step+'ms')
  return span
 }))
 const showAll=()=>{
  line.textContent=text
  delete content.dataset.stage
  advice.removeEventListener('click',showAll)
 }
 advice.addEventListener('click',showAll,{once:true})
 const lastLetter=line.lastChild.getAnimations()[0]
 if(lastLetter)lastLetter.finished.then(showAll,showAll)
 else showAll()
}
function recordTimeout(a,b){
 if(a.timeoutRecorded)return
 sound.cue('expired')
 a.timeoutRecorded=true
 trackAttempt(null,false,[a.v.sense,b.v.sense],true)
 statsStore.event('timeout',a.v.sense)
 learn(a.v.lang?b.v:a.v,'expired')
}
const wordTiles=()=>blocks.filter(t=>!t.glass)
const boardWords=()=>wordTiles().map(t=>t.v)
const ages=()=>new Map(wordTiles().map(b=>[b.v,sequence-b.arrived]))
function observe(b){
 if(b.s)return
 const v=b.v,history=battle?{}:data.history
 const [answer]=v.links
 b.s=history[v.lang+v.sense]??={label:v.originalLabel??v.label,answers:answer.originalLabel??answer.label,n:0,ok:0,ng:0,ms:0}
 b.s.n++;b.s.last=Date.now()
 if(!battle)writer.mark(v)
}
function place(b,pos,init=false){
 variety?.show(b.v)
 excluded=init?null:excludeRecent(b.v)
 if(!init){sequence++;sound.cue('drop')}
 practice?.placed(b.v)
 b.arrived=sequence
 b.x=pos.x
 if(init){b.y=pos.y;b.rest=true}
 // Physics sorts blocks by height, not by arrival.
 const partner=beginnerState
  ?wordTiles().filter(a=>match(a.v,b.v)&&!a.frozen&&!a.mate&&!blocks.some(t=>t.mate===a))
   .sort((a,b)=>a.arrived-b.arrived)[0]
  :wordTiles().find(a=>match(a.v,b.v))
 if(!init)unpairedDrops=partner?0:unpairedDrops+1
 if(partner){
  pairAge(partner,b,elapsed,true)
  partner.mate=b
 }
 observe(b)
 blocks.push(b);field.append(b.el)
}
const rail=document.createElement('div')
rail.id='rail'
const gauge=document.createElement('div')
gauge.id='gauge'
rail.append(gauge)
let gaugePixels=-1
function updateGauge(){
 const px=Math.max(0,Math.min(W,Math.round(W*(due-elapsed)/currentPace().interval)))
 if(px===gaugePixels)return
 gaugePixels=px
 gauge.style.transform='scaleX('+px/W+')'
}
const cancelSelection=$('cancelSelection')
cancelSelection.onclick=()=>{
 if(active&&chosen)sound.cue('cancel')
 if(active&&chosen)replay?.touch(elapsed,{control:'cancel'})
 clear()
 if(active)recordFrame(true)
}
let preview
field.style.setProperty('--danger-line',line+'px')
const danger=()=>blocks.some(a=>a.rest&&a.y<=line+maxTileHeight)
// Landing predictions change as a tile clears the spawn area, not at
// every intermediate pixel. Insertions and removals call aim directly.
function entryCount(height){
 let count=0
 for(const t of blocks)if(t.y<height)count++
 return count
}
// Count only space reachable from above, excluding gaps under shelves.
let dangerDirty=true
const skyline=new Uint16Array(W)
function freeBoard(){
 skyline.fill(H)
 for(const t of blocks){
  if(!t.rest)continue
  for(let x=t.x;x<t.x+t.w;x++)skyline[x]=Math.min(skyline[x],t.y)
 }
 return skyline.reduce((sum,y)=>sum+y,0)/(W*H)
}
function updateDanger(over){
 if(over&&!rail.classList.contains('critical'))sound.cue('danger')
 rail.classList.toggle('critical',over)
 const body=document.body
 if(!over){
  if(body.classList.contains('dangerPulse'))body.classList.remove('dangerPulse')
  return
 }
 if(!dangerDirty&&body.classList.contains('dangerPulse'))return
 dangerDirty=false
 const free=freeBoard()
 const period=800+Math.round(2000*Math.min(1,free/.5))
 body.style.setProperty('--danger-period',period+'ms')
 body.classList.add('dangerPulse')
}
function aim(){
 dangerDirty=true
 if(!preview)return
 const pos=landing(preview.w,preview.h,blocks,null,supports)
 preview.entryCount=entryCount(preview.h)
 preview.pos=pos
 preview.x=pos?.x??preview.x??0
 preview.y=-preview.h-6
 preview.el.style.transform='translate('+(preview.x+1)+'px,'+(preview.y+1)+'px)'
 rail.classList.toggle('right',preview.x+preview.w/2>W/2)
}
let currentLook,beginnerState=null
const schedule=new Map(),retiredReviews=new Map()
function reopenPair(word){
 const mate=[...word.links][0]
 for(const v of [word,mate]){
  v.solved.clear()
  if(!deck[v.lang].includes(v))deck[v.lang].push(v)
 }
 retiredReviews.delete(word.sense)
}
function releaseReviews(now){
 for(const [sense,word] of retiredReviews){
  if(schedule.get(sense)<=now&&!checks.has(sense))reopenPair(word)
 }
}
function scheduleWord(v){
 const key='0'+v.sense
 schedule.set(v.sense,nextReview(data.history[key],data.practice[key],customRules().early))
}
const adaptivePreset=()=>data.preset==='auto'||data.preset==='gacha'
function studyOptions(options,opening){
 if(beginner()||data.difficulty==='easy')options=spacedOptions(options,schedule,data.history,Date.now())
 if(adaptivePreset()){
  const now=Date.now()
  const theme=data.preset==='auto'?variety.theme(ok):null
  const eligible=automatic()?autoPool(options,autoIndex,schedule,data.practice,sessionStudy.autoRecent||[],'custom',kidsLanguage(data.language),now,Math.random,theme):options
  const targets=sessionStudy.targets??=[]
  const pool=adaptivePool(eligible,schedule,data.history,data.practice,sessionStudy.answers||[],1-freeBoard(),targets,data.preset==='gacha',now,Math.random,theme)
  return theme?variety.vary(pool,schedule,now,opening):pool
 }
 if(!automatic())return studyPool(options,schedule,Date.now(),data.preset)
 return autoPool(options,autoIndex,schedule,data.practice,sessionStudy.autoRecent||[],data.preset,kidsLanguage(data.language))
}
const chooseStudy=(options,opening)=>battle?duelPick(options):practice?practice.choose(studyOptions(options,opening),sequence):duelPick(studyOptions(options,opening))
const chooseBeginner=(options,preferNew=false)=>{
 if(battle)return duelPick(options)
 if(data.preset==='custom')return chooseStudy(options)
 options=studyOptions(options)
 const result=v=>progressResult(data.practice,'0'+v.sense)
 if(preferNew){
  const fresh=options.filter(v=>!result(v))
  if(fresh.length)return fresh[Math.floor(Math.random()*fresh.length)]
 }
 return beginnerPick(options,result)
}
function beginnerKnown(v){
 if(battle)return false
 const record=data.practice['0'+v.sense]
 if(!record||progressResult(data.practice,'0'+v.sense)!==record.result)return false
 return record.mastered??(['quick','answered','hinted'].includes(record.result)&&record.run>=3)
}
function trackAttempt(success,quick=false,misses=[],timeout=false){
 if(!battle&&adaptivePreset()){
  const answers=sessionStudy.answers??=[]
  answers.push(success==null?0:quick?2:1)
  if(answers.length>24)answers.shift()
 }
 if(!beginnerState)return
 beginnerPressure(beginnerState,1-freeBoard())
 const ids=beginnerState.ids
 beginnerAttempt(beginnerState,success,fullDeck,chooseBeginner,quick,misses,elapsed,timeout,beginnerKnown)
 if(ids!==beginnerState.ids)deck=beginnerPool(fullDeck,beginnerState)
}
function refreshCopies(){
 for(const t of linkCopies(wordTiles(),elapsed)){
  t.phase=null;t.period=null;t.el.classList.remove('warning')
 }
}
const checks=new Map()
function checkPrompt(){
 if(battle||!checks.size)return null
 const tiles=wordTiles()
 // Complete the pending question before introducing any other review.
 const waiting=tiles.find(t=>t.checkPrompt&&!t.frozen&&!tiles.some(u=>match(t.v,u.v)))
 if(waiting)return {word:[...waiting.v.links][0]}
 if(danger()||unpairedDrops>=2||tiles.some(t=>t.checkPrompt&&!t.frozen))return null
 const word=dueWord(checks,tiles,Date.now())
 if(!word)return null
 // Reopen only this pair if the cycle already retired it.
 if(!beginnerState&&word.solved.size)reopenPair(word)
 return {word,checkPrompt:true}
}
function beginCycle(pool){
 checks.clear()
 schedule.clear()
 retiredReviews.clear()
 if(!battle)for(const word of pool[0])scheduleWord(word)
 if(!battle)for(const face of pool)for(const word of face){
  const record=data.history[word.lang+word.sense]
  if(record?.checkAt>0)checks.set(word.sense,{word,record})
 }
 // Reuse the original objects so words still on the board retain their
 // translations, exclusions and duel ownership across the cycle boundary.
 fullDeck=pool
 deck=beginnerState?beginnerPool(pool,beginnerState):pool
 for(const face of deck)for(const word of face)word.solved.clear()
 const mix=data.preset==='custom'&&Object.values(data.mix).some(Boolean)?data.mix:defaultMix
 practice=battle||beginner()&&data.preset!=='custom'?null:soloPicker(pool,data.practice,Date.now(),Math.random,mix,true)
}
function reserve(){
 if(preview===chosen&&chosen)clear()
 preview?.el.remove()
 if(!battle&&!beginnerState)releaseReviews(Date.now())
 let result=checkPrompt()
 if(variety&&data.preset==='auto'&&!lesson&&!danger()&&unpairedDrops<2&&freeBoard()>.5&&
    (result||(sessionStudy.answers||[]).slice(-6).filter(x=>!x).length<2)&&
    (!result||result.word&&wordTiles().some(t=>t.checkPrompt&&match(t.v,result.word)))){
  const word=variety.contrast(wordTiles(),schedule,data.mixups||[],Date.now(),ok,automatic()?autoIndex:Infinity,!!result)
  if(word)result={word}
 }
 if(!result&&beginnerState){
  beginnerPressure(beginnerState,1-freeBoard())
  result={word:beginnerDraw(deck,wordTiles(),beginnerState,next,Math.random,fullDeck,unpairedDrops)}
 }else if(!result){
  const board=boardWords()
  const rescue=priorityPartner(deck,board,next,ages(),excluded,unpairedDrops,danger())
  const drawNext=lang=>draw(deck[lang],board,false,ages(),excluded,chooseStudy)
  result=rescue?{word:rescue}:drawNext(next)
  if(!result.word){
   const partner=rescueWord(deck,board,next,ages())
   result=partner?{word:partner}:drawNext(1-next)
  }
  // A custom exclusion may leave only the most recent tile's partner.
  if(!result.word&&isCustom(data.level))result.word=rescueWord(deck,board,next,ages())
  // Remaining entries may all be paired or blocked by active synonyms.
  if(!result.word&&deck[0].length<fullDeck[0].length){
   beginCycle(fullDeck)
   result=drawNext(next)
   if(!result.word)result=drawNext(1-next)
  }
 }
 const word=result.word
 preview=word?make(word):null
 if(!preview){generation.held++;return}
 variety?.show(word)
 preview.checkPrompt=!!result.checkPrompt
 preview.fallback=result.fallback
 if((!beginnerState||sequence>1)&&Math.random()<silverRate){
  if(active)sound.cue('rare')
  preview.rare=true
  preview.el.classList.add('rare')
 }
 preview.el.classList.add('waitingWord')
 field.append(preview.el)
 aim()
}
const skip=$('skip')
function canSkip(){
 if(!active||reviewing||(lesson&&lesson.kind!=='skip'))return false
 return supports.length>0||(!pending.length&&preview?.pos?.y>=0)
}
skip.onclick=()=>{
 if(!canSkip())return
 sound.cue('skip')
 replay?.touch(elapsed,{control:'skip'})
 if(supports.length){
  endHolds(Infinity)
  for(const burst of bursts){finishPress(burst);burst.growth=null}
  meters.remove()
  step(blocks,0,0)
  aim()
  render()
  recordFrame(true)
  return // Resume the existing countdown without consuming the waiting word.
 }
 if(!spawn(true))return
 due=elapsed+currentPace().interval
 recordFrame(true)
 if(lesson){
  endLesson()
  save()
 }
 render()
}
function spawn(skipped=false){
 aim()
 if(!preview?.pos)return false
 if(preview.pos.y<0){
  // A moving tile yields no prediction. Only a settled overflow ends play.
  active=false
  clear()
  render()
  document.body.classList.remove('dangerPulse')
  preview.el.classList.add('blocked')
  setTimeout(()=>finish(),2200)
  return false
 }
 const b=preview
 preview=null
 b.el.classList.remove('waitingWord')
 b.y=0
 place(b,b.pos)
 step(blocks,0,0,supports)
 if(b.fallback)generation.fallback++
 if(skipped&&beginnerState&&!lesson)beginnerSkip(beginnerState,elapsed)
 next=1-b.v.lang;reserve();save();return true
}
// Glass absorbs the tap without entering selection or assisted hit testing.
function bindGlassPress(tile){
 tile.el.onclick=null
 tile.el.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  e.stopPropagation()
  if(active&&!reviewing&&!modal.open)indentTile(tile,e)
 }
}
function makeGlass({w,h,x,y,rest=false,thawSide}){
 const el=document.createElement('div')
 el.className='tile glass'
 if(thawSide!=null)el.classList.add('thawed',thawSide?'jp':'front')
 el.style.width=w-2+'px';el.style.height=h-2+'px'
 el.setAttribute('aria-label',(en?(ko?'유리 블록':'Glass tile'):'透明ブロック'))
 const tile={glass:true,w,h,x,y,rest,el,thawSide}
 bindGlassPress(tile)
 return tile
}
function glassBlock(shape){
 const tile=makeGlass(shape)
 blocks.push(tile);field.append(tile.el)
 return tile
}
function penalize(tile,count){
 for(let i=0;i<count;i++)pending.push({w:tile.w,h:tile.h})
}
function dropPenalties(){
 while(pending.length){
  const {w,h}=pending[0],pos=landing(w,h,blocks,null,supports)
  if(!pos||pos.y<0)return
  pending.shift()
  glassBlock({w,h,x:pos.x,y:Math.min(0,pos.y)})
  aim()
 }
}
// Keep the words visible while the underlying game state already contains
// glass. Paused saves never need to serialize DOM elements or a second pair.
const frozenReviews=new Map()
function endHolds(now){
 while(supports.length&&supports[0].until<=now){
  const {glass}=supports.shift()
  if(!glass)continue
  const review=frozenReviews.get(glass)
  review.el.remove()
  frozenReviews.delete(glass)
  glass.el.style.visibility=''
  if(review.clearAfter)fadeGlass(glass,false)
 }
}
function transformStones(tiles){
 if(tiles.includes(chosen))clear()
 blocks=blocks.filter(t=>!tiles.includes(t))
 for(const t of tiles){
  practice?.expired(t.v,sequence)
  const glass=glassBlock({...t,thawSide:t.v.lang})
  // A distinct replay tile keeps earlier frozen frames intact.
  frozenReviews.set(glass,{...t,glass:true,frozen:false,rare:false})
  glass.el.style.visibility='hidden'
  t.el.classList.remove('frozen','rare','warning','bad')
  t.el.classList.add('glass','thawed','reviewWord')
  bindGlassPress(frozenReviews.get(glass))
  paintSurface(frozenReviews.get(glass))
  supports.push({x:t.x,y:t.y,w:t.w,h:t.h,until:elapsed+growthTime,glass})
 }
 if(!preview)reserve()
 else aim()
}
function removeGlass(t,slow){
 // Consume the target once, even if another correct match arrives mid-review.
 blocks=blocks.filter(b=>b!==t)
 const review=frozenReviews.get(t)
 if(review){review.clearAfter=true;return}
 fadeGlass(t,slow)
}
function fadeGlass(t,slow){
 sound.cue('glass')
 t.el.classList.add('vanish')
 if(slow){
  focusLesson('fade',[t],'正解！ 近くの透明ブロックが消えるよ')
  t.el.classList.add('slow')
 }
 setTimeout(()=>{
  t.el.remove()
  if(slow&&lesson?.tiles.includes(t))endLesson()
 },slow?1350:260)
}
data.lessons??={}
let lesson=null,guideAfter=0
const coach=document.createElement('div')
coach.id='coach'
coach.setAttribute('role','status')
function focusLesson(kind,tiles,text){
 clear()
 locked=0
 lesson={kind,tiles}
 document.body.classList.add('teaching')
 field.classList.add('teaching')
 for(const b of tiles)b.el.classList.add('focusTile')
 if((automatic()||isCustom(data.level))&&kind==='basic')text=ko?'짝이 되는 블록을 눌러 보세요!':en?'Tap the matching pair!':'ペアになるブロックをタップしよう！'
 else if(ko)text=kind==='basic'?KO.hint(data.level):KO.guides[kind]??text
 else if(target()==='ko'&&kind==='basic')text=en?(isKoreanPicture(data.level)?'Match the Korean word to its picture!':'Match Korean and English words!'):child?(isKoreanPicture(data.level)?'えと かんこくごを あわせよう！':'かんこくごと ひらがなを あわせよう！'):isKoreanPicture(data.level)?'絵に合う韓国語をタップしよう！':'韓国語と日本語のペアをタップしよう！'
 else if(en)text=kind==='basic'?EN.courseHint(data.level):EN.guides[kind]??text
 else if(kind==='basic'&&kanaGame())text='えと おなじ なまえを えらぼう！'
 else if(child)text=guides[kind]??text
 positionCoach(tiles,text)
 last=performance.now()
}
function positionCoach(tiles,text){
 coach.textContent=text
 const gaps=[80,245,410,530]
 coach.style.top=gaps.find(y=>tiles.every(t=>t.y+t.h<y-8||t.y>y+94))+'px'
 field.append(coach)
}
function endLesson(){
 if(!lesson)return
 if(lesson.kind!=='fade')data.lessons[lesson.kind]=true
 guideAfter=elapsed+2000
 for(const t of lesson.tiles)t.el.classList.remove('focusTile')
 coach.remove()
 document.body.classList.remove('teaching')
 field.classList.remove('teaching')
 lesson=null
 last=performance.now();scheduleFrame()
}
const introGuides=['basic','early']
function lessonKey(){
 if(automatic())return 'auto'+data.level
 if(isCustom(data.level))return 'custom'
 if(ko)return 'koUI'+(kanaGame()||data.level===601?'Picture':data.level<405?'Kana':data.level<=418?'Kanji':target())
 if(target()==='ko')return isKoreanPicture(data.level)?'koPicture':'koWords'
 return data.level<120?'enPictureV2'+data.level:'enVocabulary'
}
function checkLesson(){
 if(frozenReviews.size)return
 if(!active||lesson)return
 const done=data.lessons
 if(!done.pause&&!battle&&durationLimit===Infinity&&elapsed>=12*60000){
  return focusLesson('pause',[{el:$('pause'),y:-80,h:50}],'ポーズボタンで休憩できるよ。得点を記録して終わるときは「終了して結果へ」を選んでね。')
 }
 const nextGuide=(en||target()==='ko')&&!done[lessonKey()]?'basic':kanaGame()&&!done.kana?"basic":introGuides.find(key=>!done[key])
 if(!nextGuide&&done.skip&&done.glass&&done.stone&&done.silver)return
 for(const tile of preview?[...blocks,preview]:blocks){
  if(tile.rare||tile.glass||tile.frozen)tile.seenAt??=elapsed
  if(tile.glass&&tile.rest)tile.settledAt??=elapsed
  if(tile.glass&&!tile.rest)tile.settledAt=null
 }
 if(elapsed<guideAfter)return
 const ordinary=t=>t.mate&&!t.rare&&!t.mate.rare
 const other=preview&&wordTiles().find(t=>!t.frozen&&match(t.v,preview.v))
 const waiting=other&&!preview.rare&&!other.rare
 const pair=blocks.find(t=>ordinary(t)&&!t.frozen&&t.rest&&t.mate.rest)
 switch(nextGuide){
 case 'basic':
  if(pair)focusLesson('basic',[pair,pair.mate],'対応する単語を選択して、ブロックを消そう')
  return
 case 'early':
  if(waiting)focusLesson('early',[other,preview],'上で待っている単語も、落下前に選んで消せるよ')
  return
 }
 // Special guides are independent once the introductory sequence is complete.
 if(!done.glass){
  const live=pair||blocks.find(t=>ordinary(t)&&!t.frozen)
  const tiles=live?[live,live.mate]:waiting?[other,preview]:null
  const target=tiles&&nearestGlass(blocks,...tiles)
  if(target?.rest&&elapsed-target.settledAt>=2000)
   return focusLesson('glass',tiles,'正解すると、近くの透明ブロックを１つ消せるよ')
 }
 if(!done.stone){
  const stone=blocks.find(t=>ordinary(t)&&t.frozen&&elapsed-t.seenAt>=1000)
  if(stone)return focusLesson('stone',[stone,stone.mate],'時間切れで石になったよ！ 石を選んで、緑に光る相手をタップすると、2枚とも透明になるよ')
 }
 if(!done.silver){
  const ready=t=>t.rare&&elapsed-t.seenAt>=2000
  const silver=blocks.find(t=>t.mate&&!t.frozen&&(ready(t)||ready(t.mate)))
  const tiles=silver?[silver,silver.mate]:other&&(ready(other)||ready(preview))?[other,preview]:null
  if(tiles)return focusLesson('silver',tiles,'銀色ブロックを消すと、透明ブロックが全部消えるよ')
 }
 if(!done.skip&&canSkip()&&!preview.rare&&!other&&!blocks.some(t=>t.mate&&!t.frozen))
  focusLesson('skip',[{el:skip,y:H,h:0}],'右下のSKIPを押してみよう！ 待ち時間を飛ばして、すぐに落とせるよ')
}
for(const type of ['pointerdown','click','keydown']){
 document.addEventListener(type,e=>{
  if(!lesson)return
  if(lesson.kind!=='fade'&&lesson.tiles.some(t=>t.el.contains(e.target)))return
  e.preventDefault();e.stopImmediatePropagation()
 },true)
}
function tickPairs(dt,factor){
 for(const a of blocks){
  const b=a.mate
  if(!b||a.frozen)continue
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
  if(phase==='warning')sound.cue('hint')
  a.phase=phase
  a.el.classList.toggle('warning',phase==='warning')
  if(phase==='frozen'){
   combo=0
   if(chosen===a||chosen===b)clear()
   for(const t of [a,b]){
    t.frozen=true
    t.el.classList.add('frozen')
   }
   recordTimeout(a,b)
   const frozenAt=Date.now()
   for(const t of [a,b]){
    t.s.expired=(t.s.expired||0)+1
    t.s.lastExpired=frozenAt
    if(!battle)writer.mark(t.v)
   }
   save()
   record(groups.frozen,a,b)
   penalize(a,C.freezePenalty)
   const msg=document.createElement('div')
   msg.className='pop freezeNotice'
   msg.textContent=en?(ko?'시간 초과 +':'Timeout +')+C.freezePenalty:'時間切れ　＋'+C.freezePenalty+'個'
   field.append(msg);setTimeout(()=>msg.remove(),1300)
  }
 }
}
let reviewing=false,answer=null,reviewTiles=[]
const hasReviewPair=()=>reviewTiles.some(b=>reviewTiles.some(a=>match(a.v,b.v)))
const hint=document.createElement('div')
hint.id='reviewHint'
hint.setAttribute('aria-live','polite')
function clear(){
 chosen?.el.classList.remove('chosen')
 answer?.el.classList.remove('answer')
 chosen=answer=null
 cancelSelection.disabled=true
 if(reviewing)hint.textContent=en?(ko?'정답 보기 · 블록을 누르세요':'Review · Tap any tile'):child?'こたえあわせ\nしらべたい ブロックを おしてね':hasReviewPair()?'正解モード\n調べたいブロックをタップ':'全ペア消去！ 残った単語もタップで確認できます'
}
function reviewExample(tiles){
 const ordinary=tiles.filter(t=>!t.rare)
 const paired=t=>ordinary.some(other=>match(t.v,other.v))
 return ordinary.find(t=>t.frozen&&paired(t))||ordinary.find(paired)||
  ordinary.find(t=>!tiles.some(other=>match(t.v,other.v)))
}
function discardReplay(){
 resultClips=replay=null
 // A closed results dialog stays mounted. Release its clip closure explicitly.
 const button=$('highlights')
 if(button){
  button.onclick=null
  button.remove()
 }
}
function review(){
 if(!battle)usage.send('pw_review')
 modal.close()
 reviewing=true;syncScreen()
 for(const t of blocks)t.el.classList.remove('warning')
 // Review the failed drop without changing the scored board or replaying its animation.
 reviewTiles=wordTiles()
 const blocked=!!preview?.el.classList.contains('blocked')
 if(preview)preview.el.hidden=!blocked
 if(blocked)reviewTiles.push(preview)
 field.classList.add('reviewing')
 field.append(...reviewTiles.map(t=>t.el))
 $('pause').before(hint)
 boardInfo()
 $('pause').textContent=en?(ko?'결과':'Results'):'結果へ'
 $('pause').setAttribute('aria-label',en?(ko?'결과':'Results'):'結果へ')
 clear()
 if(!data.lessons.review){
  const example=reviewExample(reviewTiles)
  if(example)focusLesson('review',[example],'このブロックをタップして、答えを見てみよう！復習できるよ')
 }
}
function endReview(){
 reviewing=false;syncScreen()
 clear()
 hint.remove()
 reviewTiles=[]
 field.classList.remove('reviewing')
 $('pause').textContent='Ⅱ'
 $('pause').setAttribute('aria-label',en?(ko?'일시 정지':'Pause'):'一時停止')
}
const categories={frozen:'時間切れになった単語',wrong:'間違えた単語',slow:'時間がかかった単語',answered:'通常正解',quick:'即答'}
function record(group,a,b){
 const words=b?(a.v.lang?[b,a]:[a,b]).map(t=>t.v.label):translation(a)
 const key=a.v.sense??JSON.stringify(words)
 for(const items of Object.values(groups))items.delete(key)
 group.set(key,words)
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
 status.textContent=en?({'✓ 正解':(ko?'✓ 정답':'✓ Correct'),'✓ 全ペア消去！':(ko?'✓ 모두 성공!':'✓ All clear!'),'盤面に相手なし':(ko?'짝이 없어요':'No match on board')}[note]??note):note
 hint.replaceChildren(wordRow(words),status)
}
function recap(groups){
 return Object.entries(categories).map(([key,label])=>{
  const items=groups[key]
  const heading=ui(label)+'　'+numberText(items.size)+(en?'':child?'けん':'件')
  if(!items.size)return '<div class="emptyGroup">'+heading+'</div>'
  const rows=[...items.values()].map(words=>wordRow(words).outerHTML).join('')
  return '<details class="recap"><summary>'+heading+'</summary><div class="columns"><span>'+columns()[0]+'</span><span>'+columns()[1]+'</span></div>'+rows+'</details>'
 }).join('')
}
function reveal(b){
 if(!reviewTiles.includes(b))return
 const previous=chosen
 if(lesson?.kind==='review'){endLesson();save()}
 if(b===answer){
  const pair=previous.v.lang?[b,previous]:[previous,b]
  for(const tile of pair)tile.el.remove()
  reviewTiles=reviewTiles.filter(t=>!pair.includes(t))
  clear()
  boardInfo()
  showPair(pair.map(t=>t.v.label),hasReviewPair()?'✓ 正解':'✓ 全ペア消去！')
  return
 }
 clear()
 if(b===previous)return
 chosen=b
 chosen.el.classList.add('chosen')
 cancelSelection.disabled=false
 answer=reviewTiles.find(t=>match(t.v,b.v))
 if(answer){
  answer.el.classList.add('answer')
  hint.textContent=(en?(ko?'빛나는 짝을 누르세요':'Tap the highlighted match'):'光っている答えをタップして消そう')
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
// Real tile taps keep their own handler. Only rescue misses on the board.
field.addEventListener('pointerdown',e=>{
 if(e.target!==field||!active||reviewing||lesson||modal.open||!e.isPrimary||e.button!==0)return
 const hit=assistedTap(blocks,e.clientX,e.clientY,b=>b.el.getBoundingClientRect())
 if(hit){
  e.stopPropagation()
  select(hit,e)
 }
})
// Clear on the empty board and the gutters, including the safe-area margins.
document.addEventListener('pointerdown',e=>{
 if(lesson||!chosen||(!active&&!reviewing)||modal.open||!e.isPrimary||e.button!==0)return
 if(!e.target.closest('.tile,#rail,button,dialog')){
  if(active)sound.cue('cancel')
  if(replay)replay.touch(elapsed,{...boardPoint(e,field.getBoundingClientRect(),angle),cancel:true})
  clear()
  recordFrame(true)
 }
})
// Keep the translated hit box, word and selection outline stationary.
// Only the painted face indents, including while the tile is falling.
const pressEffects=new Map()
function indentTile(tile,event){
 if(reducedMotion.matches)return
 const el=tile.el
 pressEffects.get(el)?.cleanup()
 const controller=new AbortController()
 const press={tile,start:performance.now(),end:Infinity,cleanup(){
  controller.abort()
  pressEffects.delete(el)
 }}
 function release(e){
  if(e.pointerId!=null&&e.pointerId!==event.pointerId)return
  controller.abort()
  press.end=Math.max(press.start+105,performance.now())
 }
 release.point={solo:!!data.soloPress}
 pressEffects.set(el,press)
 for(const name of ['pointerup','pointercancel','blur'])window.addEventListener(name,release,{capture:true,signal:controller.signal})
 return release
}
function pressMotion(b){
 if(!pressEffects.size||reducedMotion.matches)return null
 const now=performance.now()
 let neighbor=null
 for(const p of pressEffects.values()){
  const age=now-p.start,release=Math.max(0,now-p.end)
  const own=pressure(age,release,data.soloPress)
  if(p.tile===b)return own
  if(!data.soloPress&&b!==preview&&p.tile!==preview){
   neighbor=contact(b,p.tile,own.depth,age,release)||neighbor
  }
 }
 return neighbor
}
function select(b,event){
 if(lesson&&!lesson.tiles.includes(b))return
 if(reviewing)return reveal(b)
 if(!active||elapsed<locked||(!blocks.includes(b)&&b!==preview))return
 if(replay){
  const pos=event?boardPoint(event,field.getBoundingClientRect(),angle):{x:b.x+b.w/2,y:b.y+b.h/2}
  replay.touch(elapsed,{...pos,cancel:b===chosen})
 }
 recordFrame(true)
 const a=chosen
 const releasePress=event&&!b.rare&&!b.frozen&&indentTile(b,event)
 clear()
 if(a===b){sound.cue('cancel');recordFrame(true);return}
 if(!a||a.v.lang===b.v.lang||!!a.frozen!==!!b.frozen){
  sound.cue('tap')
  chosen=b;b.el.classList.add('chosen')
  recordFrame(true)
  if(b.frozen){
   answer=b.mate||blocks.find(t=>t.mate===b)
   answer?.el.classList.add('answer')
  }
  cancelSelection.disabled=false
  return
 }
 const good=b.frozen&&!beginnerState?(a.mate===b||b.mate===a):match(a.v,b.v)
 locked=elapsed+240
 if(good&&b.frozen){
  sound.cue('stone')
  endLesson()
  transformStones([a,b])
  if(beginnerState)refreshCopies()
  save();render();recordFrame(true);return
 }
 const early=a===preview||b===preview
 if(early)observe(preview)
 const incoming=beginnerState?(a.arrived>b.arrived?a:b):a.mate===b?b:a
 const stage=early?'preview':!incoming.rest&&!incoming.landed
 combo=good?combo+1:0
 maxCombo=Math.max(maxCombo,combo)
 const gained=good?10*combo+pairScore(early?0:pairAge(a,b,elapsed,true),stage,a.mistakes+b.mistakes):C.incorrectScore
 sound.cue(!good?'miss':combo%5===0?'combo':a.phase==='warning'||b.phase==='warning'?'hinted':stage?'quick':'correct')
 points+=gained
 const celebrate=good&&!reducedMotion.matches
 const answeredAt=Date.now()
 const retry=a.mistakes>0||b.mistakes>0
 if(variety&&data.preset==='auto'&&(!good||!retry))
  recordContrast(data.mixups??=[],a,b,[...blocks,preview],good,answeredAt)
 const row=(a.v.lang?b:a).s
 const growth=good&&!battle?growthStep({...row,lastWrong:Math.max(a.s.lastWrong||0,b.s.lastWrong||0)},answeredAt,retry,
  recallWeight(a,b,preview?[...blocks,preview]:blocks,data.history,answeredAt,stage)):null
 if(growth&&sessionStudy){
  // Store the chosen animation on the replay event, not in a global renderer.
  growth.looks=pairLooks(wardrobe(data))
  growth.distinct=true
 }
 if(growth&&!retry){
  const previousPeak=bestLevel(row)
  row.peakLevel=Math.max(previousPeak,growth.level)
  const targets=sessionStudy.targets
  if(targets?.length&&row.peakLevel>previousPeak){
   targets[0]=Math.max(targets[0],row.peakLevel)
   for(const [i,level] of [1,3,7,11,15].entries())if(previousPeak<level&&row.peakLevel>=level)targets[i+1]++
   targets[6]+=row.peakLevel-previousPeak
  }
  if(growth.level>growth.lv){
   statsStore.growth('promoted')
   sessionStudy.raised??={}
   sessionStudy.raised[a.v.sense]=true
  }
  row.level=growth.level;row.percent=growth.percent;row.carry=growth.carry
  const check=checks.get(a.v.sense)
  if(check&&Math.max(a.shown||0,b.shown||0)>=check.record.checkAt){
   delete check.record.checkAt
   delete check.record.confirmed
   checks.delete(a.v.sense)
   writer.mark(check.word)
  }
 }
 replay?.outcome(elapsed,a,b,good,gained,celebrate?combo:0,celebrate?growth:null,celebrate&&releasePress?{...releasePress.point,ms:matchPressMs}:null)
 // Commit the match immediately, retaining only its inert visuals for the press.
 const showPress=celebrate&&releasePress
 if(celebrate){
  if(!sparks.isConnected){bursts=[];field.append(sparks)}
  const rect=({x,y,w,h,v,rare})=>({x,y,w,h,side:v.lang,rare})
  if(growth&&!meters.isConnected)rail.after(meters)
  const pair=[rect(a),rect(b)]
  const burst={growth,pair,combo,start:elapsed,pressMs:showPress?matchPressMs:0}
  if(showPress){
   releasePress(event)
   burst.faces=[a.el,b.el]
   for(const el of burst.faces){
    el.style.pointerEvents='none'
    el.classList.remove('warning','answer')
   }
  }
  bursts.push(burst)
  if(growth)for(const tile of pair)if(tile.y>=0)supports.push({...tile,until:elapsed+growthTime})
  if(bursts.length>6)bursts.shift()
 }
 const msg=document.createElement('div')
 msg.className='pop';msg.textContent=good?'+'+numberText(gained):child?'× とうめい＋1':en?(ko?'× 유리 +1':'× Glass +1'):'× 透明＋1'
 msg.style.left=Math.min(b.x,235)+'px';msg.style.top=Math.max(50,b.y)+'px'
 if(growth&&celebrate){
  const label=$('score').parentElement
  label.dataset.gain=msg.textContent
  clearTimeout(gainTimer)
  gainTimer=setTimeout(()=>delete label.dataset.gain,600)
  msg.textContent=''
 }else field.append(msg)
 setTimeout(()=>msg.remove(),660)
 if(good){
  const slow=lesson?.kind==='glass'
  if(!a.rare&&!b.rare){data.lessons.basic=true;if(en||target()==='ko')data.lessons[lessonKey()]=true;if(kanaGame())data.lessons.kana=true}
  endLesson()
  if(a.rare||b.rare){
   const glass=blocks.filter(t=>t.glass)
   for(const tile of glass)removeGlass(tile,false)
   if(glass.length)msg.textContent+=child?'　ぜんぶ きえた！':en?(ko?' 유리 모두 제거!':' Glass cleared!'):'　透明全消去！'
  }else{
   const obstacle=nearestGlass(blocks,a,b)
   if(obstacle)removeGlass(obstacle,slow)
  }
  if(early){
   unpairedDrops=0
   next=1-preview.v.lang
   practice?.placed(preview.v)
   preview=null
   due=elapsed+currentPace().interval
  }
  const previous=currentPace()
  ok++
  const updated=currentPace()
  if(updated.level!==previous.level){
   sound.cue('faster')
   due=elapsed+Math.max(0,due-elapsed)*updated.interval/previous.interval
   msg.textContent+=en?(ko?' 속도 증가!':' Faster!'):'　速度UP'
   msg.style.left=Math.min(b.x,158)+'px'
  }
  if(msg.textContent&&!msg.isConnected)field.append(msg)
  const hinted=a.phase==='warning'||b.phase==='warning'
  const result=hinted?'hinted':stage?'quick':'answered'
  statsStore.event(result,a.v.sense)
  // Scoring and analytics count taps. Practice keeps the mistake until a fresh draw.
  if(!retry){
   // Hinted matches count as normal successes, including for mastery.
   trackAttempt(a.v.sense,result==='quick')
   learn(a.v.lang?b.v:a.v,result)
   if(beginnerState&&!battle){
    const ids=beginnerState.ids
    spaceBeginner(beginnerState,a.v.sense,row.level,answeredAt,schedule.get(a.v.sense),fullDeck,chooseBeginner,beginnerKnown)
    if(ids!==beginnerState.ids)deck=beginnerPool(fullDeck,beginnerState)
   }
   record(hinted?groups.slow:groups[result],a,b)
  }
  if(!beginnerState){
   deck=retirePair(deck,a.v,b.v)
   if(!battle)retiredReviews.set(a.v.sense,a.v)
  }
  blocks=blocks.filter(t=>t!==a&&t!==b)
  for(const t of [a,b]){
   if(!showPress)t.el.remove()
   if(retry)continue
   if(hinted){
    t.s.hinted=(t.s.hinted||0)+1
    t.s.lastHint=answeredAt
   }
   if(!battle)writer.mark(t.v)
   t.s.ok++;t.s.answerKind=result;t.s.success=answeredAt;t.s.ms+=early?0:elapsed-t.since
  }
  if(beginnerState)refreshCopies()
  step(blocks,0,0,supports)
  if(!preview||(!beginnerState&&!deck[preview.v.lang].includes(preview.v)))reserve()
  else aim()
 }else{
  ng++
  trackAttempt(null,false,[a.v.sense,b.v.sense])
  statsStore.event('wrong',a.v.sense,b.v.sense)
  const prompt=b.phase==='warning'?b:a
  if(!battle&&!prompt.frozen&&!prompt.mistakes&&
     [...blocks,preview].some(t=>t&&!t.glass&&!t.frozen&&match(prompt.v,t.v))){
   const word=prompt.v,id=word.sense
   const check=checks.get(id)??{word,record:prompt.s}
   const front=word.lang?[...word.links][0]:word
   const prior=data.history['0'+id]?.level
   flagMiss(check.record,data.history['0'+id],answeredAt,prompt.shown)
   if(data.history['0'+id]?.level<prior)statsStore.growth('demoted')
   checks.set(id,check)
   writer.mark(check.word)
   if(data.history['0'+id])writer.mark(front)
  }
  for(const t of [a,b]){
   if(t.frozen)continue // Review cannot replace a timeout.
   learn(t.v,'ng')
   t.mistakes++
   t.s.ng++;t.s.lastWrong=Date.now();t.el.classList.add('bad');setTimeout(()=>t.el.classList.remove('bad'),310)
   record(groups.wrong,t)
  }
  penalize(b,1)
 }
 save();render()
 recordFrame(true)
 if(good)bounceCombo()
}
// The safe rectangle is measured in physical screen coordinates before rotation.
const safe=document.createElement('div')
safe.id='safeInsets'
document.body.append(safe)
let flipped=false,angle=0
function resize(){
 // Fixed elements use layout coordinates. WebKit can retain a stale
 // visual viewport offset after rotation even at normal zoom.
 const viewport=window.visualViewport?.scale>1.01?window.visualViewport:null
 const width=viewport?.width||innerWidth,height=viewport?.height||innerHeight
 const landscape=width>height&&matchMedia('(pointer:coarse)').matches
 const orientation=screen.orientation?.angle??window.orientation??0
 const base=landscape?(orientation===270||orientation===-90?90:-90):orientation===180?180:0
 angle=(base+(flipped?180:0)+360)%360
 const css=getComputedStyle(safe)
 const [top,right,bottom,left]=['Top','Right','Bottom',(ko?'남은 시간':'Left')].map(k=>parseFloat(css['padding'+k])||0)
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
 const headroom=78
 const scale=Math.max(.1,Math.min((logicalWidth-24)/W,(logicalHeight-159)/(H+headroom),1.32))
 $('frame').style.paddingTop=headroom*scale+'px'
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
let settleTimers=[]
function restoreView(){
 if((window.scrollY||window.scrollX)&&!(window.visualViewport?.scale>1.01))window.scrollTo(0,0)
 resize()
}
function settleView(){
 settleTimers.forEach(clearTimeout)
 restoreView()
 requestAnimationFrame(restoreView)
 settleTimers=[350,800,1500].map(delay=>setTimeout(restoreView,delay))
}
window.addEventListener('resize',resize)
window.addEventListener('orientationchange',settleView)
window.addEventListener('pageshow',settleView)
screen.orientation?.addEventListener?.('change',settleView)
window.visualViewport?.addEventListener('resize',resize)
window.visualViewport?.addEventListener('scroll',resize)
if(window.ResizeObserver)new ResizeObserver(resize).observe(safe,{box:'border-box'})
let frameWarning=null
const comboDisplay=$('combo'),comboNumber=$('comboNumber')
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
let comboJump
function bounceCombo(){
 comboJump?.cancel()
 if(reducedMotion.matches)return
 comboJump=comboNumber.animate?.([
  {transform:'translateY(3px) scale(1.1,.68)'},
  {transform:'translateY(-7px) scale(1.2,1.35)',color:'white',offset:.3},
  {transform:'translateY(2px) scale(1.1,.86)',offset:.62},
  {transform:'translateY(-2px) scale(.98,1.1)',offset:.8},
  {transform:'none'}
 ],{duration:410,easing:'ease-out'})
}
function boardInfo(){
 const hideCombo=reviewing||!combo
 if(comboDisplay.hidden!==hideCombo)comboDisplay.hidden=hideCombo
 if(!hideCombo&&comboNumber.rawValue!==combo){
  comboNumber.rawValue=combo
  comboNumber.textContent=numberText(combo)
  comboDisplay.classList.toggle('longCombo',combo>=1000)
 }
 const disabled=!canSkip()
 if(skip.disabled!==disabled)skip.disabled=disabled
 if(skip.hidden!==reviewing)skip.hidden=reviewing
 if(cancelSelection.disabled!==!chosen)cancelSelection.disabled=!chosen
 $('frame').classList.toggle('holdingDrops',supports.length>0)
 const warning=!reviewing&&chosen?.phase==='warning'
 $('frame').classList.toggle('selectedWarning',!!warning)
 if(warning){
  const frame=$('frame')
  frame.style.setProperty('--pulse',chosen.period+'ms')
  if(frameWarning!==chosen){
   const pulse=chosen.el.getAnimations?.({subtree:true}).find(a=>a.animationName==='warningPulse')
   const border=frame.getAnimations?.({subtree:true}).find(a=>a.effect.target===frame&&a.effect.pseudoElement==='::after'&&a.animationName==='warningPulse')
   if(border&&pulse?.startTime!=null)border.startTime=pulse.startTime
  }
 }
 frameWarning=warning?chosen:null
}
function showText(id,value){
 const node=$(id)
 if(typeof value==='number'){
  if(node.rawValue===value)return
  node.rawValue=value
  value=numberText(value)
  if(id==='score'||id==='count')node.classList.toggle('compact',value.length>=(id==='score'?7:5))
 }
 if(node.textContent!==String(value))node.textContent=value
}
const sparks=document.createElement('canvas')
sparks.width=W*2;sparks.height=(H+78)*2
sparks.style.cssText='position:absolute;pointer-events:none;left:0;top:-78px;width:360px;height:728px;z-index:3'
sparks.setAttribute('aria-hidden','true')
const meters=sparks.cloneNode()
meters.style.zIndex='auto'
let gainTimer,bursts=[],supports=[]
const matchPressMs=220
function finishPress(burst){
 if(!burst.faces)return
 for(const el of burst.faces){
  pressEffects.get(el)?.cleanup()
  el.remove()
 }
 burst.faces=null
}
// An independent, non-interactive layer keeps hit boxes and text fixed.
const surfaces=new WeakMap()
function paintSurface(b,speed=0){
 const el=b.el
 if(b.rare||b.frozen)return
 let surface=surfaces.get(el)
 if(!surface){
  const canvas=document.createElement('canvas')
  const pad=Math.ceil(b.w*.13)
  canvas.width=(b.w+2*pad)*2;canvas.height=b.h*2
  canvas.style.left=(-3-pad)+'px'
  canvas.style.width='calc(100% + '+(6+2*pad)+'px)'
  canvas.className='gel'
  canvas.setAttribute('aria-hidden','true')
  const g=canvas.getContext('2d')
  g.scale(2,2)
  el.append(canvas);el.classList.add('jelly')
  g.translate(pad,0)
  surface={g,pad}
  surfaces.set(el,surface)
 }
 const strength=Math.max(b.glass?.45:0,Math.min(1,(speed-80)/240))
 const prev=surface.base
 let motion=prev
 if(reducedMotion.matches)motion=null
 else if(!b.rest&&speed){
  if(prev?.air!==strength)motion={air:strength}
 }else if(prev?.air!=null)motion={land:elapsed,force:.65+.35*prev.air}
 else if(prev?.land!=null&&elapsed-prev.land>=settleMs)motion=null
 surface.base=motion
 const old=el.gelMotion
 motion=pressMotion(b)||motion
 el.gelMotion=motion
 const side=b.v?.lang??b.thawSide
 const color=side==null?'clear':currentLook.colors[+side]
 if(surface.color===color&&surface.glass===b.glass&&motion===old&&motion?.land==null)return
 surface.color=color;surface.glass=b.glass
 const {g}=surface
 g.clearRect(-surface.pad,0,b.w+2*surface.pad,b.h)
 drawJelly(g,1,1,b.w-2,b.h-2,color,motion,elapsed,b.glass)
}
function render(){
 for(const p of pressEffects.values()){
  if(!p.tile.el.isConnected||performance.now()-p.end>=260)p.cleanup()
  else if(p.tile.el.style.pointerEvents==='none')paintSurface(p.tile)
 }
 if(bursts.length){
  for(const e of bursts)if(elapsed-e.start>=matchPressMs||!sparks.isConnected||elapsed<e.start)finishPress(e)
  bursts=bursts.filter(e=>sparks.isConnected&&elapsed>=e.start&&elapsed-e.start<Math.max(e.growth?growthVisualTime:0,fireTime(e.combo)))
  if(meters.isConnected){
   const g=meters.getContext('2d')
   g.setTransform(2,0,0,2,0,156)
   g.clearRect(0,-78,W,H+78)
   for(const e of bursts)if(!e.faces){
    // Fit the complete meter and face sequence into the existing hold.
    const ms=elapsed-e.start>=growthTime?elapsed-e.start:(elapsed-e.start-e.pressMs)*growthTime/(growthTime-e.pressMs)
    drawGrowth(g,e.pair,e.growth,ms,currentLook.colors)
   }
   if(!bursts.length)meters.remove()
  }
  const ctx=sparks.getContext('2d')
  ctx.setTransform(2,0,0,2,0,156)
  ctx.clearRect(0,-78,W,H+78)
  for(const e of bursts)fireworks(ctx,e.pair,e.combo,elapsed-e.start)
  if(!bursts.length)sparks.remove()
 }
 for(const review of frozenReviews.values())paintSurface(review)
 if(preview)paintSurface(preview)
 boardInfo()
 updateGauge()
 let fallSpeed
 for(const b of blocks){
  paintSurface(b,b.rest?0:(fallSpeed??=currentPace().speed))
  if(b.drawY===b.y&&b.drawX===b.x)continue
  b.drawX=b.x;b.drawY=b.y
  b.el.style.transform='translate('+(b.x+1)+'px,'+(b.y+1)+'px)'
 }
 if(active)recordFrame()
 showText('speed',ui('正解'))
 showText('score',points)
 showText('count',ok)
 showText('time',battle?(Math.ceil((battle.round*TURN-elapsed)/100)/10).toFixed(1):Number.isFinite(durationLimit)?clock(Math.ceil((durationLimit-elapsed)/1000)*1000):clock(elapsed))
 $('time').classList.toggle('hurry',(battle?battle.round*TURN:durationLimit)-elapsed<=5000)
}
let frameId=null
function scheduleFrame(){
 if(frameId===null&&!document.hidden&&!lesson&&(active||waiting))frameId=requestAnimationFrame(loop)
}
function loop(){
 frameId=null
 if(document.hidden||lesson||(!active&&!waiting))return
 const now=performance.now()
 // Avoid redundant updates on high-refresh displays. Keep elapsed time exact.
 if(now-last>=15)advance(now)
 scheduleFrame()
}
function advance(now){
 if(lesson){last=now;return}
 if(waiting){
  remainingWait=Math.max(0,remainingWait-Math.max(0,now-last));last=now
  showText('handoff',Math.ceil(remainingWait/1000))
  if(!remainingWait)playTurn()
  return
 }
 if(!active)return
 const limit=battle?battle.round*TURN:durationLimit
 const until=Math.min(limit,elapsed+Math.max(0,now-last))
 last=now
 // Substep long frames without letting the outgoing player exceed the turn limit.
 while(active&&!lesson&&elapsed<until){
  // End the physics slice exactly at a face reveal's expiry, even on slow frames.
  const end=Math.min(elapsed+100,until,supports[0]?.until??Infinity)
  const dt=end-elapsed
  statsStore.time(dt)
  elapsed=end
  if(!battle&&elapsed>=limit){
   render();finish(en?data.duration+(ko?'분 성공!':' minutes cleared!'):data.duration+'分間クリア！');return
  }
  simulate(dt)
  if(active&&elapsed<limit)checkLesson()
 }
 if(!active)return
 render()
 if(battle&&elapsed>=limit)turnEnd()
}
function simulate(dt){
  // The frame loop splits at each reveal boundary. Keep overlapping reveals
  // on one pause, with no catch-up drop when the last face disappears.
  if(supports.length){
   // Pair age uses elapsed time, so credit the held slice to both tiles.
   for(const a of blocks)if(a.mate&&!a.frozen)a.relief=a.mate.relief=(a.relief||0)+dt
   due+=dt
   endHolds(elapsed)
   if(!supports.length){
    step(blocks,0,0)
    aim()
    recordFrame(true)
   }
   return
  }
  // Keep the existing fraction of the countdown when the board changes.
  const factor=crowdFactor(blocks.length)
  if(!manualSpeed()&&!rail.classList.contains("critical"))due+=dt*(1-1/factor)
  tickPairs(dt,factor)
  if(pending.length)dropPenalties()
  if(!preview&&!beginnerState)reserve()
  const moving=blocks.some(b=>!b.rest)
  // A stationary stack only changes on placement or removal (step(...,0)).
  const over=moving?step(blocks,dt/1000,currentPace().speed,supports):blocks.some(b=>b.y<line)
  if(moving&&sound.config.choices.land!=='-'){
   for(const tile of blocks)if(tile.rest&&!tile.soundLanded){
    tile.soundLanded=true
    if(tile.landed)sound.cue('land')
   }
  }
  if(moving&&preview&&(entryCount(preview.h)!==preview.entryCount||blocks.every(b=>b.rest)))aim()
  if(moving&&over&&blocks.every(t=>t.rest))dangerDirty=true
  updateDanger(over)
  // Extra words use the normal deck and entry checks, with a separate timer.
  if(battle&&battle.extra[battle.side]>0&&elapsed>=battle.extraDue){
   if(spawn()){
    battle.extra[battle.side]--
    battle.extraDue=elapsed+EXTRA_INTERVAL
   }
   return
  }
  // A penalty that cannot fit must not stall the next word.
  if(elapsed>=due&&spawn())due=Math.max(due,elapsed-dt)+currentPace().interval
}
const TURN=30000,WAIT=4000,ROUNDS=5
const EXTRA_COST=100,EXTRA_INTERVAL=450
const duelRule='一巡ごとの獲得点を比べ、低い側の次の手番に、点差'+EXTRA_COST+'点につき単語ブロックを1個追加します（端数切り上げ、同点は追加なし）。'
const labels=en?['P1','P2']:['先攻','後攻']
let battle=null,versus=false,waiting=false,remainingWait=0
function mode(value){
 versus=value
 $('preset').hidden=value
 $('duration').hidden=value
 $('duelMode').hidden=!value
 $('solo').setAttribute('aria-pressed',String(!value))
 $('duel').setAttribute('aria-pressed',String(value))
 $('start').textContent=en?(value?(ko?'▶ 대전 시작':'▶ Start match'):(ko?'▶ 시작':'▶ Start')):value?'▶　対戦スタート':'▶　スタート'
}
$('solo').onclick=()=>mode(false)
$('duel').onclick=()=>mode(true)
function snapshot(){
 return {fullDeck,deck,blocks,elapsed,due,next,chosen,ok,ng,points,combo,maxCombo,groups,locked,pending,
  sequence,unpairedDrops,excluded,preview,answer,guideAfter,beginnerState}
}
function restore(state){
 ;({fullDeck,deck,blocks,elapsed,due,next,chosen,ok,ng,points,combo,maxCombo,groups,locked,pending,
  sequence,unpairedDrops,excluded,preview,answer,guideAfter,beginnerState}=state)
 field.replaceChildren(rail,...blocks.map(b=>b.el))
 if(preview)field.append(preview.el)
 rail.classList.toggle('critical',blocks.some(t=>t.rest&&t.y<line))
 aim();render()
}
function statusBar(){
 $('player').hidden=!battle
 $('timeTitle').textContent=en?(battle||Number.isFinite(durationLimit)?(ko?'남은 시간':'Left'):(ko?'시간':'Time')):battle?'残り秒':Number.isFinite(durationLimit)?(child?'のこり':'残り時間'):'タイム'
 $('time').className=battle?'turn':''
 if(battle){
  document.body.dataset.side=battle.side
  $('side').textContent=labels[battle.side]
  $('round').textContent=numberText(battle.round)+'/'+(battle.survival?'∞':ROUNDS)
 }else delete document.body.dataset.side
 syncView()
}
// Save only paused games. References to the vocabulary and DOM are rebuilt on load.
const pauseKey=storageKey+'-paused-v1'
let pauseSaved=false
function discardPause(){
 if(pauseSaved)localStorage.removeItem(pauseKey)
 pauseSaved=false
}
function packBoard(state){
 const {fullDeck,deck,blocks,preview,chosen,answer,excluded,groups,...clockState}=state
 const tiles=preview?[...blocks,preview]:blocks
 return {...clockState,chosen:tiles.indexOf(chosen),answer:tiles.indexOf(answer),
  excluded:excluded&&excluded.lang+excluded.sense,hasPreview:!!preview,
  retired:fullDeck[0].filter(w=>w.solved.size).map(w=>w.sense),
  groups:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,[...v]])),
  tiles:tiles.map(({el,v,mate,drawX,drawY,...t})=>({...t,word:v&&v.lang+v.sense,mate:tiles.indexOf(mate)}))}
}
function savePause(handoff=false){
 try{
  const {level,difficulty,duration,duelMode,faceToFace}=data
  const record={level,difficulty,duration,duelMode,faceToFace,handoff,speedStep:data[speedKey()]}
  if(battle){
   const {decks,states,...meta}=battle
   const boards=states.slice()
   if(!handoff)boards[battle.side]=snapshot()
   record.duel={meta,first:decks[0][0].map(w=>w.sense),boards:boards.map(packBoard)}
  }else{
   record.board=packBoard(snapshot())
   record.study={...sessionStudy,before:[...sessionStudy.before]}
  }
  localStorage.setItem(pauseKey,JSON.stringify(record))
  pauseSaved=true
 }catch{pauseSaved=false}
}
function unpackBoard(saved,pool){
 const byKey=new Map(pool.flat().map(w=>[w.lang+w.sense,w]))
 const {tiles,retired,groups,hasPreview,excluded,...state}=saved
 const removed=new Set(state.beginnerState?[]:retired)
 const deck=pool.map(face=>face.filter(w=>{
  if(!removed.has(w.sense))return true
  for(const other of w.links)w.solved.add(other)
  return false
 }))
 const items=tiles.map(({word,mate,...t})=>{
  const v=byKey.get(word)
  const b=t.glass?makeGlass(t):make(v)
  if(!t.glass&&(b.w!==t.w||b.h!==t.h))throw Error('Tile dimensions changed')
  Object.assign(b,t)
  if(t.s&&!battle)b.s=data.history[word]??=t.s
  if(t.rare)b.el.classList.add('rare')
  if(t.frozen)b.el.classList.add('frozen')
  if(t.phase==='warning')b.el.classList.add('warning')
  if(t.period)b.el.style.setProperty('--pulse',t.period+'ms')
  return b
 })
 tiles.forEach(({mate},i)=>{if(mate>=0)items[i].mate=items[mate]})
 const chosen=items[state.chosen]??null,answer=items[state.answer]??null
 chosen?.el.classList.add('chosen')
 answer?.el.classList.add('answer')
 const preview=hasPreview?items.pop():null
 preview?.el.classList.add('waitingWord')
 return {...state,fullDeck:pool,deck:state.beginnerState?beginnerPool(pool,state.beginnerState):deck,blocks:items,preview,chosen,answer,excluded:byKey.get(excluded)??null,
  groups:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,new Map(v)]))}
}
function recoverPause(saved,all){
 field.classList.add('paused')
 blocks=[]
 if(saved.duel){
  const {first,boards,meta}=saved.duel
  const team=new Set(first)
  const decks=[true,false].map(side=>all.map(face=>face.filter(w=>team.has(w.sense)===side)))
  battle={...meta,decks,states:[]}
  practice=null
  battle.states=boards.map((s,i)=>unpackBoard(s,decks[i]))
  statusBar()
  if(saved.handoff){
   document.body.classList.add('passing')
   return handoffMenu()
  }
  restore(battle.states[battle.side])
 }else{
  statusBar()
  beginnerState=null
  beginCycle(all)
  sessionStudy={...saved.study,before:new Map(saved.study.before)}
  restore(unpackBoard(saved.board,all))
  if(!beginnerState)for(const v of all[0])if(v.solved.size)retiredReviews.set(v.sense,v)
 }
 syncScreen()
 pauseMenu()
}
function handoffMenu(){
 popup('交代を一時停止',(en?(ko?'다음 차례 · ':'Next up · ')+labels[battle.side]:'次は'+labels[battle.side]+'です')+pauseNotice(),{'交代を再開':()=>{
  discardPause();field.classList.remove('paused');passTo(battle.side)
 },'タイトルへ':home})
}
function pauseNotice(){
 if(en)return '<small class="pauseNote">'+(pauseSaved?(ko?'저장했어요. 앱을 닫아도 이어서 할 수 있어요.':'Saved. You can close and resume.'):(ko?'계속하려면 창을 닫지 마세요.':'Keep this window open to resume.'))+'<br>'+(battle?(ko?'홈으로 가면 대전이 끝나요.':'Home ends the match.'):(ko?'홈으로 가면 학습 기록만 남아요. 점수는 종료하고 결과 보기를 눌러 저장하세요.':'Home ends play but keeps study history. Choose Finish to record your score.'))+'</small>'
 if(child)return '<small class="pauseNote">'+(pauseSaved?'このまま とじても つづきから あそべるよ。':'とじないでね。')+'<br>タイトルに もどると おしまいだよ。</small>'
 const status=pauseSaved?'保存済み。このまま閉じても再開できます。':'保存できませんでした。閉じずに続けてください。'
 const note=battle?'「タイトルへ」で対戦終了。学習記録は残りません。':
  '「タイトルへ」でも学習記録は残ります。<br>得点も残すなら「終了して結果へ」'
 return '<small class="pauseNote">'+status+'<br>'+note+'</small>'
}
let loaded
function start(){discardReplay();return loadGame(null)}
async function loadGame(saved){
 const cancel=saved?()=>popup('中断データを削除しますか？',(en?(ko?'홈으로 가면 이 게임은 삭제됩니다.':'Returning home discards this game.'):'タイトルに戻ると、このプレイは再開できません。'),{'再試行':()=>loadGame(saved),'削除して戻る':home}):home

 if(loaded?.level!==data.level){
  const level=data.level
  const parts=courseById(level)[2].split(' ')
  popup('教材を準備中','<p id="loadingPack">'+(en?(ko?'잠시만 기다려 주세요…':'One moment…'):child?'ちょっと まってね':'しばらくお待ちください')+'</p>',{'タイトルへ':cancel})
  const token=$('loadingPack')
  try{
   const needsReading=KO.needsReading(level)||autoPaths[level]?.some(KO.needsReading)
   const readings=needsReading?await fetch('packs/ko-ja-readings.json').then(r=>r.json()):null
   const packs=await Promise.all(parts.map(async (key,index)=>{
    if(isCustom(level))return custom.items.find(x=>x.id===level).rows
    const response=await fetch('packs/'+key+'.json')
    if(!response.ok)throw Error()
    const pack=await response.json()
    if(pack.length!==packCounts[key])throw Error()
    if(level>=400)return KO.localizePack(pack,KO.needsReading(autoCourses.get(level)?.path[index][0]??level)?readings:null)
    return pack
   }))
   if(!modal.open||$('loadingPack')!==token)return
   loaded={level,packs}
  }catch{
   if(modal.open&&$('loadingPack')===token)popup('教材を読み込めません',(en?(ko?'새 학습 자료를 받으려면 인터넷에 연결해 주세요.':'Connect to the internet to download a new course.'):'初めて使う範囲は通信が必要です。接続を確認してください。'),{'再試行':()=>loadGame(saved),'タイトルへ':cancel})
   return
  }
 }
 if(battle){battle=null;statusBar()}
 if(saved){
  try{begin(saved)}catch{
   active=waiting=false
   popup('中断データを開けません',(ko?'저장한 게임과 호환되지 않습니다. 홈으로 가면 저장한 게임이 삭제됩니다.':en?'The saved game is incompatible. Returning home discards it.':'教材や画面の変更により復元できません。タイトルへ戻ると中断データは削除されます。'),{'再読み込み':()=>location.reload(),'タイトルへ':home})
  }
  return
 }
 if(!versus){begin();return}
 popup('ふたり対戦',ko?`<p>30초씩 번갈아 플레이해요. 교대 시간은 4초예요. 한 라운드가 끝나면 점수가 낮은 쪽에 점수 차이 ${EXTRA_COST}점마다 블록 하나가 추가돼요. 나머지는 올림 처리해요.</p><small>대전은 학습 기록에 포함되지 않아요.</small><fieldset id="seating"><legend>교대 방법</legend><label><input type="radio" name="seat" value="pass">기기 건네기</label><label><input type="radio" name="seat" value="face">180° 회전</label></fieldset><small>${data.duelMode==='survival'?'먼저 탈락하면 져요.':'5라운드 총점으로 승부해요.'}</small>`:en?`<p>Blue and orange take 30-second turns. Pass the device in 4 seconds. Each board resumes where it stopped.</p><p>The lower scorer each round gets one extra tile per ${EXTRA_COST} points behind, rounded up. Ties add nothing.</p><small>Multiplayer does not affect study records.</small><fieldset id="seating"><legend>Switch players</legend><label><input type="radio" name="seat" value="pass">Pass the device</label><label><input type="radio" name="seat" value="face">Rotate 180°</label></fieldset><small>${data.duelMode==='survival'?'First player out loses.':'Highest score in five rounds wins. A full board ends the match after that round.'}</small>`:`<p>先攻は青、後攻はオレンジ。各30秒で落下中でも停止し、4秒で交代します。次の自分の番で同じ位置から再開します。</p>
 <p>${duelRule}</p>
 <small class="duelNote">ふたり対戦時は学習履歴・分析に反映されません。</small>
 <fieldset id="seating"><legend>交代方法</legend>
 <label><input type="radio" name="seat" value="pass"><span>手渡し<small>画面の向きを変えずに端末を渡す</small></span></label>
 <label><input type="radio" name="seat" value="face"><span>向かい合う<small>端末を置いたまま交代時に180°回転</small></span></label>
 </fieldset><small>${data.duelMode==='survival'?'エンドレス対決。先にゲームオーバーになった方が負けです。':'全5ラウンドの合計点で勝負。ゲームオーバー時はそのラウンドの後攻までで終了します。'}</small>`,{'先攻から開始':begin,'タイトルへ':home})
 modal.querySelector('[value="'+(data.faceToFace?'face':'pass')+'"]').checked=true
 $('seating').onchange=e=>{data.faceToFace=e.target.value==='face';save()}
}
function begin(saved=null){
 replay=versus?null:highlights()
 reopened=!!saved
 $('playRange').textContent=rangeName()
 $('playDifficulty').textContent=' / '+ui(difficulties[data.difficulty].label)
 scored=false
 const rewards=versus?null:syncEffects()
 sessionStudy=versus?null:{targets:drawsLeft(wardrobe(data))>data.drawQueue.length?rewards.values:[],before:new Map(),firstSolved:0,quick:0,answered:0,hinted:0,expired:0}
 statsStore.start(versus?null:data.duration,data.difficulty,data.level)
 durationLimit=!versus&&[5,10].includes(data.duration)?data.duration*60000:Infinity
 lockPortrait()
 modal.close()
 active=false;waiting=false
 currentLook=appearance(child||enKids)
 paintTheme($('play'),currentLook.colors,currentLook.text)
 if(currentLook.scene){
  document.body.style.backgroundImage='url("'+currentLook.background+'")'
  document.body.style.backgroundSize='cover'
 }
 $('home').hidden=true;$('play').hidden=false
 const all=makeDeck()
 variety=versus?null:rotation(data,all,!!saved)
 if(!versus)usage.start(data,!!saved)
 if(saved?.board||saved?.duel)return recoverPause(saved,all)
 battle=versus?{survival:data.duelMode==='survival',side:0,round:1,states:[],earned:[0,0],extra:[0,0],decks:splitDeck(all),ended:false}:null
 statusBar()
 if(battle)passTo(0)
 else{newBoard(all);recordFrame(true);resume()}
}
function newBoard(pool){
 endHolds(Infinity);bursts=[]
 guideAfter=0
 chosen=answer=null;rail.classList.remove('critical')
 field.replaceChildren(rail);preview=null;blocks=[];groups=Object.fromEntries(Object.keys(categories).map(key=>[key,new Map()]))
 pending=[];unpairedDrops=sequence=elapsed=next=ok=ng=points=combo=maxCombo=locked=0;due=currentPace().interval
 beginnerState=null
 beginCycle(pool)
 if(staged()){
  beginnerState=beginnerStart(pool,chooseBeginner,beginnerKnown,battle?practiceDefaults:customRules())
  deck=beginnerPool(pool,beginnerState)
  excluded=null
 }
 const opening=beginnerState?[]:initial(deck,deck[0].length<40,chooseStudy)
 if(isCustom(data.level)&&opening.length>6)opening.splice(6)
 const easy=data.difficulty==='easy'
 if(easy){
  // Mix both languages before filtering out tiles that need a third layer.
  const first=opening.filter(v=>v.lang===opening[0].lang)
  const second=opening.filter(v=>v.lang!==opening[0].lang)
  opening.splice(0,opening.length,...first.flatMap((v,i)=>[v,second[i]].filter(Boolean)))
 }
 for(const v of opening){
  const b=make(v),pos=landing(b.w,b.h,blocks)
  // A second-layer tile must rest directly on a bottom-layer tile.
  if(easy&&pos.y+b.h<H-maxTileHeight)continue
  place(b,pos,true)
 }
 reserve();save();render()
}
function passTo(side){
 sound.background(false)
 if(battle.states.some(Boolean))sound.cue('turn')
 active=false;waiting=true;remainingWait=WAIT;syncScreen()
 battle.side=side
 statusBar()
 document.body.classList.add('passing')
 const scores=battle.states.map((s,i)=>labels[i]+' '+numberText(s.points)+(en?(ko?'점':' pts'):'点')).join('　')
 const report=battle.report?'<p class="roundReport">'+battle.report+'</p>':''
 const extra=battle.extra[side]?'<b class="extraNotice">'+(en?(ko?'추가 블록 +':'Extra tiles +'):'この手番に単語 ＋')+numberText(battle.extra[side])+'</b>':''
 popup(labels[side]+(en?(ko?' 차례':' to play'):'の番です'),(en?(ko?'라운드 ':'Round '):'第')+numberText(battle.round)+(en?' / ':'ラウンド ／ ')+(battle.survival?'∞':ROUNDS)+report+extra+'<b id="handoff">4</b>'+(en?(ko?'초 후 시작<br><small>누적 · ':'seconds to start<br><small>Total · '):'開始までの秒数<br><small>累計　')+scores+'</small>',{'一時停止':pause})
 last=performance.now();scheduleFrame()
}
function playTurn(){
 waiting=false
 document.body.classList.remove('passing')
 modal.close()
 const state=battle.states[battle.side]
 if(state)restore(state)
 else newBoard(battle.decks[battle.side])
 battle.startPoints=points
 battle.extraDue=elapsed+EXTRA_INTERVAL
 resume()
}
function turnEnd(ended=false){
 endHolds(Infinity)
 active=false
 battle.ended ||= ended
 battle.earned[battle.side]=points-battle.startPoints
 battle.states[battle.side]=snapshot()
 if(ended&&battle.survival){
  battle.loser=battle.side
  return results()
 }
 if(!battle.side)return passTo(1)
 if(battle.ended||(!battle.survival&&battle.round===ROUNDS))return results()
 const [first,second]=battle.earned
 const gap=Math.abs(first-second)
 const loser=first<second?0:1
 const count=Math.ceil(gap/EXTRA_COST)
 battle.extra[loser]+=count
 battle.report=en?(ko?'라운드 ':'Round ')+battle.round+' · P1 '+first+' / P2 '+second+'<br>'+(gap?labels[loser]+(ko?' 추가 블록 ':' gets ')+count+(ko?'개':' extra'):(ko?'동점 · 추가 블록 없음':'Tie · No extra tiles')):'第'+numberText(battle.round)+'ラウンドの獲得点<br>先攻 '+numberText(first)+'点　後攻 '+numberText(second)+'点<br>'+
  (gap?numberText(gap)+'点差で'+labels[loser]+'に単語 ＋'+numberText(count)+'個':'同点・追加なし')
 battle.round++
 passTo(0)
}
// Roll each digit independently. Keep the final value available to screen readers.
function resultCard({points,maxCombo,ok,ng,elapsed},endless,animate,player=''){
 function stat(label,value,delay){
  const digits=value.replace(/\d/g,(d,i)=>{
   const trail=Array.from({length:7},(_,j)=>(Number(d)+j+3)%10).join('')
   return '<span class="digit"><span style="--lag:'+Math.min(120,i*23)+'ms" data-trail="'+trail+'">'+d+'</span></span>'
  })
  return '<div class="stat" style="--delay:'+delay+'ms;--chars:'+value.length+'"><div>'+label+'</div><div class="amount"><span class="resultText">'+value+'</span><span aria-hidden="true">'+digits+'</span></div></div>'
 }
 const accuracy=ok+ng?Math.round(100*ok/(ok+ng))+'%':'—'
 return '<div class="resultCard'+(animate?' celebrate':'')+'">'+
  stat((player?player+' ・ ':'')+(en?(ko?'점수':'Score'):'スコア'),numberText(points),0)+
  '<div class="resultStats">'+stat('MAX COMBO',numberText(maxCombo),85)+stat(en?(ko?'정답률':'Accuracy'):child?'せいかいりつ':'正答率',accuracy,165)+
  (endless?stat(en?(ko?'시간':'Time'):child?'じかん':'プレイ時間',clock(elapsed),240):'')+'</div>'+
  '<div class="resultCounts">'+ui("正解")+" "+numberText(ok)+(en?' ':child?" かい　":" 回　")+ui("誤答")+" "+numberText(ng)+(en?' ':child?" かい":" 回")+
  (endless||player?'':'　'+clock(elapsed))+'</div></div>'
}
function results(){
 sound.background(false)
 if(!battle.presented)sound.cue('finish')
 syncScreen()
 const [a,b]=battle.states
 const winner=battle.survival?labels[1-battle.loser]+(en?(ko?' 승리!':' wins!'):'の勝ち！'):a.points===b.points?(en?(ko?'무승부':'Draw'):'引き分け'):labels[+(a.points<b.points)]+(en?(ko?' 승리!':' wins!'):'の勝ち！')
 const high=Math.max(a.points,b?.points??0)
 const player=b?.points===a.points?(en?(ko?'두 사람':'Both'):'両者'):labels[+(high>a.points)]
 const peak=Math.max(a.maxCombo,b?.maxCombo??0)
 const leader=b?.maxCombo===a.maxCombo?(en?(ko?'두 사람':'Both'):'両者'):labels[+(peak>a.maxCombo)]
 const cards=battle.states.map((s,i)=>resultCard(s,battle.survival,!battle.presented,labels[i])).join('')
 const summary=battle.states.map((s,i)=>'<h3>'+labels[i]+(en?(ko?' · 낱말</h3>':' · Words</h3>'):'の単語</h3>')+recap(s.groups)).join('')
 battle.presented=true
 const buttons={'もう一度対戦':start,'先攻の正解モード':()=>inspectSide(0)}
 if(b)buttons['後攻の正解モード']=()=>inspectSide(1)
 buttons['タイトルへ']=home
 popup(winner,cards+award(high,player)+award(peak,leader,true)+(battle.survival?'<small>'+labels[battle.loser]+(en?(ko?' 탈락</small>':' is out</small>'):'がゲームオーバー</small>'):'')+summary,buttons)
}
function inspectSide(side){
 battle.side=side;statusBar();restore(battle.states[side]);review()
}
let returnLevel
function home(){
 sound.background(false)
 discardReplay()
 discardPause()
 if(returnLevel!=null){
  data.level=returnLevel
  returnLevel=null
  bindChoice($('level'),'level')
  save()
 }
 field.classList.remove('paused')
 statsStore.flush()
 endLesson()
 active=waiting=false;battle=null;syncScreen()
 document.body.classList.remove('passing')
 statusBar();modal.close();$('play').hidden=true;$('home').hidden=false
 document.body.style.backgroundImage=document.body.style.backgroundSize=''
 if(updateReady)location.reload()
}
function resume(){clearBeginnerSkip(beginnerState);sound.background(true);sound.cue(elapsed?'resume':'start');discardPause();field.classList.remove('paused');modal.close();last=performance.now();active=true;syncScreen();scheduleFrame()}
function reportPlay(outcome){
 if(!usage.enabled)return
 const {total,seen,independent,improved,first}=courseProgress()
 usage.send('pw_end',{outcome,play_seconds:Math.floor(elapsed/1000),correct_count:ok,
  wrong_count:ng,timeout_count:sessionStudy.expired,hint_count:sessionStudy.hinted,
  quick_count:sessionStudy.quick,recovered_count:improved,new_count:first,
  seen_pct:Math.round(100*seen/total),independent_pct:Math.round(100*independent/total)})
}
const hairNames=()=>wording('なし|金髪|リーゼント|七三分け|アフロ|キャップ|中折れ帽|ニット帽|猫耳|リボン|ヘッドホン|コック帽|はちまき|ティアラ|バンダナ|ロング|ボブ|お団子|三つ編み|ツインテール|外ハネ|ポニーテール|ウェーブ|ベリーショート|センター分け|カーリー|まとめ髪|ドレッド|編み込み|パーマ|姫カット|モヒカン|花飾り|探偵|画家|研究者|スポーツ選手|犬|うさぎ|キツネ|パンダ|妖精|魔法使い|天使|悪魔','None|Blond|Pompadour|Side part|Afro|Cap|Fedora|Beanie|Cat ears|Bow|Headset|Chef|Headband|Tiara|Bandana|Long|Bob|Double buns|Braids|Pigtails|Flipped ends|Ponytail|Waves|Crop|Center part|Curly|Updo|Locs|Crown braid|Perm|Hime cut|Mohawk|Flowers|Detective|Artist|Scientist|Athlete|Dog|Rabbit|Fox|Panda|Fairy|Wizard|Angel|Devil','없음|금발|리젠트|가르마|아프로|야구모자|중절모|비니|고양이 귀|리본|헤드폰|요리사|머리띠|티아라|반다나|긴 생머리|단발|양갈래 번|땋은 머리|트윈테일|바깥 컬|포니테일|웨이브|짧은 머리|가르마|곱슬|올림머리|드레드|땋은 왕관|펌|히메컷|모히칸|꽃장식|탐정|화가|과학자|운동선수|강아지|토끼|여우|판다|요정|마법사|천사|악마').split('|')
const effectNames=()=>wording(['きらめく星','ハート','演出なし','シャボン玉','桜吹雪'],['Twinkling stars','Hearts','No overlay','Bubbles','Cherry blossoms'],['반짝이는 별','하트','연출 없음','비눗방울','벚꽃비'])
const giftTitle=wording('プレゼント','Gifts','선물')
$('gift').onclick=gifts
function giftBadge(){
 const n=data.drawQueue.length
 $('gift').classList.toggle('pending',n>0)
 $('gift').setAttribute('aria-label',giftTitle+' · '+n)
}
function drawTutorial(parent){
 if(!data.drawQueue.length||data.lessons.gift)return
 const tip=document.createElement('div')
 tip.className='movieTip'
 tip.setAttribute('role','status')
 tip.textContent=wording(
  '🎁 学習目標を達成するとガチャが引けます。タイトル右上の🎁から「パーツガチャ」を開こう！ 表情や髪型、お気に入り枠が当たります。あとで引いても大丈夫です。',
  '🎁 Reach learning goals to earn draws. Open the gift at the top right of the title screen and choose Part draw for faces, hairstyles or favorite slots. You can draw later, too!',
  '🎁 학습 목표를 달성하면 뽑기 기회가 생겨요. 타이틀 오른쪽 위 🎁에서 파츠 뽑기를 열어 표정, 머리 모양, 즐겨찾기 슬롯을 얻으세요. 나중에 뽑아도 돼요!')
 parent.append(tip)
 data.lessons.gift=true
 save()
}
function gifts(){
 popup(giftTitle,'<div id="giftHub"></div>')
 const hub=$('giftHub')
 drawTutorial(hub)
 function button(title,action){
  const el=document.createElement('button')
  el.textContent=title;el.onclick=action;hub.append(el)
 }
 button(wording('🎁 パーツガチャ','🎁 Part draw','🎁 파츠 뽑기')+' × '+data.drawQueue.length,()=>{
  openDraw(gifts)
 })
 button(wording('表情と着せ替え','Face studio','표정과 꾸미기'),samples)
 const hint=document.createElement('small')
 hint.textContent=wording('正解したときのブロックの表情をアレンジできるよ！','Customize the faces blocks show when you match them!','정답을 맞혔을 때 나오는 블록의 표정을 꾸며 보세요!')
 hub.lastElementChild.append(hint)
}

function cleanRetiredParts(look){
 if(look[2]>=8)look[2]=0
 if(look[3]===14)look[3]=0
 if(look[10]===3)look[10]=0
}
function syncEffects(){
 if(data.studioLook)cleanRetiredParts(data.studioLook)
 data.effectIds??=[]
 const w=wardrobe(data)
 const state=rewardState(data.history,data.effectProgress,data.effectProgress?0:data.effectIds.length)
 data.effectProgress=state.earned
 data.drawQueue??=[]
 data.drawQueue.length=Math.min(data.drawQueue.length,drawsLeft(w))
 state.tickets=state.tickets.slice(0,drawsLeft(w)-data.drawQueue.length)
 data.drawQueue.push(...state.tickets)
 giftBadge()
 return state
}
function openDraw(back){
 popup(giftTitle,'<div id="drawScreen"></div>',{'戻る':back})
 $('drawScreen').append(effectReward())
}
function resultDraw(button){
 const body=modal.querySelector('.popupBody')
 const offset=body.scrollTop
 const nodes=[...modal.children]
 const restoreResult=()=>{
  modal.removeEventListener('cancel',cancel)
  modal.replaceChildren(...nodes)
  button.classList.toggle('pending',data.drawQueue.length>0)
  button.focus({preventScroll:true})
  body.scrollTop=offset
 }
 function cancel(e){e.preventDefault();restoreResult()}
 modal.addEventListener('cancel',cancel)
 openDraw(restoreResult)
}
function addRarity(card,rank){
 const badge=document.createElement('span')
 badge.className='partStars'
 badge.textContent='★'.repeat(rank+1)
 badge.setAttribute('role','img')
 badge.setAttribute('aria-label',wording('レア度 星'+(rank+1),'Rarity '+(rank+1)+' of 4','희귀도 별 '+(rank+1)+'개')+' · '+rarities[rank])
 card.append(badge)
}
function effectReward(){
 const {values,earned}=syncEffects()
 save()
 const t=wording
 const labels=t(['最高レベル','語彙の拡大','短期記憶','中期記憶','長期記憶','記憶の定着','総合育成'],['Top level','Vocabulary','Short-term','Mid-term','Long-term','Retention','Total levels'],['최고 레벨','어휘 확장','단기 기억','중기 기억','장기 기억','기억 정착','레벨 합계'])
 const {label:partName,tabs,categoryName}=partLabels()
 const w=wardrobe(data)
 const panel=document.createElement('div')
 panel.className='effectReward'
 function add(parent,tag,text=''){
  const el=document.createElement(tag)
  el.textContent=text;parent.append(el)
  return el
 }
 add(panel,'b',t('🎁 パーツガチャ','🎁 Part draw','🎁 파츠 뽑기'))
 const actions=add(panel,'div'),prizes=add(panel,'div')
 prizes.setAttribute('aria-live','polite')
 function controls(){
  actions.replaceChildren()
  const n=data.drawQueue.length
  add(actions,'small',t('パーツ','Parts','파츠')+' '+w.parts.length+'/200 · '+tabs[11]+' '+w.slots.length+'/20')
  if(!n)return
  add(actions,'strong',t('あと'+n+'回引けます','Draws left · '+n,'남은 횟수 '+n))
  const buttons=add(actions,'div')
  buttons.className='drawActions'
  function button(label,count){
   const btn=add(buttons,'button',label)
   btn.onclick=()=>{
    const ids=[]
    while(ids.length<count&&data.drawQueue.length){
     const id=drawPart(w,data.drawQueue[0])
     if(!id)break
     data.drawQueue.shift();ids.push(id)
    }
    save();giftBadge();controls();prizes.replaceChildren()
    const colors=appearance(child||enKids).colors
    for(const effect of ids){
     const card=add(prizes,'div')
     card.className='drawPrize'
     if(effect.plus){
      add(card,'strong',t('お気に入り枠','Favorite slots','즐겨찾기 슬롯')+' +'+effect.plus)
      continue
     }
     const {rank,slot,id}=effect,look=baseLook()
     look[slot]=id

     add(card,'small',[tabs[slot],categoryName(slot,id)].filter(Boolean).join(' › '))
     add(card,'strong',partName(slot,id))
     addRarity(card,rank)
     const canvas=add(card,'canvas')
     canvas.width=368;canvas.height=104
     const g=canvas.getContext('2d')
     g.scale(2,2)
     const start=performance.now()
     function paint(now){
      if(!canvas.isConnected)return
      const time=(now-start)/2
      g.clearRect(0,0,184,52)
      drawGrowth(g,[0,1].map(side=>({side,x:side*94,y:1,w:90,h:50})),{look,lv:1,from:0,to:100,level:2},740+Math.min(310,time),colors)
      if(time<310)requestAnimationFrame(paint)
     }
     requestAnimationFrame(paint)
    }
    add(prizes,'small',t('表情と着せ替えで使えます','Available in Face studio','표정과 꾸미기에서 사용할 수 있어요'))
   }
  }
  button(t('1回引く','Draw one','한 번 뽑기'),1)
  if(n>1)button(t('まとめて × ','Draw × ','뽑기 × ')+Math.min(10,n),Math.min(10,n))
 }
 controls()
 add(panel,'small',earned.every((n,i)=>n===goals[i].length)?t('全目標達成！','All goals reached!','모든 목표 달성!'):t('どれかひとつ達成するたびに1回！','One draw per milestone!','목표 하나를 달성할 때마다 한 번!'))
 labels.forEach((label,i)=>{
  const target=goals[i][earned[i]]
  const row=add(panel,'div')
  row.className='drawRow'
  const title=label+(i>0&&i<6?' Lv.'+[0,1,3,7,11,15][i]+'+':'')
  add(row,'span',title)
  add(row,'span',numberText(values[i])+(target?' / '+numberText(target):' ✓'))
  const bar=add(row,'progress')
  bar.max=target||1;bar.value=target?values[i]:1;bar.setAttribute('aria-label',title)
 })
 return panel
}
function finish(title='ゲームオーバー'){
 endHolds(Infinity)
 discardPause()
 if(battle)return turnEnd(true)
 const firstResult=!scored
 const card=resultCard({points,maxCombo,ok,ng,elapsed},!Number.isFinite(durationLimit),!scored)
 if(!scored){
  scored=true
  sound.background(false)
  const best=data.bests[recordKey(data.duration)]
  sound.cue(points&&best&&points>best.score?'record':title==='ゲームオーバー'?'end':'finish')
  data.lessons.movieResults=Math.min(2,(data.lessons.movieResults||0)+1)
  statsStore.score(points,maxCombo)
  reportPlay(title==='ゲームオーバー'?'game_over':title==='プレイ結果'?'manual':'cleared')
 }
 save()
 active=false;syncScreen();finalTitle=title
 recordFrame(true)
 if(replay)resultClips=replay.finish(maxCombo)
 replay=null
 const policy=presetTitle+' · '+presets[data.preset][0]
 popup(title,card+'<div class="resultPreset">'+policy+'</div>'+adviceCard()+award(points)+award(maxCombo,'',true)+recap(groups),{'正解モード':review,'再挑戦':start,'タイトルへ':home})
 const rewards=syncEffects()
 sessionStudy.draws??=rewards.tickets.length
 save()
 const notice=document.createElement('div')
 notice.className='effectReward'
 const n=sessionStudy.draws
 const drawButton=document.createElement('button')
 drawButton.className='resultDraw'
 drawButton.classList.toggle('pending',data.drawQueue.length>0)
 drawButton.onclick=()=>resultDraw(drawButton)
 notice.append(drawButton)
 drawButton.textContent=wording('🎁 今回の獲得 · ガチャ '+n+'回','🎁 Draws earned · '+n,'🎁 이번에 획득한 뽑기 · '+n)
 modal.querySelector('.resultPreset').after(notice)
 drawTutorial(notice)
 const invite=friendButton()
 invite.id='inviteFriend'
 if(resultClips)modal.querySelector('.advice').append(movieButton(resultClips,{language:data.language,en,ko,kids:child||enKids,custom:isCustom(data.level),resumed:reopened,
  hud:{preset:presets[data.preset][0],presetTitle,colors:currentLook.colors,text:currentLook.text,background:currentLook.background,language:data.language,mode:ui(choices.duration[1].find(([id])=>id===data.duration)[1]),
   labels:ko?['언어','학습 범위','난이도','모드']:en?['Language','Course','Difficulty','Mode']:child?['ことば','はんい','むずかしさ','モード']:['言語','学習範囲','難易度','モード'],
   width:$('boardInfo').offsetWidth,aspect:Math.min(innerWidth,innerHeight)/Math.max(innerWidth,innerHeight),limit:durationLimit,score:$('score').parentElement.firstChild.textContent,count:$('speed').textContent,
   time:$('timeTitle').textContent,cancel:cancelSelection.textContent,difficulty:$('playDifficulty').textContent,
   range:isCustom(data.level)?ui('カスタム教材'):rangeName()}},0,sound))
 modal.querySelector('.advice').append(invite,copyButton(wording('SNS用ハッシュタグをコピー','Copy hashtag for social media','SNS 해시태그 복사'),'#pairwords'))
 if(firstResult&&resultClips&&data.lessons.movieResults===2&&!data.lessons.movieTip&&canSuggestMovie(resultClips)){
  data.lessons.movieTip=true
  save()
  const tip=document.createElement('div')
  tip.className='movieTip'
  tip.setAttribute('role','status')
  tip.textContent=en?(ko?'↓ 아래로 스크롤하면 학습 도움말 아래에서 플레이 영상을 저장할 수 있어요.':'↓ Scroll below the study tip to save your gameplay video.'):
   child?'↓ したに スクロールすると、どうがを ほぞんできるよ！':'↓ 下にスクロールすると、学習アドバイスの下に動画の保存ボタンがあります。'
  modal.querySelector('.resultCard').after(tip)
 }
}
function pause(){
 if(lesson)return
 if(waiting){
  waiting=false;syncScreen()
  savePause(true);handoffMenu()
  return
 }
 if(!active)return
 advance(performance.now())
 if(lesson)return
 if(!active){if(waiting)pause();return}
 statsStore.flush()
 active=false;syncScreen()
 sound.background(false);sound.cue('pause')
 field.classList.add('paused')
 savePause()
 pauseMenu()
}
function pauseMenu(){
 const buttons={'つづける':()=>{if(!battle)usage.send('pw_resume');resume()}}
 if(!battle)buttons['終了して結果へ']=()=>{
  field.classList.remove('paused')
  clear()
  finish('プレイ結果')
 }
 buttons['タイトルへ']=()=>{if(!battle)reportPlay('quit');home()}
 const speedPanel=manualSpeed()?'<div id="pacePanel"><button aria-label="'+(en?(ko?'느리게':'Slower'):'遅く')+'">−</button><div aria-live="polite"><b></b><small></small></div><button aria-label="'+(en?(ko?'빠르게':'Faster'):'速く')+'">＋</button></div>':''
 popup('一時停止',clock(elapsed)+'　'+numberText(points)+(en?(ko?'점':' pts'):child?' てん':' 点')+speedPanel+'<div id="pauseNotice">'+pauseNotice()+'</div>',buttons)
 if(!speedPanel)return
 const panel=$('pacePanel')
 const [minus,plus]=panel.querySelectorAll('button')
 function display(){
  panel.querySelector('b').textContent=(en?(ko?'속도 ':'Speed '):child?'はやさ ':'速度 ')+data[speedKey()]+' / '+speedLimit()
  panel.querySelector('small').textContent=(en?(ko?'낙하 간격 ':'Drop every '):child?'おちるまで ':'落下間隔 ')+currentPace().interval/1000+(en?(ko?'초':' s'):'秒')
  minus.disabled=data[speedKey()]===1
  plus.disabled=data[speedKey()]===speedLimit()
 }
 function adjust(delta){
  const fraction=Math.max(0,due-elapsed)/currentPace().interval
  sound.cue(delta>0?'faster':'slower')
  data[speedKey()]+=delta
  due=elapsed+fraction*currentPace().interval
  display();updateGauge();save();savePause()
  $('pauseNotice').innerHTML=pauseNotice()
 }
 minus.onclick=()=>adjust(-1)
 plus.onclick=()=>adjust(1)
 display()
}
$('pause').onclick=()=>{
 if(lesson?.kind==='pause'){endLesson();save()}
 if(reviewing){endReview();if(battle)return results();finish(finalTitle)}
 else pause()
}
// Only dismiss a title dialog when the tap both starts and ends outside.
function onBackdrop(e){
 if(pauseSaved||e.target!==modal||!$('play').hidden)return false
 const {left,right,top,bottom}=modal.getBoundingClientRect()
 return e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom
}
let backdropStart=null
modal.addEventListener('pointerdown',e=>{
 backdropStart=e.isPrimary&&e.button===0&&onBackdrop(e)?e:null
})
modal.addEventListener('pointercancel',()=>{backdropStart=null})
modal.addEventListener('click',e=>{
 const start=backdropStart
 backdropStart=null
 if(backupBusy||!start||!onBackdrop(e)||Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>12)return
 if($('credits'))settings()
 else modal.close()
})
modal.oncancel=e=>{if(pauseSaved||backupBusy){e.preventDefault();return}if($('analysis')){e.preventDefault();openHistory();return}if($('credits')){e.preventDefault();settings();return}if(!$('play').hidden)e.preventDefault()}
document.onvisibilitychange=()=>{
 if(document.hidden){
  if(frameId!==null)cancelAnimationFrame(frameId)
  frameId=null
  pause();statsStore?.flush()
 }else{settleView();scheduleFrame()}
 syncScreen()
}
window.addEventListener('pagehide',()=>statsStore?.flush())
syncView()
for(const id of ['stats','settings','start'])$(id).disabled=true
let updateReady=false
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 const sw=navigator.serviceWorker
 const checkVersion=()=>sw.controller?.postMessage('version')
 sw.addEventListener('message',({data,source})=>{
  if(source?.scriptURL!==new URL('./sw.js',location.href).href)return
  if(data?.wordDropVersion&&data.wordDropVersion!==($('version').dataset.build||$('version').textContent)){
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
let conflicts,senses
function makeDeck(){
 if(isCustom(data.level))return customDeck(custom.items.find(x=>x.id===data.level))
 const deck=buildCourse(data.level,loaded.packs,conflicts,senses)
 if(automatic()){
  const path=autoCourses.get(data.level).path
  const bands=new Map()
  autoStages(data.level).forEach((keys,i)=>{for(const key of keys)bands.set(key,i)})
  for(const face of deck)for(const v of face){
   v.band=bands.get('0'+v.sense)
   v.sourceCourse=path[v.band][0]
  }
  autoIndex=versus?0:estimate(data.level).index
 }
 return child&&target()!=='ko'?showReadings(deck,readings):deck
}
$('level').disabled=true
Promise.all(['conflicts.json','senses.json','packs/counts.json','packs/progress.json'].map(path=>fetch(path).then(r=>r.json()))).then(async d=>{
 ;[conflicts,senses,packCounts]=d
 if(child)readings=await fetch('packs/readings.json').then(r=>r.json())
 progressKeys=Object.fromEntries(Object.entries(d[3]).map(([id,rows])=>[id,rows.map(pair=>'0'+JSON.stringify(pair))]))
 syncCustomIndex()
 statsStore=analytics(data.history)
 try{
  const db=await statsStore.connection()
  await loadProgress(db,data)
  writer=progressWriter(db,data,storageWarning)
  syncEffects()
  $('gift').disabled=false
 }catch{
  popup('学習記録を開けません',(ko?'다른 게임 탭을 닫고 저장 공간을 확인한 뒤 새로고침하세요.':en?'Close other game tabs, check browser storage and reload.':'ほかのタブのゲームを閉じ、保存設定と空き容量を確認してから再読み込みしてください。'),{'再読み込み':()=>location.reload()})
  return
 }
 save()
 $('language').disabled=$('level').disabled=$('stats').disabled=$('settings').disabled=false
 $('start').disabled=false;$('start').onclick=start
 const raw=localStorage.getItem(pauseKey)
 if(!raw&&!modal.open){
  const job=await pendingMovie(data.language)
  if(job&&!modal.open&&$('play').hidden){
   const tr=(ja,eng,kr)=>ko?kr:en?eng:ja
   popup(tr('プレイ動画','Gameplay video','플레이 영상'),
    tr('動画の作成が中断されました。同じ動画を最初から作り直せます。','Export was interrupted. You can recreate the video from the beginning.','영상 제작이 중단되었습니다. 처음부터 다시 만들 수 있어요.'),{
     [tr('作り直す','Recreate','다시 만들기')]:()=>{
      modal.close()
      movieButton(job.clips,job.options,job.seconds,sound).click()
     },
     [tr('破棄する','Discard','삭제')]:()=>modal.close()
    })
   const recoveryActions=modal.lastElementChild
   modal.addEventListener('close',()=>{
    recoveryActions.remove()
    forgetMovie(job.id)
   },{once:true})
   return
  }
 }
 if(raw){
  pauseSaved=true
  let saved
  try{
   saved=JSON.parse(raw)
   if(!courseById(saved.level)||!Object.hasOwn(difficulties,saved.difficulty)||!(saved.board||saved.duel))throw Error()
  }catch{
   popup('中断データを開けません',(ko?'저장한 게임만 삭제합니다. 학습 기록은 유지됩니다.':en?'Only the saved game will be deleted. Your study history is safe.':'中断したプレイだけを削除し、学習履歴は残します。'),{'削除して戻る':home})
   return
  }
  // A paused game may belong to a course moved to JPこども.
  if(!ranges.some(([id])=>id===saved.level))returnLevel=data.level
  for(const key of ['level','difficulty','duration','duelMode','faceToFace'])data[key]=saved[key]
  if(Number.isInteger(saved.speedStep)&&manualPaces[saved.speedStep-1])data[speedKey()]=Math.min(saved.speedStep,speedLimit())
  setDifficulty(data.difficulty)
  mode(!!saved.duel)
  for(const key of Object.keys(choices))if(key!=='level'||returnLevel==null)bindChoice($(key),key)
  await loadGame(saved)
 }else if(!modal.open){
  if(testEnvironment&&location.hash==="#faces"){samples();return}
  installation.start()
  if(usage.shouldAskOnLaunch()){
   const ask=()=>{if(usage.undecided&&!modal.open&&!$('home').hidden)analyticsChoice(()=>modal.close())}
   if(modal.open)modal.addEventListener('close',ask,{once:true})
   else ask()
  }
 }
}).catch(()=>popup('教材を読み込めません',(en?(ko?'인터넷 연결을 확인하고 새로고침해 주세요.':'Check your internet connection and reload.'):'通信を確認し、再読み込みしてください。')))

function partLabels(){
 const t=wording
 const words=(ja,en,ko)=>t(ja,en,ko).split('|')
 const names=[
 words('ウインク|右上を見る|横目|眠そう|得意げ|大笑い','Wink|Look up|Glance|Sleepy|Smirk|Laugh','윙크|위 보기|곁눈질|졸림|으쓱|웃음'),
 words('すやすや|あくび|ぽろり|うたた寝|大泣き|うれし涙|悔し泣き|うるうる|ぷんぷん|青ざめる|震える|ふくれ顔|冷や汗|投げキス|にっこり|ぐるぐる|くしゃみ|鼻ちょうちん|ぺろり|歯見せ|お茶目|キス|無表情|びっくり','Asleep|Yawn|Tear|Nap|Sob|Joy|Frustrated|Teary|Angry|Dread|Shiver|Pout|Nervous|Pucker|Smile|Dizzy|Sneeze|Bubble|Tongue|Grin|Cheeky|Kiss|Blank|Shock','쿨쿨|하품|눈물|낮잠|엉엉|감격|분함|글썽|화남|창백|덜덜|뾰로통|진땀|뽀뽀|미소|빙글|재채기|콧방울|메롱|활짝|장난|키스|무표정|놀람'),
 hairNames(),
 words('なし|サングラス|丸眼鏡|鼻眼鏡|赤い眼鏡|紫レンズ|片眼鏡|眼帯','None|Shades|Round|Disguise|Red frames|Violet|Monocle|Eye patch','없음|선글라스|동그란 안경|코안경|빨간 안경|보라 렌즈|외알안경|안대'),
 words('なし|マスク|口ひげ|無精ひげ|赤リップ|蝶ネクタイ|赤鼻|マフラー|仙人ひげ|桃色ツヤ|ワイン|コーラル|ベリー|プラム','None|Mask|Moustache|Stubble|Red lips|Bow tie|Red nose|Scarf|Sage beard|Pink gloss|Wine|Coral|Berry|Plum','없음|마스크|콧수염|짧은 수염|레드 립|나비넥타이|빨간 코|목도리|신선 수염|핑크 글로스|와인|코랄|베리|플럼')]
 names.push(
 words('自然体|人見知り|元気いっぱい|いたずらっ子|負けず嫌い|自信家|のんびり|好奇心旺盛|おっとり','Natural|Shy|Energetic|Playful|Competitive|Confident|Laid-back|Curious|Gentle','자연스럽게|낯가림|활발함|장난꾸러기|승부욕|자신만만|느긋함|호기심|온화함'),
 words('素顔|きらめき|澄んだ瞳|切れ長|たれ目|猫の瞳|点目|ハート|白目|ジト目|バツ目|ドット絵|優しい瞳|つり目|うるみ目|短いまつ毛|長いまつ毛|主人公|熱血|まんまる|冷静|闘志|栗色|オッドアイ|笑い目|ふくろう|涙目|ロボット|ぐるぐる|三日月','Natural|Sparkle|Clear blue|Sharp|Soft|Cat eyes|Dots|Hearts|Wide|Deadpan|Crosses|Pixel|Downturned|Upturned|Dewy|Short lashes|Long lashes|Hero|Fired up|Round|Stoic|Fighter|Chestnut|Two-tone|Smiling|Owl|Tears|Robot|Spiral|Crescent','기본|반짝임|맑은 눈|날카로운 눈|처진 눈|고양이|점눈|하트|흰자|반쯤 감기|엑스|픽셀|순한 눈|올라간 눈|촉촉한 눈|짧은 속눈썹|긴 속눈썹|주인공|열혈|동그란 눈|냉정|투지|밤색|오드아이|눈웃음|부엉이|눈물|로봇|빙글|초승달'),
 words('なし|平行眉|太眉|アーチ眉|プラム|困り眉|きりっと','None|Straight|Bold|Arched|Plum|Worried|Sharp','없음|일자|굵은 눈썹|아치|자두색|팔자|강렬함'),
 words('なし|ライラック|ローズ|ブルー|ブラウン|スモーキー|ミント','None|Lilac|Rose|Blue|Brown|Smoky|Mint','없음|라일락|로즈|파랑|갈색|스모키|민트'),
 words('なし|ふんわり|照れ線|ハート|オレンジ|そばかす','None|Soft pink|Blush lines|Hearts|Orange|Freckles','없음|연분홍|빗금|하트|주황|주근깨'))
 names.push(words('標準|ダークブラウン|ヘーゼル|グリーン|ブルー|グレー|バイオレット|ターコイズ|ピンク|ルビー|琥珀|オッドアイ|アイスブルー','Default|Brown|Hazel|Green|Blue|Gray|Violet|Turquoise|Pink|Ruby|Amber|Two-tone|Ice blue','기본|갈색|헤이즐|초록|파랑|회색|보라|청록|분홍|루비|호박색|오드아이|하늘색'),[t('なし','None','없음'),...effectNames()])
 const tabs=words('表情|髪・帽子|眼鏡など|口元|性格|瞳|眉毛|シャドウ|チーク|瞳の色|消去演出|お気に入り','Face|Hair|Glasses|Mouth|Personality|Eyes|Brows|Shadow|Blush|Eye color|Effects|Favorites','표정|머리|안경 등|입|성격|눈|눈썹|섀도|볼터치|눈 색|연출|즐겨찾기')
 const groups=words('いつもの顔|喜びと達成感|思いやりと照れ|好奇心と思考|不満と反発|悲しみと不安|驚きと遊び心|休息と体調|幼い・素直|元気・照れ屋|大人・クール','Everyday|Joy & achievement|Connection|Curiosity & thought|Frustration|Sadness & worry|Surprise & play|Rest & health|Little ones|Lively|Cool','일상|기쁨과 성취|교감|호기심과 생각|불만과 반발|슬픔과 불안|놀람과 장난|휴식과 컨디션|어린아이|장난꾸러기|차분한 어른')
 const extra=words('すまし顔|ニコニコ|ほっと一息|満ち足りた顔|きょろきょろ|わくわく|大はしゃぎ|誇らしい|やった！|はにかみ|見守る|気づかう|ありがとう|大好き|気まずい|なになに？|迷い中|ひらめき|負けない|集中|見とれる|苦手！|うんざり|本当かな？','Calm|Big smile|Relief|Content|Looking|Eager|Excited|Proud|Victory|Shy|Caring|Concern|Thanks|Love|Awkward|Curious|Unsure|Idea|Grit|Focused|Awe|Disgust|Fed up|Doubt','담담|활짝 웃음|안도|만족|두리번|기대|신남|뿌듯|해냈다|수줍음|다정함|걱정|고마움|사랑|어색함|호기심|망설임|번뜩임|투지|집중|감탄|질색|지루함|의심')
 // Keep the existing codes stable independently of presentation order.
 const sections=[
  [49,0,48,50,51,52,53],[38,43,54,55,56,29],[57,58,59,60,61,62],[63,64,65,66,67,68],
  [35,32,30,69,70,71],[31,26,28,36,33,34],[47,39,37,42,44,45],[46,25,27,24,41,40],
  ...Array.from({length:3},(_,r)=>Array.from({length:6},(_,i)=>6*r+i).filter(Boolean))
 ]
 const baseName=id=>id<24?names[0][id%6]:id<48?names[1][id-24]:extra[id-48]
 // Use stable IDs so filtering, reordering and unlocking never rename a face.
 const faceLabels=new Map(),counts=new Map()
 for(const id of sections.flat().sort((a,b)=>a-b)){
  const name=baseName(id),n=(counts.get(name)||0)+1
  counts.set(name,n)
  faceLabels.set(id,n===1?name:name+t('',' ',' ')+n)
 }
 const faceName=id=>faceLabels.get(id)??baseName(id)
 const categories=tab=>![1,3,5].includes(tab)?[]:tab===5?[
    [t('形と色','Shape & color','모양과 색'),[0,22,2,3,4,23]],
    [t('表情としぐさ','Expressions','표정'),[24,9,8,26,7,10]],
    [t('光とまつ毛','Light & lashes','빛과 속눈썹'),[1,12,13,14,15,16]],
    [t('視線と力強さ','Gaze & energy','시선과 힘'),[17,18,19,20,21,6]],
    [t('動物とデザイン','Animals & designs','동물과 디자인'),[5,25,11,27,28,29]]
   ]:tab===1?[
    [t('髪型','Hairstyles','머리 모양'),[0,16,15,24,22,1,17,18,19,21,20,26,23,3,25,2,4,27,28,29,30,31]],
    [t('帽子と小物','Hats & accessories','모자와 소품'),[5,6,7,9,10,12,13,14,32]],
    [t('職業・趣味','Roles & hobbies','직업과 취미'),[11,33,34,35,36]],
    [t('動物','Animals','동물'),[8,37,38,39,40]],
    [t('ファンタジー','Fantasy','판타지'),[41,42,43,44]]
   ]:[
    [t('ひげ・小物','Beards & accessories','수염과 소품'),[0,2,3,8,1,5,6,7]],
    [t('口紅','Lipstick','립스틱'),[4,9,10,11,12,13]]
   ]
 const categoryName=(slot,id)=>slot?categories(slot).find(([,ids])=>ids.includes(id))?.[0]:groups[sections.findIndex(ids=>ids.includes(id))]
 return {names,tabs,groups,sections,categories,categoryName,label:(k,i)=>k?names[k+1][i]:faceName(i),faceName}
}
function samples(){
 const t=wording
 popup(t('表情と着せ替え','Face studio','표정과 꾸미기'),'<div id="studio"></div><div id="samples"></div>',{'戻る':gifts})
 const root=$('samples'),studio=$('studio')
 const {names,tabs,groups,sections,categories,faceName}=partLabels()
 const w=wardrobe(data),active=w.slots.find(Array.isArray)?.slice()||baseLook(),tiles=[]
 const add=(parent,tag,text='')=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
 function canvas(parent){
  const c=add(parent,'canvas')
  c.width=312;c.height=192
  const g=c.getContext('2d');g.scale(4,4);g.translate(39,24)
  return g
 }
 const hero=canvas(studio),tools=add(studio,'div'),code=add(tools,'small')
 const shuffle=add(tools,'button',t('おまかせ','Shuffle','랜덤'))
 const reset=add(tools,'button',t('外す','Clear','해제'))
 const shortcut=add(tools,'button',t('お気に入りに登録','Save to favorites','즐겨찾기에 등록'))
 shortcut.className='toSlots'
 shortcut.onclick=()=>show(11)
 const strip=add(studio,'div')
 strip.className='partTabs'
 const prev=add(strip,'button','‹'),nav=add(strip,'nav'),nextTab=add(strip,'button','›')
 nav.setAttribute('aria-label',t('パーツの種類','Part categories','파츠 종류'))
 prev.setAttribute('aria-label',t('左にスクロール','Scroll left','왼쪽으로 스크롤'))
 nextTab.setAttribute('aria-label',t('右にスクロール','Scroll right','오른쪽으로 스크롤'))
 function edges(){
  prev.disabled=nav.scrollLeft<=1
  nextTab.disabled=nav.scrollLeft+nav.clientWidth>=nav.scrollWidth-1
 }
 nav.onscroll=edges
 prev.onclick=()=>nav.scrollBy({left:-nav.clientWidth*.8,behavior:reducedMotion.matches?'instant':'smooth'})
 nextTab.onclick=()=>nav.scrollBy({left:nav.clientWidth*.8,behavior:reducedMotion.matches?'instant':'smooth'})
 const resizeTabs=new ResizeObserver(edges)
 resizeTabs.observe(nav)
 const category=add(studio,'select')
 category.setAttribute('aria-label',t('表情の種類','Face category','표정 종류'))
 for(const label of [t('すべての表情','All faces','모든 표정'),...groups])category.add(new Option(label))
 category.onchange=()=>show(0)
 let tab=0,start=performance.now()

 function update(){
  start=performance.now()
  code.textContent=tab===11?tabs[11]:tab?names[tab+1][active[tab]]:faceName(active[0])
  for(const item of tiles)item.card.setAttribute('aria-pressed',active[tab]===item.i)
 }
 function favorites(panel){
  const random=t('ランダム','Random','랜덤'),empty=t('空き','Empty','빈칸')
  const note=add(panel,'small',t('登録した枠から抽選。ランダム枠は所持パーツを毎回組み合わせます。全枠が空ならランダムです。','Each filled slot gets an equal chance. Random mixes owned parts each time. All empty defaults to random.','등록한 슬롯에서 추첨해요. 랜덤은 보유 파츠를 매번 조합해요. 모두 비우면 랜덤이에요.'))
  add(panel,'b',t('所持パーツ','Parts','보유 파츠')+' '+w.parts.length+'/200 · '+tabs[11]+' '+w.slots.length+'/20')
  const status=add(panel,'small',t('ガチャで最大20枠まで拡張','Unlock up to 20 slots in draws','뽑기로 최대 20칸까지 확장'))
  status.setAttribute('aria-live','polite')
  w.slots.forEach((value,index)=>{
   const row=add(panel,'div')
   function render(){
    row.replaceChildren()
    const item=w.slots[index],preview=add(row,'button')
    preview.disabled=!Array.isArray(item)
    if(Array.isArray(item)){
     costume(canvas(preview),item,.45)
     preview.onclick=()=>{active.splice(0,11,...item);category.selectedIndex=0;show(0)}
    }
    preview.append((index+1)+' · '+(item==='random'?random:item?t('編集','Edit','편집'):empty))
    function action(title,value){
     const btn=add(row,'button',title)
     btn.onclick=()=>{
      w.slots[index]=value
      save();render()
      status.textContent=(index+1)+' · '+t('保存しました','Saved','저장 완료')
     }
    }
    action(item?t('上書き','Replace','덮어쓰기'):t('登録','Save','등록'),active.slice())
    action(random,'random')
    action(t('空にする','Clear','비우기'),null)
   }
   render()
  })
 }
 function show(i){
  tab=i;shortcut.hidden=i===11;category.hidden=tab!==0;root.replaceChildren();tiles.length=0
  Array.from(nav.children).forEach((btn,j)=>btn.setAttribute('aria-pressed',tabs[i]===btn.textContent))
  function grid(options,ids){
   const list=add(root,'div')
   options.forEach((text,k)=>{
    const i=ids?ids[k]:k,card=add(list,'button')
    const owned=ownsPart(w.parts,tab,i)
    card.disabled=!owned
    if(owned){
     const g=canvas(card)
     card.onclick=()=>{active[tab]=i;update()}
     tiles.push({g,i,card})
    }else add(card,'span','？').className='unknownPart'
    card.append(text)
    if(tab===0||i!==0)addRarity(card,partRank(tab*100+i))
   })
  }
  if(tab===11){
   const settings=add(root,'article');settings.id='fxPicker'
   favorites(settings)
  }else if(tab===5||tab===3||tab===1){
   const sets=categories(tab)
   for(const [label,ids] of sets){
    add(root,'b',label);grid(ids.map(id=>names[tab+1][id]),ids)
   }
  }else if(tab===10)grid([0,1,2,4,5].map(id=>names[11][id]),[0,1,2,4,5])
  else if(tab)grid(names[tab+1])
  else groups.forEach((label,r)=>{
   if(category.selectedIndex&&category.selectedIndex!==r+1)return
   add(root,'b',label)
   grid(sections[r].map(faceName),sections[r])
  })
  update()
  root.scrollTop=root.parentElement.scrollTop=0
  const activeTab=nav.querySelector('[aria-pressed=true]')
  const bounds=nav.getBoundingClientRect(),box=activeTab.getBoundingClientRect()
  nav.scrollLeft+=box.left-bounds.left+(box.width-bounds.width)/2
  edges()
 }
 for(const i of [0,4,5,9,6,7,8,1,2,3,10,11])add(nav,'button',tabs[i]).onclick=()=>show(i)
 shuffle.onclick=()=>{active.splice(0,active.length,...randomCostume(Math.random,w.parts));category.selectedIndex=0;show(tab)}
 reset.onclick=()=>{active.fill(0,1);show(tab)}
 show(0)
 let last=0
 function animate(now){
  if(!root.isConnected){resizeTabs.disconnect();return}
  if(now-last>40){
   last=now
   const phase=Math.max(0,now-start)%1800/1800
   hero.clearRect(-39,-24,78,48);costume(hero,active,phase)
   const top=root.scrollTop,limit=top+root.clientHeight
   for(const {g,i,card} of tiles){
    if(card.offsetTop+card.offsetHeight<top||card.offsetTop>limit+150)continue
    const look=active.slice();look[tab]=i
    g.clearRect(-39,-24,78,48);costume(g,look,phase)
   }
  }
  requestAnimationFrame(animate)
 }
 requestAnimationFrame(animate)
}
// Use the same list for touch, mouse and keyboard while retaining each
// control's existing values, disabled states and input/change handlers.
// Dialog autofocus can trigger :focus-visible even after a tap.
const clearKeyboardMode=()=>document.documentElement.classList.remove('keyboardMode')
for(const event of ['pointerdown','touchstart','mousedown','visibilitychange']){
 document.addEventListener(event,clearKeyboardMode,{capture:true,passive:true})
}
window.addEventListener('blur',clearKeyboardMode)
window.addEventListener('pagehide',clearKeyboardMode)
document.addEventListener('keydown',e=>{
 if(['Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End','PageUp','PageDown'].includes(e.key))
  document.documentElement.classList.add('keyboardMode')
},true)
function gameOptions(select){
 if(select.disabled||!select.isConnected||document.querySelector('#gameOptions'))return
 const dialog=document.createElement('dialog')
 dialog.id='gameOptions'
 const title=document.createElement('h2')
 title.textContent=select.getAttribute('aria-label')||select.closest('label')?.firstChild?.nodeValue?.trim()||wording('選択','Choose','선택')
 const list=document.createElement('div')
 list.className='popupBody'
 dialog.append(title,list)
 for(const o of select.options){
  if(o.hidden)continue
  const button=document.createElement('button')
  button.textContent=o.text;button.disabled=o.disabled
  button.setAttribute('aria-pressed',o.selected)
  button.onclick=()=>{
   dialog.close()
   if(o.selected||!select.isConnected)return
   select.selectedIndex=o.index
   for(const type of ['input','change'])select.dispatchEvent(new Event(type,{bubbles:true}))
  }
  list.append(button)
 }
 const close=document.createElement('button')
 close.className='yellow';close.textContent=ui('戻る');close.onclick=()=>dialog.close()
 dialog.append(close)
 dialog.onclose=()=>dialog.remove()
 document.body.append(dialog);dialog.showModal()
 const current=list.querySelector('[aria-pressed=true]')
 current?.focus({preventScroll:true})
 if(current)list.scrollTop=current.offsetTop-list.offsetTop-list.clientHeight/2
}
for(const event of ['mousedown','touchend','click','keydown']){
 modal.addEventListener(event,e=>{
  const select=e.target.closest('select')
  if(!select||select.multiple||select.disabled)return
  if(event==='keydown'&&!['Enter',' ','ArrowUp','ArrowDown','F4'].includes(e.key))return
  e.preventDefault()
  if(event!=='mousedown')gameOptions(select)
 },{capture:true,passive:false})
}
