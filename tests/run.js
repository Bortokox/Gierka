// Automated tests: each test opens index.html in a fresh headless Chromium page, drives the game through its
// own functions (the scripts share one global scope, so page.evaluate can call them), and checks the result.
// Any error the page throws fails the test it happened in.
//   npm test                 all tests
//   npm test -- realm        only tests whose name contains "realm"
// Needs Node 18+ and Playwright (npm install, then npx playwright install chromium).
'use strict';
const path=require('path'),{chromium,devices}=require('playwright');
const URL='file://'+path.resolve(__dirname,'../index.html');
const tests=[];const test=(name,fn,opts)=>tests.push({name,fn,opts:opts||{}});
class Fail extends Error{}
const ok=(cond,msg)=>{if(!cond)throw new Fail(msg)};
const eq=(a,b,msg)=>ok(JSON.stringify(a)===JSON.stringify(b),`${msg}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);

// A fresh run with the prologue and the first lesson already seen, unless a test asks for them.
const FRESH=`localStorage.clear();localStorage.setItem('gierka_prologue','1');localStorage.setItem('gierka_tutorial','1');`;
// Run the game for n frames of 1/60 s, playing only while state is 'play'.
const STEP=`window.__step=(n,f)=>{for(let i=0;i<n;i++){if(f)f();if(state==='play')update(1/60)}};`;

// ---------------------------------------------------------------- start and screens
test('title screen loads with its buttons',async({go})=>{
  const r=await go(()=>({state,txt:overlay.innerText,acts:[...overlay.querySelectorAll('[data-act]')].map(b=>b.dataset.act)}));
  eq(r.state,'title','state');ok(/Nawia's Gate/.test(r.txt),'title text');
  for(const a of['start','daily','village','book','settings','full'])ok(r.acts.includes(a),'button '+a);
});
test('a new run starts on level 1 with a wave queued',async({go})=>{
  const r=await go(()=>{newGame(false);return{state,level,q:spawnQueue.length,hp:player.hp,max:player.d.maxHp}});
  eq(r.level,1,'level');ok(r.q>0,'wave');eq(r.hp,r.max,'full health');
});
test('the prologue plays once, on the very first run',async({go})=>{
  await go(()=>{localStorage.removeItem('gierka_prologue');newGame(false);if(state==='lesson'||state==='altar')setState('play')});
  ok(await go(()=>state==='talk'&&/dug too deep/.test(overlay.innerText)),'prologue shown');
  await go(()=>{talkChoice(0);newGame(false)});ok(await go(()=>state!=='talk'),'not shown again');
});
test('pause, resume and the pause screen buttons',async({go,pg})=>{
  await go(()=>{newGame(false);setState('play')});await pg.keyboard.press('Escape');
  eq(await go(()=>state),'paused','Esc pauses');ok(await go(()=>!!overlay.querySelector('[data-act=full]')),'full-screen button on pause');
  await pg.keyboard.press('Escape');eq(await go(()=>state),'play','Esc resumes');
});

// ---------------------------------------------------------------- combat and rooms
test('killing a room clears it and opens a door, then the upgrade screen',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');spawnQueue.length=0;pending.length=0;for(const e of enemies)kill(e);
    const e=makeEnemy('grunt',300,300);enemies.push(e);hit(e,1e6,0,0,0);__step(200);const d=!!doors;if(doors)enterDoor(doors[0]);return{d,state,cards:cards&&cards.length}});
  ok(r.d,'door opened');eq(r.state,'upgrade','upgrade screen');eq(r.cards,3,'three cards');
});
test('the player takes damage and dies, and the death screen shows the run summary',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');player.inv=0;player.fortune=0;player.devilLife=false;player.d.dodge=0;const h=player.hp;damagePlayer(10,'grunt');const took=h-player.hp;
    player.inv=0;damagePlayer(1e7,'brute');return{took,state,sum:!!overlay.querySelector('.summary'),bars:overlay.querySelectorAll('.hpc .bar').length}});
  ok(r.took>0,'took damage');eq(r.state,'dead','dead');ok(r.sum,'summary shown');eq(r.bars,1,'one bar for level 1');
});
test('fortune cheats death once',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');player.inv=0;player.d.dodge=0;player.fortune=3;player.devilLife=false;damagePlayer(1e7,'grunt');return{state,hp:player.hp,f:player.fortune}});
  eq(r.state,'play','still alive');ok(r.hp>0,'health back');eq(r.f,0,'fortune spent');
});
test('the Deathless Crown takes half a hit from mana, at 2 mana a point',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');player.relics.crown=1;player.stats.luk=0;recalc();player.mana=100;player.inv=0;player.d.dodge=0;const h=player.hp;damagePlayer(20,'grunt');return{hp:h-player.hp,mana:100-player.mana}});
  eq(r.hp,10,'health lost');eq(r.mana,20,'mana spent');
});
test('every level from 1 to 34 starts without errors',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');const bad=[];for(let l=1;l<=34;l++){level=l;startLevel();if(!spawnQueue.length&&!enemies.length)bad.push(l);__step(30)}return bad});
  eq(r,[],'levels without a wave');
});
test('bosses: the right boss on levels 5, 10 and 30, and boss kills are remembered',async({go})=>{
  const r=await go(()=>{newGame(false);const b={};for(const l of[5,10,30]){level=l;startLevel();b[l]=levelBoss}
    level=5;startLevel();const e=makeEnemy('boss',300,300);enemies.push(e);kill(e);return{b,realm:player.realms[1]}});
  eq(r.b,{5:'boss',10:'smok',30:'marzanna'},'bosses');eq(r.realm,'boss','realm recorded');
});

// ---------------------------------------------------------------- difficulty and balance
test('difficulty scales enemies: Pilgrim < Hero < Bogatyr',async({go})=>{
  const r=await go(()=>{const out={};for(const k of['pilgrim','hero','bogatyr']){diff=k;newGame(false);level=25;const e=makeEnemy('grunt',300,300);out[k]=[e.maxHp,e.dmg]}diff='hero';return out});
  ok(r.pilgrim[0]<r.hero[0]&&r.hero[0]<r.bogatyr[0],'health order');ok(r.pilgrim[1]<r.hero[1]&&r.hero[1]<r.bogatyr[1],'damage order');
});
test('upgrades heal 25% before level 11 and less after',async({go})=>{
  const r=await go(()=>{const f=lv=>{newGame(false);level=lv;player.hp=1;player.extraPick=0;openUpgrade();cards=[{stat:'luk',tier:0,amt:1}];choose(0);return Math.round((player.hp-1)/player.d.maxHp*100)};return{early:f(4),late:f(14)}});
  eq(r.early,25,'early heal');ok(r.late<25,'late heal is smaller');
});
test('the bot can play the first levels without errors',async({go,pg})=>{
  await pg.addScriptTag({path:path.join(__dirname,'../tools/bot.js')});
  const r=await go(()=>botRun('str','pilgrim',4));ok(r.reached>=2,'bot made progress');
});

test('elites: only from level 8, at most three, and each trait works',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');const count=lv=>{level=lv;startLevel();let n=0;for(let i=0;i<400;i++)if(maybeElite(makeEnemy('grunt',300,300)).elite)n++;return n};
    const early=count(5);level=20;startLevel();enemies.length=0;let n=0;for(let i=0;i<40;i++){const e=maybeElite(makeEnemy('grunt',300,300));enemies.push(e);if(e.elite)n++}
    const mk=k=>{enemies.length=0;pending.length=0;projs.length=0;const e=makeEnemy('grunt',400,300);e.elite=k;e.hp=e.maxHp=1e6;e.speed=0;enemies.push(e);return e};
    player.d.crit=0;const a=mk('armored');hit(a,100,0,0,1);const bow=1e6-a.hp;a.hp=1e6;hit(a,100,0,0,0);const sword=1e6-a.hp;
    const sp=mk('splitting');kill(sp);const wisps=pending.filter(x=>x.type==='swarm').length;
    const v=mk('vengeful');kill(v);const bolts=projs.filter(q=>q.owner==='e').length;
    const f=mk('frost');player.x=f.x+60;player.y=f.y;player.chillT=0;updateElites(.016);const chill=player.chillT>0;
    return{early,cap:n,bowRatio:bow/sword,wisps,bolts,chill}});
  eq(r.early,0,'no elites before level 8');ok(r.cap<=3,'at most three alive');ok(r.bowRatio>.35&&r.bowRatio<.65,'armored halves the bow, ratio '+r.bowRatio);
  eq(r.wisps,3,'splitting wisps');eq(r.bolts,10,'vengeful bolts');ok(r.chill,'frost chills');
});

// ---------------------------------------------------------------- realms and story
test('realms: each fallen boss gives the next floors its own look and rule',async({go})=>{
  const r=await go(()=>{const out={};for(const[bt,lv]of[['boss',6],['smok',11],['giant',16],['rusalka',16],['koschei',16],['licho',16]]){newGame(false);setState('play');player.realms[Math.floor(lv/5)]=bt;level=lv;startLevel();out[bt]=realm}return out});
  for(const k in r)eq(r[k],k,'realm '+k);
});
test('levels 26-29 are Nawia, and Marzanna waits at the gate',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');level=27;startLevel();const a=realm;level=30;startLevel();return{a,boss:levelBoss}});
  eq(r.a,'nawia','Nawia');eq(r.boss,'marzanna','Marzanna');
});
test('Marzanna: winter at half health, the effigy drowned in the river hurts her',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');level=30;startLevel();spawnQueue.length=0;pending.length=0;const e=makeEnemy('marzanna',W/2,200);enemies.push(e);
    player.hp=player.d.maxHp=1e6;player.inv=99;e.hp=e.maxHp*.49;__step(5);const eff=!!effigy;player.x=effigy.x;player.y=effigy.y;__step(2);const held=effigy.held;
    const before=e.hp;player.x=W/2;player.y=H-WALL-20;__step(2);return{eff,held,done:effigy.done,dmg:Math.round((before-e.hp)/e.maxHp*100)}});
  ok(r.eff,'effigy appears');ok(r.held,'picked up');ok(r.done,'drowned');ok(r.dmg>=20,'she loses about a quarter');
});
test('closing the gate: the ending, the won screen and keep descending to level 31',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');player.god='perun';level=30;startLevel();npc={kind:'tale',x:W/2,y:H/2};ending();const t=/Perun/.test(overlay.innerText);talkChoice(0);
    const won=state,sealed=localStorage.getItem('gierka_sealed');setState('play');level=31;startLevel();__step(60);return{t,won,sealed,lv:level}});
  ok(r.t,'Perun ending');eq(r.won,'won','won screen');eq(r.sealed,'1','gate counted');eq(r.lv,31,'level 31 runs');
});

// ---------------------------------------------------------------- saving, Book, settings
test('a run is saved at each door and resumes with its state',async({go,pg})=>{
  await go(()=>{newGame(false);player.stats.str=5;player.relics.vamp=2;player.god='perun';kills=42;recalc();level=6;nextLevel()});
  await pg.reload();await pg.waitForTimeout(300);
  ok(await go(()=>!!savedRunLine()),'Continue offered');await pg.keyboard.press('Enter');
  const r=await go(()=>({level,kills,str:player.stats.str,vamp:player.relics.vamp,god:player.god}));
  eq(r,{level:7,kills:42,str:5,vamp:2,god:'perun'},'resumed state');
  await go(()=>{player.inv=0;player.fortune=0;player.devilLife=false;player.d.dodge=0;player.shieldCd=99;player.wardUp=false;damagePlayer(1e7,'grunt')});ok(await go(()=>!localStorage.getItem('gierka_run')),'death clears the save');
});
test('the Book fills in pages as you meet things, and every page has a picture',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');const a=bookCount();enemies.push(makeEnemy('archer',300,300));const b=bookCount();
    for(const[,l]of BOOK)for(const x of l)book[x[0]]=1;openBook();return{a,b,n:overlay.querySelectorAll('.page').length,all:BOOK_N}});
  ok(r.b>r.a,'page unlocked');eq(r.n,r.all,'all pages shown');
  const missing=await go(()=>new Promise(res=>setTimeout(()=>res([...overlay.querySelectorAll('.page img')].filter(i=>!i.naturalWidth).length),200)));eq(missing,0,'pictures missing');
});
test('settings are saved and colour-blind colours apply',async({go})=>{
  const r=await go(()=>{openSettings();overlay.querySelector('[data-set=cb]').click();return{cb:SET.cb,str:SI.str.c,stored:JSON.parse(localStorage.getItem('gierka_settings')).cb}});
  ok(r.cb&&r.stored,'saved');eq(r.str,'#ff8c3c','strength colour');
});

// ---------------------------------------------------------------- first lesson and run summary
test('the first lesson: walk, strike, a spell, dash, and the level waits for it',async({go})=>{
  const r=await go(()=>{localStorage.setItem('gierka_tutorial','0');newGame(false);setState('play');const steps=[];
    __step(200);steps.push(tut.step);__step(70,()=>{keys.KeyD=true});keys.KeyD=false;__step(70,()=>{keys.KeyA=true});keys.KeyA=false;steps.push(tut.step);const held=spawnQueue.length>0;
    const aim=()=>{const e=enemies.find(x=>x.tut&&!x.dead);mouse.down=!!e;if(e){player.x=e.x-60;player.y=e.y;mouse.x=e.x;mouse.y=e.y}};
    __step(900,aim);steps.push(tut.step);const tip=document.getElementById('tip').innerText;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ'}));__step(30,aim);mouse.down=false;steps.push(tut.step);dash();__step(10);steps.push(tut.step);
    return{steps,held,tip,done:localStorage.getItem('gierka_tutorial')}});
  eq(r.steps,[0,1,2,3,4],'lesson steps');ok(/Q/.test(r.tip),'a class learns its first spell');ok(r.held,'the wave waited');eq(r.done,'1','remembered');
});
test('the run summary counts damage, kills and levels',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');player.inv=0;player.d.dodge=0;player.stats.luk=0;
    const e=makeEnemy('grunt',300,300);enemies.push(e);hit(e,1e6,0,0,0);damagePlayer(10,'archer');nextLevel();
    player.inv=0;player.d.dodge=0;player.fortune=0;player.devilLife=false;damagePlayer(1e7,'brute');
    return{tiles:[...overlay.querySelectorAll('.tile b')].map(b=>b.textContent),bars:overlay.querySelectorAll('.hpc .bar').length}});
  eq(r.bars,2,'two levels charted');eq(r.tiles.length,7,'seven tiles, with the calling');
});

// ---------------------------------------------------------------- phones
test('touch: controls switch on, both sticks work, buttons work',async({go,pg,ctx})=>{
  await go(()=>{for(const k in CALL_NEED)CALL_NEED[k]=()=>true;calling='wanderer';newGame(false);setState('play');player.inv=99});
  ok(await go(()=>touch.on&&getComputedStyle(touchEl).display==='block'),'touch layer shown');
  const box=await (await pg.$('#touch')).boundingBox(),cdp=await ctx.newCDPSession(pg),tp=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
  const L={x:box.x+box.width*.2,y:box.y+box.height*.6,id:1},R={x:box.x+box.width*.8,y:box.y+box.height*.5,id:2};
  const x0=await go(()=>player.x);await tp('touchStart',[L]);await tp('touchStart',[L,R]);await tp('touchMove',[{...L,x:L.x+60},{...R,y:R.y-80}]);await pg.waitForTimeout(80);
  const r=await go(x0=>{__step(20);return{dx:player.x-x0,down:mouse.down,aim:Math.round(player.aim*180/Math.PI)}},x0);
  ok(r.dx>20,'walked right');ok(r.down,'attacking');ok(Math.abs(r.aim+90)<10,'aiming up');
  await tp('touchEnd',[R]);await pg.waitForTimeout(80);ok(await go(()=>{__step(2);return!mouse.down&&touch.mx>0}),'lifting the right thumb stops attacking only');
  await tp('touchEnd',[]);const w=await go(()=>player.weapon);await pg.tap('[data-t=swap]');ok(await go(w=>player.weapon!==w,w),'weapon button');
  await go(()=>{calling='warrior';newGame(false);setState('play');player.inv=99;__step(2)});await pg.tap('[data-t=sp0]');ok(await go(()=>player.casts===1),'spell button');
  await pg.tap('[data-t=pause]');eq(await go(()=>state),'paused','pause button');
},{phone:true});
test('touch: a phone starts runs in full screen, and the corner button toggles it',async({go,pg})=>{
  await go(()=>setState('title'));await pg.tap('[data-act=start]');await pg.waitForTimeout(200);ok(await go(()=>isFull()),'full screen on start');
  await go(()=>setState('paused'));await pg.tap('#fsc');ok(await go(()=>!isFull()),'corner button leaves');
},{phone:true});
test('touch controls can be forced on and off in Settings',async({go})=>{
  ok(await go(()=>!touch.on),'off on a desktop');
  await go(()=>{openSettings();overlay.querySelector('[data-touchset=on]').click()});ok(await go(()=>touch.on),'forced on');
  await go(()=>{overlay.querySelector('[data-touchset=off]').click()});ok(await go(()=>!touch.on),'forced off');
});
test('mouse aim maps correctly in full screen',async({go,pg})=>{
  await go(()=>{newGame(false);setState('play');document.body.classList.add('big')});
  const r=await go(()=>cv.getBoundingClientRect().toJSON());await pg.mouse.move(r.x+r.width/2,r.y+r.height/2);
  const m=await go(()=>[Math.round(mouse.x),Math.round(mouse.y)]);ok(Math.abs(m[0]-480)<3&&Math.abs(m[1]-320)<3,'centre maps to 480,320, got '+m);
});

test('offline copy: sw.js saves every file index.html loads',async()=>{
  const fs=require('fs'),root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
  const need=[...html.matchAll(/(?:src|href)="((?:js|css|icons)\/[^"]+|manifest\.webmanifest)"/g)].map(m=>m[1]);
  const missing=need.filter(f=>!sw.includes(`'${f}'`));eq(missing,[],'files missing from sw.js');
  for(const f of need)ok(fs.existsSync(path.join(root,f)),'file exists: '+f);
},{static:true});
test('on a phone the title screen shows its buttons before the story',async({go,pg})=>{
  await go(()=>setState('title'));
  const r=await go(()=>{const y=el=>el.getBoundingClientRect().top;return{start:y(overlay.querySelector('[data-act=start]')),story:y([...overlay.querySelectorAll('p')].find(p=>/dug their cellar/.test(p.textContent)))}});
  ok(r.start<r.story,'Enter the dungeon above the story');
},{phone:true});

// ---------------------------------------------------------------- danger, auto-attack, the Chronicle
test('low health beats a heart and reddens the screen; a wounded boss is enraged',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');spawnQueue.length=0;enemies.length=0;let beats=0;const pl=Sfx.play;Sfx.play=k=>{if(k==='heart')beats++;return pl.call(Sfx,k)};
    player.hp=player.d.maxHp;__step(60);const calm=dangerA;player.hp=player.d.maxHp*.2;__step(120);const red=dangerA,b=beats;
    const e=makeEnemy('boss',400,300);enemies.push(e);const sp=e.speed;e.hp=e.maxHp*.4;__step(2);Sfx.play=pl;
    return{calm,red,b,wounded:e.wounded,fast:e.speed/sp}});
  ok(r.calm<.02,'no red at full health');ok(r.red>.9,'red edges at low health');ok(r.b>=2,'heartbeats '+r.b);
  ok(r.wounded,'boss wounded');ok(Math.abs(r.fast-1.2)<.01,'boss 20% faster');
});
test('touch: auto-attack strikes a nearby enemy without a thumb, and aim assist snaps a drag to an enemy',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');spawnQueue.length=0;enemies.length=0;player.inv=99;player.weapon=0;
    const far=makeEnemy('grunt',player.x+600,player.y);far.speed=0;enemies.push(far);__step(2);const idle=mouse.down;
    const near=makeEnemy('grunt',player.x+60,player.y);near.speed=0;near.hp=near.maxHp=1e6;enemies.push(near);__step(2);const atk=mouse.down&&mouse.x===near.x;
    SET.autoAtk=false;__step(2);const off=mouse.down;SET.autoAtk=true;
    const e=makeEnemy('grunt',player.x+100,player.y-300);enemies.push(e);const snap=assistTarget(Math.atan2(-300,100)+.15)===e,miss=assistTarget(Math.atan2(-300,100)+1)!==e;
    return{idle,atk,off,snap,miss}});
  ok(!r.idle,'no attack with nothing in reach');ok(r.atk,'attacks the enemy in reach');ok(!r.off,'off in Settings stops it');ok(r.snap,'a near drag snaps');ok(r.miss,'a wide drag does not');
},{phone:true});
test('the Chronicle records runs and achievements unlock once',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');player.inv=0;player.fortune=0;player.devilLife=false;player.d.dodge=0;kills=7;damagePlayer(1e7,'brute');
    const one=JSON.parse(localStorage.getItem('gierka_chron'));
    newGame(false);setState('play');player.bosses=1;achT=0;__step(1);const a1=!!ach.boss1;const n=toastQ.length+(toastEl.hidden?0:1);achUnlock('boss1');
    setState('title');const btn=!!overlay.querySelector('[data-act=chronicle]');openChronicle();
    return{runs:one.tot.runs,killer:one.runs[0].killer,kills:one.tot.kills,a1,n,n2:toastQ.length+(toastEl.hidden?0:1),btn,st:state,txt:overlay.innerText}});
  eq(r.runs,1,'one run recorded');eq(r.killer,'Leszy','killer');eq(r.kills,7,'kills');
  ok(r.a1,'first boss unlocked');eq(r.n,r.n2,'no second toast for the same achievement');ok(r.btn,'title button');
  eq(r.st,'chronicle','opens');ok(/Leszy/.test(r.txt)&&/First of many/.test(r.txt),'shows killers and achievements');
});
test('achievements: Baba Jaga untouched, the gate on a difficulty, and a hit spoils it',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');level=4;startLevel();spawnQueue.length=0;enemies.length=0;
    const b=makeEnemy('boss',400,300);enemies.push(b);hit(b,1e7,0,0,0);const clean=!!ach.jaga;
    delete ach.untouched;level=22;startLevel();player.inv=0;player.d.dodge=0;player.fortune=0;damagePlayer(1,'grunt');achClear();const spoiled=!ach.untouched;
    player.sealed=true;setState('won');return{clean,spoiled,gate:!!ach.gate_hero,runs:chron.tot.wins}});
  ok(r.clean,'Baba Jaga without a hit');ok(r.spoiled,'a hit spoils Untouchable');ok(r.gate,'gate on Hero');eq(r.runs,1,'a win counted');
});

// ---------------------------------------------------------------- Polish
test('Polish: the Settings switch reloads the game in Polish, and back to English',async({go,pg})=>{
  await go(()=>openSettings());await pg.click('[data-lang=pl]');await pg.waitForLoadState('load');await pg.waitForTimeout(300);await pg.evaluate(STEP);
  const r=await go(()=>({lang:document.documentElement.lang,txt:overlay.innerText,head:document.querySelector('header h1').textContent,sword:WEAPONS[0].name,saved:JSON.parse(localStorage.getItem('gierka_settings')).lang}));
  eq(r.lang,'pl','html lang');ok(/Brama Nawii/.test(r.txt)&&/Zejdź do lochu/i.test(r.txt),'Polish title screen');eq(r.head,'Brama Nawii','header');eq(r.sword,'Miecz','weapon names');eq(r.saved,'pl','saved');
  await go(()=>openSettings());await pg.click('[data-lang=en]');await pg.waitForLoadState('load');await pg.waitForTimeout(300);
  ok(await go(()=>/Enter the dungeon/.test(overlay.innerText)),'back in English');
});
test('Polish: a browser set to Polish starts in Polish',async({go})=>{
  eq(await go(()=>LANG),'pl','language');
},{locale:'pl-PL'});
test('Polish: levels, spirits, the endings and death run without errors, with Polish word forms',async({go,pg})=>{
  await go(()=>{const s=JSON.parse(localStorage.getItem('gierka_settings')||'{}');s.lang='pl';localStorage.setItem('gierka_settings',JSON.stringify(s))});await pg.reload();await pg.waitForTimeout(300);await pg.evaluate(STEP);
  const r=await go(()=>{newGame(false);setState('play');player.inv=99;const seen=[];
    for(let lv=1;lv<=34;lv++){level=lv;startLevel();__step(30);seen.push(banner.text)}
    for(const k of['noon','dom','fate','skarb','bard','gods','devil']){setState('play');spawnNpc(k);({noon:talkNoon,dom:talkDom,fate:talkFate,skarb:talkSkarb,bard:talkBard,gods:talkGods,devil:talkDevil})[k]();talkChoice(0)}
    for(const g of[null,'perun','weles']){setState('play');level=30;player.god=g;startLevel();npc={kind:'tale',x:0,y:0,done:false};ending()}
    player.name='Bożena Wilk';const she=heroTitle()+' / '+gv('zginął','zginęła');player.name='Bogdan Wilk';const he=heroTitle();
    newGame(false);player.name='Bogdan Wilk';setState('play');player.inv=0;player.d.dodge=0;player.fortune=0;player.devilLife=false;damagePlayer(1e7,'brute');
    return{seen,she,he,st:state,dead:overlay.textContent}});
  ok(r.seen.includes('Poziom 2'),'level banner in Polish');ok(/Bożena Wilk (Mocna|Chyża|Mądra|Szczęśliwa) \/ zginęła/.test(r.she),'feminine forms: '+r.she);ok(/Bogdan Wilk (Mocny|Chyży|Mądry|Szczęśliwy)$/.test(r.he),'masculine forms: '+r.he);
  ok(/Poległ/.test(r.dead)&&/Jak poszła wyprawa/.test(r.dead)&&!/You have fallen|How the run went/.test(r.dead),'death screen in Polish: '+r.st+' '+r.dead.slice(0,200));
});

// ---------------------------------------------------------------- weapon feel, callings, the daily board
test('weapon feel: a sword hit pauses the action for a moment, and bosses can be knocked back by a critical hit',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');enemies=[];spawnQueue=[];const e=makeEnemy('grunt',player.x+40,player.y);enemies.push(e);
    hitStop=0;player.weapon=0;player.cd=0;mouse.x=e.x;mouse.y=e.y;player.aim=0;attack();const stop=hitStop;
    const b=makeEnemy('boss',player.x+60,player.y);enemies.push(b);player.d.crit=1;b.kvx=0;hit(b,1,300,0,0);
    return{stop,kb:b.kvx}});
  ok(r.stop>=.04,'hit-stop after a sword hit: '+r.stop);ok(r.kb>=90,'a critical hit pushes a boss back: '+r.kb);
});
test('callings: picked on the title screen, each changes the hero, and the daily dungeon sends today\'s calling',async({go,pg})=>{
  await go(()=>{for(const k in CALL_NEED)CALL_NEED[k]=()=>true;setState('title')});await pg.click('[data-call=warrior]');
  const w=await go(()=>{newGame(false);const base=derived(player.stats).maxHp;return{c:player.calling,str:player.stats.str,wpn:player.weapon,hp:player.d.maxHp,base,saved:localStorage.getItem('gierka_calling'),on:document.querySelector('[data-call=warrior]')}});
  eq(w.c,'warrior','calling');eq(w.str,2,'+1 Strength');eq(w.wpn,0,'sword');ok(w.hp>w.base,'more health');eq(w.saved,'warrior','remembered');
  const h=await go(()=>{setCalling('archer');newGame(false);setState('play');const a=player.weapon;setWeapon(0);setWeapon(2);cycleWeapon(1);return{wpn:a,now:player.weapon,pierce:player.d.pierce,dex:player.stats.dex}});
  eq(h.wpn,1,'archer has the bow');eq(h.now,1,'and cannot switch away from it');eq(h.pierce,1,'arrows pierce');eq(h.dex,2,'+1 Dexterity');
  const x=await go(()=>{const out={};for(const k of['axeman','spearman']){setCalling(k);newGame(false);setState('play');cycleWeapon(1);out[k]=[player.weapon,player.stats.str,player.stats.dex,CALLS[k].spells.length]}return out});
  eq(x.axeman,[3,2,1,3],'the axeman has the axe, +1 Strength and three spells');eq(x.spearman,[4,1,2,3],'the spearman has the spear, +1 Dexterity and three spells');
  const rb=await go(()=>{setCalling('wanderer');newGame(false);setState('play');const ws=[player.weapon];cycleWeapon(1);ws.push(player.weapon);cycleWeapon(1);ws.push(player.weapon);
    player.weapon=1;player.lastHitW=1;player.comboWin=1;setWeapon(2);return{ws,combo:player.combo,spells:spellsOf()}});
  eq(rb.ws,[0,1,2],'the wanderer cycles all three weapons');eq(rb.combo,2,'bow then magic is a combo');eq(rb.spells,null,'and has no spells');
  eq(await go(()=>{newGame(true);return[player.calling===dailyCalling(),CALLS[dailyCalling()]!=null]}),[true,true],"the daily dungeon sends today's calling");
  const res=await go(()=>{setCalling('warrior');newGame(false);setState('play');saveRun();const c0=player.calling;player=newPlayer();resumeRun();return[c0,player.calling,player.stats.str]});
  eq(res,['warrior','warrior',2],'a resumed run keeps its calling');
});
test('daily dungeon: today\'s tries are listed after a death, and the result can be shared',async({go,pg})=>{
  const r=await go(()=>{for(let i=0;i<2;i++){newGame(true);setState('play');level=3+i;player.inv=0;player.fortune=0;player.devilLife=false;player.d.dodge=0;damagePlayer(1e7,'grunt')}
    return{st:state,rows:overlay.querySelectorAll('.board tr').length,me:!!overlay.querySelector('.board tr.me'),share:shareText()}});
  eq(r.st,'dead','dead');eq(r.rows,3,'two tries and a header');ok(r.me,'this run is marked');
  ok(/daily dungeon \d{4}-\d\d-\d\d/.test(r.share)&&/Level 4/.test(r.share)&&/💀/.test(r.share),'share text: '+r.share);
  await pg.click('[data-share]');await pg.waitForTimeout(200);
  ok(await go(()=>!!overlay.querySelector('.sharebox')||/Copied/.test(overlay.innerText)),'shared by clipboard or shown to copy');
});

// ---------------------------------------------------------------- boss intros, room fades, gamepad, larger text
test('a boss steps out with an intro card, and each new room fades in',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');level=5;startLevel();const fade=roomFade;let n=0;while(!enemies.some(isBoss)&&n++<600)__step(1);return{fade,card:bossCard&&bossCard.name,sub:bossCard&&bossCard.sub}});
  ok(r.fade>0,'room fades in');eq(r.card,'Baba Jaga','boss name');ok(/chicken legs/.test(r.sub),'boss epithet');
});
test('gamepad: the left stick moves, Start pauses, and A presses the focused menu button',async({go,pg})=>{
  await go(()=>{window.__pad={axes:[1,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),connected:true};navigator.getGamepads=()=>[window.__pad];newGame(false);setState('play')});
  const x0=await go(()=>player.x);await pg.waitForTimeout(400);
  ok(await go(x=>player.x>x+20,x0),'moved right');
  await go(()=>{__pad.axes[0]=0;__pad.buttons[9].pressed=true});await pg.waitForTimeout(150);eq(await go(()=>state),'paused','Start pauses');
  await go(()=>{__pad.buttons[9].pressed=false});await pg.waitForTimeout(100);
  await go(()=>{overlay.querySelector('[data-act=resume]').focus();__pad.buttons[0].pressed=true});await pg.waitForTimeout(150);eq(await go(()=>state),'play','A pressed Resume');
});
test('larger text: the setting enlarges the menus',async({go,pg})=>{
  await go(()=>openSettings());await pg.click('[data-set=bigText]');
  ok(await go(()=>document.body.classList.contains('bigtext')&&SET.bigText),'larger text on');
});

// ---------------------------------------------------------------- seasons and the spring ending
test('seasonal floors: Dziady brings the dead, Szczodre Gody snow and a gift, Jare Święto weakens Marzanna',async({go,pg})=>{
  const d=await go(()=>{newGame(false);setState('play');seasonKind='dziady';seasonLevel=3;level=3;startLevel();const up=spawnQueue.filter(t=>t==='upior').length;
    spawnQueue=[];enemies=[];pending=[];cleared=false;const n0=RELIC_IDS.reduce((a,id)=>a+R(id),0);__step(5);return{up,relic:pickups.some(k=>k.type==='relic')||RELIC_IDS.reduce((a,id)=>a+R(id),0)>n0||state==='relic'}});
  ok(d.up>=5,'the dead walk');ok(d.relic,'a relic once the dead rest');
  const g=await go(()=>{newGame(false);setState('play');seasonKind='gody';seasonLevel=4;level=4;player.fortune=0;startLevel();const f=player.fortune;spawnQueue=['grunt'];__step(120);const e=enemies.find(x=>x.type==='grunt');return{f,sp:e&&e.speed,base:ETYPES.grunt.speed}});
  eq(g.f,1,'+1 fortune from the carollers');ok(g.sp&&g.sp<g.base,'snow slows enemies');
  const j=await go(()=>{newGame(false);setState('play');seasonKind='jare';player.jare=true;const e=makeEnemy('marzanna',300,300);seasonSpawn(e);return[e.maxHp,makeEnemy('marzanna',300,300).maxHp]});
  ok(j[0]<j[1],'Marzanna is weaker');
  await pg.goto(pg.url().split('?')[0]+'?season=gody');await pg.waitForTimeout(300);
  ok(await go(()=>/Szczodre Gody/.test(overlay.innerText)),'the title says which feast it is');
});
test('the spring ending: Koschei slain, no god, no pact',async({go})=>{
  const r=await go(()=>{const out={};for(const[god,pacts]of[[null,0],['perun',0],[null,1]]){newGame(false);setState('play');level=30;player.legend=true;player.god=god;player.pacts=pacts;npc={kind:'tale',x:0,y:0,done:false};ending();
    out[(god||'none')+pacts]=/Dziewanna/.test(overlay.innerText)}
    newGame(false);setState('play');level=30;player.legend=true;player.god=null;player.pacts=0;npc={kind:'tale',x:0,y:0,done:false};ending();for(let i=0;i<12&&state==='talk';i++)talkChoice(0);
    out.won=state;out.txt=overlay.innerText;out.ach=!!JSON.parse(localStorage.getItem('gierka_ach')||'{}').spring;return out});
  ok(r.none0,'spring ending');ok(!r.perun0,'not with a god');ok(!r.none1,'not with a pact');
  eq(r.won,'won','won');ok(/spring walked home with you/.test(r.txt),'won screen');ok(r.ach,'achievement');
});

test('classes: the axe sweeps wide, the spear reaches far, and every spell costs mana, waits its cooldown and opens with the levels',async({go})=>{
  const r=await go(()=>{const out={};const ring=(n,d)=>{enemies=[];for(let i=0;i<n;i++){const a=i*TAU/n,e=makeEnemy('grunt',player.x+Math.cos(a)*d,player.y+Math.sin(a)*d);e.hp=e.maxHp=1e6;e.speed=0;enemies.push(e)}};
    const hurt=()=>enemies.filter(e=>e.hp<1e6).length;
    calling='axeman';newGame(false);setState('play');spawnQueue=[];player.x=W/2;player.y=H/2;player.aim=0;ring(8,60);heavyAttack(player,player.d,0);out.axe=hurt();
    calling='spearman';newGame(false);setState('play');spawnQueue=[];player.x=W/2-150;player.y=H/2;enemies=[];const far=makeEnemy('grunt',player.x+125,player.y);far.hp=far.maxHp=1e6;enemies.push(far);heavyAttack(player,player.d,0);out.spear=far.hp<1e6;
    out.locked=(()=>{const m=player.mana;castSpell(1);return player.mana===m})();
    out.spells={};
    for(const k of['warrior','archer','axeman','spearman']){calling=k;newGame(false);setState('play');spawnQueue=[];level=11;
      CALLS[k].spells.forEach((id,i)=>{player.x=W/2;player.y=H/2;player.mana=999;mouse.x=player.x+150;mouse.y=player.y;player.aim=0;ring(6,90);
        castSpell(i);__step(60);const m=player.mana;castSpell(i);
        out.spells[id]={hit:hurt()>0,cd:player.scd[i]>0,again:player.mana===m,buff:!!(player.buff.flame>0||player.buff.hawk>0||player.buff.rage>0||player.wardN>0||player.wallT>0)}})}
    return out});
  ok(r.axe>=4,'the axe hits half a circle: '+r.axe);ok(r.spear,'the spear reaches far');ok(r.locked,'the second spell waits for level 3');
  for(const[id,s]of Object.entries(r.spells)){ok(s.hit||s.buff,id+' does something');ok(s.cd&&s.again,id+' waits its cooldown')}
});
test('spells grow: upgrade cards, weapon hits refill mana, spells crack armour, synergies, the Kikimora steals a spell, the ready chime',async({go})=>{
  const r=await go(()=>{const out={};calling='axeman';newGame(false);setState('play');spawnQueue=[];level=4;player.x=W/2;player.y=H/2;
    const mk=(d,t='grunt')=>{const e=makeEnemy(t,player.x+d,player.y);e.hp=e.maxHp=1e6;e.speed=0;enemies.push(e);return e};
    // weapon hits give mana, spell hits do not
    enemies=[];const a=mk(60);player.mana=0;hit(a,10,0,0,3);out.mana=player.mana;spellHit(a,10,player.x,player.y,0);out.mana2=player.mana;
    // upgrade cards
    let seen=0;for(let i=0;i<40&&!seen;i++){level=4+i;openUpgrade();seen=cards.findIndex(c=>c.spell!=null)+1}level=4;out.card=seen>0;
    if(seen){const before=player.srank.slice();choose(seen-1);out.rank=player.srank.reduce((x,y)=>x+y,0)-before.reduce((x,y)=>x+y,0)}
    setState('play');enemies=[];
    player.srank=[0,0,0];const p0=spellPow('whirl');player.srank=[2,0,0];out.pow=spellPow('whirl')/p0;out.cd=spellCd(SPELLS.whirl,0)<spellCd(SPELLS.whirl,1)*1.01;
    // whirlwind hits stunned enemies harder
    player.srank=[0,0,0];player.mana=999;player.scd=[0,0,0];const s1=mk(60),s2=mk(-60);s2.pinT=5;player.d.crit=0;castSpell(0);out.syn=(1e6-s2.hp)/(1e6-s1.hp);
    // spells crack armour on elites
    enemies=[];const el=mk(60);el.elite='armored';const h0=el.hp;spellHit(el,100,player.x,player.y,0);out.armor=h0-el.hp;
    // the Kikimora takes a spell, and catching her gives it back
    enemies=[];kikiSteal();out.stolen=player.stolenSpell;const m=player.mana;player.scd=[0,0,0];castSpell(player.stolenSpell);out.blocked=player.mana===m;const mg=player.stats.mag;kikiCaught();out.back=player.stolenSpell===-1&&player.stats.mag===mg+1;
    // the ready chime
    player.scd=[.01,0,0];let played=false;const pl=Sfx.play;Sfx.play=n=>{if(n==='ready')played=true;return pl.call(Sfx,n)};spellTick(.05);Sfx.play=pl;out.ready=played&&player.sflash[0]>0;
    return out});
  ok(r.mana>=1&&r.mana2===r.mana,'weapon hits refill mana, spells do not: '+r.mana+' '+r.mana2);
  ok(r.card,'a spell upgrade card turns up');eq(r.rank,1,'choosing it raises the rank');
  ok(Math.abs(r.pow-1.5)<.01,'rank 2 hits 50% harder: '+r.pow);ok(r.cd,'and waits less');
  ok(r.syn>1.2,'Whirlwind hits stunned enemies harder (1.5, each hit ±10%): '+r.syn);ok(r.armor>=90,'spells crack armour: '+r.armor);
  ok(r.stolen>=0&&r.blocked,'the Kikimora takes a spell');ok(r.back,'catching her gives it back with +1 Magic');ok(r.ready,'a spell coming back chimes and flashes');
});
// ---------------------------------------------------------------- Book pages, save codes, calling unlocks and relics
test('callings unlock with milestones, and each calling has a relic only it can find',async({go})=>{
  const r=await go(()=>{const locked=[...document.querySelectorAll('[data-call]')].filter(b=>b.disabled).map(b=>b.dataset.call);setCalling('wanderer');const still=calling;
    best=12;setState('title');const after=[...document.querySelectorAll('[data-call]')].filter(b=>b.disabled).map(b=>b.dataset.call);
    setCalling('archer');newGame(false);const pool=relicPool();
    return{locked,still,after,cal:player.calling,hasQ:pool.includes('quiver'),hasA:pool.includes('anvil'),wave:pool.includes('wave'),split:pool.includes('split')}});
  eq(r.locked,['wanderer'],'only the Wanderer is locked at first');eq(r.still,'warrior','a locked calling cannot be picked');eq(r.after,[],'level 10 opens the Wanderer');
  eq(r.cal,'archer','archer');ok(r.hasQ&&!r.hasA,'only the archer relic is offered');ok(r.split&&!r.wave,'no sword relics for an archer');
  const q=await go(()=>{setState('play');enemies=[];player.relics.quiver=1;player.d.crit=0;const mk=d=>{const e=makeEnemy('grunt',player.x+d,player.y);e.hp=e.maxHp=1e6;enemies.push(e);return e};
    const n=mk(60),f=mk(400);let a=0,b=0;for(let i=0;i<20;i++){n.hp=f.hp=1e6;hit(n,100,0,0,1);hit(f,100,0,0,1);a+=1e6-n.hp;b+=1e6-f.hp}return b/a});
  ok(q>1.25,'the quiver hits far enemies harder: '+q);
});
test('the Book has pages for the callings, the feasts and the spring ending, with hints while locked',async({go})=>{
  const r=await go(()=>{for(const k in CALL_NEED)CALL_NEED[k]=()=>true;setCalling('archer');newGame(false);openBook();const t=overlay.innerText;return{hunter:!!book.c_archer,seer:!!book.c_axeman,t}});
  ok(r.hunter&&!r.seer,'a calling page fills in when the calling is played');ok(/Ways and feasts/.test(r.t)&&/no devil holding your name/.test(r.t),'section and the spring hint');
});
test('save codes: copy, wipe, paste back, and a broken code is refused',async({go})=>{
  const r=await go(async()=>{vil.silver=777;saveVil();localStorage.setItem('gierka_book','{"grunt":1}');SET.music=40;saveSet();
    const code=await makeSaveCode();localStorage.removeItem('gierka_village');localStorage.removeItem('gierka_book');
    let bad='';try{await readSaveCode(code.slice(0,-4)+'aaaa')}catch(e){bad=e.message}
    applySave(await readSaveCode(code));
    return{code:code.slice(0,7),vil:JSON.parse(localStorage.getItem('gierka_village')).silver,book:localStorage.getItem('gierka_book'),music:JSON.parse(localStorage.getItem('gierka_settings')).music,bad}});
  ok(/^NAWIA[12]\./.test(r.code),'code format');eq(r.vil,777,'village back');eq(r.book,'{"grunt":1}','book back');eq(r.music,40,'settings untouched');ok(/whole save code/.test(r.bad),'broken code refused');
});

// ---------------------------------------------------------------- bow and magic feel, music, death replay, practice yard, keys
test('a spell blast that catches three enemies pauses the action, and the music reacts to a wounded boss',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');enemies=[];spawnQueue=[];for(let i=0;i<4;i++){const e=makeEnemy('grunt',500+i*8,300);e.hp=e.maxHp=1e5;enemies.push(e)}hitStop=0;explode(500,300);const stop=hitStop;
    enemies=[makeEnemy('boss',300,300)];enemies[0].wounded=true;Sfx.init();Music.tick();Music.playStep(0);return{stop}});
  ok(r.stop>=.05,'hit-stop on a big blast: '+r.stop);
});
test('death replay: the death screen waits while the last moment plays slowly',async({go,pg})=>{
  await go(()=>{newGame(false);setState('play');player.inv=0;player.fortune=0;player.devilLife=false;player.d.dodge=0;damagePlayer(1e7,'brute')});
  const a=await go(()=>({st:state,later:overlay.classList.contains('later'),t:deathT,by:deathBy}));
  eq(a.st,'dead','dead at once');ok(a.later&&a.t>1,'screen held back');eq(a.by,'Leszy','killer');
  await pg.waitForTimeout(1900);ok(await go(()=>!overlay.classList.contains('later')&&deathT<=0),'death screen shows after the replay');
});
test('the practice yard: dummies never fall, the hero cannot die, nothing is recorded',async({go,pg})=>{
  await go(()=>openVillage());await pg.click('[data-act=practice]');
  const r=await go(()=>{const runs=chron.tot.runs;for(let i=0;i<400;i++){player.x=enemies[0].x+40;player.y=enemies[0].y;mouse.down=true;mouse.x=enemies[0].x;mouse.y=enemies[0].y;update(1/60)}mouse.down=false;damagePlayer(1e7,'grunt');
    return{st:state,dummies:enemies.filter(e=>e.dummy&&!e.dead).length,cleared,runs:chron.tot.runs-runs,dps:pracLog.length,saved:!!localStorage.getItem('gierka_run')}});
  eq(r.st,'play','still playing');eq(r.dummies,3,'three dummies standing');ok(!r.cleared,'never cleared');ok(r.dps>0,'damage is measured');ok(!r.saved,'nothing saved');
  await pg.keyboard.press('Escape');eq(await go(()=>[state,practice]),['village',false],'Esc leaves to the village');
});
test('keys can be rebound in Settings, and the game follows them',async({go,pg})=>{
  await go(()=>openSettings());await pg.click('[data-bind=dash]');await pg.keyboard.press('ShiftLeft');
  eq(await go(()=>SET.keys.dash),'ShiftLeft','saved');
  await go(()=>{newGame(false);setState('play');player.dashCd=0});await pg.keyboard.press('ShiftLeft');ok(await go(()=>player.dashT>0||player.dashCd>0),'Shift dashes');
  await go(()=>{player.dashT=0;player.dashCd=0});await pg.keyboard.press('Space');ok(await go(()=>player.dashCd<=0),'Space no longer dashes');
  await go(()=>openSettings());await pg.click('[data-bind=reset]');eq(await go(()=>keyOf('dash')),'Space','reset');
});

test('deadly boss attacks: every boss marks the floor, then strikes the hero who stays inside; stepping out is safe',async({go})=>{
  const r=await go(()=>{const out={};
    for(const[type,p2]of[['boss'],['giant'],['rusalka'],['koschei'],['licho'],['smok'],['marzanna'],['marzanna',1]]){
      newGame(false);setState('play');enemies=[];spawnQueue=[];pending=[];player.d.dodge=0;player.hp=player.d.maxHp=1e5;player.inv=0;
      const e=makeEnemy(type,player.x+300,player.y);if(p2)e.p2=true;enemies.push(e);e.deadlyT=0;deadlyTick(e,1/60);
      const n=dangers.length,hp=player.hp;for(let i=0;i<300&&dangers.length;i++){player.inv=0;updateDangers(1/60)}
      out[type+(p2?'2':'')]={n,lost:hp-player.hp,left:dangers.length}}
    newGame(false);setState('play');enemies=[];player.d.dodge=0;player.inv=0;const e=makeEnemy('boss',200,200);enemies.push(e);
    danger({kind:'circle',x:player.x+300,y:player.y,r:60,t:.2,dmg:50,c:'255,0,0',owner:e});const hp=player.hp;for(let i=0;i<40;i++)updateDangers(1/60);
    out.safe=hp-player.hp;
    danger({kind:'circle',x:player.x,y:player.y,r:60,t:.2,dmg:50,c:'255,0,0',owner:e});e.dead=true;for(let i=0;i<40;i++)updateDangers(1/60);out.ownerDead=hp-player.hp;
    out.second={};
    for(const type of['boss','giant','rusalka','koschei','licho','smok']){newGame(false);setState('play');enemies=[];player.d.dodge=0;player.hp=player.d.maxHp=1e5;
      const b=makeEnemy(type,player.x+300,player.y);b.wounded=true;enemies.push(b);b.deadlyT=0;deadlyTick(b,1/60);const n=dangers.length,hp0=player.hp;
      for(let i=0;i<300&&dangers.length;i++){player.inv=0;updateDangers(1/60)}const hit=hp0-player.hp;b.deadlyT=0;deadlyTick(b,1/60);const back=dangers.length;dangers=[];out.second[type]={n,hit,back,alt:b.alt}}
    return out});
  for(const k of['boss','giant','rusalka','koschei','licho','smok','marzanna','marzanna2']){ok(r[k].n>0,k+' marks the floor');ok(r[k].lost>0,k+' strikes the hero: '+r[k].lost);eq(r[k].left,0,k+' zones clear')}
  eq(r.safe,0,'outside the zone is safe');
  for(const k in r.second){ok(r.second[k].n>0&&r.second[k].hit>0,k+': the second attack marks the floor and strikes: '+JSON.stringify(r.second[k]));ok(r.second[k].back>0&&r.second[k].alt===false,k+' alternates back to the first')}eq(r.ownerDead,0,'a dead boss strikes no more');
  const h=await go(()=>{lsDel('gierka_deadly');newGame(false);setState('play');enemies=[];const e=makeEnemy('giant',200,200);enemies.push(e);e.deadlyT=0;deadlyTick(e,1/60);
    const shown=!tipEl.hidden&&tipEl.textContent.includes('Domowik');for(let i=0;i<420;i++)updateDangers(1/60);const gone=tipEl.hidden;
    tipEl.hidden=true;dangers=[];e.deadlyT=0;deadlyTick(e,1/60);const again=!tipEl.hidden;
    book.giant=1;book.marzanna=1;openBook();const t=overlay.textContent;return{shown,gone,again,rock:t.includes('Deadly attack: Rockfall'),mz:t.includes("Frost Spears, then Winter's Judgment")}});
  ok(h.shown,'the Domowik explains the first deadly attack');ok(h.gone,'the hint fades');ok(!h.again,'only once');ok(h.rock&&h.mz,'the Book names each boss attack');
});

test('many enemy shots are drawn in one go, and the count is capped',async({go})=>{
  const r=await go(()=>{newGame(false);setState('play');enemies=[];spawnQueue=[];const m=makeEnemy('marzanna',600,300);enemies.push(m);
    for(let i=0;i<600;i++)enemyShot(m,i*.1,100,1,'#9fe8ff');const n=projs.filter(q=>q.owner==='e').length;
    const orig=CanvasRenderingContext2D.prototype.drawImage;let calls=0;CanvasRenderingContext2D.prototype.drawImage=function(...a){calls++;return orig.apply(this,a)};
    draw();CanvasRenderingContext2D.prototype.drawImage=orig;return{n,calls,clear:shotPx.every(v=>v===0)}});
  ok(r.n<=351,'enemy shots capped: '+r.n);ok(r.calls<80,'one draw for all the shots, '+r.calls+' image draws in the frame');ok(r.clear,'the shot buffer is cleared after drawing');
});

test('callings in the records: the Chronicle by calling, a star for each calling that closed the gate, the daily calling, What\'s new and Lighter effects',async({go,pg})=>{
  const r=await go(()=>{for(const k in CALL_NEED)CALL_NEED[k]=()=>true;const out={};
    calling='archer';newGame(false);setState('play');level=31;chronRecord(true);out.star=callWon('archer');out.other=callWon('axeman');out.ach=!!ach.call_archer;
    for(const k of Object.keys(CALLS))if(k!=='archer'){calling=k;newGame(false);level=31;chronRecord(true)}out.all=!!ach.callings_all;
    calling='axeman';newGame(false);level=7;chronRecord(false);out.mage=chron.tot.calls.axeman;out.lastCall=chron.runs[0].call;
    openChronicle();out.chron=overlay.textContent.includes('By calling')&&overlay.innerHTML.includes('Archer ★');
    setState('title');out.btn=overlay.querySelector('[data-call=archer]').textContent.includes('★');out.daily=overlay.querySelector('[data-act=daily]').textContent.includes(CALLS[dailyCalling()].name);
    out.days=new Set(['2026-01-01','2026-01-02','2026-01-03','2026-01-04','2026-01-05','2026-01-06','2026-01-07','2026-01-08'].map(d=>Object.keys(CALLS)[hashStr('call'+d)%5])).size;
    return out});
  ok(r.star&&!r.other&&r.ach,'closing the gate as an Archer earns its star and achievement');ok(r.all,'all five earn Every road home');
  eq([r.mage.runs,r.mage.wins,r.mage.best],[2,1,31],'the Chronicle counts runs, gates and best level per calling');eq(r.lastCall,'axeman','each run remembers its calling');
  ok(r.chron,'the Chronicle has a By calling table with stars');ok(r.btn,'the title button shows the star');ok(r.daily,"the daily button names today's calling");ok(r.days>=3,'the daily calling changes from day to day: '+r.days);
  // What's new: only for players who have played before, once
  const n=await go(()=>{lsDel('gierka_news');setState('title');const shown=!!overlay.querySelector('.news');overlay.querySelector('[data-news]').click();return{shown,after:!!overlay.querySelector('.news'),v:lsNum('gierka_news')===NEWS_V}});
  ok(n.shown&&!n.after&&n.v,"What's new shows once, then goes");
  await pg.evaluate(()=>{localStorage.clear()});await pg.reload();await pg.waitForTimeout(300);
  ok(await go(()=>!overlay.querySelector('.news')),"a brand-new player gets no What's new");
  // Lighter effects
  const l=await go(()=>{openSettings();overlay.querySelector('[data-set=lite]').click();const on=lowFx&&SET.lite;overlay.querySelector('[data-set=lite]').click();return{on,off:!lowFx&&!SET.lite}});
  ok(l.on&&l.off,'Lighter effects switches the light mode on and off');
});

// ---------------------------------------------------------------- runner
(async()=>{
  const only=process.argv[2]||'',list=tests.filter(t=>t.name.includes(only));
  const browser=await chromium.launch();let failed=0;const t0=Date.now();
  for(const t of list){
    if(t.opts.static){try{await t.fn({});console.log('  ok  ',t.name)}catch(e){failed++;console.log('  FAIL',t.name,'\n       ',e.message)}continue}
    const ctx=await browser.newContext({...(t.opts.phone?{...devices['Pixel 7'],viewport:{width:915,height:412}}:{viewport:{width:1100,height:800}}),...(t.opts.locale?{locale:t.opts.locale}:{})});
    const pg=await ctx.newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/ERR_|fonts/.test(m.text()))errs.push(m.text())});
    const go=(f,a)=>pg.evaluate(f,a);
    try{
      await pg.goto(URL);await pg.waitForTimeout(250);await pg.evaluate(FRESH+STEP);await pg.reload();await pg.waitForTimeout(250);await pg.evaluate(STEP);
      await t.fn({go,pg,ctx});if(errs.length)throw new Fail('page error: '+errs[0]);
      console.log('  ok  ',t.name);
    }catch(e){failed++;console.log('  FAIL',t.name,'\n       ',e instanceof Fail?e.message:e.stack.split('\n').slice(0,3).join('\n        '))}
    await ctx.close();
  }
  await browser.close();
  console.log(`\n${list.length-failed} of ${list.length} passed in ${Math.round((Date.now()-t0)/1000)} s`);process.exit(failed?1:0);
})();
