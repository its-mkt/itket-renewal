// itket.com 메인 페이지 정적 클론 빌드
// 사용: node _tools/build.js            (_source/index.html → original.html + assets/)
//       node _tools/build.js --fetch    (운영 메인을 새로 받아 _source/index.html 갱신 후 빌드)
// - 이미지·CSS·JS 는 assets/<호스트>/<원래 경로> 로 내려받고 주소를 바꾼다
// - 메뉴·상품 링크는 운영 사이트(https://www.itket.com) 절대 주소로 바꾼다
// - 분석·광고·방문 집계 스크립트는 뺀다 (클론 방문이 운영 통계에 잡히지 않게)
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://www.itket.com/';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36';
// 내려받을 호스트 (그 밖의 외부 주소는 그대로 둔다)
const LOCAL_HOSTS = ['www.itket.com', 'itket.com', 'itketweb.hgodo.com'];
const isLocalHost = (h) => LOCAL_HOSTS.includes(h) || /\.cdn-nhncommerce\.com$/.test(h) && !/^godomall-storage\./.test(h);

// 지울 <script> 블록: 내용(또는 src)에 아래 문자열이 있으면 블록째 삭제
const STRIP_SCRIPT = [
  'wcslog.js', 'wcs_add', 'naver-common-inflow-script', 'godomall-sdk', 'visitor_context_ps.php',
  'gd_visit.js', 'googletagmanager.com', "gtag('config'", 'oaiq', 'itk_inflow', 'visitor.6developer.com',
];

async function get(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA, Referer: SITE } });
  if (!res.ok) throw new Error(res.status + ' ' + url);
  return Buffer.from(await res.arrayBuffer());
}

function localPath(u) {
  // URL → assets/<host>/<path> (쿼리 제거)
  let p = decodeURIComponent(u.pathname);
  if (p.endsWith('/')) p += 'index.html';
  const host = u.hostname === 'itket.com' ? 'www.itket.com' : u.hostname;
  return path.posix.join('assets', host, p);
}

const queue = new Map(); // absUrl(쿼리 제외) → localPath
const failed = [];

function resolveAsset(raw, base) {
  if (!raw || /^(data:|#|javascript:|mailto:|tel:|about:)/i.test(raw.trim())) return null;
  let u;
  try { u = new URL(raw.trim().replace(/&amp;/g, '&'), base); } catch { return null; }
  if (!/^https?:$/.test(u.protocol) || !isLocalHost(u.hostname)) return null;
  if (/\.php$/i.test(u.pathname)) return null; // 서버 처리 주소는 받지 않음
  const lp = localPath(u);
  queue.set(u.origin + u.pathname, lp);
  return lp;
}

const rel = (fromFile, toFile) => {
  const r = path.posix.relative(path.posix.dirname(fromFile), toFile);
  return r.startsWith('.') ? r : './' + r;
};

function rewriteCss(css, cssUrl, cssLocal) {
  return css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, raw) => {
    const lp = resolveAsset(raw, cssUrl);
    return lp ? `url(${q}${rel(cssLocal, lp)}${q})` : m;
  }).replace(/@import\s+(['"])([^'"]+)\1/g, (m, q, raw) => {
    const lp = resolveAsset(raw, cssUrl);
    return lp ? `@import ${q}${rel(cssLocal, lp)}${q}` : m;
  });
}

// 스크립트 안의 '/data/…이미지' 문자열 → 'assets/www.itket.com/data/…' (페이지 기준 상대경로)
function rewriteRootStrings(code) {
  return code.replace(/(['"])(\/data\/[^'"\s]+\.(?:png|jpe?g|gif|svg|webp|ico))\1/gi, (m, q, p) => {
    const lp = resolveAsset(p, SITE);
    return lp ? q + lp + q : m;
  });
}

// 상담 채팅(channel.io)은 실제 상담원에게 연결되므로 끊고, 오른쪽 아래 버튼 모양만 남긴다
const CHANNEL_STUB = `<script>
/* 클론: 상담 채팅(channel.io) 연결 제거, 버튼 모양만 표시 */
document.addEventListener('DOMContentLoaded', function () {
  var b = document.createElement('button');
  b.id = 'cusChannel'; b.type = 'button'; b.title = '상담 채팅 (클론에서는 동작하지 않음)';
  b.appendChild(document.createElement('span'));
  document.body.appendChild(b);
});
</script>`;

function stripScripts(html) {
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (block) => {
    if (STRIP_SCRIPT.some((k) => block.includes(k))) return '';
    if (block.includes("ChannelIO('boot'")) return CHANNEL_STUB;
    return block;
  });
}

// 메인 구축사례(case_main.js)는 게시판 목록을 fetch 로 불러온다.
// 목록 페이지를 board/ 에 미리 받아 두고, fetch 를 가로채 로컬 파일을 돌려준다.
const CASE_BOARD = 'Constructioncase';
async function buildBoardCache() {
  const base = '/board/list.php?bdId=' + CASE_BOARD;
  const first = (await get(new URL(base, SITE).href)).toString('utf8');
  const cats = [...(first.match(/<select[^>]*name="category"[^>]*>([\s\S]*?)<\/select>/) || ['', ''])[1]
    .matchAll(/<option value="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&'));
  const urls = [base, ...cats.map((c) => base + '&category=' + encodeURIComponent(c))];
  const map = {};
  fs.mkdirSync(path.join(ROOT, 'board'), { recursive: true });
  for (let i = 0; i < urls.length; i++) {
    let html = i === 0 ? first : (await get(new URL(urls[i], SITE).href)).toString('utf8');
    html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    // 카드 이미지는 받아서 __LOCAL__/assets/… (불러올 때 클론 주소로 바뀜)
    html = html.replace(/(<img\b[^>]*?\ssrc=)(["'])([^"']*)\2/gi, (m, pre, q, raw) => {
      const lp = resolveAsset(raw, SITE);
      return lp ? `${pre}${q}__LOCAL__/${lp}${q}` : m;
    });
    const file = `board/case-list-${i}.html`;
    fs.writeFileSync(path.join(ROOT, file), html);
    map[urls[i]] = file;
  }
  return map;
}

function caseShim(map) {
  return `<script>
/* 클론: 구축사례 목록 fetch → 미리 받아 둔 board/*.html, 사이트 루트 링크(/board/view.php 등) → 운영 사이트 */
(function () {
  var map = ${JSON.stringify(map)};
  var root = new URL('.', location.href).href.replace(/\\/$/, '');
  var origFetch = window.fetch;
  if (origFetch) window.fetch = function (u, o) {
    if (typeof u === 'string' && map[u]) {
      return origFetch(map[u]).then(function (r) { return r.text(); }).then(function (t) {
        return new Response(t.split('__LOCAL__').join(root), { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      });
    }
    return origFetch.apply(this, arguments);
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="/"]:not([href^="//"])');
    if (a) a.setAttribute('href', '${SITE.replace(/\/$/, '')}' + a.getAttribute('href'));
  }, true);
})();
</script>`;
}

function rewriteHtml(html) {
  html = stripScripts(html);
  // 자원 주소: src, link href, data-src, srcset, 인라인 url()
  html = html.replace(/(<(?:img|script|source|input|iframe|video|audio|embed)\b[^>]*?\s(?:src|data-src|data-original|data-lazy)=)(["'])([^"']*)\2/gi, (m, pre, q, raw) => {
    const lp = resolveAsset(raw, SITE);
    return lp ? `${pre}${q}${lp}${q}` : m;
  });
  html = html.replace(/(<link\b[^>]*?\shref=)(["'])([^"']*)\2/gi, (m, pre, q, raw) => {
    if (/rel=["']?canonical/i.test(m) || /itemprop=/i.test(m)) return m;
    const lp = resolveAsset(raw, SITE);
    return lp ? `${pre}${q}${lp}${q}` : m;
  });
  html = html.replace(/\ssrcset=(["'])([^"']*)\1/gi, (m, q, val) => ' srcset=' + q + val.split(',').map((part) => {
    const [u, d] = part.trim().split(/\s+/);
    const lp = resolveAsset(u, SITE);
    return (lp || u) + (d ? ' ' + d : '');
  }).join(', ') + q);
  html = html.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, raw) => {
    const lp = resolveAsset(raw, SITE);
    return lp ? `url(${q}${lp}${q})` : m;
  });
  // 이동 링크·폼: 운영 사이트 절대 주소로
  html = html.replace(/(<(?:a|area|form)\b[^>]*?\s(?:href|action)=)(["'])([^"']*)\2/gi, (m, pre, q, raw) => {
    const v = raw.trim();
    if (!v || /^(#|javascript:|mailto:|tel:|https?:|\/\/)/i.test(v)) return m;
    try { return `${pre}${q}${new URL(v.replace(/&amp;/g, '&'), SITE).href.replace(/&/g, '&amp;')}${q}`; } catch { return m; }
  });
  html = rewriteRootStrings(html);
  html = html.replace(/[ \t]*<!-- Google tag \(gtag\.js\) -->\r?\n/, '');
  // 검색엔진 수집 막기 (운영 사이트와 중복 방지)
  html = html.replace(/<head>/i, '<head>\n<meta name="robots" content="noindex, nofollow">');
  return html;
}

async function main() {
  const src = path.join(ROOT, '_source', 'index.html');
  if (process.argv.includes('--fetch')) {
    fs.writeFileSync(src, await get(SITE));
    console.log('운영 메인 받음 → _source/index.html');
  }
  let out = rewriteHtml(fs.readFileSync(src, 'utf8'));
  const boardMap = await buildBoardCache();
  out = out.replace(/<\/head>/i, caseShim(boardMap) + '\n</head>');
  // 시안 전환 버튼
  out = out.replace(/<\/body>/i, '<script src="shared/shop.js"></script>\n</body>');
  fs.writeFileSync(path.join(ROOT, 'original.html'), out);

  // 자원 내려받기 (CSS 안의 url() 은 받으면서 큐에 추가)
  const done = new Set();
  let n = 0;
  while (done.size < queue.size) {
    for (const [abs, lp] of [...queue]) {
      if (done.has(abs)) continue;
      done.add(abs);
      const dest = path.join(ROOT, lp);
      try {
        let buf = await get(abs);
        if (/\.css$/i.test(abs)) buf = Buffer.from(rewriteCss(buf.toString('utf8'), abs, lp));
        if (/\.js$/i.test(abs)) buf = Buffer.from(rewriteRootStrings(buf.toString('utf8')));
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, buf);
        n++;
      } catch (e) {
        failed.push(e.message);
      }
    }
  }
  console.log(`original.html 작성, 자원 ${n}개 받음, 실패 ${failed.length}개`);
  if (failed.length) {
    fs.writeFileSync(path.join(ROOT, '_tools', 'failed.txt'), failed.join('\n') + '\n');
    console.log(failed.join('\n'));
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
