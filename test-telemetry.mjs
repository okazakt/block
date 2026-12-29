import assert from 'node:assert/strict'
import {telemetry} from './telemetry.mjs'
const storage=new Map()
globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}
globalThis.window={addEventListener(){}}
globalThis.matchMedia=()=>({matches:false})
const scripts=[]
globalThis.document={createElement:()=>({}),head:{append:s=>scripts.push(s)}}
const game={level:31,difficulty:'easy',duration:0,practice:'private'}
const events=()=>window.dataLayer.filter(e=>e[0]==='event').map(e=>e[1]).filter(Boolean)
const last=()=>window.dataLayer.at(-1)
const t=telemetry('JP')
assert.equal(window.dataLayer[0][2].analytics_storage,'denied')
assert.equal(scripts[0].src,'https://www.googletagmanager.com/gtag/js?id=G-QG61ZFBLDV')
assert.equal(window.dataLayer[2][0],'config')
assert.equal(window.dataLayer[2][1],'G-QG61ZFBLDV')
assert.equal(window.dataLayer[2][2].send_page_view,false)
assert.equal(last()[2].send_to,'G-QG61ZFBLDV')
t.start(game)
t.choose(false)
t.start(game)
t.send('pw_end')
assert.deepEqual(events(),['pw_open'])
let switches=0
t.switchKids(()=>switches++)
assert.equal(last()[1],'pw_kids_switch')
assert.equal(last()[2].course_id,undefined)
last()[2].event_callback()
t.choose(true)
t.start(game)
assert.equal(last()[2].transition,'first')
t.start({...game,level:32})
assert.equal(last()[2].transition,'up')
t.send('pw_end',{wrong_count:1})
t.start({...game,level:100000})
t.send('pw_end')
assert.equal(events().filter(e=>e==='pw_start').length,2)
t.start({...game,level:22})
t.send('pw_end')
assert.equal(events().filter(e=>e==='pw_end').length,1)
assert(!JSON.stringify(window.dataLayer).includes('private'))
delete window.dataLayer
for(const language of ['JPこども','EN-kids','KO-kids']){
 const kid=telemetry(language)
 kid.choose(true)
 kid.start(game)
 kid.send('pw_end')
}
assert.equal(window.dataLayer,undefined)
assert.equal(scripts.length,1)
const adult=telemetry('EN')
assert.equal(window.dataLayer[0][2].analytics_storage,'granted')
adult.choose(false)
assert.equal(last()[2].analytics_storage,'denied')
assert.equal(storage.size,1)
adult.switchKids(()=>switches++)
await new Promise(resolve=>setTimeout(resolve,420))
assert.equal(switches,2)
Object.defineProperty(navigator,'onLine',{value:false})
delete window.dataLayer
telemetry('JP').start(game)
assert.equal(window.dataLayer,undefined)
