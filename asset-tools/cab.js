import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
async function setup(){
const el=document.getElementById('viewport'), renderer=new T.WebGLRenderer({antialias:true,alpha:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
const canvas=renderer.domElement;el.append(canvas)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,2,.008,12),orbit=new OrbitControls(camera,canvas)
const env=new T.PMREMGenerator(renderer);scene.environment=env.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.58;env.dispose()
scene.add(new T.HemisphereLight(0xe9f4ff,0x738497,1.12))
const key=new T.DirectionalLight(0xfff8eb,1.55);key.position.set(-2,4,2);scene.add(key)
const loader=new GLTFLoader()
async function load(b64){return (await loader.parseAsync(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer,'')).scene}
const root=await load('MODEL_DATA'),ids={}
function index(o){o.traverse(x=>{if(x.userData.asset_id)ids[x.userData.asset_id]=x})}
index(root);scene.add(root)
for(const o of Object.values(ids))if(o.userData.legend&&o.isMesh){
 const map=o.material.map;map.anisotropy=8;o.material=new T.MeshBasicMaterial({map})
}
const views={
 '운전석':[.29,.84,.095,1.66,.5],
 '전체':[0,.786,.1,2.35,.4],
 '계기판':[.14,.942,-.015,1.11,.3],
 '표시등':[.05,.852,-.015,.94,.54],
 '좌측 SW':[-.71,.688,.24,.94,.11],
 '주 SW':[-.23,.812,.031,.315,1.47],
 'ADU':[.119,.993,-.035,.47,.22],
 '배전반':[-.71,.335,.25,.85,.16],
 '제동':[.59,.88,.26,.54,1.10],
 '스위치':[.192,.811,.085,.68,1.26],
 '모니터':[.864,.953,.035,.51,.49]}
let view='운전석',dirty=true
function focus(v){
 view=v;const [x,y,z,w,a]=views[v],dist=w/(2*Math.tan(Math.PI/10)*Math.min(2.72,camera.aspect))
 orbit.target.set(x,y,z);camera.position.set(x,y+Math.sin(a)*dist,z+Math.cos(a)*dist)
 orbit.update();dirty=true;document.getElementById('view').value=v
 document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view))
}
orbit.addEventListener('start',()=>window.pinCamera?.())
orbit.minDistance=.16;orbit.maxDistance=11;orbit.maxPolarAngle=Math.PI*.54;orbit.addEventListener('change',()=>dirty=true)
function size(){let {clientWidth:w,clientHeight:h}=el;if(!w||!h)return;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();focus(view)}
new ResizeObserver(size).observe(el);size()
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>focus(b.dataset.view))
function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
 const ctx=c.getContext('2d');ctx.textAlign='center';ctx.textBaseline='middle'
 return {ctx,tx,mat:new T.MeshBasicMaterial({map:tx,side:T.DoubleSide})}
}
function face(parent,w,h,y,mat){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.rotation.x=-Math.PI/2;m.position.y=y;parent.add(m);return m
}
const shine=surface(128,128),grad=shine.ctx.createRadialGradient(64,64,4,64,64,64)
grad.addColorStop(0,'white');grad.addColorStop(1,'rgba(255,255,255,0)');shine.ctx.fillStyle=grad;shine.ctx.fillRect(0,0,128,128)
const lamps=Array.from({length:14},(_,i)=>{
 const base=ids['Lamps.Lamp'+(i?i+1:'')],obj=ids[base.userData.asset_id+'.Emitter'],legend=ids[base.userData.asset_id+'.Legend']
 const s=surface(256,192)
 obj.material=obj.material.clone();legend.material=s.mat;s.tx.flipY=false
 const halo=new T.Sprite(new T.SpriteMaterial({map:shine.tx,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.085}))
 halo.position.y=.006;halo.scale.set(.084,.062,1);obj.add(halo)
 const tint=[5,6,7,8,13].includes(i)?'#a04446':i===10?'#166044':'#999990'
 return {obj,s,halo,name:base.userData.legend,tint}
})
function light(l,c){
 if(l.last===c)return;l.last=c
 const {s,halo,name,obj,tint}=l
 halo.visible=!!c;if(c)halo.material.color.set(c)
 obj.material.color.set(c||tint);obj.material.emissive.set(c||0);obj.material.emissiveIntensity=c?.86:0
 const g=s.ctx;g.fillStyle=c||tint;g.fillRect(0,0,256,192)
 for(const x of [52,204]){
 const a=g.createRadialGradient(x,95,0,x,95,108)
 a.addColorStop(0,c?'#fffed665':'#ffffff12');a.addColorStop(1,'#ffffff00')
 g.fillStyle=a;g.fillRect(0,0,256,192)}
 const lines=name.split('|');g.fillStyle='#080909';g.font='bold 59px Arial'
 lines.forEach((t,i)=>g.fillText(t,128,99+(i-(lines.length-1)/2)*60,232));s.tx.needsUpdate=true
}
const display=surface(640,480);display.tx.flipY=false;ids["Monitor.Screen"].material=display.mat
const red='#ff5148',green='#54ff99',gold='#ffcc4a',blue='#66dcff'
let currentSpeed=55
function screen(v){
 const g=display.ctx
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function text(t,x,y,s,c='#effaff',w=595){g.fillStyle=c;g.font='bold '+s+'px Malgun Gothic';g.fillText(t,x,y,w)}
 box(0,0,640,480,'#0c1926')
 if(v.prep){
  const p=v.prep
  if(!p.live||!p.MON||!p.MOAN){box(0,0,640,480,'#080b0d');display.tx.needsUpdate=true;return}
  box(0,0,640,58,'#234c78');text('2077',67,29,28);text(['운전 상태','차량 상태','출고 화면','압력'][p.page],320,29,32);text(p.ats?'ATS':'ATC',565,29,26)
  for(let i=0;i<10;i++){
   const x=15+61*i
   box(x,71,56,42,'#c5d7e6');text(i+1,x+28,92,25,'#152835')
   for(let j=0;j<8;j++)box(x+j%4*14,119+Math.floor(j/4)*14,12,11,p.doors&&j<4?red:green)
  }
  if(p.page===3){
   for(const [i,[name,value]] of [['MR',p.mr],['BC',p.bc],['ACM',p.aux]].entries()){
    const y=185+i*55;text(name,60,y,25);box(112,y-14,370,28,'#273c50')
    box(112,y-14,370*value/10,28,i===1?gold:green);text(value.toFixed(1),552,y,30)
   }
   text('kg/cm²',548,334,21)
  }else{
   for(let n=0;n<3;n++){
    const x=15+n*204
    box(x,158,197,34,'#244266');text('UNIT 0'+(n+1),x+98,175,22)
    for(const [i,[name,on]] of [['ACM',p.acm],['PAN',p.pan],['MCB',p.mcb],['SIV',p.mcb]].entries()){
     const y=197+i*34
     box(x,y,197,31,on?'#137663':'#213348');text(name,x+52,y+16,21)
     text(on?['구동','상승','투입','구동'][i]:['정지','하강','차단','정지'][i],x+146,y+16,21,on?green:'#b0bac5')
    }
   }
   text(p.volts+' V     '+p.kv+' kV     MR '+p.mr.toFixed(1)+'     BC '+p.bc.toFixed(1)+'     ACM '+p.aux.toFixed(1),320,353,22,blue)
  }
  const status=[v.emergency&&'비상제동 동작',p.sc&&'보안제동 동작',p.dirs&&'비연동 취급',p.doors?'출입문 열림':'출입문 닫힘',p.park&&'주차제동 동작'].filter(Boolean)
  box(12,373,616,47,v.emergency||p.doors?'#802c41':'#154459');text(status.join('  ·  '),320,396,25)
  box(12,427,616,45,'#27658a');text(['차량 상태  ›','출고 화면  ›','압력  ›','확인'][p.page],320,450,26)
  display.tx.needsUpdate=true;return
 }
 if(v.first){
  const pink='#ff92bb',line='#7d9fcb'
  box(0,0,640,61,'#28568a')
  text('운전상태',110,31,36);text('2077',327,31,34);text(v.stop?'정차':'운행',544,31,36)
  for(const [x,on,name,status] of [[12,v.pan,'Pan',v.pan?'상승':'차단'],[326,v.mcb,'MCB',v.mcb?'투입':'차단']]){
   const c=on?green:red
   box(x,75,302,193,'#162b43')
   text(name,x+151,108,43)
   g.lineWidth=10;g.lineCap='round';g.lineJoin='round'
   function stroke(color,...pts){
    g.strokeStyle=color;g.beginPath()
    for(let i=0;i<pts.length;i+=2)g.lineTo(x+pts[i],pts[i+1])
    g.stroke()
   }
   if(name==='Pan'){
    const top=on?144:183
    stroke(line,64,138,238,138);stroke(line,85,207,217,207)
    stroke(c,181,203,113,(top+203)/2,165,top)
    stroke(c,114,top,205,top)
   }else{
    stroke(line,49,191,99,191);stroke(line,203,191,253,191)
    stroke(c,99,191,on?203:180,on?191:145)
    for(const dx of [99,203]){g.beginPath();g.arc(x+dx,191,11,0,Math.PI*2);g.fillStyle=c;g.fill()}
   }
   text(status,x+151,241,38,c)
  }
  box(12,280,616,63,v.doors?'#822d53':'#174461')
  text(v.doors?'출입문 열림':'출입문 닫힘',310,311,43)
  for(let j=0;j<10;j++){
   const x=16+j*61
   text(String(j+1),x+27,365,26,line)
   box(x,384,55,47,'#496487')
   for(const dx of v.doors?[1,40]:[2,28])box(x+dx,386,v.doors?14:25,43,v.doors?pink:'#bce6ee')
  }
  box(16,447,608,18,v.mcb?green:'#294768')
  display.tx.needsUpdate=true
  return
 }
 box(0,0,640,63,'#2c557b')
 text('2077',72,32,36);text('차량 상태',315,32,30);text(v.stop?'정차':'운행',572,32,31)
 for(let i=0;i<10;i++){
  const x=16+61*i
  box(x,85,56,53,i===1&&v.msg.includes('2호차')?red:'#bbd1dd')
  text(i+1,x+28,112,28,'#10243b')
  for(let j=0;j<8;j++)box(x+j%4*14,143+Math.floor(j/4)*12,12,10,!v.doorCircuit?'#798796':v.gaps[8*i+j]>7.5?gold:'#4fcbb9')
 }
 const cells=[['MCB',v.mcb],['SIV',v.sivRunning],['PAN',v.pan],['PARK',v.park],['BC',v.pressure>0],['EB',v.emergency],['ScB',v.sc],['CPRS',v.cprs]]
 cells.forEach(([t,on],i)=>{const x=16+i*77;box(x,184,69,56,on?(i===5||i===6?'#e65141':'#208369'):'#233444');text(t,x+34,212,24,on?'#fff':'#97aabb',64)})
 for(const [i,k,value] of [[0,'MR',v.mr==='저하'?.22:.78],[1,'BC',v.pressure]]){
 const y=282+i*62;text(k,54,y,31);box(100,y-14,374,28,'#23394b')
 box(100,y-14,374*value,28,i?blue:v.mr==='저하'?red:green)
 for(let j=1;j<10;j++)box(100+j*37.4,y-14,2,28,'#0f2334')
 }
 text(v.out?'—':v.brake===8?'EB':v.brake?'B'+v.brake:'REL',555,312,42,v.brake===8?red:'#dcf9ff')
 const fault=v.lights[7]?'L1 차단 동작':v.dsd?'DSD':v.mr==='저하'?'MR ↓':v.comm?'SIV COMM':v.fail?'SIV FAULT':v.msg.includes('과전류')?'AC OC':v.msg.includes('출입문 열림 불능')?'DOOR':v.msg.includes('2호차')?'02 BC':v.emergency?'EB':v.alert?'FAULT':''
 box(15,392,610,72,fault?'#702928':'#163749')
 if(v.lights[6]){box(30,408,24,24,'#ffffff');text('ASiLp',51,447,15)}
 text(fault||'2077     •     '+(v.dc?'DC':'AC'),320,429,36,fault?'#fff0c4':'#91d6e4')
 display.tx.needsUpdate=true
}

const targets=new Map()
const adu=ids['ADU.Screen']
const panel=surface(600,810);panel.tx.flipY=false
const original=adu.material.map.image
adu.material=panel.mat
function aduSpeed(v){
 const g=panel.ctx;if(v.prep&&!v.prep.live){g.fillStyle='#080b0d';g.fillRect(0,0,600,810);panel.tx.needsUpdate=true;return}g.drawImage(original,0,0,600,810)
 g.fillStyle='#10141b';g.fillRect(209,220,182,72)
 g.font='bold 70px monospace';g.fillStyle='#ff6239';g.fillText(String(Math.round(currentSpeed)).padStart(3,'0'),300,257)
 panel.tx.needsUpdate=true
}

for(const n of ['Gauges.A','Gauges.V','Gauges.Aux','Gauges.MR','Gauges.Speed']){
 const o=ids[n+'.Scale'];o.material=new T.MeshBasicMaterial({map:o.material.map})
}

function aim(n,axis,end){const o=ids[n];if(!o)throw Error(n);targets.set(n+axis,{obj:o.rotation,axis,end})}
function needle(id,t){ids[id+".Needle"].rotation.reorder("YXZ");aim(id+'.Needle','y',(130-260*t)*Math.PI/180)}
const capKeys={'Buttons.Button8':'acm','Buttons.Button2':'test','Extra.Sc':'sc','Extra.LS':'ls','Lamps.Button':'ep','Buttons.Button4':'extend','Buttons.Button6':'rs','Buttons.Button7':'cprs','Switches.Button':'down','Switches.Button2':'up','Switches.Button3':'mc','Switches.Button4':'mo','Switches.Button5':'bell'}
const breaker=['mcnr','bv1','bv2','iv','hcr']
function plate(parent,text,w,h,x,y,z){
 const tag=surface(300,94);tag.ctx.fillStyle='#171c22';tag.ctx.fillRect(0,0,300,94)
 tag.ctx.font='bold 68px Arial';tag.ctx.fillStyle='#fff';tag.ctx.fillText(text,150,49,280)
 const mesh=face(parent,w,h,y,tag.mat);mesh.position.x=x;mesh.position.z=z;return mesh
}
for(const [n,x,txt] of [['Extra.Sc',-.062,'ScBS'],['Extra.LS',.062,'LSBS']]){
 const o=new T.Group();ids.BreakerPanel.add(o);o.position.set(x,.518,.123);o.rotation.x=Math.PI/2;o.userData.asset_id=n+'.Base'
 const rim=new T.Mesh(new T.CylinderGeometry(.025,.025,.012,32),new T.MeshStandardMaterial({color:0x999da2,metalness:.6}));o.add(rim)
 const cap=new T.Mesh(new T.CylinderGeometry(.019,.019,.019,32),new T.MeshStandardMaterial({color:n==='Extra.Sc'?0xa52d17:0x205d4b}))
 cap.position.y=.014;o.add(cap);ids[n+'.Cap']=cap;plate(o,txt,.069,.022,0,.004,.04)
}
for(const [i,txt] of ['MCN','BVN1','BVN2','IVCN','HCRN'].entries()){
 const base=ids['Breakers.NFB'+(i?i+1:'')]
 plate(base,txt,.032,.013,0,.039,.033)
}
for(const [id,k] of Object.entries(capKeys)){
 const o=ids[id+'.Cap'];o.material=o.material.clone();o.userData.rest=o.position.y
}
let last={},stamp=0,goalSpeed=55,pressedUntil=0
const auxMat=ids['Gauges.Aux.Scale'].material,acScale=surface(512,512)
acScale.tx.flipY=auxMat.map.flipY
{
 const g=acScale.ctx;g.fillStyle='#edece4';g.fillRect(0,0,512,512);g.fillStyle=g.strokeStyle='#161824';g.font='bold 33px Arial'
 for(let i=0;i<=60;i++){
  const a=(140+260*i/60)*Math.PI/180,x=Math.cos(a),y=Math.sin(a),r=i%10?216:201
  g.lineWidth=i%5?3:5;g.beginPath();g.moveTo(256+x*230,256+y*230);g.lineTo(256+x*r,256+y*r);g.stroke()
  if(!(i%10))g.fillText(i/2,256+x*171,256+y*171)
 }
 g.fillText('kV',256,348);acScale.tx.needsUpdate=true
}
for(const k of ['Light','Light2']){
 const o=ids['Switches.Rotary.'+k];o.material=o.material.clone()
}
function sync(v){
 last=v;dirty=true;goalSpeed=v.stop?0:55;pressedUntil=performance.now()+390
 const p=v.prep
 if((v.first||p)&&v.stop)currentSpeed=0
 ids['Gauges.Aux.Scale'].material=p&&!v.dc?acScale.mat:auxMat
 aim('Switches.Rotary.Pivot','y',p?.ats?-.76:.76)
 for(const k of ['Light','Light2']){
  const m=ids['Switches.Rotary.'+k].material
  m.emissive.set(p?.live&&!!p.ats===(k==='Light')?(k==='Light'?green:'#ffffff'):0)
  m.emissiveIntensity=1.8
 }
 v.lights.forEach((c,i)=>light(lamps[i],c||null))
 screen(v);aduSpeed(v);needle('Gauges.Speed',currentSpeed/140)
 needle('Gauges.MR',p?p.mr/12:v.mr==='저하'?.22:.78)
 needle('Gauges.Aux',p?p.kv/(v.dc?3:30):v.mcb?.51:0);ids['Gauges.MR.BCNeedle'].rotation.reorder('YXZ');aim('Gauges.MR.BCNeedle','y',(130-260*v.pressure)*Math.PI/180)
 needle('Gauges.A',v.power&&!v.noCurrent?.59:.015);needle('Gauges.V',p?p.volts/150:v.mcb?.74:0);
 aim('PowerHandle.Hub.Pivot','y',v.handlePower?-.32:.08);aim('PowerHandle.Hub.Pivot','x',v.action==='grip'?-.08:0)
 aim('BrakeHandle.Hub.Pivot','y',(150+270*v.brake/8)*Math.PI/180+Math.atan2(7,111))
 ids['BrakeHandle.Hub.Pivot'].visible=!v.out
 aim('SideSelector.Pivot','y',v.park?.77:-.77)
 aim('Lamps.EBCOS.Pivot','y',v.active.includes('eb')?-.68:.68)
 aim('Switches.Rotary2.Pivot','y',v.dc?.76:-.76)
 breaker.forEach((k,i)=>aim('Breakers.NFB'+(i?i+1:'')+'.Axis','x',v.trips.includes(k)?.72:-.36))
 for(const [id,k] of Object.entries(capKeys)){
 const o=ids[id+'.Cap'],lit=v.active.includes(k)
 o.material.emissive.set(lit?(k==='ep'||k==='sc'?red:green):0);o.material.emissiveIntensity=lit?1.7:0
 o.position.y=o.userData.rest-(lit?.005:0)
 }
}
function animate(t){
 requestAnimationFrame(animate)
 let dt=Math.min(90,t-stamp);stamp=t
 if(last.lights&&Math.abs(currentSpeed-goalSpeed)>.001){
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
 for(const [id,{obj,axis,end}] of targets){
 const delta=end-obj[axis];if(Math.abs(delta)<.001){obj[axis]=end;targets.delete(id)}else obj[axis]+=delta*(1-Math.exp(-dt/(id.includes('BrakeHandle')?105:155)))
 dirty=true
 }

 if(dirty){renderer.render(scene,camera);dirty=false}
}
requestAnimationFrame(animate)

const ray=new T.Raycaster(),pointer=new T.Vector2()
function hit(e){
 const r=canvas.getBoundingClientRect();pointer.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height)
 ray.setFromCamera(pointer,camera)
 const hits=ray.intersectObject(root,true)
 for(const h of hits){
 let o=h.object,id,hidden=false
 while(o){if(!o.visible)hidden=true;if(!id)id=o.userData.asset_id;o=o.parent}
 if(!hidden&&id)return id
 }
 return ''
}
function action(id){
 if(last.prep){
  if(id.startsWith('Switches.Rotary2'))return 'ads'
  if(id.startsWith('Switches.Rotary.'))return 'ats'
  if(id.startsWith('PowerHandle'))return 'power'
  if(id.startsWith('Pedal'))return 'horn'
  if(id.startsWith('Radio'))return 'radio'
  if(id.startsWith('Monitor'))return 'mon'
  if(id.startsWith('BrakeHandle'))return last.out?'in':'out'
  if(id.startsWith('BreakerPanel'))return 'panel'
 }
 if(id.startsWith('Gauges.MR'))return last.expected==='bc'?'bc':'mr'
 if(id.startsWith('BC.'))return 'bc'
 if(id.startsWith('ADU'))return 'adu'
 if(id.startsWith('Monitor'))return ['cars','pressure','view'].includes(last.expected)?last.expected:'mon'
 if(id.startsWith('PowerHandle'))return ['p1','grip'].includes(last.expected)?last.expected:'off'
 if(id.startsWith('BrakeHandle'))return ['out','in'].includes(last.expected)?last.expected:'@제동'
 if(id.startsWith('Buzzer'))return 'bell'
 if(id.startsWith('Radio'))return last.first?'':last.expected==='crew'?'crew':'ctrl'
 if(id.startsWith('SideSelector'))return last.park?'unpark':'park'
 if(id.startsWith('Lamps.EBCOS'))return last.active.includes('eb')?'ebr':'eb'
 if(id.startsWith('Switches.Buzzer.Label'))return 'bell'
 for(const [name,k] of Object.entries(capKeys))if(id.startsWith(name+'.'))return last.active.includes(k)?({ep:'epr',sc:'scr',ls:'lsr',eb:'ebr',cprs:'cprsr',park:'unpark'}[k]||k):k
 if(id.startsWith('Lamps'))return 'lamp'
 if(id.startsWith('Breakers')){
 if(['check','mcn','cr'].includes(last.expected))return last.expected
 return breaker[(Number(id.match(/NFB(\d*)/)?.[1])||1)-1]||'@배전반'
 }
 if(id.startsWith('BreakerPanel'))return '@배전반'
 return ''
}
let down,dragBrake=false,notch
const hint=document.getElementById('hover')
canvas.addEventListener('pointerdown',e=>{
 down=[e.clientX,e.clientY];dragBrake=window.canDrive()&&hit(e).startsWith('BrakeHandle.Hub.Pivot')&&!last.out
 if(dragBrake){orbit.enabled=false;canvas.setPointerCapture(e.pointerId);notch=last.brake}
},true)
canvas.onpointermove=e=>{
 hint.style.left=Math.min(innerWidth-150,e.clientX+14)+'px';hint.style.top=Math.min(innerHeight-56,e.clientY+16)+'px';if(down&&!dragBrake)return
 const k=action(hit(e))
 if(dragBrake){
 const o=ids['BrakeHandle.Hub.Pivot'],center=o.getWorldPosition(new T.Vector3()),p=new T.Vector3()
 if(!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-center.y-.01),p))return
 const a=(Math.atan2(center.z-p.z,p.x-center.x)*180/Math.PI-150+360)%360
 notch=a>315?0:Math.min(8,Math.round(a/270*8));targets.delete(o.userData.asset_id+'y')
 o.rotation.y=(150+270*notch/8)*Math.PI/180+Math.atan2(7,111);dirty=true
 hint.textContent=notch===8?'비상':notch?notch+'단':'완해'
 }else{hint.textContent=window.canDrive()&&k?window.keyName(k):'';canvas.style.cursor=k?'pointer':'grab'}
}
canvas.onpointerleave=()=>hint.textContent=''
canvas.onpointercancel=()=>{down=null;dragBrake=false;orbit.enabled=true;sync(last)}
canvas.onpointerup=e=>{
 if(!down)return
 let clicked=Math.hypot(e.clientX-down[0],e.clientY-down[1])<5;down=null;orbit.enabled=true
 if(dragBrake&&!clicked){window.cabPress(notch===8?'be':'b'+notch);sync(last)}
 else if(clicked){let k=action(hit(e));if(k.startsWith('@'))focus(k.slice(1));else if(k)window.cabPress(k)}
 dragBrake=false;hint.textContent=''
}
window.renderCab=sync;window.focusCab=focus
window.cabReady=true;window.readyDesk();document.getElementById('loading').hidden=true
}
setup().catch(e=>{console.error(e);document.getElementById('loading').textContent='3D 화면을 열 수 없습니다. WebGL 2를 지원하는 브라우저에서 열어 주세요.'})


