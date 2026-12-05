// The first room teaches the basics, once. The Domowik talks you through walking, attacking, casting a spell (the Wanderer: switching weapons)
// and dashing on half-asleep Utopce that cannot hurt you. The rest of level 1 waits until the lesson is over.
// It runs on the first normal run of a new player, and again if it is turned back on in Settings.
'use strict';
let tut=null;
const tipEl=document.getElementById('tip');
// '1' once the lesson is done or skipped, '0' when Settings asks for it again. Players who already reached level 3 skip it.
const tutDone=()=>{const k=lsGet('gierka_tutorial');return k==='1'||k===null&&best>=3};
const tutHold=()=>!!tut&&tut.step<4;
function tutStart(){
  tut=null;tipEl.hidden=true;
  if(level!==1||daily||tutDone()||practice)return;
  tut={step:0,t:0,dist:0,x:player.x,y:player.y,shown:-1};
}
function tutFinish(){tut=null;tipEl.hidden=true;lsSet('gierka_tutorial','1')}
// A Utopiec that walks slowly and does no harm.
function tutDummy(){
  const pt=freePoint(220),e=makeEnemy('grunt',pt.x,pt.y);e.dmg=0;e.speed*=.45;e.hp=e.maxHp=Math.round(e.maxHp*.8);e.tut=true;
  enemies.push(e);burst(pt.x,pt.y,'#b9a6ff',12,120,3);Sfx.play('spawn');return e;
}
const TUT=[
  {k:'Walk around a little. <b>W A S D</b> or the arrow keys.',t:'Walk around a little. <b>Drag your left thumb</b> anywhere on the left half of the screen.'},
  {k:'A half-asleep Utopiec climbs up. <b>Aim with the mouse</b> and <b>hold the left button</b> to strike it.',t:'A half-asleep Utopiec climbs up. <b>Hold your right thumb</b> on the right half to strike the nearest enemy. Drag it to aim.',ta:'A half-asleep Utopiec climbs up. <b>Walk close</b> and your hero strikes it by itself. To aim, <b>drag your right thumb</b>: it snaps to enemies.'},
  {k:'You carry three weapons: Sword, Bow and Arcane blast. Switch with <b>1 2 3</b>, <b>Q E</b> or the <b>mouse wheel</b> and hit with each one. Hit, then switch to the next weapon, and the next blow is a <b>combo</b>.',t:'You carry three weapons: Sword, Bow and Arcane blast. Tap the <b>weapon button</b> to switch, and hit with each one. Hit, then switch to the next weapon, and the next blow is a <b>combo</b>.'},
  {k:'Now a spell. Press <b>Q</b> to cast your first one: it costs mana, then needs a moment to come back. You learn a second after the boss of level 5, and a third after level 10.',t:'Now a spell. Tap the <b>first spell button</b> to cast it: it costs mana, then needs a moment to come back. You learn a second after the boss of level 5, and a third after level 10.'},
  {k:'Last thing: <b>Space</b> dashes you out of trouble. It is shaped by your strongest stat.',t:'Last thing: the <b>Dash</b> button throws you out of trouble. It is shaped by your strongest stat.'},
  {k:'That is all I know. The real ones are coming. Clear the room, then walk through the door in the top wall and choose an upgrade.',t:'That is all I know. The real ones are coming. Clear the room, then walk through the door in the top wall and choose an upgrade.'}
];
if(PL)TUT.splice(0,TUT.length,
  {k:'Pochodź trochę. <b>W A S D</b> albo strzałki.',t:'Pochodź trochę. <b>Przeciągnij lewym kciukiem</b> gdziekolwiek na lewej połowie ekranu.'},
  {k:'Wyłazi na wpół śpiący Utopiec. <b>Celuj myszą</b> i <b>przytrzymaj lewy przycisk</b>, by go uderzyć.',t:'Wyłazi na wpół śpiący Utopiec. <b>Przytrzymaj prawy kciuk</b> na prawej połowie, by uderzyć najbliższego wroga. Przeciągnij, by celować.',ta:'Wyłazi na wpół śpiący Utopiec. <b>Podejdź blisko</b>, a bohater sam go uderzy. Żeby celować, <b>przeciągnij prawym kciukiem</b>: celownik przyciąga się do wrogów.'},
  {k:'Masz trzy bronie: Miecz, Łuk i Czar. Zmieniaj je klawiszami <b>1 2 3</b>, <b>Q E</b> albo <b>kółkiem myszy</b> i traf każdą z nich. Traf, potem zmień na następną broń, a kolejny cios będzie <b>kombo</b>.',t:'Masz trzy bronie: Miecz, Łuk i Czar. Stuknij <b>przycisk broni</b>, by zmienić, i traf każdą z nich. Traf, potem zmień na następną broń, a kolejny cios będzie <b>kombo</b>.'},
  {k:'Teraz czar. Naciśnij <b>Q</b>, by rzucić pierwszy: kosztuje manę, a potem musi chwilę odpocząć. Drugiego nauczysz się po bossie poziomu 5, a trzeciego po poziomie 10.',t:'Teraz czar. Stuknij <b>pierwszy przycisk czaru</b>, by go rzucić: kosztuje manę, a potem musi chwilę odpocząć. Drugiego nauczysz się po bossie poziomu 5, a trzeciego po poziomie 10.'},
  {k:'Ostatnia rzecz: <b>Spacja</b> to zryw, który wyrywa cię z kłopotów. Jego kształt zależy od twojej najsilniejszej cechy.',t:'Ostatnia rzecz: przycisk <b>Zryw</b> wyrywa cię z kłopotów. Jego kształt zależy od twojej najsilniejszej cechy.'},
  {k:'To wszystko, co wiem. Nadchodzą prawdziwi. Oczyść komnatę, potem przejdź przez drzwi w górnej ścianie i wybierz ulepszenie.',t:'To wszystko, co wiem. Nadchodzą prawdziwi. Oczyść komnatę, potem przejdź przez drzwi w górnej ścianie i wybierz ulepszenie.'});
function tutTick(dt){
  if(!tut)return;const p=player;tut.t+=dt;
  if(tut.t<2.2){tipEl.hidden=true;return}// let the level banner go first
  if(tut.step===0){tut.dist+=Math.hypot(p.x-tut.x,p.y-tut.y);if(tut.dist>180)tutNext()}
  else if(tut.step===1){if(!enemies.some(e=>e.tut&&!e.dead))tutNext()}
  else if(tut.step===2){if(solo()?p.casts>0:p.usage.slice(0,3).every(n=>n>0))tutNext();else if(!enemies.some(e=>e.tut&&!e.dead)){tutDummy();tutDummy()}}
  else if(tut.step===3){if(p.dashT>0)tutNext()}
  else if(tut.step===4&&tut.t-tut.at>7)return tutFinish();
  tut.x=p.x;tut.y=p.y;
  if(tut.shown!==tut.step||tipEl.hidden){tut.shown=tut.step;tipEl.hidden=false;
    tipEl.innerHTML=`<span class="who">Domowik</span><p>${(x=>touch.on?(SET.autoAtk&&x.ta)||x.t:x.k)(TUT[tutLesson()])}</p>${tut.step<4?`<button type="button" data-tut="skip">${tr('Skip the lesson','Pomiń lekcję')}</button>`:''}<span class="n">${Math.min(tut.step+1,4)} / 4</span>`}
}
// The lessons: walk, strike, then switch weapons (the Wanderer) or cast a spell (a class), dash, and go.
const tutLesson=()=>tut.step<2?tut.step:tut.step===2?(solo()?3:2):tut.step+1;
function tutNext(){
  tut.step++;tut.at=tut.t;Sfx.play('select');const p=player;
  if(tut.step===1)tutDummy();
  if(tut.step===2){p.usage=[p.usage[0],0,0,p.usage[3]||0,p.usage[4]||0];p.mana=p.d.maxMana;tutDummy();tutDummy()}
  if(tut.step===4){for(const e of enemies)if(e.tut&&!e.dead){e.dead=true;burst(e.x,e.y,'#b9a6ff',12,120,3)}spawnTimer=1.5;lsSet('gierka_tutorial','1')}
}
tipEl.addEventListener('click',e=>{if(e.target.closest('[data-tut="skip"]')){if(tut&&tut.step<4){tut.step=3;tutNext()}tutFinish()}});
// Hide the tip whenever a menu is open.
const _setStateT=setState;setState=function(s){const r=_setStateT.apply(this,arguments);if(s!=='play')tipEl.hidden=true;return r};
