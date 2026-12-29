const entry='d262535b902eb4b0b6.bin',prefix='invite-'+self.registration.scope+'-',name=prefix+entry;
self.oninstall=e=>e.waitUntil(caches.open(name).then(c=>c.addAll([new Request('./',{cache:'reload'}),entry])));
self.onactivate=e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)))).then(()=>clients.claim()));
self.onfetch=e=>{
 const url=e.request.url;
 if(e.request.method!=='GET'||!url.startsWith(self.registration.scope))return;
 const path=url.slice(self.registration.scope.length).split(/[?#]/)[0];
 if(!path||path==='index.html'){
  e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error();return r}).catch(()=>caches.open(name).then(c=>c.match('./'))));return;
 }
 if(!/^[a-f0-9]{18}\.bin$/.test(path))return;
 e.respondWith((async()=>{
  let c;try{c=await caches.open(name);const hit=await c.match(e.request);if(hit)return hit}catch{}
  const res=await fetch(e.request);if(res.ok&&c)try{await c.put(e.request,res.clone())}catch{}
  return res
 })());
};