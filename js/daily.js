// The daily dungeon's board of today's tries in this browser, and a result to share in a chat.
'use strict';
function dailyRuns(){return chron.runs.filter(r=>r.daily&&r.date===dailyKey).sort((a,b)=>b.level-a.level||(b.won-a.won)||a.time-b.time)}
function dailyBoard(){
  const runs=dailyRuns();if(!runs.length)return'';const me=player&&player.chronId;
  const rows=runs.slice(0,5).map((r,i)=>`<tr${r.id===me?' class="me"':''}><td>${i+1}.</td><td>${r.name}</td><td>${tr('level','poziom')} ${r.level}${r.won?' 🌸':''}</td><td>${r.kills}</td><td>${fmtTime(r.time)}</td></tr>`).join('');
  return`<div class="board"><h3>${tr("Today's tries","Dzisiejsze próby")} · ${runs.length}</h3><table><tr><th></th><th>${tr('Hero','Bohater')}</th><th>${tr('Reached','Poziom')}</th><th>${tr('Kills','Zabici')}</th><th>${tr('Time','Czas')}</th></tr>${rows}</table>
    <div class="fort"><button class="btn alt" data-share>${tr('Share the result','Udostępnij wynik')}</button></div></div>`;
}
// One square per level: green came through easily, yellow was close, red very close; a crown for a boss, a skull where the hero fell.
function shareText(){
  const p=player,r=rec(),e=chron.runs.find(x=>x.id===p.chronId)||{level,kills,time:0,won:false};
  const sq=r.lv.map(x=>x.boss?'👑':x.low<25?'🟥':x.low<60?'🟨':'🟩');sq.push(e.won?'🌸':state==='dead'?'💀':'🟩');
  const grid=[];for(let i=0;i<sq.length;i+=10)grid.push(sq.slice(i,i+10).join(''));
  let url='';try{if(/^https?:$/.test(location.protocol)&&window.top===window)url=location.origin+location.pathname}catch(_){}
  return[`${tr("Nawia's Gate","Brama Nawii")} · ${tr('daily dungeon','loch dnia')} ${dailyKey}`,
    `${CALLS[CALL()].name} · ${e.won?tr('Closed the gate','Brama zamknięta'):tr('Level','Poziom')+' '+e.level} · ${e.kills} ${tr('kills','zabitych')} · ${fmtTime(e.time)}`,
    ...grid,url].filter(Boolean).join('\n');
}
async function shareResult(btn){
  const text=shareText(),done=t=>{btn.textContent=t;Sfx.play('select')};
  try{if(touch.on&&navigator.share){await navigator.share({text});return done(tr('Shared','Udostępniono'))}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text);return done(tr('Copied, paste it in a chat','Skopiowano, wklej w czacie'))}catch(_){}
  const ta=document.createElement('textarea');ta.value=text;ta.readOnly=true;ta.rows=text.split('\n').length;ta.className='sharebox';btn.replaceWith(ta);ta.select();
}
overlay.addEventListener('click',e=>{const b=e.target.closest('[data-share]');if(b)shareResult(b)});
