// Drawing: pixel effects, lighting, floor, entities and the HUD.
'use strict';
// Draws a shape as chunky square blocks on a fixed world grid. fn(dx,dy,ix,iy) returns a colour or null for each block.
function pix(x,y,R,block,fn){
  block=PX;
  const x0=Math.floor((x-R)/block)*block,y0=Math.floor((y-R)/block)*block;
  for(let py=y0;py<=y+R;py+=block)for(let px=x0;px<=x+R;px+=block){
    const c=fn(px+block/2-x,py+block/2-y,px/block|0,py/block|0);if(c){ctx.fillStyle=c;ctx.fillRect(px,py,block,block)}}
}
// Pixel lighting: light falls off in a few hard bands, with a 4x4 Bayer dither pattern where one band meets the next.
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
// Glows drawn on the world are cached as small images (by size, colour and strength) and stamped on the pixel grid:
// one drawImage instead of hundreds of blocks per glow, which matters when the room fills with spells and shots.
const glowCache=new Map();
function pixGlow(g,x,y,R,rgb,amax,block=4,steps=4){
  if(g!==ctx||R>200)return pixGlowRaw(g,x,y,R,rgb,amax,steps);
  R=Math.round(R);const a=Math.round(amax*40)/40;if(a<=0)return;const key=R+'|'+rgb+'|'+a+'|'+steps;let c=glowCache.get(key);
  if(!c){if(glowCache.size>400)glowCache.clear();const n=Math.ceil(R/PX)*2+2;c=document.createElement('canvas');c.width=c.height=n*PX;
    pixGlowRaw(c.getContext('2d'),R+PX,R+PX,R,rgb,a,steps,true);glowCache.set(key,c)}
  g.drawImage(c,Math.floor((x-R-PX)/PX)*PX,Math.floor((y-R-PX)/PX)*PX);
}
function pixGlowRaw(g,x,y,R,rgb,amax,steps=4,local=false){
  const block=PX;
  const styles=[];for(let i=1;i<=steps;i++)styles[i]=`rgba(${rgb},${(amax*i/steps).toFixed(3)})`;
  const x0=local?0:Math.floor((x-R)/block)*block,y0=local?0:Math.floor((y-R)/block)*block;
  for(let py=y0;py<=y+R+block;py+=block)for(let px=x0;px<=x+R+block;px+=block){
    const d=Math.hypot(px+block/2-x,py+block/2-y)/R;if(d>=1)continue;
    const lv=(1-d)*steps,ix=px/block&3,iy=py/block&3;let band=Math.floor(lv);if(lv-band>BAYER[ix+iy*4]/16)band++;
    if(band>0){g.fillStyle=styles[Math.min(band,steps)];g.fillRect(px,py,block,block)}}
}
// Boulders are drawn once per size, then stamped. Ordinary enemy shots are many, so they skip the canvas calls:
// each colour becomes a 6x6 pattern at the game's low resolution, every shot is written straight into one pixel
// buffer, and the buffer is drawn once, scaled up like the rest of the picture. Hundreds of shots cost one draw.
const shotCache=new Map(),shotPat=new Map();let shotLay,shotLayG,shotImg,shotPx,shotUsed=false;
function shotLayer(){shotLay=document.createElement('canvas');shotLay.width=LW;shotLay.height=LH;shotLayG=shotLay.getContext('2d');shotImg=shotLayG.createImageData(LW,LH);shotPx=new Uint32Array(shotImg.data.buffer)}
function shotPattern(q){
  let pt=shotPat.get(q.c);if(pt)return pt;const s=shotSpr(q),d=s.getContext('2d').getImageData(0,0,18,18).data;pt=new Uint32Array(36);
  for(let y=0;y<6;y++)for(let x=0;x<6;x++){const i=((y*3+1)*18+x*3+1)*4;pt[y*6+x]=d[i+3]?(d[i+3]<<24|d[i+2]<<16|d[i+1]<<8|d[i])>>>0:0}
  shotPat.set(q.c,pt);return pt;
}
function stampShot(q){
  if(!shotPx)shotLayer();const pt=shotPattern(q),cx=Math.floor((q.x-9)/PX),cy=Math.floor((q.y-9)/PX);
  for(let y=0;y<6;y++){const yy=cy+y;if(yy<0||yy>=LH)continue;for(let x=0;x<6;x++){const v=pt[y*6+x],xx=cx+x;if(!v||xx<0||xx>=LW)continue;const o=yy*LW+xx;
    if((v>>>24)===255||!shotPx[o])shotPx[o]=v}}
}
function flushShots(){
  if(!shotUsed)return;shotLayG.putImageData(shotImg,0,0);ctx.drawImage(shotLay,0,0,LW,LH,0,0,LW*PX,LH*PX);shotPx.fill(0);shotUsed=false;
}
function shotSpr(q){
  const big=q.r>8,key=big?'b'+q.r:q.c;let c=shotCache.get(key);if(c)return c;
  c=document.createElement('canvas');const g=c.getContext('2d');
  if(big){const R=q.r+2,n=Math.ceil(R/PX)+1;c.width=c.height=n*PX*2;const m=n*PX;
    for(let py=0;py<c.height;py+=PX)for(let px=0;px<c.width;px+=PX){const dx=px+PX/2-m,dy=py+PX/2-m,d=Math.hypot(dx,dy);if(d>R)continue;
      g.fillStyle=d>q.r-2?'#1b1424':dx+dy<-4?'#c8bca0':'#7a6e58';g.fillRect(px,py,PX,PX)}}
  else{c.width=c.height=16;const x=8,y=8;g.fillStyle=q.c+'55';g.fillRect(x-8,y-8,16,16);g.fillStyle='#1b1424';g.fillRect(x-6,y-4,12,8);g.fillRect(x-4,y-6,8,12);
    g.fillStyle=q.c;g.fillRect(x-4,y-2,8,4);g.fillRect(x-2,y-4,4,8);g.fillStyle='#fff';g.fillRect(x-2,y-2,2,2)}
  shotCache.set(key,c);return c;
}
// Torch light is pre-rendered in three flicker frames per level, then swapped each frame.
let torchFrames=[];
function renderTorches(hue){
  torchFrames=[0,1,2].map(fr=>{const c=document.createElement('canvas');c.width=W;c.height=140;const g=c.getContext('2d');
    for(let x=120;x<W-60;x+=240){
      pixGlow(g,x,10,84+fr*8,'255,170,80',.24,4,4);
      g.fillStyle='#5e3c1c';g.fillRect(x-2,8,4,12);g.fillStyle='#2b1a0c';g.fillRect(x-4,18,8,3);
      const flame=[['..y..','.yoy.','yoroy','.oro.'],['.y...','.yoy.','yoroy','.oro.'],['...y.','.yoy.','yoory','.oro.']][fr];
      flame.forEach((row,ry)=>[...row].forEach((ch,rx)=>{if(ch==='.')return;g.fillStyle={y:'#ffe98a',o:'#ff9a3c',r:'#e04a2a'}[ch];g.fillRect(x-5+rx*2,ry*2,2,2)}))}
    return c});
}
const pixRing=(x,y,r,band,block,color,sy=1)=>pix(x,y,r+block,block,(dx,dy)=>{const d=Math.hypot(dx,dy*sy);return d<=r&&d>r-band?color:null});
// how each enemy type is drawn: sprite, pixel scale, vertical offset of the sprite centre
const ESPR={grunt:['grunt',3,-8],archer:['archer',3,-8],swarm:['swarm',3,-4],brute:['brute',3,-14],boss:['boss',3,-10],mimic:['mimic',3,-2],ghost:['ghost',3,-8],giant:['giant',3,-14],rusalka:['rusalka',3,-10],koschei:['koschei',3,-12],licho:['licho',3,-8],kchest:['kchest',3,-2],hare:['hare',3,-4],kiki:['kiki',3,-4],boruta:['boruta',3,-8],smok:['smok',3,-10],duck:['duck',3,-12],goose:['goose',3,-10],hatch:['hatch',3,-6],cage:['cage',3,-8],marzanna:['marzanna',3,-12],upior:['ghost',3,-8]};
ctx.imageSmoothingEnabled=false;
function drawSpr(s,x,y,scale,{white=false,flip=false,sy=1,sx=1}={}){
  const w=s.w*scale*sx,h=s.h*scale*sy;
  if(flip){ctx.save();ctx.translate(Math.round(x),0);ctx.scale(-1,1);ctx.drawImage(white?s.white:s.img,Math.round(-w/2),Math.round(y-h/2),w,h);ctx.restore()}
  else ctx.drawImage(white?s.white:s.img,Math.round(x-w/2),Math.round(y-h/2),w,h);
}
// pixel tiles, built once at 16x16 and scaled up 2x without smoothing
function tile(fn){const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');fn(g);
  const big=document.createElement('canvas');big.width=big.height=48;const b=big.getContext('2d');b.imageSmoothingEnabled=false;b.drawImage(c,0,0,48,48);return big}
let floorSat=16;const shade=(hue,l)=>`hsl(${hue},${floorSat}%,${l}%)`;
function floorTile(hue,variant){return tile(g=>{
  g.fillStyle=shade(hue,15);g.fillRect(0,0,16,16);
  for(let i=0;i<14;i++){g.fillStyle=shade(hue,rand(12,19));g.fillRect(randi(1,14),randi(1,14),1,1)}
  g.fillStyle=shade(hue,10);g.fillRect(0,15,16,1);g.fillRect(15,0,1,16);
  g.fillStyle=shade(hue,19);g.fillRect(0,0,15,1);g.fillRect(0,0,1,15);
  if(variant===1){g.fillStyle=shade(hue,9);[[4,5],[5,6],[6,6],[7,7],[8,7],[9,8]].forEach(([x,y])=>g.fillRect(x,y,1,1))}
  if(variant===2){g.fillStyle='rgba(90,140,70,.5)';g.fillRect(2,11,3,2);g.fillRect(3,10,1,1);g.fillRect(11,3,2,1)}
})}
function brickTile(base,light,dark){return tile(g=>{
  g.fillStyle=dark;g.fillRect(0,0,16,16);
  const brick=(x,y,w)=>{g.fillStyle=base;g.fillRect(x,y,w,7);g.fillStyle=light;g.fillRect(x,y,w,1);g.fillRect(x,y,1,7);
    for(let i=0;i<3;i++){g.fillStyle=rand(0,1)<.5?light:dark;g.fillRect(x+randi(1,w-2),y+randi(2,5),1,1)}};
  brick(0,0,7);brick(8,0,7);brick(-4,8,7);brick(4,8,7);brick(12,8,7);
})}
function renderFloor(){
  floorCv=document.createElement('canvas');floorCv.width=W;floorCv.height=H;const f=floorCv.getContext('2d');f.imageSmoothingEnabled=false;
  const hue=realm?REALMS[realm].hue:[225,200,265,15,150][Math.floor((level-1)/5)%5];floorSat=realm?REALMS[realm].sat:16;
  const tiles=[floorTile(hue,0),floorTile(hue,0),floorTile(hue,0),floorTile(hue,1),floorTile(hue,2)];
  for(let y=0;y<H;y+=48)for(let x=0;x<W;x+=48)f.drawImage(tiles[Math.random()<.85?randi(0,2):randi(3,4)],x,y);
  const vig=[null,'rgba(0,0,0,.14)','rgba(0,0,0,.28)','rgba(0,0,0,.42)','rgba(0,0,0,.56)'];
  for(let py=0;py<H;py+=PX)for(let px=0;px<W;px+=PX){const dx=(px+1.5-W/2)/(W/2),dy=(py+1.5-H/2)/(H/2),lv=clamp((Math.hypot(dx,dy*.9)-.45)/.75,0,1)*4;
    let band=Math.floor(lv);if(lv-band>BAYER[(px/PX&3)+(py/PX&3)*4]/16)band++;if(band>0){f.fillStyle=vig[Math.min(band,4)];f.fillRect(px,py,PX,PX)}}
  drawZones(f);renderProps(f);
  const wallPat=f.createPattern(brickTile(shade(hue,30),shade(hue,40),shade(hue,14)),'repeat');
  f.fillStyle=wallPat;f.fillRect(0,0,W,WALL);f.fillRect(0,H-WALL,W,WALL);f.fillRect(0,0,WALL,H);f.fillRect(W-WALL,0,WALL,H);
  f.fillStyle='rgba(0,0,0,.35)';f.fillRect(WALL,WALL,W-WALL*2,6);f.fillRect(WALL,WALL,6,H-WALL*2);
  f.fillStyle='#120e18';f.fillRect(WALL-2,WALL-2,W-WALL*2+4,2);f.fillRect(WALL-2,H-WALL,W-WALL*2+4,2);f.fillRect(WALL-2,WALL-2,2,H-WALL*2+4);f.fillRect(W-WALL,WALL-2,2,H-WALL*2+4);
  // torches on the top wall
  for(let x=48;x<W-24;x+=48){if((x-120)%240===0)continue;for(const yy of[6,H-WALL+6]){f.fillStyle='#c0283a';f.fillRect(x-2,yy,4,12);f.fillRect(x-6,yy+4,12,4);f.fillStyle='#f4f0e6';f.fillRect(x-2,yy+4,4,4);f.fillStyle='#ffd45e';f.fillRect(x-8,yy+5,2,2);f.fillRect(x+6,yy+5,2,2)}}
  renderTorches(hue);
  const blockPat=f.createPattern(brickTile(shade(hue,34),shade(hue,46),shade(hue,18)),'repeat');
  illuCv=null;
  for(const r of obstacles){
    // an illusory block is drawn on its own layer so it can fade away when dispelled
    let g=f;if(r.illusion){illuCv=document.createElement('canvas');illuCv.width=W;illuCv.height=H;g=illuCv.getContext('2d')}
    g.fillStyle='rgba(0,0,0,.45)';g.fillRect(r.x+6,r.y+10,r.w,r.h);
    g.fillStyle=blockPat;g.fillRect(r.x,r.y,r.w,r.h);
    g.fillStyle=shade(hue,50);g.fillRect(r.x,r.y,r.w,8);g.fillStyle=shade(hue,58);g.fillRect(r.x,r.y,r.w,2);
    g.fillStyle='rgba(0,0,0,.3)';g.fillRect(r.x,r.y+r.h-6,r.w,6);
    g.fillStyle='#120e18';g.fillRect(r.x-2,r.y-2,r.w+4,2);g.fillRect(r.x-2,r.y+r.h,r.w+4,2);g.fillRect(r.x-2,r.y,2,r.h);g.fillRect(r.x+r.w,r.y,2,r.h);
  }
}
function bar(x,y,w,h,v,c,bg='#000a'){ctx.fillStyle=bg;ctx.fillRect(x,y,w,h);ctx.fillStyle=c;ctx.fillRect(x,y,w*clamp(v,0,1),h)}
const shadow=(x,y,rx)=>pix(x,y,rx,PX,(dx,dy)=>(dx*dx)/(rx*rx)+(dy*dy)/(rx*rx*.16)<=1?'rgba(0,0,0,.35)':null);
function drawEnemy(e){
  let [sid,sc,oy]=ESPR[e.type],s=SPR[sid];const now=performance.now();if(e.swell)sc*=e.swell;
  if(e.type==='ghost'&&e.gs){s=e.gs;oy=-14}
  const frame=Math.floor(now/150+e.seed)%2,flip=e.type==='hare'||e.type==='duck'||e.type==='goose'?e.dir.x<0:Math.cos(e.face)<0,wind=e.phase==='windup'&&isBoss(e);
  if(e.type==='goose')shadow(e.x,e.y+e.r+18,e.r*.7);else shadow(e.x,e.y+e.r*.8,e.r*.9);drawUndying(e);drawElite(e);if(SET.warn&&telegraph(e))pixRing(e.x,e.y,e.r+10,4,PX,'rgba(255,60,60,.85)');
  if(e.type==='koschei'&&e.shieldT>0){pixGlow(ctx,e.x,e.y-6,e.r+34,'190,140,255',.35,4,3);pixRing(e.x,e.y-6,e.r+16+Math.round(Math.sin(now/90)*2)*2,3,3,'rgba(210,170,255,.9)')}
  if(e.type==='swarm')drawSpr(s,e.x,e.y+oy+(frame?-2:0),sc,{white:e.flash>0,sy:frame?.75:1});
  else{
    const float=e.type==='licho'||e.type==='ghost'||e.type==='upior'||e.type==='marzanna'?Math.round(Math.sin(now/260+e.seed)*3)*2:0;
    const bob=wind?Math.round(Math.sin(now/30)*2):(frame?-2:0);
    if(e.type==='ghost'||e.type==='upior')ctx.globalAlpha=.6+.2*Math.sin(now/200);
    const sq=e.sqT?clamp(1-(now-e.sqT)/160,0,1):0;
    drawSpr(s,e.x+(wind?bob:0),e.y+oy+(wind?0:bob)+float+s.h*sc*.11*sq,sc,{white:e.flash>0,flip,sy:1-.22*sq,sx:1+.18*sq});
    ctx.globalAlpha=1;
    if(e.type==='archer'&&e.flash<=0){ctx.save();ctx.translate(e.x+Math.cos(e.face)*20,e.y-6+Math.sin(e.face)*12);ctx.rotate(e.face);drawSpr(SPR.bow,0,0,3);ctx.restore()}
  }
  for(let i=0;i<Math.min(e.arrows,5);i++){const ax=Math.round((e.x-e.r*.6+i*e.r*.3)/2)*2,ay=Math.round((e.y-e.r*.3+(i%2)*6)/2)*2;ctx.fillStyle='#9a6431';ctx.fillRect(ax,ay-8,2,8);ctx.fillStyle='#6be07a';ctx.fillRect(ax-1,ay-10,4,3)}
  if(e.pinT>0){pixRing(e.x,e.y+e.r*.8,e.r+6,2,2,'rgba(255,212,94,.95)',2.5);ctx.fillStyle='#ffd45e';ctx.fillRect(Math.round(e.x)-2,Math.round(e.y+e.r*.8)-14,4,14)}
  if(e.slowT>0)pixRing(e.x,e.y+e.r*.8,e.r+4,2,2,'rgba(159,232,255,.85)',2.5);
  if(e.shockT>0){ctx.fillStyle=Math.floor(now/60)%2?'#fff27a':'#ffd45e';for(let i=0;i<3;i++){const a=now/150+i*TAU/3+e.seed,x=Math.round((e.x+Math.cos(a)*(e.r+6))/2)*2,y=Math.round((e.y-4+Math.sin(a)*(e.r*.6+4))/2)*2;ctx.fillRect(x,y,4,2);ctx.fillRect(x+2,y+2,2,4)}}
  if(e.burnT>0&&Math.random()<.4)particles.push({x:e.x+rand(-e.r,e.r)*.7,y:e.y+rand(-e.r,e.r)*.5,vx:rand(-10,10),vy:rand(-70,-30),life:.4,max:.4,c:Math.random()<.5?'#ff9a3c':'#ffd45e',size:4});
  if(wind&&(e.type==='boss'||e.type==='rusalka')){const a=.25+.2*Math.sin(now/40),sz=Math.round(e.r*1.3/4)*4;ctx.fillStyle=`rgba(255,60,60,${a})`;for(let d=0;d<=300;d+=16){const bx=Math.round((e.x+e.dir.x*d-sz/2)/4)*4,by=Math.round((e.y+e.dir.y*d-sz/2)/4)*4;ctx.fillRect(bx,by,sz,sz)}}
  if(wind&&e.type==='giant'){const t=clamp(e.timer/.8,0,1);pixRing(e.x,e.y+e.r*.6,120-t*30,4,4,`rgba(255,80,60,${.4+.4*(1-t)})`)}
  if(e.type==='licho'&&e.phase==='slam')pixRing(e.x,e.y,90,4,4,`rgba(224,120,255,${.5+.3*Math.sin(now/40)})`);
  if(LABEL[e.type]){const[t,c]=LABEL[e.type];ctx.textAlign='center';ctx.font='700 9px Silkscreen,monospace';ctx.fillStyle=c;ctx.fillText(t,e.x,e.y-e.r-24-(e.type==='duck'?10:0))}
  drawEliteTag(e);
  if(e.elite)lateBars.push([e.x-e.r-4,e.y-e.r-20,e.r*2+8,5,e.hp/e.maxHp,'#ffd45e']);
  else if(!isBoss(e)&&e.hp<e.maxHp)lateBars.push([e.x-e.r,e.y-e.r-20,e.r*2,4,e.hp/e.maxHp,'#ff5a5a']);
}
function drawSecret(){
  const s=secret,now=performance.now(),p=player;
  if(s.kind==='str'){const x0=s.side>0?4:W-WALL+4;
    if(s.open){ctx.fillStyle='#07060a';ctx.fillRect(x0-4,Math.round(s.y)-22,WALL,44);ctx.fillStyle='#3a3a4c';ctx.fillRect(s.side>0?WALL:W-WALL-8,Math.round(s.y)+12,8,6);return}
    ctx.fillStyle='#0b0910';const cr=[[8,-14],[6,-12],[8,-10],[10,-8],[8,-6],[10,-4],[12,-2],[10,0],[8,2],[10,4],[12,6],[10,8],[8,10],[10,12],[6,-4],[4,-2],[14,2],[16,4]];
    const yy=Math.round(s.y/2)*2,fx=s.side>0?WALL+6:W-WALL-10;
    ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(x0-2,yy-18,WALL-4,36);ctx.fillStyle='#0b0910';
    const n=10+s.hits*4;for(let i=0;i<Math.min(n,cr.length);i++){const [cx,cy]=cr[i];ctx.fillRect(x0+(s.side>0?cx:WALL-8-cx)-1,yy+cy*1.3,3,3)}
    ctx.fillStyle='#5c5c72';ctx.fillRect(fx,yy+10,4,4);ctx.fillRect(fx+(s.side>0?6:-6),yy+16,4,2);ctx.fillRect(fx,yy-12,2,2)}
  else if(s.kind==='dex'){const c=s.open?'#6be07a':Math.floor(now/400)%2?'#ffd45e':'#c08a2a';pixRing(s.x,s.y,10,4,2,c);ctx.fillStyle=c;ctx.fillRect(Math.round(s.x)-2,Math.round(s.y)-2,4,4)}
  else if(s.kind==='luk'&&!s.open){const ok=p.stats.luk>=s.need,ph=(now/1000+s.x)%(ok?1:2.5);if(ok||ph<.3){ctx.globalAlpha=ok?.9:.35;ctx.fillStyle='#ffe98a';const x=Math.round(s.x/2)*2,y=Math.round(s.y/2)*2,l=ok?(ph<.5?6:4):4;ctx.fillRect(x-1,y-l,2,l*2);ctx.fillRect(x-l,y-1,l*2,2);if(ok)pixGlow(ctx,s.x,s.y,16,'255,212,94',.4,2,2);ctx.globalAlpha=1}}
}
function drawMerchant(){
  const m=merchant,now=performance.now(),near=Math.hypot(player.x-m.x,player.y-m.y)<70;
  shadow(m.x,m.y+14,14);pixGlow(ctx,m.x+18,m.y-2,28,'255,200,110',.35,2,3);
  drawSpr(SPR.dziad,m.x,m.y-8+(Math.floor(now/400)%2?-2:0),3);
  ctx.fillStyle='#3a2410';ctx.fillRect(Math.round(m.x)+16,Math.round(m.y)-8,6,10);ctx.fillStyle=Math.floor(now/180)%3?'#ffd45e':'#ffe98a';ctx.fillRect(Math.round(m.x)+18,Math.round(m.y)-6,2,6);
  const t=near?tr('F · TRADE','F · HANDEL'):'DZIAD';ctx.textAlign='center';ctx.font='700 10px Silkscreen,monospace';ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeText(t,m.x,m.y-40);ctx.fillStyle=near?'#ffd45e':'#c9c4d6';ctx.fillText(t,m.x,m.y-40);
}
function drawDoors(){
  const now=performance.now();
  for(const dr of doors){const x=Math.round(dr.x/2)*2,cur=!!dr.curse,bob=Math.floor(now/250)%2*4;
    pixGlow(ctx,x,WALL+4,72,cur?'255,40,70':'255,180,80',.45,4,4);
    ctx.fillStyle='#120e18';ctx.fillRect(x-26,0,52,WALL+8);
    ctx.fillStyle=cur?'#7a1a28':'#6b4a2a';ctx.fillRect(x-24,0,48,WALL+6);
    ctx.fillStyle=cur?'#b03040':'#9a6431';ctx.fillRect(x-24,0,4,WALL+6);ctx.fillRect(x+20,0,4,WALL+6);
    ctx.fillStyle='#050408';ctx.fillRect(x-18,0,36,WALL+6);
    if(cur)drawSpr(SPR.skull,x,14,3);
    ctx.fillStyle=cur?'#ff5a6a':'#ffb347';const ay=WALL+26+bob;
    ctx.fillRect(x-1,ay,2,2);ctx.fillRect(x-3,ay+2,6,2);ctx.fillRect(x-5,ay+4,10,2);ctx.fillRect(x-1,ay+6,2,6);
    const lab=cur?tr('CURSED: ','KLĄTWA: ')+CURSES[dr.curse].name.toUpperCase():tr('ONWARD','DALEJ');ctx.textAlign='center';ctx.font='700 10px Silkscreen,monospace';ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeText(lab,x,WALL+56);ctx.fillText(lab,x,WALL+56);
  }
}
const WSPR=i=>[SPR.sword,SPR.bow,SPR.staff,SPR.axe,SPR.spear][i];
// On a phone the bar moves left, clear of the spell buttons.
// A class: its one weapon, then its three spells with their key, mana cost, cooldown, and the level a locked one opens at.
function drawClassBar(p,d){
  const i=p.weapon,w=WEAPONS[i],x0=touch.on?W/2-300:W/2-130,y=H-88,ks=spellsOf()||[];
  ctx.fillStyle='#2a2d3bee';ctx.fillRect(x0,y,58,58);ctx.strokeStyle=w.c;ctx.lineWidth=3;ctx.strokeRect(x0,y,58,58);
  if(p.cd>0){const max=[.42/d.atkSpeed,.5/d.atkSpeed,1,.56/d.atkSpeed,.36/d.atkSpeed][i];ctx.fillStyle='#0008';ctx.fillRect(x0,y,58,58*clamp(p.cd/max,0,1))}
  ctx.save();ctx.translate(x0+29,y+30);ctx.rotate(-Math.PI/4);drawSpr(WSPR(i),0,0,i===1?1.5:i===4?1.1:1.6);ctx.restore();
  ctx.textAlign='center';ctx.fillStyle=w.c;ctx.font='700 10px Inter,system-ui,sans-serif';ctx.fillText(w.name,x0+29,y+54);
  const keyN=[keyLabel(keyOf('prev')),keyLabel(keyOf('next')),keyLabel(keyOf('spell3'))];
  ks.forEach((id,k)=>{const s=SPELLS[id],x=x0+66*(k+1),open=spellOpen(k),cd=p.scd?Math.max(0,p.scd[k]):0,stolen=p.stolenSpell===k,ready=open&&!stolen&&cd<=0&&p.mana>=s.mana,fl=p.sflash?p.sflash[k]:0;
    ctx.fillStyle=open?'#14151cdd':'#0a0b10aa';ctx.fillRect(x,y,58,58);ctx.strokeStyle=ready?s.c:open?'#555':'#2a2a33';ctx.lineWidth=ready?2:1;ctx.strokeRect(x,y,58,58);
    if(fl>0){ctx.fillStyle=s.c;ctx.globalAlpha=fl*1.2;ctx.fillRect(x-3,y-3,64,64);ctx.globalAlpha=1}
    // rank pips
    for(let j=0;j<(p.srank?p.srank[k]:0);j++){ctx.fillStyle=s.c;ctx.fillRect(x+20+j*7,y+3,5,5)}
    ctx.textAlign='center';ctx.font='700 9px Silkscreen,monospace';ctx.fillStyle=open?(ready?s.c:'#777'):'#444';
    wrapText(s.name.toUpperCase(),54).slice(0,3).forEach((l,j,a)=>ctx.fillText(l,x+29,y+33-(a.length-1)*5+j*10));
    ctx.font='600 11px Inter,system-ui,sans-serif';ctx.fillStyle='#888';ctx.textAlign='left';ctx.fillText(keyN[k],x+4,y+13);ctx.textAlign='right';ctx.fillStyle=p.mana>=s.mana?'#7d9bff':'#555';ctx.fillText(s.mana,x+54,y+13);
    if(stolen){ctx.fillStyle='#000b';ctx.fillRect(x,y,58,58);ctx.textAlign='center';ctx.fillStyle='#a8d890';ctx.font='700 9px Silkscreen,monospace';ctx.fillText('KIKIMORA',x+29,y+53)}
    else if(!open){ctx.textAlign='center';ctx.fillStyle='#777';ctx.font='700 9px Silkscreen,monospace';ctx.fillText(tr('LEVEL ','POZIOM ')+SPELL_AT[k],x+29,y+53)}
    else if(cd>0){ctx.fillStyle='#000a';{const f=clamp(cd/spellCd(s,k),0,1);ctx.fillRect(x,y+58*(1-f),58,58*f)}ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='700 13px Silkscreen,monospace';ctx.fillText(Math.ceil(cd),x+29,y+53)}});
  // buffs that are running, above the bar
  const on=[['flame',p.buff&&p.buff.flame],['hawk',p.buff&&p.buff.hawk],['rage',p.buff&&p.buff.rage],['wall',p.wallT],['ward',p.wardN>0?p.wardN:0]].filter(b=>b[1]>0);
  on.forEach(([id,t],j)=>{ctx.textAlign='left';ctx.font='700 9px Silkscreen,monospace';ctx.fillStyle=SPELLS[id].c;ctx.fillText(SPELLS[id].name.toUpperCase()+' '+(id==='ward'?'×'+t:Math.ceil(t)+'s'),x0+j*120,y-8)});
}
function drawWeapon(p){
  let wa=p.aim;if(p.weapon===0&&p.swing>0)wa=p.aim+(1-p.swing/.18-.5)*1.9;else if(p.weapon===3&&p.swing>0)wa=p.aim+(1-p.swing/.24-.5)*2.6;
  ctx.save();ctx.translate(p.x,p.y-4);ctx.rotate(wa);
  if(p.weapon===0)drawSpr(SPR.sword,p.r+16,0,3);
  else if(p.weapon===3)drawSpr(SPR.axe,p.r+14,0,3);
  else if(p.weapon===4)drawSpr(SPR.spear,p.r+22+(p.swing>0?Math.sin(p.swing/.16*Math.PI)*22:0),0,3);
  else if(p.weapon===1)drawSpr(SPR.bow,p.r+5,0,3);
  else drawSpr(SPR.staff,p.r+14,0,3);
  ctx.restore();
  if(p.weapon===2)pixGlow(ctx,p.x+Math.cos(wa)*(p.r+46),p.y-4+Math.sin(wa)*(p.r+46),12+Math.round(Math.sin(performance.now()/120)*2)*2,'125,155,255',.55,2,3);
}
function drawPlayer(){
  const p=player;
  if(p.inv>0&&Math.floor(p.inv*20)%2===0&&state==='play')return;
  shadow(p.x,p.y+14,p.r+2);
  const behind=Math.sin(p.aim)<-.2;if(behind)drawWeapon(p);
  const bob=p.moving&&Math.floor(performance.now()/120)%2?-2:0;
  drawSpr(heroSprite(p.stats),p.x,p.y-14+bob,3,{flip:Math.cos(p.aim)<0});
  if(!behind)drawWeapon(p);
  if(R('shield')&&p.shieldCd<=0)pixRing(p.x,p.y-4,p.r+12,2,2,`rgba(255,224,138,${.55+.3*Math.sin(performance.now()/180)})`);
  if(R('berserk')&&p.hp<p.d.maxHp*.4)pixRing(p.x,p.y-4,p.r+16,2,2,'rgba(255,60,60,.7)');
}
function draw(){
  ctx=wctx;textQ.length=0;lateBars.length=0;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#07060a';ctx.fillRect(0,0,W,worldCv.height);
  ctx.save();if(shake>0&&SET.shake)ctx.translate(rand(-shake,shake)*.6,rand(-shake,shake)*.6);
  if(deathT>0&&state==='dead'){const z=1+.22*(1-deathT/DEATH_T);ctx.translate(player.x,player.y);ctx.scale(z,z);ctx.translate(-player.x,-player.y)}
  ctx.drawImage(floorCv,0,0);
  if(torchFrames.length)ctx.drawImage(torchFrames[Math.floor(performance.now()/140)%3],0,0);
  for(const k of pickups){if(k.type==='fern'){drawFern(k);continue}if(k.type==='sheep'){shadow(k.x,k.y+12,12);drawSpr(SPR.sheep,k.x,k.y+Math.round(Math.sin(performance.now()/300)*2),3);continue}if(k.t<3&&Math.floor(k.t*8)%2)continue;const c=k.type==='hp'?'#6be07a':'#7d9bff',bob=Math.sin(performance.now()/200+k.x)*2;
    pixGlow(ctx,k.x,k.y,k.type==='relic'?24:18,k.type==='relic'||k.type==='coin'?'255,212,94':k.type==='hp'?'107,224,122':'125,155,255',.5,2,3);
    if(k.type==='brelic')pixGlow(ctx,k.x,k.y,30,'255,80,90',.55,2,3);
    if(k.type==='egg'){pixGlow(ctx,k.x,k.y,26,'235,235,255',.5,2,3);drawSpr(SPR.egg,k.x,k.y+Math.round(bob),3);continue}
    drawSpr(k.type==='coin'?SPR.coin:k.type==='relic'?SPR.chest:k.type==='brelic'?SPR.bchest:k.type==='hp'?SPR.potionHp:SPR.potionMp,k.x,k.y+Math.round(bob),3)}
  for(const s of pending){const t=1-s.t/s.max,r=ETYPES[s.type].r;pixRing(s.x,s.y,r+18*(1-t),4,4,`rgba(185,166,255,${.3+t*.6})`);pix(s.x,s.y,r,4,(dx,dy,ix,iy)=>Math.hypot(dx,dy)<r&&(ix+iy)%2===0?`rgba(120,90,220,${t*.6})`:null)}
  for(const h of hazards){const a=Math.min(1,h.t/.5),fl=Math.floor(performance.now()/90);pix(h.x,h.y,h.r,4,(dx,dy,ix,iy)=>{const d=Math.hypot(dx,dy);if(d>h.r)return null;const n=(ix*7+iy*13+fl)%5;return h.poison?(n===0?`rgba(200,255,150,${a*.8})`:n<3?`rgba(110,200,60,${a*.6})`:d<h.r*.6?`rgba(60,130,40,${a*.5})`:null):n===0?`rgba(255,233,138,${a})`:n<3?`rgba(255,154,60,${a*.85})`:d<h.r*.6?`rgba(224,74,42,${a*.7})`:null})}
  drawDangers();drawSpells();
  drawRiver();
  drawTraps();
  drawRealm();
  drawEffigy();
  if(secret)drawSecret();
  if(illuCv&&secret&&secret.kind==='mag'&&secret.fade>0){ctx.globalAlpha=clamp(secret.fade,0,1);ctx.drawImage(illuCv,0,0);ctx.globalAlpha=1;
    if(!secret.open){const r=secret.rect;if(Math.floor(performance.now()/90)%23===0){ctx.fillStyle='rgba(190,150,255,.25)';ctx.fillRect(r.x,r.y,r.w,r.h)}ctx.fillStyle='rgba(200,160,255,.75)';for(let i=0;i<6;i++)if(Math.random()<.5)ctx.fillRect(Math.round(rand(r.x,r.x+r.w-4)/4)*4,Math.round(rand(r.y,r.y+r.h-4)/4)*4,4,4)}}
  if(merchant)drawMerchant();
  if(npc)drawNpc();
  for(const e of enemies)drawEnemy(e);
  if(state!=='dead'||deathT>0)drawPlayer();
  drawLight();
  for(const b of lateBars)bar(...b);
  if(doors)drawDoors();
  for(const b of blasts){pixRing(b.x,b.y,70,3,4,`rgba(255,60,60,${Math.floor(b.t*10)%2?.9:.4})`);pix(b.x,b.y,16,4,(dx,dy)=>Math.hypot(dx,dy)<4+12*(1-b.t/b.max)?'#ff5a5a':null)}
  for(const q of projs){
    if(q.type==='arrow'&&q.arcane)pixGlow(ctx,q.x,q.y,16,'127,208,255',.6,2,3);
    if(q.type==='arrow'){ctx.save();ctx.translate(q.x,q.y);ctx.rotate(Math.atan2(q.vy,q.vx));drawSpr(SPR.arrow,-4,0,3);ctx.restore()}
    else if(q.type==='wave'){ctx.save();ctx.translate(q.x,q.y);ctx.rotate(Math.atan2(q.vy,q.vx));ctx.globalAlpha=clamp(q.life/.3,0,1);drawSpr(SPR.wave,0,0,3);ctx.globalAlpha=1;ctx.restore()}
    else if(q.type==='soul'){pixGlow(ctx,q.x,q.y,22,'142,224,122',.5,2,3);pix(q.x,q.y,7,2,(dx,dy)=>{const d=Math.hypot(dx,dy);return d>7?null:d<3?'#f0fff0':'#8ee07a'})}
    else if(q.type==='orb'){pixGlow(ctx,q.x,q.y,24,'125,155,255',.55,2,3);const now=performance.now();drawSpr(SPR.orb[Math.floor(now/90)%2],q.x,q.y,3);ctx.fillStyle='#fff';for(let i=0;i<2;i++){const a=now/120+i*Math.PI;ctx.fillRect(Math.round((q.x+Math.cos(a)*14)/2)*2-1,Math.round((q.y+Math.sin(a)*14)/2)*2-1,3,3)}}
    else if(q.r>8){const s=shotSpr(q),h=s.width>>1;ctx.drawImage(s,Math.round(q.x)-h,Math.round(q.y)-h)}else{stampShot(q);shotUsed=true}
  }flushShots();
  for(const f of effects){const t=f.t/f.max;
    if(f.type==='slash'){const rr=f.range*.85,band=6+10*t,half=f.half||.95;pix(player.x,player.y,rr+band,4,(dx,dy)=>{const d=Math.hypot(dx,dy);if(d>rr+band/2||d<rr-band/2||Math.abs(angDiff(Math.atan2(dy,dx),f.a))>half)return null;return d>rr+band/2-5?(f.fire?`rgba(255,233,138,${t})`:`rgba(255,255,255,${t})`):(f.fire?`rgba(255,120,40,${t*.9})`:`rgba(255,214,160,${t*.85})`)})}
    else if(f.type==='thrust'){const ca=Math.cos(f.a),sa=Math.sin(f.a),w=2+5*t,len=f.range*(1.15-t*.15);pix(f.x+ca*len/2,f.y+sa*len/2,len/2+8,4,(dx,dy)=>{const along=dx*ca+dy*sa,off=Math.abs(dx*sa-dy*ca);if(Math.abs(along)>len/2||off>w)return null;return off>w-3?`rgba(${f.c},${t*.6})`:`rgba(${f.c},${t})`})}
    else if(f.type==='bolt')drawBolt(f);
    else if(f.type==='die')drawDie(f);
    else if(f.type==='zap')drawZap(f);
    else if(f.type==='crack'){ctx.strokeStyle=`rgba(90,60,30,${t})`;ctx.lineWidth=4;for(let k=0;k<7;k++){let a=k/7*TAU+f.seed,x=f.x,y=f.y;ctx.beginPath();ctx.moveTo(x,y);for(let j=0;j<4;j++){a+=Math.sin(f.seed*(k+1)*(j+3))*.5;x+=Math.cos(a)*30;y+=Math.sin(a)*30;ctx.lineTo(Math.round(x/4)*4,Math.round(y/4)*4)}ctx.stroke()}}
    else if(f.type==='thorn'){const base=f.r*(1.1-t*.4);pix(f.x,f.y,base*1.25+4,4,(dx,dy)=>{const d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),sp=Math.abs(((a/TAU*12)%1+1)%1-.5)*2,rr=base*(.85+.35*sp);return d<=rr&&d>rr-6?`rgba(176,196,106,${t})`:null})}
    else if(f.type==='boom'){const rr=f.r*(1.1-t*.3),cs=f.cs||(f.echo?['235,240,255','200,170,255','190,160,255']:['235,240,255','150,175,255','125,155,255']);pix(f.x,f.y,rr+4,4,(dx,dy,ix,iy)=>{const d=Math.hypot(dx,dy);if(d>rr)return null;if(d>rr-6)return `rgba(${cs[0]},${t})`;if(d>rr-12)return `rgba(${cs[1]},${t*.8})`;return (ix+iy)%2===0?`rgba(${cs[2]},${t*.45})`:null})}}
  for(const q of particles){ctx.globalAlpha=q.life/q.max;ctx.fillStyle=q.c;ctx.fillRect(q.x-q.size/2,q.y-q.size/2,q.size,q.size)}ctx.globalAlpha=1;
  drawSeason();ctx.restore();
  ctx=mainCtx;present();
  // floating numbers pop in large and settle
  ctx.textAlign='center';
  for(const t of texts){const pop=1+.45*clamp((t.life-(t.max-.12))/.12,0,1);ctx.globalAlpha=Math.min(1,t.life/t.max*1.6);ctx.font=`700 ${Math.round(t.size*pop)}px Silkscreen,monospace`;ctx.lineWidth=4;ctx.strokeStyle='#000';ctx.strokeText(t.text,t.x,t.y);ctx.fillStyle=t.c;ctx.fillText(t.text,t.x,t.y)}ctx.globalAlpha=1;
  drawDanger();drawFlash(1/60);
  drawFeelUnder();drawHud();drawFeel();
}
function drawHud(){
  const p=player,d=p.d;ctx.textAlign='left';ctx.font='600 13px Inter,system-ui,sans-serif';
  ctx.fillStyle='#000a';ctx.fillRect(30,30,236,44);
  bar(36,36,224,16,p.hp/d.maxHp,'#d8443c','#3a1414');bar(36,56,224,10,p.mana/d.maxMana,'#5a7cff','#141a3a');
  ctx.fillStyle='#fff';ctx.fillText(`${tr('HP','ŻYCIE')} ${Math.ceil(p.hp)} / ${d.maxHp}`,42,49);
  ctx.textAlign='center';ctx.font="400 20px 'Ruslan Display',Cinzel,serif";ctx.fillStyle='#ffb347';ctx.fillText(tr('Level ','Poziom ')+level,W/2,52);
  const left=enemies.length+pending.length+spawnQueue.length;
  ctx.font='600 13px Inter,system-ui,sans-serif';ctx.fillStyle='#c9c4d6';ctx.fillText(left?tr(`${left} enemies remain`,`Pozostali wrogowie: ${left}`):'',W/2,70);
  ctx.textAlign='right';ctx.fillStyle='#000a';ctx.fillRect(W-158,30,128,44);
  STATS.forEach((s,i)=>{ctx.fillStyle=SI[s].c;ctx.fillText(`${SI[s].short} ${p.stats[s]}`,W-36-(1-i%2)*62,48+Math.floor(i/2)*18)});
  ctx.textAlign='left';ctx.fillStyle='#c9c4d6';ctx.fillText(`${tr('Kills','Zabici')} ${kills}`,36,H-38);
  if(hunt>0){ctx.fillStyle='#000a';ctx.fillRect(30,H-92,132,38);ctx.font='700 8px Silkscreen,monospace';ctx.fillStyle=hunt>=5?'#ffd45e':'#d2aaff';ctx.fillText(hunt>=5?tr('THE DEATHLESS IS DEAD','NIEŚMIERTELNY NIE ŻYJE'):tr("KOSCHEI'S DEATH",'ŚMIERĆ KOSZCZEJA'),36,H-82);
    [SPR.kchest,SPR.hare,SPR.duck,SPR.icons.needle].forEach((sp,i)=>{ctx.globalAlpha=hunt>i?1:.25;drawSpr(sp,48+i*30,H-66,sp.w>10?1.5:2);ctx.globalAlpha=1})}
  ctx.font='700 10px Silkscreen,monospace';const fm=d.fortuneMax,fLab=tr('FORTUNE','FORTUNA'),cx=Math.max(104,Math.ceil(36+ctx.measureText(fLab).width+16));ctx.fillStyle='#000a';ctx.fillRect(30,76,Math.max(130,cx-40+fm*20),24);ctx.fillStyle='#ffd45e';ctx.textAlign='left';ctx.fillText(fLab,36,92);
  for(let i=0;i<fm;i++)drawSpr(i<p.fortune?SPR.coin:SPR.coinEmpty,cx+i*20,88,2);
  ctx.fillStyle='#000a';ctx.fillRect(30,102,90,14);bar(33,105,84,8,1-clamp(p.dashCd/d.dashCd,0,1),'#c8f7ff','#1c2a30');ctx.fillStyle='#c8f7ff';ctx.font='600 11px Inter,system-ui,sans-serif';ctx.fillText(tr('Dash','Zryw'),126,113);
  ctx.font='700 10px Silkscreen,monospace';
  if(curse){const t=tr('CURSE: ','KLĄTWA: ')+CURSES[curse].name.toUpperCase();ctx.fillStyle='#000a';ctx.fillRect(30,120,ctx.measureText(t).width+14,18);ctx.fillStyle='#ff5a6a';ctx.fillText(t,37,133)}
  if(p.jinxT>0){ctx.fillStyle='#e0a0ff';ctx.fillText(tr('JINXED: NO CRITS OR DODGES','URZECZONY: BEZ KRYTYKÓW I UNIKÓW'),36,154)}
  if(p.wardUp){ctx.fillStyle='#e0b070';ctx.fillText(tr("DOMOWIK'S WARD",'OPIEKA DOMOWIKA'),36,p.jinxT>0?170:154)}
  if(effigy&&effigy.held&&!effigy.done){ctx.fillStyle='#d8b860';ctx.fillText(tr("CARRYING MARZANNA'S EFFIGY: TO THE RIVER",'NIESIESZ KUKŁĘ MARZANNY: DO RZEKI'),36,186)}
  if(p.sheep){ctx.fillStyle='#ffd45e';ctx.fillText(tr('CARRYING THE SULFUR SHEEP','NIESIESZ SIARCZANĄ OWCĘ'),36,186)}
  if(realm==='licho'&&dieRoll&&!cleared){ctx.fillStyle=DIE[dieRoll].bad?'#e0a0ff':'#ffd45e';ctx.fillText(`${tr("LICHO'S DIE",'KOŚĆ LICHA')}: ${dieRoll} · ${DIE[dieRoll].t.toUpperCase()}`,36,218)}
  if(p.debts.length){ctx.fillStyle='#ff6b5e';ctx.fillText(tr('IN DEBT TO BORUTA: LEVEL ','DŁUG U BORUTY: POZIOM ')+p.debts.map(d=>d.due).join(', '),36,202)}
  ctx.fillStyle='#000a';ctx.fillRect(W-158,76,128,26);['str','dex','mag'].forEach((s,i)=>bar(W-152+i*40,81,36,6,p.aff[s]/affThr(s),SI[s].c,'#2a2a36'));
  ctx.font='700 8px Silkscreen,monospace';ctx.fillStyle='#9a96a8';ctx.textAlign='left';ctx.fillText(tr('WEAPON AFFINITY','WPRAWA W BRONI'),W-152,98);
  const fl=FUSIONS.filter(f=>F(f.id));if(fl.length){ctx.fillStyle='#000a';ctx.fillRect(W-158,104,128,8+fl.length*12);fl.forEach((f,i)=>{ctx.fillStyle=f.c;ctx.fillText(f.name.toUpperCase(),W-152,117+i*12)})}
  if(daily){ctx.textAlign='center';ctx.font='700 10px Silkscreen,monospace';ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeText(tr('DAILY ','LOCH DNIA ')+dailyKey,W/2,18);ctx.fillStyle='#ffd45e';ctx.fillText(tr('DAILY ','LOCH DNIA ')+dailyKey,W/2,18)}
  ctx.textAlign='left';
  const own=RELIC_IDS.filter(id=>R(id));
  own.forEach((id,i)=>{const x=W-58-(i%8)*32,y=H-58-Math.floor(i/8)*32,r=RELICS[id];
    ctx.fillStyle='#000b';ctx.fillRect(x,y,28,28);ctx.strokeStyle=r.c;ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,26,26);
    drawSpr(SPR.icons[id],x+14,y+14,2);
    if(R(id)>1){ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.font='700 9px Silkscreen,monospace';ctx.strokeText('x'+R(id),x+22,y+27);ctx.fillStyle='#fff';ctx.fillText('x'+R(id),x+22,y+27)}});
  if(solo())drawClassBar(p,d);else WEAPONS.slice(0,3).forEach((w,i)=>{const x=W/2-96+i*66,y=H-88,sel=i===p.weapon,noMana=i===2&&p.mana<MANA_COST;
    if(!canUse(i)){ctx.fillStyle='#0a0b10aa';ctx.fillRect(x,y,58,58);ctx.strokeStyle='#2a2a33';ctx.lineWidth=1;ctx.strokeRect(x,y,58,58);ctx.save();ctx.globalAlpha=.18;ctx.translate(x+29,y+30);ctx.rotate(-Math.PI/4);drawSpr(WSPR(i),0,0,i===1?1.5:1.6);ctx.restore();return}
    ctx.fillStyle=sel?'#2a2d3bee':'#14151cbb';ctx.fillRect(x,y,58,58);ctx.strokeStyle=sel?w.c:'#444';ctx.lineWidth=sel?3:1;ctx.strokeRect(x,y,58,58);
    const armed=p.combo===i&&p.comboT>0,hint=!armed&&p.comboWin>0&&p.lastHitW===p.weapon&&i===nextW(p.weapon);
    if(armed||hint){const pulse=Math.floor(performance.now()/120)%2;ctx.fillStyle=armed?COMBOS[i].c:'rgba(255,255,255,.7)';for(let k=0;k<58;k+=8)if((k/8+pulse)%2===0){ctx.fillRect(x+k,y-6,4,4);ctx.fillRect(x+k,y+60,4,4)}
      if(armed){ctx.textAlign='center';ctx.font='700 9px Silkscreen,monospace';ctx.fillStyle=COMBOS[i].c;ctx.fillText(COMBOS[i].name.toUpperCase(),x+29,y-10)}}
    if(sel&&p.cd>0){const max=i===0?.42/d.atkSpeed:i===1?.5/d.atkSpeed:.6/(1+p.stats.mag*.03);ctx.fillStyle='#0008';ctx.fillRect(x,y,58,58*clamp(p.cd/max,0,1))}
    ctx.save();ctx.globalAlpha=noMana?.35:1;ctx.translate(x+29,y+30);ctx.rotate(-Math.PI/4);drawSpr(WSPR(i),0,0,i===1?1.5:1.6);ctx.restore();
    ctx.textAlign='center';ctx.fillStyle=noMana?'#666':w.c;ctx.font='700 10px Inter,system-ui,sans-serif';ctx.fillText(w.name,x+29,y+54);
    ctx.fillStyle='#888';ctx.font='600 11px Inter,system-ui,sans-serif';ctx.fillText(i+1,x+29,y+14);if(i===2){ctx.textAlign='right';ctx.fillText(MANA_COST,x+54,y+14)}});
  const boss=enemies.find(isBoss);
  if(boss){ctx.fillStyle='#000a';ctx.fillRect(W/2-204,84,408,22);bar(W/2-200,88,400,14,boss.hp/boss.maxHp,'#c0202e','#300a0e');ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='700 11px Inter,system-ui,sans-serif';ctx.fillText(ENAME[boss.type].toUpperCase()+(boss.type==='koschei'?(hunt===4?tr(' · MORTAL',' · ŚMIERTELNY'):tr(' · DEATHLESS',' · NIEŚMIERTELNY')):''),W/2,99)}
  if(banner&&banner.t>0){const a=Math.min(1,banner.t*1.5);ctx.globalAlpha=a;ctx.textAlign='center';ctx.font="400 44px 'Ruslan Display',Cinzel,serif";ctx.lineWidth=6;ctx.strokeStyle='#000';ctx.strokeText(banner.text,W/2,H/2-60);ctx.fillStyle='#ffb347';ctx.fillText(banner.text,W/2,H/2-60);
    if(banner.sub){ctx.font='600 16px Inter,system-ui,sans-serif';ctx.fillStyle='#ece6d6';wrapText(banner.sub,W-160).forEach((l,i)=>ctx.fillText(l,W/2,H/2-30+i*22))}ctx.globalAlpha=1}
}

// Splits text into lines that fit the given width, breaking at the ' · ' separators first, then at spaces.
function wrapText(t,maxW){const out=[];let line='';for(const part of t.split(' ')){const tryL=line?line+' '+part:part;if(ctx.measureText(tryL).width>maxW&&line){out.push(line.replace(/ ·$/,''));line=part==='·'?'':part}else line=tryL}if(line)out.push(line);return out}
