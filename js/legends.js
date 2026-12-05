// Legends: the family line of heroes, Boruta's blood pacts (after Pan Twardowski) and Smok Wawelski with the sulfur sheep.
'use strict';

// ---------- the family line: each new hero is the heir of the last one ----------
const HOUSES=['Wilk','Sokół','Dąb','Mróz','Grom','Kruk','Jastrząb','Lis','Niedźwiedź','Żuraw','Kowal','Bartnik'];
let fam=null;try{fam=JSON.parse(localStorage.getItem('gierka_family')||'null')}catch(e){}
if(!fam||!fam.house)fam={house:HOUSES[Math.floor(Math.random()*HOUSES.length)],gen:0,parent:null,killers:[],feud:null};
const saveFam=()=>{try{localStorage.setItem('gierka_family',JSON.stringify(fam))}catch(e){}};
// The house name after 'rodu' in Polish: ród Wilka, ród Dębu.
const HOUSE_GEN={Wilk:'Wilka',Sokół:'Sokoła',Dąb:'Dębu',Mróz:'Mrozu',Grom:'Gromu',Kruk:'Kruka',Jastrząb:'Jastrzębia',Lis:'Lisa',Niedźwiedź:'Niedźwiedzia',Żuraw:'Żurawia',Kowal:'Kowala',Bartnik:'Bartnika'};
const houseOf=h=>PL?'rodu '+(HOUSE_GEN[h]||h):'the House of '+h;
const LINE={str:'the Strong',dex:'the Swift',mag:'the Wise',luk:'the Lucky'};

// Called from newGame. Daily runs leave the family out, so everyone starts equal.
function startHeir(){
  const p=player;p.house=fam.house;p.gen=daily?0:fam.gen+1;p.heirOf=null;p.feud=daily?null:fam.feud;p.feudKills=0;
  p.name=p.name+' '+fam.house;
  if(daily||!fam.parent)return;
  p.heirOf=fam.parent.name;p.stats[fam.parent.dom]++;recalc();p.hp=p.d.maxHp;
}
function heirLine(){
  const p=player;if(daily)return '';const s=[];
  if(p.heirOf)s.push(tr(`Heir of ${p.heirOf} · +1 ${SI[fam.parent.dom].name} from the ${LINE[fam.parent.dom].replace("the ","")} line`,`${gv('Dziedzic','Dziedziczka')} po: ${p.heirOf} · +1 do ${SI[fam.parent.dom].gen} po przodku`));
  if(p.feud)s.push(tr(`Blood feud: your house has sworn revenge on ${ENAME[p.feud]||p.feud}`,`Krwawa waśń: twój ród przysiągł zemstę. Wróg: ${ENAME[p.feud]||p.feud}`));
  return s.join(' · ');
}
// Called on death: the next hero inherits from this one. Three deaths to the same killer start a blood feud.
function familyDeath(){
  if(daily)return;const p=player;
  fam.gen=p.gen;fam.parent={name:heroTitle(),dom:domStat()};
  fam.killers=[p.lastHitBy||'',...fam.killers].slice(0,3);
  if(!fam.feud&&fam.killers.length===3&&fam.killers[0]&&ETYPES[fam.killers[0]]&&fam.killers.every(k=>k===fam.killers[0]))fam.feud=fam.killers[0];
  saveFam();
}
const feudMult=e=>player.feud&&e.type===player.feud?1.3:1;
// Avenge a boss by slaying it; avenge a common foe by slaying 20 of its kind in one run.
function feudKill(e){
  const p=player;if(!p.feud||e.type!==p.feud)return;p.feudKills++;
  if(isBoss(e)||p.feudKills>=20){
    banner={text:tr('The feud is avenged','Waśń pomszczona'),sub:tr(`The House of ${fam.house} has its revenge on ${ENAME[e.type]}. +1 fortune`,`Ród ${HOUSE_GEN[fam.house]||fam.house} ma swoją zemstę. Wróg: ${ENAME[e.type]}. +1 fortuna`),t:3,keep:true};
    p.fortune=Math.min(p.d.fortuneMax,p.fortune+1);log(tr(`Avenged the House of ${fam.house} on ${ENAME[e.type]}`,`Pomszczony ród ${HOUSE_GEN[fam.house]||fam.house}. Wróg: ${ENAME[e.type]}`));Sfx.play('win');
    p.feud=null;fam.feud=null;fam.killers=[];saveFam();
  }
}
function houseLine(){
  if(!fam.gen)return '';
  return PL?`<p style="color:#d8c49a">Ród ${HOUSE_GEN[fam.house]||fam.house} · ${fam.gen+1}. pokolenie${fam.sealed?` · <span style="color:#9fe8ff">zamknął bramę Nawii${fam.sealed>1?` ${fam.sealed} razy`:''}</span>`:''}${fam.feud?` · <span style="color:#ff8a7a">krwawa waśń: ${ENAME[fam.feud]}</span>`:''}</p>`
    :`<p style="color:#d8c49a">The House of ${fam.house} · generation ${fam.gen+1}${fam.sealed?` · <span style="color:#9fe8ff">closed the gate of Nawia${fam.sealed>1?` ${fam.sealed} times`:''}</span>`:''}${fam.feud?` · <span style="color:#ff8a7a">blood feud with ${ENAME[fam.feud]}</span>`:''}</p>`;
}

// ---------- Boruta's blood pacts ----------
// Every pact grants its boon at once, but hides a clause. Three levels later Boruta comes to collect.
// Defeat him before he escapes and the contract burns, as Pan Twardowski tricked the devil.
const PACTS={
  power:{name:'Pact of power',boon:'+25% damage with every weapon',clause:'he takes 30% of your max HP for good',
    give:p=>{p.devilDmg=1.25},take:p=>{p.hpMult*=.7;recalc()}},
  life:{name:'Pact of a second life',boon:'once, when you would die, you rise again with half your HP',clause:'he takes two of your relics',
    give:p=>{p.devilLife=true},take:p=>{for(let i=0;i<2;i++){const own=RELIC_IDS.filter(id=>R(id)&&!RELICS[id].boss);if(!own.length)break;const id=own[Math.floor(Math.random()*own.length)];p.relics[id]--}recalc()}},
  riches:{name:'Pact of riches',boon:'+2 max fortune, and your fortune is filled',clause:'every one of your stats drops by 1',
    give:p=>{p.devilFortune=2;recalc();p.fortune=p.d.fortuneMax},take:p=>{STATS.forEach(k=>p.stats[k]=Math.max(1,p.stats[k]-1));recalc()}},
  knowledge:{name:'Pact of knowledge',boon:'+2 to your two lowest stats',clause:'your next three rooms are cursed',
    give:p=>{[...STATS].sort((a,b)=>p.stats[a]-p.stats[b]).slice(0,2).forEach(k=>p.stats[k]+=2);recalc()},take:p=>{p.devilCurses=3}}
};
if(PL)for(const[k,name,boon,clause]of[
  ['power','Pakt mocy','+25% obrażeń każdą bronią','zabiera na zawsze 30% twojego maks. zdrowia'],
  ['life','Pakt drugiego życia','raz, zamiast śmierci, wstajesz z połową zdrowia','zabiera dwie twoje relikwie'],
  ['riches','Pakt bogactwa','+2 do maks. fortuny, a twoja fortuna zostaje napełniona','każda twoja cecha spada o 1'],
  ['knowledge','Pakt wiedzy','+2 do twoich dwóch najsłabszych cech','twoje trzy następne komnaty są przeklęte']])Object.assign(PACTS[k],{name,boon,clause});
function talkDevil(){
  const p=player;if(!npc.offer){const ids=shuffle(Object.keys(PACTS));npc.offer=ids.slice(0,2)}Sfx.play('devil');
  showTalk(PL?[[null,'Szlachcic w pięknym czerwonym żupanie kłania się odrobinę za nisko. Spod poły jego kontusza kopyto drapie kamień.'],
    ['Boruta','„Boruta, do usług. Bohater taki jak ty zasługuje na więcej niż ta wilgotna piwnica. Podpisz, a będzie twoje. Atrament to tylko kropla krwi.”'],
    [null,'<i>Pod każdym cyrografem biegnie linijka drobnego druku, zbyt małego i rozmazanego, by go odczytać.</i>']]:[[null,'A nobleman in a fine red żupan bows a little too low. Under the hem of his coat, a hoof scrapes the stone.'],
    ['Boruta','"Boruta, at your service. A hero like you deserves more than this damp cellar. Sign, and it is yours. The ink is only a drop of blood."'],
    [null,'<i>Below each contract runs a line of fine print, too small and too smudged to read.</i>']],[
    ...npc.offer.map(id=>({label:`${PACTS[id].name}: ${PACTS[id].boon}`,fn:()=>signPact(id)})),
    {label:tr('Refuse and cross yourself','Odmów i przeżegnaj się'),esc:true,fn:()=>{npc.done=true;return[['Boruta',tr('"Pity. I will be around, I always am."','„Szkoda. Będę w pobliżu, zawsze jestem.”')]]}}
  ]);
}
function signPact(id){
  const p=player,k=PACTS[id];npc.done=true;p.pacts++;k.give(p);
  const due=level+3+(((level+3)%5)===0?1:0);p.debts.push({id,due});
  log(tr(`Signed ${k.name.toLowerCase()} with Boruta`,`Podpisany z Borutą: ${k.name.toLowerCase()}`));Sfx.play('curse');burst(p.x,p.y,'#ff3b3b',30,200,4);
  return[['Boruta',tr(`"Splendid! I will drop by to collect. Say, on level ${due}?"`,`„Wyśmienicie! Wpadnę odebrać należność. Powiedzmy, na poziomie ${due}?”`)],[null,`<span style="color:#ff8a7a">${tr(`You gain: ${k.boon}. The fine print stays unreadable.`,`Zyskujesz: ${k.boon}. Drobny druk pozostaje nieczytelny.`)}</span>`]];
}
// Called from startLevel: Boruta arrives when a debt falls due.
function borutaDue(subs){
  const p=player,d=p.debts.find(x=>x.due===level);if(!d)return;
  spawnQueue.unshift('boruta');p.collecting=d;
  subs.push(tr(`Boruta has come to collect: ${PACTS[d.id].clause}. Kill him before he escapes and the contract burns`,`Boruta przyszedł po należność: ${PACTS[d.id].clause}. Zabij go, zanim ucieknie, a cyrograf spłonie`));Sfx.play('devil');
}
function borutaBeaten(){
  const p=player,d=p.collecting;if(!d)return;p.debts=p.debts.filter(x=>x!==d);p.collecting=null;
  banner={text:tr('The contract burns','Cyrograf płonie'),sub:tr(`Like Pan Twardowski, you cheated the devil. You keep ${PACTS[d.id].boon.split(',')[0].toLowerCase()} and owe nothing`,`Jak pan Twardowski, ${gv('wykiwałeś','wykiwałaś')} diabła. Zachowujesz dar (${PACTS[d.id].boon.split(',')[0].toLowerCase()}) i nic nie jesteś winien`),t:3.2,keep:true};
  log(tr('Outwitted Boruta and burned the contract','Boruta wykiwany, cyrograf spalony'));Sfx.play('win');
  for(let i=0;i<2;i++)pickups.push({x:player.x+rand(-30,30),y:player.y+rand(-30,30),type:'coin',t:20});
}
function borutaEscaped(){
  const p=player,d=p.collecting;if(!d)return;p.debts=p.debts.filter(x=>x!==d);p.collecting=null;PACTS[d.id].take(p);
  banner={text:tr('Boruta collects','Boruta odbiera należność'),sub:tr(`The fine print said: ${PACTS[d.id].clause}`,`Drobny druk mówił: ${PACTS[d.id].clause}`),t:3.2,keep:true};log(tr(`Boruta collected his due: ${PACTS[d.id].clause}`,`Boruta odebrał należność: ${PACTS[d.id].clause}`));Sfx.play('lose');
}

// ---------- Smok Wawelski and the sulfur sheep ----------
// The dragon is the boss of level 10. A sheep stuffed with sulfur waits on one level from 6 to 9.
// Bring it and the dragon eats it, drinks the river until he bursts, and you fight what is left of him.
let sheepLevel=-1,bait=null;
function rollSheep(){const o=[6,7,8,9];sheepLevel=o[daily?hashStr(dailyKey+'sheep')%4:Math.floor(Math.random()*4)]}
function placeSheep(subs){
  if(level!==sheepLevel||player.sheep)return;const pt=freePoint(220);
  pickups.push({x:pt.x,y:pt.y,type:'sheep',t:1e9});subs.push(tr('A sheep stuffed with sulfur is tied up here. Somebody meant it for a dragon','Uwiązano tu owcę wypchaną siarką. Ktoś przeznaczył ją dla smoka'));
}
function takeSheep(){
  player.sheep=true;banner={text:tr('The sulfur sheep','Siarczana owca'),sub:tr('The cobbler Skuba stuffed it with sulfur for the dragon of Wawel. Bring it to level 10','Szewczyk Skuba wypchał ją siarką dla smoka wawelskiego. Zanieś ją na poziom 10'),t:3,keep:true};
  log(tr('Picked up the sulfur sheep','Zabrana siarczana owca'));Sfx.play('relic');
}
const RIVER_Y=()=>H-WALL-26;
function startSmok(subs){
  bait=null;if(levelBoss!=='smok')return;
  if(player.sheep){player.sheep=false;bait={x:W/2+(Math.random()<.5?-220:220),y:WALL+140,eaten:false};subs.push(tr('You toss the sulfur sheep into the dragon\'s path','Rzucasz siarczaną owcę na drogę smoka'));log(tr('Fed the sulfur sheep to Smok Wawelski','Smok Wawelski nakarmiony siarczaną owcą'))}
  else subs.push(tr('He is at full strength. The legend says a sulfur sheep would have helped','Jest w pełni sił. Legenda mówi, że pomogłaby siarczana owca'));
}
function drawRiver(){
  if(levelBoss!=='smok'&&levelBoss!=='marzanna')return;const y=RIVER_Y(),now=performance.now();
  for(let x=WALL;x<W-WALL;x+=8){const w=Math.round(Math.sin(x/40+now/400)*2)*2;ctx.fillStyle='#1e4a6a';ctx.fillRect(x,y-6+w,8,26);ctx.fillStyle='#3e7aa8';ctx.fillRect(x,y-6+w,8,4);if((x/8+Math.floor(now/200))%9===0){ctx.fillStyle='#9fd0ff';ctx.fillRect(x,y+4+w,4,2)}}
  if(bait&&!bait.eaten){shadow(bait.x,bait.y+12,12);drawSpr(SPR.sheep,bait.x,bait.y,3);ctx.fillStyle='#ffd45e';if(Math.random()<.3)ctx.fillRect(Math.round(bait.x+rand(-12,12)),Math.round(bait.y+rand(-8,8)),2,2)}
}
