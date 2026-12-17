// Sound effects and procedural folk music, synthesized with Web Audio.
'use strict';
// ---------- sound (synthesized with Web Audio, no files) ----------
const Sfx={ac:null,out:null,noiseBuf:null,muted:false,last:{},
  init(){
    if(this.ac){if(this.ac.state==='suspended')this.ac.resume();return}
    try{const AC=window.AudioContext||window.webkitAudioContext;this.ac=new AC();this.out=this.ac.createGain();this.out.gain.value=.35;this.out.connect(this.ac.destination);
      const len=this.ac.sampleRate;this.noiseBuf=this.ac.createBuffer(1,len,len);const ch=this.noiseBuf.getChannelData(0);for(let i=0;i<len;i++)ch[i]=Math.random()*2-1}catch(e){this.ac=null}
  },
  env(g,t,dur,vol){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(0.0001,t+dur)},
  tone(f,dur,{type='square',vol=.2,to=0,delay=0}={}){
    const a=this.ac,t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
    if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);this.env(g,t,dur,vol);o.connect(g).connect(this.out);o.start(t);o.stop(t+dur+.02);
  },
  noise(dur,{vol=.2,type='bandpass',f=1000,to=0,q=1,delay=0}={}){
    const a=this.ac,t=a.currentTime+delay,s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=this.noiseBuf;
    fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f,t);if(to)fl.frequency.exponentialRampToValueAtTime(to,t+dur);
    this.env(g,t,dur,vol);s.connect(fl).connect(g).connect(this.out);s.start(t,Math.random()*.5);s.stop(t+dur+.02);
  },
  play(name){
    if(!this.ac||this.muted)return;const now=performance.now();if(now-(this.last[name]||0)<40)return;this.last[name]=now;
    const T=(...a)=>this.tone(...a),N=(...a)=>this.noise(...a);
    switch(name){
      case'swing':N(.13,{vol:.22,f:900,to:3200,q:2});break;
      case'swing2':N(.12,{vol:.22,f:1200,to:4200,q:2.5});break;
      case'swing3':N(.17,{vol:.26,f:600,to:2600,q:1.6});T(180,.1,{type:'triangle',vol:.06,to:90});break;
      case'thunk':N(.05,{vol:.18,type:'lowpass',f:1600,to:500});T(300,.05,{type:'triangle',vol:.1,to:140});break;
      case'bigboom':T(60,.45,{type:'sine',vol:.4,to:28});N(.5,{vol:.2,type:'lowpass',f:300,to:60});break;
      case'thud':N(.08,{vol:.28,type:'lowpass',f:900,to:200});T(110,.08,{type:'sine',vol:.22,to:55});break;
      case'bow':T(700,.12,{type:'triangle',vol:.16,to:220});N(.05,{vol:.08,type:'highpass',f:3000});break;
      case'cast':T(300,.22,{type:'sine',vol:.18,to:950});T(450,.22,{type:'triangle',vol:.06,to:1400});break;
      case'boom':N(.45,{vol:.45,type:'lowpass',f:1400,to:90});T(130,.35,{type:'sine',vol:.3,to:40});break;
      case'heart':T(62,.13,{type:'sine',vol:.5,to:44});T(58,.13,{type:'sine',vol:.38,to:40,delay:.2});break;
      case'sting':T(196,.6,{type:'sawtooth',vol:.09,to:185});T(208,.6,{type:'sawtooth',vol:.08,to:196});N(.3,{vol:.12,type:'lowpass',f:600,to:120});break;
      case'hit':T(230,.06,{vol:.08,to:120});break;
      case'crit':T(900,.09,{vol:.1,to:450});T(230,.06,{vol:.08,to:120});break;
      case'kill':N(.16,{vol:.18,f:700,to:200,q:3});T(320,.15,{type:'triangle',vol:.12,to:70});break;
      case'hurt':T(220,.22,{type:'sawtooth',vol:.22,to:70});N(.12,{vol:.12,type:'lowpass',f:900});break;
      case'dodge':T(900,.1,{type:'sine',vol:.15,to:1500});break;
      case'block':T(1200,.18,{type:'triangle',vol:.18});T(1800,.12,{type:'sine',vol:.1,delay:.03});break;
      case'pickup':T(660,.07,{type:'sine',vol:.15});T(990,.09,{type:'sine',vol:.15,delay:.06});break;
      case'nomana':T(150,.1,{vol:.12});break;
      case'eshot':T(520,.06,{vol:.05,to:300});break;
      case'deflect':T(1500,.06,{type:'triangle',vol:.12,to:900});break;
      case'dash':N(.15,{vol:.18,type:'highpass',f:600,to:4000});break;
      case'wave':N(.2,{vol:.14,f:500,to:2200,q:4});break;
      case'thorns':N(.12,{vol:.16,f:2500,q:6});T(400,.1,{vol:.08,to:200});break;
      case'windup':T(70,.65,{type:'sawtooth',vol:.18,to:180});break;
      case'burst':N(.3,{vol:.3,type:'lowpass',f:2000,to:200});T(160,.25,{type:'square',vol:.12,to:60});break;
      case'spawn':T(200,.25,{type:'sine',vol:.06,to:500});break;
      case'clear':[392,523,659,784].forEach((f,i)=>T(f,.18,{type:'triangle',vol:.16,delay:i*.08}));break;
      case'select':T(523,.1,{type:'triangle',vol:.16});T(784,.16,{type:'triangle',vol:.16,delay:.08});break;
      case'relic':[523,659,784,1047,1319].forEach((f,i)=>T(f,.22,{type:'sine',vol:.15,delay:i*.07}));break;
      case'revive':[262,330,392,523,659,784].forEach((f,i)=>T(f,.25,{type:'triangle',vol:.16,delay:i*.06}));break;
      case'dead':[392,330,262,196,131].forEach((f,i)=>T(f,.3,{type:'sawtooth',vol:.14,delay:i*.15}));break;
      case'combo':[659,880,1175].forEach((f,i)=>T(f,.12,{type:'square',vol:.1,delay:i*.05}));break;
      case'combohit':N(.25,{vol:.3,f:1500,to:300,q:2});T(880,.2,{type:'sawtooth',vol:.12,to:220});break;
      case'coin':T(988,.06,{type:'square',vol:.1});T(1319,.14,{type:'square',vol:.1,delay:.06});break;
      case'reel':T(rand(500,900),.03,{type:'square',vol:.06});break;
      case'win':[523,659,784,1047,784,1047].forEach((f,i)=>T(f,.15,{type:'square',vol:.12,delay:i*.08}));break;
      case'lose':[330,262,196].forEach((f,i)=>T(f,.25,{type:'sawtooth',vol:.12,delay:i*.12}));break;
      case'mimic':N(.3,{vol:.25,type:'lowpass',f:600});T(110,.4,{type:'sawtooth',vol:.18,to:60});break;
      case'react':N(.3,{vol:.3,f:2500,to:400,q:1.5});T(1200,.15,{type:'sawtooth',vol:.08,to:300});break;
      case'door':T(98,.5,{type:'sawtooth',vol:.12,to:65});N(.4,{vol:.12,type:'lowpass',f:500});break;
      case'curse':[220,208,196,185].forEach((f,i)=>T(f,.3,{type:'sawtooth',vol:.1,delay:i*.1}));break;
      case'shop':T(784,.08,{type:'triangle',vol:.14});T(1175,.12,{type:'triangle',vol:.14,delay:.07});break;
      case'spikes':N(.12,{vol:.2,type:'highpass',f:2500});T(1600,.08,{type:'square',vol:.07,to:700});break;
      case'goose':T(440,.12,{type:'square',vol:.1,to:330});T(330,.16,{type:'square',vol:.08,to:250});break;
      case'flame':N(.6,{vol:.22,type:'lowpass',f:700,to:1800});break;
      case'hawkcry':T(1800,.25,{type:'sawtooth',vol:.07,to:1200});T(2200,.18,{type:'triangle',vol:.06,to:1500,delay:.12});break;
      case'whirl':N(.35,{vol:.22,f:400,to:2400,q:3});N(.25,{vol:.15,f:2400,to:500,q:3,delay:.15});break;
      case'rage':T(80,.4,{type:'sawtooth',vol:.18,to:160});N(.3,{vol:.15,type:'lowpass',f:900});break;
      case'wall':[392,523,392,523].forEach((f,i)=>T(f,.08,{type:'square',vol:.07,delay:i*.06}));N(.2,{vol:.1,type:'highpass',f:3000});break;
      case'ready':T(1568,.08,{type:'sine',vol:.07});T(2093,.12,{type:'sine',vol:.06,delay:.06});break;
      case'rune':T(1320,.12,{type:'sine',vol:.12});T(1760,.18,{type:'sine',vol:.1,delay:.1});break;
      case'frost':N(.35,{vol:.28,f:4000,to:900,q:2});T(2200,.25,{type:'triangle',vol:.08,to:1100});break;
      case'noon':T(1760,.5,{type:'sine',vol:.08,to:1650});T(2640,.45,{type:'sine',vol:.05,delay:.1});N(.5,{vol:.06,type:'highpass',f:5000});break;
      case'domowik':T(140,.12,{type:'square',vol:.1,to:110});T(170,.14,{type:'square',vol:.08,to:120,delay:.13});break;
      case'fate':[392,466,587,698,587].forEach((f,i)=>T(f,.4,{type:'triangle',vol:.1,delay:i*.12}));break;
      case'thunder':N(.6,{vol:.35,type:'lowpass',f:3000,to:120});T(90,.5,{type:'sawtooth',vol:.12,to:40});break;
      case'soul':T(600,.3,{type:'sine',vol:.08,to:1200});T(900,.3,{type:'sine',vol:.05,to:1800,delay:.05});break;
      case'devil':T(110,.5,{type:'sawtooth',vol:.12,to:55});T(233,.4,{type:'square',vol:.06,to:116,delay:.15});N(.3,{vol:.1,type:'lowpass',f:400,delay:.1});break;
      case'parry':T(2000,.08,{type:'square',vol:.12,to:1200});N(.06,{vol:.15,type:'highpass',f:4000});break;
      case'teleport':T(400,.2,{type:'sine',vol:.15,to:1600});T(1600,.15,{type:'sine',vol:.08,to:400,delay:.05});break;
      case'ghost':T(330,.8,{type:'sine',vol:.12,to:220});T(495,.8,{type:'sine',vol:.06,to:330});break;
      case'bash':N(.12,{vol:.25,type:'lowpass',f:800});T(120,.12,{vol:.15,to:60});break;
      case'affinity':[440,554,659].forEach((f,i)=>T(f,.14,{type:'triangle',vol:.14,delay:i*.06}));break;
      case'secret':[784,988,1175,1568].forEach((f,i)=>T(f,.18,{type:'triangle',vol:.13,delay:i*.07}));N(.4,{vol:.08,type:'highpass',f:5000});break;
      case'crack':N(.18,{vol:.3,type:'lowpass',f:600});T(90,.15,{vol:.15,to:50});break;
      case'boss':T(55,1.2,{type:'sawtooth',vol:.2,to:110});N(1,{vol:.12,type:'lowpass',f:400});break;
    }
  }
};
Sfx.muted=lsGet('gierka_muted')==='1';
// procedural folk music: a buzzing drone, a plucked melody in a folk mode, and a frame drum that joins in when the fight heats up
const Music={on:true,bus:null,dr:null,step:0,next:0,inten:0,vol:-1,lastRoot:0,A:null,B:null,
  init(){const a=Sfx.ac;this.bus=a.createGain();this.bus.gain.value=0;this.bus.connect(a.destination);
    const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=480;const dg=a.createGain();dg.gain.value=.028;lp.connect(dg).connect(this.bus);
    this.dr=[0,1].map(i=>{const o=a.createOscillator();o.type='sawtooth';o.frequency.value=i?110:73.4;o.connect(lp);o.start();return o})},
  target(){if(state==='dead')return 0;if(!enemies||state==='title'||state==='village')return .12;if(enemies.some(isBoss))return 1;const busy=enemies.length+pending.length+spawnQueue.length;return busy?.55+Math.min(.25,enemies.length*.03):.12},
  root(){if(realm)return REALMS[realm].root;return[146.83,164.81,130.81,110,174.61][Math.floor(((level||1)-1)/5)%5]},
  scale(){return enemies&&enemies.some(isBoss)?[0,2,3,5,7,8,11]:curse?[0,1,3,5,7,8,10]:[0,2,3,6,7,9,10]},
  phrase(dens){const ph=[];let d=Math.floor(Math.random()*5);for(let i=0;i<16;i++){if(i===0||Math.random()<dens){d=Math.max(-2,Math.min(9,d+[-2,-1,-1,0,1,1,2][Math.floor(Math.random()*7)]));ph.push(d)}else ph.push(null)}ph[14]=0;ph[15]=null;return ph},
  note(t,f,dur,type,vol,vib){const a=Sfx.ac,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
    if(vib){const l=a.createOscillator(),lg=a.createGain();l.frequency.value=5.5;lg.gain.value=f*.012;l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+dur+.05)}
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(this.bus);o.start(t);o.stop(t+dur+.05)},
  drum(t,vol,f){const a=Sfx.ac,s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=Sfx.noiseBuf;fl.type=f>1000?'highpass':'lowpass';fl.frequency.value=f;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+(f>1000?.05:.18));s.connect(fl).connect(g).connect(this.bus);s.start(t,Math.random()*.5);s.stop(t+.25);
    if(f<1000){const o=a.createOscillator(),og=a.createGain();o.type='sine';o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(42,t+.16);og.gain.setValueAtTime(vol*.9,t);og.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(og).connect(this.bus);o.start(t);o.stop(t+.22)}},
  playStep(t){
    const tg=this.target();if(tg<=0)return;const i=this.step%64,pos=i%16,I=this.inten;
    if(i===0||!this.A){this.A=this.phrase(.4+I*.35);this.B=this.phrase(.45+I*.35)}
    // While a boss's name card is up, only the drums play: a war march before the fight.
    if(typeof bossCard!=='undefined'&&bossCard&&state==='play'){if(pos%4===0)this.drum(t,pos%8===0?.3:.18,120);if(pos%2===1)this.drum(t,.05,3000);return}
    const deg=[this.A,this.A,this.B,this.A][Math.floor(i/16)][pos],sc=this.scale(),root=this.root();
    // A wounded boss: the tune doubles an octave up and the snare runs on every step.
    const rage=enemies&&enemies.some(e=>isBoss(e)&&e.wounded&&!e.dead);
    const fq=d=>root*2*Math.pow(2,(Math.floor(d/7)*12+sc[((d%7)+7)%7])/12);
    if(deg!=null){this.note(t,fq(deg),I>.8?.2:.34,'triangle',.07+I*.03);if(I>.8)this.note(t,fq(deg-2),.2,'square',.018,true);if(rage)this.note(t,fq(deg+7),.14,'square',.02)}
    if(rage&&pos%2===0)this.drum(t,.05,3000);
    if(I>.4&&(pos%8===0||pos%8===3||pos%8===6))this.drum(t,pos%8===0?.22:.12,150);
    if(I>.8&&pos%2===1)this.drum(t,.04,3000);
    if(I>.5&&pos%8===0)this.note(t,root*(pos===8?.75:.5),.32,'sawtooth',.03);
  },
  tick(){
    const a=Sfx.ac;if(!a||!Sfx.noiseBuf)return;if(!this.bus)this.init();
    const v=this.on&&!Sfx.muted?.6*SET.music/100:0;if(v!==this.vol){this.vol=v;this.bus.gain.setTargetAtTime(v,a.currentTime,.4)}if(!v)return;
    const r=this.root();if(r!==this.lastRoot){this.lastRoot=r;this.dr[0].frequency.setTargetAtTime(r/2,a.currentTime,.6);this.dr[1].frequency.setTargetAtTime(r*.75,a.currentTime,.6)}
    this.inten+=(this.target()-this.inten)*.02;
    const rage=enemies&&enemies.some(e=>isBoss(e)&&e.wounded&&!e.dead),spb=60/(92+this.inten*50+(rage?14:0))/2;if(this.next<a.currentTime)this.next=a.currentTime+.05;
    while(this.next<a.currentTime+.15){this.playStep(this.next);this.next+=spb;this.step++}
  }
};
const muteBtn=document.getElementById('mute');
function setMuted(m){Sfx.muted=m;muteBtn.textContent=tr('Sound: ','Dźwięk: ')+(m?tr('off','wył.'):tr('on','wł.'));lsSet('gierka_muted',m?'1':'0')}
setMuted(Sfx.muted);
muteBtn.addEventListener('click',()=>{Sfx.init();setMuted(!Sfx.muted);muteBtn.blur()});
const musicBtn=document.getElementById('music');
function setMusic(m){Music.on=m;musicBtn.textContent=tr('Music: ','Muzyka: ')+(m?tr('on','wł.'):tr('off','wył.'));lsSet('gierka_music',m?'1':'0')}
setMusic(lsGet('gierka_music')!=='0');
musicBtn.addEventListener('click',()=>{Sfx.init();setMusic(!Music.on);musicBtn.blur()});
addEventListener('pointerdown',()=>Sfx.init(),{capture:true});
addEventListener('keydown',()=>Sfx.init(),{capture:true});
