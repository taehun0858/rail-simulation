const $=id=>document.getElementById(id)
const banks={
'운전':['off 동력 OFF','p1 동력 1단','grip 동력 재파지','stop 정차 확인','open 문 열림 확인','close 문 닫힘 확인','park 주차제동 체결','unpark 주차제동 완해','go 발차','next 다음 역 정차'],
'계기':['mon 모니터 확인','bc BC 압력계','mr MR 압력계','adu ADU 확인','lamp 계기·표시등','view 운전 화면','cars 차량 상태','pressure 압력 화면','ok 제동 시험 양호','fault 고장 확인'],
'스위치':['sc 보안제동','scr 보안제동 복귀','ep EPanDS','epr EPanDS 복귀','up Pan 상승','down Pan 하강','mo MCBOS','rs RS','mc MCBCS','extend ESPS','cprs CPRS','cprsr CPRS 복귀','ls LSBS','lsr LSBS 차단','eb EBCOS','ebr EBCOS 복귀'],
'배전반':['mcn MCN 확인','mcnr MCN 복귀','bv1 BVN1 복귀','bv2 BVN2 복귀','hcr HCRN 복귀','iv IVCN 복귀','cr CrSN 확인','check 차단기 확인','isolate 완전 부동','supply 연장 급전'],
'통신':['crew 차장 통보','ctrl 관제 보고','talk 구술 답변','bell 발차 버저','end 사업 종료'],
'제동':['b0 완해','b1 1단','b2 2단','b3 3단','b4 4단','b5 5단','b6 6단','b7 7단','be 비상','out 핸들 취거','in 핸들 투입']}
const keys={},area={}
for(const [group,entries] of Object.entries(banks))for(const entry of entries){let [id,...title]=entry.split(' ');keys[id]=title.join(' ');area[id]=group}
const finish='ctrl crew bell go', reset='mo rs w3 mc', reboot='stop crew mo down out w10 in up mc'
const missions=[
['교류 전환 · MCB 양 소등','남태령 → 선바위 · 하선','타행 중 교류 전환 순간 MCB 표시등 두 개가 모두 꺼졌습니다.', 'lamp ep crew ctrl stop open cars epr up lamp mc lamp close talk '+finish],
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
const guide={off:'동력 핸들을 OFF 위치로 옮기세요.',mon:'모니터에서 고장 표시를 확인하세요.',bc:'BC 압력계에서 제동 상태를 확인하세요.',mr:'주공기압력이 정상으로 돌아왔는지 확인하세요.',be:'제동 핸들을 비상 위치로 옮기세요.',ctrl:'관제실에 현재 상황을 보고하세요.',crew:'차장에게 상황과 필요한 안내를 전달하세요.',lamp:'계기등과 표시등의 상태를 확인하세요.',stop:'열차가 정차한 것을 확인하세요.',open:'출입문과 안전문 열림을 확인하세요.',close:'출입문과 안전문 닫힘을 확인하세요.',grip:'동력 핸들을 놓았다 다시 잡으세요.',check:'배전반에서 차단 상태를 확인하세요.',cars:'모니터에서 차량 상태를 확인하세요.',fault:'고장 원인을 지적하고 확인하세요.',talk:'교안의 구술 답변을 소리 내어 연습한 후 확인하세요.',isolate:'해당 차량의 완전 부동 절차를 구술한 후 확인하세요.',supply:'연장 급전 절차를 구술한 후 확인하세요.',sc:'3초 안에 보안제동 스위치를 누르세요.',bell:'발차 버저를 누르세요.',go:'발차를 선언하세요.'}
const $num=n=>String(n).padStart(2,'0')
let idx=3,mode='practice',pos,errors,score,group,state,historyLog,waiting,deadline,late,done,started,clock,handleFrame=0,raf,voice=false
let records={}
try{records=JSON.parse(localStorage.getItem('rail-lessons-v1'))||{}}catch{}
const lesson=()=>missions[idx],expected=()=>lesson().steps[pos],recordKey=i=>mode+'-'+i
const label=k=>/^b[0-7]$/.test(k)?'제동 '+keys[k]:keys[k]||Number(k.slice(1))+'초 대기'
function start(i){
 if(window.stopDemo)window.stopDemo()
 idx=i;pos=errors=waiting=deadline=0;late=done=false;started=0;score=100;historyLog=[]
 state={brake:[6].includes(i)?4:i===4?3:0,power:[0,6,13].includes(i)?'OFF':'ON',mr:i===3?'저하':'정상',bc:[3,5,9].includes(i)?'상승':i===8?'잔류':i===4?'0':'—',monitor:['MCB 양 소등','SIV 고장 · Fault 점등','MCB OFF · 전원 표시 유지','주공기압력 저하 · 비상제동 동작','상용제동 중 BC 압력 없음','비상제동 동작 · ADU 정상','출입문 열림 불능','SIV 통신 이상','2호차 제동 불완해','비상제동 동작 · 표시등 소등','경고음 · 안전 운행 합시다','SIV 고장 · Fault 점등','AC 과전류 1차','MCB 양 소등','MCB 양 소등'][i],stopped:i===6,light:[0,9,13,14].includes(i)?'소등':[1,11].includes(i)?'Fault':[2,12].includes(i)?'MCB OFF':'정상'}
 group=mode==='practice'?area[expected()]:'운전'
 state.mcbDark=[0,13,14].includes(i)
 if(state.mcbDark)state.light='MCB 양소등'
 $('scenario').textContent=$num(i+1)+'   '+lesson().title
 $('place').textContent=lesson().place
 $('mode').textContent=mode==='practice'?'연습 모드':'평가 모드'
 $('intro').textContent=lesson().desc
 $('history').innerHTML='';$('timer').textContent='00:00';$('finish').hidden=true
 $('mission').hidden=false;$('feedback').textContent='';$('feedback').className=''
 move(state.brake,true);draw()
}
function move(b,instant=false){
 cancelAnimationFrame(raf)
 const end=b===8?90:Math.round(b*90/8),from=handleFrame,t0=performance.now()
 function tick(now){const t=instant?1:Math.min(1,(now-t0)/Math.max(100,Math.abs(end-from)*5))
 handleFrame=Math.round(from+(end-from)*t)
 $('handle').src='data:image/webp;base64,'+frames[handleFrame]
 if(t<1)raf=requestAnimationFrame(tick)}
 tick(t0)
}
function note(msg,bad=false){$('feedback').textContent=msg;$('feedback').className=bad?'bad':'good'}
function log(text,bad=false){historyLog.push(text);const line=document.createElement('div');line.className=bad?'bad':'';line.textContent=(bad?'×  ':'✓  ')+text;$('history').prepend(line)}
function tone(error=false){
 if(!voice)return
 try{clock??=new AudioContext();clock.resume();let a=clock.createOscillator(),g=clock.createGain();a.frequency.value=error?175:740;g.gain.value=.07;g.gain.exponentialRampToValueAtTime(.001,clock.currentTime+.22);a.connect(g).connect(clock.destination);a.start();a.stop(clock.currentTime+.23)}catch{}
}
function radio(k){
 const final=lesson().steps.length-pos<=5
 if(idx===12&&lesson().steps.slice(pos,pos+3).includes('isolate'))return (k==='crew'?'차장님':'관제실')+', 해당 차량 완전 부동 및 연장 급전 예정입니다.'
 if(k==='ctrl')return final?'관제실, 전동 ○열차. '+(idx===8?'2호차 제동 완해, CPRS 복귀했습니다.':lesson().title+' 조치 완료했습니다.')+' 이상.':'관제실, 전동 ○열차. '+lesson().title+' 발생, 확인 후 보고하겠습니다. 이상.'
 if(idx===11&&state.stopped&&!final)return '차장님, 재기동하겠습니다. 안내 방송 바랍니다.'
 return final?'차장님, 조치 완료했습니다.'+(lesson().steps.includes('bell')?' 발차 전호 바랍니다.':''):'차장님, 차량 고장 발생, 안내 방송 바랍니다.'
}
function change(k){
 let msg=label(k)
 if(/^b[0-7e]$/.test(k)){
 state.brake=k==='be'?8:+k[1];move(state.brake)
 state.bc=idx===4&&!lesson().steps.slice(0,pos).includes('sc')?'0':k==='be'?'상승':k==='b0'?'0':k==='b7'&&[5,9].includes(idx)?'미완해':'제동'
 if(idx===4&&k==='be'&&pos===0)state.monitor='BC 압력 상승 없음 · 상용 및 비상제동 불능'
 }
 if(k==='off'||k==='p1')state.power=k==='off'?'OFF':'1단'
 if(k==='stop'||k==='next')state.stopped=true
 if(k==='go'){state.stopped=false;state.power='ON';state.brake=0;state.bc='0';move(0);state.monitor='발차'}
 if(k==='sc'){state.bc='4 kg';state.monitor='보안제동 동작'}
 if(k==='scr'){state.bc='완해';state.monitor='보안제동 완해'}
 if(k==='cprs'){state.bc='0';state.monitor='2호차 제동 완해 · CPRS 점등'}
 if(k==='cprsr')state.monitor='CPRS 소등'
 if(k==='bv2'||k==='hcr'||k==='eb'){state.bc='완해';state.light='정상';state.monitor='비상제동 완해'}
 if(k==='mcnr'){state.monitor='MCN 정상 복귀 · MCB 투입 · SIV 점등';state.light='정상'}
 if(k==='p1'&&idx===6)state.monitor='Power 점등 · 전류 상승 없음'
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
 if(k==='out'||k==='in')$('handle').style.opacity=k==='out'?'.15':'1'
 if(k==='view')state.monitor='운전 화면'
 if(k==='open'||k==='close')state.monitor=k==='open'?'출입문 · 안전문 열림':'출입문 · 안전문 닫힘'
 if(k==='next'){state.power='OFF';state.monitor='다음 역 정차'}
 if(k==='grip'){state.monitor='DSD 경고 지속';state.bc='상승'}
 if(k==='pressure')state.monitor=idx===8?'2호차 BC 잔류 압력':'제동 시험 · BC 압력 확인'
 if(k==='ctrl'||k==='crew')msg=radio(k)
 if(['bc','mr','lamp','mon','adu'].includes(k))msg+=' · '+({bc:state.bc,mr:state.mr,mon:state.monitor,adu:'정상',lamp:state.mcbDark?'MCB ON 소등 / MCB OFF 소등':state.light})[k]
 return msg
}
function act(k,auto=false){
 if((window.isDemo&&!auto)||comparing)return
 if(done||waiting)return
 const now=performance.now();if(!started)started=now
 checkTime(now)
 if(k!==expected()){
 errors++;score=Math.max(0,score-5);tone(true);log(label(k)+' · 순서 오류',true)
 note('−5점  '+label(k)+' 순서가 아닙니다.'+(mode==='practice'?'  '+label(expected())+'부터 진행하세요.':''),true);draw();return
 }
 deadline=0
 let text=change(k);log(text);note(text);tone();pos++;advance(now)
}
function advance(now){
 if(!expected()){
 done=true
 const old=records[recordKey(idx)]
 if(!window.isDemo)records[recordKey(idx)]=Math.max(score,old??0)
 try{localStorage.setItem('rail-lessons-v1',JSON.stringify(records))}catch{}
 $('mission').hidden=true;$('finish').hidden=false
 $('result').textContent=score+'점';$('summary').textContent='조작 오류 '+errors+'회 · 시간 초과 '+(late?'1회':'0회')+' · 최고 '+records[recordKey(idx)]+'점'
 if(window.isDemo){$('result').textContent='시범 종료';$('summary').textContent='다시 시작을 눌러 직접 조작하세요.';window.stopDemo()}
 $('next').textContent=idx===14?'첫 과제로':'다음 과제'
 }else if(expected().startsWith('w'))waiting=now+Number(expected().slice(1))*1000
 else{
 if(expected()==='sc')deadline=now+3000
 if(mode==='practice')group=area[expected()]
 }
 draw()
}
function checkTime(now){
 if(deadline&&now>deadline){deadline=0;late=true;score=Math.max(0,score-10);log('보안제동 3초 초과 −10점',true);note('3초 초과 · −10점. 계속 진행하세요.',true);$('score').textContent=score}
}
function update(){
 if(done)return
 const now=performance.now()
 if(started){let t=Math.floor((now-started)/1000);$('timer').textContent=$num(Math.floor(t/60))+':'+$num(t%60)}
 checkTime(now)
 if(waiting&&now>=waiting){
 waiting=0;log(label(expected())+' 완료');pos++
 if(idx===3){state.mr='정상';state.bc='완해';state.monitor='주공기압력 정상 복귀 · 비상제동 완해'}
 advance(now)
 }
 $('count').textContent=waiting||deadline?Math.max(0,((waiting||deadline)-now)/1000).toFixed(1)+'초':''
}
function draw(){
 window.refreshCab?.()
 const k=expected(),hint=mode==='practice'&&!waiting&&!done
 $('score').textContent=score;$('progress').style.width=100*pos/lesson().steps.length+'%'
 $('step').textContent=$num(Math.min(pos+1,lesson().steps.length))+' / '+$num(lesson().steps.length)
 $('call').textContent=done?'과제 완료':waiting?label(k):hint?label(k):'다음 조작을 선택하세요'
 $('tip').textContent=done?'':waiting?'대기가 끝나면 자동으로 넘어갑니다.':hint?(k==="ctrl"||k==="crew")?"통보 예문을 읽고 확인하세요. “"+radio(k)+"”":guide[k]||area[k]+'에서 '+label(k)+' 조작을 선택하세요.':'화면과 계기를 살펴보고 순서대로 진행하세요.'
 $('live').textContent=state.monitor
 $('motion').textContent=state.stopped?'정차':'운행 중'
 for(const item of ['mr','bc','power','light'])$(item).textContent=state[item]
 $('level').textContent=state.brake===8?'비상':state.brake===0?'완해':state.brake+'단'
 $('tabs').innerHTML=Object.keys(banks).filter(x=>x!=='제동').map(x=>'<button class="'+(group===x?'selected ':'')+(hint&&area[k]===x?'cue':'')+'" data-bank="'+x+'">'+x+'</button>').join('')
 const buttons=x=>banks[x].map(entry=>{let id=entry.split(' ')[0];return '<button '+(waiting||done?'disabled ':'')+'class="'+(hint&&id===k?'cue ':'')+(id==='be'?'emergency ':'')+(id==='b'+(state.brake===8?'e':state.brake)?'engaged':'')+'" data-key="'+id+'">'+keys[id]+'</button>'}).join('')
 $('bank').innerHTML=buttons(group);$('notches').innerHTML=buttons('제동')
 document.querySelectorAll('.hot').forEach(btn=>btn.classList.toggle('cue',hint&&btn.dataset.bank===area[k]))
 $('handle').style.opacity=lesson().steps.slice(0,pos).lastIndexOf('out')>lesson().steps.slice(0,pos).lastIndexOf('in')?'.15':'1'
 $('count').textContent=waiting?label(k):deadline?'3.0초':''
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn)return
 const {key,bank,task}=btn.dataset
 if(key)act(key)
 if(bank){if(bank!=='제동')group=bank;draw();if(innerWidth<800)$(bank==='제동'?'brakes':'controls').scrollIntoView({behavior:'smooth',block:'center'})}
 if(task!=null){$('list').close();start(+task)}
})
$('choose').onclick=()=>{
 $('choices').innerHTML=missions.map((m,i)=>'<button data-task="'+i+'" class="'+(i===idx?'selected':'')+'"><b>'+(i<13?$num(i+1):'참고 '+(i-12))+'</b><span>'+m.title+'<small>'+m.place+'</small></span><strong>'+(records[recordKey(i)]!=null?records[recordKey(i)]+'점':'›')+'</strong></button>').join('')
 $('list').showModal()
}
$('mode').onclick=()=>{mode=mode==='practice'?'exam':'practice';start(idx)}
$('reset').onclick=()=>start(idx);$('next').onclick=()=>start((idx+1)%missions.length)
$('sound').onclick=()=>{voice=!voice;$('sound').textContent=voice?'소리 켬':'소리 끔';tone()}
$('book').onclick=()=>{$('page').src='data:image/jpeg;base64,'+pages[idx];$('pageTitle').textContent='교안 · '+lesson().page+'쪽';$('reader').showModal()}
document.addEventListener('keydown',e=>{
 if(e.repeat||document.querySelector('dialog[open]'))return
 if(/^[0-7]$/.test(e.key))act('b'+e.key)
 if(e.key.toLowerCase()==='e')act('be')
})
start(3);setInterval(update,60)
let drag=null
function dragTo(e){
 const r=$('handle').getBoundingClientRect(),scale=Math.min(r.width/544,r.height/456)
 const x=e.clientX-r.left-r.width/2+25*scale,y=r.top+r.height/2+32*scale-e.clientY
 const angle=(Math.atan2(y,x)*180/Math.PI-150+360)%360
 drag=angle>315?0:Math.min(8,Math.round(angle/270*8))
 move(drag,true);$('level').textContent=drag===8?'비상':drag===0?'완해':drag+'단'
}
$('handle').onpointerdown=e=>{if(waiting||done)return;e.target.setPointerCapture(e.pointerId);dragTo(e)}
$('handle').onpointermove=e=>{if(drag!==null)dragTo(e)}
$('handle').onpointerup=()=>{if(drag!==null){let k=drag===8?'be':'b'+drag;drag=null;act(k);move(state.brake)}}
$('handle').onpointercancel=()=>{drag=null;move(state.brake);draw()}
let comparing=false
window.keyName=k=>k.startsWith('@')?k.slice(1)+' 확대':label(k)
window.cabPress=k=>{if(!comparing)act(k)}
window.refreshCab=function(){
 if(!window.renderCab)return
 const steps=comparing?[]:lesson().steps.slice(0,pos),i=comparing?-1:idx
 const has=k=>steps.includes(k),on=(k,r)=>steps.lastIndexOf(k)>steps.lastIndexOf(r)
 const last=steps.at(-1),st=comparing?{power:'ON',mr:'정상',bc:'0',brake:0,stopped:false,light:'정상',monitor:'정상 운전'}:state
 const sc=on('sc','scr'),park=on('park','unpark'),ep=on('ep','epr'),pan=!ep&&!on('down','up')&&(!has('ep')||has('up'))
 const trips=({2:['mcnr'],5:['bv1','bv2'],7:['iv'],9:['hcr']}[i]||[]).filter(k=>!has(k))
 const black=i===9&&!has('hcr')
 const fail=i===11&&(!has('extend')||steps.lastIndexOf('mc')<steps.lastIndexOf('extend'))||i===1&&!has('mc')
 const dual=!!st.mcbDark
 const mcb=pan&&!dual&&!on('mo','mc')&&!trips.includes('mcnr')&&!(i===12&&!has('mc'))
 const cprs=on('cprs','cprsr'),dsd=i===10&&!has('eb'),doors=on('open','close'),extend=has('extend')||has('supply')
 const emergency=(st.brake===8&&st.bc!=='0')||trips.some(k=>['bv1','bv2','hcr'].includes(k))||st.mr==='저하'||dsd&&has('b7')&&!st.stopped
 const power=st.power!=='OFF'&&mcb&&(!st.stopped||i===6)
 const pressure=sc?.93:emergency?.91:st.bc==='잔류'?.28:st.bc==='0'?0:st.brake*.105
 const comm=i===7&&!has('iv')||i===11&&has('extend')&&fail
 const alert=fail||dual||trips.length>0||emergency||dsd||comm||i===4&&!has('ok')||i===6&&!has('ls')||i===8&&!has('cprs')||i===12&&!has('mc')
 const dc=[12,13].includes(i)
 const y='#ffed12',r='#ff4040'
 // The comparison starts with POWER CRT lit. Keep it lit through the two-lamp fault.
 const powerCrt=dual||power
 const mcbOn=!dual&&mcb
 const mcbOff=!dual&&!mcb
 const lights=[false,pan&&!dc&&y,pan&&dc&&y,powerCrt&&y,mcbOn&&y,mcbOff&&r,fail&&r,false,false,!doors&&y,false,mcb&&!fail&&!comm&&y,false,false]
 let msg=st.monitor
 if(last==='go'||last==='end'||done&&!comparing)msg='조치 완료'
 else if(black)msg='비상제동 동작'
 else if(dual&&i===14&&has('mc'))msg='MCB 재차 양 소등'
 else if(last==='mo')msg='MCB 차단'
 else if(last==='rs')msg='RS · 복귀 대기'
 else if(last==='down')msg='Pan 하강'
 else if(last==='b7'&&trips.length)msg='비상제동 완해 불능'
 const active=Object.entries({ep,sc,park,up:last==='up',down:last==='down',mc:last==='mc',mo:last==='mo',rs:last==='rs',ls:on('ls','lsr'),eb:on('eb','ebr'),cprs,extend,bell:last==='bell'}).filter(x=>x[1]).map(x=>x[0])
 if(black){lights.fill(false);active.length=0}

 window.renderCab({dc,noCurrent:i===6,power,pan,sc,park,mcb,extend,pressure,active,trips,lights,black,alert:!!alert,stop:st.stopped,mr:st.mr,bc:st.bc,brake:st.brake,out:on('out','in'),msg,expected:expected()})
}
function compare(v){comparing=v;$('compare').classList.toggle('active',v);$('compare').textContent=v?'정상 상태 비교 중':'정상과 비교';window.refreshCab()}
$('compare').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);compare(true)}
$('compare').onlostpointercapture=()=>compare(false)
$('compare').onkeydown=e=>{if(e.key===' ')compare(true)}
$('compare').onkeyup=()=>compare(false)
window.addEventListener('blur',()=>compare(false))

let demoTimer
window.stopDemo=()=>{
 clearTimeout(demoTimer);window.isDemo=false;comparing=false
 $('demo').textContent='▶ 시범 재생';$('demo').classList.remove('active')
 $('compare').disabled=false;$('compare').textContent='정상과 비교'
}
$('demo').onclick=()=>{
 if(window.isDemo){start(idx);return}
 start(idx);window.isDemo=true;$('demo').textContent='■ 시범 종료';$('demo').classList.add('active')
 $('compare').disabled=true;compare(true);note('정상 상태 · 잠시 후 고장 발생')
 const setView=(v)=>window.focusCab?.(v)
 setView('계기판')
 function tick(){
 if(!window.isDemo||done)return
 if(waiting||document.querySelector('dialog[open]')){demoTimer=setTimeout(tick,150);return}
 const k=expected()
 if(['rs','extend','cprs','cprsr','park','unpark'].includes(k))setView('좌측 SW')
 else if(['mo','mc','up','down'].includes(k))setView('주 SW')
 else if(k==='check'||['mcn','cr'].includes(k))setView('배전반')
 else if(k==='mon'&&idx!==4||['bc','lamp','mr','adu','b7','go'].includes(k))setView('계기판')
 else if(['be','off','sc','scr','cprs','b4','mo','mc','ep','epr','p1','out','in'].includes(k))setView('운전석')
 act(k,true)
 if(!done)demoTimer=setTimeout(tick,/^b[0-7]$/.test(k)?850:1450)
 }
 demoTimer=setTimeout(()=>{compare(false);note('상황 발생 · '+lesson().title,true);demoTimer=setTimeout(tick,2200)},1700)
}

