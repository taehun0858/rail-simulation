import bpy as b
from pathlib import Path
import json,zipfile
r=Path('Rail-Simulator-Assets').resolve()
file=str(r/'blender/cockpit.blend')
b.ops.wm.open_mainfile(filepath=file)
b.context.preferences.filepaths.save_version=0
b.data.objects['Quarter'].data.lens=40
b.ops.wm.save_as_mainfile(filepath=file,compress=True)
b.ops.wm.open_mainfile(filepath=file)
assert b.data.objects['Quarter'].data.lens==40
assert all(o.data.users==1 for o in b.context.scene.objects if o.type=='MESH')
v=json.loads((r/'preview/validation.json').read_text())
assert len(v['glb'])==33 and len(list((r/'renders').glob('*.png')))==4
with zipfile.ZipFile(r.with_suffix('.zip'),'w',zipfile.ZIP_DEFLATED) as z:
 for f in r.rglob('*'):
  if f.is_file():z.write(f,f.relative_to(r.parent))
with zipfile.ZipFile(r.with_suffix('.zip')) as z:assert z.testzip() is None
print('OK',r.with_suffix('.zip').stat().st_size)

