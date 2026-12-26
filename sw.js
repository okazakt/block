const version='v1.29.3'
const prefix='word-drop-'+self.registration.scope+'-'
const key=prefix+version
const assets=['./','index.html','app.mjs','engine.mjs','analytics.mjs','progress.mjs','words.json','senior.json','conflicts.json','senses.json','SOURCES.txt','style.css','sky.png','logo.png','192.png','512.png','manifest.webmanifest']
self.skipWaiting()
self.oninstall=e=>e.waitUntil((async()=>{
 const cache=await caches.open(key)
 await cache.addAll(assets.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))
 for(const path of ['./','index.html']){
  const html=await (await cache.match(path)).text()
  if(!html.includes('id="version">'+version+'<'))throw Error('Incomplete release')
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
  e.respondWith(caches.open(key).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))
}
