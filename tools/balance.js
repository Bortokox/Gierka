// Balance check: a bot plays full runs headlessly and prints, for every level, how long the room took
// and how much of the hero's max HP was lost. Needs Node and Playwright (npm i -D playwright).
//   node tools/balance.js [runs=7] [difficulty=hero] [lastLevel=34]
// Builds rotate str, dex, mag, str, dex, mag, luk. "X" marks the level the hero died on.
const path=require('path'),{chromium}=require('playwright');
(async()=>{
  const runs=+process.argv[2]||7,diffK=process.argv[3]||'hero',last=+process.argv[4]||34;
  const b=await chromium.launch(),pg=await b.newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.resolve(__dirname,'../index.html'));await pg.waitForTimeout(300);
  await pg.addScriptTag({path:path.join(__dirname,'bot.js')});
  // keep the player's own saves out of it
  await pg.evaluate(()=>{const keep={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);keep[k]=localStorage.getItem(k)}window.__keep=keep});
  let reached=0;
  for(let i=0;i<runs;i++){const build=['str','dex','mag','str','dex','mag','luk'][i%7];
    const r=await pg.evaluate(([bd,df,l])=>botRun(bd,df,l),[build,diffK,last]);if(r.reached>30)reached++;
    console.log(build.padEnd(4),'reached',String(r.reached).padStart(2),r.out.map(o=>`${o.lv}:${o.t}s/${o.lost??'-'}${o.died?'X':''}${o.stuck?' STUCK':''}`).join(' '))}
  console.log(`${reached}/${runs} runs closed the gate on ${diffK}`);
  await pg.evaluate(()=>{localStorage.clear();for(const[k,v]of Object.entries(window.__keep))localStorage.setItem(k,v)});
  if(errs.length)console.log('page errors:',errs.slice(0,5));await b.close();
})();
