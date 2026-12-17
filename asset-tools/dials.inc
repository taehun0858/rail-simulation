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

