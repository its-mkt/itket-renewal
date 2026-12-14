// 상품 사진 배경 지우기 → assets/products/cut/*.png (데이터를 다시 수집했을 때만)
// 로컬 서버로 index.html 을 연 브라우저에서 이 함수를 실행하고, 결과 dataURL 을 파일로 저장한다. 흰색 제품은 잘 안 지워진다.
async () => {
  const names=[...new Set([...window.ITK.products.map(p=>p.img.split('/').pop().replace('.jpg','')),'5199','10752','forti'])];
  const out={};
  for (const n of names) {
    const img=new Image(); img.src='assets/products/'+n+'.jpg'; try{await img.decode()}catch(e){continue}
    const W=img.naturalWidth,H=img.naturalHeight,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(img,0,0);
    const d=x.getImageData(0,0,W,H),a=d.data,lum=i=>(a[i*4]*.299+a[i*4+1]*.587+a[i*4+2]*.114),sat=i=>Math.max(a[i*4],a[i*4+1],a[i*4+2])-Math.min(a[i*4],a[i*4+1],a[i*4+2]);
    const bg=lum(2*W+2); const flood=new Uint8Array(W*H),q=[];
    const push=(i,from)=>{if(flood[i])return;const L=lum(i);if(sat(i)<14&&L>bg-60&&(from<0?L>bg-8:Math.abs(L-lum(from))<3.2||L>bg-4)){flood[i]=1;q.push(i)}};
    for(let i=0;i<W;i++){push(i,-1);push((H-1)*W+i,-1)} for(let j=0;j<H;j++){push(j*W,-1);push(j*W+W-1,-1)}
    while(q.length){const i=q.pop(),X=i%W; if(X>0)push(i-1,i); if(X<W-1)push(i+1,i); if(i>=W)push(i-W,i); if(i<W*(H-1))push(i+W,i)}
    const lab=new Int32Array(W*H),sizes=[0];
    for(let s=0;s<W*H;s++){if(flood[s]||lab[s])continue;const id=sizes.length;let cnt=0;const st=[s];lab[s]=id;while(st.length){const i=st.pop(),X=i%W;cnt++;for(const k of [X>0?i-1:-1,X<W-1?i+1:-1,i-W,i+W]){if(k>=0&&k<W*H&&!flood[k]&&!lab[k]){lab[k]=id;st.push(k)}}}sizes.push(cnt)}
    const max=Math.max(...sizes); let x0=W,y0=H,x1=0,y1=0;
    for(let i=0;i<W*H;i++){
      if(!flood[i]&&sizes[lab[i]]>=max*.3){const X=i%W,Y=i/W|0;if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y}
      else if(flood[i]){const al=Math.max(0,(bg-3-lum(i))/bg);a[i*4]=a[i*4+1]=a[i*4+2]=0;a[i*4+3]=Math.round(al*255)}
      else a[i*4+3]=0;
    }
    x.putImageData(d,0,0);
    const pad=Math.round((x1-x0)*.04); x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(W-1,x1+pad);y1=Math.min(H-1,y1+pad*2);
    const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);
    out[n]=o.toDataURL('image/png');
  }
  return out;
}
