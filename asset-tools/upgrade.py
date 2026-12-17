from pathlib import Path
p=Path('asset-tools/game.html')
s=p.read_text('utf8')
s=s[:s.index('<div class="scene">')]+'''<div class="views"><div id="views">'''+''.join('<button data-view="'+n+'">'+n+'</button>' for n in '운전석 전체 계기판 스위치 제동 배전반 모니터'.split())+'''</div><button id="compare" title="누르는 동안 정상 상태 표시">정상과 비교</button></div>
<div id="viewport"><span id="loading">3D 운전대 준비 중…</span><span id="hover"></span></div>'''+s[s.index('<div class="readouts">'):]
s=s.replace('</style>',"""
#viewport{height:clamp(345px,48vh,650px);position:relative;background:radial-gradient(ellipse at 50% 35%,#566674,#202d39 67%,#111922);overflow:hidden}
#viewport canvas{display:block;touch-action:none}
#loading,#hover{position:absolute;top:10px;left:12px;background:#101925ed;color:#ffdb82;padding:6px 13px;pointer-events:none;border-radius:6px}
#hover:empty{display:none}.views,#views{display:flex;align-items:center;gap:3px;flex-wrap:wrap}.views{justify-content:space-between;padding:8px;background:#121922}
.views button{padding:6px 9px;font-size:13px;border:0;background:none;color:#afc1d1}
.views .active,.views button:hover{background:#284350;color:#64f2d1}
#compare{border:1px solid #506877;color:#ffc869;touch-action:none;user-select:none}
.layout{grid-template-columns:minmax(0,3fr) minmax(290px,1fr)}.hero{padding:10px 0}#history{height:205px}
.event{padding:15px}#intro{font-size:14px}.pad{padding:13px}.lower{grid-template-columns:1.6fr 1fr}
#handle{width:42%;float:left;margin:14px 3% 0 0;height:155px}#notches{margin-top:14px}#bank{grid-template-columns:repeat(4,1fr)}
@media(max-width:1150px){.lower{grid-template-columns:1fr}#bank{grid-template-columns:repeat(4,1fr)}}
@media(max-width:800px){#viewport{height:320px}.views button{padding:5px 6px;font-size:12px}#history{height:100px}.event{order:0}#mission,#finish{order:-1}#bank{grid-template-columns:repeat(3,1fr)}}
</style>""")
s=s.replace('핸들을 드래그하거나','3D 화면 드래그로 시점 이동 · 휠로 확대 · 표시등과 BC 위치는 임시 배치 · 핸들을 드래그하거나').replace('SCRIPT_HERE','SCRIPT_HERE\n</script><script>\nCAB_SCRIPT')
p.write_text(s,'utf8')
p=Path('asset-tools/game.js')
s=p.read_text('utf8').replace('function draw(){','function draw(){\n window.refreshCab?.()')
p.write_text(s,'utf8')
p=Path('asset-tools/package_game.py')
s=p.read_text('utf8').replace("Path('rail-training.html').write_text", """cab=(A/'cab.bundle.js').read_text('utf8').replace('MODEL_DATA',encode((R.parent/'models/desk_only.glb').read_bytes())).replace('BC_DATA',encode((R.parent/'models/bc_pressure.glb').read_bytes()))
html=html.replace('CAB_SCRIPT','/* Three.js\\n'+(A/'node_modules/three/LICENSE').read_text('utf8')+'*/\\n'+cab)
Path('rail-training.html').write_text""")
p.write_text(s,'utf8')
