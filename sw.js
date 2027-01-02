/* Bir Fazla: çevrimdışı önbellek. Oyun dosyalarında önce ağ denenir, böylece güncellemeler kendiliğinden gelir. */
const CACHE='bir-fazla';
const LOCAL=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const EXTERNAL=['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,500;1,500;0,800&display=swap'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(LOCAL);await Promise.allSettled(EXTERNAL.map(u=>c.add(u)))}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  const own=u.origin===location.origin,cdn=/^(cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com)$/.test(u.hostname);
  if(!own&&!cdn)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const net=()=>fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res});
    if(own){try{return await net()}catch(err){return (await c.match(r,{ignoreSearch:true}))||Response.error()}}
    return (await c.match(r,{ignoreVary:true}))||net();
  })());
});
