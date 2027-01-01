// Calendar dates use local time, including on days with a daylight-saving change.
const pad=n=>String(n).padStart(2,'0')
export function periodKey(date,unit){
 const d=new Date(date)
 if(unit==='week')d.setDate(d.getDate()-(d.getDay()+6)%7)
 if(unit==='month')d.setDate(1)
 return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())
}
export function series(rows,unit,now=new Date()){
 const byDate=new Map(rows.map(r=>[r.date,r]))
 const end=periodKey(now,unit)
 const start=new Date(end+'T12:00:00')
 const step=unit==='week'?7:1
 if(unit==='month')start.setMonth(start.getMonth()-5)
 else start.setDate(start.getDate()-5*step)
 if(rows.length&&rows[0].date<periodKey(start,unit))start.setTime(new Date(rows[0].date+'T12:00:00').getTime())
 const points=[]
 let total=0
 for(let date=periodKey(start,unit);date<=end;date=periodKey(start,unit)){
  const row=byDate.get(date)||{}
  total+=row.added||0
  const questions=(row.quick||0)+(row.answered||0)+(row.hinted||0)+(row.wrong||0)+(row.timeout||0)
  points.push({...row,date,total,questions,timeout:row.timeout??0,ms:Math.floor((row.ms||0)/60000)*60000,avg:row.games?row.sum/row.games:null})
  if(unit==='month')start.setMonth(start.getMonth()+1)
  else start.setDate(start.getDate()+step)
 }
 return points
}
const units=['day','week','month']
const counts=['ms','quick','answered','hinted','wrong','timeout','sum','games']
const empty=()=>({ms:0,quick:0,answered:0,hinted:0,wrong:0,timeout:0,sum:0,games:0,high:null,maxCombo:null,added:0})
const studyScope=level=>level>=100000?'custom':level>=600?'hangul':level>=500?'english':level>=400?'ja':level>=200?'ko':'en'
function scopes(mode,difficulty,level){
 const result=[]
 for(const m of ['*',mode])for(const d of ['*',difficulty])for(const l of [level>=200?studyScope(level):'*',level])result.push([m,d,l].join('/'))
 return result
}
function transaction(db,stores,work){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(stores,'readwrite')
  tx.oncomplete=()=>resolve()
  tx.onabort=()=>reject(tx.error)
  work(tx)
 })
}
// Write the first encounter and its three calendar rollups atomically.
// Reads need only one indexed series, irrespective of total attempts.
function commit(db,date,keys,delta,pairs,seed=false){
 return transaction(db,['seen','totals','meta'],tx=>{
  const seen=tx.objectStore('seen'),totals=tx.objectStore('totals')
  function apply(){
   for(const scope of keys){
    let pending=pairs.size,added=0
    function rollup(){
     for(const unit of units){
      const day=periodKey(date,unit),key=[scope,unit,day]
      const request=totals.get(key)
      request.onsuccess=()=>{
       const row=request.result||{...empty(),date:day}
       merge(row,delta)
       row.added+=added
       totals.put(row,key)
      }
     }
    }
    if(!pending)rollup()
    for(const sense of pairs){
     const key=[scope,sense],request=seen.getKey(key)
     request.onsuccess=()=>{
      if(request.result===undefined){seen.put(1,key);added++}
      if(!--pending)rollup()
     }
    }
   }
  }
  if(!seed)return apply()
  const meta=tx.objectStore('meta'),check=meta.get('initialized')
  check.onsuccess=()=>{
   if(check.result)return
   meta.put(true,'initialized')
   if(pairs.size)apply()
  }
 })
}
// v1.21.0–1 shared wildcard totals with both duel modes. Rebuild only the
// affected scopes from solo records, leaving their source rows untouched.
function soloOnly(db,legacy){
 return transaction(db,['seen','totals','meta'],tx=>{
  const meta=tx.objectStore('meta'),totals=tx.objectStore('totals'),seen=tx.objectStore('seen')
  const check=meta.get('soloOnly')
  check.onsuccess=()=>{
   if(check.result)return
   meta.put(true,'soloOnly')
   const affected=new Set()
   for(const mode of ['fixed','survival']){
    const keys=totals.getAllKeys(IDBKeyRange.bound([mode+'/'],[mode+'/\uffff']))
    keys.onsuccess=()=>{
     for(const [scope] of keys.result){
      const suffix=scope.slice(mode.length)
      if(affected.has(suffix))continue
      affected.add(suffix)
      rebuild(suffix)
     }
    }
   }
  }
  function rebuild(suffix){
   const target='*'+suffix
   const ids=new Set(target==='*/*/*'?legacy:[])
   const daily=new Map()
   let firstDuel='9999-12-31'
   const range=(scope,unit)=>IDBKeyRange.bound([scope,unit],[scope,unit,'9999-12-31'])
   for(const mode of ['fixed','survival']){
    const req=totals.getAllKeys(range(mode+suffix,'day'),1)
    req.onsuccess=()=>{if(req.result.length&&req.result[0][2]<firstDuel)firstDuel=req.result[0][2]}
   }
   for(const mode of ['0','5','10','endless']){
    const scope=mode+suffix
    const keys=seen.getAllKeys(IDBKeyRange.bound([scope],[scope,[]]))
    keys.onsuccess=()=>{for(const [,id] of keys.result)ids.add(id)}
    const req=totals.getAll(range(scope,'day'))
    req.onsuccess=()=>{
     for(const row of req.result){
      if(!daily.has(row.date))daily.set(row.date,empty())
      merge(daily.get(row.date),row)
     }
    }
   }
   const prior=totals.getAll(range(target,'day'))
   prior.onsuccess=()=>{
    let carried=0
    // The original store kept only membership, not a first date per pair.
    for(const row of prior.result){
     if(row.date>=firstDuel||!row.added)continue
     if(!daily.has(row.date))daily.set(row.date,empty())
     daily.get(row.date).added=row.added
     carried+=row.added
    }
    const today=periodKey(new Date(),'day')
    if(ids.size>carried){
     if(!daily.has(today))daily.set(today,empty())
     daily.get(today).added+=ids.size-carried
    }
    seen.delete(IDBKeyRange.bound([target],[target,[]]))
    for(const id of ids)seen.put(1,[target,id])
    for(const unit of units){
     totals.delete(range(target,unit))
     const rows=new Map()
     for(const [day,delta] of daily){
      const date=periodKey(new Date(day+'T12:00:00'),unit)
      if(!rows.has(date))rows.set(date,{...empty(),date})
      const row=rows.get(date)
      merge(row,delta)
      row.added+=delta.added
     }
     for(const row of rows.values())totals.put(row,[target,unit,row.date])
    }
   }
  }
 })
}
function merge(row,delta){
 for(const key of ['promoted','demoted'])if(delta[key]!=null)row[key]=(row[key]??0)+delta[key]
 for(const field of counts)row[field]=(row[field]??0)+(delta[field]??0)
 if(delta.maxCombo!=null)row.maxCombo=Math.max(row.maxCombo??0,delta.maxCombo)
 if(delta.games)row.high=Math.max(row.high??0,delta.high)
}
// Existing wildcard scopes already deduplicate all pre-Korean pairs.
// Korean prompts contain Hangul, so the two sets have disjoint pair IDs.
export function combineTargets(...sets){
 const dates=new Map()
 for(const rows of sets)for(const r of rows){
  if(!dates.has(r.date))dates.set(r.date,{...empty(),date:r.date})
  const row=dates.get(r.date)
  merge(row,r)
  row.added+=r.added||0
 }
 return [...dates.values()].sort((a,b)=>a.date.localeCompare(b.date))
}
export function analytics(history){
 const legacy=new Set(Object.entries(history).filter(([id,s])=>id.slice(1,2)==='['&&!s.legacy&&(s.ok||s.expired||s.ng)).map(([id])=>id.slice(1)))
 let db,error
 const opened=new Promise((resolve,reject)=>{
  const request=indexedDB.open('word-drop-analysis:'+location.pathname.replace(/index\.html$/,''),2)
  request.onupgradeneeded=()=>{for(const name of ['seen','totals','meta','history','practice'])if(!request.result.objectStoreNames.contains(name))request.result.createObjectStore(name)}
  request.onblocked=()=>reject(Error('blocked'))
  request.onsuccess=()=>{
   request.result.onversionchange=()=>request.result.close()
   resolve(request.result)
  }
  request.onerror=()=>reject(request.error)
 })
 let queue=opened.then(store=>{
  db=store
  return commit(db,new Date(),['*/*/*'],empty(),legacy,true).then(()=>soloOnly(db,legacy))
 }).catch(e=>{error=e})
 let keys,day,delta=empty(),pairs=new Set(),dirty=false
 function flush(){
  if(dirty){
   const args=[day,keys,delta,pairs]
   queue=queue.then(()=>{if(!error)return commit(db,...args)}).catch(e=>{error=e})
   dirty=false;delta=empty();pairs=new Set()
  }
  return queue
 }
 function touch(){
  const now=new Date()
  if(day&&day.toDateString()!==now.toDateString())flush()
  day=now;dirty=true
 }
 return {
  start(mode,...args){flush();keys=['0','5','10','endless'].includes(String(mode))?scopes(mode,...args):null},
  time(ms){if(!keys)return;touch();delta.ms+=ms;if(delta.ms>=10000)flush()},
  growth(direction){
   if(!keys)return
   touch()
   delta[direction]=(delta[direction]??0)+1
  },
  event(kind,...ids){if(!keys)return;touch();delta.promoted??=0;delta.demoted??=0;delta[kind]++;for(const id of ids)pairs.add(id);flush()},
  score(points,maxCombo){if(!keys)return;touch();delta.maxCombo=maxCombo;delta.games++;delta.sum+=points;delta.high=Math.max(delta.high??0,points);flush()},
  flush,
  async connection(){
   await flush()
   if(error)throw error
   return db
  },
  async read(unit,filters,target='all'){
   if(filters[2]==='*'&&(target==='all'||target==='koAll')){
    const sets=await Promise.all((target==='koAll'?['ja','english','hangul','custom']:['en','ko','custom']).map(t=>this.read(unit,filters,t)))
    return combineTargets(...sets)
   }
   if(filters[2]==='*'&&target!=='en')filters=[filters[0],filters[1],target]
   await flush()
   if(error)throw error
   const prefix=[filters.join('/'),unit]
   const range=IDBKeyRange.bound([...prefix,''],[...prefix,'9999-12-31'])
   return new Promise((resolve,reject)=>{
    const req=db.transaction('totals').objectStore('totals').getAll(range)
    req.onsuccess=()=>resolve(req.result)
    req.onerror=()=>reject(req.error)
   })
  }
 }
}

export const answerColors={quick:'#075d43',answered:'#19965a',hinted:'#d18b00',wrong:'#d52d50',timeout:'#8252b8',fresh:'#aab7cb'}
const metrics={
 promoted:['昇格','#138553'],demoted:['降格','#c53f55'],
 ms:['選択期間のプレイ時間','#1667be'],avg:['平均得点','#176ad1'],high:['最高得点','#ce4923'],maxCombo:['最高コンボ','#7940bc'],
 quick:['即答',answerColors.quick],answered:['通常正解',answerColors.answered],hinted:['ヒント後',answerColors.hinted],
 wrong:['誤答',answerColors.wrong],timeout:['時間切れ',answerColors.timeout],questions:['出題数','#944517'],total:['累計回答ペア','#214584']
}
const sets={growth:['promoted','demoted'],time:['ms'],score:['avg','high','maxCombo'],answers:['quick','answered','hinted','wrong','timeout','questions','total']}
const shortDate=(s,unit)=>unit==='month'?s.slice(2,7).replace('-','/') : +s.slice(5,7)+'/'+ +s.slice(8)
export const numberText=new Intl.NumberFormat('ja-JP',{maximumFractionDigits:1}).format
function format(key,n,ui){
 if(n==null&&(sets.score.includes(key)||sets.growth.includes(key)))return '—'
 if(key==='ms'){
  const minutes=Math.floor((n||0)/60000)
  return Math.floor(minutes/60)+':'+pad(minutes%60)
 }
 return numberText(n||0)+ui(['avg','high'].includes(key)?'点':key==='maxCombo'?' COMBO':key==='total'?'組':'回')
}
export function analysisView(modal,store,options,back,records={},ui=text=>text,en=false,target='all',ko=false){
 const get=id=>modal.querySelector('#'+id)
 const tabs=(id,items)=>'<div class="aTabs" id="'+id+'">'+Object.entries(items).map(([k,v],i)=>'<button data-id="'+k+'" aria-pressed="'+(!i)+'">'+v+'</button>').join('')+'</div>'
 modal.innerHTML='<div class="historyTop"><h2>学習分析</h2><button id="aBack">学習履歴へ</button><button id="aHome">タイトルへ</button></div>'+
 '<div id="analysis">'+tabs('period',{day:'日',week:'週',month:'月'})+
 '<div id="aFilters"></div><div id="aMenu" hidden></div>'+
 '<div id="aBests" aria-live="polite"></div>'+
 tabs('metric',{time:'プレイ時間',score:'得点',answers:'回答数',growth:'成長'})+
 '<div id="aHead"><strong id="aDate"></strong><button id="latest">最新へ ›</button></div>'+
 '<div id="aPlot"><div id="aAxis"></div><div id="aScroll" tabindex="0" aria-label="時系列グラフ。左右にスクロール"><div id="aTrack"></div></div><div id="comboAxis" hidden></div></div>'+
 '<small id="aInfo" role="status"></small><div id="aKeys"></div>'+
 '<div id="levelsNow" hidden></div><div id="aTotal" hidden><span>総プレイ時間（全期間）</span><strong></strong></div><div id="aNotes"><h3>集計の見方</h3>端末の現地時間で集計。週は月曜始まりです。ひとり用のみが対象です。得点と最高コンボはプレイ終了日に集計します。最高コンボは期間内の最長連続正解数です。記録がない期間は「—」で表示します。一時停止・案内中の時間は含みません。総プレイ時間は絞り込み条件に合う全期間の合計です。時間は集計後に秒を切り捨てて「時間：分」で表示します。<br>出題数 ＝ 即答 ＋ 通常正解 ＋ ヒント後 ＋ 誤答 ＋ 時間切れ。いずれも延べ回数です。誤答は選び間違い1回、時間切れはペアが石になるたびに1回と数えます。終了時に残っているだけのペアは数えません。累計回答ペアは正解・誤答・時間切れを経験した組数です。誤答時は選んだ両方の語を含みます。<br>対戦分の除外で初出日を特定できないペアは更新日の累計に含みます。以前の履歴で判別できるペアは、更新時に全条件合計の累計に引き継ぎます。日別の推移と絞り込みは分析機能の利用開始以降が対象です。</div></div>'
 if(ko){
  get('aTotal').firstChild.textContent='전체 플레이 시간'
  get('aNotes').innerHTML='<h3>통계 읽는 법</h3>혼자 한 게임만 집계합니다. 한 주는 월요일부터 시작해요. 점수와 콤보는 게임을 마친 날에 기록합니다. 쉬는 시간과 안내 시간은 제외합니다. 문제 수는 즉답, 일반 정답, 힌트 후 정답, 오답, 시간 초과의 합계입니다.'
  get('aScroll').setAttribute('aria-label','날짜별 그래프')
 }else if(en){
  get('aTotal').firstChild.textContent='All-time play time'
  get('aNotes').innerHTML='<h3>Reading your stats</h3>Solo only. Filters apply to all-time records. Weeks start on Monday. Scores and streaks count on the day you finish. Time excludes breaks and tips. Attempts include early, normal and hinted matches, mistakes and timeouts. Unmatched tiles left at the end do not count.'
  get('aScroll').setAttribute('aria-label','Scroll through dates')
 }
 get('aBack').onclick=back
 get("aHome").onclick=()=>modal.close()
 const growthText=ko?['성장','승급','강등']:en?['Growth','Level ups','Level drops']:['成長','昇格','降格']
 const prefKey='word-drop-view:'+location.pathname.replace(/index\.html$/,'')
 let prefs
 try{prefs=JSON.parse(localStorage.getItem(prefKey))}catch{}
 let unit=units.includes(prefs?.unit)?prefs.unit:'day'
 let group=Object.keys(sets).includes(prefs?.group)?prefs.group:'time'
 let rows=[],points=[],selected=0,version=0,raf=0
 for(const el of modal.querySelectorAll('.historyTop h2,.historyTop button,.aTabs button,#latest'))el.textContent=ui(el.textContent)
 get('metric').lastElementChild.textContent=growthText[0]
 function showBests(rows){
  get('aBests').innerHTML=['high','maxCombo'].map(key=>{
   let best=null
   for(const row of rows)if(row[key]!=null)best=Math.max(best??0,row[key])
   for(const [id,record] of Object.entries(records[key]||{})){
    const [mode,level,difficulty]=id.split('/')
    if(!['0','5','10','endless'].includes(mode))continue
    if(target==='all'?Number(level)<100000&&ko!==(Number(level)>=400):studyScope(Number(level))!==target)continue
    if([mode,difficulty,level].every((v,i)=>filters[i]==='*'||filters[i]===v)&&Number.isFinite(record?.score))best=Math.max(best??0,record.score)
   }
   return '<div>'+ui(key==='high'?'全期間の最高得点':'全期間の最高コンボ')+'<strong>'+format(key,best,ui)+'</strong></div>'
  }).join('')
 }
 const filters=options.map(([,values],i)=>{
  const saved=i===2&&target==='all'?'*':prefs?.filters?.[i]
  return values.some(([v])=>String(v)===saved)?saved:'*'
 })
 const enabled={growth:[...sets.growth],time:['ms'],score:[...sets.score],answers:sets.answers.slice(0,-1)}
 for(const [id,keys] of Object.entries(sets)){
  const saved=prefs?.enabled?.[id]
  const valid=keys.filter(k=>Array.isArray(saved)&&saved.includes(k))
  if(valid.length)enabled[id]=valid
 }
 function remember(){
  try{localStorage.setItem(prefKey,JSON.stringify({unit,group,filters,enabled}))}
  catch{get('aInfo').textContent=en?'Cannot save preferences.':'表示設定を保存できませんでした。端末の空き容量をご確認ください。'}
 }
 const scroller=get('aScroll'),track=get('aTrack'),menu=get('aMenu')
 const width=54,top=12,height=134
 let scale=1,comboScale=1,divisor=1,offset=0
 const x=i=>offset+i*width+27
 function buttons(id,fn){
  const parent=get(id)
  for(const button of parent.children)button.setAttribute('aria-pressed',button.dataset.id===(id==='period'?unit:group))
  for(const button of parent.children)button.onclick=()=>{
   for(const b of parent.children)b.setAttribute('aria-pressed',b===button)
   menu.hidden=true
   fn(button.dataset.id);remember()
  }
 }
 buttons('period',key=>{unit=key;load()})
 buttons('metric',key=>{group=key;draw()})
 for(const [i,[label,values]] of options.entries()){
  const button=document.createElement('button')
  button.textContent=values.find(([k])=>String(k)===filters[i])?.[1]??label;get('aFilters').append(button)
  button.onclick=()=>{
   if(!menu.hidden&&menu.dataset.idx===String(i)){menu.hidden=true;return}
   menu.dataset.idx=i;menu.hidden=false;menu.replaceChildren()
   for(const [k,text] of [['*',label],...values]){
    const item=document.createElement('button')
    item.textContent=text;item.setAttribute('aria-pressed',filters[i]===String(k))
    item.onclick=()=>{filters[i]=String(k);button.textContent=text;menu.hidden=true;remember();load()}
    menu.append(item)
   }
  }
 }
 function describe(){
  const p=points[selected]
  get('aDate').textContent=p.date.slice(0,unit==='month'?7:10).replaceAll('-','/')+(unit==='week'?(ko?' 주':en?' week':' の週'):'')+' ・ '+numberText(p.games||0)+(ko?'회':en?' games':'プレイ')
  get('aInfo').textContent=ko?(rows.length?'좌우로 밀고 날짜를 눌러 보세요':'해당하는 기록이 없어요'):en?(rows.length?'Swipe to browse · Tap a date to inspect':'No records for these filters'):!rows.length?'この条件の記録はまだありません':group==='time'?'左右にスクロール ・ 期間をタップして確認':'グラフをタップして確認 ・ 項目を選んで比較'
  if(group==='growth')get('aInfo').textContent=ko?'레벨 변경 횟수 · 기록 전은 —':en?'Level changes · — means no data':'レベルが変わった回数（記録なしは —）'
  for(const key of sets[group]){
   const b=get('key_'+key)
   b.setAttribute('aria-pressed',enabled[group].includes(key))
   b.lastChild.textContent=format(key,p[key],ui)
  }
 }
 function paint(){
  if(!track.isConnected||!points.length)return
  const start=Math.max(0,Math.floor((scroller.scrollLeft-offset)/width)-1)
  const end=Math.min(points.length,start+Math.ceil(scroller.clientWidth/width)+4)
  const left=Math.max(0,x(start)-27)

  let html='<rect x="'+(x(selected)-23)+'" y="0" rx="7" width="46" height="172" fill="#fff0a5"/>'
  for(let j=0;j<=4;j++)html+='<path d="M'+left+' '+(top+height*j/4)+'h'+(scroller.clientWidth+width*4)+'" stroke="#bacfea" stroke-dasharray="4 3"/>'
  for(let i=start;i<end;i++)html+='<text x="'+x(i)+'" y="165" text-anchor="middle" font-size="11" fill="#203964">'+shortDate(points[i].date,unit)+'</text>'
  for(const key of enabled[group]){
   let d='',dots='',move='M'
   for(let i=start;i<end;i++){
    const n=points[i][key]
    if(n==null&&(group==='score'||group==='growth')){move='M';continue}
    const v=top+height-height*(n||0)/(key==='maxCombo'?comboScale:divisor*scale)
    d+=move+x(i)+' '+v;move='L'
    dots+='<circle cx="'+x(i)+'" cy="'+v+'" r="'+(i===selected?4.6:3)+'" stroke="white" stroke-width="1"/>'
   }
   html+='<g fill="'+metrics[key][1]+'"><path d="'+d+'" stroke="'+metrics[key][1]+'" fill="none" stroke-width="2.6"/>'+dots+'</g>'
  }
  track.innerHTML='<svg style="position:absolute;left:'+left+'px" width="'+(scroller.clientWidth+width*4)+'" height="174" viewBox="'+left+' 0 '+(scroller.clientWidth+width*4)+' 174">'+html+'</svg>'
 }
 function axis(id,max,unit){
  const raw=Math.max(1,max/4),power=10**Math.floor(Math.log10(raw))
  const limit=Math.ceil(raw/power)*power*4
  get(id).style.width=Math.max(41,numberText(limit).length*8+8)+'px'
  get(id).innerHTML=Array.from({length:5},(_,j)=>'<span style="top:'+(top+height*j/4)+'px">'+numberText(limit*(4-j)/4)+'</span>').join('')+'<b>'+unit+'</b>'
  return limit
 }
 function chart(latest){
  const keys=enabled[group]
  let max=0,peak=0
  for(const p of points)for(const key of keys){
   if(key==='maxCombo')peak=Math.max(peak,p[key]||0)
   else max=Math.max(max,p[key]||0)
  }
  divisor=group==='time'?(max>=3600000?3600000:60000):1
  const unitText=group==='time'?({60000:'分',3600000:'時間'})[divisor]:group==='score'?'点':'回/組'
  get('aAxis').hidden=keys.length===1&&keys[0]==='maxCombo'
  get('comboAxis').hidden=!keys.includes('maxCombo')
  scale=axis('aAxis',max/divisor,ui(unitText))
  if(!get('comboAxis').hidden)comboScale=axis('comboAxis',peak,ui('連続'))
  offset=Math.max(0,scroller.clientWidth-points.length*width)
  track.style.width=offset+points.length*width+'px'
  if(latest){selected=points.length-1;scroller.scrollLeft=scroller.scrollWidth}
  describe();paint()
 }
 function draw(){
  if(!points.length||!track.isConnected)return
  const levels=get('levelsNow')
  levels.hidden=group!=='growth'
  if(!levels.hidden)records.distribution?.(levels,filters[2])
  get('aTotal').hidden=group!=='time'
  if(group==='time')get('aTotal').lastChild.textContent=format('ms',rows.reduce((sum,r)=>sum+r.ms,0),ui)
  get('aKeys').replaceChildren()
  for(const key of sets[group]){
   const b=document.createElement('button')
   b.id='key_'+key;b.style.setProperty('--series',metrics[key][1])
   b.innerHTML='<span>'+(key==='promoted'?growthText[1]:key==='demoted'?growthText[2]:ui(metrics[key][0]))+'</span><strong></strong>'
   if(group==='time')b.disabled=true
   b.onclick=()=>{
    const keys=enabled[group]
    if(!keys.includes(key))keys.push(key)
    else if(keys.length>1)keys.splice(keys.indexOf(key),1)
    chart(false);remember()
   }
   get('aKeys').append(b)
  }
  chart(true)
 }
 scroller.onscroll=()=>{
  cancelAnimationFrame(raf)
  raf=requestAnimationFrame(()=>{
   if(!track.isConnected||!points.length)return
   selected=Math.max(0,Math.min(points.length-1,Math.floor((scroller.scrollLeft+scroller.clientWidth-offset-27+1)/width)))
   describe();paint()
  })
 }
 scroller.onclick=e=>{
  if(!points.length)return
  selected=Math.max(0,Math.min(points.length-1,Math.floor((e.clientX-track.getBoundingClientRect().left-offset)/width)))
  describe();paint()
 }
 get('latest').onclick=()=>{if(points.length)chart(true)}
 async function load(){
  const id=++version
  showBests([])
  try{
   const result=await store.read(unit,[...filters],ko&&target==='all'?'koAll':target)
   if(id!==version||!track.isConnected)return
   rows=result;showBests(rows);points=series(rows,unit);draw()
  }catch{
   if(track.isConnected)get('aInfo').textContent=en?'Cannot load stats. Check storage.':'分析データを読み込めません。端末の空き容量と保存設定をご確認ください。'
  }
 }
 load()
}
