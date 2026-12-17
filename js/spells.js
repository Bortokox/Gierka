// Class spells: three for each class, cast with Q, E and R (or 1 2 3), paid with mana and then on cooldown.
// Magic makes every spell stronger; each one also grows with the class weapon. The first is ready from the start,
// the second opens on level 3 and the third after the boss of level 10 (all three in the practice yard).
'use strict';
const SPELLS={
  flame:{name:'Flame Blade',c:'#ff9a3c',mana:25,cd:10,desc:'For 6 seconds your sword burns: 30% more damage plus Magic fire, and every swing sets enemies on fire'},
  charge:{name:'Thunder Charge',c:'#ffe066',mana:30,cd:8,desc:'Rush forward through enemies, striking each one with lightning (on burning enemies: Overload)'},
  ward:{name:'Ward of Perun',c:'#9fe8ff',mana:35,cd:20,desc:'Lightning strikes all around you, and a ward blocks the next 2 blows'},
  frost:{name:'Frost Volley',c:'#9fe8ff',mana:20,cd:6,desc:'Seven frost arrows in a fan, slowing everything they hit'},
  wisp:{name:'Wisp Trap',c:'#b6f5a0',mana:25,cd:10,desc:'A wisp flies to your aim and bursts, rooting and shocking every enemy around it (with Frost Volley: Shatter)'},
  hawk:{name:'Hawk Eye',c:'#ffd45e',mana:30,cd:16,desc:'For 6 seconds arrows go through 2 more enemies, deal 20% more damage plus Magic damage, and leave the string faster'},
  whirl:{name:'Whirlwind',c:'#e0a060',mana:20,cd:5,desc:'Spin with the axe, striking everything around you and throwing it back. Stunned enemies take 50% more'},
  rage:{name:'Blood Rage',c:'#ff5a5a',mana:25,cd:15,desc:'For 6 seconds: 40% more damage plus Magic damage, 40% more attack speed, 30% less damage taken, and axe hits heal you'},
  slam:{name:'Earth Slam',c:'#c8a070',mana:40,cd:14,desc:'Strike the ground: a shockwave that hurts and stuns everything nearby and shatters enemy shots'},
  thrust:{name:'Lightning Thrust',c:'#c8d8ff',mana:20,cd:5,desc:'A bolt runs far along your spear, through every enemy in line'},
  vault:{name:'Vault',c:'#9df5ff',mana:15,cd:6,desc:'Vault back, away from danger, leaving a burst of lightning behind'},
  wall:{name:'Spear Wall',c:'#d0c0ff',mana:35,cd:18,desc:'For 5 seconds a ring of spears guards you: it wounds and pushes back enemies and stops their shots. Shocked enemies take double'}
};
if(PL)for(const[k,name,desc]of[
  ['flame','Płonące ostrze','Przez 6 sekund twój miecz płonie: 30% więcej obrażeń i magiczny ogień, a każde cięcie podpala wrogów'],
  ['charge','Szarża gromu','Pędzisz naprzód przez wrogów i rażysz każdego z nich piorunem (na płonących: Przeciążenie)'],
  ['ward','Tarcza Peruna','Pioruny biją wokół ciebie, a tarcza blokuje 2 następne ciosy'],
  ['frost','Mroźna salwa','Siedem mroźnych strzał w wachlarzu, które spowalniają wszystko, co trafią'],
  ['wisp','Pułapka ognika','Ognik leci tam, gdzie celujesz, i wybucha, unieruchamiając i rażąc prądem wszystkich wrogów wokół (z Mroźną salwą: Roztrzaskanie)'],
  ['hawk','Sokole oko','Przez 6 sekund strzały przebijają 2 wrogów więcej, zadają o 20% więcej obrażeń i dodatkowe obrażenia magiczne, i szybciej schodzą z cięciwy'],
  ['whirl','Wir','Obracasz się z toporem, trafiasz wszystko wokół i odrzucasz to. Ogłuszeni wrogowie otrzymują o 50% więcej'],
  ['rage','Krwawy szał','Przez 6 sekund: 40% więcej obrażeń i dodatkowe obrażenia magiczne, 40% większa szybkość ataku, o 30% mniej otrzymanych obrażeń, a ciosy toporem cię leczą'],
  ['slam','Uderzenie ziemi','Uderzasz w ziemię: fala, która rani i ogłusza wszystko w pobliżu i rozbija pociski wrogów'],
  ['thrust','Piorunowe pchnięcie','Piorun biegnie daleko wzdłuż włóczni, przez każdego wroga na linii'],
  ['vault','Odskok','Odskakujesz w tył, z dala od niebezpieczeństwa, zostawiając za sobą wybuch pioruna'],
  ['wall','Ściana włóczni','Przez 5 sekund krąg włóczni cię strzeże: rani i odpycha wrogów i zatrzymuje ich pociski. Porażeni prądem otrzymują podwójnie']])Object.assign(SPELLS[k],{name,desc});
// The level at which each of the three spells opens.
const SPELL_AT=[1,3,11];
// Upgrade cards can raise a spell up to rank 3: each rank adds 25% damage and takes 10% off the cooldown.
const SPELL_RANKS=3,ROMAN=['I','II','III','IV'];
const rankOf=id=>{const ks=spellsOf(),i=ks?ks.indexOf(id):-1;return i>=0&&player.srank?player.srank[i]||0:0};
let castingId=null;
// Spells hit twice as hard as an arcane blast for each point of Magic, and Magic shortens every cooldown (at most to 40%).
const spellPow=(id=castingId)=>player.d.spellDmg*2*(1+.25*(id?rankOf(id):0));
const spellCd=(s,i)=>s.cd/Math.min(2.5,1+player.stats.mag*.03)*Math.pow(.9,(player.srank&&player.srank[i])||0);
// Each spell has its own sound.
const SPELL_SND={flame:'flame',charge:'thunder',ward:'thunder',frost:'frost',wisp:'rune',hawk:'hawkcry',whirl:'whirl',rage:'rage',slam:'burst',thrust:'thunder',vault:'dash',wall:'wall'};
const spellsOf=()=>CALLS[CALL()].spells||null;
const spellOpen=i=>practice||level>=SPELL_AT[i];
const callDesc=k=>CALLS[k].desc+(CALLS[k].spells?tr(' · Spells: ',' · Czary: ')+CALLS[k].spells.map(id=>SPELLS[id].name).join(', '):'');
function initSpells(p){p.scd=[0,0,0];p.srank=p.srank||[0,0,0];p.sflash=[0,0,0];p.stolenSpell=-1;p.buff={flame:0,hawk:0,rage:0};p.wardN=0;p.wallT=0;p.wallTick=0;p.casts=p.casts||0;while(p.usage.length<5)p.usage.push(0)}
let wisps=[];
// Enemies within r of a point, and within w of the segment from (x,y) along angle a for len.
const foesNear=(x,y,r)=>enemies.filter(e=>!e.dead&&e.type!=='kiki'&&Math.hypot(e.x-x,e.y-y)<=r+e.r);
function foesOnLine(x,y,a,len,w){const ca=Math.cos(a),sa=Math.sin(a);
  return enemies.filter(e=>{if(e.dead||e.type==='kiki')return false;const dx=e.x-x,dy=e.y-y,t=dx*ca+dy*sa;return t>=-e.r&&t<=len+e.r&&Math.abs(dx*sa-dy*ca)<=w+e.r})}
// Spell damage counts as magic: it trains the Magic affinity.
// While a spell hits, spellHitting is set: spells crack armour, finish the undying and give no weapon mana.
let spellHitting=false;
const spellHit=(e,dmg,x,y,kb)=>{const dx=e.x-x,dy=e.y-y,d=Math.hypot(dx,dy)||1;spellHitting=true;try{return hit(e,dmg,dx/d*kb,dy/d*kb,2)}finally{spellHitting=false}};
// How far the hero can travel along a direction before a wall or an obstacle.
function travel(p,dx,dy,max){let tx=p.x,ty=p.y;for(let t=8;t<=max;t+=8){const x=p.x+dx*t,y=p.y+dy*t;if(x<WALL+p.r||x>W-WALL-p.r||y<WALL+p.r||y>H-WALL-p.r||inObstacle(x,y,p.r))break;tx=x;ty=y}return[tx,ty]}
const SPELL_FX={
  flame(p){p.buff.flame=6;burst(p.x,p.y,'#ff9a3c',24,200,4);},
  charge(p){const d=p.d,a=p.aim,ca=Math.cos(a),sa=Math.sin(a),[tx,ty]=travel(p,ca,sa,230),len=Math.hypot(tx-p.x,ty-p.y);
    for(const e of foesOnLine(p.x,p.y,a,len,30)){spellHit(e,d.swordDmg*.8+spellPow(),p.x,p.y,320);if(!e.dead){e.shockT=2;react(e)}}
    effects.push({type:'thrust',x:p.x,y:p.y,a,range:len,t:.3,max:.3,c:'255,230,110'});burst(p.x,p.y,'#ffe066',16,200,3);
    p.x=tx;p.y=ty;p.inv=Math.max(p.inv,.35);burst(p.x,p.y,'#ffe066',20,240,4);shake=Math.max(shake,6);Sfx.play('dash');Sfx.play('thud')},
  ward(p){const d=p.d;p.wardN=2;
    for(const e of foesNear(p.x,p.y,150)){effects.push({type:'bolt',x:e.x,y:e.y,t:.25,max:.25,seed:Math.random()*100});spellHit(e,spellPow()*1.2+d.swordDmg*.4,p.x,p.y,240);if(!e.dead)e.shockT=2}
    ring(p.x,p.y,150,['255,250,200','160,232,255','120,200,255']);burst(p.x,p.y,'#9fe8ff',30,260,4);shake=Math.max(shake,6);Sfx.last.boom=0;Sfx.play('boom')},
  frost(p){const d=p.d;for(let i=0;i<7;i++){const aa=p.aim+(i-3)*.12,c=Math.cos(aa),s=Math.sin(aa);
      projs.push({owner:'p',type:'arrow',src:1,frost:true,x:p.x+c*18,y:p.y+s*18,vx:c*620,vy:s*620,r:5,dmg:d.bowDmg*.8+spellPow()*.4,pierce:d.pierce,bounce:0,hitSet:new Set(),life:1.2})}
    burst(p.x,p.y,'#9fe8ff',16,180,3);Sfx.play('bow')},
  wisp(p){const a=p.aim,dist=clamp(Math.hypot(mouse.x-p.x,mouse.y-p.y),60,380);wisps.push({x:p.x,y:p.y,tx:p.x+Math.cos(a)*dist,ty:p.y+Math.sin(a)*dist,t:0})},
  hawk(p){p.buff.hawk=6;burst(p.x,p.y,'#ffd45e',24,200,4);ring(p.x,p.y,60,['255,250,220','255,212,94','192,138,42'])},
  whirl(p){const d=p.d;effects.push({type:'slash',x:p.x,y:p.y,a:p.aim,t:.25,max:.25,range:118,half:Math.PI,fire:p.buff.rage>0});
    // stunned enemies (Earth Slam) take half again as much
    for(const e of foesNear(p.x,p.y,118))spellHit(e,(d.axeDmg+spellPow()*.5)*(e.pinT>0?1.5:1),p.x,p.y,380);
    for(let k=0;k<18;k++){const a=k/18*TAU;particles.push({x:p.x+Math.cos(a)*40,y:p.y+Math.sin(a)*40,vx:-Math.sin(a)*260+Math.cos(a)*120,vy:Math.cos(a)*260+Math.sin(a)*120,life:.3,max:.3,c:'#e0a060',size:4})}
    for(const q of projs)if(q.owner==='e'&&Math.hypot(q.x-p.x,q.y-p.y)<118){q.dead=true;burst(q.x,q.y,'#ffe9a8',6,140,2)}
    shake=Math.max(shake,5);Sfx.play('swing3');Sfx.play('thud')},
  rage(p){p.buff.rage=6;burst(p.x,p.y,'#ff5a5a',28,220,4);},
  slam(p){const d=p.d;for(const e of foesNear(p.x,p.y,170)){spellHit(e,d.axeDmg*1.2+spellPow()*.8,p.x,p.y,300);if(!e.dead)e.pinT=Math.max(e.pinT||0,isBoss(e)?.5:1.6)}
    for(const q of projs)if(q.owner==='e'&&Math.hypot(q.x-p.x,q.y-p.y)<170){q.dead=true;burst(q.x,q.y,'#c8a070',4,120,2)}
    ring(p.x,p.y,170,['255,236,200','200,160,112','140,100,60']);effects.push({type:'crack',x:p.x,y:p.y,t:.8,max:.8,seed:Math.random()*100});burst(p.x,p.y,'#c8a070',40,300,5);shake=Math.max(shake,11);freeze(.07);Sfx.last.boom=0;Sfx.play('bigboom')},
  thrust(p){const d=p.d,a=p.aim,[tx,ty]=travel({x:p.x,y:p.y,r:2},Math.cos(a),Math.sin(a),360),len=Math.max(60,Math.hypot(tx-p.x,ty-p.y));
    for(const e of foesOnLine(p.x,p.y,a,len,20)){spellHit(e,d.spearDmg*1.2+spellPow()*.8,p.x,p.y,160);if(!e.dead){e.shockT=2;react(e)}}
    effects.push({type:'thrust',x:p.x,y:p.y,a,range:len,t:.3,max:.3,c:'200,216,255'});burst(tx,ty,'#c8d8ff',14,200,3);shake=Math.max(shake,4);Sfx.play('thud')},
  vault(p){const d=p.d,ox=p.x,oy=p.y,[tx,ty]=travel(p,-Math.cos(p.aim),-Math.sin(p.aim),170);
    for(const e of foesNear(ox,oy,85)){spellHit(e,spellPow()*.9+d.spearDmg*.4,ox,oy,260);if(!e.dead)e.shockT=2}
    ring(ox,oy,85,['235,250,255','157,245,255','100,180,255']);burst(ox,oy,'#9df5ff',20,200,3);
    p.x=tx;p.y=ty;p.inv=Math.max(p.inv,.5);burst(p.x,p.y,'#9df5ff',12,160,3);Sfx.play('dash')},
  wall(p){p.wallT=5;p.wallTick=0;burst(p.x,p.y,'#d0c0ff',24,200,4);}
};
function castSpell(i){
  const p=player,ks=spellsOf();if(!ks||state!=='play'||!ks[i])return;if(!p.scd)initSpells(p);
  const s=SPELLS[ks[i]];
  if(!spellOpen(i)){addText(p.x,p.y-30,tr('Opens at level ','Otwiera się na poziomie ')+SPELL_AT[i],'#aaa',13);Sfx.play('nomana');return}
  if(i===p.stolenSpell){addText(p.x,p.y-30,tr('The Kikimora has it!','Kikimora go ma!'),'#a8d890',13);return}
  if(p.scd[i]>0)return;
  if(p.mana<s.mana){addText(p.x,p.y-24,tr('Not enough mana','Za mało many'),'#7d9bff',13);Sfx.play('nomana');return}
  p.mana-=s.mana;p.scd[i]=spellCd(s,i);p.casts++;addText(p.x,p.y-38,s.name.toUpperCase()+(p.srank[i]?' '+ROMAN[p.srank[i]]:''),s.c,15);Sfx.play(SPELL_SND[ks[i]]||'cast');
  castingId=ks[i];try{SPELL_FX[ks[i]](p)}finally{castingId=null}
}
// Every frame: cooldowns, buffs, wisps in flight and the spear wall.
function spellTick(dt){
  const p=player;if(!p.scd)initSpells(p);
  if(!p.sflash)p.sflash=[0,0,0];
  // a spell coming back off cooldown chimes and flashes its slot
  for(let i=0;i<3;i++){const was=p.scd[i];p.scd[i]-=dt;p.sflash[i]-=dt;if(was>0&&p.scd[i]<=0&&spellOpen(i)&&!practice){p.sflash[i]=.5;Sfx.play('ready')}}for(const k in p.buff)p.buff[k]-=dt;
  if(p.buff.flame>0&&Math.random()<.5)particles.push({x:p.x+Math.cos(p.aim)*30+rand(-6,6),y:p.y-4+Math.sin(p.aim)*30+rand(-6,6),vx:0,vy:-40,life:.3,max:.3,c:'#ff9a3c',size:4});
  if(p.buff.rage>0&&Math.random()<.4)particles.push({x:p.x+rand(-10,10),y:p.y+rand(-12,8),vx:0,vy:-30,life:.35,max:.35,c:'#ff5a5a',size:3});
  for(const w of wisps){w.t+=dt;const dx=w.tx-w.x,dy=w.ty-w.y,l=Math.hypot(dx,dy),step=520*dt;
    if(l>step){w.x+=dx/l*step;w.y+=dy/l*step;if(Math.random()<.7)particles.push({x:w.x,y:w.y,vx:rand(-20,20),vy:rand(-20,20),life:.3,max:.3,c:'#b6f5a0',size:4})}
    else{w.done=true;const d=p.d;for(const e of foesNear(w.tx,w.ty,95)){spellHit(e,spellPow('wisp')*1.1+d.bowDmg*.5,w.tx,w.ty,60);if(!e.dead){e.pinT=Math.max(e.pinT||0,isBoss(e)?.5:2.2);e.kvx=e.kvy=0;e.shockT=2;react(e)}}
      ring(w.tx,w.ty,95,['230,255,220','182,245,160','100,200,110']);burst(w.tx,w.ty,'#b6f5a0',26,220,4);Sfx.last.boom=0;Sfx.play('boom')}}
  wisps=wisps.filter(w=>!w.done);
  if(p.wallT>0){p.wallT-=dt;p.wallTick-=dt;const R0=80;
    for(const q of projs)if(q.owner==='e'&&Math.hypot(q.x-p.x,q.y-p.y)<R0+q.r){q.dead=true;burst(q.x,q.y,'#d0c0ff',5,120,2)}
    if(p.wallTick<=0){p.wallTick=.4;const d=p.d;for(const e of foesNear(p.x,p.y,R0))spellHit(e,(d.spearDmg*.5+spellPow('wall')*.3)*(e.shockT>0?2:1),p.x,p.y,280)}}
}
// The spear wall turns around the hero; wisps glow on their way.
function drawSpells(){
  // the aim line while a touch spell button is dragged
  if(touch.spell&&state==='play'){const a=spellDragAng(touch.spell),p=player;if(a!=null){ctx.fillStyle='rgba(255,255,255,.7)';for(let d=30;d<=200;d+=20)ctx.fillRect(Math.round(p.x+Math.cos(a)*d)-2,Math.round(p.y+Math.sin(a)*d)-2,4,4)}}
  const p=player;if(!p.scd)return;
  if(p.wallT>0){const n=8,rot=performance.now()/600;for(let i=0;i<n;i++){const a=rot+i*TAU/n;ctx.save();ctx.translate(p.x+Math.cos(a)*62,p.y+Math.sin(a)*62);ctx.rotate(a);ctx.globalAlpha=Math.min(1,p.wallT*2);drawSpr(SPR.spear,0,0,2);ctx.restore()}ctx.globalAlpha=1}
  for(const w of wisps)pixGlow(ctx,w.x,w.y,10,'182,245,160',.8,2,3);
  if(p.wardN>0){ctx.strokeStyle='rgba(159,232,255,.55)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y-4,p.r+8+Math.sin(performance.now()/150)*2,0,TAU);ctx.stroke()}
}
