// Offline support. The game is fetched from the network first, so updates arrive at once; when there is no
// connection, the last copy saved here is used instead. Every file the game needs is saved on the first visit.
'use strict';
const CACHE='nawias-gate-v12';
// Keep in step with index.html (a test checks this).
const FILES=['./','index.html','css/style.css','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png',
  'js/core.js','js/lang.js','js/data.js','js/audio.js','js/state.js','js/progression.js','js/level.js','js/keys.js','js/input.js','js/screens.js','js/combat.js','js/enemies.js','js/deadly.js','js/traps.js',
  'js/npcs.js','js/folklore.js','js/legends.js','js/update.js','js/sprites.js','js/render.js','js/look.js','js/realms.js','js/elites.js','js/danger.js','js/chronicle.js','js/story.js','js/meta.js','js/callings.js','js/spells.js','js/daily.js','js/feel.js','js/news.js','js/seasons.js','js/savecode.js','js/practice.js',
  'js/touch.js','js/full.js','js/tutorial.js','js/summary.js','js/main.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const url=new URL(r.url),mine=url.origin===location.origin,font=/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);if(!mine&&!font)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy))}return res})
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))));
});
