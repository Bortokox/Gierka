// The Chronicle remembers every run in this browser: how far each went, what killed you, how each difficulty is
// going. Achievements are goals to chase between runs; the Chronicle lists them all, done or not.
'use strict';
const ACH=[
  ['boss1','First of many','Slay your first boss'],
  ['jaga','Not a scratch','Beat Baba Jaga without being hit on her level'],
  ['nawia','The fields of the dead','Reach the Fields of Nawia, level 26'],
  ['rite','The spring rite','Drown Marzanna\'s effigy in the river'],
  ['norite','Winter, bare-handed','Defeat Marzanna without the spring rite'],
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
  ['kills1000','A thousand fallen','Slay 1000 enemies across all your runs']
];
const ACH_BY=Object.fromEntries(ACH.map(a=>[a[0],a]));
const loadJ=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},saveJ=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let ach=loadJ('gierka_ach',{}),chron=loadJ('gierka_chron',{runs:[],tot:{runs:0,wins:0,kills:0,time:0,deepest:0,by:{},killers:{}}});
const achCount=()=>ACH.filter(a=>ach[a[0]]).length;

// ---------- achievements ----------
const toastEl=document.createElement('div');toastEl.id='toast';toastEl.hidden=true;document.getElementById('wrap').appendChild(toastEl);
let toastQ=[],toastT=0;
function achUnlock(id){
  if(ach[id]||!ACH_BY[id])return;ach[id]=today();saveJ('gierka_ach',ach);toastQ.push(ACH_BY[id]);if(toastEl.hidden)nextToast();
  try{log('Achievement: '+ACH_BY[id][1])}catch(e){}
}
function nextToast(){const a=toastQ.shift();if(!a){toastEl.hidden=true;return}
  toastEl.innerHTML=`<b>Achievement</b><span>${a[1]}</span><i>${a[2]}</i>`;toastEl.hidden=false;toastEl.classList.remove('go');void toastEl.offsetWidth;toastEl.classList.add('go');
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
  const p=player,r=rec(),secs=Math.round(r.lv.reduce((a,x)=>a+x.t,0)+r.t),t=chron.tot,dk=p.diff||'hero';
  let e=p.chronId!=null?chron.runs.find(x=>x.id===p.chronId):null;
  if(!e){p.chronId=Date.now();e={id:p.chronId,date:today(),diff:dk,daily:!!daily,name:heroTitle(),build:domStat(),level:0,won:false,killer:'',kills:0,time:0};
    chron.runs.unshift(e);chron.runs=chron.runs.slice(0,50);t.runs++;(t.by[dk]=t.by[dk]||{runs:0,wins:0,best:0}).runs++}
  const by=t.by[dk];t.kills+=kills-e.kills;t.time+=secs-e.time;
  e.level=level;e.kills=kills;e.time=secs;if(won&&!e.won){e.won=true;t.wins++;by.wins++}
  if(!won){e.killer=killerName();t.killers[e.killer]=(t.killers[e.killer]||0)+1}
  t.deepest=Math.max(t.deepest,level);by.best=Math.max(by.best,level);saveJ('gierka_chron',chron);
  if(won){achUnlock('gate_'+dk);if(!RELIC_IDS.some(id=>R(id)))achUnlock('norelic')}
  if(t.runs>=10)achUnlock('runs10');if(t.kills>=1000)achUnlock('kills1000');
}
const fmtTime=s=>s>=3600?`${Math.floor(s/3600)} h ${Math.floor(s%3600/60)} min`:`${Math.floor(s/60)} min`;
function openChronicle(){
  if(state!=='settings'&&state!=='book'&&state!=='chronicle')metaFrom=state;state='chronicle';mouse.down=false;overlay.className='';
  const t=chron.tot,tile=(l,v)=>`<div class="tile"><span>${l}</span><b>${v}</b></div>`;
  const diffRows=Object.entries(DIFF).map(([k,d])=>{const b=t.by[k]||{runs:0,wins:0,best:0};return`<tr><td style="color:${d.c}">${d.name}</td><td>${b.runs}</td><td>${b.wins}</td><td>${b.runs?Math.round(b.wins/b.runs*100)+'%':'–'}</td><td>${b.best||'–'}</td></tr>`}).join('');
  const kl=Object.entries(t.killers).sort((a,b)=>b[1]-a[1]).slice(0,6),km=kl.length?kl[0][1]:1;
  const killers=kl.length?`<div class="kbars">${kl.map(([n,c])=>`<div title="${n}: ${c} ${c===1?'death':'deaths'}"><span>${n}</span><i style="width:${Math.max(4,c/km*100)}%"></i><b>${c}</b></div>`).join('')}</div>`:'<p>Nothing has killed you yet.</p>';
  const recent=chron.runs.slice(0,8).map(r=>`<tr><td>${r.date}</td><td style="color:${(DIFF[r.diff]||DIFF.hero).c}">${(DIFF[r.diff]||DIFF.hero).name}${r.daily?' · daily':''}</td><td>${r.name}</td><td>${SI[r.build]?SI[r.build].name:''}</td><td>${r.level}</td><td>${r.won?'<b style="color:#ffd45e">closed the gate</b>':'slain by '+r.killer}</td></tr>`).join('');
  const achs=ACH.map(([id,n,d])=>`<div class="ach${ach[id]?' got':''}"><b>${ach[id]?'★':'☆'} ${n}</b><span>${d}</span>${ach[id]?`<i>${ach[id]}</i>`:''}</div>`).join('');
  overlay.innerHTML=`<h2>The Chronicle</h2><p>Every run you have made in this browser${t.runs?'':' will be written here'}.</p>
    <div class="summary"><div class="tiles">${tile('Runs',t.runs)}${tile('Gates closed',t.wins)}${tile('Deepest level',t.deepest||'–')}${tile('Enemies slain',t.kills.toLocaleString('en'))}${tile('Time in the cellar',fmtTime(t.time))}${tile('Achievements',`${achCount()} / ${ACH.length}`)}</div>
    <h3>By difficulty</h3><table class="ctab"><tr><th>Difficulty</th><th>Runs</th><th>Gates closed</th><th>Rate</th><th>Best level</th></tr>${diffRows}</table>
    <h3>What kills you</h3>${killers}
    ${recent?`<h3>Recent runs</h3><div class="cscroll"><table class="ctab"><tr><th>Date</th><th>Difficulty</th><th>Hero</th><th>Path</th><th>Level</th><th>End</th></tr>${recent}</table></div>`:''}
    <h3>Achievements · ${achCount()} of ${ACH.length}</h3><div class="achs">${achs}</div></div>
    <button class="btn" data-act="meta-back">Back · Esc</button>`;
  overlay.querySelector('.btn').focus();overlay.scrollTop=0;
}
