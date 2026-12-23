// 시안 색을 HP 브랜드 팔레트로 바꾼다 (배치·크기는 건드리지 않음). 규칙: docs/hp-brand-color.md
// node _tools/hp-recolor.js          → 바꿀 목록만 출력
// node _tools/hp-recolor.js --write  → drafts/1~8.html·final.html, shared/shop.js 에 적용
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const FILES=[1,2,3,4,5,6,7,8,'final'].map(n=>`drafts/${n}.html`).concat(['shared/shop.js']);
const PAL={
 blue :['E4EEFA','C9E0FC','B2D2FF','8FBAFF','72A3FF','518CFF','296EF9','024AD8','103FB2','0E3191','0C2877','0A2162','0A1D4E'],
 storm:['DBEFF7','BCE2F0','A4D3E5','8EBDCE','7FADBE','6D9AAB','568393','447180','356373','235262','0E4353','003342','002935'],
 bloom:['FBE5E4','F9D4D2','FFB4B2','FC9292','FD7370','FF5050','E54041','CC2D32','B3262B','941F22','79191B','5A1313','4B0B0C'],
};
const ALL=new Set(Object.values(PAL).flat());
const rgb=h=>{h=h.replace('#','');if(h.length==3)h=[...h].map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const hex=a=>a.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
function lab([r,g,b]){const f=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};const R=f(r),G=f(g),B=f(b);
 let x=(R*.4124+G*.3576+B*.1805)/.95047,y=R*.2126+G*.7152+B*.0722,z=(R*.0193+G*.1192+B*.9505)/1.08883;
 const t=v=>v>.008856?Math.cbrt(v):7.787*v+16/116;x=t(x);y=t(y);z=t(z);return[116*y-16,500*(x-y),200*(y-z)]}
function hsl([r,g,b]){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;if(!d)return[0,0,l];
 const s=d/(1-Math.abs(2*l-1));let h=mx==r?((g-b)/d)%6:mx==g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360;return[h,s,l]}
function family(c){const[h,s]=hsl(c),[L,A,B]=lab(c),chroma=Math.hypot(A,B);
 if(chroma<3)return null;                      // 무채색(회색·흰·검정)은 그대로
 if(chroma<15)return'gray';                    // 푸른 회색 → 같은 밝기의 무채색 (HP 에 푸른 회색 없음)
 if(h>=60&&h<205)return'storm';                // 초록·청록 → Power Storm
 if(h>=205&&h<290)return'blue';
 return'bloom';}                               // 빨강·주황·노랑·자주 → Orange Bloom
function nearest(c,fam){const L=lab(c)[0];let best,bd=1e9;for(const p of PAL[fam]){const d=Math.abs(lab(rgb(p))[0]-L);if(d<bd){bd=d;best=p}}return best}
function gray(c){const L=lab(c)[0];let lo=0,hi=255;while(hi-lo>1){const m=(lo+hi)>>1;lab([m,m,m])[0]<L?lo=m:hi=m}
 const v=Math.abs(lab([lo,lo,lo])[0]-L)<Math.abs(lab([hi,hi,hi])[0]-L)?lo:hi;return hex([v,v,v])}
function map(c,isText,isGrayVar){
 if(ALL.has(hex(c)))return null;
 const FIX={FFF3DE:'FBE5E4',E4F5EE:'DBEFF7'};   // 배지 연한 바탕: 회색이 되지 않게 각 계열 0단계로
 if(FIX[hex(c)])return FIX[hex(c)];
 const fam=family(c);if(!fam)return null;
 const[L,A,B]=lab(c),chroma=Math.hypot(A,B);
 if(isText&&L<25)return'000000';               // 진한 글자는 검정 (HP 규칙)
 if(fam==='gray'||isGrayVar)return gray(c);     // 회색용 변수는 항상 무채색
 if(fam==='blue'&&chroma>55&&L>=28&&L<=52)return'024AD8'; // 메인 파랑 → Electric Blue 기준색
 return nearest(c,fam);}
const RE=/(--[\w-]+\s*:\s*|[\w-]+\s*:\s*[^;{}"'<>]*?)?(#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![0-9a-fA-F])|rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(?:,\s*[\d.]+\s*)?\))/g;
const write=process.argv.includes('--write');
for(const f of FILES){const p=path.join(ROOT,f);let s=fs.readFileSync(p,'utf8');const seen={};
 const out=s.replace(RE,(m,pre='',col)=>{
  const prop=(pre.match(/^(--[\w-]+|[\w-]+)/)||[''])[0];
  const isText=prop==='color'||prop==='--ink'||prop==='fill'&&false;
  let c,alpha=null;
  if(col[0]=='#')c=rgb(col);else{const n=col.match(/[\d.]+/g).map(Number);c=n.slice(0,3);alpha=n[3]}
  const to=map(c,isText,/^--(gray|mute|sub|body)/.test(prop));if(!to)return m;
  const t=rgb(to),rep=col[0]=='#'?'#'+to.toLowerCase():(alpha!=null?`rgba(${t.join(',')},${alpha})`:`rgb(${t.join(',')})`);
  const k=`${col} → ${rep}${isText?' (글자)':''}`;seen[k]=(seen[k]||0)+1;
  return pre+rep;});
 console.log(`\n== ${f}`);for(const[k,v]of Object.entries(seen))console.log(`  ${v}× ${k}`);
 if(write&&out!==s)fs.writeFileSync(p,out);}
