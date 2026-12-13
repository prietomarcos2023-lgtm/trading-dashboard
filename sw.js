/* Mareblu offline shell v6; does not access journal localStorage. */
const CACHE='mareblu-pwa-shell-v6-batcave';
const SHELL=['./','./index.html','./styles.css','./script.js','./pwa.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mareblu-pwa-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url),scope=new URL(self.registration.scope);
 if(req.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 const allowed=SHELL.some(path=>new URL(path,scope).pathname===url.pathname);
 if(!allowed&&req.mode!=='navigate')return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{const response=await fetch(req,{cache:'no-cache'});if(response.ok&&response.type==='basic'){try{await cache.put(req,response.clone());}catch(e){console.warn('Mareblu: caché no actualizado',e);}}return response;}
  catch(e){return await cache.match(req)||(req.mode==='navigate'?await cache.match(new URL('./index.html',scope).href):null)||Response.error();}
 })());
});
