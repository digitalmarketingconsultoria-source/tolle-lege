const C='tolle-lege-v6';
const SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
// Os apps dividem o mesmo dominio: apagar so os caches do Tolle Lege.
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
// Notificacoes no celular: o aviso chega vazio e o texto vem da ponte.
function cfgLer(){return new Promise(res=>{try{const r=indexedDB.open('tlpush',1);r.onupgradeneeded=()=>r.result.createObjectStore('cfg');r.onsuccess=()=>{try{const q=r.result.transaction('cfg').objectStore('cfg').get('cfg');q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)}catch(x){res(null)}};r.onerror=()=>res(null)}catch(x){res(null)}})}
self.addEventListener('push',e=>{e.waitUntil((async()=>{
 let m={title:'Tolle Lege',body:'Toque para abrir a estante.',url:'./',tag:'tolle-lege'};
 try{const cfg=await cfgLer();if(cfg&&cfg.p&&cfg.k&&cfg.ep){const r=await fetch(cfg.p+'?k='+encodeURIComponent(cfg.k)+'&a=pushmsg&ep='+encodeURIComponent(cfg.ep),{redirect:'follow'});const j=await r.json();if(j&&j.title)m=j}}catch(x){}
 await self.registration.showNotification(m.title,{body:m.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:m.tag||'tolle-lege',data:{url:m.url||'./'}});
})())});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope).href;
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.startsWith(self.registration.scope)){return c.focus().then(w=>w&&w.navigate?w.navigate(url):w).catch(()=>clients.openWindow(url))}}return clients.openWindow(url)}))});
