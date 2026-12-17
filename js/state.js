// Saved progress, run state, the player, derived stats and run setup.
'use strict';
let best=lsNum('gierka_best');
let vil={silver:0,smith:0,shrine:0,herb:0};Object.assign(vil,lsJSON('gierka_village',{}));
const saveVil=()=>{lsSet('gierka_village',vil)};
const loadGraves=()=>lsJSON('gierka_graves',[]);
const dailyBest=()=>lsNum('gierka_daily_'+today());
// What every finished run keeps, whether the hero fell or closed the gate.
function saveBest(){if(level>best){best=level;lsSet('gierka_best',best)}}
function addGrave(g){const p=player,graves=loadGraves();graves.unshift({name:heroTitle(),level,legend:!!p.legend,gen:p.gen,diff:p.diff,...g});lsSet('gierka_graves',graves.slice(0,6))}
function saveDaily(){const db=Math.max(level,dailyBest());lsSet('gierka_daily_'+dailyKey,db);return db}
// Silver for the village: depth, bosses, secrets and a legend, plus a bonus (closing the gate gives 200).
function earnSilver(bonus=0){const p=player,n=Math.round((level*3+p.bosses*15+p.secrets*8+(p.legend?100:0)+bonus)*D().silver);vil.silver+=n;saveVil();return n}

// ---------- state ----------
let state='title',player,level,kills,enemies,projs,effects,pickups,particles,texts,obstacles,pending,spawnQueue,spawnTimer,hazards=[],gambling=false,doors=null,merchant=null,blasts=[],curse=null,pendingCurse=null,offer={},runLog=[],ghostRec=null,ghostLevel=-1,levelBoss=null,adapt=-1,lastAdapt=-1,bonusPick=false,bossOffer=null,daily=false,dailyKey='',seedCount=0,secret=null,illuCv=null,hunt=0,cleared,clearTimer,shake,flowTimer,banner,cards,relicCards,delayed,floorCv;
const blocked=new Uint8Array(GW*GH),flow=new Int16Array(GW*GH),bfsQ=new Int32Array(GW*GH);
const keys={},mouse={x:W/2,y:H/2,down:false};

function newPlayer(){const stats={str:1,dex:1,mag:1,luk:1},d=derived(stats);d.critMult=2;return{x:W/2,y:H/2,r:13,stats,d,hp:d.maxHp,mana:d.maxMana,weapon:0,cd:0,inv:0,aim:0,swing:0,relics:{},usedPhoenix:false,shieldCd:0,dashT:0,dashCd:0,dashX:0,dashY:0,fortune:1,mimicDebt:false,lastHitW:-1,comboWin:0,combo:-1,comboT:0,hpMult:1,fus:new Set(),swingN:0,arrowN:0,lastAtkW:-1,bosses:0,secrets:0,legend:false,name:'',aff:{str:0,dex:0,mag:0},affN:{str:0,dex:0,mag:0},usage:[0,0,0,0,0],scd:[0,0,0],srank:[0,0,0],sflash:[0,0,0],stolenSpell:-1,buff:{flame:0,hawk:0,rage:0},wardN:0,wallT:0,wallTick:0,casts:0,extraPick:0,combos:0,reactions:0,lastHitBy:'',jinxT:0,dashHit:new Set(),chillT:0,trapKills:0,ward:0,wardUp:false,spite:false,doom:false,metFate:false,noonCurse:null,riddles:new Set(),stolen:-1,god:null,godN:0,bardBoss:false,fern:false,pacts:0,debts:[],devilDmg:1,devilFortune:0,devilLife:false,devilCurses:0,collecting:null,sheep:false,house:'',gen:0,heirOf:null,feud:null,feudKills:0,realms:{}}}
const R=id=>player.relics[id]||0;
function recalc(){
  const old=player.d,d=derived(player.stats);callingMods(d);
  if(R('glass'))d.maxHp=Math.round(d.maxHp*.75);
  if(R('boots')){d.speed*=1.1;d.dashCd*=.6}
  if(R('club')){d.swordDmg*=1.6;d.axeDmg*=1.6;d.spearDmg*=1.6;d.bowDmg*=.5}
  if(R('comb')){d.atkSpeed*=1.3;d.speed*=1.3;d.maxHp=Math.round(d.maxHp*.8)}
  if(R('crown'))d.manaRegen*=.6;
  if(R('witch'))d.maxMana=Math.round(d.maxMana*.75);
  if(R('eye'))d.crit+=.25;
  if(R('anvil'))d.swordDmg*=1.15;if(R('wax'))d.dodge=Math.min(.4,d.dodge+.05);
  for(const f of FUSIONS)if(!player.fus.has(f.id)&&fusOk(player.stats,f)){player.fus.add(f.id);fusionNews.push(f);log(tr('Fusion awakened: ','Przebudziła się fuzja: ')+f.name)}
  if(fusionNews.length&&state==='play')flushFusion();
  d.maxHp+=10*V('herb');d.fortuneMax+=V('shrine')+(player.devilFortune||0);
  d.maxHp=Math.max(1,Math.round(d.maxHp*player.hpMult));
  d.critMult=R('clover')?2.5:2;
  player.d=d;
  if(d.maxHp>old.maxHp)player.hp+=d.maxHp-old.maxHp;
  player.hp=Math.min(player.hp,d.maxHp);player.mana=Math.min(player.mana,d.maxMana);player.fortune=Math.min(player.fortune,d.fortuneMax);
}
const V=k=>daily?0:vil[k]||0;
const heroTitle=()=>{const n=player.name||tr('A nameless hero','Bezimienny bohater');return n+' '+(PL&&heroF()?EPI_F:EPI)[domStat()]};
// Polish verbs and titles follow the hero: women's names here end in -a. gv('zginął','zginęła').
const heroF=()=>/a$/.test(String(player&&player.name||'').split(' ')[0]),gv=(m,f)=>heroF()?f:m;
const killerName=()=>player.lastHitBy?(ENAME[player.lastHitBy]||player.lastHitBy):tr('the dark','ciemność');
function fusionList(){const fl=FUSIONS.filter(f=>F(f.id));return fl.length?`<div class="rlist">${fl.map(f=>`<div><span><b style="color:${f.c}">${f.name}</b> · ${f.desc}</span></div>`).join('')}</div>`:''}
const dmgMult=()=>(player.devilDmg||1)*(1+.05*V('smith'))*(R('glass')?1.4:1)*(R('berserk')&&player.hp<player.d.maxHp*.4?1.5:1);
function newGame(d=false){
  practice=false;daily=d;dailyKey=today();player=newPlayer();level=1;kills=0;runLog=[];lastAdapt=-1;pendingCurse=null;bonusPick=false;hunt=0;
  player.name=NAMES[Math.floor(Math.random()*NAMES.length)];applyDiff();applyCalling();recalc();player.hp=player.d.maxHp;player.fortune=Math.min(player.d.fortuneMax,1+V('shrine'));
  player.spite=dom.grudge>=3;rollFern();rollSeason();rollSheep();startHeir();
  ghostRec=daily?null:loadGhost();ghostLevel=-1;
  if(ghostRec&&ghostRec.level>=3){const c=[];for(let l=2;l<=Math.min(ghostRec.level,14);l++)if(l%5)c.push(l);ghostLevel=c[Math.floor(Math.random()*c.length)]}
  startLevel();runPerks();
}
function reseed(tag){rng=daily?mulberry32(hashStr(dailyKey+'|'+tag+'|'+(seedCount++))):Math.random}
const log=t=>runLog.push({lv:level,t});
function loadGhost(){return lsJSON('gierka_ghost',null)}
function saveGhost(){if(level<3)return;const rel=RELIC_IDS.filter(id=>R(id)&&!RELICS[id].boss);lsSet('gierka_ghost',{level,stats:player.stats,relics:rel,weapon:[0,1,2,0,0][favIdx()],name:heroTitle()})}
// The weapon used most (spells count as magic), the one the dungeon adapts to, and the share of hits that trained a stat.
function favIdx(){const u=player.usage;let f=0;for(let i=1;i<u.length;i++)if(u[i]>u[f])f=i;return f}
const usageTot=()=>player.usage.reduce((a,b)=>a+b,0);
function adaptFav(){const u=player.usage,t=usageTot();if(t<40)return -1;const f=favIdx();return u[f]/t>.45?f:-1}
const statShare=s=>{const u=player.usage,t=usageTot();return t<20?0:u.reduce((a,n,i)=>a+(WSTAT[i]===s?n:0),0)/t};
const domStat=()=>STATS.reduce((a,k)=>player.stats[k]>player.stats[a]?k:a,'str');
function bossFor(n){if(n%5)return null;if(n===GATE_LEVEL)return'marzanna';if(n===5)return'boss';if(n>=10&&hunt===4)return'koschei';if(n===10)return'smok';return COUNTER[domStat()]}
