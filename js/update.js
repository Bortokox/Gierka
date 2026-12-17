// The per-frame game update.
'use strict';
function update(dt){
  const p=player,d=p.d;practiceTick();recTick(dt);touchTick();tutTick(dt);dangerTick(dt);bossTick();achTick(dt);
  let[mx,my]=moveAxis();
  const ml=Math.hypot(mx,my)||1;p.moving=!!(mx||my);
  if(p.dashT>0){p.dashT-=dt;p.x+=p.dashX*900*dt;p.y+=p.dashY*900*dt;particles.push({x:p.x,y:p.y,vx:0,vy:0,life:.25,max:.25,c:p.stats.str>=p.stats.dex?'#ffb0a0':'#c8f7ff',size:8});
    if(secret&&secret.kind==='str'&&!secret.open&&!p.dashHit.has(secret)&&Math.hypot(secret.x-p.x,secret.y-p.y)<p.r+30){p.dashHit.add(secret);trySecret()}
    for(const e of enemies)if(!e.dead&&!p.dashHit.has(e)&&Math.hypot(e.x-p.x,e.y-p.y)<e.r+p.r+6){p.dashHit.add(e);hit(e,(p.stats.str*3+5)*(F('brawler')?2:1),p.dashX*380,p.dashY*380);Sfx.play('bash')}}
  else{const sp=d.speed*(p.chillT>0?.6:1)*wade(p);p.stepT=(p.stepT||0)-dt;if(p.moving&&p.stepT<=0){p.stepT=.17;particles.push({x:p.x+rand(-5,5),y:p.y+13,vx:rand(-12,12),vy:-14,life:.35,max:.35,c:'#8a8296',size:3})}p.x+=mx/ml*sp*dt;p.y+=my/ml*sp*dt;if(p.chillT>0&&Math.random()<.3)particles.push({x:p.x+rand(-10,10),y:p.y+rand(-12,8),vx:0,vy:20,life:.4,max:.4,c:'#c8f7ff',size:3})}
  resolve(p);
  p.aim=Math.atan2(mouse.y-p.y,mouse.x-p.x);p.cd-=dt;p.inv-=dt;p.swing-=dt;p.dashCd-=dt;p.shieldCd-=dt;p.comboWin-=dt;p.comboT-=dt;p.jinxT-=dt;p.chillT-=dt;
  if(secret){secret.hintT-=dt;if(secret.open)secret.fade-=dt*1.6;else if(secret.kind==='luk'&&Math.hypot(p.x-secret.x,p.y-secret.y)<34)trySecret()}if(p.combo>=0&&p.comboT<=0)p.combo=-1;p.mana=Math.min(d.maxMana,p.mana+d.manaRegen*dt);
  spellTick(dt);
  if(mouse.down&&p.cd<=0&&!cleared)attack();
  for(const h of hazards){h.t-=dt;h.tick-=dt;if(h.tick<=0){h.tick=.4;for(const e of enemies)if(!e.dead&&Math.hypot(e.x-h.x,e.y-h.y)<h.r+e.r)burnTick(e,(h.poison?4+level*.6:3)+p.stats.mag*1.5,h.poison?'#9dff6a':null)}}
  hazards=hazards.filter(h=>h.t>0);
  for(const x of delayed){x.t-=dt;if(x.t<=0)explode(x.x,x.y,x.mult||.6,true)}delayed=delayed.filter(x=>x.t>0);
  for(const b of blasts){b.t-=dt;if(b.t<=0){ring(b.x,b.y,70,['255,220,200','255,90,70','200,40,40']);burst(b.x,b.y,'#ff5a5a',20,220,4);Sfx.last.boom=0;Sfx.play('boom');shake=Math.max(shake,5);
    if(Math.hypot(p.x-b.x,p.y-b.y)<70+p.r)damagePlayer(8+level*1.5,tr('a volatile corpse','wybuchowe zwłoki'))}}blasts=blasts.filter(b=>b.t>0);

  flowTimer-=dt;if(flowTimer<=0){updateFlow();flowTimer=.2}
  spawnTimer-=dt;
  const maxAlive=Math.floor((5+level*1.2)*(1+(D().wave||0)*Math.max(0,level-8)));
  if(spawnQueue.length&&spawnTimer<=0&&!tutHold()&&enemies.length+pending.length<maxAlive){
    const type=spawnQueue.shift(),pt=freePoint(260);pending.push({x:pt.x,y:pt.y,type,t:.9,max:.9});spawnTimer=type==='swarm'?.12:.55;Sfx.play('spawn')}
  for(const s of pending){s.t-=dt;if(s.t<=0){enemies.push(maybeElite(makeEnemy(s.type,s.x,s.y)));{const ne=enemies[enemies.length-1];seasonSpawn(ne);bossIntro(ne)}burst(s.x,s.y,'#b9a6ff',12,120,3)}}
  pending=pending.filter(s=>s.t>0);

  for(const e of enemies)if(!e.dead){updateEnemy(e,dt);if(isBoss(e)&&!e.dead)deadlyTick(e,dt)}
  updateDangers(dt);
  updateTraps(dt);updateRealm(dt);updateEffigy();updateElites(dt);
  for(let i=0;i<enemies.length;i++)for(let j=i+1;j<enemies.length;j++){
    const a=enemies[i],b=enemies[j],dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy)||.01,ov=a.r+b.r-dist;
    if(ov>0){const ma=a.r*a.r,mb=b.r*b.r,t=ma+mb,nx=dx/dist,ny=dy/dist;a.x-=nx*ov*mb/t;a.y-=ny*ov*mb/t;b.x+=nx*ov*ma/t;b.y+=ny*ov*ma/t}}

  for(const q of projs){
    if(q.dead)continue;q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;
    if(q.type==='soul')steerSoul(q,dt);
    if(q.type==='orb'){q.trav+=Math.hypot(q.vx,q.vy)*dt;if(Math.random()<.8)particles.push({x:q.x,y:q.y,vx:rand(-20,20),vy:rand(-20,20),life:.3,max:.3,c:'#7d9bff',size:4})}
    const out=q.x<WALL||q.y<WALL||q.x>W-WALL||q.y>H-WALL||(q.type!=='soul'&&inObstacle(q.x,q.y));
    if(out&&q.owner==='p'&&q.type==='arrow'&&secret&&secret.kind==='dex'&&!secret.open&&Math.hypot(q.x-secret.x,q.y-secret.y)<26)trySecret();
    if(out||q.life<=0){q.dead=true;if(q.type==='orb')explode(q.x,q.y);else if(q.owner==='p'||(!lowFx&&projs.length<150))burst(q.x,q.y,q.type==='wave'?'#ff8a7a':'#aaa',3,80,2);continue}
    if(q.owner==='p'){
      for(const e of enemies){if(e.dead||(q.hitSet&&q.hitSet.has(e)))continue;
        if(Math.hypot(e.x-q.x,e.y-q.y)<e.r+q.r){
          if(e.type==='koschei'&&e.shieldT>0){q.dead=true;reflectShot(q,e);break}
          if(e.type==='giant'&&q.type==='arrow'&&rng()<.75){q.dead=true;addText(e.x,e.y-e.r-10,tr('PARRY','PAROWANIE'),'#e8dcc0',14);burst(q.x,q.y,'#e8dcc0',8,160,3);Sfx.play('parry');break}
          if(q.type==='orb'){q.dead=true;explode(q.x,q.y);break}
          const sp=Math.hypot(q.vx,q.vy);spellHitting=!!q.frost;const cr=hit(e,q.dmg,q.vx/sp*140,q.vy/sp*140,q.src);spellHitting=false;q.hitSet.add(e);
          if(q.frost&&!e.dead){e.slowT=Math.max(e.slowT,2.5);react(e)}
          if(q.arcane){q.arcane=false;miniBlast(q.x,q.y,50,player.d.spellDmg*.5,['220,240,255','127,208,255','90,150,255'])}
          if(cr&&q.type==='arrow'&&F('trick'))q.bounce++;
          if(q.type==='arrow'){Sfx.play('thunk');if(q.pin){freeze(.06);shake=Math.max(shake,3)}}if(q.type==='arrow'&&!e.dead){e.arrows=Math.min(6,e.arrows+1);e.arrowT=5;if(q.pin){e.pinT=isBoss(e)?.6:1.6;e.kvx=e.kvy=0;burst(e.x,e.y,'#ffd45e',8,120,3)}}
          if(q.bounce>0){const t=nearestEnemy(q.x,q.y,q.hitSet,260);if(t){q.bounce--;const dd=Math.hypot(t.x-q.x,t.y-q.y)||1;q.vx=(t.x-q.x)/dd*sp;q.vy=(t.y-q.y)/dd*sp;q.life=1.2;burst(q.x,q.y,'#b6f5a0',5,100,2);break}}
          if(q.pierce--<=0){q.dead=true;break}}}
      if(!q.dead&&q.type==='orb'&&q.trav>=q.maxTrav){q.dead=true;explode(q.x,q.y)}
    }else if(Math.hypot(player.x-q.x,player.y-q.y)<player.r+q.r){q.dead=true;damagePlayer(q.dmg,q.from);if(q.from==='marzanna'&&state==='play')player.chillT=Math.max(player.chillT,1)}
  }
  projs=projs.filter(q=>!q.dead);enemies=enemies.filter(e=>!e.dead);

  for(const k of pickups){k.t-=dt;const dx=p.x-k.x,dy=p.y-k.y,dist=Math.hypot(dx,dy)||1;
    if(k.type!=='fern'&&k.type!=='sheep'&&(dist<90||cleared)){const s=cleared?520:300;k.x+=dx/dist*s*dt;k.y+=dy/dist*s*dt}
    if(dist<p.r+8){k.t=-1;
      if(k.type==='coin'){if(p.fortune<p.d.fortuneMax){p.fortune++;addText(p.x,p.y-22,tr('+1 fortune','+1 fortuna'),'#ffd45e',14)}else addText(p.x,p.y-22,tr('Fortune full','Fortuna pełna'),'#ffd45e',12);Sfx.play('coin')}
      else if(k.type==='relic'){const pool=relicPool();if(k.id&&R(k.id)<RELICS[k.id].max)grantRelic(k.id);else if(pool.length)grantRelic(pool[randi(0,pool.length-1)])}
      else if(k.type==='brelic'){if(!R(k.id))offerBossRelic(k.id)}
      else if(k.type==='fern')takeFern();
      else if(k.type==='sheep')takeSheep();
      else if(k.type==='egg'){hunt=4;banner={text:tr("Koschei's needle",'Igła Koszczeja'),sub:tr('Inside the egg lies the needle that holds his death. The next boss is Koszczej, and now he can die','W jaju leży igła, w której kryje się jego śmierć. Następnym bossem jest Koszczej i teraz może umrzeć'),t:3.4,keep:true};log(tr("Found the needle of Koschei's death",'Znaleziona igła ze śmiercią Koszczeja'));Sfx.play('relic');burst(p.x,p.y,'#e8e8ff',30,220,4)}
      else if(k.type==='hp'){const h=Math.round(p.d.maxHp*.15);if(R('mortar'))p.mana=p.d.maxMana;p.hp=Math.min(p.d.maxHp,p.hp+h);addText(p.x,p.y-22,'+'+h+' HP','#6be07a',14);Sfx.play('pickup')}
      else{const m=Math.round(p.d.maxMana*.3);p.mana=Math.min(p.d.maxMana,p.mana+m);addText(p.x,p.y-22,'+'+m+tr(' mana',' many'),'#7d9bff',14);Sfx.play('pickup')}}}
  pickups=pickups.filter(k=>k.t>0);

  if(!cleared&&!spawnQueue.length&&!pending.length&&!enemies.some(blocksClear)){cleared=true;achClear();if(p.jinxT>100)p.jinxT=0;clearTimer=1.4;projs=projs.filter(q=>q.owner==='p');
    setBanner({text:tr('Room cleared','Komnata oczyszczona'),sub:p.fortune<p.d.fortuneMax?tr('+1 fortune','+1 fortuna'):'',t:1.6});p.fortune=Math.min(p.d.fortuneMax,p.fortune+1+(R('wax')?1:0));Sfx.play('clear');
    if(curse){p.extraPick++;p.fortune=Math.min(p.d.fortuneMax,p.fortune+1);setBanner({text:tr('Curse lifted','Klątwa zdjęta'),sub:tr('An extra upgrade and +1 fortune','Dodatkowe ulepszenie i +1 fortuna'),t:2});log(tr(`Survived the cursed room (${CURSES[curse].name})`,`Przetrwana przeklęta komnata (${CURSES[curse].name})`))}
    if(npc&&npc.kind==='skarb'&&!npc.done)skarbReward();
    realmClear();seasonClear();
    if(offer.merchant){let pt=freePoint(90);for(let i=0;i<20&&pt.y<WALL+150;i++)pt=freePoint(90);merchant={x:pt.x,y:pt.y,stock:null,sold:new Set()};bookSee('dziad');banner.sub=(banner.sub?banner.sub+' · ':'')+tr('Dziad the wanderer has come to trade','Dziad wędrowiec przyszedł handlować')}}
  if(cleared&&(pickups.some(k=>k.type!=='fern'&&k.type!=='sheep')||delayed.length||blasts.length))clearTimer=Math.max(clearTimer,.3);
  if(cleared&&offer.npc&&!npc){offer.npcT-=dt;if(offer.npcT<=0){const k=offer.npc;offer.npc=null;spawnNpc(k)}}
  if(cleared&&!doors&&!npcBlocksDoors()){clearTimer-=dt;if(clearTimer<=0&&state==='play')openDoors()}
  if(doors&&state==='play')for(const dr of doors)if(p.y<WALL+p.r+10&&Math.abs(p.x-dr.x)<26){enterDoor(dr);break}
}
function updateFx(dt){
  for(const f of effects)f.t-=dt;effects=effects.filter(f=>f.t>0);
  for(const q of particles){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.92;q.vy*=.92;q.life-=dt}particles=particles.filter(q=>q.life>0);const pc=lowFx?300:900;if(particles.length>pc)particles.splice(0,particles.length-pc);
  for(const t of texts){t.y-=40*dt;t.life-=dt}texts=texts.filter(t=>t.life>0);
  if(banner)banner.t-=dt;shake=Math.max(0,shake-dt*25);
}
