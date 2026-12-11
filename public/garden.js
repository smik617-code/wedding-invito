// invito 강아지 마당 방명록: 스토리북 마당 + 강아지 캐러셀 + 강아지 편지지 (모두 직접 그린 SVG)
import {el,btn} from './model.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const DOGS=[
 {name:'리본 말티푸',fur:'#fffdf8',line:'#d8c9b6',ear:'#f1e1cc',acc:'ribbon'},
 {name:'살구 강아지',fur:'#f4d2a8',line:'#d6a977',ear:'#e6b07a',acc:'collar'},
 {name:'꽃 곱슬이',fur:'#f8eedd',line:'#d9c6a8',ear:'#eedcbf',acc:'flower'}
];
const envelope=`<g transform="translate(56 116)"><rect width="48" height="33" rx="3" fill="#fff" stroke="#cdbba5" stroke-width="2"/><path d="M2 3l22 16 22-16" fill="none" stroke="#cdbba5" stroke-width="2" stroke-linejoin="round"/><path d="M24 25c-5-4-8-6.5-8-9.6 0-2.6 2-4.4 4-4.4 1.8 0 3.2 1.1 4 2.5.8-1.4 2.2-2.5 4-2.5 2 0 4 1.8 4 4.4 0 3.1-3 5.6-8 9.6z" fill="#ec8aa0"/></g>`;
function dogBody(d,face){
 const curls=d.acc==='flower'?[[48,104,9],[112,104,9],[44,126,8],[116,126,8],[52,148,8],[108,148,8]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${d.fur}" stroke="${d.line}" stroke-width="2"/>`).join(''):'';
 return `<ellipse cx="80" cy="172" rx="50" ry="6.5" fill="#3d5a2a" opacity=".18"/>
 <path d="M114 140c18-2 26-16 22-30" stroke="${d.line}" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M114 140c18-2 26-16 22-30" stroke="${d.fur}" stroke-width="9" stroke-linecap="round" fill="none"/>
 ${curls}<ellipse cx="80" cy="132" rx="40" ry="37" fill="${d.fur}" stroke="${d.line}" stroke-width="2.4"/>
 <ellipse cx="54" cy="164" rx="15" ry="8" fill="${d.fur}" stroke="${d.line}" stroke-width="2.2"/><ellipse cx="106" cy="164" rx="15" ry="8" fill="${d.fur}" stroke="${d.line}" stroke-width="2.2"/>
 ${d.acc==='collar'?`<path d="M54 100q26 14 52 0" stroke="#e57d6b" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="80" cy="109" r="4.5" fill="#f2c45a" stroke="#d9a63c" stroke-width="1.5"/>`:''}
 ${face}${envelope}
 <ellipse cx="60" cy="146" rx="10" ry="8" fill="${d.fur}" stroke="${d.line}" stroke-width="2.2"/><ellipse cx="100" cy="146" rx="10" ry="8" fill="${d.fur}" stroke="${d.line}" stroke-width="2.2"/>
 <path d="M56 149v-3m4 3.6v-3.6m4 3v-3M96 149v-3m4 3.6v-3.6m4 3v-3" stroke="${d.line}" stroke-width="1.4" stroke-linecap="round"/>`;
}
function dogFace(d){
 const fl=[[52,44,13],[66,32,14],[80,28,15],[94,32,14],[108,44,13],[46,62,12],[114,62,12]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${d.fur}" stroke="${d.line}" stroke-width="2.2"/>`).join('');
 const acc=d.acc==='ribbon'?`<g transform="translate(110 38) rotate(16)"><path d="M0 0c-9-9-19-8-17 1s11 6 17-1zm0 0c9-9 19-8 17 1S6 6 0 0z" fill="#9fbd8b" stroke="#7f9e6b" stroke-width="1.2"/><circle r="4.4" fill="#86a672"/></g>`
  :d.acc==='flower'?`<g transform="translate(58 30)">${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-6" rx="4.6" ry="6.4" fill="#f6b4c4" transform="rotate(${a})"/>`).join('')}<circle r="3.6" fill="#f6cf6a"/></g>`:'';
 return `<ellipse cx="42" cy="74" rx="13" ry="23" fill="${d.ear}" stroke="${d.line}" stroke-width="2" transform="rotate(18 42 74)"/><ellipse cx="118" cy="74" rx="13" ry="23" fill="${d.ear}" stroke="${d.line}" stroke-width="2" transform="rotate(-18 118 74)"/>
 ${fl}<ellipse cx="80" cy="68" rx="34" ry="30" fill="${d.fur}"/>
 <circle cx="67" cy="64" r="4.8" fill="#352a24"/><circle cx="93" cy="64" r="4.8" fill="#352a24"/><circle cx="68.6" cy="62.3" r="1.6" fill="#fff"/><circle cx="94.6" cy="62.3" r="1.6" fill="#fff"/>
 <ellipse cx="80" cy="76" rx="5.8" ry="4.2" fill="#352a24"/><path d="M80 80v3.4m0 0c-3 4-7.5 4-10 1.2m10-1.2c3 4 7.5 4 10 1.2" stroke="#352a24" stroke-width="1.9" fill="none" stroke-linecap="round"/>
 ${d.acc==='collar'?'<path d="M80 85c3 7 0 11-3.5 12" stroke="#f08a9e" stroke-width="5.5" stroke-linecap="round" fill="none"/>':''}
 <ellipse cx="59" cy="77" rx="6" ry="3.4" fill="#f5adb9" opacity=".75"/><ellipse cx="101" cy="77" rx="6" ry="3.4" fill="#f5adb9" opacity=".75"/>${acc}`;
}
function photoFace(src){
 const d={fur:'#fffdf8',line:'#d8c9b6',ear:'#f1e1cc'};
 return `<ellipse cx="40" cy="70" rx="13" ry="24" fill="${d.ear}" stroke="${d.line}" stroke-width="2" transform="rotate(20 40 70)"/><ellipse cx="120" cy="70" rx="13" ry="24" fill="${d.ear}" stroke="${d.line}" stroke-width="2" transform="rotate(-20 120 70)"/>
 <clipPath id="dgclip"><circle cx="80" cy="62" r="37"/></clipPath><circle cx="80" cy="62" r="41" fill="#fff" stroke="${d.line}" stroke-width="2.4"/>
 <image href="${esc(src)}" x="43" y="25" width="74" height="74" preserveAspectRatio="xMidYMid slice" clip-path="url(#dgclip)"/>`;
}
// 도우 색연필 일러스트 5자세: 고정 파일명 assets/dou_pose1.png ~ dou_pose5.png (새 버전은 같은 이름으로 덮어쓰면 바로 반영)
export const DOU_POSES=[
 {src:'assets/dou_pose1.png',name:'리본 달리기'},
 {src:'assets/dou_pose2.png',name:'꽃다발 도우'},
 {src:'assets/dou_pose3.png',name:'하트 앉은 도우'},
 {src:'assets/dou_pose4.png',name:'반가운 도우'},
 {src:'assets/dou_pose5.png',name:'편지 든 도우'}
];
function photoDou(src){
 return `<span class="dou-photo"><img class="dou-img" src="assets/dou_pose3.png" alt="" draggable="false"><img class="dou-face" src="${esc(src)}" alt="" draggable="false"></span>`;
}
export function dogSVG(s,v){
 v=+v||0;const photo=v===9&&/^(data:image\/(jpeg|png|webp);base64,|\/api\/media\/[A-Za-z0-9_-]{16,64}$)/.test(s.dogPhoto||'');
 if(photo)return photoDou(s.dogPhoto);
 const p=DOU_POSES[v>=0&&v<5?v:0];
 return `<img class="dou-img p${v>=0&&v<5?v:0}" src="${p.src}" alt="" draggable="false" decoding="async">`;
}
const svgEl=(cls,html)=>{const n=el('span',{class:cls});n.innerHTML=html;return n};
const SCENE=`<svg viewBox="0 0 300 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<g fill="#d3e6f3"><ellipse cx="54" cy="30" rx="26" ry="11"/><ellipse cx="70" cy="22" rx="16" ry="11"/><ellipse cx="246" cy="26" rx="24" ry="10"/><ellipse cx="232" cy="20" rx="14" ry="10"/></g>
<path d="M0 110q40-14 80-4t70 0 70-6 80 6v14H0z" fill="#9fbf82"/>
<g transform="translate(118 30)"><path d="M-6 34L32 4l38 30z" fill="#e9a27c" stroke="#c9825c" stroke-width="2" stroke-linejoin="round"/><rect x="2" y="32" width="60" height="44" fill="#fff6e4" stroke="#c9a27a" stroke-width="2"/><rect x="24" y="50" width="16" height="26" rx="8" fill="#b98a62"/><rect x="8" y="42" width="11" height="11" rx="2" fill="#cfe6f3" stroke="#c9a27a" stroke-width="1.6"/><rect x="45" y="42" width="11" height="11" rx="2" fill="#cfe6f3" stroke="#c9a27a" stroke-width="1.6"/><rect x="46" y="10" width="8" height="14" fill="#c9825c"/></g>
<g transform="translate(78 82)"><ellipse cx="10" cy="16" rx="11" ry="9" fill="#fffdf8" stroke="#d8c9b6" stroke-width="1.6"/><circle cx="10" cy="5" r="8" fill="#fffdf8" stroke="#d8c9b6" stroke-width="1.6"/><ellipse cx="3" cy="6" rx="3.4" ry="6" fill="#f1e1cc"/><ellipse cx="17" cy="6" rx="3.4" ry="6" fill="#f1e1cc"/><circle cx="7.4" cy="4.6" r="1.2" fill="#352a24"/><circle cx="12.6" cy="4.6" r="1.2" fill="#352a24"/><circle cx="10" cy="7.6" r="1.3" fill="#352a24"/></g>
<g transform="translate(196 84)"><ellipse cx="10" cy="15" rx="11" ry="8.5" fill="#f4d2a8" stroke="#d6a977" stroke-width="1.6"/><circle cx="10" cy="5" r="7.6" fill="#f4d2a8" stroke="#d6a977" stroke-width="1.6"/><ellipse cx="3.4" cy="6" rx="3.2" ry="5.6" fill="#e6b07a"/><ellipse cx="16.6" cy="6" rx="3.2" ry="5.6" fill="#e6b07a"/><circle cx="7.6" cy="4.6" r="1.2" fill="#352a24"/><circle cx="12.4" cy="4.6" r="1.2" fill="#352a24"/><circle cx="10" cy="7.4" r="1.3" fill="#352a24"/></g>
<g fill="#7fa564"><circle cx="104" cy="104" r="7"/><circle cx="112" cy="102" r="8"/><circle cx="190" cy="104" r="8"/><circle cx="198" cy="106" r="6"/></g></svg>`;
const FENCE=`<svg viewBox="0 0 400 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="#fff4dc" stroke="#d9b98c" stroke-width="1.6">${Array.from({length:17},(_,i)=>`<path d="M${6+i*24} 40V10l6-7 6 7v30z"/>`).join('')}<rect x="0" y="16" width="400" height="5"/><rect x="0" y="30" width="400" height="5"/></g></svg>`;
const TUFTS=`<svg viewBox="0 0 400 16" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g stroke="#5b8545" stroke-width="2" stroke-linecap="round" fill="none">${Array.from({length:14},(_,i)=>{const x=12+i*29;return `<path d="M${x} 15l-3-8M${x} 15l1-10M${x} 15l4-7"/>`}).join('')}</g></svg>`;
export function gardenItems(s,notes,{sample=false,lang='ko'}={}){
 return notes.map(n=>{const b=el('button',{type:'button',class:'dg-dog','aria-label':(lang==='en'?'Letter from ':'')+n.name+(lang==='en'?'':'의 강아지 편지 열기')});
  b.append(svgEl('dg-art',dogSVG(s,n.v??n.guests)),el('span',{class:'dg-from'},el('i',{},'FROM'),el('b',{},n.name)));b._note={...n,v:n.v??n.guests,sample};return b});
}
export function dogGarden(s,{notes=[],sample=false,lang='ko',privateMode=false,onOpen,onWrite}={}){
 const en=lang==='en';
 const track=el('div',{class:'dg-track','data-guestbook':'dog'});
 if(notes.length)track.append(...gardenItems(s,notes,{sample,lang}));
 const prev=el('button',{type:'button',class:'dg-arrow prev','aria-label':en?'Previous':'이전 강아지'},'‹'),next=el('button',{type:'button',class:'dg-arrow next','aria-label':en?'Next':'다음 강아지'},'›');
 const gbg=['meadow','wildflower'].includes(s.gardenBg)?s.gardenBg:'';
 const wrap=el('div',{class:'dog-garden'+(gbg?' gbg gbg-'+gbg:'')},
  el('div',{class:'dg-head'},el('h3',{class:'dg-title'},'Guest zone')),
  svgEl('dg-scene',SCENE),
  el('p',{class:'dg-text'},en?'This is Dou, the puppy of Yuntaek & Seungmi.\nPlease send Dou a little letter!':'윤택,승미네 강아지 도우에요\n도우에게 편지를 전달해주세요!'),  el('div',{class:'dg-stage'},track,prev,next,
   el('div',{class:'dg-grass'},svgEl('dg-fence',FENCE),svgEl('dg-tufts',TUFTS),btn(en?'Write a letter':'편지쓰기',()=>onWrite?.(),{class:'dg-write'}))));
 const items=()=>[...track.querySelectorAll('.dg-dog')];
 const centerIdx=()=>{const t=track.getBoundingClientRect(),c=t.left+t.width/2;let best=0,bd=1e9;items().forEach((n,i)=>{const r=n.getBoundingClientRect(),d=Math.abs(r.left+r.width/2-c);if(d<bd){bd=d;best=i}});return best};
 const mark=()=>{const i=centerIdx();items().forEach((n,k)=>n.classList.toggle('center',k===i));prev.disabled=i<=0;next.disabled=i>=items().length-1};
 const go=i=>{const list=items();const n=list[Math.max(0,Math.min(list.length-1,i))];if(!n)return;track.scrollTo({left:n.offsetLeft-(track.clientWidth-n.offsetWidth)/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
 let raf=0;track.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;mark()})},{passive:true});
 prev.onclick=e=>{e.stopPropagation();go(centerIdx()-1)};next.onclick=e=>{e.stopPropagation();go(centerIdx()+1)};
 track.addEventListener('click',e=>{const b=e.target.closest('.dg-dog');if(!b)return;e.stopPropagation();const i=items().indexOf(b);if(i===centerIdx())onOpen?.(b._note);else go(i)});
 wrap.refreshGarden=()=>{requestAnimationFrame(()=>{go(Math.floor((items().length-1)/2));setTimeout(mark,60);mark()})};
 if('ResizeObserver' in window){const ro=new ResizeObserver(()=>{if(wrap.isConnected){mark()}else ro.disconnect()});ro.observe(track)}
 wrap.refreshGarden();return wrap;
}
// 강아지 편지지 (읽기)
const PAWS=`<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="#efcfae"><ellipse cx="20" cy="26" rx="8" ry="7"/><ellipse cx="10" cy="17" rx="3.4" ry="4.4"/><ellipse cx="16.5" cy="11" rx="3.4" ry="4.4"/><ellipse cx="23.5" cy="11" rx="3.4" ry="4.4"/><ellipse cx="30" cy="17" rx="3.4" ry="4.4"/></g></svg>`;
const HEART=`<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 33C9 25 5 19 5 13c0-5 4-8 8-8 3 0 5.6 1.6 7 4 1.4-2.4 4-4 7-4 4 0 8 3 8 8 0 6-4 12-15 20z" fill="#f6bcc8"/></svg>`;
export function stationeryRead(s,note,lang='ko'){
 const date=note.created?new Date(note.created*1000).toLocaleDateString(lang==='en'?'en-US':'ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'long',day:'numeric'}):(lang==='en'?'Sample':'예시 편지');
 return el('div',{class:'dl-paper'},svgEl('dl-dog',dogSVG(s,note.v)),el('div',{class:'dl-sheet'},svgEl('dl-corner tl',PAWS),svgEl('dl-corner br',HEART),el('small',{class:'dl-date'},date),note.locked?el('div',{class:'dl-locked'},el('p',{class:'dl-msg','aria-hidden':'true'},lang==='en'?'Congratulations on your wedding! Wishing you both a lifetime of happiness and love together.':'두 사람의 결혼을 진심으로 축하해요. 언제나 지금처럼 서로를 아끼며 행복하게 지내길 바라요.'),el('p',{class:'dl-lock'},lang==='en'?'🔒 Only the couple can read these letters.':'🔒 신랑·신부만 읽을 수 있는 강아지 편지예요.')):el('p',{class:'dl-msg'},note.message),el('p',{class:'dl-from'},'FROM ',el('b',{},note.name))));
}
// 강아지 편지지 (쓰기)
export function stationeryWrite(s,{name,lang='ko'}){
 const en=lang==='en',opts=[0,1,2,3,4,...(s.dogPhoto?[9]:[])];let val=opts[0];
 const top=svgEl('dl-dog',dogSVG(s,val));
 const pick=el('div',{class:'dl-pick',role:'radiogroup','aria-label':en?'Pick a puppy':'강아지 고르기'},...opts.map((v,i)=>{const b=el('button',{type:'button',class:'dl-opt'+(i?'':' active'),role:'radio','aria-checked':String(!i),'aria-label':v===9?'우리 강아지':DOU_POSES[v].name});b.innerHTML=dogSVG(s,v);b.append(el('small',{},v===9?(en?'Our pup':'우리 강아지'):DOU_POSES[v].name));
  b.onclick=()=>{val=v;top.innerHTML=dogSVG(s,v);pick.querySelectorAll('.dl-opt').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-checked',String(x===b))})};return b}));
 const message=el('textarea',{required:true,maxlength:300,rows:6,placeholder:en?'Write your congratulations here…':'두 사람에게 전할 축하 편지를 적어 주세요.','aria-label':en?'Message':'축하 편지'});
 name.classList.add('dl-name');name.placeholder=en?'Your name':'이름';
 const count=el('small',{class:'dl-count'},'0 / 300');message.addEventListener('input',()=>count.textContent=message.value.length+' / 300');
 const node=el('div',{class:'dl-paper write'},pick,top,el('div',{class:'dl-sheet'},svgEl('dl-corner tl',PAWS),svgEl('dl-corner br',HEART),message,count,el('label',{class:'dl-from'},'FROM ',name)));
 return {node,message,value:()=>val};
}
