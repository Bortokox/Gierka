// What's new: once per version, a short list on the title screen for players who have played before.
// A brand-new player gets no list (everything is new to them); the version is simply marked as seen.
'use strict';
const NEWS_V=12,NEWS=[
  ['The cellar is harder on every difficulty: enemies grow faster, above all on the deep floors. Hawk Eye is a little weaker, and a class weapon gets +2 damage per point of Magic','Piwnica jest trudniejsza na każdym poziomie trudności: wrogowie rosną szybciej, zwłaszcza na głębokich piętrach. Sokole oko jest trochę słabsze, a broń klasy dostaje +2 obrażeń za każdy punkt Magii'],
  ['Magic powers spells: more spell damage, shorter cooldowns, and Flame Blade, Hawk Eye and Blood Rage add Magic damage to every hit. A Magic build now works','Magia napędza czary: więcej obrażeń od czarów, krótsze odnowienie, a Płonące ostrze, Sokole oko i Krwawy szał dodają obrażenia magiczne do każdego ciosu. Budowa na Magii teraz działa'],
  ['Choose a class for each run: it keeps one weapon the whole way down and casts three spells of its own with Q, E and R','Wybierz klasę na każdą wyprawę: przez całą drogę ma jedną broń i rzuca trzy własne czary klawiszami Q, E i R'],
  ['Two new weapons and classes: the Axeman (slow, wide, heavy axe) and the Spearman (long, quick spear)','Dwie nowe bronie i klasy: Topornik (wolny, szeroki, ciężki topór) i Włócznik (długa, szybka włócznia)'],
  ['The Warrior and the Archer learn spells too: Flame Blade, Thunder Charge, Ward of Perun; Frost Volley, Wisp Trap, Hawk Eye','Wojownik i Łucznik też uczą się czarów: Płonące ostrze, Szarża gromu, Tarcza Peruna; Mroźna salwa, Pułapka ognika, Sokole oko'],
  ['The first spell is ready from the start, the second opens after the boss of level 5, the third after the boss of level 10','Pierwszy czar jest gotowy od początku, drugi otwiera się po bossie poziomu 5, a trzeci po bossie poziomu 10'],
  ['The Wanderer of the old tales, with all three old weapons and combos, opens at level 10. The Mage, Runeblade and Volkhv are gone','Wędrowiec ze starych opowieści, z trzema dawnymi broniami i kombo, otwiera się na poziomie 10. Mag, Runomistrz i Wołchw odeszli']];
function newsBox(){
  if(lsNum('gierka_news')>=NEWS_V)return'';
  if(!best&&!chron.tot.runs){lsSet('gierka_news',NEWS_V);return''}
  return`<div class="news"><b>${tr("What's new","Co nowego")}</b><ul>${NEWS.map(n=>`<li>${tr(...n)}</li>`).join('')}</ul><button class="btn alt" data-news>${tr('Got it','Rozumiem')}</button></div>`;
}
overlay.addEventListener('click',e=>{if(e.target.closest('[data-news]')){lsSet('gierka_news',NEWS_V);Sfx.play('select');setState('title')}});
