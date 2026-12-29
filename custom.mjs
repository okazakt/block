import {buildCourse} from './courses.mjs'

const key='pairwords:custom:v1'
export const isCustom=id=>Number(id)>=100000
export const customSense=(id,pair)=>'custom/'+id+'/'+JSON.stringify(pair)
export function customDeck(course){
 const deck=buildCourse(course.id,[course.rows],{}, {avoid:Object.create(null),specific:{}})
 for(const face of deck)for(const tile of face)tile.sense='custom/'+course.id+'/'+tile.sense
 return deck
}
export function library(){
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(Array.isArray(saved?.items))return saved
 }catch{}
 return {items:[],visible:false,next:100000}
}
const clean=s=>s.trim().normalize('NFC')
const invalid=s=>!s||/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069\ufffd]/u.test(s)||!s.replace(/[\s\p{Cf}]/gu,'')
function parseLine(line,sep){
 const fields=[]
 let value='',quoted=false,end=false
 for(let i=0;i<line.length;i++){
  const c=line[i]
  if(quoted){
   if(c!=='"')value+=c
   else if(line[i+1]==='"'){value+='"';i++}
   else{quoted=false;end=true}
  }else if(c===sep){fields.push(clean(value));value='';end=false}
  else if(end){if(c.trim())return []}
  else if(c==='"'){if(value.trim())return [];quoted=true;value=''}
  else value+=c
 }
 return quoted?[]:[...fields,clean(value)]
}
export function parsePairs(text){
 const rows=[],seen=[new Set(),new Set()]
 let sep
 for(const [index,line] of text.replace(/^\uFEFF/,'').split(/\r\n?|\n/).entries()){
  if(!line.trim())continue
  sep??=line.includes('\t')?'\t':','
  const fields=parseLine(line,sep)
  if(fields.length===2&&!rows.length&&['left,right','front,back','question,answer','表,裏','問題,答え'].includes(fields.join(',').toLowerCase()))continue
  function fail(code){throw Object.assign(new Error(code),{line:index+1})}
  if(fields.length!==2||fields.some(invalid))fail('columns')
  if(fields.some(s=>Array.from(s).length>20))fail('length')
  fields.forEach((s,i)=>{
   if(seen[i].has(s))fail('duplicate')
   seen[i].add(s)
  })
  rows.push(fields)
  if(rows.length>1000)fail('size')
 }
 if(rows.length<10)throw new Error('size')
 return rows
}
export function customManager({state,popup,settings,refresh,en,ko}){
 const t=(ja,english,korean)=>ko?korean:en?english:ja
 const name=t('カスタム','Custom','맞춤')
 const title=t('カスタム教材','Custom courses','맞춤 학습 자료')
 const guide=t('作り方・AIへの依頼文','Guide & AI prompt','만드는 법과 AI 요청문')
 const add=t('＋ 教材を追加','＋ Add course','＋ 자료 추가')
 const replace=t('差し替え','Replace','교체')
 const remove=t('削除','Delete','삭제')
 const error={
  columns:t('空欄のない2列にしてください。','Use two nonempty columns.','빈칸 없이 두 열을 입력하세요.'),
  duplicate:t('同じ列に重複があります。','Duplicate in the same column.','같은 열에 중복이 있어요.'),
  length:t('1マス20文字以内です。','Max 20 characters per cell.','한 칸에 20자까지 입력하세요.'),
  size:t('10〜1,000組、1MB以内です。','Use 10–1,000 pairs, up to 1 MB.','10~1,000쌍, 최대 1MB입니다.'),
  title:t('重複しないタイトルを20文字以内で入力してください。','Enter a unique title, up to 20 characters.','다른 제목과 겹치지 않게 20자 이내로 입력하세요.')
 }
 function save(next){
  try{
   if(JSON.stringify({...state, ...library()})!==JSON.stringify(state)){
    alert(t('別の画面で教材が更新されました。再読み込みしてください。','Courses changed elsewhere. Reload before editing.','다른 창에서 변경됐어요. 새로고침하세요.'))
    return false
   }
   localStorage.setItem(key,JSON.stringify(next))
  }
  catch{alert(t('保存できません。空き容量を確認してください。','Check your storage space.','저장 공간을 확인해 주세요.'));return false}
  Object.assign(state,next)
  refresh()
  return true
 }
 function button(label,action){
  const b=document.createElement('button')
  b.textContent=label;b.onclick=action
  return b
 }
 function manage(){
  popup(title,'<div class="custom" id="customList"></div>',{'戻る':settings})
  const list=document.getElementById('customList')
  const label=document.createElement('label'),toggle=document.createElement('input')
  toggle.type='checkbox';toggle.checked=state.visible;toggle.disabled=!state.items.length
  toggle.onchange=()=>{if(!save({...state,visible:toggle.checked}))toggle.checked=state.visible}
  label.append(toggle,t('学習範囲に表示','Show in Courses','학습 범위에 표시'))
  list.append(label,button(add,()=>edit()),button(guide,help))
  const note=document.createElement('small')
  note.textContent=t('初回登録で表示されます。教材はこのブラウザ内で全言語共通です。学習履歴のバックアップには含まれないため、元ファイルを保管してください。','Shown after your first import. Courses are shared across languages in this browser. Keep your files. History backups exclude courses.','첫 등록 후 표시됩니다. 이 브라우저에서 모든 언어가 공유해요. 학습 기록 백업에는 자료가 포함되지 않으니 원본을 보관하세요.')
  list.append(note)
  for(const item of state.items){
   const section=document.createElement('article'),heading=document.createElement('strong')
   heading.textContent=item.title+' · '+item.rows.length+t('組',' pairs','쌍')
   section.append(heading,button(replace,()=>edit(item)),button(remove,()=>{
    const msg=t('教材を削除しますか？ 過去の学習記録は残ります。','Delete course? Past study records remain.','자료를 삭제할까요? 이전 학습 기록은 남아요.')
    if(!confirm(item.title+'\n'+msg))return
    const items=state.items.filter(x=>x!==item)
    if(save({...state,items,visible:items.length>0&&state.visible}))manage()
   }))
   list.append(section)
  }
 }
 function help(){
  popup(guide,'<div class="custom" id="customHelp"></div>',{'戻る':manage})
  const box=document.getElementById('customHelp')
  const info=document.createElement('p')
  info.textContent=t('① 下の文の【テーマ】を書き換えてAIに送ります。例：英語と日本語で旅行の単語。② ファイルを保存し、誤訳や重複を確認します。③「教材を追加」でタイトルとファイルを指定します。表計算ソフトでも作れます。','1. Replace [topic] with a subject and language pair. 2. Ask your AI, save the file and check the answers. 3. Add a course with a title and the file. Spreadsheets work too.','① [주제]를 원하는 주제와 언어로 바꿔 AI에 보내세요. ② 파일을 저장하고 오류를 확인하세요. ③ 자료 추가에서 제목과 파일을 선택하세요. 스프레드시트로 만들어도 돼요.')
  const draft=document.createElement('textarea')
  draft.rows=7;draft.setAttribute('aria-label',guide)
  draft.value=t('【テーマ】について、単語合わせゲーム用の正確なペアを40組作り、UTF-8のTSVファイル（pairs.tsv）でダウンロードできるようにしてください。1行1組、左と右をタブで区切った2列。見出し・番号・説明は不要。各欄は20文字以内で短く。同じ列の重複、類義語など複数の正解が成立するペアを避けてください。ファイルを作れない場合はTSVだけをコードブロックで出力してください。','Make 40 accurate matching pairs for [topic]. Return a downloadable UTF-8 pairs.tsv file, or just a TSV code block. Two tab-separated columns, one pair per line, no header, numbering or notes. Max 20 characters per cell. Avoid duplicates in either column and ambiguous matches.','[주제]에 관한 정확한 짝 40개를 UTF-8 pairs.tsv 파일로 내려받게 해 주세요. 파일을 만들 수 없으면 TSV 코드 블록만 주세요. 한 줄에 한 쌍, 탭으로 구분한 두 열, 제목이나 번호, 설명 제외. 한 칸은 20자 이내로 하고 각 열의 중복과 정답이 여러 개인 표현을 피하세요.')
  const copy=button(t('依頼文をコピー','Copy prompt','요청문 복사'),async()=>{
   try{await navigator.clipboard.writeText(draft.value);copy.textContent=t('コピーしました','Copied','복사 완료')}
   catch{draft.focus();draft.select();copy.textContent=t('選択した文をコピーしてください','Copy selected text','선택한 글을 복사하세요')}
  })
  const sample=document.createElement('pre')
  sample.textContent='CSV\napple,りんご\ndog,いぬ\ncat,ねこ\n…'
  const example=document.createElement('a')
  example.download='pairwords-example.csv'
  const csv='left,right\napple,りんご\ndog,いぬ\ncat,ねこ\nmoon,つき\nsun,たいよう\nstar,ほし\nwater,みず\nbook,ほん\nhand,て\nsnow,ゆき'
  example.href='data:text/csv;charset=utf-8,'+encodeURIComponent('\uFEFF'+csv)
  example.textContent=t('サンプルCSV（10組）を保存','Download sample CSV (10 pairs)','예시 CSV 저장 (10쌍)')
  box.append(info,draft,copy,sample,example)
 }
 function edit(item){
  const id=item?.id??state.next
  let rows=null,token=0
  const submit=t('保存','Save','저장')
  popup(item?replace:add,'<div class="custom" id="customEdit"></div>',{[submit]:commit,'戻る':manage})
  const box=document.getElementById('customEdit')
  const titleInput=document.createElement('input'),file=document.createElement('input')
  titleInput.type='text';titleInput.placeholder=t('教材のタイトル','Course title','자료 제목')
  titleInput.setAttribute('aria-label',titleInput.placeholder)
  titleInput.value=item?.title??''
  file.type='file';file.accept='.csv,.tsv,.txt'
  const preview=document.createElement('pre'),status=document.createElement('div')
  status.setAttribute('role','status')
  const rules=document.createElement('small')
  rules.textContent='UTF-8 · CSV / TSV · '+error.size+' '+error.length+' '+t('各列の重複不可。貼り付けもできます。','No repeats per column. You can also paste.','각 열의 중복은 안 돼요. 붙여넣기도 가능해요.')
  file.setAttribute('aria-label',t('教材ファイル','Course file','학습 파일'))
  const paste=document.createElement('textarea')
  paste.rows=3;paste.placeholder='apple,りんご\ndog,いぬ\n…'
  paste.setAttribute('aria-label','CSV / TSV')
  const saveButton=box.parentElement.nextElementSibling.firstChild
  saveButton.disabled=true
  box.append(titleInput,rules,file,paste,status,preview)
  function parse(text){
   rows=null;preview.textContent='';saveButton.disabled=true
   try{
    if(new Blob([text]).size>1000000)throw new Error('size')
    rows=parsePairs(text)
    status.textContent=rows.length+t('組',' pairs','쌍')+(item?t(' · 同じペアの進捗は残ります',' · Unchanged pairs keep progress',' · 같은 짝의 진도는 유지됩니다'):'')
    preview.textContent=rows.slice(0,5).map(pair=>pair.join(' ↔ ')).join('\n')
    saveButton.disabled=false
   }catch(e){status.textContent=(e.line?'#'+e.line+' ':'')+(error[e.message]??error.columns)}
  }
  paste.oninput=()=>{token++;file.value='';parse(paste.value)}
  file.onchange=async()=>{
   const f=file.files[0],n=++token
   paste.value='';saveButton.disabled=true;rows=null;preview.textContent=''
   if(!f)return
   if(f.size>1000000){status.textContent=error.size;return}
   try{const text=await f.text();if(n===token)parse(text)}
   catch{if(n===token)status.textContent=error.columns}
  }
  function commit(){
   if(!rows)return
   const title=clean(titleInput.value)
   if(invalid(title)||Array.from(title).length>20||state.items.some(x=>x.id!==id&&x.title===title)){
    status.textContent=error.title;titleInput.focus();return
   }
   if(item&&!confirm(item.title+' → '+title+'\n'+t('教材を差し替えますか？','Replace this course?','자료를 교체할까요?')))return
   const entry={id,title,rows}
   const items=item?state.items.map(x=>x===item?entry:x):[...state.items,entry]
   if(save({items,next:state.next+(item?0:1),visible:!state.items.length||state.visible}))manage()
  }
 }
 return {name,title,manage}
}
