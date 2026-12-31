import {preview} from './environment.mjs'
import {appWindow} from './install.mjs'

const measurementId='G-QG61ZFBLDV'
const consentKey='pairwords:analytics-v1'
const progressKey='pairwords:course-journey-v1'
const paths=[[31,32,33,41,42,43,45,46],[111,112,113,114],[121,122,123,124,125],[201,202,203,204,205],[301,302,303,304,305],[401,403],[402,404],[411,412,413,414],[433,434,435],[503,504,505]]
function journey(level){
 const path=paths.find(p=>p.includes(level))
 try{
  const state=JSON.parse(localStorage.getItem(progressKey)||'{}')
  const previous=state.last
  const transition=!previous?'first':previous===level?'repeat':
   !path?.includes(previous)?'other':path.indexOf(level)>path.indexOf(previous)?'up':'down'
  state.last=level
  const visits=state[level]=(state[level]||0)+1
  localStorage.setItem(progressKey,JSON.stringify(state))
  return {transition,previous_course:previous?'c'+previous:'none',course_visit:visits===1?'first':visits<4?'2-3':'4+'}
 }catch{return {transition:'unknown',previous_course:'unknown',course_visit:'unknown'}}
}

export function telemetry(language){
 const eligible=!preview&&['JP','EN','KO'].includes(language)
 let choice=null,loaded=false,context=null
 if(eligible)try{choice=localStorage.getItem(consentKey)}catch{}
 const enabled=()=>eligible&&choice==='granted'
 function command(){window.dataLayer.push(arguments)}
 function push(event,values={}){
  if(!eligible||navigator.onLine===false)return false
  try{
   if(!loaded){
    window.dataLayer??=[]
    command('consent','default',{analytics_storage:enabled()?'granted':'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
    command('js',new Date())
    command('config',measurementId,{
     send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
     page_location:'https://pairwords.xyz/',page_referrer:''
    })
    const script=document.createElement('script')
    script.async=true
    script.referrerPolicy='no-referrer'
    script.src='https://www.googletagmanager.com/gtag/js?id='+measurementId
    document.head.append(script)
    loaded=true
   }
   command('event',event,{send_to:measurementId,...values})
   return true
  }catch{return false}
 }
 const launch=()=>appWindow(navigator,q=>matchMedia(q))?'pwa':'browser'
 if(eligible&&navigator.onLine!==false)push('pw_open',{launch_type:launch()})
 function send(event,values={}){
  if(enabled()&&context)push(event,{...context,...values})
 }
 function change(value){
  choice=value
  context=null
  if(loaded)command('consent','update',{analytics_storage:value})
 }
 if(eligible)window.addEventListener('storage',e=>{
  if(e.key===consentKey||e.key===null)change(e.newValue==='granted'?'granted':'denied')
 })
 return {
  eligible,
  get enabled(){return enabled()},
  get undecided(){return eligible&&!['granted','denied'].includes(choice)},
  shouldAskOnLaunch(){
   if(!this.undecided)return false
   try{
    const key='pairwords:consent-launches'
    const count=Number(localStorage.getItem(key))||0
    if(count>=2)return true
    localStorage.setItem(key,String(count+1))
    return false
   }catch{return false}
  },
  choose(allow){
   if(!eligible)return
   change(allow?'granted':'denied')
   try{
    if(!allow)localStorage.removeItem(progressKey)
    localStorage.setItem(consentKey,choice)
   }catch{}
  },
  switchKids(reload){
   let done=false
   function finish(){if(!done){done=true;reload()}}
   if(!push('pw_kids_switch',{event_callback:finish,event_timeout:350}))return finish()
   setTimeout(finish,400)
  },
  start({level,difficulty,duration},restored=false){
   context=null
   if(!enabled()||!Number.isInteger(level)||level<31||level>=100000||navigator.onLine===false)return
   context={ui_language:language,course_id:'c'+level,difficulty,
    play_mode:duration===0?'survival':duration==='endless'?'endless':duration+'min',
    launch_type:launch()}
   if(!restored)send('pw_start',journey(level))
  },
  send
 }
}
