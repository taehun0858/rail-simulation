from pathlib import Path
A=Path('asset-tools')
s=(A/'cab-classic.js').read_text('utf8')
def sub(a,b,v):
 global s
 s=s[:s.index(a)]+v+'\n'+s[s.index(b,s.index(a)):]
s=s.replace("orbit.update();dirty=true","orbit.update();dirty=true;document.getElementById('view').value=v")
s=s.replace("focus(innerWidth<650&&view==='운전석'?'계기판':view)","focus(view)").replace('orbit.maxDistance=5','orbit.maxDistance=11')
s=s.replace("'.31,.864", "'.31,.864").replace("[.31,.864,.095,1.59,.43]","[.29,.84,.095,1.66,.5]").replace("[.147,.954,-.015,1.115,.26]","[.14,.942,-.015,1.11,.3]")
sub("function screen(v){","const targets=", """let currentSpeed=55
function screen(v){
 const g=display.ctx
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function text(t,x,y,s,c='#effaff',w=595){g.fillStyle=c;g.font='bold '+s+'px Malgun Gothic';g.fillText(t,x,y,w)}
 box(0,0,640,480,'#0c1926')
 box(0,0,640,63,'#2c557b')
 text('2077',72,32,36);text('차량 상태',315,32,30);text(v.stop?'정차':'운행',572,32,31)
 for(let i=0;i<8;i++){
  const x=16+77*i
  box(x,85,69,53,i===1&&v.msg.includes('2호차')?red:'#bbd1dd')
  text(i+1,x+34,112,28,'#10243b')
  for(let j=0;j<3;j++)box(x+j*24,145,20,16,v.doors?gold:'#4fcbb9')
 }
 const cells=[['MCB',v.mcb],['SIV',v.mcb&&!v.fail&&!v.comm],['PAN',v.pan],['PARK',v.park],['BC',v.pressure>0],['EB',v.emergency],['ScB',v.sc],['CPRS',v.cprs]]
 cells.forEach(([t,on],i)=>{const x=16+i*77;box(x,184,69,56,on?(i===5||i===6?'#e65141':'#208369'):'#233444');text(t,x+34,212,24,on?'#fff':'#97aabb',64)})
 for(const [i,k,value] of [[0,'MR',v.mr==='저하'?.22:.78],[1,'BC',v.pressure]]){
 const y=282+i*62;text(k,54,y,31);box(100,y-14,374,28,'#23394b')
 box(100,y-14,374*value,28,i?blue:v.mr==='저하'?red:green)
 for(let j=1;j<10;j++)box(100+j*37.4,y-14,2,28,'#0f2334')
 }
 text(v.out?'—':v.brake===8?'EB':v.brake?'B'+v.brake:'REL',555,312,42,v.brake===8?red:'#dcf9ff')
 const fault=v.dsd?'DSD':v.mr==='저하'?'MR ↓':v.comm?'SIV COMM':v.fail?'SIV FAULT':v.msg.includes('과전류')?'AC OC':v.msg.includes('출입문 열림 불능')?'DOOR':v.msg.includes('2호차')?'02 BC':v.emergency?'EB':v.alert?'FAULT':''
 box(15,392,610,72,fault?'#702928':'#163749')
 text(fault||'2077     •     '+(v.dc?'DC':'AC'),320,429,36,fault?'#fff0c4':'#91d6e4')
 display.tx.needsUpdate=true
}
""")
s=s.replace("v.stop?'000':'055'","String(Math.round(currentSpeed)).padStart(3,'0')")
s=s.replace("const capKeys={","const capKeys={'Extra.Sc':'sc','Extra.LS':'ls',")
s=s.replace("for(const [id,k] of Object.entries(capKeys)){", """function plate(parent,text,w,h,x,y,z){
 const tag=surface(300,94);tag.ctx.fillStyle='#171c22';tag.ctx.fillRect(0,0,300,94)
 tag.ctx.font='bold 68px Arial';tag.ctx.fillStyle='#fff';tag.ctx.fillText(text,150,49,280)
 const mesh=face(parent,w,h,y,tag.mat);mesh.position.x=x;mesh.position.z=z;return mesh
}
for(const [n,x,txt] of [['Extra.Sc',-.062,'ScBS'],['Extra.LS',.062,'LSBS']]){
 const o=new T.Group();ids.BreakerPanel.add(o);o.position.set(x,.507,.122);o.rotation.x=Math.PI/2;o.userData.asset_id=n+'.Base'
 const rim=new T.Mesh(new T.CylinderGeometry(.025,.025,.012,32),new T.MeshStandardMaterial({color:0x999da2,metalness:.6}));o.add(rim)
 const cap=new T.Mesh(new T.CylinderGeometry(.019,.019,.019,32),new T.MeshStandardMaterial({color:n==='Extra.Sc'?0xa52d17:0x205d4b}))
 cap.position.y=.014;o.add(cap);ids[n+'.Cap']=cap;plate(o,txt,.069,.022,0,.004,.04)
}
for(const [i,txt] of ['MCN','BVN1','BVN2','IVCN','HCRN'].entries()){
 const base=ids['Breakers.NFB'+(i?i+1:'')]
 plate(base,txt,.032,.013,0,.039,.033)
}
for(const [id,k] of Object.entries(capKeys)){""",1)
s=s.replace("let last={},blink=false,stamp=0","let last={},stamp=0,goalSpeed=55,pressedUntil=0")
s=s.replace("last=v;dirty=true","last=v;dirty=true;goalSpeed=v.stop?0:55;pressedUntil=performance.now()+390")
s=s.replace("needle('Gauges.Speed',v.stop?0:55/140)","")
s=s.replace("aim('PowerHandle.Hub.Pivot','y',v.power?-.32:.08)","aim('PowerHandle.Hub.Pivot','y',v.power?-.32:.08);aim('PowerHandle.Hub.Pivot','x',v.action==='grip'?-.08:0)")
s=s.replace("o.material.emissive.set(lit?(k==='ep'||k==='sc'?red:green):0)","o.material.emissive.set(lit?(k==='ep'||k==='sc'?red:green):0)")
s=s.replace(" for(const [id,{obj,axis,end}] of targets){",""" if(last.lights&&Math.abs(currentSpeed-goalSpeed)>.001){
 currentSpeed+=Math.sign(goalSpeed-currentSpeed)*Math.min(Math.abs(goalSpeed-currentSpeed),dt*.032)
 aduSpeed(last);needle('Gauges.Speed',currentSpeed/140);dirty=true
 }
 if(pressedUntil&&t>pressedUntil){
 pressedUntil=0
 for(const [id,k] of Object.entries(capKeys))if(['up','down','bell','mc','mo','rs'].includes(k)){
 const o=ids[id+'.Cap'];o.position.y=o.userData.rest;o.material.emissiveIntensity=0
 }
 ids['PowerHandle.Hub.Pivot'].rotation.x=0;dirty=true
 }
 for(const [id,{obj,axis,end}] of targets){""")
s=s.replace("targets.set(n,{obj:o.rotation","targets.set(n+axis,{obj:o.rotation").replace("targets.delete(o.userData.asset_id)","targets.delete(o.userData.asset_id+'y')")
s=s.replace("if(id.startsWith('BrakeHandle'))return '@제동'","if(id.startsWith('BrakeHandle'))return ['out','in'].includes(last.expected)?last.expected:'@제동'")
s=s.replace("down=[e.clientX,e.clientY];dragBrake=hit", "down=[e.clientX,e.clientY];dragBrake=window.canDrive()&&hit")
s=s.replace("if(down&&!dragBrake)return","hint.style.left=Math.min(innerWidth-150,e.clientX+14)+'px';hint.style.top=Math.min(innerHeight-56,e.clientY+16)+'px';if(down&&!dragBrake)return")
s=s.replace("hint.textContent=k?window.keyName(k):''","hint.textContent=window.canDrive()&&k?window.keyName(k):''")
s=s.replace("window.refreshCab()\nwindow.cabReady=true","window.cabReady=true;window.readyDesk()")
(A/'cab.js').write_text(s,'utf8')

