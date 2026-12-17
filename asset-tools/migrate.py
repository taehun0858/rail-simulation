from pathlib import Path
A=Path('asset-tools')
p=A/'cab.js';s=p.read_text('utf8')
def sub(a,b,t):
 global s
 s=s[:s.index(a)]+t+'\n'+s[s.index(b,s.index(a)):]
sub('const bc=await','const views=',"""for(const o of Object.values(ids))if(o.userData.legend&&o.isMesh){
 const map=o.material.map;map.anisotropy=8;o.material=new T.MeshBasicMaterial({map})
}""")
s=s.replace("'계기판':[.11,.933,0,1.02,.27],","""'계기판':[.147,.954,-.015,1.115,.26],
 '표시등':[.146,.852,-.015,1.045,.25],
 '좌측 SW':[-.71,.753,.24,.715,.12],
 '주 SW':[-.23,.812,.031,.315,1.47],
 'ADU':[.119,.993,-.035,.47,.22],""").replace("'스위치':[.175,.815,.11,.84,.86]","'스위치':[.192,.811,.085,.68,1.26]")
sub("const names=","const display=", """const lamps=Array.from({length:14},(_,i)=>{
 const base=ids['Lamps.Lamp'+(i?i+1:'')],obj=ids[base.userData.asset_id+'.Emitter'],legend=ids[base.userData.asset_id+'.Legend']
 const s=surface(256,192)
 obj.material=obj.material.clone();legend.material=s.mat;s.tx.flipY=false
 const halo=new T.Sprite(new T.SpriteMaterial({map:shine.tx,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.29}))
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
 a.addColorStop(0,c?'#fffed69a':'#ffffff12');a.addColorStop(1,'#ffffff00')
 g.fillStyle=a;g.fillRect(0,0,256,192)}
 const lines=name.split('|');g.fillStyle='#181817';g.font='bold 53px Arial'
 lines.forEach((t,i)=>g.fillText(t,128,99+(i-(lines.length-1)/2)*60,232));s.tx.needsUpdate=true
}""")
s=s.replace("ids['Lamps.Light'].material=new T.MeshBasicMaterial({color:'#252831'})","").replace("'BC.BC'","'Gauges.Aux'")
sub('const capKeys=', 'const breaker=',"""const capKeys={'Lamps.Button':'ep','Buttons.Button4':'extend','Buttons.Button6':'rs','Buttons.Button7':'cprs','Switches.Button':'down','Switches.Button2':'up','Switches.Button3':'mc','Switches.Button4':'mo','Switches.Button5':'bell'}""")
s=s.replace("needle('Gauges.Aux',v.pressure)","needle('Gauges.Aux',v.mcb?.51:0);ids['Gauges.MR.BCNeedle'].rotation.reorder('YXZ');aim('Gauges.MR.BCNeedle','y',(130-260*v.pressure)*Math.PI/180)")
sub(" aim('Switches.Toggle.Pivot'",' breaker.forEach',""" aim('SideSelector.Pivot','y',v.park?.77:-.77)
 aim('Lamps.EBCOS.Pivot','y',v.active.includes('eb')?-.68:.68)
 aim('Switches.Rotary2.Pivot','y',v.dc?.76:-.76)""")
sub(" ids['Lamps.Light'].material.color.set","function animate(t)", """}""")
sub(" if(last.alert&&!last.black"," if(dirty)",'')
s=s.replace("if(id.startsWith('Gauges.MR'))return 'mr'","if(id.startsWith('Gauges.MR'))return last.expected==='bc'?'bc':'mr'")
sub(" if(id.startsWith('Switches.Toggle3'))"," for(const [name,k]", """ if(id.startsWith('SideSelector'))return last.park?'unpark':'park'
 if(id.startsWith('Lamps.EBCOS'))return last.active.includes('eb')?'ebr':'eb'
 if(id.startsWith('Switches.Buzzer.Label'))return 'bell'""")
p.write_text(s,'utf8')
p=A/'game.js';s=p.read_text('utf8')
sub(" const g='#56ff9b'",' let msg=st.monitor',""" const y='#ffed12',r='#ff4040'
 const lights=[false,pan&&!dc&&y,pan&&dc&&y,power&&y,mcb&&y,!mcb&&!dual&&r,fail&&r,false,false,!doors&&y,false,mcb&&!fail&&!comm&&y,false,false]""")
s=s.replace(" if(i===6&&has('close'))lights[11]=g","").replace('window.renderCab({noCurrent','window.renderCab({dc,noCurrent')
s=s.replace("mc:mcb,mo:!mcb&&!dual","up:last==='up',down:last==='down',mc:last==='mc',mo:last==='mo'")
s=s.replace("if(k==='check'||['mcn','cr'].includes(k))","if(['rs','extend','cprs','cprsr','park','unpark'].includes(k))setView('좌측 SW')\n else if(['mo','mc','up','down'].includes(k))setView('주 SW')\n else if(k==='check'||['mcn','cr'].includes(k))")
p.write_text(s,'utf8')
p=A/'game.html';s=p.read_text('utf8').replace('<button data-view="스위치">',''.join('<button data-view="'+n+'">'+n+'</button>' for n in ['표시등','주 SW','좌측 SW','ADU'])+'<button data-view="스위치">').replace('표시등과 BC 위치는 임시 배치','MR·BC 공용 압력계 · 일부 명판과 점등 조건은 추정')
p.write_text(s,'utf8')
p=A/'game-test.cjs';s=p.read_text('utf8').replace('length!==34','length!==14').replace('await p.mouse.click(174,430)',"""for(const [view,n] of [['표시등','lamps'],['주 SW','main'],['좌측 SW','left'],['스위치','sw'],['ADU','adu']]){
 await p.click('[data-view="'+view+'"]');await p.waitForTimeout(400);await p.locator('#viewport').screenshot({path:'asset-tools/'+n+'.png'})
}
await p.click('[data-view="운전석"]');await p.waitForTimeout(400);await p.mouse.click(174,430)""")
p.write_text(s,'utf8')

