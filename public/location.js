// invito 오시는 길: 예식장 정보 + 바로 움직이는 지도 + 지도 앱 버튼 (아이콘은 직접 그린 단순 도형)
import {el,mapOffsetOf} from './model.js';
const I={
 phone:'<svg viewBox="0 0 24 24"><path d="M6.6 3.5l2.6-.4 1.7 4-1.9 1.4a11 11 0 005 5l1.4-1.9 4 1.7-.4 2.6a2 2 0 01-2 1.6C10.4 17.5 6.5 13.6 5 7.5a2 2 0 011.6-2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
 copy:'<svg viewBox="0 0 24 24"><rect x="8" y="8" width="11" height="12" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M5 15.5V6.2A2.2 2.2 0 017.2 4H15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
 naver:'<svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="6" fill="#03C75A"/><path d="M8 7h2.6l3 4.6V7H16v10h-2.6l-3-4.6V17H8z" fill="#fff"/></svg>',
 tmap:'<svg viewBox="0 0 24 24"><defs><linearGradient id="tmg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4c6fff"/><stop offset="1" stop-color="#e0469b"/></linearGradient></defs><rect x="2" y="2" width="20" height="20" rx="6" fill="url(#tmg)"/><path d="M6.5 7.2h11v2.6h-4.2V18h-2.6V9.8H6.5z" fill="#fff"/></svg>',
 google:'<svg viewBox="0 0 24 24"><path d="M12 2.5a7 7 0 00-7 7c0 5 7 12 7 12s7-7 7-12a7 7 0 00-7-7z" fill="#EA4335"/><path d="M12 2.5a7 7 0 017 7c0 1.6-.7 3.4-1.7 5.2L12 9.5z" fill="#4285F4"/><path d="M5 9.5a7 7 0 012-4.9L12 9.5l-6.2 3.1A7.5 7.5 0 015 9.5z" fill="#FBBC04"/><path d="M5.8 12.6L12 9.5l5.3 5.2C15.3 18.3 12 21.5 12 21.5s-4.3-4.3-6.2-8.9z" fill="#34A853"/><circle cx="12" cy="9.5" r="2.6" fill="#fff"/></svg>'
};
export const mapLinks=q=>{const e=encodeURIComponent(q);return {
 kakao:'https://map.kakao.com/link/search/'+e,
 naver:'https://map.naver.com/p/search/'+e,
 tmap:'tmap://search?name='+e,
 google:'https://www.google.com/maps/search/?api=1&query='+e,
 embed:'https://maps.google.com/maps?q='+e+'&hl=ko&z=16&output=embed'}};
export function locationCard(s,{lang='ko',actions,svg}){
 const en=lang==='en',addr=String(s.address||'').trim(),venue=String(s.venue||'').trim(),q=addr||venue,L=mapLinks(q);
 const tel=String(s.venuePhone||'').replace(/[^0-9+]/g,'');
 const ico=(k,label,href,extra={})=>el('a',{class:'loc-ico',href,'aria-label':label,title:label,...extra},svg('i',I[k]));
 const head=el('div',{class:'loc-head'},
  el('div',{class:'loc-line'},el('h3',{},venue),tel&&ico('phone',en?'Call the venue':'예식장에 전화하기','tel:'+tel)),
  typeof s.hall==='string'&&s.hall&&el('p',{class:'loc-hall'},s.hall),
  addr&&el('div',{class:'loc-line addr'},el('p',{},addr),el('button',{type:'button',class:'loc-ico','aria-label':en?'Copy address':'주소 복사하기',title:en?'Copy address':'주소 복사',onclick:e=>{e.stopPropagation();actions?.copy?.(addr)}},svg('i',I.copy))));
 if(!q)return head;
 const out=[head];
 if(s.mapEmbed!==false){
  const off=mapOffsetOf(s);
  const mapBox=el('div',{class:'loc-map'+(off.adjusted?' loc-map-adjusted':'')},
   el('iframe',{src:L.embed,title:(en?'Map of ':'지도: ')+q,loading:'lazy',referrerpolicy:'no-referrer-when-downgrade',allowfullscreen:true}),
   el('a',{class:'loc-kakao',href:L.kakao,target:'_blank',rel:'noopener'},en?'Open Kakao Map':'카카오맵 열기'));
  if(off.adjusted){
   mapBox.style.setProperty('--map-ox',String(off.x));
   mapBox.style.setProperty('--map-oy',String(off.y));
  }
  out.push(mapBox);
 }
 const app=(k,label,href,ext=true)=>el('a',{class:'loc-app',href,...(ext?{target:'_blank',rel:'noopener'}:{}),onclick:e=>{e.stopPropagation();if(k==='tmap'){const t=setTimeout(()=>{if(!document.hidden)window.open('https://www.tmap.co.kr/','_blank','noopener')},1400);addEventListener('visibilitychange',()=>clearTimeout(t),{once:true})}}},svg('i',I[k]),el('span',{},label));
 out.push(el('div',{class:'loc-apps'},app('naver',en?'Naver':'네이버',L.naver),app('tmap','T MAP',L.tmap,false),app('google',en?'Google':'구글맵',L.google)),el('hr',{class:'loc-rule'}));
 return el('div',{class:'loc-card'},...out);
}
