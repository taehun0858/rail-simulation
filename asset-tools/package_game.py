from pathlib import Path
import base64,subprocess
a=Path('asset-tools')
subprocess.run(['node',str(a/'node_modules/esbuild/bin/esbuild'),str(a/'cab.js'),'--bundle','--minify','--outfile=asset-tools/cab.bundle.js'],check=True)
glb=Path('Rail-Simulator-Assets/models/desk_only.glb').read_bytes()
cab=(a/'cab.bundle.js').read_text('utf8').replace('MODEL_DATA',base64.b64encode(glb).decode())
license=(a/'node_modules/three/LICENSE').read_text('utf8')
html=(a/'game.html').read_text('utf8').replace('SCRIPT_HERE',(a/'indicators.js').read_text('utf-8-sig')+'\n'+(a/'game.js').read_text('utf8')+'\n'+(a/'prep.js').read_text('utf-8-sig')).replace('CAB_SCRIPT','/* Three.js\n'+license+'*/\n'+cab)
Path('rail-training.html').write_text(html,'utf8')

