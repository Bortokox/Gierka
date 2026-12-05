// Callings: the kind of hero a run starts with, picked on the title screen.
// The Wanderer is the game as it always was. The daily dungeon always sends a Wanderer, so everyone is equal.
'use strict';
const CALLS={
  wanderer:{name:'Wanderer',c:'#e8dcc0',desc:'No gift and no flaw: the hero of the old tales'},
  warrior:{name:'Warrior',c:'#ff8a6a',stat:'str',weapon:0,desc:'+1 Strength, 5% more health, 20% less mana. Starts with the sword in hand'},
  hunter:{name:'Hunter',c:'#9df59d',stat:'dex',weapon:1,desc:'+1 Dexterity, arrows go through one more enemy, 5% less health. Starts with the bow'},
  herbalist:{name:'Herbalist',c:'#7d9bff',stat:'mag',weapon:2,desc:'+1 Magic, healing herbs heal 60% more, mana returns 25% faster, 10% less sword damage'},
  seer:{name:'Seer',c:'#ffd45e',stat:'luk',desc:'+1 Luck, one more fortune, and every run starts with fortune full. 5% less health'}
};
if(PL)for(const[k,name,desc]of[
  ['wanderer','Wędrowiec','Bez daru i bez wady: bohater ze starych opowieści'],
  ['warrior','Wojownik','+1 do Siły, 5% więcej zdrowia, 20% mniej many. Zaczyna z mieczem w dłoni'],
  ['hunter','Łowca','+1 do Zręczności, strzały przebijają jednego wroga więcej, 5% mniej zdrowia. Zaczyna z łukiem'],
  ['herbalist','Zielarz','+1 do Magii, lecznicze zioła leczą o 60% więcej, mana wraca o 25% szybciej, 10% mniej obrażeń od miecza'],
  ['seer','Wróżbita','+1 do Szczęścia, jedna fortuna więcej, a każda wyprawa zaczyna się z pełną fortuną. 5% mniej zdrowia']])Object.assign(CALLS[k],{name,desc});
// Each calling opens with a milestone in this browser.
const CALL_NEED={warrior:()=>best>=5,hunter:()=>chron.tot.kills>=300,herbalist:()=>best>=10,seer:()=>bookCount()>=20};
const CALL_HOW={warrior:['Reach level 5 to unlock','Dotrzyj do poziomu 5, by odblokować'],hunter:['Slay 300 enemies across all runs to unlock','Pokonaj 300 wrogów we wszystkich wyprawach, by odblokować'],
  herbalist:['Reach level 10 to unlock','Dotrzyj do poziomu 10, by odblokować'],seer:['Fill 20 pages of the Book to unlock','Wypełnij 20 stron Księgi, by odblokować']};
const callOpen=k=>!CALL_NEED[k]||CALL_NEED[k]();
let calling='wanderer';try{calling=localStorage.getItem('gierka_calling')||'wanderer'}catch(e){}
if(!CALLS[calling])calling='wanderer';
const callNow=()=>CALLS[calling]&&callOpen(calling)?calling:'wanderer';
const CALL=()=>(player&&player.calling)||'wanderer';
function setCalling(k){if(!CALLS[k]||!callOpen(k))return;calling=k;try{localStorage.setItem('gierka_calling',k)}catch(e){}Sfx.play('select');setState('title')}
function callRow(){
  return`<div class="diff calls"><span>${tr('Calling','Powołanie')}</span>${Object.entries(CALLS).map(([k,c])=>{const open=callOpen(k),how=CALL_HOW[k]?tr(...CALL_HOW[k]):'';return`<button class="btn alt${callNow()===k?' on':''}" data-call="${k}" style="--dc:${c.c}" ${open?'':`disabled title="${how}"`}>${open?'':'🔒 '}${c.name}</button>`}).join('')}</div><p class="diffdesc">${CALLS[callNow()].desc}${Object.keys(CALL_NEED).some(k=>!callOpen(k))?' · '+Object.keys(CALL_NEED).filter(k=>!callOpen(k)).map(k=>CALLS[k].name+': '+tr(...CALL_HOW[k]).replace(/,? (to unlock|by odblokować)$/,'').replace(/^./,c=>c.toLowerCase())).join(' · '):''}</p>`;
}
overlay.addEventListener('click',e=>{const b=e.target.closest('[data-call]');if(b&&!b.disabled)setCalling(b.dataset.call)});
// Called from newGame, before recalc: the calling's extra stat point and starting weapon.
function applyCalling(){const p=player,k=daily?'wanderer':callNow(),c=CALLS[k];p.calling=k;if(k!=='wanderer')bookSee('c_'+k,true);if(c.stat)p.stats[c.stat]++;if(c.weapon!=null)p.weapon=c.weapon;if(k!=='wanderer')log(tr('Set out as a ','Wyruszył'+(heroF()?'a':'')+' jako ')+(PL?callAs(k):c.name))}
const callAs=k=>({warrior:'wojownik',hunter:'łowca',herbalist:'zielarz',seer:'wróżbita'})[k]||'';
// Called from recalc, on the freshly derived stats.
function callingMods(d){
  const k=CALL();
  if(k==='warrior'){d.maxHp*=1.05;d.maxMana=Math.round(d.maxMana*.8)}
  else if(k==='hunter'){d.pierce+=1;d.maxHp*=.95}
  else if(k==='herbalist'){d.manaRegen*=1.25;d.swordDmg*=.9}
  else if(k==='seer'){d.fortuneMax+=1;d.maxHp*=.95}
  d.maxHp=Math.round(d.maxHp);
}
const herbHeal=()=>CALL()==='herbalist'?1.6:1;
