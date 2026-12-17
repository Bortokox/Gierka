// Outside the fight: saving and resuming a run, the Book of the Cellar (a folklore bestiary) and the settings.
'use strict';

// ---------- settings ----------
const SET={lang:LANG,music:60,sfx:100,shake:true,flash:true,warn:false,cb:false,speed:1,touch:'auto',autoFull:true,vibe:true,autoAtk:true,bigText:false,lite:false};
Object.assign(SET,lsJSON('gierka_settings',{}));
const saveSet=()=>{lsSet('gierka_settings',SET)};
// Colour-blind-safe stat and weapon colours (after the Okabe-Ito palette).
const BASE_C={str:SI.str.c,dex:SI.dex.c,mag:SI.mag.c,luk:SI.luk.c},CB_C={str:'#ff8c3c',dex:'#56b4e9',mag:'#d07ab0',luk:'#f0e442'};
function applySettings(){
  const c=SET.cb?CB_C:BASE_C;STATS.forEach(k=>SI[k].c=c[k]);['str','dex','mag'].forEach((k,i)=>WEAPONS[i].c=c[k]);
  if(Sfx.out)Sfx.out.gain.value=.35*SET.sfx/100;
}
const sfxInit=Sfx.init;Sfx.init=function(){sfxInit.call(this);applySettings()};
applySettings();
// An enemy about to strike: a boss winding up, a goose about to swoop, a shooter about to fire.
const SHOOTERS=new Set(['archer','hatch','rusalka','boruta','ghost','marzanna']);
const telegraph=e=>e.phase==='windup'||(SHOOTERS.has(e.type)&&e.los&&e.fireCd<.35&&e.fireCd>0&&(e.type!=='ghost'||e.gw!==0));
let metaFrom='title';
function openSettings(){
  if(state!=='settings'&&state!=='book'&&state!=='chronicle')metaFrom=state;state='settings';mouse.down=false;overlay.className='';
  const tog=(k,label,desc)=>`<label class="set"><input type="checkbox" data-set="${k}" ${SET[k]?'checked':''}><span><b>${label}</b>${desc}</span></label>`;
  const rng2=(k,label)=>`<label class="set"><span><b>${label}</b><output>${SET[k]}%</output></span><input type="range" min="0" max="100" step="5" value="${SET[k]}" data-set="${k}"></label>`;
  overlay.innerHTML=`<h2>${tr('Settings','Ustawienia')}</h2><div class="sets">
    <div class="set"><span><b>Language · Język</b>${tr('The game reloads in the new language. A run continues from the last door','Gra wczyta się ponownie w nowym języku. Wyprawa wznowi się od ostatnich drzwi')}</span><div class="fort">${[['en','English'],['pl','Polski']].map(([v,n])=>`<button class="btn alt${LANG===v?' on':''}" data-lang="${v}" lang="${v}">${n}</button>`).join('')}</div></div>
    ${rng2('music',tr('Music volume','Głośność muzyki'))}${rng2('sfx',tr('Sound effects volume','Głośność efektów'))}
    ${tog('shake',tr('Screen shake','Wstrząsy ekranu'),tr('The screen shakes on big hits and explosions','Ekran drży przy mocnych ciosach i wybuchach'))}${tog('flash',tr('Screen flashes','Błyski ekranu'),tr('White and red flashes when you hit hard or get hurt','Białe i czerwone błyski, gdy mocno trafiasz albo obrywasz'))}
    ${tog('warn',tr('Attack warnings','Ostrzeżenia przed atakiem'),tr('A red ring around enemies that are about to attack','Czerwony krąg wokół wrogów, którzy zaraz zaatakują'))}${tog('cb',tr('Colour-blind-safe colours','Kolory dla daltonistów'),tr('Orange, sky blue, pink and yellow for the four stats and weapons','Pomarańczowy, błękitny, różowy i żółty dla czterech cech i broni'))}
    ${tog('lite',tr('Lighter effects','Lżejsze efekty'),tr('Fewer particles, sparks and lights, for slower phones. Turns on by itself if the game runs slowly','Mniej cząsteczek, iskier i świateł, dla wolniejszych telefonów. Włącza się sama, gdy gra zwalnia'))}
    ${tog('bigText',tr('Larger text','Większy tekst'),tr('Bigger letters on every menu and screen of text','Większe litery we wszystkich menu i ekranach z tekstem'))}
    <div class="set"><span><b>${tr('Game speed','Szybkość gry')}</b>${tr('Slower gives you more time to react','Wolniej daje więcej czasu na reakcję')}</span><div class="fort">${[1,.85,.75].map(v=>`<button class="btn alt${SET.speed===v?' on':''}" data-speed="${v}">${Math.round(v*100)}%</button>`).join('')}</div></div>
    <div class="set"><span><b>${tr('Touch controls','Sterowanie dotykowe')}</b>${tr('On-screen sticks and buttons. Auto shows them on phones and tablets, or once you touch the screen','Gałki i przyciski na ekranie. Auto pokazuje je na telefonach i tabletach albo po dotknięciu ekranu')}</span><div class="fort">${['auto','on','off'].map(v=>`<button class="btn alt${SET.touch===v?' on':''}" data-touchset="${v}">${PL?{auto:'Auto',on:'Wł.',off:'Wył.'}[v]:v[0].toUpperCase()+v.slice(1)}</button>`).join('')}</div></div>
    ${tog('autoAtk',tr('Auto-attack on touch screens','Auto-atak na ekranach dotykowych'),tr('Your hero strikes the nearest enemy by itself. Your right thumb still aims','Bohater sam uderza najbliższego wroga. Prawy kciuk nadal celuje'))}
    ${tog('vibe',tr('Vibration','Wibracje'),tr('Short buzzes when you are hit, low on health or slay a boss (Android phones)','Krótkie drgania, gdy obrywasz, masz mało zdrowia albo pokonasz bossa (telefony z Androidem)'))}
    ${tog('autoFull',tr('Full screen on touch screens','Pełny ekran na ekranach dotykowych'),tr('A run on a phone or tablet starts in full screen','Wyprawa na telefonie lub tablecie zaczyna się na pełnym ekranie'))}
    <div class="set"><span><b>${tr('The first lesson','Pierwsza lekcja')}</b>${tr("The Domowik teaches the basics in the first room of a new player's first run",'Domowik uczy podstaw w pierwszej komnacie pierwszej wyprawy nowego gracza')}</span><div class="fort"><button class="btn alt" data-tutset="1">${tutDone()?tr('Show it on my next run','Pokaż ją w następnej wyprawie'):tr('It will show on your next run','Pojawi się w następnej wyprawie')}</button></div></div>${keysRow()}${saveRow()}</div>
    <button class="btn" data-act="meta-back">${tr('Back','Wróć')} · Esc</button>`;
  overlay.querySelector('.btn').focus();
}
overlay.addEventListener('input',e=>{
  const el=e.target.closest('[data-set]');if(!el)return;const k=el.dataset.set;
  if(el.type==='checkbox')SET[k]=el.checked;else{SET[k]=+el.value;const o=el.parentNode.querySelector('output');if(o)o.textContent=SET[k]+'%'}
  saveSet();applySettings();if(k==='bigText')applyBigText();if(k==='lite')lowFx=SET.lite;
});
overlay.addEventListener('click',e=>{if(e.target.closest('[data-tutset]')){lsSet('gierka_tutorial','0');lsDel('gierka_deadly');return openSettings()}const lb=e.target.closest('[data-lang]');if(lb){if(lb.dataset.lang!==LANG){SET.lang=lb.dataset.lang;saveSet();location.reload()}return}const b=e.target.closest('[data-speed]');if(!b)return;SET.speed=+b.dataset.speed;saveSet();openSettings()});
function metaBack(){
  if(metaFrom==='paused')setState('paused');else setState('title');
}

// ---------- saving and resuming a run ----------
// The run is saved every time you step through a door. Daily runs are not saved: they are one try a day.
const RUN_KEY='gierka_run';
function saveRun(){
  if(daily)return;
  const data={v:1,level,kills,runLog,hunt,lastAdapt,pendingCurse,ghostRec,ghostLevel,fernLevel,sheepLevel,seasonLevel,seasonKind,player};
  lsSet(RUN_KEY,JSON.stringify(data,(k,v)=>k==='dashHit'||k==='collecting'?undefined:v instanceof Set?{__set:[...v]}:v));
}
function loadRun(){return lsJSON(RUN_KEY,null,(k,v)=>v&&v.__set?new Set(v.__set):v)}
const clearRun=()=>{lsDel(RUN_KEY)};
function savedRunLine(){const r=loadRun();return r&&r.player?{name:r.player.name,level:r.level}:null}
function resumeRun(){
  const r=loadRun();if(!r||!r.player)return newGame(false);
  daily=false;dailyKey=today();player=Object.assign(newPlayer(),r.player);player.dashHit=new Set();player.collecting=null;
  // a run saved by an earlier version: today's calling, a weapon it can hold, and room for the axe and spear
  player.calling=CALL();if(!canUse(player.weapon))player.weapon=CALLS[CALL()].weapons[0];while(player.usage.length<5)player.usage.push(0);
  level=r.level;kills=r.kills;runLog=r.runLog||[];hunt=r.hunt;lastAdapt=r.lastAdapt;pendingCurse=r.pendingCurse;bonusPick=false;
  ghostRec=r.ghostRec;ghostLevel=r.ghostLevel;fernLevel=r.fernLevel;sheepLevel=r.sheepLevel;seasonLevel=r.seasonLevel??-1;seasonKind=r.seasonKind||null;
  recalc();startLevel();setState('play');
  banner.sub=tr(`Welcome back, ${player.name}`,`Witaj z powrotem, ${player.name}`)+(banner.sub?' · '+banner.sub:'');
}

// ---------- the Book of the Cellar ----------
// Each creature, boss, spirit and realm gets a page the first time you meet it, with its legend and a tip.
const BOOK=[
  ['Creatures',[
    ['grunt','Utopiec','The soul of someone who drowned. Utopce lie in wait under the water and drag the careless down with them.','Walks straight at you. Kite it, or lure it onto a trap.'],
    ['archer','Strzyga','A demon born with two souls and two rows of teeth. When it dies, one soul lives on and hunts the living by night.','Keeps its distance and shoots. Dash in close, or reflect its bolts with a sword swing.'],
    ['swarm','Błędny ognik','A will-o\'-wisp: a lost soul that lures travellers off the path and into the marsh.','Fast and fragile, in threes. An arcane blast takes out the whole group.'],
    ['brute','Leszy','The lord of the forest, who grows tall as the trees or small as the grass and leads hunters in circles.','Slow and heavy. Do not stand still in front of him.'],
    ['mimic','Mimic','A chest that learned to bite. Greed brought it here.','Appears after a lost gamble. Drops a relic and fortune.'],
    ['ghost','Ghost of a fallen hero','Your previous hero, who could not rest. It fights the way they fought.','Lay it to rest and it leaves one of its relics behind.'],
    ['kchest','The iron chest','Koschei hid his death in a needle, the needle in an egg, the egg in a duck, the duck in a hare, and the hare in an iron chest.','Break it open to start the hunt for Koschei\'s death.'],
    ['hare','The hare','It leapt out of the iron chest. Inside it, a duck.','It runs. Catch it before it escapes.'],
    ['duck','The duck','It burst out of the hare. Inside it, the egg with the needle.','It flies over everything. Shoot it down.'],
    ['kiki','Kikimora','A house spirit gone sour, who tangles the yarn, hides the spoons and steals what you love.','She steals your favourite weapon (from a class, a spell) for the room. Hit her three times to get it back, sharper.'],
    ['goose','Geese-swans','Baba Jaga\'s birds, which carry off children who wander too far from home.','They honk before they swoop. Step aside, then strike.'],
    ['hatch','Dragon hatchling','The young of Smok Wawelski, hatched on the gold under Wawel hill.','They spit fans of embers. Close the distance.'],
    ['elite','Elites','The strongest of each kind, crowned by the cold that seeps up from Nawia. Old tales say every pack has one that leads it.','Read the trait. Use a melee weapon or a spell on the Armored, keep away from the Frost-touched, and step back when a Splitting or Vengeful one falls.'],
    ['upior','Upiór','A restless dead man who rises from the grave, pale and hungry.','Floats over traps and lunges. Strike as it comes.'],
    ['boruta','Boruta','A devil who lives in an oak near Łęczyca and dresses as a Polish nobleman. He loves a good contract.','When he comes to collect, kill him before he escapes and the contract burns.']]],
  ['Bosses',[
    ['boss','Baba Jaga','The witch of the forest, who flies in a mortar, steers with a pestle and sweeps away her tracks with a broom. Her hut stands on chicken legs.','She charges in straight lines. Get out of the red path.'],
    ['smok','Smok Wawelski','The dragon of Wawel hill, who ate the sheep of Kraków until the cobbler Skuba fed him a sheep stuffed with sulfur. He drank the Vistula until he burst.','Find the sulfur sheep on levels 6 to 9 and bring it to him.'],
    ['giant','Olbrzym','A giant from the days when mountains were still being made. He throws boulders and laughs at arrows.','He parries most arrows. Use a melee weapon, spells or magic.'],
    ['rusalka','Rusałka','The spirit of a drowned maiden, who tickles travellers to death and dances in the fields at Rusalia week.','She slips away from blades. Use the bow or magic.'],
    ['koschei','Koszczej the Deathless','A sorcerer king who cannot die, because his death is hidden far away.','Find his needle and he can be slain. His wards stop arrows and spells, but not a sword, axe or spear.'],
    ['licho','Licho','One-eyed misfortune, a thin old woman. Do not wake Licho while it sleeps, says the proverb.','Every attack is a roll of her die. Luck will not protect you here.'],
    ['marzanna','Marzanna','The goddess of winter and death. Every spring the villages dress a straw effigy of her and drown it in the river to drive winter away.','When winter falls, carry her effigy to the river.']]],
  ['Spirits',[
    ['dom','Domowik','The house spirit who lives behind the stove, keeps the household safe and sulks when nobody leaves him milk.','Leave him a coin and he blocks a hit in each of the next rooms. He remembers you.'],
    ['noon','Południca','The Noon Witch, who walks the fields at midday and asks riddles of the reapers. A wrong answer brings sunstroke, or worse.','Answer right for an extra pick. Wrong costs health and curses the next room.'],
    ['fate','Rodzanice','Three sisters who come to a newborn on the third night and decide its fate: one spins, one measures, one cuts.','Each thread has a gift and a price.'],
    ['skarb','Skarbnik','The spirit of the mines, an old miner with a lantern, who rewards honest work and punishes greed.','Clear his room without a scratch and his hoard is yours.'],
    ['bard','Gusłar','A wandering singer with a gusle, who remembers the dead and what waits below.','Pay him for a tune to heal, or just listen for a hint about the next boss.'],
    ['gods','Perun and Weles','Perun, god of thunder, on the top of the world tree. Weles, god of the underworld and cattle, at its roots. They have fought since the world began.','Choose one for the run. The god you choose decides how the story ends.'],
    ['dziad','Dziad','A wandering beggar-sage. Treat a dziad well, for you never know who is hiding under the rags.','He trades upgrades and relics for fortune.'],
    ['devil','Boruta\'s offer','The devil always offers more than you need, and the fine print is always too small to read.','Every pact gives at once and takes three levels later, unless you beat him.']]],
  ['Realms',[
    ['r_boss','Baba Jaga\'s Forest','The witch\'s forest, where the fence is made of bones and the lanterns of skulls.','Her geese-swans swoop through the rooms.'],
    ['r_smok','The Dragon\'s Den','The lair under Wawel hill, full of gold that was never the dragon\'s.','Sulfur pools set everyone on fire. Lure enemies in.'],
    ['r_giant','The Giant\'s Quarry','Halls the giant dug with his bare hands.','Rocks fall where the shadows grow.'],
    ['r_rusalka','The Rusałka\'s Pond','Her pond flooded the cellar.','Water slows everyone, and a shock spreads through the whole pool.'],
    ['r_koschei','The Deathless Kingdom','Where Koschei kept his prisoners.','Free the prisoners. Finish the dead in close combat or with a spell, or they rise.'],
    ['r_licho','The House of Misfortune','Every broken mirror and spilled salt cellar in the world ends up here.','Licho\'s die rolls in every room.'],
    ['r_nawia','The Fields of Nawia','The land of the dead beneath the roots of the world tree, where everyone waits for spring.','The dead of your house fight beside you.']]],
  ['Ways and feasts',[
    ['c_warrior','Warrior','A child of the smithy, raised on hammer blows and black bread. Warriors go down the stairs first and come up last.','The sword, with Flame Blade, Thunder Charge and Ward of Perun.','Choose this calling on the title screen to meet it.'],
    ['c_archer','Archer','Born in the forest, where you eat only what you can hit from far away.','The bow, with Frost Volley, Wisp Trap and Hawk Eye. Arrows go through one more enemy.','Choose this calling on the title screen to meet it.'],
    ['c_axeman','Axeman','A woodcutter from the deep forest, who learned that a tree and a Leshy fall the same way.','The axe, with Whirlwind, Blood Rage and Earth Slam. Slow, but every swing clears a half circle.','Choose this calling on the title screen to meet it.'],
    ['c_spearman','Spearman','A border guard from the old hill forts, who kept the gate with a spear and a song.','The spear, with Lightning Thrust, Vault and Spear Wall. The longest reach of any weapon.','Choose this calling on the title screen to meet it.'],
    ['c_wanderer','Wanderer','The hero of the old tales, who carried everything and chained it all together.','Sword, bow and magic, with combos between them, and no spells.','Reach level 10, then choose this calling to meet it.'],
    ['f_kupala','Kupala Night','The shortest night of the year, when the fern blooms once and the bold go into the forest to find it.','On June 23 and 24 the fern flower blooms on one floor. It gives +1 to every stat.','It comes on the shortest night of the year.'],
    ['f_dziady','Dziady','The feast of the ancestors, when the dead come home and the living leave them food and light.','From October 25 to November 3, one floor fills with the dead. Lay them to rest for a relic.','It comes when the leaves have fallen and the candles burn on the graves.'],
    ['f_gody','Szczodre Gody','Midwinter, when carollers in animal masks go from house to house and bring luck for the year.','From December 20 to January 6, one floor lies under snow: enemies are slower, and you get +1 fortune.','It comes at midwinter.'],
    ['f_jare','Jare Święto','The first day of spring, when the village drowns Marzanna\'s straw doll and winter loses its grip.','From March 18 to 25, healing herbs grow on one floor, and Marzanna is weaker for the whole run.','It comes on the first day of spring.'],
    ['spring','Dziewanna','The spring. Every year she is drowned as winter, and every year she comes back.','You brought back the spring: Koschei slain, no god called and no pact signed.','“A death held a thousand years can also be let go. Carry it to the gate with clean hands: no god beside you, no devil holding your name.”']]]
];
// Polish pages, laid over the English ones by id.
if(PL){const P={
  grunt:['Utopiec','Dusza kogoś, kto utonął. Utopce czyhają pod wodą i wciągają nieostrożnych na dno.','Idzie prosto na ciebie. Uciekaj przed nim albo zwab go w pułapkę.'],
  archer:['Strzyga','Demon urodzony z dwiema duszami i dwoma rzędami zębów. Gdy umiera, jedna dusza żyje dalej i nocą poluje na żywych.','Trzyma dystans i strzela. Doskocz blisko albo odbij jej pociski cięciem miecza.'],
  swarm:['Błędny ognik','Zagubiona dusza, która zwodzi wędrowców ze ścieżki prosto na bagna.','Szybkie i kruche, po trzy. Wybuch czaru zdejmuje całą grupę.'],
  brute:['Leszy','Pan lasu, który rośnie wysoki jak drzewa albo mały jak trawa i wodzi myśliwych w kółko.','Powolny i ciężki. Nie stój przed nim w miejscu.'],
  mimic:['Mimik','Skrzynia, która nauczyła się gryźć. Przywiodła ją tu chciwość.','Pojawia się po przegranym hazardzie. Zostawia relikwię i fortunę.'],
  ghost:['Duch poległego bohatera','Twój poprzedni bohater, który nie zaznał spokoju. Walczy tak, jak walczył za życia.','Ukój go, a zostawi jedną ze swoich relikwii.'],
  kchest:['Żelazna skrzynia','Koszczej ukrył swoją śmierć w igle, igłę w jaju, jajo w kaczce, kaczkę w zającu, a zająca w żelaznej skrzyni.','Rozbij ją, by zacząć polowanie na śmierć Koszczeja.'],
  hare:['Zając','Wyskoczył z żelaznej skrzyni. W środku ma kaczkę.','Ucieka. Złap go, zanim zniknie.'],
  duck:['Kaczka','Wyrwała się z zająca. W środku ma jajo z igłą.','Przelatuje nad wszystkim. Zestrzel ją.'],
  kiki:['Kikimora','Domowa zmora, która plącze przędzę, chowa łyżki i kradnie to, co kochasz.','Kradnie twoją ulubioną broń (klasie: czar) na czas komnaty. Traf ją trzy razy, a odda ją ostrzejszą.'],
  goose:['Gęsi-łabędzie','Ptaki Baby Jagi, które porywają dzieci zapuszczające się za daleko od domu.','Gęgają, zanim zanurkują. Odskocz w bok, potem uderz.'],
  hatch:['Smocze pisklę','Młode Smoka Wawelskiego, wyklute na złocie pod Wawelem.','Plują wachlarzami żaru. Skróć dystans.'],
  elite:['Elity','Najsilniejsi ze swojego rodzaju, ukoronowani chłodem, który sączy się z Nawii. Stare opowieści mówią, że każde stado ma swojego przywódcę.','Czytaj cechę. Na Opancerzonych broń do walki wręcz albo czar, od Mroźnych z daleka, a gdy pada Dzielący się albo Mściwy, cofnij się.'],
  upior:['Upiór','Niespokojny zmarły, który wstaje z grobu, blady i głodny.','Unosi się nad pułapkami i rzuca się do przodu. Uderzaj, gdy nadlatuje.'],
  boruta:['Boruta','Diabeł, który mieszka w dębie pod Łęczycą i chodzi przebrany za polskiego szlachcica. Uwielbia dobre cyrografy.','Gdy przyjdzie po należność, zabij go, zanim ucieknie, a cyrograf spłonie.'],
  boss:['Baba Jaga','Leśna wiedźma, która lata w moździerzu, steruje tłuczkiem i zamiata za sobą ślady miotłą. Jej chata stoi na kurzej łapce.','Szarżuje w linii prostej. Zejdź z czerwonej ścieżki.'],
  smok:['Smok Wawelski','Smok spod Wawelu, który pożerał owce Krakowa, aż szewczyk Skuba podrzucił mu owcę wypchaną siarką. Pił z Wisły, aż pękł.','Znajdź siarczaną owcę na poziomach od 6 do 9 i przynieś mu ją.'],
  giant:['Olbrzym','Olbrzym z czasów, gdy góry dopiero powstawały. Rzuca głazami i śmieje się ze strzał.','Odbija większość strzał. Użyj broni do walki wręcz, czarów albo magii.'],
  rusalka:['Rusałka','Duch utopionej dziewczyny, która łaskocze wędrowców na śmierć i tańczy na polach w Tydzień Rusalny.','Wymyka się ostrzom. Użyj łuku albo magii.'],
  koschei:['Koszczej Nieśmiertelny','Król-czarnoksiężnik, który nie może umrzeć, bo jego śmierć ukryta jest daleko.','Znajdź jego igłę, a da się go zabić. Jego osłony zatrzymują strzały i czary, ale nie miecz, topór ani włócznię.'],
  licho:['Licho','Jednookie nieszczęście, chuda staruszka. Nie wywołuj Licha, póki śpi cicho, mówi przysłowie.','Każdy jej atak to rzut kością. Szczęście cię tu nie ochroni.'],
  marzanna:['Marzanna','Bogini zimy i śmierci. Co wiosnę wsie stroją jej słomianą kukłę i topią ją w rzece, by przegnać zimę.','Gdy nadejdzie zima, zanieś jej kukłę do rzeki.'],
  dom:['Domowik','Duch domowy, który mieszka za piecem, strzeże domowników i dąsa się, gdy nikt mu nie zostawi mleka.','Zostaw mu monetę, a zablokuje cios w każdej z kolejnych komnat. Pamięta cię.'],
  noon:['Południca','Biała pani, która w samo południe chodzi po polach i zadaje żniwiarzom zagadki. Zła odpowiedź kończy się udarem albo czymś gorszym.','Dobra odpowiedź daje dodatkowy wybór. Zła kosztuje zdrowie i przeklina następną komnatę.'],
  fate:['Rodzanice','Trzy siostry, które trzeciej nocy przychodzą do noworodka i ustalają jego los: jedna przędzie, druga mierzy, trzecia przecina.','Każda nić ma swój dar i swoją cenę.'],
  skarb:['Skarbnik','Duch kopalń, stary górnik z latarnią, który nagradza uczciwą pracę i karze chciwość.','Oczyść jego komnatę bez draśnięcia, a jego skarb będzie twój.'],
  bard:['Gusłar','Wędrowny śpiewak z gęślami, który pamięta umarłych i to, co czeka na dole.','Zapłać mu za melodię, by się uleczyć, albo posłuchaj wskazówki o następnym bossie.'],
  gods:['Perun i Weles','Perun, bóg gromu, na szczycie drzewa świata. Weles, bóg podziemi i bydła, u jego korzeni. Walczą ze sobą od początku świata.','Wybierz jednego na wyprawę. Wybrany bóg decyduje, jak skończy się opowieść.'],
  dziad:['Dziad','Wędrowny żebrak-mędrzec. Traktuj dziada dobrze, bo nigdy nie wiesz, kto kryje się pod łachmanami.','Wymienia relikwie na kawałek twojego życia.'],
  devil:['Oferta Boruty','Diabeł zawsze oferuje więcej, niż potrzebujesz, a drobny druk zawsze jest za mały, by go odczytać.','Każdy pakt daje od razu, a zabiera trzy poziomy później, chyba że go pokonasz.'],
  r_boss:['Las Baby Jagi','Las wiedźmy, gdzie płot jest z kości, a latarnie z czaszek.','Przez komnaty przelatują jej gęsi-łabędzie.'],
  r_smok:['Smocza jama','Leże pod Wawelem, pełne złota, które nigdy nie należało do smoka.','Siarczane kałuże podpalają każdego. Wciągaj w nie wrogów.'],
  r_giant:['Kamieniołom Olbrzyma','Sale, które olbrzym wykopał gołymi rękami.','Skały spadają tam, gdzie rosną cienie.'],
  r_rusalka:['Staw Rusałki','Jej staw zalał piwnicę.','Woda spowalnia każdego, a porażenie rozchodzi się po całej sadzawce.'],
  r_koschei:['Kraina Nieśmiertelnego','Tu Koszczej trzymał swoich więźniów.','Uwalniaj więźniów. Dobijaj umarłych w walce wręcz albo czarem, inaczej wstaną.'],
  r_licho:['Dom Nieszczęścia','Tu trafia każde stłuczone lustro i rozsypana solniczka świata.','Kość Licha toczy się w każdej komnacie.'],
  r_nawia:['Pola Nawii','Kraina umarłych pod korzeniami drzewa świata, gdzie wszyscy czekają na wiosnę.','Umarli z twojego rodu walczą u twego boku.']};
  Object.assign(P,{
  c_warrior:['Wojownik','Dziecko kuźni, wychowane na uderzeniach młota i czarnym chlebie. Wojownicy schodzą po schodach pierwsi, a wracają ostatni.','Miecz, a do tego Płonące ostrze, Szarża gromu i Tarcza Peruna.','Wybierz to powołanie na ekranie tytułowym, by je poznać.'],
  c_archer:['Łucznik','Urodzony w lesie, gdzie je się tylko to, co trafi się z daleka.','Łuk, a do tego Mroźna salwa, Pułapka ognika i Sokole oko. Strzały przebijają jednego wroga więcej.','Wybierz to powołanie na ekranie tytułowym, by je poznać.'],
  c_axeman:['Topornik','Drwal z głębi puszczy, który nauczył się, że drzewo i Leszy padają tak samo.','Topór, a do tego Wir, Krwawy szał i Uderzenie ziemi. Wolny, ale każdy zamach czyści pół koła.','Wybierz to powołanie na ekranie tytułowym, by je poznać.'],
  c_spearman:['Włócznik','Strażnik granicy ze starych grodów, który bronił bramy włócznią i pieśnią.','Włócznia, a do tego Piorunowe pchnięcie, Odskok i Ściana włóczni. Najdłuższy zasięg ze wszystkich broni.','Wybierz to powołanie na ekranie tytułowym, by je poznać.'],
  c_wanderer:['Wędrowiec','Bohater ze starych opowieści, który nosił wszystko i wszystko łączył ze sobą.','Miecz, łuk i magia, z kombo między nimi, bez czarów.','Dotrzyj do poziomu 10, a potem wybierz to powołanie, by je poznać.'],
  f_kupala:['Noc Kupały','Najkrótsza noc w roku, gdy paproć kwitnie raz, a śmiali idą do lasu jej szukać.','23 i 24 czerwca na jednym piętrze kwitnie kwiat paproci. Daje +1 do każdej cechy.','Przychodzi w najkrótszą noc roku.'],
  f_dziady:['Dziady','Święto przodków, gdy umarli wracają do domu, a żywi zostawiają im jadło i światło.','Od 25 października do 3 listopada jedno piętro wypełniają umarli. Ukój ich, a dostaniesz relikwię.','Przychodzi, gdy opadną liście, a na grobach płoną świece.'],
  f_gody:['Szczodre Gody','Środek zimy, gdy kolędnicy w zwierzęcych maskach chodzą od chaty do chaty i niosą szczęście na cały rok.','Od 20 grudnia do 6 stycznia jedno piętro leży pod śniegiem: wrogowie są wolniejsi, a ty dostajesz +1 fortuny.','Przychodzi w środku zimy.'],
  f_jare:['Jare Święto','Pierwszy dzień wiosny, gdy wieś topi słomianą kukłę Marzanny, a zima traci siłę.','Od 18 do 25 marca na jednym piętrze rosną lecznicze zioła, a Marzanna jest słabsza przez całą wyprawę.','Przychodzi w pierwszy dzień wiosny.'],
  spring:['Dziewanna','Wiosna. Co roku topią ją jako zimę i co roku wraca.','Sprowadzono wiosnę: Koszczej pokonany, żaden bóg nie wezwany, żaden pakt nie podpisany.','„Śmierć trzymana tysiąc lat może też zostać wypuszczona. Zanieś ją do bramy z czystymi rękami: bez boga u boku i bez diabła, który trzyma twoje imię.”']});
  const T={Creatures:'Stworzenia',Bosses:'Bossowie',Spirits:'Duchy',Realms:'Krainy','Ways and feasts':'Drogi i święta'};
  for(const sec of BOOK){sec[0]=T[sec[0]]||sec[0];for(const e of sec[1])if(P[e[0]]){const q=P[e[0]];e[1]=q[0];e[2]=q[1];e[3]=q[2];if(q[3])e[4]=q[3]}}
}
const BOOK_IMG={c_warrior:()=>heroSprite({str:9,dex:1,mag:1,luk:1}),c_archer:()=>heroSprite({str:1,dex:9,mag:1,luk:1}),c_axeman:()=>heroSprite({str:9,dex:1,mag:1,luk:4}),c_spearman:()=>heroSprite({str:4,dex:9,mag:1,luk:1}),c_wanderer:()=>heroSprite({str:5,dex:5,mag:5,luk:1}),f_kupala:'fern',f_dziady:'ghost',f_gody:()=>PROPS.candle,f_jare:'potionHp',spring:'marzanna',dom:'domowik',dziad:'dziad',r_boss:()=>PROPS.birch,r_smok:'coin',r_giant:()=>PROPS.boulder,r_rusalka:()=>PROPS.reeds,r_koschei:'cage',r_licho:()=>PROPS.cat,r_nawia:'tomb',elite:()=>SPR.icons.crown};
const BOOK_N=BOOK.reduce((s,[,l])=>s+l.length,0);
let book=lsJSON('gierka_book',{});
const bookName=id=>{for(const[,l]of BOOK)for(const x of l)if(x[0]===id)return x[1];return null};
function bookSee(id,force){
  if(book[id]||!bookName(id)||(state==='title'&&!force))return;book[id]=1;lsSet('gierka_book',book);
  if(player)addText(player.x,player.y-48,tr('NEW PAGE: ','NOWA STRONA: ')+bookName(id).toUpperCase(),'#e8d090',12);
}
const bookCount=()=>Object.keys(book).filter(bookName).length;
const bookImgCache={};
function bookImg(id){
  if(bookImgCache[id])return bookImgCache[id];let s=BOOK_IMG[id];
  if(typeof s==='function')s=s();else if(typeof s==='string')s=SPR[s];
  else if(['noon','fate','skarb','bard','gods','devil'].includes(id))return bookImgCache[id]=[portrait(id),portrait(id)];
  else s=SPR[(ESPR[id]||[id])[0]];
  if(!s)return['',''];
  return bookImgCache[id]=[s.img.toDataURL(),s.white.toDataURL()];
}
function openBook(){
  if(state!=='settings'&&state!=='book'&&state!=='chronicle')metaFrom=state;state='book';mouse.down=false;overlay.className='';
  overlay.innerHTML=`<h2>${tr('The Book of the Cellar','Księga Piwnicy')}</h2><p>${tr(`${bookCount()} of ${BOOK_N} pages. A page fills in the first time you meet what it describes.`,`Strony: ${bookCount()} z ${BOOK_N}. Strona wypełnia się, gdy po raz pierwszy spotkasz to, co opisuje.`)}</p>
    ${BOOK.map(([title,list])=>`<h3 class="bookh">${title}</h3><div class="book">${list.map(([id,name,lore,tip,hint])=>{const seen=book[id],[img,dark]=bookImg(id);
      return seen?`<div class="page"><img src="${img}" alt=""><div><b>${name}</b><p>${lore}</p><p class="tip">${tip}</p>${isBoss({type:id})&&deadlyNames(id)?`<p class="tip">${tr('Deadly attack: ','Zabójczy atak: ')}<b>${deadlyNames(id)}</b></p>`:''}</div></div>`
        :`<div class="page locked"><img src="${dark}" alt=""><div><b>???</b><p>${hint||tr('Not met yet.','Jeszcze nie spotkane.')}</p></div></div>`}).join('')}</div>`).join('')}
    <button class="btn" data-act="meta-back">${tr('Back','Wróć')} · Esc</button>`;
  overlay.querySelector('.btn').focus();overlay.scrollTop=0;
}

// ---------- difficulty ----------
// Pilgrim is gentler, Hero is the game as designed, Bogatyr opens once your house has closed the gate.
// The daily dungeon is always played on Hero, so everyone is equal.
const DIFF={
  // hp/hq/hd: enemy health growth per level, per level squared, and per level squared past level 15.
  // dmg/dq/dd: the same for enemy damage. wave: more enemies per level past level 8. heal: share of max health an upgrade restores past level 10.
  pilgrim:{name:'Pilgrim',c:'#9df59d',desc:'10% more health, you take 10% less damage, the first floors are gentler. Still a hard road. 75% silver',hp:.3,hq:.02,hd:.4,dmg:.1,dq:.0032,dd:.18,edm:.95,take:.9,silver:.75,maxHp:1.1,wave:.04,heal:.08,elite:.7},
  hero:{name:'Hero',c:'#ffd45e',desc:'The cellar as it was meant to be. Few close the gate on their first try',hp:.35,hq:.025,hd:.5,dmg:.12,dq:.004,dd:.24,edm:1,take:1,silver:1,maxHp:1,wave:.05,heal:.06},
  bogatyr:{name:'Bogatyr',c:'#ff6b5e',desc:'Enemies are tougher, faster and hit harder from the first room. For masters. 150% silver',hp:.42,hq:.03,hd:.55,dmg:.14,dq:.005,dd:.26,edm:1.15,take:1.2,silver:1.5,maxHp:1,speed:1.1,wave:.05,heal:.06,elite:1.4}
};
if(PL)Object.assign(DIFF.pilgrim,{name:'Pielgrzym',desc:'10% więcej zdrowia, otrzymujesz o 10% mniej obrażeń, pierwsze piętra są łagodniejsze. Wciąż trudna droga. 75% srebra'}),
  Object.assign(DIFF.hero,{name:'Bohater',desc:'Piwnica taka, jaka miała być. Niewielu zamyka bramę za pierwszym razem'}),
  Object.assign(DIFF.bogatyr,{name:'Bohatyr',desc:'Wrogowie są twardsi, szybsi i biją mocniej od pierwszej komnaty. Dla mistrzów. 150% srebra'});
const bogatyrOpen=()=>sealedBefore()>0;
let diff=lsGet('gierka_diff')||'hero';
if(!DIFF[diff]||(diff==='bogatyr'&&!bogatyrOpen()))diff='hero';
const D=()=>DIFF[(player&&player.diff)||'hero']||DIFF.hero;
function setDiff(k){if(!DIFF[k]||(k==='bogatyr'&&!bogatyrOpen()))return;diff=k;lsSet('gierka_diff',k);Sfx.play('select');setState('title')}
function diffRow(){
  return`<div class="diff"><span>${tr('Difficulty','Trudność')}</span>${Object.entries(DIFF).map(([k,d])=>{const locked=k==='bogatyr'&&!bogatyrOpen();
    return`<button class="btn alt${diff===k?' on':''}" data-diff="${k}" ${locked?`disabled title="${tr('Close the gate of Nawia to unlock','Zamknij bramę Nawii, by odblokować')}"`:''} style="--dc:${d.c}">${locked?'🔒 ':''}${d.name}</button>`}).join('')}</div>
    <p class="diffdesc">${bogatyrOpen()||diff!=='bogatyr'?DIFF[diff].desc:''}${!bogatyrOpen()?tr(' · Close the gate of Nawia to unlock Bogatyr',' · Zamknij bramę Nawii, by odblokować Bohatyra'):''}</p>`;
}
overlay.addEventListener('click',e=>{const b=e.target.closest('[data-diff]');if(b&&!b.disabled)setDiff(b.dataset.diff)});
// Called from newGame, before the hero's stats are worked out.
function applyDiff(){const p=player;p.diff=daily?'hero':diff;p.hpMult*=DIFF[p.diff].maxHp}
