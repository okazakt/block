const key='word-drop-'+self.registration.scope+'-v1'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','index.html','app.mjs','engine.mjs','words.json','style.css','sky.png','logo.png','192.png','512.png','manifest.webmanifest'])))
self.onfetch=e=>{
 if(e.request.method==='GET')e.respondWith(caches.open(key).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))
}
