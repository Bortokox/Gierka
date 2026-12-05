// Full screen. The game box fills the screen and the canvas keeps its shape in the middle; on a wide phone the touch
// buttons sit in the dark bands at the sides, off the playing field. Where the browser refuses real full screen
// (iPhone Safari, or a page shown inside another page), the game still fills the whole browser window.
'use strict';
const wrapEl=document.getElementById('wrap'),fullBtn=document.getElementById('full');
const isFull=()=>document.body.classList.contains('big');
const fscBtn=document.getElementById('fsc');
const fullTxt=()=>isFull()?tr('Leave full screen','Wyjdź z pełnego ekranu'):tr('Full screen','Pełny ekran');
function fullLabel(){fullBtn.textContent=fullTxt();fscBtn.title=fullTxt();fscBtn.setAttribute('aria-label',fscBtn.title);fscBtn.classList.toggle('on',isFull());
  const b=overlay.querySelector('[data-act="full"]');if(b)b.textContent=fullTxt()}
function enterFull(){
  document.body.classList.add('big');fullLabel();
  const req=wrapEl.requestFullscreen||wrapEl.webkitRequestFullscreen;
  if(req&&!document.fullscreenElement&&!document.webkitFullscreenElement){
    try{const p=req.call(wrapEl,{navigationUI:'hide'});if(p&&p.then)p.then(lockSideways,()=>{})}catch(e){}}
}
function lockSideways(){try{const o=screen.orientation;if(touch.on&&o&&o.lock)o.lock('landscape').catch(()=>{})}catch(e){}}
function leaveFull(){
  document.body.classList.remove('big');fullLabel();
  try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else if(document.webkitFullscreenElement)document.webkitExitFullscreen()}catch(e){}
}
function toggleFull(){isFull()?leaveFull():enterFull()}
// Leaving real full screen with the system's back gesture or Esc also leaves the game's full-screen layout.
const fsChange=()=>{if(!document.fullscreenElement&&!document.webkitFullscreenElement&&isFull()&&fsWas)leaveFull();fsWas=!!(document.fullscreenElement||document.webkitFullscreenElement)};
let fsWas=false;document.addEventListener('fullscreenchange',fsChange);document.addEventListener('webkitfullscreenchange',fsChange);
fullBtn.addEventListener('click',toggleFull);fscBtn.addEventListener('click',toggleFull);
overlay.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
  if(a==='full')return toggleFull();
  // starting a run on a touch screen goes full screen; the tap itself is what lets the browser allow it
  if(touch.on&&SET.autoFull&&!isFull()&&['start','daily','again','continue'].includes(a))enterFull();
});
