// 시안 페이지 조립: original.html(운영 메인 클론)의 #container 안쪽만 drafts/N.html 로 바꾼다.
// 헤더·푸터·팝업·퀵메뉴는 운영 그대로. 사용: node _tools/make-drafts.js
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

// 호버는 마우스를 쓰는 PC 화면에서만. 휴대폰은 누른 뒤에도 호버 모양이 남으므로 :hover 가 든 선택자를 자동으로 이 조건 안에 넣는다
const HOVER = '(hover:hover) and (pointer:fine) and (min-width:1024px)';
// 시안 CSS 가 헤더·푸터에 번지지 않게 모든 선택자 앞에 #itk 를 붙인다
function scope(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let out = '', i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open < 0) break;
    const sel = css.slice(i, open).trim();
    let depth = 1, j = open + 1;
    for (; depth; j++) { if (css[j] === '{') depth++; else if (css[j] === '}') depth--; }
    const inner = css.slice(open + 1, j - 1);
    i = j;
    if (/^@(media|container)/.test(sel)) { out += `${sel}{${scope(inner)}}\n`; continue; }
    if (/^@(-webkit-)?keyframes/.test(sel)) { out += `${sel}{${inner}}\n`; continue; }
    const list = sel.split(',').map((s) => s.trim())
      .filter((s) => !/^(footer|\.top\b)/.test(s))
      .map((s) => (s === ':root' || s === 'body' ? '#itk' : '#itk ' + s));
    const hover = list.filter((s) => s.includes(':hover')), rest = list.filter((s) => !s.includes(':hover'));
    if (rest.length) out += `${rest.join(',')}{${inner}}\n`;
    if (hover.length) out += `@media${HOVER}{${hover.join(',')}{${inner}}}\n`;
  }
  return out;
}

const shell = read('original.html');
const start = shell.indexOf('<div id="container">');
const floating = shell.indexOf('<!-- 플로팅 -->', start);
const end = shell.indexOf('<!-- //container -->', start);
if (start < 0 || floating < 0 || end < 0) throw new Error('original.html 에서 본문 영역을 찾지 못함');

// 투명 헤더 등 메인 전용 헤더 모양은 본문 안에서 불러오는 main.css 에 있어 그대로 가져온다
const headerCss = (shell.slice(start, floating).match(/<link [^>]*\/main\.css"[^>]*>/) || [])[0];
if (!headerCss) throw new Error('main.css 링크를 찾지 못함');

for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 'final']) {
  const src = read(`drafts/${n}.html`);
  const title = src.match(/<title>([\s\S]*?)<\/title>/)[1];
  const fonts = (src.match(/<link [^>]*>/g) || []).join('\n');
  const css = scope(src.match(/<style>([\s\S]*?)<\/style>/)[1]);
  const body = src.match(/<main-body>([\s\S]*?)<\/main-body>/)[1];
  const script = src.match(/<script>([\s\S]*?)<\/script>/)[1];
  const main = `<div id="container">
${headerCss}
<div id="itk" class="itk-${n}">${body}</div>
<script src="shared/data.js"></script>
<script src="shared/shelf.js"></script>
<script src="shared/shop.js"></script>
<script>document.addEventListener('DOMContentLoaded', function () {${script}});</script>
`;
  let html = shell.slice(0, start) + main + shell.slice(floating, end) + shell.slice(end);
  // 원본 끝의 shop.js 는 위에서 이미 넣었으므로 뺀다
  html = html.replace(/<script src="shared\/shop\.js"><\/script>\r?\n<\/body>(?![\s\S]*<script src="shared\/shop\.js">)/i, '</body>');
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`);
  html = html.replace(/<\/head>/i, () => `${fonts}\n<link rel="stylesheet" href="shared/base.css">\n<style>\n${css}</style>\n</head>`);
  fs.writeFileSync(path.join(ROOT, n === 1 ? 'index.html' : `design-${n}.html`), html);
}
console.log('index.html, design-2~8.html, design-final.html 조립 완료');
