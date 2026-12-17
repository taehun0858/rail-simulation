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

