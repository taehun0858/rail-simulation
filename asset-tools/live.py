from pathlib import Path
A=Path('asset-tools')
s=(A/'game-classic.js').read_text('utf8')
def part(a,b):return s[s.index(a):s.index(b,s.index(a))]
init=part(' state={brake:', ' group=mode')+part(' state.mcbDark=[',' $(\'scenario\')')
live=(A/'live.inc').read_text('utf8').replace('INITIAL_STATE',init).replace("'运전석'.replace('运','운')","'운전석'")
change=part('function change(k)',' if(k===\'ctrl\'||k===\'crew\')msg=radio')
change=change.replace(' let msg=label(k)','').replace(';move(state.brake)','').replace(';move(0)','')
change='\n'.join(l for l in change.splitlines() if "$('handle')" not in l)+"""
 if(k==='w3'&&idx===3){state.mr='정상';state.bc='완해';state.monitor='운전 화면'}
}
"""
sync=part('window.refreshCab=function()', 'function compare(v)')
sync=sync.replace('noCurrent:i===6','doors,emergency,dsd,comm,fail,cprs,action:last,noCurrent:i===6').replace("if(last==='go'||last==='end'||done&&!comparing)msg='조치 완료'","if(last==='go'||last==='end'||done&&!comparing)msg='운전 화면'")
(A/'game.js').write_text(part('const banks=','const guide=')+live+change+sync,'utf8')
(A/'game.html').write_text((A/'desk.html').read_text('utf8'),'utf8')

