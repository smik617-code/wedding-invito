import {UI} from './i18n.js';
// invito 스크롤 동작: 등장 효과, 장면 높이, 챕터 배경, 표지 열림, 진행 막대, 카운트다운, 갤러리 번호
const seen=new Set();let cleanup=null;
export function enhance(root,publicView=false){
 if(cleanup)cleanup();
 const off=[];cleanup=()=>off.forEach(f=>f());
 const sc=root.closest('.screen');
 const own=sc&&/(auto|scroll)/.test(getComputedStyle(sc).overflowY)&&sc.scrollHeight>=sc.clientHeight;
 const scroller=own?sc:window;
 const viewH=()=>Math.round(window.visualViewport?.height||innerHeight);
 const height=()=>own?sc.clientHeight:viewH();
 const top=()=>own?sc.scrollTop:scrollY;
 const setH=()=>root.style.setProperty('--scene-h',(height()||innerHeight)+'px');setH();
 if(sc){sc.style.scrollSnapType=root.classList.contains('tpl10')?'y mandatory':'';if('ResizeObserver' in window){const ro=new ResizeObserver(()=>setH());ro.observe(sc);off.push(()=>ro.disconnect())}}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const io=(fn,opt)=>{const o=new IntersectionObserver(es=>es.forEach(fn),{root:own?sc:null,...opt});off.push(()=>o.disconnect());return o};
 // 1) 섹션 등장: 편집 중에는 이미 본 섹션을 다시 숨기지 않음
 const rv=[...root.querySelectorAll('.rv')];
 if(reduced||!('IntersectionObserver' in window))rv.forEach(n=>n.classList.add('in'));
 else{
  const o=io(e=>{if(e.isIntersecting){e.target.classList.add('in');seen.add(e.target.dataset.jump||'');o.unobserve(e.target)}},{threshold:.12,rootMargin:'0px 0px -8% 0px'});
  rv.forEach(n=>{if(!publicView&&seen.has(n.dataset.jump))n.classList.add('in','instant');else o.observe(n)});
 }
 // 2) 챕터 배경: 화면 가운데를 지나는 섹션의 톤으로 바탕을 바꿈
 const toned=root.querySelectorAll('[data-tone]');
 if(toned.length&&'IntersectionObserver' in window){const o=io(e=>{if(e.isIntersecting)root.dataset.tone=e.target.dataset.tone},{rootMargin:'-45% 0px -45% 0px'});toned.forEach(n=>o.observe(n))}
 // 2-1) 씬 스크롤: 오른쪽 얇은 점으로 현재 장면 표시
 if(root.classList.contains('tpl10')&&'IntersectionObserver' in window){
  root.querySelector(':scope>.ss-dots')?.remove();
  const scenes=[...root.querySelectorAll(':scope>.cover,:scope>.block')];
  if(scenes.length>1&&scenes.length<=16){
   const ol=document.createElement('ol'),wrap=document.createElement('div');wrap.className='ss-dots';wrap.setAttribute('aria-hidden','true');
   scenes.forEach(()=>ol.append(document.createElement('li')));wrap.append(ol);root.prepend(wrap);
   const mark=i=>[...ol.children].forEach((li,k)=>li.classList.toggle('on',k===i));mark(0);
   const o=io(e=>{if(e.isIntersecting)mark(scenes.indexOf(e.target))},{rootMargin:'-45% 0px -45% 0px'});scenes.forEach(n=>o.observe(n));
   off.push(()=>wrap.remove());
  }
 }
 // 3) 스크롤 연동: 진행 막대 + 표지 사진이 틈에서 열림
 const bar=root.querySelector('.progress'),hero=root.querySelector('.cover.t11');
 let raf=0;
 const frame=()=>{raf=0;
  const max=(own?sc.scrollHeight:document.documentElement.scrollHeight)-height();
  if(bar)bar.style.transform=`scaleX(${max>0?Math.min(1,top()/max):0})`;
  if(hero){const r=hero.getBoundingClientRect(),base=own?sc.getBoundingClientRect().top:0;const span=hero.offsetHeight-height();const p=span>0?Math.min(1,Math.max(0,(base-r.top)/span)):1;hero.style.setProperty('--open',reduced?1:p.toFixed(3))}
 };
 const onScroll=()=>{if(!raf)raf=requestAnimationFrame(frame)};
 if(bar||hero){scroller.addEventListener('scroll',onScroll,{passive:true});off.push(()=>scroller.removeEventListener('scroll',onScroll));frame()}
 const onResize=()=>{setH();onScroll()};addEventListener('resize',onResize);off.push(()=>removeEventListener('resize',onResize));
 if(window.visualViewport){visualViewport.addEventListener('resize',onResize);off.push(()=>visualViewport.removeEventListener('resize',onResize))}
 // 4) 카운트다운
 const cd=root.querySelector('.countdown');
 if(cd){const at=new Date(cd.dataset.at);const cells=Object.fromEntries([...cd.querySelectorAll('[data-k]')].map(n=>[n.dataset.k,n]));const left=cd.querySelector('.left');
  const tick=()=>{if(Number.isNaN(+at))return;let ms=at-Date.now();const past=ms<0;ms=Math.abs(ms);const d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24,m=Math.floor(ms/6e4)%60,sec=Math.floor(ms/1e3)%60;
   cells.d.textContent=d;cells.h.textContent=String(h).padStart(2,'0');cells.m.textContent=String(m).padStart(2,'0');cells.s.textContent=String(sec).padStart(2,'0');
   const u=UI[cd.dataset.lang==='en'?'en':'ko'];left.textContent=past?u.countdownPast(d+1):d===0?u.countdownToday:u.countdownLeft(d)};
  tick();const t=setInterval(tick,1000);off.push(()=>clearInterval(t))}
 // 5) 넘겨보기 갤러리 번호
 root.querySelectorAll('.gallery-grid.slides').forEach(g=>{const n=g.children.length;if(n<2)return;const c=document.createElement('p');c.className='slide-count';g.after(c);
  const upd=()=>{const i=Math.round(g.scrollLeft/Math.max(1,g.children[0].getBoundingClientRect().width+8));c.textContent=String(Math.min(n,i+1)).padStart(2,'0')+' / '+String(n).padStart(2,'0')};
  upd();g.addEventListener('scroll',upd,{passive:true})});
}
