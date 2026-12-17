from pathlib import Path
import pypdfium2 as pdf, io,json,base64
A=Path('asset-tools');R=Path('Rail-Simulator-Assets/preview')
def encode(b):return base64.b64encode(b).decode()
book=pdf.PdfDocument(str(Path.home()/'Downloads'/'기능교육 교안 [제동기 취급] (1~13번 및 참고) V2.pdf'))
pages=[]
for i in [*range(14),15]:
 out=io.BytesIO();book[i].render(scale=2).to_pil().convert('RGB').save(out,'JPEG',quality=85,optimize=True)
 pages.append(encode(out.getvalue()))
frames=(R/'brake-motion.html').read_text('utf8').split('const frames=')[1].split('.map(')[0]
assert len(json.loads(frames))==91
html=(A/'game-classic.html').read_text('utf8').replace('CAB_HERE',encode((R/'Overview.png').read_bytes())).replace('SCRIPT_HERE',(A/'game-classic.js').read_text('utf8')).replace('PAGES_HERE',json.dumps(pages)).replace('FRAMES_HERE',frames)
cab=(A/'cab-classic.bundle.js').read_text('utf8').replace('MODEL_DATA',encode((R.parent/'models/desk_only.glb').read_bytes())).replace('BC_DATA',encode((R.parent/'models/bc_pressure.glb').read_bytes()))
html=html.replace('CAB_SCRIPT','/* Three.js\n'+(A/'node_modules/three/LICENSE').read_text('utf8')+'*/\n'+cab)
Path('rail-training-classic.html').write_text(html,'utf8')
print(len(html))

