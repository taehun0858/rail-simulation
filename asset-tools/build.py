from pathlib import Path
import bpy as b, bmesh, json,sys,os,struct
from math import *
from mathutils import Vector
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parent.parent/'Rail-Simulator-Assets'
for f in 'models materials textures renders preview blender'.split(): (R/f).mkdir(parents=True,exist_ok=True)
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=6
s.cycles.use_denoising=True
s.cycles.max_bounces=3
s.render.resolution_percentage=100
s.render.film_transparent=True
s.render.image_settings.color_mode='RGBA'
s.world=b.data.worlds.new("Studio")
s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.44,.51,.63,1)
s.view_settings.look='AgX - Medium High Contrast'
M={}; catalog={}
def mat(n,c,m=0,r=.4,e=0,tex=None,alpha=1):
 a=b.data.materials.new(n);M[n]=a;a.use_nodes=True
 p=a.node_tree.nodes['Principled BSDF'];i=p.inputs
 rgb=[(k/255)**2.2 for k in bytes.fromhex(c)]+[1]
 a.diffuse_color=rgb;i['Base Color'].default_value=rgb;i['Metallic'].default_value=m;i['Roughness'].default_value=r
 i['Alpha'].default_value=alpha
 if alpha<1:a.surface_render_method='BLENDED'
 if e:i['Emission Color'].default_value=rgb;i['Emission Strength'].default_value=e
 if tex:
  path=R/'textures'/(n+'.png');tex.save(path)
  t=a.node_tree.nodes.new('ShaderNodeTexImage');t.image=b.data.images.load(str(path));t.image.pack();t.location=(-550,300)
  for k in ['Base Color']+(['Emission Color'] if e else []):a.node_tree.links.new(t.outputs[0],i[k])
 catalog[n]=[c,m,r,e,alpha]
for row in [('Steel','343940',.44,.34),('Panel','44484b',.32,.37),('Shell','23272c',.36,.32),('Edge','15191e',.22,.27),('ABS','191c21',0,.24),('Rubber','101217',0,.68),('Al','bebfba',.82,.3),('Chrome','e0e3e7',.94,.19),('Ivory','eee9d7',.16,.29),('Red','c52e22',.1,.23,.24),('Green','70bb79',0,.22,.45),('Amber','ffa861',0,.27,.56),('Milk','cdcac0',0,.23,.4),('Glass','9bc6ec',.28,.13,0,None,.032)]:mat(*row)
def font(size):return ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',size)
for n,limit,div,unit in [('A',100,5,'A'),('V',150,3,'V'),('Aux',3,6,'kV'),('Speed',140,7,'Km/h'),('MR',12,6,'kg/cm²'),('BC',12,6,'BC')]:
 dark=n=='Speed';ink='#f4f4e8' if dark else '#161824'
 im=Image.new('RGB',(512,512),'#17191f' if dark else '#edece4');d=ImageDraw.Draw(im)
 def xy(i,r):
  t=radians(140+i*260);return (256+cos(t)*r,256+sin(t)*r)
 for i in range(10*div+1):
  v=i/(div*10);d.line([xy(v,230),xy(v,203 if i%10==0 else 211 if i%5==0 else 218)],fill=ink,width=5 if i%5==0 else 3)
  if i%10==0:d.text(xy(v,171),format(v*limit,'g'),font=font(33),fill=ink,anchor='mm')
 d.text((256,348),unit,fill=ink,font=font(39),anchor='mm')
 mat('Dial'+n,'ffffff',0,.55,.07,im)
im=Image.new('RGB',(600,810),'#161a26');d=ImageDraw.Draw(im)
def adxy(v,r):
 t=radians(133+274*v/120);return (300+cos(t)*r,284+sin(t)*r)
for r in [157,182]:d.arc((300-r,284-r,300+r,284+r),133,407,fill='#dddddc',width=3)
for i in range(0,121,5):
 d.line([adxy(i,157),adxy(i,136 if i%10==0 else 145)],fill='white',width=4)
 if i%10==0:d.text(adxy(i,118),str(i),font=font(22),anchor='mm',fill='white')
for i in [15,25,40,60,70,80,100,110]:
 x,y=adxy(i,224);d.ellipse((x-24,y-24,x+24,y+24),fill='#ffae48' if i==15 else '#eae4dc',outline='white',width=3)
 d.text((x,y),str(i),font=font(18),fill='#442b21',anchor='mm')
d.rectangle((205,216,395,296),'#11141a',outline='#eeeade',width=3)
d.text((300,255),'000',font=font(72),fill='#ff4b30',anchor='mm')
d.text((300,321),'Km/H',font=font(30),fill='white',anchor='mm')
for y,tx in [(372,'STOP'),(434,'YARD')]:
 d.rectangle((249,y-25,351,y+25),'#eae9df')
 d.text((300,y),tx,font=font(22),fill='#273139',anchor='mm')
for x,y,tx in [(425,612,'ROTATE TO DIM'),(425,637,'PUSH TO LAMP TEST'),(350,686,'ASPECT'),(350,710,'DISPLAY'),(500,686,'METER'),(500,710,'DISPLAY')]:d.text((x,y),tx,font=font(20),anchor='mm',fill='white')
mat('DialADU','ffffff',0,.48,.18,im)


for n in ['Vehicle','Side','View']:
 im=Image.new('RGB',(768,432),'#142135');d=ImageDraw.Draw(im)
 if n=='View':
  for i in range(42,0,-1):
   a=8+i*i*.3;v=27+int(60/i)
   d.rounded_rectangle((384-a,218-a*.77,384+a,218+a*.77),a*.6,(v,v+9,v+19),outline='#414d5a',width=2)
  for j in [-1,1]:
   d.polygon([(384+j*3,225),(384+j*123,432),(384+j*156,432)],'#768596')
   for i in range(1,10):d.line((384+j*10,219+i*i*2.7,384+j*155,219+i*i*2.7),fill='#303a46',width=3)
   for k in range(1,8):
    x=384+j*k*k*8;d.line((x,218-3*k*k,x,218-4*k*k),fill='#b0dbee',width=k)
 else:
  d.rectangle((0,0,768,48),'#305283');d.text((20,10),'2077    /    '+n.upper()+'     •     PREVIEW',font=font(24),fill='white')
  for j in range(8):
   x=22+j*92;d.rounded_rectangle((x,76,x+78,132),6,'#adbdcc')
   for k in range(3):d.rectangle((x+9+k*22,85,x+22+k*22,104),'#223049')
   for k in range(5):d.rectangle((x,155+k*36,x+76,182+k*36),'#2f4962' if (k+j)%4 else '#508778')
   d.rectangle((x,366,x+76,406),'#547ac0')
 mat(n,'ffffff',0,.21,.62,im)
cache={};objects=[];roots={};seq={}
def node(p,n,l=(0,0,0),mesh=None,rx=0,move=''):
 key=(p.name+'.' if p else '')+n
 seq[key]=seq.get(key,0)+1
 if seq[key]>1:key+=str(seq[key])
 o=b.data.objects.new(key,mesh);s.collection.objects.link(o);o.parent=p;o.location=Vector(l)*.001;o.rotation_euler.x=radians(rx)
 o['asset_id']=o.name;o['provisional']=True
 if move:o['motion']=move
 if not p:roots[n]=o
 if mesh is None:o.empty_display_size=.025
 objects.append(o);return o
def part(p,n,l,d,m='Panel',be=1,shape='box',segments=24,move=''):
 key=(d,m,be,shape,segments)
 if key not in cache:
  me=b.data.meshes.new(n+'_'+m);cache[key]=me
  bm=bmesh.new()
  if shape=='box':
   bmesh.ops.create_cube(bm,size=1)
   for v in bm.verts:v.co=Vector([v.co[i]*d[i] for i in range(3)])
  elif shape=='ball':bmesh.ops.create_uvsphere(bm,u_segments=24,v_segments=14,radius=d[0])
  else:bmesh.ops.create_cone(bm,cap_ends=True,segments=segments,radius1=d[0],radius2=d[0],depth=d[1])
  if be: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if e.calc_face_angle()>.55],offset=be,segments=3 if be>=3 else 1,affect='EDGES')
  for v in bm.verts:v.co*=.001
  bm.normal_update()
  for f in bm.faces:f.smooth=shape=='ball' or (shape=='round' and abs(f.normal.z)<.01)
  bm.to_mesh(me);bm.free();me.update();me.materials.append(M[m])
 return node(p,n,l,cache[key],move=move)
B=part
def C(p,n,l,r,h,m='Al',be=.5,N=32,move=''):return part(p,n,l,(r,h),m,be,'round',N,move)
def pins(p,x,y,z):
 for a in [-x,x]:
  for c in [-y,y]:
   C(p,'Bolt',(a,c,z+1),4,2,'Al',.45,10)
   B(p,'Slot',(a,c,z+2.1),(5,1.2,.3),'Edge',0)
def face(p,n,l,w,h,m,disc=False):
 k=64 if disc else 4
 uv=[(.5+.5*cos(i*tau/k),.5+.5*sin(i*tau/k)) for i in range(k)] if disc else [(0,0),(1,0),(1,1),(0,1)]
 me=b.data.meshes.new(n);me.from_pydata([((x-.5)*w*.001,(y-.5)*h*.001,0) for x,y in uv],[],[list(range(k))]);me.materials.append(M[m])
 u=me.uv_layers.new()
 for j,v in enumerate(uv):u.data[j].uv=v
 return node(p,n,l,me)
def bar(p,n,a,end,r,m):
 v=Vector(end)-Vector(a);o=C(p,n,Vector(a)+v/2,r,v.length,m,.35,16);o.rotation_euler=v.to_track_quat('Z','Y').to_euler();return o

# All dimensions below in millimetres. Driver at negative Y.
f=node(None,'Frame')
B(f,'Spine',(340,265,401),(1420,350,802),'Shell',12)
B(f,'Kick',(340,255,42),(1396,380,84),'Rubber',5)
for x,w,h in [(-229,282,785),(607,207,785),(881,338,680)]:
 a=node(f,'Tower',(x,-135,h/2))
 B(a,'Case',(0,0,0),(w,465,h),'Shell',8)
 t=node(a,'Access',(0,-232,0),rx=90)
 B(t,'Door',(0,0,3),(w-10,h-20,9),'Steel',3);pins(t,w/2-25,h/2-42,8)
for x in (61,355):
 a=node(f,'Door',(x,79,329),rx=90);B(a,'Sheet',(0,0,0),(289,537,26),'Steel',4)
 C(a,'Lock',((1 if x==61 else -1)*118,0,16),12,8)
 for y in [-190,190]:B(a,'Hinge',((-1 if x==61 else 1)*137,y,15),(14,60,16),'Edge',2)
for z,w,m in [(31,591,'Rubber'),(60,581,'Al')]:
 vs=[];fs=[]
 for i in range(33):
  x=(i/16-1)*w/2
  for y,h in [(-493+.00072*x*x,-15),(84,-15),(84,15),(-493+.00072*x*x,15)]:vs.append((x*.001,y*.001,h*.001))
  if i:
   for j in range(4):
    u=4*i+j;v=4*i+(j+1)%4;fs.append((u-4,v-4,v,u))
 fs.extend([(3,2,1,0),(128,129,130,131)])
 me=b.data.meshes.new('Footplate');me.from_pydata(vs,[],fs);me.materials.append(M[m])
 o=node(f,'Footplate',(208,0,z),me)
 mod=o.modifiers.new('Edge','BEVEL');mod.width=.004;mod.segments=3
a=node(None,'Pedal',(380,-178,75));B(a,'Mount',(0,0,5),(95,123,10),'Steel',4)
q=node(a,'Hinge',(0,-44,10),rx=14,move='rotate X');B(q,'Pad',(0,47,6),(73,99,13),'Rubber',5)
for j in range(10):B(q,'Ridge',(0,6+j*9,13),(66,4,3),'ABS',1)
desk=node(None,'Console')
B(desk,'Apron',(340,-40,722),(1416,267,122),'Shell',9)
B(desk,'Worktop',(340,-62,793),(1418,283,21),'Panel',6)
B(desk,'CenterLip',(208,-213,776),(590,88,56),'Steel',7)
B(desk,'Housing',(340,250,940),(1420,332,327),'Shell',15)
def panel(name,x=340,y=30,z=803):return node(None,name,(x,y,z),rx=77)
p=node(desk,'Rake',(340,30,803),rx=77)
B(p,'Back',(0,155,-51),(1420,341,100),'Edge',12)
B(p,'Fascia',(0,156,1),(1400,310,6),'Steel',2)
B(p,'Brow',(0,316,4),(1425,22,44),'ABS',10)
for x in [-702,702]:B(p,'Rail',(x,146,3),(17,330,43),'ABS',7)
pins(node(p,'PlateFix',(-230,200,4)),450,96,0)
B(p,'Serial',(-476,276,7),(142,35,5),'Al',1)
im=Image.new('RGB',(256,56),'#cfccba');ImageDraw.Draw(im).text((128,28),'2 0 7 7',font=font(46),fill='#323436',anchor='mm')
mat('Number','ffffff',.2,.48,0,im)
face(p,'Number',(-476,276,10),136,30,'Number')
B(p,'Divider',(-243,88,8),(901,9,10),'Edge',2)
mat('CapGreen','007f37',.05,.27)
mat('CapBlue','235463',.08,.31)
mat('Mushroom','d32215',.13,.27)
mat('LensSmoke','878782',.15,.22)
mat('LensRed','9c3033',.09,.25)
mat('LensGreen','13683c',.09,.26)
mat('Paint','202123',.31,.47)
def plate(p,n,loc,w,h,txt,bg='#14151a',fg='#f9f8ef',edge=True):
 W,H=round(w*6),round(h*6)
 im=Image.new('RGB',(W,H),bg);dr=ImageDraw.Draw(im)
 if edge:dr.rounded_rectangle((2,2,W-3,H-3),radius=min(16,H//6),outline=fg,width=3)
 lines=txt.split('|')
 for j,ln in enumerate(lines):
  size=int((.44 if n=='Legend' and len(lines)==1 else .69)*H/len(lines))
  while size>6:
   ff=ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf',size)
   if dr.textlength(ln,font=ff)<W*.89:break
   size-=2
  dr.text((W/2,H*(j+.5)/len(lines)),ln,font=ff,fill=fg,anchor='mm')
 key='Print_'+str(len(M));mat(key,'ffffff',.02,.61,.30 if n=='Legend' else .13,im)
 tag=face(p,n,loc,w,h,key);tag['legend']=txt
 return tag
def ring(p,n,l,r,inner,h,m):
 vs=[];fs=[]
 for j in range(40):
  ang=tau*j/40
  for rad,z in [(r,0),(r,h),(inner,h),(inner,0)]:vs.append((rad*cos(ang)*.001,rad*sin(ang)*.001,z*.001))
  for k in range(4):
   i=j*4+k;a=j*4+(k+1)%4;fs.append((i,(i+4)%160,(a+4)%160,a))
 me=b.data.meshes.new(n);me.from_pydata(vs,[],fs);me.materials.append(M[m])
 for j,poly in enumerate(me.polygons):poly.use_smooth=j%2==0
 return node(p,n,l,me)
def push(p,x,y,z,col,r,guard=False,mush=False):
 q=node(p,'Button',(x,y,z))
 C(q,'Seal',(0,0,1),r+6,2,'Rubber',.3)
 C(q,'Nut',(0,0,5),r+7,8,'Al',.65,6)
 C(q,'Inset',(0,0,9),r+2,4,'Edge',.4)
 ring(q,'Bezel',(0,0,8),r+4,r+.6,17 if guard else 5,'Al')
 if mush:C(q,'Post',(0,0,16),r-3,14,'ABS',1)
 C(q,'Cap',(0,0,25 if mush else 12),r+4 if mush else r,14 if mush else 7,col,3,40,'slide Z')
 return q
def tray(p,n,x,y,z,w,h):
 t=node(p,n,(x,y,z));B(t,'Plate',(0,0,3),(w,h,6),'Paint',2);pins(t,w/2-8,h/2-8,6);return t

def dial(p,n,x,y,r):
 a=node(p,n,(x,y,4))
 C(a,'Seal',(0,0,5),r+5,10,'Rubber',1,64)
 C(a,'Lip',(0,0,10),r+2,8,'Chrome' if n!='Speed' else 'ABS',1,64)
 C(a,'Recess',(0,0,14),r,6,'Edge',1,64)
 face(a,'Scale',(0,0,17.2),1.88*r,1.88*r,'Dial'+n,True)
 q=node(a,'Needle',(0,0,18.5),move='rotate Z');q.rotation_euler.z=radians(137 if n!='BC' else -129)
 B(q,'Blade',(0,r*.30,0),(2.3,r*.96,1.4),'Ivory' if n=='Speed' else 'Edge',.35)
 C(a,'Hub',(0,0,20),5,4,'Al');C(a,'Lens',(0,0,24),r*.945,1,'Glass',0,64)
 if n in ['V','Aux','A']:
  plate(a,'Tag',(0,-r-17,4),84,18,{'A':'전류계','V':'축전지 전압계','Aux':'가선 전압계'}[n])
 if n=='MR':
  z=node(a,'BCNeedle',(0,0,20.5),move='rotate Z');z.rotation_euler.z=radians(130)
  B(z,'Blade',(0,r*.3,0),(2,r*.98,1.25),'Red',.25)

g=panel('Gauges')
for i,n in enumerate(['A','V','Aux']):dial(g,n,-609+119*i,184,49)
dial(g,'Speed',-22,201,72)
dial(g,'MR',108,193,47)
# Unconfirmed secondary pressure unit provided as a swappable alternative
bc=node(None,'BC');dial(bc,'BC',0,0,47)
a=panel('ADU',119);B(a,'Body',(0,196,15),(140,203,26),'Edge',6)
B(a,'Rim',(0,196,29),(125,188,9),'Panel',3)
face(a,'Screen',(0,196,34),119,181,'DialADU')
for x in [10,40]:C(a,'Key',(x,115,36),8,7,'Ivory',1,24,'slide Z')
for x in [-68,68]:B(a,'Guard',(x,196,38),(9,188,19),'ABS',4)
def display(p,w,h,m):
 B(p,'Enclosure',(0,0,0),(w,h,68),'Shell',9)
 B(p,'Surround',(0,0,36),(w-26,h-26,15),'Steel',6)
 B(p,'Gasket',(0,0,44),(w-54,h-54,9),'Edge',4)
 face(p,'Screen',(0,0,49),w-70,h-70,m)
 pins(p,w/2-24,h/2-24,44)
display(node(None,'Monitor',(864,85,952),rx=77),320,273,'Vehicle')
u=node(None,'TrainingFrame')
for x,w,h in [(-714,672,1750),(245,1240,1680)]:
 B(u,'Cabinet',(x,402,(h+800)/2),(w,175,h-800),'Shell',7)
display(node(None,'AuxMonitor',(-714,306,1443),rx=90),604,363,'Side')
display(node(None,'TrainingScreen',(245,308,1373),rx=90),1103,582,'View')
a=node(None,'Lamps',(340,30,803),rx=77)
tray(a,'Bank',-407,46,4,558,72)
tray(a,'Bank',-6,46,4,232,72)
labels=['SPARE','ACV','DCV','POWER|CRT','MCB|ON','MCB|OFF','FAULT','HSCB','UCO','DOOR','VCO','SIV','SqLp','CRLp']
for i,x in enumerate([-645,-598,-551,-504,-457,-410,-339,-292,-245,-173,-78,-31,16,63]):
 t=node(a,'Lamp',(x,46,10));t['legend']=labels[i]
 B(t,'Case',(0,0,3),(46,37,8),'ABS',1.4)
 B(t,'Rim',(0,0,7),(42,33,4),'Steel',1.2)
 red=i in [5,6,7,8,13]
 B(t,'Emitter',(0,0,10),(39,30,5),'LensRed' if red else 'LensGreen' if i==10 else 'LensSmoke',1.5)
 plate(t,'Legend',(0,0,12.7),37,28,labels[i],'#9f393e' if red else '#20714b' if i==10 else '#b4b3a9','#161616',False)
p2=tray(a,'EBCOS',212,46,4,194,72)
plate(p2,'Name',(-42,0,6.4),77,32,'EBCOS|비상제동개방')
plate(p2,'Normal',(21,24,6.4),32,14,'정상','#303031','#f6f5ed',False)
plate(p2,'Open',(67,24,6.4),32,14,'개방','#303031','#ff5444',False)
C(p2,'Ring',(45,-4,10),22,9,'Chrome')
q=node(p2,'Pivot',(45,-4,15),move='rotate Z')
C(q,'Cap',(0,0,5),18,10,'Edge')
B(q,'Bar',(0,0,13),(11,48,13),'ABS',3);B(q,'Index',(0,0,20),(2,43,1.5),'Ivory',.3);q.rotation_euler.z=radians(40)
q=push(a,233,258,4,'Mushroom',24,False,True)
ring(q,'Guard',(0,0,1),35,29,22,'ABS')
cap=next(o for o in q.children if o.name.endswith('.Cap'))
for j in range(3):
 for k in range(10):
  th=tau*j/3+k*.15
  C(cap,'Arc',(17*cos(th),17*sin(th),7.15),1.6,.4,'Ivory',0,6)
plate(a,'EPanDS',(233,211,4.7),76,20,'EPanDS')

l=node(None,'BreakerPanel',(-710,-90,0))
B(l,'Cabinet',(0,190,475),(680,595,950),'Shell',9)
B(l,'Cap',(0,176,956),(693,630,46),'Steel',10)
B(l,'Tray',(0,212,1000),(623,370,38),'Edge',5)
B(l,'Pull',(0,19,1000),(111,20,10),'Al',4)
v=node(l,'Face',(0,-108,684),rx=90)
B(v,'Panel',(0,0,5),(656,457,11),'Panel',3);pins(v,313,212,11)
buttons=node(None,'Buttons',(-710,-210,825),rx=90)
B(buttons,'Panel',(0,0,4),(631,104,8),'Steel',3);pins(buttons,305,42,8)
for i,txt in enumerate(['','TEST','VRS','ESPS','VCOS','RS','CPRS','ACMCS']):
 x=-269+77*i
 q=push(buttons,x,8,8,'Mushroom' if i in [1,6] else 'CapGreen' if i==7 else 'CapBlue',20 if i in [1,6] else 17,False,i in [1,6])
 if txt:plate(q,'Label',(0,-36,1),68,19,txt)
a=node(None,'Buzzer',(-973,-210,738),rx=90)
C(a,'Flange',(0,0,6),43,12,'Al',2);C(a,'Grille',(0,0,12),39,7,'ABS',2)
for i in range(-4,5):B(a,'Vent',(0,7*i,16),(sqrt(35**2-(7*i)**2)*2,3,2),'Rubber',.6)
t=node(None,'AuxConsole',(-750,-210,675),rx=90)
B(t,'Plate',(0,0,6),(342,202,12),'Edge',4);pins(t,161,91,12)
B(t,'Surround',(-79,28,14),(124,82,5),'Al',2)
B(t,'Display',(-79,28,18),(114,73,5),'CapBlue',2)
for j in range(8):B(t,'Slit',(j*6-6,27,14),(3,61,3),'Rubber',.5)
for j in range(7):
 x=-134+j*44;B(t,'Key',(x,-69,16),(23,19,8),'Ivory',2,move='slide Z')
 plate(t,'Num',(x,-69,20.2),21,17,str(j+1) if j<6 else '◀','#e1e5dc','#122421',False)
 plate(t,'Band',(x,-49,12.4),37,11,'방송'+str(j+1) if j<6 else '직접','#15191b','#eaece2',False)
for j,txt in enumerate(['앞으로','뒤로','음량상승','음량하향','시작/취소','입력']):
 x=73+j%2*48;y=63-j//2*32
 B(t,'Key',(x,y,16),(21,16,9),'Amber' if j==4 else 'Ivory',1,move='slide Z')
 plate(t,'Text',(x,y+14,12.3),43,11,txt,'#15191b','#efefe5',False)


k=node(None,'Breakers',(-710,-198,286),rx=90)
B(k,'Well',(0,0,4),(626,282,12),'Rubber',3)
for row,count in enumerate([10,16]):
 for i in range(count):
  a=node(k,'NFB',((i-(count-1)/2)*37,64-row*119,12))
  B(a,'Base',(0,0,17),(35,92,36),'ABS',2)
  B(a,'Legend',(0,-33,36),(26,12,3),'Al',.6)
  q=node(a,'Axis',(0,6,35),rx=(-18 if i!=4 else 24),move='rotate X')
  B(q,'Rocker',(0,0,9),(25,39,23),'Steel',3);B(q,'Mark',(0,10,21),(16,3,1),'Ivory',0)

for name,x,w in [('PowerHandle',-229,282),('BrakeHandle',607,207)]:
 power=x<0
 a=node(None,name,(x,-235,803))
 B(a,'Deck',(0,0,1),(w,285,16),'Al' if power else 'Steel',5);pins(a,w/2-18,123,9)
 h=node(a,'Hub',(-53 if power else -20,-39,9))
 for z,r,d,m in [(4,56,8,'Edge'),(12,53,10,'Al'),(44,47,62,'Ivory' if power else 'Al'),(78,49,7,'Chrome')]:
  C(h,'Housing',(0,0,z),r,d,m,2,48)
 q=node(h,'Pivot',(0,0,81),move='rotate Z')
 C(q,'Drum',(0,0,9),38 if power else 23,21,'Ivory' if power else 'Chrome',3)
 if power:
  B(q,'Head',(1,0,22),(94,56,22),'Ivory',8)
  bar(q,'Arm',(26,0,20),(200,0,20),10,'Chrome')
  bar(q,'Grip',(195,0,20),(246,-19,10),12,'Al')
  C(a,'Secondary',(65,29,41),34,67,'Ivory',3)
  q=node(a,'Selector',(65,29,75),move='rotate Z')
  bar(q,'Lever',(0,0,0),(83,-70,0),10,'ABS')
  for i in range(-2,3):
   t=i*.21;plate(a,'Notch',(-53+81*sin(t),-39-81*cos(t),9.6),17,15,str(2-i),'#151619','#fafaf4',False)
 else:
  bar(q,'Arm',(0,0,10),(104,-7,10),10,'Chrome')
  part(q,'Ball',(111,-7,10),(23,),'ABS',0,'ball')
sw=node(None,'Switches',(0,0,804))
tray(sw,'Main',-231,-33,0,268,111)
for i,txt in enumerate(['PanDS|팬터하강','PanUS|팬터상승','MCBCS|주차단기투입','MCBOS|주차단기차단']):
 x=-324+i*62
 q=push(sw,x,-12,6,'CapGreen',16,i in [0,3])
 plate(q,'Label',(0,-48,.45),45 if i<2 else 57,28,txt)
t=tray(sw,'Receiver',-10,-59,0,162,156)
for j,txt in enumerate(['ROOM','PL','BROAD','START']):
 x=-48+j%2*96;y=39-(j//2)*65
 C(t,'Nut',(x,y,12),12,12,'Al',1,6)
 C(t,'Post',(x,y,24),6,18,'CapGreen' if j==1 else 'ABS',1)
 plate(t,'Mark',(x,y+22,6.5),46,13,txt,'#282828','#eee9df',False)
q=node(t,'Knob',(0,28,7),move='rotate Z');C(q,'Dial',(0,0,11),14,23,'ABS',2);B(q,'Line',(0,6,23),(2,10,1),'Ivory',0)
for x,txt in [(172,'ATCCgS'),(419,'ADS|교직절환')]:
 t=tray(sw,'Rotary',x,-85,0,183 if x==172 else 165,198)
 if x==172:
  for k,lab in enumerate(['ATS','ATC']):
   j=k*78-39
   C(t,'Rim',(j,58,10),13,8,'Chrome')
   C(t,'Light',(j,58,16),10,7,'CapGreen' if k==0 else 'Ivory',2)
   plate(t,'Mark',(j,30,6.5),46,19,lab,'#efefeb','#252524',False)
 else:
  for j,lab in [(-34,'AC교류'),(34,'DC직류')]:plate(t,'Mark',(j,60,6.5),60,19,lab,'#782623' if j<0 else '#121313')
 C(t,'Seat',(0,-12,11),15,12,'Chrome')
 q=node(t,'Pivot',(0,-12,17),move='rotate Z');q.rotation_euler.z=radians(-42)
 B(q,'Lever',(0,-24,8),(15,75,16),'ABS' if x==172 else 'Al',3)
 C(q,'Boss',(0,0,17),11,6,'Al',1)
 plate(t,'Name',(0,-80,6.5),72,26,txt)
t=tray(sw,'Buzzer',300,-85,0,66,198)
plate(t,'Tag',(0,72,6.3),44,25,'HLDS|전조등')
B(t,'Socket',(0,34,10),(31,37,10),'ABS',2)
q=node(t,'Rocker',(0,34,17),rx=16,move='rotate X');B(q,'Key',(0,0,1),(15,29,12),'Ivory',2)
plate(t,'Label',(0,-9,6.3),58,25,'BzS|승무원연락부저')
push(sw,300,-140,6,'CapGreen',18)
a=node(None,'SideSelector',(-481,-210,677),rx=90)
B(a,'Mount',(0,0,9),(151,193,18),'Panel',5);pins(a,65,86,18)
for x,txt in [(-40,'주차'),(40,'완해')]:plate(a,'Label',(x,52,18.4),53,23,txt,'#353739','#ff7262' if x<0 else '#efeee9')
C(a,'Boss',(0,-26,29),26,24,'Edge')
q=node(a,'Pivot',(0,-26,41),move='rotate Z');q.rotation_euler.z=radians(-44)
bar(q,'Lever',(0,0,0),(0,78,10),6,'Chrome');part(q,'Ball',(0,78,10),(14,),'ABS',0,'ball')


B(f,'RadioSupport',(880,-176,696),(319,240,110),'Shell',5)
a=node(None,'Radio',(880,-238,771),rx=25)
B(a,'Case',(0,0,0),(323,389,120),'Shell',12)
B(a,'Plate',(0,0,61),(300,368,7),'Steel',3);pins(a,140,173,65)
for j in range(2):
 for i in range(6):
  t=node(a,'Key',(19+j*65,125-i*47,65))
  B(t,'Socket',(0,0,4),(42,32,9),'ABS',2)
  B(t,'Cap',(0,0,11),(31,23,8),'Milk' if i<4 else 'Amber',2,move='slide Z')
B(a,'Badge',(67,-147,68),(62,26,7),'Ivory',1)
for y in [-110,110]:B(a,'Cradle',(-81,y,84),(93,81,40),'Rubber',8)
q=node(a,'Handset',(-81,0,119),move='free')
for y in [-115,115]:
 B(q,'Cup',(0,y,9),(79,80,54),'ABS',17)
 B(q,'Neck',(0,y*.75,26),(57,63,41),'ABS',13)
B(q,'Grip',(0,0,33),(47,191,35),'ABS',14)
# low-poly continuous coil
b.context.view_layer.update()
start=a.matrix_world@Vector((-.081,-.145,.12))
points=[start,Vector((.799,-.48,.74))]
for i in range(401):
 t=i/400;points.append(Vector((.799+.095*t+.011*cos(40*pi*t),-.482+.011*sin(40*pi*t),.691-.343*sin(pi*t))))
points.append(Vector((.894,-.405,.695)))
vs=[];fs=[]
for i,x in enumerate(points):
 v=(points[min(i+1,len(points)-1)]-points[max(i-1,0)]).normalized()
 u=v.orthogonal().normalized();w=v.cross(u)
 if i:u=(prev-prev.dot(v)*v).normalized();w=v.cross(u)
 prev=u
 for j in range(6):
  vs.append(x+.004*(u*cos(j*pi/3)+w*sin(j*pi/3)))
  k=i*6+j;h=i*6+(j+1)%6
  if i:fs.append((k-6,h-6,h,k))
me=b.data.meshes.new('Coil');me.from_pydata(vs,[],fs);me.materials.append(M['Rubber']);node(None,'Cord',mesh=me)
def rig(name,kind,pos,aim,power,size):
 data=b.data.cameras.new(name) if kind=='CAMERA' else b.data.lights.new(name,'AREA')
 o=b.data.objects.new(name,data);s.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector(aim)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
 if kind=='CAMERA':data.lens=power;data.clip_start=.01
 else:data.energy=power;data.shape='DISK';data.size=size
 return o
rig('Key','L',(-1.8,-1.6,2.8),(0,0,.75),100,2.1)
rig('Fill','L',(2,-1,1.8),(0,0,.7),66,1.45).data.color=(.73,.83,1)
rig('Rim','L',(-.4,.95,2.45),(0,0,.9),140,1.6)
cams=[rig(n,'CAMERA',pos,aim,l,0) for n,pos,aim,l in [
 ('Overview',(.22,-3.14,2.53),(0,0,.535),48),
 ('Front',(0,-4.6,1.55),(0,0,.85),50),
 ('Quarter',(2.22,-3.5,2.45),(0,0,.83),40),
 ('Detail',(.15,-1.48,1.48),(.15,0,.93),51)]]
training=['TrainingFrame','TrainingScreen','AuxMonitor']
def top(o):
 while o.parent:o=o.parent
 return o.name
def render(i,w,h,samples):
 s.camera=cams[i];s.render.resolution_x=w;s.render.resolution_y=h;s.cycles.samples=samples
 for o in objects:o.hide_render=top(o)=='BC' or (i in (0,3) and top(o) in training)
 s.render.filepath=str(R/('preview' if w<1200 else 'renders')/(s.camera.name+'.png'))
 b.ops.render.render(write_still=True)
if 'test' in sys.argv:
 for i in (0,1,3):render(i,900,550,3)
 sys.exit()

def dump(path,data):(R/path).write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
groups={'cockpit':[k for k in roots if k!='BC'],'desk_only':[k for k in roots if k!='BC' and k not in training],
 'frame':['Frame'],'console':['Console','Switches','Lamps','Gauges','ADU','Monitor','BrakeHandle','PowerHandle'],
 'breaker_panel':['BreakerPanel','Buttons','Breakers','SideSelector','Buzzer','AuxConsole'],'brake_handle':['BrakeHandle'],'power_handle':['PowerHandle'],'gauges':['Gauges'],'switches':['Switches','SideSelector','Buttons'],'lamps':['Lamps'],'adu':['ADU'],'monitor':['Monitor'],'aux_monitor':['AuxMonitor'],'radio':['Radio','Cord'],'buzzer':['Buzzer'],'breakers':['Breakers'],'aux_console':['AuxConsole'],'pedal':['Pedal'],'bc_pressure':['BC'],'training':training,'buttons':['Buttons']}
for i in ['A','V','Aux','Speed','MR']:groups[{'A':'ammeter','V':'voltmeter','Aux':'aux_gauge','Speed':'speedometer','MR':'mr_pressure'}[i]]=['Gauges.'+i]
groups.update(toggle=['Switches.Buzzer.Rocker'],rotary=['Switches.Rotary'],button=['Buttons.Button'],breaker=['Breakers.NFB'],indicator=['Lamps.Lamp5'],instrument_light=['Lamps.Lamp10'],side_selector=['SideSelector'])
if 'render' in sys.argv:
 for i in ([2] if 'quarter' in sys.argv else [0,1,2,3]):
  render(i,1920,1200 if i!=1 else 1320,6)
  im=Image.open(s.render.filepath);im.thumbnail((960,660));im.save(R/'preview'/(cams[i].name+'.png'))
 sys.exit()
b.context.view_layer.update()
for o in objects:
 if o.type=='MESH':o.data=o.data.copy() if o.get('motion') else o.data
for o in objects:
 if o.name.endswith('.Screen'):o['uv_surface']=True
 if o.name.endswith('.Emitter'):o['emitter']=True
dump('materials/pbr.json',{'fields':['sRGB','metallic','roughness','emission','alpha'],'materials':catalog})
def info(o):return dict(id=o.name,legend=o.get('legend'),parent=o.parent.name if o.parent else None,position_m=list(o.location),rotation_xyz_rad=list(o.rotation_euler),motion=o.get('motion'),material=o.data.materials[0].name if o.type=='MESH' else None)
manifest={'blender':b.app.version_string,'scale':'estimated metres','provisional':True,'objects':[info(o) for o in objects],'exports':{}}
b.context.preferences.filepaths.save_version=0
for o in objects:
 if top(o)=='BC':o.hide_render=True;o.hide_set(True)
s.camera=cams[1];s.render.resolution_x=1920;s.render.resolution_y=1320;s.cycles.samples=24
for area in b.context.screen.areas:
 if area.type=='VIEW_3D':
  area.spaces.active.region_3d.view_perspective='CAMERA'
  area.spaces.active.overlay.show_overlays=False
  area.spaces.active.shading.color_type='MATERIAL'
for img in b.data.images:
 if img.packed_file:img.filepath='//../textures/'+Path(img.filepath).name
shared={o:o.data for o in objects if o.type=='MESH' and o.data.users>1}
for o,me in shared.items():o.data=me.copy()
b.ops.wm.save_as_mainfile(filepath=str(R/'blender/cockpit.blend'),compress=True)
for o,me in shared.items():o.data=me
for o in objects:o.hide_set(False);o.hide_render=False
for name,keys in groups.items():
 b.ops.object.select_all(action='DESELECT')
 chosen=[o for o in objects if top(o) in keys or any(o.name.startswith(k+'.') or o.name==k for k in keys)]
 for o in chosen:o.select_set(True)
 path=R/'models'/(name+'.glb')
 b.ops.export_scene.gltf(filepath=str(path),use_selection=True,export_apply=True,export_extras=True,export_animations=False,export_cameras=False,export_lights=False,export_image_format='AUTO')
 data=path.read_bytes();g=json.loads(data[20:20+int.from_bytes(data[12:16],'little')])
 assert {q['extras']['asset_id'] for q in g['nodes']}=={o.name for o in chosen}
 tris=sum(g['accessors'][p['indices']]['count']//3 for q in g['nodes'] if 'mesh'in q for p in g['meshes'][q['mesh']]['primitives'])
 manifest['exports'][name]=dict(roots=keys,triangles=tris,nodes=len(chosen),bytes=len(data))
 if name=='cockpit':
  for img in b.data.images:
   if img.packed_file:img.filepath=str(R/'textures'/Path(img.filepath).name)
  b.ops.export_scene.fbx(filepath=str(path.with_suffix('.fbx')),use_selection=True,use_custom_props=True,bake_anim=False,path_mode='COPY',embed_textures=True)
dump('asset_manifest.json',manifest)





