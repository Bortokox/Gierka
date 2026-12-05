// Keyboard and mouse input.
'use strict';
// ---------- input ----------
// The movement direction from the keys, or from the touch stick when it is held.
function moveAxis(){
  let mx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),my=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
  if(touch.mx||touch.my){mx=touch.mx;my=touch.my}else if(pad.mx||pad.my){mx=clamp(pad.mx,-1,1);my=clamp(pad.my,-1,1)}return[mx,my];
}
addEventListener('keydown',ev=>{
  const e=remapEv(ev);keys[e.code]=true;
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(state==='play'){
    // a class casts its spells with Q E R (or 1 2 3); the Wanderer switches weapons
    const sp=['KeyQ','KeyE','KeyR'].indexOf(e.code),dg=['Digit1','Digit2','Digit3'].indexOf(e.code);
    if(solo()){if(sp>=0&&!e.repeat)castSpell(sp);else if(dg>=0)castSpell(dg)}
    else{if(dg>=0)setWeapon(dg);if(e.code==='KeyQ')cycleWeapon(-1);if(e.code==='KeyE')cycleWeapon(1)}
    if(e.code==='Space')dash();
    if(e.code==='KeyF'&&npcNear())talkNpc();
    else if(e.code==='KeyF'&&merchant&&Math.hypot(player.x-merchant.x,player.y-merchant.y)<70)openShop();
    if(e.code==='Escape'||e.code==='KeyP')setState('paused');
    if(e.code==='Escape'&&practice)return leavePractice();
  }else if(state==='book'||state==='settings'||state==='chronicle'){if(e.code==='Escape')metaBack()}
  else if(state==='paused'){if(e.code==='Escape'||e.code==='KeyP'||e.code==='Enter')setState('play')}
  else if(state==='talk'){const i=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);if(i>=0)talkChoice(i);if(e.code==='Escape')talkEsc()}
  else if(state==='upgrade'){const i=['Digit1','Digit2','Digit3'].indexOf(e.code);if(i>=0)choose(i);if(e.code==='KeyR')reroll('upgrade')}
  else if(state==='shop'){const i=['Digit1','Digit2','Digit3'].indexOf(e.code);if(i>=0)buy(i);if(e.code==='Escape'||e.code==='KeyF')setState('play')}
  else if(state==='lesson'||state==='altar'){const i=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);if(i>=0)(state==='lesson'?takeLesson:takeAltar)(i)}
  else if(state==='village'){const i=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6'].indexOf(e.code);if(i>=0)build(Object.keys(BUILD)[i]);if(e.code==='Escape')setState('title')}
  else if(state==='bossrelic'){if(e.code==='Digit1'||e.code==='Enter')takeBoss(true);else if(e.code==='Digit2'||e.code==='Escape')takeBoss(false)}
  else if(state==='relic'&&!gambling){const i=['Digit1','Digit2','Digit3'].indexOf(e.code);if(i>=0)chooseRelic(i);if(e.code==='KeyR')reroll('relic');if(e.code==='KeyG')gamble()}
  if(e.code==='KeyN'&&!e.repeat)setMusic(!Music.on);
  if(e.code==='KeyM'&&!e.repeat)setMuted(!Sfx.muted);
  else if(state==='title'&&savedRunLine()&&(e.code==='Enter'||e.code==='Space'))resumeRun();
  else if((state==='title'||state==='dead')&&(e.code==='Enter'||e.code==='Space'))newGame(state==='dead'&&daily);
});
addEventListener('keyup',ev=>{keys[remapEv(ev).code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouse.down=false;if(state==='play')setState('paused')});
// The canvas keeps its 3:2 shape inside its box (full screen letterboxes it), so map through the drawn area.
function setMouse(e){const r=cv.getBoundingClientRect(),s=Math.min(r.width/W,r.height/H),ox=r.left+(r.width-W*s)/2,oy=r.top+(r.height-H*s)/2;mouse.x=(e.clientX-ox)/s;mouse.y=(e.clientY-oy)/s}
cv.addEventListener('pointermove',setMouse);
cv.addEventListener('pointerdown',e=>{setMouse(e);if(e.button===0)mouse.down=true});
addEventListener('pointerup',e=>{if(e.button===0)mouse.down=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{if(state!=='play')return;e.preventDefault();cycleWeapon(e.deltaY>0?1:-1)},{passive:false});
overlay.addEventListener('click',e=>{
  const op=e.target.closest('[data-opt]');if(op)return talkChoice(+op.dataset.opt);
  const c=e.target.closest('[data-card]');if(c)return choose(+c.dataset.card);
  const ls=e.target.closest('[data-lesson]');if(ls)return takeLesson(+ls.dataset.lesson);
  const al=e.target.closest('[data-altar]');if(al)return takeAltar(+al.dataset.altar);
  const bd=e.target.closest('[data-build]');if(bd)return build(bd.dataset.build);
  const by=e.target.closest('[data-buy]');if(by)return buy(+by.dataset.buy);
  const rc=e.target.closest('[data-relic]');if(rc&&!gambling)return chooseRelic(+rc.dataset.relic);
  const b=e.target.closest('[data-act]');if(!b)return;
  const act=b.dataset.act;if(act==='practice')return startPractice();if(act==='leave-yard')return leavePractice();if(act==='village')openVillage();else if(act==='title')setState('title');else if(act==='start')newGame(false);else if(act==='daily')newGame(true);else if(act==='again')newGame(daily);else if(act==='leave')setState('play');else if(act==='take-boss')takeBoss(true);else if(act==='leave-boss')takeBoss(false);else if(act==='resume')setState('play');else if(act==='reroll-upgrade')reroll('upgrade');else if(act==='reroll-relic')reroll('relic');else if(act==='gamble')gamble();else if(act==='next')nextLevel();else if(act==='onward')setState('play');else if(act==='continue')resumeRun();else if(act==='book')openBook();else if(act==='chronicle')openChronicle();else if(act==='settings')openSettings();else if(act==='meta-back')metaBack();
});
