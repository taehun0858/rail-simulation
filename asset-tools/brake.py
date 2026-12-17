import bpy as b,math,io,base64,json
from mathutils import Vector
from pathlib import Path
from PIL import Image,ImageChops
R=Path('Rail-Simulator-Assets').resolve()
P=R/'preview'
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=str(R/'models/brake_handle.glb'))
s=b.context.scene
root=s.objects['BrakeHandle'];root.location=(0,0,0)
pivot=s.objects['BrakeHandle.Hub.Pivot']
pivot.rotation_mode='XYZ'
s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.max_bounces=2;s.cycles.use_denoising=False
s.render.resolution_percentage=100;s.render.resolution_x=544;s.render.resolution_y=456
s.world=b.data.worlds.new('World');s.world.color=(.4,.46,.55)
s.render.film_transparent=True
def rig(pos,power,size=0):
 if power:
  b.ops.object.light_add(type='AREA',location=pos);o=b.context.object;o.data.energy=power;o.data.size=size
 else:
  b.ops.object.camera_add(location=pos);o=s.camera=b.context.object;o.data.type='ORTHO';o.data.ortho_scale=.43
 o.rotation_euler=(Vector((0,0,.032))-o.location).to_track_quat('-Z','Y').to_euler()
rig((0,-.014,.79),0)
s.camera.rotation_euler=(0,0,0)
ball=s.objects['BrakeHandle.Hub.Pivot.Ball']
offset=math.atan2(ball.location.y,ball.location.x)
rig((-.3,-.3,.4),5,.36)
rig((.3,.25,.24),4,.22)
rig((-.25,.31,.12),3,.17)
frames=[];web=[]
for i in range(91):
 pivot.rotation_euler.z=math.radians(150+3*i)-offset
 s.render.filepath=str(Path('asset-tools/brake-frame.png').resolve())
 b.ops.render.render(write_still=True)
 im=Image.open(s.render.filepath).convert('RGBA')
 bg=Image.new('RGB',im.size,'#e6edf2');bg.paste(im,mask=im.getchannel('A'));frames.append(bg)
 buf=io.BytesIO();bg.save(buf,'WEBP',quality=91);web.append(base64.b64encode(buf.getvalue()).decode())
assert ImageChops.difference(frames[0],frames[-1]).getbbox()
seq=[frames[round(45-45*math.cos(i*math.pi/90))] for i in range(180)]
seq[0].save(P/'brake-motion.gif',save_all=True,append_images=seq[1:],duration=50,loop=0,disposal=1)
(P/'brake-motion.html').write_text(Path('asset-tools/brake.html').read_text('utf8').replace('FRAMES_HERE',json.dumps(web)),encoding='utf8')



