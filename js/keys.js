// Rebindable keys. The game reads its default keys; a pressed key is translated to the default key of the action it is bound to.
'use strict';
const KEY_ACTS=[['up','KeyW','Move up','Ruch w górę'],['left','KeyA','Move left','Ruch w lewo'],['down','KeyS','Move down','Ruch w dół'],['right','KeyD','Move right','Ruch w prawo'],
  ['dash','Space','Dash','Zryw'],['talk','KeyF','Talk and trade','Rozmowa i handel'],['prev','KeyQ','Spell 1 · previous weapon','Czar 1 · poprzednia broń'],['next','KeyE','Spell 2 · next weapon','Czar 2 · następna broń'],['spell3','KeyR','Spell 3','Czar 3'],['pause','KeyP','Pause','Pauza']];
const KEY_DEF=Object.fromEntries(KEY_ACTS.map(a=>[a[0],a[1]]));
const keyOf=a=>(SET.keys&&SET.keys[a])||KEY_DEF[a];
const keyLabel=c=>({Space:tr('Space','Spacja'),ShiftLeft:'L Shift',ShiftRight:'R Shift',ControlLeft:'L Ctrl',ControlRight:'R Ctrl',AltLeft:'L Alt',AltRight:'R Alt',Tab:'Tab',Backquote:'`',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',BracketLeft:'[',BracketRight:']',Backslash:'\\',Minus:'-',Equal:'='})[c]||c.replace(/^Key|^Digit|^Numpad/,'');
let keyRev=null;
function buildKeyRev(){keyRev={};const bound=new Set();for(const[a]of KEY_ACTS){const k=keyOf(a);keyRev[k]=KEY_DEF[a];bound.add(k)}
  for(const[a]of KEY_ACTS)if(!bound.has(KEY_DEF[a]))keyRev[KEY_DEF[a]]='Unbound'}
// The input handlers call this first: a stand-in event with the translated code.
function remapEv(ev){if(!keyRev)buildKeyRev();const code=keyRev[ev.code]||ev.code;return code===ev.code?ev:{code,repeat:ev.repeat,preventDefault:()=>ev.preventDefault(),key:ev.key}}
const movesLabel=()=>['up','left','down','right'].map(a=>keyLabel(keyOf(a))).join('');
function keysRow(){
  return`<div class="set" id="keyrow"><span><b>${tr('Keys','Klawisze')}</b>${tr('Click an action, then press the key you want for it','Kliknij czynność, a potem naciśnij klawisz, którego chcesz dla niej użyć')}</span>
    <div class="keybind">${KEY_ACTS.map(([a,,en,pl])=>`<button class="btn alt" data-bind="${a}"><small>${tr(en,pl)}</small> ${keyLabel(keyOf(a))}</button>`).join('')}<button class="btn alt" data-bind="reset">${tr('Reset','Domyślne')}</button></div></div>`;
}
let bindWait=null;
overlay.addEventListener('click',e=>{const b=e.target.closest('[data-bind]');if(!b)return;const a=b.dataset.bind;
  if(a==='reset'){SET.keys={};saveSet();buildKeyRev();openSettings();return}
  bindWait=a;b.innerHTML=`<small>${tr('Press a key…','Naciśnij klawisz…')}</small>`;b.classList.add('on')});
addEventListener('keydown',e=>{if(!bindWait)return;e.preventDefault();e.stopImmediatePropagation();
  if(e.code!=='Escape'&&!/^(Digit[1-4]|Enter|KeyM|KeyN)$/.test(e.code)){SET.keys=SET.keys||{};
    for(const[a]of KEY_ACTS)if(a!==bindWait&&keyOf(a)===e.code)SET.keys[a]=keyOf(bindWait);
    SET.keys[bindWait]=e.code;saveSet();buildKeyRev()}
  bindWait=null;openSettings()},{capture:true});
