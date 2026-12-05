// The main story: the cellar was dug too deep and broke open the gate of Nawia, the land of the dead.
// Marzanna, goddess of winter and death, holds it open, and the creatures of the old tales climb up through it.
// The Domowik tells the tale between bosses. Levels 26-29 are Nawia itself; Marzanna waits on level 30.
'use strict';
const GATE_LEVEL=30;
const sealedBefore=()=>{try{return+localStorage.getItem('gierka_sealed')||0}catch(e){return 0}};

// ---------- the prologue, shown on the very first run ----------
function prologue(){
  try{if(localStorage.getItem('gierka_prologue'))return;localStorage.setItem('gierka_prologue','1')}catch(e){return}
  npc=null;
  if(PL)return showTalk([[null,'Dawno temu Perun gromowładny powalił Welesa, pana podziemi. Weles wpełzł z powrotem w korzenie drzewa świata, gdzie w Nawii żyją umarli.'],
    [null,'Wioskę zbudowano na tych korzeniach. A pewnej jesieni, kopiąc piwnicę na zimową rzepę, wieśniacy wykopali za głęboko.'],
    ['Domowik','„Rozbili bramę Nawii, głupcy. A kto czekał za nią? Marzanna, bogini zimy i śmierci. Co wiosnę wsie topią jej słomianą kukłę, żeby ją przegnać. W tym roku weszła przez piwnicę.”'],
    ['Domowik','„Teraz po tych schodach wspina się każde stworzenie ze starych opowieści. Ktoś musi zejść na sam dół, aż na poziom trzydziesty, i zamknąć bramę. Poszedłbym sam, ale jestem bardzo mały. Więc: ty.”']],
    [{label:'Zejdź do piwnicy',esc:true}],'tale');
  showTalk([[null,'Long ago, Perun the thunderer struck down Weles, lord of the underworld. Weles crawled back into the roots of the world tree, where the dead live in Nawia.'],
    [null,'The village was built on top of those roots. And one autumn, digging a cellar for the winter turnips, the villagers dug too deep.'],
    ['Domowik','"They broke the gate of Nawia, the fools. And who should be waiting behind it but Marzanna, goddess of winter and death. Every spring the villages drown her straw effigy to send her away. This year she came in through the cellar."'],
    ['Domowik','"Now every creature from the old tales climbs up those stairs. Somebody has to go down, all the way to the bottom, level thirty, and close the gate. I would go myself, but I am very small. So: you."']],
    [{label:'Go down into the cellar',esc:true}],'tale');
}

// ---------- story beats: after each boss, the Domowik has news from below ----------
function storyBeat(e){if(level%5===0){offer.npc='tale';offer.npcT=1.6}}
function godLine(){
  const g=player.god;
  if(PL)return g==='perun'?'„Perun idzie z tobą. Piorun może zapieczętować to, co rozbite. Trzymaj się go.”':g==='weles'?'„Nakarmiłeś Welesa. To jego brama tam na dole, wiesz? Chce ją z powrotem i nie zapomni, kto mu ją przyniósł.”'.replace('Nakarmiłeś',gv('Nakarmiłeś','Nakarmiłaś')):'„Żaden bóg nie idzie z tobą. Wtedy zamknięcie bramy będzie cię kosztować więcej. Pomyśl o tym.”';
  if(g==='perun')return'"Perun walks with you. Thunder can seal what was broken. Keep him close."';
  if(g==='weles')return'"You fed Weles. It is his gate down there, you know. He wants it back, and he will not forget who brought it to him."';
  return'"No god walks with you. Then closing the gate will cost you more. Think on it."';
}
function beatLines(){
  const p=player,b=p.realms[level/5],house=p.house||'your house';
  if(PL){const hg=p.house?'rodu '+(HOUSE_GEN[p.house]||p.house):'twojego rodu';
    if(level===5)return[[null,'Moździerz wiedźmy leży pęknięty na podłodze, wciąż dymi.'],
      ['Domowik','„Baba Jaga nigdy nie opuszcza swojego lasu. Coś ją wypchnęło. Jej chata stoi na drodze do Nawii, a droga jest otwarta. Czuję zimny przeciąg na brodzie aż z samego dołu.”']];
    if(level===10)return[[null,'Smok nie żyje. Pod nim leży stos złota, starych monet z twarzami, których nikt już nie pamięta.'],
      ['Domowik','„To nie jego złoto. Ludzie wrzucali je dawno temu do starych studni jako ofiary dla Welesa. Smok tylko na nim spał. Był psem stróżującym, pilnował drogi w dół. Teraz nikt jej nie pilnuje.”'],
      ['Domowik','„I robi się coraz zimniej. To jej oddech, bohaterze. Marzanna się obudziła.”']];
    if(level===15)return[[null,'Od ostatniej komnaty po ścianach wpełzł szron. Z ust bucha ci para.'],
      ['Domowik',`„${ENAME[b]||'Ten tam'} wcale nie chciał z tobą walczyć. Uciekał z dołu, jak oni wszyscy. Nawet stare potwory boją się zimy, która się nie kończy.”`],['Domowik',godLine()]];
    if(level===20)return[[null,'Przez strop przebijają się blade korzenie grube jak człowiek. Są zimne w dotyku i buczą.'],
      ['Domowik','„Korzenie drzewa świata. Pod nimi leży Nawia, gdzie każdy, kto kiedykolwiek umarł, czeka na wiosnę. Marzanna stoi w bramie plecami do nich, więc i oni nie mogą wrócić do domu.”'],
      ['Domowik',godLine()]];
    if(level===25)return[[null,'Gdzieś w dole wiele głosów śpiewa starą pieśń żniwną, powoli i z daleka.'],
      ['Domowik',`„Dalej jest już sama Nawia. Nie bój się tamtejszych umarłych. Są wśród nich twoi, z ${hg}, wszyscy, którzy przed tobą zeszli tymi schodami. Będą walczyć u twego boku.”`],
      ['Domowik','„Potem brama, na poziomie trzydziestym. I ona. Przynieś coś dla rzeki, bohaterze. Zimę zawsze topiło się na wiosnę.”']];
    return[[null,'Boss pada. Piwnica ciągnie się dalej, w dół i w dół.'],['Domowik','„Brama jest zamknięta, ale piwnica jest stara i pełna różnych rzeczy. Idź ostrożnie.”']];
  }
  if(level===5)return[[null,"The witch's mortar lies cracked on the floor, still smoking."],
    ['Domowik',"\"Baba Jaga never leaves her forest. Something pushed her out. Her hut stands on the path to Nawia, and the path is open. I can feel a cold draught on my beard all the way from the bottom.\""]];
  if(level===10)return[[null,'The dragon is dead. Under him lies a hoard of gold, old coins with faces no one remembers.'],
    ['Domowik','"That is not his gold. People threw it down the old wells as offerings to Weles, long ago. The dragon only slept on it. He was a watchdog, guarding the way down. Now nothing guards it."'],
    ['Domowik','"And it is getting colder. That is her breath, hero. Marzanna is awake."']];
  if(level===15)return[[null,'Frost has crept up the walls since the last room. Your breath steams.'],
    ['Domowik',`"${ENAME[b]||'That one'} did not want to fight you. It was running from below, like all of them. Even the old monsters fear the winter that never ends."`],godLine()].map(x=>typeof x==='string'?['Domowik',x]:x);
  if(level===20)return[[null,'Pale roots as thick as a man push through the ceiling. They are cold to the touch and they hum.'],
    ['Domowik','"The roots of the world tree. Beneath them lies Nawia, where everyone who ever died is waiting for spring. Marzanna stands in the gate with her back to them, so they cannot come home either."'],
    ['Domowik',godLine()]];
  if(level===25)return[[null,'Somewhere below, many voices sing an old harvest song, slow and far away.'],
    ['Domowik',`"Next is Nawia itself. Do not be afraid of the dead down there. Your own are among them, the House of ${house}, everyone who came down these stairs before you. They will fight beside you."`],
    ['Domowik','"Then the gate, on level thirty. And her. Bring something for the river, hero. Winter has always been drowned in the spring."']];
  return[[null,'The boss falls. The cellar goes on, down and down.'],['Domowik','"The gate is closed, but the cellar is old and full of things. Go carefully."']];
}
function talkTale(){
  const p=player;Sfx.play('domowik');
  if(levelBoss==='marzanna')return ending();
  showTalk([[null,tr('The Domowik climbs onto a fallen stone, panting.','Domowik wdrapuje się, sapiąc, na zwalony kamień.')],...beatLines()],[{label:tr('Go on','Dalej'),esc:true,fn:()=>{npc.done=true;log(tr('Heard the Domowik\'s tale','Wysłuchana opowieść Domowika'))}}]);
}

// ---------- the Fields of Nawia: your ancestors fight beside you ----------
let ancT=0;
function ancestorNames(){const g=loadGraves().map(x=>x.name);return g.length?g:[PL?(player.house?`przodek z rodu ${HOUSE_GEN[player.house]||player.house}`:'przodek z twojego rodu'):`an elder of the House of ${player.house||'your house'}`]}
function updateNawia(dt){
  ancT-=dt;if(ancT>0||!enemies.some(e=>!e.dead&&e.type!=='cage'))return;ancT=rand(4,6);
  const p=player,names=ancestorNames(),who=names[randi(0,names.length-1)],a=rand(0,TAU),x=clamp(p.x+Math.cos(a)*60,WALL+20,W-WALL-20),y=clamp(p.y+Math.sin(a)*60,WALL+20,H-WALL-20);
  for(let i=0;i<2;i++)projs.push({owner:'p',type:'soul',x,y,vx:rand(-60,60),vy:-90,r:9,dmg:p.d.spellDmg*.7+10+level,pierce:1,bounce:0,hitSet:new Set(),life:6});
  burst(x,y,'#bfe6ff',20,160,3);addText(x,y-20,who,'#bfe6ff',12);Sfx.play('soul');
}

// ---------- Marzanna, goddess of winter and death ----------
let effigy=null;
function storyStart(subs){
  effigy=null;ancT=2;if(levelBoss!=='marzanna')return;
  subs.push(tr('The gate of Nawia stands open behind her. Winter pours out of it','Za nią stoi otworem brama Nawii. Wylewa się z niej zima'));
  if(player.legend)subs.push(tr("Koschei's broken needle still pricks her: she starts wounded",'Złamana igła Koszczeja wciąż ją kłuje: zaczyna ranna'));
}
function storyEnemy(o){if(o.type==='marzanna'&&player.legend)o.hp=o.maxHp*.8}
function marzannaWinter(e){
  e.p2=true;banner={text:tr('Winter falls','Nadchodzi zima'),sub:tr('A straw effigy of Marzanna lies in the room. Carry it to the river and drown it, as the villages do every spring','W komnacie leży słomiana kukła Marzanny. Zanieś ją do rzeki i utop, jak co wiosnę robią wsie'),t:3.4,keep:true};Sfx.play('frost');
  let pt=freePoint(200);for(let i=0;i<30&&pt.y>H/2;i++)pt=freePoint(200);
  effigy={x:pt.x,y:pt.y,held:false,done:false};
}
function updateEffigy(){
  if(!effigy||effigy.done)return;const p=player;
  if(!effigy.held&&Math.hypot(p.x-effigy.x,p.y-effigy.y)<p.r+14){effigy.held=true;addText(p.x,p.y-30,tr('TO THE RIVER!','DO RZEKI!'),'#ffd45e',14);Sfx.play('pickup')}
  if(effigy.held&&p.y>RIVER_Y()-30){
    effigy.done=true;const e=enemies.find(x=>x.type==='marzanna');burst(p.x,RIVER_Y(),'#9fd0ff',40,240,4);burst(p.x,RIVER_Y(),'#d8b860',20,200,3);Sfx.play('wave');
    log(tr("Drowned Marzanna's effigy in the river",'Kukła Marzanny utopiona w rzece'));achUnlock('rite');
    if(e&&!e.dead){const dmg=Math.round(e.maxHp*.25);recDealt(e,dmg);e.hp-=dmg;e.flash=.2;e.pinT=2.5;e.slowT=8;addText(e.x,e.y-e.r-24,tr('THE SPRING RITE -','WIOSENNY OBRZĘD -')+dmg,'#9df59d',18);shake=12;
      banner={text:tr('The spring rite','Wiosenny obrzęd'),sub:tr('The effigy sinks. Marzanna screams, and for a moment the ice in the walls begins to drip','Kukła tonie. Marzanna krzyczy, a lód w ścianach na chwilę zaczyna kapać'),t:2.8};if(e.hp<=0)kill(e)}
  }
}
function drawEffigy(){
  if(!effigy||effigy.done)return;const p=player,x=effigy.held?p.x+16:effigy.x,y=effigy.held?p.y-14:effigy.y+Math.round(Math.sin(performance.now()/300)*2);
  if(!effigy.held){pixGlow(ctx,x,y,30,'255,220,140',.35,4,3);shadow(x,y+14,10)}
  drawSpr(SPR.effigy,x,y,3);
}

// ---------- the ending ----------
function ending(){
  if(springEnding())return springTale();
  const p=player,g=p.god,house=p.house||'your house';npc.done=true;
  if(PL){const hg=p.house?'rodu '+(HOUSE_GEN[p.house]||p.house):'twojego rodu',hn=p.house?'Ród '+(HOUSE_GEN[p.house]||p.house):'Twój ród';
    const L=[[null,'Marzanna pada na kolana. Jej korona z sopli pęka, a za nią brama Nawii stoi otworem na szare pole pełne cichych ludzi.']];
    if(g==='perun')L.push([null,'Grzmot przetacza się w dół przez trzydzieści pięter ziemi. Piorun Peruna uderza w bramę i zgrzewa ją z dźwiękiem jak dzwon.'],
      ['Domowik','„Dotrzymał słowa! Brama jest zapieczętowana, a niebo jej dopilnuje. Wracaj do domu, bohaterze. Rzepa jest bezpieczna.”']);
    else if(g==='weles')L.push([null,'Korzenie drzewa świata się poruszają. Rogaty cień wchodzi w bramę i zarzuca sobie Marzannę na ramię jak worek zboża.'],
      ['Weles','„Moja brama. Moi umarli. Oddałeś mi ich, mały bohaterze, a Weles nie zapomina podarunków.”'.replace('Oddałeś',gv('Oddałeś','Oddałaś'))],
      [null,`Brama zamyka się od środka. Przez szparę, tuż przed tym, jak się zatrzaśnie, widzisz, jak umarli z ${hg} machają ci na pożegnanie.`]);
    else L.push([null,'Żaden bóg nie odpowiada. Brama jest za ciężka, by zamknąć ją z tej strony, więc przechodzisz przez nią i zatrzaskujesz ją z drugiej.'],
      ['Domowik','„Nie! Nie tak. ... No cóż. Powiem wiosce. Będę im mówił co roku.”'],
      [null,'Jeszcze długo potem, mówią wieśniacy, piwnica była ciepła, a spod podłogi słychać było głos bohatera śpiewającego pieśń żniwną.']);
    const ordPL=['pierwszy','drugi','trzeci'][sealedBefore()];
    L.push(['Domowik',`„${hn} zamknął bramę Nawii. ${ordPL?`To ${ordPL} raz.`:'Znowu.'} Wyryję to na piecu.”`]);
    return showTalk(L,[{label:'Brama jest zamknięta',esc:true,fn:()=>setState('won')}],'tale');
  }
  const lines=[[null,'Marzanna falls to her knees. Her crown of icicles cracks, and behind her the gate of Nawia stands open on a grey field full of quiet people.']];
  if(g==='perun')lines.push([null,'Thunder rolls down through thirty floors of earth. A bolt of Perun\'s lightning strikes the gate and welds it shut with a sound like a bell.'],
    ['Domowik','"He kept his word! The gate is sealed, and the sky will keep it that way. Go home, hero. The turnips are safe."']);
  else if(g==='weles')lines.push([null,'The roots of the world tree stir. A horned shadow steps into the gate and lifts Marzanna onto its shoulder like a sack of grain.'],
    ['Weles','"My gate. My dead. You brought them back to me, little hero, and Weles does not forget a gift."'],
    [null,'The gate closes from the inside. Through the gap, just before it shuts, you see the dead of the House of '+house+' wave goodbye.']);
  else lines.push([null,'No god answers. The gate is too heavy to close from this side, so you step through and push it shut from the other.'],
    ['Domowik','"No! Not like that. ... Well. I will tell the village. I will tell them every year."'],
    [null,'For a long time after, the villagers say, the cellar was warm, and a hero\'s voice could be heard singing the harvest song beneath the floor.']);
  const ord=['first','second','third'][sealedBefore()]||'next';
  lines.push(['Domowik',`"The House of ${house} closed the gate of Nawia. You are the ${ord} to do it. I will carve it on the stove."`]);
  showTalk(lines,[{label:'The gate is closed',esc:true,fn:()=>setState('won')}],'tale');
}
// Called from setState('won'): the run's reward and memory.
function wonScreen(){
  const p=player,first=!sealedBefore();p.sealed=true;Sfx.play('win');
  if(level>best){best=level;try{localStorage.setItem('gierka_best',best)}catch(e){}}
  const earned=Math.round((level*3+p.bosses*15+p.secrets*8+(p.legend?100:0)+200)*D().silver);vil.silver+=earned;saveVil();
  try{localStorage.setItem('gierka_sealed',sealedBefore()+1)}catch(e){}
  const graves=loadGraves();graves.unshift({name:heroTitle(),level,killer:'',legend:!!p.legend,sealed:true,gen:p.gen,diff:p.diff});try{localStorage.setItem('gierka_graves',JSON.stringify(graves.slice(0,6)))}catch(e){}
  if(!daily){fam.gen=p.gen;fam.parent={name:heroTitle(),dom:domStat()};fam.sealed=(fam.sealed||0)+1;saveFam()}
  else{const db=Math.max(level,dailyBest());try{localStorage.setItem('gierka_daily_'+dailyKey,db)}catch(e){}}
  log(tr('Closed the gate of Nawia','Brama Nawii zamknięta'));
  const end=p.spring?tr('Dziewanna closed the gate herself, and spring walked home with you.','Dziewanna sama zamknęła bramę, a wiosna wróciła z tobą do domu.'):PL?(p.god==='perun'?'Grom Peruna zapieczętował bramę.':p.god==='weles'?'Weles odebrał swoją bramę i swoich umarłych.':`${gv('Zamknąłeś','Zamknęłaś')} bramę od drugiej strony.`)
    :p.god==='perun'?"Perun's thunder sealed the gate.":p.god==='weles'?'Weles took back his gate and his dead.':'You closed the gate from the other side.';
  overlay.innerHTML=`<h2>${tr('The gate is closed','Brama jest zamknięta')}</h2><p class="proverb">${end} ${tr(`Spring comes to the village${first?' for the first time in a year':' again'}.`,`Do wioski ${first?'po raz pierwszy od roku przychodzi wiosna':'znów przychodzi wiosna'}.`)}</p>${daily?dailyBoard():''}${journal()}${runSummary()}<p style="color:#ffd45e">${tr(`+${earned} silver for the village (you have ${vil.silver})`,`+${earned} srebra dla wioski (masz ${vil.silver})`)}</p>${relicRow()}
    <div class="fort">${p.god?`<button class="btn" data-act="onward">${tr('Keep descending','Schodź dalej')}</button>`:''}<button class="btn alt" data-act="village">${tr('The village','Wioska')}</button><button class="btn alt" data-act="start">${tr('New run','Nowa wyprawa')}</button></div>
    <p>${tr('The cellar goes on below the gate. Keep descending for an endless run: your tale is already told.','Pod bramą piwnica ciągnie się dalej. Schodź niżej w niekończącej się wyprawie: twoja opowieść jest już opowiedziana.')}</p>`;
}
