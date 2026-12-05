// Game loop and startup.
'use strict';
// ---------- loop ----------
let last=performance.now();
function frame(now){
  const rdt=Math.min(.05,(now-last)/1000),dt=rdt*SET.speed;last=now;
  if(state==='play'){if(hitStop>0)hitStop-=dt;else{update(dt);updateFx(dt)}}else if(state==='dead')updateFx(deathT>0?dt*.25:dt);
  Music.tick();feelTick(rdt);
  if(player)draw();else{ctx.fillStyle='#0d0e14';ctx.fillRect(0,0,W,H)}
  requestAnimationFrame(frame);
}
player=newPlayer();level=1;kills=0;startLevel();banner=null;setState('title');
requestAnimationFrame(frame);
// Offline support once the game is served from a web address (not when opened straight from disk).
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
