// Callings: the kind of hero a run starts with, picked on the title screen.
// The Wanderer carries all three weapons and chains them into combos. The Warrior, Archer and Mage carry one weapon each
// and build up a mastery strike instead. The Runeblade (sword and magic) and the Volkhv (bow and magic) open once your house
// has closed the gate of Nawia. The daily dungeon sends everyone the same calling each day, locked or not.
'use strict';
const CALLS={
  wanderer:{name:'Wanderer',c:'#e8dcc0',weapons:[0,1,2],desc:'Sword, bow and magic, chained into combos: the hero of the old tales'},
  warrior:{name:'Warrior',c:'#ff8a6a',weapons:[0],stats:['str'],desc:'The sword only. +1 Strength, 30% more health and sword damage. Every eighth hit readies a burning mastery swing'},
  archer:{name:'Archer',c:'#9df59d',weapons:[1],stats:['dex'],desc:'The bow only. +1 Dexterity, arrows go through one more enemy. Every eighth hit readies a pinning mastery shot'},
  mage:{name:'Mage',c:'#7d9bff',weapons:[2],stats:['mag'],desc:'Magic only. +1 Magic, but 20% less health. Every eighth hit readies a free mastery blast'},
  runeblade:{name:'Runeblade',c:'#ff9a3c',weapons:[0,2],stats:['str'],desc:'Sword and magic. +1 Strength, 5% less health. Combos: magic then sword, sword then magic'},
  volkhv:{name:'Volkhv',c:'#c8a0ff',weapons:[1,2],stats:['dex'],desc:'Bow and magic, a forest sorcerer. +1 Dexterity, 5% less health. Combos: bow then magic, magic then bow'}
};
if(PL)for(const[k,name,desc]of[
  ['wanderer','Wędrowiec','Miecz, łuk i magia, łączone w kombo: bohater ze starych opowieści'],
  ['warrior','Wojownik','Tylko miecz. +1 do Siły, 30% więcej zdrowia i obrażeń od miecza. Co ósme trafienie szykuje płonące cięcie mistrzowskie'],
  ['archer','Łucznik','Tylko łuk. +1 do Zręczności, strzały przebijają jednego wroga więcej. Co ósme trafienie szykuje mistrzowski strzał przyszpilający'],
  ['mage','Mag','Tylko magia. +1 do Magii, ale 20% mniej zdrowia. Co ósme trafienie szykuje darmowy czar mistrzowski'],
  ['runeblade','Runomistrz','Miecz i magia. +1 do Siły, 5% mniej zdrowia. Kombo: magia, potem miecz; miecz, potem magia'],
  ['volkhv','Wołchw','Łuk i magia, leśny czarownik. +1 do Zręczności, 5% mniej zdrowia. Kombo: łuk, potem magia; magia, potem łuk']])Object.assign(CALLS[k],{name,desc});
// Each calling opens with a milestone in this browser. The mixed ones open once the gate has been closed.
const CALL_NEED={warrior:()=>best>=5,archer:()=>chron.tot.kills>=300,mage:()=>best>=10,runeblade:()=>sealedBefore()>0,volkhv:()=>sealedBefore()>0};
const CALL_HOW={warrior:['Reach level 5 to unlock','Dotrzyj do poziomu 5, by odblokować'],archer:['Slay 300 enemies across all runs to unlock','Pokonaj 300 wrogów we wszystkich wyprawach, by odblokować'],
  mage:['Reach level 10 to unlock','Dotrzyj do poziomu 10, by odblokować'],runeblade:['Close the gate of Nawia to unlock','Zamknij bramę Nawii, by odblokować'],volkhv:['Close the gate of Nawia to unlock','Zamknij bramę Nawii, by odblokować']};
const callOpen=k=>!CALL_NEED[k]||CALL_NEED[k]();
// Callings of an earlier version of the game, mapped to today's.
const CALL_OLD={hunter:'archer',herbalist:'mage',seer:'wanderer'};
let calling=lsGet('gierka_calling')||'wanderer';
calling=CALL_OLD[calling]||calling;if(!CALLS[calling])calling='wanderer';
const callNow=()=>CALLS[calling]&&callOpen(calling)?calling:'wanderer';
const CALL=()=>{const k=(player&&player.calling)||'wanderer';return CALLS[k]?k:CALL_OLD[k]||'wanderer'};
// The weapons the hero can use, and the next one in the cycle (for switching and for combos).
const canUse=i=>CALLS[CALL()].weapons.includes(i);
const solo=()=>CALLS[CALL()].weapons.length===1;
function nextW(i,dir=1){const ws=CALLS[CALL()].weapons;if(ws.length===3)return(i+dir+3)%3;const j=ws.indexOf(i);return ws[((j<0?0:j+dir)%ws.length+ws.length)%ws.length]}
function setCalling(k){if(!CALLS[k]||!callOpen(k))return;calling=k;lsSet('gierka_calling',k);Sfx.play('select');setState('title')}
function callRow(){
  const locked=Object.keys(CALL_NEED).filter(k=>!callOpen(k)),how=k=>tr(...CALL_HOW[k]).replace(/,? (to unlock|by odblokować)$/,'').replace(/^./,c=>c.toLowerCase());
  return`<div class="diff calls"><span>${tr('Calling','Powołanie')}</span>${Object.entries(CALLS).map(([k,c])=>{const open=callOpen(k);return`<button class="btn alt${callNow()===k?' on':''}" data-call="${k}" style="--dc:${c.c}" ${open?'':`disabled title="${tr(...CALL_HOW[k])}"`}>${open?'':'🔒 '}${c.name}${callWon(k)?' ★':''}</button>`}).join('')}</div><p class="diffdesc">${CALLS[callNow()].desc}${callWon(callNow())?tr(' · ★ has closed the gate',' · ★ zamknął już bramę'):''}${locked.length?' · '+locked.map(k=>CALLS[k].name+': '+how(k)).join(' · '):''}</p>`;
}
overlay.addEventListener('click',e=>{const b=e.target.closest('[data-call]');if(b&&!b.disabled)setCalling(b.dataset.call)});
// Today's calling for the daily dungeon: the same for everyone, picked from the date.
const dailyCalling=()=>{const ks=Object.keys(CALLS);return ks[hashStr('call'+today())%ks.length]};
// Callings that have closed the gate in this browser (the calling challenge), from the Chronicle.
const callWon=k=>!!(chron.tot.calls&&chron.tot.calls[k]&&chron.tot.calls[k].wins);
const callAs=k=>({warrior:'wojownik',archer:'łucznik',mage:'mag',runeblade:'runomistrz',volkhv:'wołchw'})[k]||'';
// Called from newGame, before recalc: the calling's extra stat points and the weapon in hand.
function applyCalling(){const p=player,k=daily?dailyCalling():callNow(),c=CALLS[k];p.calling=k;p.mastN=0;
  if(k!=='wanderer')bookSee('c_'+k,true);for(const s of c.stats||[])p.stats[s]++;p.weapon=c.weapons[0];
  if(k!=='wanderer')log(tr('Set out as a ','Wyruszył'+(heroF()?'a':'')+' jako ')+(PL?callAs(k):c.name))}
// Called from recalc, on the freshly derived stats.
function callingMods(d){
  const k=CALL();
  if(k==='warrior'){d.maxHp*=1.3;d.swordDmg*=1.3}
  else if(k==='archer'){d.pierce+=1}
  else if(k==='mage')d.maxHp*=.8;
  else if(k==='runeblade'||k==='volkhv')d.maxHp*=.95;
  d.maxHp=Math.round(d.maxHp);
}
// One-weapon callings: every eighth hit readies the combo strike of their weapon (the mastery strike).
const MASTERY_HITS=8;
function masteryHit(src){
  const p=player;if(!solo()||src!==p.weapon||(p.combo===p.weapon&&p.comboT>0))return;
  if(++p.mastN>=MASTERY_HITS){p.mastN=0;p.combo=p.weapon;p.comboT=COMBO_ARMED;const c=COMBOS[p.weapon];addText(p.x,p.y-34,tr('MASTERY: ','MISTRZOSTWO: ')+c.name.toUpperCase(),c.c,15);burst(p.x,p.y,c.c,14,160,3);Sfx.play('combo')}
}
