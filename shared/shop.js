/* 시안 공용: 시안 선택 드롭다운(우측 상단) + 견적함(담기) */
(function () {
  var LIVE = 'https://www.itket.com';
  var PAGES = [
    ['index.html', '1', '구성 상담실'],
    ['design-2.html', '2', '서버 랙'],
    ['design-3.html', '3', '구축 현장'],
    ['design-4.html', '4', '제품 전시실'],
    ['design-5.html', '5', '견적 접수대']
  ];
  var KEY = 'itk_quote_basket';
  var file = location.pathname.split('/').pop() || 'index.html';
  var data = window.ITK || { products: [] };
  var byNo = {};
  data.products.forEach(function (p) { byNo[p.no] = p; });

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]').filter(function (n) { return byNo[n]; }); }
    catch (e) { return []; }
  }
  var list = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
    paint();
    document.dispatchEvent(new CustomEvent('itk:basket', { detail: list.slice() }));
  }

  var css = [
    '#itk-sw{position:fixed;top:100px;right:24px;z-index:2147483000;font:600 14px/1.2 Pretendard,system-ui,sans-serif;text-align:left}',
    '#itk-sw .itk-sw-btn{display:flex;align-items:center;gap:10px;width:auto;margin:0;height:40px;padding:0 16px 0 18px;border-radius:999px;background:#1b2330;color:#fff;border:1px solid #fff;box-shadow:0 6px 20px rgba(10,20,40,.25);font:inherit;cursor:pointer}',
    '#itk-sw .itk-sw-btn i{width:7px;height:7px;border:solid currentColor;border-width:0 2px 2px 0;transform:translateY(-2px) rotate(45deg)}',
    '#itk-sw .itk-sw-btn[aria-expanded=true] i{transform:translateY(2px) rotate(225deg)}',
    '#itk-sw ul{position:absolute;top:calc(100% + 6px);right:0;margin:0;padding:6px;list-style:none;min-width:200px;background:#fff;border:1px solid #d5d9e0;border-radius:14px;box-shadow:0 14px 36px rgba(10,20,40,.22)}',
    '#itk-sw ul[hidden]{display:none}',
    '#itk-sw ul a{display:flex;gap:12px;padding:11px 14px;border-radius:9px;color:#1b2330;text-decoration:none;white-space:nowrap}',
    '#itk-sw ul a b{min-width:44px}',
    '#itk-sw ul a:hover,#itk-sw ul a:focus-visible{background:#eef1f6}',
    '#itk-sw ul a[aria-current=page]{background:#1b2330;color:#fff}',
    '@media(max-width:900px){#itk-sw{top:17px;right:96px}#itk-sw .itk-sw-btn{height:36px;padding:0 12px 0 14px}}',
    '#itk-fab{position:fixed;left:50%;transform:translateX(-50%);bottom:80px;z-index:100000;height:46px;padding:0 24px;border-radius:999px;border:2px solid #fff;background:#ff5b1f;color:#fff;font:700 15px Pretendard,system-ui,sans-serif;box-shadow:0 8px 24px rgba(10,20,40,.3);cursor:pointer}',
    '#itk-fab[hidden]{display:none}',
    '#itk-drawer{position:fixed;inset:0;z-index:2147483001;display:none;font:400 14px/1.5 Pretendard,system-ui,sans-serif;color:#161c26;text-align:left}',
    '#itk-drawer.on{display:block}',
    '#itk-drawer .dim{position:absolute;inset:0;background:rgba(10,16,28,.5)}',
    '#itk-drawer aside{position:absolute;top:0;right:0;bottom:0;width:min(420px,100%);background:#fff;display:flex;flex-direction:column}',
    '#itk-drawer header{display:flex;justify-content:space-between;align-items:center;padding:20px 24px;border-bottom:1px solid #e3e6ec;font-size:19px;font-weight:700}',
    '#itk-drawer button{font:inherit;cursor:pointer;border:0;background:none;color:inherit}',
    '#itk-drawer ul{list-style:none;margin:0;padding:0 24px;flex:1;overflow:auto}',
    '#itk-drawer li{display:flex;gap:14px;align-items:center;padding:14px 0;border-bottom:1px solid #eef0f4}',
    '#itk-drawer li img{width:64px;height:64px;object-fit:contain}',
    '#itk-drawer li a{flex:1;color:inherit;text-decoration:none}',
    '#itk-drawer li button{color:#6b7382;text-decoration:underline}',
    '#itk-drawer .empty{padding:40px 24px;flex:1;color:#5b6472}',
    '#itk-drawer footer{padding:18px 24px;border-top:1px solid #e3e6ec;display:grid;gap:8px}',
    '#itk-drawer footer a,#itk-drawer footer button{display:block;text-align:center;padding:13px;border-radius:8px;border:1px solid #1b2330;font-weight:700;text-decoration:none;color:#1b2330}',
    '#itk-drawer footer a{background:#1b2330;color:#fff}',
    '#itk-drawer footer p{margin:0;color:#6b7382;font-size:13px}'
  ].join('');
  var style = document.createElement('style');
  style.textContent = css;

  var drawer = document.createElement('div');
  drawer.id = 'itk-drawer';

  function paint() {
    document.querySelectorAll('#itk [data-count],#itk-fab [data-count]').forEach(function (el) { el.textContent = list.length; });
    document.querySelectorAll('#itk [data-add]').forEach(function (btn) {
      var on = list.indexOf(btn.getAttribute('data-add')) >= 0;
      btn.setAttribute('aria-pressed', on);
      var label = on ? btn.getAttribute('data-on') || '담김' : btn.getAttribute('data-off') || '견적함에 담기';
      if (btn.textContent !== label) btn.textContent = label;
    });
    var fab = document.getElementById('itk-fab');
    if (fab) fab.hidden = !list.length;
    var rows = list.map(function (n) {
      var p = byNo[n];
      return '<li><img src="' + esc(p.img) + '" alt=""><a href="' + p.url + '">' + esc(p.name) + '</a><button type="button" data-remove="' + n + '">빼기</button></li>';
    }).join('');
    drawer.innerHTML = '<div class="dim" data-close></div><aside role="dialog" aria-label="견적함">' +
      '<header>견적함 ' + list.length + '개<button type="button" data-close>닫기</button></header>' +
      (list.length ? '<ul>' + rows + '</ul>' : '<div class="empty">담은 장비가 없습니다. 상품에서 「견적함에 담기」를 누르면 여기에 모입니다.</div>') +
      '<footer><p>목록을 복사해 견적요청 글에 붙여 넣으면 한 번에 상담할 수 있습니다.</p>' +
      (list.length ? '<button type="button" data-copy>목록 복사</button>' : '') +
      '<a href="' + LIVE + '/dbk/dbk_estimate_list.php?page=1&amp;ptype=e">견적요청 하러 가기</a></footer></aside>';
  }

  function add(no, force) {
    var i = list.indexOf(no);
    if (i < 0) list.push(no); else if (!force) list.splice(i, 1);
    save();
  }
  function open() { drawer.classList.add('on'); var b = drawer.querySelector('header button'); if (b) b.focus(); }

  var original = file === 'original.html';
  if (!original) document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-add],[data-open-basket],[data-close],[data-remove],[data-copy]') : null;
    if (!t) return;
    if (t.hasAttribute('data-add')) add(t.getAttribute('data-add'));
    else if (t.hasAttribute('data-open-basket')) { e.preventDefault(); open(); }
    else if (t.hasAttribute('data-close')) drawer.classList.remove('on');
    else if (t.hasAttribute('data-remove')) { add(t.getAttribute('data-remove')); drawer.classList.add('on'); }
    else if (t.hasAttribute('data-copy')) {
      var txt = list.map(function (n, i) { return (i + 1) + '. ' + byNo[n].name + '\n   ' + byNo[n].url; }).join('\n');
      navigator.clipboard.writeText(txt).then(function () { t.textContent = '복사했습니다'; }, function () { t.textContent = '복사하지 못했습니다'; });
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') drawer.classList.remove('on'); });

  function init() {
    document.head.appendChild(style);
    var nav = document.createElement('nav');
    nav.id = 'itk-sw';
    nav.setAttribute('aria-label', '시안 선택');
    var now = PAGES.filter(function (p) { return p[0] === file; })[0] || (file === '' ? PAGES[0] : null);
    nav.innerHTML = '<button type="button" class="itk-sw-btn" aria-expanded="false" aria-controls="itk-sw-list">' +
      (now ? '시안 ' + now[1] : '시안 선택') + '<i aria-hidden="true"></i></button><ul id="itk-sw-list" hidden>' + PAGES.map(function (p) {
        return '<li><a href="' + p[0] + '"' + (p === now ? ' aria-current="page"' : '') + '><b>시안 ' + p[1] + '</b>' + p[2] + '</a></li>';
      }).join('') + '</ul>';
    var btn = nav.querySelector('.itk-sw-btn'), menu = nav.querySelector('ul');
    var toggle = function (on) { menu.hidden = !on; btn.setAttribute('aria-expanded', on); };
    btn.addEventListener('click', function () { toggle(menu.hidden); });
    document.addEventListener('click', function (e) { if (!nav.contains(e.target)) toggle(false); }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { toggle(false); btn.focus(); } });
    document.body.appendChild(nav);
    if (!original) {
      var fab = document.createElement('button');
      fab.type = 'button'; fab.id = 'itk-fab'; fab.hidden = true;
      fab.setAttribute('data-open-basket', '');
      fab.innerHTML = '견적함 <span data-count>0</span>개 보기';
      document.body.appendChild(fab);
      document.body.appendChild(drawer);
      paint();
      // 푸터가 보이면 담기 버튼이 푸터 글자를 가리지 않게 숨긴다
      var foot = document.getElementById('footer_wrap');
      if (foot && window.IntersectionObserver) new IntersectionObserver(function (en) {
        fab.style.visibility = en[0].isIntersecting ? 'hidden' : '';
      }).observe(foot);
    }
  }

  window.ITKShop = { LIVE: LIVE, esc: esc, add: add, open: open, paint: paint, get: function () { return list.slice(); }, product: function (n) { return byNo[n]; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
