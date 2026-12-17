from pathlib import Path
p=Path('build.py');s=p.read_text()
s=s[:s.index(' for j in range(-2,3):')]+''' vs=[];fs=[]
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
'''+s[s.index("a=node(None,'Pedal'"):]
s=s.replace("(-39 if power else -20,-18,9)","(-53 if power else -20,-39,9)").replace("-39+75*sin(t),-18","-53+75*sin(t),-39").replace("i*53,-42","i*53,-14").replace("(.0,-3.15,2.24),(0,0,.58),53","(.22,-3.14,2.53),(0,0,.535),48").replace("4.6,1.55),(0,0,.88),58","4.6,1.55),(0,0,.86),52").replace(".83),55",".83),48").replace("None,.085","None,.032").replace("edece0","cdcac0").replace("ecece6","d7d7cd").replace("255)**2.2","255)**2.2").replace("width=5 if i%5==0 else 3","width=6 if i%5==0 else 4").replace("font(27)","font(30)").replace("B(p,'Divider'", """pins(node(p,'PlateFix',(-230,200,4)),450,96,0)
B(p,'Serial',(-476,276,7),(142,35,5),'Al',1)
im=Image.new('RGB',(256,56),'#cfccba');ImageDraw.Draw(im).text((128,28),'2 0 7 7',font=font(46),fill='#323436',anchor='mm')
mat('Number','ffffff',.2,.48,0,im)
face(p,'Number',(-476,276,10),136,30,'Number')
B(p,'Divider'""").replace("a=node(None,'Radio'", """button(sw,488,-130,0,'Ivory',13)
B(f,'RadioSupport',(880,-176,696),(319,240,110),'Shell',5)
a=node(None,'Radio'""").replace("880,-220,747","880,-238,771").replace("'.085'","'.035'")
s=s.replace("if be:bmesh.ops.bevel(bm,geom=list(bm.edges),offset=be,segments=3 if be>=3 else 1,affect='EDGES',angle_limit=.6) if False else","if be:").replace("for f in bm.faces:f.smooth","bm.normal_update()\n  for f in bm.faces:f.smooth")
p.write_text(s)

