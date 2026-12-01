
const release="math-lab-offline-5035cebfc590ea94";
const home=new URL("./",self.registration.scope);
const resources=["./","./manifest.webmanifest","./icon-192.png","./icon-512.png"]
  .map(asset=>new URL(asset,home).href);
self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(release);
    await cache.add(new Request(home.href,{cache:"reload"}));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key.startsWith("math-lab-offline-") && key!==release).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(request.method!=="GET"||url.origin!==home.origin)return;
  const target=request.mode==="navigate" && (url.pathname===home.pathname || url.pathname===home.pathname+"index.html")
    ? home.href : url.href;
  if(!resources.includes(target))return;
  event.respondWith(caches.open(release).then(async cache=>await cache.match(target)||fetch(request)));
});
