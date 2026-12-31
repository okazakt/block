// Display mode describes this window. A browser tab may coexist with an installed copy.
export function appWindow(nav,media){
 return nav.standalone===true||['standalone','minimal-ui','window-controls-overlay'].some(mode=>media('(display-mode: '+mode+')').matches)
}
export function platform(nav){
 const ua=nav.userAgent
 if(/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&nav.maxTouchPoints>1))return 'ios'
 return /Android/.test(ua)?'android':'desktop'
}

export function installGuide({modal,popup,settings,en,child,ko=false}){
 const os=platform(navigator),ios=os==='ios',desktop=os==='desktop'
 const embedded=/Instagram|FBAN|FBAV|Line\/|; wv\)|GSA\/|Twitter|TikTok/i.test(navigator.userAgent)
 const browser=ios?'Safari':desktop?'Chrome / Edge':'Chrome'
 const key='pairwords-install:'+location.pathname.replace(/index\.html$/,'')
 const running=()=>appWindow(navigator,matchMedia)
 const title=ko?(desktop?'PairWords 설치':'홈 화면에 추가'):en?(desktop?'Install PairWords':'Add to Home Screen'):child?(desktop?'アプリを いれる':'ホームがめんに ついか'):desktop?'アプリをインストール':'ホーム画面に追加'
 const steps=ko?(ios?['브라우저에서 공유를 누르세요. 필요하면 … 메뉴를 여세요.','홈 화면에 추가를 선택하세요.','웹 앱으로 열기가 있으면 켜고 추가를 누르세요.']:desktop?['주소창의 설치 아이콘을 찾으세요.','아이콘이나 브라우저 메뉴에서 설치를 선택하세요.','설치 후 앱 목록에서 실행하세요.']:['브라우저 메뉴(⋮)를 여세요.','홈 화면에 추가 또는 앱 설치를 선택하세요.','설치 또는 추가를 누르세요.']):en?(
  ios?['Tap Share in your browser. Check the … menu if needed.','Choose “Add to Home Screen”.','Turn on “Open as Web App” if shown, then tap Add.']:
  desktop?['Look for the install icon in the address bar.','Click the icon or choose Install from the browser menu.','Confirm Install, then launch PairWords from your apps.']:
  ['Open your browser’s menu (⋮).','Choose “Add to Home screen” or “Install app”.','Tap Install or Add to confirm.']
 ):ios?['ブラウザの「共有」をタップ。見当たらないときは「…」を開きます。','「ホーム画面に追加」を選びます。','「Webアプリとして開く」があればオンにして「追加」をタップ。']:
 desktop?['アドレスバーのインストールアイコンを探します。','アイコンをクリックするか、ブラウザのメニューから「インストール」を選びます。','「インストール」を押し、次回からアプリ一覧で起動します。']:
 ['ブラウザのメニュー「︙」をタップ。','「ホーム画面に追加」または「アプリをインストール」を選びます。','「インストール」または「追加」で完了です。']
 const share='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#1266ba" stroke-width="2" aria-hidden="true"><path d="M12 15V2m-5 5 5-5 5 5M7 10H4v12h16V10h-3"/></svg>'
 let request,installed=false
 function update(){
  const button=modal.querySelector('#installNow')
  if(button)button.hidden=!request||installed||running()
 }
 window.addEventListener('beforeinstallprompt',event=>{
  if(running())return
  event.preventDefault()
  request=event
  update()
 })
 window.addEventListener('appinstalled',()=>{
  installed=true
  request=null
  if(modal.querySelector('#installGuide'))modal.close()
  modal.querySelector('#installSettings')?.remove()
 })
 function show(manual){
  const intro=ko?'홈 화면에서 바로 열고 더 넓게 플레이하세요.':en?'Launch PairWords from its icon for more room to play.':child?'おうちのひとと いっしょに せっていしよう！':'アイコンからすぐに起動。ブラウザのバーが隠れて、盤面が広く見えます。'
  const note=ko?browser+'에서 다시 열어 보세요.':en?'Your browser may not support installation. Try opening this page in '+browser+'.':'お使いのブラウザでは追加できない場合があります。'+browser+'で開き直してお試しください。'
  const inApp=ko?'메뉴에서 브라우저로 열기를 선택하세요.':en?'Choose “Open in browser” from the app menu, or copy the link into your browser.':'アプリのメニューで「ブラウザで開く」を選ぶか、リンクをコピーしてブラウザで開いてください。'
  const storage=ko?'학습 기록이 따로 저장될 수 있어요. 먼저 설정에서 백업하세요.':en?'History may be separate. Back up your study data in Settings before switching.':'学習履歴が引き継がれない場合があります。プレイ済みの方は、先に設定から学習履歴をバックアップしてください。'
  const label=ko?(manual?'설정으로':'브라우저에서 계속'):manual?(en?'Back to Settings':child?'せっていに もどる':'設定に戻る'):(en?'Continue in browser':child?'このまま あそぶ':'ブラウザで続ける')
  popup(title,`<div id="installGuide">
   <div class="installIntro"><img src="192.png" alt="PairWords">${intro}</div>
   <button id="installNow" class="yellow" hidden>${ko?'PairWords 설치':en?'Install PairWords':'PairWordsをインストール'}</button>
   ${embedded?'<p class="browserHelp">'+inApp+'</p>':''}
   <ol>${steps.map((step,i)=>'<li>'+(ios&&!i?share:'')+step+'</li>').join('')}</ol>
   <details><summary>${ko?'항목이 없나요?':en?"Can’t find the option?":"項目が見つからないとき"}</summary>${note}</details>
   <p class="installNote">${storage}</p>
   <label><input type="checkbox" id="hideGuide">${ko?'다음부터 표시하지 않기':en?'Don’t show this at startup':child?'つぎから ひょうじしない':'次回から起動時に表示しない'}</label>
  </div>`,{[label]:manual?settings:()=>modal.close()})
  const hide=modal.querySelector('#hideGuide')
  hide.checked=localStorage.getItem(key)==='hide'
  hide.onchange=()=>{if(hide.checked)localStorage.setItem(key,'hide');else localStorage.removeItem(key)}
  modal.querySelector('#installNow').onclick=async()=>{
   const prompt=request
   if(!prompt)return
   request=null
   update()
   try{await prompt.prompt()}catch{/* Manual steps remain available. */}
  }
  update()
  modal.querySelector('.popupBody').scrollTop=0
 }
 return {
  start(){
   if(running()||installed||modal.open||window.top!==window||localStorage.getItem(key)==='hide'||sessionStorage.getItem(key))return
   sessionStorage.setItem(key,'seen')
   show(false)
  },
  addSettings(anchor){
   if(running()||installed)return
   const button=document.createElement('button')
   button.id='installSettings'
   button.textContent=title
   button.onclick=()=>show(true)
   anchor.after(button)
  }
 }
}
