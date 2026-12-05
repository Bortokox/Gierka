// Outside the fight: saving and resuming a run, the Book of the Cellar (a folklore bestiary) and the settings.
'use strict';

// ---------- settings ----------
const SET={music:60,sfx:100,shake:true,flash:true,warn:false,cb:false,speed:1,touch:'auto',autoFull:true,vibe:true,autoAtk:true};
try{Object.assign(SET,JSON.parse(localStorage.getItem('gierka_settings')||'{}'))}catch(e){}
const saveSet=()=>{try{localStorage.setItem('gierka_settings',JSON.stringify(SET))}catch(e){}};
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
  overlay.innerHTML=`<h2>Settings</h2><div class="sets">${rng2('music','Music volume')}${rng2('sfx','Sound effects volume')}
    ${tog('shake','Screen shake','The screen shakes on big hits and explosions')}${tog('flash','Screen flashes','White and red flashes when you hit hard or get hurt')}
    ${tog('warn','Attack warnings','A red ring around enemies that are about to attack')}${tog('cb','Colour-blind-safe colours','Orange, sky blue, pink and yellow for the four stats and weapons')}
    <div class="set"><span><b>Game speed</b>Slower gives you more time to react</span><div class="fort">${[1,.85,.75].map(v=>`<button class="btn alt${SET.speed===v?' on':''}" data-speed="${v}">${Math.round(v*100)}%</button>`).join('')}</div></div>
    <div class="set"><span><b>Touch controls</b>On-screen sticks and buttons. Auto shows them on phones and tablets, or once you touch the screen</span><div class="fort">${['auto','on','off'].map(v=>`<button class="btn alt${SET.touch===v?' on':''}" data-touchset="${v}">${v[0].toUpperCase()+v.slice(1)}</button>`).join('')}</div></div>
    ${tog('autoAtk','Auto-attack on touch screens','Your hero strikes the nearest enemy by itself. Your right thumb still aims')}
    ${tog('vibe','Vibration','Short buzzes when you are hit, low on health or slay a boss (Android phones)')}
    ${tog('autoFull','Full screen on touch screens','A run on a phone or tablet starts in full screen')}
    <div class="set"><span><b>The first lesson</b>The Domowik teaches the basics in the first room of a new player's first run</span><div class="fort"><button class="btn alt" data-tutset="1">${tutDone()?'Show it on my next run':'It will show on your next run'}</button></div></div></div>
    <button class="btn" data-act="meta-back">Back · Esc</button>`;
  overlay.querySelector('.btn').focus();
}
overlay.addEventListener('input',e=>{
  const el=e.target.closest('[data-set]');if(!el)return;const k=el.dataset.set;
  if(el.type==='checkbox')SET[k]=el.checked;else{SET[k]=+el.value;const o=el.parentNode.querySelector('output');if(o)o.textContent=SET[k]+'%'}
  saveSet();applySettings();
});
overlay.addEventListener('click',e=>{if(e.target.closest('[data-tutset]')){try{localStorage.setItem('gierka_tutorial','0')}catch(_){}return openSettings()}const b=e.target.closest('[data-speed]');if(!b)return;SET.speed=+b.dataset.speed;saveSet();openSettings()});
function metaBack(){
  if(metaFrom==='paused')setState('paused');else setState('title');
}

// ---------- saving and resuming a run ----------
// The run is saved every time you step through a door. Daily runs are not saved: they are one try a day.
const RUN_KEY='gierka_run';
function saveRun(){
  if(daily)return;
  const data={v:1,level,kills,runLog,hunt,lastAdapt,pendingCurse,ghostRec,ghostLevel,fernLevel,sheepLevel,player};
  try{localStorage.setItem(RUN_KEY,JSON.stringify(data,(k,v)=>k==='dashHit'||k==='collecting'?undefined:v instanceof Set?{__set:[...v]}:v))}catch(e){}
}
function loadRun(){try{return JSON.parse(localStorage.getItem(RUN_KEY)||'null',(k,v)=>v&&v.__set?new Set(v.__set):v)}catch(e){return null}}
const clearRun=()=>{try{localStorage.removeItem(RUN_KEY)}catch(e){}};
function savedRunLine(){const r=loadRun();return r&&r.player?{name:r.player.name,level:r.level}:null}
function resumeRun(){
  const r=loadRun();if(!r||!r.player)return newGame(false);
  daily=false;dailyKey=today();player=Object.assign(newPlayer(),r.player);player.dashHit=new Set();player.collecting=null;
  level=r.level;kills=r.kills;runLog=r.runLog||[];hunt=r.hunt;lastAdapt=r.lastAdapt;pendingCurse=r.pendingCurse;bonusPick=false;
  ghostRec=r.ghostRec;ghostLevel=r.ghostLevel;fernLevel=r.fernLevel;sheepLevel=r.sheepLevel;
  recalc();startLevel();setState('play');
  banner.sub=`Welcome back, ${player.name}`+(banner.sub?' · '+banner.sub:'');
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
    ['kiki','Kikimora','A house spirit gone sour, who tangles the yarn, hides the spoons and steals what you love.','She steals your favourite weapon for the room. Hit her three times to get it back, sharper.'],
    ['goose','Geese-swans','Baba Jaga\'s birds, which carry off children who wander too far from home.','They honk before they swoop. Step aside, then strike.'],
    ['hatch','Dragon hatchling','The young of Smok Wawelski, hatched on the gold under Wawel hill.','They spit fans of embers. Close the distance.'],
    ['elite','Elites','The strongest of each kind, crowned by the cold that seeps up from Nawia. Old tales say every pack has one that leads it.','Read the trait. Use the sword on the Armored, keep away from the Frost-touched, and step back when a Splitting or Vengeful one falls.'],
    ['upior','Upiór','A restless dead man who rises from the grave, pale and hungry.','Floats over traps and lunges. Strike as it comes.'],
    ['boruta','Boruta','A devil who lives in an oak near Łęczyca and dresses as a Polish nobleman. He loves a good contract.','When he comes to collect, kill him before he escapes and the contract burns.']]],
  ['Bosses',[
    ['boss','Baba Jaga','The witch of the forest, who flies in a mortar, steers with a pestle and sweeps away her tracks with a broom. Her hut stands on chicken legs.','She charges in straight lines. Get out of the red path.'],
    ['smok','Smok Wawelski','The dragon of Wawel hill, who ate the sheep of Kraków until the cobbler Skuba fed him a sheep stuffed with sulfur. He drank the Vistula until he burst.','Find the sulfur sheep on levels 6 to 9 and bring it to him.'],
    ['giant','Olbrzym','A giant from the days when mountains were still being made. He throws boulders and laughs at arrows.','He parries most arrows. Use the sword or magic.'],
    ['rusalka','Rusałka','The spirit of a drowned maiden, who tickles travellers to death and dances in the fields at Rusalia week.','She slips away from blades. Use the bow or magic.'],
    ['koschei','Koszczej the Deathless','A sorcerer king who cannot die, because his death is hidden far away.','Find his needle and he can be slain. His wards stop arrows and spells, but not the sword.'],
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
    ['r_koschei','The Deathless Kingdom','Where Koschei kept his prisoners.','Free the prisoners. Finish the dead with the sword, or they rise.'],
    ['r_licho','The House of Misfortune','Every broken mirror and spilled salt cellar in the world ends up here.','Licho\'s die rolls in every room.'],
    ['r_nawia','The Fields of Nawia','The land of the dead beneath the roots of the world tree, where everyone waits for spring.','The dead of your house fight beside you.']]]
];
const BOOK_IMG={dom:'domowik',dziad:'dziad',r_boss:()=>PROPS.birch,r_smok:'coin',r_giant:()=>PROPS.boulder,r_rusalka:()=>PROPS.reeds,r_koschei:'cage',r_licho:()=>PROPS.cat,r_nawia:'tomb',elite:()=>SPR.icons.crown};
const BOOK_N=BOOK.reduce((s,[,l])=>s+l.length,0);
let book={};try{book=JSON.parse(localStorage.getItem('gierka_book')||'{}')}catch(e){}
const bookName=id=>{for(const[,l]of BOOK)for(const x of l)if(x[0]===id)return x[1];return null};
function bookSee(id){
  if(book[id]||!bookName(id)||state==='title')return;book[id]=1;try{localStorage.setItem('gierka_book',JSON.stringify(book))}catch(e){}
  if(player)addText(player.x,player.y-48,'NEW PAGE: '+bookName(id).toUpperCase(),'#e8d090',12);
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
  overlay.innerHTML=`<h2>The Book of the Cellar</h2><p>${bookCount()} of ${BOOK_N} pages. A page fills in the first time you meet what it describes.</p>
    ${BOOK.map(([title,list])=>`<h3 class="bookh">${title}</h3><div class="book">${list.map(([id,name,lore,tip])=>{const seen=book[id],[img,dark]=bookImg(id);
      return seen?`<div class="page"><img src="${img}" alt=""><div><b>${name}</b><p>${lore}</p><p class="tip">${tip}</p></div></div>`
        :`<div class="page locked"><img src="${dark}" alt=""><div><b>???</b><p>Not met yet.</p></div></div>`}).join('')}</div>`).join('')}
    <button class="btn" data-act="meta-back">Back · Esc</button>`;
  overlay.querySelector('.btn').focus();overlay.scrollTop=0;
}

// ---------- difficulty ----------
// Pilgrim is gentler, Hero is the game as designed, Bogatyr opens once your house has closed the gate.
// The daily dungeon is always played on Hero, so everyone is equal.
const DIFF={
  // hp/hq/hd: enemy health growth per level, per level squared, and per level squared past level 15.
  // dmg/dq/dd: the same for enemy damage. wave: more enemies per level past level 8. heal: share of max health an upgrade restores past level 10.
  pilgrim:{name:'Pilgrim',c:'#9df59d',desc:'10% more health, you take 10% less damage, the first floors are gentler. Still a hard road. 75% silver',hp:.18,hq:.011,hd:.22,dmg:.07,dq:.0018,dd:.09,edm:.95,take:.9,silver:.75,maxHp:1.1,wave:.04,heal:.08,elite:.7},
  hero:{name:'Hero',c:'#ffd45e',desc:'The cellar as it was meant to be. Few close the gate on their first try',hp:.2,hq:.012,hd:.32,dmg:.08,dq:.002,dd:.16,edm:1,take:1,silver:1,maxHp:1,wave:.05,heal:.06},
  bogatyr:{name:'Bogatyr',c:'#ff6b5e',desc:'Enemies are tougher, faster and hit harder from the first room. For masters. 150% silver',hp:.26,hq:.016,hd:.32,dmg:.1,dq:.0028,dd:.16,edm:1.15,take:1.2,silver:1.5,maxHp:1,speed:1.1,wave:.05,heal:.06,elite:1.4}
};
const bogatyrOpen=()=>sealedBefore()>0;
let diff='hero';try{diff=localStorage.getItem('gierka_diff')||'hero'}catch(e){}
if(!DIFF[diff]||(diff==='bogatyr'&&!bogatyrOpen()))diff='hero';
const D=()=>DIFF[(player&&player.diff)||'hero']||DIFF.hero;
function setDiff(k){if(!DIFF[k]||(k==='bogatyr'&&!bogatyrOpen()))return;diff=k;try{localStorage.setItem('gierka_diff',k)}catch(e){}Sfx.play('select');setState('title')}
function diffRow(){
  return`<div class="diff"><span>Difficulty</span>${Object.entries(DIFF).map(([k,d])=>{const locked=k==='bogatyr'&&!bogatyrOpen();
    return`<button class="btn alt${diff===k?' on':''}" data-diff="${k}" ${locked?'disabled title="Close the gate of Nawia to unlock"':''} style="--dc:${d.c}">${locked?'🔒 ':''}${d.name}</button>`}).join('')}</div>
    <p class="diffdesc">${bogatyrOpen()||diff!=='bogatyr'?DIFF[diff].desc:''}${!bogatyrOpen()?' · Close the gate of Nawia to unlock Bogatyr':''}</p>`;
}
overlay.addEventListener('click',e=>{const b=e.target.closest('[data-diff]');if(b&&!b.disabled)setDiff(b.dataset.diff)});
// Called from newGame, before the hero's stats are worked out.
function applyDiff(){const p=player;p.diff=daily?'hero':diff;p.hpMult*=DIFF[p.diff].maxHp}
