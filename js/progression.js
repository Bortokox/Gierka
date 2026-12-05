// Secrets, fusions, stat-shaped hero looks and weapon affinity.
'use strict';
function makeSecret(kind){
  const s={kind,need:2+Math.floor(level/3),hits:0,open:false,hintT:0,fade:1};
  if(kind==='str'){const left=rng()<.5;s.x=left?WALL:W-WALL;s.y=rand(WALL+90,H-WALL-90);s.side=left?1:-1}
  else if(kind==='dex'){const top=rng()<.5;let x=rand(WALL+60,W-WALL-60);for(let i=0;i<20&&top&&Math.abs(x-W/2)<170;i++)x=rand(WALL+60,W-WALL-60);if(top&&Math.abs(x-W/2)<170)x=WALL+80;s.x=x;s.y=top?WALL-4:H-WALL+4;s.side=top?1:-1}
  else if(kind==='mag'){const r=obstacles[randi(0,obstacles.length-1)];r.illusion=true;s.rect=r;s.x=r.x+r.w/2;s.y=r.y+r.h/2}
  else{for(let i=0;i<100;i++){const x=rand(WALL+50,W-WALL-50),y=rand(WALL+160,H-WALL-50);if(!inObstacle(x,y,30)&&Math.hypot(x-W/2,y-H/2)>120){s.x=x;s.y=y;break}}if(s.x==null){s.x=WALL+60;s.y=H-WALL-60}}
  return s;
}
// try to open the secret with its stat; returns false and shows a hint if the stat is too low
function trySecret(){
  const s=secret,p=player;if(!s||s.open)return;
  if(p.stats[s.kind]<s.need){if(s.hintT<=0){s.hintT=1.5;addText(s.x+(s.side||0)*(s.kind==='str'?50:0),s.y+(s.kind==='dex'?s.side*40:0),(PL?{str:'Pęknięta ściana trzyma',dex:'Runa cię ignoruje',mag:'Iluzja trwa',luk:'Coś tu błyszczy…'}:{str:'The cracked wall holds',dex:'The rune ignores you',mag:'The illusion holds',luk:'Something glints here…'})[s.kind]+tr(` (needs ${SI[s.kind].short} ${s.need})`,` (potrzeba ${SI[s.kind].short} ${s.need})`),SI[s.kind].c,13);Sfx.play('deflect')}return}
  if(s.kind==='str'&&++s.hits<3){burst(s.x+s.side*8,s.y,'#a4a4b8',12,160,3);shake=Math.max(shake,3);Sfx.play('crack');return}
  openSecret();
}
function openSecret(){
  const s=secret,p=player,k=s.kind;s.open=true;p.secrets++;Sfx.play('secret');shake=Math.max(shake,5);
  const rx=k==='str'?s.x+s.side*40:s.x,ry=k==='dex'?s.y+s.side*52:s.y;
  if(k==='mag'){obstacles=obstacles.filter(o=>o!==s.rect);buildGrid();updateFlow()}
  if(k==='str')Sfx.play('crack');
  burst(rx,ry,SI[k].c,40,240,4);burst(rx,ry,'#ffffff',14,160,3);
  if(rng()<.5){p.stats[k]++;recalc();banner={text:tr('Secret shrine','Ukryta kapliczka'),sub:tr(`A forgotten shrine grants +1 ${SI[k].name}`,`Zapomniana kapliczka daje +1 do ${SI[k].gen}`),t:2.4,keep:true};log(tr(`Found a hidden shrine: +1 ${SI[k].name}`,`Ukryta kapliczka: +1 do ${SI[k].gen}`))}
  else{banner={text:tr('Secret found','Sekret odkryty'),sub:tr('A hidden cache of treasure','Ukryta skrytka ze skarbem'),t:2.4,keep:true};if(relicPool().length)pickups.push({x:rx,y:ry,type:'relic',t:30});
    for(let i=0;i<2;i++)pickups.push({x:rx+rand(-20,20),y:ry+rand(-20,20),type:'coin',t:20});pickups.push({x:rx+rand(-20,20),y:ry+rand(-20,20),type:'hp',t:20});log(tr('Found a hidden treasure cache','Ukryta skrytka ze skarbem'))}
}
const setBanner=b=>{if(!(banner&&banner.keep&&banner.t>.4))banner=b};
// dual-stat fusions: when two stats are both 6+ and within 2 of each other, a hybrid ability awakens for the rest of the run
const FUSIONS=[{id:'spellsword',a:'str',b:'mag',name:'Spellsword',c:'#c08aff',desc:'Every third sword swing bursts with arcane force at the blade tip.'},
  {id:'rhythm',a:'str',b:'dex',name:"Warrior's Rhythm",c:'#ffb347',desc:'Switching between sword and bow makes each attack deal 30% more damage.'},
  {id:'brawler',a:'str',b:'luk',name:'Lucky Brawler',c:'#ff9a6a',desc:'Sword critical hits stun enemies for 1 second. Your dash bash deals double damage.'},
  {id:'arcanearrow',a:'dex',b:'mag',name:'Arcane Arrows',c:'#7fd0ff',desc:'Every fourth arrow explodes on impact for 50% of your spell damage.'},
  {id:'trick',a:'dex',b:'luk',name:'Trick Shots',c:'#d0f080',desc:'Arrow critical hits ricochet to another enemy. 15% chance to fire a double volley.'},
  {id:'wild',a:'mag',b:'luk',name:'Wild Magic',c:'#e08cff',desc:'Arcane blasts have a 30% chance to strike again at another enemy.'}];
if(PL)for(const[i,name,desc]of[[0,'Czaromiecz','Co trzecie cięcie miecza wybucha magiczną siłą na czubku ostrza.'],[1,'Rytm wojownika','Przełączanie między mieczem a łukiem sprawia, że każdy atak zadaje 30% więcej obrażeń.'],
  [2,'Farciarz zabijaka','Krytyczne trafienia miecza ogłuszają wrogów na 1 sekundę. Uderzenie zrywem zadaje podwójne obrażenia.'],[3,'Magiczne strzały','Co czwarta strzała wybucha przy trafieniu za 50% obrażeń twojego czaru.'],
  [4,'Sztuczki łucznicze','Krytyczne trafienia strzał odbijają się do kolejnego wroga. 15% szansy na podwójną salwę.'],[5,'Dzika magia','Wybuchy czaru mają 30% szansy, by uderzyć jeszcze raz w innego wroga.']])Object.assign(FUSIONS[i],{name,desc});
const fusOk=(st,f)=>st[f.a]>=6&&st[f.b]>=6&&Math.abs(st[f.a]-st[f.b])<=2;
const F=id=>!!(player&&player.fus&&player.fus.has(id));
let fusionNews=[];
function flushFusion(){if(!fusionNews.length)return;const f=fusionNews.shift();banner={text:tr('Fusion: ','Fuzja: ')+f.name,sub:f.desc,t:3.2,keep:true};Sfx.play('combo');burst(player.x,player.y,f.c,30,220,4);fusionNews=[]}
function miniBlast(x,y,r,dmg,cs){ring(x,y,r,cs);burst(x,y,`rgb(${cs[1]})`,16,r*4,3);Sfx.play('thorns');
  for(const e of enemies){if(e.dead)continue;const dx=e.x-x,dy=e.y-y,d=Math.hypot(dx,dy)||1;if(d<=r+e.r)hit(e,dmg,dx/d*160,dy/d*160)}}
// stat-shaped bodies: the hero's sprite changes at 5 and 9 points in each stat
const heroCache={};
const GHOST_PAL={k:'#2a4a6a',h:'#cfe8ff',H:'#9fc8ee',s:'#e0f2ff',S:'#a8d0e8',r:'#7ab0e0',b:'#8ac8ff',B:'#4a7ab0',N:'#4a7ab0',n:'#6a9ac8',y:'#e0f2ff',Y:'#a8d0e8',M:'#7aa8d0',m:'#cfe8ff',x:'#e0f2ff',F:'#4a7ab0',f:'#8ac8ff',g:'#bfe6ff',p:'#6a9ac8',P:'#4a7ab0'};
function heroSprite(st,ghost=false){
  const tier=k=>st[k]>=9?2:st[k]>=5?1:0,T={str:tier('str'),dex:tier('dex'),mag:tier('mag'),luk:tier('luk')};
  const key=STATS.map(k=>T[k]).join('')+(ghost?'g':'');if(heroCache[key])return heroCache[key];
  const OX=2,OY=4,g=[];for(let y=0;y<20;y++)g.push(Array(20).fill('.'));
  HERO_ROWS.map(r=>r+[...r].reverse().join('')).forEach((r,y)=>[...r].forEach((c,x)=>g[y+OY][x+OX]=c));
  const set=(x,y,c)=>{if(y+OY>=0&&y+OY<20&&x+OX>=0&&x+OX<20)g[y+OY][x+OX]=c};
  const sym=(x,y,c)=>{set(x,y,c);set(15-x,y,c)};
  const get=(x,y)=>g[y+OY][x+OX];
  const recol=(y0,y1,from,to)=>{for(let y=y0;y<=y1;y++)for(let x=-2;x<18;x++){const i=from.indexOf(get(x,y));if(i>=0)set(x,y,to[i])}};
  // Strength: steel pauldrons, then a horned helmet
  if(T.str>=1){sym(2,7,'k');sym(3,7,'k');sym(1,8,'k');sym(2,8,'M');sym(3,8,'m');sym(1,9,'k');sym(2,9,'M');sym(1,10,'k');sym(2,10,'s')}
  if(T.str>=2){recol(2,3,'h','M');set(7,4,'M');set(8,4,'M');sym(3,2,'x');sym(2,1,'x');sym(2,0,'x');sym(3,-1,'x')}
  // Dexterity: a green hood and a quiver, then a cloak
  if(T.dex>=1){recol(2,4,'h','F');for(let y=5;y<=9;y++){set(1,y,'k');set(2,y,y%2?'n':'N')}set(2,4,'f');set(1,3,'g');set(2,3,'g');set(0,4,'g')}
  if(T.dex>=2){for(let y=10;y<=14;y++){sym(0,y,'k');sym(1,y,'F');if(y>10)sym(2,y,'F')}}
  // Magic: a robe, then a pointed hat with a star
  if(T.mag>=1){for(let y=12;y<=14;y++){sym(2,y,'k');for(let x=3;x<=12;x++)set(x,y,y===14?'P':'p')}for(let x=2;x<=13;x++)set(x,15,'k')}
  if(T.mag>=2){recol(8,10,'b','p');[[8,-4,'k'],[9,-4,'k'],[7,-3,'k'],[8,-3,'p'],[9,-3,'k'],[6,-2,'k'],[7,-2,'p'],[8,-2,'y'],[9,-2,'p'],[10,-2,'k'],[5,-1,'k'],[6,-1,'p'],[7,-1,'p'],[8,-1,'p'],[9,-1,'p'],[10,-1,'k'],[4,0,'k'],[11,0,'k']].forEach(([x,y,c])=>set(x,y,c));
    for(let x=5;x<=10;x++)set(x,0,'p');set(2,1,'k');set(13,1,'k');for(let x=3;x<=12;x++)set(x,1,'P')}
  // Luck: a fern flower in the hair, then a gold belt and a coin pouch
  if(T.luk>=1){set(12,1,'y');set(12,0,'r');set(11,1,'r');set(13,1,'r');set(12,2,'r')}
  if(T.luk>=2){recol(11,11,'N','y');[[13,11,'k'],[14,11,'k'],[13,12,'y'],[14,12,'Y'],[13,13,'Y'],[14,13,'y'],[13,14,'k'],[14,14,'k']].forEach(([x,y,c])=>set(x,y,c))}
  return heroCache[key]=sprite(g.map(r=>r.join('')),{pal:ghost?GHOST_PAL:{M:'#7c8494',m:'#d4dae4',F:'#2e5a2e',f:'#4e8a3e',g:'#86b852'}});
}
const affThr=s=>20+10*player.affN[s];
function gainAff(s,n){const p=player;p.aff[s]+=n;const thr=affThr(s);
  if(p.aff[s]>=thr){p.aff[s]-=thr;p.affN[s]++;p.stats[s]++;recalc();addText(p.x,p.y-40,tr(`+1 ${SI[s].short} (affinity)`,`+1 ${SI[s].short} (wprawa)`),SI[s].c,15);burst(p.x,p.y,SI[s].c,20,180,3);Sfx.play('affinity');log(tr(`Practice paid off: +1 ${SI[s].name}`,`Ćwiczenie się opłaciło: +1 do ${SI[s].gen}`))}}
