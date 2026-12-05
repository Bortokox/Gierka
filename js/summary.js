// The run summary on the death and victory screens: damage dealt and taken, the deadliest enemy, what you slew most,
// your favourite combo, and a chart of how low your health fell on every level, so you can see where the run went wrong.
'use strict';
const newRec=()=>({dealt:0,taken:0,by:{},kills:{},combo:[0,0,0],lv:[],low:1,t:0,lowAt:''});
const rec=()=>player.rec||(player.rec=newRec());
function recDealt(e,dmg){if(!e.tut)rec().dealt+=Math.max(0,Math.min(dmg,e.hp))}
function recTaken(dmg,from){player.lvHits=(player.lvHits||0)+1;const r=rec(),d=Math.max(0,Math.min(dmg,player.hp));r.taken+=d;const k=from||tr('the dark','ciemność');r.by[k]=(r.by[k]||0)+d}
function recKill(e){if(e.tut)return;const r=rec();r.kills[e.type]=(r.kills[e.type]||0)+1}
function recCombo(i){rec().combo[i]++}
function recTick(dt){const r=rec(),p=player,f=Math.max(0,p.hp)/p.d.maxHp;r.t+=dt;if(f<r.low){r.low=f;r.lowAt=p.lastHitBy||''}}
// Called as you step through a door, and for the last level when the run ends.
function recLevelEnd(){const r=rec(),p=player;r.lv.push({lv:level,low:Math.round(r.low*100),t:Math.round(r.t),by:r.lowAt,boss:!!levelBoss});r.low=Math.max(0,p.hp)/p.d.maxHp;r.t=0;r.lowAt=''}

const nameOf=k=>ENAME[k]||k;
function runSummary(){
  const r=rec(),p=player,won=state==='won';
  const lv=[...r.lv,{lv:level,low:won?Math.round(Math.max(0,p.hp)/p.d.maxHp*100):Math.round(r.low*100),t:Math.round(r.t),by:r.lowAt,boss:!!levelBoss,last:true}];
  const by=Object.entries(r.by).sort((a,b)=>b[1]-a[1]),top=by[0],kl=Object.entries(r.kills).sort((a,b)=>b[1]-a[1])[0];
  const ci=r.combo.indexOf(Math.max(...r.combo)),secs=lv.reduce((a,x)=>a+x.t,0);
  const tile=(label,val,sub)=>`<div class="tile"><span>${label}</span><b>${val}</b>${sub?`<i>${sub}</i>`:''}</div>`;
  const tiles=[
    tile(tr('Calling','Powołanie'),CALLS[CALL()].name,daily?tr("today's daily calling",'dzisiejsze powołanie dnia'):''),
    tile(tr('Damage dealt','Zadane obrażenia'),Math.round(r.dealt).toLocaleString(LANG)),
    tile(tr('Damage taken','Otrzymane obrażenia'),Math.round(r.taken).toLocaleString(LANG)),
    tile(tr('Time down there','Czas na dole'),`${Math.floor(secs/60)} min ${secs%60} s`),
    top?tile(tr('Hurt you most','Najbardziej cię zranił'),nameOf(top[0]),tr(`${Math.round(top[1])} damage, ${Math.round(top[1]/Math.max(1,r.taken)*100)}% of all`,`${Math.round(top[1])} obrażeń, ${Math.round(top[1]/Math.max(1,r.taken)*100)}% wszystkich`)):'',
    kl?tile(tr('Slain the most','Najczęściej zabijany'),nameOf(kl[0]),tr(`${kl[1]} of them`,`${kl[1]} razy`)):'',
    r.combo[ci]?tile(tr('Favourite combo','Ulubione kombo'),COMBOS[ci].name,PL?`${r.combo[ci]} ${plN(r.combo[ci],'raz','razy','razy')}`:r.combo[ci]===1?"once":`${r.combo[ci]} times`):tile(tr('Favourite combo','Ulubione kombo'),tr('None','Brak'),tr('Hit, then switch to the next weapon','Traf, potem zmień na następną broń'))
  ].join('');
  return`<div class="summary"><h3>${tr('How the run went','Jak poszła wyprawa')}</h3><div class="tiles">${tiles}</div>${hpChart(lv,won)}${verdict(lv,won,top)}</div>`;
}
// One sentence on where the run turned.
function verdict(lv,won,top){
  const hard=lv.filter(x=>!x.last||won).reduce((a,x)=>!a||x.low<a.low?x:a,null);
  if(!won){const near=lv.slice(-4,-1).filter(x=>x.low<35);
    if(PL){const why=top&&top[1]>0?` Przez całą wyprawę najwięcej szkód wyrządził: ${nameOf(top[0])}.`:'';
      return`<p class="verdict">${near.length?`Kłopoty zaczęły się już przed końcem: ${near.length>1?'poziomy':'poziom'} ${near.map(x=>x.lv).join(', ')} ${near.length>1?'zostawiły':'zostawił'} cię poniżej 35% zdrowia.`:`Wcześniejsze poziomy poszły dobrze, więc to na poziomie ${level} wyprawa się posypała.`}${why}</p>`}
    const why=top&&top[1]>0?` ${nameOf(top[0])} did the most harm all run.`:'';
    return`<p class="verdict">${near.length?`You were already in trouble before the end: level ${near.map(x=>x.lv).join(', ')} left you under 35% health.`:`The levels before it went well, so level ${level} is where the run went wrong.`}${why}</p>`}
  if(PL)return hard&&hard.low<100?`<p class="verdict">Najbliżej końca było na poziomie ${hard.lv}: zdrowie spadło do ${hard.low}%${hard.by?`, głównie przez: ${nameOf(hard.by)}`:''}.</p>`:'';
  return hard&&hard.low<100?`<p class="verdict">The closest call was level ${hard.lv}, down to ${hard.low}% health${hard.by?`, mostly from ${nameOf(hard.by)}`:''}.</p>`:'';
}
// A bar for every level: the lowest your health fell there, from 0 to 100%.
function hpChart(lv,won){
  const n=lv.length,cw=Math.max(6,Math.min(22,520/n)),gap=2,bw=cw-gap,h=110,top=10,left=34,w=left+n*cw+4,lab=Math.ceil(n/12);
  const yOf=v=>top+h-h*v/100;
  let g='';
  for(const v of[0,50,100])g+=`<line x1="${left}" x2="${w}" y1="${yOf(v)}" y2="${yOf(v)}" class="${v?'grid':'base'}"/><text x="${left-6}" y="${yOf(v)+4}" class="ax" text-anchor="end">${v}%</text>`;
  lv.forEach((x,i)=>{const x0=left+i*cw+gap/2,v=Math.max(x.low,1.5),y=yOf(v),hh=top+h-y,r=Math.min(3,bw/2,hh);
    const tip=PL?`Poziom ${x.lv}${x.boss?' (boss)':''}: zdrowie spadło do ${x.low}%${x.by&&x.low<100?`, cios od: ${nameOf(x.by)}`:''}, ${x.t} s${x.last?won?' · brama zamknięta':' · tu nastąpił koniec':''}`
      :`Level ${x.lv}${x.boss?' (boss)':''}: health fell to ${x.low}%${x.by&&x.low<100?`, hit by ${nameOf(x.by)}`:''}, ${x.t} s${x.last?won?' · closed the gate':' · fell here':''}`;
    g+=`<g class="col${x.last&&!won?' last':''}" tabindex="0"><title>${tip}</title><rect x="${x0}" y="${top}" width="${bw}" height="${h}" class="hit"/><path d="M${x0},${top+h}V${y+r}q0,-${r} ${r},-${r}h${bw-2*r}q${r},0 ${r},${r}V${top+h}Z" class="bar"/></g>`;
    if(i%lab===0||x.last)g+=`<text x="${x0+bw/2}" y="${top+h+14}" class="ax" text-anchor="middle">${x.lv}</text>`});
  const last=lv[n-1];g+=`<text x="${left+(n-1)*cw+cw/2}" y="${yOf(Math.max(last.low,1.5))-5}" class="note" text-anchor="${n>3?'end':'middle'}">${won?tr('the gate','brama'):tr('fell','koniec')}</text>`;
  const rows=lv.map(x=>`<tr><td>${x.lv}</td><td>${x.low}%</td><td>${x.t} s</td><td>${x.by&&x.low<100?nameOf(x.by):''}</td></tr>`).join('');
  return`<figure class="hpc"><figcaption>${tr('Lowest health on each level','Najniższe zdrowie na każdym poziomie')}</figcaption><svg viewBox="0 0 ${w} ${top+h+20}" width="${w}" role="img" aria-label="${tr(`Lowest health on each of ${n} levels. Hover a bar for details.`,`Najniższe zdrowie na każdym z poziomów (${n}). Najedź na słupek, by zobaczyć szczegóły.`)}">${g}</svg>
    <details><summary>${tr('Show as a table','Pokaż jako tabelę')}</summary><table><tr><th>${tr('Level','Poziom')}</th><th>${tr('Lowest health','Najniższe zdrowie')}</th><th>${tr('Time','Czas')}</th><th>${tr('Hurt most by','Najbardziej ranił')}</th></tr>${rows}</table></details></figure>`;
}
