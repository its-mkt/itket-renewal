/* 떠 있는 버튼에 대량 구매 넣기: ① 패키지 그림 자리에서 대량 구매와 5초마다 번갈아 ② Quick 메뉴에 '대량구매'.
   운영 푸터 마크업은 그대로 두고 화면에서 덧댄다. 모양은 floating.css, 그림은 _tools/float-badge.js 로 만든다 */
document.addEventListener('DOMContentLoaded', function () {
  var box = document.querySelector('.sticky-button .carbon_footprint'), pack = box && box.querySelector('a'), est = document.querySelector('.sticky-button .q_menu .fixed_btn');
  if (!pack || !est) { if (box) box.style.visibility = 'visible'; return; }
  var LINK = est.href; // 견적 요청. 대량 구매 안내 페이지가 생기면 여기만 바꾼다

  var item = est.cloneNode(true);
  item.href = LINK;
  item.querySelector('.display_btn').textContent = '대량구매';
  item.querySelector('.q_imgbox').innerHTML = '<img alt="" src="data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="none" stroke="#09f" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"><rect x="146" y="30" width="220" height="210" rx="30"/><rect x="26" y="272" width="220" height="210" rx="30"/><rect x="266" y="272" width="220" height="210" rx="30"/><path d="M256 30v70M136 272v70M376 272v70"/></svg>') + '">';
  est.after(item);

  var bulk = document.createElement('a');
  bulk.href = LINK; bulk.setAttribute('aria-label', '대량 구매 맞춤 견적');
  bulk.innerHTML = '<img src="' + 'assets/final/float-bulk.png' + '" alt=""><b>대량<br>구매</b>';
  pack.setAttribute('aria-label', '우리 회사 맞춤형 IT 패키지'); pack.classList.add('pk');
  pack.insertAdjacentHTML('beforeend', '<b>패키지</b>');
  box.insertBefore(bulk, pack); box.classList.add('fl2', 'set'); // set: 처음 자리를 잡을 때는 뒤집히는 움직임 없이

  // 뒤집기: 대량 구매가 앞면, 패키지가 뒷면. 늘 같은 방향으로 180도씩 더 돈다
  var two = [bulk, pack], n = 0;
  function turn() { two.forEach(function (a, k) { a.style.transform = 'rotateY(' + (n + k) * 180 + 'deg)'; a.classList.toggle('on', k === n % 2); }); }
  turn(); void box.offsetWidth; box.classList.remove('set');
  // 대량 구매 그림이 실제로 보인 때부터 5초를 센다. 누르려는 순간 바뀌지 않게 마우스를 올렸거나 초점이 있으면 멈추고, 다른 탭을 볼 때도 세지 않는다
  function start() {
    var t = 0, STEP = 250;
    setInterval(function () {
      if (document.hidden || box.matches(':hover') || box.querySelector(':focus-visible')) return;
      if ((t += STEP) >= 5000) { t = 0; n++; turn(); }
    }, STEP);
  }
  var im = bulk.querySelector('img');
  im.decode().then(start, start);
});
