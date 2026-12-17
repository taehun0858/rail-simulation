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
 '운전석':[.31,.864,.095,1.59,.43],
 '전체':[0,.786,.1,2.35,.4],
 '계기판':[.147,.954,-.015,1.115,.26],
 '표시등':[.146,.852,-.015,1.045,.225],
 '좌측 SW':[-.71,.733,.24,.806,.09],
 '주 SW':[-.23,.812,.031,.315,1.47],
 'ADU':[.119,.993,-.035,.47,.22],
 '배전반':[-.71,.56,.23,.82,.19],
 '제동':[.59,.88,.26,.54,1.10],
 '스위치':[.192,.811,.085,.68,1.26],
 '모니터':[.85,.945,0,.48,.26]}
let view='운전석',dirty=true
function focus(v){
 view=v;const [x,y,z,w,a]=views[v],dist=w/(2*Math.tan(Math.PI/10)*Math.min(2.72,camera.aspect))
 orbit.target.set(x,y,z);camera.position.set(x,y+Math.sin(a)*dist,z+Math.cos(a)*dist)
 orbit.update();dirty=true
 document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view))
}
orbit.minDistance=.16;orbit.maxDistance=5;orbit.maxPolarAngle=Math.PI*.54;orbit.addEventListener('change',()=>dirty=true)
function size(){let {clientWidth:w,clientHeight:h}=el;if(!w||!h)return;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();focus(innerWidth<650&&view==='운전석'?'계기판':view)}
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
function screen(v){
 const g=display.ctx
 g.fillStyle='#071829';g.fillRect(0,0,640,480)
 function text(t,x,y,s,c='#e7f5ff',w=595){g.fillStyle=c;g.font='bold '+s+'px Malgun Gothic';g.fillText(t,x,y,w)}
 g.fillStyle='#1c4567';g.fillRect(0,0,640,86);text('2077     /     '+(v.stop?'정차':'운행 중'),320,45,42)
 text(v.msg,320,155,49,v.alert?gold:green)
 for(let i=0;i<8;i++){g.fillStyle=i===1&&v.msg.includes("2호차")?'#b53836':'#15566a';g.fillRect(16+77*i,218,69,75);text(i+1,50+77*i,257,36)}
 text('MR   '+v.mr,163,360,41,v.mr==='저하'?red:green,280)
 text('BC   '+v.bc,478,360,41,blue,280)
 text(v.brake===8?'비상제동':v.brake?'제동 '+v.brake+'단':'완해',320,437,43,v.brake===8?red:'#fff')
 display.tx.needsUpdate=true
}
const targets=new Map()
const adu=ids['ADU.Screen']
const panel=surface(600,810);panel.tx.flipY=false
const original=adu.material.map.image
adu.material=panel.mat
function aduSpeed(v){
 const g=panel.ctx;g.drawImage(original,0,0,600,810)
 g.fillStyle='#10141b';g.fillRect(209,220,182,72)
 g.font='bold 70px monospace';g.fillStyle='#ff6239';g.fillText(v.stop?'000':'055',300,257)
 panel.tx.needsUpdate=true
}

for(const n of ['Gauges.A','Gauges.V','Gauges.Aux','Gauges.MR','Gauges.Speed']){
 const o=ids[n+'.Scale'];o.material=new T.MeshBasicMaterial({map:o.material.map})
}

function aim(n,axis,end){const o=ids[n];if(!o)throw Error(n);targets.set(n,{obj:o.rotation,axis,end})}
function needle(id,t){ids[id+".Needle"].rotation.reorder("YXZ");aim(id+'.Needle','y',(130-260*t)*Math.PI/180)}
const capKeys={'Lamps.Button':'ep','Buttons.Button4':'extend','Buttons.Button6':'rs','Buttons.Button7':'cprs','Switches.Button':'down','Switches.Button2':'up','Switches.Button3':'mc','Switches.Button4':'mo','Switches.Button5':'bell'}
const breaker=['mcnr','bv1','bv2','iv','hcr']
for(const [id,k] of Object.entries(capKeys)){
 const o=ids[id+'.Cap'];o.material=o.material.clone();o.userData.rest=o.position.y
}
let last={},blink=false,stamp=0
function sync(v){
 last=v;dirty=true
 v.lights.forEach((c,i)=>light(lamps[i],c||null))
 screen(v);aduSpeed(v)
 needle('Gauges.MR',v.mr==='저하'?.22:.78)
 needle('Gauges.Aux',v.mcb?.51:0);ids['Gauges.MR.BCNeedle'].rotation.reorder('YXZ');aim('Gauges.MR.BCNeedle','y',(130-260*v.pressure)*Math.PI/180)
 needle('Gauges.A',v.power&&!v.noCurrent?.59:.015);needle('Gauges.V',v.mcb?.74:0);needle('Gauges.Speed',v.stop?0:55/140)
 aim('PowerHandle.Hub.Pivot','y',v.power?-.32:.08)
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
 if(id.startsWith('Gauges.MR'))return last.expected==='bc'?'bc':'mr'
 if(id.startsWith('BC.'))return 'bc'
 if(id.startsWith('ADU'))return 'adu'
 if(id.startsWith('Monitor'))return ['cars','pressure','view'].includes(last.expected)?last.expected:'mon'
 if(id.startsWith('PowerHandle'))return ['p1','grip'].includes(last.expected)?last.expected:'off'
 if(id.startsWith('BrakeHandle'))return '@제동'
 if(id.startsWith('Buzzer'))return 'bell'
 if(id.startsWith('Radio'))return last.expected==='crew'?'crew':'ctrl'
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
 down=[e.clientX,e.clientY];dragBrake=hit(e).startsWith('BrakeHandle.Hub.Pivot')&&!last.out
 if(dragBrake){orbit.enabled=false;canvas.setPointerCapture(e.pointerId);notch=last.brake}
},true)
canvas.onpointermove=e=>{
 if(down&&!dragBrake)return
 const k=action(hit(e))
 if(dragBrake){
 const o=ids['BrakeHandle.Hub.Pivot'],center=o.getWorldPosition(new T.Vector3()),p=new T.Vector3()
 if(!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-center.y-.01),p))return
 const a=(Math.atan2(center.z-p.z,p.x-center.x)*180/Math.PI-150+360)%360
 notch=a>315?0:Math.min(8,Math.round(a/270*8));targets.delete(o.userData.asset_id)
 o.rotation.y=(150+270*notch/8)*Math.PI/180+Math.atan2(7,111);dirty=true
 hint.textContent=notch===8?'비상':notch?notch+'단':'완해'
 }else{hint.textContent=k?window.keyName(k):'';canvas.style.cursor=k?'pointer':'grab'}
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
window.refreshCab()
window.cabReady=true;document.getElementById('loading').hidden=true
}
setup().catch(e=>{console.error(e);document.getElementById('loading').textContent='3D 화면을 열 수 없습니다. WebGL 2를 지원하는 브라우저에서 열어 주세요.'})


