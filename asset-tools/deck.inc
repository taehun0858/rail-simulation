sw=node(None,'Switches',(0,0,804))
tray(sw,'Main',-231,-33,0,268,111)
for i,txt in enumerate(['PanDS|팬터하강','PanUS|팬터상승','MCBCS|주차단기투입','MCBOS|주차단기차단']):
 x=-324+i*62
 q=push(sw,x,-12,6,'CapGreen',16,i in [0,3])
 plate(q,'Label',(0,-51,.45),59,32,txt)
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

