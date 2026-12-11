/* 구축사례 게시판 카테고리 탭
 * 관리자에서 글마다 고르는 "말머리"는 자세하게(서버·UPS·전자칠판 …) 두고, 사이트 탭은 아래 6개 묶음으로 보여 준다.
 *   - TAB_GROUPS 에 없는 말머리(새로 추가한 말머리 포함)는 모두 "기타" 탭에 들어간다.
 *   - 말머리 하나짜리 탭은 게시판 기본 목록(category=)으로 연결해 페이지 이동을 서버가 처리한다.
 *   - 말머리 여러 개짜리 탭(GPU서버·기타)은 게시판이 한 번에 하나만 거를 수 있어서,
 *     각 말머리 목록을 모두 불러와 최신순으로 합친 뒤 화면에서 페이지를 나눈다 (caseGroup=, casePage=).
 * 말머리가 꺼져 있으면 제목 앞의 [서버] 같은 글자로 제목 검색(searchField=subject)을 한다. */
(function () {
	var BOARD_ID = 'Constructioncase';
	var TAB_GROUPS = [
		{ name: 'GPU서버', cats: ['GPU서버', '서버'] },
		{ name: '워크스테이션', cats: ['워크스테이션'] },
		// 지금 관리자 말머리(데스크탑(기타)·화상회의(기타))도 함께 묶어 두면, 관리자 말머리 이름을 바꾸기 전에도 새 탭이 동작한다
		{ name: 'HP 데스크탑/노트북', cats: ['HP 데스크탑/노트북', '데스크탑(기타)'] },
		{ name: '화상회의 솔루션', cats: ['화상회의 솔루션', '화상회의(기타)'] },
		{ name: '네트워크/방화벽', cats: ['네트워크/방화벽'] },
		{ name: '스토리지', cats: ['스토리지'] },
		{ name: '기타', rest: true }
	];

	// 관리자 말머리 목록(names)으로 탭 묶음을 만든다. 말머리가 꺼져 있으면(names 가 비면) 제목 검색용 이름을 쓴다
	function groupsFor(names) {
		var useCat = names.length > 0;
		var grouped = [];
		TAB_GROUPS.forEach(function (g) {
			if (!g.rest) grouped = grouped.concat(g.cats);
		});
		return TAB_GROUPS.map(function (g) {
			var cats;
			if (!useCat) cats = [g.rest ? g.name : g.cats[0]];
			else if (g.rest) cats = names.filter(function (n) { return grouped.indexOf(n) < 0; });
			else cats = g.cats.filter(function (n) { return names.indexOf(n) >= 0; });
			return { name: g.name, cats: cats };
		}).filter(function (g) { return g.cats.length > 0; });
	}

	// 메인 구축사례 탭(case_main.js)도 같은 묶음 규칙을 쓴다
	window.itketCaseTabs = { BOARD_ID: BOARD_ID, groupsFor: groupsFor };

	var params = new URLSearchParams(location.search);
	if (params.get('bdId') !== BOARD_ID) return;

	// 묶음 탭으로 들어온 경우, 스크립트가 목록을 바꿀 때까지 기본(전체) 목록이 잠깐 보이지 않게 가린다
	if (params.get('caseGroup')) document.documentElement.classList.add('case-group-loading');

	var categorySelect = null;
	var useCategory = false;
	var groups = [];

	function readCategories() {
		categorySelect = document.querySelector(".board_search_box select[name='category']");
		var names = [];
		if (categorySelect) {
			Array.prototype.forEach.call(categorySelect.options, function (option) {
				if (option.value) names.push(option.value);
			});
		}
		useCategory = names.length > 0;
		groups = groupsFor(names);
	}

	function findGroup(name) {
		for (var i = 0; i < groups.length; i++) if (groups[i].name === name) return groups[i];
		return null;
	}

	// 말머리 하나의 게시판 목록 주소
	function categoryUrl(cat) {
		var url = '/board/list.php?bdId=' + BOARD_ID;
		if (!cat) return url;
		if (useCategory) return url + '&category=' + encodeURIComponent(cat);
		return url + '&searchField=subject&searchWord=' + encodeURIComponent('[' + cat + ']');
	}

	// 탭 주소: 전체 / 말머리 하나 / 묶음
	function tabUrl(name) {
		if (name === '전체') return categoryUrl('');
		var g = findGroup(name);
		if (!g) return categoryUrl('');
		if (g.cats.length === 1) return categoryUrl(g.cats[0]);
		return '/board/list.php?bdId=' + BOARD_ID + '&caseGroup=' + encodeURIComponent(g.name);
	}

	function currentTab() {
		var group = params.get('caseGroup');
		if (group) return findGroup(group) ? group : null;
		var word = params.get('searchWord') || '';
		var cat = '';
		if (useCategory) {
			if (word) return null;
			cat = params.get('category') || '';
		} else {
			if (!word) return '전체';
			if (params.get('searchField') !== 'subject') return null;
			var match = word.match(/^\[(.+)\]$/);
			cat = match ? match[1] : '';
			if (!cat) return null;
		}
		if (!cat) return '전체';
		for (var i = 0; i < groups.length; i++) {
			if (groups[i].cats.indexOf(cat) >= 0) return groups[i].name;
		}
		return null;
	}

	// 카드 말머리 표시: 예전 글은 제목이 이미 [서버] 같은 말머리로 시작하므로 말머리 표시를 빼서 예전 모습 그대로 둔다
	function tidyCardLabels() {
		Array.prototype.forEach.call(document.querySelectorAll('.board_list_gallery .board_tit'), function (tit) {
			var em = tit.querySelector('em');
			var strong = tit.querySelector('strong');
			if (!em || !strong) return;
			var label = em.textContent.trim();
			var clean = cleanLabel(label);
			if (!clean || /^\s*\[/.test(strong.textContent)) em.parentNode.removeChild(em);
			else em.textContent = clean;
		});
	}

	// 상단 공지 줄의 말머리 칸도 카드와 같은 규칙으로 정리한다
	function tidyNoticeLabels() {
		Array.prototype.forEach.call(document.querySelectorAll('.board_list_table tr'), function (tr) {
			var tit = tr.querySelector('.board_tit');
			Array.prototype.forEach.call(tr.children, function (td) {
				if (td === tit) return;
				var text = td.textContent.trim();
				if (!/^\[[^\]]*\]$/.test(text)) return;
				var clean = cleanLabel(text);
				if (!clean || (tit && /^\s*\[/.test(tit.textContent))) td.textContent = '';
				else td.textContent = clean;
			});
		});
	}

	// 관리자 말머리의 "UPS(기타)" 같은 꼬리표는 관리자 안내용이라 사이트에서는 "[UPS]"로 보여 준다.
	// "직접입력(기타)"는 관리자가 제목에 분류를 직접 적는 용도라 사이트에는 표시하지 않는다 (빈 값 반환).
	function cleanLabel(label) {
		var clean = label.replace(/\s*\(기타\)\s*\]$/, ']');
		return clean === '[]' || clean === '[직접입력]' ? '' : clean;
	}

	// 탭이 대신하므로 검색창의 말머리 선택박스는 숨긴다 (값은 그대로 둬서 검색이 현재 말머리 안에서 된다)
	function hideCategorySelect() {
		if (!categorySelect) return;
		categorySelect.style.display = 'none';
		var chosen = categorySelect.nextElementSibling;
		if (chosen && /chosen-container/.test(chosen.className)) chosen.style.display = 'none';
	}

	function build() {
		var list = document.querySelector('.board_list_gallery');
		if (!list || document.querySelector('.case-cat-tab')) {
			document.documentElement.classList.remove('case-group-loading');
			return;
		}
		readCategories();
		tidyCardLabels();
		tidyNoticeLabels();
		hideCategorySelect();
		var active = currentTab();
		var tabNames = ['전체'].concat(groups.map(function (g) { return g.name; }));

		var nav = document.createElement('nav');
		nav.className = 'case-cat-tab';
		nav.setAttribute('aria-label', '구축사례 카테고리');
		var ul = document.createElement('ul');
		tabNames.forEach(function (name) {
			var li = document.createElement('li');
			var a = document.createElement('a');
			a.href = tabUrl(name);
			a.appendChild(document.createTextNode(name));
			a.appendChild(countBadge(name));
			if (name === active) {
				a.className = 'on';
				a.setAttribute('aria-current', 'page');
			}
			li.appendChild(a);
			ul.appendChild(li);
		});
		nav.appendChild(ul);

		// 모바일(768px 이하)에서는 탭 대신 드롭다운으로 보인다 (표시 전환은 board.css)
		// 기본 select 는 펼친 목록을 꾸밀 수 없어 버튼 + 목록으로 직접 만든다
		nav.appendChild(buildDropdown(tabNames, active));

		list.parentNode.insertBefore(nav, list);

		// 탭으로 들어온 경우 검색창에 [서버] 같은 말머리가 그대로 보이지 않게 비운다
		if (active && active !== '전체') {
			var input = document.querySelector(".board_search_box input[name='searchWord']");
			if (input && input.value === params.get('searchWord')) input.value = '';
		}

		// 검색창·공지 영역(.board_search_box)은 absolute 라 목록 위에 겹친다 → 탭을 그 아래로 내린다 (margin 은 부모 밖으로 겹쳐져 검색창까지 같이 내려가므로 padding 사용)
		placeBelowSearch(nav);
		var timer;
		window.addEventListener('resize', function () {
			clearTimeout(timer);
			timer = setTimeout(function () { placeBelowSearch(nav); }, 150);
		});
		window.addEventListener('load', function () { placeBelowSearch(nav); });

		var group = params.get('caseGroup') && findGroup(params.get('caseGroup'));
		if (group) renderGroup(group, list);
		else document.documentElement.classList.remove('case-group-loading');

		loadCounts();
	}

	/* ---------- 게시판 목록 불러오기 ---------- */

	// 한꺼번에 많이 요청하면 서버가 일부를 거절하므로 동시에 3개까지만 보내고, 실패하면 한 번 더 시도한다
	var MAX_PARALLEL = 3;
	var running = 0;
	var waiting = [];

	function runNext() {
		while (running < MAX_PARALLEL && waiting.length) {
			var job = waiting.shift();
			running++;
			job().then(function () { running--; runNext(); }, function () { running--; runNext(); });
		}
	}

	function fetchOnce(url) {
		return fetch(url, { credentials: 'same-origin' }).then(function (res) {
			if (!res.ok) throw new Error('HTTP ' + res.status);
			return res.text();
		});
	}

	function fetchDoc(url) {
		return new Promise(function (resolve, reject) {
			waiting.push(function () {
				var p = fetchOnce(url).catch(function () { return fetchOnce(url); });
				p.then(resolve, reject);
				return p;
			});
			runNext();
		}).then(function (html) { return new DOMParser().parseFromString(html, 'text/html'); });
	}

	function cardItems(doc) {
		return Array.prototype.slice.call(doc.querySelectorAll('.board_list_gallery > ul > li')).filter(function (li) {
			return li.querySelector('.gallery_cont');
		});
	}

	function lastPage(doc) {
		var last = 1;
		Array.prototype.forEach.call(doc.querySelectorAll('.pagination a'), function (a) {
			var m = ((a.getAttribute('href') || '') + ' ' + (a.getAttribute('onclick') || '')).match(/[?&]page=(\d+)/);
			if (m) last = Math.max(last, parseInt(m[1], 10));
		});
		return last;
	}

	// 카드 안 모든 링크의 href·onclick 에서 글 번호를 찾는다 (case_main.js 의 postSno 와 같은 규칙).
	// 게시판 스킨의 링크 형식이 바뀌어도 동작하도록 여러 형식을 인식한다:
	//   href="javascript:gd_btn_view('id', 129, 'y')" / onclick="gd_btn_view(…)" / href="…view.php?…&sno=129"
	function postSno(li) {
		var links = li.querySelectorAll('a');
		for (var i = 0; i < links.length; i++) {
			var text = (links[i].getAttribute('href') || '') + ' ' + (links[i].getAttribute('onclick') || '');
			var m = text.match(/gd_btn_view\(\s*['"][^'"]*['"]\s*,\s*['"]?(\d+)/) || text.match(/[?&]sno=(\d+)/);
			if (m) return parseInt(m[1], 10);
		}
		return 0;
	}

	// 말머리 하나의 모든 쪽을 불러와 카드 목록을 돌려준다
	function fetchAllItems(cat) {
		var url = categoryUrl(cat);
		return fetchDoc(url).then(function (doc) {
			var items = cardItems(doc);
			var last = lastPage(doc);
			var rest = [];
			for (var p = 2; p <= last; p++) rest.push(fetchDoc(url + '&page=' + p).then(cardItems));
			return Promise.all(rest).then(function (pages) {
				pages.forEach(function (more) { items = items.concat(more); });
				return items;
			});
		});
	}

	// 목록 1쪽의 카드 수와 마지막 쪽 번호로 전체 글 수를 계산한다 (마지막 쪽은 한 번 더 불러옴)
	function countCategory(cat) {
		var url = categoryUrl(cat);
		return fetchDoc(url).then(function (doc) {
			var perPage = cardItems(doc).length;
			var last = lastPage(doc);
			if (last <= 1) return perPage;
			return fetchDoc(url + '&page=' + last).then(function (lastDoc) {
				return (last - 1) * perPage + cardItems(lastDoc).length;
			});
		});
	}

	/* ---------- 묶음 탭 목록 (GPU서버·기타) ---------- */

	function renderGroup(group, list) {
		var ulList = list.querySelector('ul');
		var perPage = (ulList && ulList.children.length) || 8;
		var page = Math.max(1, parseInt(params.get('casePage'), 10) || 1);
		var pager = document.querySelector('.board_zone_list .pagination');

		Promise.all(group.cats.map(function (cat) {
			return fetchAllItems(cat).catch(function () { return []; });
		})).then(function (lists) {
			var seen = {};
			var items = [];
			var missed = 0;
			lists.forEach(function (arr) {
				arr.forEach(function (li) {
					var sno = postSno(li);
					// 글 번호를 못 찾아도 카드를 버리지 않는다 (중복 판별은 제목으로, 순서는 불러온 순서)
					var tit = li.querySelector('.board_tit');
					var key = sno ? 'sno:' + sno : 'tit:' + (tit ? tit.textContent.replace(/\s+/g, ' ').trim() : items.length);
					if (!sno) missed++;
					if (seen[key]) return;
					seen[key] = true;
					items.push({ sno: sno, li: li, order: items.length });
				});
			});
			if (missed && window.console && console.warn) {
				console.warn('[구축사례 탭] 글 번호를 못 찾은 카드 ' + missed + '개 — 게시판 목록 스킨의 링크 형식이 바뀌었는지 확인하세요');
			}
			// 최신 글(번호 큰 순) 먼저, 번호를 모르는 카드는 뒤에 불러온 순서대로
			items.sort(function (a, b) { return (b.sno - a.sno) || (a.order - b.order); });
			var pages = Math.max(1, Math.ceil(items.length / perPage));
			if (page > pages) page = pages;

			if (!ulList) {
				ulList = document.createElement('ul');
				list.innerHTML = '';
				list.appendChild(ulList);
			}
			ulList.innerHTML = '';
			items.slice((page - 1) * perPage, page * perPage).forEach(function (item) {
				ulList.appendChild(document.importNode(item.li, true));
			});
			if (!items.length) list.innerHTML = '게시글이 존재하지 않습니다.';
			tidyCardLabels();
			if (pager) pager.innerHTML = groupPagination(group.name, page, pages);
		}).then(function () {
			document.documentElement.classList.remove('case-group-loading');
		}, function () {
			document.documentElement.classList.remove('case-group-loading');
		});
	}

	// 게시판 기본 페이지 번호와 같은 모양(최대 10쪽씩, 다음·맨뒤)으로 만든다
	function groupPagination(name, page, pages) {
		if (pages <= 1) return '';
		function href(p) {
			return '/board/list.php?bdId=' + BOARD_ID + '&caseGroup=' + encodeURIComponent(name) + '&casePage=' + p;
		}
		var start = Math.floor((page - 1) / 10) * 10 + 1;
		var end = Math.min(pages, start + 9);
		var html = '<ul>';
		if (start > 1) {
			html += '<li class="btn_page btn_page_first"><a aria-label="First" href="' + href(1) + '">맨앞</a></li>';
			html += '<li class="btn_page btn_page_prev"><a aria-label="Previous" href="' + href(start - 1) + '">이전</a></li>';
		}
		for (var p = start; p <= end; p++) {
			html += p === page ? '<li class="on"><span>' + p + '</span></li>' : '<li><a href="' + href(p) + '">' + p + '</a></li>';
		}
		if (end < pages) {
			html += '<li class="btn_page btn_page_next"><a aria-label="Next" href="' + href(end + 1) + '">다음</a></li>';
			html += '<li class="btn_page btn_page_last"><a aria-label="Last" href="' + href(pages) + '">맨뒤</a></li>';
		}
		return html + '</ul>';
	}

	/* ---------- 탭 글 수 배지 ---------- */

	// 처음엔 비어 있다가 loadCounts 가 채운다
	function countBadge(name) {
		var badge = document.createElement('span');
		badge.className = 'case-cat-count';
		badge.setAttribute('data-cat', name);
		return badge;
	}

	function showCounts(counts) {
		Array.prototype.forEach.call(document.querySelectorAll('.case-cat-count'), function (badge) {
			var n = counts[badge.getAttribute('data-cat')];
			if (typeof n !== 'number') return;
			badge.textContent = n;
			badge.setAttribute('aria-label', n + '건');
			badge.classList.add('is-ready');
		});
	}

	// 같은 브라우저에서는 10분 동안 저장해 둔 숫자를 쓴다
	var COUNT_CACHE_KEY = 'caseCatCounts';
	var COUNT_CACHE_MS = 10 * 60 * 1000;

	function loadCounts() {
		var cats = [];
		groups.forEach(function (g) { cats = cats.concat(g.cats); });
		var cacheId = (useCategory ? 'category' : 'subject') + ':' + groups.map(function (g) {
			return g.name + '=' + g.cats.join(',');
		}).join('|');
		try {
			var cached = JSON.parse(sessionStorage.getItem(COUNT_CACHE_KEY) || 'null');
			if (cached && cached.id === cacheId && Date.now() - cached.t < COUNT_CACHE_MS) {
				showCounts(cached.counts);
				return;
			}
		} catch (e) {}
		var jobs = [countCategory('')].concat(cats.map(countCategory));
		Promise.all(jobs.map(function (job) {
			return job.catch(function () { return null; });
		})).then(function (values) {
			var byCat = {};
			cats.forEach(function (cat, i) { byCat[cat] = values[i + 1]; });
			var counts = {};
			if (typeof values[0] === 'number') counts['전체'] = values[0];
			groups.forEach(function (g) {
				var sum = 0;
				var ok = true;
				g.cats.forEach(function (cat) {
					if (typeof byCat[cat] === 'number') sum += byCat[cat];
					else ok = false;
				});
				if (ok) counts[g.name] = sum;
			});
			showCounts(counts);
			try {
				sessionStorage.setItem(COUNT_CACHE_KEY, JSON.stringify({ id: cacheId, t: Date.now(), counts: counts }));
			} catch (e) {}
		});
	}

	/* ---------- 모바일 드롭다운 ---------- */

	function buildDropdown(tabNames, active) {
		var wrap = document.createElement('div');
		wrap.className = 'case-cat-dd';

		var button = document.createElement('button');
		button.type = 'button';
		button.className = 'case-cat-dd-btn';
		button.setAttribute('aria-haspopup', 'true');
		button.setAttribute('aria-expanded', 'false');
		var caption = document.createElement('span');
		caption.className = 'case-cat-dd-caption';
		caption.textContent = '카테고리';
		var label = document.createElement('span');
		label.className = 'case-cat-dd-label';
		label.textContent = active || '검색 결과';
		var arrow = document.createElement('span');
		arrow.className = 'case-cat-dd-arrow';
		arrow.setAttribute('aria-hidden', 'true');
		button.appendChild(caption);
		button.appendChild(label);
		if (active) button.appendChild(countBadge(active));
		button.appendChild(arrow);

		var panel = document.createElement('ul');
		panel.className = 'case-cat-dd-list';
		tabNames.forEach(function (name) {
			var li = document.createElement('li');
			var a = document.createElement('a');
			a.href = tabUrl(name);
			var text = document.createElement('span');
			text.className = 'case-cat-dd-name';
			text.textContent = name;
			a.appendChild(text);
			a.appendChild(countBadge(name));
			if (name === active) {
				a.className = 'on';
				a.setAttribute('aria-current', 'page');
			}
			li.appendChild(a);
			panel.appendChild(li);
		});

		function setOpen(open) {
			wrap.classList.toggle('is-open', open);
			button.setAttribute('aria-expanded', open ? 'true' : 'false');
		}
		button.addEventListener('click', function () {
			setOpen(!wrap.classList.contains('is-open'));
		});
		document.addEventListener('click', function (e) {
			if (!wrap.contains(e.target)) setOpen(false);
		});
		document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape' && wrap.classList.contains('is-open')) {
				setOpen(false);
				button.focus();
			}
		});

		wrap.appendChild(button);
		wrap.appendChild(panel);
		return wrap;
	}

	function placeBelowSearch(nav) {
		var box = document.querySelector('.board_search_box');
		nav.style.paddingTop = '';
		if (!box || getComputedStyle(box).position !== 'absolute') return;
		var overlap = box.getBoundingClientRect().bottom - nav.getBoundingClientRect().top;
		if (overlap > -16) nav.style.paddingTop = Math.ceil(overlap + 16) + 'px';
	}

	// 게시글 보기 화면: 제목이 이미 [말머리]로 시작하는 예전 글은 앞의 말머리 표시를 뺀다
	function tidyViewTitle() {
		var h3 = document.querySelector('.board_view_tit h3');
		var span = h3 && h3.querySelector('.board_category');
		if (!span) return;
		var label = span.textContent.trim();
		var rest = h3.textContent.replace(span.textContent, '');
		var clean = cleanLabel(label);
		if (!clean || /^\s*\[/.test(rest)) span.parentNode.removeChild(span);
		else span.textContent = clean;
	}

	function init() {
		tidyViewTitle();
		build();
	}

	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
	else init();
})();
