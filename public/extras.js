// invito 부가 기능: 인트로, 파티클, 예식 당일 안내, 개별 편지, 참석 응답 시트, QR, CSV, 비속어 확인
import {el,btn,openingConfig,coverNameInfo,coverDateText,isRsvpDeadlinePassed,parseRsvpMessage} from './model.js';
import {UI} from './i18n.js';
import qrcode from './vendor/qrcode/qrcode.mjs';
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let stopAll=[];
export const todayKST=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'});
function dark(hex){const m=/^#?([\da-f]{6})$/i.exec(hex||'');if(!m)return true;const n=parseInt(m[1],16);return (0.299*(n>>16)+0.587*(n>>8&255)+0.114*(n&255))<150}
function layerFor(root){
 const phone=root.closest('.phone')||document.body;
 let layer=phone.querySelector(':scope>.fx-layer');
 if(!layer){layer=el('div',{class:'fx-layer'});phone.append(layer)}
 return layer;
}
// ── 파티클 ──
export function particles(host,kind,scopeClass){
 if(!host||kind==='없음'||reduced())return;
 const c=el('canvas',{class:'particles '+scopeClass,'aria-hidden':'true'});host.append(c);
 const ctx=c.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1);let w=1,h=1;
 const size=()=>{const r=c.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);c.width=w*dpr;c.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)};
 size();const ro=new ResizeObserver(size);ro.observe(c);
 const N={'벚꽃':22,'눈':42,'반딧불':16}[kind]||20;
 const spawn=init=>({x:Math.random()*w,y:init?Math.random()*h:-12,r:kind==='눈'?1.2+Math.random()*2.4:kind==='반딧불'?1.5+Math.random()*2:4+Math.random()*4,
  vx:(Math.random()-.5)*(kind==='반딧불'?.35:.5),vy:kind==='반딧불'?(Math.random()-.5)*.3:.35+Math.random()*.7,a:Math.random()*6.28,va:(Math.random()-.5)*.04,t:Math.random()*100});
 const ps=Array.from({length:N},()=>spawn(true));let raf;
 const frame=()=>{
  if(!c.isConnected){cancelAnimationFrame(raf);ro.disconnect();return}
  ctx.clearRect(0,0,w,h);
  for(const p of ps){
   p.t+=1;p.a+=p.va;
   if(kind==='반딧불'){p.vx+=(Math.random()-.5)*.04;p.vy+=(Math.random()-.5)*.04;p.vx*=.98;p.vy*=.98;p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>w)p.vx*=-1;if(p.y<0||p.y>h)p.vy*=-1;
    const al=.35+.45*Math.sin(p.t/22);const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*5);g.addColorStop(0,`rgba(255,236,150,${al})`);g.addColorStop(1,'rgba(255,236,150,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,p.r*5,0,7);ctx.fill();continue}
   p.x+=p.vx+Math.sin(p.t/40)*.3;p.y+=p.vy;if(p.y>h+12){Object.assign(p,spawn(false))}
   if(kind==='눈'){ctx.fillStyle='rgba(255,255,255,.92)';ctx.shadowColor='rgba(60,70,90,.35)';ctx.shadowBlur=3;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill();ctx.shadowBlur=0}
   else{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle='rgba(244,178,192,.85)';ctx.beginPath();ctx.ellipse(0,0,p.r,p.r*.6,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,220,228,.7)';ctx.beginPath();ctx.ellipse(-p.r*.2,-p.r*.1,p.r*.45,p.r*.22,0,0,7);ctx.fill();ctx.restore()}
  }
  raf=requestAnimationFrame(frame);
 };
 frame();stopAll.push(()=>{cancelAnimationFrame(raf);ro.disconnect();c.remove()});
}
// ── 오버레이 공통 ──
function overlay(layer,cls,...kids){const o=el('div',{class:'overlay '+cls,role:'dialog','aria-modal':'true'},...kids);layer.append(o);return o}
function closer(o,res,delay=450){o.classList.add('out');setTimeout(()=>{o.remove();res()},reduced()?0:delay)}
export function intro(layer,s,type,tone){
 return new Promise(res=>{
  const cfg=openingConfig({...s,openingTone:tone??s.openingTone});
  const tc=cfg.bgColor;const fg=cfg.textColor||(dark(tc)?'#fff':'#1c1a19');
  const ni=coverNameInfo(s);
  let mainNode;
  if(cfg.text.trim()){
   mainNode=el('p',{class:'intro-custom'},cfg.text.trim());
  }else if(ni.custom){
   mainNode=el('p',{class:'intro-custom'},ni.text.trim());
  }else{
   const pair=[s.groomEn||s.groom,s.brideEn||s.bride];
   if(ni.brideFirst)pair.reverse();
   mainNode=el('div',{class:'intro-names'},el('b',{},pair[0]),el('i',{},'&'),el('b',{},pair[1]));
  }
  const date=el('p',{class:'intro-date'},s.coverDateEn?coverDateText(s):String(s.date||'').replaceAll('-','. '));
  const kids=type==='커튼'?[el('span',{class:'curtain l'}),el('span',{class:'curtain r'}),el('div',{class:'intro-text'},mainNode,date)]:[el('div',{class:'intro-text'},el('span',{class:'intro-line'}),mainNode,date)];
  const o=overlay(layer,'intro intro-'+(type==='커튼'?'a':'b'),...kids);
  o.style.setProperty('--tone',tc);
  o.style.setProperty('--tone-fg',fg);
  o.style.setProperty('--intro-size',cfg.fontSize+'px');
  o.style.setProperty('--intro-speed',String(cfg.speed));
  o.style.setProperty('--intro-dur',cfg.duration+'s');
  const fadeMs=Math.round(900/cfg.speed);
  const holdMs=Math.round(cfg.duration*1000);
  let timer=0,done=false;
  const finish=()=>{if(done)return;done=true;clearTimeout(timer);closer(o,res,reduced()?0:fadeMs)};
  stopAll.push(()=>{if(!done){done=true;clearTimeout(timer);o.remove();res()}});
  if(reduced()){timer=setTimeout(finish,Math.min(900,holdMs));return}
  o.onclick=finish;timer=setTimeout(finish,holdMs);
 });
}
const enc=a=>encodeURIComponent(a||'');
export function dayGuide(layer,s,lang){
 return new Promise(res=>{
  const t=UI[lang];const q=s.address||s.venue;
  const maps=[['네이버지도',`https://map.naver.com/p/search/${enc(q)}`],['카카오맵',`https://map.kakao.com/link/search/${enc(q)}`],['T맵',`tmap://search?name=${enc(s.venue||q)}`]];
  const transit=s.dayTransit||(s.directions||[]).map(d=>[d.title,d.body].filter(Boolean).join(' · ')).join('\n');
  const o=overlay(layer,'day-guide',
   el('p',{class:'kicker'},'WEDDING DAY'),el('h3',{},t.day),el('p',{class:'lead'},t.dayLead),
   el('div',{class:'venue-card'},el('b',{},s.venue),el('span',{},[s.hall,s.hideTime?'':s.time].filter(Boolean).join(' · ')),s.address&&el('small',{},s.address)),
   el('div',{class:'map-links'},...maps.map(([n,href])=>el('a',{href,target:'_blank',rel:'noopener'},n))),
   s.dayParking&&el('div',{class:'info'},el('b',{},t.parking),el('p',{},s.dayParking)),
   transit&&el('div',{class:'info'},el('b',{},t.transit),el('p',{},transit)),
   s.dayNotice&&el('div',{class:'info'},el('b',{},t.notice),el('p',{},s.dayNotice)),
   btn(t.full,()=>closer(o,res),{class:'solid'}));
 });
}
// ── 개별 편지 ──
const b64u={enc:o=>{const b=new TextEncoder().encode(JSON.stringify(o));let s='';b.forEach(x=>s+=String.fromCharCode(x));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
 dec:t=>{const s=atob(t.replace(/-/g,'+').replace(/_/g,'/'));return JSON.parse(new TextDecoder().decode(Uint8Array.from(s,c=>c.charCodeAt(0))))}};
export const encodeLetter=o=>b64u.enc({to:String(o.to||'').slice(0,40),body:String(o.body||'').slice(0,1000),from:String(o.from||'').slice(0,40)});
export function decodeLetter(t){try{const o=b64u.dec(t);if(typeof o?.body!=='string'||!o.body.trim())return null;return {to:String(o.to||'').slice(0,40),body:o.body.slice(0,1000),from:String(o.from||'').slice(0,40)}}catch{return null}}
function letterPng(L,s){
 const W=900,pad=80,c=document.createElement('canvas'),x=c.getContext('2d');x.font='34px "Gowun Batang", serif';
 const lines=[];for(const para of L.body.split('\n')){let cur='';for(const ch of para){if(x.measureText(cur+ch).width>W-pad*2){lines.push(cur);cur=ch}else cur+=ch}lines.push(cur)}
 c.width=W;c.height=pad*2+120+lines.length*58+110;x.fillStyle='#fbf7f0';x.fillRect(0,0,c.width,c.height);x.strokeStyle='#d9cbb8';x.strokeRect(24,24,c.width-48,c.height-48);
 x.fillStyle='#4a3f36';x.font='38px "Gowun Batang", serif';x.fillText('To. '+(L.to||''),pad,pad+40);x.font='34px "Gowun Batang", serif';
 lines.forEach((l,i)=>x.fillText(l,pad,pad+130+i*58));x.textAlign='right';x.fillText('From. '+(L.from||`${s.groom} · ${s.bride}`),W-pad,c.height-pad);
 return c;
}
export function letterOverlay(layer,s,L,lang){
 return new Promise(res=>{
  const t=UI[lang];
  const o=overlay(layer,'letter-view',el('article',{class:'letter-paper'},el('p',{class:'to'},t.letterTo+' '+(L.to||'')),el('p',{class:'body'},L.body),el('p',{class:'from'},t.letterFrom+' '+(L.from||`${s.groom} · ${s.bride}`))),
   el('div',{class:'row'},btn(t.letterSave,()=>download(letterPng(L,s).toDataURL('image/png'),'invito-letter.png')),btn(t.letterOpen,()=>closer(o,res),{class:'solid'})));
 });
}
export function rsvpSheet(layer,s,lang,onReply){
 return new Promise(res=>{
  const t=UI[lang];
  const o=overlay(layer,'rsvp-sheet',el('div',{class:'sheet'},el('span',{class:'grip'}),el('h3',{},t.sheetTitle),el('p',{},t.sheetText),
   el('div',{class:'row'},btn(t.sheetLater,()=>closer(o,res,350)),btn(t.sheetGo,()=>{closer(o,res,350);onReply()},{class:'solid'}))));
  o.onclick=e=>{if(e.target===o)closer(o,res,350)};
 });
}
// ── 진입점: 그릴 때마다 호출 ──
export async function mountExtras(root,s,{publicView=false,lang='ko',preview=null,act}={}){
 stopAll.forEach(f=>f());stopAll=[];
 const layer=layerFor(root);layer.querySelectorAll('.overlay').forEach(n=>n.remove());
 if(s.particles!=='없음')particles(s.particleScope==='전체'?layer:root.querySelector('.cover'),s.particles,s.particleScope==='전체'?'full':'cover-only');
 const q=new URLSearchParams(location.search);
 const queue=[];
 if(preview){queue.push(preview)}
 else if(publicView){
  const L=q.get('letter')&&decodeLetter(q.get('letter'));if(L)queue.push({letter:L});
  if(s.openingType!=='없음')queue.push({opening:1});
  if(s.dayAuto!==false&&(todayKST()===s.date||q.get('day')==='1'))queue.push({day:1});
  if(s.rsvpSheet&&s.rsvp&&!(Array.isArray(s.hidden)&&s.hidden.includes('guests'))&&!isRsvpDeadlinePassed(s.rsvpDeadline)&&!sessionStorage.getItem('invito-rsvp-sheet'))queue.push({rsvp:1});
 }
 for(const step of queue){
  if(step.letter)await letterOverlay(layer,s,step.letter,lang);
  if(step.opening&&s.openingType!=='없음')await intro(layer,s,s.openingType,s.openingTone);
  if(step.day)await dayGuide(layer,s,lang);
  if(step.rsvp){await new Promise(r=>setTimeout(r,publicView?1200:0));try{sessionStorage.setItem('invito-rsvp-sheet','1')}catch{}await rsvpSheet(layer,s,lang,()=>act?.guest('rsvp'))}
 }
}
// ── QR ──
export function qrCanvas(text,scale=10){
 const q=qrcode(0,'M');q.addData(text);q.make();const n=q.getModuleCount(),m=4,c=document.createElement('canvas');
 c.width=c.height=(n+m*2)*scale;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#111';
 for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect((k+m)*scale,(r+m)*scale,scale,scale);
 return c;
}
export function download(href,name){const a=el('a',{href,download:name});document.body.append(a);a.click();a.remove()}
// ── 참석 응답 CSV ──
export function parseRsvp(msg){return parseRsvpMessage(msg)}
const isAttendNo=a=>a.includes('어렵')||a.toLowerCase().includes("can't");
export function summary(items){
 const r=items.filter(x=>x.kind==='rsvp');
 const yes=r.filter(x=>!isAttendNo(parseRsvp(x.message).attend));
 const parsed=yes.map(x=>parseRsvp(x.message));
 return {
  total:r.length,
  yes:yes.length,
  no:r.length-yes.length,
  guests:yes.reduce((a,x)=>a+(+x.guests||0),0),
  meal:parsed.filter(p=>p.meal==='식사 O'||p.meal==='Meal O').length,
  bus:parsed.filter(p=>p.bus==='버스 O'||p.bus==='Bus O').length,
  shuttle:parsed.filter(p=>/^(셔틀|Shuttle)\s*O$/i.test(p.shuttle)).length,
  reception:parsed.filter(p=>/^(피로연|Reception)\s*O$/i.test(p.reception)).length,
  afterparty:parsed.filter(p=>/^(애프터파티|Afterparty)\s*O$/i.test(p.afterparty)).length,
  book:items.filter(x=>x.kind==='book').length
 };
}
export function csv(items){
 const esc=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
 const rows=[['구분','성함','참석 여부','측','인원','식사','대절버스','메시지','작성 시각','추가 응답']];
 for(const x of items){
  if(x.kind==='snap')continue;
  const p=x.kind==='rsvp'?parseRsvp(x.message):{};
  rows.push([
   x.kind==='rsvp'?'참석 응답':'방명록',
   x.name,
   p.attend||'',
   p.side||'',
   x.kind==='rsvp'?x.guests:'',
   p.meal||'',
   p.bus||'',
   x.kind==='book'?x.message:'',
   new Date(x.created*1000).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'}),
   x.kind==='rsvp'?(p.extraText||''):''
  ]);
 }
 return '\uFEFF'+rows.map(r=>r.map(esc).join(',')).join('\r\n');
}
// ── 비속어 확인 (간단한 목록 기반) ──
const BAD=['시발','씨발','씨빨','ㅅㅂ','ㅆㅂ','병신','ㅂㅅ','개새','새끼','좆','존나','ㅈㄴ','미친놈','미친년','지랄','닥쳐','꺼져','염병','fuck','shit','bitch'];
export const hasProfanity=t=>{const n=String(t).toLowerCase().replace(/[\s\d.,!?~_\-*^@#'"]/g,'');return BAD.some(w=>n.includes(w))};
