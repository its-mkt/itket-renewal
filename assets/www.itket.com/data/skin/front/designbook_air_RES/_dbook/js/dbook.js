var frmPath = location.pathname;
var frmSearch = location.search;
var frmPathSearch = location.pathname + location.search;

/* 스크롤바 동작코드 */
let scrollTimeout;

window.addEventListener('scroll', () => {
  document.documentElement.classList.add('scrolling');

  clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(() => {
    document.documentElement.classList.remove('scrolling');
  }, 800); // 스크롤 멈춘 후 0.8초 뒤에 스크롤바 숨김
});

/* 상단 고정 */
function showHeader() {
	var headH = $("#header").height();
	if ($(window).scrollTop() > headH) {
		$("#header").addClass("fixed");
	} else {
		$("#header").removeClass("fixed");
	}
}
$(document).ready(function(){
	let lastScroll = 0;
	const header = $("#header");

	// 스크롤 이벤트
	$(window).on("scroll", function() {
		let scroll = $(window).scrollTop();

		// 1300px 이하: 스크롤 시 fixed 고정만 처리
		if ($(window).width() <= 1300) {
			if (scroll > 0) {
				header.addClass("fixed").removeClass("scroll-down");
			} else {
				header.removeClass("fixed scroll-down");
			}
			lastScroll = scroll;
			return;
		}

		// 1300px 초과: 스크롤 방향 감지
		if (scroll === 0) {
			header.removeClass("scroll-down fixed");
		} else if (scroll > lastScroll) {
			header.addClass("scroll-down").removeClass("fixed");
		} else {
			header.addClass("fixed").removeClass("scroll-down");
		}

		lastScroll = scroll;
	});

	// resize 시 처리
	$(window).on("resize", function() {
		let scroll = $(window).scrollTop();
		if ($(window).width() <= 1300) {
			if (scroll > 0) {
				header.addClass("fixed").removeClass("scroll-down");
			} else {
				header.removeClass("fixed scroll-down");
			}
		}
	});

	// 초기 실행
	$(window).trigger("scroll");
});
$(document).ready(function(){

	/* 상단 고정 */
	//$(window).scroll(showHeader);
	//showHeader();

	/* 회원 하위메뉴 드롭다운 */
	$("#header .top-account > ul > li").each(function(){
		$(this).mouseenter(function(){
			$(this).find(".mypage-sub").show();
		}).mouseleave(function(){
			$(this).find(".mypage-sub").hide();
		});
	});

    /* 상단으로 */
	$(".top-btn").click(function(e){
		$("html, body").animate({ scrollTop : 0 }, 600);
		e.preventDefault();
	});
	/* 하단으로 */
	$(".down-btn").click(function(e){
		var position = $("#footer").offset();
		$("html, body").animate({ scrollTop: position.top }, 600);		
		e.preventDefault();
	});

	/* 검색 창 : 열림 & 닫힘 */
	$('.top-account .search a').click(function(e){
		$('.search-layer').addClass('on');
		$('body').css('overflow','hidden');
		e.preventDefault();
	});
	$('.search-layer .search-close-btn').click(function(e){
		$('.search-layer').removeClass('on');	
		$('body').css('overflow','');
		e.preventDefault();
	});

	/* 상품 목록 */
	if ( $('.body-goods-list, .body-goods-search, .body-goods-main').length ) {
		// 상품 정렬
		$('.sort-select em').click(function(){			
			$(this).toggleClass('on');
			$(this).next().slideToggle(200);
		});

		if(frmSearch.indexOf('sort=') > -1){
			setTimeout(function(){
				$('.sort-select em').text($('.sort-select label.on').text());
			}, 1);

		}
	}

});

/* 우측 퀵메뉴 */
// 모든 sticky-button 요소를 가져와서 각각 처리
document.addEventListener('DOMContentLoaded', function() {
    const menuBtn = document.querySelector('.q_menu_btn');
    const menu    = document.querySelector('.q_menu');
    const img     = menuBtn.querySelector('img');

    const openImg  = 'assets/www.itket.com/data/skin/front/designbook_air_RES/_dbook/img/quickmenu_icon.png';
    const closeImg = 'assets/www.itket.com/data/skin/front/designbook_air_RES/_dbook/img/quickmenu_close_icon.png';

    menuBtn.addEventListener('click', function () {
        const isActive = menu.classList.toggle('active');
        img.src = isActive ? closeImg : openImg;
    });
});


	//퀵메뉴 안내 멘트 사라짐
document.addEventListener('DOMContentLoaded', function () {
    // 🔥 새로고침 시 상태 초기화
    sessionStorage.removeItem('qMenuHidden');

    const btn = document.querySelector('.sticky-button p.q_menu_btn');
    const span = btn ? btn.querySelector('span') : null;

    if (!btn || !span) return;

    btn.addEventListener('click', function () {
        span.classList.add('is-hidden');
        sessionStorage.setItem('qMenuHidden', 'true');
    });
});

	//탄소계산기 안내 멘트 사라짐
document.addEventListener('DOMContentLoaded', function () {
    // 1. 🔥 새로고침 시 상태 초기화 (기존 로직 유지)
    sessionStorage.removeItem('carbonMenuHidden');

    // 2. 선택자 업데이트: .carbon_footprint 내부의 a 태그와 span 태그
    const carbonBtn = document.querySelector('.carbon_footprint a');
    const carbonSpan = carbonBtn ? carbonBtn.querySelector('span') : null;

    if (!carbonBtn || !carbonSpan) return;

    // 3. 클릭 이벤트 리스너
    carbonBtn.addEventListener('click', function (e) {
        // 안내 멘트 숨김 처리
        carbonSpan.classList.add('is-hidden');
        
        // 세션 스토리지에 숨김 상태 기록
        sessionStorage.setItem('carbonMenuHidden', 'true');
        
        // 참고: 만약 클릭 시 바로 페이지 이동을 막고 효과를 확인하려면 e.preventDefault()를 쓸 수 있으나, 
        // 보통은 이동과 동시에 상태만 저장합니다.
    });
});