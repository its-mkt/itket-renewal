---
name: preview
description: 아이티켓 메인 리뉴얼 클론(itket-renewal) 로컬 개발 서버를 http://localhost:7000 에 띄운다. "/preview", "미리보기 띄워줘", "로컬 서버 열어줘", "개발 서버 켜줘", "미리보기 꺼줘" 같은 요청이면 이 스킬을 쓴다.
---

# 아이티켓 리뉴얼 로컬 미리보기 (`/preview`)

정적 사이트(HTML·CSS·JS)라 빌드 없이 `_tools/serve.js` 로 바로 띄운다. 견적 현황과 최종 시안의 상품·프로모션은 이 서버가 운영 목록을 읽어 와 실시간으로 바뀐다 (`http-server` 로 켜면 안 바뀐다).

- 프로젝트 폴더: `C:\0.Project\itket-renewal`
- 주소: `http://localhost:7000/` (포트 7000 고정 — 전역 CLAUDE.md 포트 표 기준, 바꾸지 않는다)
- 캐시 끔: 파일 저장 후 새로고침하면 바로 반영된다

## 1. 서버 띄우기

1. 이미 떠 있는지 확인: `curl -s -o /dev/null -w "%{http_code}" -m 3 http://localhost:7000/`
   - `200` 이면 그대로 쓴다
2. 안 떠 있으면 프로젝트 폴더에서 백그라운드로 실행 (Bash `run_in_background: true`):
   `cd /c/0.Project/itket-renewal && node _tools/serve.js`
3. 다시 `200` 이 나오는지 확인한 뒤 사용자에게 주소와 주요 페이지를 알려 준다
   - 메인: `http://localhost:7000/index.html`
   - 시안: `http://localhost:7000/design-2.html` … (`ls design-*.html` 로 목록 확인)
   - 초안: `http://localhost:7000/drafts/1.html` … (`ls drafts/`)
4. 사용자가 원하면 브라우저로 연다: PowerShell `Start-Process http://localhost:7000/`

## 2. 끄기 ("미리보기 꺼줘")

- PowerShell: `Get-NetTCPConnection -LocalPort 7000 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Confirm:$false }`
