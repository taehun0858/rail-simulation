import bpy as b,math
from pathlib import Path
r=Path('Rail-Simulator-Assets').resolve()
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=str(r/'models/brake_handle.glb'))
s=b.context.scene;s.frame_start=1;s.frame_end=217;s.render.fps=24
p=s.objects['BrakeHandle.Hub.Pivot'];p.rotation_mode='XYZ'
ball=s.objects['BrakeHandle.Hub.Pivot.Ball']
offset=math.atan2(ball.location.y,ball.location.x)
for k in range(217):
 p.rotation_euler.z=math.radians(285-135*math.cos(k*math.pi/108))-offset
 p.keyframe_insert(data_path='rotation_euler',frame=k+1)
s.frame_set(1)
path=str(r/'preview/brake-motion.glb')
b.ops.export_scene.gltf(filepath=path,export_extras=True,export_animations=True)
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=path)
s=b.context.scene
angles=[]
for frame in range(1,218):
 s.frame_set(frame)
 v=s.objects['BrakeHandle.Hub.Pivot.Ball'].matrix_world.translation-s.objects['BrakeHandle.Hub.Pivot'].matrix_world.translation
 angles.append(math.degrees(math.atan2(v.y,v.x)))
sweep=[(a-150+0.01)%360-0.01 for a in angles]
assert max(abs(v-(135-135*math.cos(i*math.pi/108))) for i,v in enumerate(sweep))<.01
print('GLB verified',sweep[0],sweep[108],sweep[-1],len(sweep))
