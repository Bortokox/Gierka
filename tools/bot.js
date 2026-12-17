// Headless balance bot: plays full runs by driving keys/mouse and auto-picking upgrades.
window.BOT={build:'str',stuck:0,lx:0,ly:0,strafe:1,st:0};
function botMenus(){
  const b=BOT;
  if(state==='upgrade'){let best=b.build==='mag'?cards.findIndex(c=>c.spell!=null):-1;cards.forEach((c,i)=>{if(best<0&&!c.wild&&c.stat===b.build)best=i});if(best<0)best=cards.findIndex(c=>c.wild);if(best<0)best=0;choose(best);return true}
  if(state==='relic'){const W=b.build==='dex'||b.build==='luk'?1:b.build==='mag'?2:0,i=relicCards.findIndex(id=>RELIC_W[id]==null||RELIC_W[id]===W);chooseRelic(Math.max(0,i));return true}
  if(state==='bossrelic'){takeBoss(b.build!=='dex');return true}
  if(state==='talk'){const i=talkOpts.findIndex(o=>!o.disabled&&!o.esc);if(i>=0&&npc&&['gods','dom','bard','fate'].includes(npc.kind))talkChoice(i);else talkEsc();if(state==='talk')talkChoice(0);return true}
  if(state==='shop'){setState('play');merchant=null;return true}
  if(state==='lesson'||state==='altar'){setState('play');return true}
  if(state==='won'){setState('play');return true}
  return false;
}
function botControl(){
  const p=player,b=BOT;for(const k of['KeyW','KeyA','KeyS','KeyD'])keys[k]=false;mouse.down=false;
  if(npc&&!npc.done&&cleared){p.x=npc.x+10;p.y=npc.y;p.inv=1;talkNpc();return}
  if(doors){enterDoor(doors[0]);return}
  if(cleared){return}
  let t=null,bd=1e9;for(const e of enemies){if(e.dead)continue;const d=Math.hypot(e.x-p.x,e.y-p.y)-(e.type==='cage'?400:0)-(e.type==='kiki'?300:0);if(d<bd){bd=d;t=e}}
  const w=b.build==='dex'?1:b.build==='mag'&&p.mana>=MANA_COST?2:b.build==='luk'?1:0;// combos: after a hit with the main weapon, switch to the next one for its combo strike, then back
  const n=nextW(w),armed=p.combo===p.weapon&&p.comboT>0;
  if(armed&&p.weapon!==w){}
  else if(!solo()&&p.weapon===w&&p.comboWin>0&&p.lastHitW===w&&n!==w&&n!==p.stolen&&(n!==2||p.mana>=MANA_COST)&&(n!==0||bd<100)&&(w!==1||n!==2||(t&&t.arrows>=3)))setWeapon(n);
  else if(p.weapon!==w&&w!==p.stolen&&canUse(w))setWeapon(w);
  let mx=0,my=0;
  if(t){const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy)||1;mouse.x=t.x;mouse.y=t.y;
    const L=los(p.x,p.y,t.x,t.y);
    if(isMelee(p.weapon)){const reach=p.weapon===4?110:p.weapon===3?70:60;if(d>t.r+reach*.6){mx=dx/d;my=dy/d}else{mx=-dy/d*b.strafe*.6;my=dx/d*b.strafe*.6}mouse.down=d<t.r+reach+16}
    else{const want=p.weapon===2?200:240;if(!L||d>want+60){mx=dx/d;my=dy/d}else if(d<want-60){mx=-dx/d;my=-dy/d}else{mx=-dy/d*b.strafe;my=dx/d*b.strafe}mouse.down=L&&d<420;if(p.weapon===2){mouse.x=t.x;mouse.y=t.y}}
    // keep away from the crowd when ranged
    if(!isMelee(p.weapon))for(const e of enemies){const ex=p.x-e.x,ey=p.y-e.y,ed=Math.hypot(ex,ey)||1;if(ed<90){mx+=ex/ed*.8;my+=ey/ed*.8}}
  }
  if(t)botCast(p,t,bd);
  // step out of a deadly boss zone, and dash at the last moment if still inside
  for(const z of dangers){if(z.struck||z.delay>0||!inDanger(z,p.x,p.y,p.r))continue;let ex,ey;
    if(z.kind==='circle'){ex=p.x-z.x;ey=p.y-z.y}
    else if(z.kind==='lane'){const s=Math.sin(z.a),c=Math.cos(z.a),side=-(p.x-z.x)*s+(p.y-z.y)*c>=0?1:-1;ex=-s*side;ey=c*side}
    else{const s=z.spots.reduce((a,b)=>Math.hypot(b.x-p.x,b.y-p.y)<Math.hypot(a.x-p.x,a.y-p.y)?b:a);ex=s.x-p.x;ey=s.y-p.y}
    const l=Math.hypot(ex,ey)||1;mx=ex/l*2;my=ey/l*2;
    if(z.t<.25&&p.dashCd<=0){keys.KeyD=ex>0;keys.KeyA=ex<0;keys.KeyS=ey>0;keys.KeyW=ey<0;dash()}break}
  // dodge shots
  if(p.dashCd<=0){for(const q of projs){if(q.owner!=='e')continue;const rx=p.x-q.x,ry=p.y-q.y,rd=Math.hypot(rx,ry);if(rd<70&&(rx*q.vx+ry*q.vy)>0){const s=Math.hypot(q.vx,q.vy)||1;keys.KeyD=-q.vy/s>0;keys.KeyA=-q.vy/s<0;keys.KeyS=q.vx/s>0;keys.KeyW=q.vx/s<0;dash();break}}
    for(const e of enemies)if(isBoss(e)&&e.phase==='windup'&&Math.hypot(e.x-p.x,e.y-p.y)<260&&p.dashCd<=0){keys.KeyD=-(e.y-p.y)>0;keys.KeyA=!keys.KeyD;dash()}}
  // unstick
  if(Math.hypot(p.x-b.lx,p.y-b.ly)<.5&&(mx||my)){b.stuck++;if(b.stuck>20){b.strafe*=-1;b.stuck=0;mx=-my;my=mx}}else b.stuck=0;b.lx=p.x;b.ly=p.y;
  const T=.25;keys.KeyD=keys.KeyD||mx>T;keys.KeyA=keys.KeyA||mx<-T;keys.KeyS=keys.KeyS||my>T;keys.KeyW=keys.KeyW||my<-T;
  if(Math.random()<.004)b.strafe*=-1;
}
// A class casts a spell when it would do some good: buffs near enemies, area spells into a crowd, escapes when cornered.
function botCast(p,t,bd){
  const ks=spellsOf();if(!ks||!p.scd)return;
  const near=r=>enemies.filter(e=>!e.dead&&e.type!=='cage'&&Math.hypot(e.x-p.x,e.y-p.y)<r+e.r).length,boss=enemies.some(e=>isBoss(e)&&Math.hypot(e.x-p.x,e.y-p.y)<260),L=los(p.x,p.y,t.x,t.y);
  const shots=projs.filter(q=>q.owner==='e'&&Math.hypot(q.x-p.x,q.y-p.y)<200).length,low=p.hp<p.d.maxHp*.4;
  const want={flame:bd<200,hawk:bd<400,rage:bd<200,charge:L&&bd<220,ward:near(150)>=2||boss||low,frost:L&&bd<420,wisp:bd<380,
    whirl:near(118)>=2||(near(118)>=1&&boss),slam:near(170)>=3||boss&&bd<170,thrust:L&&bd<340,vault:near(60)>=2||low&&bd<120,wall:near(130)>=3||shots>=4||boss&&bd<150};
  for(let i=0;i<3;i++){const id=ks[i],s=SPELLS[id];if(spellOpen(i)&&p.scd[i]<=0&&p.mana>=s.mana&&want[id]){mouse.x=t.x;mouse.y=t.y;p.aim=Math.atan2(t.y-p.y,t.x-p.x);castSpell(i);return}}
}
// Plays one run to death, the gate or maxLevel. Returns per-level stats.
window.botRun=function(build,diffK,maxLevel=30){
  localStorage.setItem('gierka_prologue','1');localStorage.setItem('gierka_tutorial','1');diff=diffK;BOT.build=build;newGame(false);setState('play');
  const out=[];let lv=level,t=0,hp0=player.hp/player.d.maxHp,dmgTaken=0,lastHp=player.hp,maxHp=player.d.maxHp;
  for(let i=0;i<60*60*90&&level<=maxLevel;i++){
    if(botMenus())continue;
    if(state==='dead'){out.push({lv,t:Math.round(t),lost:+(dmgTaken/maxHp).toFixed(2),died:true});break}
    if(state!=='play'){setState('play');continue}
    if(level!==lv){out.push({lv,t:Math.round(t),lost:+(dmgTaken/maxHp).toFixed(2)});lv=level;t=0;dmgTaken=0;maxHp=player.d.maxHp;lastHp=player.hp}
    botControl();update(1/60);updateFx(1/60);t+=1/60;
    if(player.hp<lastHp)dmgTaken+=lastHp-player.hp;lastHp=player.hp;
    if(t>240){out.push({lv,t:240,stuck:true,en:enemies.map(e=>e.type).join(',')});break}
  }
  for(const k in keys)keys[k]=false;mouse.down=false;
  return{build,diff:diffK,reached:level,out,stats:{...player.stats},relics:Object.keys(player.relics).filter(k=>player.relics[k])};
};
