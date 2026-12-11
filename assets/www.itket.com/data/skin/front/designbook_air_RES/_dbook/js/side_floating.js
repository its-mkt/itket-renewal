function showFloating() {

	var $this = $(".side-floating"),
		scrollTop = $(window).scrollTop(),
		winH = $(window).height(),
		_bottom = $("#footer").offset().top - winH;

	if ( $(".body-main").length ) {
		if ( scrollTop > 10 ) {
			$this.fadeIn();
		} else {
			$this.fadeOut();
		}
	}

	if ( scrollTop > _bottom ) { // 하단도달
		$this.addClass("end-stop");
	} else {
		$this.removeClass("end-stop");
	}

}
$(document).ready(function(){
	$(window).scroll(showFloating);
	showFloating();
});

//top 버튼 자동 위치 조정
document.addEventListener('DOMContentLoaded', () => {
  const qMenu = document.querySelector('.q_menu');
  const sideFloating = document.querySelector('.side-floating');

  if (!qMenu || !sideFloating) return;

  const observer = new MutationObserver(() => {
    if (qMenu.classList.contains('active')) {
      sideFloating.style.setProperty('bottom', '500px', 'important');
    } else {
      sideFloating.style.removeProperty('bottom'); // 원래 CSS로 복귀
    }
  });

  observer.observe(qMenu, {
    attributes: true,
    attributeFilter: ['class']
  });
});