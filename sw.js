// حياتي — نسخة ٣: الشبكة أولًا دايمًا عشان أي تحديث يوصل فورًا،
// والكاش احتياطي بس لو مفيش نت.
const C='my-life-v3',F=['./','./index.html','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',e=>e.waitUntil(
 caches.open(C).then(c=>Promise.all(F.map(u=>
  fetch(u,{cache:'no-store'}).then(r=>{if(r.ok)return c.put(u,r)}).catch(()=>{})
 ))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(
 caches.keys()
  .then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x))))
  .then(()=>self.clients.claim())
  // إعادة تحميل أي صفحة مفتوحة مرة واحدة عشان النسخة الجديدة تظهر فورًا
  // من غير ما المستخدم يقفل ويفتح (الصفحة القديمة مفيهاش كود تحديث).
  .then(()=>self.clients.matchAll({type:'window'}))
  .then(list=>Promise.all(list.map(c=>{try{return c.navigate(c.url)}catch(err){return null}})))
));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 if(url.origin!==self.location.origin)return;
 e.respondWith(
  fetch(e.request.url,{cache:'no-store',credentials:'same-origin'})
   .then(r=>{
    if(r.ok){const copy=r.clone();
     caches.open(C).then(c=>c.put(e.request.mode==='navigate'?'./index.html':e.request,copy))}
    return r})
   .catch(()=>caches.match(e.request.mode==='navigate'?'./index.html':e.request)
    .then(r=>r||caches.match('./index.html')))
 )});
// دوس على الإشعار يفتح البرنامج
self.addEventListener('notificationclick',e=>{e.notification.close();
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
  for(const c of list){if('focus'in c)return c.focus()}
  return clients.openWindow('./index.html')}))});
