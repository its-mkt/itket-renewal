/* 최종 시안의 스크롤 움직임 (GSAP + ScrollTrigger, 운영 스킨의 3.11.3 파일 그대로). drafts/final.html 스크립트 끝에서 ITKMotion() 으로 켠다.
   원칙: 등장은 구역마다 한 번만, 화면을 붙잡는 고정(pin)은 쓰지 않는다. 스크롤을 따라 움직이는 깊이감은 901px 이상 PC 에서만.
   GSAP 를 못 불러왔거나 "동작 줄이기"를 켠 방문자면 false 를 돌려주고, 그때는 부른 쪽이 기존 등장 효과(ITKShop.reveal)를 쓴다 */
window.ITKMotion = function () {
  if (!window.gsap || !window.ScrollTrigger || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  gsap.registerPlugin(ScrollTrigger);
  var root = document.getElementById('itk'), phone = matchMedia('(max-width:600px)').matches, mouse = matchMedia('(hover:hover) and (pointer:fine) and (min-width:901px)');
  function $(s, el) { return (el || root).querySelector(s); }
  function $$(s, el) { return [].slice.call((el || root).querySelectorAll(s)); }
  // CSS 의 transition 과 겹치면 움직임이 끌리므로 도는 동안만 끄고, 끝나면 넣은 값을 모두 지워 호버가 원래대로 돌게 한다
  var CLEAR = 'opacity,transform,translate,rotate,scale,transition,clipPath';
  function from(els, v) {
    els = [].concat(els).filter(Boolean); if (!els.length) return null;
    gsap.set(els, { transition: 'none' });
    return gsap.from(els, Object.assign({ opacity: 0, duration: .8, ease: 'power3.out', clearProps: CLEAR }, v));
  }
  // box 의 위쪽이 화면 아래에서 조금 올라왔을 때 한 번
  function enter(box, els, v, start) {
    if (box) return from(els, Object.assign({ scrollTrigger: { trigger: box, start: start || 'top 84%', once: true } }, v));
  }
  var up = phone ? 24 : 40;

  // ── 구역 제목: 작은 영문 → 제목 → 설명
  $$('.sec .head').forEach(function (h) { enter(h, $$('.eb,h2,p', h), { y: up * .7, stagger: .1 }, 'top 88%'); });

  // ── 주요 IT 장비: 카드가 왼쪽부터 올라온다. 분류를 바꾸면 짧게 다시
  enter($('#bestRow'), $$('#bestRow .track>*'), { y: 36, stagger: .09 });
  $('#pills').addEventListener('click', function (e) { if (e.target.closest('button')) from($$('#bestRow .track>*'), { y: 14, duration: .4, stagger: .04 }); });

  // ── 사업영역: 타일이 줄 단위로 차례차례
  var tiles = $$('#biz>li'); gsap.set(tiles, { opacity: 0, y: up });
  ScrollTrigger.batch(tiles, { start: 'top 92%', once: true, onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: .8, ease: 'power3.out', stagger: .09, clearProps: CLEAR }); } });

  // ── 견적 진행: 판이 올라오고 → 누적 건수가 오르고 → 막대가 이어지고 → 상태가 하나씩 켜지고 → 목록이 줄마다
  (function () {
    var board = $('.qboard'); if (!board) return;
    enter(board, board, { y: up });
    // 누적·한 달·상태별 건수가 0 부터 함께 오른다 (누적·한 달 2.5초, 상태별 1초). 도중에 실시간 연동이 값을 바꾸면 새 값을 목표로 이어서 오른다
    var end = [], last = [], tick = { v: 0 };
    function nums() { return [$('#qall'), $('#qtotal')].concat($$('#qflow b')); }
    function big(n) { // 누적: 천의 자리는 1.75초, 백은 2초, 십은 2.25초, 일은 2.5초까지 완성
      var t = tick.v, th = Math.floor(n / 1000) * 1000, stop = [th, Math.floor(n / 100) * 100, Math.floor(n / 10) * 10, n];
      if (t < 1.75) { // 끝 속도를 다음 구간(백의 자리)과 맞춰 멈칫하지 않게 한다
        var a = t / 1.75, k = Math.min(1, (stop[1] - th) * 7 / th);
        return Math.round(th * (k * a + (1 - k) * (1 - Math.pow(1 - a, 3))));
      }
      var i = Math.min(2, Math.floor((t - 1.75) / .25)), p = Math.min(1, (t - 1.75 - i * .25) / .25);
      return Math.round(stop[i] + (stop[i + 1] - stop[i]) * p);
    }
    function at(n) { // tick.v 초에 보일 숫자. 마지막 6건은 점점 느리게 한 건씩
      if (n >= 1000) return big(n);
      var tail = Math.min(6, Math.floor(n / 2)), a = Math.min(tick.v / 1.4, 1), q = Math.min(Math.max((tick.v - 1.25) / 1.25, 0), 1);
      return Math.round((n - tail) * (1 - Math.pow(1 - a, 4))) + tail - Math.ceil(tail * Math.pow(1 - q, 1.5));
    }
    function count() {
      nums().forEach(function (el, i) {
        if (el.textContent !== last[i]) end[i] = parseInt(el.textContent.replace(/\D/g, ''), 10) || 0;
        var t = (i < 2 ? at(end[i]) : Math.round(end[i] * (1 - Math.pow(1 - Math.min(tick.v, 1), 2)))).toLocaleString('ko-KR') + (i < 2 ? '건' : ''); if (t !== el.textContent) el.textContent = t; last[i] = t;
      });
    }
    count();
    // 시작 전이나 오르는 도중에 실시간 값이 와도 완성된 숫자가 번쩍 보이지 않게 한다
    var early = new MutationObserver(count); early.observe($('.qside'), { childList: true, subtree: true, characterData: true });
    ScrollTrigger.create({ trigger: board, start: 'top 68%', once: true, onEnter: function () { gsap.to(tick, { v: 2.5, duration: 2.5, ease: 'none', onUpdate: count, onComplete: function () { early.disconnect(); } }); } });
    // 막대는 색마다 따로 늘리면 이어지는 곳에서 멈칫하므로 통째로 왼쪽부터 드러낸다 (실시간 값이 와서 안쪽을 다시 그려도 끊기지 않는다)
    gsap.fromTo($('#qbar'), { clipPath: 'inset(0% 100% 0% 0% round 4px)' }, { clipPath: 'inset(0% 0% 0% 0% round 4px)', duration: 1.75, ease: 'power2.out', clearProps: 'clipPath', scrollTrigger: { trigger: board, start: 'top 68%', once: true } });
    enter(board, $$('#qflow li'), { x: -18, duration: .5, stagger: .1 }, 'top 68%');
    enter(board, $$('#qflow i'), { scale: 0, duration: .5, ease: 'back.out(3)', stagger: .1, delay: .15 }, 'top 68%');
    enter(board, $$('#quotes a'), { x: 24, duration: .6, stagger: function (i) { return Math.min(i, 8) * .06; }, delay: .25 }, 'top 78%');
  })();

  // ── 회사소개: 상담 → 구축 → 관리 순서대로, 그림이 먼저 글이 나중
  var steps = $$('.flow3>li');
  if (innerWidth > 900) {
    enter($('.flow3'), $('.flow3'), { y: up });
    enter($('.flow3'), steps.map(function (li) { return $('svg', li); }), { y: 34, scale: .94, duration: .9, stagger: .22, delay: .15 }, 'top 78%');
    enter($('.flow3'), steps.map(function (li) { return $('h3', li); }), { y: 18, duration: .6, stagger: .22, delay: .5 }, 'top 78%');
    enter($('.flow3'), steps.map(function (li) { return $('p', li); }), { y: 18, duration: .6, stagger: .22, delay: .6 }, 'top 78%');
  } else steps.forEach(function (li) { enter(li, $$('svg,h3,p', li), { y: 20, stagger: .08 }, 'top 88%'); });

  // ── 선택하는 이유: 문구가 차례로, 숫자는 기존 카운트업에 맞춰 떠오른다
  enter($('.whybox'), $$('.whybox>.eb,.whybox>h2,.whybox>.ds'), { y: up, duration: 1, stagger: .14 }, 'top 78%');
  enter($('#whynum'), $$('#whynum li'), { y: up, scale: .9, duration: .9, stagger: .14 }, 'top 88%');
  enter($('#vend'), $('#vend'), { duration: 1 }, 'top 92%');

  // ── 구축사례: 다른 구역처럼 화면에 들어올 때 한 번. 큰 사진 → 글 → 목록이 한 줄씩 올라온다
  enter($('#lead'), $('#lead .ph'), { y: up, duration: .9 });
  enter($('#lead .tx'), $$('#lead .tx>*'), { y: 20, duration: .7, stagger: .08 }, 'top 92%');
  if (phone) $$('.stories button').forEach(function (r) { enter(r, r, { y: up }, 'top 92%'); });
  else enter($('.stories'), $$('.stories button'), { y: up, stagger: .12, delay: .15 });
  // 목록에 마우스를 올리면 움직임 없이 내용만 바로 바뀐다 (PC). 휴대폰은 큰 사진·글을 옆으로 밀어도 바뀐다
  (function () {
    var box = $('#cases'), lead = $('#lead'), rows = $$('.stories button'), n = rows.length; if (!box.pick || n < 2) return;
    function now() { return rows.findIndex(function (r) { return r.getAttribute('aria-pressed') === 'true'; }); }
    // 큰 사진을 미리 받아 두어 처음 바꿀 때도 빈 칸이 보이지 않게
    ScrollTrigger.create({ trigger: box, start: 'top 140%', once: true, onEnter: function () { $$('.stories img').forEach(function (i) { new Image().src = i.dataset.fb; }); } });
    // loud: 직접 고른 때만 화면 낭독기에 알린다. 새 사진이 준비될 때까지만 앞 사진을 남겨 깜빡임을 막는다
    function swap(i, loud) {
      if (i === now()) return;
      var old = $('#lead .ph img').cloneNode(); old.className = 'old'; old.removeAttribute('style');
      lead.setAttribute('aria-live', loud ? 'polite' : 'off'); lead.className = ''; box.pick(i);
      var img = $('#lead .ph img'), done = function () { old.remove(); }; img.parentNode.appendChild(old); img.decode().then(done, done);
    }
    var x0 = null, y0 = 0;
    lead.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    lead.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0, d = dx < 0 ? 1 : -1; x0 = null;
      if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      swap((now() + d + n) % n, true); from([$('#lead .ph')].concat($$('#lead .tx>*')), { x: d * 28, duration: .4 });
    }, { passive: true });
    gsap.matchMedia().add('(hover:hover) and (pointer:fine) and (min-width:901px)', function () {
      var wait, px = -1, py = -1, last = null;
      // 스크롤 때문에 줄이 마우스 밑으로 지나간 경우는 세지 않는다
      function move(e) {
        var r = e.target.closest('.stories button'), real = e.clientX !== px || e.clientY !== py; px = e.clientX; py = e.clientY;
        if (!real || r === last) return;
        last = r; clearTimeout(wait); if (r) wait = setTimeout(function () { swap(rows.indexOf(r)); }, 120);
      }
      function out() { last = null; clearTimeout(wait); }
      box.addEventListener('mousemove', move); box.addEventListener('mouseleave', out);
      return function () { out(); box.removeEventListener('mousemove', move); box.removeEventListener('mouseleave', out); };
    });
  })();

  // ── 고객사: 줄마다 차례로 올라온 뒤, 화면에 다 못 싣는 로고를 3초마다 세 자리씩(휴대폰은 두 자리) 바꿔 보여 준다.
  //   업종을 바꾸면 양쪽에 다 있는 로고는 새 자리로 옮겨 가고 나머지는 나타난다. 전체 보기를 누르면 늘어난 로고만 올라온다
  (function () {
    var ul = $('#logos'), tabs = $('#custTabs'), fold = $('#fold'); if (!ul || !ul.all) return;
    function cells() { return [].slice.call(ul.children); }
    function pic(li) { return li.firstElementChild; }
    function key(li) { return pic(li).getAttribute('src'); }
    enter(ul, cells(), { y: up * .7, duration: .7, stagger: { amount: .6 } });

    // 바꾸기 직전 자리(클릭을 먼저 받는 capture)와 바꾼 뒤 자리를 견준다
    var was = null;
    function note() { was = {}; cells().forEach(function (li) { was[key(li)] = li.getBoundingClientRect(); }); }
    tabs.addEventListener('click', note, true);
    tabs.addEventListener('click', function (e) {
      if (!e.target.closest('button')) return;
      var stay = [], come = [], gone = was; ready();
      cells().forEach(function (li) { (gone[key(li)] ? stay : come).push(li); });
      var spot = stay.map(function (li) { var p = gone[key(li)], q = li.getBoundingClientRect(); return [p.left - q.left, p.top - q.top]; });
      from(stay, { opacity: 1, x: function (i) { return spot[i][0]; }, y: function (i) { return spot[i][1]; }, duration: .6, ease: 'power3.inOut' });
      from(come, { y: 16, duration: .45, stagger: { amount: .2 }, delay: stay.length ? .25 : 0 });
    });
    var before = 0;
    fold.addEventListener('click', function () { before = cells().length; }, true);
    fold.addEventListener('click', function () { ready(); var add = cells().slice(before); if (add.length) from(add, { y: 20, duration: .5, stagger: { amount: .5 } }); });

    // 자리 바꾸기: 방금 바꾼 자리는 피하고, 숨은 로고를 차례로 내보낸 뒤 들어간 로고는 줄 끝에 선다.
    // 구역이 화면 밖이거나, 마우스가 로고 위에 있거나, 전체를 펼쳤거나, 숨은 로고가 없으면 쉰다
    var rest = [], recent = [], seen = false, over = false, wait = 0;
    function ready() { // 목록이 새로 그려진 뒤 숨은 로고를 다시 센다
      var on = {}; cells().forEach(function (li) { on[key(li)] = 1; });
      rest = ul.all().filter(function (f) { return !on[f.src]; }); recent = []; wait = 0;
    }
    function turn(li, next) {
      var old = pic(li), img = new Image(); img.src = next.src; img.alt = next.alt;
      img.decode().then(function () {
        if (!li.isConnected || pic(li) !== old) return;
        gsap.set(old, { transition: 'none' });
        gsap.to(old, { opacity: 0, y: -12, duration: .3, ease: 'power2.in', onComplete: function () {
          if (!li.isConnected) return;
          old.replaceWith(img); from(img, { y: 12, duration: .45 });
        } });
      }, function () {});
    }
    ready();
    ScrollTrigger.create({ trigger: ul, start: 'top 75%', end: 'bottom 15%', onToggle: function (s) { seen = s.isActive; wait = 0; } });
    if (mouse.matches) { ul.addEventListener('mouseenter', function () { over = true; }); ul.addEventListener('mouseleave', function () { over = false; wait = 0; }); }
    setInterval(function () {
      if (!seen || over || document.hidden || !rest.length || ul.getAttribute('data-open') === '1') return;
      if ((wait += 300) < 3000) return; wait = 0;
      var li = cells(), n = li.length, free = li.map(function (x, i) { return i; }).filter(function (i) { return recent.indexOf(i) < 0; });
      for (var k = 0; k < (phone ? 2 : 3) && rest.length && free.length; k++) {
        var i = free.splice(Math.floor(Math.random() * free.length), 1)[0], out = pic(li[i]), next = rest.shift();
        rest.push({ src: out.getAttribute('src'), alt: out.alt }); recent.push(i);
        (function (cell, f, d) { setTimeout(function () { if (cell.isConnected) turn(cell, f); }, d); })(li[i], next, k * 150);
      }
      while (recent.length > n * .6) recent.shift();
    }, 300);
    // 창 폭이 바뀌면 목록이 새로 그려진다
    new MutationObserver(function (r) { if (r.some(function (x) { return x.target === ul && x.addedNodes.length > 1; })) ready(); }).observe(ul, { childList: true });
  })();

  // ── 견적 안내 띠: 문구 다음에 버튼
  enter($('.askband'), $$('.askband h2,.askband p'), { x: phone ? 0 : -30, y: phone ? 20 : 0, stagger: .1 });
  enter($('.askband'), $$('.askbtns a'), { y: 20, duration: .6, stagger: .1, delay: .25 });

  // ── 오시는 길: 참고 정보라 가볍게
  enter($('.way'), $('.way'), { y: up * .7 }, 'top 90%');
  enter($('.way'), $$('.winfo dl>div'), { y: 14, duration: .5, stagger: .08, delay: .2 }, 'top 85%');

  // ── 스크롤을 따라 움직이는 깊이감 (PC). 창을 줄이면 저절로 풀린다
  var mm = gsap.matchMedia();
  mm.add('(min-width:901px)', function () {
    var biz = $('#biz'), why = $('.why');
    biz.classList.add('par'); why.classList.add('par');
    // 타일 사진: 줄마다 같은 속도
    $$('#biz .ph').forEach(function (p) {
      gsap.fromTo(p, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: p.closest('li'), start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.fromTo($('.why>img'), { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: why, start: 'top bottom', end: 'bottom top', scrub: true } });
    // 파란 띠: 짧은 둥근 판이 화면 폭으로 펼쳐진다. 글과 버튼은 판 안쪽 여백(48)을 지키도록 함께 모였다가 제자리로 간다
    var band = $('.askband'), inner = $('.wr', band);
    function cut() { var w = band.offsetWidth; return Math.max(w * .02, Math.min(w * .05, (w - 920) / 2)); }
    function pull() { return Math.max(0, cut() + 48 - inner.offsetLeft); }
    var open = gsap.timeline({ defaults: { ease: 'none', duration: 1 }, scrollTrigger: { trigger: band, start: 'top bottom', end: 'top 55%', scrub: true, invalidateOnRefresh: true } });
    open.fromTo(band, { clipPath: function () { return 'inset(0px ' + cut() + 'px 0px ' + cut() + 'px round 28px)'; } }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }, 0)
      .fromTo(inner.firstElementChild, { x: pull }, { x: 0 }, 0)
      .fromTo($('.askbtns'), { x: function () { return -pull(); } }, { x: 0 }, 0);
    return function () { biz.classList.remove('par'); why.classList.remove('par'); };
  });

  // ── 배너 9번: banners.js 가 만든 다음에 붙인다
  setTimeout(function () {
    var b = $('.b10'), sl = b && $('.sl', b); if (!sl) return;
    // 장이 바뀔 때 제목 한 줄씩 → 설명 → 버튼. 이름표는 CSS 가 이어서 띄운다
    var slides = [].slice.call(sl.children), was = null;
    slides.forEach(function (s) { var h = $('h2', s); h.innerHTML = h.innerHTML.split(/<br\s*\/?>/i).map(function (t) { return '<span class="ln">' + t + '</span>'; }).join(' '); });
    function say() {
      var s = slides.filter(function (x) { return x.classList.contains('on'); })[0]; if (!s || s === was || !b.classList.contains('on')) return;
      was = s; from($$('.ln,p,.acts', s), { y: 32, duration: .8, stagger: .09, delay: .1, overwrite: true });
    }
    new MutationObserver(say).observe(b, { attributes: true, attributeFilter: ['class'], subtree: true }); say();

    mm.add('(min-width:901px)', function () {
      var st = { trigger: '#hv', start: 'top top', end: 'bottom top', scrub: true };
      gsap.to(sl, { yPercent: 16, ease: 'none', scrollTrigger: st });
      gsap.to(slides.map(function (s) { return $('.wr', s); }), { opacity: 0, ease: 'none', scrollTrigger: Object.assign({}, st, { end: '70% top' }) });
    });
    // 사진은 그대로 두고 마우스 둘레만 밝힌다 (빛은 banners.css 의 .im::after). 장마다 사진 크기가 달라 자리를 따로 잰다
    mm.add('(hover:hover) and (pointer:fine) and (min-width:901px)', function () {
      var ims = $$('.im', sl), lit = false;
      function move(e) {
        var at = ims.map(function (im) { var r = im.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; });
        gsap.to(ims, { '--lx': function (i) { return at[i][0] + 'px'; }, '--ly': function (i) { return at[i][1] + 'px'; }, duration: lit ? .35 : 0, ease: 'power2.out', overwrite: true });
        if (!lit) { lit = true; b.classList.add('lit'); }
      }
      function out() { lit = false; b.classList.remove('lit'); }
      b.addEventListener('mousemove', move); b.addEventListener('mouseleave', out);
      return function () { out(); b.removeEventListener('mousemove', move); b.removeEventListener('mouseleave', out); };
    });
  }, 0);

  // 탭·접기·글꼴로 본문 높이가 바뀌면 시작 위치를 다시 잰다
  var tall = 0, t;
  new ResizeObserver(function () {
    if (Math.abs(root.offsetHeight - tall) < 2) return;
    tall = root.offsetHeight; clearTimeout(t); t = setTimeout(function () { ScrollTrigger.refresh(true); }, 200);
  }).observe(root);
  return true;
};
