const $=id=>document.getElementById(id)
let idx=0,pos=0,state,done=false,comparing=true,manual=false,paused=false,remaining=0,locked=false
const lesson=()=>missions[idx],expected=()=>lesson().steps[pos]
const idleSteps=new Set('mon bc mr adu lamp cars view ok fault check mcn cr talk ctrl crew stop open close next pressure isolate supply end go'.split(' '))
const automatic=k=>idleSteps.has(k)||k?.startsWith('w')
const views=['운전석','전체','계기판','표시등','좌측 SW','주 SW','스위치','제동','배전반','ADU','모니터']
for(const [i,m] of missions.entries())$('lesson').add(new Option((i<13?String(i+1).padStart(2,'0'):'참고 '+(i-12))+'  '+m.title,i))
for(const v of views)$('view').add(new Option(v,v))
let hideTimer
function reveal(){
 $('bar').classList.remove('hide');clearTimeout(hideTimer)
 hideTimer=setTimeout(()=>{if(!$('bar').matches(':hover')&&!document.querySelector('select:focus'))$('bar').classList.add('hide')},2300)
}
function conceal(){$('bar').classList.add('hide');$('hover').textContent=''}
for(const event of ['pointermove','pointerdown','keydown'])window.addEventListener(event,reveal,{passive:true})
$('bar').onpointerleave=reveal
$('bar').onfocusin=reveal
$('bar').onfocusout=reveal
function setView(name){$('view').value=name;window.focusCab?.(name)}
$('view').onchange=e=>{setView(e.target.value);e.target.blur()}
$('lesson').onchange=e=>{start(+e.target.value);e.target.blur()}
$('reset').onclick=()=>start(idx)
$('auto').onclick=()=>{manual=false;start(idx)}
$('manual').onclick=()=>{manual=true;start(idx)}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
function updateBar(){
 $('auto').classList.toggle('active',!manual);$('manual').classList.toggle('active',manual)
 $('play').hidden=manual
 $('play').textContent=paused?'▶':'Ⅱ'
 $('play').setAttribute('aria-label',paused?'재생':'일시 정지')
}
$('play').onclick=()=>{paused=!paused;updateBar()}
document.addEventListener('keydown',e=>{
 if(e.repeat||e.target.tagName==='SELECT')return
 if(e.key==='Escape'){conceal();return}
 if(e.key.toLowerCase()==='f')$('full').click()
 if(e.key.toLowerCase()==='r')start(idx)
 if(e.code==='Space'&&!manual){e.preventDefault();$('play').click()}
 if(/^[0-7e]$/i.test(e.key))window.cabPress('b'+e.key.toLowerCase())
})
function start(i,repeat=false){
 idx=i;pos=0;paused=done=false;comparing=!manual;remaining=manual?0:2300;locked=false
 INITIAL_STATE
 $('lesson').value=i;updateBar()
 if(!repeat)setView('运전석'.replace('运','운'))
 window.refreshCab()
 if(manual)skipChecks()
}
function runStep(){
 const k=expected();if(!k)return
 change(k);pos++;done=!expected()
 window.refreshCab()
 if(!done&&expected().startsWith('w')){remaining=+expected().slice(1)*1000;locked=true}
 else if(done)remaining=5200
 else remaining=/^b[0-7]$/.test(k)?810:1100
}
function skipChecks(){
 while(!done&&automatic(expected())&&!locked){
 const k=expected()
 if(k.startsWith('w')){locked=true;remaining=Number(k.slice(1))*1000;return}
 runStep()
 }
}
function previewView(k){
 const target=['rs','extend','cprs','cprsr','park','unpark','sc','scr','ls','lsr'].includes(k)?'좌측 SW':
 ['bv1','bv2','hcr','mcnr','iv','check'].includes(k)?'배전반':
 ['be','out','in'].includes(k)?'제동':
 ['mo','mc','down','up'].includes(k)?'주 SW':
 ['lamp','mr','bc','adu','view','cars'].includes(k)?'계기판':
 ['bell','ep','epr','b4','off','p1','go','stop','eb','ebr','grip'].includes(k)?'운전석':null
 if(target&&target!==$('view').value)setView(target)
}
function advance(ms){
 if(paused||!window.cabReady||document.hidden)return
 if(manual&&!locked)return
 remaining-=ms;if(remaining>0)return
 if(comparing){comparing=false;window.refreshCab();remaining=3600;return}
 if(done){start(idx,true);return}
 if(locked){locked=false;runStep();if(manual)skipChecks();return}
 if(!manual){
  const k=expected()
  if(!automatic(k)||['stop','go','check','lamp','mr','bc','adu','cars','view'].includes(k))previewView(k)
  runStep()
  if(automatic(k)&&!locked&&!done)remaining=['open','close','stop','next','go'].includes(k)?1450:400
 }
}
let prev=performance.now()
setInterval(()=>{const t=performance.now();advance(Math.min(t-prev,500));prev=t},50)
window.canDrive=()=>manual&&!locked&&!done
window.keyName=k=>k.startsWith('@')?k.slice(1):keys[k]||''
window.cabPress=k=>{
 if(!manual||locked||done)return
 if(k===expected()){runStep();skipChecks()}
 else window.refreshCab()
}
window.readyDesk=()=>{start(0);reveal()}

