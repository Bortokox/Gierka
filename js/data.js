// Game data: stats, enemies, bosses, curses, the Koschei hunt, village buildings, combos and relics.
'use strict';
const STATS=['str','dex','mag','luk'];
const SI={str:{name:tr('Strength','Siła'),short:tr('STR','SIŁ'),c:'#ff6b5e'},dex:{name:tr('Dexterity','Zręczność'),short:tr('DEX','ZRĘ'),c:'#6be07a'},mag:{name:tr('Magic','Magia'),short:'MAG',c:'#7d9bff'},luk:{name:tr('Luck','Szczęście'),short:tr('LCK','SZC'),c:'#ffd45e'}};
// gen: the stat's name after 'do' in Polish (+1 do Siły); the plain name in English.
for(const[k,g]of[['str','Siły'],['dex','Zręczności'],['mag','Magii'],['luk','Szczęścia']])SI[k].gen=PL?g:SI[k].name;
const WEAPONS=[{name:tr('Sword','Miecz'),c:'#ff6b5e'},{name:tr('Bow','Łuk'),c:'#6be07a'},{name:tr('Arcane','Czar'),c:'#7d9bff'},{name:tr('Axe','Topór'),c:'#e0a060'},{name:tr('Spear','Włócznia'),c:'#c8d8ff'}];
// The stat each weapon grows with and trains; melee weapons break wards and armour.
const WSTAT=['str','dex','mag','str','dex'],isMelee=i=>i===0||i===3||i===4;
const MANA_COST=20;
const ETYPES={
  grunt:{hp:32,speed:95,r:14,dmg:12,c:'#6fa89a'},
  archer:{hp:22,speed:82,r:12,dmg:9,c:'#b02a3a'},
  swarm:{hp:12,speed:158,r:9,dmg:6,c:'#7af0c8'},
  brute:{hp:115,speed:58,r:22,dmg:22,c:'#7a5a3a',kb:.6},
  boss:{hp:580,speed:72,r:36,dmg:22,c:'#c0283a',kb:.92},
  mimic:{hp:150,speed:125,r:16,dmg:18,c:'#9a6431',kb:.5},
  ghost:{hp:90,speed:105,r:13,dmg:13,c:'#9fd0ff',kb:.4},
  giant:{hp:750,speed:50,r:40,dmg:30,c:'#a89a80',kb:.97},
  rusalka:{hp:560,speed:140,r:22,dmg:20,c:'#6fd0e0',kb:.85},
  koschei:{hp:650,speed:65,r:24,dmg:22,c:'#d2aaff',kb:.9},
  licho:{hp:620,speed:80,r:26,dmg:22,c:'#b06ad8',kb:.9},
  boruta:{hp:220,speed:150,r:14,dmg:16,c:'#d8443c',kb:.5},
  smok:{hp:900,speed:75,r:30,dmg:28,c:'#4e9a3e',kb:.95},
  kiki:{hp:3,speed:215,r:11,dmg:0,c:'#7a9a6a',kb:.3},
  kchest:{hp:70,speed:0,r:16,dmg:0,c:'#8a8fa0',kb:1},
  hare:{hp:40,speed:230,r:11,dmg:0,c:'#b08a5a',kb:.3},
  duck:{hp:45,speed:250,r:11,dmg:0,c:'#3a8a4a',kb:.3},
  goose:{hp:30,speed:170,r:12,dmg:12,c:'#e8e8f0',kb:.4},
  hatch:{hp:26,speed:100,r:11,dmg:9,c:'#6ab04a',kb:.3},
  marzanna:{hp:1400,speed:70,r:22,dmg:26,c:'#cfe8ff',kb:.92},
  upior:{hp:55,speed:115,r:13,dmg:14,c:'#a8c0d0',kb:.4},
  cage:{hp:60,speed:0,r:16,dmg:0,c:'#8a8fa0',kb:1}
};
// Slavic folklore names for each enemy
const ENAME={marzanna:'Marzanna',upior:'Upiór',goose:tr('Geese-swans','Gęsi-łabędzie'),hatch:tr('Dragon hatchling','Smocze pisklę'),cage:tr('Prisoner cage','Klatka z więźniem'),boruta:'Boruta',smok:'Smok Wawelski',kiki:'Kikimora',kchest:tr('Iron chest','Żelazna skrzynia'),hare:tr('Hare','Zając'),duck:tr('Duck','Kaczka'),grunt:'Utopiec',archer:'Strzyga',swarm:'Błędny ognik',brute:'Leszy',boss:'Baba Jaga',mimic:tr('Mimic','Mimik'),ghost:tr('Ghost of a fallen hero','Duch poległego bohatera'),giant:'Olbrzym',rusalka:'Rusałka',koschei:'Koszczej',licho:'Licho'};
// bosses: Baba Jaga on level 5, later bosses counter your strongest stat
const BOSSES=new Set(['marzanna','boss','giant','rusalka','koschei','licho','smok']),isBoss=e=>BOSSES.has(e.type);
const BOSS_INFO=PL?{marzanna:'bogini zimy i śmierci, trzyma otwartą bramę Nawii',boss:'wiedźma lata w swoim moździerzu',giant:'odtrąca strzały w locie',rusalka:'wymyka się twojemu ostrzu',koschei:'jego osłony odbijają czary i strzały',licho:'jedno oko i kość do gry na każdy los',smok:'pali wszystko i zawsze jest głodny'}:{marzanna:'goddess of winter and death, she holds the gate of Nawia open',boss:'the witch flies in her mortar',giant:'he swats arrows out of the air',rusalka:'she slips away from your blade',koschei:'his wards turn back spells and arrows',licho:'one eye, and a die for every fate',smok:'he burns everything, and he is always hungry'};
const BOSS_RELIC={boss:'witch',giant:'club',rusalka:'comb',koschei:'crown',licho:'eye'};
const COUNTER={dex:'giant',str:'rusalka',mag:'koschei',luk:'licho'};
// cursed rooms: an optional door that makes the next room harder, for an extra upgrade
const CURSES={dark:{name:tr('Darkness','Ciemność'),desc:tr('the torches die and you see only a small circle around you','pochodnie gasną i widzisz tylko mały krąg wokół siebie')},
  noheal:{name:tr('Famine','Głód'),desc:tr('no potions drop and nothing heals you','nie wypadają mikstury i nic cię nie leczy')},
  volatile:{name:tr('Volatile dead','Wybuchowi umarli'),desc:tr('slain enemies explode after a moment','pokonani wrogowie wybuchają po chwili')},
  frenzy:{name:tr('Frenzy','Szał'),desc:tr('enemies move and attack 35% faster','wrogowie poruszają się i atakują o 35% szybciej')},
  snares:{name:tr('Snares','Sidła'),desc:tr('the floor is riddled with extra traps','podłoga jest najeżona dodatkowymi pułapkami')}};
const CURSE_IDS=Object.keys(CURSES);
// the hunt for Koschei's death: the needle is in an egg, in a duck, in a hare, in an iron chest
const HUNT=[{type:'kchest',min:2,max:4,sub:tr('An iron chest hangs on chains here. Something inside it is alive','Wisi tu na łańcuchach żelazna skrzynia. Coś w środku żyje')},
  {type:'hare',min:6,max:9,sub:tr('The hare from the iron chest is here! Catch it before it escapes','Jest tu zając z żelaznej skrzyni! Złap go, zanim ucieknie')},
  {type:'duck',min:11,max:14,sub:tr('The duck from the hare is here! Bring it down before it escapes','Jest tu kaczka z zająca! Strąć ją, zanim ucieknie')}];
const LABEL={cage:[tr('PRISONER','WIĘZIEŃ'),'#e8d090'],boruta:['BORUTA','#ff6b5e'],kiki:['KIKIMORA','#a8d890'],mimic:[tr('MIMIC','MIMIK'),'#ffd45e'],ghost:[tr('GHOST','DUCH'),'#bfe6ff'],kchest:[tr('IRON CHEST','ŻELAZNA SKRZYNIA'),'#c8c8d8'],hare:[tr('HARE','ZAJĄC'),'#e0c090'],duck:[tr('DUCK','KACZKA'),'#9fe0a0']};
// the graveyard and the village above the cellar
const NAMES=['Bogdan','Mirosława','Radomir','Wiesława','Dobromir','Ludmiła','Wojsław','Bożena','Świętosław','Dobrawa','Mieszko','Lubomira','Sambor','Radosława','Jarogniew','Zlata'];
// In Polish the epithet follows the hero: Bogdan Mocny, Bożena Mocna (women's names here end in -a).
const EPI_F={str:'Mocna',dex:'Chyża',mag:'Mądra',luk:'Szczęśliwa'};
const EPI=PL?{str:'Mocny',dex:'Chyży',mag:'Mądry',luk:'Szczęśliwy'}:{str:'the Strong',dex:'the Swift',mag:'the Wise',luk:'the Lucky'};
const BUILD={smith:{name:tr('Smithy','Kuźnia'),c:'#ff6b5e',cost:[20,45,80],desc:l=>tr(`+${5*l}% damage with every weapon`,`+${5*l}% obrażeń każdą bronią`)},
  shrine:{name:tr('Shrine of Mokosh','Kapliczka Mokoszy'),c:'#ffd45e',cost:[25,60],desc:l=>tr(`+${l} max fortune, and you start with ${l} more`,`+${l} do maks. fortuny i zaczynasz z ${l} więcej`)},
  herb:{name:tr('Herbalist','Zielarka'),c:'#6be07a',cost:[15,35,70],desc:l=>tr(`+${10*l} max HP`,`+${10*l} maks. zdrowia`)},
  armor:{name:tr('Armorer','Płatnerz'),c:'#c8d0e0',cost:[30,60,100],desc:l=>tr(`${4*l}% chance to block any hit`,`${4*l}% szansy na zablokowanie ciosu`)},
  library:{name:tr('Library','Biblioteka'),c:'#7ec8ff',cost:[40,90],desc:l=>tr(`start each run with +${l} to a stat of your choice`,`każda wyprawa zaczyna się od +${l} do wybranej cechy`)},
  altar:{name:tr("Ancestors' Altar",'Ołtarz przodków'),c:'#e08cff',cost:[50,120],desc:l=>l>1?tr('start each run with a relic: choose one of three','każda wyprawa zaczyna się od relikwii: wybierz jedną z trzech'):tr('start each run with a random relic','każda wyprawa zaczyna się od losowej relikwii')}};
// the dungeon adapts to your favourite weapon
const ADAPT=[{archer:2.2,swarm:1.4,txt:tr('your sword: more Strzygi keep their distance','twój miecz: więcej Strzyg trzyma się z daleka')},{swarm:2,brute:1.6,txt:tr('your bow: more wisps and Leshy','twój łuk: więcej ogników i Leszych')},{archer:1.6,brute:1.8,txt:tr('your magic: more Leshy and Strzygi','twoją magię: więcej Leszych i Strzyg')},
  {archer:2.2,swarm:1.4,txt:tr('your axe: more Strzygi keep their distance','twój topór: więcej Strzyg trzyma się z daleka')},{archer:1.8,swarm:1.6,txt:tr('your spear: more Strzygi and wisps','twoją włócznię: więcej Strzyg i ogników')}];
// Combos: hit an enemy, then switch to the NEXT weapon (Sword → Bow → Arcane → Sword) within the window
const COMBO_WINDOW=1.2,COMBO_ARMED=2.5;
const COMBOS=[{name:tr('Spellblade','Zaklęte ostrze'),c:'#ff9a3c',desc:tr('Arcane, then Sword: a burning swing that leaves fire on the ground','Czar, potem Miecz: płonące cięcie, które zostawia ogień na ziemi')},
  {name:tr('Pinning Shot','Strzał przyszpilający'),c:'#ffd45e',desc:tr('Sword, then Bow: golden arrows that pin enemies in place','Miecz, potem Łuk: złote strzały, które przyszpilają wrogów w miejscu')},
  {name:tr('Detonation','Detonacja'),c:'#9fb4ff',desc:tr('Bow, then Arcane: a free cast that blows up every arrow stuck in enemies','Łuk, potem Czar: darmowy czar, który wysadza każdą strzałę tkwiącą we wrogach')}];

function derived(s){return{
  maxHp:80+s.str*12, swordDmg:12+s.str*5, axeDmg:24+s.str*9, spearDmg:12+s.dex*4.5+s.str*2,
  bowDmg:7+s.dex*3.5, atkSpeed:1+s.dex*.05, speed:170+s.dex*7, pierce:Math.floor(s.dex/3),
  spellDmg:14+s.mag*5, spellRadius:55+s.mag*4, maxMana:40+s.mag*12, manaRegen:5+s.mag*1.5,
  crit:Math.min(.6,.05+s.luk*.03), dodge:Math.min(.35,s.luk*.02),
  drop:Math.min(.4,.06+s.luk*.02), rare:Math.min(.6,.1+s.luk*.04), fortuneMax:2+Math.floor(s.luk/2),
  wild:Math.min(.4,s.luk*.04), dashCd:1.4
}}
const PREVIEW={
  str:[[tr('Max HP','Maks. zdrowie'),'maxHp'],[tr('Sword damage','Obrażenia miecza'),'swordDmg']],
  dex:[[tr('Bow damage','Obrażenia łuku'),'bowDmg'],[tr('Attack speed','Szybkość ataku'),'atkSpeed','x'],[tr('Move speed','Szybkość ruchu'),'speed'],[tr('Arrow pierce','Przebicie strzał'),'pierce']],
  mag:[[tr('Spell damage','Obrażenia czaru'),'spellDmg'],[tr('Blast radius','Zasięg wybuchu'),'spellRadius'],[tr('Max mana','Maks. mana'),'maxMana'],[tr('Mana regen','Odnowa many'),'manaRegen','/s']],
  luk:[[tr('Crit chance','Szansa na krytyk'),'crit','%'],[tr('Dodge chance','Szansa na unik'),'dodge','%'],[tr('Rare upgrades','Rzadkie ulepszenia'),'rare','%'],[tr('Drop chance','Szansa na łup'),'drop','%'],[tr('Max fortune','Maks. fortuna'),'fortuneMax'],[tr('Wild card chance','Szansa na dziką kartę'),'wild','%']]
};
const fmt=(v,u)=>u==='%'?Math.round(v*100)+'%':u==='x'?v.toFixed(2)+'x':u==='/s'?v.toFixed(1)+'/s':String(Math.round(v));

// ---------- relics (items with special effects) ----------
const RELICS={
  split:{name:'Triglav Arrows',g:'SA',c:'#6be07a',max:3,desc:n=>`Each bow shot fires ${1+2*n} arrows in a spread.`},
  ricochet:{name:'Raven Fletching',g:'RF',c:'#b6f5a0',max:3,desc:n=>`Arrows bounce to ${n} more ${n>1?'enemies':'enemy'} after a hit.`},
  wave:{name:"Dazhbog's Blade",g:'BG',c:'#ff8a7a',max:3,desc:n=>`Sword swings launch a piercing wave that deals ${50*n}% sword damage.`},
  echo:{name:"Veles' Echo",g:'EC',c:'#9fb4ff',max:3,desc:n=>`Arcane blasts explode ${n} more ${n>1?'times':'time'} for 60% damage.`},
  frost:{name:"Morana's Frost",g:'FR',c:'#8fe3ff',max:1,desc:()=>'All your hits slow enemies by 40% for 1.5 seconds.'},
  ember:{name:"Swarog's Ember",g:'EB',c:'#ff9a3c',max:3,desc:n=>`Hits set enemies on fire, burning for ${25*n}% of the hit over 2 seconds.`},
  vamp:{name:'Strzyga Fang',g:'VF',c:'#e0505a',max:5,desc:n=>`Heal ${3*n} HP for every kill.`},
  siphon:{name:"Rusalka's Pearl",g:'MS',c:'#5a7cff',max:5,desc:n=>`Restore ${5*n} mana for every kill.`},
  thorns:{name:'Leshy Bark',g:'TM',c:'#b0c46a',max:3,desc:n=>`When you are hit, deal ${15*n} + 3 per Strength damage to nearby enemies.`},
  shield:{name:'Domovoi Charm',g:'AC',c:'#ffe08a',max:1,desc:()=>'Blocks one hit every 8 seconds. A gold ring shows when it is ready.'},
  boots:{name:"Stribog's Boots",g:'WB',c:'#c8f7ff',max:1,desc:()=>'Dash cooldown 40% shorter. +10% move speed.'},
  berserk:{name:'Bear Totem',g:'BT',c:'#ff5a5a',max:1,desc:()=>'+50% damage while below 40% HP.'},
  glass:{name:"Żmij's Heart",g:'GC',c:'#e8e8ff',max:1,desc:()=>'+40% damage, but 25% less max HP.'},
  clover:{name:'Fern Flower',g:'FF',c:'#ff6b5e',max:1,desc:()=>'+2 Luck. Critical hits deal 2.5x damage instead of 2x.'},
  phoenix:{name:'Firebird Feather',g:'PF',c:'#ff7043',max:1,desc:()=>'Once per run, when you would die, revive with 50% HP.'},
  shock:{name:"Perun's Spark",g:'PS',c:'#fff27a',max:2,desc:n=>`Hits shock enemies for 2 seconds. Shocked enemies take ${15*n}% more damage.`},
  // calling relics: only a hero of that calling finds them
  anvil:{name:"Smith's Anvil",g:'SA',c:'#ff8a6a',max:1,call:'warrior',desc:()=>'+15% sword damage, and sword hits stagger ordinary enemies for a moment. Warriors only.'},
  quiver:{name:"Leshy's Quiver",g:'LQ',c:'#9df59d',max:1,call:'archer',desc:()=>'Arrows deal 35% more damage to enemies far away. Archers only.'},
  mortar:{name:"Herbalist's Mortar",g:'HM',c:'#7d9bff',max:1,call:'spearman',desc:()=>'Healing herbs also fill your mana, and spell kills sometimes leave a herb. Spearmen only.'},
  wax:{name:"Volkhv's Wax",g:'VW',c:'#c8a0ff',max:1,call:'wanderer',desc:()=>'Cleared rooms give 2 fortune instead of 1, and you dodge 5% more often. Wanderers only.'},
  rune:{name:'Runestone of Swarog',g:'RS',c:'#ff9a3c',max:1,call:'axeman',desc:()=>'Axe hits restore 1 more mana, and spells deal 10% more damage. Axemen only.'},
  // boss relics: dropped by bosses, strong, each with a drawback
  witch:{name:"Witch's Brew",g:'WB',c:'#9dff6a',max:1,boss:true,desc:()=>'Arcane blasts leave a poison cloud for 3 seconds. Drawback: 25% less max mana.'},
  club:{name:"Giant's Club",g:'GC',c:'#c8a878',max:1,boss:true,desc:()=>'+60% damage with the sword, axe and spear, and they reach further. Drawback: 50% less bow damage.'},
  comb:{name:"Rusałka's Comb",g:'RC',c:'#6fd0e0',max:1,boss:true,desc:()=>'+30% attack and move speed. Drawback: 20% less max HP.'},
  crown:{name:'Deathless Crown',g:'DC',c:'#d2aaff',max:1,boss:true,desc:()=>'Half of every hit drains your mana instead of your HP, at 2 mana per point. Drawback: 40% slower mana regen.'},
  eye:{name:'Eye of Licho',g:'EL',c:'#b06ad8',max:1,boss:true,desc:()=>'+25% crit chance. Drawback: 12% of your hits miss.'}
};
// Polish names and descriptions, laid over the English ones.
if(PL)for(const[id,name,desc]of[
  ['anvil','Kowadło kowala',()=>'+15% obrażeń od miecza, a cięcia na chwilę ogłuszają zwykłych wrogów. Tylko dla wojowników.'],
  ['quiver','Kołczan Leszego',()=>'Strzały zadają o 35% więcej obrażeń dalekim wrogom. Tylko dla łuczników.'],
  ['mortar','Moździerz zielarza',()=>'Lecznicze zioła napełniają też manę, a zabójstwa czarami czasem zostawiają zioło. Tylko dla włóczników.'],
  ['wax','Wosk wołchwa',()=>'Oczyszczone komnaty dają 2 fortuny zamiast 1, a unikasz o 5% częściej. Tylko dla wędrowców.'],
  ['rune','Kamień runiczny Swaroga',()=>'Trafienia toporem przywracają 1 many więcej, a czary zadają o 10% więcej obrażeń. Tylko dla toporników.'],
  ['split','Strzały Trzygłowa',n=>`Każdy strzał z łuku wypuszcza ${1+2*n} strzał wachlarzem.`],
  ['ricochet','Lotki kruka',n=>`Strzały po trafieniu odbijają się do ${n} ${plN(n,'kolejnego wroga','kolejnych wrogów','kolejnych wrogów')}.`],
  ['wave','Ostrze Dadźboga',n=>`Cięcia miecza wypuszczają przebijającą falę, która zadaje ${50*n}% obrażeń miecza.`],
  ['echo','Echo Welesa',n=>`Wybuchy czaru eksplodują jeszcze ${n} ${plN(n,'raz','razy','razy')} za 60% obrażeń.`],
  ['frost','Mróz Marzanny',()=>'Wszystkie twoje trafienia spowalniają wrogów o 40% na 1,5 sekundy.'],
  ['ember','Żar Swaroga',n=>`Trafienia podpalają wrogów, którzy przez 2 sekundy tracą ${25*n}% obrażeń trafienia.`],
  ['vamp','Kieł Strzygi',n=>`Leczy ${3*n} zdrowia za każde zabójstwo.`],
  ['siphon','Perła Rusałki',n=>`Przywraca ${5*n} many za każde zabójstwo.`],
  ['thorns','Kora Leszego',n=>`Gdy cię trafią, zadajesz ${15*n} + 3 za każdy punkt Siły obrażeń pobliskim wrogom.`],
  ['shield','Amulet Domowika',()=>'Blokuje jeden cios co 8 sekund. Złoty krąg pokazuje, że jest gotowy.'],
  ['boots','Buty Strzyboga',()=>'Odnowienie zrywu o 40% krótsze. +10% szybkości ruchu.'],
  ['berserk','Niedźwiedzi totem',()=>'+50% obrażeń, gdy masz mniej niż 40% zdrowia.'],
  ['glass','Serce Żmija',()=>'+40% obrażeń, ale o 25% mniej maks. zdrowia.'],
  ['clover','Kwiat paproci',()=>'+2 do Szczęścia. Trafienia krytyczne zadają 2,5x obrażeń zamiast 2x.'],
  ['phoenix','Pióro Żar-ptaka',()=>'Raz na wyprawę zamiast śmierci wstajesz z 50% zdrowia.'],
  ['shock','Iskra Peruna',n=>`Trafienia porażają wrogów na 2 sekundy. Porażeni wrogowie otrzymują o ${15*n}% więcej obrażeń.`],
  ['witch','Wywar wiedźmy',()=>'Wybuchy czaru zostawiają trującą chmurę na 3 sekundy. Wada: o 25% mniej maks. many.'],
  ['club','Maczuga Olbrzyma',()=>'+60% obrażeń miecza, topora i włóczni, które sięgają też dalej. Wada: o 50% mniejsze obrażenia łuku.'],
  ['comb','Grzebień Rusałki',()=>'+30% szybkości ataku i ruchu. Wada: o 20% mniej maks. zdrowia.'],
  ['crown','Korona Nieśmiertelnego',()=>'Połowę każdego ciosu przyjmuje mana zamiast zdrowia, 2 many za punkt. Wada: mana odnawia się o 40% wolniej.'],
  ['eye','Oko Licha',()=>'+25% szansy na trafienie krytyczne. Wada: 12% twoich ciosów chybia.']
])Object.assign(RELICS[id],{name,desc});
const RELIC_IDS=Object.keys(RELICS);
