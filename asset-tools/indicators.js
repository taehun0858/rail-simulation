/* Simulator inputs are detection signals. The order below follows the physical GLB. */
function trainSignals(){
 return {
  units:Array.from({length:3},()=>({pan:true,voltage:25000,mcb:true,siv:true,faults:[]})),
  outputs:Array(5).fill(true),mode:'traction',stopped:false,
  gaps:Array(80).fill(0),doorCircuit:true,control:true,mcbCircuit:true,
  test:false,sqr1:false,sqr2:false,cprs:false
 }
}
function sivEvent(unit,time,severe=false){
 if(severe||(time>=unit.warningAt&&time-unit.warningAt<=60000)){
  if(!unit.faults.includes('SIVFR'))unit.faults.push('SIVFR')
 }
 unit.warningAt=time
 unit.siv=false
}
function resetSiv(unit){
 unit.faults=unit.faults.filter(f=>f!=='SIVFR')
 delete unit.warningAt
}
function lineContact(unit,now){
 if(!unit.pan){unit.held=0;return 0}
 if(unit.voltage){
  unit.held=unit.voltage
  unit.lostAt=null
 }else{
  unit.lostAt??=now
  // No numeric DCVRTR delay supplied. Only AC gets the specified hold time.
  if(unit.held!==25000||now-unit.lostAt>=1000)unit.held=0
 }
 return unit.held
}
function indicators(s,now){
 const u=s.units,lines=u.map(x=>lineContact(x,now))
 const faultCodes=['SIVFR','EOCR','CIFR','L1FR','ACOCRR','ArrOCR','MTAR']
 const faults=u.flatMap(x=>x.faults.filter(f=>!x.isolated?.includes(f)))
 const all=(a,n,fn)=>a.length===n&&a.filter(fn).length===n
 const power=(!s.stopped||s.powerTest===true&&s.mode==='traction')&&['traction','regen'].includes(s.mode)&&all(s.outputs,5,x=>x===true)
 const on=s.mcbCircuit&&all(u,3,x=>x.mcb===true)
 const off=s.mcbCircuit&&all(u,3,x=>x.mcb===false)
 const door=s.doorCircuit&&all(s.gaps,80,x=>Number.isFinite(x)&&x>=0&&x<=7.5)
 const siv=u.some(x=>x.siv)
 const white='#ffffff',red='#ff4040',green='#45ff89'
 const lights=[false,lines.includes(25000)&&white,lines.includes(1500)&&white,power&&white,
  on&&white,off&&red,faults.some(f=>faultCodes.includes(f))&&red,faults.includes('L1FR')&&red,
  u.some(x=>x.ucor)&&red,door&&white,u.some(x=>x.vcor)&&green,siv&&white,
  s.test&&s.sqr1&&s.sqr2&&white,s.cprs&&red]
 if(!s.control)lights.fill(false)
 return {lights,sivRunning:siv}
}
// A confirmed cutout stays latched even if the originating fault disappears.
function cutout(unit,relay,confirm,reset=false){
 const codes=relay==='ucor'?['MTAR']:['CIFR','BMFR']
 const causes=unit.faults.filter(f=>codes.includes(f))
 if(confirm&&causes.length){
  unit[relay]=true
  unit.isolated=[...new Set([...(unit.isolated||[]),...causes])]
 }else if(reset&&!causes.length){
  unit[relay]=false
  unit.isolated=(unit.isolated||[]).filter(f=>!codes.includes(f))
 }
}
const lampCases=[
 ['역행 · 5량 정상',()=>{}],
 ['회생제동 · 5량 정상',s=>s.mode='regen'],
 ['역행 · 1량 출력 미달',s=>s.outputs[4]=false],
 ['공기제동만 작동',s=>s.mode='air'],
 ['MCB 1대 투입',s=>s.units.forEach((x,i)=>x.mcb=x.siv=i===0)],
 ['MCB 2대 투입',s=>s.units.forEach((x,i)=>x.mcb=x.siv=i!==0)],
 ['MCB 전체 개방',s=>s.units.forEach(x=>x.mcb=x.siv=false)],
 ['MCB 표시 회로 이상',s=>s.mcbCircuit=false],
 ['ACV · 1개 Unit 검지',s=>s.units.slice(1).forEach(x=>x.voltage=0)],
 ['DCV · 1개 Unit 검지',s=>s.units.forEach((x,i)=>x.voltage=i?0:1500)],
 ['교류 순간 단전 · 0.5초',()=>{},500],
 ['교류 지속 단전 · 1초 이상',()=>{},Infinity],
 ['SIV 1대 구동',s=>s.units.slice(1).forEach(x=>x.siv=false)],
 ['SIV 전체 정지',s=>s.units.forEach(x=>x.siv=false)],
 ['SIV 경고장 1회',s=>sivEvent(s.units[0],0)],
 ['SIV 60초 이내 재고장',s=>{sivEvent(s.units[0],0);sivEvent(s.units[0],60000)}],
 ['L1 트립',s=>{s.units[0].faults=['L1FR'];s.units.forEach(x=>x.voltage=1500)}],
 ['Unit 차단 유지',s=>{const x=s.units[0];x.faults=['MTAR'];cutout(x,'ucor',true);x.faults=[]}],
 ['차량 차단 유지',s=>{const x=s.units[0];x.faults=['CIFR'];cutout(x,'vcor',true);x.faults=[]}],
 ['차량 차단 · 다른 고장 잔존',s=>{const x=s.units[0];x.faults=['CIFR','EOCR'];cutout(x,'vcor',true)}],
 ['출입문 1개 · 7.5 mm',s=>s.gaps[79]=7.5],
 ['출입문 1개 · 7.6 mm',s=>s.gaps[79]=7.6],
 ['출입문 검지 회로 이상',s=>s.doorCircuit=false],
 ['제어전원 상실',s=>s.control=false]
]
