// 시안 2 상품 줄 전용 수집 → shared/shelf.js (분류마다 최대 12개). 공용 shared/data.js 는 건드리지 않는다.
// 사용: node _tools/shelf-data.js   (운영 사이트를 읽기만 함)
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://www.itket.com';
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131 Safari/537.36' };
const text = (s) => (s || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&reg;/g, '®').replace(/[ \t]+/g, ' ').trim();
const get = async (u) => { const r = await fetch(u, { headers: UA }); if (!r.ok) throw new Error(r.status + ' ' + u); return r; };

const GROUPS = [
  ['ws', '워크스테이션', '018002'],
  ['server', '서버', '021001'],
  ['mws', '모바일 워크스테이션', '018003'],
  ['pc', '데스크탑·노트북', '019014'],
];

async function main() {
  const shelf = {};
  for (const [key, label, cate] of GROUPS) {
    const html = await (await get(`${SITE}/goods/goods_list.php?cateCd=${cate}`)).text();
    const list = [];
    const seen = new Set();
    for (const item of html.split('<div class="item_cont">').slice(1)) {
      if (list.length >= 12) break;
      const no = (item.match(/goods_view\.php\?goodsNo=(\d+)/) || [])[1];
      const img = (item.match(/<img\s+src="([^"]+)"/) || [])[1];
      const name = text((item.match(/class="item_name"[^>]*>([\s\S]*?)<\/strong>/) || [])[1]);
      if (!no || !img || !name || seen.has(no)) continue;
      const spec = text((item.match(/<div class="pc">([\s\S]*?)<\/div>/) || [])[1]).split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 5);
      const price = text((item.match(/class="item_price">([\s\S]*?)<\/strong>/) || [])[1]) || '견적요청';
      let file;
      try {
        const u = new URL(img, SITE);
        file = `assets/products/${no}${(path.extname(u.pathname) || '.jpg').toLowerCase()}`;
        if (!fs.existsSync(path.join(ROOT, file))) fs.writeFileSync(path.join(ROOT, file), Buffer.from(await (await get(u.href)).arrayBuffer()));
      } catch (e) { console.log('이미지 실패', no, e.message); continue; }
      seen.add(no);
      list.push({ no, group: key, groupLabel: label, name, spec, price, img: file, url: `${SITE}/goods/goods_view.php?goodsNo=${no}` });
    }
    shelf[key] = { more: `${SITE}/goods/goods_list.php?cateCd=${cate}`, items: list };
    console.log(label, list.length);
  }
  fs.writeFileSync(path.join(ROOT, 'shared', 'shelf.js'), 'window.ITK_SHELF = ' + JSON.stringify(shelf, null, 1) + ';\n');
}
main().catch((e) => { console.error(e); process.exit(1); });
