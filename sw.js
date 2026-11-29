/* Pola Nihongo offline support: page from network first (so updates arrive), everything else from cache first. */
const CACHE="pola-v10";
const SHELL=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const url=new URL(r.url);
  const isPage=r.mode==="navigate"||(url.origin===location.origin&&url.pathname.endsWith(".html"));
  if(isPage){e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(CACHE).then(ca=>ca.put("index.html",c));return res}).catch(()=>caches.match("index.html")));return}
  const cacheable=url.origin===location.origin||url.hostname==="fonts.googleapis.com"||url.hostname==="fonts.gstatic.com";
  if(!cacheable)return;
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==="opaque"){const c=res.clone();caches.open(CACHE).then(ca=>ca.put(r,c))}return res})));
});
