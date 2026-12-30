/* 시안 공용: 시안 선택 드롭다운(우측 상단) + 상품별 견적요청 버튼 */
(function () {
  var LIVE = 'https://www.itket.com';
  var PAGES = [
    ['original.html', '원본', '현재 운영 화면'],
    ['index.html', '1', '통합 커머스'],
    ['design-2.html', '2', '제품 큐레이션'],
    ['design-3.html', '3', '기업 브랜드 사이트'],
    ['design-4.html', '4', '제품 비교 탐색'],
    ['design-5.html', '5', '모듈형 대시보드'],
    ['design-6.html', '6', '기술 리포트'],
    ['design-7.html', '7', '검색 중심 탐색'],
    ['design-8.html', '8', '다크 테크 쇼룸'],
    ['design-final.html', '최종 시안', '']
  ];
  function label(p) { return /^\d/.test(p[1]) ? '시안 ' + p[1] : p[1]; }
  var file = location.pathname.split('/').pop() || 'index.html';
  var data = window.ITK || { products: [] };
  var byNo = {};
  var shelf = window.ITK_SHELF || {};
  Object.keys(shelf).reduce(function (all, k) { return all.concat(shelf[k].items); }, data.products).forEach(function (p) { byNo[p.no] = p; });

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var css = [
    '#itk-sw{position:fixed;top:100px;right:24px;z-index:2147483000;font:600 14px/1.2 Pretendard,system-ui,sans-serif;text-align:left}',
    '#itk-sw .itk-sw-btn{display:flex;align-items:center;gap:10px;width:auto;margin:0;height:40px;padding:0 16px 0 18px;border-radius:999px;background:#232323;color:#fff;border:1px solid #fff;box-shadow:0 6px 20px rgba(10,29,78,0.25);font:inherit;cursor:pointer}',
    '#itk-sw .itk-sw-btn i{width:7px;height:7px;border:solid currentColor;border-width:0 2px 2px 0;transform:translateY(-2px) rotate(45deg)}',
    '#itk-sw .itk-sw-btn[aria-expanded=true] i{transform:translateY(2px) rotate(225deg)}',
    '#itk-sw ul{position:absolute;top:calc(100% + 6px);right:0;margin:0;padding:6px;list-style:none;min-width:200px;background:#fff;border:1px solid #d9d9d9;border-radius:14px;box-shadow:0 14px 36px rgba(10,29,78,0.22)}',
    '#itk-sw ul[hidden]{display:none}',
    '#itk-sw ul a{display:flex;gap:12px;padding:11px 14px;border-radius:9px;color:#000000;text-decoration:none;white-space:nowrap}',
    '#itk-sw ul a b{min-width:44px}',
    '#itk-sw ul a:hover,#itk-sw ul a:focus-visible{background:#eef1f6}',
    '#itk-sw ul a[aria-current=page]{background:#232323;color:#fff}',
    '@media(max-width:900px){#itk-sw{top:17px;right:96px}#itk-sw .itk-sw-btn{height:36px;padding:0 12px 0 14px}}',
  ].join('');
  var style = document.createElement('style');
  style.textContent = css;

  // 운영 상품 목록의 「견적요청」과 같은 주소 (그 상품의 견적 작성 화면)
  function estimate(no) { return LIVE + '/dbk/dbk_estimate_form.php?ptype=e&goodsNo=' + encodeURIComponent(no); }
  var original = file === 'original.html';
  function paint() {
    document.querySelectorAll('#itk [data-add]').forEach(function (btn) {
      var round = (btn.getAttribute('data-off') || '').length <= 2 && btn.hasAttribute('data-off');
      var label = round ? '견적' : '견적요청';
      if (btn.textContent !== label) btn.textContent = label;
      var p = byNo[btn.getAttribute('data-add')];
      btn.setAttribute('aria-label', (p ? p.name + ' ' : '') + '견적요청');
      btn.removeAttribute('aria-pressed');
    });
  }
  if (!original) document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('#itk [data-add]');
    if (t) { e.preventDefault(); location.href = estimate(t.getAttribute('data-add')); }
  });

  function init() {
    if (window.ITK_SKIN) { paint(); return; } // 고도몰 스킨에서는 시안 선택 버튼을 띄우지 않는다
    document.head.appendChild(style);
    var nav = document.createElement('nav');
    nav.id = 'itk-sw';
    nav.setAttribute('aria-label', '시안 선택');
    var now = PAGES.filter(function (p) { return p[0] === file; })[0] || (file === '' ? PAGES[0] : null);
    nav.innerHTML = '<button type="button" class="itk-sw-btn" aria-expanded="false" aria-controls="itk-sw-list">' +
      (now ? label(now) : '시안 선택') + '<i aria-hidden="true"></i></button><ul id="itk-sw-list" hidden>' + PAGES.map(function (p) {
        return '<li><a href="' + p[0] + '"' + (p === now ? ' aria-current="page"' : '') + '><b>' + label(p) + '</b>' + p[2] + '</a></li>';
      }).join('') + '</ul>';
    var btn = nav.querySelector('.itk-sw-btn'), menu = nav.querySelector('ul');
    var toggle = function (on) { menu.hidden = !on; btn.setAttribute('aria-expanded', on); };
    btn.addEventListener('click', function () { toggle(menu.hidden); });
    document.addEventListener('click', function (e) { if (!nav.contains(e.target)) toggle(false); }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { toggle(false); btn.focus(); } });
    document.body.appendChild(nav);
    if (!original) paint();
  }

  // 스크롤 등장(시안 1·2·5·7·8 공용). 대상에 rvl(통째로) 또는 rvl-kids(자식이 차례로)를 붙이고,
  // 화면에 들어오면 rvl-in 을 붙인다. 자식에는 순번 --i(0~8)를 넣어 시안 CSS 가 지연 시간을 정한다.
  // 움직임 모양은 시안마다 자기 CSS 로 정한다. 동작 줄이기 설정·구형 브라우저면 아무것도 숨기지 않는다.
  // 같은 요소에 두 번 불러도 한 번만 붙으므로, 나중에 그린 목록이 있으면 다시 불러도 된다.
  var srIo = null;
  function reveal(sel, kids) {
    if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    srIo = srIo || new IntersectionObserver(function (list) {
      list.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target; srIo.unobserve(el);
        [].forEach.call(el.children, function (c, i) { c.style.setProperty('--i', Math.min(i, 8)); });
        el.classList.add('rvl-in');
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    [].forEach.call(document.querySelectorAll(sel), function (el) {
      if (el.classList.contains('rvl') || el.classList.contains('rvl-kids')) return;
      el.classList.add(kids ? 'rvl-kids' : 'rvl'); srIo.observe(el);
    });
  }

  window.ITKShop = { LIVE: LIVE, esc: esc, estimate: estimate, paint: paint, reveal: reveal, get: function () { return []; }, product: function (n) { return byNo[n]; }, know: function (list) { list.forEach(function (p) { byNo[p.no] = p; }); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
