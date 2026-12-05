// The Chronicle remembers every run in this browser: how far each went, what killed you, how each difficulty is
// going. Achievements are goals to chase between runs; the Chronicle lists them all, done or not.
'use strict';
const ACH=[
  ['boss1','First of many','Slay your first boss'],
  ['jaga','Not a scratch','Beat Baba Jaga without being hit on her level'],
  ['nawia','The fields of the dead','Reach the Fields of Nawia, level 26'],
  ['rite','The spring rite','Drown Marzanna\'s effigy in the river'],
  ['norite','Winter, bare-handed','Defeat Marzanna without the spring rite'],
  ['spring','Spring returns','Close the gate with Koschei slain, no god called and no pact signed'],
  ['gate_pilgrim','Pilgrim\'s road','Close the gate on Pilgrim'],
  ['gate_hero','Hero of the village','Close the gate on Hero'],
  ['gate_bogatyr','Bogatyr','Close the gate on Bogatyr'],
  ['norelic','Empty-handed','Close the gate carrying no relics'],
  ['deep40','Below the gate','Reach level 40'],
  ['legend','The needle breaks','Slay Koszczej the Deathless'],
  ['elites10','Crown collector','Slay 10 elites in one run'],
  ['combo50','Weapon dancer','Land 50 combos in one run'],
  ['react25','Elementalist','Cause 25 elemental reactions in one run'],
  ['secrets5','Secret keeper','Find 5 secrets in one run'],
  ['trap10','Trapper','Lure 10 enemies into traps in one run'],
  ['untouched','Untouchable','Clear a room past level 20 without being hit'],
  ['daily10','Daily delver','Get past level 10 in a daily dungeon'],
  ['gen5','A long line','Reach generation 5 of your house'],
  ['runs10','Stubborn','Go down into the cellar 10 times'],
  ['kills1000','A thousand fallen','Slay 1000 enemies across all your runs'],
  ['call_wanderer','The old tale','Close the gate as a Wanderer'],
  ['call_warrior','Iron and bread','Close the gate as a Warrior'],
  ['call_archer','Forest eye','Close the gate as an Archer'],
  ['call_mage','The unfinished student','Close the gate as a Mage'],
  ['call_runeblade',"Swarog's fire",'Close the gate as a Runeblade'],
  ['call_volkhv','Voice of the grove','Close the gate as a Volkhv'],
  ['callings_all','Every road home','Close the gate with all six callings']
];
if(PL){const P={boss1:['Pierwszy z wielu','Pokonaj swojego pierwszego bossa'],jaga:['Ani draśnięcia','Pokonaj Babę Jagę, nie dając się trafić na jej poziomie'],
  nawia:['Pola umarłych','Dotrzyj do Pól Nawii, na poziom 26'],rite:['Wiosenny obrzęd','Utop kukłę Marzanny w rzece'],norite:['Zima gołymi rękami','Pokonaj Marzannę bez wiosennego obrzędu'],
  spring:['Wiosna wraca','Zamknij bramę, mając pokonanego Koszczeja, nie wzywając boga i nie podpisując paktu'],gate_pilgrim:['Droga pielgrzyma','Zamknij bramę na trudności Pielgrzym'],gate_hero:['Bohater wioski','Zamknij bramę na trudności Bohater'],gate_bogatyr:['Bohatyr','Zamknij bramę na trudności Bohatyr'],
  norelic:['Z pustymi rękami','Zamknij bramę bez żadnej relikwii'],deep40:['Pod bramą','Dotrzyj na poziom 40'],legend:['Igła pęka','Zabij Koszczeja Nieśmiertelnego'],
  elites10:['Zbieracz koron','Zabij 10 elit w jednej wyprawie'],combo50:['Tancerz broni','Wykonaj 50 kombo w jednej wyprawie'],react25:['Władca żywiołów','Wywołaj 25 reakcji żywiołów w jednej wyprawie'],
  secrets5:['Strażnik sekretów','Odkryj 5 sekretów w jednej wyprawie'],trap10:['Traper','Zwab 10 wrogów w pułapki w jednej wyprawie'],untouched:['Nietykalny','Oczyść komnatę za poziomem 20, nie dając się trafić'],
  daily10:['Codzienny gość','Przejdź poziom 10 w lochu dnia'],gen5:['Długi ród','Dotrzyj do 5. pokolenia swojego rodu'],runs10:['Uparty','Zejdź do piwnicy 10 razy'],kills1000:['Tysiąc poległych','Zabij 1000 wrogów we wszystkich wyprawach'],
  call_wanderer:['Stara opowieść','Zamknij bramę jako Wędrowiec'],call_warrior:['Żelazo i chleb','Zamknij bramę jako Wojownik'],call_archer:['Leśne oko','Zamknij bramę jako Łucznik'],
  call_mage:['Niedouczony uczeń','Zamknij bramę jako Mag'],call_runeblade:['Ogień Swaroga','Zamknij bramę jako Runomistrz'],call_volkhv:['Głos gaju','Zamknij bramę jako Wołchw'],
  callings_all:['Każda droga do domu','Zamknij bramę każdym z sześciu powołań']};
  for(const a of ACH)if(P[a[0]])[a[1],a[2]]=P[a[0]]}
const ACH_BY=Object.fromEntries(ACH.map(a=>[a[0],a]));
const loadJ=(k,d)=>lsJSON(k,d)||d,saveJ=lsSet;
let ach=loadJ('gierka_ach',{}),chron=loadJ('gierka_chron',{runs:[],tot:{runs:0,wins:0,kills:0,time:0,deepest:0,by:{},killers:{}}});
const achCount=()=>ACH.filter(a=>ach[a[0]]).length;

// ---------- achievements ----------
const toastEl=document.createElement('div');toastEl.id='toast';toastEl.hidden=true;document.getElementById('wrap').appendChild(toastEl);
let toastQ=[],toastT=0;
function achUnlock(id){
  if(typeof practice!=='undefined'&&practice)return;
  if(ach[id]||!ACH_BY[id])return;ach[id]=today();saveJ('gierka_ach',ach);toastQ.push(ACH_BY[id]);if(toastEl.hidden)nextToast();
  try{log(tr('Achievement: ','Osiągnięcie: ')+ACH_BY[id][1])}catch(e){}
}
function nextToast(){const a=toastQ.shift();if(!a){toastEl.hidden=true;return}
  toastEl.innerHTML=`<b>${tr('Achievement','Osiągnięcie')}</b><span>${a[1]}</span><i>${a[2]}</i>`;toastEl.hidden=false;toastEl.classList.remove('go');void toastEl.offsetWidth;toastEl.classList.add('go');
  Sfx.play('relic');clearTimeout(toastT);toastT=setTimeout(nextToast,3600)}
let achT=0;
// Goals that can be read off the run as it goes; checked once a second.
function achTick(dt){
  achT-=dt;if(achT>0)return;achT=1;const p=player;
  if(p.bosses>=1)achUnlock('boss1');if(level>=26)achUnlock('nawia');if(level>=40)achUnlock('deep40');if(p.legend)achUnlock('legend');
  if((p.eliteKills||0)>=10)achUnlock('elites10');if(p.combos>=50)achUnlock('combo50');if(p.reactions>=25)achUnlock('react25');
  if(p.secrets>=5)achUnlock('secrets5');if(p.trapKills>=10)achUnlock('trap10');if((p.gen||0)>=5)achUnlock('gen5');if(daily&&level>=11)achUnlock('daily10');
}
// Called from kill() for bosses, and when a room is cleared.
function achBoss(e){
  if(e.type==='boss'&&!player.lvHits)achUnlock('jaga');
  if(e.type==='marzanna'&&!(effigy&&effigy.done))achUnlock('norite');
}
function achClear(){if(level>20&&!player.lvHits)achUnlock('untouched')}

// ---------- the Chronicle: one entry per run ----------
// Called when the hero dies or closes the gate. A hero who closes the gate and keeps descending updates the same entry.
function chronRecord(won){
  const p=player,r=rec(),secs=Math.round(r.lv.reduce((a,x)=>a+x.t,0)+r.t),t=chron.tot,dk=p.diff||'hero',ck=CALL();t.calls=t.calls||{};
  let e=p.chronId!=null?chron.runs.find(x=>x.id===p.chronId):null;
  if(!e){p.chronId=Date.now();e={id:p.chronId,date:today(),diff:dk,daily:!!daily,name:heroTitle(),build:domStat(),call:ck,level:0,won:false,killer:'',kills:0,time:0};
    chron.runs.unshift(e);chron.runs=chron.runs.slice(0,50);t.runs++;(t.by[dk]=t.by[dk]||{runs:0,wins:0,best:0}).runs++;(t.calls[ck]=t.calls[ck]||{runs:0,wins:0,best:0}).runs++}
  const by=t.by[dk],cb=t.calls[ck]=t.calls[ck]||{runs:1,wins:0,best:0};t.kills+=kills-e.kills;t.time+=secs-e.time;
  e.level=level;e.kills=kills;e.time=secs;if(won&&!e.won){e.won=true;t.wins++;by.wins++;cb.wins++}cb.best=Math.max(cb.best,level);
  if(!won){e.killer=killerName();t.killers[e.killer]=(t.killers[e.killer]||0)+1}
  t.deepest=Math.max(t.deepest,level);by.best=Math.max(by.best,level);saveJ('gierka_chron',chron);
  if(won){achUnlock('gate_'+dk);if(!RELIC_IDS.some(id=>R(id)))achUnlock('norelic');achUnlock('call_'+ck);if(Object.keys(CALLS).every(callWon))achUnlock('callings_all')}
  if(t.runs>=10)achUnlock('runs10');if(t.kills>=1000)achUnlock('kills1000');
}
const fmtTime=s=>s>=3600?`${Math.floor(s/3600)} h ${Math.floor(s%3600/60)} min`:`${Math.floor(s/60)} min`;
function openChronicle(){
  if(state!=='settings'&&state!=='book'&&state!=='chronicle')metaFrom=state;state='chronicle';mouse.down=false;overlay.className='';
  const t=chron.tot,tile=(l,v)=>`<div class="tile"><span>${l}</span><b>${v}</b></div>`;
  const diffRows=Object.entries(DIFF).map(([k,d])=>{const b=t.by[k]||{runs:0,wins:0,best:0};return`<tr><td style="color:${d.c}">${d.name}</td><td>${b.runs}</td><td>${b.wins}</td><td>${b.runs?Math.round(b.wins/b.runs*100)+'%':'–'}</td><td>${b.best||'–'}</td></tr>`}).join('');
  const callRows=Object.entries(CALLS).map(([k,c])=>{const b=(t.calls||{})[k]||{runs:0,wins:0,best:0};return`<tr><td style="color:${c.c}">${c.name}${b.wins?' ★':''}</td><td>${b.runs}</td><td>${b.wins}</td><td>${b.best||'–'}</td></tr>`}).join('');
  const kl=Object.entries(t.killers).sort((a,b)=>b[1]-a[1]).slice(0,6),km=kl.length?kl[0][1]:1;
  const killers=kl.length?`<div class="kbars">${kl.map(([n,c])=>`<div title="${n}: ${c} ${PL?plN(c,'śmierć','śmierci','śmierci'):c===1?'death':'deaths'}"><span>${n}</span><i style="width:${Math.max(4,c/km*100)}%"></i><b>${c}</b></div>`).join('')}</div>`:tr('<p>Nothing has killed you yet.</p>','<p>Nic cię jeszcze nie zabiło.</p>');
  const recent=chron.runs.slice(0,8).map(r=>`<tr><td>${r.date}</td><td style="color:${(DIFF[r.diff]||DIFF.hero).c}">${(DIFF[r.diff]||DIFF.hero).name}${r.daily?tr(' · daily',' · loch dnia'):''}</td><td>${r.name}</td><td>${r.call&&CALLS[r.call]?`<span style="color:${CALLS[r.call].c}">${CALLS[r.call].name}</span>`:'–'}</td><td>${SI[r.build]?SI[r.build].name:''}</td><td>${r.level}</td><td>${r.won?`<b style="color:#ffd45e">${tr('closed the gate','brama zamknięta')}</b>`:tr('slain by ','zabójca: ')+r.killer}</td></tr>`).join('');
  const achs=ACH.map(([id,n,d])=>`<div class="ach${ach[id]?' got':''}"><b>${ach[id]?'★':'☆'} ${n}</b><span>${d}</span>${ach[id]?`<i>${ach[id]}</i>`:''}</div>`).join('');
  const th=a=>a.map(x=>`<th>${x}</th>`).join('');
  overlay.innerHTML=`<h2>${tr('The Chronicle','Kronika')}</h2><p>${t.runs?tr('Every run you have made in this browser.','Każda wyprawa odbyta w tej przeglądarce.'):tr('Every run you have made in this browser will be written here.','Tu zostanie zapisana każda wyprawa odbyta w tej przeglądarce.')}</p>
    <div class="summary"><div class="tiles">${tile(tr('Runs','Wyprawy'),t.runs)}${tile(tr('Gates closed','Zamknięte bramy'),t.wins)}${tile(tr('Deepest level','Najgłębszy poziom'),t.deepest||'–')}${tile(tr('Enemies slain','Pokonani wrogowie'),t.kills.toLocaleString(LANG))}${tile(tr('Time in the cellar','Czas w piwnicy'),fmtTime(t.time))}${tile(tr('Achievements','Osiągnięcia'),`${achCount()} / ${ACH.length}`)}</div>
    <h3>${tr('By difficulty','Według trudności')}</h3><table class="ctab"><tr>${th(PL?['Trudność','Wyprawy','Zamknięte bramy','Skuteczność','Najlepszy poziom']:['Difficulty','Runs','Gates closed','Rate','Best level'])}</tr>${diffRows}</table>
    <h3>${tr('By calling','Według powołania')}</h3><p class="cnote">${tr('Close the gate with every calling: each one that has done it gets a star.','Zamknij bramę każdym powołaniem: każde, które tego dokonało, dostaje gwiazdkę.')}</p><table class="ctab"><tr>${th(PL?['Powołanie','Wyprawy','Zamknięte bramy','Najlepszy poziom']:['Calling','Runs','Gates closed','Best level'])}</tr>${callRows}</table>
    <h3>${tr('What kills you','Co cię zabija')}</h3>${killers}
    ${recent?`<h3>${tr('Recent runs','Ostatnie wyprawy')}</h3><div class="cscroll"><table class="ctab"><tr>${th(PL?['Data','Trudność','Bohater','Powołanie','Droga','Poziom','Koniec']:['Date','Difficulty','Hero','Calling','Path','Level','End'])}</tr>${recent}</table></div>`:''}
    <h3>${tr(`Achievements · ${achCount()} of ${ACH.length}`,`Osiągnięcia · ${achCount()} z ${ACH.length}`)}</h3><div class="achs">${achs}</div></div>
    <button class="btn" data-act="meta-back">${tr('Back','Wróć')} · Esc</button>`;
  overlay.querySelector('.btn').focus();overlay.scrollTop=0;
}
