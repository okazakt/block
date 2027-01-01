// History and practice share the analysis database so imports are all-or-nothing.
const words=['history','practice']
const stores=[...words,'seen','totals']
function write(db,names,fn){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(names,'readwrite')
  tx.oncomplete=resolve
  tx.onabort=()=>reject(tx.error||new Error('保存できませんでした'))
  try{fn(tx)}catch(error){tx.abort();reject(error)}
 })
}
function snapshot(db,names){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(names,'readonly'),result={}
  tx.onabort=()=>reject(tx.error)
  tx.oncomplete=()=>resolve(result)
  for(const name of names){
   const store=tx.objectStore(name)
   const keys=store.getAllKeys(),values=store.getAll()
   values.onsuccess=()=>{result[name]=keys.result.map((key,i)=>[key,values.result[i]])}
  }
 })
}
export async function loadProgress(db,data){
 await write(db,[...words,'meta'],tx=>{
  const meta=tx.objectStore('meta'),check=meta.get('wordsLoaded')
  check.onsuccess=()=>{
   if(check.result)return
   for(const name of words){
    const store=tx.objectStore(name)
    for(const [key,value] of Object.entries(data[name]))store.put(value,key)
   }
   meta.put(true,'wordsLoaded')
  }
 })
 const rows=await snapshot(db,words)
 for(const name of words)data[name]=Object.fromEntries(rows[name])
}

export function progressWriter(db,data,warn){
 const dirty={history:new Set(),practice:new Set()}
 let pending=Promise.resolve(),inFlight=false
 function flush(){
  if(inFlight||!words.some(name=>dirty[name].size))return pending
  const changes=words.map(name=>{
   const ids=[...dirty[name]]
   dirty[name].clear()
   return [name,ids]
  })
  inFlight=true
  pending=write(db,words,tx=>{
   for(const [name,ids] of changes){
    const store=tx.objectStore(name)
    for(const id of ids)store.put(data[name][id],id)
   }
  }).then(()=>{
   inFlight=false
   warn(false)
   flush()
  },()=>{
   inFlight=false
   for(const [name,ids] of changes)for(const id of ids)dirty[name].add(id)
   warn(true)
  })
  return pending
 }
 return {
  mark(v,practice=false){
   dirty.history.add(v.lang+v.sense)
   if(practice)dirty.practice.add('0'+v.sense)
  },
  flush,
  async drain(){
   flush()
   while(inFlight)await pending
   if(words.some(name=>dirty[name].size))throw Error('未保存の記録があります')
  }
 }
}
async function digest(body){
 const bytes=new TextEncoder().encode(JSON.stringify(body))
 const hash=await crypto.subtle.digest('SHA-256',bytes)
 return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')
}
const format='word-drop-learning-v1'
export async function exportProgress(db){
 const body={format,created:new Date().toISOString(),records:await snapshot(db,stores)}
 return new Blob([JSON.stringify({...body,checksum:await digest(body)})],{type:'application/json'})
}
const validNumber=n=>Number.isFinite(n)&&n>=0
const validString=s=>typeof s==='string'&&s.length>0
function validRecord(name,key,value){
 if(!value)return false
 if(name==='history')return validString(key)&&/^[01]/.test(key)&&validString(value.label)&&validString(value.answers)&&['n','ng','ok','ms'].every(k=>validNumber(value[k]))
 if(name==='practice')return validString(key)&&key.startsWith('0')&&['quick','answered','hinted','ng','expired'].includes(value.result)&&validNumber(value.time)&&validNumber(value.run)
 if(!Array.isArray(key)||!validString(key[0]))return false
 if(name==='seen')return key.length===2&&validString(key[1])&&value===1
 return key.length===3&&['day','week','month'].includes(key[1])&&/^\d{4}-\d\d-\d\d$/.test(key[2])&&key[2]===value.date&&
  ['ms','games','sum','wrong','quick','answered','hinted','added'].every(k=>validNumber(value[k]))&&['promoted','demoted'].every(k=>value[k]==null||validNumber(value[k]))&&(value.timeout==null||validNumber(value.timeout))&&(value.maxCombo==null||validNumber(value.maxCombo))&&(value.high===null||validNumber(value.high))
}
export async function parseBackup(file){
 const {checksum,...body}=JSON.parse(await file.text())
 if(body.format!==format||!Number.isFinite(Date.parse(body.created))||checksum!==await digest(body))throw Error('invalid backup')
 for(const name of stores){
  const rows=body.records[name]
  if(!Array.isArray(rows))throw Error('missing store')
  const keys=new Set()
  for(const entry of rows){
   if(!Array.isArray(entry)||entry.length!==2||!validRecord(name,...entry))throw Error('invalid record')
   const id=JSON.stringify(entry[0])
   if(keys.has(id))throw Error('duplicate key')
   keys.add(id)
  }
 }
 return body
}
export async function restoreProgress(db,data,records){
 const history=Object.fromEntries(records.history),practice=Object.fromEntries(records.practice)
 await write(db,stores,tx=>{
  for(const name of stores){
   const store=tx.objectStore(name)
   store.clear()
   for(const [key,value] of records[name])store.add(value,key)
  }
 })
 data.history=history
 data.practice=practice
}
