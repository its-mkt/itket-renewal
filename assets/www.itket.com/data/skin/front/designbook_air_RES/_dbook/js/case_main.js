/* 메인 구축사례: 카테고리 탭 + 최근 글 4개 카드
 * 탭 묶음 규칙은 게시판 카테고리 탭(case_category_tab.js 의 window.itketCaseTabs)과 같다. 메인 탭에는 글 수를 표시하지 않는다.
 *   - 전체·말머리 하나짜리 탭: 그 게시판 목록 1쪽의 앞 4개
 *   - 말머리 여러 개짜리 탭(GPU서버·기타): 말머리마다 목록 1쪽을 불러와 최신순(글 번호 큰 순)으로 합친 뒤 앞 4개
 * 탭을 누를 때 처음 한 번만 불러오고, 다시 누르면 저장해 둔 카드를 쓴다. */
(function () {
	var MAX_CARDS = 4;
	var root = document.getElementById('caseMain');
	var shared = window.itketCaseTabs;
	if (!root || !shared || !window.fetch || !window.DOMParser || !window.Promise) return;
	var BOARD_ID = shared.BOARD_ID;
	var tabsWrap = root.querySelector('.case-main-tabs');
	var grid = root.querySelector('.case-main-grid');
	var useCategory = false;
	var groups = [];
	var cache = {}; // 탭 이름 → 카드 목록 Promise
	var active = '전체';

	function warn(msg) {
		if (window.console && console.warn) console.warn('[메인 구축사례] ' + msg);
	}

	// 말머리 하나의 게시판 목록 주소 (case_category_tab.js 의 categoryUrl 과 같은 규칙)
	function categoryUrl(cat) {
		var url = '/board/list.php?bdId=' + BOARD_ID;
		if (!cat) return url;
		if (useCategory) return url + '&category=' + encodeURIComponent(cat);
		return url + '&searchField=subject&searchWord=' + encodeURIComponent('[' + cat + ']');
	}

	// 카드 안 모든 링크의 href·onclick 에서 글 번호를 찾는다 (case_category_tab.js 의 postSno 와 같은 규칙).
	// 게시판 스킨의 링크 형식이 바뀌어도 동작하도록 여러 형식을 인식한다:
	//   href="javascript:gd_btn_view('id', 129, 'y')" / onclick="gd_btn_view(…)" / href="…view.php?…&sno=129"
	function postSno(card) {
		var links = card.querySelectorAll('a');
		for (var i = 0; i < links.length; i++) {
			var text = (links[i].getAttribute('href') || '') + ' ' + (links[i].getAttribute('onclick') || '');
			var m = text.match(/gd_btn_view\(\s*['"][^'"]*['"]\s*,\s*['"]?(\d+)/) || text.match(/[?&]sno=(\d+)/);
			if (m) return parseInt(m[1], 10);
		}
		return 0;
	}

	// 글 번호를 못 찾으면 카드를 버리지 않고, 카드의 실제 주소(없으면 게시판 목록)로 연결한다
	function fallbackUrl(card, baseUrl) {
		var links = card.querySelectorAll('a');
		for (var i = 0; i < links.length; i++) {
			var href = links[i].getAttribute('href') || '';
			if (href && !/^\s*(javascript:|#)/i.test(href)) return new URL(href, baseUrl).href;
		}
		return categoryUrl('');
	}

	// 게시판 목록 페이지에서 카드(.gallery_cont)를 가져와 링크·이미지 주소를 정리한다
	function parseCards(doc, baseUrl) {
		var list = doc.querySelectorAll('.board_list_gallery li .gallery_cont');
		var result = [];
		var missed = 0;
		Array.prototype.forEach.call(list, function (card) {
			var sno = postSno(card);
			if (!sno) missed++;
			var viewUrl = sno ? '/board/view.php?bdId=' + BOARD_ID + '&sno=' + sno : fallbackUrl(card, baseUrl);
			Array.prototype.forEach.call(card.querySelectorAll('a'), function (a) {
				a.setAttribute('href', viewUrl);
				// 게시판 전용 클릭 함수(gd_btn_view)는 메인에 없으므로 일반 링크로만 동작하게 한다
				a.removeAttribute('onclick');
			});
			Array.prototype.forEach.call(card.querySelectorAll('img'), function (img) {
				var src = img.getAttribute('src');
				if (src) img.setAttribute('src', new URL(src, baseUrl).href);
				img.removeAttribute('width');
				img.removeAttribute('height');
			});
			// 말머리 표시는 제목이 이미 [말머리]로 시작하는 예전 글이면 빼서 예전 모습 그대로 둔다
			var em = card.querySelector('.board_tit em');
			var strong = card.querySelector('.board_tit strong');
			if (em && strong) {
				var label = em.textContent.trim();
				// 관리자용 "(기타)" 꼬리표는 숨기고, "직접입력(기타)"는 제목에 분류를 직접 적는 용도라 표시하지 않는다
				var clean = label.replace(/\s*\(기타\)\s*\]$/, ']');
				if (clean === '[]' || clean === '[직접입력]' || /^\s*\[/.test(strong.textContent)) em.parentNode.removeChild(em);
				else em.textContent = clean;
			}
			result.push({ sno: sno, card: card });
		});
		if (missed) warn('글 번호를 못 찾은 카드 ' + missed + '개 — 게시판 목록 스킨의 링크 형식이 바뀌었는지 확인하세요');
		return result;
	}

	function fetchOnce(url) {
		return fetch(url, { credentials: 'same-origin' }).then(function (res) {
			if (!res.ok) throw new Error('HTTP ' + res.status);
			return res.text();
		});
	}

	// 목록 1쪽을 불러온다 (실패하면 한 번 더 시도)
	function fetchList(url) {
		return fetchOnce(url).catch(function () { return fetchOnce(url); }).then(function (html) {
			return new DOMParser().parseFromString(html, 'text/html');
		});
	}

	function categoryCards(cat) {
		var url = categoryUrl(cat);
		return fetchList(url).then(function (doc) {
			return parseCards(doc, new URL(url, location.href).href);
		});
	}

	// 탭의 최근 카드 4개. 여러 말머리는 합쳐서 글 번호 큰 순(최신)으로, 번호를 모르는 카드는 뒤에 불러온 순서대로
	function tabCards(name) {
		if (cache[name]) return cache[name];
		var cats = [''];
		if (name !== '전체') {
			for (var i = 0; i < groups.length; i++) if (groups[i].name === name) cats = groups[i].cats;
		}
		var job = Promise.all(cats.map(function (cat) {
			return categoryCards(cat).catch(function () { return null; });
		})).then(function (lists) {
			if (lists.every(function (l) { return l === null; })) throw new Error('목록을 불러오지 못함');
			var seen = {};
			var items = [];
			lists.forEach(function (arr) {
				(arr || []).forEach(function (item) {
					if (item.sno && seen[item.sno]) return;
					if (item.sno) seen[item.sno] = true;
					item.order = items.length;
					items.push(item);
				});
			});
			if (cats.length > 1) items.sort(function (a, b) { return (b.sno - a.sno) || (a.order - b.order); });
			return items.slice(0, MAX_CARDS).map(function (item) { return item.card; });
		});
		cache[name] = job;
		job.catch(function () { delete cache[name]; }); // 실패한 탭은 다음에 다시 시도
		return job;
	}

	function message(text) {
		grid.innerHTML = '';
		var p = document.createElement('p');
		p.className = 'case-main-empty';
		p.textContent = text;
		grid.appendChild(p);
	}

	function show(name) {
		active = name;
		Array.prototype.forEach.call(tabsWrap.querySelectorAll('button'), function (btn) {
			var on = btn.getAttribute('data-tab') === name;
			btn.classList.toggle('on', on);
			btn.setAttribute('aria-selected', on ? 'true' : 'false');
			btn.setAttribute('tabindex', on ? '0' : '-1');
		});
		grid.classList.add('is-loading');
		tabCards(name).then(function (cards) {
			if (active !== name) return; // 그 사이 다른 탭을 눌렀으면 무시
			grid.classList.remove('is-loading');
			if (!cards.length) return message('등록된 구축사례가 없습니다.');
			grid.innerHTML = '';
			cards.forEach(function (card) { grid.appendChild(card.cloneNode(true)); });
		}, function (e) {
			if (active !== name) return;
			grid.classList.remove('is-loading');
			warn('불러오기 실패: ' + (e && e.message));
			message('구축사례를 불러오지 못했습니다. 잠시 후 다시 선택해 주세요.');
		});
	}

	function buildTabs() {
		var names = ['전체'].concat(groups.map(function (g) { return g.name; }));
		names.forEach(function (name) {
			var btn = document.createElement('button');
			btn.type = 'button';
			btn.setAttribute('role', 'tab');
			btn.setAttribute('data-tab', name);
			btn.textContent = name;
			btn.addEventListener('click', function () { if (name !== active) show(name); });
			// 마우스를 올리면 미리 불러와 둔다
			btn.addEventListener('mouseenter', function () { tabCards(name).catch(function () {}); });
			tabsWrap.appendChild(btn);
		});
		// 키보드: 좌우 화살표로 탭 이동
		tabsWrap.addEventListener('keydown', function (e) {
			if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
			var btns = Array.prototype.slice.call(tabsWrap.querySelectorAll('button'));
			var i = btns.indexOf(document.activeElement);
			if (i < 0) return;
			var next = btns[(i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length];
			next.focus();
			next.click();
			e.preventDefault();
		});
	}

	// 전체 목록 1쪽에서 말머리 목록(검색창 선택박스)과 전체 탭 카드를 한 번에 얻는다
	var firstUrl = categoryUrl('');
	fetchList(firstUrl).then(function (doc) {
		var names = [];
		var select = doc.querySelector(".board_search_box select[name='category']");
		if (select) {
			Array.prototype.forEach.call(select.options, function (option) {
				if (option.value) names.push(option.value);
			});
		}
		useCategory = names.length > 0;
		groups = shared.groupsFor(names);
		var cards = parseCards(doc, new URL(firstUrl, location.href).href);
		if (!cards.length) {
			warn('카드를 하나도 찾지 못해 숨김 — 게시판 목록 스킨의 카드 구조(.board_list_gallery li .gallery_cont)가 바뀌었는지 확인하세요');
			return;
		}
		cache['전체'] = Promise.resolve(cards.slice(0, MAX_CARDS).map(function (item) { return item.card; }));
		buildTabs();
		root.classList.add('is-ready');
		show('전체');
	}).catch(function (e) { warn('불러오기 실패: ' + (e && e.message)); });
})();
