import bpy as b,json,struct
from pathlib import Path
R=Path(__file__).resolve().parent.parent/'Rail-Simulator-Assets'
m=json.loads((R/'asset_manifest.json').read_text('utf8'))
b.ops.wm.open_mainfile(filepath=str(R/'blender/cockpit.blend'))
S=b.context.scene
obs={o.name:o for o in S.objects if 'asset_id' in o}
assert len(obs)==len(m['objects'])
assert all(o.data.users==1 for o in obs.values() if o.type=='MESH')
assert all(x.packed_file for x in b.data.images if x.source=='FILE' and x.filepath)
world={n:o.matrix_world.copy() for n,o in obs.items()}
for n,o in obs.items():
 if o.get('motion'):
  old=o.matrix_world.copy();o.location.x+=.01;b.context.view_layer.update()
  assert (o.matrix_world.translation-old.translation).length>.009
  o.location.x-=.01
report={'blend':len(obs),'motion':sum('motion'in o for o in obs.values()),'glb':{}}
for name,record in m['exports'].items():
 b.ops.wm.read_factory_settings(use_empty=True)
 file=R/'models'/(name+'.glb')
 assert b.ops.import_scene.gltf(filepath=str(file))=={'FINISHED'}
 nodes=b.context.scene.objects
 assert len(nodes)==record['nodes'],(name,len(nodes))
 error=0
 for o in nodes:
  k=o['asset_id']
  error=max(error,(world[k].translation-o.matrix_world.translation).length)
  if o.type=='MESH':
   assert len(o.data.polygons)>0 and o.data.materials
   if k.endswith('.Screen'):assert o.data.uv_layers
 assert error<.00001,(name,error)
 report['glb'][name]={'nodes':len(nodes),'max_pivot_error_m':error,'textures':len(b.data.images)}
 print('SUCCESS',name,error)
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.fbx(filepath=str(R/'models/cockpit.fbx'),use_anim=False)
report['fbx']=len(b.context.scene.objects)
print(report['fbx'],report['motion'],m['exports']['cockpit'])
(R/'preview/validation.json').write_text(json.dumps(report,indent=2))



