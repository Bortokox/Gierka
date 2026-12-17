// Realms: the floor after each boss takes on that boss's legend, with its own look, music, props and one rule.
// Baba Jaga's Forest, the Dragon's Den, the Giant's Quarry, the Rusałka's Pond, the Deathless Kingdom and the House of Misfortune.
'use strict';
const REALMS={
  boss:{name:"Baba Jaga's Forest",hue:115,sat:24,amb:.8,root:123.47,props:['birch','birch','skullpost','shroom','leaves','moss'],
    line:['Domowik',"You burned the witch's hut? Her geese-swans will not forgive you."],rule:'Her geese-swans swoop through the rooms. Skull lanterns light the way'},
  smok:{name:"The Dragon's Den",hue:22,sat:30,amb:.78,root:116.54,props:['gold','gold','bones','skull','ash','ash'],
    line:['Domowik','Under Wawel hill the dragon slept on his gold. His children did not sleep.'],rule:'Sulfur pools set anyone standing in them on fire. Hatchlings spit flame'},
  giant:{name:"The Giant's Quarry",hue:38,sat:20,amb:.78,root:98,props:['boulder','boulder','pick','gravel','gravel','stone'],
    line:['Domowik','The giant dug these halls with his bare hands. The ceiling still shakes when he is gone.'],rule:'Rocks fall from the ceiling. Watch for the growing shadows'},
  rusalka:{name:"The Rusałka's Pond",hue:185,sat:26,amb:.8,root:138.59,props:['reeds','reeds','boat','lily','puddle','candle'],
    line:['Domowik','Her pond floods the halls now. Keep your feet dry when the lightning comes.'],rule:'Water slows everyone in it. A shock in the water spreads through the whole pool'},
  koschei:{name:'The Deathless Kingdom',hue:280,sat:22,amb:.82,root:155.56,props:['chain','chain','gold','skull','candle','urn'],
    line:['Domowik','The Deathless kept prisoners here, like Marya Morevna once kept him. Free them, and finish his dead with steel.'],rule:'Break the cages to free prisoners. Some dead rise again unless a sword, axe, spear or class spell finishes them'},
  licho:{name:'The House of Misfortune',hue:330,sat:18,amb:.83,root:103.83,props:['mirror','cat','salt','salt','candle','bones'],
    line:['Domowik','One-eyed Licho lived here. Behind every door his die rolls again. Pray your luck holds.'],rule:"Every room rolls Licho's die: a blessing or a jinx. Luck softens bad rolls"}
};
// The realm of a level is the boss slain at the end of the floor before it. Boss rooms keep the old look.
const realmOf=lv=>{if(lv>GATE_LEVEL-5&&lv<GATE_LEVEL)return'nawia';const r=lv%5&&player&&player.realms?player.realms[Math.floor(lv/5)]:null;return REALMS[r]?r:null};
REALMS.nawia={name:'The Fields of Nawia',hue:205,sat:12,amb:.86,root:98,props:['mist','mist','bones','skull','candle','stone'],
  line:['Domowik','This is Nawia, where the dead wait for spring. Listen: they are calling your name.'],rule:'The dead of your house rise and fight beside you. Upiory walk here'};
// After the gate is closed, the floor below Marzanna thaws.
REALMS.marzanna={name:'The Thawing Cellar',hue:140,sat:20,amb:.74,root:164.81,props:['moss','moss','puddle','candle','shroom','bones'],
  line:['Domowik','Listen: dripping. The ice is melting. Spring has come, even down here.'],rule:'The gate is closed. Below it, the old cellar goes on'};
if(PL)for(const[k,name,line,rule]of[
  ['boss','Las Baby Jagi','Chata wiedźmy spłonęła? Jej gęsi-łabędzie ci tego nie wybaczą.','Przez komnaty przelatują jej gęsi-łabędzie. Drogę oświetlają latarnie z czaszek'],
  ['smok','Smocza jama','Pod Wawelem smok spał na swoim złocie. Jego dzieci nie spały.','Siarczane kałuże podpalają każdego, kto w nich stoi. Pisklęta plują ogniem'],
  ['giant','Kamieniołom Olbrzyma','Olbrzym wykopał te sale gołymi rękami. Strop wciąż drży, choć go już nie ma.','Ze stropu spadają skały. Uważaj na rosnące cienie'],
  ['rusalka','Staw Rusałki','Jej staw zalewa teraz sale. Trzymaj nogi w suchym, gdy uderzy piorun.','Woda spowalnia każdego, kto w niej stoi. Porażenie w wodzie rozchodzi się po całej sadzawce'],
  ['koschei','Kraina Nieśmiertelnego','Nieśmiertelny trzymał tu więźniów, jak kiedyś Marja Moriewna jego. Uwolnij ich i dobijaj jego umarłych stalą.','Rozbij klatki, by uwolnić więźniów. Niektórzy umarli wstają znowu, chyba że dobije ich miecz, topór, włócznia albo czar klasy'],
  ['licho','Dom Nieszczęścia','Mieszkało tu jednookie Licho. Za każdymi drzwiami jego kość toczy się od nowa. Módl się, by szczęście cię nie opuściło.','Każda komnata rzuca kością Licha: błogosławieństwo albo urok. Szczęście łagodzi złe rzuty'],
  ['nawia','Pola Nawii','To jest Nawia, gdzie umarli czekają na wiosnę. Słuchaj: wołają cię po imieniu.','Umarli z twojego rodu wstają i walczą u twego boku. Chodzą tu upiory'],
  ['marzanna','Odmarzająca piwnica','Słuchaj: kapie. Lód topnieje. Wiosna przyszła, nawet tutaj.','Brama jest zamknięta. Pod nią stara piwnica ciągnie się dalej']
])Object.assign(REALMS[k],{name,line:['Domowik',line],rule});
let realm=null,zones=[],rocks=[],rockT=0,poolT=0,dieRoll=0;

// ---------- props ----------
Object.assign(PROPS,{
  birch:sprite(['..fFf...','.fFfFf..','fFfFfFf.','FfFfFfFf','.fFfFfF.','..fFfFf.','...ww...','...wk...','...ww...','..kww...','...ww...','...wwk..','...ww...','...kw...','...ww...','..kwwk..','.kkkkkk.']),
  skullpost:sprite(['.xxx.','xyxyx','xxxxx','.xkx.','..n..','..n..','..n..','..n..','.nnn.']),
  reeds:sprite(['.n...n.','.n.n.n.','.F.n.F.','.F.F.F.','fF.F.Ff','.fFfFf.']),
  boat:sprite(['k............k','kNkkkkkkkkkkNk','.kNnnnnnnnnNk.','..kNNNNNNNNk..','...kkkkkkkk...']),
  pick:sprite(['.lllll.','l..n..l','...n...','...n...','...n...','...n...']),
  boulder:sprite(['...kkkkk....','..kdllddk...','.kdllddddkk.','kddlddddDDdk','kddddddDDDdk','kdddddDDDDDk','.kDDDDDDDDk.','..kkkkkkkk..']),
  chain:sprite(['.k.','klk','k.k','klk','.k.','klk','k.k','klk']),
  mirror:sprite(['.kkkkk.','kcwccCk','kccwcck','kCkcwck','kcckcck','kcCckwk','kccCcck','.kkkkk.']),
  cat:sprite(['k.k.....','kkk.....','yky....k','kkkkkk.k','.kkkkkkk','.k.k.k.k'])
});
// Draws a realm's own prop kinds into the floor layer. Returns false for kinds it does not know.
function realmProp(f,k,x,y,spr,dots){
  if(k==='leaves')dots(x,y,22,['#6a4a20','#8a5a24','#a8702a','#4e3a1a'],.4);
  else if(k==='gold'){dots(x,y,18,['#ffd45e','#c08a2a','#ffe98a','#8a6020'],.85);dots(x,y-4,8,['#fff6c8'],.3)}
  else if(k==='gravel')dots(x,y,22,['#5a5248','#6a6258','#4a443c'],.45);
  else if(k==='mist')dots(x,y,30,['rgba(200,220,240,.18)','rgba(170,190,220,.14)'],.6);
  else if(k==='salt')dots(x,y,12,['#e8e8f0','#c8c8d8'],.5);
  else if(k==='lily'){dots(x,y,28,['#1e3a52','#24465f','#2e5a78'],.9);for(let i=0;i<3;i++)dots(x+rand(-16,16),y+rand(-10,10),5,['#4e8a3e','#3a6a2e'],1)}
  else if(k==='skullpost'){spr(PROPS.skullpost,x,y);propLights.push({x,y:y-10,r:100})}
  else if(PROPS[k])spr(PROPS[k],x,y);
  else return false;
  return true;
}

// ---------- zones: sulfur pools in the Dragon's Den, shallow water in the Pond ----------
function genZones(){
  zones=[];if(realm!=='smok'&&realm!=='rusalka')return;
  const water=realm==='rusalka',n=water?randi(2,3):randi(2,4);
  for(let tries=0;zones.length<n&&tries<200;tries++){
    const rx=water?rand(90,140):rand(34,48),ry=water?rand(56,84):rx*.7;
    const x=rand(WALL+rx+10,W-WALL-rx-10),y=rand(WALL+ry+60,H-WALL-ry-10);
    if(Math.hypot(x-W/2,y-H/2)<rx+60)continue;
    if(zones.some(z=>Math.hypot(z.x-x,z.y-y)<z.rx+rx+30))continue;
    if(obstacles.some(r=>rectCircleDist(r,x,y)<Math.max(rx,ry)*.6))continue;
    zones.push({x,y,rx,ry});
  }
}
const inZone=(x,y)=>zones.some(z=>((x-z.x)/z.rx)**2+((y-z.y)/z.ry)**2<=1);
// Flying things ignore water and pools.
const airborne=e=>e.type==='duck'||e.type==='upior'||e.type==='goose'||e.type==='ghost'||e.type==='licho'||e.type==='boss';
function drawZones(f){
  for(const z of zones){const water=realm==='rusalka';
    for(let py=-z.ry;py<=z.ry;py+=PX)for(let px=-z.rx;px<=z.rx;px+=PX){const d=(px/z.rx)**2+(py/z.ry)**2;if(d>1)continue;
      const n=Math.random();f.fillStyle=water?(d>.82?'#2e5a78':d>.5?'#24465f':'#1e3a52'):(d>.8?'#6a5a16':n<.12?'#f0e070':n<.3?'#a89018':d>.45?'#b8a020':'#d0bc34');
      f.fillRect(Math.round((z.x+px)/PX)*PX,Math.round((z.y+py)/PX)*PX,PX,PX)}
    if(water)for(let i=0;i<3;i++){const lx=z.x+rand(-z.rx*.6,z.rx*.6),ly=z.y+rand(-z.ry*.5,z.ry*.5);for(let j=0;j<5;j++){f.fillStyle=j%2?'#4e8a3e':'#3a6a2e';f.fillRect(Math.round((lx+j*PX-6)/PX)*PX,Math.round(ly/PX)*PX,PX,PX)}}}
}

// ---------- starting a level ----------
// Called from startLevel, after the room is laid out and before the floor is painted.
function realmSetup(){
  realm=realmOf(level);if(realm)bookSee('r_'+realm);if(player.jinxT>100)player.jinxT=0;rocks=[];rockT=2;poolT=0;dieRoll=0;genZones();
}
// Called from startLevel once the wave is built: realm enemies, the spirit's greeting and Licho's die.
function realmStart(subs){
  if(!realm)return;const R0=REALMS[realm],p=player;
  if(level%5===1){subs.push(`${R0.line[0]}: ${tr('"','„')}${R0.line[1]}${tr('"','”')}`);subs.push(R0.rule);log(tr(`Entered ${R0.name}`,`Wejście do krainy: ${R0.name}`))}
  if(realm==='boss'){const n=2+Math.floor(level/8);for(let i=0;i<n;i++)spawnQueue.splice(randi(0,spawnQueue.length),0,'goose');if(level%5!==1)subs.push(tr('Wings beat somewhere above','Gdzieś w górze biją skrzydła'))}
  else if(realm==='smok'){const n=2+Math.floor(level/8);for(let i=0;i<n;i++)spawnQueue.splice(randi(0,spawnQueue.length),0,'hatch')}
  else if(realm==='rusalka'){spawnQueue=spawnQueue.map(t=>t==='archer'&&rng()<.5?'grunt':t);for(let i=0;i<3;i++)spawnQueue.push('grunt')}
  else if(realm==='koschei'){const n=rng()<.35?2:1;for(let i=0;i<n;i++)spawnQueue.splice(i,0,'cage');subs.push(n>1?tr('Two prisoners rattle their cages','Dwóch więźniów szarpie kraty klatek'):tr('A prisoner rattles a cage. Break it before the room is clear','Więzień szarpie kraty klatki. Rozbij ją, zanim komnata zostanie oczyszczona'))}
  else if(realm==='licho')rollLichoDie(subs);
  else if(realm==='nawia')for(let i=0;i<3;i++)spawnQueue.splice(randi(0,spawnQueue.length),0,'upior');
}
// ---------- the House of Misfortune: Licho's die ----------
const DIE=[null,
  {bad:true,t:tr('A black cat crosses your path','Czarny kot przebiega ci drogę'),s:tr('Enemies are 20% faster in this room','Wrogowie są w tej komnacie o 20% szybsi')},
  {bad:true,t:tr('A broken mirror','Stłuczone lustro'),s:tr('No critical hits and no dodging until the room is clear','Żadnych krytyków ani uników, dopóki komnata nie zostanie oczyszczona')},
  {bad:true,t:tr('Spilled salt','Rozsypana sól'),s:tr('No potions drop in this room','W tej komnacie nie wypadają mikstury')},
  {bad:false,t:tr('A horseshoe over the door','Podkowa nad drzwiami'),s:tr('+1 fortune','+1 fortuna')},
  {bad:false,t:tr("A swallow's nest",'Jaskółcze gniazdo'),s:tr('You heal 25% of your health','Leczysz 25% zdrowia')},
  {bad:false,t:tr('Licho dozes off','Licho przysypia'),s:tr('Enemies have 25% less health in this room','Wrogowie mają w tej komnacie o 25% mniej zdrowia')}];
function rollLichoDie(subs){
  const p=player;dieRoll=randi(1,6);
  if(DIE[dieRoll].bad&&rng()<Math.min(.6,p.stats.luk*.07)){const old=dieRoll;dieRoll=randi(4,6);subs.push(tr(`Licho rolls ${old}, but your luck turns the die`,`Licho wyrzuca ${old}, ale twoje szczęście obraca kość`))}
  const d=DIE[dieRoll];subs.push(tr(`Licho rolls ${dieRoll}: ${d.t}. ${d.s}`,`Licho wyrzuca ${dieRoll}: ${d.t}. ${d.s}`));
  if(dieRoll===2)p.jinxT=1e4;
  else if(dieRoll===4)p.fortune=Math.min(p.d.fortuneMax,p.fortune+1);
  else if(dieRoll===5&&curse!=='noheal')p.hp=Math.min(p.d.maxHp,p.hp+Math.round(p.d.maxHp*.25));
}
const saltRoom=()=>realm==='licho'&&dieRoll===3;

// ---------- enemies ----------
// Called at the end of makeEnemy.
function realmEnemy(o){
  if(realm==='licho'){if(dieRoll===1)o.speed*=1.2;if(dieRoll===6)o.hp=o.maxHp=o.maxHp*.75}
  if(realm==='koschei'&&(o.type==='grunt'||o.type==='archer'||o.type==='brute')&&rng()<.4)o.undying=true;
  if(o.type==='goose'){o.timer=rand(1,2);o.orbit=Math.random()<.5?1:-1}
}
// Called first in kill(). Returns true if the enemy does not die after all.
function realmRise(e){
  if(!e.undying||e.rose||isMelee(e.lastSrc)||e.lastSpell)return false;
  e.rose=true;e.hp=e.maxHp*.5;e.pinT=1;e.burnT=0;addText(e.x,e.y-e.r-18,tr('RISES AGAIN','WSTAJE ZNOWU'),'#d2aaff',14);burst(e.x,e.y,'#d2aaff',20,180,3);Sfx.play('revive');
  return true;
}
const PRISONERS=PL?['bohatyra w łańcuchach','porwaną pannę młodą','wiejskiego kowala','starego gusłara','żar-ptaka w klatce','zagubionego pasterza']:['a bogatyr in chains','a stolen bride','a village blacksmith','an old gusłar','a firebird in a cage','a lost shepherd'];
function realmKill(e){
  if(e.type!=='cage')return;const p=player,who=PRISONERS[randi(0,PRISONERS.length-1)];
  p.fortune=Math.min(p.d.fortuneMax,p.fortune+1);if(curse!=='noheal')p.hp=Math.min(p.d.maxHp,p.hp+Math.round(p.d.maxHp*.2));
  const gift=rng()<.25&&relicPool().length;if(gift)pickups.push({x:e.x,y:e.y,type:'relic',t:30});
  setBanner({text:tr('Prisoner freed','Więzień uwolniony'),sub:tr(`You freed ${who}. +1 fortune and 20% health${gift?', and a gift from the prisoner':''}`,`Uwalniasz ${who}. +1 fortuna i 20% zdrowia${gift?', a do tego dar od więźnia':''}`),t:2.4});log(tr(`Freed ${who} from the Deathless`,`${gv('Uwolnił','Uwolniła')} z rąk Nieśmiertelnego ${who}`));Sfx.play('relic');
}
// Called when a room is cleared: cages still standing are dragged away.
function realmClear(){
  const left=enemies.filter(e=>e.type==='cage');if(!left.length)return;
  for(const e of left){e.dead=true;burst(e.x,e.y,'#5a4a6a',20,160,3)}enemies=enemies.filter(e=>!e.dead);
  banner.sub=(banner.sub?banner.sub+' · ':'')+tr("Too late: Koszczej's servants drag the prisoner away into the dark",'Za późno: słudzy Koszczeja wloką więźnia w ciemność');Sfx.play('lose');
}
const blocksClear=e=>e.type!=='cage';

// ---------- per-frame rules ----------
function updateRealm(dt){
  if(!realm||cleared)return;const p=player;
  if(realm==='nawia')updateNawia(dt);
  if(realm==='giant'){
    rockT-=dt;if(rockT<=0){rockT=rand(1.2,2.2)*(enemies.length?1:1.6);
      const near=rng()<.55,x=clamp(near?p.x+rand(-50,50):rand(WALL+40,W-WALL-40),WALL+30,W-WALL-30),y=clamp(near?p.y+rand(-40,40):rand(WALL+40,H-WALL-40),WALL+30,H-WALL-30);
      if(!inObstacle(x,y,10))rocks.push({x,y,t:1.3,max:1.3})}
    for(const r of rocks){r.t-=dt;if(r.t>0)continue;r.dead=true;
      ring(r.x,r.y,40,['230,220,200','168,150,120','110,90,70']);burst(r.x,r.y,'#a89a80',22,220,4);shake=Math.max(shake,6);Sfx.play('crack');
      if(p.dashT<=0&&Math.hypot(p.x-r.x,p.y-r.y)<36+p.r*.5)trapHitsPlayer(10+level*1.3,tr('a falling rock','spadająca skała'));
      for(const e of enemies)if(!e.dead&&!airborne(e)&&Math.hypot(e.x-r.x,e.y-r.y)<36+e.r*.5){trapHurt(e,.35,'#c8a878');if(!e.dead)e.pinT=Math.max(e.pinT,.6)}}
    rocks=rocks.filter(r=>!r.dead);
  }else if(realm==='smok'){
    poolT-=dt;if(poolT<=0){poolT=.5;
      if(p.dashT<=0&&inZone(p.x,p.y+p.r*.5)){trapHitsPlayer(4+level*.6,tr('a sulfur pool','siarczana kałuża'))}
      for(const e of enemies)if(!e.dead&&!airborne(e)&&e.type!=='hatch'&&e.type!=='smok'&&inZone(e.x,e.y+e.r*.5)){const fresh=e.burnT<=0;e.burnDps=Math.max(e.burnT>0?e.burnDps:0,6+level*1.4);e.burnT=2.5;if(fresh)react(e)}}
    if(Math.random()<.25){const z=zones[randi(0,zones.length-1)];if(z)particles.push({x:z.x+rand(-z.rx,z.rx)*.7,y:z.y+rand(-z.ry,z.ry)*.7,vx:0,vy:-30,life:.6,max:.6,c:Math.random()<.5?'#ffe98a':'#d8c43a',size:4})}
  }else if(realm==='rusalka'){
    // a shock that touches the water runs through every enemy standing in it
    for(const e of enemies){e.wsT=(e.wsT||0)-dt;
      if(e.dead||e.shockT<=0||e.wsT>0||airborne(e)||!inZone(e.x,e.y+e.r*.5))continue;
      let n=0;for(const o of enemies)if(o!==e&&!o.dead&&!airborne(o)&&(o.wsT||0)<=0&&inZone(o.x,o.y+o.r*.5)){o.wsT=2.5;o.shockT=2;n++;
        effects.push({type:'zap',x:e.x,y:e.y,x2:o.x,y2:o.y,t:.25,max:.25});hit(o,6+level*1.2+p.stats.mag*1.5,0,0,null,true)}
      e.wsT=2.5;if(n){addText(e.x,e.y-e.r-22,tr('THE WATER CONDUCTS','WODA PRZEWODZI'),'#9fe8ff',13);Sfx.last.react=0;Sfx.play('thunder')}}
  }
}
// Speed multiplier for anyone wading through the Pond's water.
const wade=o=>realm==='rusalka'&&!airborne(o)&&inZone(o.x,o.y+o.r*.5)?.7:1;

// ---------- drawing ----------
function drawRealm(){
  if(!realm)return;const now=performance.now();
  if(realm==='rusalka')for(const z of zones){ctx.fillStyle='rgba(160,210,240,.5)';for(let i=0;i<4;i++){const a=now/900+i*1.7+z.x,x=z.x+Math.cos(a)*z.rx*.5,y=z.y+Math.sin(a*1.3)*z.ry*.5;ctx.fillRect(Math.round(x/PX)*PX,Math.round(y/PX)*PX,PX*3,PX)}}
  if(realm==='smok')for(const z of zones)pixGlow(ctx,z.x,z.y,z.rx+16,'255,200,60',.12+.05*Math.sin(now/300+z.x),4,3);
  for(const r of rocks){const k=1-r.t/r.max,rr=Math.round((10+26*k)/PX)*PX;
    pix(r.x,r.y,rr,PX,(dx,dy)=>(dx*dx)/(rr*rr)+(dy*dy)/(rr*rr*.36)<=1?`rgba(0,0,0,${(.2+.4*k).toFixed(2)})`:null);
    if(r.t<.35){const fy=r.y-(r.t/.35)*260;drawSpr(PROPS.boulder,r.x,fy,3)}}
}
function drawZap(f){
  const a=f.t/f.max;ctx.fillStyle=`rgba(200,240,255,${a.toFixed(2)})`;const n=Math.ceil(Math.hypot(f.x2-f.x,f.y2-f.y)/12);
  for(let i=0;i<=n;i++){const t=i/n,x=f.x+(f.x2-f.x)*t+(i%2?rand(-6,6):0),y=f.y+(f.y2-f.y)*t+(i%2?rand(-6,6):0);ctx.fillRect(Math.round(x/PX)*PX,Math.round(y/PX)*PX,PX,PX)}
}
function realmLights(add){
  if(!realm)return;
  if(realm==='smok')for(const z of zones)add(z.x,z.y,z.rx*2.2,.6);
  for(const r of rocks)if(r.t<.5)add(r.x,r.y,60,.4);
}
function drawUndying(e){if(e.undying&&!e.rose)pixRing(e.x,e.y+e.r*.8,e.r+3,2,PX,'rgba(190,140,255,.7)',2.5)}
