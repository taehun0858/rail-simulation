from pathlib import Path
A=Path('asset-tools')
p=A/'build.py';s=p.read_text('utf8')
def inc(n):return (A/(n+'.inc')).read_text('utf8')
def replace(a,b,t):
 global s
 s=s[:s.index(a)]+t+'\n'+s[s.index(b,s.index(a)):]
replace("for n in ['A'","for n in ['Vehicle'",inc('dials'))
replace('def dial(p', 'g=panel(',inc('parts')+s[s.index('def dial(p'):s.index(" B(a,'Tag'")]+""" if n in ['V','Aux','A']:
  plate(a,'Tag',(0,-r-17,4),84,18,{'A':'전류계','V':'축전지 전압계','Aux':'가선 전압계'}[n])
 if n=='MR':
  z=node(a,'BCNeedle',(0,0,20.5),move='rotate Z');z.rotation_euler.z=radians(130)
  B(z,'Blade',(0,r*.3,0),(2,r*.98,1.25),'Red',.25)
""")
s=s.replace("face(a,'Screen',(0,210,34),101,119","face(a,'Screen',(0,196,34),119,181").replace("for x in [-20,20]:C(a,'Key',(x,134,36),8,7,'Rubber'","for x in [10,40]:C(a,'Key',(x,115,36),8,7,'Ivory'")
replace("a=node(None,'Lamps'","l=node(None,'BreakerPanel'",inc('lamps').split('for j in range(3):')[0]+"""cap=next(o for o in q.children if o.name.endswith('.Cap'))
for j in range(3):
 for k in range(10):
  th=tau*j/3+k*.15
  C(cap,'Arc',(17*cos(th),17*sin(th),7.15),1.6,.4,'Ivory',0,6)
plate(a,'EPanDS',(233,211,4.7),76,20,'EPanDS')
""")
replace("buttons=node(None,'Buttons'","k=node(None,'Breakers'",inc('left'))
replace("sw=node(None,'Switches'","B(f,'RadioSupport'",inc('deck'))
s=s.replace("toggle=['Switches.Toggle']","toggle=['Switches.Buzzer.Rocker']").replace("indicator=['Lamps.Lamp'],instrument_light=['Lamps.Box','Lamps.Light']","indicator=['Lamps.Lamp5'],instrument_light=['Lamps.Lamp10']")
s=s.replace("B(a,'Notch',(-53+75*sin(t),-39-75*cos(t),10),(8,11,1.5),'ABS',.5)","plate(a,'Notch',(-53+81*sin(t),-39-81*cos(t),9.6),17,15,str(2-i),'#151619','#fafaf4',False)").replace('for i in range(-3,4):','for i in range(-2,3):')
s=s.replace("'motion':","'motion':").replace('dict(id=o.name,parent=',"dict(id=o.name,legend=o.get('legend'),parent=")
s=s.replace('1320,14)','1320,8)')
p.write_text(s,'utf8')

