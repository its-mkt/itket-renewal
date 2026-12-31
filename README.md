# 아이티켓 메인 리뉴얼 작업본

https://www.itket.com/ 메인 페이지의 정적 클론 (2026-12-11 수집). 메인 리뉴얼 시안 작업·공유용이며 **실제 쇼핑몰이 아닙니다.**

- 미리보기: https://its.itket.com/itket-renewal/
- Vercel: `npx vercel deploy --prod` (its-mkt 계정, 프로젝트 itket-renewal. 올리지 않는 폴더는 `.vercelignore`)
- 고도몰 테스트 스킨: `node _tools/build-skin.js ../itket.com/skin/front` 로 만든 뒤 itket.com 저장소 main 에 반영. 기존 메인과 별도 페이지 `/main/html.php?htmid=main/renewal.html` (상품·프로모션·견적 현황·구축사례는 스킨에서 운영 목록을 읽어 바뀐다)
- 시안: 우측 상단 드롭다운으로 전환 (`index.html`=1 통합 커머스, `design-2`=제품 큐레이션(뉴퍼마켓 배치 참고), `design-3`=기업 브랜드 사이트(wizcore.ai 스타일), `design-4`=제품 비교 탐색(다나와 배치 참고), `design-5`=모듈형 대시보드, `design-6`=기술 리포트(에디토리얼), `design-7`=검색 중심 탐색(야놀자+여기어때 느낌), `design-8`=다크 테크 쇼룸, `original.html`=운영 화면 클론, `design-final`=**최종 시안**, 드롭다운 순서는 원본 → 시안 1~8 → 최종 시안)
- 최종 시안 구성: 배너(화면 폭 전체, 6종. **배너는 9번으로 확정**. 비교용 시안 9개를 넘겨 보는 번호 줄은 로컬에서만 나오고 테스트 서버·공개 주소에는 9번만 보인다: 1 화이트 라인업·2 사선 컷·3 우리 회사 공간·4 펼침 패널·5 사진 + 제품 카드·6 풀스크린 사진·7 블루 스테이지·8 벤토 보드·9 사진 + 이름표(6 의 사진을 취급 제품 사진으로 바꾸고 3 의 장비 이름표를 더함, 사진은 `_tools/banner-photos.js` 로 만듦). 6 은 `drafts/final.html`, 나머지는 `shared/banners.js`·`banners.css`, 순서는 banners.js 의 LIST. `design-final.html#banner-3` 처럼 바로 열기. 정해지면 고른 것만 남긴다) → 주요 장비(시안 2, 카테고리 탭 + 상품 줄. 프로모션은 상품 줄 안의 파란 카드, 끝나는 날이 지나면 저절로 빠짐) → 사업영역(사진 타일 7, 새로 구성) → 견적 진행(시안 2) → 회사소개(입체 일러스트, `_tools/about-art.js` 로 그림) → 선택하는 이유(시안 3 숫자 카운트업, 화면 폭 전체 띠, 맨 아래 벤더사 marquee) → 구축사례(시안 6) → 고객사(시안 1) → 견적 안내 띠. 본문 `drafts/final.html`, 축소 이미지 `assets/final/`
- **헤더·푸터는 바꾸지 않는다.** 시안은 메인 본문만: `drafts/1~8.html`·`drafts/final.html` 을 고치고 `node _tools/make-drafts.js` → `index.html`, `design-2~8.html`, `design-final.html` 이 만들어진다 (직접 고치지 않음)
- 최종 시안 상품·프로모션 연동 (고도몰 스킨·로컬에서만, 공개 미리보기는 저장된 값): 상품은 분류별 상품 목록(`goods_list.php?cateCd=`) 1쪽을 관리자 진열 순서대로 앞에서 4개(워크스테이션 6개), 베스트는 분류마다 첫 상품, 품절은 뒤로 보낸다. 같은 탭에서 10분 동안 다시 읽지 않는다. 못 읽으면 저장된 상품을 가격 없이(견적요청) 보여 준다. 프로모션은 이벤트 게시판의 '진행중 이벤트' 앞에서 5건, 없으면 카드가 빠진다. 목록에서 잘린 긴 제목은 `drafts/final.html` 의 SAVED 에 있으면 그것을, 없으면 이벤트 글에서 읽는다. 구축사례도 저장된 제목·요약(FULL·SUM)이 없는 새 글은 글 본문에서 읽는다(요약은 소개 문장, 없으면 구축 목적·고객 요구사항의 첫 문장). 글을 읽으면 조회수가 1 올라가서 브라우저에 하루 보관한다
- **디자인 규칙: `docs/design-rules.md`** — 최종 시안에서 쓴 색·글자·간격·부품 규칙. 다른 페이지를 개편할 때 이 문서를 따른다
- 색: 시안 1~8 모두 HP 팔레트만 쓴다 — 규칙 `docs/hp-brand-color.md`, 일괄 변환 `node _tools/hp-recolor.js --write`
- 최종 시안의 스크롤 움직임: `shared/motion.js` (GSAP·ScrollTrigger 3.11.3, 운영 스킨 파일 그대로). GSAP 를 못 불러오면 기존 등장 효과, "동작 줄이기"면 움직임 없음. 화면 고정(pin)은 쓰지 않고, 스크롤을 따라 움직이는 효과는 901px 이상에서만
- 시안 공용: `shared/`(전환 버튼·견적요청·데이터), 데이터 갱신 `node _tools/designs-data.js` (시안 2 상품 줄은 `node _tools/shelf-data.js`)
- 로컬 확인: `start-local.cmd` 더블클릭 (서버를 켜고 브라우저를 엶) 또는
- 직접 실행: `node _tools/serve.js` → http://localhost:7000/ (견적 현황·상품·프로모션은 운영 목록을 읽어 실시간으로 바뀐다. `npx http-server` 로 켜면 저장된 숫자가 나온다)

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
