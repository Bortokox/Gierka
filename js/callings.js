// Callings: the class a run starts with, picked on the title screen.
// Each class fights the whole run with one weapon and casts three spells of its own (Q, E and R), paid with mana.
// The first spell is ready from the start, the second opens after the boss of level 5 and the third after the boss of level 10.
// The Wanderer, the hero of the old tales, opens at level 10: all three old weapons chained into combos, and no spells.
// The daily dungeon sends everyone the same calling each day, locked or not.
'use strict';
const CALLS={
  warrior:{name:'Warrior',c:'#ff8a6a',weapons:[0],stats:['str'],spells:['flame','charge','ward'],desc:'The sword, which grows with Strength. +1 Strength, 15% more health and 10% more sword damage'},
  archer:{name:'Archer',c:'#9df59d',weapons:[1],stats:['dex'],spells:['frost','wisp','hawk'],desc:'The bow, which grows with Dexterity. +1 Dexterity, and arrows go through one more enemy'},
  axeman:{name:'Axeman',c:'#e0a060',weapons:[3],stats:['str'],spells:['whirl','rage','slam'],desc:'The axe: slow, wide and heavy, it grows with Strength. +1 Strength and 30% more health'},
  spearman:{name:'Spearman',c:'#c8d8ff',weapons:[4],stats:['dex'],spells:['thrust','vault','wall'],desc:'The spear: long reach, quick and narrow, it grows with Dexterity and a little with Strength. +1 Dexterity, 6 health per Dexterity and 10% more health'},
  wanderer:{name:'Wanderer',c:'#e8dcc0',weapons:[0,1,2],desc:'Sword, bow and magic, chained into combos, with no spells: the hero of the old tales'}
};
if(PL)for(const[k,name,desc]of[
  ['warrior','Wojownik','Miecz, który rośnie z Siłą. +1 do Siły, 15% więcej zdrowia i 10% więcej obrażeń od miecza'],
  ['archer','Łucznik','Łuk, który rośnie ze Zręcznością. +1 do Zręczności, a strzały przebijają jednego wroga więcej'],
  ['axeman','Topornik','Topór: wolny, szeroki i ciężki, rośnie z Siłą. +1 do Siły i 30% więcej zdrowia'],
  ['spearman','Włócznik','Włócznia: długi zasięg, szybka i wąska, rośnie ze Zręcznością i trochę z Siłą. +1 do Zręczności, 6 zdrowia za każdy punkt Zręczności i 10% więcej zdrowia'],
  ['wanderer','Wędrowiec','Miecz, łuk i magia, łączone w kombo, bez czarów: bohater ze starych opowieści']])Object.assign(CALLS[k],{name,desc});
// The four classes are open from the start. The Wanderer opens at level 10.
const CALL_NEED={wanderer:()=>best>=10};
const CALL_HOW={wanderer:['Reach level 10 to unlock','Dotrzyj do poziomu 10, by odblokować']};
const callOpen=k=>!CALL_NEED[k]||CALL_NEED[k]();
// Callings of earlier versions of the game, mapped to today's.
const CALL_OLD={hunter:'archer',herbalist:'warrior',seer:'wanderer',mage:'warrior',runeblade:'warrior',volkhv:'archer'};
let calling=lsGet('gierka_calling')||'warrior';
calling=CALL_OLD[calling]||calling;if(!CALLS[calling])calling='warrior';
const callNow=()=>CALLS[calling]&&callOpen(calling)?calling:'warrior';
// A run saved before callings existed was a Wanderer's.
const CALL=()=>{const k=(player&&player.calling)||'wanderer';return CALLS[k]?k:CALL_OLD[k]||'wanderer'};
// The weapons the hero can use, and the next one in the cycle (for switching and for combos).
const canUse=i=>CALLS[CALL()].weapons.includes(i);
const solo=()=>CALLS[CALL()].weapons.length===1;
function nextW(i,dir=1){const ws=CALLS[CALL()].weapons;if(ws.length===3)return(i+dir+3)%3;const j=ws.indexOf(i);return ws[((j<0?0:j+dir)%ws.length+ws.length)%ws.length]}
function setCalling(k){if(!CALLS[k]||!callOpen(k))return;calling=k;lsSet('gierka_calling',k);Sfx.play('select');setState('title')}
function callRow(){
  const locked=Object.keys(CALL_NEED).filter(k=>!callOpen(k)),how=k=>tr(...CALL_HOW[k]).replace(/,? (to unlock|by odblokować)$/,'').replace(/^./,c=>c.toLowerCase());
  return`<div class="diff calls"><span>${tr('Calling','Powołanie')}</span>${Object.entries(CALLS).map(([k,c])=>{const open=callOpen(k);return`<button class="btn alt${callNow()===k?' on':''}" data-call="${k}" style="--dc:${c.c}" ${open?'':`disabled title="${tr(...CALL_HOW[k])}"`}>${open?'':'🔒 '}${c.name}${callWon(k)?' ★':''}</button>`}).join('')}</div><p class="diffdesc">${callDesc(callNow())}${callWon(callNow())?tr(' · ★ has closed the gate',' · ★ zamknął już bramę'):''}${locked.length?' · '+locked.map(k=>CALLS[k].name+': '+how(k)).join(' · '):''}</p>`;
}
overlay.addEventListener('click',e=>{const b=e.target.closest('[data-call]');if(b&&!b.disabled)setCalling(b.dataset.call)});
// Today's calling for the daily dungeon: the same for everyone, picked from the date.
const dailyCalling=()=>{const ks=Object.keys(CALLS);return ks[hashStr('call'+today())%ks.length]};
// Callings that have closed the gate in this browser (the calling challenge), from the Chronicle.
const callWon=k=>!!(chron.tot.calls&&chron.tot.calls[k]&&chron.tot.calls[k].wins);
const callAs=k=>({warrior:'wojownik',archer:'łucznik',axeman:'topornik',spearman:'włócznik',wanderer:'wędrowiec'})[k]||'';
// Called from newGame, before recalc: the calling's extra stat points, the weapon in hand and the spells.
function applyCalling(){const p=player,k=daily?dailyCalling():callNow(),c=CALLS[k];p.calling=k;
  bookSee('c_'+k,true);for(const s of c.stats||[])p.stats[s]++;p.weapon=c.weapons[0];initSpells(p);
  log(tr('Set out as a ','Wyruszył'+(heroF()?'a':'')+' jako ')+(PL?callAs(k):c.name))}
// Called from recalc, on the freshly derived stats.
function callingMods(d){
  const k=CALL();
  if(k==='warrior'){d.maxHp*=1.15;d.swordDmg*=1.1}
  else if(k==='archer')d.pierce+=1;
  else if(k==='axeman')d.maxHp*=1.3;
  else if(k==='spearman')d.maxHp=(d.maxHp+player.stats.dex*6)*1.1;
  // a class's Magic also runs through its weapon: +2 damage per point
  if(CALLS[k].spells){const m=player.stats.mag*2;d.swordDmg+=m;d.bowDmg+=m;d.axeDmg+=m;d.spearDmg+=m}
  d.maxHp=Math.round(d.maxHp);
}
