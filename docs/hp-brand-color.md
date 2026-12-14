# HP 브랜드 색 규칙 (아이티켓 리뉴얼용)

리뉴얼 **시안 1~8 전체의 색감**을 HP 팔레트로 맞춘다 (2026-12-14 결정). 배치·크기·구성은 시안마다 그대로 두고 **색 값만** 바꾼다.
새 색은 아래 표의 값(또는 `shared/base.css` 의 `--hp-*` 변수)에서만 고른다.
일괄 변환: `node _tools/hp-recolor.js` (목록만) → `--write` (적용) → `node _tools/make-drafts.js`

- 출처: [HP Brand Central › Visual Identity › Color](https://www.hp.com/us-en/hp-information/brandcentral/our-visual-identity.html) (확인 2026-12-14)
- 상세: HP Technical Guidelines V.7_2026 (Figma), 공식 색 파일 `HP_Color_Swatches.zip`

## 1. 색

| 구분 | 이름 | 기준색 | 변수 | 인쇄 |
|---|---|---|---|---|
| 핵심 | Electric Blue | `#024AD8` (E Blue 7) | `--hp-blue` | Pantone 2132 / CMYK 89·64·0·0 |
| 핵심 | Black | `#000000` | — | — |
| 핵심 | White | `#FFFFFF` | — | — |
| 보조 | Power Storm (기술·혁신) | `#6D9AAB` (P Storm 5) | `--hp-storm` | Pantone 2212 C / CMYK 69·32·31·7 |
| 보조 | Orange Bloom (행동·창의) | `#FF5050` (O Bloom 5) | `--hp-bloom` | Pantone 178 C / CMYK 0·76·46·0 |

### 단계 (0 밝음 → 12 어두움)

| 단계 | Electric Blue | Power Storm | Orange Bloom |
|---|---|---|---|
| 0 | `#E4EEFA` | `#DBEFF7` | `#FBE5E4` |
| 1 | `#C9E0FC` | `#BCE2F0` | `#F9D4D2` |
| 2 | `#B2D2FF` | `#A4D3E5` | `#FFB4B2` |
| 3 | `#8FBAFF` | `#8EBDCE` | `#FC9292` |
| **4** | `#72A3FF` | `#7FADBE` | `#FD7370` |
| **5** | `#518CFF` | `#6D9AAB` | `#FF5050` |
| **6** | `#296EF9` | `#568393` | `#E54041` |
| **7** | `#024AD8` | `#447180` | `#CC2D32` |
| 8 | `#103FB2` | `#356373` | `#B3262B` |
| 9 | `#0E3191` | `#235262` | `#941F22` |
| 10 | `#0C2877` | `#0E4353` | `#79191B` |
| 11 | `#0A2162` | `#003342` | `#5A1313` |
| 12 | `#0A1D4E` | `#002935` | `#4B0B0C` |

> ⚠️ HP 팔레트 이미지의 Power Storm 0~4 글자 값은 실제 칠해진 색과 다르다 (4·5 가 둘 다 `6D9AAB` 로 적힘). 위 표는 **칠해진 색** 기준이다. 공식 색 파일로 확인되면 이 표를 고친다.

## 2. 우리 규칙

1. **파랑은 Electric Blue 하나** — 메인 파랑(버튼·링크·강조)은 `#024AD8`, 밝은/어두운 파랑은 E Blue 단계에서만. 남색 배경은 E Blue 9~12
2. **예전 HP Blue `#0096D6`·임의의 파랑·남색은 쓰지 않는다** (운영 클론 `original.html` 은 클론이라 고치지 않음)
3. **회색은 무채색** — 푸른빛 도는 회색(slate) 대신 같은 밝기의 순수 회색. HP 팔레트에 푸른 회색은 없다
4. **진한 글자는 검정** (`#000`). 흰 바탕이 기본
5. **보조색은 아껴서** — Power Storm(기술·혁신, 초록·청록 자리), Orange Bloom(행동·창의, 빨강·주황 자리). 제목 강조는 한 단어나 짧은 구절, 제목 길이의 **20% 이내**, 한 제목·부제에 두 보조색을 함께 쓰지 않는다
6. 글자 강조에는 **4~7 단계**, 연한 단계(0~3)는 배경·표·배지 바탕용. 사진 위 글자는 대비를 직접 확인한다
7. HP 로고는 항상 파랑. 어두운 배경·사진 위에서만 흰 테두리판 로고. 로고 둘레 여백은 로고 폭의 25% 이상
   - 협력사 로고 줄의 원본 `partners/hp.png` 는 회색이다. HP 자리에는 `assets/brand/hp-logo-blue.png`(같은 모양을 `#024AD8` 로 칠한 것)를 쓰고, 다른 로고에 거는 흑백 필터에서 뺀다 (`.part img.hp`)

### 일괄 변환 규칙 (`_tools/hp-recolor.js`)
- 무채색(회색·흰·검정)·HP 팔레트 색은 그대로
- 채도 낮은 푸른 회색, 그리고 회색용 변수(`--gray`·`--mute`·`--sub`·`--body`) → 같은 밝기의 무채색
- 파랑·남색 → E Blue 중 밝기 가장 가까운 단계 (채도 높은 중간 밝기 파랑은 모두 `#024AD8`)
- 초록·청록 → Power Storm / 빨강·주황·노랑 → Orange Bloom (밝기 가장 가까운 단계)
- `color:`·`--ink` 의 진한 색 → `#000`
- 예외: 배지 연한 바탕 `#fff3de`→O Bloom 0, `#e4f5ee`→P Storm 0

## 3. 참고 (색 외)

- 줄무늬(stripe): 로고 글자와 같은 20° 기울기, 크기 100·500·1000% 중 한 화면에 하나. 줄무늬 위에는 제품 사진만 겹친다
- 함께 표기(코브랜딩): 두 로고 사이 얇은 사선, 간격은 HP 로고 폭, 흰 배경
- 글꼴: HP Forma DJR Office(인쇄·홍보), Forma DJR UI(웹·앱). 우리 시안은 사이트 글꼴(Pretendard)을 유지한다
