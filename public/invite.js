import {el,btn,templates,fonts,bodyFonts,dateLabel,titles,labels,fontCss,coverTypeOf,photoFitOf,parseAccountBody,accountRole,coverNameInfo,coverIsBrideFirst,coverDateText,coverVenueInfo,airyFadeDepthOf,cleanHexColor,BG_GRADIENT_DIRS,openingConfig,cleanNameColors,splitTextByNames,isParentsBeforeInvitation,formatExtraDayDate,calendarMeta,galleryFitOf,isRsvpDeadlinePassed,playableQuizItems,gradeQuiz,DEFAULT_QUIZ_SAMPLES,DEFAULT_QUIZ_BODY,quizDateNote} from './model.js';
import {applyInfoStyle,applySectionType,applyCoverTextStyle} from './typography.js';
import {langOf,tr} from './i18n.js';
import {placeStickers,dogCard} from './stickers.js';
import {dogGarden} from './garden.js';
import {locationCard} from './location.js';
const svgSpan=(cls,html)=>{const n=el('span',{class:cls,'aria-hidden':'true'});n.innerHTML=html;return n};
const MUM='<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2">'+[0,45,90,135].map(r=>`<ellipse cx="12" cy="7" rx="2.2" ry="4.4" transform="rotate(${r} 12 11)"/><ellipse cx="12" cy="7" rx="2.2" ry="4.4" transform="rotate(${r+180} 12 11)"/>`).join('')+'<circle cx="12" cy="11" r="1.8"/></g></svg>';
const mum=()=>{const n=el('span',{class:'mum',role:'img','aria-label':'고인'});n.innerHTML=MUM;return n};
const photoSrc=src=>typeof src==='string'&&/^(data:image\/(jpeg|png|webp);base64,|\/api\/media\/[A-Za-z0-9_-]{16,64}$)/.test(src);
const blank=(label='사진')=>el('span',{class:'blank',role:'img','aria-label':label},el('i',{class:'pic-icon','aria-hidden':'true'}),el('small',{},label));
let noticeMemory=0,coverSvgUid=0;
const escXml=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const EN_MON_SHORT=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
function cinemaDateParts(s,lang){
 const m=String(s?.date||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
 const ymd=m?`${m[1]}. ${m[2]}. ${m[3]}`:dateLabel(s);
 let timeLabel='';
 if(!s?.hideTime){
  const tm=String(s?.time||'').match(/^(\d{1,2}):(\d{2})/);
  if(tm){
   const hh=Number(tm[1]),mm=Number(tm[2]);
   if(hh>=0&&hh<24&&mm>=0&&mm<60){
    timeLabel=lang==='en'
     ?`${hh%12||12}:${String(mm).padStart(2,'0')} ${hh<12?'AM':'PM'}`
     :`${hh<12?'오전':'오후'} ${hh%12||12}시${mm?' '+mm+'분':''}`;
   }
  }
 }
 return {ymd,timeLabel};
}
function colorBlockDate(s){
 const m=String(s?.date||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
 if(!m)return dateLabel(s);
 const mo=Number(m[2]),d=Number(m[3]);
 if(s?.coverDateEn&&mo>=1&&mo<=12)return `${EN_MON_SHORT[mo-1]} ${d}`;
 return `${mo}.${String(d).padStart(2,'0')}`;
}
const HEART_SVG='<svg viewBox="0 0 24 22" aria-hidden="true"><path fill="currentColor" d="M12 20.6C11.4 20.1 2 13.7 2 6.8 2 3.4 4.6 1 7.7 1c1.9 0 3.5 1 4.3 2.4C12.8 2 14.4 1 16.3 1 19.4 1 22 3.4 22 6.8c0 6.9-9.4 13.3-10 13.8z"/></svg>';
function callaArcNode(text,uid){
 const n=el('div',{class:'cl-arc'});
 const id='cl-arc-'+uid;
 n.innerHTML=`<svg viewBox="0 0 280 70" role="img" aria-label="${escXml(text)}"><defs><path id="${id}" d="M 38,56 Q 140,12 242,56" fill="none"/></defs><text class="cl-arc-text" text-anchor="middle"><textPath href="#${id}" startOffset="50%">${escXml(text)}</textPath></text></svg>`;
 return n;
}
function callaPearlNode(uid){
 const n=el('span',{class:'cl-pearl','aria-hidden':'true'});
 const gid='cl-p-'+uid,sid='cl-ps-'+uid;
 n.innerHTML=`<svg viewBox="0 0 44 44"><defs><radialGradient id="${gid}" cx="36%" cy="32%" r="64%"><stop offset="0%" stop-color="#ffffff"/><stop offset="28%" stop-color="#fbfaf6"/><stop offset="68%" stop-color="#e3ded3"/><stop offset="100%" stop-color="#bdb6a8"/></radialGradient><radialGradient id="${sid}" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#8b8376" stop-opacity=".28"/><stop offset="100%" stop-color="#8b8376" stop-opacity="0"/></radialGradient></defs><ellipse cx="23" cy="36" rx="11" ry="4.2" fill="url(#${sid})"/><circle cx="22" cy="20" r="13.5" fill="url(#${gid})"/><ellipse cx="17.2" cy="15.2" rx="4.2" ry="2.7" transform="rotate(-28 17.2 15.2)" fill="#ffffff" opacity=".88"/></svg>`;
 return n;
}
function callaLilyBotanical(uid){
 const n=el('div',{class:'cl-botanical','aria-hidden':'true'});
 const f='cl-emb-'+uid,g1='cl-g1-'+uid,g2='cl-g2-'+uid,g3='cl-g3-'+uid,gs='cl-gs-'+uid;
 n.innerHTML=`<svg viewBox="0 0 360 390" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><filter id="${f}" x="-18%" y="-12%" width="136%" height="128%"><feDropShadow dx="3" dy="8" stdDeviation="6" flood-color="#b9b4a8" flood-opacity=".34"/><feDropShadow dx="-2" dy="-2" stdDeviation="3" flood-color="#ffffff" flood-opacity=".75"/></filter><linearGradient id="${g1}" x1="18%" y1="8%" x2="86%" y2="92%"><stop offset="0%" stop-color="#ffffff"/><stop offset="48%" stop-color="#f7f6f1"/><stop offset="84%" stop-color="#e9e6de"/><stop offset="100%" stop-color="#dbd7cd"/></linearGradient><linearGradient id="${g2}" x1="12%" y1="10%" x2="88%" y2="90%"><stop offset="0%" stop-color="#fdfcfa"/><stop offset="52%" stop-color="#f2f0ea"/><stop offset="100%" stop-color="#dfdacf"/></linearGradient><linearGradient id="${g3}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ffffff"/><stop offset="60%" stop-color="#f0eee7"/><stop offset="100%" stop-color="#dad6cb"/></linearGradient><linearGradient id="${gs}" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#fdfcf9"/><stop offset="55%" stop-color="#f1efe8"/><stop offset="100%" stop-color="#dcd8ce"/></linearGradient></defs><g filter="url(#${f})"><path d="M180 390 C184 338 190 278 199 208 L212 208 C203 280 198 338 194 390 Z" fill="url(#${gs})"/><path d="M170 390 C162 332 146 278 128 228 L139 224 C158 274 174 330 182 390 Z" fill="url(#${gs})"/><path d="M168 390 C145 344 106 312 46 300 C88 286 132 296 164 336 C173 347 178 366 181 390 Z" fill="url(#${g2})"/><path d="M196 390 C216 320 250 264 294 202 C298 196 302 190 306 183 C292 228 274 282 246 334 C232 359 221 376 213 390 Z" fill="url(#${g3})"/><path d="M196 390 C210 330 236 276 286 216 C272 258 248 312 214 390 Z" fill="#ffffff" opacity=".48"/><path d="M198 226 C188 188 184 148 188 112 C192 78 214 54 246 48 C264 45 278 52 287 60 C272 62 262 72 260 88 C258 106 250 120 236 134 C222 148 214 184 212 226 Z" fill="url(#${g1})"/><path d="M198 224 C188 192 178 152 176 116 C175 84 198 58 232 54 C248 52 262 56 274 62 C254 64 244 74 240 94 C236 114 222 128 210 144 C202 155 200 186 202 224 Z" fill="url(#${g2})"/><path d="M214 134 C221 124 224 114 223 102 C222 97 226 95 229 100 C233 111 230 124 222 135 Z" fill="#ebe8df"/><path d="M188 118 C196 92 214 70 242 63" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity=".82"/><path d="M132 238 C118 202 98 176 96 146 C94 118 114 98 136 96 C158 94 176 112 174 134 C172 154 156 168 148 192 C143 207 142 222 142 238 Z" fill="url(#${g1})"/><path d="M132 236 C122 204 108 174 108 148 C108 124 126 106 146 108 C162 110 170 124 166 142 C162 158 146 172 140 198 C138 210 137 224 137 236 Z" fill="url(#${g2})"/><path d="M136 164 C132 154 132 144 136 135 C138 131 142 132 142 137 C142 147 141 157 139 165 Z" fill="#e8e4da"/><path d="M107 138 C112 116 128 104 148 106" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".78"/></g></svg>`;
 return n;
}
export function invitation(s0,actions,publicView=false,opening=false){
 const lang=langOf(s0),s={...s0,lang},T=k=>tr(lang,k);
 const photo=(src,label='사진',fitKey)=>{
  if(!photoSrc(src))return blank(label);
  const img=el('img',{class:'photo',src,alt:label});
  if(!fitKey)return img;
  const fit=photoFitOf(s,fitKey);
  img.style.objectPosition=fit.x+'% '+fit.y+'%';
  img.style.transform='scale('+(fit.z/100)+')';
  img.style.transformOrigin=fit.x+'% '+fit.y+'%';
  return el('span',{class:'photo-frame'},img);
 };
 const root=el('article',{class:'invitation texture-'+({'기본':'plain','종이':'paper','줄무늬':'line'}[s.texture]||'plain')});
 root.classList.add('tpl'+(Number(s.template)||0),'scale-'+({'크게':'l','더 크게':'xl'}[s.textScale]||'m'));if(lang==='en')root.classList.add('lang-en');if(s.noZoom)root.classList.add('nozoom');root.dataset.lang=lang;
 root.style.setProperty('--accent',/^#[\da-f]{6}$/i.test(s.accent)?s.accent:'#624141');
 root.style.setProperty('--paper',/^#[\da-f]{6}$/i.test(s.paper)?s.paper:'#fffdf7');
 if(s.bgGradient){
  const gStart=cleanHexColor(s.bgGradientStart)||cleanHexColor(s.paper)||'#fffdf7';
  const gEnd=cleanHexColor(s.bgGradientEnd)||'#f3e7dc';
  const gDir=BG_GRADIENT_DIRS.includes(s.bgGradientDir)?s.bgGradientDir:'180deg';
  root.classList.add('has-bg-gradient');
  root.style.setProperty('--bg-grad-start',gStart);
  root.style.setProperty('--bg-grad-end',gEnd);
  root.style.setProperty('--bg-grad-dir',gDir);
 }
 root.style.setProperty('--english',fonts[s.font]||fonts['필기체']);root.style.setProperty('--bodyfont',bodyFonts[s.bodyFont]||bodyFonts['명조']);
 root.style.setProperty('--type',Math.max(25,Math.min(75,Number(s.size)||47))+'px');root.style.setProperty('--bodytype',Math.round(Math.max(12,Math.min(25,Number(s.bodySize)||15))*({'크게':1.15,'더 크게':1.3}[s.textScale]||1))+'px');
 root.style.setProperty('--space',({'좁게':'38px','보통':'59px','넓게':'83px'})[s.spacing]||'59px');
 const typ=Number(s.template)||0;let chapterNo=0,toneNo=0;
 const hiddenList=Array.isArray(s.hidden)?s.hidden:[];
 const orderList=Array.isArray(s.order)?s.order:[];
 const chapters={invitation:'초대합니다',day:'그날',gallery:'우리의 장면들',location:'오시는 길',guestbook:'마음을 남겨 주세요'};
 function bind(n,key){if(!publicView){n.dataset.jump=key;n.onclick=e=>{if(!e.target.closest('a,button,summary,details'))actions.edit(key)}}return n}
 function block(id,...content){
  const node=bind(el('section',{class:'block '+id+(s.reveal?' rv':''),'data-sec':id}),id);
  const color=s.sectionColors?.[id];if(/^#[0-9a-f]{6}$/i.test(color||''))node.style.backgroundColor=color;
  if(titles[id]&&!s[id+'NoTitle']&&id!=='quiz'){
   const customTitle=typeof s[id+'Title']==='string'?s[id+'Title']:'';
   const customSub=typeof s[id+'Sub']==='string'?s[id+'Sub']:null;
   node.append(el('h2',{},customTitle||titles[id]));
   const sub=customSub??({day:'',ending:'',guests:'참석 여부',guestbook:'축하의 글을 남겨 주세요',couple:'신랑과 신부',childhood:'두 사람의 어린 시절'}[id]??labels[id]);if(sub)node.append(el('small',{},customSub?sub:T(sub)));
  }
  if(typ===11&&chapters[id])node.prepend(el('div',{class:'chapter'},el('small',{},'Chapter '+String(++chapterNo).padStart(2,'0')),(()=>{const t=(s.chapterTitles?.[id]??chapters[id]).trim();return t?el('strong',{},t):''})()));
  if(typ===11)node.dataset.tone=String(toneNo++%3);
  node.append(...content.filter(Boolean));return node;
 }
 function makeCover(){
  const cover=el('header',{class:'cover t'+typ,'data-sec':'cover'});
  const color=s.sectionColors?.cover;if(/^#[0-9a-f]{6}$/i.test(color||''))cover.style.backgroundColor=color;
  const nameInfo=coverNameInfo(s);
  const venueInfo=coverVenueInfo(s,typ);
  const dateStr=coverDateText(s,typ,lang);
  const alignCss=({'왼쪽':'left','가운데':'center','오른쪽':'right'})[s.align];
  const makeVenueNode=()=>{
   if(venueInfo.twoLine&&venueInfo.lines.length>1){
    return el('p',{class:'venue two-line'},el('span',{class:'venue-name'},venueInfo.venue),el('span',{class:'venue-hall'},venueInfo.hall));
   }
   return el('p',{class:'venue'},venueInfo.text);
  };
  const makeCustomNameNode=(tag='h1',cls='cover-custom-name')=>el(tag,{class:cls,style:{textAlign:alignCss}},...nameInfo.lines.map(line=>el('span',{class:'cover-name-line'},line||'\u00A0')));
  const title=nameInfo.custom?null:el('div',{class:'en-names',style:{textAlign:alignCss,fontWeight:s.weight==='굵게'?'700':s.weight==='얇게'?'300':'400'}},el('span',{},nameInfo.enPair[0]),el('span',{},'& '+nameInfo.enPair[1]));
  const pic=bind(el('div',{class:'cover-photo'},photo(s.coverPhoto,'사진','coverPhoto')), 'cover');
  const ko=nameInfo.custom?makeCustomNameNode('h1','cover-custom-name'):el('h1',{},nameInfo.ko);
  const caption=makeVenueNode();
  const date=el('p',{class:'date'+(s.coverDateEn?' date-en':'')},dateStr);
  if(typ&&typ<12&&typ!==10)cover.append(el('div',{class:'cover-kicker'},['','Wedding Invitation','WEDDING FILM','You are invited','Save the date','Save the Date',"We’re Getting Married",'One Evening','Together with our families','The Wedding of','','The Wedding Day'][typ]));
  if(title)cover.append(pic,bind(title,'cover'),bind(ko,'cover'));
  else cover.append(pic,bind(ko,'cover'));
  if(s.subtitle)cover.append(el('p',{class:'subtitle'},s.subtitle));
  cover.append(bind(caption,'day'),bind(date,'day'));
  if(s.sticker!=='없음'){
   const item=s.sticker==='내 스티커'?(photoSrc(s.cutout)?el('img',{class:'photo',src:s.cutout,alt:'내 스티커'}):blank('내 스티커')):s.sticker;
   const variant={'살랑이기':' sway','반짝이기':' sparkle'}[s.stickerMotion]||'';
   cover.append(el('span',{class:'sticker'+variant,style:{left:Number(s.stickerX)+'%',top:Number(s.stickerY)+'%',width:Number(s.stickerSize)+'cqw',fontSize:Number(s.stickerSize)+'cqw'}},item));
  }
  if(typ===10){
   const names=nameInfo.custom
    ?bind(el('div',{class:'ss-names cover-custom-name'},...nameInfo.lines.map(line=>el('span',{class:'cover-name-line'},line||'\u00A0'))),'cover')
    :bind(el('div',{class:'ss-names'},el('span',{},nameInfo.enPair[0]),el('i',{},'&'),el('span',{},nameInfo.enPair[1])),'cover');
   const kids=[...cover.querySelectorAll('.sticker')];
   cover.replaceChildren(pic,names,el('span',{class:'ss-rule','aria-hidden':'true'}),bind(el('p',{class:'date'+(s.coverDateEn?' date-en':'')},dateStr),'day'),bind(el('p',{class:'venue'},venueInfo.venue),'day'),venueInfo.hall?el('p',{class:'hall'},venueInfo.hall):'',...kids);
  }
  if(typ===12){
   const kids=[...cover.querySelectorAll('.sticker')];
   const depth=airyFadeDepthOf(s);
   cover.style.setProperty('--airy-fade-depth',depth+'%');
   if(depth>0){
    cover.style.setProperty('--airy-stop-1',Math.round(depth*.45)+'%');
    cover.style.setProperty('--airy-stop-2',Math.round(depth*.68)+'%');
    cover.style.setProperty('--airy-stop-3',depth+'%');
   }else{
    cover.style.setProperty('--airy-stop-1','0%');
    cover.style.setProperty('--airy-stop-2','0%');
    cover.style.setProperty('--airy-stop-3','0%');
   }
   const airyKids=[];
   if(nameInfo.custom)airyKids.push(bind(makeCustomNameNode('h1','cover-custom-name'),'cover'));
   airyKids.push(el('p',{class:'date'+(s.coverDateEn?' date-en':'')},dateStr),makeVenueNode());
   cover.replaceChildren(pic,el('div',{class:'airy-fade'+(depth===0?' is-off':''),'aria-hidden':'true'}),bind(el('div',{class:'airy-text'},...airyKids),'day'),!nameInfo.custom?el('h1',{class:'sr-only'},nameInfo.ko):'',...kids);
  }
  if(typ===13){
   const kids=[...cover.querySelectorAll('.sticker')];
   const tagline=(s.subtitle||'').trim()||'TWO HEARTS BECOME ONE';
   const cpNames=nameInfo.custom
    ?makeCustomNameNode('h1','cover-custom-name cp-names')
    :el('h1',{class:'cp-names'},el('span',{},nameInfo.koPair[0]),el('span',{},nameInfo.koPair[1]));
   const rawEn=[String(s.groomEn||'Groom'),String(s.brideEn||'Bride')];
   if(coverIsBrideFirst(s))rawEn.reverse();
   const [e1,e2]=(nameInfo.enPair||rawEn).map(v=>String(v||'').trim().toUpperCase()||'COUPLE');
   const credits=`A ${e1} AND ${e2} PRODUCTION · "THE PROMISE"\nSTARRING ${e1} & ${e2} · WITH OUR BELOVED FAMILIES AND FRIENDS\nMUSIC BY THE FIRST DANCE · EDITED BY TIME · DIRECTED BY LOVE`;
   const {ymd,timeLabel}=cinemaDateParts(s,lang);
   const dateRow=s.coverDateEn
    ?el('div',{class:'cp-date-row'},el('p',{class:'date date-en'},dateStr))
    :el('div',{class:'cp-date-row'},el('p',{class:'date'},ymd),el('span',{class:'cp-ceremony'},'IN CEREMONY'));
   const cpVenue=(()=>{
    if(venueInfo.twoLine&&venueInfo.lines.length>1){
     return el('p',{class:'venue two-line'},el('span',{class:'venue-name'},venueInfo.venue),el('span',{class:'venue-hall'},[venueInfo.hall,!s.coverDateEn&&timeLabel].filter(Boolean).join(' · ')));
    }
    return el('p',{class:'venue'},[venueInfo.text,!s.coverDateEn&&timeLabel].filter(Boolean).join(' · '));
   })();
   cover.replaceChildren(
    pic,
    el('div',{class:'cp-scrim','aria-hidden':'true'}),
    el('div',{class:'cp-top'},el('p',{class:'subtitle cp-tagline'},tagline),bind(cpNames,'cover')),
    el('div',{class:'cp-bottom'},
     el('div',{class:'cp-title'},el('span',{class:'cp-title-the'},'The'),el('strong',{class:'cp-title-main'},'PROMISE')),
     el('p',{class:'cp-credits'},credits),
     bind(dateRow,'day'),
     bind(cpVenue,'day')),
    ...kids
   );
  }
  if(typ===14){
   const kids=[...cover.querySelectorAll('.sticker')];
   const hearts=el('div',{class:'cb-hearts','aria-hidden':'true'},
    svgSpan('cb-heart h1',HEART_SVG),svgSpan('cb-heart h2',HEART_SVG),svgSpan('cb-heart h3',HEART_SVG),svgSpan('cb-heart h4',HEART_SVG));
   const badge=bind(el('div',{class:'cb-badge'},el('p',{class:'date'+(s.coverDateEn?' date-en':'')},colorBlockDate(s))),'day');
   const phrase=(s.subtitle||'').trim()||'COME FOR THE LOVE\nSTAY FOR THE MARRIAGE';
   const cbNames=nameInfo.custom
    ?makeCustomNameNode('h1','cover-custom-name cb-names')
    :el('h1',{class:'cb-names'},el('span',{},nameInfo.enPair[0]),el('span',{},nameInfo.enPair[1]));
   cover.replaceChildren(
    el('div',{class:'cb-hero'},pic,badge,hearts),
    el('div',{class:'cb-panel'},
     el('div',{class:'cb-copy'},el('p',{class:'subtitle cb-phrase'},phrase),bind(makeVenueNode(),'day')),
     bind(cbNames,'cover')),
    ...kids
   );
  }
  if(typ===15){
   const kids=[...cover.querySelectorAll('.sticker')];
   const uid=++coverSvgUid;
   const arcText=(s.subtitle||'').trim()||'The marriage of';
   const clNames=nameInfo.custom
    ?makeCustomNameNode('h1','cover-custom-name cl-names')
    :el('h1',{class:'cl-names'},el('span',{class:'cl-name'},nameInfo.enPair[0]),callaPearlNode(uid),el('span',{class:'cl-name'},nameInfo.enPair[1]));
   cover.replaceChildren(
    el('div',{class:'cl-head'},callaArcNode(arcText,uid),bind(clNames,'cover')),
    callaLilyBotanical(uid),
    bind(el('div',{class:'cl-meta'},el('p',{class:'date'+(s.coverDateEn?' date-en':'')},dateStr),makeVenueNode()),'day'),
    ...kids
   );
  }
  if(typ===16){
   const kids=[...cover.querySelectorAll('.sticker')];
   const greeting=(s.subtitle||'').trim()||'아름다운 날,\n첫 시작을 축복해 주세요';
   const edNames=nameInfo.custom
    ?makeCustomNameNode('h1','cover-custom-name ed-names')
    :el('h1',{class:'ed-names'},el('span',{},nameInfo.enPair[0]),el('span',{},nameInfo.enPair[1]));
   cover.replaceChildren(
    pic,
    el('div',{class:'ed-footer'},
     el('div',{class:'ed-left'},
      el('span',{class:'ed-rule','aria-hidden':'true'}),
      el('p',{class:'subtitle ed-greeting'},greeting),
      bind(el('p',{class:'date'+(s.coverDateEn?' date-en':'')},dateStr),'day'),
      bind(makeVenueNode(),'day')),
     el('div',{class:'ed-right'},bind(edNames,'cover'))),
    ...kids
   );
  }
  if(typ===11){
   const pin=el('div',{class:'hero-pin'});pin.append(...cover.childNodes);cover.append(pin);
   const photo=pin.querySelector('.cover-photo'),stickers=[...pin.querySelectorAll('.sticker')];
   const top=el('div',{class:'hero-copy hero-copy-top'}),bot=el('div',{class:'hero-copy hero-copy-bottom'}),gap=el('div',{class:'hero-gap','aria-hidden':'true'});
   for(const n of [...pin.childNodes]){
    if(n===photo||stickers.includes(n))continue;
    if(n.classList?.contains('cover-kicker')||n.classList?.contains('en-names')||n.classList?.contains('cover-custom-name'))top.append(n);else bot.append(n);
   }
   pin.replaceChildren(top,gap,photo,bot,...stickers);
  }
  if((publicView||opening)&&s.mood!=='없음'){
   cover.classList.add('opening','fx'+(['이름 떠오르기','영화 타이틀','초점 맞추기','손글씨','가운데서 열리기'].indexOf(s.mood)+1));
   cover.style.setProperty('--opening-speed',String(openingConfig(s).speed));
  }
  return bind(cover,'cover');
 }
 function applyCoverType(cover,state){
  const cfg=coverTypeOf(state),x=Number(cfg.x)||0,y=Number(cfg.y)||0,size=Number(cfg.size)||100,font=fontCss(cfg.font);
  cover.style.setProperty('--cover-x',x+'cqw');
  cover.style.setProperty('--cover-y',y+'cqw');
  cover.style.setProperty('--cover-scale',String(size/100));
  if(font){cover.classList.add('has-cover-font');cover.style.setProperty('--cover-font',font)}
  for(const n of cover.querySelectorAll('.cover-kicker,.en-names,.ss-names,h1,.cover-custom-name,.subtitle,.venue,.date,.hall,.airy-text,.cp-title,.cp-credits,.cl-arc,.ed-rule')){
   if(n.classList.contains('sr-only')||(n.closest('.airy-text')&&!n.classList.contains('airy-text')))continue;
   n.classList.add('cover-type');
  }
 }
 const p=(txt)=>el('p',{},txt||'');
 const contactLines=['신랑','신랑 아버지','신랑 어머니','신부','신부 아버지','신부 어머니'].flatMap((n,i)=>{
  const value=String(s['tel'+i]||'').replace(/[^\d+]/g,'');return value?[el('a',{class:'chip',href:'tel:'+value},T(n)+'　'+T('전화'))]:[];
 });if(s.brideFirst)contactLines.reverse();
 function calendar(){
  const meta=calendarMeta(s,lang);
  const box=el('div',{class:'calendar'});
  if(!meta)return box;
  if(meta.lang==='en')box.classList.add('cal-en');
  if(s.calendarLang)box.classList.add('cal-explicit');
  const extraSet=new Set();
  if(s.multiDay&&Array.isArray(s.extraDays)){
   for(const ev of s.extraDays){
    const m=String(ev.date||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if(m&&Number(m[1])===meta.year&&Number(m[2])===meta.month&&Number(m[3])!==meta.day)extraSet.add(Number(m[3]));
   }
  }
  if(s.calendarStyle==='간략형'){
   box.classList.add('calendar-compact');
   box.append(el('div',{class:'cal-compact-head'},el('b',{},meta.header),el('span',{class:'cal-compact-wd'},meta.weekdayFull)));
   const grid=el('div',{class:'days cal-week'});
   for(const ch of meta.weekdays)grid.append(el('small',{},ch));
   for(const num of meta.weekCells){
    if(num==null)grid.append(el('span'));
    else grid.append(el('span',{class:num===meta.day?'today':extraSet.has(num)?'extra-day':''},String(num)));
   }
   box.append(grid);
   return box;
  }
  box.append(el('b',{},meta.header));
  const grid=el('div',{class:'days'});
  for(const ch of meta.weekdays)grid.append(el('small',{},ch));
  for(let i=0;i<meta.firstWeekday;i++)grid.append(el('span'));
  for(let i=1;i<=meta.daysInMonth;i++)grid.append(el('span',{class:i===meta.day?'today':extraSet.has(i)?'extra-day':''},String(i)));
  box.append(grid);
  return box;
 }
 function countdown(){
  const at=s.date+'T'+(s.hideTime?'00:00':(s.time||'12:00'))+':00';
  return el('div',{class:'countdown','data-lang':lang,'data-at':at},el('div',{class:'cells'},...[['d','DAYS'],['h','HOURS'],['m','MIN'],['s','SEC']].map(([k,n])=>el('span',{},el('b',{'data-k':k},'0'),el('small',{},n)))),el('p',{class:'left'},''));
 }
 const nc=cleanNameColors(s.nameColors);
 const parentsFirst=isParentsBeforeInvitation(s.order);
 function renderGreeting(text){
  if(!nc.groom&&!nc.bride)return p(text);
  const parts=splitTextByNames(text,[
   {name:s.groom,color:nc.groom,role:'groom'},
   {name:s.bride,color:nc.bride,role:'bride'}
  ]);
  return el('p',{class:'inv-body'},...parts.map(seg=>seg.color?el('span',{class:'inv-name inv-name-'+seg.role,style:{color:seg.color}},seg.text):seg.text));
 }
 function parent(side,rel){
  const pColor=side==='g'?nc.groomParents:nc.brideParents;
  const cColor=side==='g'?nc.groom:nc.bride;
  const who=[0,1].map(i=>{
   const name=s[side+'Parent'+i]||T((side==='g'?'신랑':'신부')+' '+(i?'어머니':'아버지'));
   const nameSpan=el('span',{class:'parent-name '+(side==='g'?'groom-parent':'bride-parent'),style:pColor?{color:pColor}:null},name);
   if(!s[side+'Late'+i])return nameSpan;
   return el('span',{class:'late'},s[side+'LateStyle'+i]==='국화'?mum():'故 ',nameSpan);
  });
  const me=side==='g'?s.groom:s.bride,bap=side==='g'?s.groomBaptism:s.brideBaptism,relation=s[side+'Relation']||rel;
  const tail=el('b',{class:'child '+(side==='g'?'groom-name':'bride-name'),style:cColor?{color:cColor}:null},me,bap?el('small',{class:'baptism'},' ('+bap+')'):'');
  if(s.parentsLayout==='세로형'){
   return el('div',{class:'parent-col'},
    el('div',{class:'parent-pair'},who[0],who[1]),
    el('small',{class:'parent-rel'},lang==='en'?T(relation)+' of':'의 '+relation),
    tail
   );
  }
  if(s.parentsLayout==='이름만'){
   return el('p',{class:'parent-names-only'},
    el('span',{class:'parent-pair-inline'},who[0],' · ',who[1]),
    el('span',{class:'parent-dot','aria-hidden':'true'},' · '),
    tail
   );
  }
  return lang==='en'?el('p',{},T(relation)+' of ',who[0],' & ',who[1],' · ',tail):el('p',{},who[0],' · ',who[1],' 의 '+relation+' ',tail);
 }
 const parentLines=[parent('g','아들'),parent('b','딸')];if(s.brideFirst)parentLines.reverse();
 function extraDaysBlock(){
  if(!s.multiDay)return null;
  const items=(Array.isArray(s.extraDays)?s.extraDays:[]).filter(ev=>ev&&[ev.label,ev.date,ev.time,ev.venue,ev.hall].some(v=>String(v||'').trim()));
  if(!items.length)return !publicView?el('p',{class:'extra-days-empty'},'추가 예식 일정을 입력하면 여기에 표시돼요.'):null;
  return el('div',{class:'extra-days'},...items.map(ev=>{
   const dateStr=formatExtraDayDate(ev,{lang,hideTime:s.hideTime});
   const place=[ev.venue,ev.hall].map(v=>String(v||'').trim()).filter(Boolean).join(' ');
   return el('div',{class:'extra-day-item'},
    ev.label&&el('b',{class:'extra-day-label'},ev.label),
    dateStr&&el('p',{class:'extra-day-date'},dateStr),
    place&&el('p',{class:'extra-day-venue'},place)
   );
  }));
 }
 function togetherLine(big){
  const start=new Date((s.togetherStart||'')+'T00:00:00+09:00');const today=new Date(new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'})+'T00:00:00+09:00');
  if(Number.isNaN(+start))return !publicView&&p('만난 날을 입력하면 함께한 날이 표시돼요.');
  const n=Math.floor((today-start)/864e5)+1;
  return el('div',{class:'together-line'+(big?' big':'')},el('span',{},T('함께한 지')),el('b',{},n.toLocaleString(lang==='en'?'en-US':'ko-KR')),el('span',{},T('일째')));
 }
 const galleryPhoto=(src,i)=>{
  if(!photoSrc(src))return blank('사진');
  const img=el('img',{class:'photo',src,alt:'갤러리 사진 '+(i+1),...(s.galleryProtect?{draggable:'false'}:{})});
  if(s.galleryProtect){
   img.addEventListener('contextmenu',e=>e.preventDefault());
   img.addEventListener('dragstart',e=>e.preventDefault());
  }
  const fit=galleryFitOf(s,i);
  const customFit=fit.z!==100||fit.x!==50||fit.y!==50;
  if(customFit){
   img.style.objectPosition=fit.x+'% '+fit.y+'%';
   if(fit.z!==100){
    img.style.transform='scale('+(fit.z/100)+')';
    img.style.transformOrigin=fit.x+'% '+fit.y+'%';
   }
   return el('span',{class:'photo-frame gal-frame'},img);
  }
  return s.galleryLayout==='아치형'?el('span',{class:'photo-frame gal-frame'},img):img;
 };
 const gallery=()=>{
  const items=Array.isArray(s.gallery)?s.gallery:[];
  const layoutCls=s.galleryLayout==='넘겨보기'?'slides':s.galleryLayout==='아치형'?'arch':'';
  const protCls=s.galleryProtect?' gallery-protected':'';
  const protectAttrs=s.galleryProtect?{oncontextmenu:e=>e.preventDefault(),ondragstart:e=>e.preventDefault()}:{};
  return el('div',{class:('gallery-grid '+layoutCls+protCls).trim(),...protectAttrs},
   ...(items.length?items:[null,null,null]).map((v,i)=>{
    if(!v)return photo(null);
    const node=galleryPhoto(v,i);
    if(s.galleryLightbox===false)return el('div',{class:'gal-tile',...protectAttrs},node);
    return btn(node,()=>actions.lightbox(items,i),{'aria-label':(i+1)+'번째 사진 크게 보기',...protectAttrs});
   }));
 };
 function film(){
  if(!s.filmUrl)return !publicView&&block('film',el('h2',{},'Film'),p('영상'));
  let id='';try{const u=new URL(s.filmUrl);if(u.hostname==='youtu.be')id=u.pathname.slice(1);else if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname))id=u.searchParams.get('v')||u.pathname.split('/').pop()}catch{}
  if(!/^[a-zA-Z0-9_-]{11}$/.test(id))return block('film',p('영상 주소를 확인해 주세요.'));
  return block('film',el('h2',{},'Film'),el('iframe',{class:'video',title:'예식 영상',loading:'lazy',allowfullscreen:true,src:'https://www.youtube-nocookie.com/embed/'+id}));
 }
 let noticeIndex=noticeMemory;
 function noticeBlock(){
  const DEF='축하 화환은 정중히 사양합니다.\n보내 주시는 마음만 감사히 받겠습니다.';
  let items=(Array.isArray(s.noticeItems)?s.noticeItems:[]).filter(x=>x&&typeof x==='object').map(x=>({tab:String(x.tab||'').trim(),photo:typeof x.photo==='string'&&/^(data:image\/(jpeg|png|webp);base64,|\/api\/media\/[A-Za-z0-9_-]{16,64}$)/.test(x.photo)?x.photo:'',body:String(x.body||'').trim()})).filter(x=>x.tab||x.photo||x.body);
  if(!items.length)items=[{tab:'화환 안내',photo:'',body:String(s.wreathMessage||'').trim()||DEF}];
  const n=items.length;
  if(noticeIndex>=n||noticeIndex<0)noticeIndex=0;
  const wrap=el('div',{class:'notice','data-notice':''});
  const viewport=el('div',{class:'notice-view'});
  const track=el('div',{class:'notice-track'});
  const slides=items.map((x,i)=>el('div',{class:'notice-slide'+(x.photo?' has-photo':''),role:'tabpanel','aria-hidden':String(i!==noticeIndex)},
    x.photo?el('div',{class:'notice-photo'},el('img',{src:x.photo,alt:x.tab||'안내 사진',loading:'lazy',decoding:'async',draggable:'false'})):null,
    x.body?el('p',{class:'notice-text'},x.body):null));
  track.append(...slides);viewport.append(track);
  const tabs=items.map((x,i)=>el('button',{type:'button',class:'notice-tab',role:'tab',onclick:()=>go(i)},x.tab||('안내 '+(i+1))));
  const dots=items.map((x,i)=>el('button',{type:'button',class:'notice-dot','aria-label':(i+1)+'번째 안내',onclick:()=>go(i)}));
  function sync(){
   tabs.forEach((t,i)=>{t.classList.toggle('active',i===noticeIndex);t.setAttribute('aria-selected',String(i===noticeIndex))});
   dots.forEach((d,i)=>{d.classList.toggle('active',i===noticeIndex)});
   slides.forEach((sl,i)=>sl.setAttribute('aria-hidden',String(i!==noticeIndex)));
   const h=slides[noticeIndex]?.offsetHeight;if(h)viewport.style.height=h+'px';
  }
  function paint(){track.style.transform='translateX('+(-noticeIndex*100)+'%)';sync()}
  function go(i){noticeIndex=noticeMemory=Math.max(0,Math.min(n-1,i));paint()}
  let sx=0,sy=0,dx=0,drag=false,lock=null,pid=null;
  viewport.addEventListener('pointerdown',e=>{if(n<2||e.button>0)return;sx=e.clientX;sy=e.clientY;dx=0;drag=true;lock=null;pid=e.pointerId});
  viewport.addEventListener('pointermove',e=>{
   if(!drag)return;dx=e.clientX-sx;const dy=e.clientY-sy;
   if(lock===null&&(Math.abs(dx)>8||Math.abs(dy)>8)){lock=Math.abs(dx)>Math.abs(dy)?'x':'y';if(lock==='x'){try{viewport.setPointerCapture(pid)}catch{}}}
   if(lock==='x'){track.classList.add('dragging');const edge=((noticeIndex===0&&dx>0)||(noticeIndex===n-1&&dx<0))?.35:1;track.style.transform='translateX(calc('+(-noticeIndex*100)+'% + '+(dx*edge)+'px))'}
  });
  const end=()=>{if(!drag)return;drag=false;track.classList.remove('dragging');if(lock==='x'){const th=Math.max(36,viewport.clientWidth*.18);if(dx<-th)go(noticeIndex+1);else if(dx>th)go(noticeIndex-1);else paint()}lock=null};
  viewport.addEventListener('pointerup',end);viewport.addEventListener('pointercancel',end);
  wrap.append(el('div',{class:'notice-tabs',role:'tablist'},...tabs),viewport,...(n>1?[el('div',{class:'notice-dots'},...dots)]:[]));
  if(n<2)wrap.classList.add('single');
  sync();
  requestAnimationFrame(()=>sync());
  slides.forEach(sl=>sl.querySelectorAll('img').forEach(im=>{if(!im.complete)im.addEventListener('load',sync,{once:true})}));
  if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(()=>{if(wrap.isConnected)sync();else ro.disconnect()});requestAnimationFrame(()=>slides.forEach(sl=>ro.observe(sl)))}
  return block('wreath',wrap);
 }
 function quizBlock(){
  const customItems=playableQuizItems(s.quiz);
  const isSample=!customItems.length&&!publicView;
  const items=customItems.length?customItems:(publicView?[]:DEFAULT_QUIZ_SAMPLES);
  const align={'왼쪽':'left','가운데':'center','오른쪽':'right'}[s.quizAlign]||'center';
  const title=s.quizNoTitle?'':(typeof s.quizTitle==='string'&&s.quizTitle.trim()?s.quizTitle.trim():(lang==='en'?'Guest mini event':'하객 참여 미니 이벤트'));
  const body=(typeof s.quizBody==='string'&&s.quizBody.trim())?s.quizBody:DEFAULT_QUIZ_BODY;
  const teaser=el('div',{class:'quiz-show','data-quiz':'',style:{textAlign:align}},
   title&&el('h2',{class:'quiz-show-title'},title),
   el('p',{class:'quiz-show-body'},body),
   el('img',{class:'quiz-show-art',src:'./assets/quiz-couple.svg',alt:'',width:160,height:120}),
   btn([el('i',{class:'quiz-show-dot','aria-hidden':'true'}),'퀴즈쇼 참여하기'],e=>{e.stopPropagation();startQuiz()},{class:'quiz-show-go'}),
   el('p',{class:'quiz-show-note'},quizDateNote(s.date,lang)));
  const stage=el('div',{class:'quiz-show-stage',hidden:true});
  const root=block('quiz',teaser,stage);
  function startQuiz(){
   if(!items.length){stage.hidden=false;stage.replaceChildren(el('p',{class:'quiz-show-note'},T('아직 등록된 퀴즈가 없어요.')));return}
   teaser.hidden=true;stage.hidden=false;
   playQuiz(stage,items,isSample);
  }
  return root;
 }
 function playQuiz(wrap,items,isSample){
  const letters=['A','B','C','D'];
  let step=0,finished=false,timer=0,left=0;
  let selections=new Array(items.length).fill(null);
  const started=Date.now();
  const stopTimer=()=>{if(timer){clearInterval(timer);timer=0}};
  function armTimer(){
   stopTimer();
   const limit=items[step]?.timeLimit||0;
   left=limit;
   if(!limit||selections[step]!==null)return;
   timer=setInterval(()=>{
    left-=1;
    const clock=wrap.querySelector('.quiz-timer');
    if(clock)clock.textContent=left+'초';
    if(left<=0){stopTimer();if(selections[step]===null){selections[step]=items[step].type==='주관식'?'':' -1';paint()}}
   },1000);
  }
  function paint(){
   const sampleTag=isSample?el('p',{class:'quiz-sample-tag'},lang==='en'?'Sample quiz · Add your own questions in the editor':'예시 퀴즈 · 왼쪽 패널에서 질문을 직접 편집해 보세요'):null;
   if(finished){
    const res=gradeQuiz(items,selections,s.quizResults,lang);
    const scoreSub=lang==='en'
     ?`${res.percent}% · ${res.score} of ${res.total} correct`
     :`${res.percent}점 · ${res.total}문제 중 ${res.score}문제 정답`;
    const review=el('ol',{class:'quiz-review'},...items.map((q,i)=>{
     const d=res.details[i];
     const answerLabel=q.type==='주관식'?(q.answerText||q.options[q.answer]||''):q.options[q.answer];
     return el('li',{class:d.correct?'ok':'no'},
      el('span',{class:'quiz-rev-mark','aria-label':d.correct?T('정답'):T('아쉬워요!')},d.correct?'✓':'✕'),
      el('div',{class:'quiz-rev-body'},
       el('b',{},`Q${i+1}. ${q.question}`),
       el('small',{},`${T('정답')}: ${answerLabel}`)));
    }));
    const rankBox=el('div',{class:'quiz-rank'});
    wrap.replaceChildren(...[
     sampleTag,
     el('div',{class:'quiz-result'},
      el('small',{class:'quiz-res-kicker'},T('퀴즈 결과')),
      el('div',{class:'quiz-score'},el('b',{},String(res.score)),el('span',{},'/ '+res.total)),
      el('p',{class:'quiz-score-sub'},scoreSub),
      el('div',{class:'quiz-bar'},el('span',{style:{width:res.percent+'%'}})),
      el('p',{class:'quiz-res-msg'},res.message),
      review,
      rankBox,
      btn(T('다시 풀기'),e=>{e.stopPropagation();step=0;finished=false;selections=new Array(items.length).fill(null);paint()},{class:'chip quiz-retry'}))
    ].filter(Boolean));
    if(publicView&&s.quizRevealRank)submitQuizRank(res,rankBox,Date.now()-started);
    return;
   }
   const q=items[step];
   const picked=selections[step];
   const answered=picked!==null;
   const isCorrect=answered&&(q.type==='주관식'?gradeQuiz([q],[picked],s.quizResults,lang).details[0].correct:picked===q.answer);
   const pct=Math.round(((step+(answered?1:0))/items.length)*100);
   const head=el('div',{class:'quiz-head'},
    el('span',{class:'quiz-step'},`Q${step+1} / ${items.length}`),
    el('div',{class:'quiz-dots','aria-hidden':'true'},...items.map((_,idx)=>{
     const sel=selections[idx];
     const cls=idx===step?'cur':sel===null?'':sel===items[idx].answer?'ok':'no';
     return el('i',{class:cls});
    })));
   const timerNote=q.timeLimit?el('p',{class:'quiz-timer','aria-live':'polite'},(answered?0:left||q.timeLimit)+'초'):null;
   const short=q.type==='주관식'?el('form',{class:'quiz-short',onsubmit:e=>{e.preventDefault();e.stopPropagation();if(selections[step]!==null)return;selections[step]=e.target.querySelector('input').value;stopTimer();paint()}},
    el('input',{type:'text',maxlength:60,placeholder:lang==='en'?'Type your answer':'답을 적어 주세요','aria-label':q.question,disabled:answered,value:typeof picked==='string'?picked:''}),
    btn(lang==='en'?'Submit':'제출',null,{class:'chip',disabled:answered})):null;
   const opts=q.type==='주관식'?short:el('div',{class:'quiz-options',role:'group','aria-label':q.question},...q.options.map((opt,oi)=>{
    let cls='quiz-opt';
    let mark='';
    if(answered){
     if(oi===q.answer){cls+=' is-correct';mark='✓'}
     else if(oi===picked){cls+=' is-wrong';mark='✕'}
     else cls+=' is-dim';
    }
    return btn([
     el('span',{class:'quiz-opt-key'},letters[oi]||String(oi+1)),
     el('span',{class:'quiz-opt-txt'},opt),
     mark&&el('span',{class:'quiz-opt-tag','aria-hidden':'true'},mark)
    ],e=>{
     e.stopPropagation();
     if(selections[step]!==null)return;
     selections[step]=oi;
     stopTimer();
     paint();
    },{class:cls,disabled:answered,'aria-pressed':String(picked===oi)});
   }));
   const feedback=answered?el('div',{class:'quiz-feedback '+(isCorrect?'ok':'no'),role:'status','aria-live':'polite'},
    el('strong',{},isCorrect?T('정답이에요!'):(lang==='en'?`Not quite! The answer is "${q.type==='주관식'?(q.answerText||''):q.options[q.answer]}".`:`아쉬워요! 정답은 '${q.type==='주관식'?(q.answerText||''):q.options[q.answer]}'이에요.`)),
    q.explanation&&el('p',{},q.explanation)):null;
   const isLast=step>=items.length-1;
   const nextBtn=answered?btn(isLast?T('결과 보기'):T('다음 문제')+' ›',e=>{
    e.stopPropagation();
    if(isLast){finished=true;stopTimer()}
    else step+=1;
    paint();
   },{class:'chip quiz-next'}):null;
   wrap.replaceChildren(...[
    sampleTag,
    head,
    el('div',{class:'quiz-bar'},el('span',{style:{width:pct+'%'}})),
    timerNote,
    el('h3',{class:'quiz-q'},q.question),
    opts,
    feedback,
    nextBtn
   ].filter(Boolean));
   if(!answered)armTimer();
  }
  paint();
 }
 async function submitQuizRank(res,rankBox,elapsed){
  const card=new URLSearchParams(location.search).get('card')||document.querySelector('meta[name="invito-card"]')?.getAttribute('content')||'';
  if(!card)return;
  const name=(lang==='en'?'Guest':'하객')+' '+Math.random().toString(36).slice(2,6);
  try{
   await fetch('./api/cards/'+encodeURIComponent(card)+'/quiz',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,elapsed,details:res.details})});
   const data=await fetch('./api/cards/'+encodeURIComponent(card)+'/quiz').then(r=>r.json());
   const rows=(data.rank||[]).slice(0,s.quizRankTop||3);
   if(!rows.length)return;
   rankBox.replaceChildren(el('b',{},lang==='en'?'Top guests':'최종 순위'),...rows.map((r,i)=>el('p',{},`${i+1}. ${r.name} · ${r.score}`)));
  }catch{}
 }
 const content={
  cover:makeCover,
  fullPhoto:()=>block('fullPhoto',photo(s.fullPhoto,'사진','fullPhoto'),p(s.photoCaption)),
  secondPhoto:()=>block('secondPhoto',photo(s.secondPhoto,'사진','secondPhoto'),p(s.secondCaption)),
  film,
  snaps:()=>block('snaps',el('h2',{},'Guest Snap'),p('하객 사진'),btn('사진 남기기',actions.snap,{class:'chip'})),
  invitation:()=>{
   const txt=(typeof s.greeting==='string'&&s.greeting)||'두 사람의 인사말을 적어 주세요.\n처음 만난 이야기, 앞으로의 약속처럼\n하객에게 전하고 싶은 마음을 담아요.';
   const bodyNode=s.invitationStyle==='카드형'?el('div',{class:'inv-card'},renderGreeting(txt)):renderGreeting(txt);
   const pLayoutCls=s.parentsLayout==='세로형'?' parents-vertical':s.parentsLayout==='이름만'?' parents-names':'';
   const ssParents=typ===10&&!hiddenList.includes('parents')?el('div',{class:'ss-parents'+pLayoutCls+(parentsFirst?' parents-top':'')},...parentLines):null;
   const kids=parentsFirst&&ssParents?[ssParents,bodyNode]:[bodyNode,ssParents];
   const n=block('invitation',...kids);
   if(s.invitationStyle==='카드형')n.classList.add('inv-style-card');
   if(s.invitationAlign==='왼쪽')n.classList.add('inv-align-left');
   else if(s.invitationAlign==='오른쪽')n.classList.add('inv-align-right');
   return n;
  },
  parents:()=>{
   if(typ===10&&!hiddenList.includes('invitation'))return null;
   const kids=s.parentsLayout==='세로형'?[el('div',{class:'parents-cols'},...parentLines)]:parentLines;
   const n=block('parents',...kids);
   if(s.parentsLayout==='세로형')n.classList.add('parents-vertical');
   else if(s.parentsLayout==='이름만')n.classList.add('parents-names');
   if(parentsFirst)n.classList.add('before-inv');
   return n;
  },
  childhood:()=>block('childhood',el('div',{class:'couple-grid'},el('div',{},photo(s.gChildPhoto,'신랑 어린 시절','gChildPhoto'),p(s.gChildCaption||'신랑')),el('div',{},photo(s.bChildPhoto,'신부 어린 시절','bChildPhoto'),p(s.bChildCaption||'신부')))),
  couple:()=>block('couple',el('div',{class:'couple-grid'},...['b','g'].map((side,i)=>el('div',{},photo(s[side+'Portrait'],'사진',side+'Portrait'),el('b',{},(i?'Groom. ':'Bride. ')+(i?s.groom:s.bride)),p(s[side+'Intro'])))),...(Array.isArray(s.questions)?s.questions:[]).filter(x=>x&&typeof x==='object').map(x=>el('div',{class:'note'},el('b',{},x.title),p(x.body)))),
  letter:()=>block('letter',...['g','b'].map((v,i)=>el('div',{},s[v+'LetterPhoto']?photo(s[v+'LetterPhoto'],'사진',v+'LetterPhoto'):'',s[v+'Letter']?p(s[v+'Letter']):(!publicView?p((i?'신부':'신랑')+' 측 부모님의 편지'):'')))),
  day:()=>block('day',p(dateLabel(s,true)),calendar(),s.countdown&&countdown(),s.togetherInDay&&togetherLine(false),p([s.venue,s.hall].filter(Boolean).join(' ')),extraDaysBlock()),
  gallery:()=>block('gallery',gallery()),
  location:()=>block('location',locationCard(s,{lang,actions,svg:svgSpan}),...(Array.isArray(s.directions)?s.directions:[]).filter(x=>x&&typeof x==='object').map(x=>el('div',{class:'note'},el('b',{},x.title),p(x.body)))),
  info:()=>block('info',...(Array.isArray(s.infoItems)?s.infoItems:[]).filter(x=>x&&typeof x==='object').map(x=>el('div',{class:'note'},el('b',{},x.title),p(x.body)))),
  account:()=>block('account',...(Array.isArray(s.accounts)?s.accounts:[]).filter(x=>x&&typeof x==='object').map(x=>{
   const role=accountRole(x.title);
   const rows=parseAccountBody(x.body);
   const copyBtn=(text)=>{
    const b=btn([el('i',{class:'acct-copy-ico','aria-hidden':'true'}),T('복사하기')],async e=>{
     e.preventDefault();e.stopPropagation();
     await actions.copy(text);
     b.classList.add('done');b.lastChild.textContent=T('복사됨');
     setTimeout(()=>{if(b.isConnected){b.classList.remove('done');b.lastChild.textContent=T('복사하기')}},1600);
    },{class:'acct-copy','aria-label':T('복사하기')});
    return b;
   };
   const body=rows.length?rows.map(row=>{
    const name=row.holder||row.raw;
    const label=role&&name&&!name.startsWith(role)?role+' '+name:name;
    const sub=[row.bank,row.number].filter(Boolean).join(' ')||(!row.holder? '':row.raw);
    return el('div',{class:'acct-row'},el('div',{class:'acct-meta'},el('b',{},label),sub&&sub!==label?el('span',{},sub):''),copyBtn(row.copy));
   }):[el('p',{class:'acct-empty'},x.body||'')];
   return el('details',{class:'acct-card',open:s.accountOpen},el('summary',{},x.title||T('계좌 안내')),el('div',{class:'acct-list'},...body));
  })),
  contact:()=>block('contact',...(contactLines.length?contactLines:[p('신랑 · 신부')])),
  guests:()=>{
   const closed=publicView&&isRsvpDeadlinePassed(s.rsvpDeadline);
   const deadlineStr=typeof s.rsvpDeadline==='string'&&s.rsvpDeadline?s.rsvpDeadline.replaceAll('-','. '):'';
   return block('guests',
    typ===10&&p(T('참석 여부를 미리 알려 주시면\n더 정성껏 준비하겠습니다.')),
    deadlineStr&&el('p',{class:'rsvp-deadline'+(closed?' closed':'')},closed?`${T('참석 응답이 마감되었어요')} (${deadlineStr})`:`${T('응답 마감')}: ${deadlineStr}`),
    s.rsvp&&(closed?btn(T('참석 응답이 마감되었어요'),null,{class:'chip rsvp-closed-btn',disabled:true}):btn(T('참석 여부 전하기'),()=>actions.guest('rsvp'),{class:'chip'})));
  },
  guestbook:()=>{
   const style={'카드':'card','리스트':'list-view','슬라이드':'slide','포스트잇':'postit','버튼식 팝업':'popup','강아지 카드':'dog'}[s.guestbookStyle]||'basic';
   if(style==='dog'){const n=block('guestbook',dogGarden(s,{lang,privateMode:!!s.guestbookPrivate,sample:!publicView,notes:publicView?[]:[['지은','두 사람 결혼 정말 축하해! 도우랑 같이 오래오래 행복하게 살아 💐',0],['민호','드디어 결혼이라니! 예식장에서 제일 크게 박수 칠게.',1],['할머니','우리 강아지들 축하한다. 건강하게 서로 아끼며 살거라.',2],['수아','멀리서도 늘 응원할게. 두 사람의 앞날에 꽃길만 가득하길!',3],['민서','우리 오래오래 함께하자. 결혼 정말 축하해 💌',4]].map(([name,message,v])=>({name,message,v})),onOpen:note=>actions.readDog?.(note),onWrite:()=>actions.guest('book')}));n.classList.add('garden');return n}
   const list=style==='popup'?null:el('div',{class:'gb-list gb-'+style,'data-guestbook':style});
   const samples=[['지은','두 사람 결혼 정말 축하해! 행복하게 살아 💐','04.12'],['민호','드디어! 오래오래 지금처럼 웃으며 지내세요.','04.13'],['할머니','우리 강아지들 축하한다. 건강하게 아끼며 살거라.','04.14']];
   if(list&&s.guestbookPrivate)list.append(el('p',{class:'gb-private'},'🔒 '+T('신랑신부만 볼 수 있는 방명록이에요.')));
   else if(list&&!publicView){
    list.append(...samples.map(([n,m,d])=>{
     if(style==='card'||style==='slide')return el('div',{class:'gb-item gb-card-item'},el('p',{},m),el('div',{class:'gb-meta'},el('b',{},n),el('small',{},T('예시')+' · '+d)));
     if(style==='list-view')return el('div',{class:'gb-item gb-list-item'},el('div',{class:'gb-meta'},el('b',{},n),el('small',{},T('예시')+' · '+d)),el('p',{},m));
     return el('div',{class:'gb-item'},el('p',{},m),el('b',{},n+' · '+T('예시')));
    }));
   }
   let bodyNode=list;
   if(style==='slide'&&list&&!s.guestbookPrivate){
    const prev=btn('‹',()=>{list.scrollBy({left:-Math.max(220,list.clientWidth*.82),behavior:'smooth'})},{class:'gb-slide-nav prev','aria-label':T('이전')});
    const next=btn('›',()=>{list.scrollBy({left:Math.max(220,list.clientWidth*.82),behavior:'smooth'})},{class:'gb-slide-nav next','aria-label':T('다음')});
    bodyNode=el('div',{class:'gb-slide-wrap'},prev,list,next);
   }
   return block('guestbook',!publicView&&p(T('하객은 공유된 청첩장에서 방명록을 남길 수 있어요.')),bodyNode,btn(T(publicView?'방명록 남기기':'방명록 미리 보기'),()=>actions.guest('book'),{class:'chip'}));
  },
  ending:()=>{const n=block('ending',s.endingPhoto?photo(s.endingPhoto,'사진','endingPhoto'):(s.endingStyle!=='기본'?photo(null,'엔딩 사진'):null),p(s.ending),typ===10&&s.endingStyle==='기본'&&el('p',{class:'ss-sign'},(s.brideFirst?[s.bride,s.groom]:[s.groom,s.bride]).join('  ·  ')));n.classList.add('ending-'+({'스크롤 페이드':'fade','블러 카드':'blur'}[s.endingStyle]||'basic'));if(s.endingStyle==='스크롤 페이드')n.classList.add('rv');return n},
  interview:()=>{const items=Array.isArray(s.interview)?s.interview.filter(x=>x&&typeof x==='object'):[];return block('interview',...(items.length?items:[{title:'처음 만난 날, 서로의 첫인상은?',body:'답변을 적어 주세요.'}]).map(x=>el('div',{class:'qa'},el('p',{class:'q'},el('b',{},'Q. '),x.title),x.body?el('p',{class:'a'},el('b',{},'A. '),x.body):(!publicView?el('p',{class:'a qa-empty'},el('b',{},'A. '),'답변을 적어 주세요.'):''))))},
  timeline:()=>{const items=Array.isArray(s.timeline)?s.timeline.filter(x=>x&&typeof x==='object'):[];return block('timeline',el('ol',{class:'timeline-list'},...(items.length?items:[{date:'2021-05-01',title:'처음 만난 날',body:'친구의 소개로'},{date:'2026-10-03',title:'프러포즈',body:''}]).slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))).map(x=>{const date=String(x.date||'').slice(0,7).replace('-','. ').trim(),title=String(x.title||'').trim(),body=String(x.body||'').trim();const pic=typeof x.photo==='string'&&/^(data:image\/(jpeg|png|webp);base64,|\/api\/media\/[A-Za-z0-9_-]{16,64}$)/.test(x.photo)?x.photo:'';return {date,title,body,pic}}).filter(x=>x.date||x.title||x.body||x.pic).map(x=>el('li',{class:x.pic?'has-photo':''},x.date&&el('time',{},x.date),x.title&&el('b',{},x.title),x.body&&el('p',{},x.body),x.pic&&el('figure',{class:'tl-photo'},el('img',{src:x.pic,alt:x.title||'타임라인 사진',loading:'lazy',decoding:'async'}))))))},
  together:()=>block('together',togetherLine(true)),
  wreath:()=>noticeBlock(),
  quiz:()=>quizBlock(),
 };
 const thanks=s.thanksAfter&&typeof s.date==='string'&&s.date&&new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'})>s.date;
 if(thanks&&publicView)root.append(el('section',{class:'block'},el('h2',{},'Thank you'),p(s.thanks)));
 else for(const id of orderList){if(content[id]&&!hiddenList.includes(id)){const n=content[id]();if(n){root.append(applySectionType(n,s.sectionType?.[id]));if(id==='cover'){applyCoverType(n,s);applyCoverTextStyle(n,s.coverTextStyle)}if(id==='info')applyInfoStyle(n,s.infoStyle)}}}
 placeStickers(root,s,!publicView);
 if(typ===11)root.prepend(el('div',{class:'progress','aria-hidden':'true'}));
 root.append(el('footer',{},'invito'));return root;
}
