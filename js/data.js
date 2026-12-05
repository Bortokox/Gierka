// Game data: stats, enemies, bosses, curses, the Koschei hunt, village buildings, combos and relics.
'use strict';
const STATS=['str','dex','mag','luk'];
const SI={str:{name:'Strength',short:'STR',c:'#ff6b5e'},dex:{name:'Dexterity',short:'DEX',c:'#6be07a'},mag:{name:'Magic',short:'MAG',c:'#7d9bff'},luk:{name:'Luck',short:'LCK',c:'#ffd45e'}};
const WEAPONS=[{name:'Sword',c:'#ff6b5e'},{name:'Bow',c:'#6be07a'},{name:'Arcane',c:'#7d9bff'}];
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
const ENAME={marzanna:'Marzanna',upior:'Upiór',goose:'Geese-swans',hatch:'Dragon hatchling',cage:'Prisoner cage',boruta:'Boruta',smok:'Smok Wawelski',kiki:'Kikimora',kchest:'Iron chest',hare:'Hare',duck:'Duck',grunt:'Utopiec',archer:'Strzyga',swarm:'Błędny ognik',brute:'Leszy',boss:'Baba Jaga',mimic:'Mimic',ghost:'Ghost of a fallen hero',giant:'Olbrzym',rusalka:'Rusałka',koschei:'Koszczej',licho:'Licho'};
// bosses: Baba Jaga on level 5, later bosses counter your strongest stat
const BOSSES=new Set(['marzanna','boss','giant','rusalka','koschei','licho','smok']),isBoss=e=>BOSSES.has(e.type);
const BOSS_INFO={marzanna:'goddess of winter and death, she holds the gate of Nawia open',boss:'the witch flies in her mortar',giant:'he swats arrows out of the air',rusalka:'she slips away from your blade',koschei:'his wards turn back spells and arrows',licho:'one eye, and a die for every fate',smok:'he burns everything, and he is always hungry'};
const BOSS_RELIC={boss:'witch',giant:'club',rusalka:'comb',koschei:'crown',licho:'eye'};
const COUNTER={dex:'giant',str:'rusalka',mag:'koschei',luk:'licho'};
// cursed rooms: an optional door that makes the next room harder, for an extra upgrade
const CURSES={dark:{name:'Darkness',desc:'the torches die and you see only a small circle around you'},
  noheal:{name:'Famine',desc:'no potions drop and nothing heals you'},
  volatile:{name:'Volatile dead',desc:'slain enemies explode after a moment'},
  frenzy:{name:'Frenzy',desc:'enemies move and attack 35% faster'},
  snares:{name:'Snares',desc:'the floor is riddled with extra traps'}};
const CURSE_IDS=Object.keys(CURSES);
// the hunt for Koschei's death: the needle is in an egg, in a duck, in a hare, in an iron chest
const HUNT=[{type:'kchest',min:2,max:4,sub:'An iron chest hangs on chains here. Something inside it is alive'},
  {type:'hare',min:6,max:9,sub:'The hare from the iron chest is here! Catch it before it escapes'},
  {type:'duck',min:11,max:14,sub:'The duck from the hare is here! Bring it down before it escapes'}];
const LABEL={cage:['PRISONER','#e8d090'],boruta:['BORUTA','#ff6b5e'],kiki:['KIKIMORA','#a8d890'],mimic:['MIMIC','#ffd45e'],ghost:['GHOST','#bfe6ff'],kchest:['IRON CHEST','#c8c8d8'],hare:['HARE','#e0c090'],duck:['DUCK','#9fe0a0']};
// the graveyard and the village above the cellar
const NAMES=['Bogdan','Mirosława','Radomir','Wiesława','Dobromir','Ludmiła','Wojsław','Bożena','Świętosław','Dobrawa','Mieszko','Lubomira','Sambor','Radosława','Jarogniew','Zlata'];
const EPI={str:'the Strong',dex:'the Swift',mag:'the Wise',luk:'the Lucky'};
const BUILD={smith:{name:'Smithy',c:'#ff6b5e',cost:[20,45,80],desc:l=>`+${5*l}% damage with every weapon`},
  shrine:{name:'Shrine of Mokosh',c:'#ffd45e',cost:[25,60],desc:l=>`+${l} max fortune, and you start with ${l} more`},
  herb:{name:'Herbalist',c:'#6be07a',cost:[15,35,70],desc:l=>`+${10*l} max HP`},
  armor:{name:'Armorer',c:'#c8d0e0',cost:[30,60,100],desc:l=>`${4*l}% chance to block any hit`},
  library:{name:'Library',c:'#7ec8ff',cost:[40,90],desc:l=>`start each run with +${l} to a stat of your choice`},
  altar:{name:"Ancestors' Altar",c:'#e08cff',cost:[50,120],desc:l=>l>1?'start each run with a relic: choose one of three':'start each run with a random relic'}};
// the dungeon adapts to your favourite weapon
const ADAPT=[{archer:2.2,swarm:1.4,txt:'your sword: more Strzygi keep their distance'},{swarm:2,brute:1.6,txt:'your bow: more wisps and Leshy'},{archer:1.6,brute:1.8,txt:'your magic: more Leshy and Strzygi'}];
// Combos: hit an enemy, then switch to the NEXT weapon (Sword → Bow → Arcane → Sword) within the window
const COMBO_WINDOW=1.2,COMBO_ARMED=2.5;
const COMBOS=[{name:'Spellblade',c:'#ff9a3c',desc:'Arcane, then Sword: a burning swing that leaves fire on the ground'},
  {name:'Pinning Shot',c:'#ffd45e',desc:'Sword, then Bow: golden arrows that pin enemies in place'},
  {name:'Detonation',c:'#9fb4ff',desc:'Bow, then Arcane: a free cast that blows up every arrow stuck in enemies'}];

function derived(s){return{
  maxHp:80+s.str*12, swordDmg:12+s.str*5,
  bowDmg:7+s.dex*3.5, atkSpeed:1+s.dex*.05, speed:170+s.dex*7, pierce:Math.floor(s.dex/4),
  spellDmg:14+s.mag*5, spellRadius:55+s.mag*4, maxMana:40+s.mag*12, manaRegen:5+s.mag*1.5,
  crit:Math.min(.6,.05+s.luk*.03), dodge:Math.min(.35,s.luk*.02),
  drop:Math.min(.4,.06+s.luk*.02), rare:Math.min(.6,.1+s.luk*.04), fortuneMax:2+Math.floor(s.luk/2),
  wild:Math.min(.4,s.luk*.04), dashCd:1.4
}}
const PREVIEW={
  str:[['Max HP','maxHp'],['Sword damage','swordDmg']],
  dex:[['Bow damage','bowDmg'],['Attack speed','atkSpeed','x'],['Move speed','speed'],['Arrow pierce','pierce']],
  mag:[['Spell damage','spellDmg'],['Blast radius','spellRadius'],['Max mana','maxMana'],['Mana regen','manaRegen','/s']],
  luk:[['Crit chance','crit','%'],['Dodge chance','dodge','%'],['Rare upgrades','rare','%'],['Drop chance','drop','%'],['Max fortune','fortuneMax'],['Wild card chance','wild','%']]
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
  // boss relics: dropped by bosses, strong, each with a drawback
  witch:{name:"Witch's Brew",g:'WB',c:'#9dff6a',max:1,boss:true,desc:()=>'Arcane blasts leave a poison cloud for 3 seconds. Drawback: 25% less max mana.'},
  club:{name:"Giant's Club",g:'GC',c:'#c8a878',max:1,boss:true,desc:()=>'+60% sword damage and 40% more sword reach. Drawback: 50% less bow damage.'},
  comb:{name:"Rusałka's Comb",g:'RC',c:'#6fd0e0',max:1,boss:true,desc:()=>'+30% attack and move speed. Drawback: 20% less max HP.'},
  crown:{name:'Deathless Crown',g:'DC',c:'#d2aaff',max:1,boss:true,desc:()=>'Half of every hit drains your mana instead of your HP, at 2 mana per point. Drawback: 40% slower mana regen.'},
  eye:{name:'Eye of Licho',g:'EL',c:'#b06ad8',max:1,boss:true,desc:()=>'+25% crit chance. Drawback: 12% of your hits miss.'}
};
const RELIC_IDS=Object.keys(RELICS);
