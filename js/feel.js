// Boss intro cards, the fade between rooms, gamepad controls and the larger-text option.
'use strict';
// ---------- boss intros ----------
// When a boss steps out, black bars slide in with its name, what the tales call it, and a saying.
const BOSS_CARD={
  boss:['Witch of the hut on chicken legs','“Little hut, little hut, turn your back to the forest and your face to me.”','Wiedźma z chatki na kurzej nóżce','„Chatko, chatko, obróć się tyłem do lasu, a przodem do mnie.”'],
  giant:['Who heaped up the mountains','“Big as an oak, slow as a winter, and just as hard to get rid of.”','Ten, który usypał góry','„Wielki jak dąb, powolny jak zima i tak samo trudno się go pozbyć.”'],
  rusalka:['Maiden of the drowning pool','“Do not dance with her in the rye, and do not answer when she calls your name.”','Panna z topieli','„Nie tańcz z nią w życie i nie odpowiadaj, gdy woła cię po imieniu.”'],
  koschei:['The Deathless','“His death is in a needle, the needle in an egg, the egg in a duck.”','Nieśmiertelny','„Jego śmierć w igle, igła w jajku, jajko w kaczce.”'],
  licho:['One-eyed misfortune','“Misfortune never sleeps.”','Jednookie nieszczęście','„Licho nie śpi.”'],
  smok:['The dragon under Wawel','“It ate the sheep of the whole valley. Tonight it is still hungry.”','Smok spod Wawelu','„Zjadł owce z całej doliny. Dziś wciąż jest głodny.”'],
  marzanna:['Goddess of winter and death','“Winter does not leave by itself. It has to be drowned.”','Bogini zimy i śmierci','„Zima nie odchodzi sama. Trzeba ją utopić.”']
};
let bossCard=null,roomFade=0;
// The death replay: the moment of the killing blow, slowed to a quarter and closing in on the hero, before the death screen shows.
const DEATH_T=1.6;let deathT=0,deathBy='';
function deathReplay(){deathT=DEATH_T;deathBy=killerName();overlay.classList.add('later')}
// A slow device (under about 40 frames a second for three seconds of play) keeps fewer particles for the rest of the session.
let lowFx=!!SET.lite,fxEma=1/60,fxSlow=0;
function bossIntro(e){
  if(!isBoss(e)||!BOSS_CARD[e.type]||(player.introSeen&&player.introSeen===level+':'+e.type))return;
  player.introSeen=level+':'+e.type;const c=BOSS_CARD[e.type];
  bossCard={name:ENAME[e.type],sub:PL?c[2]:c[0],line:PL?c[3]:c[1],col:e.c||'#ffb347',t:3,max:3};freeze(.35);shake=Math.max(shake,6);
}
const cardA=()=>{const el=bossCard.max-bossCard.t;return[Math.min(1,el*3),Math.min(1,el*3,bossCard.t*2)]};
// The black bars go under the HUD, so health and the weapons stay in sight; the name goes over it.
function drawFeelUnder(){
  if(!(bossCard&&bossCard.t>0&&state==='play'))return;const bar=44*cardA()[1];
  ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,W,bar);ctx.fillRect(0,H-bar,W,bar);ctx.restore();
}
function drawFeel(){
  const c=ctx;drawPractice();
  if(bossCard&&bossCard.t>0&&state==='play'){
    const[inA,a]=cardA();
    c.save();c.globalAlpha=a;c.textAlign='center';
    c.font="400 52px 'Ruslan Display',Cinzel,serif";c.lineWidth=7;c.strokeStyle='#000';const y=H-215+(1-inA)*20;
    c.strokeText(bossCard.name,W/2,y);c.fillStyle=bossCard.col;c.fillText(bossCard.name,W/2,y);
    c.font='600 17px Inter,system-ui,sans-serif';c.fillStyle='#ece6d6';c.lineWidth=4;c.strokeText(bossCard.sub,W/2,y+30);c.fillText(bossCard.sub,W/2,y+30);
    c.font='italic 400 15px Inter,system-ui,sans-serif';c.fillStyle='#c9c4d6';wrapText(bossCard.line,W-200).forEach((l,i)=>{c.strokeText(l,W/2,y+56+i*20);c.fillText(l,W/2,y+56+i*20)});
    c.restore();
  }
  if(deathT>0&&state==='dead'){const k=1-deathT/DEATH_T;c.save();const g=c.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,H*.75);g.addColorStop(0,'rgba(60,0,0,0)');g.addColorStop(1,`rgba(60,0,0,${.6*k})`);c.fillStyle=g;c.fillRect(0,0,W,H);
    c.globalAlpha=Math.min(1,k*2);c.textAlign='center';c.font="400 40px 'Ruslan Display',Cinzel,serif";c.lineWidth=6;c.strokeStyle='#000';const t=tr('Slain by ','Zabójca: ')+deathBy;c.strokeText(t,W/2,H-120);c.fillStyle='#ff8a7a';c.fillText(t,W/2,H-120);c.restore()}
  if(roomFade>0){c.save();c.globalAlpha=Math.min(1,roomFade);c.fillStyle='#0d0e14';c.fillRect(0,0,W,H);c.restore()}
}
// rdt: real time, so the fade and the card run the same at every game speed and during hit-stop.
function feelTick(rdt){
  if(roomFade>0)roomFade-=rdt*3.2;
  if(deathT>0){deathT-=rdt;if(deathT<=0||state!=='dead'){deathT=0;overlay.classList.remove('later')}}
  if(state==='play'&&!lowFx){fxEma+=(rdt-fxEma)*.05;fxSlow=fxEma>1/40?fxSlow+rdt:0;if(fxSlow>3)lowFx=true}
  if(bossCard&&state==='play'){bossCard.t-=rdt;if(bossCard.t<=0)bossCard=null}
  padTick();
}

// ---------- gamepad ----------
// Standard layout: left stick moves, right stick aims, RT or RB attacks, A or LT dashes, X talks, Start pauses.
// A class casts its spells with LB, Y and B; the Wanderer switches weapons with Y and LB.
// In menus the d-pad or left stick moves between buttons, A presses, B goes back.
const pad={on:false,mx:0,my:0,prev:[],navT:0};
addEventListener('gamepadconnected',()=>{pad.on=true});
const FOCUSABLE='button:not([disabled]),[data-card],[data-relic],[data-opt],[data-build],[data-buy],[data-lesson],[data-altar],input[type=checkbox],input[type=range]';
function padKey(code){for(const t of['keydown','keyup'])dispatchEvent(new KeyboardEvent(t,{code,bubbles:true}))}
function padNav(dir){
  const els=[...overlay.querySelectorAll(FOCUSABLE)].filter(el=>el.offsetParent!==null);if(!els.length)return;
  let i=els.indexOf(document.activeElement);i=i<0?0:(i+dir+els.length)%els.length;const el=els[i];
  if(!el.hasAttribute('tabindex')&&el.tagName!=='BUTTON'&&el.tagName!=='INPUT')el.tabIndex=-1;el.focus();el.scrollIntoView({block:'nearest'});
}
function padTick(){
  const gps=navigator.getGamepads?navigator.getGamepads():[];let g=null;for(const x of gps)if(x&&x.connected){g=x;break}
  if(!g){pad.mx=pad.my=0;return}pad.on=true;
  const b=i=>!!(g.buttons[i]&&(g.buttons[i].pressed||g.buttons[i].value>.5)),was=i=>!!pad.prev[i],hit=i=>b(i)&&!was(i);
  const dz=v=>Math.abs(v)<.2?0:v,ax=dz(g.axes[0]||0),ay=dz(g.axes[1]||0),rx=dz(g.axes[2]||0),ry=dz(g.axes[3]||0);
  if(state==='play'){
    pad.mx=ax+(b(15)?1:0)-(b(14)?1:0);pad.my=ay+(b(13)?1:0)-(b(12)?1:0);
    const p=player;
    if(Math.hypot(rx,ry)>.3){mouse.x=p.x+rx*160;mouse.y=p.y+ry*160}
    const atk=b(7)||b(5);
    if(atk&&Math.hypot(rx,ry)<=.3){const t=nearestEnemy(p.x,p.y,new Set(),520);if(t){mouse.x=t.x;mouse.y=t.y}else if(pad.mx||pad.my){mouse.x=p.x+pad.mx*160;mouse.y=p.y+pad.my*160}}
    if(atk)mouse.down=true;else if(was(7)||was(5))mouse.down=false;
    if(hit(0)||hit(6))dash();
    if(hit(2))padKey(keyOf('talk'));
    if(solo()){if(hit(4))castSpell(0);if(hit(3))castSpell(1);if(hit(1))castSpell(2)}
    else{if(hit(3))cycleWeapon(1);if(hit(4))cycleWeapon(-1)}
    if(hit(9))setState('paused');
  }else{
    pad.mx=pad.my=0;if((was(7)||was(5))&&!b(7)&&!b(5))mouse.down=false;
    pad.navT-=1/60;const v=(b(13)||b(15)||ay>.5||ax>.5)?1:(b(12)||b(14)||ay<-.5||ax<-.5)?-1:0;
    if(v&&pad.navT<=0){padNav(v);pad.navT=.22}else if(!v)pad.navT=0;
    if(hit(0)){const el=document.activeElement;if(el&&overlay.contains(el))el.click();else if(state==='title'||state==='dead')padKey('Enter');else padNav(1)}
    if(hit(1))padKey('Escape');
    if(hit(9))padKey(state==='paused'?'Escape':'Enter');
  }
  pad.prev=g.buttons.map((_,i)=>b(i));
}

// ---------- larger text ----------
const applyBigText=()=>document.body.classList.toggle('bigtext',!!SET.bigText);
applyBigText();
// ---------- screen readers ----------
// The menus are read out as they change; the playing field itself is a picture.
cv.setAttribute('role','img');cv.setAttribute('aria-label',tr("Nawia's Gate: the dungeon","Brama Nawii: loch"));
overlay.setAttribute('aria-live','polite');
