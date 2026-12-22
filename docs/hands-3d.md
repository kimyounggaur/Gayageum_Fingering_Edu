# 3D 손 레이어 (손·손가락 모션)

`gayageum_hands_web.glb`(양손 스킨드 메시 + 클립)를 기존 SVG 무대 위에 얹는 **선택 기능**입니다.
WebGL이나 GLB를 쓸 수 없으면 기존 SVG 손이 그대로 남습니다.

## 구조

무대 한 칸(`.stage-canvas`) 안에 세 겹이 같은 viewBox로 겹칩니다.

| 순서 | 요소 | 내용 |
| --- | --- | --- |
| 뒤 | `svg#stage` | 몸통·12현·안족·이펙트, 폴백용 SVG 손(`#hand-left`, `#hand-right`) |
| 중간 | `canvas#hands3d` | 투명 WebGL. 손과 손 그림자만 그림 |
| 앞 | `svg#stage-front` | 부위 이름·손가락 이름표(`#labels`). 입력은 받지 않음 |

- `app/gayageum/hands3d.ts` — three.js 장면, 포즈 계산, 이름표 위치 계산. `createHands3D()`가 three·GLTFLoader를 `import()`로 지연 로드하므로 메인 번들(`GayageumApp`)은 늘지 않습니다.
- `app/gayageum/handGeometry.ts` — SVG 손가락 기준점(`RIGHT_FINGERS`, `LEFT_PRESS_FINGERS`). runtime과 hands3d가 같이 씁니다.
- `app/gayageum/runtime.ts` — `attachHands()`로 연결. 3D 손도 **runtime의 단일 rAF** 안에서 `hands.render(frameAt)`로 그려지고, 움직임이 끝나면 루프가 멈춥니다.
- `public/models/gayageum_hands_web.glb` — 2.2 MB. 서비스 워커가 선택 캐시로 미리 받습니다(`public/sw.js`).

3D가 켜지면 `.stage-canvas[data-hands="3d"]`가 되어 SVG 손(`#hand-left`, `#hand-right`, `#press-marks`)이 숨겨집니다.

## 좌표

- SVG 1 단위 = 1 mm = three.js 0.001 m. 위에서 내려다보는 직교 카메라, 화면 위쪽 = −Z, 오른쪽 = +X. SVG x ↔ glTF x, SVG y ↔ glTF z.
- 카메라 프러스텀이 `preserveAspectRatio="xMidYMid meet"`와 같은 변환이라, 카메라 줌·이동(`writeCamera`)을 그대로 따라갑니다.
- `.stage-canvas`의 행·열은 `minmax(0, 1fr)`로 못박습니다. `auto`로 두면 넓고 낮은 화면(1366×768 등)에서 SVG가 칸보다 커져 아래가 잘리고, 칸 크기로 그리는 3D 손이 줄과 어긋납니다(근접 보기를 만들며 찾아 고친 문제).
- 오른손은 쓰는 손가락의 지문면이 줄 중심에 오도록 기준점을 옮깁니다(`anchorRight`). 접촉 시각(클립 0.1 s)에 목표 위치에 도착하며, 실제 런타임 구동에서 12현 모두 접촉 시점의 루트 오차가 3 mm 이내임을 확인했습니다.
- 손 배율 `DEFAULT_HAND_SCALE = 0.75`. GLB 손이 SVG 손보다 길이 약 35% 길어서 줄여 쓰며, 줄 간격(19.6 mm)과 비례가 맞습니다. 1.0으로 올려도 동작은 같습니다.

## 동작 연결

| runtime 사건 | Hands3D 호출 | GLB 클립 |
| --- | --- | --- |
| 사용자 입력(`beginUser`) | `anchorRight`(70 ms) + `pluckRight(pressAt)` | `R_Sikji/Jangji/Moji_Pluck` (접촉 = +100 ms) |
| 음계·자동 연주(`beginAuto`) | `anchorRight` + `pluckRight(contactAt − 100)` | 같음 |
| 왼손 이동 후 누름 | `releaseLeft` → `pressLeft(pressAt)` | `L_Press` |
| 요성 | `yoseongLeft(contactAt + 150)`, 새 줄이 오면 `settleYoseong` | `L_Yoseong` 3주기 |
| 정지·화면 숨김 | `releaseRight`, `reset` | `R_Idle` / `L_Idle`로 복귀 |
| 모션 감소 | `anchorRight(…, 1)`, `holdLeft` | 클립 재생 없음(정지 자세) |

AnimationMixer는 자세 계산용으로만 쓰고(`action.time` 지정 + `update(0)`) 자체 시계를 갖지 않습니다.

## 근접 보기

같은 손을 가까이에서 보는 두 번째 화면입니다. 처음 열 때 만들어지고, 렌더러·캔버스·rAF는 전체 보기와 함께 씁니다.

| 파일 | 하는 일 |
| --- | --- |
| `app/gayageum/closeupView.ts` | 계산만 모은 파일: 시점 표(`shotFor`), 창에 담을 넓이(`closeupField`), 줄 굵기·떨림·눌림, 이름표 자리(`placeLabels`) |
| `app/gayageum/closeup3d.ts` | 장면: 울림판·현침·안족 12개·줄 12개·빛·원근 카메라. three는 `hands3d.ts`가 넘겨 줍니다 |
| `app/gayageum/skinMaterial.ts` | 피부 재질. three의 `MeshPhysicalMaterial` 셰이더 조각을 글자로 찾아 바꿉니다 |
| `app/gayageum/CloseupPanel.tsx` | 창 안의 단추·이름표·끌기·키보드 |
| `public/models/gayageum_hands_detail.webp` | 마디 주름 맵(493 KB). 창을 처음 열 때 받습니다 |

- **그리는 법**: `hands3d.ts`의 `draw()`가 캔버스를 투명으로 지운 뒤 시저로 자리를 나눠 전체 보기(직교 카메라) → 근접 창(원근 카메라) 순서로 그립니다. 근접 창을 그릴 때만 손 재질을 바꿔 끼우고 바로 되돌립니다.
- **놓이는 자리**(CSS): 세로이고 높이 750 px 이상이면 악기 아래, 가로이고 폭 800 px 이상이면 악기 옆, 나머지는 무대 자리를 덮습니다. 아래에 놓이는 조건은 `CLOSEUP_STACK_QUERY`와 `globals.css`가 같아야 합니다(테스트가 확인).
- **처음 상태**: 악기 아래에 놓일 수 있는 화면에서만 열려 있습니다. 가로 화면은 창을 열면 무대가 줄어드니 닫아 둡니다. 사용자가 여닫은 것과 고른 손·방향은 `localStorage`의 `gayageum.closeup.v1`에 남습니다.
- **줄**: 무대와 같은 진동 폭(`setString`)과 강조(`setStringOn`)를 받아 같은 순간에 떨립니다. 왼손이 누르면 지문면이 내려간 만큼 줄이 내려앉습니다.
- **주름 맵**: 지금 GLB의 요철 맵(2048 JPEG)은 색 채널을 줄여 담아 마디 주름이 원본의 10~45%만 남아 있습니다. 고해상 원본과의 기울기 차이만 흑백 두 장으로 담아 88~95%까지 되살립니다. 만드는 방법은 `tools/hands-detail/make_detail.py`에 있고, 원본 4096 요철 맵은 용량 때문에 저장소에 넣지 않았습니다. 데이터 절약 모드이거나 받지 못하면 주름 맵 없이 그대로 동작합니다.
- **느린 기기**: 0.9초 동안의 프레임 간격 중앙값이 40 ms를 넘으면 해상도 배율을 2 → 1.5 → 1.1로 낮춥니다. `?debug=hands`에서는 낮추지 않습니다.
- **three를 올릴 때**: `skinMaterial.ts`가 찾는 셰이더 글자가 바뀌면 `tests/closeup.test.mjs`가 먼저 실패합니다. 그대로 배포되더라도 근접 창만 “열 수 없어요”로 바뀌고 전체 보기는 영향을 받지 않습니다.

## 결정한 것

- **3D 모드 추가 + SVG 폴백**: 스프라이트 교체가 아니라 three.js 3D 모드를 더했습니다.
- **왼손 손가락 순서**: 기존 SVG의 왼손은 식지·장지·무명지 순(해부학적으로 반대)입니다. 3D 왼손은 해부학적 순서(왼쪽부터 무명지·장지·식지)라 3D 모드에서만 이름표 글자를 `무명지·장지·식지`로 바꿉니다(`.lbl-2d` / `.lbl-3d`). SVG 폴백과 `data.ts`의 동결값은 건드리지 않았습니다.
- 위에서 보면 누름 깊이가 거의 안 보이므로, 줄 아래로 눌린 지문면을 피부색이 하얘지게 표현합니다.
- 팔뚝은 손목 뒤로 갈수록 투명해지고(`ARM_FADE`), 그림자도 같은 지점에서 잘립니다. 그래서 아래쪽 안내 글줄을 덜 가립니다.

## 확인·디버그

- `?hands=2d` — 3D를 끄고 SVG 손만 사용.
- `?debug=hands` — `window.__gayageumHands = { hands, runtime }` 노출(장면·카메라·리그 접근).
- `npm test` — `tests/hands3d.test.mjs`가 GLB의 노드·클립 이름, three 지연 로드, 단일 rAF, CSS 쌓임 맥락(`.hands3d { contain: paint }`), SSR 구조를 검사합니다. `tests/closeup.test.mjs`는 근접 보기의 셰이더 자리, 주름 맵 크기, 시점·줄·이름표 계산, CSS 조건을 검사합니다.

## GLB를 바꿀 때

1. 테스트가 요구하는 노드·클립 이름을 유지합니다: `R_HandRig`, `L_HandRig`, `R_Index/Middle/Thumb_Pad`, `R_Index/Middle/Thumb_Tip`, `R_Index/Middle_Mid`, `R_Thumb_Prox`, `L_Index/Middle/Ring_Pad`, `L_Index/Middle/Ring/Thumb_Tip`, `L_Index/Middle/Ring_Mid`, `L_Thumb_Prox`, `R_Idle`, `R_*_Pluck`, `L_Idle`, `L_Press`, `L_Yoseong`.
2. 손 모양·크기가 달라지면 `hands3d.ts`의 `RIGHT_PAD`, `LEFT_PAD`, `RIG_HEIGHT`를 다시 측정합니다(접촉 시각의 지문면 위치, 지문면 높이가 줄 윗면 0이 되는 리그 높이).
3. `?debug=hands`로 각 현에서 접촉 장면을 확인합니다. 근접 보기의 `CLOSEUP_HIT`(접촉 순간의 손끝)도 함께 잽니다.
4. 손 텍스처의 배치(UV)가 바뀌면 주름 맵을 새로 만들거나 `detailUrl`을 `null`로 둡니다.

## 알려진 한계

- 검증은 헤드리스 Chrome(SwiftShader)에서 했습니다. 실제 기기에서의 프레임 속도는 측정하지 않았습니다. 근접 보기는 전체 보기에 한 화면을 더 그리므로 낮은 사양의 폰에서 먼저 확인하세요.
- 근접 보기의 손은 지금 GLB(2.2 MB)와 같은 모양입니다. 손톱·주름·피부색은 좋아졌지만 손등의 굵은 힘줄이나 손가락마다 다른 주름처럼 모양 자체가 필요한 부분은 모델을 바꿔야 합니다.
- 모델은 three r170에서 검증된 자산이고 지금은 0.187.0을 씁니다(화면·애니메이션 이상 없음). three를 올릴 때는 접촉 장면을 다시 확인하세요.
- 3D 모드의 첫 실행은 three 청크(약 185 KB gzip)와 GLB(2.2 MB)를 내려받습니다. GLB는 서비스 워커 설치 때, three 청크는 3D가 처음 뜰 때(서비스 워커가 페이지를 제어하기 시작한 두 번째 방문) 캐시에 쌓여서, 그 뒤로는 오프라인 새로고침에서도 3D가 뜹니다(확인함). 그 전에 오프라인이면 SVG 손으로 동작합니다.
