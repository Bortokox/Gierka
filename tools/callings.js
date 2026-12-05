// Calling balance check: the bot plays each calling with the matching build, next to a Wanderer playing the same build,
// and prints how deep each got on average and how many closed the gate. Needs Node and Playwright.
//   node tools/callings.js [runs per row=8] [difficulty=hero] [pages=4]
const path=require('path'),{chromium}=require('playwright');
const ROWS=[['wanderer','str'],['warrior','str'],['wanderer','dex'],['archer','dex'],['volkhv','dex'],['wanderer','mag'],['mage','mag'],['runeblade','mag'],['runeblade','str'],['volkhv','mag']];
(async()=>{
  const runs=+process.argv[2]||8,diffK=process.argv[3]||'hero',nPages=+process.argv[4]||4;
  const b=await chromium.launch(),jobs=[];for(const r of ROWS)for(let i=0;i<runs;i++)jobs.push(r);
  const res={};let errs=[];
  const worker=async()=>{const pg=await b.newPage();pg.on('pageerror',e=>errs.push(e.message));
    await pg.goto('file://'+path.resolve(__dirname,'../index.html'));await pg.waitForTimeout(300);await pg.addScriptTag({path:path.join(__dirname,'bot.js')});
    while(jobs.length){const [c,bd]=jobs.shift();
      const r=await pg.evaluate(([c,bd,df])=>{for(const k in CALL_NEED)CALL_NEED[k]=()=>true;calling=c;const r=botRun(bd,df,34);return{reached:r.reached,won:r.reached>30}},[c,bd,diffK]);
      (res[c+'/'+bd]=res[c+'/'+bd]||[]).push(r)}
    await pg.close()};
  await Promise.all(Array.from({length:nPages},worker));
  for(const[c,bd]of ROWS){const a=res[c+'/'+bd]||[],avg=a.reduce((s,x)=>s+x.reached,0)/a.length,w=a.filter(x=>x.won).length,med=[...a].sort((x,y)=>x.reached-y.reached)[a.length>>1].reached;
    console.log(`${c.padEnd(10)} ${bd}  average level ${avg.toFixed(1).padStart(4)}  median ${String(med).padStart(2)}  gate closed ${w}/${a.length}`)}
  if(errs.length)console.log('page errors:',errs.slice(0,5));await b.close();
})();
