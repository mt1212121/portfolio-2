/* MT Portfolio — service worker (v6.00 BETA)
   شبكة أولًا للصفحة و data.json (حتى ما تعلق على نسخة قديمة)، وكاش أولًا للصور والخطوط. */
const V='mt2-studio-v4';
const SHELL=['/','/index.html','/data.json','/manifest.webmanifest','/images/og-cover.png','/studio.css?v=4','/mt-cobalt.webp','/admin.html'].map(path=>'.'+path);
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c=>Promise.allSettled(SHELL.map(u=>c.add(new Request(u,{cache:'reload'}))))).catch(()=>{}));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("mt2-studio-")&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==location.origin)return;
  const isDoc=req.mode==='navigate'||/\.html?$/.test(url.pathname)||url.pathname==='/'||/\/(data\.json|studio\.css)$/.test(url.pathname);
  if(isDoc){
    e.respondWith((async()=>{
      try{
        const fresh=await fetch(req,{cache:'reload'});
        const c=await caches.open(V);c.put(req,fresh.clone()).catch(()=>{});
        return fresh;
      }catch(err){
        const hit=await caches.match(req);
        return hit||new Response('{"offline":true}',{headers:{'Content-Type':'application/json'}});
      }
    })());
    return;
  }
  e.respondWith((async()=>{
    const hit=await caches.match(req);
    if(hit)return hit;
    try{
      const fresh=await fetch(req);
      if(fresh&&fresh.ok){const c=await caches.open(V);c.put(req,fresh.clone()).catch(()=>{})}
      return fresh;
    }catch(err){return hit||Response.error()}
  })());
});
