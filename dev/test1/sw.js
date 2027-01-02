const version='TEST-11d4854'
const prefix='word-drop-'+self.registration.scope+'-'
const key=prefix+version
const assets=['./','index.html','app.mjs','environment.mjs','appearance.mjs','guide.css','guide-ja.html','guide-en.html','guide-ko.html','sound.mjs','sounds/A.wav','sounds/B.wav','sounds/C.wav','music.mjs','highlights.mjs','fireworks.mjs','growth.mjs','jelly.mjs','variation.mjs','telemetry.mjs','install.mjs','en.mjs','ko.mjs','custom.mjs','packs/KRPC.json','packs/NE.json','packs/NH.json','packs/NK.json','courses.mjs','kids.mjs','packs/readings.json','packs/K1.json','packs/K2.json','packs/counts.json','packs/progress.json','packs/KRH.json','packs/J1.json','engine.mjs','analytics.mjs','progress.mjs','conflicts.json','senses.json','SOURCES.txt','style.css','sky.png','logo.png','192.png','512.png','manifest.webmanifest']
self.skipWaiting()
self.oninstall=e=>e.waitUntil((async()=>{
 const cache=await caches.open(key)
 await cache.addAll(assets.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))
 for(const path of ['./','index.html']){
  const html=await (await cache.match(path)).text()
  const build=html.match(/data-build="([^"]+)"/)?.[1]??html.match(/id="version">([^<]+)/)?.[1]
  if(build!==version)throw Error('Incomplete release')
 }
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil((async()=>{
 const names=await caches.keys()
 const legacy=names.includes(prefix+'v4')
 await self.clients.claim()
 await Promise.all(names.filter(n=>n.startsWith(prefix)&&n!==key).map(n=>caches.delete(n)))
 // Pre-versioned pages have no controllerchange listener.
 for(const client of await self.clients.matchAll({type:'window'})){
  client.postMessage({wordDropVersion:version})
  if(legacy&&client.url.startsWith(self.registration.scope)&&client.visibilityState==='visible')
   client.navigate(client.url).catch(()=>{})
 }
})())
self.onmessage=e=>{
 if(e.data==='activate')e.waitUntil(self.skipWaiting())
 if(e.data==='version')e.source?.postMessage({wordDropVersion:version})
}
self.onfetch=e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
  e.respondWith((async()=>{
   const cache=await caches.open(key)
   const hit=await cache.match(e.request,{ignoreSearch:true})
   if(hit)return hit
   const response=await fetch(e.request)
   if(response.ok&&e.request.url.startsWith(self.registration.scope+'packs/')){
    try{await cache.put(e.request,response.clone())}catch{}
   }
   return response
  })())
}
