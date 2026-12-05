// The language of the game: English or Polish. It is read once, before any other script, so the game's text and
// data tables are built in that language; switching it in Settings reloads the page. A new player gets Polish
// if the browser is set to Polish. tr('English','Polski') picks the text to show.
'use strict';
const LANG=(()=>{try{const s=JSON.parse(localStorage.getItem('gierka_settings')||'{}');if(s.lang==='pl'||s.lang==='en')return s.lang}catch(e){}
  return/^pl\b/i.test(navigator.language||'')?'pl':'en'})(),PL=LANG==='pl';
const tr=(en,pl)=>PL?pl:en;
// Polish nouns take three forms after a number: 1 wróg, 2 wrogowie, 5 wrogów.
// plN(n,'wróg','wrogowie','wrogów'). English callers pass (n,'enemy','enemies').
function plN(n,one,few,many){
  if(!PL||many===undefined)return n===1?one:few;
  const a=Math.abs(n),t=a%10,h=a%100;
  return a===1?one:t>=2&&t<=4&&(h<12||h>14)?few:many;
}
// "5 enemies" / "5 wrogów"
const nN=(n,en1,enN,p1,p2,p5)=>n+' '+(PL?plN(n,p1,p2,p5):n===1?en1:enN);
document.documentElement.lang=LANG;
if(PL){
  document.title='Brama Nawii';
  const q=s=>document.querySelector(s);
  q('header h1').textContent='Brama Nawii';
  q('header .hdr p').textContent='Zejdź pod wioskę i zamknij bramę umarłych. Jedno życie.';
  q('#full').textContent='Pełny ekran';q('#fsc').setAttribute('aria-label','Pełny ekran');q('#fsc').title='Pełny ekran';
  q('footer').textContent='WASD ruch · mysz celuje · przytrzymaj lewy przycisk, by atakować · 1 2 3 / Q E / kółko zmienia broń · kombo: traf, potem zmień na następną broń · Spacja zryw · F rozmowa lub handel · M dźwięk · N muzyka · P lub Esc pauza';
}
