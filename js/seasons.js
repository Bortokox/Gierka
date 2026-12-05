// Seasonal floors: on the old feast days, one floor of every run changes. Kupala Night lives in folklore.js.
// Dziady (late October, the dead come home), Szczodre Gody (midwinter, the carollers) and Jare Święto (the spring equinox, Marzanna is drowned).
// ?season=dziady, ?season=gody or ?season=jare in the address tries one out on any day.
'use strict';
const SEASONS={
  dziady:{c:'#a8c0d0',name:'Dziady',title:'Tonight is Dziady. The dead come home, and one floor of the cellar is theirs.',
    sub:'The dead come home for one night. Lay them to rest and they leave a gift',nameP:'Dziady',titleP:'Dziś Dziady. Umarli wracają do domu, a jedno piętro piwnicy należy do nich.',
    subP:'Umarli wracają do domu na jedną noc. Ukój ich, a zostawią dar'},
  gody:{c:'#c8f7ff',name:'Szczodre Gody',title:'It is Szczodre Gody, midwinter. Carollers in masks walk the cellar, and one floor lies under snow.',
    sub:'The carollers leave a gift: +1 fortune. Snow slows every enemy here',nameP:'Szczodre Gody',titleP:'Szczodre Gody, środek zimy. Kolędnicy w maskach chodzą po piwnicy, a jedno piętro leży pod śniegiem.',
    subP:'Kolędnicy zostawiają dar: +1 fortuna. Śnieg spowalnia tu każdego wroga'},
  jare:{c:'#9df59d',name:'Jare Święto',title:'It is Jare Święto, the first day of spring. The village has drowned Marzanna\'s straw doll, and she is weaker this year.',
    sub:'Spring breaks through: healing herbs grow here. Marzanna has 15% less health this run',nameP:'Jare Święto',titleP:'Jare Święto, pierwszy dzień wiosny. Wieś utopiła słomianą kukłę Marzanny i w tym roku bogini jest słabsza.',
    subP:'Wiosna przebija się przez ziemię: rosną tu lecznicze zioła. Marzanna ma w tej wyprawie 15% mniej zdrowia'}
};
function seasonNow(){
  const m=/[?&]season=(\w+)/.exec(location.search);if(m&&SEASONS[m[1]])return m[1];
  const d=new Date(),mo=d.getMonth()+1,day=d.getDate(),md=mo*100+day;
  if(md>=1025&&md<=1103)return'dziady';if(md>=1220||md<=106)return'gody';if(md>=318&&md<=325)return'jare';return null;
}
const sName=k=>PL?SEASONS[k].nameP:SEASONS[k].name;
let seasonLevel=-1,seasonKind=null;
// Called from newGame: picks the floor. The daily dungeon picks the same floor for everyone.
function rollSeason(){seasonKind=seasonNow();const opts=[3,4,6,7,8].filter(l=>l!==fernLevel);
  seasonLevel=seasonKind?opts[daily?hashStr(dailyKey+'season')%opts.length:Math.floor(Math.random()*opts.length)]:-1;
  if(seasonKind==='jare')player.jare=true}
const seasonFloor=()=>seasonKind&&level===seasonLevel;
// Called from startLevel once the wave is built.
function seasonStart(subs){
  if(level===fernLevel)bookSee('f_kupala');
  if(!seasonFloor())return;bookSee('f_'+seasonKind);const k=seasonKind;banner.text=sName(k);subs.push(PL?SEASONS[k].subP:SEASONS[k].sub);
  if(k==='dziady'){for(let i=0;i<5;i++)spawnQueue.splice(randi(0,spawnQueue.length),0,'upior');Sfx.play('ghost')}
  else if(k==='gody'){player.fortune=Math.min(player.d.fortuneMax,player.fortune+1);Sfx.play('coin')}
  else if(k==='jare'){for(let i=0;i<2;i++){const pt=freePoint(120);pickups.push({x:pt.x,y:pt.y,type:'hp',t:60})}}
  log(tr('Walked the floor of ','Przejście przez piętro: ')+sName(k));
}
// Called for every enemy as it appears.
function seasonSpawn(e){
  if(e.type==='marzanna'&&player.jare){e.maxHp=Math.round(e.maxHp*.85);e.hp=Math.min(e.hp,e.maxHp)}
  if(seasonFloor()&&seasonKind==='gody'&&!isBoss(e))e.speed*=.8;
}
// Called when the room is cleared.
function seasonClear(){if(seasonFloor()&&seasonKind==='dziady'&&relicPool().length){pickups.push({x:player.x+40,y:player.y,type:'relic',t:40});setBanner({text:tr('The dead are at rest','Umarli odpoczywają'),sub:tr('They left a relic behind','Zostawili relikwię'),t:2.2})}}
const seasonTitle=()=>{const k=seasonNow();return k?`<p style="color:${SEASONS[k].c}">${PL?SEASONS[k].titleP:SEASONS[k].title}</p>`:''};
// Snow on the Gody floor, drawn over the room.
function drawSeason(){if(!seasonFloor()||seasonKind!=='gody')return;const t=performance.now()/1000;ctx.fillStyle='rgba(235,245,255,.75)';
  for(let i=0;i<60;i++){const x=((i*157.3+t*(18+i%5*6))%W+W)%W,y=((i*97.7+t*(40+i%7*8))%H+H)%H;ctx.fillRect(Math.round(x/3)*3,Math.round(y/3)*3,3,3)}}

// ---------- the spring ending ----------
// A hero who slew Koschei, called on no god and signed nothing with Boruta carries the needle of his death to the gate.
// Marzanna is not killed but turned back into Dziewanna, the spring, who closes the gate herself. The hero goes home.
// When Koschei falls and the hero is still on the clean path, the needle says so.
function springHint(){if(player.god||player.pacts)return;const t=tr('The broken needle stays warm. A death held so long can be let go: carry it to the gate with clean hands.','Złamana igła wciąż jest ciepła. Śmierć trzymaną tak długo można wypuścić: zanieś ją do bramy z czystymi rękami.');
  log(t);addText(player.x,player.y-70,tr('The needle stays warm…','Igła wciąż jest ciepła…'),'#9df59d',14)}
const springEnding=()=>!!(player.legend&&!player.god&&!player.pacts);
function springTale(){
  const p=player,house=p.house||'your house';npc.done=true;p.spring=true;
  const hn=PL?(p.house?'Ród '+(HOUSE_GEN[p.house]||p.house):'Twój ród'):'The House of '+house;
  const L=PL?[[null,'Marzanna pada na kolana. Jej korona z sopli pęka.'],
    [null,'Wciąż niesiesz złamaną igłę ze śmiercią Koszczeja. Żaden bóg nie idzie u twego boku i żaden diabeł nie trzyma twojego imienia. Igła robi się ciepła w dłoni.'],
    ['Domowik','„Igła! Tysiąc lat trzymała jego śmierć. Śmierć, którą tak długo trzymano, można też wypuścić. Wykłuj z niej zimę, prędko!”'],
    [null,'Kłujesz Marzannę w dłoń. Mróz wylewa się z niej jak woda z pękniętego dzbana, a sople w jej koronie rozkwitają przebiśniegami.'],
    ['Dziewanna','„Jestem Dziewanna. Co roku topią mnie jako zimę i co roku wracam jako wiosna. Koszczej przykuł mnie do tej bramy, a ty '+gv('zerwałeś','zerwałaś')+' łańcuch.”'],
    [null,'Bierze bramę w obie dłonie i zamyka ją cicho, jak drzwi do pokoju śpiących dzieci. Umarli będą wracać do domu na Dziady, raz w roku, tak jak trzeba.'],
    ['Domowik',`„${hn} sprowadził wiosnę z powrotem. Nikt tego nie dokonał. Będę potrzebował większego pieca.”`]]
   :[[null,'Marzanna falls to her knees. Her crown of icicles cracks.'],
    [null,"You still carry the broken needle that held Koschei's death. No god walks beside you and no devil holds your name. The needle grows warm in your hand."],
    ['Domowik','"The needle! It held his death for a thousand years. A death held that long can also be let go. Prick the winter out of her, quickly!"'],
    [null,"You prick Marzanna's palm. Frost pours out of her like water from a cracked jug, and the icicles in her crown open into snowdrops."],
    ['Dziewanna','"I am Dziewanna. Every year they drown me as winter, and every year I come back as spring. Koschei chained me to this gate, and you have broken the chain."'],
    [null,'She takes the gate in both hands and closes it gently, like a door on sleeping children. The dead will come home on Dziady, once a year, as they should.'],
    ['Domowik',`"${hn} brought back the spring. Nobody has ever done that. I will need a bigger stove."`]];
  achUnlock('spring');bookSee('spring',true);Sfx.play('revive');
  return showTalk(L,[{label:tr('Spring returns','Wiosna wraca'),esc:true,fn:()=>setState('won')}],'tale');
}
