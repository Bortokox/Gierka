// The practice yard, behind the village: straw dummies that never fall, to try weapons, combos, dashes and callings.
// Nothing is saved, nothing can kill you, and nothing counts towards the Chronicle.
'use strict';
let practice=false,pracLog=[];
function startPractice(){
  daily=false;practice=true;dailyKey=today();player=newPlayer();level=1;kills=0;runLog=[];pendingCurse=null;hunt=0;
  player.name=tr('A villager','Wieśniak');player.diff='hero';applyCalling();STATS.forEach(k=>player.stats[k]+=3);recalc();player.hp=player.d.maxHp;player.mana=player.d.maxMana;player.fortune=player.d.fortuneMax;
  fernLevel=-1;sheepLevel=-1;seasonKind=null;ghostRec=null;ghostLevel=-1;
  startLevel();spawnQueue=[];pending=[];npc=null;secret=null;offer.merchant=false;curse=null;pracLog=[];
  // an open yard: no pillars, so no dummy stands inside one
  obstacles=[];buildGrid();updateFlow();
  enemies=[[W/2-220,H/2-90],[W/2+220,H/2-90],[W/2,H/2+170]].map(([x,y])=>{const e=makeEnemy('grunt',x,y);e.dummy=true;e.hp=e.maxHp=99999;e.speed=0;e.dmg=0;return e});
  banner={text:tr('The practice yard','Plac ćwiczeń'),sub:tr('Straw dummies that never fall. Try your weapons, combos and dashes. Esc to leave','Słomiane kukły, które nigdy nie padają. Wypróbuj broń, kombo i zrywy. Esc, by wyjść'),t:3.5};
  setState('play');
}
const leavePractice=()=>{practice=false;openVillage()};
// Called every frame while in the yard.
function practiceTick(){
  if(!practice)return;const p=player;p.inv=Math.max(p.inv,1);p.hp=p.d.maxHp;
  for(const e of enemies)if(e.dummy){e.hp=e.maxHp;e.x+=(e.hx??(e.hx=e.x))-e.x;e.y+=(e.hy??(e.hy=e.y))-e.y;e.kvx=e.kvy=0;e.fireCd=99;e.phase=null}
  const now=performance.now();pracLog=pracLog.filter(x=>now-x[0]<5000);
}
function practiceHit(dmg){if(practice)pracLog.push([performance.now(),dmg])}
function drawPractice(){
  if(!practice||state!=='play')return;const dps=Math.round(pracLog.reduce((s,x)=>s+x[1],0)/5);
  ctx.save();ctx.fillStyle='#000a';ctx.fillRect(W/2-150,H-118,300,26);ctx.textAlign='center';ctx.font='600 14px Inter,system-ui,sans-serif';ctx.fillStyle='#ffd45e';
  ctx.fillText(tr(`Damage per second (last 5 s): ${dps}`,`Obrażenia na sekundę (ostatnie 5 s): ${dps}`),W/2,H-100);ctx.restore();
}
