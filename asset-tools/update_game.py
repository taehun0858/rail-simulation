from pathlib import Path
p=Path('asset-tools/game.js')
s=p.read_text('utf8')
s=s.replace('monitor:lesson().desc',"""monitor:['MCB 양 소등','SIV 고장 · Fault 점등','MCB OFF · 전원 표시 유지','주공기압력 저하 · 비상제동 동작','상용제동 중 BC 압력 없음','비상제동 동작 · ADU 정상','출입문 열림 불능','SIV 통신 이상','2호차 제동 불완해','비상제동 동작 · 표시등 소등','경고음 · 안전 운행 합시다','SIV 고장 · Fault 점등','AC 과전류 1차','MCB 양 소등','MCB 양 소등'][i]""").replace("light:i===9?'소등':'정상'","light:[0,9,13,14].includes(i)?'소등':[1,11].includes(i)?'Fault':[2,12].includes(i)?'MCB OFF':'정상'")
s=s.replace("if(k==='check')", """if(k==='mcnr'){state.monitor='MCN 정상 복귀 · MCB 투입 · SIV 점등';state.light='정상'}
 if(k==='p1'&&idx===6)state.monitor='Power 점등 · 전류 상승 없음'
 if(k==='iv')state.monitor='IVCN 정상 복귀'
 if(k==='bv1')state.monitor='BVN1 정상 복귀 · BVN2 차단'
 if(k==='ep')state.monitor='EPanDS 취급'
 if(k==='up'){state.monitor=idx===11?'Pan 상승':(idx===12||idx===13?'DC':'AC')+' 점등';state.light=idx===12||idx===13?'DC':'AC'}
 if(k==='check')""")
s=s.replace("if(k==='out'||k==='in')", """if(k==='mc')state.light=state.monitor.includes('지속')?'Fault':state.monitor.includes('소등')?'소등':'정상'
 if(k==='out'||k==='in')""")
s=s.replace("if(k==='ctrl'||k==='crew'){","if(k==='ctrl'||k==='crew'){").replace("if(['bc','mr'", """if(k==='ctrl'||k==='crew')msg=radio(k)
 if(['bc','mr'""")
s=s[:s.index(" if(k==='ctrl'||k==='crew'){")]+s[s.index(" if(k==='ctrl'||k==='crew')msg"):]
s=s.replace("function change(k){","""function radio(k){
 const final=lesson().steps.length-pos<=5
 if(idx===12&&lesson().steps.slice(pos,pos+3).includes('isolate'))return (k==='crew'?'차장님':'관제실')+', 해당 차량 완전 부동 및 연장 급전 예정입니다.'
 if(k==='ctrl')return final?'관제실, 전동 ○열차. '+(idx===8?'2호차 제동 완해, CPRS 복귀했습니다.':lesson().title+' 조치 완료했습니다.')+' 이상.':'관제실, 전동 ○열차. '+lesson().title+' 발생, 확인 후 보고하겠습니다. 이상.'
 if(idx===11&&state.stopped&&!final)return '차장님, 재기동하겠습니다. 안내 방송 바랍니다.'
 return final?'차장님, 조치 완료했습니다.'+(lesson().steps.includes('bell')?' 발차 전호 바랍니다.':''):'차장님, 차량 고장 발생, 안내 방송 바랍니다.'
}
function change(k){""")
s=s.replace('hint?guide[k]||','hint?(k==="ctrl"||k==="crew")?"통보 예문을 읽고 확인하세요. “"+radio(k)+"”":guide[k]||')
s=s.replace("if(!started)started=now","if(!started)started=now").replace("if(done||waiting)return","if(done||waiting)return")
p.write_text(s,'utf8')
p=Path('asset-tools/game.html')
s=p.read_text('utf8').replace('제동 0–7 / 비상 E','핸들을 드래그하거나 숫자 0–7 / 비상 E').replace('첫 조작부터 시간이 기록됩니다.','연습은 노란색 버튼부터 누르세요. 첫 조작부터 시간이 기록됩니다.').replace('>04</span>','>R</span>').replace('cursor:grab','cursor:grab').replace('height:112px','height:120px')
p.write_text(s,'utf8')

