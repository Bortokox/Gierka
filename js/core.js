// Canvas, constants, small helpers and the seedable random number generator.
'use strict';
const W=960,H=640,WALL=24,CELL=32,GW=W/CELL,GH=H/CELL;
const cv=document.getElementById('game'),overlay=document.getElementById('overlay'),mainCtx=cv.getContext('2d');
// ctx points at the world layer while the room is drawn, and at the screen for the HUD.
let ctx=mainCtx;
let rng=Math.random;
const rand=(a,b)=>a+rng()*(b-a),randi=(a,b)=>Math.floor(rand(a,b+1));
const clamp=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2;
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return d};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=randi(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
// seeded random numbers for the daily dungeon
const hashStr=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const mulberry32=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// Saved data. localStorage can be missing or refuse writes (private browsing, a full disk), so every read and write
// goes through these and fails quietly. lsSet stores strings as they are and anything else as JSON.
function lsGet(k,def=null){try{const v=localStorage.getItem(k);return v===null?def:v}catch(e){return def}}
const lsNum=k=>+lsGet(k,0)||0;
function lsJSON(k,def,reviver){try{const v=localStorage.getItem(k);return v===null?def:JSON.parse(v,reviver)??def}catch(e){return def}}
function lsSet(k,v){try{localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));return true}catch(e){return false}}
function lsDel(k){try{localStorage.removeItem(k)}catch(e){}}
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
