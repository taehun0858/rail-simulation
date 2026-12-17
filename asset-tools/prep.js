const prepTabs={
 '기동':{handle:'제동핸들',mon:'TGIS',acm:'ACMCS',ats:'ATCCgS',ads:'ADS',broad:'방송',up:'PanUS',mc:'MCBCS',mo:'MCBOS',down:'PanDS'},
 '차단기':{BVN1:'BVN1',BVN2:'BVN2',MCN:'MCN',HCRN:'HCRN',SCBN:'SCBN',dirs:'DIRS',DHS:'DHS',LSBS:'LSBS',cabinet:'배전반'},
 '배전반':{LPCS:'LPCS',MLPS:'MLPS',ADLPS:'ADLPS',WTS:'WTS',EOCN:'EOCN',ESS:'ESS',RSOS:'RSOS',ATSCOS:'ATSCOS',ATCCOS:'ATCCOS',AMCS:'AMCS',ATSN1:'ATSN1',ATSN2:'ATSN2',ATCPSN:'ATCPSN',EGCS:'EGCS',BatKN1:'BatKN1',VN:'VN',MON:'MON',MOAN:'MOAN'},
 '제동':{mon:'TGIS',b7:'7단',b6:'6단',b5:'5단',b4:'4단',b3:'3단',b2:'2단',b1:'1단',b0:'완해',be:'비상',sc:'ScBS',ebs:'EBS',eb:'EBCOS',resetEB:'RESET',cprs:'CpRS',test:'TEST'},
 '동력 · 문':{park:'주차제동',key:'MC KEY',dir:'전후진',power:'동력',doorKey:'DOSB',dos1:'DOS ①',dos2:'DOS ②',close:'닫음',dirs:'DIRS',dlp:'좌측 DLP'},
 '기동 후':{horn:'기적',bell:'연락버저',head:'전조등',beam:'상·하향',wipe:'창 닦기',radio:'무선전화',route:'무전 채널',ptt:'통화키',b4:'4단'}
}
const prepPath=('handle mon mon acm panel cabinet panel ats b7 broad up mc mon b6 b5 b4 b3 b2 b1 b0 b1 b2 b3 b4 b5 b6 b7 be b7 mon sc sc ebs eb eb resetEB park key dir power power dir power power doorKey dos1 dos2 dirs power power dirs close doorKey horn bell bell bell head head head head head beam beam wipe wipe wipe wipe wipe radio route ptt radio b4 mo down dir key handle park').split(' ')
Object.assign(keys,{acm:'ACMCS',ats:'ATCCgS',ads:'ADS',power:'동력 1단 / OFF',horn:'기적',radio:'열차 무선전화',panel:'차단기 점검'})
let prep,prepTab='기동',sound
function tone(k){
 if(!window.AudioContext||!navigator.userActivation.hasBeenActive)return
 sound??=new AudioContext()
 if(sound.state==='suspended')sound.resume()
 const t=sound.currentTime,g=sound.createGain()
 g.connect(sound.destination);g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.0001,t+.85)
 const o=sound.createOscillator();o.type=k==='horn'?'sawtooth':'sine';o.frequency.value=({ats:1050,horn:370,bell:850,radio:520,ptt:680})[k]||440
 o.connect(g);o.start(t);o.stop(t+.85)
 if(k==='ats'||k==='ebs'){
  const b=sound.createBuffer(1,sound.sampleRate,sound.sampleRate)
  const a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  const src=sound.createBufferSource();src.buffer=b;src.connect(g);src.start(t)
 }
}
function prepStart(){
 pos=0;done=paused=locked=comparing=false;remaining=1300;fixedView=false
 $('reports').hidden=true;$('lesson').value=-1;$('auto').hidden=false
 prep={brake:7,park:true,page:0,aux:0,mr:0,dir:0,wipe:0,route:0,checked:new Set(),signals:trainSignals()}
 for(const k of 'BVN1 BVN2 MCN HCRN SCBN WTS ATSN1 ATSN2 ATCPSN BatKN1 VN MON MOAN'.split(' '))prep[k]=true
 prepTab='기동';$('rack').hidden=!manual;updateBar();setView('운전석');prepDraw()
}
function prepPanel(){
 const p=prep
 const info={handle:p.handle?'취거':'투입 7단',mon:['차량 상태','출고 화면','압력','확인'][p.page],ats:p.ats?'ATS':'ATC',ads:p.ads?'DC':'AC',acm:p.acm?'● ACMLp':p.aux.toFixed(1)+' kg/cm²',park:p.park?'주차':'완해',dir:['OFF','후진','전진'][p.dir],power:p.power?'1단':'OFF',dlp:p.doors?'●':'○',wipe:p.wipe+'단',route:['Local','KNR 1','SM 4'][p.route],beam:p.beam?'상향':'하향',doorKey:p.doorKey?'KEY IN':'KEY OUT',broad:p.broad?'Broad':'Side 1',AMCS:'수동',ESS:'①',RSOS:'정상',ATSCOS:'정상',ATCCOS:'정상',EGCS:'복귀',cabinet:'열기',up:p.pan?'상승':'하강',mc:p.mcb?'투입':'차단',mo:'차단',down:'하강'}
 const rack=$('rack')
 if(rack.dataset.tab!==prepTab){
  rack.dataset.tab=prepTab
  rack.innerHTML='<div>'+Object.keys(prepTabs).map(t=>'<button data-tab="'+t+'">'+t+'</button>').join('')+'<button data-tab="닫기">×</button></div><section>'+Object.keys(prepTabs[prepTab]).map(k=>'<button data-key="'+k+'"></button>').join('')+'</section>'
 }
 if(prepTab==='기동 후'){
  if(!rack.querySelector('figure'))rack.insertAdjacentHTML('beforeend','<figure aria-label="전조등과 창 닦기"><i></i><b></b></figure><output></output>')
  const lamp=rack.querySelector('i')
  lamp.className=p.beam?'high':''
  lamp.style.opacity=p.live&&p.head?1:0
  rack.querySelector('figure b').style.animation=p.live&&p.wipe?'sweep '+(1.5/p.wipe)+'s ease-in-out infinite alternate':'none'
  rack.querySelector('output').textContent=p.radio?info.route+'  ·  '+(p.called?'수신 양호':'대기'):'무선전화  ·  대기'
 }
 for(const b of rack.querySelectorAll('[data-tab]'))b.classList.toggle('active',b.dataset.tab===prepTab)
 for(const b of rack.querySelectorAll('[data-key]')){
  const k=b.dataset.key,lit=k==='dlp'?p.doors:k==='up'?p.pan:k==='mc'?p.mcb:k[0]==='b'&&k.length===2?p.brake===(k==='be'?8:+k[1]):!!p[k]
  b.className=(lit?'on ':'')+(p.checked.has(k)?'checked':'')
  const label=prepTabs[prepTab][k]+'<small>'+(info[k]??(typeof p[k]==='boolean'||/^[A-Z]/.test(k)||['dirs','sc','eb','ebs','key','test','cprs'].includes(k)?lit?'ON':'OFF':'◆'))+'</small>'
  if(b.innerHTML!==label)b.innerHTML=label
  b.disabled=!manual||k==='dlp'
 }
}
$('rack').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.key)window.cabPress(b.dataset.key)
 else if(b.dataset.tab==='닫기')$('rack').hidden=true
 else{prepTab=b.dataset.tab;prepPanel()}
}
$('rackBtn').onclick=()=>{$('rack').hidden=!$('rack').hidden;prepPanel()}
function prepPress(k){
 const p=prep
 k=({in:'handle',out:'handle',scr:'sc',ebr:'eb',unpark:'park',cprsr:'cprs',p1:'power',off:'power',mcnr:'MCN',bv1:'BVN1',bv2:'BVN2',hcr:'HCRN',ls:'LSBS',lsr:'LSBS',epr:'ep'})[k]||k
 if(k==='panel'){$('rack').hidden=!$('rack').hidden;prepTab='차단기'}
 else if(k==='cabinet'){prepTab='배전반'}
 else if(k==='handle'){
  if(p.handle&&(p.mcb||p.pan||p.key))return
  p.handle=!p.handle;p.brake=7;p.page=0
  if(!p.handle){p.acm=p.ats=p.head=p.power=p.radio=p.broad=p.test=p.cprs=false;p.wipe=p.aux=p.mr=0}
 }else if(k==='park')p.park=!p.park
 else if(k in prepTabs['배전반']||['BVN1','BVN2','HCRN','MCN','SCBN','LSBS','DHS'].includes(k)){
  p.checked.add(k)
  if(!['ESS','AMCS','RSOS','ATSCOS','ATCCOS','EGCS'].includes(k))p[k]=!p[k]
  if(!p.MCN)p.mcb=false
 }else if(!p.live)return
 else if(/^b[0-7e]$/.test(k)){p.brake=k==='be'?8:+k[1];p.atsTrip=false}
 else if(k==='mon')p.page=(p.page+1)%4
 else if(k==='acm')p.acm=p.aux<7.5
 else if(k==='ats'){p.ats=!p.ats;p.atsTrip=p.ats;if(p.ats)tone(k)}
 else if(k==='ads'&&!p.pan)p.ads=!p.ads
 else if(k==='up'&&!p.ep&&p.aux>=7.5)p.pan=true
 else if(k==='mc'&&p.pan&&p.MCN)p.mcb=true
 else if(k==='mo')p.mcb=false
 else if(k==='down'&&!p.mcb)p.pan=false
 else if(k==='ebs'){p.ebs=true;tone(k)}
 else if(k==='resetEB')p.ebs=false
 else if(k==='key'&&!p.dir)p.key=!p.key
 else if(k==='dir'&&p.key&&!p.power)p.dir=(p.dir+1)%3
 else if(k==='power'&&p.key&&p.dir)p.power=!p.power
 else if(k==='doorKey'&&!p.doors)p.doorKey=!p.doorKey
 else if(['dos1','dos2'].includes(k)&&p.doorKey){p[k]=true;if(p.dos1&&p.dos2)p.doors=true}
 else if(k==='close')p.doors=p.dos1=p.dos2=false
 else if(k==='wipe')p.wipe=(p.wipe+1)%5
 else if(k==='route'&&p.radio){p.route=(p.route+1)%3;p.called=false}
 else if(k==='ptt'&&p.radio&&p.route){tone(k);p.called=true}
 else if(k==='horn'||k==='bell')tone(k)
 else if(['sc','eb','cprs','test','dirs','head','beam','radio','broad','ep'].includes(k)){
  p[k]=!p[k];if(k==='radio')tone(k)
  if(k==='radio')p.called=false
  if(p.ep)p.pan=p.mcb=false
 }
 p.action=k;prepDraw()
}
function prepTick(ms){
 const p=prep
 if(p.live&&(p.acm||p.mcb&&p.mr<8.5)){
  if(p.acm){p.aux=Math.min(7.5,p.aux+ms*.0015);p.acm=p.aux<7.5}
  if(p.mcb)p.mr=Math.min(8.5,p.mr+ms*.0017)
  prepDraw()
 }
 if(manual||done)return
 remaining-=ms;if(remaining>0)return
 const k=prepPath[pos]
 if(k==='up'&&p.acm||k==='mon'&&p.mcb&&p.mr<8.5)return
 if(!fixedView){
  const tab=Object.keys(prepTabs).find(t=>k in prepTabs[t])
  if(tab&&k!=='mon')prepTab=tab
  if(k!=='panel'&&k!=='cabinet')$('rack').hidden=!['동력 · 문','기동 후'].includes(prepTab)&&!['ebs','resetEB','broad'].includes(k)
  setView(k==='mon'||['sc','ebs','eb','resetEB','dos2','close','acm'].includes(k)?'모니터':k==='panel'||k==='cabinet'?'배전반':/^b[0-7e]$/.test(k)||['up','mc','mo','down','power'].includes(k)?'표시등':'운전석')
 }
 prepPress(k);pos++;remaining=/^b[0-7e]$/.test(k)?740:1500;done=pos===prepPath.length
}
function prepDraw(){
 const p=prep,s=p.signals
 p.live=s.control=!!(p.handle&&p.BatKN1&&p.HCRN)
 const emergency=!!(p.atsTrip||p.brake===8||p.ebs&&!p.eb||!p.BVN1||!p.BVN2)
 const power=!!(p.live&&p.power&&p.key&&p.dir&&!p.park&&p.mcb&&(!p.doors||p.dirs)&&!emergency)
 p.volts=p.live&&p.VN?94:0;p.kv=p.live&&p.pan?(p.ads?1.5:25):0
 p.bc=!p.live?0:Math.min(p.mr,emergency?4.5:p.sc?4:p.brake*3.8/7)
 for(const u of s.units){u.pan=!!p.pan;u.voltage=p.kv*1000;u.mcb=u.siv=!!p.mcb}
 s.gaps.fill(0);if(p.doors)s.gaps.forEach((_,i)=>{if(i%8<4)s.gaps[i]=1200})
 s.mode=power?'traction':'coast';s.stopped=true;s.powerTest=power
 s.test=s.sqr1=s.sqr2=!!p.test;s.cprs=!!p.cprs
 const active=Object.keys(p).filter(k=>p[k]===true&&p.live)
 if(p.live&&['up','mo','mc','down','bell'].includes(p.action))active.push(p.action)
 window.renderCab({prep:{...p},...indicators(s,0),stop:true,black:!p.live,dc:!!p.ads,emergency,power,handlePower:!!p.power,brake:p.brake,pressure:p.bc/12,park:p.park,pan:p.pan,mcb:p.mcb,doors:p.doors,out:!p.handle,active,trips:['MCN','BVN1','BVN2','IVCN','HCRN'].flatMap((k,i)=>p[k]===false?[['mcnr','bv1','bv2','iv','hcr'][i]]:[]),expected:p.handle?'out':'in',msg:''})
 prepPanel()
}
