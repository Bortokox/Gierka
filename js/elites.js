// Elite enemies. From level 8, some of a room's enemies climb up as elites: twice the health, a crown, a coloured
// aura and one trait that changes how you must fight them. They often drop a potion.
'use strict';
const ELITES={
  swift:{name:'Swift',c:'#c8f7ff',desc:'moves much faster'},
  armored:{name:'Armored',c:'#d8dce8',desc:'takes half damage from the bow and magic; the sword, axe, spear and class spells crack it'},
  splitting:{name:'Splitting',c:'#7af0c8',desc:'bursts into three wisps when it dies'},
  frost:{name:'Frost-touched',c:'#9fe8ff',desc:'chills and slows you while you stand close'},
  vengeful:{name:'Vengeful',c:'#ff7a6b',desc:'fires a ring of bolts when it dies'}
};
if(PL)for(const[k,name,desc]of[['swift','Chyży','porusza się dużo szybciej'],['armored','Opancerzony','otrzymuje połowę obrażeń od łuku i magii; miecz, topór, włócznia i czary klas kruszą jego pancerz'],
  ['splitting','Dzielący się','po śmierci rozpada się na trzy ogniki'],['frost','Mroźny','mrozi i spowalnia cię, gdy stoisz blisko'],['vengeful','Mściwy','po śmierci wystrzeliwuje krąg pocisków']])Object.assign(ELITES[k],{name,desc});
const ELITE_IDS=Object.keys(ELITES),ELITE_TYPES=new Set(['grunt','archer','brute','upior','hatch']);
const ELITE_FROM=8,FROST_R=70;
const eliteChance=()=>levelBoss||level<ELITE_FROM?0:Math.min(.25,.05+.012*(level-ELITE_FROM))*(D().elite||1);
// Called for every enemy a wave spawns. Returns the enemy, made elite or not.
function maybeElite(e){
  if(!ELITE_TYPES.has(e.type)||enemies.filter(x=>x.elite&&!x.dead).length>=3||rng()>=eliteChance())return e;
  const k=ELITE_IDS[randi(0,ELITE_IDS.length-1)],t=ELITES[k];
  e.elite=k;e.maxHp=e.hp=Math.round(e.maxHp*2.2);e.r=Math.round(e.r*1.12);e.dmg*=1.15;e.kb=Math.min(.9,(e.kb||0)+.2);
  if(k==='swift')e.speed*=1.45;
  addText(e.x,e.y-e.r-34,t.name.toUpperCase(),t.c,13);
  const seen=!!lsGet('gierka_elites');if(!seen)lsSet('gierka_elites','1');
  if(!seen)banner={text:tr('An elite','Elita'),sub:tr(`Elites have a crown, twice the health and one trait. This one is ${t.name}: it ${t.desc}`,`Elity mają koronę, podwójne zdrowie i jedną cechę. Ten jest ${t.name}: ${t.desc}`),t:3.4,keep:true};
  bookSee('elite');
  return e;
}
// Frost-touched elites chill you while you are close.
function updateElites(dt){
  const p=player;for(const e of enemies)if(e.elite==='frost'&&!e.dead&&Math.hypot(p.x-e.x,p.y-e.y)<e.r+FROST_R+p.r)p.chillT=Math.max(p.chillT,.3);
}
// Armored elites shrug off half of every hit that is not from a melee weapon or a class spell.
const eliteArmor=(e,src)=>e.elite==='armored'&&!isMelee(src)&&!spellHitting?.5:1;
function eliteDeath(e){
  if(!e.elite)return;const t=ELITES[e.elite];
  if(e.elite==='splitting')for(let i=0;i<3;i++){const a=i*TAU/3;pending.push({x:clamp(e.x+Math.cos(a)*24,WALL+12,W-WALL-12),y:clamp(e.y+Math.sin(a)*24,WALL+12,H-WALL-12),type:'swarm',t:.2,max:.2})}
  if(e.elite==='vengeful'){shotRing(e,10,190,e.dmg*.5,t.c,0,6);Sfx.play('boom')}
  if(curse!=='noheal'&&!saltRoom()&&rng()<.3)pickups.push({x:e.x,y:e.y,type:'hp',t:12});
  burst(e.x,e.y,t.c,24,240,4);
}
function drawElite(e){
  if(!e.elite)return;const t=ELITES[e.elite],now=performance.now(),rgb=hexRgb(t.c),pulse=.5+.5*Math.sin(now/180+e.seed);
  pixGlow(ctx,e.x,e.y,e.r+30,rgb,.4+.15*pulse,4,3);
  pixRing(e.x,e.y+e.r*.8,e.r+8,3,PX,`rgba(${rgb},${.7+.3*pulse})`,2.5);
  if(e.elite==='frost')pixRing(e.x,e.y+e.r*.5,e.r+FROST_R,2,4,`rgba(${rgb},${.3+.15*pulse})`);
}
// The crown and the trait's name, above the health bar. Drawn with the HUD-level text so it stays sharp.
function drawEliteTag(e){
  if(!e.elite||e.dead)return;const t=ELITES[e.elite],name=t.name.toUpperCase();
  ctx.font='700 9px Silkscreen,monospace';ctx.textAlign='left';const w=ctx.measureText(name).width,x0=Math.round(e.x-(w+14)/2),cy=Math.round(e.y-e.r-34);
  ctx.fillStyle='#000a';ctx.fillRect(x0-3,cy-3,w+20,13);
  ctx.fillStyle='#ffd45e';ctx.fillRect(x0,cy+4,10,3);ctx.fillRect(x0,cy,2,4);ctx.fillRect(x0+4,cy-1,2,5);ctx.fillRect(x0+8,cy,2,4);
  ctx.fillStyle=t.c;ctx.fillText(name,x0+14,cy+7);
}
function hexRgb(h){const n=parseInt(h.slice(1),16);return`${n>>16&255},${n>>8&255},${n&255}`}
