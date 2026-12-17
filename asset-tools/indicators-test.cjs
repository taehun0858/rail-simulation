const assert=require('node:assert/strict')
const src=require('node:fs').readFileSync(__dirname+'/indicators.js','utf8')
const {trainSignals,indicators,sivEvent,resetSiv,cutout}=new Function(src+';return {trainSignals,indicators,sivEvent,resetSiv,cutout}')()
let s=trainSignals()
const lit=(i,t=0)=>!!indicators(s,t).lights[i]
assert.deepEqual(indicators(s,0).lights.map(Boolean),[false,true,false,true,true,false,false,false,false,true,false,true,false,false])
for(let n=0;n<=3;n++){
 s.units.forEach((u,i)=>{u.siv=u.mcb=u.pan=i<n})
 assert.equal(lit(4),n===3);assert.equal(lit(5),n===0)
 assert.equal(lit(11),n>0);assert.equal(lit(1),n>0)
}
s.mcbCircuit=false;assert(!lit(4)&&!lit(5)&&lit(3))
s.units.forEach(u=>u.voltage=0)
assert(lit(1,0)&&lit(1,999)&&!lit(1,1000))
s.units[1].voltage=1500;assert(lit(2,1100)&&!lit(1,1100))
s.units[1].pan=false;assert(!lit(2,1200))
s=trainSignals()
for(const mode of ['regen','traction','air','coast']){
 s.mode=mode
 assert.equal(lit(3),['regen','traction'].includes(mode))
 for(let i=0;i<5;i++){s.outputs[i]=false;assert(!lit(3));s.outputs[i]=true}
}
s.mode='traction';s.stopped=true;assert(!lit(3))
for(let i=0;i<80;i++){s.gaps[i]=7.51;assert(!lit(9));s.gaps[i]=7.5;assert(lit(9))}
s.doorCircuit=false;assert(!lit(9))
for(const code of ['EOCR','CIFR','L1FR','ACOCRR','ArrOCR','MTAR','BMFR']){
 s.units[0].faults=[code];assert.equal(lit(6),code!=='BMFR');assert.equal(lit(7),code==='L1FR')
}
s=trainSignals()
const u=s.units[0]
for(const t of [59999,60000,60001]){
 sivEvent(u,0);assert(!lit(6));sivEvent(u,t);assert.equal(lit(6),t<=60000);resetSiv(u)
}
sivEvent(u,0,true);assert(lit(6)&&lit(11));resetSiv(u)
for(const [f,r,i] of [['CIFR','vcor',10],['BMFR','vcor',10],['MTAR','ucor',8]]){
 u.faults=[f,'EOCR'];assert(!lit(i));cutout(u,r,true);assert(lit(i)&&lit(6))
 u.faults=[f];cutout(u,r,false,true);assert(lit(i)&&!lit(6))
 u.faults=[];assert(lit(i));cutout(u,r,false,true);assert(!lit(i))
}
s.test=s.sqr1=true;assert(!lit(12));s.sqr2=true;assert(lit(12))
s.cprs=true;assert(lit(13));s.control=false;assert(!indicators(s,0).lights.some(Boolean))
console.log('Indicator boundaries PASS')
