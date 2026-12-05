// Save codes: all progress in this browser as one line of text, to carry to another browser or phone.
// Settings and sound stay with each device. Compressed where the browser can, checked with a hash.
'use strict';
const SAVE_SKIP=new Set(['gierka_settings','gierka_music','gierka_muted']);
const saveKeys=()=>{const k=[];for(let i=0;i<localStorage.length;i++){const n=localStorage.key(i);if(n&&n.startsWith('gierka_')&&!SAVE_SKIP.has(n))k.push(n)}return k.sort()};
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode(...u8.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64=t=>{const s=atob(t.replace(/-/g,'+').replace(/_/g,'/'));const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
async function pipe(u8,stream){return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(stream)).arrayBuffer())}
async function makeSaveCode(){
  const data={};for(const k of saveKeys())data[k]=localStorage.getItem(k);
  const json=JSON.stringify(data),raw=new TextEncoder().encode(json),chk=hashStr(json).toString(36);
  if(typeof CompressionStream==='function')try{return`NAWIA2.${b64(await pipe(raw,new CompressionStream('gzip')))}.${chk}`}catch(_){}
  return`NAWIA1.${b64(raw)}.${chk}`;
}
// Returns the saved keys, or throws with a message for the player.
async function readSaveCode(code){
  const bad=()=>new Error(tr('That is not a whole save code. Copy all of it and try again.','To nie jest cały kod zapisu. Skopiuj go w całości i spróbuj ponownie.'));
  const m=/^NAWIA([12])\.([A-Za-z0-9_-]+)\.([a-z0-9]+)$/.exec(String(code).replace(/\s+/g,''));if(!m)throw bad();
  let raw;try{raw=unb64(m[2]);if(m[1]==='2'){if(typeof DecompressionStream!=='function')throw new Error(tr('This browser cannot read this code. Try a newer browser.','Ta przeglądarka nie odczyta tego kodu. Spróbuj nowszej.'));raw=await pipe(raw,new DecompressionStream('gzip'))}}catch(e){throw e.message&&!/atob|base64|invalid/i.test(e.message)?e:bad()}
  const json=new TextDecoder().decode(raw);if(hashStr(json).toString(36)!==m[3])throw bad();
  const data=JSON.parse(json);if(!data||typeof data!=='object'||Object.keys(data).some(k=>!k.startsWith('gierka_')))throw bad();
  return data;
}
function applySave(data){for(const k of saveKeys())localStorage.removeItem(k);for(const[k,v]of Object.entries(data))if(!SAVE_SKIP.has(k))localStorage.setItem(k,v)}
function saveRow(){
  return`<div class="set" id="saverow"><span><b>${tr('Save code','Kod zapisu')}</b>${tr('Move your village, family, Book, Chronicle and saved run to another browser or phone','Przenieś wioskę, ród, Księgę, Kronikę i zapisaną wyprawę do innej przeglądarki lub na telefon')}</span>
    <div class="fort"><button class="btn alt" data-save="copy">${tr('Copy my save code','Skopiuj mój kod')}</button><button class="btn alt" data-save="load">${tr('Load a save code','Wczytaj kod')}</button></div></div>`;
}
overlay.addEventListener('click',async e=>{
  const b=e.target.closest('[data-save]');if(!b)return;const row=document.getElementById('saverow'),act=b.dataset.save;
  const msg=(t,c='#9df59d')=>{let p=row.querySelector('.savemsg');if(!p){p=document.createElement('p');p.className='savemsg';row.appendChild(p)}p.style.color=c;p.textContent=t};
  if(act==='copy'){const code=await makeSaveCode();let ta=row.querySelector('textarea.sharebox');
    try{await navigator.clipboard.writeText(code);msg(tr(`Copied (${code.length} characters). Paste it into Settings on the other device.`,`Skopiowano (${code.length} znaków). Wklej go w Ustawieniach na drugim urządzeniu.`))}
    catch(_){if(!ta){ta=document.createElement('textarea');ta.className='sharebox';ta.readOnly=true;ta.rows=3;row.appendChild(ta)}ta.value=code;ta.select();msg(tr('Copy this code and paste it into Settings on the other device.','Skopiuj ten kod i wklej go w Ustawieniach na drugim urządzeniu.'))}}
  else if(act==='load'){if(row.querySelector('[data-save=apply]'))return;const ta=document.createElement('textarea');ta.className='sharebox';ta.rows=3;ta.placeholder='NAWIA2.…';row.appendChild(ta);
    const go=document.createElement('button');go.className='btn';go.dataset.save='apply';go.textContent=tr('Replace my progress with this code','Zastąp mój postęp tym kodem');row.appendChild(go);ta.focus();
    msg(tr('Everything in this browser will be replaced by the code. Your settings stay.','Wszystko w tej przeglądarce zostanie zastąpione kodem. Ustawienia zostaną.'),'#ffd45e')}
  else if(act==='apply'){const ta=row.querySelector('textarea');try{const data=await readSaveCode(ta.value);applySave(data);msg(tr('Loaded. Restarting…','Wczytano. Uruchamiam ponownie…'));setTimeout(()=>location.reload(),400)}catch(err){msg(err.message,'#ff8a7a')}}
});
