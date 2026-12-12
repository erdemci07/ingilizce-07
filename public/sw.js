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
