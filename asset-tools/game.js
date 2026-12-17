const banks={
'운전':['off 동력 OFF','p1 동력 1단','grip 동력 재파지','stop 정차 확인','open 문 열림 확인','close 문 닫힘 확인','park 주차제동 체결','unpark 주차제동 완해','go 발차','next 다음 역 정차'],
'계기':['mon 모니터 확인','bc BC 압력계','mr MR 압력계','adu ADU 확인','lamp 계기·표시등','view 운전 화면','cars 차량 상태','pressure 압력 화면','ok 제동 시험 양호','fault 고장 확인'],
'스위치':['sc 보안제동','scr 보안제동 복귀','ep EPanDS','epr EPanDS 복귀','up Pan 상승','down Pan 하강','mo MCBOS','rs RS','mc MCBCS','extend ESPS','cprs CPRS','cprsr CPRS 복귀','ls LSBS','lsr LSBS 차단','eb EBCOS','ebr EBCOS 복귀'],
'배전반':['mcn MCN 확인','mcnr MCN 복귀','bv1 BVN1 복귀','bv2 BVN2 복귀','hcr HCRN 복귀','iv IVCN 복귀','cr CrSN 확인','check 차단기 확인','isolate 완전 부동','supply 연장 급전'],
'통신':['crew 차장 통보','ctrl 관제 보고','talk 구술 답변','bell 발차 버저','end 사업 종료'],
'제동':['b0 완해','b1 1단','b2 2단','b3 3단','b4 4단','b5 5단','b6 6단','b7 7단','be 비상','out 핸들 취거','in 핸들 투입']}
const keys={test:'TEST · 시퀀스 시험'},area={}
for(const [group,entries] of Object.entries(banks))for(const entry of entries){let [id,...title]=entry.split(' ');keys[id]=title.join(' ');area[id]=group}
const finish='ctrl crew bell go', reset='mo rs w3 mc', reboot='stop crew mo down out w10 in up mc'
const missions=[
['교류 전환 · MCB 양 소등','남태령 → 선바위 · 하선','MCB ON·OFF 양소등', 'ep crew ctrl up mc'],
['SIV 고장 · RS 복귀','선바위 출발 후','차량 모니터에 SIV 고장이 표시됐습니다. 이번 상황에서는 첫 RS 취급 후 복귀합니다.', 'off mon lamp crew ctrl '+reset+' lamp view ctrl crew'],
['MCN 차단','선바위 · ③ → ② 폐색','딸깍 소리와 함께 MCB OFF 등이 켜졌습니다. 전원 표시등은 켜져 있습니다.', 'lamp off crew ctrl stop mcn mcnr lamp '+finish],
['주공기압력 저하','경마공원 · ③ 폐색','주공기압력이 순간적으로 낮아져 비상제동이 작동했습니다.', 'off mon bc be crew ctrl stop view b7 w3 mr bc b4 '+finish],
['상용·비상제동 불능','대공원 진입','상용제동 중 BC 압력이 올라가지 않습니다. 비상제동 후에도 압력이 오르지 않습니다.', 'be sc bc mon crew ctrl stop park scr bc b7 pressure b6 b5 b4 b3 b2 b1 b0 bc b1 b2 b3 b4 b5 b6 b7 be bc b7 ok view unpark b4 '+finish],
['BVN1·2 차단','대공원 · ④ → ③ 폐색','비상제동이 작동했습니다. BC 압력은 상승했고 계기등과 ADU는 정상입니다.', 'off mon be crew ctrl stop b7 bc mr adu lamp check bv1 bv2 bc b4 '+finish],
['ZVR 고장','과천역 정차','정위치에 정차했지만 전체 출입문이 열리지 않습니다.', 'mon cr b4 p1 lamp fault ctrl crew ls open close lsr '+finish],
['IVCN 차단','과천 · ③ → ② 폐색','모니터에 SIV 통신 이상이 표시됐습니다.', 'mon crew ctrl stop open check iv '+reset+' lamp view close '+finish],
['제동 불완해','정부과천청사 출발','2호차에 제동 불완해 표시가 나타났습니다. 이번 과제는 운행 중 진행합니다.', 'off mon pressure cprs lamp bc cprsr lamp view p1 ctrl'],
['HCRN 차단','정부과천청사 · ⑦ 폐색','비상제동이 작동하고 BC 압력이 상승했습니다. 계기등과 표시등이 꺼졌습니다.', 'off mon be crew ctrl stop b7 bc mr adu lamp check hcr lamp bc b4 '+finish],
['DSD 작동','정부과천청사 · ⑤ 폐색','“안전 운행 합시다” 경고음이 반복됩니다. 재파지 후에도 경고가 이어집니다.', 'off grip grip b7 stop crew ctrl fault eb b4 '+finish+' next ebr'],
['SIV 고장 · 연장급전','정부과천청사 · ② 폐색','SIV 고장과 Fault 표시가 나타났습니다. RS 취급과 재기동 후에도 복귀하지 않는 상황입니다.', 'off mon lamp crew ctrl '+reset+' mon '+reboot+' mon extend mon '+reset+' lamp cars '+finish],
['직류 전환 · MCB 절연 불량','남태령 진입 · 상선','직류 전환 순간 모니터에 AC 과전류 1차가 표시됩니다. 완전 부동 지시가 있는 상황입니다.', 'mon ep crew ctrl stop open talk ctrl crew isolate supply epr up lamp '+reset+' cars close '+finish],
['직류 전환 · MCB 양 소등','남태령 진입 · 상선','직류 전환 순간 MCB 양 소등이 발생했습니다. 감속 구간은 게임에서 자동 처리합니다.', 'lamp ep crew ctrl talk stop open cars epr up lamp mc lamp ctrl crew close end'],
['교류 전환 · MCB 절연 불량','선바위 진입 · 하선','교류 구간 진입 후 60초가 지나 MCB가 차단됐습니다. 재차 양 소등이 발생하는 상황입니다.', 'lamp crew ctrl stop open talk '+reset+' lamp isolate supply '+reset+' lamp close '+finish]
].map(([title,place,desc,path],i)=>({title,place,desc,steps:path.split(' '),page:i===14?16:i+1}))
const $=id=>document.getElementById(id)
let idx=0,pos=0,state,done=false,comparing=true,manual=true,paused=false,remaining=0,locked=false
const reports=new Set()
let reportTimeout
const lesson=()=>missions[idx],reporting=()=>idx===0&&(pos===1||pos===2)
const expected=()=>reporting()?(reports.has('crew')?'ctrl':'crew'):lesson().steps[pos]
const idleSteps=new Set('mon bc mr adu lamp cars view ok fault check mcn cr talk ctrl crew stop open close next pressure isolate supply end go'.split(' '))
const automatic=k=>!reporting()&&(idleSteps.has(k)||k?.startsWith('w'))
function showReports(){
 clearTimeout(reportTimeout)
 $('reports').hidden=!reporting()&&!(idx===0&&pos===3)
 if(idx===0&&pos===3)reportTimeout=setTimeout(()=>{$('reports').hidden=true},1600)
 for(const k of ['crew','ctrl']){
  const sent=reports.has(k)
  $(k).disabled=sent||!manual
  $(k).setAttribute('aria-pressed',String(sent))
  $(k).textContent=(sent?'✓ ':'')+(k==='crew'?'차장':'관제실')+(sent?' 통보 완료':' 통보')
 }
}
for(const k of ['crew','ctrl'])$(k).onclick=()=>window.cabPress(k)
const views=['운전석','전체','계기판','표시등','좌측 SW','주 SW','스위치','제동','배전반','ADU','모니터']
for(const [i,m] of missions.entries())$('lesson').add(new Option((i<13?String(i+1).padStart(2,'0'):'참고 '+(i-12))+'  '+m.title,i))
$('lesson').prepend(new Option('준비점검 · 기동 ~ 사업 종료',-1))
const caseStart=missions.length
const group=document.createElement('optgroup')
group.label='표시등 확인'
for(const [title] of lampCases){
 group.append(new Option(title,missions.length))
 missions.push({title,steps:[]})
}
$('lesson').append(group)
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
let fixedView=false
window.pinCamera=()=>{fixedView=true}
function setView(name){$('view').value=name;window.focusCab?.(name)}
$('view').onchange=e=>{fixedView=true;setView(e.target.value);e.target.blur()}
$('lesson').onchange=e=>{if(+e.target.value<=0)manual=true;start(+e.target.value);e.target.blur()}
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
 $('rackBtn').hidden=i!==-1;$('rack').hidden=true
 if(i===-1){idx=i;prepStart();return}
 const sample=lampCases[i-caseStart]
 if(sample)manual=true
 $('auto').hidden=!!sample
 idx=i;pos=0;paused=done=false;comparing=!manual;remaining=manual?0:2400;locked=false
 reports.clear();showReports()
  state={brake:[6].includes(i)?4:i===4?3:0,power:[0,6,13].includes(i)?'OFF':'ON',mr:i===3?'저하':'정상',bc:[3,5,9].includes(i)?'상승':i===8?'잔류':i===4?'0':'—',monitor:['MCB 양 소등','SIV 고장 · Fault 점등','MCB OFF · 전원 표시 유지','주공기압력 저하 · 비상제동 동작','상용제동 중 BC 압력 없음','비상제동 동작 · ADU 정상','출입문 열림 불능','SIV 통신 이상','2호차 제동 불완해','비상제동 동작 · 표시등 소등','경고음 · 안전 운행 합시다','SIV 고장 · Fault 점등','AC 과전류 1차','MCB 양 소등','MCB 양 소등'][i],stopped:i===6,light:[0,9,13,14].includes(i)?'소등':[1,11].includes(i)?'Fault':[2,12].includes(i)?'MCB OFF':'정상'}
 state.signals=trainSignals()
 if(sample){
  done=true
  state.monitor=sample[0]
  sample[1](state.signals)
  state.elapsed=0
  if(sample[2]){
   for(const u of state.signals.units){lineContact(u,0);u.voltage=0;lineContact(u,0)}
  }
 }
 state.mcbDark=[0,13,14].includes(i)
 if(state.mcbDark)state.light='MCB 양소등'

 $('lesson').value=i;updateBar()
 if(!repeat)fixedView=false
 if(sample)setView('표시등');else if(!fixedView)setView('운전석')
 window.refreshCab()
 if(manual)skipChecks()
}
function runStep(k=expected()){
 if(!k)return
 if(reporting()){
  if(!['crew','ctrl'].includes(k)||reports.has(k))return
  reports.add(k)
  if(reports.size===2){change('stop');change('open')}
 }
 change(k);pos++;done=!expected()
 showReports()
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
 if(fixedView||idx===0)return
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
 if(idx===-1)return prepTick(ms)
 const outage=lampCases[idx-caseStart]?.[2]
 if(outage){
  const prev=state.elapsed
  state.elapsed+=ms
  if(prev<outage&&state.elapsed>=outage){
   state.signals.units.forEach(x=>x.voltage=25000)
   window.refreshCab()
  }else if(prev<1000&&state.elapsed>=1000)window.refreshCab()
 }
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
 if(idx===-1){if(manual)prepPress(k);return}
 if(manual&&state.signals.control&&(k==='test'||(idx>=caseStart&&['cprs','cprsr'].includes(k)))){
  const s=state.signals
  if(k==='test')s.test=s.sqr1=s.sqr2=!s.test
  else s.cprs=k==='cprs'
  window.refreshCab()
  return
 }
 if(!manual||locked||done)return
 if(k===expected()||reporting()&&['ctrl','crew'].includes(k)){runStep(k);skipChecks()}
 else window.refreshCab()
}
window.readyDesk=()=>{start(location.hash==='#prep'?-1:0);reveal()}
window.addEventListener('hashchange',()=>{if(window.cabReady){manual=true;window.readyDesk()}})

function change(k){

 if(/^b[0-7e]$/.test(k)){
 state.brake=k==='be'?8:+k[1]
 state.bc=idx===4&&!lesson().steps.slice(0,pos).includes('sc')?'0':k==='be'?'상승':k==='b0'?'0':k==='b7'&&[5,9].includes(idx)?'미완해':'제동'
 if(idx===4&&k==='be'&&pos===0)state.monitor='BC 압력 상승 없음 · 상용 및 비상제동 불능'
 }
 if(k==='off'||k==='p1')state.power=k==='off'?'OFF':'1단'
 if(k==='stop'||k==='next')state.stopped=true
 if(k==='go'){state.stopped=false;state.power='ON';state.brake=0;state.bc='0';state.monitor='발차'}
 if(k==='sc'){state.bc='4 kg';state.monitor='보안제동 동작'}
 if(k==='scr'){state.bc='완해';state.monitor='보안제동 완해'}
 if(k==='cprs'){state.bc='0';state.monitor='2호차 제동 완해 · CPRS 점등'}
 if(k==='cprsr')state.monitor='CPRS 소등'
 if(k==='bv2'||k==='hcr'||k==='eb'){state.bc='완해';state.light='정상';state.monitor='비상제동 완해'}
 if(k==='mcnr'){state.monitor='MCN 정상 복귀 · MCB 투입 · SIV 점등';state.light='정상'}
 if(k==='p1'&&idx===6)state.monitor='POWER CRT 소등 · 전류 상승 없음'
 if(k==='fault'&&idx===6)state.power='OFF'
 if(k==='iv')state.monitor='IVCN 정상 복귀'
 if(k==='bv1')state.monitor='BVN1 정상 복귀 · BVN2 차단'
 if(k==='ep')state.monitor='EPanDS 취급'
 if(k==='up'){state.monitor=idx===11?'Pan 상승':(idx===12||idx===13?'DC':'AC')+' 점등';state.light=idx===12||idx===13?'DC':'AC'}
 if(k==='check')state.monitor=['','','','','','BVN1 · BVN2 차단','','IVCN 차단','','HCRN 차단'][idx]||'배전반 확인'
 if(k==='mc'){
  const prior=lesson().steps.slice(0,pos)
  state.mcbDark=idx===14&&!prior.includes('supply')
  const sivFault=idx===11&&!prior.includes('extend')
  state.monitor=sivFault?'SIV 고장 지속':state.mcbDark?'MCB 재차 양소등':'MCB 투입 · SIV 점등'
  state.light=sivFault?'Fault':state.mcbDark?'MCB 양소등':'정상'
 }
 if(k==='view')state.monitor='운전 화면'
 if(k==='open'||k==='close')state.monitor=k==='open'?'출입문 · 안전문 열림':'출입문 · 안전문 닫힘'
 if(k==='next'){state.power='OFF';state.monitor='다음 역 정차'}
 if(k==='grip'){state.monitor='DSD 경고 지속';state.bc='상승'}
 if(k==='pressure')state.monitor=idx===8?'2호차 BC 잔류 압력':'제동 시험 · BC 압력 확인'
 if(k==='w3'&&idx===3){state.mr='정상';state.bc='완해';state.monitor='운전 화면'}
}
window.refreshCab=function(){
 if(!window.renderCab)return
 if(idx===-1)return prepDraw()
 const steps=comparing?[]:lesson().steps.slice(0,pos),i=comparing?-1:idx
 const has=k=>steps.includes(k),on=(k,r)=>steps.lastIndexOf(k)>steps.lastIndexOf(r)
 const last=steps.at(-1),st=comparing?{power:'ON',mr:'정상',bc:'0',brake:0,stopped:false,light:'정상',monitor:'정상 운전'}:state
 const sc=on('sc','scr'),park=on('park','unpark'),ep=i===0?reporting():on('ep','epr')
 let pan=i===0?has('up'):!ep&&!on('down','up')&&(!has('ep')||has('up'))
 const trips=({2:['mcnr'],5:['bv1','bv2'],7:['iv'],9:['hcr']}[i]||[]).filter(k=>!has(k))
 let black=i===9&&!has('hcr')
 const fail=i===11&&(!has('extend')||steps.lastIndexOf('mc')<steps.lastIndexOf('extend'))||i===1&&!has('mc')
 const dual=!!st.mcbDark
 let mcb=pan&&!dual&&!on('mo','mc')&&!trips.includes('mcnr')&&!(i===12&&!has('mc'))
 let cprs=on('cprs','cprsr'),dsd=i===10&&!has('eb'),doors=i===0?reports.size===2:on('open','close'),extend=has('extend')||has('supply')
 const emergency=(st.brake===8&&st.bc!=='0'&&!sc)||trips.some(k=>['bv1','bv2','hcr'].includes(k))||st.mr==='저하'||dsd&&has('b7')&&!st.stopped
 const s=state.signals,sample=i>=caseStart
 let dc=[12,13].includes(i)
 const acFault=i===12&&!has('isolate')
 if(!sample){
  s.control=!black
  s.cprs=cprs
  s.stopped=st.stopped
  s.gaps.fill(doors?1200:0)
  s.mcbCircuit=!dual
  s.mode=st.power==='OFF'?'coast':st.brake||emergency?'air':'traction'
  s.outputs.fill(mcb&&!black&&(i!==6||last==='go'))
  for(const [n,u] of s.units.entries()){
   u.pan=pan
   u.voltage=pan?(dc?1500:25000):0
   u.mcb=mcb
   u.siv=mcb&&!(n===0&&(fail||i===11&&extend))
   u.faults=[]
   if(!n&&fail)sivEvent(u,0,true)
   if(!n&&acFault)u.faults.push('ACOCRR')
  }
 }else{
  dc=s.units.some(x=>x.voltage===1500)
  black=!s.control
  mcb=s.units.every(x=>x.mcb)
  cprs=s.cprs
  doors=s.gaps.some(x=>x>7.5)
  st.brake=['regen','air'].includes(s.mode)?3:0
  st.power=s.mode==='traction'?'ON':'OFF'
  if(!mcb||black||s.units.some(x=>x.ucor||x.vcor||x.faults.includes('L1FR'))||!s.units.some(x=>x.voltage))s.mode='coast'
  if(s.mode==='coast')st.power='OFF'
 }
 const {lights,sivRunning}=indicators(s,state.elapsed||0)
 const power=!s.stopped&&['traction','regen'].includes(s.mode)&&s.outputs.some(Boolean)
 const pressure=sc?.93:emergency?.91:st.bc==='잔류'?.28:st.bc==='0'?0:st.brake*.105
 const comm=i===7&&!has('iv')||i===11&&has('extend')&&fail
 const alert=lights[6]||dual||trips.length>0||emergency||dsd||comm||i===4&&!has('ok')||i===6&&!has('ls')||i===8&&!has('cprs')
 let msg=st.monitor
 if(last==='go'||last==='end'||done&&!comparing)msg='운전 화면'
 else if(black)msg='비상제동 동작'
 else if(dual&&i===14&&has('mc'))msg='MCB 재차 양 소등'
 else if(last==='mo')msg='MCB 차단'
 else if(last==='rs')msg='RS · 복귀 대기'
 else if(last==='down')msg='Pan 하강'
 else if(last==='b7'&&trips.length)msg='비상제동 완해 불능'
 const active=Object.entries({test:s.test,ep,sc,park,up:last==='up',down:last==='down',mc:last==='mc',mo:last==='mo',rs:last==='rs',ls:on('ls','lsr'),eb:on('eb','ebr'),cprs,extend,bell:last==='bell'}).filter(x=>x[1]).map(x=>x[0])
 if(black){lights.fill(false);active.length=0}

 window.renderCab({sivRunning,gaps:s.gaps.slice(),doorCircuit:s.doorCircuit,first:idx===0,dc,doors,emergency,dsd,comm,fail,cprs,action:last,handlePower:st.power!=='OFF',noCurrent:i===6&&last!=='go',power,pan,sc,park,mcb,extend,pressure,active,trips,lights,black,alert:!!alert,stop:st.stopped,mr:st.mr,bc:st.bc,brake:st.brake,out:on('out','in'),msg,expected:expected()})
}
