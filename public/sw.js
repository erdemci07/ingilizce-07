/* English app only: push notifications, no caching of private data. */
self.addEventListener('install', event => { event.waitUntil(self.skipWaiting()); });
self.addEventListener('activate', event => { event.waitUntil(self.clients.claim()); });
self.addEventListener('push', event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch { /* use fallback */ }
  const title = typeof payload.notification?.title === 'string' ? payload.notification.title : 'İngilizce Koçum';
  const body = typeof payload.notification?.body === 'string' ? payload.notification.body : 'Bugünkü çalışmana göz at.';
  event.waitUntil(self.registration.showNotification(title, {
    body, icon:'/icon-192.png', badge:'/icon-192.png', tag:payload.data?.kind === 'test' ? 'english-test' : 'english-daily', data:{url:'/'},
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const existing = windows.find(client => new URL(client.url).origin === self.location.origin);
    if (existing) return existing.focus();
    return self.clients.openWindow('/');
  })());
});

// Only the public application shell belongs in Cache Storage.
const shell='english-shell-v2';
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(shell);
 const response=await fetch('/',{cache:'reload'});
 if(!response.ok)throw Error('shell');
 const html=await response.clone().text();
 const assets=[...html.matchAll(/(?:src|href)="(\/assets\/[\w.-]+\.(?:js|css))"/g)].map(m=>m[1]);
 await cache.addAll(assets);
 await cache.put('/',response);
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==location.origin||url.search)return;
 if(url.pathname==='/'&&req.mode==='navigate'){
 event.respondWith((async()=>{
 const cache=await caches.open(shell);
 try{
 const res=await fetch(req);
 if(!res.ok)throw Error('offline');
 const html=await res.clone().text();
 const assets=[...html.matchAll(/(?:src|href)="(\/assets\/[\w.-]+\.(?:js|css))"/g)].map(m=>m[1]);
 const missing=[];
 for(const path of assets)if(!await cache.match(path))missing.push(path);
 await cache.addAll(missing);
 await cache.put('/',res.clone());
 return res;
 }catch{return await cache.match('/')||Response.error()}
 })());
 }else if(/^\/assets\/[\w.-]+\.(?:js|css)$/.test(url.pathname)){
 event.respondWith(caches.open(shell).then(async c=>await c.match(url.pathname,{ignoreVary:true})||fetch(req)));
 }
});
