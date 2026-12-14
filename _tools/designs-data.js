// 시안 공용 데이터 수집 → shared/data.js, assets/products/*
// 사용: node _tools/designs-data.js   (운영 사이트를 읽기만 함)
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://www.itket.com';
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131 Safari/537.36' };
const text = (s) => (s || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&reg;/g, '®').replace(/[ \t]+/g, ' ').trim();
const get = async (u) => { const r = await fetch(u, { headers: UA }); if (!r.ok) throw new Error(r.status + ' ' + u); return r; };

const GROUPS = [
  ['ai', 'AI Station', '018011', 4],
  ['gpu', 'GPU 서버', '029', 4],
  ['ws', '워크스테이션', '018002', 6],
  ['mws', '모바일 워크스테이션', '018003', 4],
  ['server', '서버', '021001', 4],
  ['pc', '데스크탑·노트북', '019014', 4],
];

async function main() {
  const dir = path.join(ROOT, 'assets', 'products');
  fs.mkdirSync(dir, { recursive: true });
  const products = [];
  const seen = new Set();
  for (const [key, label, cate, max] of GROUPS) {
    const html = await (await get(`${SITE}/goods/goods_list.php?cateCd=${cate}`)).text();
    let n = 0;
    for (const item of html.split('<div class="item_cont">').slice(1)) {
      if (n >= max) break;
      const no = (item.match(/goods_view\.php\?goodsNo=(\d+)/) || [])[1];
      const img = (item.match(/<img\s+src="([^"]+)"/) || [])[1];
      const name = text((item.match(/class="item_name"[^>]*>([\s\S]*?)<\/strong>/) || [])[1]);
      if (!no || !img || !name || seen.has(no)) continue;
      const spec = text((item.match(/<div class="pc">([\s\S]*?)<\/div>/) || [])[1]).split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 5);
      const price = text((item.match(/class="item_price">([\s\S]*?)<\/strong>/) || [])[1]) || '견적요청';
      let file;
      try {
        const u = new URL(img, SITE);
        const buf = Buffer.from(await (await get(u.href)).arrayBuffer());
        file = `assets/products/${no}${(path.extname(u.pathname) || '.jpg').toLowerCase()}`;
        fs.writeFileSync(path.join(ROOT, file), buf);
      } catch (e) { console.log('이미지 실패', no, e.message); continue; }
      seen.add(no); n++;
      products.push({ no, group: key, groupLabel: label, name, spec, price, img: file, url: `${SITE}/goods/goods_view.php?goodsNo=${no}` });
    }
    console.log(label, n);
  }

  // 구축사례: 미리 받아 둔 게시판 목록(board/case-list-0.html)의 카드
  const board = fs.readFileSync(path.join(ROOT, 'board', 'case-list-0.html'), 'utf8');
  const cases = [];
  for (const card of board.split('class="gallery_cont"').slice(1)) {
    if (cases.length >= 8) break;
    const img = (card.match(/<img[^>]*?src="__LOCAL__\/([^"]+)"/) || [])[1];
    const title = text((card.match(/class="board_tit"[\s\S]*?<strong>([\s\S]*?)<\/strong>/) || [])[1]);
    const tag = text((card.match(/class="board_tit"[\s\S]*?<em>([\s\S]*?)<\/em>/) || [])[1]).replace(/[\[\]]/g, '');
    const sno = (card.match(/gd_btn_view\(\s*['"][^'"]*['"]\s*,\s*['"]?(\d+)/) || card.match(/[?&](?:amp;)?sno=(\d+)/) || [])[1];
    const date = (card.match(/20\d\d\.\d\d\.\d\d/) || [])[0] || '';
    if (img && title) cases.push({ title, tag, date, img, url: sno ? `${SITE}/board/view.php?bdId=Constructioncase&sno=${sno}` : `${SITE}/board/list.php?bdId=Constructioncase` });
  }

  // 목록의 잘린 제목 → 글 페이지 <title> 의 전체 제목
  for (const c of cases) {
    if (!/sno=/.test(c.url)) continue;
    const t = text(((await (await get(c.url)).text()).match(/<title>([\s\S]*?)<\/title>/) || [])[1]).split(' | ')[0];
    if (t.length > 10) c.title = t;
  }

  const main = fs.readFileSync(path.join(ROOT, 'original.html'), 'utf8');
  const logos = [...new Set([...main.matchAll(/src="(assets\/itketweb\.hgodo\.com\/[^"]*customers_logo\/[^"]+)"/g)].map((m) => m[1]))];
  const partners = [...new Set([...main.matchAll(/src="(assets\/[^"]*banner\/partners\/[^"]+)"/g)].map((m) => m[1]))];
  const quotes = [];
  for (const m of main.matchAll(/class="board_tit">[\s\S]*?<\/li>/g)) {
    const title = text((m[0].match(/<a [^>]*>([\s\S]*?)<\/a>/) || [])[1]);
    const date = text((m[0].match(/class="board_date">([\s\S]*?)<\/span>/) || [])[1]);
    const state = (m[0].match(/접수완료|견적진행|발송완료/) || [])[0];
    if (title && date && state && quotes.length < 6) quotes.push({ title, date, state });
  }
  const data = { collected: new Date().toISOString().slice(0, 10), products, cases, logos, partners, quotes };
  fs.mkdirSync(path.join(ROOT, 'shared'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'shared', 'data.js'), 'window.ITK = ' + JSON.stringify(data, null, 1) + ';\n');
  console.log(`상품 ${products.length}, 사례 ${cases.length}, 로고 ${logos.length}, 파트너 ${partners.length}, 견적현황 ${quotes.length}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
