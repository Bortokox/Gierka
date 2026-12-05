// What's new: once per version, a short list on the title screen for players who have played before.
// A brand-new player gets no list (everything is new to them); the version is simply marked as seen.
'use strict';
const NEWS_V=9,NEWS=[
  ['Each calling has its own weapons: the Warrior the sword, the Archer the bow, the Mage magic, each with a mastery strike every eighth hit','Każde powołanie ma własną broń: Wojownik miecz, Łucznik łuk, Mag magię, każde z mistrzowskim ciosem co ósme trafienie'],
  ['Two new callings open once you close the gate: the Runeblade (sword and magic) and the Volkhv (bow and magic)','Dwa nowe powołania otwierają się po zamknięciu bramy: Runomistrz (miecz i magia) i Wołchw (łuk i magia)'],
  ['Every boss has a deadly attack that marks the floor first, and a second one once wounded. Step out, or dash through','Każdy boss ma zabójczy atak, który najpierw oznacza podłogę, a ranny także drugi. Wyjdź z niego albo przemknij zrywem'],
  ['The daily dungeon sends everyone the same calling each day, even a locked one','Loch dnia wysyła każdego dnia wszystkich z tym samym powołaniem, nawet zablokowanym'],
  ['Close the gate with every calling: the Chronicle keeps score, and each one earns a star','Zamknij bramę każdym powołaniem: Kronika liczy wyniki, a każde zdobywa gwiazdkę'],
  ['Dexterity makes arrows pierce sooner, crowded bullet storms run smoother, and Settings has Lighter effects for slower phones','Zręczność szybciej daje przebijające strzały, gęste burze pocisków działają płynniej, a w Ustawieniach są Lżejsze efekty dla wolniejszych telefonów']];
function newsBox(){
  if(lsNum('gierka_news')>=NEWS_V)return'';
  if(!best&&!chron.tot.runs){lsSet('gierka_news',NEWS_V);return''}
  return`<div class="news"><b>${tr("What's new","Co nowego")}</b><ul>${NEWS.map(n=>`<li>${tr(...n)}</li>`).join('')}</ul><button class="btn alt" data-news>${tr('Got it','Rozumiem')}</button></div>`;
}
overlay.addEventListener('click',e=>{if(e.target.closest('[data-news]')){lsSet('gierka_news',NEWS_V);Sfx.play('select');setState('title')}});
