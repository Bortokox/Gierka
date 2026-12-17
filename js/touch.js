// Touch controls for phones and tablets. They switch on by themselves on a phone or tablet, or the first time the
// screen is touched, and Settings can force them on or off.
// Left thumb: a floating stick to walk. Right thumb: hold to attack the nearest enemy, or drag to aim.
// Buttons: dash, next weapon (the Wanderer) or three spells (a class), talk (only near someone to talk or trade with) and pause.
'use strict';
const touch={on:false,mx:0,my:0,move:null,aim:null,held:false};
const touchEl=document.getElementById('touch');
touchEl.innerHTML=`<div class="stick" data-s="move"><i></i></div><div class="stick" data-s="aim"><i></i></div>
  <button type="button" data-t="pause" aria-label="${tr('Pause','Pauza')}">II</button>
  <button type="button" data-t="full" aria-label="${tr('Full screen','Pełny ekran')}">⛶</button>
  <button type="button" data-t="swap" aria-label="${tr('Next weapon','Następna broń')}"><span></span></button>
  <button type="button" data-t="sp0" hidden><span></span></button><button type="button" data-t="sp1" hidden><span></span></button><button type="button" data-t="sp2" hidden><span></span></button>
  <button type="button" data-t="dash">${tr('Dash','Zryw')}</button>
  <button type="button" data-t="talk" hidden>${tr('Talk','Mów')}</button>`;
const STICK_R=52,DEAD=10;
// Several signs, because browsers disagree: some phones report a fine pointer, especially inside a frame.
function touchLikely(){
  try{const mq=q=>matchMedia(q).matches,n=navigator;
    return mq('(pointer:coarse)')||mq('(any-pointer:coarse)')||/Android|iPhone|iPad|iPod|Mobile|Silk|Kindle/i.test(n.userAgent)||n.platform==='MacIntel'&&n.maxTouchPoints>1}
  catch(e){return false}
}
function setTouch(on){
  touch.on=on;document.body.classList.toggle('touch',on);if(!on)stickUp();
  // swap only the controls list, so a button being tapped on the title screen is not replaced under the finger
  const k=overlay.querySelector('.keys');if(k&&state==='title')k.outerHTML=controlsHtml();
}
function touchOn(){if(!touch.on&&SET.touch!=='off')setTouch(true)}
setTouch(SET.touch==='on'||SET.touch!=='off'&&touchLikely());
addEventListener('touchstart',touchOn,{passive:true,capture:true});
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touchOn()},{capture:true});
overlay.addEventListener('click',e=>{const b=e.target.closest('[data-touchset]');if(!b)return;SET.touch=b.dataset.touchset;saveSet();setTouch(SET.touch==='on'||SET.touch==='auto'&&touchLikely());openSettings()});

function stickEl(k){return touchEl.querySelector(`[data-s="${k}"]`)}
function showStick(k,s){const el=stickEl(k),r=touchEl.getBoundingClientRect();
  if(!s){el.classList.remove('on');return}
  el.classList.add('on');el.style.left=(s.ox-r.left)+'px';el.style.top=(s.oy-r.top)+'px';
  const dx=s.x-s.ox,dy=s.y-s.oy,l=Math.hypot(dx,dy),k2=l>STICK_R?STICK_R/l:1;el.firstChild.style.transform=`translate(${dx*k2}px,${dy*k2}px)`;
}
touchEl.addEventListener('pointerdown',e=>{
  if(e.target.closest('button'))return;e.preventDefault();touchOn();
  const r=touchEl.getBoundingClientRect(),k=e.clientX<r.left+r.width/2?'move':'aim';if(touch[k])return;
  touch[k]={id:e.pointerId,ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY};
  try{touchEl.setPointerCapture(e.pointerId)}catch(_){}showStick(k,touch[k]);stickInput();
});
touchEl.addEventListener('pointermove',e=>{
  for(const k of['move','aim']){const s=touch[k];if(s&&s.id===e.pointerId){s.x=e.clientX;s.y=e.clientY;showStick(k,s)}}stickInput();
});
function stickUp(e){for(const k of['move','aim']){const s=touch[k];if(s&&(!e||s.id===e.pointerId)){touch[k]=null;showStick(k,null)}}stickInput()}
touchEl.addEventListener('pointerup',stickUp);touchEl.addEventListener('pointercancel',stickUp);
function stickInput(){
  const m=touch.move;touch.mx=touch.my=0;
  if(m){const dx=m.x-m.ox,dy=m.y-m.oy;if(Math.hypot(dx,dy)>DEAD){touch.mx=dx;touch.my=dy}}
}
touchEl.addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-t]');if(!b)return;e.preventDefault();e.stopPropagation();touchOn();
  const t=b.dataset.t;if(state!=='play')return;
  if(t==='full')return toggleFull();if(t==='dash')dash();else if(t==='swap')cycleWeapon(1);else if(t[0]==='s'&&t[1]==='p'){touch.spell={k:+t[2],id:e.pointerId,ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY};try{b.setPointerCapture(e.pointerId)}catch(_){}}else if(t==='pause')setState('paused');
  else if(t==='talk'){if(npcNear())talkNpc();else if(merchantNear())openShop()}
});
// A spell button: tap to cast at the current aim, or hold, drag to aim and let go to cast.
touchEl.addEventListener('pointermove',e=>{const s=touch.spell;if(s&&s.id===e.pointerId){s.x=e.clientX;s.y=e.clientY}});
function spellDragAng(s){const dx=s.x-s.ox,dy=s.y-s.oy;return Math.hypot(dx,dy)>DEAD*2?Math.atan2(dy,dx):null}
function spellUp(e){const s=touch.spell;if(!s||s.id!==e.pointerId)return;touch.spell=null;if(state!=='play'||e.type==='pointercancel')return;
  const a=spellDragAng(s),p=player;if(a!=null){p.aim=a;mouse.x=p.x+Math.cos(a)*200;mouse.y=p.y+Math.sin(a)*200}castSpell(s.k)}
touchEl.addEventListener('pointerup',spellUp);touchEl.addEventListener('pointercancel',spellUp);
const merchantNear=()=>merchant&&Math.hypot(player.x-merchant.x,player.y-merchant.y)<70;
// Every frame: turn the aim stick into the mouse position and button the rest of the game reads.
function touchTick(){
  if(!touch.on)return;const p=player,a=touch.aim;
  if(a){const dx=a.x-a.ox,dy=a.y-a.oy;
    if(Math.hypot(dx,dy)>DEAD){const ang=Math.atan2(dy,dx),e=assistTarget(ang);if(e){mouse.x=e.x;mouse.y=e.y}else{mouse.x=p.x+Math.cos(ang)*200;mouse.y=p.y+Math.sin(ang)*200}}
    else{const e=nearestEnemy(p.x,p.y,new Set(),1e9);if(e){mouse.x=e.x;mouse.y=e.y}}
    mouse.down=true;touch.held=true}
  else if(SET.autoAtk&&!cleared){const e=autoTarget();
    if(e){mouse.x=e.x;mouse.y=e.y;mouse.down=true;touch.held=true}else if(touch.held){touch.held=false;mouse.down=false}}
  else if(touch.held){touch.held=false;mouse.down=false}
  const talk=touchEl.querySelector('[data-t="talk"]'),near=!!(npcNear()||merchantNear());if(talk.hidden===near)talk.hidden=!near;
  const cls=solo(),swb=touchEl.querySelector('[data-t="swap"]');if(swb.hidden!==cls)swb.hidden=cls;
  if(!cls){const sw=swb.firstChild,nx=WEAPONS[(()=>{let i=nextW(p.weapon);if(i===p.stolen)i=nextW(i);return i})()];
    if(sw.textContent!==nx.name){sw.textContent=nx.name;swb.style.setProperty('--c',nx.c)}}
  const ks=spellsOf()||[];for(let k=0;k<3;k++){const b=touchEl.querySelector(`[data-t="sp${k}"]`),id=ks[k];if(b.hidden===!!id)b.hidden=!id;if(!id)continue;
    const s=SPELLS[id],cd=p.scd?p.scd[k]:0,txt=!spellOpen(k)?'🔒 '+SPELL_AT[k]:p.stolenSpell===k?'Kikimora':cd>0?String(Math.ceil(cd)):s.name;
    if(b.firstChild.textContent!==txt){b.firstChild.textContent=txt;b.style.setProperty('--c',spellOpen(k)&&cd<=0?s.c:'#777')}b.classList.toggle('low',p.mana<s.mana);b.classList.toggle('flash',!!(p.sflash&&p.sflash[k]>0));b.classList.toggle('aiming',!!(touch.spell&&touch.spell.k===k))}
}
// Auto-attack: the nearest enemy in reach of the weapon in hand (the bow and magic need a clear line).
function autoTarget(){
  const p=player,melee=isMelee(p.weapon);let best=null,bd=1e9;
  for(const e of enemies){if(e.dead||e.type==='cage'||e.type==='kiki')continue;const d=Math.hypot(e.x-p.x,e.y-p.y);
    if(d<bd&&(melee?d<e.r+(p.weapon===4?170:130):d<470&&los(p.x,p.y,e.x,e.y))){bd=d;best=e}}
  return best;
}
// Aim assist: a drag that points close to an enemy (within about 17 degrees) aims right at it.
function assistTarget(ang){
  const p=player;let best=null,bd=.3;
  for(const e of enemies){if(e.dead||e.type==='cage')continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d>520)continue;const off=Math.abs(angDiff(Math.atan2(e.y-p.y,e.x-p.x),ang));if(off<bd){bd=off;best=e}}
  return best;
}
// Leaving play drops any held stick, so a menu never opens with the hero still walking.
const _setState=setState;setState=function(s){if(s!=='play')stickUp();return _setState.apply(this,arguments)};

// The controls list on the title screen, for keys or for touch.
function controlsHtml(){
  if(PL&&touch.on)return`<div class="keys"><span>Lewy kciuk</span><span>Ruch: przeciągnij gdziekolwiek na lewej połowie</span><span>Prawy kciuk</span><span>${SET.autoAtk?'Bohater sam atakuje pobliskich wrogów. Przeciągnij, by celować: celownik przyciąga się do wrogów':'Przytrzymaj, by atakować najbliższego wroga, przeciągnij, by celować'}</span><span>Czary</span><span>Trzy przyciski czarów twojej klasy. Wędrowiec ma zamiast nich przycisk broni: traf, potem zmień, a będzie kombo</span><span>Zryw</span><span>Zryw, którego kształt zależy od twojej najwyższej cechy</span><span>Rozmowa</span><span>Pojawia się przy duchach i Dziadzie</span><span>II</span><span>Pauza</span></div>`;
  if(PL)return`<div class="keys wide"><span>${movesLabel()}</span><span>Ruch</span><span>Mysz</span><span>Celowanie, przytrzymaj lewy przycisk, by atakować</span><span>Q E R</span><span>Czary twojej klasy (albo 1 2 3), opłacane maną</span><span>Wędrowiec</span><span>1 2 3, Q E lub kółko zmieniają broń. Traf, potem zmień, a będzie kombo</span><span>Fortuna</span><span>Ponowne losowanie, hazard, oszukanie śmierci</span><span>Spacja</span><span>Zryw, którego kształt zależy od twojej najwyższej cechy</span><span>F</span><span>Rozmowa z duchami, handel z Dziadem</span><span>M / N</span><span>Dźwięk / muzyka wł. lub wył.</span><span>P / Esc</span><span>Pauza</span></div>`;
  if(touch.on)return`<div class="keys"><span>Left thumb</span><span>Walk: drag anywhere on the left half</span><span>Right thumb</span><span>${SET.autoAtk?'Your hero attacks nearby enemies by itself. Drag to aim, it snaps to enemies':'Hold to attack the nearest enemy, drag to aim'}</span><span>Spells</span><span>Three buttons for your class's spells. The Wanderer has a weapon button instead: hit, then switch for a combo</span><span>Dash</span><span>Dash, shaped by your highest stat</span><span>Talk</span><span>Appears near spirits and Dziad</span><span>II</span><span>Pause</span></div>`;
  return`<div class="keys wide"><span>${movesLabel()}</span><span>Move</span><span>Mouse</span><span>Aim, hold left button to attack</span><span>Q E R</span><span>Your class's spells (or 1 2 3), paid with mana</span><span>Wanderer</span><span>1 2 3, Q E or the wheel switch weapons. Hit, then switch for a combo</span><span>Fortune</span><span>Reroll, gamble, cheat death</span><span>Space</span><span>Dash, shaped by your highest stat</span><span>F</span><span>Talk to the spirits, trade with Dziad</span><span>M / N</span><span>Sound / music on or off</span><span>P / Esc</span><span>Pause</span></div>`;
}
