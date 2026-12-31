// 로컬 미리보기 서버: node _tools/serve.js [--open] → http://localhost:7000/
// 파일을 캐시 없이 그대로 주고, 견적 목록·분류별 상품 목록·진행 중 이벤트 목록·구축사례와 이벤트 글만 운영 사이트에서 읽어 전한다 (브라우저는 다른 도메인을 직접 못 읽는다)
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = +process.env.PORT || 7000, ROOT = path.resolve(__dirname, '..');
const LIST = '/dbk/dbk_estimate_list.php', LIVE = 'https://www.itket.com';
const TYPES = {html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', svg: 'image/svg+xml',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', ico: 'image/x-icon', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', md: 'text/plain; charset=utf-8', txt: 'text/plain; charset=utf-8'};

function send(res, code, type, body) { res.writeHead(code, {'Content-Type': type, 'Cache-Control': 'no-store'}); res.end(body); }

http.createServer(async function (req, res) {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, TYPES.txt, '읽기만 됩니다');
    const url = new URL(req.url, 'http://localhost'), name = decodeURIComponent(url.pathname);
    if (name === LIST) { // 로그인 정보는 보내지 않는다. 쓰는 값만 골라 넘긴다
      const size = url.searchParams.get('pageNum') === '500' ? 500 : 200;
      const r = await fetch(LIVE + LIST + '?page=1&ptype=e&pageNum=' + size, {signal: AbortSignal.timeout(20000)});
      return send(res, r.status, TYPES.html, await r.text());
    }
    const cate = url.searchParams.get('cateCd') || '', bd = url.searchParams.get('bdId') || '', sno = url.searchParams.get('sno') || '';
    const pass = name === '/goods/goods_list.php' && /^\d{3,12}$/.test(cate) ? '?cateCd=' + cate
      : name === '/board/list.php' && bd === 'event' ? '?bdId=event&period=current'
      : name === '/board/view.php' && /^(event|Constructioncase)$/.test(bd) && /^\d{1,8}$/.test(sno) ? '?bdId=' + bd + '&sno=' + sno : '';
    if (pass) {
      const r = await fetch(LIVE + name + pass, {signal: AbortSignal.timeout(20000)});
      return send(res, r.status, TYPES.html, await r.text());
    }
    let file = path.join(ROOT, name);
    const rel = path.relative(ROOT, file);
    if (rel.startsWith('..') || rel.split(path.sep).some(function (p) { return p[0] === '.'; })) return send(res, 404, TYPES.txt, '없는 파일');
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      if (!name.endsWith('/')) { res.writeHead(302, {Location: url.pathname + '/' + url.search}); return res.end(); }
      file = path.join(file, 'index.html');
    }
    if (!fs.existsSync(file)) return send(res, 404, TYPES.txt, '없는 파일');
    send(res, 200, TYPES[path.extname(file).slice(1).toLowerCase()] || 'application/octet-stream', fs.readFileSync(file));
  } catch (e) { send(res, 502, TYPES.txt, String(e.message)); }
}).on('error', function (e) {
  console.error(e.code === 'EADDRINUSE' ? PORT + ' 포트에 이미 서버가 떠 있습니다' : e.message); process.exit(1);
}).listen(PORT, function () {
  console.log('http://localhost:' + PORT + '/');
  if (process.argv.includes('--open')) require('child_process').exec('start http://localhost:' + PORT + '/index.html');
});
