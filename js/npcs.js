// Folklore NPCs with their own dialogue: Południca the Noon Witch, the Domowik and the Rodzanice.
// They appear when a room is cleared. Talk to them with F; the dialogue box offers numbered choices.
'use strict';
let npc=null,talkOpts=[];

// ---------- Południca's riddles: [question, right answer, wrong, wrong] ----------
const RIDDLES=[
  ['Tell me, hero: how is flax made into linen?','Sown, pulled, soaked, broken, combed, spun and woven','Cut with a scythe and dried in the oven','Boiled in milk until it turns white'],
  ['What runs all day and never leaves its bed?','A river','A hare','The wind'],
  ['It has an iron tongue and sings only when it is struck.','A church bell','A blacksmith','A cuckoo'],
  ['Grey as ash, it climbs to the sky without legs.','Smoke','A wolf','A heron'],
  ['The more you take from it, the bigger it grows.','A pit','A loaf of bread','The moon'],
  ['It wears a hundred shirts and not one has a button.','A cabbage','A bishop','A scarecrow'],
  ['Without hands and without an axe, it built a little hut.','A bird, its nest','The Domowik','The frost'],
  ['Without hands, without feet, it paints the windows.','The frost','The rain','A child'],
  ['It is not fire, yet it burns.','A nettle','Amber','Moonlight'],
  ['A red maiden sits in the dark, and her braid hangs out in the street.','A carrot','A rusałka','A fox'],
  ['Two brothers live across the road and never see each other.','The eyes','The sun and the moon','Two millstones'],
  ['A little chest with no lock and no lid, and gold inside.','An egg','A beehive','A coffin'],
  ['It flies without wings and weeps without eyes.','A storm cloud','A ghost','An owl'],
  ['What is the fastest thing in the world?','A thought','A falcon','A galloping horse'],
  ['What is the sweetest thing in the world?','Sleep','Honey','Wild strawberries'],
  ['What is the richest thing in the world?','The earth','A king\'s treasury','Koschei\'s hoard'],
  ['The more of it there is, the less you see.','Darkness','Gold','Years'],
  ['It is born in water and it fears water.','Salt','A fish','A rusałka'],
  ['Noon is my hour. What does a wise reaper do when I walk the fields?','Rests in the shade until I pass','Keeps reaping the rye','Sings loudly to scare me away'],
  ['It has a bed but never sleeps, and a mouth but never eats.','A river','A well','A grave']
];

// ---------- the Domowik remembers you between runs ----------
let dom={met:0,fed:0,grudge:0,deaths:0};try{Object.assign(dom,JSON.parse(localStorage.getItem('gierka_domowik')||'{}'))}catch(e){}
const saveDom=()=>{try{localStorage.setItem('gierka_domowik',JSON.stringify(dom))}catch(e){}};
function domDeath(){dom.deaths++;saveDom()}

// ---------- appearance ----------
// Called from startLevel: decides which spirit, if any, waits in this room.
function rollNpc(){
  if(level===1)return'dom';
  if(levelBoss)return null;
  if(!player.metFate&&level>=6&&(rng()<.5||level>=8)){player.metFate=true;return'fate'}
  if(!player.metGods&&level>=3&&level<=9&&(rng()<.3||level===9)){player.metGods=true;return'gods'}
  if(level>=4&&player.pacts<2&&rng()<.14)return'devil';
  if(level>=4&&rng()<.12)return'skarb';
  if(level>=2&&rng()<.12)return'bard';
  if(level>=3&&rng()<.2)return'noon';
  return null;
}
function spawnNpc(kind){
  let pt=freePoint(110);for(let i=0;i<30&&(pt.y<WALL+150||traps.some(t=>Math.hypot(t.x-pt.x,t.y-pt.y)<60));i++)pt=freePoint(110);
  npc={kind,x:pt.x,y:pt.y,done:false,t:0};bookSee(kind==='tale'?'dom':kind);
  burst(pt.x,pt.y,NPC_C[kind],26,200,4);
  if(kind==='noon'){setBanner({text:'Południca',sub:'The Noon Witch bars the doors. Answer her riddle (F)',t:3,keep:true});Sfx.play('noon')}
  else if(kind==='fate'){setBanner({text:'The Rodzanice',sub:'Three sisters spin the thread of your fate (F)',t:3});Sfx.play('fate')}
  else if(kind==='gods'){setBanner({text:'Perun and Weles',sub:'Two old gods wait for an offering (F)',t:3});Sfx.play('fate')}
  else if(kind==='bard'){setBanner({text:'The Gusłar',sub:'A wandering bard tunes his gusle (F)',t:2.6});Sfx.play('fate')}
  else if(kind==='skarb')Sfx.play('domowik');
  else if(kind==='devil'){setBanner({text:'A stranger in red',sub:'A well-dressed nobleman waits by the wall, smiling (F)',t:2.6});Sfx.play('devil')}
  else if(kind==='tale'){setBanner({text:'The Domowik',sub:levelBoss==='marzanna'?'The gate stands open. The Domowik is waiting (F)':'The house spirit has news from below (F)',t:3,keep:true});Sfx.play('domowik')}
  else{setBanner({text:'The Domowik',sub:'The house spirit wants a word (F)',t:2.6});Sfx.play('domowik')}
}
const NPC_NAME={tale:'Domowik',noon:'Południca',dom:'Domowik',fate:'Rodzanice',skarb:'Skarbnik',bard:'Gusłar',gods:'Perun and Weles',devil:'Boruta'};
const NPC_C={tale:'#c8a070',noon:'#fff6c8',fate:'#ffd45e',dom:'#c8a070',skarb:'#ffb347',bard:'#e0c090',gods:'#9fe0a0',devil:'#ff3b3b'};
const npcNear=()=>npc&&!npc.done&&Math.hypot(player.x-npc.x,player.y-npc.y)<(npc.kind==='fate'||npc.kind==='gods'?90:70);
// The doors stay shut while Południca waits for an answer.
const npcBlocksDoors=()=>offer.npc==='noon'||offer.npc==='tale'||!!(npc&&(npc.kind==='noon'||npc.kind==='tale')&&!npc.done);

// ---------- the dialogue box ----------
function portrait(kind){
  const one={noon:SPR.noon,dom:SPR.domowik,tale:SPR.domowik,skarb:SPR.skarb,bard:SPR.bard,devil:SPR.boruta}[kind];if(one)return one.img.toDataURL();
  const list=kind==='fate'?SPR.fates:[SPR.perun,SPR.weles],c=document.createElement('canvas');c.width=list.length*14;c.height=16;const g=c.getContext('2d');
  list.forEach((s,i)=>g.drawImage(s.img,i*14-1,0));return c.toDataURL();
}
// lines: array of [speaker, text]. opts: [{label, fn, disabled, esc}] — fn returns the reply, or nothing to close.
function showTalk(lines,opts,kind){
  state='talk';mouse.down=false;overlay.className='';talkOpts=opts;const k=kind||npc.kind;
  overlay.innerHTML=`<div class="talk ${k}"><img class="face${k==='fate'||k==='gods'?' wide':''}" src="${portrait(k)}" alt=""><div><h3>${NPC_NAME[k]}</h3>${lines.map(([who,t])=>`<p>${who?`<b>${who}:</b> `:''}${t}</p>`).join('')}</div></div>
    <div class="opts">${opts.map((o,i)=>`<button class="btn alt" data-opt="${i}" ${o.disabled?'disabled':''}><span class="n">${i+1}</span> ${o.label}</button>`).join('')}</div>`;
  (overlay.querySelector('[data-opt]:not([disabled])')||overlay.querySelector('.btn')).focus();
}
function talkChoice(i){
  if(state!=='talk')return;const o=talkOpts[i];if(!o||o.disabled)return;Sfx.play('select');
  const reply=o.fn&&o.fn();
  if(reply)showTalk(reply,[{label:'Go on',esc:true}]);else if(state==='talk'){setState('play');if(npc&&npc.done)vanish()}
}
function talkEsc(){const i=talkOpts.findIndex(o=>o.esc);if(i>=0)talkChoice(i)}
function vanish(){if(!npc)return;burst(npc.x,npc.y,NPC_C[npc.kind],30,200,4);npc=null}
function talkNpc(){
  if(!npcNear()||state!=='play')return;
  ({tale:talkTale,noon:talkNoon,dom:talkDom,fate:talkFate,skarb:talkSkarb,bard:talkBard,gods:talkGods,devil:talkDevil})[npc.kind]();
}

// ---------- the Skarbnik: keeper of buried treasure, who rewards a clean fight ----------
// He appears when the room opens; clear it without losing any HP and his hoard is yours.
function talkSkarb(){
  showTalk([[null,'An old miner with a lantern sits on a rock. His eyes glint like coal.'],['Skarbnik','"I am the Skarbnik, and everything under the earth is mine. Fight fair, hero. Clear this room without a single scratch, and my hoard is yours. Bleed, and I keep it."']],[{label:'Go on',esc:true}]);
}
function skarbFail(){
  if(!npc||npc.kind!=='skarb'||npc.done)return;npc.done=true;addText(npc.x,npc.y-44,'"Tsk."','#ffb347',15);
  setBanner({text:'The Skarbnik turns away',sub:'You bled, so he keeps his hoard',t:2});log('Bled in front of the Skarbnik');setTimeout(()=>{if(npc&&npc.kind==='skarb')vanish()},900);
}
function skarbReward(){
  const p=player;npc.done=true;p.secrets++;log("Won the Skarbnik's hoard");Sfx.play('relic');
  if(relicPool().length)pickups.push({x:npc.x,y:npc.y+20,type:'relic',t:60});
  for(let i=0;i<2;i++)pickups.push({x:npc.x+rand(-24,24),y:npc.y+rand(10,30),type:'coin',t:30});
  setBanner({text:"The Skarbnik's hoard",sub:'"Not a scratch on you. Take it, you earned it."',t:2.6});vanish();
}

// ---------- the Gusłar: a wandering bard who sings of the dead and of what waits below ----------
function talkBard(){
  const p=player,g=loadGraves().slice(0,3),nb=nextBoss();Sfx.play('fate');
  const verses=g.length?g.map(x=>x.legend?`<i>Sing of ${x.name}, who broke the needle of the Deathless, / and walked back up into the light.</i>`:`<i>Sing of ${x.name}, who went down to level ${x.level}, / and met ${x.killer} in the dark.</i>`)
    :['<i>Sing of Koschei the Deathless, whose death sleeps in a needle, / the needle in an egg, the egg in a duck, the duck in a hare, / the hare in an iron chest.</i>'];
  showTalk([[null,'An old man with a gusle on his knee draws the bow across one string and sings.'],...verses.map(v=>['Gusłar',v]),['Gusłar',`<i>And you who walk here now, remember: / on level ${nb.lv}, ${ENAME[nb.id]}. ${BOSS_INFO[nb.id][0].toUpperCase()+BOSS_INFO[nb.id].slice(1)}.</i>`]],[
    {label:'Thank him (you deal 15% more damage to the next boss)',fn:()=>{p.bardBoss=true;npc.done=true;log('Heard the song of the Gusłar');return[['Gusłar','"Go well. I will make a verse about you too, one way or another."']]}},
    {label:'Toss him a fortune coin for a merry tune (heal 40% HP)',disabled:p.fortune<1,fn:()=>{p.fortune--;p.bardBoss=true;p.hp=Math.min(p.d.maxHp,p.hp+Math.round(p.d.maxHp*.4));npc.done=true;Sfx.play('coin');log('Paid the Gusłar for a merry tune');return[['Gusłar','He plays a wild dance tune. Your tired legs start to tap on their own.'],[null,'<span style="color:#9df59d">Healed 40% HP. You also deal 15% more damage to the next boss.</span>']]}},
    {label:'Walk on',esc:true}
  ]);
}

// ---------- Perun and Weles: choose one of the two old gods for the rest of the run ----------
function talkGods(){
  const p=player;Sfx.play('fate');
  showTalk([[null,'Two carved idols stand face to face. Perun of the thunder, gold on his moustache, and Weles of the underworld, horned and green with moss. They have fought since the world began. Only one will take your offering.'],
    ['Perun','"Strike with me, and the sky strikes with you. When you reach the broken gate, I will seal it."'],['Weles','"Serve me, and the dead will serve you. The gate below is mine. Bring it back to me."']],[
    {label:"Perun: every 5th hit calls down lightning on up to 3 enemies and shocks them",fn:()=>chooseGod('perun')},
    {label:'Weles: slain enemies may rise as souls that hunt their own kind',fn:()=>chooseGod('weles')},
    {label:'Bow to neither',esc:true,fn:()=>{npc.done=true;return[[null,'The idols stare past you. Some other hero will choose.']]}}
  ]);
}
function chooseGod(g){
  const p=player;p.god=g;npc.done=true;Sfx.play('relic');log(`Made an offering to ${g==='perun'?'Perun':'Weles'}`);
  burst(p.x,p.y,g==='perun'?'#ffe98a':'#8ee07a',34,240,4);
  return g==='perun'?[['Perun','Thunder rolls somewhere far above the cellar. "Good. Now hit something."']]:[['Weles','The moss on the idol stirs. "The dead remember who fed them."']];
}

// ---------- Południca: answer the riddle or suffer the noon heat ----------
function talkNoon(){
  const p=player;if(!npc.riddle){reseed('N'+level);const pool=RIDDLES.map((r,i)=>i).filter(i=>!p.riddles.has(i));const idx=pool.length?pool[randi(0,pool.length-1)]:randi(0,RIDDLES.length-1);
    p.riddles.add(idx);const r=RIDDLES[idx];npc.riddle={q:r[0],a:shuffle([{t:r[1],ok:true},{t:r[2]},{t:r[3]}])}}
  const r=npc.riddle;Sfx.play('noon');
  showTalk([[null,'A tall woman in white, a sickle in her hand. The air shimmers with heat around her.'],['Południca',`"Noon is my hour, and this is my field. Nobody passes until they answer me. ${r.q}"`]],
    r.a.map(a=>({label:a.t,fn:()=>answerNoon(a.ok)})));
}
function answerNoon(ok){
  const p=player;npc.done=true;
  if(ok){p.extraPick++;p.fortune=Math.min(p.d.fortuneMax,p.fortune+1);log('Answered the riddle of Południca');Sfx.play('relic');
    return[['Południca','"Hm. A clever one. Go on, then, before the sun moves."'],[null,'<span style="color:#9df59d">Right! You get an extra upgrade pick and +1 fortune.</span>']]}
  const loss=Math.min(p.hp-1,Math.round(p.hp*.25));p.hp-=loss;p.noonCurse=CURSE_IDS[randi(0,CURSE_IDS.length-1)];shake=10;Sfx.play('hurt');log('Gave Południca the wrong answer');
  return[['Południca','"Wrong!" Her sickle flashes in the light.'],[null,`<span style="color:#ff8a7a">You lose ${loss} HP to the noon heat, and the next room is cursed: ${CURSES[p.noonCurse].name}.</span>`]];
}

// ---------- the Domowik: feed him and he guards you; ignore him and he sulks ----------
function domLines(){
  const g=loadGraves(),lines=[];
  if(!dom.met)lines.push('"So, another one comes down into my cellar. I am the Domowik. I keep this house, above and below. Leave a coin for an old spirit and I will keep the dark off your back."');
  else if(dom.grudge>=3)lines.push('"Oh. It is <i>you</i>. The one who never shares. I hid your potions, you know. Maybe I will give them back. Maybe I won\'t."');
  else if(dom.fed>=5)lines.push('"My favourite! Sit, sit, I warmed the stones for you. Nobody else remembers the old ways like you do."');
  else lines.push(['"Back again? The stairs creak louder every time."','"Mind the step, it bites. So does everything else down here."','"Shoes off. I just swept the cellar. Never mind the bones."'][dom.met%3]);
  const mem=[];
  if(g[0])mem.push(`"${g[0].name}... I knew them. ${g[0].legend?'They broke Koschei\'s needle, you know. I told everyone.':`${g[0].killer[0].toUpperCase()+g[0].killer.slice(1)} took them on level ${g[0].level}. Don't go the same way.`}"`);
  if(dom.deaths>=2)mem.push(`"That makes ${dom.deaths} heroes I have watched go down these stairs. I keep a notch for each one on the stove."`);
  if(vil.shrine)mem.push('"The village built a shrine. Good. The old gods notice such things."');
  if(vil.smith)mem.push('"Your smith hammers all night. I cannot sleep. Tell him."');
  if(vil.herb)mem.push('"The herb woman leaves me a saucer of milk now. <i>She</i> has manners."');
  if(daily)mem.push('"Today the cellar is the same for everyone who comes. Strange days."');
  if(mem.length)lines.push(mem[Math.floor(Math.random()*mem.length)]);
  return lines;
}
function talkDom(){
  const p=player,lines=domLines(),rooms=dom.fed>=5?4:3;dom.met++;saveDom();Sfx.play('domowik');
  showTalk([[null,'A little old man, covered in grey hair, peers up at you from behind a barrel.'],...lines.map(t=>['Domowik',t])],[
    {label:`Leave him a fortune coin (he wards you for ${rooms} rooms)`,disabled:p.fortune<1,fn:()=>{
      p.fortune--;dom.fed++;dom.grudge=0;saveDom();p.ward=rooms;p.spite=false;npc.done=true;log('Left a coin for the Domowik');Sfx.play('coin');
      return[['Domowik',dom.fed===1?'"A coin! You were raised right. Go, I will be behind you."':dom.fed>=5?'"For you, always. Nothing touches you while I watch."':'"Heh. Good, good. I will be watching your back."'],[null,`<span style="color:#ffd45e">The first hit in each of the next ${rooms} rooms is blocked.</span>`]]}},
    {label:'Walk past him',esc:true,fn:()=>{
      dom.grudge++;saveDom();npc.done=true;log('Ignored the Domowik');
      if(dom.grudge>=3){p.spite=true;return[['Domowik','"Fine. <i>Fine.</i> See how many potions you find now."'],[null,'<span style="color:#ff8a7a">The Domowik sulks. Enemies drop half as many potions this run.</span>']]}
      return[['Domowik',dom.grudge===2?'"Twice now. I am counting, you know."':'"Hmph. Stingy hero."']]}}
  ]);
}

// ---------- the Rodzanice: three sisters who spin, measure and cut your thread ----------
function nextBoss(){const nb=level%5?Math.ceil(level/5)*5:level+5;return{lv:nb,id:bossFor(nb)}}
function talkFate(){
  const p=player,nb=nextBoss(),fl=FUSIONS.filter(f=>F(f.id));Sfx.play('fate');
  const past=`"I spun your thread. You came into this cellar as ${p.name}, and ${kills} of its creatures have fallen to you since."`;
  const now=`"I measure it. You live by the ${WEAPONS[favIdx()].name.toLowerCase()} and your ${SI[domStat()].name.toLowerCase()}${fl.length?`, and ${fl[0].name} runs through your blood`:''}."`;
  const end=`"I hold the shears. On level ${nb.lv}, ${ENAME[nb.id]} waits for you: ${BOSS_INFO[nb.id]}. Choose your thread, and I will see how long it runs.${level<GATE_LEVEL?` At the very bottom, on level ${GATE_LEVEL}, the gate of Nawia stands open. Whether your thread reaches it, even we cannot see.`:''}"`;
  const pool=relicPool();
  showTalk([[null,'Three women sit at a spinning wheel. Their thread glows gold, red and black.'],['The first sister',past],['The second sister',now],['The third sister',end]],[
    {label:'Gold thread: +2 Luck and full fortune',fn:()=>{p.stats.luk+=2;recalc();p.fortune=p.d.fortuneMax;return fate('gold','"Luck follows you like a dog now."')}},
    {label:'Red thread: +2 Strength, but 15% less max HP',fn:()=>{p.stats.str+=2;p.hpMult*=.85;recalc();p.hp=Math.min(p.hp,p.d.maxHp);return fate('red','"Strong blood, and less of it."')}},
    {label:'Black thread: a relic now, but the next boss has 40% more health',disabled:!pool.length,fn:()=>{p.doom=true;grantRelic(pool[randi(0,pool.length-1)],false);return fate('black',`"Take your gift. ${ENAME[nb.id]} will be stronger for it."`)}},
    {label:'Touch none of the threads',esc:true,fn:()=>{npc.done=true;p.metFate=true;return[['The third sister','"As you wish. The thread runs on without you."']]}}
  ]);
}
function fate(c,say){
  const p=player;npc.done=true;p.metFate=true;log(`Chose the ${c} thread of the Rodzanice`);Sfx.play('relic');
  burst(p.x,p.y,{gold:'#ffd45e',red:'#ff5a5a',black:'#8a7aa0'}[c],30,220,4);
  return[['The third sister',say]];
}

// ---------- drawing ----------
function drawNpc(){
  const n=npc,now=performance.now(),near=npcNear(),bob=Math.floor(now/400)%2?-2:0;
  if(n.kind==='noon'){
    pixGlow(ctx,n.x,n.y-6,60,'255,244,200',.28+.08*Math.sin(now/200),4,4);shadow(n.x,n.y+20,14);
    drawSpr(SPR.noon,n.x,n.y-10+bob,3);
    // the sickle
    const sx=Math.round(n.x)+22,sy=Math.round(n.y)-14+bob;ctx.fillStyle='#5e3c1c';ctx.fillRect(sx,sy,4,22);
    ctx.fillStyle='#d4dae4';[[0,-4],[4,-8],[8,-8],[12,-4],[14,0],[14,4]].forEach(([dx,dy])=>ctx.fillRect(sx+dx,sy+dy,4,4));ctx.fillStyle='#fff';ctx.fillRect(sx+8,sy-8,2,2);
    if(Math.random()<.4)particles.push({x:n.x+rand(-20,20),y:n.y+rand(-30,20),vx:0,vy:-30,life:.5,max:.5,c:'#fff6c8',size:3});
  }else if(n.kind==='skarb'){
    const lit=!n.done;pixGlow(ctx,n.x+20,n.y-4,lit?70:30,'255,180,80',lit?.35:.15,4,4);shadow(n.x,n.y+20,14);
    drawSpr(SPR.skarb,n.x,n.y-8+bob,3);ctx.fillStyle='#3a2410';ctx.fillRect(Math.round(n.x)+16,Math.round(n.y)-8,8,12);ctx.fillStyle=Math.floor(now/160)%3?'#ffd45e':'#ffe98a';ctx.fillRect(Math.round(n.x)+18,Math.round(n.y)-6,4,8);
  }else if(n.kind==='bard'){
    pixGlow(ctx,n.x,n.y,44,'255,210,150',.22,4,3);shadow(n.x,n.y+20,14);drawSpr(SPR.bard,n.x,n.y-8+bob,3);
    ctx.fillStyle='#8a5a2a';ctx.fillRect(Math.round(n.x)-26,Math.round(n.y)-2,10,14);ctx.fillRect(Math.round(n.x)-22,Math.round(n.y)-18,3,16);ctx.fillStyle='#e8dcc0';ctx.fillRect(Math.round(n.x)-21,Math.round(n.y)-16,1,24);
    if(Math.random()<.04)addText(n.x+rand(-20,20),n.y-30,'♪','#ffd45e',14);
  }else if(n.kind==='gods'){
    pixGlow(ctx,n.x-26,n.y-8,54,'255,233,138',.22,4,3);pixGlow(ctx,n.x+26,n.y-8,54,'140,224,122',.22,4,3);
    shadow(n.x-26,n.y+22,12);shadow(n.x+26,n.y+22,12);drawSpr(SPR.perun,n.x-26,n.y-6,3);drawSpr(SPR.weles,n.x+26,n.y-6,3);
    if(Math.floor(now/90)%37===0){ctx.fillStyle='#ffe98a';ctx.fillRect(Math.round(n.x)-28,Math.round(n.y)-60,4,14)}
  }else if(n.kind==='devil'){
    pixGlow(ctx,n.x,n.y,50,'255,60,60',.22+.06*Math.sin(now/150),4,3);shadow(n.x,n.y+20,14);drawSpr(SPR.boruta,n.x,n.y-8+bob,3);
    if(Math.random()<.15)particles.push({x:n.x+rand(-10,10),y:n.y+18,vx:rand(-10,10),vy:-25,life:.6,max:.6,c:'#7a6a6a',size:3});
  }else if(n.kind==='dom'||n.kind==='tale'){
    pixGlow(ctx,n.x,n.y,40,'255,190,120',.25,4,3);shadow(n.x,n.y+14,12);
    drawSpr(SPR.domowik,n.x,n.y-8+bob,3);
  }else{
    pixGlow(ctx,n.x,n.y-6,80,'255,212,94',.18,4,4);
    const cols=['#ffd45e','#ff5a5a','#5a4a70'];
    for(let i=0;i<3;i++){const x=n.x+(i-1)*34;shadow(x,n.y+20,12);drawSpr(SPR.fates[i],x,n.y-8+(Math.floor(now/400+i)%2?-2:0),3)}
    // the glowing thread runs between their hands
    for(let i=0;i<2;i++){const x0=n.x+(i-1)*34+10,y0=n.y-4;ctx.fillStyle=cols[i+1];for(let s=0;s<4;s++)ctx.fillRect(x0+s*4,y0+Math.round(Math.sin(now/300+s+i)*2),4,2)}
  }
  const t=near?(n.kind==='noon'?'F · ANSWER':'F · TALK'):NPC_NAME[n.kind].toUpperCase(),ty=n.y-(n.kind==='noon'||n.kind==='gods'?54:40);
  ctx.textAlign='center';ctx.font='700 10px Silkscreen,monospace';ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeText(t,n.x,ty);ctx.fillStyle=near?'#ffd45e':'#c9c4d6';ctx.fillText(t,n.x,ty);
}
