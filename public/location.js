// invito 오시는 길: 예식장 정보 + 잠금 지도 + 지도 앱 버튼 + 교통 안내 접기
import {el,mapOffsetOf} from './model.js';
const I={
 phone:'<svg viewBox="0 0 24 24"><path d="M6.6 3.5l2.6-.4 1.7 4-1.9 1.4a11 11 0 005 5l1.4-1.9 4 1.7-.4 2.6a2 2 0 01-2 1.6C10.4 17.5 6.5 13.6 5 7.5a2 2 0 011.6-2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
 copy:'<svg viewBox="0 0 24 24"><rect x="8" y="8" width="11" height="12" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M5 15.5V6.2A2.2 2.2 0 017.2 4H15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
};
export const mapLinks=q=>{const e=encodeURIComponent(q);return {
 kakao:'https://map.kakao.com/link/search/'+e,
 kakaoNavi:'kakaonavi://search?q='+e,
 naver:'https://map.naver.com/p/search/'+e,
 tmap:'tmap://search?name='+e,
 google:'https://www.google.com/maps/search/?api=1&query='+e,
 embed:'https://maps.google.com/maps?q='+e+'&hl=ko&z=16&output=embed'}};
const TRANSPORT=/셔틀|주차|버스|교통|지하철|전철|택시/;
export function locationTransportItems(s){
 const dirs=(Array.isArray(s?.directions)?s.directions:[]).filter(x=>x&&typeof x==='object'&&(String(x.title||'').trim()||String(x.body||'').trim()));
 if(dirs.length)return dirs;
 return (Array.isArray(s?.infoItems)?s.infoItems:[]).filter(x=>x&&typeof x==='object'&&TRANSPORT.test(String(x.title||'')));
}
function openApp(href,fallback){
 const t=setTimeout(()=>{if(!document.hidden)window.open(fallback,'_blank','noopener')},1400);
 addEventListener('visibilitychange',()=>clearTimeout(t),{once:true});
 location.href=href;
}
export function locationCard(s,{lang='ko',actions,svg}){
 const en=lang==='en',addr=String(s.address||'').trim(),venue=String(s.venue||'').trim(),hall=typeof s.hall==='string'?s.hall.trim():'',q=addr||venue,L=mapLinks(q);
 const tel=String(s.venuePhone||'').replace(/[^0-9+]/g,'');
 const place=[venue,hall].filter(Boolean).join(' ');
 const title=s.locationNoTitle?'':(typeof s.locationTitle==='string'&&s.locationTitle.trim()?s.locationTitle.trim():(en?'Venue':'예식 장소 안내'));
 const ico=(k,label,href,extra={})=>el('a',{class:'loc-ico',href,'aria-label':label,title:label,...extra},svg('i',I[k]));
 const copyBtn=addr&&el('button',{type:'button',class:'loc-copy','aria-label':en?'Copy address':'주소 복사하기',title:en?'Copy address':'주소 복사',onclick:e=>{e.stopPropagation();actions?.copy?.(addr)}},svg('i',I.copy));
 const head=el('div',{class:'loc-head'},
  title&&el('h2',{class:'loc-title'},title),
  el('div',{class:'loc-line'},place&&el('h3',{class:'loc-venue'},place),tel&&ico('phone',en?'Call the venue':'예식장에 전화하기','tel:'+tel)),
  addr&&el('div',{class:'loc-line addr'},el('p',{},addr),copyBtn));
 const out=[head];
 if(q&&s.mapEmbed!==false){
  const off=mapOffsetOf(s);
  const iframe=el('iframe',{src:L.embed,title:(en?'Map of ':'지도: ')+q,loading:'lazy',referrerpolicy:'no-referrer-when-downgrade',allowfullscreen:true});
  const hint=el('button',{type:'button',class:'loc-lock'},en?'Tap the map to move it':'지도를 눌러 움직일 수 있어요');
  const mapBox=el('div',{class:'loc-map is-locked'+(off.adjusted?' loc-map-adjusted':'')},
   iframe,
   hint,
   el('a',{class:'loc-kakao',href:L.kakao,target:'_blank',rel:'noopener'},en?'Kakao Map':'카카오맵'));
  const unlock=e=>{e.preventDefault();e.stopPropagation();mapBox.classList.remove('is-locked');hint.hidden=true};
  hint.addEventListener('click',unlock);
  mapBox.addEventListener('click',e=>{if(mapBox.classList.contains('is-locked')&&!e.target.closest('.loc-kakao'))unlock(e)});
  if(off.adjusted){
   mapBox.style.setProperty('--map-ox',String(off.x));
   mapBox.style.setProperty('--map-oy',String(off.y));
  }
  out.push(mapBox);
 }
 if(q){
  const app=(label,href,fallback)=>el('a',{class:'loc-app',href:fallback||href,target:fallback?undefined:'_blank',rel:fallback?undefined:'noopener',onclick:e=>{
   e.preventDefault();e.stopPropagation();
   if(fallback)openApp(href,fallback);else window.open(href,'_blank','noopener');
  }},el('span',{},label));
  out.push(el('div',{class:'loc-apps',role:'group','aria-label':en?'Map apps':'지도 앱'},
   app(en?'Naver Map':'네이버지도',L.naver),
   app('T MAP',L.tmap,'https://www.tmap.co.kr/'),
   app(en?'KakaoNavi':'카카오내비',L.kakaoNavi,L.kakao)));
 }
 const items=locationTransportItems(s);
 if(items.length){
  out.push(el('div',{class:'loc-accs'},...items.map((x,i)=>el('details',{class:'loc-acc',...(i===0?{open:true}:{})},
   el('summary',{},el('span',{},x.title|| (en?'Directions':'교통 안내'))),
   x.body?el('p',{},x.body):''))));
 }
 return el('div',{class:'loc-card'},...out);
}
