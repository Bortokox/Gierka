// Player actions and combat: weapons, dash, hits, reactions, kills and damage.
'use strict';
function setWeapon(i){
  const p=player;if(i===p.weapon||!canUse(i))return;if(i===p.stolen){addText(p.x,p.y-30,tr('The Kikimora has it!','Kikimora ją ma!'),'#a8d890',13);return}const prev=p.weapon;p.weapon=i;
  if(p.comboWin>0&&p.lastHitW===prev&&i===nextW(prev)){p.combo=i;p.comboT=COMBO_ARMED;const c=COMBOS[i];
    addText(p.x,p.y-34,c.name+'!',c.c,15);burst(p.x,p.y,c.c,14,160,3);Sfx.play('combo')}
  else if(p.combo!==i)p.combo=-1;
}
function dash(){
  const p=player,s=p.stats;if(p.dashCd>0||p.dashT>0)return;
  let[mx,my]=moveAxis();
  if(!mx&&!my){mx=Math.cos(p.aim);my=Math.sin(p.aim)}const l=Math.hypot(mx,my);
  p.dashX=mx/l;p.dashY=my/l;p.dashCd=p.d.dashCd;
  if(s.mag>Math.max(s.str,s.dex,s.luk)){
    // Magic: blink through obstacles
    const max=140+s.mag*5;let tx=p.x,ty=p.y;burst(p.x,p.y,'#7d9bff',16,160,3);
    for(let t=8;t<=max;t+=8){const x=p.x+p.dashX*t,y=p.y+p.dashY*t;if(x<WALL+p.r||x>W-WALL-p.r||y<WALL+p.r||y>H-WALL-p.r)break;if(!inObstacle(x,y,p.r)){tx=x;ty=y}}
    p.x=tx;p.y=ty;p.inv=Math.max(p.inv,.3);burst(p.x,p.y,'#c9b6ff',20,180,3);Sfx.play('teleport');
  }else{
    // Dexterity: longer and safer. Strength: bash enemies you pass through.
    const dur=.14+Math.min(.12,s.dex*.008);p.dashT=dur;p.dashHit=new Set();p.inv=Math.max(p.inv,dur+.08+Math.min(.2,s.dex*.01));Sfx.play('dash');
  }
  if(rng()<Math.min(.4,s.luk*.04)){p.dashCd=0;addText(p.x,p.y-30,tr('Lucky!','Fart!'),'#ffd45e',13)}
}

// ---------- combat ----------
function addText(x,y,text,c,size=14){texts.push({x,y,text,c,size,life:.8,max:.8})}
function burst(x,y,c,n,spd=160,size=3){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=Math.random()*spd,l=rand(.3,.7);particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:l,max:l,c,size:rand(size*.5,size)})}}
function hit(e,base,kx,ky,src,pure){
  if(e.dead)return;const p=player;
  if(e.type==='kiki'){kikiHit(e);return false}
  if(src!=null){if(R('eye')&&rng()<.12){addText(e.x+rand(-6,6),e.y-e.r,tr('miss','pudło'),'#aaa',12);return}p.lastHitW=src;p.comboWin=COMBO_WINDOW;p.usage[src]++;e.lastSrc=src;e.lastSpell=spellHitting}
  let dmg=base*dmgMult()*rand(.9,1.1);const crit=p.jinxT<=0&&rng()<p.d.crit;if(crit)dmg*=p.d.critMult;
  if(e.shockT>0)dmg*=1+.15*Math.max(1,R('shock'));
  if(e.type==='koschei'&&hunt===4)dmg*=1.5;
  if(p.bardBoss&&isBoss(e))dmg*=1.15;
  // a class's weapon hits feed its spells: 1 mana each, 2 for the axe with the Runestone
  if(src===p.weapon&&!spellHitting&&solo())p.mana=Math.min(p.d.maxMana,p.mana+1+(src===3&&R('rune')?1:0));
  if(src===2&&R('rune'))dmg*=1.1;
  if(src===1&&R('quiver')&&Math.hypot(e.x-p.x,e.y-p.y)>220)dmg*=1.35;
  dmg*=feudMult(e)*eliteArmor(e,src);
  const warded=e.type==='koschei'&&e.shieldT>0&&!isMelee(src)&&!pure;if(warded)dmg*=.2;
  dmg=Math.max(1,Math.round(dmg));
  recDealt(e,dmg);practiceHit(dmg);e.hp-=dmg;e.flash=.1;e.sqT=performance.now();if(crit)freeze(.035);if(dmg>=e.maxHp*.25&&!isBoss(e))freeze(.05);const k=Math.max(1-e.kb,crit&&isBoss(e)?.3:0);if(crit&&isBoss(e))e.flash=.18;e.kvx+=kx*k;e.kvy+=ky*k;
  if(!pure){
    if(R('frost'))e.slowT=1.5;
    if(R('ember')){e.burnDps=Math.max(e.burnT>0?e.burnDps:0,dmg*.25*R('ember')/2);e.burnT=2}
    if(R('shock'))e.shockT=2;
  }
  addText(e.x+rand(-6,6),e.y-e.r,warded?tr('warded','osłona'):crit?dmg+'!':String(dmg),warded?'#d2aaff':crit?'#ffd45e':'#fff',crit?19:14);burst(e.x,e.y,e.c,4,120,3);
  Sfx.play(crit?'crit':'hit');
  if(e.hp<=0)kill(e);else if(!pure)react(e);
  if(src!=null&&p.god==='perun'&&++p.godN%5===0)perunStrike(e);
  return crit;
}
const ring=(x,y,r,cs)=>effects.push({type:'boom',x,y,r,t:.35,max:.35,cs});
// elemental reactions: frost + fire = steam, fire + shock = overload, frost + shock = shatter
function react(e){
  if(e.reactCd>0||e.dead)return;const p=player,f=e.burnT>0,i=e.slowT>0,s=e.shockT>0;let name=null,c;
  const area=(r,dmg,kb,fn)=>{for(const o of enemies){if(o.dead)continue;const dx=o.x-e.x,dy=o.y-e.y,d=Math.hypot(dx,dy)||1;if(d<=r+o.r){hit(o,dmg,dx/d*kb,dy/d*kb,null,true);if(fn)fn(o)}}};
  if(i&&f){name=tr('Steam burst','Wybuch pary');c='#e8f4ff';e.burnT=0;ring(e.x,e.y,80,['255,255,255','220,232,245','200,214,230']);burst(e.x,e.y,'#e8f4ff',24,200,5);area(80,8+p.stats.mag*3,120,o=>o.slowT=2.5)}
  else if(f&&s){name=tr('Overload','Przeciążenie');c='#ffb347';e.burnT=0;e.shockT=0;ring(e.x,e.y,90,['255,240,160','255,170,60','255,110,40']);burst(e.x,e.y,'#ffd45e',30,260,4);area(90,12+(p.stats.str+p.stats.mag)*3,320);shake=Math.max(shake,8)}
  else if(i&&s){name=tr('Shatter','Roztrzaskanie');c='#9fe8ff';e.slowT=0;e.shockT=0;burst(e.x,e.y,'#c8f7ff',22,240,4);hit(e,e.maxHp*(isBoss(e)?.05:.2)/dmgMult(),0,0,null,true)}
  if(name){e.reactCd=2;p.reactions++;addText(e.x,e.y-e.r-20,name.toUpperCase(),c,15);Sfx.last.react=0;Sfx.play('react')}
}
function burnTick(e,amount,c){
  if(e.dead||e.type==='kiki')return;const dmg=Math.max(1,Math.round(amount));recDealt(e,dmg);e.hp-=dmg;c=c||'#ff9a3c';
  addText(e.x+rand(-8,8),e.y-e.r,String(dmg),c,12);burst(e.x,e.y,c,3,60,3);
  if(e.hp<=0)kill(e);
}
function kill(e){
  if(realmRise(e))return;
  if(e.type==='koschei'&&hunt<4&&!e.revived){e.revived=true;e.hp=e.maxHp*.5;e.shieldT=2;banner={text:tr('Deathless','Nieśmiertelny'),sub:tr('Koszczej cannot die while his needle is hidden','Koszczej nie może umrzeć, póki jego igła jest ukryta'),t:2.4};burst(e.x,e.y,'#d2aaff',40,260,4);Sfx.play('revive');return}
  const big=isBoss(e);
  if(R('mortar')&&e.lastSrc===2&&!big&&Math.random()<.05)pickups.push({x:e.x,y:e.y,type:'hp',t:12});
  e.dead=true;kills++;recKill(e);dieFx(e);if(big){freeze(.25);screenFlash('255,255,255',.5)}else if(e.type==='brute'||e.type==='mimic'||e.type==='ghost'||e.type==='boruta')freeze(.06);burst(e.x,e.y,e.c,big?70:18,big?320:200,4);shake=Math.max(shake,big?14:3);
  Sfx.play(big?'boom':'kill');
  const p=player,famine=curse==='noheal'||saltRoom();
  if(R('vamp')&&p.hp>0&&!famine){const h=3*R('vamp');p.hp=Math.min(p.d.maxHp,p.hp+h)}
  if(R('siphon'))p.mana=Math.min(p.d.maxMana,p.mana+5*R('siphon'));
  const st=WSTAT[e.lastSrc];if(st)gainAff(st,big?8:e.type==='brute'||e.type==='ghost'?2:1);
  const drops=famine?0:big?6:e.type==='brute'?(Math.random()<p.d.drop*2*(p.spite?.5:1)?1:0):(Math.random()<p.d.drop*(p.spite?.5:1)?1:0);
  // Healing herbs drop half as often as mana potions would suggest: a drop that rolls a herb is kept only half the time.
  for(let i=0;i<drops;i++){const hp=Math.random()<.55;if(hp&&Math.random()<.5)continue;pickups.push({x:e.x+rand(-20,20),y:e.y+rand(-20,20),type:hp?'hp':'mana',t:12})}
  if(e.type==='mimic'){if(relicPool().length)pickups.push({x:e.x,y:e.y,type:'relic',t:30});for(let i=0;i<2;i++)pickups.push({x:e.x+rand(-24,24),y:e.y+rand(-24,24),type:'coin',t:20})}
  else if(e.type==='ghost'){
    const own=((ghostRec&&ghostRec.relics)||[]).filter(id=>RELICS[id]&&R(id)<RELICS[id].max&&!(id==='phoenix'&&p.usedPhoenix));
    const id=own.length?own[Math.floor(Math.random()*own.length)]:null;if(id||relicPool().length)pickups.push({x:e.x,y:e.y,type:'relic',id,t:40});
    lsDel('gierka_ghost');const gn=(ghostRec&&ghostRec.name)||tr('a fallen hero','poległy bohater');ghostRec=null;banner={text:tr('Laid to rest','Spoczywa w pokoju'),sub:tr(`The ghost of ${gn} leaves a relic behind`,`Duch (${gn}) zostawia relikwię`),t:2};log(tr(`Laid the ghost of ${gn} to rest`,`Duch zaznał spokoju: ${gn}`));Sfx.play('ghost');
  }
  else if(!big&&relicPool().length&&Math.random()<.008+p.stats.luk*.003)pickups.push({x:e.x,y:e.y,type:'relic',t:20});
  if(e.type!=='mimic'&&Math.random()<(big?1:.02+p.stats.luk*.004))pickups.push({x:e.x+rand(-10,10),y:e.y+rand(-10,10),type:'coin',t:15});
  if(e.type==='kchest'){hunt=1;banner={text:tr('The iron chest breaks','Żelazna skrzynia pęka'),sub:tr('A hare leaps out and vanishes. Hunt it deeper in the cellar','Wyskakuje z niej zając i znika. Wytrop go głębiej w piwnicy'),t:2.8,keep:true};log(tr("Broke open Koschei's iron chest",'Rozbita żelazna skrzynia Koszczeja'));Sfx.play('crack')}
  if(e.type==='hare'){hunt=2;banner={text:tr('The hare is caught','Zając złapany'),sub:tr('A duck bursts out of it and flies away. Find it deeper down','Wylatuje z niego kaczka i odlatuje. Znajdź ją głębiej'),t:2.8,keep:true};log(tr('Caught the hare from the chest','Złapany zając ze skrzyni'))}
  if(e.type==='duck'){hunt=3;pickups.push({x:e.x,y:e.y,type:'egg',t:999});banner={text:tr('The duck falls','Kaczka spada'),sub:tr('It drops an egg','Upuszcza jajo'),t:2.4,keep:true};log(tr('Shot down the duck','Strącona kaczka'))}
  if(e.type==='koschei'&&hunt===4){hunt=5;p.legend=true;STATS.forEach(k=>p.stats[k]++);recalc();p.fortune=p.d.fortuneMax;banner={text:tr('The Deathless is dead','Nieśmiertelny nie żyje'),sub:tr('You broke the needle. +1 to every stat, and your name will be remembered','Igła złamana. +1 do każdej cechy, a twoje imię zostanie zapamiętane'),t:3.4,keep:true};log(tr("Broke Koschei's needle and slew the Deathless",'Złamana igła Koszczeja, Nieśmiertelny zabity'));springHint()}
  if(e.type==='kiki')kikiCaught();
  if(e.type==='boruta')borutaBeaten();
  realmKill(e);eliteDeath(e);if(e.elite)p.eliteKills=(p.eliteKills||0)+1;if(big)achBoss(e);
  feudKill(e);
  welesSoul(e);
  if(big){p.bosses++;buzz([60,40,140]);if(level%5===0)p.realms[level/5]=e.type;p.doom=false;p.bardBoss=false;log(tr(`Slew ${ENAME[e.type]}`,`Pokonany boss: ${ENAME[e.type]}`));storyBeat(e);const id=bossRelicFor(e.type);if(id)pickups.push({x:e.x,y:e.y,type:'brelic',id,t:60})}
  if(curse==='volatile'&&!big)blasts.push({x:e.x,y:e.y,t:.8,max:.8});
}
function damagePlayer(dmg,from){
  const p=player;if(p.inv>0||state!=='play')return;
  if(p.wardN>0){p.wardN--;p.inv=.5;addText(p.x,p.y-20,tr('Perun wards','Osłona Peruna'),'#9fe8ff',15);burst(p.x,p.y,'#9fe8ff',16,180,3);Sfx.play('block');return}
  if(R('shield')&&p.shieldCd<=0){p.shieldCd=8;p.inv=.5;addText(p.x,p.y-20,tr('Blocked','Blok'),'#ffe08a',15);burst(p.x,p.y,'#ffe08a',16,180,3);Sfx.play('block');return}
  if(p.wardUp){p.wardUp=false;p.inv=.6;addText(p.x,p.y-20,tr('Warded','Osłona'),'#e0b070',15);burst(p.x,p.y,'#c8a070',18,180,3);Sfx.play('block');return}
  if(Math.random()<.04*V('armor')){p.inv=.4;addText(p.x,p.y-20,tr('Armor','Pancerz'),'#c8d0e0',15);burst(p.x,p.y,'#c8d0e0',12,160,3);Sfx.play('block');return}
  if(p.jinxT<=0&&Math.random()<p.d.dodge){addText(p.x,p.y-20,tr('Dodge','Unik'),'#ffd45e',15);p.inv=.3;Sfx.play('dodge');return}
  dmg=Math.round(dmg*D().take*(p.buff&&p.buff.rage>0?.7:1));if(from)p.lastHitBy=from;
  if(R('crown')&&p.mana>=2){const a=Math.min(Math.ceil(dmg/2),Math.floor(p.mana/2));p.mana-=a*2;dmg-=a;addText(p.x+16,p.y-34,'-'+a*2+tr(' mana',' many'),'#7d9bff',13);if(dmg<=0){p.inv=.6;Sfx.play('block');return}}
  recTaken(dmg,from);buzz(35);p.hp-=dmg;p.inv=.6;shake=Math.max(shake,7);skarbFail();freeze(.06);screenFlash('255,40,40',.22);
  addText(p.x,p.y-20,'-'+dmg,'#ff5a5a',16);burst(p.x,p.y,'#ff5a5a',10,160,3);Sfx.play('hurt');
  if(R('thorns')){
    const td=15*R('thorns')+3*p.stats.str;effects.push({type:'thorn',x:p.x,y:p.y,r:100,t:.3,max:.3});Sfx.play('thorns');
    for(const e of enemies){const dx=e.x-p.x,dy=e.y-p.y,dist=Math.hypot(dx,dy)||1;if(dist<100+e.r)hit(e,td,dx/dist*300,dy/dist*300)}
  }
  if(p.hp<=0){
    if(p.devilLife){p.devilLife=false;p.hp=Math.round(p.d.maxHp*.5);p.inv=2;shake=12;burst(p.x,p.y,'#ff3b3b',60,300,5);banner={text:tr('Boruta keeps his word','Boruta dotrzymuje słowa'),sub:tr('You rise again. The devil laughs somewhere in the dark','Wstajesz znowu. Gdzieś w ciemności śmieje się diabeł'),t:2.4};Sfx.play('devil');log(tr("Rose again by Boruta's pact",'Powrót do życia dzięki paktowi z Borutą'));projs=projs.filter(q=>q.owner==='p');return}
    if(R('phoenix')){p.relics.phoenix=0;p.usedPhoenix=true;p.hp=Math.round(p.d.maxHp*.5);p.inv=2;shake=12;
      burst(p.x,p.y,'#ff7043',60,300,5);burst(p.x,p.y,'#ffd45e',30,200,4);banner={text:tr('Reborn','Odrodzenie'),sub:tr('The Firebird Feather burns away','Pióro Żar-ptaka spala się'),t:2};Sfx.play('revive');log(tr('Reborn from the Firebird Feather','Odrodzenie z Pióra Żar-ptaka'));
      for(const e of enemies){const dx=e.x-p.x,dy=e.y-p.y,dist=Math.hypot(dx,dy)||1;if(dist<160){e.kvx+=dx/dist*500*(1-e.kb);e.kvy+=dy/dist*500*(1-e.kb)}}
      projs=projs.filter(q=>q.owner==='p');return}
    if(p.fortune>=3){p.fortune=0;p.hp=Math.round(p.d.maxHp*.3);p.inv=2;shake=12;burst(p.x,p.y,'#ffd45e',60,300,5);banner={text:tr('Cheated death','Oszukana śmierć'),sub:tr('All your fortune is spent','Cała twoja fortuna przepadła'),t:2};Sfx.play('win');log(tr('Cheated death with fortune','Śmierć oszukana fortuną'));
      projs=projs.filter(q=>q.owner==='p');return}
    p.hp=0;burst(p.x,p.y,'#ece6d6',50,260,4);setState('dead')}
}
function attack(){
  const p=player,d=p.d,a=p.aim,ca=Math.cos(a),sa=Math.sin(a),combo=p.combo===p.weapon&&p.comboT>0;
  if(combo){p.combo=-1;p.combos++;recCombo(p.weapon)}
  const rb=F('rhythm')&&p.weapon<2&&p.lastAtkW>=0&&p.lastAtkW<2&&p.lastAtkW!==p.weapon?1.3:1;p.lastAtkW=p.weapon;if(rb>1)addText(p.x,p.y-30,tr('RHYTHM','RYTM'),'#ffb347',12);
  if(p.weapon===0){
    const range=R('club')?90:64,half=.95,blade=combo,flame=p.buff&&p.buff.flame>0;p.swing=.18;p.cd=.42/d.atkSpeed;
    effects.push({type:'slash',x:p.x,y:p.y,a,t:.18,max:.18,range,fire:blade||flame});
    if(blade){addText(p.x,p.y-34,tr('SPELLBLADE','ZAKLĘTE OSTRZE'),'#ff9a3c',16);Sfx.play('combohit');for(let i=-2;i<=2;i++){const aa=a+i*.4;hazards.push({x:p.x+Math.cos(aa)*56,y:p.y+Math.sin(aa)*56,r:22,t:3,max:3,tick:0})}}
    let hits=0;for(const e of enemies){const dx=e.x-p.x,dy=e.y-p.y,dist=Math.hypot(dx,dy)||1;
      if(dist-e.r<=range+p.r&&Math.abs(angDiff(Math.atan2(dy,dx),a))<=half+e.r/dist){hits++;const cr=hit(e,(d.swordDmg+(blade?d.spellDmg*.6:0))*rb*(flame?1.3:1)+(flame?spellPow('flame')*.3:0),dx/dist*260,dy/dist*260,0);if(cr&&F('brawler')&&!e.dead){e.pinT=Math.max(e.pinT,isBoss(e)?.3:1);addText(e.x,e.y-e.r-14,tr('STUN','OGŁUSZENIE'),'#ff9a6a',12)}if((blade||flame)&&!e.dead){e.burnT=3;e.burnDps=Math.max(e.burnDps,4+p.stats.mag*2)}if(R('anvil')&&!e.dead&&!isBoss(e))e.pinT=Math.max(e.pinT||0,.3)}}
    for(const q of projs)if(q.owner==='e'){const dx=q.x-p.x,dy=q.y-p.y,dist=Math.hypot(dx,dy);
      if(dist<=range+p.r+8&&Math.abs(angDiff(Math.atan2(dy,dx),a))<=half+.2){q.dead=true;burst(q.x,q.y,'#ffe9a8',6,140,2);Sfx.play('deflect')}}
    if(secret&&secret.kind==='str'&&!secret.open&&Math.hypot(secret.x-p.x,secret.y-p.y)<range+p.r+26)trySecret();
    Sfx.play(['swing','swing2','swing3'][p.swingN%3]);if(hits){freeze(blade?.09:.04+Math.min(2,hits-1)*.01);Sfx.play('thud');shake=Math.max(shake,blade?5:2)}
    p.swingN++;if(F('spellsword')&&p.swingN%3===0)miniBlast(p.x+ca*58,p.y+sa*58,48,d.spellDmg*.6,['240,225,255','190,140,255','150,100,230']);
    if(R('wave')){projs.push({owner:'p',type:'wave',src:0,x:p.x+ca*24,y:p.y+sa*24,vx:ca*520,vy:sa*520,r:16,dmg:d.swordDmg*.5*R('wave'),pierce:Infinity,bounce:0,hitSet:new Set(),life:.55});Sfx.play('wave')}
  }else if(p.weapon===1){
    const hawk=p.buff&&p.buff.hawk>0;p.cd=.5/d.atkSpeed*(hawk?.85:1);Sfx.play('bow');
    if(combo){addText(p.x,p.y-34,tr('PINNING SHOT','PRZYSZPILENIE'),'#ffd45e',16);Sfx.play('combohit')}
    p.arrowN++;const arc=F('arcanearrow')&&p.arrowN%4===0,twice=F('trick')&&rng()<.15;if(twice)addText(p.x,p.y-30,tr('TRICK SHOT','SZTUCZKA'),'#d0f080',12);
    const n=(1+2*R('split'))*(twice?2:1);
    for(let i=0;i<n;i++){const aa=a+(i-(n-1)/2)*.13,c2=Math.cos(aa),s2=Math.sin(aa);
      projs.push({owner:'p',type:'arrow',src:1,pin:combo,x:p.x+c2*18,y:p.y+s2*18,vx:c2*660,vy:s2*660,r:4,dmg:d.bowDmg*(combo?1.5:1)*rb*(hawk?1.2:1)+(hawk?spellPow('hawk')*.25:0),arcane:arc&&i===0,pierce:d.pierce+(hawk?2:0),bounce:R('ricochet'),hitSet:new Set(),life:1.5})}
  }else if(p.weapon>=3)heavyAttack(p,d,a);
  else{
    if(combo){detonate();}
    else if(p.mana<MANA_COST){p.cd=.3;addText(p.x,p.y-24,tr('Not enough mana','Za mało many'),'#7d9bff',13);Sfx.play('nomana');return}
    else p.mana-=MANA_COST;p.cd=.6/(1+p.stats.mag*.03);Sfx.play('cast');
    const tgt=Math.max(40,Math.hypot(mouse.x-p.x,mouse.y-p.y));
    projs.push({owner:'p',type:'orb',x:p.x+ca*18,y:p.y+sa*18,vx:ca*430,vy:sa*430,r:combo&&solo()?11:8,dmg:d.spellDmg,maxTrav:tgt,trav:0,life:3});
  }
}
// The axe (wide, slow and heavy) and the spear (long, quick and narrow): everything in the shape is hit.
function heavyAttack(p,d,a){
  const axe=p.weapon===3,rage=p.buff&&p.buff.rage>0,range=(axe?76:120)*(R('club')?1.3:1),half=axe?1.35:.3,famine=curse==='noheal'||saltRoom();
  p.swing=axe?.24:.16;p.cd=(axe?.56:.36)/d.atkSpeed/(rage?1.4:1);
  effects.push(axe?{type:'slash',x:p.x,y:p.y,a,t:.22,max:.22,range,half,fire:rage}:{type:'thrust',x:p.x,y:p.y,a,t:.15,max:.15,range,c:'255,255,255'});
  let hits=0;for(const e of enemies){const dx=e.x-p.x,dy=e.y-p.y,dist=Math.hypot(dx,dy)||1;
    if(dist-e.r<=range+p.r&&Math.abs(angDiff(Math.atan2(dy,dx),a))<=half+e.r/dist){hits++;const kb=axe?300:200;
      hit(e,(axe?d.axeDmg:d.spearDmg)*(rage?1.4:1)+(rage?spellPow('rage')*.3:0),dx/dist*kb,dy/dist*kb,p.weapon);
      if(rage&&axe&&!famine&&p.hp>0)p.hp=Math.min(d.maxHp,p.hp+2)}}
  if(axe)for(const q of projs)if(q.owner==='e'){const dx=q.x-p.x,dy=q.y-p.y,dist=Math.hypot(dx,dy);
    if(dist<=range+p.r+8&&Math.abs(angDiff(Math.atan2(dy,dx),a))<=half+.2){q.dead=true;burst(q.x,q.y,'#ffe9a8',6,140,2);Sfx.play('deflect')}}
  if(secret&&secret.kind==='str'&&!secret.open&&Math.hypot(secret.x-p.x,secret.y-p.y)<range+p.r+26)trySecret();
  Sfx.play(axe?'swing3':'swing2');if(hits){freeze(axe?.06+Math.min(3,hits-1)*.01:.03);Sfx.play('thud');shake=Math.max(shake,axe?4:2)}
}
function explode(x,y,mult=1,echo=false){
  const rad=player.d.spellRadius*(echo?.85:1);effects.push({type:'boom',x,y,r:rad,t:.35,max:.35,echo});burst(x,y,echo?'#c9b6ff':'#9fb4ff',26,rad*4,4);burst(x,y,'#ffffff',8,rad*2,3);shake=Math.max(shake,4);
  Sfx.last.boom=0;Sfx.play('boom');
  let n=0;for(const e of enemies){const dx=e.x-x,dy=e.y-y,dist=Math.hypot(dx,dy)||1;if(dist<=rad+e.r&&!e.dead){n++;hit(e,player.d.spellDmg*mult,dx/dist*200,dy/dist*200,2)}}
  if(n>=3&&!echo){freeze(.05+Math.min(4,n-3)*.01);Sfx.play('bigboom');shake=Math.max(shake,7)}
  if(!echo&&secret&&secret.kind==='mag'&&!secret.open&&rectCircleDist(secret.rect,x,y)<rad)trySecret();
  if(!echo&&F('wild')&&rng()<.3){const t=enemies.filter(e=>!e.dead&&Math.hypot(e.x-x,e.y-y)>rad);if(t.length){const e=t[randi(0,t.length-1)];delayed.push({t:.25,x:e.x,y:e.y,mult:1});addText(x,y-30,tr('WILD MAGIC','DZIKA MAGIA'),'#e08cff',13)}}
  if(!echo){for(let i=1;i<=R('echo');i++)delayed.push({t:.3*i,x,y});if(R('witch'))hazards.push({x,y,r:rad*.7,t:3,max:3,tick:.2,poison:true})}
}
function detonate(){
  const p=player;let n=0;addText(p.x,p.y-34,tr('DETONATION','DETONACJA'),'#9fb4ff',16);Sfx.play('combohit');
  for(const e of enemies){if(e.dead||e.arrows<=0)continue;n++;const k=e.arrows;e.arrows=0;
    effects.push({type:'boom',x:e.x,y:e.y,r:40+k*6,t:.35,max:.35,echo:true});burst(e.x,e.y,'#ffd45e',12+k*4,220,4);
    for(const o of enemies){const dx=o.x-e.x,dy=o.y-e.y,dist=Math.hypot(dx,dy)||1;if(dist<=40+k*6+o.r)hit(o,p.d.bowDmg*.6*k+p.d.spellDmg*.5,dx/dist*220,dy/dist*220)}}
  if(n){shake=Math.max(shake,8);Sfx.last.boom=0;Sfx.play('boom')}
}
function enemyShot(e,a,spd,dmg,c,r=5){if(projs.length>350){const i=projs.findIndex(q=>q.owner==='e');if(i>=0)projs.splice(i,1)}projs.push({owner:'e',x:e.x+Math.cos(a)*e.r,y:e.y+Math.sin(a)*e.r,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,r,dmg,c,life:4,from:e.type})}
function blink(e,dist){
  burst(e.x,e.y,e.c,14,160,3);
  for(let i=0;i<30;i++){const a=rng()*TAU,x=player.x+Math.cos(a)*dist,y=player.y+Math.sin(a)*dist;if(x>WALL+e.r&&x<W-WALL-e.r&&y>WALL+e.r&&y<H-WALL-e.r&&!inObstacle(x,y,e.r)){e.x=x;e.y=y;break}}
  burst(e.x,e.y,e.c,14,160,3);Sfx.play('teleport');
}
function reflectShot(q,e){const a=Math.atan2(player.y-q.y,player.x-q.x);projs.push({owner:'e',x:q.x,y:q.y,vx:Math.cos(a)*300,vy:Math.sin(a)*300,r:6,dmg:Math.min(30,8+level*1.2),c:'#d2aaff',life:3,from:'koschei'});
  burst(q.x,q.y,'#d2aaff',8,140,3);addText(e.x,e.y-e.r-12,tr('REFLECT','ODBICIE'),'#d2aaff',13);Sfx.play('deflect')}
function nearestEnemy(x,y,skip,maxD){let b=null,bd=maxD;for(const e of enemies){if(e.dead||e.type==='cage'||skip.has(e))continue;const d=Math.hypot(e.x-x,e.y-y);if(d<bd){bd=d;b=e}}return b}
