// Room layout, pathfinding, enemy waves and level start.
'use strict';
// ---------- level ----------
function rectCircleDist(r,x,y){const cx=clamp(x,r.x,r.x+r.w),cy=clamp(y,r.y,r.y+r.h);return Math.hypot(x-cx,y-cy)}
function genObstacles(){
  const out=[],n=level%5===0?randi(1,3):randi(3,6);
  for(let tries=0;out.length<n&&tries<200;tries++){
    const w=rand(40,130),h=rand(40,130),r={x:rand(WALL+50,W-WALL-50-w),y:rand(WALL+50,H-WALL-50-h),w,h};
    if(rectCircleDist(r,W/2,H/2)<150)continue;
    if(r.y<WALL+150&&r.x<W/2+150&&r.x+r.w>W/2-150)continue;
    if(out.some(o=>r.x<o.x+o.w+60&&r.x+r.w+60>o.x&&r.y<o.y+o.h+60&&r.y+r.h+60>o.y))continue;
    out.push(r);
  }
  return out;
}
function buildGrid(){
  for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++){
    const x=gx*CELL+CELL/2,y=gy*CELL+CELL/2;
    blocked[gy*GW+gx]=(x<WALL||y<WALL||x>W-WALL||y>H-WALL||obstacles.some(r=>x>r.x-14&&x<r.x+r.w+14&&y>r.y-14&&y<r.y+r.h+14))?1:0;
  }
}
function updateFlow(){
  flow.fill(-1);
  const s=clamp(Math.floor(player.y/CELL),0,GH-1)*GW+clamp(Math.floor(player.x/CELL),0,GW-1);
  let h=0,t=0;flow[s]=0;bfsQ[t++]=s;
  while(h<t){const c=bfsQ[h++],cx=c%GW,cy=(c/GW)|0,nd=flow[c]+1;
    const nb=[cx>0?c-1:-1,cx<GW-1?c+1:-1,cy>0?c-GW:-1,cy<GH-1?c+GW:-1];
    for(const n of nb)if(n>=0&&!blocked[n]&&flow[n]<0){flow[n]=nd;bfsQ[t++]=n}}
}
function flowDir(e){
  const gx=clamp(Math.floor(e.x/CELL),0,GW-1),gy=clamp(Math.floor(e.y/CELL),0,GH-1),ci=gy*GW+gx;
  let bestV=flow[ci]>=0?flow[ci]:1e9,bx=-1,by=-1;
  for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
    if(!ox&&!oy)continue;const nx=gx+ox,ny=gy+oy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;
    const ni=ny*GW+nx;if(blocked[ni]||flow[ni]<0)continue;
    if(ox&&oy&&(blocked[gy*GW+nx]||blocked[ny*GW+gx]))continue;
    if(flow[ni]<bestV){bestV=flow[ni];bx=nx;by=ny}
  }
  let dx,dy;if(bx<0){dx=player.x-e.x;dy=player.y-e.y}else{dx=bx*CELL+CELL/2-e.x;dy=by*CELL+CELL/2-e.y}
  const l=Math.hypot(dx,dy)||1;return{x:dx/l,y:dy/l};
}
function inObstacle(x,y,pad=0){return obstacles.some(r=>x>r.x-pad&&x<r.x+r.w+pad&&y>r.y-pad&&y<r.y+r.h+pad)}
function los(ax,ay,bx,by){const d=Math.hypot(bx-ax,by-ay),n=Math.ceil(d/12);for(let i=1;i<n;i++){const t=i/n;if(inObstacle(ax+(bx-ax)*t,ay+(by-ay)*t))return false}return true}
function freePoint(minD){
  for(let i=0;i<300;i++){const x=rand(WALL+30,W-WALL-30),y=rand(WALL+30,H-WALL-30);
    if(!inObstacle(x,y,30)&&Math.hypot(x-player.x,y-player.y)>minD)return{x,y}}
  return{x:WALL+40,y:WALL+40};
}
function buildWave(n){
  const list=[];
  // boss rooms: the boss and a few wisps, capped so they don't bury the fight; Marzanna brings her own dead
  if(n%5===0){list.push(levelBoss);if(levelBoss!=='marzanna')for(let i=0;i<Math.min(6,2+Math.floor(n/5));i++)list.push('swarm');return list}
  const opts=[['grunt',2,10]];if(n>=2)opts.push(['archer',3,7]);if(n>=3)opts.push(['swarm',3,7]);if(n>=4)opts.push(['brute',5,4]);
  if(adapt>=0)for(const o of opts)o[2]*=ADAPT[adapt][o[0]]||1;
  const total=opts.reduce((s,o)=>s+o[2],0);let budget=(6+n*2.4)*(1+(D().wave||0)*Math.max(0,n-8));
  while(budget>0){let r=rng()*total,o=opts[0];for(const op of opts){r-=op[2];if(r<=0){o=op;break}}
    if(o[0]==='swarm')list.push('swarm','swarm','swarm');else list.push(o[0]);budget-=o[1]}
  return shuffle(list);
}
function startLevel(){
  seedCount=0;player.lvHits=0;reseed('L'+level);levelBoss=bossFor(level);
  curse=pendingCurse;pendingCurse=null;
  if(!curse&&!levelBoss&&player.devilCurses>0){player.devilCurses--;curse=CURSE_IDS[randi(0,CURSE_IDS.length-1)]}
  adapt=level>=3&&!levelBoss?adaptFav():-1;
  obstacles=genObstacles();secret=null;
  if(!levelBoss&&level>=2&&rng()<.5){let k=STATS[randi(0,3)];if(k==='mag'&&!obstacles.length)k='luk';secret=makeSecret(k)}
  realmSetup();genTraps();buildGrid();renderFloor();
  player.x=W/2;player.y=H/2;player.cd=.3;player.inv=1;roomFade=1;bossCard=null;
  enemies=[];projs=[];effects=[];pickups=[];particles=[];texts=[];pending=[];delayed=[];blasts=[];wisps=[];doors=null;merchant=null;
  spawnQueue=buildWave(level);spawnTimer=1;tutStart();cleared=false;clearTimer=0;shake=0;flowTimer=0;player.dashT=0;
  hazards=[];dangers=[];player.combo=-1;player.comboWin=0;
  offer={cursed:level>=2&&(level+1)%5!==0&&rng()<.4?CURSE_IDS[randi(0,CURSE_IDS.length-1)]:null,merchant:level>=2&&!levelBoss&&rng()<.3};
  npc=null;player.stolen=-1;player.stolenSpell=-1;offer.npc=rollNpc();offer.npcT=1.6;if(offer.npc)offer.merchant=false;
  if(offer.npc==='skarb'){offer.npc=null;spawnNpc('skarb')}
  const fern=placeFern();
  if(levelBoss&&state!=='title')Sfx.play('boss');
  const subs=[];banner={text:levelBoss?ENAME[levelBoss]:tr('Level ','Poziom ')+level,sub:'',t:2.4};
  if(levelBoss)subs.push(tr('Level ','Poziom ')+level+' · '+BOSS_INFO[levelBoss]);
  else if(level%5===1)subs.push(floorName());
  if(curse){banner.text=tr('Cursed: ','Klątwa: ')+CURSES[curse].name;subs.push(CURSES[curse].desc[0].toUpperCase()+CURSES[curse].desc.slice(1));Sfx.play('curse')}
  if(adapt>=0&&adapt!==lastAdapt){subs.push(tr('The dungeon learns ','Loch poznaje ')+ADAPT[adapt].txt);log(tr('The dungeon adapted to your '+WEAPONS[adapt].name.toLowerCase(),'Loch dostosował się do '+['twojego miecza','twojego łuku','twojego czaru','twojego topora','twojej włóczni'][adapt]));lastAdapt=adapt}
  if(player.mimicDebt){player.mimicDebt=false;spawnQueue.unshift('mimic');subs.push(tr('A mimic followed you from the relic chamber','Mimik poszedł za tobą z komnaty relikwii'));Sfx.play('mimic')}
  if(level===ghostLevel&&ghostRec){spawnQueue.unshift('ghost');subs.push(tr(`The ghost of ${ghostRec.name||'a fallen hero'} haunts this room`,`W tej komnacie straszy duch: ${ghostRec.name||'poległy bohater'}`));Sfx.play('ghost')}
  if(!levelBoss&&hunt<3){const h=HUNT[hunt];if(level>=h.min&&(rng()<.45||level>=h.max||level%5===4)){spawnQueue.unshift(h.type);subs.push(h.sub)}}
  if(player.ward>0){player.ward--;player.wardUp=true;subs.push(tr('The Domowik watches over you','Domowik czuwa nad tobą'))}
  if(level===1&&heirLine())subs.push(heirLine());
  startSmok(subs);storyStart(subs);placeSheep(subs);borutaDue(subs);
  realmStart(subs);seasonStart(subs);
  if(npc&&npc.kind==='skarb')subs.push(tr('The Skarbnik is watching. Clear this room without a scratch and his hoard is yours','Skarbnik patrzy. Oczyść tę komnatę bez draśnięcia, a jego skarb będzie twój'));
  if(!levelBoss&&level>=3&&rng()<.12&&(!solo()||spellOpen(0))){spawnQueue.splice(randi(0,Math.min(3,spawnQueue.length)),0,'kiki');subs.push(tr('Something giggles behind the barrels','Coś chichocze za beczkami'))}
  if(fern)subs.push(tr('It is Kupala Night. The fern flower blooms somewhere in this room','Jest Noc Kupały. Gdzieś w tej komnacie kwitnie kwiat paproci'));
  if(secret)subs.push(tr('You sense a secret in this room','Wyczuwasz w tej komnacie sekret'));
  if(traps.length&&level===2)subs.push(tr('Beware the traps. They hurt enemies too','Uważaj na pułapki. Ranią też wrogów'));
  banner.sub=subs.join(' · ');
  flushFusion();
}
function makeEnemy(type,x,y){
  // Enemies grow linearly at first, then faster: the hero's power multiplies through stats, relics and fusions, so a straight line falls behind.
  const L=level-1,t=ETYPES[type],df=D(),deep=Math.max(0,L-14),hm=(1+df.hp*L+df.hq*L*L+df.hd*deep*deep)*(BOSSES.has(type)&&level>=15?1.5:1),dm=(1+df.dmg*L+df.dq*L*L+(df.dd||0)*deep*deep)*df.edm,sm=(1+.012*(level-1))*(df.speed||1);
  const o={type,x,y,r:t.r,hp:t.hp*hm,maxHp:t.hp*hm,speed:t.speed*sm,dmg:t.dmg*dm,c:t.c,kb:t.kb||0,kvx:0,kvy:0,hitCd:.5,flash:0,fireCd:rand(1,2.2),los:false,losT:0,phase:'chase',timer:2.5,cycle:0,dir:{x:0,y:0},strafe:Math.random()<.5?1:-1,face:0,seed:Math.random()*10,dead:false,slowT:0,burnT:0,burnDps:0,burnTick:0,pinT:0,arrows:0,arrowT:0,shieldT:0,blinkCd:0,spiralA:0,spiralT:0,reactCd:0,shockT:0,lastSrc:-1,gw:0,escT:15,revived:false};
  if(type==='hare'||type==='duck'||type==='kiki')o.timer=0;
  if(type==='boruta'){o.escT=20;o.timer=2}
  if(type==='kiki'){o.escT=16;o.hp=o.maxHp=KIKI_HITS;kikiSteal()}
  if(BOSSES.has(type)&&player.doom){o.hp=o.maxHp=o.hp*1.4}
  if(type==='ghost'&&ghostRec)o.gs=heroSprite(ghostRec.stats,true);
  if(type==='ghost'&&ghostRec){const g=ghostRec.stats,sum=g.str+g.dex+g.mag+g.luk;o.gw=[0,1,2,0,0][ghostRec.weapon|0]|0;o.hp=o.maxHp=o.hp*(1+sum/16);o.dmg*=1+sum/40}
  realmEnemy(o);storyEnemy(o);bookSee(type);
  return o;
}
