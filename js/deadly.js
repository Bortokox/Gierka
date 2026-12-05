// Deadly boss attacks: every boss has a signature attack that marks the floor first, fills up, then strikes hard.
// Step out of the marked zone, or dash through it at the last moment. A wounded boss uses its attack more often,
// and makes it bigger. Kinds of zone: a circle, a lane (a long strip), and the whole room except a few safe spots.
'use strict';
let dangers=[],deadlyTipT=0;
// The first deadly attack a player ever sees comes with a word from the Domowik, which fades after a few seconds.
function deadlyTip(){
  if(lsGet('gierka_deadly')||practice)return;lsSet('gierka_deadly','1');deadlyTipT=6;tipEl.hidden=false;
  tipEl.innerHTML=`<span class="who">Domowik</span><p>${tr('A mark on the floor! When a boss shouts and the ground lights up, <b>step out</b> before it fills, or <b>dash</b> through it at the last moment.','Znak na ziemi! Gdy bestia krzyczy, a podłoga się rozświetla, <b>wyjdź z niego</b>, zanim się wypełni, albo przemknij przez niego <b>zrywem</b> w ostatniej chwili.')}</p>`;
}
const DEADLY={
  boss:['Mortar Drop','Uderzenie moździerza','157,255,106'],
  giant:['Rockfall','Lawina kamieni','200,168,120'],
  rusalka:['Drowning Tide','Topiel','111,208,224'],
  koschei:['Deathless Gaze','Spojrzenie Nieśmiertelnego','210,170,255'],
  licho:['Ill Fate','Zły los','224,160,255'],
  smok:['Firestorm','Ognista burza','255,140,60'],
  marzanna:['Frost Spears','Lodowe włócznie','159,232,255'],
  marzanna2:["Winter's Judgment",'Sąd Zimy','220,240,255'],
  // second attacks, which a wounded boss alternates with its first
  boss2:["Witch's Circle",'Krąg wiedźmy','157,255,106'],
  giant2:['Earthquake','Trzęsienie ziemi','200,168,120'],
  rusalka2:['Whirlpool','Wir','111,208,224'],
  koschei2:['Bone Cage','Kościana klatka','210,170,255'],
  licho2:['Snake Eyes','Oczy węża','224,160,255'],
  smok2:['Wing Buffet','Uderzenie skrzydeł','255,140,60']};
// A new zone. t: seconds until it strikes; delay: seconds before it appears (it then centres on the hero if follow is set).
// For the Book: the boss's deadly attack(s) by name.
const deadlyNames=id=>(DEADLY[id+'2']?[id,id+'2']:DEADLY[id]?[id]:[]).map(k=>tr(DEADLY[k][0],DEADLY[k][1])).join(tr(', then ',', potem '));
function danger(o){o.t0=o.t;o.flash=0;dangers.push(o);return o}
function inDanger(z,x,y,r){
  if(z.kind==='circle')return Math.hypot(x-z.x,y-z.y)<z.r+r*.6;
  if(z.kind==='lane'){const dx=x-z.x,dy=y-z.y,c=Math.cos(z.a),s=Math.sin(z.a),al=dx*c+dy*s,ac=Math.abs(-dx*s+dy*c);return al>-r&&al<z.len+r&&ac<z.w/2+r*.6}
  return!z.spots.some(s=>Math.hypot(x-s.x,y-s.y)<s.r-r*.4);
}
function strikeDanger(z){
  const p=player;z.flash=.3;shake=Math.max(shake,z.kind==='room'?12:7);Sfx.last.boom=0;Sfx.play('boom');
  const cs=[`255,255,255`,z.c,`${z.c}`];
  if(z.kind==='circle'){ring(z.x,z.y,z.r,cs);burst(z.x,z.y,`rgb(${z.c})`,18,z.r*3,4)}
  else if(z.kind==='lane'){for(let i=0;i<=8;i++){const l=z.len*i/8;burst(z.x+Math.cos(z.a)*l,z.y+Math.sin(z.a)*l,`rgb(${z.c})`,4,140,4)}}
  else{screenFlash(z.c,.45);for(let i=0;i<40;i++)particles.push({x:rand(WALL,W-WALL),y:rand(WALL,H-WALL),vx:rand(-40,40),vy:rand(-40,40),life:.6,max:.6,c:`rgb(${z.c})`,size:4})}
  if(z.onStrike)z.onStrike(z);
  if(inDanger(z,p.x,p.y,p.r)){damagePlayer(z.dmg,z.from);buzz(80)}
}
function updateDangers(dt){
  if(deadlyTipT>0&&(deadlyTipT-=dt)<=0&&!tut)tipEl.hidden=true;
  for(const z of dangers){
    if(z.owner&&z.owner.dead&&!z.struck){z.gone=true;continue}
    if(z.delay>0){z.delay-=dt;if(z.delay<=0&&z.follow){z.x=player.x;z.y=player.y;Sfx.play('windup')}continue}
    if(!z.struck){z.t-=dt;if(z.t<=0){z.struck=true;strikeDanger(z)}}
    else if((z.flash-=dt)<=0)z.gone=true}
  dangers=dangers.filter(z=>!z.gone);
}
// Called for every living boss each frame.
function deadlyTick(e,dt){
  if(e.type==='smok'&&['bait','eat','thirst','drink'].includes(e.phase))return;
  if(e.deadlyT==null)e.deadlyT=rand(5,7);
  if(dangers.some(z=>z.owner===e))return;
  if((e.deadlyT-=dt)>0)return;
  const w=!!e.wounded;e.deadlyT=w?rand(5.5,7):rand(8,10);
  const second=w&&e.type!=='marzanna'&&!!DEADLY[e.type+'2']&&(e.alt=!e.alt);
  const k=second?e.type+'2':e.type==='marzanna'&&e.p2?'marzanna2':e.type,[en,pl,c]=DEADLY[k]||DEADLY.boss,p=player,dmg=e.dmg,from=e.type;
  deadlyTip();addText(clamp(e.x,WALL+170,W-WALL-170),Math.max(WALL+60,e.y-e.r-30),tr(en,pl).toUpperCase()+'!',`rgb(${c})`,24);texts[texts.length-1].life=texts[texts.length-1].max=1.4;Sfx.play('windup');screenFlash(c,.15);
  const Z=o=>danger(Object.assign({owner:e,c,from,dmg:dmg*1.5},o));
  const lanes=(x,y,as,o)=>{for(const a of as)Z(Object.assign({kind:'lane',x:x-Math.cos(a)*W,y:y-Math.sin(a)*W,a,len:W*2,w:80,t:1.1},o))};
  if(second)return deadlySecond(e,Z,lanes,p,dmg);
  if(e.type==='boss'){
    // Baba Jaga rides her mortar up and crashes where the hero stands; wounded, she drops three times
    for(let i=0;i<(w?3:1);i++)Z({kind:'circle',x:p.x,y:p.y,r:95,t:1.1,delay:i*.75,follow:i>0,dmg:dmg*1.6,
      onStrike:z=>{e.x=clamp(z.x,WALL+e.r,W-WALL-e.r);e.y=clamp(z.y,WALL+e.r,H-WALL-e.r);resolve(e);shotRing(e,8,200,dmg*.4,'#9dff6a')}})}
  else if(e.type==='giant'){
    // boulders fall from the ceiling: one on the hero, the rest scattered around
    const n=w?9:6;for(let i=0;i<n;i++){const a=rng()*TAU,r=i?rand(60,220):0;
      Z({kind:'circle',x:clamp(p.x+Math.cos(a)*r,WALL+30,W-WALL-30),y:clamp(p.y+Math.sin(a)*r,WALL+30,H-WALL-30),r:62,t:1.2+i*.12,dmg:dmg*1.3})}}
  else if(e.type==='rusalka'){
    // two walls of water cross where the hero stands; wounded, two more follow on the diagonals
    lanes(p.x,p.y,[0,Math.PI/2],{});if(w)lanes(p.x,p.y,[Math.PI/4,-Math.PI/4],{delay:.9,t:1})}
  else if(e.type==='koschei'){
    // deathly beams from his eyes, fanned around the hero
    const n=w?5:3,base=Math.atan2(p.y-e.y,p.x-e.x);for(let i=0;i<n;i++){const a=base+(i-(n-1)/2)*.38;Z({kind:'lane',x:e.x,y:e.y,a,len:W*1.2,w:46,t:1,dmg:dmg*1.6})}}
  else if(e.type==='licho'){
    // bad luck falls everywhere: one mark on the hero, the rest at random
    const n=w?10:7;Z({kind:'circle',x:p.x,y:p.y,r:72,t:1.3});for(let i=1;i<n;i++){const pt=freePoint(0);Z({kind:'circle',x:pt.x,y:pt.y,r:72,t:1.3+rng()*.4})}}
  else if(e.type==='smok'){
    // a river of fire towards the hero; wounded, a fan of three
    const base=Math.atan2(p.y-e.y,p.x-e.x),as=w?[base-.45,base,base+.45]:[base];for(const a of as)Z({kind:'lane',x:e.x,y:e.y,a,len:W*1.2,w:96,t:1,dmg:dmg*1.7})}
  else if(e.type==='marzanna'&&!e.p2){
    // ice spears along four lines through the hero
    lanes(p.x,p.y,[0,Math.PI/4,Math.PI/2,-Math.PI/4],{w:56,t:1.2,dmg:dmg*1.4})}
  else if(e.type==='marzanna'){
    // winter takes the whole room: only three small patches of warmth are safe
    const spots=[];for(let i=0;i<3;i++){let s;for(let j=0;j<30;j++){const a=rng()*TAU,r=rand(120,260);s={x:clamp(p.x+Math.cos(a)*r,WALL+80,W-WALL-80),y:clamp(p.y+Math.sin(a)*r,WALL+80,H-WALL-80),r:72};if(!obstacles.some(o=>s.x>o.x-40&&s.x<o.x+o.w+40&&s.y>o.y-40&&s.y<o.y+o.h+40))break}spots.push(s)}
    Z({kind:'room',spots,t:2.3,dmg:dmg*2.2});e.deadlyT=w?rand(7,8.5):rand(9,11)}
  else Z({kind:'circle',x:p.x,y:p.y,r:90,t:1.1});
}
// The second deadly attacks, used by wounded bosses every other time.
function deadlySecond(e,Z,lanes,p,dmg){
  if(e.type==='boss'){
    // a ring of fire closes around the hero with one gap in it, and the middle burns too
    const n=10,gap=randi(0,n-1),off=rng()*TAU;Z({kind:'circle',x:p.x,y:p.y,r:62,t:1.3,dmg:dmg*1.4});
    for(let i=0;i<n;i++)if(i!==gap){const a=off+i*TAU/n;Z({kind:'circle',x:p.x+Math.cos(a)*135,y:p.y+Math.sin(a)*135,r:48,t:1.3,dmg:dmg*1.4})}}
  else if(e.type==='giant'){
    // the floor cracks in three rows: stand between them
    for(const dy of[-150,0,150])Z({kind:'lane',x:WALL,y:p.y+dy,a:0,len:W-WALL*2,w:72,t:1.2,dmg:dmg*1.3})}
  else if(e.type==='rusalka'){
    // a whirlpool opens under the hero: run, or dash out
    Z({kind:'circle',x:p.x,y:p.y,r:150,t:1.6,dmg:dmg*1.5})}
  else if(e.type==='koschei'){
    // bones rise everywhere but in two gaps
    const spots=[];for(let i=0;i<2;i++){let s;for(let j=0;j<30;j++){const a=rng()*TAU,r=rand(150,280);s={x:clamp(p.x+Math.cos(a)*r,WALL+80,W-WALL-80),y:clamp(p.y+Math.sin(a)*r,WALL+80,H-WALL-80),r:70};if(!obstacles.some(o=>s.x>o.x-40&&s.x<o.x+o.w+40&&s.y>o.y-40&&s.y<o.y+o.h+40))break}spots.push(s)}
    Z({kind:'room',spots,t:2.2,dmg:dmg*1.6})}
  else if(e.type==='licho'){
    // two big evil eyes, one on the hero and one beside; then two more where the hero went
    for(let i=0;i<4;i++){const a=rng()*TAU,o=i%2?160:0;Z({kind:'circle',x:p.x+Math.cos(a)*o,y:p.y+Math.sin(a)*o,r:105,t:1.2,delay:i<2?0:.85,follow:i===2,dmg:dmg*1.5})}}
  else if(e.type==='smok'){
    // a beat of his wings throws back everything around him, and fire follows the hero
    Z({kind:'circle',x:e.x,y:e.y,r:180,t:1.1,dmg:dmg*1.4});const a=Math.atan2(p.y-e.y,p.x-e.x);Z({kind:'lane',x:e.x,y:e.y,a,len:W*1.2,w:80,t:1.3,dmg:dmg*1.5})}
}
function drawDangers(){
  const now=performance.now();
  for(const z of dangers){
    if(z.delay>0)continue;
    const k=z.struck?1:1-z.t/z.t0,blink=!z.struck&&z.t<.35&&Math.floor(now/60)%2===0,a=z.struck?z.flash/.3*.7:.12+k*.28+(blink?.25:0);
    ctx.save();ctx.fillStyle=`rgba(${z.c},${a.toFixed(3)})`;ctx.strokeStyle=`rgba(${z.c},${Math.min(1,.5+k*.5).toFixed(3)})`;ctx.lineWidth=4;
    if(z.kind==='circle'){
      pix(z.x,z.y,z.r,4,(dx,dy,ix,iy)=>{const d=Math.hypot(dx,dy);if(d>z.r)return null;if(d<z.r*k||d>z.r-6)return ctx.fillStyle;return(ix+iy)%2?null:ctx.fillStyle});
      pixRing(z.x,z.y,z.r,4,4,ctx.strokeStyle)}
    else if(z.kind==='lane'){
      ctx.translate(z.x,z.y);ctx.rotate(z.a);ctx.fillRect(0,-z.w/2,z.len,z.w);ctx.fillStyle=`rgba(${z.c},${(.25+k*.35).toFixed(3)})`;ctx.fillRect(0,-z.w/2*k,z.len,z.w*k);
      ctx.strokeRect(0,-z.w/2,z.len,z.w)}
    else{
      ctx.beginPath();ctx.rect(WALL,WALL,W-WALL*2,H-WALL*2);for(const s of z.spots){ctx.moveTo(s.x+s.r,s.y);ctx.arc(s.x,s.y,s.r,0,TAU,true)}ctx.fill('evenodd');
      if(!z.struck)for(const s of z.spots){pixGlow(ctx,s.x,s.y,s.r,'255,200,120',.35,4,3);pixRing(s.x,s.y,s.r,4,4,'rgba(255,214,140,.95)')}}
    ctx.restore()}
}
