// Danger you can feel: a heartbeat and red screen edges when your health is low, a warning sting when a boss
// is wounded and becomes enraged, and short vibrations on phones that allow it (Android; iPhones do not).
'use strict';
let heartT=0,heartP=.9,dangerA=0;
function buzz(pattern){try{if(SET.vibe&&touch.on&&navigator.vibrate)navigator.vibrate(pattern)}catch(e){}}
function dangerTick(dt){
  const p=player,f=Math.max(0,p.hp)/p.d.maxHp,low=f<.3&&p.hp>0;
  dangerA+=((low?1:0)-dangerA)*Math.min(1,dt*4);
  if(!low){heartT=0;return}
  heartT-=dt;if(heartT<=0){heartT=heartP=f<.15?.6:.9;Sfx.play('heart');buzz([25,90,25])}
}
// A boss below half health: a sting, a flash, and it fights harder (Marzanna has her own second phase).
function bossWounded(e){
  e.wounded=true;Sfx.play('sting');screenFlash('255,60,60',.25);shake=Math.max(shake,8);buzz(60);
  if(e.type!=='marzanna'){e.speed*=1.2;addText(e.x,e.y-e.r-30,tr('ENRAGED','WŚCIEKŁY'),'#ff5a5a',18)}
}
function bossTick(){for(const e of enemies)if(isBoss(e)&&!e.dead&&!e.wounded&&e.hp<e.maxHp*.5)bossWounded(e)}
// Red edges that beat with the heart. Drawn over the room, under the HUD.
function drawDanger(){
  if(dangerA<.02)return;const beat=clamp((heartT-(heartP-.3))/.3,0,1),a=dangerA*(.28+.3*beat);
  const g=mainCtx.createRadialGradient(W/2,H/2,H*.32,W/2,H/2,H*.78);g.addColorStop(0,'rgba(160,0,0,0)');g.addColorStop(1,`rgba(170,10,10,${a.toFixed(3)})`);
  mainCtx.fillStyle=g;mainCtx.fillRect(0,0,W,H);
}
