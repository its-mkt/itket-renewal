// 떠 있는 '대량 구매' 그림 만들기 (434x597, assets/final/float-bulk.png). 운영 패키지 그림(smb_package.png)과 같은 틀에 색만 파랑으로 바꿔 서로 구분한다
// 사용: 로컬 서버(7000)를 켜고 그 주소의 페이지에서 이 함수를 돌리면 PNG data URL 이 나온다. 그것을 파일로 저장한다
async () => {
  const load = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
  const pc = await load('/assets/products/cut/11044.png');
  await document.fonts.load('900 80px "Pretendard Variable"', '대량구매'); await document.fonts.load('900 80px Pretendard', '대량구매');
  const c = document.createElement('canvas'); c.width = 434; c.height = 597; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.scale(.5, .5);
  // 같은 PC 5대를 뒤에서 앞으로 겹쳐 세운다. 아래쪽은 카드에 가린다
  x.save(); x.beginPath(); x.rect(0, 0, 868, 420); x.clip();
  for (const [cx, h, top] of [[150, 330, 96], [718, 330, 96], [285, 375, 62], [583, 375, 62], [434, 430, 24]]) { const w = pc.width * h / pc.height; x.drawImage(pc, cx - w / 2, top, w, h); }
  x.restore();
  const g = x.createLinearGradient(0, 361, 0, 1135); g.addColorStop(0, '#024ad8'); g.addColorStop(1, '#0e3191');
  x.fillStyle = g; x.beginPath(); x.roundRect(65, 361, 737, 774, 56); x.fill();
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  const t = (s, y, size, color) => { x.font = `900 ${size}px "Pretendard Variable", Pretendard`; x.letterSpacing = -size * .04 + 'px'; x.fillStyle = color; x.fillText(s, 434, y); };
  t('여러 대가', 520, 118, '#c9e0fc'); t('필요할 땐?', 648, 118, '#c9e0fc'); t('대량구매', 880, 178, '#fff'); t('맞춤 견적', 1062, 160, '#fff');
  return c.toDataURL('image/png');
}
