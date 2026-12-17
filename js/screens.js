// Overlay screens: title, pause, death, upgrades, relics, gambling, shop, doors, village.
'use strict';
// ---------- overlay screens ----------
function setState(s){state=s;mouse.down=false;
  if(s==='play'){overlay.className='hidden';overlay.innerHTML='';return}
  overlay.className='';
  if(s==='title')overlay.className='title';
  if(s==='title')overlay.innerHTML=tr(`<h2>Nawia's Gate</h2><p>The villagers dug their cellar too deep and broke the gate of Nawia, the land of the dead. Marzanna, goddess of winter and death, holds it open, and every creature of the old tales climbs up the stairs. Go down to level ${GATE_LEVEL} and close the gate.</p><p>Choose a class below: it fights utopce, strzygi, wisps and leshy with one weapon and three spells of its own. After every room, choose an upgrade to Strength, Dexterity, Magic or Luck. A boss waits every fifth level, and later bosses counter your strongest stat.</p>`,
    `<h2>Brama Nawii</h2><p>Wieśniacy wykopali piwnicę zbyt głęboko i rozbili bramę Nawii, krainy umarłych. Marzanna, bogini zimy i śmierci, trzyma ją otwartą, a po schodach wspina się każde stworzenie ze starych opowieści. Zejdź na poziom ${GATE_LEVEL} i zamknij bramę.</p><p>Wybierz klasę poniżej: walczy z utopcami, strzygami, ognikami i leszymi jedną bronią i trzema własnymi czarami. Po każdej komnacie wybierz ulepszenie Siły, Zręczności, Magii lub Szczęścia. Co piąty poziom czeka boss, a późniejsi bossowie kontrują twoją najsilniejszą cechę.</p>`)+`
    ${controlsHtml()}
    ${newsBox()}${best?`<p>${tr('Best: level','Rekord: poziom')} ${best}${dailyBest()?` · ${tr("today's daily best: level",'dzisiejszy rekord dnia: poziom')} ${dailyBest()}`:''}</p>`:''}${savedRunLine()?`<div class="fort lead"><button class="btn" data-act="continue">${tr('Continue','Kontynuuj')}: ${savedRunLine().name}, ${tr('level','poziom')} ${savedRunLine().level}</button></div>`:''}<div class="fort lead"><button class="btn${savedRunLine()?' alt':''}" data-act="start">${savedRunLine()?tr('New run (abandons the saved one)','Nowa wyprawa (porzuca zapisaną)'):tr('Enter the dungeon','Zejdź do lochu')}</button><button class="btn" data-act="daily">${tr('Daily dungeon','Loch dnia')} · ${CALLS[dailyCalling()].name}</button><button class="btn alt" data-act="village">${tr('The village','Wioska')}${vil.silver?` · ${vil.silver} ${tr('silver','srebra')}`:''}</button></div>${kupalaNight()?`<p style="color:#ff9ac8">${tr('Tonight is Kupala Night. Somewhere in the cellar, the fern flower blooms.','Dziś Noc Kupały. Gdzieś w piwnicy kwitnie kwiat paproci.')}</p>`:''}${seasonTitle()}${diffRow()}${callRow()}<div class="fort lead3"><button class="btn alt" data-act="book">${tr('The Book of the Cellar','Księga Piwnicy')} · ${bookCount()}/${BOOK_N}</button><button class="btn alt" data-act="chronicle">${tr('The Chronicle','Kronika')} · ${achCount()}/${ACH.length}</button><button class="btn alt" data-act="settings">${tr('Settings','Ustawienia')}</button><button class="btn alt" data-act="full">${fullTxt()}</button></div>${houseLine()}<p>${tr('The daily dungeon has the same rooms and the same calling for everyone today. Records are kept in this browser.','Loch dnia ma dziś te same komnaty i to samo powołanie dla wszystkich. Rekordy są zapisywane w tej przeglądarce.')}</p>${graveyard()}`;
  else if(s==='won'){clearRun();chronRecord(true);wonScreen()}
  else if(s==='paused')overlay.innerHTML=`<h2>${tr('Paused','Pauza')}</h2>${proverb()}${statLine()}${comboList()}${fusionList()}${relicList()}<div class="fort"><button class="btn" data-act="resume">${tr('Resume','Wznów')}</button>${practice?`<button class="btn alt" data-act="leave-yard">${tr('Leave the yard','Opuść plac')}</button>`:''}<button class="btn alt" data-act="book">${tr('The Book','Księga')}</button><button class="btn alt" data-act="settings">${tr('Settings','Ustawienia')}</button><button class="btn alt" data-act="full">${fullTxt()}</button></div><p>${tr('Your run is saved each time you step through a door.','Wyprawa zapisuje się za każdym razem, gdy przechodzisz przez drzwi.')}</p>`;
  else if(s==='dead'){
    Sfx.play('dead');deathReplay();domDeath();clearRun();chronRecord(false);
    saveBest();
    // past the gate, only the levels beyond it pay
    const p=player;let earned;if(p.sealed){earned=Math.round(Math.max(0,level-GATE_LEVEL)*5*D().silver);vil.silver+=earned;saveVil()}else earned=earnSilver();
    if(!p.sealed){addGrave({killer:killerName()});familyDeath()}
    let dline='';
    if(daily){const db=saveDaily();dline=`<p style="color:#ffd45e">${tr('Daily dungeon','Loch dnia')} ${dailyKey} · ${tr('your best today: level','twój dzisiejszy rekord: poziom')} ${db}</p>${dailyBoard()}`}
    else saveGhost();
    overlay.innerHTML=`<h2>${tr('You have fallen',gv('Poległeś','Poległaś'))}</h2>${proverb()}${dline}${journal()}${runSummary()}<p style="color:#c9c4d6">${tr(`+${earned} silver for the village (you have ${vil.silver})`,`+${earned} srebra dla wioski (masz ${vil.silver})`)}</p>${relicRow()}<div class="fort"><button class="btn" data-act="again">${tr('Try again','Spróbuj ponownie')}</button><button class="btn alt" data-act="village">${tr('The village','Wioska')}</button><button class="btn alt" data-act="start">${daily?tr('Normal run','Zwykła wyprawa'):tr('New run','Nowa wyprawa')}</button></div><p>${daily?tr('Enter to try the daily dungeon again','Enter, by spróbować lochu dnia ponownie'):tr('Enter to try again','Enter, by spróbować ponownie')}</p>`;
  }
}
function journal(){
  const p=player,u=p.usage,tot=solo()?0:usageTot(),fw=favIdx(),dom=domStat();
  const killer=killerName();
  const ev=runLog.slice(-14).map(x=>`<li><b>${tr('Level','Poziom')} ${x.lv}</b> · ${x.t}</li>`).join('');
  return`<div class="scroll"><img class="portrait" src="${heroSprite(p.stats).img.toDataURL()}" alt=""><h3>${tr('The tale of this run','Opowieść o tej wyprawie')}</h3><p>${PL?`${heroTitle()}, ${gv('bohater','bohaterka')} drogi ${SI[dom].gen.toLowerCase()} (${STATS.map(s=>SI[s].short+' '+p.stats[s]).join(', ')}), ${gv('zszedł','zeszła')}${p.diff&&p.diff!=='hero'?` na trudności ${DIFF[p.diff].name}`:''} na poziom ${level} piwnicy, ${floorName()}, i ${p.sealed&&state==='won'?gv('zamknął','zamknęła')+' bramę Nawii':gv('zginął','zginęła')+' (zabójca: '+killer+')'}.`
      :`${heroTitle()}, a hero of ${SI[dom].name.toLowerCase()} (${STATS.map(s=>SI[s].short+' '+p.stats[s]).join(', ')}) went down${p.diff&&p.diff!=='hero'?` on ${DIFF[p.diff].name}`:''} to level ${level} of the cellar, ${floorName()}, and ${p.sealed&&state==='won'?'closed the gate of Nawia':'was slain by '+killer}.`}</p>
    <p>${tr(`${kills} enemies slain · ${p.combos} combos · ${p.reactions} elemental reactions`,`Pokonani wrogowie: ${kills} · kombo: ${p.combos} · reakcje żywiołów: ${p.reactions}`)}${p.trapKills?tr(` · ${p.trapKills} lured into traps`,` · zwabieni w pułapki: ${p.trapKills}`):''}${p.fus.size?` · ${tr('fusions','fuzje')}: ${FUSIONS.filter(f=>p.fus.has(f.id)).map(f=>f.name).join(', ')}`:''}${tot?tr(` · favourite weapon: ${WEAPONS[fw].name} (${Math.round(u[fw]/tot*100)}% of hits)`,` · ulubiona broń: ${WEAPONS[fw].name} (${Math.round(u[fw]/tot*100)}% trafień)`):''}${solo()&&p.casts?tr(` · ${p.casts} spells cast`,` · rzucone czary: ${p.casts}`):''}.</p>${p.heirOf?tr(`<p>Heir of ${p.heirOf}, generation ${p.gen} of the House of ${p.house}.</p>`,`<p>${gv('Dziedzic','Dziedziczka')} po: ${p.heirOf}, ${p.gen}. pokolenie rodu ${p.house}.</p>`):''}${p.legend?tr('<p><b>Slayer of Koszczej the Deathless.</b></p>',`<p><b>${gv('Pogromca','Pogromczyni')} Koszczeja Nieśmiertelnego.</b></p>`):''}${ev?`<ul>${ev}</ul>`:''}</div>`;
}
function graveyard(){
  const g=loadGraves();if(!g.length)return'';const img=SPR.tomb.img.toDataURL();
  return`<p style="color:#ece6d6;font-weight:600;margin-top:4px">${tr('The graveyard','Cmentarz')}</p><div class="graves">${g.map(x=>`<div class="grave${x.legend||x.sealed?' legend':''}"><img src="${img}" alt=""><b>${x.name}</b><span>${x.diff&&x.diff!=='hero'?`<i style="color:${DIFF[x.diff].c}">${DIFF[x.diff].name}</i> · `:''}${x.gen?`${tr('Gen','Pok.')} ${x.gen} · `:''}${tr('Level','Poziom')} ${x.level} · ${x.sealed?tr('closed the gate of Nawia','brama Nawii zamknięta'):x.legend?tr('slew Koszczej','pogromca Koszczeja'):tr('slain by ','zabójca: ')+x.killer}</span></div>`).join('')}</div>`;
}
function openVillage(){state='village';mouse.down=false;overlay.className='';renderVillage()}
function renderVillage(){
  overlay.innerHTML=`<h2>${tr('The village','Wioska')}</h2><p>${tr('Every fallen hero brings home silver: 3 per level reached, 15 per boss, 8 per secret found and 100 for slaying the Deathless. Rebuild the village to help every new run (but not the daily dungeon).','Każdy poległy bohater przynosi do domu srebro: 3 za każdy osiągnięty poziom, 15 za bossa, 8 za odkryty sekret i 100 za zabicie Nieśmiertelnego. Odbuduj wioskę, by pomagała każdej nowej wyprawie (ale nie w lochu dnia).')}</p><p style="color:#ffd45e;font-weight:600">${tr('Silver','Srebro')}: ${vil.silver}</p>
    <div class="cards">${Object.entries(BUILD).map(([k,b],i)=>{const l=vil[k]||0,max=b.cost.length,cost=b.cost[l];
      return`<button class="card" data-build="${k}" style="--c:${b.c}" ${l>=max||vil.silver<cost?'disabled':''}><span class="k">${i+1}</span><div class="t"><span class="glyph" style="--c:${b.c}"><img src="${SPR.icons[k].img.toDataURL()}" alt=""></span>${b.name}</div><div class="r">${tr('Level','Poziom')} ${l} / ${max}</div><p>${l?tr('Now: ','Teraz: ')+b.desc(l)+'. ':''}${l<max?tr(`Next: ${b.desc(l+1)}. Costs ${cost} silver.`,`Dalej: ${b.desc(l+1)}. Koszt: ${cost} srebra.`):tr('Fully built.','W pełni odbudowane.')}</p></button>`}).join('')}</div>
    <div class="fort"><button class="btn alt" data-act="practice">${tr('The practice yard','Plac ćwiczeń')}</button><button class="btn" data-act="title">${tr('Back','Wróć')} · Esc</button></div>`;
  (overlay.querySelector('.card:not([disabled])')||overlay.querySelector('.btn')).focus();
}
// Village perks at the start of a run: the Library's lesson, then the Ancestors' Altar.
let altarCards=[];
function runPerks(){if(V('library')&&!player.lesson)openLesson();else if(V('altar')&&!player.altar)openAltar();else{setState('play');prologue()}}
function openLesson(){
  state='lesson';mouse.down=false;overlay.className='';const n=V('library');
  overlay.innerHTML=`<h2>${tr('The Library','Biblioteka')}</h2><p>${tr(`The village scribe has copied out the deeds of older heroes for you. Study one path before you go down: +${n} to a stat of your choice.`,`Wiejski skryba spisał dla ciebie czyny dawnych bohaterów. Zgłęb jedną drogę, zanim zejdziesz na dół: +${n} do wybranej cechy.`)}</p><div class="cards">${STATS.map((s,i)=>`<button class="card" data-lesson="${i}" style="--c:${SI[s].c}"><span class="k">${i+1}</span><div class="t">${SI[s].name}</div><p>${PL?{str:'Obrażenia miecza i zdrowie',dex:'Obrażenia łuku, szybkość ataku i ruchu',mag:'Obrażenia czaru, zasięg wybuchu i mana',luk:'Krytyki, uniki, łupy i fortuna'}[s]:s==='str'?'Sword damage and health':s==='dex'?'Bow damage, attack speed and movement':s==='mag'?'Spell damage, blast size and mana':'Crits, dodge, drops and fortune'}</p><p style="color:#9df59d">${SI[s].short} ${player.stats[s]} → ${player.stats[s]+n}</p></button>`).join('')}</div>`;
  overlay.querySelector('.card').focus();
}
function takeLesson(i){if(state!=='lesson'||!STATS[i])return;const s=STATS[i];player.stats[s]+=V('library');player.lesson=true;recalc();player.hp=player.d.maxHp;player.mana=player.d.maxMana;Sfx.play('select');log(tr(`Studied the way of ${SI[s].name.toLowerCase()} in the village library`,`Nauka w wiejskiej bibliotece: droga ${SI[s].gen.toLowerCase()}`));runPerks()}
function openAltar(){
  const pool=shuffle(relicPool()),choose=V('altar')>1;
  if(!choose){player.altar=true;const id=pool[0];if(id){grantRelic(id,false);log(tr(`The ancestors gave you ${RELICS[id].name}`,`Dar przodków: ${RELICS[id].name}`));setBanner({text:tr("The ancestors' gift",'Dar przodków'),sub:`${RELICS[id].name}: ${RELICS[id].desc(R(id))}`,t:3,keep:true})}return setState('play')}
  altarCards=pool.slice(0,3);state='altar';mouse.down=false;overlay.className='';
  overlay.innerHTML=`<h2>${tr("The Ancestors' Altar",'Ołtarz przodków')}</h2><p>${tr('You light a candle for the dead, as the village does on Dziady night. The ancestors offer you one gift to carry down.','Zapalasz świecę za zmarłych, jak cała wioska w noc Dziadów. Przodkowie dają ci jeden dar, który zabierzesz na dół.')}</p><div class="cards">${altarCards.map((id,i)=>{const r=RELICS[id];return`<button class="card" data-altar="${i}" style="--c:${r.c}"><span class="k">${i+1}</span><div class="t">${glyph(id)}${r.name}</div><div class="r">${tr('Relic','Relikwia')}</div><p>${r.desc(1)}</p></button>`}).join('')}</div>`;
  overlay.querySelector('.card').focus();
}
function takeAltar(i){if(state!=='altar'||!altarCards[i])return;const id=altarCards[i];player.altar=true;grantRelic(id,false);log(tr(`The ancestors gave you ${RELICS[id].name}`,`Dar przodków: ${RELICS[id].name}`));setState('play')}
function build(k){const b=BUILD[k];if(!b||state!=='village')return;const l=vil[k]||0;if(l>=b.cost.length||vil.silver<b.cost[l])return;vil.silver-=b.cost[l];vil[k]=l+1;saveVil();Sfx.play('relic');renderVillage()}
function comboList(){return`<div class="rlist">${COMBOS.map(c=>`<div><span><b style="color:${c.c}">${c.name}</b> · ${c.desc}</span></div>`).join('')}</div>`}
const fortuneLine=()=>`<p style="color:#ffd45e">${tr('Fortune','Fortuna')}: ${player.fortune} / ${player.d.fortuneMax}</p>`;
function statLine(){return`<div class="statline">${STATS.map(s=>`<span style="color:${SI[s].c}">${SI[s].name} ${player.stats[s]}</span>`).join('')}</div>`}
const iconUrls={};
const iconUrl=id=>iconUrls[id]||(iconUrls[id]=SPR.icons[id].img.toDataURL());
const glyph=id=>`<span class="glyph" style="--c:${RELICS[id].c}"><img src="${iconUrl(id)}" alt=""></span>`;
function relicRow(){const own=RELIC_IDS.filter(id=>R(id));return own.length?`<div class="rrow">${own.map(id=>`<span title="${RELICS[id].name}">${glyph(id)}</span>`).join('')}</div>`:''}
function relicList(){
  const own=RELIC_IDS.filter(id=>R(id));if(!own.length)return'';
  return`<div class="rlist">${own.map(id=>`<div>${glyph(id)}<span><b style="color:${RELICS[id].c}">${RELICS[id].name}${R(id)>1?' x'+R(id):''}</b> · ${RELICS[id].desc(R(id))}</span></div>`).join('')}</div>`;
}
function openUpgrade(){
  reseed('U'+level);const p=player,rc=p.d.rare;
  const w=s=>s==='luk'?1:1+2.5*statShare(s);
  const pool=[...STATS],picked=[];
  while(picked.length<3){const tot=pool.reduce((a,s)=>a+w(s),0);let r=rng()*tot,i=0;for(;i<pool.length-1;i++){r-=w(pool[i]);if(r<=0)break}picked.push(pool.splice(i,1)[0])}
  cards=picked.map(stat=>{const r=rng(),tier=r<rc*.25?2:r<rc?1:0;return{stat,tier,amt:tier+1}});
  if(rng()<p.d.wild)cards[2]={wild:true,stats:shuffle([...STATS]).slice(0,2),tier:0,amt:1};
  // a class may be offered a spell upgrade in place of the middle card
  const ks=spellsOf(),up=ks?[0,1,2].filter(i=>spellOpen(i)&&p.srank[i]<SPELL_RANKS):[];
  if(up.length&&rng()<.35)cards[1]={spell:up[randi(0,up.length-1)]};
  const html=cards.map((c,i)=>{
    if(c.spell!=null){const sp=SPELLS[ks[c.spell]],r=p.srank[c.spell];return`<button class="card" data-card="${i}" style="--c:${sp.c}"><span class="k">${i+1}</span><div class="t">${sp.name} ${ROMAN[r+1]}</div><div class="r rare">${tr('Spell upgrade','Ulepszenie czaru')}</div><p>${tr('+25% spell damage, 10% shorter cooldown','+25% obrażeń czaru, czas odnowienia krótszy o 10%')}</p><p class="r">${tr(`Rank ${r} → ${r+1} of ${SPELL_RANKS}`,`Ranga ${r} → ${r+1} z ${SPELL_RANKS}`)}</p></button>`}
    const after0=c.wild?{...p.stats,[c.stats[0]]:p.stats[c.stats[0]]+1,[c.stats[1]]:p.stats[c.stats[1]]+1}:{...p.stats,[c.stat]:p.stats[c.stat]+c.amt};
    const wake=FUSIONS.filter(f=>!F(f.id)&&fusOk(after0,f)).map(f=>`<div class="r" style="color:${f.c}">${tr('Awakens','Budzi')} ${f.name}</div>`).join('');
    if(c.wild){const[a,b]=c.stats;return`<button class="card" data-card="${i}" style="--c:#e08cff"><span class="k">${i+1}</span><div class="t">${tr('Wild card','Dzika karta')}</div><div class="r epic">${tr('Luck smiles on you','Szczęście ci sprzyja')}</div>${wake}<p><b style="color:${SI[a].c}">+1 ${SI[a].name}</b> ${tr('and','i')} <b style="color:${SI[b].c}">+1 ${SI[b].name}</b></p></button>`}
    const after={...p.stats,[c.stat]:p.stats[c.stat]+c.amt},d0=p.d,d1=derived(after),info=SI[c.stat];
    const rows=PREVIEW[c.stat].map(([lab,k,u])=>`<li><span>${lab}</span><b>${fmt(d0[k],u)} → ${fmt(d1[k],u)}</b></li>`).join('');
    return`<button class="card" data-card="${i}" style="--c:${info.c}"><span class="k">${i+1}</span><div class="t">+${c.amt} ${info.name}</div><div class="r ${['','rare','epic'][c.tier]}">${(PL?['Zwykłe','Rzadkie','Epickie']:['Common','Rare','Epic'])[c.tier]}</div>${wake}<ul>${rows}</ul></button>`;
  }).join('');
  state='upgrade';mouse.down=false;overlay.className='';
  const heal=Math.round((level>10?D().heal??.25:.25)*100);
  overlay.innerHTML=`<h2>${bonusPick?tr('Bonus pick','Dodatkowy wybór'):tr(`Level ${level} cleared`,`Poziom ${level} oczyszczony`)}</h2><p>${bonusPick?tr('You survived the curse. Choose one more upgrade.',gv('Przetrwałeś','Przetrwałaś')+' klątwę. Wybierz jeszcze jedno ulepszenie.'):tr(`Choose your upgrade. You also recover ${heal}% HP and all mana.`,`Wybierz ulepszenie. Odzyskujesz też ${heal}% zdrowia i całą manę.`)} ${tr('Stats you use the most turn up more often.','Cechy, których używasz najczęściej, pojawiają się częściej.')}</p>${statLine()}<div class="cards">${html}</div><div class="fort">${fortuneLine()}<button class="btn alt" data-act="reroll-upgrade" ${p.fortune<1?'disabled':''}>${tr('Reroll (1 fortune)','Losuj ponownie (1 fortuna)')} · R</button></div>`;
  overlay.querySelector('.card').focus();
}
function choose(i){
  if(state!=='upgrade'||!cards[i])return;const c=cards[i];
  if(c.spell!=null)player.srank[c.spell]++;else if(c.wild)c.stats.forEach(s=>player.stats[s]++);else player.stats[c.stat]+=c.amt;recalc();Sfx.play('select');
  player.hp=Math.min(player.d.maxHp,player.hp+player.d.maxHp*(level>10?D().heal??.25:.25));player.mana=player.d.maxMana;
  if(player.extraPick>0){player.extraPick--;bonusPick=true;openUpgrade();return}
  bonusPick=false;
  if(level%3===0)openRelic();else nextLevel();
}
function nextLevel(){if(gambling)return;recLevelEnd();level++;saveRun();startLevel();setState('play')}
const RELIC_W={split:1,ricochet:1,wave:0,echo:2};
function relicPool(){return RELIC_IDS.filter(id=>!RELICS[id].boss&&(RELIC_W[id]==null||canUse(RELIC_W[id]))&&(!RELICS[id].call||RELICS[id].call===CALL())&&R(id)<RELICS[id].max&&!(id==='phoenix'&&player.usedPhoenix))}
function openRelic(){
  reseed('R'+level);const pool=shuffle(relicPool()).slice(0,3);if(!pool.length)return nextLevel();
  relicCards=pool;state='relic';mouse.down=false;overlay.className='';
  const odds=Math.round(gambleOdds()*100);
  overlay.innerHTML=`<h2>${tr('A relic chamber','Komnata relikwii')}</h2><p>${tr('Take one relic. Relics give special effects for the rest of the run.','Weź jedną relikwię. Relikwie dają specjalne efekty do końca wyprawy.')}</p>${relicRow()}<div class="cards">${pool.map((id,i)=>{const r=RELICS[id],n=R(id);
    return`<button class="card" data-relic="${i}" style="--c:${r.c}"><span class="k">${i+1}</span><div class="t">${glyph(id)}${r.name}</div><div class="r">${n?tr(`Owned x${n}, upgrade to x${n+1}`,`Masz x${n}, ulepsz do x${n+1}`):tr('Relic','Relikwia')}</div><p>${r.desc(n+1)}</p></button>`}).join('')}</div>
    <div class="fort">${fortuneLine()}<button class="btn alt" data-act="reroll-relic" ${player.fortune<1?'disabled':''}>${tr('Reroll (1 fortune)','Losuj ponownie (1 fortuna)')} · R</button><button class="btn alt" data-act="gamble" ${player.fortune<2||relicPool().length<2?'disabled':''}>${tr('Gamble (2 fortune)','Hazard (2 fortuny)')} · G</button></div>
    <p>${tr(`Gamble: ${odds}% chance to win two random relics. Otherwise a mimic ambushes you in the next room (it drops a relic when slain).`,`Hazard: ${odds}% szansy na dwie losowe relikwie. W przeciwnym razie w następnej komnacie zaatakuje cię mimik (po zabiciu zostawia relikwię).`)}</p>`;
  overlay.querySelector('.card').focus();
}
function openShop(){const m=merchant;if(!m||state!=='play')return;if(!m.stock){reseed('S'+level);m.stock=shuffle(relicPool()).slice(0,3)}state='shop';mouse.down=false;overlay.className='';Sfx.play('shop');renderShop()}
function renderShop(){
  const p=player,m=merchant,cost=Math.round(p.d.maxHp*.15),poor=p.hpMult<.45;
  const cardsH=m.stock.map((id,i)=>{const r=RELICS[id],n=R(id),sold=m.sold.has(i)||n>=r.max;
    return`<button class="card" data-buy="${i}" style="--c:${r.c}" ${sold||poor?'disabled':''}><span class="k">${i+1}</span><div class="t">${glyph(id)}${r.name}</div><div class="r" style="color:#ff6b5e">${sold?tr('Sold','Sprzedane'):tr(`Costs ${cost} max HP`,`Koszt: ${cost} maks. zdrowia`)}</div><p>${r.desc(n+1)}</p></button>`}).join('');
  overlay.innerHTML=`<h2>${tr('Dziad the wanderer','Dziad wędrowiec')}</h2><p>${tr('"Relics for a piece of your life, traveller. Each one costs 15% of your max HP for the rest of the run."','„Relikwie za kawałek twojego życia, wędrowcze. Każda kosztuje 15% twojego maks. zdrowia do końca wyprawy.”')}</p>${relicRow()}<div class="cards">${cardsH||tr('<p>"I have nothing left for you."</p>','<p>„Nie mam już nic dla ciebie.”</p>')}</div><p>${tr('Your max HP','Twoje maks. zdrowie')}: ${p.d.maxHp}${poor?tr(' · Dziad will take no more from you',' · Dziad nic więcej od ciebie nie weźmie'):''}</p><button class="btn" data-act="leave">${tr('Leave','Odejdź')} · Esc</button>`;
  (overlay.querySelector('.card:not([disabled])')||overlay.querySelector('.btn')).focus();
}
function buy(i){
  const m=merchant;if(state!=='shop'||!m||!m.stock[i]||m.sold.has(i)||player.hpMult<.45)return;const id=m.stock[i];if(R(id)>=RELICS[id].max)return;
  player.hpMult*=.85;m.sold.add(i);grantRelic(id,false);Sfx.play('shop');log(tr(`Traded part of your life to Dziad for ${RELICS[id].name}`,`Część życia oddana Dziadowi za: ${RELICS[id].name}`));renderShop();
}
function openDoors(){
  if(player.noonCurse)offer.cursed=null;
  doors=[{x:offer.cursed?W/2-80:W/2,curse:null}];if(offer.cursed)doors.push({x:W/2+80,curse:offer.cursed});
  Sfx.play('door');addText(W/2,WALL+70,offer.cursed?tr('Two doors open','Otwiera się dwoje drzwi'):tr('A door opens','Otwierają się drzwi'),'#ffb347',14);
}
function enterDoor(dr){
  if(state!=='play')return;pendingCurse=dr.curse||player.noonCurse;player.noonCurse=null;doors=null;
  if(dr.curse){log(tr(`Chose the cursed door (${CURSES[dr.curse].name})`,`Przeklęte drzwi (${CURSES[dr.curse].name})`));Sfx.play('curse')}else Sfx.play('door');
  openUpgrade();
}
function bossRelicFor(type){const pref=BOSS_RELIC[type];if(pref&&!R(pref))return pref;const left=RELIC_IDS.filter(id=>RELICS[id].boss&&!R(id));return left.length?left[randi(0,left.length-1)]:null}
function offerBossRelic(id){
  bossOffer=id;state='bossrelic';mouse.down=false;overlay.className='';const r=RELICS[id];Sfx.play('relic');
  overlay.innerHTML=`<h2>${tr('A boss relic','Relikwia bossa')}</h2><p>${tr('Boss relics are powerful, but each one has a price.','Relikwie bossów są potężne, ale każda ma swoją cenę.')}</p><div class="cards"><button class="card" data-act="take-boss" style="--c:${r.c};width:320px"><div class="t">${glyph(id)}${r.name}</div><div class="r" style="color:#ff8a7a">${tr('Boss relic','Relikwia bossa')}</div><p>${r.desc()}</p></button></div><div class="fort"><button class="btn" data-act="take-boss">${tr('Take it','Weź')} · 1</button><button class="btn alt" data-act="leave-boss">${tr('Leave it','Zostaw')} · 2</button></div>`;
  overlay.querySelector('.btn').focus();
}
function takeBoss(yes){if(state!=='bossrelic')return;const id=bossOffer;bossOffer=null;setState('play');if(yes&&id){grantRelic(id,true);log(tr(`Claimed ${RELICS[id].name}`,`Zdobyta relikwia: ${RELICS[id].name}`))}}
function reroll(kind){
  if(player.fortune<1||gambling)return;player.fortune--;Sfx.play('coin');
  if(kind==='upgrade'&&state==='upgrade')openUpgrade();else if(kind==='relic'&&state==='relic')openRelic();
}
const gambleOdds=()=>Math.min(.85,.4+player.stats.luk*.03);
const REEL_ICONS=()=>[SPR.icons.clover.img.toDataURL(),SPR.coin.img.toDataURL(),SPR.skull.img.toDataURL()];
function gamble(){
  if(state!=='relic'||gambling||player.fortune<2||relicPool().length<2)return;
  player.fortune-=2;gambling=true;const icons=REEL_ICONS(),win=Math.random()<gambleOdds();
  overlay.innerHTML=`<h2>${tr('The wheel of fate','Koło losu')}</h2><div class="reels"><span><img alt=""></span><span><img alt=""></span><span><img alt=""></span></div><p id="gres">&nbsp;</p>`;
  const imgs=[...overlay.querySelectorAll('.reels img')];let n=0;
  const spin=setInterval(()=>{n++;imgs.forEach((im,i)=>{if(n<10+i*4)im.src=icons[randi(0,2)]});Sfx.play('reel');
    if(n>=18){clearInterval(spin);
      const final=win?[0,0,0]:shuffle([2,randi(0,1),randi(0,2)]);imgs.forEach((im,i)=>im.src=icons[final[i]]);gambling=false;state='gambled';relicCards=[];
      log(win?tr('Won two relics on the wheel of fate','Dwie relikwie wygrane na kole losu'):tr('Lost on the wheel of fate, and a mimic followed','Przegrana na kole losu, a za tobą poszedł mimik'));
      if(win){const got=shuffle(relicPool()).slice(0,2);got.forEach(id=>grantRelic(id,false));Sfx.play('win');
        overlay.innerHTML+=`<p style="color:#ffd45e">${tr('Fortune smiles! You win two relics.','Fortuna sprzyja! Wygrywasz dwie relikwie.')}</p><div class="rrow">${got.map(glyph).join('')}</div><p>${got.map(id=>RELICS[id].name).join(tr(' and ',' i '))}</p><button class="btn" data-act="next">${tr('Continue','Dalej')}</button>`}
      else{player.mimicDebt=true;Sfx.play('lose');
        overlay.innerHTML+=`<p style="color:#ff6b5e">${tr('The chest bares its teeth… A mimic will hunt you in the next room. Slay it to claim its relic.','Skrzynia szczerzy zęby… W następnej komnacie zapoluje na ciebie mimik. Zabij go, by zdobyć jego relikwię.')}</p><button class="btn" data-act="next">${tr('Continue','Dalej')}</button>`}
      const nb=overlay.querySelector('[data-act=next]');if(nb)nb.focus()}},70);
}
function chooseRelic(i){if(state!=='relic'||!relicCards[i])return;grantRelic(relicCards[i],false);nextLevel()}
function grantRelic(id,announce=true){
  player.relics[id]=R(id)+1;if(id==='clover')player.stats.luk+=2;recalc();Sfx.play('relic');
  if(announce){banner={text:RELICS[id].name,sub:RELICS[id].desc(R(id)),t:2.4};burst(player.x,player.y,RELICS[id].c,30,220,4)}
}
