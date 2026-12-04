// Collision and enemy AI, including every boss.
'use strict';
// ---------- update ----------
function resolve(o){
  for(const r of obstacles){const cx=clamp(o.x,r.x,r.x+r.w),cy=clamp(o.y,r.y,r.y+r.h),dx=o.x-cx,dy=o.y-cy,d2=dx*dx+dy*dy;
    if(d2>=o.r*o.r)continue;
    if(d2===0){const l=o.x-r.x,rr=r.x+r.w-o.x,t=o.y-r.y,b=r.y+r.h-o.y,m=Math.min(l,rr,t,b);
      if(m===l)o.x=r.x-o.r;else if(m===rr)o.x=r.x+r.w+o.r;else if(m===t)o.y=r.y-o.r;else o.y=r.y+r.h+o.r}
    else{const d=Math.sqrt(d2);o.x=cx+dx/d*o.r;o.y=cy+dy/d*o.r}}
  o.x=clamp(o.x,WALL+o.r,W-WALL-o.r);o.y=clamp(o.y,WALL+o.r,H-WALL-o.r);
}
function updateEnemy(e,dt){
  if(curse==='frenzy')dt*=1.35;
  e.reactCd-=dt;e.shockT-=dt;e.flash-=dt;e.hitCd-=dt;e.losT-=dt;e.slowT-=dt;e.pinT-=dt;if(e.arrowT>0){e.arrowT-=dt;if(e.arrowT<=0)e.arrows=0}
  if(e.burnT>0){e.burnT-=dt;e.burnTick-=dt;if(e.burnTick<=0){e.burnTick=.5;burnTick(e,e.burnDps*.5);if(e.dead)return}}
  if(e.losT<=0){e.los=los(e.x,e.y,player.x,player.y);e.losT=rand(.15,.25)}
  const dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy)||1;e.face=Math.atan2(dy,dx);
  const slow=e.pinT>0?0:e.slowT>0?.6:1;
  let vx=0,vy=0,spd=e.speed*slow;
  const chase=()=>{if(e.los){vx=dx/d;vy=dy/d}else{const f=flowDir(e);vx=f.x;vy=f.y}};
  if(e.type==='archer'){
    if(!e.los||d>290)chase();else if(d<170){vx=-dx/d;vy=-dy/d}else{vx=-dy/d*e.strafe*.6;vy=dx/d*e.strafe*.6;if(Math.random()<dt*.4)e.strafe*=-1}
    e.fireCd-=dt*slow;if(e.fireCd<=0&&e.los&&d<360){enemyShot(e,e.face,270,e.dmg,'#ff4a5a');e.fireCd=rand(1.5,2.2);Sfx.play('eshot')}
  }else if(e.type==='boss'){
    e.timer-=dt;
    if(e.phase==='chase'){chase();if(e.timer<=0){e.phase='windup';e.timer=.7;e.dir={x:dx/d,y:dy/d};Sfx.play('windup')}}
    else if(e.phase==='windup'){spd=0;if(e.timer<=0){e.phase='charge';e.timer=.6}}
    else if(e.phase==='charge'){vx=e.dir.x;vy=e.dir.y;spd=500*slow;burst(e.x,e.y,'#9dff6a',1,60,3);
      if(e.timer<=0||e.x<=WALL+e.r+1||e.x>=W-WALL-e.r-1||e.y<=WALL+e.r+1||e.y>=H-WALL-e.r-1){
        e.phase='chase';e.timer=rand(2,3);e.cycle++;shake=Math.max(shake,6);Sfx.play('burst');
        const n=12+Math.min(12,level),off=Math.random()*TAU;for(let i=0;i<n;i++)enemyShot(e,off+i*TAU/n,220,e.dmg*.5,'#9dff6a');
        if(e.cycle%2===0)for(let i=0;i<2+Math.floor(level/5);i++){const p=freePoint(120);pending.push({x:p.x,y:p.y,type:'swarm',t:.9,max:.9})}
      }}
  }else if(e.type==='giant'){
    e.timer-=dt;
    if(e.phase==='chase'){chase();if(e.timer<=0){e.phase='windup';e.timer=.8;Sfx.play('windup')}}
    else{spd=0;if(e.timer<=0){e.phase='chase';e.timer=rand(2.2,3.2);e.cycle++;shake=Math.max(shake,10);Sfx.play('burst');
      ring(e.x,e.y+e.r*.6,120,['255,230,190','200,168,120','120,90,60']);if(d<120+player.r)damagePlayer(e.dmg*.8,'giant');
      const n=14+Math.min(10,Math.floor(level/2)),off=rng()*TAU;for(let i=0;i<n;i++)enemyShot(e,off+i*TAU/n,190,e.dmg*.45,'#c8a878');
      if(e.cycle%2===0)for(let i=-1;i<=1;i++)enemyShot(e,e.face+i*.25,250,e.dmg*.8,'#8a8f7a',11)}}
  }else if(e.type==='rusalka'){
    e.timer-=dt;e.blinkCd-=dt;
    if(e.phase==='chase'){
      if(d>260||!e.los)chase();else if(d<160){vx=-dx/d;vy=-dy/d}else{vx=-dy/d*e.strafe;vy=dx/d*e.strafe;if(rng()<dt*.6)e.strafe*=-1}
      if(d<95&&e.blinkCd<=0){blink(e,240);e.blinkCd=2.4}
      e.fireCd-=dt*slow;if(e.fireCd<=0&&e.los){for(let i=-2;i<=2;i++)enemyShot(e,e.face+i*.18,280,e.dmg*.55,'#6fd0e0');e.fireCd=rand(1.3,1.9);Sfx.play('eshot')}
      if(e.timer<=0){e.phase='windup';e.timer=.4;e.dir={x:dx/d,y:dy/d};Sfx.play('windup')}}
    else if(e.phase==='windup'){spd=0;if(e.timer<=0){e.phase='charge';e.timer=.4}}
    else{vx=e.dir.x;vy=e.dir.y;spd=620*slow;burst(e.x,e.y,'#6fd0e0',1,60,3);
      if(e.timer<=0||e.x<=WALL+e.r+1||e.x>=W-WALL-e.r-1||e.y<=WALL+e.r+1||e.y>=H-WALL-e.r-1){e.phase='chase';e.timer=rand(2.5,3.5);Sfx.play('wave');for(let i=-3;i<=3;i++)enemyShot(e,e.face+i*.3,240,e.dmg*.5,'#6fd0e0')}}
  }else if(e.type==='koschei'){
    e.timer-=dt;e.shieldT-=dt;e.spiralT+=dt;
    if(d>320||!e.los)chase();else if(d<200){vx=-dx/d;vy=-dy/d}else{vx=-dy/d*e.strafe*.5;vy=dx/d*e.strafe*.5}
    if(e.shieldT>0)spd*=.4;
    e.fireCd-=dt;if(e.fireCd<=0){e.fireCd=.2;if(e.spiralT%4<2.2){e.spiralA+=.5;for(let k=0;k<2;k++)enemyShot(e,e.spiralA+k*Math.PI,200,e.dmg*.4,'#cfe8a0');Sfx.play('eshot')}}
    if(e.timer<=0){e.shieldT=2.6;e.timer=rand(5.5,7);e.cycle++;Sfx.play('block');addText(e.x,e.y-e.r-24,'WARDED','#d2aaff',15);
      if(enemies.length<8)for(let i=0;i<2;i++){const pt=freePoint(150);pending.push({x:pt.x,y:pt.y,type:'archer',t:.9,max:.9})}}
  }else if(e.type==='licho'){
    e.timer-=dt;
    if(e.phase==='slam'){spd=0;if(e.timer<=0){e.phase='chase';shake=Math.max(shake,9);Sfx.play('burst');ring(e.x,e.y,90,['240,200,255','200,120,255','120,60,180']);
      if(d<90+player.r)damagePlayer(e.dmg,'licho');for(let i=0;i<12;i++)enemyShot(e,i*TAU/12,210,e.dmg*.5,'#e0a0ff')}}
    else{
      if(d>220||!e.los)chase();else{vx=-dy/d*e.strafe*.7;vy=dx/d*e.strafe*.7;if(rng()<dt*.5)e.strafe*=-1}
      if(e.timer<=0){const roll=randi(1,6);e.timer=rand(2,2.8);addText(e.x,e.y-e.r-34,'ROLLS '+roll,'#e0a0ff',18);Sfx.play('reel');
        if(roll===1){blink(e,70);e.phase='slam';e.timer=.6}
        else if(roll===2){const off=rng()*TAU;for(let i=0;i<16;i++)enemyShot(e,off+i*TAU/16,200,e.dmg*.5,'#e0a0ff')}
        else if(roll===3){for(let i=0;i<4;i++){const pt=freePoint(120);pending.push({x:pt.x,y:pt.y,type:'swarm',t:.9,max:.9})}}
        else if(roll===4){const h=Math.round(e.maxHp*.08);e.hp=Math.min(e.maxHp,e.hp+h);addText(e.x,e.y-e.r-14,'+'+h,'#6be07a',16)}
        else if(roll===5){for(let i=-4;i<=4;i++)enemyShot(e,e.face+i*.14,260,e.dmg*.5,'#e0a0ff')}
        else if(rng()<.5){player.jinxT=5;addText(player.x,player.y-36,'JINXED','#e0a0ff',16);Sfx.play('lose')}
        else{pickups.push({x:e.x,y:e.y,type:'coin',t:15});addText(e.x,e.y-e.r-14,'fumbles a coin','#ffd45e',13)}}}
  }else if(e.type==='ghost'){
    e.timer-=dt;
    if(e.gw===0){
      if(e.phase==='lunge'){vx=e.dir.x;vy=e.dir.y;spd=430*slow;if(rng()<.6)particles.push({x:e.x,y:e.y,vx:0,vy:0,life:.3,max:.3,c:'#bfe6ff',size:8});if(e.timer<=0){e.phase='chase';e.timer=rand(1.3,2)}}
      else{chase();if(e.los&&d<170&&e.timer<=0){e.phase='lunge';e.timer=.35;e.dir={x:dx/d,y:dy/d};Sfx.play('swing')}}}
    else{
      if(!e.los||d>300)chase();else if(d<180){vx=-dx/d;vy=-dy/d}else{vx=-dy/d*e.strafe*.6;vy=dx/d*e.strafe*.6;if(rng()<dt*.5)e.strafe*=-1}
      e.fireCd-=dt*slow;if(e.fireCd<=0&&e.los){
        if(e.gw===1){enemyShot(e,e.face,380,e.dmg*.8,'#bfe6ff');e.fireCd=rand(.8,1.1);Sfx.play('bow')}
        else{for(let i=-2;i<=2;i++)enemyShot(e,e.face+i*.2,230,e.dmg*.6,'#9fb4ff');e.fireCd=rand(1.6,2);Sfx.play('cast')}}}
  }else if(e.type==='hare'||e.type==='duck'||e.type==='kiki'){
    e.escT-=dt;e.timer-=dt;
    if(e.timer<=0){e.timer=rand(.35,.8);const a=Math.atan2(-dy,-dx)+rand(-1.2,1.2);e.dir={x:Math.cos(a),y:Math.sin(a)}}
    vx=e.dir.x;vy=e.dir.y;if(d>360)spd*=.45;
    if(rng()<dt*6)particles.push({x:e.x,y:e.y+8,vx:0,vy:0,life:.3,max:.3,c:e.type==='duck'?'#d8f0d0':e.type==='kiki'?'#7a9a6a':'#c8a878',size:4});
    if(e.escT<=0){e.dead=true;burst(e.x,e.y,e.c,20,200,3);addText(e.x,e.y-20,'Escaped!',e.c,15);if(e.type==='kiki')kikiEscaped();else banner={text:'It escaped',sub:'It will turn up again deeper in the cellar',t:2};Sfx.play('lose');return}
  }else if(e.type==='kchest'){spd=0
  }else if(e.type==='mimic'){chase();if(e.los&&d<200)spd*=1.6}
  else chase();
  const bx=e.x,by=e.y;
  e.x+=vx*spd*dt+e.kvx*dt;e.y+=vy*spd*dt+e.kvy*dt;const decay=Math.max(0,1-dt*8);e.kvx*=decay;e.kvy*=decay;
  if(e.type==='duck'){e.x=clamp(e.x,WALL+e.r,W-WALL-e.r);e.y=clamp(e.y,WALL+e.r,H-WALL-e.r)}else resolve(e);
  if((e.type==='boss'||e.type==='rusalka')&&e.phase==='charge'&&Math.hypot(e.x-bx,e.y-by)<spd*dt*.3)e.timer=0;
  if(e.dmg>0&&e.hitCd<=0&&Math.hypot(player.x-e.x,player.y-e.y)<e.r+player.r){damagePlayer(e.dmg,e.type);e.hitCd=.8}
}
