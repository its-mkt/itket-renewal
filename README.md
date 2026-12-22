# 아이티켓 메인 리뉴얼 작업본

https://www.itket.com/ 메인 페이지의 정적 클론 (2026-12-11 수집). 메인 리뉴얼 시안 작업·공유용이며 **실제 쇼핑몰이 아닙니다.**

- 미리보기: https://its.itket.com/itket-renewal/
- 시안: 우측 상단 드롭다운으로 전환 (`index.html`=1 통합 커머스, `design-2`=제품 큐레이션(뉴퍼마켓 배치 참고), `design-3`=기업 브랜드 사이트(wizcore.ai 스타일), `design-4`=제품 비교 탐색(다나와 배치 참고), `design-5`=모듈형 대시보드, `design-6`=기술 리포트(에디토리얼), `design-7`=검색 중심 탐색(야놀자+여기어때 느낌), `design-8`=다크 테크 쇼룸, `original.html`=운영 화면 클론, 드롭다운에는 시안 1~8만)
- **헤더·푸터는 바꾸지 않는다.** 시안은 메인 본문만: `drafts/1~8.html` 을 고치고 `node _tools/make-drafts.js` → `index.html`, `design-2~8.html` 이 만들어진다 (직접 고치지 않음)
- 색: 시안 1~8 모두 HP 팔레트만 쓴다 — 규칙 `docs/hp-brand-color.md`, 일괄 변환 `node _tools/hp-recolor.js --write`
- 시안 공용: `shared/`(전환 버튼·견적요청·데이터), 데이터 갱신 `node _tools/designs-data.js` (시안 2 상품 줄은 `node _tools/shelf-data.js`)
- 로컬 확인: `start-local.cmd` 더블클릭 (서버를 켜고 브라우저를 엶) 또는
- 직접 실행: `npx http-server . -p 7000 -c-1` → http://localhost:7000/

## 구조
- `index.html`, `design-2~8.html` — 리뉴얼 시안
- `original.html` — 운영 메인 클론 (빌드 결과)
- `assets/<호스트>/<원래 경로>` — 내려받은 CSS·JS·이미지 (`www.itket.com/data/skin/front/designbook_air_RES/…` 가 스킨)
- `board/case-list-*.html` — 메인 「구축사례」가 불러오는 게시판 목록 사본 (탭별)
- `_source/index.html` — 수집한 운영 메인 원본
- `_tools/build.js` — 원본 → 클론 변환 스크립트

## 클론에서 바뀐 점
- 메뉴·상품·게시글 링크는 운영 사이트(https://www.itket.com)로 이동
- 분석·광고·방문 집계 스크립트(GA, 네이버, 고도몰 방문통계, ChatGPT 픽셀, 방문자 카운터)는 제거 — 클론 방문이 운영 통계에 잡히지 않게
- 상담 채팅(channel.io)은 연결을 끊고 버튼 모양만 남김
- 서버 기능(검색·로그인·장바구니·팝업 설정 조회 등)은 동작하지 않음
- 검색엔진 수집 막음 (`noindex`)

## 다시 수집
```bash
node _tools/build.js --fetch   # 운영 메인을 새로 받아 다시 빌드 (original.html 만 다시 만듦, 시안은 그대로)
node _tools/build.js           # _source/index.html 로 다시 빌드
```
