const C='tolle-lege-v5';
const SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('tolle-lege-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Abre primeiro o que esta guardado no aparelho (funciona sem internet) e atualiza em segundo plano.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const nav=e.request.mode==='navigate';const key=nav?'./':e.request;
 e.respondWith(caches.open(C).then(async c=>{
  const hit=await c.match(key,{ignoreSearch:true});
  const net=fetch(nav?'./':e.request.url,{cache:'no-cache'}).then(r=>{if(r&&r.ok)c.put(key,r.clone());return r}).catch(()=>null);
  if(hit){e.waitUntil(net);return hit}
  const r=await net;return r||(await c.match('./'))||Response.error();
 }))});
