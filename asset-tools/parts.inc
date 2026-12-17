mat('CapGreen','008b48',.05,.27)
mat('CapBlue','235463',.08,.31)
mat('Mushroom','d32215',.13,.27)
mat('LensSmoke','878782',.15,.22)
mat('LensRed','9c3033',.09,.25)
mat('LensGreen','13683c',.09,.26)
mat('Paint','303031',.35,.34)
def plate(p,n,loc,w,h,txt,bg='#14151a',fg='#f9f8ef',edge=True):
 W,H=round(w*6),round(h*6)
 im=Image.new('RGB',(W,H),bg);dr=ImageDraw.Draw(im)
 if edge:dr.rounded_rectangle((2,2,W-3,H-3),radius=min(16,H//6),outline=fg,width=3)
 lines=txt.split('|')
 for j,ln in enumerate(lines):
  size=int(.76*H/len(lines))
  while size>6:
   ff=ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf',size)
   if dr.textlength(ln,font=ff)<W*.89:break
   size-=2
  dr.text((W/2,H*(j+.5)/len(lines)),ln,font=ff,fill=fg,anchor='mm')
 key='Print_'+str(len(M));mat(key,'ffffff',.02,.61,.18,im)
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
 ring(q,'Bezel',(0,0,8),r+4,r+.6,20 if guard else 5,'Al')
 if mush:C(q,'Post',(0,0,16),r-3,14,'ABS',1)
 C(q,'Cap',(0,0,25 if mush else 12),r+4 if mush else r,14 if mush else 7,col,3,40,'slide Z')
 return q
def tray(p,n,x,y,z,w,h):
 t=node(p,n,(x,y,z));B(t,'Plate',(0,0,3),(w,h,6),'Paint',2);pins(t,w/2-9,h/2-9,6);return t

