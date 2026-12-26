self.addEventListener("install",e=>{self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',e=>{});
self.addEventListener('push',e=>{
  let d={title:'화일 게시판',body:'새 글이 올라왔습니다.',silent:false,url:'./'};
  try{d={...d,...e.data.json()};}catch(_){}
  e.waitUntil((async()=>{
    try{
      const cache=await caches.open('board-badge');
      const prev=await cache.match('count');
      const n=(prev?parseInt(await prev.text())||0:0)+1;
      await cache.put('count',new Response(String(n)));
      if(self.navigator&&self.navigator.setAppBadge)await self.navigator.setAppBadge(n);
    }catch(_){}
    await self.registration.showNotification(d.title,{body:d.body,icon:'icon-192.png',badge:'icon-192.png',silent:!!d.silent,data:{url:d.url}});
  })());
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil((async()=>{
    try{const cache=await caches.open('board-badge');await cache.put('count',new Response('0'));if(self.navigator&&self.navigator.clearAppBadge)await self.navigator.clearAppBadge();}catch(_){}
    const url=new URL(e.notification.data?.url||'./',self.registration.scope).href;
    const wins=await clients.matchAll({type:'window',includeUncontrolled:true});
    for(const w of wins){if('focus'in w){await w.focus();if('navigate'in w)await w.navigate(url);return;}}
    await clients.openWindow(url);
  })());
});
