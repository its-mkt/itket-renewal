// 최종 시안 회사소개 일러스트(입체 3장)를 그려 drafts/final.html 의 <!--art:N--> ~ <!--/art--> 사이에 넣는다. 고친 뒤 make-drafts 로 조립
const fs = require('fs'), path = require('path'), file = path.join(__dirname, '../drafts/final.html');
const U = 18.5, C = Math.cos(Math.PI / 6), OX = 210, OY = 92, f = n => +n.toFixed(1);
const P = (x, y, z) => f(OX + (x - y) * C * U) + ' ' + f(OY + (x + y) * .5 * U - z * U);
const poly = (pts, fill, more) => '<path d="M' + pts.map(p => P(...p)).join('L') + 'Z" fill="' + fill + '"' + (more || '') + '/>';
const line = (pts, stroke, w, more) => '<path d="M' + pts.map(p => P(...p)).join('L') + '" fill="none" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"' + (more || '') + '/>';
// 색: [윗면, 왼면, 오른면] — HP E Blue 단계
const WHITE = ['#fff', '#c9e0fc', '#e4eefa'], BLUE = ['#518cff', '#103fb2', '#024ad8'], NAVY = ['#103fb2', '#0a1d4e', '#0c2877'], SKY = ['#c9e0fc', '#8fbaff', '#b2d2ff'];
const box = (x, y, z, w, d, h, c) => poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], c[0]) +
  poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], c[1]) +
  poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], c[2]);
const face = (x, y, z, d, h, fill, more) => poly([[x, y, z], [x, y + d, z], [x, y + d, z + h], [x, y, z + h]], fill, more);
const shade = (x, y, w, d) => poly([[x, y, 0], [x + w, y, 0], [x + w, y + d, 0], [x, y + d, 0]], '#0a1d4e', ' opacity=".1"');
const plate = () => box(0, 0, -.5, 10, 10, .5, ['#fff', '#b2d2ff', '#c9e0fc']) + line([[.7, .7, 0], [9.3, .7, 0], [9.3, 9.3, 0], [.7, 9.3, 0], [.7, .7, 0]], '#c9e0fc', 1.2);
const rack = (x, y, h, n, skip) => { let s = shade(x + .3, y + .3, 3.5, 2.9) + box(x, y, 0, 3, 2.6, h, NAVY) + face(x + 3, y + .2, .3, 2.2, h - .6, '#0a1d4e');
  const u = (h - .8) / n; for (let i = 0; i < n; i++) if (i !== skip) { const z = .4 + i * u; s += face(x + 3, y + .3, z, 2, u - .16, i % 3 === 1 ? '#024ad8' : '#0e3191') + face(x + 3, y + .45, z + .16, .34, u - .48, '#fff', ' class="led" style="animation-delay:-' + (i * .7 % 1.8).toFixed(1) + 's"') + line([[x + 3, y + 1, z + u / 2 - .08], [x + 3, y + 2.1, z + u / 2 - .08]], '#518cff', 1.4); }
  return s; };
const screen = (x, y, z, d, h) => shade(x - .6, y + .2, 1.9, d) + box(x - .5, y + d / 2 - .9, 0, 1.4, 1.8, .14, WHITE) + box(x, y + d / 2 - .3, .1, .2, .6, z, SKY) + box(x, y, z, .25, d, h, WHITE) + face(x + .25, y + .16, z + .16, d - .32, h - .32, '#024ad8');
const S = [
  // 공급: 모니터·키보드·워크스테이션·서버
  plate() + screen(2.2, .9, 1.2, 4.6, 3.3) + face(2.46, 3.6, 3.4, 1.5, .24, '#fff') + face(2.46, 2.9, 2.85, 2.2, .18, '#72a3ff') + face(2.46, 3.4, 2.4, 1.7, .18, '#72a3ff') + face(2.46, 1.4, 1.8, 1, 1.9, '#518cff') +
    shade(4.5, 1.9, 1.2, 3) + box(4.4, 1.7, 0, 1.2, 3, .2, SKY) + [0, 1, 2].map(i => line([[4.65 + i * .35, 1.95, .2], [4.65 + i * .35, 4.45, .2]], '#fff', 2.4)).join('') +
    shade(1.3, 7.5, 3.6, 1.9) + box(1, 7.2, 0, 3.4, 1.8, 3.9, BLUE) + face(4.4, 7.42, .4, 1.36, 2.1, '#0e3191') + [0, 1, 2, 3].map(i => line([[4.4, 7.66, .75 + i * .45], [4.4, 8.55, .75 + i * .45]], '#518cff', 1.6)).join('') + face(4.4, 7.46, 2.9, 1.28, .28, '#72a3ff') + face(4.4, 8.4, 3.4, .3, .2, '#fff') +
    shade(6.7, 4, 2.6, 4.6) + box(6.4, 3.7, 0, 2.6, 4.6, 1.1, WHITE) + [0, 1, 2, 3, 4, 5].map(i => face(9, 3.95 + i * .6, .22, .46, .66, '#024ad8')).join('') + face(9, 7.65, .4, .36, .3, '#518cff', ' class="led" style="--on:#518cff"'),
  // 구축: 랙 두 대에 서버를 끼우고 배선
  plate() + line([[3.4, 2.2, 0], [3.4, .9, 0], [8.6, .9, 0], [8.6, 5, 0]], '#8fbaff', 2.4) + rack(1.6, 1.2, 6, 7) + rack(1.6, 4.1, 6, 7, 3) + box(2.4, 1.6, 6, .7, 4.7, .28, SKY) +
    box(4.6, 4.35, 2.68, 2.3, 2.1, .62, WHITE) + [0, 1, 2, 3].map(i => face(6.9, 4.55 + i * .42, 2.82, .3, .34, '#024ad8')).join('') +
    shade(6.8, 6.8, 2, 1.8) + box(6.6, 6.6, 0, 1.9, 1.7, 1.2, SKY) + poly([[7.35, 6.6, 1.2], [7.75, 6.6, 1.2], [7.75, 8.3, 1.2], [7.35, 8.3, 1.2]], '#fff') + poly([[7.35, 8.3, 1.2], [7.75, 8.3, 1.2], [7.75, 8.3, .7], [7.35, 8.3, .7]], '#fff'),
  // 운영: 상태 화면·랙·정상 표시
  plate() + screen(1.8, .7, 1.2, 5, 3.7) + line([[2.07, 5.2, 2.1], [2.07, 4.5, 2.7], [2.07, 3.8, 2.3], [2.07, 3, 3.3], [2.07, 2.2, 2.9], [2.07, 1.2, 4]], '#fff', 2.6, ' class="graph" pathLength="1"') + [0, 1, 2].map(i => line([[2.07, 1.1, 1.9 + i * .8], [2.07, 5.3, 1.9 + i * .8]], '#518cff', .8)).join('') +
    rack(1.6, 6.4, 4.8, 5) +
    (() => { const y0 = 4, z0 = 1.75, R = 1.45, x = 7.2, ring = (r, X) => Array.from({length: 40}, (_, i) => [X, y0 + r * Math.cos(i * Math.PI / 20), z0 + r * Math.sin(i * Math.PI / 20)]);
      return shade(6.8, 2.8, 1, 2.6) + poly(ring(R, x - .4), '#103fb2') + poly(ring(R, x), '#024ad8') + line([[x, y0 + .65, z0 + .02], [x, y0 + .18, z0 - .5], [x, y0 - .7, z0 + .55]], '#fff', 5); })()
];
let s = fs.readFileSync(file, 'utf8');
S.forEach((g, i) => { const re = new RegExp('<!--art:' + (i + 1) + '-->[\\s\\S]*?<!--/art-->'); if (!re.test(s)) throw new Error('자리 없음 ' + (i + 1));
  // 판 사이 갈매기 표지 5개: 오른쪽 그림이 자기 왼쪽 틈(-50~50)에 그린다. 왼쪽부터 하나씩 켜지고, 첫 번째 틈이 끝나면 두 번째 틈이 이어받는다
  const link = i ? '<g class="chev">' + [0, 1, 2, 3, 4].map(k => '<path d="M' + (k * 16 - 39) + ' 174.5h6l8 10l-8 10h-6l8 -10Z" style="animation-delay:' + (((i - 1) * 5 + k) * .14).toFixed(2) + 's"/>').join('') + '</g>' : '';
  s = s.replace(re, () => '<!--art:' + (i + 1) + '--><svg viewBox="0 0 420 300" aria-hidden="true">' + link + g + '</svg><!--/art-->'); });
fs.writeFileSync(file, s);
console.log('일러스트 3장 넣음', S.map(x => x.length).join('·'));
