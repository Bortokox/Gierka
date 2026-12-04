// Overlay screens: title, pause, death, upgrades, relics, gambling, shop, doors, village.
'use strict';
// ---------- overlay screens ----------
function setState(s){state=s;mouse.down=false;
  if(s==='play'){overlay.className='hidden';overlay.innerHTML='';return}
  overlay.className='';
  if(s==='title')overlay.innerHTML=`<h2>Nawia's Gate</h2><p>The villagers dug their cellar too deep and broke the gate of Nawia, the land of the dead. Marzanna, goddess of winter and death, holds it open, and every creature of the old tales climbs up the stairs. Go down to level ${GATE_LEVEL} and close the gate.</p><p>Fight utopce, strzygi, wisps and leshy with sword, bow and magic. After every room, choose an upgrade to Strength, Dexterity, Magic or Luck. A boss waits every fifth level, and later bosses counter your strongest stat.</p>
    <div class="keys wide"><span>WASD</span><span>Move</span><span>Mouse</span><span>Aim, hold left button to attack</span><span>1 2 3</span><span>Sword, Bow, Arcane blast</span><span>Q E / wheel</span><span>Cycle weapons</span><span>Combos</span><span>Hit, then switch to the next weapon</span><span>Fortune</span><span>Reroll, gamble, cheat death</span><span>Space</span><span>Dash, shaped by your highest stat</span><span>F</span><span>Talk to the spirits, trade with Dziad</span><span>M / N</span><span>Sound / music on or off</span><span>P / Esc</span><span>Pause</span></div>
    ${best?`<p>Best: level ${best}${dailyBest()?` · today's daily best: level ${dailyBest()}`:''}</p>`:''}${savedRunLine()?`<div class="fort"><button class="btn" data-act="continue">Continue: ${savedRunLine().name}, level ${savedRunLine().level}</button></div>`:''}<div class="fort"><button class="btn${savedRunLine()?' alt':''}" data-act="start">${savedRunLine()?'New run (abandons the saved one)':'Enter the dungeon'}</button><button class="btn" data-act="daily">Daily dungeon</button><button class="btn alt" data-act="village">The village${vil.silver?` · ${vil.silver} silver`:''}</button></div>${kupalaNight()?'<p style="color:#ff9ac8">Tonight is Kupala Night. Somewhere in the cellar, the fern flower blooms.</p>':''}${diffRow()}<div class="fort"><button class="btn alt" data-act="book">The Book of the Cellar · ${bookCount()}/${BOOK_N}</button><button class="btn alt" data-act="settings">Settings</button></div>${houseLine()}<p>The daily dungeon has the same rooms for everyone today. Records are kept in this browser.</p>${graveyard()}`;
  else if(s==='won'){clearRun();wonScreen()}
  else if(s==='paused')overlay.innerHTML=`<h2>Paused</h2>${proverb()}${statLine()}${comboList()}${fusionList()}${relicList()}<div class="fort"><button class="btn" data-act="resume">Resume</button><button class="btn alt" data-act="book">The Book</button><button class="btn alt" data-act="settings">Settings</button></div><p>Your run is saved each time you step through a door.</p>`;
  else if(s==='dead'){
    Sfx.play('dead');domDeath();clearRun();
    if(level>best){best=level;try{localStorage.setItem('gierka_best',best)}catch(e){}}
    const p=player,earned=Math.round((p.sealed?Math.max(0,level-GATE_LEVEL)*5:level*3+p.bosses*15+p.secrets*8+(p.legend?100:0))*D().silver);vil.silver+=earned;saveVil();
    if(!p.sealed){const graves=loadGraves();graves.unshift({name:heroTitle(),level,killer:killerName(),legend:!!p.legend,gen:p.gen,diff:p.diff});familyDeath();try{localStorage.setItem('gierka_graves',JSON.stringify(graves.slice(0,6)))}catch(e){}}
    let dline='';
    if(daily){const db=Math.max(level,dailyBest());try{localStorage.setItem('gierka_daily_'+dailyKey,db)}catch(e){}dline=`<p style="color:#ffd45e">Daily dungeon ${dailyKey} · your best today: level ${db}</p>`}
    else saveGhost();
    overlay.innerHTML=`<h2>You have fallen</h2>${proverb()}${dline}${journal()}<p style="color:#c9c4d6">+${earned} silver for the village (you have ${vil.silver})</p>${relicRow()}<div class="fort"><button class="btn" data-act="again">Try again</button><button class="btn alt" data-act="village">The village</button><button class="btn alt" data-act="start">${daily?'Normal run':'New run'}</button></div><p>Enter to try again${daily?' the daily dungeon':''}</p>`;
  }
}
function journal(){
  const p=player,u=p.usage,tot=u[0]+u[1]+u[2],fw=favIdx(),dom=domStat();
  const killer=killerName();
  const ev=runLog.slice(-14).map(x=>`<li><b>Level ${x.lv}</b> · ${x.t}</li>`).join('');
  return`<div class="scroll"><img class="portrait" src="${heroSprite(p.stats).img.toDataURL()}" alt=""><h3>The tale of this run</h3><p>${heroTitle()}, a hero of ${SI[dom].name.toLowerCase()} (${STATS.map(s=>SI[s].short+' '+p.stats[s]).join(', ')}) went down${p.diff&&p.diff!=='hero'?` on ${DIFF[p.diff].name}`:''} to level ${level} of the cellar, ${floorName()}, and ${p.sealed&&state==='won'?'closed the gate of Nawia':'was slain by '+killer}.</p>
    <p>${kills} enemies slain · ${p.combos} combos · ${p.reactions} elemental reactions${p.trapKills?` · ${p.trapKills} lured into traps`:''}${p.fus.size?` · fusions: ${FUSIONS.filter(f=>p.fus.has(f.id)).map(f=>f.name).join(', ')}`:''}${tot?` · favourite weapon: ${WEAPONS[fw].name} (${Math.round(u[fw]/tot*100)}% of hits)`:''}.</p>${p.heirOf?`<p>Heir of ${p.heirOf}, generation ${p.gen} of the House of ${p.house}.</p>`:''}${p.legend?'<p><b>Slayer of Koszczej the Deathless.</b></p>':''}${ev?`<ul>${ev}</ul>`:''}</div>`;
}
function graveyard(){
  const g=loadGraves();if(!g.length)return'';const img=SPR.tomb.img.toDataURL();
  return`<p style="color:#ece6d6;font-weight:600;margin-top:4px">The graveyard</p><div class="graves">${g.map(x=>`<div class="grave${x.legend||x.sealed?' legend':''}"><img src="${img}" alt=""><b>${x.name}</b><span>${x.diff&&x.diff!=='hero'?`<i style="color:${DIFF[x.diff].c}">${DIFF[x.diff].name}</i> · `:''}${x.gen?`Gen ${x.gen} · `:''}Level ${x.level} · ${x.sealed?'closed the gate of Nawia':x.legend?'slew Koszczej':'slain by '+x.killer}</span></div>`).join('')}</div>`;
}
function openVillage(){state='village';mouse.down=false;overlay.className='';renderVillage()}
function renderVillage(){
  overlay.innerHTML=`<h2>The village</h2><p>Every fallen hero brings home silver: 3 per level reached, 15 per boss, 8 per secret found and 100 for slaying the Deathless. Rebuild the village to help every new run (but not the daily dungeon).</p><p style="color:#ffd45e;font-weight:600">Silver: ${vil.silver}</p>
    <div class="cards">${Object.entries(BUILD).map(([k,b],i)=>{const l=vil[k]||0,max=b.cost.length,cost=b.cost[l];
      return`<button class="card" data-build="${k}" style="--c:${b.c}" ${l>=max||vil.silver<cost?'disabled':''}><span class="k">${i+1}</span><div class="t"><span class="glyph" style="--c:${b.c}"><img src="${SPR.icons[k].img.toDataURL()}" alt=""></span>${b.name}</div><div class="r">Level ${l} / ${max}</div><p>${l?'Now: '+b.desc(l)+'. ':''}${l<max?`Next: ${b.desc(l+1)}. Costs ${cost} silver.`:'Fully built.'}</p></button>`}).join('')}</div>
    <button class="btn" data-act="title">Back · Esc</button>`;
  (overlay.querySelector('.card:not([disabled])')||overlay.querySelector('.btn')).focus();
}
// Village perks at the start of a run: the Library's lesson, then the Ancestors' Altar.
let altarCards=[];
function runPerks(){if(V('library')&&!player.lesson)openLesson();else if(V('altar')&&!player.altar)openAltar();else{setState('play');prologue()}}
function openLesson(){
  state='lesson';mouse.down=false;overlay.className='';const n=V('library');
  overlay.innerHTML=`<h2>The Library</h2><p>The village scribe has copied out the deeds of older heroes for you. Study one path before you go down: +${n} to a stat of your choice.</p><div class="cards">${STATS.map((s,i)=>`<button class="card" data-lesson="${i}" style="--c:${SI[s].c}"><span class="k">${i+1}</span><div class="t">${SI[s].name}</div><p>${s==='str'?'Sword damage and health':s==='dex'?'Bow damage, attack speed and movement':s==='mag'?'Spell damage, blast size and mana':'Crits, dodge, drops and fortune'}</p><p style="color:#9df59d">${SI[s].short} ${player.stats[s]} → ${player.stats[s]+n}</p></button>`).join('')}</div>`;
  overlay.querySelector('.card').focus();
}
function takeLesson(i){if(state!=='lesson'||!STATS[i])return;const s=STATS[i];player.stats[s]+=V('library');player.lesson=true;recalc();player.hp=player.d.maxHp;player.mana=player.d.maxMana;Sfx.play('select');log(`Studied the way of ${SI[s].name.toLowerCase()} in the village library`);runPerks()}
function openAltar(){
  const pool=shuffle(relicPool()),choose=V('altar')>1;
  if(!choose){player.altar=true;const id=pool[0];if(id){grantRelic(id,false);log(`The ancestors gave you ${RELICS[id].name}`);setBanner({text:"The ancestors' gift",sub:`${RELICS[id].name}: ${RELICS[id].desc(R(id))}`,t:3,keep:true})}return setState('play')}
  altarCards=pool.slice(0,3);state='altar';mouse.down=false;overlay.className='';
  overlay.innerHTML=`<h2>The Ancestors' Altar</h2><p>You light a candle for the dead, as the village does on Dziady night. The ancestors offer you one gift to carry down.</p><div class="cards">${altarCards.map((id,i)=>{const r=RELICS[id];return`<button class="card" data-altar="${i}" style="--c:${r.c}"><span class="k">${i+1}</span><div class="t">${glyph(id)}${r.name}</div><div class="r">Relic</div><p>${r.desc(1)}</p></button>`}).join('')}</div>`;
  overlay.querySelector('.card').focus();
}
function takeAltar(i){if(state!=='altar'||!altarCards[i])return;const id=altarCards[i];player.altar=true;grantRelic(id,false);log(`The ancestors gave you ${RELICS[id].name}`);setState('play')}
function build(k){const b=BUILD[k];if(!b||state!=='village')return;const l=vil[k]||0;if(l>=b.cost.length||vil.silver<b.cost[l])return;vil.silver-=b.cost[l];vil[k]=l+1;saveVil();Sfx.play('relic');renderVillage()}
function comboList(){return`<div class="rlist">${COMBOS.map(c=>`<div><span><b style="color:${c.c}">${c.name}</b> · ${c.desc}</span></div>`).join('')}</div>`}
const fortuneLine=()=>`<p style="color:#ffd45e">Fortune: ${player.fortune} / ${player.d.fortuneMax}</p>`;
function statLine(){return`<div class="statline">${STATS.map(s=>`<span style="color:${SI[s].c}">${SI[s].name} ${player.stats[s]}</span>`).join('')}</div>`}
const iconUrls={};
const iconUrl=id=>iconUrls[id]||(iconUrls[id]=SPR.icons[id].img.toDataURL());
const glyph=id=>`<span class="glyph" style="--c:${RELICS[id].c}"><img src="${iconUrl(id)}" alt=""></span>`;
function relicRow(){const own=RELIC_IDS.filter(id=>R(id));return own.length?`<div class="rrow">${own.map(id=>`<span title="${RELICS[id].name}">${glyph(id)}</span>`).join('')}</div>`:''}
function relicList(){
  const own=RELIC_IDS.filter(id=>R(id));if(!own.length)return'';
  return`<div class="rlist">${own.map(id=>`<div>${glyph(id)}<span><b style="color:${RELICS[id].c}">${RELICS[id].name}${R(id)>1?' x'+R(id):''}</b> · ${RELICS[id].desc(R(id))}</span></div>`).join('')}</div>`;
}
function openUpgrade(){
  reseed('U'+level);const p=player,rc=p.d.rare;
  const w=s=>s==='luk'?1:1+2.5*weaponShare(['str','dex','mag'].indexOf(s));
  const pool=[...STATS],picked=[];
  while(picked.length<3){const tot=pool.reduce((a,s)=>a+w(s),0);let r=rng()*tot,i=0;for(;i<pool.length-1;i++){r-=w(pool[i]);if(r<=0)break}picked.push(pool.splice(i,1)[0])}
  cards=picked.map(stat=>{const r=rng(),tier=r<rc*.25?2:r<rc?1:0;return{stat,tier,amt:tier+1}});
  if(rng()<p.d.wild)cards[2]={wild:true,stats:shuffle([...STATS]).slice(0,2),tier:0,amt:1};
  const html=cards.map((c,i)=>{
    const after0=c.wild?{...p.stats,[c.stats[0]]:p.stats[c.stats[0]]+1,[c.stats[1]]:p.stats[c.stats[1]]+1}:{...p.stats,[c.stat]:p.stats[c.stat]+c.amt};
    const wake=FUSIONS.filter(f=>!F(f.id)&&fusOk(after0,f)).map(f=>`<div class="r" style="color:${f.c}">Awakens ${f.name}</div>`).join('');
    if(c.wild){const[a,b]=c.stats;return`<button class="card" data-card="${i}" style="--c:#e08cff"><span class="k">${i+1}</span><div class="t">Wild card</div><div class="r epic">Luck smiles on you</div>${wake}<p><b style="color:${SI[a].c}">+1 ${SI[a].name}</b> and <b style="color:${SI[b].c}">+1 ${SI[b].name}</b></p></button>`}
    const after={...p.stats,[c.stat]:p.stats[c.stat]+c.amt},d0=p.d,d1=derived(after),info=SI[c.stat];
    const rows=PREVIEW[c.stat].map(([lab,k,u])=>`<li><span>${lab}</span><b>${fmt(d0[k],u)} → ${fmt(d1[k],u)}</b></li>`).join('');
    return`<button class="card" data-card="${i}" style="--c:${info.c}"><span class="k">${i+1}</span><div class="t">+${c.amt} ${info.name}</div><div class="r ${['','rare','epic'][c.tier]}">${['Common','Rare','Epic'][c.tier]}</div>${wake}<ul>${rows}</ul></button>`;
  }).join('');
  state='upgrade';mouse.down=false;overlay.className='';
  overlay.innerHTML=`<h2>${bonusPick?'Bonus pick':`Level ${level} cleared`}</h2><p>${bonusPick?'You survived the curse. Choose one more upgrade.':'Choose your upgrade. You also recover 25% HP and all mana.'} Stats you use the most turn up more often.</p>${statLine()}<div class="cards">${html}</div><div class="fort">${fortuneLine()}<button class="btn alt" data-act="reroll-upgrade" ${p.fortune<1?'disabled':''}>Reroll (1 fortune) · R</button></div>`;
  overlay.querySelector('.card').focus();
}
function choose(i){
  if(state!=='upgrade'||!cards[i])return;const c=cards[i];
  if(c.wild)c.stats.forEach(s=>player.stats[s]++);else player.stats[c.stat]+=c.amt;recalc();Sfx.play('select');
  player.hp=Math.min(player.d.maxHp,player.hp+player.d.maxHp*.25);player.mana=player.d.maxMana;
  if(player.extraPick>0){player.extraPick--;bonusPick=true;openUpgrade();return}
  bonusPick=false;
  if(level%3===0||level%5===0)openRelic();else nextLevel();
}
function nextLevel(){if(gambling)return;level++;saveRun();startLevel();setState('play')}
function relicPool(){return RELIC_IDS.filter(id=>!RELICS[id].boss&&R(id)<RELICS[id].max&&!(id==='phoenix'&&player.usedPhoenix))}
function openRelic(){
  reseed('R'+level);const pool=shuffle(relicPool()).slice(0,3);if(!pool.length)return nextLevel();
  relicCards=pool;state='relic';mouse.down=false;overlay.className='';
  const odds=Math.round(gambleOdds()*100);
  overlay.innerHTML=`<h2>A relic chamber</h2><p>Take one relic. Relics give special effects for the rest of the run.</p>${relicRow()}<div class="cards">${pool.map((id,i)=>{const r=RELICS[id],n=R(id);
    return`<button class="card" data-relic="${i}" style="--c:${r.c}"><span class="k">${i+1}</span><div class="t">${glyph(id)}${r.name}</div><div class="r">${n?`Owned x${n}, upgrade to x${n+1}`:'Relic'}</div><p>${r.desc(n+1)}</p></button>`}).join('')}</div>
    <div class="fort">${fortuneLine()}<button class="btn alt" data-act="reroll-relic" ${player.fortune<1?'disabled':''}>Reroll (1 fortune) · R</button><button class="btn alt" data-act="gamble" ${player.fortune<2||relicPool().length<2?'disabled':''}>Gamble (2 fortune) · G</button></div>
    <p>Gamble: ${odds}% chance to win two random relics. Otherwise a mimic ambushes you in the next room (it drops a relic when slain).</p>`;
  overlay.querySelector('.card').focus();
}
function openShop(){const m=merchant;if(!m||state!=='play')return;if(!m.stock){reseed('S'+level);m.stock=shuffle(relicPool()).slice(0,3)}state='shop';mouse.down=false;overlay.className='';Sfx.play('shop');renderShop()}
function renderShop(){
  const p=player,m=merchant,cost=Math.round(p.d.maxHp*.15),poor=p.hpMult<.45;
  const cardsH=m.stock.map((id,i)=>{const r=RELICS[id],n=R(id),sold=m.sold.has(i)||n>=r.max;
    return`<button class="card" data-buy="${i}" style="--c:${r.c}" ${sold||poor?'disabled':''}><span class="k">${i+1}</span><div class="t">${glyph(id)}${r.name}</div><div class="r" style="color:#ff6b5e">${sold?'Sold':`Costs ${cost} max HP`}</div><p>${r.desc(n+1)}</p></button>`}).join('');
  overlay.innerHTML=`<h2>Dziad the wanderer</h2><p>"Relics for a piece of your life, traveller. Each one costs 15% of your max HP for the rest of the run."</p>${relicRow()}<div class="cards">${cardsH||'<p>"I have nothing left for you."</p>'}</div><p>Your max HP: ${p.d.maxHp}${poor?' · Dziad will take no more from you':''}</p><button class="btn" data-act="leave">Leave · Esc</button>`;
  (overlay.querySelector('.card:not([disabled])')||overlay.querySelector('.btn')).focus();
}
function buy(i){
  const m=merchant;if(state!=='shop'||!m||!m.stock[i]||m.sold.has(i)||player.hpMult<.45)return;const id=m.stock[i];if(R(id)>=RELICS[id].max)return;
  player.hpMult*=.85;m.sold.add(i);grantRelic(id,false);Sfx.play('shop');log(`Traded part of your life to Dziad for ${RELICS[id].name}`);renderShop();
}
function openDoors(){
  if(player.noonCurse)offer.cursed=null;
  doors=[{x:offer.cursed?W/2-80:W/2,curse:null}];if(offer.cursed)doors.push({x:W/2+80,curse:offer.cursed});
  Sfx.play('door');addText(W/2,WALL+70,offer.cursed?'Two doors open':'A door opens','#ffb347',14);
}
function enterDoor(dr){
  if(state!=='play')return;pendingCurse=dr.curse||player.noonCurse;player.noonCurse=null;doors=null;
  if(dr.curse){log(`Chose the cursed door (${CURSES[dr.curse].name})`);Sfx.play('curse')}else Sfx.play('door');
  openUpgrade();
}
function bossRelicFor(type){const pref=BOSS_RELIC[type];if(pref&&!R(pref))return pref;const left=RELIC_IDS.filter(id=>RELICS[id].boss&&!R(id));return left.length?left[randi(0,left.length-1)]:null}
function offerBossRelic(id){
  bossOffer=id;state='bossrelic';mouse.down=false;overlay.className='';const r=RELICS[id];Sfx.play('relic');
  overlay.innerHTML=`<h2>A boss relic</h2><p>Boss relics are powerful, but each one has a price.</p><div class="cards"><button class="card" data-act="take-boss" style="--c:${r.c};width:320px"><div class="t">${glyph(id)}${r.name}</div><div class="r" style="color:#ff8a7a">Boss relic</div><p>${r.desc()}</p></button></div><div class="fort"><button class="btn" data-act="take-boss">Take it · 1</button><button class="btn alt" data-act="leave-boss">Leave it · 2</button></div>`;
  overlay.querySelector('.btn').focus();
}
function takeBoss(yes){if(state!=='bossrelic')return;const id=bossOffer;bossOffer=null;setState('play');if(yes&&id){grantRelic(id,true);log(`Claimed ${RELICS[id].name}`)}}
function reroll(kind){
  if(player.fortune<1||gambling)return;player.fortune--;Sfx.play('coin');
  if(kind==='upgrade'&&state==='upgrade')openUpgrade();else if(kind==='relic'&&state==='relic')openRelic();
}
const gambleOdds=()=>Math.min(.85,.4+player.stats.luk*.03);
const REEL_ICONS=()=>[SPR.icons.clover.img.toDataURL(),SPR.coin.img.toDataURL(),SPR.skull.img.toDataURL()];
function gamble(){
  if(state!=='relic'||gambling||player.fortune<2||relicPool().length<2)return;
  player.fortune-=2;gambling=true;const icons=REEL_ICONS(),win=Math.random()<gambleOdds();
  overlay.innerHTML=`<h2>The wheel of fate</h2><div class="reels"><span><img alt=""></span><span><img alt=""></span><span><img alt=""></span></div><p id="gres">&nbsp;</p>`;
  const imgs=[...overlay.querySelectorAll('.reels img')];let n=0;
  const spin=setInterval(()=>{n++;imgs.forEach((im,i)=>{if(n<10+i*4)im.src=icons[randi(0,2)]});Sfx.play('reel');
    if(n>=18){clearInterval(spin);
      const final=win?[0,0,0]:shuffle([2,randi(0,1),randi(0,2)]);imgs.forEach((im,i)=>im.src=icons[final[i]]);gambling=false;state='gambled';relicCards=[];
      log(win?'Won two relics on the wheel of fate':'Lost on the wheel of fate, and a mimic followed');
      if(win){const got=shuffle(relicPool()).slice(0,2);got.forEach(id=>grantRelic(id,false));Sfx.play('win');
        overlay.innerHTML+=`<p style="color:#ffd45e">Fortune smiles! You win two relics.</p><div class="rrow">${got.map(glyph).join('')}</div><p>${got.map(id=>RELICS[id].name).join(' and ')}</p><button class="btn" data-act="next">Continue</button>`}
      else{player.mimicDebt=true;Sfx.play('lose');
        overlay.innerHTML+=`<p style="color:#ff6b5e">The chest bares its teeth… A mimic will hunt you in the next room. Slay it to claim its relic.</p><button class="btn" data-act="next">Continue</button>`}
      const nb=overlay.querySelector('[data-act=next]');if(nb)nb.focus()}},70);
}
function chooseRelic(i){if(state!=='relic'||!relicCards[i])return;grantRelic(relicCards[i],false);nextLevel()}
function grantRelic(id,announce=true){
  player.relics[id]=R(id)+1;if(id==='clover')player.stats.luk+=2;recalc();Sfx.play('relic');
  if(announce){banner={text:RELICS[id].name,sub:RELICS[id].desc(R(id)),t:2.4};burst(player.x,player.y,RELICS[id].c,30,220,4)}
}
