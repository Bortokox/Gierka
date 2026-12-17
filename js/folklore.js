// Folklore touches: the gods' blessings, the Kikimora, Kupala Night, named floors and folk proverbs.
'use strict';

// ---------- named floors (each floor of five levels has its own colour) ----------
const FLOORS=PL?['Stara piwnica','Zatopione sale','Korzenna sala Welesa','Ogniste sklepienia Swarożyca','Kurhany Nawii']:['The Old Cellar','The Drowned Halls',"Weles's Root Hall",'The Fire Vaults of Swarożyc','The Barrows of Nawia'];
const floorName=(lv=level)=>lv===GATE_LEVEL?tr('The Gate of Nawia','Brama Nawii'):realmOf(lv)?REALMS[realmOf(lv)].name:FLOORS[Math.floor((lv-1)/5)%FLOORS.length];

// ---------- folk proverbs for the pause and death screens ----------
const PROVERBS=[
  'Who digs a pit for another falls into it himself.',
  'Do not praise the day before the sunset.',
  'The wolf is fed, and the sheep are whole. Rarely.',
  'Fear has big eyes.',
  'Where the devil cannot go himself, he sends an old woman.',
  'Speak of the wolf, and the wolf is at the door.',
  'Every hero is wise after the battle.',
  'Without work there are no pierogi.',
  'Do not call the wolf out of the forest.',
  'A guest and a fish begin to stink on the third day.',
  'The apple does not fall far from the apple tree.',
  'What is lost in the cellar is found in the grave.',
  'Better a sparrow in the hand than a pigeon on the roof.',
  'Once a year even a broom shoots.',
  'If you go with the crows, you must caw like them.',
  'Not my circus, not my monkeys.'
];
// In Polish, the real proverbs the English ones were translated from.
if(PL)PROVERBS.splice(0,PROVERBS.length,'Kto pod kim dołki kopie, ten sam w nie wpada.','Nie chwal dnia przed zachodem słońca.','I wilk syty, i owca cała. Rzadko.','Strach ma wielkie oczy.',
  'Gdzie diabeł nie może, tam babę pośle.','O wilku mowa, a wilk tuż.','Mądry bohater po bitwie.','Bez pracy nie ma kołaczy.','Nie wywołuj wilka z lasu.','Gość i ryba po trzech dniach cuchną.',
  'Niedaleko pada jabłko od jabłoni.','Co zgubione w piwnicy, odnajdzie się w grobie.','Lepszy wróbel w garści niż gołąb na dachu.','Raz na rok i motyka strzela.','Kto wchodzi między wrony, musi krakać jak i one.','Nie mój cyrk, nie moje małpy.');
const proverb=()=>`<p class="proverb">${tr('“','„')}${PROVERBS[Math.floor(Math.random()*PROVERBS.length)]}”</p>`;

// ---------- Perun: every 5th weapon hit calls down chain lightning ----------
function perunStrike(e){
  const p=player,dmg=8+level*1.5+p.stats.mag*2+p.stats.str,targets=e.dead?[]:[e];
  for(const o of enemies){if(targets.length>=3)break;if(!o.dead&&o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<170)targets.push(o)}
  for(const t of targets){effects.push({type:'bolt',x:t.x,y:t.y,t:.25,max:.25,seed:Math.random()*100});burst(t.x,t.y,'#ffe98a',10,200,3);t.shockT=2;hit(t,dmg,0,0,null,true);react(t)}
  addText(e.x,e.y-e.r-26,tr("PERUN'S WRATH",'GNIEW PERUNA'),'#ffe98a',13);shake=Math.max(shake,5);Sfx.last.react=0;Sfx.play('thunder');
}
function drawBolt(f){
  const a=f.t/f.max;ctx.globalAlpha=a;let x=f.x,y=f.y-220,i=0;
  while(y<f.y){const ny=Math.min(f.y,y+16),nx=f.x+Math.sin(f.seed+i*2.3)*14*(1-(ny-(f.y-220))/220);
    for(let s=0;s<=4;s++){const px=Math.round((x+(nx-x)*s/4)/4)*4,py=Math.round((y+(ny-y)*s/4)/4)*4;ctx.fillStyle='#fff6c8';ctx.fillRect(px-2,py-2,4,4);ctx.fillStyle='rgba(255,233,138,.5)';ctx.fillRect(px-6,py-2,12,4)}
    x=nx;y=ny;i++}
  ctx.globalAlpha=1;
}

// ---------- Weles: slain enemies may rise as souls that hunt their kin ----------
function welesSoul(e){
  if(player.god!=='weles'||isBoss(e)||Math.random()>.25)return;
  projs.push({owner:'p',type:'soul',x:e.x,y:e.y,vx:0,vy:-80,r:8,dmg:player.d.spellDmg*.6+6+level,pierce:0,bounce:0,hitSet:new Set(),life:5});
  burst(e.x,e.y,'#8ee07a',12,120,3);Sfx.play('soul');
}
function steerSoul(q,dt){
  const t=nearestEnemy(q.x,q.y,q.hitSet,700);if(!t){q.vy-=20*dt;return}
  const dx=t.x-q.x,dy=t.y-q.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,dt*5);q.vx+=(dx/d*320-q.vx)*k;q.vy+=(dy/d*320-q.vy)*k;
  if(Math.random()<.6)particles.push({x:q.x,y:q.y,vx:rand(-15,15),vy:rand(-15,15),life:.35,max:.35,c:'#8ee07a',size:4});
}

// ---------- the Kikimora steals a weapon for the room; hit her three times to get it back, doubled ----------
const KIKI_HITS=3;
function kikiSteal(){
  const p=player;
  // a class with a single weapon loses a spell instead
  if(solo()){const open=[0,1,2].filter(i=>spellOpen(i));if(!open.length)return;const i=open[randi(0,open.length-1)],n=SPELLS[spellsOf()[i]].name;p.stolenSpell=i;
    setBanner({text:'Kikimora!',sub:tr(`She snatched your ${n} spell. Hit her ${KIKI_HITS} times to get it back`,`Porwała twój czar ${n}. Traf ją ${KIKI_HITS} razy, by go odzyskać`),t:2.6,keep:true});Sfx.play('mimic');log(tr(`The Kikimora stole your ${n} spell`,`Kikimora porwała twój czar ${n}`));return}
  const w=canUse(favIdx())?favIdx():CALLS[CALL()].weapons[0];p.stolen=w;if(p.weapon===w)p.weapon=nextW(w);
  setBanner({text:'Kikimora!',sub:tr(`She snatched your ${WEAPONS[w].name.toLowerCase()}. Hit her ${KIKI_HITS} times to get it back`,`Porwała twój ${WEAPONS[w].name.toLowerCase()}. Traf ją ${KIKI_HITS} razy, by go odzyskać`),t:2.6,keep:true});Sfx.play('mimic');log(tr(`The Kikimora stole your ${WEAPONS[w].name.toLowerCase()}`,`Kikimora porwała twój ${WEAPONS[w].name.toLowerCase()}`));
}
function kikiHit(e){
  e.hits=(e.hits||0)+1;e.hp=KIKI_HITS-e.hits;e.flash=.12;addText(e.x,e.y-e.r-6,`${e.hits}/${KIKI_HITS}`,'#a8d890',14);burst(e.x,e.y,e.c,6,140,3);Sfx.play('hit');
  if(e.hits>=KIKI_HITS)kill(e);
}
function kikiCaught(){
  const p=player;
  if(p.stolenSpell>=0){const n=SPELLS[spellsOf()[p.stolenSpell]].name;p.stolenSpell=-1;p.stats.mag++;recalc();p.fortune=Math.min(p.d.fortuneMax,p.fortune+1);
    banner=({text:tr('Kikimora caught','Kikimora złapana'),sub:tr(`She gives back your ${n} spell, stronger than before: +1 Magic, +1 fortune`,`Oddaje twój czar ${n}, silniejszy niż wcześniej: +1 do Magii, +1 fortuna`),t:2.6});log(tr('Caught the Kikimora','Złapana Kikimora'));Sfx.play('relic');return}
  const w=p.stolen,st=WSTAT[w];p.stolen=-1;if(w<0)return;p.stats[st]++;recalc();p.fortune=Math.min(p.d.fortuneMax,p.fortune+1);
  banner=({text:tr('Kikimora caught','Kikimora złapana'),sub:tr(`She gives back your ${WEAPONS[w].name.toLowerCase()}, sharper than before: +1 ${SI[st].name}, +1 fortune`,`Oddaje twój ${WEAPONS[w].name.toLowerCase()}, ostrzejszy niż wcześniej: +1 do ${SI[st].gen}, +1 fortuna`),t:2.6});log(tr('Caught the Kikimora','Złapana Kikimora'));Sfx.play('relic');
}
function kikiEscaped(){if(player.stolenSpell>=0){const n=SPELLS[spellsOf()[player.stolenSpell]].name;player.stolenSpell=-1;banner={text:tr('The Kikimora got away','Kikimora uciekła'),sub:tr(`She dropped your ${n} spell as she fled`,`Uciekając, upuściła twój czar ${n}`),t:2.2};return}const w=player.stolen;player.stolen=-1;if(w>=0)banner={text:tr('The Kikimora got away','Kikimora uciekła'),sub:tr(`She dropped your ${WEAPONS[w].name.toLowerCase()} as she fled`,`Uciekając, upuściła twój ${WEAPONS[w].name.toLowerCase()}`),t:2.2}}
function cycleWeapon(dir){const p=player;let i=nextW(p.weapon,dir);if(i===p.stolen)i=nextW(i,dir);setWeapon(i)}

// ---------- Kupala Night: on June 23 and 24 the fern flower blooms somewhere in the cellar ----------
const kupalaNight=()=>{if(/[?&]kupala/.test(location.search))return true;const d=new Date();return d.getMonth()===5&&(d.getDate()===23||d.getDate()===24)};
let fernLevel=-1;
function rollFern(){const opts=[3,4,6,7,8];fernLevel=kupalaNight()?opts[daily?hashStr(dailyKey+'fern')%opts.length:Math.floor(Math.random()*opts.length)]:-1}
function placeFern(){
  if(level!==fernLevel||player.fern)return false;
  let pt=freePoint(260);for(let i=0;i<40&&!obstacles.some(r=>rectCircleDist(r,pt.x,pt.y)<50);i++)pt=freePoint(260);
  pickups.push({x:pt.x,y:pt.y,type:'fern',t:1e9});return true;
}
function takeFern(){
  const p=player;p.fern=true;STATS.forEach(k=>p.stats[k]++);recalc();p.hp=p.d.maxHp;p.fortune=p.d.fortuneMax;
  banner={text:tr('The fern flower!','Kwiat paproci!'),sub:tr('On Kupala Night you found the flower that blooms once a year: +1 to every stat, full health and fortune','W Noc Kupały znajdujesz kwiat, który kwitnie raz w roku: +1 do każdej cechy, pełne zdrowie i fortuna'),t:3.4,keep:true};
  log(tr('Found the fern flower on Kupala Night','Kwiat paproci znaleziony w Noc Kupały'));Sfx.play('revive');burst(p.x,p.y,'#ff7ab0',40,260,4);burst(p.x,p.y,'#ffd45e',30,200,4);
}
function drawFern(k){
  const d=Math.hypot(player.x-k.x,player.y-k.y);
  if(d>150){if(Math.random()<.05){ctx.fillStyle='#ffb0d0';ctx.fillRect(Math.round(k.x/4)*4+randi(-2,2)*4,Math.round(k.y/4)*4+randi(-2,2)*4,4,4)}return}
  const a=clamp((150-d)/60,0,1);ctx.globalAlpha=a;pixGlow(ctx,k.x,k.y,34,'255,120,180',.5,4,4);drawSpr(SPR.fern,k.x,k.y,3);ctx.globalAlpha=1;
}
