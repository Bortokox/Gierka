// The look of the game: one pixel size everywhere, real darkness with light sources, room props and hit feel.
'use strict';

// ---------- one pixel size ----------
// The world is drawn at full size, shrunk to a third (320x214) without smoothing, then blown back up 3x.
// Every visible pixel is therefore the same 3x3 block. Text is held back and drawn sharp on top.
const PX=3,LW=W/PX,LH=Math.ceil(H/PX);
const worldCv=document.createElement('canvas');worldCv.width=W;worldCv.height=LH*PX;
const wctx=worldCv.getContext('2d');wctx.imageSmoothingEnabled=false;
const lowCv=document.createElement('canvas');lowCv.width=LW;lowCv.height=LH;
const lowCtx=lowCv.getContext('2d');lowCtx.imageSmoothingEnabled=false;
const textQ=[],lateBars=[];
for(const m of['fillText','strokeText'])wctx[m]=function(t,x,y){textQ.push({m,t,x,y,font:this.font,fill:this.fillStyle,stroke:this.strokeStyle,lw:this.lineWidth,align:this.textAlign,alpha:this.globalAlpha,tf:this.getTransform()})};
function present(){
  lowCtx.clearRect(0,0,LW,LH);lowCtx.drawImage(worldCv,0,0,LW*PX,LH*PX,0,0,LW,LH);
  mainCtx.setTransform(1,0,0,1,0,0);mainCtx.imageSmoothingEnabled=false;mainCtx.drawImage(lowCv,0,0,LW,LH,0,0,LW*PX,LH*PX);
  for(const q of textQ){mainCtx.setTransform(q.tf);mainCtx.font=q.font;mainCtx.textAlign=q.align;mainCtx.globalAlpha=q.alpha;
    if(q.m==='fillText'){mainCtx.fillStyle=q.fill;CanvasRenderingContext2D.prototype.fillText.call(mainCtx,q.t,q.x,q.y)}
    else{mainCtx.strokeStyle=q.stroke;mainCtx.lineWidth=q.lw;CanvasRenderingContext2D.prototype.strokeText.call(mainCtx,q.t,q.x,q.y)}}
  mainCtx.setTransform(1,0,0,1,0,0);mainCtx.globalAlpha=1;
}

// ---------- darkness and light ----------
// A dark layer covers the room; each light source cuts a dithered hole in it.
// The layer is kept at the low resolution (one canvas pixel per 3x3 screen block), which looks the same and costs a ninth.
const lightCv=document.createElement('canvas');lightCv.width=LW;lightCv.height=LH;const lctx=lightCv.getContext('2d');
const lightCache={};
function lightSprite(r){
  r=Math.max(12,Math.round(r/12)*12);if(lightCache[r])return lightCache[r];
  const c=document.createElement('canvas');c.width=c.height=r*2/PX;const g=c.getContext('2d'),steps=5;
  for(let py=0;py<r*2;py+=PX)for(let px=0;px<r*2;px+=PX){const d=Math.hypot(px+1.5-r,py+1.5-r)/r;if(d>=1)continue;
    const lv=(1-d)*steps*1.25;let band=Math.floor(lv);if(lv-band>BAYER[(px/PX&3)+(py/PX&3)*4]/16)band++;
    if(band>0){g.fillStyle=`rgba(0,0,0,${Math.min(1,band/steps).toFixed(2)})`;g.fillRect(px/PX,py/PX,1,1)}}
  return lightCache[r]=c;
}
let propLights=[];
const AMBIENT=[.74,.77,.8,.82,.84];
function collectLights(){
  const L=[],p=player,now=performance.now(),add=(x,y,r,a=1)=>L.push([x,y,r,a]),dark=curse==='dark'&&state!=='title';
  add(p.x,p.y-6,dark?160:190);
  if(!dark){for(let x=120;x<W-60;x+=240)add(x,10,150+Math.sin(now/170+x)*6);for(const c of propLights)add(c.x,c.y,c.r,.8+.2*Math.sin(now/130+c.x))}
  if(merchant)add(merchant.x+18,merchant.y,110);
  if(npc)add(npc.x,npc.y-6,npc.kind==='fate'||npc.kind==='gods'?150:110);
  if(doors)for(const d of doors)add(d.x,WALL+6,120);
  for(const t of traps){if(t.kind==='fire'&&t.phase!=='idle')add(t.x,t.y,t.phase==='on'?130:60);else if(t.kind==='rune')add(t.x,t.y,t.phase==='arm'?110:40,.6)}
  for(const k of pickups)if(k.type!=='fern'||Math.hypot(p.x-k.x,p.y-k.y)<150)add(k.x,k.y,k.type==='relic'||k.type==='brelic'||k.type==='egg'||k.type==='fern'?80:45,.8);
  for(const h of hazards)add(h.x,h.y,h.r*2.2);
  for(const s of pending)add(s.x,s.y,60,.7);
  for(const e of enemies)if(e.burnT>0||e.type==='ghost'||e.type==='upior'||e.type==='marzanna'||e.type==='koschei'||e.type==='licho'||e.type==='boruta')add(e.x,e.y,e.burnT>0?70:80,.7);
  let shots=0;for(const q of projs){if(q.type==='orb')add(q.x,q.y,100);else if(q.type==='soul')add(q.x,q.y,70);else if(q.owner==='e'&&shots++<(lowFx?8:20))add(q.x,q.y,50,.7)}
  for(const f of effects){if(f.type==='boom')add(f.x,f.y,f.r*1.8,f.t/f.max);else if(f.type==='bolt')add(f.x,f.y-40,200,f.t/f.max)}
  for(const b of blasts)add(b.x,b.y,80,.8);
  if(secret&&secret.kind==='luk'&&!secret.open&&p.stats.luk>=secret.need)add(secret.x,secret.y,50,.6);
  realmLights(add);
  return L;
}
function drawLight(){
  const dark=curse==='dark'&&state!=='title',amb=dark?.94:realm?REALMS[realm].amb:AMBIENT[Math.floor((level-1)/5)%5];
  lctx.globalCompositeOperation='source-over';lctx.clearRect(0,0,LW,LH);lctx.fillStyle=`rgba(5,4,12,${amb})`;lctx.fillRect(0,0,LW,LH);
  lctx.globalCompositeOperation='destination-out';
  for(const [x,y,r,a] of collectLights()){if(a<=0)continue;const s=lightSprite(r);lctx.globalAlpha=Math.min(1,a);lctx.drawImage(s,Math.round(x/PX-s.width/2),Math.round(y/PX-s.height/2))}
  lctx.globalAlpha=1;lctx.globalCompositeOperation='source-over';
  const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;ctx.drawImage(lightCv,0,0,LW,LH,0,0,LW*PX,LH*PX);ctx.imageSmoothingEnabled=sm;
}

// ---------- room props ----------
// Each floor has its own clutter, drawn once into the floor layer. Candles also light the room.
const PROPS={
  barrel:sprite(['.kkkkkk.','knnnnnnk','kNNNNNNk','knnnnnnk','knnnnnnk','kNNNNNNk','knnnnnnk','.kkkkkk.']),
  sack:sprite(['...kk...','..kxxk..','.kxxxxk.','kxxXxxxk','kxxxxXxk','kxXxxxxk','.kkkkkk.']),
  bones:sprite(['xx.....xx','.xx...xx.','...xxx...','.xx...xx.','xx.....xx']),
  candle:sprite(['.y.','yoy','.w.','.w.','.w.','kwk','kkk']),
  urn:sprite(['.kkkkk.','..kOk..','.kOOOk.','kOoOOOk','kOOOoOk','.kOOOk.','..kkk..']),
  shroom:sprite(['.krrk.','krwrrk','.kxxk.','..xx..']),
  stone:sprite(['..kkk..','.kdddk.','kdlddDk','kdddDDk','kkkkkkk'])
};
const FLOOR_PROPS=[['barrel','barrel','sack','bones','candle','skull'],['bones','urn','candle','skull','puddle','puddle'],['root','root','shroom','shroom','moss','candle'],['ash','ash','urn','skull','bones','candle'],['urn','stone','skull','bones','candle','candle']];
function renderProps(f){
  propLights=[];const fl=Math.floor((level-1)/5)%5,kinds=realm?REALMS[realm].props:FLOOR_PROPS[fl],R=Math.random,n=10+Math.floor(R()*6);
  const free=(x,y,pad)=>!obstacles.some(r=>x>r.x-pad&&x<r.x+r.w+pad&&y>r.y-pad&&y<r.y+r.h+pad)&&Math.hypot(x-W/2,y-H/2)>90&&!(y<WALL+90&&Math.abs(x-W/2)<140);
  const spr=(s,x,y)=>{const w=s.w*PX,h=s.h*PX;f.drawImage(s.img,Math.round((x-w/2)/PX)*PX,Math.round((y-h/2)/PX)*PX,w,h)};
  const dots=(x,y,r,cols,dens)=>{for(let py=-r;py<=r;py+=PX)for(let px=-r;px<=r;px+=PX){if(px*px+py*py*2>r*r||R()>dens)continue;f.fillStyle=cols[Math.floor(R()*cols.length)];f.fillRect(Math.round((x+px)/PX)*PX,Math.round((y+py)/PX)*PX,PX,PX)}};
  // cobwebs in the corners
  for(const [cx,cy,sx,sy] of[[WALL,WALL,1,1],[W-WALL,WALL,-1,1],[WALL,H-WALL,1,-1],[W-WALL,H-WALL,-1,-1]]){f.fillStyle='rgba(220,220,235,.35)';
    for(let i=0;i<9;i++){f.fillRect(cx+sx*i*PX-(sx<0?PX:0),cy+sy*i*PX-(sy<0?PX:0),PX,PX);f.fillRect(cx+sx*i*PX-(sx<0?PX:0),cy-(sy<0?PX:0),PX,PX);f.fillRect(cx-(sx<0?PX:0),cy+sy*i*PX-(sy<0?PX:0),PX,PX)}
    for(const rr of[12,21])for(let a=0;a<=8;a++){const t=a/8*Math.PI/2;f.fillRect(cx+sx*Math.round(Math.cos(t)*rr/PX)*PX-(sx<0?PX:0),cy+sy*Math.round(Math.sin(t)*rr/PX)*PX-(sy<0?PX:0),PX,PX)}}
  for(let i=0,tries=0;i<n&&tries<300;tries++){
    const k=kinds[Math.floor(R()*kinds.length)],wallish=k==='barrel'||k==='sack'||k==='root'||k==='urn'||k==='birch'||k==='chain'||k==='boat'||k==='reeds';
    let x,y;if(wallish&&R()<.8){const side=Math.floor(R()*4);x=side<2?WALL+16+R()*(W-2*WALL-32):side===2?WALL+16:W-WALL-16;y=side===0?WALL+18:side===1?H-WALL-18:WALL+40+R()*(H-2*WALL-80)}
    else{x=WALL+30+R()*(W-2*WALL-60);y=WALL+30+R()*(H-2*WALL-60)}
    if(!free(x,y,24))continue;i++;
    if(k==='puddle'){dots(x,y,26+R()*14,['#1e3a52','#24465f','#2e5a78'],.9);dots(x,y,10,['#5a8ab0'],.12)}
    else if(k==='moss')dots(x,y,20+R()*12,['#2e4a2a','#3e5a32','#4e6a3a'],.55);
    else if(k==='ash')dots(x,y,18+R()*10,['#3a3434','#4a4242','#5a5050','#c0601e'],.6);
    else if(k==='root'){let rx=x,ry=WALL;f.fillStyle='#4a3020';for(let s=0;s<22;s++){ry+=PX;rx+=(R()-.5)*PX*2;f.fillRect(Math.round(rx/PX)*PX,Math.round(ry/PX)*PX,PX,PX);if(R()<.15){f.fillStyle='#6a4a30';f.fillRect(Math.round(rx/PX)*PX+PX,Math.round(ry/PX)*PX,PX,PX);f.fillStyle='#4a3020'}}}
    else if(k==='skull')spr(SPR.skull,x,y);
    else if(k==='chain'){const cy=WALL+12;for(let yy=0;yy<3;yy++)spr(PROPS.chain,x,cy+yy*24)}
    else if(realmProp(f,k,x,y,spr,dots));
    else{spr(PROPS[k],x,y);if(k==='candle'){propLights.push({x,y:y-6,r:90});f.fillStyle='rgba(255,200,110,.18)';f.fillRect(Math.round((x-9)/PX)*PX,Math.round((y+6)/PX)*PX,18,PX)}}
  }
}

// ---------- hit feel ----------
let hitStop=0,flashA=0,flashC='255,255,255';
const freeze=t=>{hitStop=Math.max(hitStop,t)};
const screenFlash=(c,a)=>{if(!SET.flash)return;flashC=c;flashA=Math.max(flashA,a)};
function drawFlash(dt){if(flashA<=0)return;mainCtx.fillStyle=`rgba(${flashC},${flashA.toFixed(3)})`;mainCtx.fillRect(0,0,W,H);flashA-=dt*2.5}
// A slain enemy flashes white, squashes flat and is gone.
function dieFx(e){const es=ESPR[e.type];if(!es)return;effects.push({type:'die',s:e.type==='ghost'&&e.gs?e.gs:SPR[es[0]],sc:es[1],x:e.x,y:e.y+es[2],flip:Math.cos(e.face)<0,t:.3,max:.3})}
function drawDie(f){const k=f.t/f.max;drawSpr(f.s,f.x,f.y+f.s.h*f.sc*(1-k)*.5,f.sc,{white:k>.5,flip:f.flip,sy:Math.max(.1,k),sx:1+(1-k)*.5})}
