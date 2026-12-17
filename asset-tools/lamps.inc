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
B(q,'Bar',(0,0,13),(11,48,13),'Al',3);q.rotation_euler.z=radians(40)
q=push(a,233,258,4,'Mushroom',24,False,True)
ring(q,'Guard',(0,0,1),35,29,22,'ABS')
for j in range(3):
 for k in range(10):
  th=tau*j/3+k*.15
  C(q.children[4],'Arc',(17*cos(th),17*sin(th),7.15),1.6,.4,'Ivory',0,6) if False else None
plate(a,'EPanDS',(233,211,4.7),76,20,'EPanDS')

