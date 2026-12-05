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
  ['Without hands and without an axe, it built a little hut.','A bird, its nest',tr('The Domowik','Domowik'),'The frost'],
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

if(PL)RIDDLES.splice(0,RIDDLES.length,
  ['Powiedz mi, bohaterze: jak z lnu robi się płótno?','Sieją, rwą, moczą, łamią, czeszą, przędą i tkają','Ścina się go kosą i suszy w piecu','Gotuje się go w mleku, aż zbieleje'],
  ['Co biegnie cały dzień, a nigdy nie opuszcza swojego łożyska?','Rzeka','Zając','Wiatr'],
  ['Ma żelazny język, a śpiewa tylko, gdy się go uderzy.','Dzwon kościelny','Kowal','Kukułka'],
  ['Szary jak popiół, wspina się do nieba bez nóg.','Dym','Wilk','Czapla'],
  ['Im więcej z niego zabierasz, tym większy się staje.','Dół','Bochenek chleba','Księżyc'],
  ['Sto koszul nosi, a żadna nie ma guzika.','Kapusta','Biskup','Strach na wróble'],
  ['Bez rąk, bez siekiery zbudował chatkę.','Ptak, swoje gniazdo','Domowik','Mróz'],
  ['Bez rąk, bez nóg, a maluje okna.','Mróz','Deszcz','Dziecko'],
  ['Nie jest ogniem, a parzy.','Pokrzywa','Bursztyn','Światło księżyca'],
  ['Czerwona panna siedzi w ciemności, a warkocz ma na ulicy.','Marchewka','Rusałka','Lis'],
  ['Dwaj bracia mieszkają po dwóch stronach drogi i nigdy się nie widzą.','Oczy','Słońce i księżyc','Dwa kamienie młyńskie'],
  ['Mała skrzyneczka bez zamka i bez wieka, a w środku złoto.','Jajko','Ul','Trumna'],
  ['Leci bez skrzydeł, płacze bez oczu.','Chmura burzowa','Duch','Sowa'],
  ['Co jest najszybsze na świecie?','Myśl','Sokół','Koń w galopie'],
  ['Co jest najsłodsze na świecie?','Sen','Miód','Poziomki'],
  ['Co jest najbogatsze na świecie?','Ziemia','Skarbiec królewski','Skarb Koszczeja'],
  ['Im więcej tego, tym mniej widzisz.','Ciemność','Złoto','Lata'],
  ['Rodzi się w wodzie i wody się boi.','Sól','Ryba','Rusałka'],
  ['Południe to moja godzina. Co robi mądry żniwiarz, gdy chodzę po polach?','Odpoczywa w cieniu, aż przejdę','Dalej żnie żyto','Śpiewa głośno, by mnie przepłoszyć'],
  ['Ma łoże, a nigdy nie śpi, ma usta, a nigdy nie je.','Rzeka','Studnia','Grób']);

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
  if(kind==='noon'){setBanner({text:'Południca',sub:tr('The Noon Witch bars the doors. Answer her riddle (F)','Południca zagradza drzwi. Odpowiedz na jej zagadkę (F)'),t:3,keep:true});Sfx.play('noon')}
  else if(kind==='fate'){setBanner({text:tr('The Rodzanice','Rodzanice'),sub:tr('Three sisters spin the thread of your fate (F)','Trzy siostry przędą nić twojego losu (F)'),t:3});Sfx.play('fate')}
  else if(kind==='gods'){setBanner({text:tr('Perun and Weles','Perun i Weles'),sub:tr('Two old gods wait for an offering (F)','Dwaj starzy bogowie czekają na ofiarę (F)'),t:3});Sfx.play('fate')}
  else if(kind==='bard'){setBanner({text:tr('The Gusłar','Gusłar'),sub:tr('A wandering bard tunes his gusle (F)','Wędrowny grajek stroi swoje gęśle (F)'),t:2.6});Sfx.play('fate')}
  else if(kind==='skarb')Sfx.play('domowik');
  else if(kind==='devil'){setBanner({text:tr('A stranger in red','Nieznajomy w czerwieni'),sub:tr('A well-dressed nobleman waits by the wall, smiling (F)','Elegancki szlachcic czeka pod ścianą i się uśmiecha (F)'),t:2.6});Sfx.play('devil')}
  else if(kind==='tale'){setBanner({text:tr('The Domowik','Domowik'),sub:levelBoss==='marzanna'?tr('The gate stands open. The Domowik is waiting (F)','Brama stoi otworem. Domowik czeka (F)'):tr('The house spirit has news from below (F)','Duch domowy ma wieści z dołu (F)'),t:3,keep:true});Sfx.play('domowik')}
  else{setBanner({text:tr('The Domowik','Domowik'),sub:tr('The house spirit wants a word (F)','Duch domowy chce zamienić słowo (F)'),t:2.6});Sfx.play('domowik')}
}
const NPC_NAME={tale:'Domowik',noon:'Południca',dom:'Domowik',fate:'Rodzanice',skarb:'Skarbnik',bard:'Gusłar',gods:tr('Perun and Weles','Perun i Weles'),devil:'Boruta'};
// Is the hero behind this grave name a woman? (Polish women's first names here end in -a.)
const femName=n=>/a$/.test(String(n||'').split(' ')[0]);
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
  if(reply)showTalk(reply,[{label:tr('Go on','Dalej'),esc:true}]);else if(state==='talk'){setState('play');if(npc&&npc.done)vanish()}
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
  showTalk(PL?[[null,'Na kamieniu siedzi stary górnik z latarnią. Oczy błyszczą mu jak węgiel.'],['Skarbnik','„Jestem Skarbnik i wszystko pod ziemią należy do mnie. Walcz uczciwie, bohaterze. Oczyść tę komnatę bez jednego draśnięcia, a mój skarb będzie twój. Polejesz krew, a zatrzymam go.”']]:[[null,'An old miner with a lantern sits on a rock. His eyes glint like coal.'],['Skarbnik','"I am the Skarbnik, and everything under the earth is mine. Fight fair, hero. Clear this room without a single scratch, and my hoard is yours. Bleed, and I keep it."']],[{label:tr('Go on','Dalej'),esc:true}]);
}
function skarbFail(){
  if(!npc||npc.kind!=='skarb'||npc.done)return;npc.done=true;addText(npc.x,npc.y-44,tr('"Tsk."','„Cmok.”'),'#ffb347',15);
  setBanner({text:tr('The Skarbnik turns away','Skarbnik się odwraca'),sub:tr('You bled, so he keeps his hoard','Polała się krew, więc zatrzymuje skarb'),t:2});log(tr('Bled in front of the Skarbnik','Krew przelana na oczach Skarbnika'));setTimeout(()=>{if(npc&&npc.kind==='skarb')vanish()},900);
}
function skarbReward(){
  const p=player;npc.done=true;p.secrets++;log(tr("Won the Skarbnik's hoard",'Zdobyty skarb Skarbnika'));Sfx.play('relic');
  if(relicPool().length)pickups.push({x:npc.x,y:npc.y+20,type:'relic',t:60});
  for(let i=0;i<2;i++)pickups.push({x:npc.x+rand(-24,24),y:npc.y+rand(10,30),type:'coin',t:30});
  setBanner({text:tr("The Skarbnik's hoard",'Skarb Skarbnika'),sub:tr('"Not a scratch on you. Take it, you earned it."',`„Ani zadrapania. Bierz, ${gv('zasłużyłeś','zasłużyłaś')}.”`),t:2.6});vanish();
}

// ---------- the Gusłar: a wandering bard who sings of the dead and of what waits below ----------
function talkBard(){
  const p=player,g=loadGraves().slice(0,3),nb=nextBoss();Sfx.play('fate');
  const verses=PL?(g.length?g.map(x=>{const f=femName(x.name);return x.legend?`<i>Śpiewam o tym, jak ${x.name} ${f?'złamała':'złamał'} igłę Nieśmiertelnego / i ${f?'wróciła':'wrócił'} na górę, do światła.</i>`:`<i>Śpiewam o tym, jak ${x.name} ${f?'zeszła':'zszedł'} na poziom ${x.level} / i w ciemności ${f?'spotkała':'spotkał'} swego zabójcę: ${x.killer}.</i>`})
    :['<i>Śpiewam o Koszczeju Nieśmiertelnym, którego śmierć śpi w igle, / igła w jaju, jajo w kaczce, kaczka w zającu, / a zając w żelaznej skrzyni.</i>'])
    :g.length?g.map(x=>x.legend?`<i>Sing of ${x.name}, who broke the needle of the Deathless, / and walked back up into the light.</i>`:`<i>Sing of ${x.name}, who went down to level ${x.level}, / and met ${x.killer} in the dark.</i>`)
    :['<i>Sing of Koschei the Deathless, whose death sleeps in a needle, / the needle in an egg, the egg in a duck, the duck in a hare, / the hare in an iron chest.</i>'];
  showTalk([[null,tr('An old man with a gusle on his knee draws the bow across one string and sings.','Starzec z gęślami na kolanie przeciąga smyczkiem po jednej strunie i śpiewa.')],...verses.map(v=>['Gusłar',v]),['Gusłar',`<i>${tr('And you who walk here now, remember: / on level','A ty, co tu teraz idziesz, pamiętaj: / na poziomie')} ${nb.lv}, ${ENAME[nb.id]}. ${BOSS_INFO[nb.id][0].toUpperCase()+BOSS_INFO[nb.id].slice(1)}.</i>`]],[
    {label:tr('Thank him (you deal 15% more damage to the next boss)','Podziękuj mu (zadajesz następnemu bossowi o 15% więcej obrażeń)'),fn:()=>{p.bardBoss=true;npc.done=true;log(tr('Heard the song of the Gusłar','Wysłuchana pieśń Gusłara'));return[['Gusłar',tr('"Go well. I will make a verse about you too, one way or another."','„Idź z Bogiem. O tobie też ułożę zwrotkę, tak czy inaczej.”')]]}},
    {label:tr('Toss him a fortune coin for a merry tune (heal 40% HP)','Rzuć mu monetę fortuny za wesołą melodię (leczy 40% zdrowia)'),disabled:p.fortune<1,fn:()=>{p.fortune--;p.bardBoss=true;p.hp=Math.min(p.d.maxHp,p.hp+Math.round(p.d.maxHp*.4));npc.done=true;Sfx.play('coin');log(tr('Paid the Gusłar for a merry tune','Zapłata dla Gusłara za wesołą melodię'));return[['Gusłar',tr('He plays a wild dance tune. Your tired legs start to tap on their own.','Gra dzikiego oberka. Zmęczone nogi same zaczynają przytupywać.')],[null,tr('<span style="color:#9df59d">Healed 40% HP. You also deal 15% more damage to the next boss.</span>','<span style="color:#9df59d">Wyleczono 40% zdrowia. Zadajesz też następnemu bossowi o 15% więcej obrażeń.</span>')]]}},
    {label:tr('Walk on','Idź dalej'),esc:true}
  ]);
}

// ---------- Perun and Weles: choose one of the two old gods for the rest of the run ----------
function talkGods(){
  const p=player;Sfx.play('fate');
  showTalk(PL?[[null,'Dwa rzeźbione posągi stoją twarzą w twarz. Perun gromowładny, ze złotem na wąsach, i Weles z podziemi, rogaty i zielony od mchu. Walczą ze sobą od początku świata. Tylko jeden przyjmie twoją ofiarę.'],
    ['Perun','„Uderzaj ze mną, a niebo uderzy z tobą. Gdy dojdziesz do rozbitej bramy, zapieczętuję ją.”'],['Weles','„Służ mi, a umarli będą służyć tobie. Brama na dole jest moja. Oddaj mi ją.”']]:[[null,'Two carved idols stand face to face. Perun of the thunder, gold on his moustache, and Weles of the underworld, horned and green with moss. They have fought since the world began. Only one will take your offering.'],
    ['Perun','"Strike with me, and the sky strikes with you. When you reach the broken gate, I will seal it."'],['Weles','"Serve me, and the dead will serve you. The gate below is mine. Bring it back to me."']],[
    {label:tr("Perun: every 5th hit calls down lightning on up to 3 enemies and shocks them",'Perun: co 5. trafienie sprowadza piorun na maks. 3 wrogów i ich poraża'),fn:()=>chooseGod('perun')},
    {label:tr('Weles: slain enemies may rise as souls that hunt their own kind','Weles: zabici wrogowie mogą powstać jako dusze, które polują na swoich'),fn:()=>chooseGod('weles')},
    {label:tr('Bow to neither','Nie kłaniaj się żadnemu'),esc:true,fn:()=>{npc.done=true;return[[null,tr('The idols stare past you. Some other hero will choose.','Posągi patrzą gdzieś obok ciebie. Wybierze jakiś inny bohater.')]]}}
  ]);
}
function chooseGod(g){
  const p=player;p.god=g;npc.done=true;Sfx.play('relic');log(tr(`Made an offering to ${g==='perun'?'Perun':'Weles'}`,`Ofiara złożona: ${g==='perun'?'Perun':'Weles'}`));
  burst(p.x,p.y,g==='perun'?'#ffe98a':'#8ee07a',34,240,4);
  return g==='perun'?[['Perun',tr('Thunder rolls somewhere far above the cellar. "Good. Now hit something."','Gdzieś daleko nad piwnicą przetacza się grzmot. „Dobrze. A teraz w coś uderz.”')]]:[['Weles',tr('The moss on the idol stirs. "The dead remember who fed them."','Mech na posągu się porusza. „Umarli pamiętają, kto ich karmił.”')]];
}

// ---------- Południca: answer the riddle or suffer the noon heat ----------
function talkNoon(){
  const p=player;if(!npc.riddle){reseed('N'+level);const pool=RIDDLES.map((r,i)=>i).filter(i=>!p.riddles.has(i));const idx=pool.length?pool[randi(0,pool.length-1)]:randi(0,RIDDLES.length-1);
    p.riddles.add(idx);const r=RIDDLES[idx];npc.riddle={q:r[0],a:shuffle([{t:r[1],ok:true},{t:r[2]},{t:r[3]}])}}
  const r=npc.riddle;Sfx.play('noon');
  showTalk([[null,tr('A tall woman in white, a sickle in her hand. The air shimmers with heat around her.','Wysoka kobieta w bieli, z sierpem w dłoni. Powietrze wokół niej drga od żaru.')],['Południca',tr(`"Noon is my hour, and this is my field. Nobody passes until they answer me. ${r.q}"`,`„Południe to moja godzina, a to moje pole. Nikt nie przejdzie, póki mi nie odpowie. ${r.q}”`)]],
    r.a.map(a=>({label:a.t,fn:()=>answerNoon(a.ok)})));
}
function answerNoon(ok){
  const p=player;npc.done=true;
  if(ok){p.extraPick++;p.fortune=Math.min(p.d.fortuneMax,p.fortune+1);log(tr('Answered the riddle of Południca','Zagadka Południcy rozwiązana'));Sfx.play('relic');
    return[['Południca',tr('"Hm. A clever one. Go on, then, before the sun moves."','„Hm. Bystrzacha. No to idź, zanim słońce się przesunie.”')],[null,tr('<span style="color:#9df59d">Right! You get an extra upgrade pick and +1 fortune.</span>','<span style="color:#9df59d">Dobrze! Dostajesz dodatkowy wybór ulepszenia i +1 fortunę.</span>')]]}
  const loss=Math.min(p.hp-1,Math.round(p.hp*.25));p.hp-=loss;p.noonCurse=CURSE_IDS[randi(0,CURSE_IDS.length-1)];shake=10;Sfx.play('hurt');log(tr('Gave Południca the wrong answer','Zła odpowiedź dla Południcy'));
  return[['Południca',tr('"Wrong!" Her sickle flashes in the light.','„Źle!” Jej sierp błyska w świetle.')],[null,`<span style="color:#ff8a7a">${tr(`You lose ${loss} HP to the noon heat, and the next room is cursed: ${CURSES[p.noonCurse].name}.`,`Południowy żar odbiera ci ${loss} zdrowia, a następna komnata jest przeklęta: ${CURSES[p.noonCurse].name}.`)}</span>`]];
}

// ---------- the Domowik: feed him and he guards you; ignore him and he sulks ----------
function domLines(){
  const g=loadGraves(),lines=[];
  if(PL){
    if(!dom.met)lines.push('„No proszę, kolejny schodzi do mojej piwnicy. Jestem Domowik. Pilnuję tego domu, na górze i na dole. Zostaw monetę staremu duchowi, a będę ci trzymał ciemność z dala od pleców.”');
    else if(dom.grudge>=3)lines.push('„O. To <i>ty</i>. Ten, co się nigdy nie dzieli. Schowałem ci mikstury, wiesz? Może oddam. A może nie.”');
    else if(dom.fed>=5)lines.push('„Mój ulubieniec! Siadaj, siadaj, nagrzałem ci kamienie. Nikt inny tak nie pamięta starych obyczajów jak ty.”');
    else lines.push(['„Znowu ty? Schody skrzypią coraz głośniej.”','„Uważaj na stopień, gryzie. Jak wszystko tutaj.”','„Buty zdejmij. Dopiero co zamiotłem piwnicę. Kości nie licz.”'][dom.met%3]);
    const mem=[];
    if(g[0]){const f=femName(g[0].name);mem.push(`„${g[0].name}... ${f?'Znałem ją':'Znałem go'}. ${g[0].legend?`${f?'Złamała':'Złamał'} igłę Koszczeja, wiesz? Wszystkim opowiadałem.`:`Na poziomie ${g[0].level} ${f?'dopadł ją':'dopadł go'} zabójca: ${g[0].killer}. Nie idź tą samą drogą.`}”`)}
    if(dom.deaths>=2)mem.push(`„Widziałem już, jak tymi schodami schodzi ${dom.deaths} bohaterów. Dla każdego robię karb na piecu.”`);
    if(vil.shrine)mem.push('„Wioska postawiła kapliczkę. Dobrze. Starzy bogowie zauważają takie rzeczy.”');
    if(vil.smith)mem.push('„Wasz kowal kuje całą noc. Nie mogę spać. Powiedz mu.”');
    if(vil.herb)mem.push('„Zielarka zostawia mi teraz spodeczek mleka. <i>Ona</i> ma maniery.”');
    if(daily)mem.push('„Dziś piwnica jest taka sama dla każdego, kto przyjdzie. Dziwne czasy.”');
    if(mem.length)lines.push(mem[Math.floor(Math.random()*mem.length)]);
    return lines;
  }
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
  showTalk([[null,tr('A little old man, covered in grey hair, peers up at you from behind a barrel.','Mały staruszek, cały porośnięty siwym włosem, zerka na ciebie zza beczki.')],...lines.map(t=>['Domowik',t])],[
    {label:tr(`Leave him a fortune coin (he wards you for ${rooms} rooms)`,`Zostaw mu monetę fortuny (osłania cię przez ${rooms} ${plN(rooms,'komnatę','komnaty','komnat')})`),disabled:p.fortune<1,fn:()=>{
      p.fortune--;dom.fed++;dom.grudge=0;saveDom();p.ward=rooms;p.spite=false;npc.done=true;log(tr('Left a coin for the Domowik','Moneta zostawiona dla Domowika'));Sfx.play('coin');
      return[['Domowik',PL?(dom.fed===1?`„Moneta! Dobrze cię ${gv('wychowali','wychowali')}. Idź, będę za tobą.”`:dom.fed>=5?'„Dla ciebie zawsze. Nic cię nie tknie, póki patrzę.”':'„He, he. Dobrze, dobrze. Będę pilnował twoich pleców.”'):dom.fed===1?'"A coin! You were raised right. Go, I will be behind you."':dom.fed>=5?'"For you, always. Nothing touches you while I watch."':'"Heh. Good, good. I will be watching your back."'],[null,`<span style="color:#ffd45e">${tr(`The first hit in each of the next ${rooms} rooms is blocked.`,`Pierwszy cios w każdej z następnych ${rooms} komnat jest blokowany.`)}</span>`]]}},
    {label:tr('Walk past him','Przejdź obok'),esc:true,fn:()=>{
      dom.grudge++;saveDom();npc.done=true;log(tr('Ignored the Domowik','Domowik zignorowany'));
      if(dom.grudge>=3){p.spite=true;return[['Domowik',tr('"Fine. <i>Fine.</i> See how many potions you find now."','„Dobrze. <i>Dobrze.</i> Zobaczymy, ile mikstur teraz znajdziesz.”')],[null,tr('<span style="color:#ff8a7a">The Domowik sulks. Enemies drop half as many potions this run.</span>','<span style="color:#ff8a7a">Domowik się dąsa. W tej wyprawie wrogowie zostawiają o połowę mniej mikstur.</span>')]]}
      return[['Domowik',dom.grudge===2?tr('"Twice now. I am counting, you know."','„Już drugi raz. Liczę, wiesz?”'):tr('"Hmph. Stingy hero."',`„Hmf. ${gv('Skąpy bohater','Skąpa bohaterka')}.”`)]]}}
  ]);
}

// ---------- the Rodzanice: three sisters who spin, measure and cut your thread ----------
function nextBoss(){const nb=level%5?Math.ceil(level/5)*5:level+5;return{lv:nb,id:bossFor(nb)}}
function talkFate(){
  const p=player,nb=nextBoss(),fl=FUSIONS.filter(f=>F(f.id));Sfx.play('fate');
  if(PL){var past=`„Uprzędłam twoją nić. ${gv('Zszedłeś','Zeszłaś')} do tej piwnicy jako ${p.name} i od tamtej pory ${gv('pokonałeś','pokonałaś')} ${kills} jej stworzeń.”`,
    now=`„Ja ją mierzę. Żyjesz z ${['miecza','łuku','czaru'][favIdx()]} i z ${SI[domStat()].gen.toLowerCase()}${fl.length?`, a w twojej krwi płynie ${fl[0].name}`:''}.”`,
    end=`„Ja trzymam nożyce. Na poziomie ${nb.lv} czeka na ciebie ${ENAME[nb.id]}: ${BOSS_INFO[nb.id]}. Wybierz swoją nić, a zobaczę, jak długo się ciągnie.${level<GATE_LEVEL?` Na samym dnie, na poziomie ${GATE_LEVEL}, stoi otworem brama Nawii. Czy twoja nić do niej sięgnie, nawet my nie widzimy.`:''}”`}
  else var past=`"I spun your thread. You came into this cellar as ${p.name}, and ${kills} of its creatures have fallen to you since."`;
  if(!PL)var now=`"I measure it. You live by the ${WEAPONS[favIdx()].name.toLowerCase()} and your ${SI[domStat()].name.toLowerCase()}${fl.length?`, and ${fl[0].name} runs through your blood`:''}."`;
  if(!PL)var end=`"I hold the shears. On level ${nb.lv}, ${ENAME[nb.id]} waits for you: ${BOSS_INFO[nb.id]}. Choose your thread, and I will see how long it runs.${level<GATE_LEVEL?` At the very bottom, on level ${GATE_LEVEL}, the gate of Nawia stands open. Whether your thread reaches it, even we cannot see.`:''}"`;
  const pool=relicPool();
  showTalk([[null,tr('Three women sit at a spinning wheel. Their thread glows gold, red and black.','Przy kołowrotku siedzą trzy kobiety. Ich nić lśni złotem, czerwienią i czernią.')],[tr('The first sister','Pierwsza siostra'),past],[tr('The second sister','Druga siostra'),now],[tr('The third sister','Trzecia siostra'),end]],[
    {label:tr('Gold thread: +2 Luck and full fortune','Złota nić: +2 do Szczęścia i pełna fortuna'),fn:()=>{p.stats.luk+=2;recalc();p.fortune=p.d.fortuneMax;return fate('gold',tr('"Luck follows you like a dog now."','„Szczęście chodzi teraz za tobą jak pies.”'))}},
    {label:tr('Red thread: +2 Strength, but 15% less max HP','Czerwona nić: +2 do Siły, ale o 15% mniej maks. zdrowia'),fn:()=>{p.stats.str+=2;p.hpMult*=.85;recalc();p.hp=Math.min(p.hp,p.d.maxHp);return fate('red',tr('"Strong blood, and less of it."','„Mocna krew, tylko mniej jej.”'))}},
    {label:tr('Black thread: a relic now, but the next boss has 40% more health','Czarna nić: relikwia teraz, ale następny boss ma o 40% więcej zdrowia'),disabled:!pool.length,fn:()=>{p.doom=true;grantRelic(pool[randi(0,pool.length-1)],false);return fate('black',tr(`"Take your gift. ${ENAME[nb.id]} will be stronger for it."`,`„Bierz swój dar. Za to ${ENAME[nb.id]} będzie silniejszy.”`))}},
    {label:tr('Touch none of the threads','Nie dotykaj żadnej nici'),esc:true,fn:()=>{npc.done=true;p.metFate=true;return[[tr('The third sister','Trzecia siostra'),tr('"As you wish. The thread runs on without you."','„Jak chcesz. Nić biegnie dalej bez ciebie.”')]]}}
  ]);
}
function fate(c,say){
  const p=player;npc.done=true;p.metFate=true;log(tr(`Chose the ${c} thread of the Rodzanice`,`Wybrana nić Rodzanic: ${{gold:'złota',red:'czerwona',black:'czarna'}[c]}`));Sfx.play('relic');
  burst(p.x,p.y,{gold:'#ffd45e',red:'#ff5a5a',black:'#8a7aa0'}[c],30,220,4);
  return[[tr('The third sister','Trzecia siostra'),say]];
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
  const t=near?(n.kind==='noon'?tr('F · ANSWER','F · ODPOWIEDZ'):tr('F · TALK','F · ROZMOWA')):NPC_NAME[n.kind].toUpperCase(),ty=n.y-(n.kind==='noon'||n.kind==='gods'?54:40);
  ctx.textAlign='center';ctx.font='700 10px Silkscreen,monospace';ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeText(t,n.x,ty);ctx.fillStyle=near?'#ffd45e':'#c9c4d6';ctx.fillText(t,n.x,ty);
}
