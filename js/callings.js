// Callings: the kind of hero a run starts with, picked on the title screen.
// The Wanderer is the game as it always was. The daily dungeon always sends a Wanderer, so everyone is equal.
'use strict';
const CALLS={
  wanderer:{name:'Wanderer',c:'#e8dcc0',desc:'No gift and no flaw: the hero of the old tales'},
  warrior:{name:'Warrior',c:'#ff8a6a',stat:'str',weapon:0,desc:'+1 Strength, 15% more health, 20% less mana. Starts with the sword in hand'},
  hunter:{name:'Hunter',c:'#9df59d',stat:'dex',weapon:1,desc:'+1 Dexterity, arrows go through one more enemy, 10% less health. Starts with the bow'},
  herbalist:{name:'Herbalist',c:'#7d9bff',stat:'mag',weapon:2,desc:'+1 Magic, healing herbs heal 60% more, mana returns 25% faster, 10% less sword damage'},
  seer:{name:'Seer',c:'#ffd45e',stat:'luk',desc:'+1 Luck, one more fortune, and every run starts with fortune full. 15% less health'}
};
if(PL)for(const[k,name,desc]of[
  ['wanderer','Wędrowiec','Bez daru i bez wady: bohater ze starych opowieści'],
  ['warrior','Wojownik','+1 do Siły, 15% więcej zdrowia, 20% mniej many. Zaczyna z mieczem w dłoni'],
  ['hunter','Łowca','+1 do Zręczności, strzały przebijają jednego wroga więcej, 10% mniej zdrowia. Zaczyna z łukiem'],
  ['herbalist','Zielarz','+1 do Magii, lecznicze zioła leczą o 60% więcej, mana wraca o 25% szybciej, 10% mniej obrażeń od miecza'],
  ['seer','Wróżbita','+1 do Szczęścia, jedna fortuna więcej, a każda wyprawa zaczyna się z pełną fortuną. 15% mniej zdrowia']])Object.assign(CALLS[k],{name,desc});
let calling='wanderer';try{calling=localStorage.getItem('gierka_calling')||'wanderer'}catch(e){}
if(!CALLS[calling])calling='wanderer';
const CALL=()=>(player&&player.calling)||'wanderer';
function setCalling(k){if(!CALLS[k])return;calling=k;try{localStorage.setItem('gierka_calling',k)}catch(e){}Sfx.play('select');setState('title')}
function callRow(){
  return`<div class="diff calls"><span>${tr('Calling','Powołanie')}</span>${Object.entries(CALLS).map(([k,c])=>`<button class="btn alt${calling===k?' on':''}" data-call="${k}" style="--dc:${c.c}">${c.name}</button>`).join('')}</div><p class="diffdesc">${CALLS[calling].desc}</p>`;
}
overlay.addEventListener('click',e=>{const b=e.target.closest('[data-call]');if(b)setCalling(b.dataset.call)});
// Called from newGame, before recalc: the calling's extra stat point and starting weapon.
function applyCalling(){const p=player,k=daily?'wanderer':calling,c=CALLS[k];p.calling=k;if(c.stat)p.stats[c.stat]++;if(c.weapon!=null)p.weapon=c.weapon;if(k!=='wanderer')log(tr('Set out as a ','Wyruszył'+(heroF()?'a':'')+' jako ')+(PL?callAs(k):c.name))}
const callAs=k=>({warrior:'wojownik',hunter:'łowca',herbalist:'zielarz',seer:'wróżbita'})[k]||'';
// Called from recalc, on the freshly derived stats.
function callingMods(d){
  const k=CALL();
  if(k==='warrior'){d.maxHp*=1.15;d.maxMana=Math.round(d.maxMana*.8)}
  else if(k==='hunter'){d.pierce+=1;d.maxHp*=.9}
  else if(k==='herbalist'){d.manaRegen*=1.25;d.swordDmg*=.9}
  else if(k==='seer'){d.fortuneMax+=1;d.maxHp*=.85}
  d.maxHp=Math.round(d.maxHp);
}
const herbHeal=()=>CALL()==='herbalist'?1.6:1;
