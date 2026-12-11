/* 메인 애니메이션 */
function animateM($item){
	var scrollTop = $(window).scrollTop() + $(window).height()/7*6;
	if ($item.length){
		if (scrollTop > $item.offset().top) {
			$item.addClass('motion');
		}
	}
}
function showDiv(){
	var mainDivEl = $('.main-wrap > div');
	for (var i = 0; i < mainDivEl.length; i++) {
		animateM( mainDivEl.eq(i) );
	}
}
function mainSizeListener() {
	if ( $(window).outerWidth() <= 768) {
		prdRank();

	} else {
		prdRankUnset();
	}
}

/* 랭킹 토글 */
function prdRank() {
	$('.main-prd1 .goods_list_cont > div > div').each(function() {
		var $item = $(this).find('> ul > li');
		$item.eq(0).addClass('active').siblings().removeClass('active').parent('ul').siblings().find('li').removeClass('active');

		$(this).find('> ul > li').on('click',function() {
			$(this).addClass('active').siblings().removeClass('active').parent('ul').siblings().find('li').removeClass('active');
		});
	});
}
function prdRankUnset() {
	$('.main-prd1 .goods_list_cont > div > div > ul > li').removeClass('active');
}

$(window).resize(function(){
	mainSizeListener();
});
$(window).scroll(function () {
	showDiv(); 
});

function togglePartnersSwiper() {
  $('.main-partners').each(function () {
    var $this = $(this);
    var swiperContainer = $this.find('.swiper-container');
    if (swiperContainer.length > 0) {
 	 var swiperInstance = swiperContainer[0].swiper; // Swiper 인스턴스 가져오기

    if (window.innerWidth <= 768) {
      if (!swiperInstance) {
        new Swiper(swiperContainer[0], {
          spaceBetween: 20,
          slidesPerView: "auto",
          speed: 2000,
          loop: true,
          navigation: {
            nextEl: $this.find('.swiper-button-next')[0],
            prevEl: $this.find('.swiper-button-prev')[0],
          },
          grabCursor: true,
          autoplay: {
            delay: 2000,
            disableOnInteraction: false,
          },
          observer: true,
          observeParents: true,
        });
      }
    } else if (swiperInstance) {
      swiperInstance.destroy(true, true);
    }
	}
  });
}

// 실행 및 리사이즈 이벤트
$(document).ready(togglePartnersSwiper);
$(window).on('resize', () => setTimeout(togglePartnersSwiper, 300));


$(document).ready(function(){
	showDiv(); 
	mainSizeListener();
	
	/* 메인 비주얼 */
	$(".main-visual").each(function() {

		$(".main-visual .slider-wrap").each(function() {
			var $wrap = $(this);
			$wrap.find("> div").each(function(i) {
				var title = $(".slider-nav > li").eq(i).html();
				$(this).append(title);
			});
		});

		/* 인덱싱 & 프로그래스바 */
		var num = function(str) 		
		{		
			if (str < 10)	
				return '0' + parseInt(str);
			else	
				return parseInt(str);
		}		
		var $mainSlide = $(this).find('.visual-slider');
		var progressBar = $(this).find('#progress');

		$(this).find('.current').text('01');
		$mainSlide
		.on('init', function(event, slick) {	
			$(this).find('.total').text(num('04'));
		})
		.on('afterChange',function(){
			progressBar.addClass('progress-ani');
		})
		.on('beforeChange', function(event, slick, currentSlide, nextSlide) {	
			$(this).find('.current').text(num(nextSlide + 1));
			progressBar.removeClass('progress-ani');	
		});

		/* 일시정지 & 재생 버튼 */
		$(this).find(".slick-pause > span").click(function() {
			$(this).hide().siblings("span").show();
			if ( $(this).attr('id') == 'pauser') {
				$mainSlide.find('.slider-wrap').slick('slickPause');
				progressBar.css({'animation-play-state':'paused'});
			} else {
				$mainSlide.find('.slider-wrap').slick('slickPlay');
				progressBar.css({'animation-play-state':'running'});
			}
		});

	});
	/* 메인 비주얼 스크롤 버튼 */
	$('.main-visual-scr').click(function(){
		if ($(".main-wrap").length)	{
			var mainWrap =$(".main-wrap").offset().top;
		}
		$("html, body").animate({ scrollTop : mainWrap }, 600);
	});

	/* 비즈니스 */
	$('.main-bn-slide .swiper-container .swiper-slide').each(function(i) {
		var title = $('.main-bn-slide .slider-nav > li');
		//var idx = $(this).data('swiper-slide-index');
		$(this).append('<div class="tit">'+title.eq(i).html()+'</div>');
	});
			 
	/* STORY */
	$('.main-bn-rolling .mo-view .swiper-container .swiper-slide').each(function(i) {
		var title = $('.rolling-nav > li');
		//var idx = $(this).data('swiper-slide-index');
		$(this).find('a').append('<div class="tit">'+title.eq(i).html()+'</div>');
	});

	/* 신상품 */
	$('.main-prd-slide1').each(function() {
		var slideWrap = $(this).find('.item_basket_type > ul');
		var slideEl = slideWrap.children('li');
		if ( slideEl.length > 4 ) {
			$(this).find('.slide-control').show();
			var swiper = new Swiper($(this).find('.item_basket_type'), {
			  spaceBetween: 40,
			  slidesPerView: 'auto',
			  slidesOffsetAfter: 0,
			  loop: false,
			  navigation: {	
				nextEl: $(this).find('.swiper-button-next'),
				prevEl: $(this).find('.swiper-button-prev'),
			  },
			  breakpoints: {
				1240: {			
				  spaceBetween: 30,		
				  slidesPerView: 4,	
				  slidesOffsetAfter: 0,
				},
				1024: {			
				  spaceBetween: 20,		
				  slidesPerView: 3,	
				  slidesOffsetAfter: 0,
				},
				768: {			
				  spaceBetween: 20,		
				  slidesPerView: 1.8,	
				  slidesOffsetAfter: 20,
				},
			  },		
			});
		}
		$(this).find('.goods_list_cont > div > ul > li').each(function(i){
			
			//애니메이션 딜레이
			var num = 2;
			for (j=0;j<=i;j++) {
				num += 3;
			}
			$('.main-prd-slide1 .goods_list_cont > div > ul > li').eq(i).addClass('_transY ani'+num);
		});
	});
});

var tag = document.createElement('script');
tag.src = "https://www.youtube.com/iframe_api";
var firstScriptTag = document.getElementsByTagName('script')[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

$(function () {
	const serviceWrap = document.querySelector('.service-wrap');
	const serviceItem = gsap.utils.toArray('.service-items .swiper-slide');
	let maxWidth = 0;
	const getMaxWidth = () => {
		maxWidth = 0;
		serviceItem.forEach((items) => {
			maxWidth += items.offsetWidth;
		});
		var num = '';
		var winW = $(window).width();
		if( winW <= 1380 && winW > 1240 ){
			num = 3;
		}else if( winW <= 1240 && winW > 968 ){
			num = 2.5;
		}else if( winW <= 968 ){
			num = 2;
		}else{
			num = 3;
		}
		maxWidth += ($(".service-conts-wrap").outerWidth(true) / num);
	};

	getMaxWidth();
	ScrollTrigger.addEventListener("refreshInit", getMaxWidth);

	ScrollTrigger.matchMedia({
		"(min-width : 768px)" : function(){
			gsap.to(serviceItem, {
				x : () => `-${maxWidth - window.innerWidth}`,
				ease : "none",
				scrollTrigger : {
					trigger : ".main-box3",
					pin : true,
					scrub : 1,
					end : () => `+=${maxWidth / 3}`
				}
			});
		}
	});	
	window.addEventListener("resize", ScrollTrigger.update);

	const serviceConts = gsap.utils.toArray('.service-items .slick-slide');

	serviceConts.forEach(function(elem){
		ScrollTrigger.create({
			trigger : elem,
			start : "bottom 100%",
			onEnter : function(){
				$(elem).addClass("active");
			}
		});
	});

	gsap.set(".main-prd1", {scale : 0.8});

	let motion2 = gsap.timeline({
		scrollTrigger : {
			trigger : ".main-box2",
			pin : false,
			start : "bottom 20%",
			scrub : 2
		}
	});

	motion2.to(".main-prd1", {
		scale : 1,
		ease : "power2.out"
	});

	let inquiryItem = document.querySelector('.main-bn-rolling');
	ScrollTrigger.create({
		start : "top +5%",
		onEnter : function(){
			$(inquiryItem).addClass("active");
		}
	});
});

/* 메인 blur 요소 움직임 코드 */
document.addEventListener("DOMContentLoaded", () => {
    // 움직일 blur 요소들 선택
    const blurs = document.querySelectorAll(`
        .main-box .blur1, .main-box .blur2, .main-box .blur3, .main-box .blur4, .main-box .blur5,
        .main-box .blur6, .main-box .blur7, 
        .dbk-box .blur8, .dbk-box .blur9, .dbk-box .blur10, .dbk-box .blur11
    `);

    blurs.forEach((blur) => {
        let x = 0;
        let y = 0;
        let directionX = Math.random() > 0.5 ? 1 : -1;
        let directionY = Math.random() > 0.5 ? 1 : -1;
        const maxRange = 30; // 최대 이동 범위 ±30%

        function moveBlur() {
            // 랜덤하게 이동 방향 변경
            if (Math.random() > 0.5) directionX *= -1;
            if (Math.random() > 0.5) directionY *= -1;

            // 이동 거리 설정 (10%씩 이동)
            let newX = x + directionX * 10;
            let newY = y + directionY * 10;

            // 최대 범위를 초과하지 않도록 제한
            if (Math.abs(newX) > maxRange) newX = x - directionX * 10;
            if (Math.abs(newY) > maxRange) newY = y - directionY * 10;

            x = newX;
            y = newY;

            // CSS 적용 (부드러운 애니메이션)
            blur.style.transition = "transform 1s ease-in-out";
            blur.style.transform = `translate(${x}%, ${y}%)`;

            // 다음 움직임을 일정한 간격으로 실행
            setTimeout(moveBlur, Math.random() * 1500 + 1000); // 1초~2.5초 랜덤 실행
        }

        moveBlur();
    });
});

/* company 숫자_슬롯머신 */
document.addEventListener("DOMContentLoaded", function () {
    const numElements = document.querySelectorAll(".company_ele .num"); // 모든 .num 요소 선택
    const finalNumbers = [26, 200, 2, 750]; // 각 요소가 멈출 숫자 (순서대로 적용)

    let hasAnimated = false; // 한 번만 실행되도록

    function startSlotMachineAnimation() {
        if (hasAnimated) return;
        hasAnimated = true;

        numElements.forEach((numElement, index) => {
            let interval;

            function startSlotMachine(finalNumber) {
                interval = setInterval(() => {
                    numElement.textContent = Math.floor(Math.random() * 100); // 0~99까지 랜덤 숫자
                }, 50); // 0.07초마다 변경

                setTimeout(() => {
                    clearInterval(interval); // 3초 후 정지
                    numElement.textContent = finalNumber; // 지정된 숫자로 변경
                }, 700);
            }

            startSlotMachine(finalNumbers[index] || 0); // 지정된 숫자가 없으면 기본값 0
        });
    }

    // IntersectionObserver 사용
    const target = document.querySelector(".main-txt-bn");
    if (target) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    startSlotMachineAnimation();
                    observer.disconnect(); // 감지 중단 (한 번만 실행되도록)
                }
            });
        }, {
            threshold: 0.5, // 요소가 50% 이상 보일 때 실행
        });

        observer.observe(target);
    }
});

document.addEventListener("DOMContentLoaded", function () {
	const observerTarget = document.querySelector(".main-box .main-inner");
	const numberEls = observerTarget.querySelectorAll(".company_ele .num");
  
	// 고정 숫자 정의
	const finalNumbers = [26, 200, 2, 750];
  
	function startRandomAnimation() {
	  const duration = 1000; // 1초 동안 랜덤 숫자
	  const intervalTime = 50;
	  const startTime = performance.now();
  
	  const interval = setInterval(() => {
		numberEls.forEach(el => {
		  el.textContent = Math.floor(Math.random() * 100);
		});
  
		if (performance.now() - startTime >= duration) {
		  clearInterval(interval);
		  numberEls.forEach((el, idx) => {
			el.textContent = finalNumbers[idx];
		  });
		}
	  }, intervalTime);
	}
  
	const observer = new IntersectionObserver((entries, observer) => {
	  entries.forEach(entry => {
		if (entry.isIntersecting) {
		  startRandomAnimation();
		  observer.unobserve(entry.target); // 딱 한 번만 실행
		}
	  });
	}, {
	  threshold: 0.6, // 요소가 60% 보이면 실행
	});
  
	if (observerTarget) {
	  observer.observe(observerTarget);
	}
  });
  

/* hover, click시 숫자 랜덤 노출 */
document.addEventListener("DOMContentLoaded", function () {
    const elements = document.querySelectorAll(".company_ele");
    const finalNumbers = [26, 200, 2, 750];
    const bgColors = ["#ff5a7a", "#1a75ba", "#8e72d2", "#2fc784"];
    const mainBox = document.querySelector(".main-box");
    let currentInterval = null;
    let currentActive = null;
    let currentTimeout = null;

    function applyStyles(el, index) {
        el.style.borderRadius = "10px";
        el.style.backgroundColor = bgColors[index] || "transparent";

        const img = el.querySelector("img");
        if (img) {
            img.classList.add("active");
        }

        const title = el.querySelector("p.title_num");
        const content = el.querySelector("p.num_content");
        if (title) title.style.color = "#fff";
        if (content) content.style.color = "#fff";
    }

    function resetStyles(el, index) {
        el.style.border = "none";
        el.style.borderRadius = "0";
        el.style.backgroundColor = "transparent";

        const numEl = el.querySelector(".num");
        numEl.textContent = finalNumbers[index] || 0;

        const img = el.querySelector("img");
        if (img) {
            img.classList.remove("active");
        }

        const title = el.querySelector("p.title_num");
        const content = el.querySelector("p.num_content");
        if (title) title.style.color = "";
        if (content) content.style.color = "";
    }

    function startNumberAnimation(el, index) {
        const numEl = el.querySelector(".num");

        clearInterval(currentInterval);
        clearTimeout(currentTimeout);

        currentInterval = setInterval(() => {
            numEl.textContent = Math.floor(Math.random() * 100);
        }, 50);

        currentTimeout = setTimeout(() => {
            clearInterval(currentInterval);
            numEl.textContent = finalNumbers[index] || 0;
        }, 500);
    }

    function activateElement(el, index) {
        if (currentActive && currentActive !== el) {
            const prevIndex = Array.from(elements).indexOf(currentActive);
            resetStyles(currentActive, prevIndex);
        }

        currentActive = el;
        applyStyles(el, index);
        startNumberAnimation(el, index);
    }

    // ✅ 첫 번째 요소를 바로 활성화
    if (elements.length > 0) {
        activateElement(elements[0], 0);
    }

    elements.forEach((el, index) => {
        let hoverTimer;

        el.addEventListener("mouseenter", () => {
            clearTimeout(hoverTimer);
            hoverTimer = setTimeout(() => {
                activateElement(el, index);
            }, 50);
        });

        el.addEventListener("click", () => {
            clearTimeout(hoverTimer);
            activateElement(el, index);
        });
    });
});

/* 고객사 무한롤링 배너 */
document.addEventListener("DOMContentLoaded", function () {
    const ul = document.querySelector(".rolling-list");
    const speed = 0.5; // 느리게
    let offset = 0;
    let ticking = false;

    function animate() {
      if (!ticking) {
        requestAnimationFrame(() => {
          offset -= speed;
          ul.style.transform = `translateX(${offset}px)`;

          const firstItem = ul.children[0];
          const firstItemWidth = firstItem.offsetWidth + 80;

          if (-offset >= firstItemWidth) {
            // transition 잠깐 꺼서 순간 이동처럼 보이게 만들기
            ul.style.transition = "none";

            // 첫 li를 뒤로 보내고 offset 보정
            ul.appendChild(firstItem);
            offset += firstItemWidth;
            ul.style.transform = `translateX(${offset}px)`;

            // 다음 프레임에 다시 부드럽게 transition 켜기
            requestAnimationFrame(() => {
              ul.style.transition = "transform 0.05s linear"; // 거의 눈치 못 챌 정도로 짧게
            });
          }

          ticking = false;
        });

        ticking = true;
      }

      requestAnimationFrame(animate);
    }

    // 초기 설정
    ul.style.transition = "transform 0.05s linear";
    animate();
  });

  /* customer tab event */
$(document).ready(function(){
	$(".customer_logo").eq(0).show();
	$(".customer_logo").eq(0).siblings().hide();

	$(".tabs>ul>li").click(function(){
		$(this).addClass("on");
		$(this).siblings().removeClass("on");
	});
	$(".tabs>ul>li").eq(0).click(function(){
		$(".customer_logo").eq(0).show();
		$(".customer_logo").eq(0).siblings().hide();
	});
	$(".tabs>ul>li").eq(1).click(function(){
		$(".customer_logo").eq(1).show();
		$(".customer_logo").eq(1).siblings().hide();
	});
	$(".tabs>ul>li").eq(2).click(function(){
		$(".customer_logo").eq(2).show();
		$(".customer_logo").eq(2).siblings().hide();
	});
	$(".tabs>ul>li").eq(3).click(function(){
		$(".customer_logo").eq(3).show();
		$(".customer_logo").eq(3).siblings().hide();
	});
	$(".tabs>ul>li").eq(4).click(function(){
		$(".customer_logo").eq(4).show();
		$(".customer_logo").eq(4).siblings().hide();
	});
	$(".tabs>ul>li").eq(5).click(function(){
		$(".customer_logo").eq(5).show();
		$(".customer_logo").eq(5).siblings().hide();
	});
	$(".tabs>ul>li").eq(6).click(function(){
		$(".customer_logo").eq(6).show();
		$(".customer_logo").eq(6).siblings().hide();
	});
  $(".tabs>ul>li").eq(7).click(function(){
		$(".customer_logo").eq(7).show();
		$(".customer_logo").eq(7).siblings().hide();
	});
});

/* 고객사 prev, next 버튼 동작 코드 */
$(function () {
  const $tabs = $(".tabs ul li");
  const $logosWrap = $(".customer_logo");
  const $prev = $(".prev");
  const $next = $(".next");

  let currentGroup = 0;  // PC용
  let currentIndex = 0;  // 모바일용 (통합된 logo_flex index)
  let mergedData = {};   // 탭별 통합 li 저장

  function isMobile() {
    return window.innerWidth <= 768;
  }

  /* ✅ 탭별로 .logo_flex li 를 병합하는 함수 */
  function buildMergedList(tabIndex) {
    const $activeLogo = $logosWrap.eq(tabIndex);
    const $logoFlexAll = $activeLogo.find(".logo_flex");

    let items = [];
    $logoFlexAll.each(function () {
      $(this).find("li").each(function () {
        items.push($(this).clone());
      });
    });

    mergedData[tabIndex] = items; // 캐싱 (탭 열 때마다 재생성 방지)
  }

  function updateDisplay() {
    const tabIndex = $tabs.filter(".on").index();
    const $activeLogo = $logosWrap.hide().eq(tabIndex).show();

    if (isMobile()) {
      /* -------------------- 모바일 전용 로직 -------------------- */

      // 데이터 없으면 병합 생성
if (!mergedData[tabIndex]) buildMergedList(tabIndex);

const items = mergedData[tabIndex];
const visibleCount = 5; // 한 번에 보이는 li 개수

// 기존 logos 숨김
$activeLogo.find(".logos").hide();

// 이미 생성된 merged_list 찾기
let $merged = $activeLogo.find(".merged_list");

// 🔥 추가 안전장치 (여기에 넣어야 함)
const wrapCount = $activeLogo.find(".logos_wrap_inner").length;
if (wrapCount > 1) {
  $activeLogo.find(".logos_wrap_inner").slice(1).remove();
}

// merged_list가 없으면 새로 생성 (최초 1회만)
if ($merged.length === 0) {
  // 혹시 이전 wrap이 있으면 제거
  $activeLogo.find(".logos_wrap_inner").remove();

  // 새로 생성
  $activeLogo.find(".btn").before(`
    <div class="logos_wrap_inner">
      <ul class="logo_flex merged_list"></ul>
    </div>
  `);

  // 새로 만든 merged_list 다시 찾기
  $merged = $activeLogo.find(".merged_list");
}

// 리스트 다시 채우기
$merged.empty();
for (let i = 0; i < visibleCount && currentIndex + i < items.length; i++) {
  $merged.append(items[currentIndex + i].clone());
}

// 버튼 비활성화
$prev.toggleClass("disabled", currentIndex === 0);
$next.toggleClass("disabled", currentIndex + visibleCount >= items.length);

    } else {
      /* -------------------- PC 기존 로직 -------------------- */

      const $logos = $activeLogo.find(".logos");
      $activeLogo.find(".merged_list").remove(); // PC 전환 시 삭제

      $logos.hide().eq(currentGroup).show();

      // 버튼 비활성화 처리
      $prev.toggleClass("disabled", currentGroup === 0);
      $next.toggleClass("disabled", currentGroup === $logos.length - 1);
    }
  }

 // 탭 클릭 시 초기화
$tabs.on("click", function () {
    const tabIndex = $(this).index();
    $tabs.removeClass("on");
    $(this).addClass("on");

    currentGroup = 0;
    currentIndex = 0;

    // 모바일이면 merged_list 바로 렌더링
    if (isMobile()) {
        if (!mergedData[tabIndex]) buildMergedList(tabIndex);
        const $activeLogo = $logosWrap.eq(tabIndex);
        const items = mergedData[tabIndex];
        const visibleCount = 5;

        // 기존 merged_list 제거 후 새로 생성
        $activeLogo.find("_inner").remove();
        $activeLogo.find(".btn").before('<div class="logos_wrap_inner"><ul class="logo_flex merged_list"></ul></div>');
        const $merged = $activeLogo.find(".merged_list");
        $merged.empty();
        for (let i = 0; i < visibleCount && i < items.length; i++) {
            $merged.append(items[i].clone());
        }
        $merged.show();

        // 기존 logos는 숨김
        $activeLogo.find(".logos").hide();
    }

    // PC/모바일 공통 버튼 상태 및 display 업데이트
    updateDisplay();
});

  // Next 버튼
  $next.on("click", function () {
    const tabIndex = $tabs.filter(".on").index();

    if (isMobile()) {
      const items = mergedData[tabIndex] ?? [];
      const visibleCount = 5;
      if (currentIndex + visibleCount < items.length) currentIndex++;
    } else {
      const $activeLogo = $logosWrap.eq(tabIndex);
      const $logos = $activeLogo.find(".logos");
      if (currentGroup < $logos.length - 1) currentGroup++;
    }

    updateDisplay();
  });

    // Prev 버튼
  $prev.on("click", function () {
    const tabIndex = $tabs.filter(".on").index();

    if (isMobile()) {
      const items = mergedData[tabIndex] ?? [];
      if (currentIndex > 0) currentIndex--;
    } else {
      if (currentGroup > 0) currentGroup--;
    }

    updateDisplay();
  });

  // 반응형 전환 시 인덱스 초기화
  $(window).on("resize", function () {
    currentGroup = 0;
    currentIndex = 0;
    updateDisplay();
  });

  // 초기 실행
  $tabs.eq(0).addClass("on");
  updateDisplay();
  // ✅ 모바일 환경일 때 첫 번째 merged_list를 즉시 생성 + 노출
if (window.innerWidth <= 768) {
  buildMergedList(0); // 첫 번째 탭 데이터 병합
  const $firstLogo = $logosWrap.eq(0);
  const items = mergedData[0];
  const visibleCount = 5;

  // 기존 구조 숨기고 merged_list 표시
  $firstLogo.find(".logos").hide();

  // merged_list 없으면 생성
  let $merged = $firstLogo.find(".merged_list");
  if ($merged.length === 0) {
    $firstLogo.find(".btn").before('<div class="logos_wrap_inner"><ul class="logo_flex merged_list"></ul></div>');
    $merged = $firstLogo.find(".merged_list");
  }

  // li 채우기
  $merged.empty();
  for (let i = 0; i < visibleCount && i < items.length; i++) {
    $merged.append(items[i].clone());
  }

  // 표시
  $merged.show();
}
});

/* 고객사 tabmenu 드래그 스크롤 */
document.addEventListener("DOMContentLoaded", function () {
  const tabContainer = document.querySelector(".main-partners .tabs");
  if (!tabContainer) return;

  let isDown = false;
  let startX;
  let scrollLeft;

  tabContainer.addEventListener("mousedown", (e) => {
    isDown = true;
    tabContainer.classList.add("dragging");
    startX = e.pageX - tabContainer.offsetLeft;
    scrollLeft = tabContainer.scrollLeft;
  });

  tabContainer.addEventListener("mouseleave", () => {
    isDown = false;
    tabContainer.classList.remove("dragging");
  });

  tabContainer.addEventListener("mouseup", () => {
    isDown = false;
    tabContainer.classList.remove("dragging");
  });

  tabContainer.addEventListener("mousemove", (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - tabContainer.offsetLeft;
    const walk = (x - startX) * 1.5;
    tabContainer.scrollLeft = scrollLeft - walk;
  });
});

/* 구축사례 js 코드 */
/*dbk-box 버튼 클릭 이벤트*/
$(function(){
    const $list = $(".dbk-box .img_flex li");
    const duration = 300;
    let isAnimating = false;

    // 슬라이드 함수
    function slide(direction){
        if(isAnimating) return;
        isAnimating = true;

        $list.each(function(){
            const $li = $(this);
            const $aItems = $li.children('a');
            if($aItems.length === 0) return;

            const aWidth = $aItems.first().outerWidth(true);
            let offset = direction === 'next' ? -aWidth : aWidth;

            $li.css({
                transition: `transform ${duration}ms ease-out`,
                transform: `translateX(${offset}px)`
            });

            $li.one('transitionend', function(){
                $li.css({ transition: 'none', transform: 'translateX(0)' });

                if(direction === 'next'){
                    $li.append($li.children('a').first());
                } else {
                    $li.prepend($li.children('a').last());
                }
            });
        });

        setTimeout(()=>{ isAnimating = false; }, duration);
    }

    // 버튼 클릭
    $(".dbk-box .next").click(()=>slide('next'));
    $(".dbk-box .prev").click(()=>slide('prev'));

    // 모바일 터치 이벤트
    function applyTouchEvent(){
        if(window.innerWidth > 768) return; // 모바일 환경 아니면 종료

        $list.off('touchstart touchmove touchend'); // 기존 이벤트 제거
        let startX = 0;
        let endX = 0;

        $list.on('touchstart', function(e){
            startX = e.originalEvent.touches[0].clientX;
        });

        $list.on('touchmove', function(e){
            endX = e.originalEvent.touches[0].clientX;
        });

        $list.on('touchend', function(){
            let diff = endX - startX;
            if(Math.abs(diff) > 30){
                if(diff < 0) slide('next');
                else slide('prev');
            }
            startX = 0;
            endX = 0;
        });
    }

    // alt span 추가
    function addAltSpan(){
        document.querySelectorAll('.dbk-box .img_flex li a').forEach(a => {
            if(a.querySelector('.img-alt-text')) return;

            const img = a.querySelector('img');
            if(!img) return;

            const span = document.createElement('span');
            span.className = 'img-alt-text';
            span.textContent = img.getAttribute('alt') || '';
            a.insertBefore(span, a.firstChild);
        });
    }

    // li 안 a 태그 없으면 img 감싸기
    function fixBannerStructure() {
        document.querySelectorAll('.dbk-box .img_flex li').forEach(li => {
            let a = li.querySelector('a');
            const img = li.querySelector('img');

            if (img && !a) {
                a = document.createElement('a');
                a.setAttribute('href', '#');
                a.appendChild(img.cloneNode(true));
                li.innerHTML = '';
                li.appendChild(a);
            }
        });
    }

    // 초기 적용
    fixBannerStructure();
    addAltSpan();
    sortByAltDate(); 
    applyTouchEvent();

    // 화면 크기 변경 시 재적용
    $(window).on('resize', applyTouchEvent);

    // 동적 a 요소 대응
    const target = document.querySelector('.dbk-box .img_flex');
    if(target){
        const observer = new MutationObserver(() => {
            fixBannerStructure();
            addAltSpan();
            applyTouchEvent();
        });
        observer.observe(target, { childList: true, subtree: true });
    }
});

// a 태그를 alt 날짜 기준으로 최신순 정렬
function sortByAltDate() {
    document.querySelectorAll('.dbk-box .img_flex li').forEach(li => {
        const aTags = Array.from(li.querySelectorAll('a'));

        if (aTags.length <= 1) return; // a가 여러 개 있을 때만 정렬

        // 최신 날짜순 정렬
        aTags.sort((a, b) => {
            const dateA = new Date(a.querySelector('img')?.alt || 0);
            const dateB = new Date(b.querySelector('img')?.alt || 0);
            return dateB - dateA;
        });

        // li 안에 정렬된 순서대로 다시 넣기
        li.innerHTML = "";
        aTags.forEach(a => li.appendChild(a));
    });
}

/*con3 버튼 위치 조정*/
function updateCenter() {
    visibleCount = getVisibleCount();
    $items.removeClass("center");

    let centerIndex = Math.floor(visibleCount / 2);
    $items.eq(centerIndex).addClass("center");

    // center li 기준 버튼 위치 계산
    const $wrap = $(".img_flex_wrap");
    const $center = $(".dbk-box .img_flex li.center");
    const wrapOffset = $wrap.offset().left;
    const centerOffset = $center.offset().left - wrapOffset; // wrap 기준 X좌표
    const centerWidth = $center.outerWidth();
    const centerHeight = $center.outerHeight();
    const centerTop = $center.offset().top - $wrap.offset().top;

    // prev: center 왼쪽
    $(".img_flex_wrap .prev").css({
        top: centerTop + centerHeight / 2,
        left: centerOffset - 45 // 여백
    });

    // next: center 오른쪽
    $(".img_flex_wrap .next").css({
        top: centerTop + centerHeight / 2,
        left: centerOffset + centerWidth + 15 // 여백
    });
}

/* 메인 프로모션 팝업 js 코드 */
document.addEventListener("DOMContentLoaded", function () {

    // 특정 슬라이더만 타겟팅
    const container = document.querySelector(".swiper-container.swiper-banner-3685603657");
    if (!container || !container.swiper) return;

    // ★ 원본 슬라이드만 선택 (duplication 제외)
    const originalSlides = container.querySelectorAll(".swiper-slide:not(.swiper-slide-duplicate)");

    const total = originalSlides.length;

    // Pagination DOM
    const paginationCurrent = document.querySelector(".swiper_pagination_current");
    const paginationTotal = document.querySelector(".swiper_pagination_total");

    const prevBtn = document.querySelector(".prev_b");
    const nextBtn = document.querySelector(".next_b");

    // 전체 슬라이드 개수 정확히 출력 (3개)
    paginationTotal.textContent = total;

    // 현재 index 업데이트
    function updateCurrent() {
        const swiper = container.swiper;

        // Swiper에서 제공: realIndex → loop 일 때 원본 index를 정확하게 알려줌
        const realIndex = swiper.realIndex; // 0,1,2 값

        paginationCurrent.textContent = realIndex + 1;
    }

    // 자동 / 버튼 / 드래그 / 터치 등 모든 변화에 반응
    container.swiper.on("slideChange", updateCurrent);
    container.swiper.on("transitionEnd", updateCurrent);

    // prev / next 버튼 연동
    prevBtn?.addEventListener("click", function () {
        container.swiper.slidePrev();
    });

    nextBtn?.addEventListener("click", function () {
        container.swiper.slideNext();
    });

    // 초기 실행
    updateCurrent();
});

 
// === 팝업 즉시 숨기기 처리 ===
(function () {
    const STORAGE_KEY = "popup_hide_date";
    const savedDate = localStorage.getItem(STORAGE_KEY);

    const d = new Date();
    const today = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;

    if (savedDate === today) {
        document.head.insertAdjacentHTML(
            "beforeend",
            `<style>.left_fix_bn, .black_space{display:none!important;}</style>`
        );
    }
})();


// === 기존 DOMContentLoaded 코드 ===
document.addEventListener("DOMContentLoaded", function(){

    const popup = document.querySelector(".left_fix_bn");
    const blackSpace = document.querySelector(".black_space");

    const todayCloseBtn = document.querySelector(".not_today .today_close");
    const closeBtn = document.querySelector(".not_today .popup_close");

    const STORAGE_KEY = "popup_hide_date";

    function getToday() {
        const d = new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${y}-${m}-${day}`;
    }

    function hidePopup() {
        popup.style.opacity = "0";
        popup.style.pointerEvents = "none";

        if (blackSpace) {
            blackSpace.style.opacity = "0";
            blackSpace.style.pointerEvents = "none";
        }

        setTimeout(() => {
            popup.style.display = "none";
            if (blackSpace) blackSpace.style.display = "none";
        }, 200);
    }

    if (todayCloseBtn) {
        todayCloseBtn.addEventListener("click", function (e) {
            e.preventDefault();
            localStorage.setItem(STORAGE_KEY, getToday());
            hidePopup();
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener("click", function (e) {
            e.preventDefault();
            hidePopup();
        });
    }

});

// === 프로모션 팝업 배너, 고도몰 강제 사이즈(인라인 px) 무력화 ===
document.addEventListener("DOMContentLoaded", function () {
    const bannerContainer = document.querySelector(".left_fix_bn .swiper-container.swiper-banner-3685603657");
    if (!bannerContainer) return;

    function forceFullSize() {
        // 고도몰/Swiper가 슬라이드·이미지에 박아넣은 인라인 width/height 제거
        bannerContainer.querySelectorAll(".swiper-slide, .swiper-slide img, .swiper-slide a").forEach(function (el) {
            el.style.removeProperty("width");
            el.style.removeProperty("height");
        });

        // Swiper 인스턴스가 있다면 새 크기 기준으로 재계산
        if (bannerContainer.swiper) {
            bannerContainer.swiper.update();
            bannerContainer.swiper.updateSize();
            bannerContainer.swiper.updateSlides();
        }
    }

    // 초기 1회 + 약간의 지연 후 재실행(팝업이 opacity/display 전환으로 늦게 보이는 경우 대비)
    forceFullSize();
    setTimeout(forceFullSize, 300);
    window.addEventListener("resize", forceFullSize);
});