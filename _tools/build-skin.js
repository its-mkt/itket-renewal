// 최종 시안(drafts/final.html)을 고도몰 스킨 파일로 만든다. 기존 메인(main/index.html)은 건드리지 않는 별도 페이지.
//   사용: node _tools/build-skin.js <스킨 폴더>   예: node _tools/build-skin.js ../itket.com/skin/front
//   결과: main/renewal.html + _dbook/renewal/  → 주소 /main/html.php?htmid=main/renewal.html
// 상품은 분류별 상품 목록을, 프로모션은 진행 중 이벤트 목록을 읽는다(못 읽으면 저장된 값, 상품 가격은 숨김). 구축사례는 게시판 목록의 최근 4건을 읽고, 견적 현황은 스킨에서 운영 견적 목록을 읽어 1분마다 바뀐다.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const out = process.argv[2] && path.resolve(process.argv[2]);
if (!out || !fs.existsSync(path.join(out, 'main/index.html'))) throw new Error('고도몰 스킨 폴더를 적어 주세요');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const DIR = path.join(out, '_dbook/renewal');
const SKIN = '{=c.PATH_SKIN}_dbook/renewal/';
// 태그의 src·href 는 ../ 로 적는다. {=c.PATH_SKIN} 으로 시작하면 고도몰이 상대 주소로 보고 앞에 스킨 주소를 한 번 더 붙인다 (2026-12-31 테스트 스킨에서 확인)
const REL = '../_dbook/renewal/';

// 운영 서버에 이미 있는 이미지는 원래 주소로, 새로 만든 이미지(assets/final·products)는 스킨 폴더로
const live = (s) => s.replace(/assets\/((?:itketweb\.hgodo|cdn-pro-web)[^/]*\/)/g, 'https://$1');
const used = new Set();
const js = (s, q) => live(s).replace(/(?<!\/)assets\/(final|products)\//g, `${q}+ITK_BASE+${q}assets/$1/`);

const page = read('design-final.html');
const css = page.match(/<link rel="stylesheet" href="shared\/base\.css">\n<style>\n([\s\S]*?)<\/style>/)[1];
const body = page.match(/<div id="itk" class="itk-final">([\s\S]*?)<\/div>\n<script src="shared\/data\.js">/)[1];
const script = page.match(/<script>(document\.addEventListener\('DOMContentLoaded', function \(\) \{[\s\S]*?\}\);)<\/script>/)[1];

const LIB = 'assets/www.itket.com/data/skin/front/designbook_air_RES/_dbook/js/lib/';
// 헤더의 흰 로고는 main/index 에서만 나온다. 별도 페이지(body-renewal)에서도 배너 위 로고가 보이게 한다. 메인으로 바꾸면 필요 없음
const LOGO = '\n.body-renewal #header:not(.fixed) .top-logo .pc-view img{content:url(https://cdn-pro-web-223-233.cdn-nhncommerce.com/itketwtr0939_godomall_com/data/skin/front/designbook_air_RES/img/banner/fcdb2a27e95cb5a9f7a8bc61af44a58a_24415.png)}\n';
const files = {
  'renewal.css': read('shared/base.css') + css + read('shared/banners.css') + read('shared/floating.css') + LOGO,
  'data.js': js(read('shared/data.js'), '"'),
  'shop.js': read('shared/shop.js'),
  'banners.js': js(read('shared/banners.js'), "'"),
  'floating.js': js(read('shared/floating.js'), "'"),
  'final.js': js(script, "'"),
  'motion.js': read('shared/motion.js'),
  // 운영 스킨의 GSAP 파일. 테스트 스킨에 없을 수 있어 함께 넣는다
  'gsap.min.js': read(LIB + 'gsap.min.js'),
  'ScrollTrigger.min.js': read(LIB + 'ScrollTrigger.min.js'),
};
fs.rmSync(DIR, { recursive: true, force: true });
fs.mkdirSync(DIR, { recursive: true });
for (const f in files) fs.writeFileSync(path.join(DIR, f), files[f]);

// 쓰는 이미지만 복사: 상품은 데이터에 있는 것, 누끼는 배너에 이름이 있는 것
const all = Object.values(files).join('\n') + body;
const copy = (dir, test) => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).forEach((e) => {
  if (!e.isFile() || !test(e.name)) return;
  fs.mkdirSync(path.join(DIR, dir), { recursive: true });
  fs.copyFileSync(path.join(ROOT, dir, e.name), path.join(DIR, dir, e.name));
  used.add(e.name);
});
copy('assets/final', () => true);
copy('assets/products', (n) => all.includes(`products/${n}`));
copy('assets/products/cut', (n) => new RegExp(`\\b${n.replace(/\.png$/, '')}\\b`).test(files['banners.js']));

const v = new Date().toISOString().replace(/\D/g, '').slice(2, 12);
const html = live(body).replace(/<script defer src="[^"]*?([\w.]+\.js)"><\/script>/g, `<script defer src="${REL}$1?v=${v}"></script>`).replace(/(src|href)="assets\//g, `$1="${REL}assets/`).replace(/<script src="shared\/(banners|floating)\.js"><\/script>/g, `<script src="${REL}$1.js?v=${v}"></script>`);
if (/"shared\/|"assets\//.test(html)) throw new Error('바꾸지 못한 경로가 남음');
fs.writeFileSync(path.join(out, 'main/renewal.html'), `{*** 메인 리뉴얼 시안 (확인용) | main/html.php?htmid=main/renewal.html ***}
{* its-mkt/itket-renewal 의 _tools/build-skin.js 가 만든 파일. 직접 고치지 않는다. 상품·프로모션·구축사례·견적 현황은 운영 목록을 읽는다 *}
{ # header }
<meta name="robots" content="noindex, nofollow">
<link type="text/css" rel="stylesheet" href="../_dbook/css/main.css" />
<link type="text/css" rel="stylesheet" href="${REL}renewal.css?v=${v}" />
<script>window.ITK_SKIN = true; window.ITK_BASE = '${SKIN}';</script>
<div id="itk" class="itk-final">${html}</div>
<script src="${REL}data.js?v=${v}"></script>
<script src="${REL}shop.js?v=${v}"></script>
<script src="${REL}final.js?v=${v}"></script>
{ # footer }
`);
console.log('만듦: main/renewal.html, _dbook/renewal/ (이미지 ' + used.size + '개)');
