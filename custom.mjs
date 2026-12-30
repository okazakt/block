const key='pairwords:custom:v1'
export const isCustom=id=>Number(id)>=100000
export const customSense=(id,pair)=>'custom/'+id+'/'+JSON.stringify(pair.slice(0,2))
export function customDeck(course){
 // Index terms once. Expanding all pairwise conflicts would use quadratic
 // memory for large decks with many translations of the same word.
 const deck=[[],[]],terms=new Map(),reverse=new Map()
 function add(index,term,pair){
  if(!index.has(term))index.set(term,[])
  index.get(term).push(pair)
 }
 for(const row of course.rows){
  const labels=row.slice(0,2),excluded=new Set(row[2]?.split('|')||[])
  const sense=customSense(course.id,row)
  const pair=labels.map((label,lang)=>({label,lang,sense,level:course.id,solved:new Set()}))
  for(const term of new Set(labels))add(terms,term,pair)
  for(const term of excluded)add(reverse,term,pair)
  const groups=function*(){
   for(const term of labels){
    yield terms.get(term)
    if(reverse.has(term))yield reverse.get(term)
   }
   for(const term of excluded)if(terms.has(term))yield terms.get(term)
  }
  for(const tile of pair){
   tile.links=new Set([pair[1-tile.lang]])
   tile.ban={
    has(other){
     if(tile.sense===other.sense)return tile===other
     return other.terms.some(t=>labels.includes(t)||excluded.has(t))||labels.some(t=>other.excluded.has(t))
    },
    *[Symbol.iterator](){
     yield tile
     for(const group of groups())for(const other of group)if(other!==pair)yield* other
    }
   }
   tile.terms=labels;tile.excluded=excluded
   deck[tile.lang].push(tile)
  }
 }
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
 const rows=[],seen=new Set(),terms=new Set(),references=new Map()
 let sep
 for(const [index,line] of text.replace(/^\uFEFF/,'').split(/\r\n?|\n/).entries()){
  if(!line.trim())continue
  sep??=line.includes('\t')?'\t':','
  const fields=parseLine(line,sep)
  if([2,3].includes(fields.length)&&!rows.length&&['left,right','front,back','question,answer','表,裏','問題,答え'].includes(fields.slice(0,2).join(',').toLowerCase()))continue
  function fail(code){throw Object.assign(new Error(code),{line:index+1})}
  const pair=fields.slice(0,2)
  if(fields.length<2||fields.length>3||pair.some(invalid))fail('columns')
  const excluded=fields[2]?[...new Set(fields[2].split('|').map(clean))]:[]
  if(excluded.some(invalid))fail('columns')
  if([...pair,...excluded].some(s=>Array.from(s).length>20))fail('length')
  const id=JSON.stringify(pair)
  if(seen.has(id))fail('duplicate')
  seen.add(id)
  for(const word of pair)terms.add(word)
  for(const word of excluded)references.set(word,index+1)
  if(excluded.length)pair.push(excluded.join('|'))
  rows.push(pair)
  if(rows.length>8000)fail('size')
 }
 for(const [word,line] of references)if(!terms.has(word))throw Object.assign(new Error('unknown'),{line,word})
 if(rows.length<10)throw new Error('size')
 return rows
}
export function customManager({state,popup,settings,refresh,en,ko}){
 const t=(ja,english,korean)=>ko?korean:en?english:ja
 const name=t('カスタム','Custom','맞춤')
 const title=t('カスタム教材','Custom courses','맞춤 학습 자료')
 const guide=t('作り方・AIへの依頼文','Guide & AI prompt','만드는 법과 AI 요청문')
 const format=t(
  '表・裏が同じペアは登録できません。片側だけ同じなら自動で同時出現を防ぎます。表記の違う同音異義語や類義語は、3列目に相手の語を | で区切って指定。表・裏のどちらに一致しても、双方向で同時出現を防ぎます。',
  'Identical pairs are rejected. Pairs sharing a word cannot appear together. In column 3, list homophones or synonyms separated by |. An exact match on either side blocks both directions.',
  '같은 짝은 중복 등록할 수 없습니다. 단어가 겹치는 짝은 함께 나오지 않아요. 3열에 동음이의어나 유의어를 | 로 구분하세요. 앞뒤 어느 쪽과 일치해도 양방향으로 적용돼요.')
 const add=t('＋ 教材を追加','＋ Add course','＋ 자료 추가')
 const replace=t('差し替え','Replace','교체')
 const remove=t('削除','Delete','삭제')
 const error={
  columns:t('表・裏の2列と、任意の禁止語列を指定してください。','Use front, back and optionally excluded words.','앞면과 뒷면을 입력하세요. 제외 단어는 선택 사항입니다.'),
  duplicate:t('同じペアが重複しています。','Duplicate pair.','같은 짝이 중복되어 있어요.'),
  unknown:t('教材にない禁止語です。','Excluded word not found.','자료에 없는 제외 단어입니다.'),
  length:t('1語20文字以内です。','Max 20 characters per word.','단어당 최대 20자입니다.'),
  size:t('10〜8,000組、4MB以内です。','Use 10–8,000 pairs, up to 4 MB.','10~8,000쌍, 최대 4MB입니다.'),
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
   heading.textContent=item.title+' · '+item.rows.length.toLocaleString("en-US")+t('組',' pairs','쌍')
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
  draft.value=t(
   '【テーマ】の単語合わせ用に【希望組数】組（10〜8,000組）の正確なペアを作成してください。UTF-8のpairs.tsvをダウンロード形式で、難しければTSVだけをコードブロックで出力してください。見出し・番号・説明なしで1行1組。タブ区切りで表、裏、任意の同時出現禁止語。各語20文字以内。禁止語はIDではなく、教材にある語を正確に記載し、複数は | で区切ってください。混同しやすい同音異義語・類義語を指定してください。例：bigとlargeが別の行にある場合、bigの行の3列目にlargeを指定。',
   'Create [count] accurate pairs (10–8,000) for [topic]. Return a downloadable UTF-8 pairs.tsv or only a TSV code block. One pair per line, tab-separated front, back and optional exclusions. No header, numbers or notes. Max 20 characters per word. Specify confusing synonyms and homophones by exact words present in the file, never IDs. For example put large in column 3 of big if large is another entry.',
   '[주제]에 대한 정확한 짝 [개수]개(10~8,000쌍)를 UTF-8 pairs.tsv 파일 또는 TSV 코드 블록으로 만들어 주세요. 제목, 번호, 설명 없이 한 줄에 한 쌍씩 탭으로 앞면, 뒷면, 선택 사항인 제외 단어를 구분하세요. 각 단어는 20자 이내로 하세요. 혼동하기 쉬운 동음이의어와 유의어는 ID 대신 파일에 있는 단어 그대로 지정하세요. 예를 들어 large가 다른 행에 있다면 big의 3열에 large를 적으세요.')+' '+format
  const copy=button(t('依頼文をコピー','Copy prompt','요청문 복사'),async()=>{
   try{await navigator.clipboard.writeText(draft.value);copy.textContent=t('コピーしました','Copied','복사 완료')}
   catch{draft.focus();draft.select();copy.textContent=t('選択した文をコピーしてください','Copy selected text','선택한 글을 복사하세요')}
  })
  const sample=document.createElement('pre')
  sample.textContent='CSV\nbank,銀行\nbank,土手\nbig,大きい,large|巨大な\nlarge,大きな\nhuge,巨大な\n…'
  const example=document.createElement('a')
  example.download='pairwords-example.csv'
  const csv='left,right,exclude\nbank,銀行\nbank,土手\nbig,大きい,large|巨大な\nlarge,大きな\nhuge,巨大な\nstar,ほし\nwater,みず\nbook,ほん\nhand,て\nsnow,ゆき'
  example.href='data:text/csv;charset=utf-8,'+encodeURIComponent('\uFEFF'+csv)
  example.textContent=t('サンプルCSV（10組）を保存','Download sample CSV (10 pairs)','예시 CSV 저장 (10쌍)')
  const rules=document.createElement('small')
  rules.textContent=format
  box.append(info,rules,draft,copy,sample,example)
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
  rules.textContent='UTF-8 · CSV / TSV · '+error.size+' '+error.length+' '+format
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
    if(new Blob([text]).size>4000000)throw new Error('size')
    rows=parsePairs(text)
    status.textContent=rows.length.toLocaleString("en-US")+t('組',' pairs','쌍')+(item?t(' · 同じペアの進捗は残ります',' · Unchanged pairs keep progress',' · 같은 짝의 진도는 유지됩니다'):'')
    preview.textContent=rows.slice(0,5).map(([a,b,x])=>a+' ↔ '+b+(x?'  ⊘ '+x:'')).join('\n')
    saveButton.disabled=false
   }catch(e){status.textContent=(e.line?'#'+e.line+' ':'')+(error[e.message]??error.columns)+(e.word?" "+e.word:"")}
  }
  paste.oninput=()=>{token++;file.value='';parse(paste.value)}
  file.onchange=async()=>{
   const f=file.files[0],n=++token
   paste.value='';saveButton.disabled=true;rows=null;preview.textContent=''
   if(!f)return
   if(f.size>4000000){status.textContent=error.size;return}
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
