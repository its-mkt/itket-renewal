/* 최종 시안의 배너 비교용: 풀스크린 사진(#hero)과 아래 LIST 의 배너를 순서대로 늘어놓고, 아래 줄·키보드·밀기로 넘겨 본다. 주소 끝에 #banner-3 을 붙이면 그 배너로 바로 열린다.
   배너가 정해지면 고른 것만 drafts/final.html 로 옮기고 이 파일과 banners.css 는 지운다 */
document.addEventListener('DOMContentLoaded', function () {
  var hv = document.getElementById('hv'); if (!hv) return;
  // 배너는 9번으로 확정. 배너 고르는 줄은 내 PC(localhost·파일로 열기)에서만 나오고, 테스트 서버·공개 주소에서는 9번만 보인다
  var PICK = 8, local = !window.ITK_SKIN && /^(localhost|127\.0\.0\.1|)$/.test(location.hostname);
  var S = ITKShop.LIVE, track = hv.querySelector('.hvt'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EST = S + '/dbk/dbk_estimate_list.php?page=1&amp;ptype=e', CUT = 'assets/products/cut/', F = 'assets/final/';
  var B = 'assets/cdn-pro-web-223-233.cdn-nhncommerce.com/itketwtr0939_godomall_com/data/skin/front/designbook_air_RES/img/banner/slider_511517418/';
  var IC = '<svg class="ic" viewBox="0 0 8 12" aria-hidden="true"><path d="M1.5 1l5 5-5 5"/></svg>';
  function each(a, f) { return a.map(f).join(''); }
  function item(no) { return ITKShop.product(no) || ITKShop.product(String(no)) || {}; }
  function goods(no) { return S + '/goods/goods_view.php?goodsNo=' + no; }
  function acts(a, b) { return '<div class="acts"><a class="bt ' + (a || 'p') + '" href="' + EST + '">견적 요청하기</a>' + (b ? '<a class="bt" href="' + S + b[0] + '">' + b[1] + '</a>' : '') + '</div>'; }
  // 배너가 보이는 동안 ms 마다 다음으로. 직접 고르면 그 장면부터 다시 ms 를 센다. 링크에 마우스를 올렸거나 키보드 초점이 있을 때만 잠시 멈춘다
  var mouse = matchMedia('(hover:hover) and (pointer:fine) and (min-width:1024px)'); // 호버는 마우스를 쓰는 PC 화면에서만
  function rotate(el, n, ms, set) {
    var at = 0, t = 0, STEP = 250; set(0);
    if (!still) setInterval(function () {
      if (!el.classList.contains('on')) { t = 0; return; }
      if (document.hidden || el.querySelector(mouse.matches ? 'a:hover, :focus-visible' : ':focus-visible')) return;
      if ((t += STEP) >= ms) { t = 0; set(at = (at + 1) % n); }
    }, STEP);
    return function (i) { t = 0; set(at = i); };
  }
  function pressed(box, i) { [].forEach.call(box.children, function (b, k) { b.setAttribute('aria-pressed', k === i); }); }
  function index(box, e) { var b = e.target.closest('button'); return b ? [].indexOf.call(box.children, b) : -1; }

  // 이 순서대로 번호가 붙는다. 순서를 바꾸려면 항목 자리만 옮긴다 (cls 의 숫자는 만든 순서일 뿐 번호와 상관없다)
  var LIST = [
    { name: '화이트 라인업', cls: 'b3', light: true, make: function (el) {
      // [상품, 이름, 놓인 높이(배너 높이의 %, 제품끼리의 크기 비율)]
      var P = [[10896, 'HPE ProLiant ML30', 35], [11234, 'HP Z8 Fury', 42], [11012, 'HP ZGX Nano', 17], [10905, 'HP ZBook Fury', 32], [11297, 'HP Omnidesk Mini', 22], [11177, 'HPE MicroServer', 23], [11282, 'HP ZGX Fury', 40]];
      el.innerHTML = '<div class="in"><h2>서버부터 노트북까지,<br><em>한 곳에서</em> 맞춤 견적</h2>' + acts('p', ['/ws/ws_intro.php', '제품 살펴보기']) +
        '<div class="line">' + each(P, function (p, i) { return '<a href="' + goods(p[0]) + '" style="--i:' + i + '"><img src="' + CUT + p[0] + '.png" alt="" style="--p:' + p[2] / 100 + '"><span>' + p[1] + '</span></a>'; }) + '</div></div>';
    } },
    { name: '사선 컷', cls: 'b5', light: true, make: function (el) {
      el.innerHTML = '<div class="cut"><div><img src="' + F + 'biz-ws.jpg" alt=""></div><div><p><strong>750+</strong>함께하는 고객사</p></div><div><img src="' + F + 'biz-sol.jpg" alt=""></div><div><img src="' + F + 'biz-gpu.jpg" alt=""></div></div>' +
        '<div class="in"><h2>구성 상담부터<br>설치·유지보수까지<br><em>한 팀으로</em></h2><p class="tx">장비가 아니라 업무 환경을 만듭니다. <br>2000년부터 이어 온 HP 공식 파트너, 아이티켓.</p>' + acts('p', ['/company/ceo.php', '회사 알아보기']) + '</div>';
    } },
    { name: '우리 회사 공간', cls: 'b8', light: true, make: function (el) {
      // [공간, 사진, 제목, 설명, 사진 속 이름표 [이름, 링크, 점의 가로 %, 세로 %]]
      var L = '/goods/goods_list.php?cateCd=';
      var P = [
        ['작업실', 'studio', '설계와 영상,<br>막힘없는 작업실', '무거운 렌더링도 여유 있게 돌아가도록 <br>업무에 맞춰 구성해 드립니다.', [['워크스테이션', L + '018002', 36, 64], ['전문가용 모니터', L + '018010', 64, 52]]],
        ['사무실', 'office', '매일 쓰는 자리,<br>편안한 사무실', '노트북과 모니터까지 한 번에. <br>자리 수에 맞춰 견적을 드립니다.', [['비즈니스 노트북', L + '019014', 38, 80], ['모니터', L + '019015', 72, 46]]],
        ['회의실', 'meeting', '멀리 있어도<br>또렷한 회의실', '화상회의에 필요한 모니터와 PC를 <br>회의실 크기에 맞춰 제안합니다.', [['화상회의용 모니터', L + '019015', 50, 41]]],
        ['교육장', 'class', '여러 대도 한 번에,<br>준비된 교육장', 'PC와 모니터를 필요한 대수만큼 <br>같은 사양으로 맞춰 드립니다.', [['데스크탑', L + '019013', 27, 50], ['모니터', L + '019015', 63, 39.5]]],
        ['서버실', 'server', '멈추지 않는 업무,<br>든든한 서버실', '서버 도입과 구축, 유지보수까지 <br>전문 기술팀이 함께합니다.', [['서버', L + '021001', 27, 66], ['유지보수·기술 지원', '/maint/maint_intro.php', 73, 68]]]
      ];
      el.innerHTML = '<div class="rm">' + each(P, function (p) {
        return '<div class="sc"><div class="im"><img src="' + F + 'room-' + p[1] + '.jpg" alt="">' + each(p[4], function (t) { return '<a href="' + S + t[1] + '" style="left:' + t[2] + '%;top:' + t[3] + '%"><span>' + t[0] + IC + '</span></a>'; }) + '</div></div>';
      }) + '</div><div class="in"><div class="cps">' + each(P, function (p) { return '<div class="cp"><h2>' + p[2] + '</h2><p class="tx">' + p[3] + '</p></div>'; }) + '</div>' + acts('p', ['/ws/ws_intro.php', '제품 살펴보기']) +
        '<div class="pk" role="group" aria-label="공간 고르기">' + each(P, function (p) { return '<button type="button"><img src="' + F + 'room-' + p[1] + '.jpg" alt="">' + p[0] + '</button>'; }) + '</div></div>';
      var sc = el.querySelectorAll('.sc'), cp = el.querySelectorAll('.cp'), pk = el.querySelector('.pk');
      var pick = rotate(el, P.length, 4000, function (i) {
        [sc, cp].forEach(function (g) { [].forEach.call(g, function (x, k) { x.classList.toggle('cur', k === i); }); });
        pressed(pk, i);
      });
      pk.onclick = function (e) { var i = index(pk, e); if (i >= 0) pick(i); };
    } },
    { name: '펼침 패널', cls: 'b4', make: function (el) {
      var P = [
        ['AX 맞춤 견적', '/ws/ws_intro.php', B + 'e79e8e575dddcdc560e82232be7b872e_83053.jpg', '서버·워크스테이션<br>AX 맞춤 견적 컨설팅', '업무 환경에 맞는 최적의 구성을 제안합니다.', '제품 살펴보기'],
        ['기업 대량 구매', '/board/list.php?bdId=Constructioncase', F + 'tag-bulk.jpg', '기업 대량 구매,<br>견적부터 납품까지 한 번에', '회사에 필요한 대수와 예산에 맞춰 구성을 제안합니다.', '납품 사례 보기'],
        ['IT 컨설팅/유지보수', '/maint/maint_intro.php', B + 'c8dc3b68b8a08f03c9115d2402e17eac_76788.jpg', 'IT 인프라 컨설팅<br>유지보수·기술 지원', '기업 규모와 성장 단계에 맞는 인프라를 제안합니다.', '유지보수 안내'],
        ['IT 솔루션', '/sol/sol_intro.php', B + '45a463188fe65476c4775acc48843075_87372.jpg', '안정성과 보안을 갖춘<br>기업용 IT 솔루션', '화상회의·이중화·방화벽까지 구축합니다.', '솔루션 살펴보기'],
        ['데모 장비 지원', '/demo/demo_intro.php', F + 'hero-demo.jpg', 'HP AI 워크스테이션<br>데모 장비 지원', '도입 전 실사용 테스트로 성능을 검증하세요.', '데모 신청 안내']
      ];
      el.innerHTML = each(P, function (p) {
        return '<div class="pn"><img src="' + p[2] + '" alt=""><button type="button" class="tb">' + p[0] + '</button><div class="bd"><h2>' + p[3] + '</h2><p class="tx">' + p[4] + '</p>' + acts('p', [p[1], p[5]]) + '</div></div>';
      });
      var pn = el.children, pick = rotate(el, P.length, 5000, function (i) {
        [].forEach.call(pn, function (x, k) { x.classList.toggle('cur', k === i); x.querySelector('.tb').tabIndex = k === i ? -1 : 0; });
      });
      el.onclick = function (e) { var x = e.target.closest('.pn'); if (x && !x.classList.contains('cur')) pick([].indexOf.call(pn, x)); };
    } },
    { name: '사진 + 제품 카드', cls: 'b9', make: function (el) {
      // 사진·문구·버튼은 풀스크린 사진(#hero)의 7장을 그대로 옮겨 쓴다. 순서대로 [카드에 넣을 상품, 카드 둘째 줄]
      var P = [[11282, 'AI 장비 도입'], [11234, '서버·PC 구성'], [11297, '여러 대 한 번에'], [10896, '점검·기술 지원'], [11265, '이중화·방화벽'], [11012, '도입 전 테스트'], [10968, 'ESG 최고 등급']];
      var tabs = document.getElementById('htabs').children;
      el.innerHTML = '<div class="sl">' + document.getElementById('slides').innerHTML + '</div><div class="wr bot"><div class="pk" role="group" aria-label="안내 고르기">' + each(P, function (p, i) { return '<button type="button"><img src="' + CUT + p[0] + '.png" alt=""><span><b>' + tabs[i].textContent + '</b>' + p[1] + '</span></button>'; }) + '</div></div>';
      var sl = el.querySelector('.sl').children, pk = el.querySelector('.pk');
      function load(i) { var im = sl[i % P.length].querySelector('img[data-src]'); if (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); } }
      var pick = rotate(el, P.length, 5000, function (i) { load(i); load(i + 1); [].forEach.call(sl, function (s, k) { s.classList.toggle('on', k === i); }); pressed(pk, i); });
      pk.onclick = function (e) { var i = index(pk, e); if (i >= 0) pick(i); };
    } },
    { name: '풀스크린 사진', hero: true, el: document.getElementById('hero') },
    { name: '블루 스테이지', cls: 'b2', make: function (el) {
      var P = [
        [11012, 'ZGX Nano', 'HP ZGX Nano G1n AI Station', 'AI 슈퍼컴퓨터,<br>나노로 진화하다', '책상 위에 올려 두고 쓰는 AI 개발 장비.<br>구성부터 견적까지 함께 맞춰 드립니다.', 'AI Station'],
        [11234, 'Z8 Fury', 'HP Z8 Fury G6i 워크스테이션', '무거운 설계와 렌더링,<br>Z8 Fury로', '3D 설계와 영상 작업에 맞춘 상위 워크스테이션.<br>CPU·메모리·그래픽을 업무에 맞게 구성합니다.', '워크스테이션'],
        [10905, 'ZBook', 'HP ZBook Fury G1i 18', '들고 다니는<br>전문가용 워크스테이션', '사무실 밖에서도 이어지는 전문가 작업.<br>18인치 모바일 워크스테이션입니다.', '모바일 워크스테이션']
      ];
      el.innerHTML = '<div class="big" aria-hidden="true"></div><div class="in">' + each(P, function (p) {
        return '<div class="one"><div class="cp"><span class="kd">' + p[2] + '</span><h2>' + p[3] + '</h2><p class="tx">' + p[4].replace('<br>', ' <br>') + '</p><div class="acts"><a class="bt w ar2" href="' + EST + '">견적 요청하기' + IC + '</a><a class="ln ar2" href="' + goods(p[0]) + '">제품 보기' + IC + '</a></div></div><div class="ph"><img src="' + CUT + p[0] + '.png" alt=""></div></div>';
      }) + '<div class="pk" role="group" aria-label="제품 고르기">' + each(P, function (p) { return '<button type="button"><img src="' + CUT + p[0] + '.png" alt=""><span><b>' + p[1] + '</b>' + p[5] + '</span></button>'; }) + '</div></div>';
      var ones = el.querySelectorAll('.one'), pk = el.querySelector('.pk'), big = el.querySelector('.big');
      var pick = rotate(el, P.length, 6000, function (i) { [].forEach.call(ones, function (o, k) { o.classList.toggle('cur', k === i); }); big.textContent = P[i][1]; pressed(pk, i); });
      pk.onclick = function (e) { var i = index(pk, e); if (i >= 0) pick(i); };
    } },
    { name: '벤토 보드', cls: 'b7', light: true, make: function (el) {
      el.innerHTML = '<div class="in"><div class="t m" style="--i:0"><img src="' + B + 'e79e8e575dddcdc560e82232be7b872e_83053.jpg" alt=""><h2>필요한 IT 장비,<br>맞춤 견적으로 시작하세요</h2><p class="tx">전문 기술팀이 업무 환경에 맞는 구성을 제안합니다.</p>' + acts('p', ['/ws/ws_intro.php', '제품 살펴보기']) + '</div>' +
        '<div class="t n" style="--i:1"><strong>함께하는 고객사</strong><b>750<i>개사+</i></b></div>' +
        '<a class="t g" style="--i:2" href="' + goods(11012) + '"><strong>HP ZGX Nano</strong><small>책상 위 AI Station</small><img src="' + CUT + '11012.png" alt=""></a>' +
        '<a class="t d" style="--i:3" href="' + S + '/maint/maint_intro.php"><img src="' + F + 'biz-sol.jpg" alt=""><strong>유지보수·기술 지원</strong><small>유지보수 계약 200건+</small></a>' +
        '<a class="t d" style="--i:4" href="' + S + '/demo/demo_intro.php"><img src="' + F + 'hero-demo.jpg" alt=""><strong>데모 장비 지원</strong><small>도입 전 실사용 테스트</small></a></div>';
    } },
    { name: '사진 + 이름표', cls: 'b10', hero: true, make: function (el) {
      // 문구·아래 진행 줄은 풀스크린 사진(#hero) 그대로, 사진은 취급 제품이 보이는 것으로 바꾸고 이름표를 더한다 (이름표 모양은 .b8 과 같이 쓴다).
      // [사진(assets/final, _tools/banner-photos.js 로 만듦), 이름표 [이름, 링크, 점의 가로 %, 세로 %, (767 이하에서 쓸 가로 %, 세로 %)]]. 좁은 화면은 사진이 일부만 보이고 제목이 바로 아래라 자리를 따로 잡는다. HP 인증은 우리 회사 인증 마크가 든 사진이라 그대로 둔다
      var L = '/goods/goods_list.php?cateCd=', G = '/goods/goods_view.php?goodsNo=';
      var T = [
        ['tag-ai', [['GPU 서버', L + '029', 60.5, 72.5]]],
        ['tag-ws', [['워크스테이션', L + '018002', 59, 68], ['전문가용 모니터', L + '018010', 81, 44]]],
        ['tag-bulk', [['모니터', L + '019015', 70, 34], ['데스크탑', L + '019013', 56, 60]]],
        ['tag-server', [['서버', L + '021001', 45, 66], ['유지보수·기술 지원', '/maint/maint_intro.php', 66, 77]]],
        ['tag-sol', [['방화벽', '/sol/sol_intro.php', 78, 49], ['HPE 랙서버', L + '021001', 56, 69]]],
        ['tag-demo', [['HP ZGX Nano', G + '11012', 52, 74, 54.5, 74], ['HP Z8 Fury', G + '11234', 64, 44, 62, 40], ['HP ZGX Fury', G + '11282', 84, 50, 79.5, 56]]],
        ['', []]
      ];
      el.innerHTML = '<div class="sl">' + document.getElementById('slides').innerHTML + '</div><div class="hnav"><div class="wr"><div class="htabs" role="group" aria-label="안내 고르기">' + document.getElementById('htabs').innerHTML + '</div>' +
        '<button type="button" class="hplay" aria-label="배너 자동 넘김 멈추기"><svg class="ps" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3" height="12" rx="1"/><rect x="10" y="2" width="3" height="12" rx="1"/></svg><svg class="pl" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.8v10.4a.8.8 0 0 0 1.2.7l8.4-5.2a.8.8 0 0 0 0-1.4L5.2 2.1A.8.8 0 0 0 4 2.8z"/></svg></button></div></div>';
      var sl = el.querySelector('.sl').children, tabs = el.querySelector('.htabs'), n = T.length, at = 0;
      // 휴대폰·태블릿(1023 이하)에서만 보이는 멈춤 버튼 (모양과 동작은 final.html 의 .hplay, .hold)
      el.querySelector('.hplay').onclick = function () { this.setAttribute('aria-label', el.classList.toggle('hold') ? '배너 자동 넘김 다시 재생' : '배너 자동 넘김 멈추기'); };
      [].forEach.call(sl, function (s, i) {
        var im = document.createElement('div'); im.className = 'im'; var ph = im.appendChild(s.querySelector('img'));
        if (T[i][0]) { ph.removeAttribute('src'); ph.dataset.src = F + T[i][0] + '.jpg'; }
        im.insertAdjacentHTML('beforeend', each(T[i][1], function (t) { return '<a href="' + S + t[1] + '" style="--l:' + t[2] + '%;--t:' + t[3] + '%;--ml:' + (t[4] || t[2]) + '%;--mt:' + (t[5] || t[3]) + '%"><span>' + t[0] + IC + '</span></a>'; }));
        s.appendChild(im); // 키보드로는 문구의 버튼 다음에 이름표로 간다
      });
      function load(i) { var im = sl[i % n].querySelector('img[data-src]'); if (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); } }
      function show(i) { at = (i + n) % n; load(at); [].forEach.call(sl, function (s, k) { s.classList.toggle('on', k === at); }); [].forEach.call(tabs.children, function (b, k) { b.setAttribute('aria-current', k === at); }); }
      tabs.onclick = function (e) { var i = index(tabs, e); if (i >= 0) show(i); };
      // 진행 줄이 다 차면 다음 장으로, 차기 시작할 때 다음 사진을 받는다
      tabs.addEventListener('animationend', function () { show(at + 1); });
      tabs.addEventListener('animationstart', function () { load(at + 1); });
      var sx = 0, sy = 0;
      el.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
      el.addEventListener('touchend', function (e) {
        var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) show(at + (dx < 0 ? 1 : -1));
      }, { passive: true });
      show(0);
    } }
  ];

  LIST.forEach(function (b, i) {
    if (b.el) { track.appendChild(b.el); return; }
    b.el = document.createElement('section'); b.el.className = (b.hero ? 'hero ' : 'bn ') + b.cls; b.el.setAttribute('aria-label', '배너 시안 ' + (i + 1) + ' ' + b.name); track.appendChild(b.el);
  });
  // 처음 볼 때 만들고, 바로 다음 배너만 미리 만들어 사진을 받아 둔다
  function ready(i) { var b = LIST[i]; if (b && b.make) { var f = b.make; b.make = null; f(b.el); } }

  var bar = document.createElement('div'); bar.className = 'hvbar';
  bar.innerHTML = '<div class="in"><div role="group" aria-label="배너 시안 고르기"><button type="button" class="ar" aria-label="이전 배너">' + IC + '</button>' +
    each(LIST, function (b, i) { return '<button type="button" class="no" aria-label="배너 ' + (i + 1) + ' ' + b.name + '">' + (i + 1) + '</button>'; }) + '<button type="button" class="ar nx" aria-label="다음 배너">' + IC + '</button></div><p aria-live="polite"><span>배너 시안</span><b></b></p></div>';
  if (local) hv.appendChild(bar);
  var nos = bar.querySelectorAll('.no'), name = bar.querySelector('b'), at = 0;

  // PC: 밝은 배너에서는 배너 위에 겹치는 사이트 헤더를 기존 흰 헤더 상태(fixed)로 둔다. 어두운 배너로 돌아오면 원래대로(맨 위에서 투명)
  var head = document.getElementById('header');
  function keep() { if (head && innerWidth > 768 && LIST[at].light && !head.classList.contains('fixed')) head.classList.add('fixed'); }
  if (head) new MutationObserver(keep).observe(head, { attributes: true, attributeFilter: ['class'] });

  function go(i, quiet) {
    var was = LIST[at].light; at = (i + LIST.length) % LIST.length; ready(at);
    LIST.forEach(function (b, k) { b.el.classList.toggle('on', k === at); b.el.inert = k !== at; });
    track.style.transform = at ? 'translateX(' + -100 * at + '%)' : '';
    [].forEach.call(nos, function (n, k) { n.setAttribute('aria-current', k === at); });
    name.textContent = (at + 1) + ' / ' + LIST.length + ' ' + LIST[at].name;
    keep(); if (head && was && !LIST[at].light && scrollY === 0) head.classList.remove('fixed');
    if (!quiet) history.replaceState(null, '', at !== PICK ? '#banner-' + (at + 1) : location.pathname + location.search);
    if (local) setTimeout(function () { ready(at + 1); }, 900);
  }
  bar.onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    go(b.classList.contains('no') ? [].indexOf.call(nos, b) : at + (b.classList.contains('nx') ? 1 : -1));
  };
  bar.onkeydown = function (e) { var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(at + d); nos[at].focus(); } };
  // 휴대폰에서 옆으로 밀기. 풀스크린 사진(hero: true)은 안에서 주제를 넘기는 데 쓰므로 뺀다
  var x0 = null, y0 = 0;
  track.addEventListener('touchstart', function (e) { x0 = LIST[at].hero ? null : e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  track.addEventListener('touchend', function (e) {
    if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(at + (dx < 0 ? 1 : -1));
  }, { passive: true });
  function size() { hv.style.setProperty('--h', track.offsetHeight + 'px'); }
  addEventListener('resize', size); size();
  // 풀스크린 사진(#hero)의 내용은 이 뒤에 도는 final.html 스크립트가 채우므로, 그것이 끝난 다음 첫 배너를 연다
  setTimeout(function () {
    var h = local && /^#banner-([1-9])$/.exec(location.hash);
    track.style.transition = 'none'; go(h ? h[1] - 1 : PICK, true); void track.offsetWidth; track.style.transition = '';
    track.classList.add('ok');
  }, 0);
});
