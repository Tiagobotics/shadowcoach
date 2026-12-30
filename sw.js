// A app abre sempre da cópia guardada no telemóvel, mesmo com rede lenta ou sem rede.
// Em cada versão nova, muda V aqui, VERSAO no index.html e os ?v= dos ficheiros. O telemóvel descarrega a nova em segundo plano.
const V='8',APP='shadowcoach-app-'+V,PESADOS='shadowcoach-pesados';
const F=['./','motor.js?v='+V,'manifest.webmanifest?v='+V,'icone.png','barlow400.woff2','barlow600.woff2','barlowc800.woff2'];
// o boneco e a voz nova: se faltarem no site, a app instala-se na mesma e tenta a rede quando precisar
const OPC=['corpo.bin?v='+V,'voz2.mp3?v='+V];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(APP);await Promise.all(F.map(async f=>{const r=await fetch(f,f==='./'?{cache:'reload'}:{});if(!r.ok)throw Error(f);await c.put(f,r)}));
  await Promise.all(OPC.map(async f=>{try{const r=await fetch(f);if(r.ok)await c.put(f,r)}catch(e){}}));
  // a voz que já estava guardada pela versão 3 é a mesma: aproveita-a
  const a=await caches.match('voz.mp3',{cacheName:'shadowcoach-1'}).catch(()=>null);if(a){const p=await caches.open(PESADOS);if(!await p.match('voz.mp3'))await p.put('voz.mp3',a)}
  await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('shadowcoach-')&&k!==APP&&k!==PESADOS)await caches.delete(k);
  await self.clients.claim();for(const c of await self.clients.matchAll({type:'window'}))c.postMessage({versao:V})})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const casa=e.request.mode==='navigate'&&/\/(index\.html)?$/.test(u.pathname);
  e.respondWith((async()=>{const c=await caches.open(APP),m=await c.match(casa?'./':e.request);return m||fetch(e.request)})())});
