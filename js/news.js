// What's new: once per version, a short list on the title screen for players who have played before.
// A brand-new player gets no list (everything is new to them); the version is simply marked as seen.
'use strict';
const NEWS_V=13,NEWS=[
  ['Spells grow: a level-up can offer a spell upgrade card (up to rank III: +25% damage and a shorter cooldown each)','Czary rosną: awans może zaoferować kartę ulepszenia czaru (do rangi III: za każdym razem +25% obrażeń i krótsze odnowienie)'],
  ['Every weapon hit restores 1 mana, so a weapon build can cast too. The second spell opens on level 3','Każde trafienie bronią przywraca 1 manę, więc budowa na broni też rzuca czary. Drugi czar otwiera się na poziomie 3'],
  ['Spells crack armoured elites, put down the undying dead for good, and Frost Volley really slows now','Czary kruszą pancerze elit, na dobre kładą nieumarłych, a Mroźna salwa naprawdę spowalnia'],
  ['Spell combos: Wisp Trap shocks (Shatter with Frost Volley), Whirlwind hits stunned enemies harder, the Spear Wall doubles on shocked ones','Połączenia czarów: Pułapka ognika razi prądem (z Mroźną salwą: Roztrzaskanie), Wir mocniej trafia ogłuszonych, Mur włóczni podwójnie rani porażonych'],
  ['Blood Rage also cuts the damage you take by 30%, and Earth Slam shatters enemy shots','Krwawy szał zmniejsza też otrzymywane obrażenia o 30%, a Uderzenie w ziemię roztrzaskuje pociski wrogów'],
  ['The Kikimora now steals a class\'s spell. Every spell has its own sound, chimes when it is ready, and on a phone you can hold a spell button and drag to aim','Kikimora kradnie teraz klasie czar. Każdy czar ma własny dźwięk, dzwoni, gdy jest gotowy, a na telefonie możesz przytrzymać przycisk czaru i przeciągnąć, by wycelować']];
function newsBox(){
  if(lsNum('gierka_news')>=NEWS_V)return'';
  if(!best&&!chron.tot.runs){lsSet('gierka_news',NEWS_V);return''}
  return`<div class="news"><b>${tr("What's new","Co nowego")}</b><ul>${NEWS.map(n=>`<li>${tr(...n)}</li>`).join('')}</ul><button class="btn alt" data-news>${tr('Got it','Rozumiem')}</button></div>`;
}
overlay.addEventListener('click',e=>{if(e.target.closest('[data-news]')){lsSet('gierka_news',NEWS_V);Sfx.play('select');setState('title')}});
