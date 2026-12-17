from pathlib import Path
import json,shutil
r=Path('Rail-Simulator-Assets')
m=json.loads((r/'asset_manifest.json').read_text('utf8'))
items=[o for o in m['objects'] if o['legend'] and o['material']]
labels={o['id']:{'text':o['legend'].split('|'),'texture':o['material']+'.png'} for o in items}
assert len([o for o in items if o['id'].endswith('.Legend') and o['id'].startswith('Lamps.')])==14
(r/'materials/legends.json').write_text(json.dumps(labels,ensure_ascii=False,indent=2),'utf8')
for name in ['main','lamps','left','sw','adu']:
 shutil.copyfile('asset-tools/'+name+'.png',r/('preview/panel-'+name+'.png'))
p=r/'README.md';s=p.read_text('utf8')
s=s.replace('운전대 0.1','운전대 0.2').replace('두 장의 사진으로','전체 사진과 장치별 확대 사진으로').replace('759개 노드, 삼각형 69,112개, 약 1.83 MB','886개 노드, 삼각형 80,626개, 약 2.55 MB').replace('Switches.Toggle.Pivot','Switches.Buzzer.Rocker').replace('Lamps.Lamp.Emitter','Lamps.Lamp5.Emitter')
s=s[:s.index('## 미확정 사항')]+'''## 제어대와 표시등

![표시등](preview/panel-lamps.png)
![주 스위치](preview/panel-main.png)
![좌측 패널](preview/panel-left.png)
![중앙 패널](preview/panel-sw.png)
![ADU](preview/panel-adu.png)

- 각 명판의 객체 ID, 줄별 문구, PNG 파일명은 materials/legends.json에 있습니다. GLB에서는 userData.legend의 | 기호가 줄바꿈입니다. Blender는 이미지를 내장하므로 외부 텍스처를 수정한 후 이미지 편집기에서 교체하세요.
- 표시등은 왼쪽부터 SPARE, ACV, DCV, POWER CRT, MCB ON, MCB OFF, FAULT, HSCB, UCO, DOOR, VCO, SIV, SqLp, CRLp 순입니다. 램프의 Emitter가 렌즈이고 Legend가 앞면 인쇄층입니다. 점등 시 두 재질 모두 갱신하세요. 이전 34칸 모델의 순번과 다릅니다.
- Switches.Button부터 Button4까지 PanDS, PanUS, MCBCS, MCBOS입니다. Button5는 승무원 연락 부저입니다. 좌측 Buttons.Button2부터 Button8까지 TEST, VRS, ESPS, VCOS, RS, CPRS, ACMCS입니다. 왼쪽 끝의 무표기 버튼은 그대로 두었습니다.
- Gauges.V는 축전지 전압계, Gauges.Aux는 가선 전압계입니다. Gauges.MR.Needle과 Gauges.MR.BCNeedle은 압력계의 독립 바늘입니다. 기존 BC 단품도 교체용으로 남겨 두었습니다.
- 운전대 GLB는 기본 정적 상태입니다. 과제에 따른 점등과 ADU 속도 변화는 별도 rail-training.html에서 처리합니다. 과제에 연결하지 않은 스위치는 외형만 구현했습니다. 정차와 운행 표시 속도는 시각화용 예시입니다.

## 미확정 사항

- 해상도가 낮은 표기와 가려진 명판은 일부 생략하거나 판독한 범위에서 근사했습니다. 좌측 스위치의 영문 약칭은 참고 사진의 설명을 적용했습니다. 작은 방송 장치 문자, 렌즈 색감, 글꼴, 계기 눈금, 스위치 각도와 장치 치수는 실제와 다를 수 있습니다.
- '''+s[s.index('textures/에 화면'):]
p.write_text(s,'utf8')
print(len(items))

