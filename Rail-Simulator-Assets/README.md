# 철도 기능교육 시뮬레이터 | 운전대 0.2

전체 사진과 장치별 확대 사진으로 재구성한 시각화용 모델입니다. 고정밀 실측 자료나 운전 교육용 제어 모델이 아닙니다. 제어 로직, 안전회로, 물리 제약, 애니메이션 클립은 포함하지 않습니다.

![운전대](preview/Overview.png)

## 파일 선택

- blender/cockpit.blend — Blender 4.5.3 원본. 이미지가 내장되어 있습니다. 모델 좌우 폭을 약 2.1 m로 가정했습니다. 운전자 위치는 Blender −Y 방향이며 위쪽은 +Z입니다.
- models/cockpit.glb — 훈련 화면까지 포함한 전체 조립본. 886개 노드, 삼각형 80,626개, 약 2.55 MB입니다. models/cockpit.fbx는 같은 조립본입니다. FBX에서는 엔진에 따라 투명도와 발광을 다시 설정해야 할 수 있습니다.
- models/desk_only.glb — 상부 훈련 화면과 후면 화면 지지대를 제외한 운전대입니다.
- models/training.glb — 훈련용 대형 화면과 보조 화면 및 지지대입니다.
- models/frame.glb, console.glb, breaker_panel.glb — 하부 골조, 조작대 조립본, 좌측 배전반 조립본입니다. 단품과 조립본 사이에 중복되는 부품이 있으므로 같은 위치에 겹쳐 넣지 마세요.
- models/ 아래 나머지 GLB는 장치별 세트와 단품입니다. 조립 위치를 유지했으므로 단품을 중앙에 전시할 때는 바운딩 박스의 중심을 별도 상위 그룹에서 빼 주세요. BC만 교체 후보로 원점 근처에 있습니다.
- renders/ — 투명 배경 Cycles PNG 4장. Front는 전체 정면, Quarter는 사선, Overview는 운전대, Detail은 계기판 근접 구도입니다. Blender에서 Overview와 Detail을 재현할 때 TrainingFrame, TrainingScreen, AuxMonitor 자식까지 렌더에서 숨기세요. Front는 1920×1320, 나머지는 1920×1200입니다.
- asset_manifest.json — exports는 GLB별 최상위 그룹과 용량, objects는 Blender 로컬 변환과 부모 ID, 재질, 가동 속성입니다. 각도는 라디안입니다. preview/validation.json에 재불러오기 결과가 있습니다.

## 편집과 연결

각 장치의 최상위 Empty를 이동하면 하위 메시가 따라갑니다. 형상은 개별 편집 가능하며 재질은 공유됩니다. 한 개만 바꿀 때 재질을 복사하세요. 모델을 교체할 때 기존 부모와 피벗을 유지하고 해당 자식만 바꾸면 됩니다. 기존 객체를 복제하면 사용자 속성 asset_id도 복제되므로 새 값으로 바꾸세요.

| 부품 | 선택할 ID 예시 | Blender 로컬 동작 |
|---|---|---|
| 동력 / 제동 | PowerHandle.Hub.Pivot, BrakeHandle.Hub.Pivot | Z 회전 |
| 바늘 | Gauges.Speed.Needle | Z 회전 |
| 토글 / 차단기 | Switches.Buzzer.Rocker, Breakers.NFB.Axis | X 회전 |
| 로터리 | Switches.Rotary.Pivot | Z 회전 |
| 버튼 | Buttons.Button.Cap | Z 이동 |
| 표시등 | Lamps.Lamp5.Emitter | 재질 복사 후 발광 변경 |
| 전화 | Radio.Handset | 자유 이동. 코드 메시는 고정 |

Three.js에서는 GLTFLoader로 불러온 뒤 이름 대신 userData.asset_id를 사용하세요. glTF의 위쪽은 +Y입니다. Blender 로컬 Z 동작은 이 파일에서 glTF 로컬 Y에 해당합니다. 초기 회전값을 보존해 상대 회전하세요.

```js
const byId = new Map()
gltf.scene.traverse(o => {
  if (o.userData.asset_id) byId.set(o.userData.asset_id, o)
})
const screen = byId.get('Monitor.Screen')
const lamp = byId.get('Lamps.Lamp5.Emitter')
lamp.material = lamp.material.clone()
lamp.material.emissiveIntensity = 1.2
```

Monitor.Screen, AuxMonitor.Screen, TrainingScreen.Screen, ADU.Screen은 UV 0–1 평면입니다. 캔버스 텍스처를 사용할 때 flipY를 false로 설정하고 색상 공간은 sRGB로 지정하세요. 기존 발광 맵이 남지 않도록 화면 재질을 교체하세요. 환경 반사를 적용하면 금속 표면을 확인하기 쉽습니다. 메시를 분리해 드로 콜이 많을 수 있으므로 저사양 기기에서는 고정 부품만 재질별로 묶어 사용하세요.

## 제어대와 표시등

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
- textures/에 화면과 눈금용 PNG가 있습니다. materials/pbr.json에 표면별 기본값을 기록했습니다. 금속도와 거칠기는 상수, 모서리와 나사는 실제 형상입니다. 별도 노멀·AO 맵은 사용하지 않았습니다.
- Blender에서 원본의 메시 독립성 및 가동 노드 변환, GLB 33개의 ID·원점·메시·화면 UV, FBX 로드를 검사했습니다. 다른 엔진에서의 성능이나 실제 장치의 가동 범위는 검증하지 않았습니다.

