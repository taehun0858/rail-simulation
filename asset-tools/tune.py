from pathlib import Path
A=Path('asset-tools')
p=A/'build.py';s=p.read_text('utf8')
s=s.replace("mat('Paint','303031',.35,.34)","mat('Paint','202123',.31,.47)").replace("mat('CapGreen','008b48'","mat('CapGreen','007f37'").replace("r+4,r+.6,20 if guard","r+4,r+.6,17 if guard")
s=s.replace("plate(q,'Label',(0,-51,.45),59,32,txt)","plate(q,'Label',(0,-48,.45),45 if i<2 else 57,28,txt)")
s=s.replace("pins(t,w/2-9,h/2-9,6)","pins(t,w/2-8,h/2-8,6)")
s=s.replace("B(q,'Bar',(0,0,13),(11,48,13),'Al',3)","B(q,'Bar',(0,0,13),(11,48,13),'ABS',3);B(q,'Index',(0,0,20),(2,43,1.5),'Ivory',.3)")
s=s.replace('mat(key,\'ffffff\',.02,.61,.18,im)',"mat(key,'ffffff',.02,.61,.30 if n=='Legend' else .13,im)")
s=s.replace("size=int(.76*H/len(lines))","size=int((.44 if n=='Legend' and len(lines)==1 else .69)*H/len(lines))")
s=s.replace("for j,txt in enumerate(['ROOM','PL','BROAD','START']):","plate(t,'Control',(0,58,6.3),42,11,'VIDEO','#202123','#eee9df',False)\nfor j,txt in enumerate(['ROOM','PL','BROAD','START']):")
s=s.replace("t=tray(sw,'Receiver',-10,-59,0,162,156)","t=tray(sw,'Receiver',-10,-59,0,162,156)").replace("plate(t,'Control',(0,58,6.3),42,11,'VIDEO','#202123','#eee9df',False)\n","")
s=s.replace("C(q,'Post',(0,0,16),r-3,14,'ABS',1)","C(q,'Post',(0,0,16),r-3,14,'ABS',1)")
s=s.replace("for j in range(3):\n for k in range(10):","for j in range(3):\n for k in range(10):")
s=s.replace("('Detail',(.18,-1.52,1.58),(.2,0,.93),44)","('Detail',(.15,-1.48,1.48),(.15,0,.93),51)")
s=s.replace("1320,8)","1320,6)")
p.write_text(s,'utf8')
p=A/'cab.js';s=p.read_text('utf8')
s=s.replace("opacity:.29","opacity:.085").replace('bold 53px Arial','bold 59px Arial').replace("c?'#fffed69a'","c?'#fffed665'").replace("g.fillStyle='#181817'","g.fillStyle='#080909'").replace('137,','137,')
s=s.replace("const targets=new Map()", """const targets=new Map()
const adu=ids['ADU.Screen']
const panel=surface(600,810);panel.tx.flipY=false
const original=adu.material.map.image
adu.material=panel.mat
function aduSpeed(v){
 const g=panel.ctx;g.drawImage(original,0,0,600,810)
 g.fillStyle='#10141b';g.fillRect(209,220,182,72)
 g.font='bold 70px monospace';g.fillStyle='#ff6239';g.fillText(v.stop?'000':'055',300,257)
 panel.tx.needsUpdate=true
}""").replace(' screen(v)\n',' screen(v);aduSpeed(v)\n')
s=s.replace('[-.71,.753,.24,.715,.12]','[-.71,.733,.24,.806,.09]').replace('[.146,.852,-.015,1.045,.25]','[.146,.852,-.015,1.045,.225]')
s=s.replace("v.stop?0:.39","v.stop?0:55/140")
s=s.replace("const display=surface","const display=surface")
p.write_text(s,'utf8')


