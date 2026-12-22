// invito 자유 스티커 + 강아지 방명록 카드 (모두 직접 그린 SVG)
import {el} from './model.js';

// ── 스티커 그림 ──
const S=(vb,body)=>`<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
export const STICKERS={
 heart:['하트',S('0 0 100 100','<path d="M50 86C22 66 10 50 10 34 10 21 20 12 32 12c8 0 14 4 18 11 4-7 10-11 18-11 12 0 22 9 22 22 0 16-12 32-40 52z" fill="#f2909f"/><path d="M27 26c4-5 10-6 14-3" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>')],
 flower:['꽃',S('0 0 100 100','<g fill="#fff4f6" stroke="#ef9fb0" stroke-width="3">'+[0,72,144,216,288].map(a=>`<ellipse cx="50" cy="27" rx="15" ry="20" transform="rotate(${a} 50 50)"/>`).join('')+'</g><circle cx="50" cy="50" r="11" fill="#f6c76a"/><circle cx="46" cy="46" r="3" fill="#fff" opacity=".7"/>')],
 ring:['반지',S('0 0 100 100','<circle cx="50" cy="62" r="25" fill="none" stroke="#d8b26a" stroke-width="7"/><circle cx="50" cy="62" r="25" fill="none" stroke="#f3dc9f" stroke-width="2" stroke-dasharray="10 60"/><path d="M38 30l12-16 12 16-12 12z" fill="#d7eef8" stroke="#8cc3dc" stroke-width="2.5" stroke-linejoin="round"/><path d="M38 30h24M50 14v28" stroke="#8cc3dc" stroke-width="1.5"/>')],
 ribbon:['리본',S('0 0 100 100','<path d="M50 48C36 30 14 26 14 40s22 18 36 8z" fill="#f4a7b9"/><path d="M50 48c14-18 36-22 36-8S64 58 50 48z" fill="#f4a7b9"/><path d="M47 52l-16 34 10-4 6 9 6-37zm6 0l16 34-10-4-6 9-6-37z" fill="#ea8ea4"/><circle cx="50" cy="48" r="8" fill="#e47d96"/><path d="M22 38c4-4 10-4 16 0" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>')],
 star:['별',S('0 0 100 100','<path d="M50 9l11 25 27 3-20 18 6 27-24-14-24 14 6-27-20-18 27-3z" fill="#f7d36b" stroke="#e9b949" stroke-width="3" stroke-linejoin="round"/><circle cx="40" cy="38" r="4" fill="#fff" opacity=".8"/>')],
 dog:['강아지',S('0 0 100 100','<g fill="#fffaf2" stroke="#e6d6c3" stroke-width="2.5">'+[[30,34,14],[50,26,16],[70,34,14],[24,52,13],[76,52,13],[50,58,28]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')+'</g><ellipse cx="22" cy="54" rx="10" ry="17" fill="#f1dcc3" transform="rotate(18 22 54)"/><ellipse cx="78" cy="54" rx="10" ry="17" fill="#f1dcc3" transform="rotate(-18 78 54)"/><circle cx="50" cy="58" r="24" fill="#fffaf2"/><circle cx="40" cy="54" r="4" fill="#3b302a"/><circle cx="60" cy="54" r="4" fill="#3b302a"/><circle cx="41.3" cy="52.6" r="1.3" fill="#fff"/><circle cx="61.3" cy="52.6" r="1.3" fill="#fff"/><ellipse cx="50" cy="64" rx="5" ry="3.6" fill="#3b302a"/><path d="M50 67v4m0 0c-3 4-7 4-9 1m9-1c3 4 7 4 9 1" stroke="#3b302a" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="34" cy="64" rx="5" ry="3" fill="#f7b9c3" opacity=".7"/><ellipse cx="66" cy="64" rx="5" ry="3" fill="#f7b9c3" opacity=".7"/>')],
 paw:['발바닥',S('0 0 100 100','<g fill="#cfa989"><ellipse cx="50" cy="64" rx="20" ry="17"/><ellipse cx="26" cy="42" rx="8" ry="10"/><ellipse cx="41" cy="28" rx="8" ry="10"/><ellipse cx="59" cy="28" rx="8" ry="10"/><ellipse cx="74" cy="42" rx="8" ry="10"/></g><ellipse cx="44" cy="58" rx="5" ry="3" fill="#fff" opacity=".35"/>')],
 letter:['편지',S('0 0 100 100','<rect x="12" y="26" width="76" height="52" rx="5" fill="#fffdf8" stroke="#d8c7b4" stroke-width="3"/><path d="M14 30l36 26 36-26" fill="none" stroke="#d8c7b4" stroke-width="3" stroke-linejoin="round"/><path d="M50 66c-8-6-12-10-12-15 0-4 3-7 6-7 3 0 5 2 6 4 1-2 3-4 6-4 3 0 6 3 6 7 0 5-4 9-12 15z" fill="#e8798f"/>')],
 leaf:['잎사귀',S('0 0 100 100','<path d="M20 84C40 60 60 36 84 16" stroke="#7f9b6e" stroke-width="3" fill="none" stroke-linecap="round"/>'+[[34,66,-40],[48,50,-40],[62,36,-40],[40,74,50],[54,58,50],[68,42,50]].map(([x,y,a])=>`<ellipse cx="${x}" cy="${y}" rx="11" ry="5.5" fill="#a7c094" transform="rotate(${a} ${x} ${y})"/>`).join(''))],
 sparkle:['반짝',S('0 0 100 100','<path d="M50 8c4 24 10 34 34 42-24 8-30 18-34 42-4-24-10-34-34-42 24-8 30-18 34-42z" fill="#f6dc8c"/><path d="M80 12c1.5 8 4 11 12 13-8 2-10.5 5-12 13-1.5-8-4-11-12-13 8-2 10.5-5 12-13z" fill="#f6dc8c"/>')]
};
export const stickerKeys=Object.keys(STICKERS);
let selected=null;export const selectSticker=id=>{selected=id};export const selectedSticker=()=>selected;
// 아이폰(시스템) 이모티콘: 글자 2~3개(그래핌)까지만, 텍스트로만 렌더링
export const EMOJI_QUICK=['🐶','🐾','💍','💐','🤍','🎀','✨','🥂','💌','🕊️','🌸','🧸','🎂','💛'];
export function cleanEmoji(v){const t=String(v||'').replace(/[\u0000-\u001f<>]/g,'').trim();if(!t)return '';
 const g=typeof Intl!=='undefined'&&Intl.Segmenter?[...new Intl.Segmenter('ko',{granularity:'grapheme'}).segment(t)].map(x=>x.segment):[...t];
 return g.filter(x=>x.trim()).slice(0,3).join('').slice(0,40)}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function stickerNode(st,editable){
 const n=el('span',{class:'fs-sticker'+(editable?' edit':'')+(editable&&st.id===selected?' sel':''),'data-sid':st.id});
 n.style.left=clamp(+st.x||0,0,100)+'%';n.style.top=clamp(+st.y||0,0,100)+'%';n.style.width=clamp(+st.size||16,4,70)+'cqw';n.style.setProperty('--rot',(+st.rot||0)+'deg');n.style.setProperty('--sz',clamp(+st.size||16,4,70)+'cqw');
 if(st.kind==='img'&&/^(data:image\/(jpeg|png|webp);base64,|\/api\/media\/[A-Za-z0-9_-]{16,64}$)/.test(st.src||''))n.append(el('img',{src:st.src,alt:'',draggable:false}));
 else if(st.kind==='emoji'&&cleanEmoji(st.text)){n.classList.add('emoji');n.append(el('span',{class:'fs-emoji',role:'img','aria-label':'이모티콘'},cleanEmoji(st.text)))}
 else if(STICKERS[st.kind])n.innerHTML=STICKERS[st.kind][1];else return null;
 if(editable)n.append(el('i',{class:'fs-handle',title:'끌어서 크기·회전','aria-hidden':'true'}));
 return n;
}
// 각 섹션(data-sec) 안에 % 좌표로 배치
export function placeStickers(root,s,editable){
 for(const st of (Array.isArray(s.stickers)?s.stickers:[]).slice(0,40)){
  if(!st||typeof st!=='object')continue;
  const host=root.querySelector(`:scope>[data-sec="${CSS.escape(String(st.sec||'cover'))}"]`);if(!host)continue;
  const n=stickerNode(st,editable);if(!n)continue;host.classList.add('st-host');host.append(n);
 }
}
const hostAt=(root,x,y)=>{for(const n of document.elementsFromPoint(x,y)){const h=n.closest('[data-sec]');if(h&&h.parentElement===root)return h}return null};
// 미리보기 위에서 직접 끌어 옮기기 (마우스·터치 공통)
export function enableStickerDrag(root,act){
 root.addEventListener('click',e=>{if(e.target.closest('.fs-sticker'))e.stopPropagation()},true);
 root.addEventListener('pointerdown',e=>{
  const n=e.target.closest('.fs-sticker.edit');if(!n)return;
  e.preventDefault();e.stopPropagation();
  const id=n.dataset.sid,list=act.state().stickers||[],st=list.find(x=>x.id===id);if(!st)return;
  selected=id;root.querySelectorAll('.fs-sticker.sel').forEach(x=>x.classList.remove('sel'));n.classList.add('sel');
  const resize=e.target.classList.contains('fs-handle');
  const r=n.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  const d0=Math.hypot(e.clientX-cx,e.clientY-cy)||1,a0=Math.atan2(e.clientY-cy,e.clientX-cx);
  const start={...st};let next={...st},moved=false;
  try{n.setPointerCapture(e.pointerId)}catch{}
  const move=ev=>{
   moved=true;
   if(resize){const d=Math.hypot(ev.clientX-cx,ev.clientY-cy),a=Math.atan2(ev.clientY-cy,ev.clientX-cx);
    next.size=Math.round(clamp(start.size*d/d0,4,70)*10)/10;next.rot=Math.round(((start.rot||0)+(a-a0)*180/Math.PI+540)%360-180);
    n.style.width=next.size+'cqw';n.style.setProperty('--sz',next.size+'cqw');n.style.setProperty('--rot',next.rot+'deg');return}
   n.style.visibility='hidden';const h=hostAt(root,ev.clientX,ev.clientY);n.style.visibility='';
   const host=h||n.parentElement;const hr=host.getBoundingClientRect();
   if(host!==n.parentElement){host.classList.add('st-host');host.append(n)}
   next.sec=host.dataset.sec;next.x=Math.round(clamp((ev.clientX-hr.left)/hr.width*100,0,100)*10)/10;next.y=Math.round(clamp((ev.clientY-hr.top)/hr.height*100,0,100)*10)/10;
   n.style.left=next.x+'%';n.style.top=next.y+'%';
  };
  const up=()=>{n.removeEventListener('pointermove',move);n.removeEventListener('pointerup',up);n.removeEventListener('pointercancel',up);
   if(moved)act.patch({stickers:(act.state().stickers||[]).map(x=>x.id===id?next:x)},true);else if(!document.body.classList.contains('expanded'))act.edit('sticker')};
  n.addEventListener('pointermove',move);n.addEventListener('pointerup',up);n.addEventListener('pointercancel',up);
 });
}
// 투명 배경을 살린 이미지 스티커 (최대 600px PNG)
export async function stickerImage(file){
 if(!file||!/^image\/(png|jpeg|webp|gif)$/.test(file.type))throw Error('PNG·JPG·WEBP 이미지를 선택해 주세요.');
 const url=URL.createObjectURL(file);
 try{const img=new Image();img.src=url;await img.decode();const k=Math.min(1,600/Math.max(img.width,img.height));
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(img.height*k));c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  return file.type==='image/jpeg'?c.toDataURL('image/jpeg',.86):c.toDataURL('image/png')}finally{URL.revokeObjectURL(url)}
}
export const newId=()=>Math.random().toString(36).slice(2,9);

// ── 강아지 방명록 카드 ──
const fluff=(fur,line)=>`<g fill="${fur}" stroke="${line}" stroke-width="2.2">${[[38,30,13],[60,22,15],[82,30,13],[30,46,12],[90,46,12],[46,16,10],[74,16,10]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
function dogArt(v){
 const P=[{fur:'#fffaf3',line:'#e8dccd',ear:'#f2dcc2',name:'리본 말티푸'},{fur:'#f7e2c8',line:'#e3c6a3',ear:'#e9c49b',name:'발바닥 메모'},{fur:'#fffaf3',line:'#e8dccd',ear:'#efd3b8',name:'하트 풍선'}][v]||null;
 if(!P)return '';
 const face=`<ellipse cx="26" cy="50" rx="10" ry="18" fill="${P.ear}" transform="rotate(20 26 50)"/><ellipse cx="94" cy="50" rx="10" ry="18" fill="${P.ear}" transform="rotate(-20 94 50)"/>${fluff(P.fur,P.line)}<ellipse cx="60" cy="50" rx="27" ry="24" fill="${P.fur}"/>
 <circle cx="49" cy="46" r="3.8" fill="#3a2f29"/><circle cx="71" cy="46" r="3.8" fill="#3a2f29"/><circle cx="50.3" cy="44.7" r="1.2" fill="#fff"/><circle cx="72.3" cy="44.7" r="1.2" fill="#fff"/>
 <ellipse cx="60" cy="55" rx="4.6" ry="3.4" fill="#3a2f29"/><path d="M60 58v3m0 0c-2.6 3.4-6 3.4-8 1m8-1c2.6 3.4 6 3.4 8 1" stroke="#3a2f29" stroke-width="1.6" fill="none" stroke-linecap="round"/>
 <ellipse cx="44" cy="56" rx="4.6" ry="2.6" fill="#f6b3bf" opacity=".75"/><ellipse cx="76" cy="56" rx="4.6" ry="2.6" fill="#f6b3bf" opacity=".75"/>
 <ellipse cx="44" cy="78" rx="9" ry="6.5" fill="${P.fur}" stroke="${P.line}" stroke-width="2"/><ellipse cx="76" cy="78" rx="9" ry="6.5" fill="${P.fur}" stroke="${P.line}" stroke-width="2"/>
 <path d="M41 80v-3m3 3.5v-3.5m3 3v-3M73 80v-3m3 3.5v-3.5m3 3v-3" stroke="${P.line}" stroke-width="1.3" stroke-linecap="round"/>`;
 const acc=[`<g transform="translate(84 20) rotate(18)"><path d="M0 0c-8-8-17-7-15 1s10 5 15-1zm0 0c8-8 17-7 15 1S5 6 0 0z" fill="#f29bb0"/><circle r="4" fill="#e7809a"/></g>`,
  `<path d="M60 64c3 6 0 10-3 11" stroke="#f08ca0" stroke-width="5" stroke-linecap="round" fill="none"/>`,
  `<path d="M98 76C104 56 106 38 104 24" stroke="#c8b6a6" stroke-width="1.4" fill="none"/><path d="M104 26c-8-6-13-11-13-17 0-5 4-8 7-8 3 0 5 2 6 4 1-2 3-4 6-4 3 0 7 3 7 8 0 6-5 11-13 17z" fill="#ee8299"/><path d="M96 7c1-2 3-3 5-3" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`][v];
 return `<svg viewBox="0 0 120 86" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${face}${acc}</svg>`;
}
export const dogNames=['리본 말티푸','발바닥 메모','하트 풍선'];
export function dogPicker(s,onPick){
 const opts=[0,1,2,...(s.dogPhoto?[9]:[])];let val=opts[0];
 const box=el('div',{class:'dog-pick',role:'radiogroup','aria-label':'강아지 카드 고르기'});
 for(const v of opts){const b=el('button',{type:'button',class:'dog-opt'+(v===val?' active':''),'aria-label':v===9?'우리 강아지':dogNames[v],onclick:()=>{val=v;box.querySelectorAll('.dog-opt').forEach(x=>x.classList.toggle('active',x===b));onPick?.(v)}});
  if(v===9)b.append(el('img',{src:s.dogPhoto,alt:''}));else b.innerHTML=dogArt(v);b.append(el('small',{},v===9?'우리 강아지':dogNames[v]));box.append(b)}
 box.value=()=>val;return box;
}
export function dogCard(s,{name,message,v=0,created,sample=false}){
 v=+v||0;const photo=v===9&&s.dogPhoto;
 const art=el('div',{class:'dog-art'+(photo?' photo':'')});if(photo)art.append(el('img',{src:s.dogPhoto,alt:''}));else art.innerHTML=dogArt(v>2?0:v);
 const d=created?new Date(created*1000).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric'}):'';
 return el('div',{class:'gb-dog-card v'+(photo?'p':(v>2?0:v))},art,el('div',{class:'dog-memo'},el('p',{},message),el('b',{},name,el('small',{},sample?'예시':d))));
}
