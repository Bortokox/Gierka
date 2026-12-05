// Floor traps: spike plates, fire vents and frost runes. They hurt the hero and enemies alike,
// so luring enemies across them is a tactic. Traps go dormant once the room is cleared.
'use strict';
const TRAPS={
  spike:{name:tr('Spike plate','Kolczasta płyta'),min:2},
  fire:{name:tr('Fire vent','Ognisty wylot'),min:3},
  rune:{name:tr('Frost rune','Runa mrozu'),min:4}
};
const SPIKE_HALF=20,FIRE_R=34,RUNE_R=22,RUNE_BLAST=86;
// The duck flies over everything; ghosts float over spikes and runes but still burn.
const flies=(e,kind)=>e.type==='duck'||e.type==='goose'||((e.type==='ghost'||e.type==='upior')&&kind!=='fire');
let traps=[];

function genTraps(){
  traps=[];if(level<2)return;
  let n=levelBoss?2:Math.min(5,1+Math.floor(level/3));if(curse==='snares')n+=3;
  const kinds=Object.keys(TRAPS).filter(k=>level>=TRAPS[k].min);
  for(let tries=0;traps.length<n&&tries<400;tries++){
    const x=Math.round(rand(WALL+50,W-WALL-50)/4)*4,y=Math.round(rand(WALL+120,H-WALL-50)/4)*4;
    if(inObstacle(x,y,42)||Math.hypot(x-W/2,y-H/2)<130)continue;
    if(secret&&secret.x!=null&&Math.hypot(x-secret.x,y-secret.y)<80)continue;
    if(traps.some(t=>Math.hypot(t.x-x,t.y-y)<110))continue;
    const kind=kinds[randi(0,kinds.length-1)];
    // a random phase so traps do not fire in step, with at least 1.5 s of grace when the room opens
    const period=kind==='spike'?rand(2.8,3.6):rand(3.8,4.8);
    traps.push({kind,x,y,period,t:rand(0,period-1.5-1.3),phase:'idle',pt:0,hitSet:new Set(),tick:0,flash:0});
  }
}

// Damage from a trap: a share of an enemy's health, much less for bosses. Kills give no weapon affinity.
function trapHurt(e,frac,c){
  if(e.dead||e.type==='kiki')return;const dmg=Math.max(1,Math.round(e.maxHp*(isBoss(e)?frac*.12:frac)));
  recDealt(e,dmg);e.hp-=dmg;e.flash=.1;e.lastSrc=-1;addText(e.x+rand(-6,6),e.y-e.r,String(dmg),c,13);burst(e.x,e.y,c,5,120,3);
  if(e.hp<=0){kill(e);if(e.dead){player.trapKills++;addText(e.x,e.y-e.r-16,tr('TRAPPED','W PUŁAPCE'),'#ffb347',13)}}
}
function trapHitsPlayer(dmg,from){const p=player,before=p.hp;damagePlayer(dmg,from);return p.hp<before}
const inSpike=(t,x,y,r)=>Math.abs(x-t.x)<SPIKE_HALF+r*.4&&Math.abs(y-t.y)<SPIKE_HALF+r*.4;

function updateTraps(dt){
  const p=player;
  for(const t of traps){
    t.flash-=dt;
    if(cleared){t.phase='idle';continue}
    if(t.kind==='rune'){
      if(t.phase==='idle'){
        const stepped=Math.hypot(p.x-t.x,p.y-t.y)<RUNE_R+p.r*.6||enemies.some(e=>!e.dead&&!flies(e,'rune')&&e.type!=='kchest'&&Math.hypot(e.x-t.x,e.y-t.y)<RUNE_R+e.r*.6);
        if(stepped){t.phase='arm';t.pt=.55;Sfx.play('rune')}
      }else if(t.phase==='arm'){t.pt-=dt;if(t.pt<=0)runeBurst(t)}
      else if(t.phase==='cool'){t.pt-=dt;if(t.pt<=0)t.phase='idle'}
      continue;
    }
    t.t+=dt;const c=t.t%t.period,warn=t.kind==='spike'?.6:.6,on=t.kind==='spike'?.7:1.3;
    const ph=c<t.period-warn-on?'idle':c<t.period-on?'warn':'on';
    if(ph!==t.phase){t.phase=ph;if(ph==='on'){t.hitSet=new Set();t.tick=0;Sfx.play(t.kind==='spike'?'spikes':'flame')}}
    if(ph!=='on')continue;
    if(t.kind==='spike'){
      if(!t.hitSet.has(p)&&inSpike(t,p.x,p.y,p.r)){t.hitSet.add(p);trapHitsPlayer(10+level*1.3,tr('a spike plate','kolczasta płyta'))}
      for(const e of enemies)if(!e.dead&&!t.hitSet.has(e)&&!flies(e,'spike')&&inSpike(t,e.x,e.y,e.r)){t.hitSet.add(e);trapHurt(e,.4,'#e8dcc0')}
    }else{
      if(Math.random()<.9)particles.push({x:t.x+rand(-14,14),y:t.y+rand(-10,10),vx:rand(-20,20),vy:rand(-120,-60),life:.45,max:.45,c:Math.random()<.5?'#ffd45e':'#ff7a3c',size:rand(3,6)});
      t.tick-=dt;if(t.tick>0)continue;t.tick=.25;
      if(Math.hypot(p.x-t.x,p.y-t.y)<FIRE_R+p.r*.5)trapHitsPlayer(5+level*.9,tr('a fire vent','ognisty wylot'));
      for(const e of enemies)if(!e.dead&&!flies(e,'fire')&&Math.hypot(e.x-t.x,e.y-t.y)<FIRE_R+e.r*.5){
        e.burnDps=Math.max(e.burnT>0?e.burnDps:0,6+level*1.5);e.burnT=2.5;
        if(!t.hitSet.has(e)){t.hitSet.add(e);trapHurt(e,.08,'#ff9a3c');react(e)}}
    }
  }
}
function runeBurst(t){
  const p=player;t.phase='cool';t.pt=7;
  ring(t.x,t.y,RUNE_BLAST,['235,250,255','160,220,255','110,180,240']);burst(t.x,t.y,'#c8f7ff',30,260,4);burst(t.x,t.y,'#ffffff',10,160,3);
  Sfx.play('frost');shake=Math.max(shake,5);
  if(p.dashT<=0&&Math.hypot(p.x-t.x,p.y-t.y)<RUNE_BLAST+p.r&&trapHitsPlayer(7+level,tr('a frost rune','runa mrozu'))){p.chillT=2.2;addText(p.x,p.y-34,tr('CHILLED','SKOSTNIAŁY'),'#9fe8ff',13)}
  for(const e of enemies)if(!e.dead&&!flies(e,'rune')&&Math.hypot(e.x-t.x,e.y-t.y)<RUNE_BLAST+e.r){e.slowT=Math.max(e.slowT,3);trapHurt(e,.2,'#9fe8ff');react(e)}
}

function drawTraps(){
  const now=performance.now();
  for(const t of traps){
    if(t.kind==='spike'){
      const jit=t.phase==='warn'&&Math.floor(now/60)%2?2:0,x=t.x-SPIKE_HALF+jit,y=t.y-SPIKE_HALF;
      ctx.fillStyle='#1b1424';ctx.fillRect(x-4,y-4,SPIKE_HALF*2+8,SPIKE_HALF*2+8);
      ctx.fillStyle='#4a4250';ctx.fillRect(x,y,SPIKE_HALF*2,SPIKE_HALF*2);
      ctx.fillStyle='#5e5664';ctx.fillRect(x,y,SPIKE_HALF*2,4);ctx.fillRect(x,y,4,SPIKE_HALF*2);
      for(let i=0;i<3;i++)for(let j=0;j<3;j++){const hx=x+6+i*12,hy=y+6+j*12;
        if(t.phase==='on'){ctx.fillStyle='#3a2a2a';ctx.fillRect(hx-2,hy+2,8,4);ctx.fillStyle='#8a8296';ctx.fillRect(hx,hy-6,4,10);ctx.fillStyle='#d8d0e0';ctx.fillRect(hx,hy-10,4,4);ctx.fillStyle='#fff';ctx.fillRect(hx,hy-10,2,2)}
        else{ctx.fillStyle='#14101a';ctx.fillRect(hx,hy,4,4);if(t.phase==='warn'){ctx.fillStyle='#c8c0d0';ctx.fillRect(hx,hy,4,2)}}}
    }else if(t.kind==='fire'){
      if(t.phase==='on'){pixGlow(ctx,t.x,t.y,74,'255,150,60',.42,4,4);const fl=Math.floor(now/80);
        pix(t.x,t.y,FIRE_R,4,(dx,dy,ix,iy)=>{const d=Math.hypot(dx,dy*1.2);if(d>FIRE_R)return null;const n=(ix*7+iy*13+fl)%5;return d<10?'#ffe98a':n===0?'#ffe98a':n<3?'#ff9a3c':d<FIRE_R*.7?'#e04a2a':null})}
      else if(t.phase==='warn')pixGlow(ctx,t.x,t.y,34,'255,120,40',Math.floor(now/90)%2?.5:.3,4,3);
      pix(t.x,t.y,16,4,(dx,dy,ix)=>{const d=Math.hypot(dx,dy);if(d>16)return null;if(d>12)return'#1b1424';return ix%2?'#5a4a42':t.phase==='idle'?'#0e0a10':t.phase==='warn'?'#ff7a3c':'#ffd45e'});
    }else{
      const ready=t.phase==='idle',arm=t.phase==='arm',col=arm?(Math.floor(now/70)%2?'#ffffff':'#9fe8ff'):ready?'#7fc8ef':'#3c4a5a';
      if(ready)pixGlow(ctx,t.x,t.y,36,'140,210,255',.18+.08*Math.sin(now/300+t.x),4,3);
      if(arm)pixGlow(ctx,t.x,t.y,60,'190,235,255',.5,4,4);
      pixRing(t.x,t.y,RUNE_R,4,4,col);
      // a six-spoked sun wheel carved into the floor
      ctx.fillStyle=col;ctx.fillRect(Math.round(t.x/4)*4-2,Math.round(t.y/4)*4-2,4,4);
      for(let k=0;k<6;k++){const a=k*Math.PI/3+.3;for(let d=6;d<=RUNE_R-6;d+=3){const b=a+(d-6)*.035;ctx.fillRect(Math.round((t.x+Math.cos(b)*d)/4)*4-2,Math.round((t.y+Math.sin(b)*d)/4)*4-2,4,4)}}
      if(t.phase==='cool'){const f=1-t.pt/7;ctx.fillStyle='#7fc8ef';ctx.fillRect(t.x-RUNE_R,t.y+RUNE_R+6,Math.round(RUNE_R*2*f/4)*4,4)}
    }
  }
}
