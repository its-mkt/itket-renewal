// 배너 9번(사진 + 이름표)의 사진 만들기: 운영 메인의 제품 사진을 오른쪽에 두고, 문구가 오는 왼쪽은 같은 사진을 뒤집어 흐린 것으로 잇는다 (2000x950, assets/final/tag-*.jpg)
// 사용: 로컬 서버(7000)를 켜고 Playwright 의 browser_run_code_unsafe 에 이 파일을 넣어 돌린다. 이름표 자리(%)는 shared/banners.js 의 .b10 에 있다
async (page) => {
  const ROOT = 'C:/0.Project/itket-renewal/';
  await page.goto('http://localhost:7000/README.md');
  const out = [];
  const make = async (name, arg) => {
    const [d] = await Promise.all([page.waitForEvent('download'), page.evaluate(async ({ name, arg }) => {
      const W = 2000, H = 950, S = '/assets/cdn-pro-web-223-233.cdn-nhncommerce.com/itketwtr0939_godomall_com/data/skin/front/designbook_air_RES/img/banner/slider_4269136848/', CUT = '/assets/products/cut/';
      const load = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error(u)); i.src = u; });
      // 제품 컷 테두리에 남은 흰 바탕을 걷어 낸다 (어두운 제품용). 흰색이 섞인 만큼 투명하게 바꾸고, foot 이면 밑에 붙은 회색 그림자도 투명한 그림자로 바꾼다
      const clean = (im, foot) => {
        const w = im.width, h = im.height, t = document.createElement('canvas'); t.width = w; t.height = h; const q = t.getContext('2d'); q.drawImage(im, 0, 0);
        const px = q.getImageData(0, 0, w, h), d = px.data, solid = (i) => d[i * 4 + 3] === 255, lum = (i) => (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3;
        const thin = (i, dark) => { const a = Math.max(0, Math.min(1, (244 - lum(i)) / (244 - dark))); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = dark; d[i * 4 + 3] = Math.min(254, Math.round(a * 255)); };
        if (foot) for (let X = 0; X < w; X++) { let y = h - 1; while (y > 0 && !solid(y * w + X)) y--; for (let n = 0; n < 16 && y > h * .5 && (!solid(y * w + X) || lum(y * w + X) > 66); n++, y--) if (solid(y * w + X)) thin(y * w + X, 0); }
        for (let n = 0; n < 4; n++) { // 바깥에서 안쪽으로 한 겹씩
          const hit = [];
          for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) {
            const i = y * w + X; if (!solid(i)) continue;
            let edge = X === 0 || y === 0 || X === w - 1 || y === h - 1, min = 255;
            for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const u = X + a, v = y + b; if (u < 0 || v < 0 || u >= w || v >= h) continue; const j = v * w + u; if (solid(j)) min = Math.min(min, lum(j)); else if (Math.abs(a) + Math.abs(b) === 1) edge = true; }
            if (edge && (lum(i) > 150 || (n < 2 && lum(i) > min + 25 && lum(i) > 80))) hit.push([i, Math.min(min, 90)]);
          }
          if (!hit.length) break; hit.forEach(([i, m]) => thin(i, m));
        }
        // 테두리 3px 안에 남은 밝은 선은 제품 색으로 누른다
        const rim = [];
        for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) { const i = y * w + X; if (!solid(i) || lum(i) <= 95) continue; let near = false; for (let b = -3; b <= 3 && !near; b++) for (let a = -3; a <= 3; a++) { const u = X + a, v = y + b; if (u < 0 || v < 0 || u >= w || v >= h || d[(v * w + u) * 4 + 3] < 128) { near = true; break; } } if (near) rim.push(i); }
        rim.forEach((i) => { const r = 95 / lum(i); for (let e = 0; e < 3; e++) d[i * 4 + e] *= r; });
        q.putImageData(px, 0, 0); return t;
      };
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
      if (arg.src) {
        const im = await load(arg.src[0] === '/' ? arg.src : S + arg.src), w = im.width * H / im.height, L = arg.left, cut = arg.cut || 0; // cut: 사진 왼쪽에서 버리는 폭
        // 왼쪽: 사진의 왼쪽 끝을 축으로 뒤집은 것 (맞닿는 곳이 이어진다)
        const scene = (g) => { g.save(); g.translate(L, 0); g.scale(-1, 1); g.drawImage(im, -cut, 0, w, H); g.restore(); g.save(); g.beginPath(); g.rect(L, 0, W, H); g.clip(); g.drawImage(im, L - cut, 0, w, H); g.restore(); };
        x.filter = 'blur(38px)'; x.save(); x.translate(-60, -40); x.scale(1.06, 1.085); scene(x); x.restore(); x.filter = 'none';
        // 또렷한 사진은 왼쪽 끝에서 서서히 나타난다
        const t = document.createElement('canvas'); t.width = W; t.height = H; const g = t.getContext('2d'); g.imageSmoothingQuality = 'high'; scene(g);
        const m = g.createLinearGradient(L, 0, L + 170, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, '#000');
        g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, W, H); x.drawImage(t, 0, 0);
      } else if (arg.rack) {
        // 서버실 안, 윤이 나는 바닥 위에 랙서버 2대(이중화)를 쌓고 그 위에 방화벽을 올린다.
        // 상품 원본 사진을 윤곽대로 오리고, 크기는 실제 비율(서버 폭 435mm : 방화벽 216mm)에 맞춘다
        const F = 592, bg = await load('/assets/final/biz-server.jpg'), sv = await load('/assets/products/' + arg.rack + '.jpg'), fw = await load('/assets/products/forti.jpg');
        const layer = () => { const t = document.createElement('canvas'); t.width = W; t.height = H; const q = t.getContext('2d'); q.imageSmoothingQuality = 'high'; return [t, q]; };
        const path = (q, pts) => { q.beginPath(); pts.forEach(([a, b]) => q.lineTo(a, b)); q.closePath(); };
        // 배경: 벽은 흐린 서버실, 바닥은 그것이 비친 모습. 경계는 부드럽게 섞는다
        const [room, r] = layer(), bh = bg.height * 2200 / bg.width;
        r.filter = 'blur(16px) brightness(.72)'; r.drawImage(bg, -100, F - bh * .8, 2200, bh); r.filter = 'none';
        x.fillStyle = '#060c1c'; x.fillRect(0, 0, W, H); x.drawImage(room, 0, 0, W, F, 0, 0, W, F);
        const [flo, q] = layer(); q.filter = 'blur(22px)'; q.translate(0, 2 * F); q.scale(1, -1); q.drawImage(room, 0, 0, W, F, 0, 0, W, F); q.setTransform(1, 0, 0, 1, 0, 0); q.filter = 'none';
        let g = q.createLinearGradient(0, F, 0, H); g.addColorStop(0, 'rgba(6,12,28,.45)'); g.addColorStop(1, 'rgba(6,12,28,.9)'); q.fillStyle = g; q.fillRect(0, 0, W, H);
        g = q.createLinearGradient(0, F - 26, 0, F + 26); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); q.globalCompositeOperation = 'destination-in'; q.fillStyle = g; q.fillRect(0, 0, W, H); x.drawImage(flo, 0, 0);
        g = x.createRadialGradient(1400, 380, 40, 1400, 380, 760); g.addColorStop(0, 'rgba(114,163,255,.3)'); g.addColorStop(1, 'rgba(114,163,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        // 장비: 따로 그려 한꺼번에 조명색을 입힌다
        const [gear, p] = layer(), L = 900, low = 700, up = low - 87; // low·up: 두 서버의 바닥 선
        const shade = (cx, y, rx, ry, a, b) => { p.save(); p.globalCompositeOperation = 'source-atop'; p.filter = 'blur(' + b + 'px)'; p.fillStyle = 'rgba(8,14,30,' + a + ')'; p.beginPath(); p.ellipse(cx, y, rx, ry, 0, 0, 7); p.fill(); p.restore(); };
        const server = (y) => { p.save(); p.translate(L, y - 626); path(p, [[30, 540], [79, 539], [82, 541], [161, 465.5], [822, 465.5], [917, 541], [920, 539.5], [970, 541], [969.5, 621], [940, 625.5], [60, 625.5], [31, 621]]); p.clip(); p.drawImage(sv, 0, 0); p.restore(); };
        server(low); shade(L + 500, up + 2, 440, 7, .85, 4); server(up);
        const k = 417 / 846, X = L + 500 - 208, base = up - 100, top = 36, front = 131 * k;
        shade(L + 500, base + 2, 222, 9, .6, 7); shade(L + 500, base, 208, 3, .85, 2);
        // 방화벽: 윗면은 서버와 같은 낮은 각도로 눌러 그린다
        p.save(); p.translate(X, base - front - top); path(p, [[31 * k, 1], [803 * k, 1], [843 * k, top], [843 * k, top + front], [2 * k, top + front], [2 * k, top]]); p.clip();
        p.drawImage(fw, 78, 375, 846, 177, 0, 0, 417, top + .5); p.drawImage(fw, 78, 552, 846, 131, 0, top, 417, front); p.restore();
        // 조명: 서버실의 푸른 빛, 위는 밝고 아래와 왼쪽은 어둡게
        p.globalCompositeOperation = 'source-atop'; p.save(); p.globalCompositeOperation = 'multiply';
        const [lit, l] = layer(); g = l.createLinearGradient(0, base - 110, 0, low); g.addColorStop(0, '#f4f7ff'); g.addColorStop(1, '#bcc8e0'); l.fillStyle = g; l.fillRect(0, 0, W, H);
        g = l.createLinearGradient(L, 0, L + 1000, 0); g.addColorStop(0, 'rgba(8,14,30,.4)'); g.addColorStop(.45, 'rgba(8,14,30,0)'); g.addColorStop(1, 'rgba(8,14,30,.22)'); l.fillStyle = g; l.fillRect(0, 0, W, H);
        l.globalCompositeOperation = 'destination-in'; l.drawImage(gear, 0, 0); p.drawImage(lit, 0, 0); p.restore();
        // 바닥 반사와 그림자
        const [ref, m] = layer(); m.filter = 'blur(5px)'; m.translate(0, 2 * low - 1); m.scale(1, -1); m.drawImage(gear, 0, 0); m.setTransform(1, 0, 0, 1, 0, 0); m.filter = 'none';
        g = m.createLinearGradient(0, low, 0, low + 150); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); m.globalCompositeOperation = 'destination-in'; m.fillStyle = g; m.fillRect(0, 0, W, H); x.drawImage(ref, 0, 0);
        for (const [rx, ry, a, b] of [[520, 30, .55, 22], [462, 7, .9, 5]]) { x.save(); x.filter = 'blur(' + b + 'px)'; x.fillStyle = 'rgba(3,6,16,' + a + ')'; x.beginPath(); x.ellipse(L + 500, low + 1, rx, ry, 0, 0, 7); x.fill(); x.restore(); }
        x.drawImage(gear, 0, 0);
      } else {
        // 제품 컷을 놓은 파란 무대. 색은 docs/hp-brand-color.md 팔레트
        const F = 690; let g = x.createLinearGradient(0, 0, 0, F); g.addColorStop(0, '#0e3191'); g.addColorStop(1, '#024ad8'); x.fillStyle = g; x.fillRect(0, 0, W, F);
        g = x.createRadialGradient(1400, 480, 40, 1400, 480, 820); g.addColorStop(0, 'rgba(201,224,252,.95)'); g.addColorStop(.45, 'rgba(201,224,252,.38)'); g.addColorStop(1, 'rgba(201,224,252,0)'); x.fillStyle = g; x.fillRect(0, 0, W, F);
        g = x.createLinearGradient(0, F, 0, H); g.addColorStop(0, '#0e3191'); g.addColorStop(1, '#0a1d4e'); x.fillStyle = g; x.fillRect(0, F, W, H - F);
        g = x.createRadialGradient(1400, F, 20, 1400, F, 760); g.addColorStop(0, 'rgba(201,224,252,.6)'); g.addColorStop(1, 'rgba(201,224,252,0)'); x.fillStyle = g; x.fillRect(0, F, W, H - F);
        for (const [no, left, base, h, foot] of arg.items) {
          const im = clean(await load(CUT + no + '.png'), foot), w = im.width * h / im.height;
          x.save(); x.filter = 'blur(16px)'; x.fillStyle = 'rgba(10,29,78,.75)'; x.beginPath(); x.ellipse(left + w / 2, base - 24, w * .54, 26, 0, 0, 7); x.fill(); x.restore();
          x.drawImage(im, left, base - h, w, h);
        }
      }
      const a = document.createElement('a'); a.download = name; a.href = c.toDataURL('image/jpeg', .86); a.click();
    }, { name, arg })]);
    await d.saveAs(ROOT + 'assets/final/' + name); out.push(name);
  };
  await make('tag-ai.jpg', { src: '34ba8b6edb202572288b2092339650b6_31385.png', left: 620, cut: 203 }); // 1번 AI 인프라·회사 소개
  await make('tag-ws.jpg', { src: '1dbb8bfa393b7d1f29233fa6268eba2a_96820.png', left: 620 });
  await make('tag-office.jpg', { src: '88b2be1ee95d3a87468d4f833dabda30_88441.png', left: 640, cut: 140 });
  await make('tag-bulk.jpg', { src: '/assets/final/room-class.jpg', left: 620, cut: 217 }); // 2번 대량 구매 (tag-office 는 예전 2번 파트너십)
  await make('tag-server.jpg', { src: 'b78448b67da18864780a16605948bb8b_61690.jpg', left: 440 });
  await make('tag-sol.jpg', { rack: 11265 });
  await make('tag-demo.jpg', { items: [[11282, 1480, 745, 490, true], [11234, 1090, 760, 520], [11012, 880, 800, 170]] });
  return out.join();
}
