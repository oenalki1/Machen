const V='erledigen-5';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  if(e.request.mode==='navigate'){
    /* Seite: erst kurz online nach einer neuen Version schauen, sonst die gespeicherte nehmen */
    e.respondWith(Promise.race([
      fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put('index.html',c))}return r}),
      new Promise((_,rej)=>setTimeout(rej,2500))
    ]).catch(()=>caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});
