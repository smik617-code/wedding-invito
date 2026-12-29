export const styleItems=[['template','Template','표지 템플릿'],['color','Color','색과 바탕'],['font','Font','글씨'],['reading','Reading','읽기 편하게'],['mood','Mood','인트로 · 효과'],['sticker','Sticker','스티커'],['music','Music','배경음악']];
export const finishItems=[['dayGuide','Wedding Day','예식 당일 안내'],['letterLink','Letter Link','개별 편지 링크'],['rsvpTools','RSVP','참석 응답 관리'],['language','Language','영문 청첩장'],['qr','QR Code','QR코드'],['thanks','Thanks','감사장'],['share','Share','링크 공유 미리보기']];
export const components=[
 ['cover','Cover','표지'],['invitation','Invitation','인사말'],['parents','Parents','혼주 정보'],
 ['childhood','Childhood','어린 시절 사진'],['fullPhoto','Photo','사진 한 장'],['couple','Couple','신랑·신부 소개'],
 ['letter','Letter','부모님의 편지'],['day','Calendar','달력'],['gallery','Gallery','갤러리'],['film','Film','영상'],
 ['location','Location','예식장 약도'],['info','Information','안내사항'],['account','With Love','계좌'],
 ['contact','Contact','연락처'],['guests','RSVP','참석 여부'],['guestbook','Guestbook','방명록'],
 ['interview','Interview','사전 인터뷰'],['timeline','Our Story','연애 타임라인'],['together','Together','함께한 시간'],['wreath','Notice','화환 안내'],['quiz','Quiz Show','퀴즈쇼'],
 ['snaps','Guest Snap','하객 사진'],['ending','Ending','마지막 인사'],['secondPhoto','Photo 2','사진 한 장 2']
];
export const groups=[
 ['꾸미기','템플릿, 색, 글씨를 먼저 골라요',styleItems],
 ['마무리','감사장, 보내기',finishItems]
];
export const sections=[...styleItems,...components,...finishItems];
export const labels=Object.fromEntries(sections.map(([k,,n])=>[k,n]));
export const order=components.filter(([k])=>k!=='secondPhoto').map(([k])=>k);
export const titles={day:'Wedding day',gallery:'Photo book',couple:'Groom & Bride',letter:'Letter of Blessing',location:'Location',info:'Information',account:'With love',contact:'Contact',guests:'RSVP',guestbook:'Guestbook',childhood:'Our Childhood',ending:'Thank you',interview:'Interview',timeline:'Our Story',together:'Together',wreath:'Notice',quiz:'Quiz Show'};
export const bgPics=[['default','기본'],['meadow','나무 울타리 마당'],['wildflower','들꽃 풀밭']];
export const templates=['액자','카드 액자','모노 필름','초대장','레이스','세이브 더 데이트','매거진','미드나잇','크림 페이퍼','핀스트라이프','씬 스크롤','챕터 스크롤','에어리','시네마 포스터','컬러 블록','카라 릴리','에디토리얼'];
export const hiddenTemplates=[1,4,5,8,9];
export const visibleTemplateIds=templates.map((_,i)=>i).filter(i=>!hiddenTemplates.includes(i));
export const AIRY_FADE_MIN=0,AIRY_FADE_MAX=80,AIRY_FADE_DEFAULT=42;
// 새 템플릿은 어울리는 색·글씨를 함께 적용(이후 꾸미기에서 자유롭게 바꿀 수 있음)
export const templatePresets={
 7:{palette:22,font:'세리프',bodyFont:'Pretendard',texture:'기본'},
 8:{palette:20,font:'클래식 세리프',bodyFont:'마루부리',texture:'종이'},
 9:{palette:7,font:'세리프',bodyFont:'본고딕',texture:'기본'},
 10:{palette:3,font:'세리프',bodyFont:'Pretendard',texture:'기본',reveal:true,countdown:true,galleryLayout:'모아보기',accountOpen:false},
 11:{palette:10,font:'세리프',bodyFont:'고운바탕',texture:'기본',reveal:true,countdown:true,galleryLayout:'넘겨보기'},
 12:{palette:3,font:'세리프',bodyFont:'Pretendard',texture:'기본',reveal:true},
 13:{palette:3,font:'세리프',bodyFont:'Pretendard',texture:'기본',reveal:true},
 14:{palette:9,accent:'#b85243',paper:'#ffffff',font:'모던',bodyFont:'Pretendard',texture:'기본',reveal:true},
 15:{palette:21,accent:'#3f3c37',paper:'#f6f5f0',font:'세리프',bodyFont:'고운바탕',texture:'기본',reveal:true},
 16:{palette:3,accent:'#2c2a28',paper:'#ffffff',font:'세리프',bodyFont:'나눔명조',texture:'기본',reveal:true}
};
export const palettes=[
 ['레드 카멜','#624141','#fffdf7'],['버터 그린','#657254','#fffce8'],['크림','#94734f','#fff8ec'],['화이트','#45413e','#ffffff'],['세이지','#596c5d','#f4f6ef'],['로즈','#996d71','#fff4f4'],['골든 토프','#887559','#f8f4eb'],['네이비','#2b415c','#f3f5f7'],['블루','#496a88','#f2f8fd'],['토스카나','#ad6c4a','#fff5e9'],['카푸치노','#806352','#f6f0e8'],['벚꽃','#af768d','#fff3f6'],['이브닝 로즈','#8b576b','#f9eef2'],['위스테리아','#75608c','#f4f0fa'],['올리브','#687143','#f6f6ee'],['유칼립투스','#598078','#eef8f1'],['프로즌 레이크','#597781','#f1f7f9'],['잉크','#383b43','#f8f9fb'],['모노','#444444','#f7f7f7'],['종이 와인','#704450','#f9f0e8'],['레터프레스','#6a6659','#f3eedf'],['리넨','#807861','#f5f1e6'],['블랙','#eae6e0','#191919'],['차콜','#ece7e0','#303033'],['에스프레소','#f6e8d5','#392e29'],['벨벳 네이비','#ebe4db','#253043'],['포레스트','#e4ead6','#344638'],['와인','#f3e2dc','#542e37'],['로즈우드','#f3dfdc','#613f42'],['버건디','#f4e6df','#632b3c'],['플럼','#eee4f3','#503950'],['딥 틸','#dcece6','#214b4d']
];
export const fonts={'필기체':'Pinyon, cursive','가는 필기체':'"Snell Roundhand", Pinyon, cursive','세리프':'Cormorant, Georgia, serif','클래식 세리프':'Georgia, serif','모던':'system-ui, sans-serif','손글씨':'"Savoye LET", Pinyon, cursive'};
export const bodyFonts={'명조':'"Noto Serif KR","AppleMyungjo",Georgia,serif','고딕':'system-ui,sans-serif','세리프':'Cormorant,Georgia,serif','Pretendard':'"Pretendard",sans-serif','본고딕':'"Noto Sans KR",sans-serif','나눔명조':'"Nanum Myeongjo",serif','고운바탕':'"Gowun Batang",serif','마루부리':'"MaruBuri",serif','개구체':'Gaegu,"Nanum Pen",cursive'};
export const tracks=['Serenity','Serenity II','Warm Touch','Warm Touch II','Serene Joy'];
export const defaultState=()=>({
 groom:'신랑',bride:'신부',groomEn:'Groom',brideEn:'Bride',subtitle:'',date:'2027-04-17',time:'13:00',venue:'예식장 이름',hall:'층 · 홀 이름',venueEn:'',hallEn:'',address:'',venuePhone:'',mapEmbed:true,
 template:0,palette:0,accent:palettes[0][1],paper:palettes[0][2],font:'필기체',bodyFont:'명조',align:'가운데',size:47,bodySize:15,weight:'보통',mood:'없음',sticker:'없음',stickerX:71,stickerY:48,stickerSize:14,stickerMotion:'고정',music:'없음',spacing:'보통',texture:'기본',reveal:false,countdown:false,
 bgGradient:false,bgGradientStart:palettes[0][2],bgGradientEnd:'#f3e7dc',bgGradientDir:'180deg',
 openingType:'없음',openingTone:'#1c1a19',openingText:'',openingTextColor:'',openingFontSize:34,openingSpeed:1,openingDuration:2.9,particles:'없음',particleScope:'표지',textScale:'보통',noZoom:false,lang:'ko',
 coverCustomName:'',coverOrder:'',coverDateEn:false,coverVenueEn:false,coverVenueTwoLine:false,coverTextStyle:{},airyFadeDepth:AIRY_FADE_DEFAULT,
 groomBaptism:'',brideBaptism:'',gLateStyle0:'故',gLateStyle1:'故',bLateStyle0:'故',bLateStyle1:'故',
 interview:[],timeline:[],togetherStart:'',togetherInDay:false,endingStyle:'기본',wreathMessage:'',quiz:[],quizResults:{high:'',mid:'',low:''},quizBody:'',quizAlign:'가운데',quizRevealRank:true,quizRankTop:3,
 guestbookStyle:'기본',gardenBg:'meadow',chapterTitles:{invitation:'초대합니다',day:'그날',gallery:'우리의 장면들',location:'오시는 길',guestbook:'마음을 남겨 주세요'},stickers:[],dogPhoto:'',guestbookPrivate:false,guestbookPassword:'',guestbookHasAdmin:false,
 rsvpSheet:false,rsvpMeal:true,rsvpBus:false,rsvpDeadline:'',rsvpCompanionName:false,rsvpCompanionCount:false,rsvpMealSplit:false,rsvpShuttle:false,rsvpReception:false,rsvpAfterparty:false,rsvpQuestions:[],rsvpOrder:['attend','side','guests','companion','meal','shuttle','bus','reception','afterparty'],
 musicAutoplay:false,audioName:'',
 shareSlug:'',shareRatio:'기본',sharePosX:50,sharePosY:50,shareRendered:'',
 dayAuto:true,dayParking:'',dayTransit:'',dayNotice:'',
 order:[...order],hidden:['film','snaps','childhood','interview','timeline','together','wreath','quiz'],pinned:['cover'],sectionColors:{},sectionType:{},coverType:{},photoFit:{},infoStyle:{},gallery:[],galleryLayout:'모아보기',galleryLightbox:true,galleryProtect:false,galleryFit:{},
 invitationStyle:'기본',invitationAlign:'가운데',parentsLayout:'기본',nameColors:{},
 multiDay:false,extraDays:[],hideTime:false,mapOffsetX:0,mapOffsetY:0,calendarStyle:'기본형',calendarLang:'',
 accounts:[],directions:[],infoItems:[],questions:[],guestbook:true,rsvp:true,thanksAfter:false,
 ending:'저희의 시작을 함께해 주셔서 감사합니다.',thanks:'바쁘신 중에도 저희의 시작을 함께해 주셔서 진심으로 감사드립니다.\n보내 주신 축하와 마음 잊지 않고, 서로 아끼며 잘 살겠습니다.'
});
export function el(tag,attrs={},...children){
 const n=document.createElement(tag);
 for(const [k,v] of Object.entries(attrs)){
  if(v==null||v===false)continue;
  if(k==='class')n.className=v;
  else if(k==='style')Object.assign(n.style,v);
  else if(k.startsWith('on'))n.addEventListener(k.slice(2),v);
  else if(k==='value')n.value=v;
  else n.setAttribute(k,v===true?'':v);
 }
 for(const c of children.flat(Infinity))if(c!=null&&c!==false)n.append(c);
 return n;
}
export const btn=(txt,action,attrs={})=>el('button',{type:'button',onclick:action,...attrs},txt);
export function dateLabel(s,long=false){
 const rawDate=typeof s?.date==='string'?s.date:'';
 const rawTime=typeof s?.time==='string'&&s.time?s.time:'12:00';
 const dt=new Date(rawDate+'T'+rawTime+':00');
 if(Number.isNaN(+dt))return '';
 const hideTime=Boolean(s.hideTime);
 if(long){
  const opts=hideTime?{dateStyle:'full'}:{dateStyle:'full',timeStyle:'short'};
  return new Intl.DateTimeFormat(s.lang==='en'?'en-US':'ko-KR',opts).format(dt);
 }
 const day=['SUN','MON','TUE','WED','THU','FRI','SAT'][dt.getDay()];
 const datePart=rawDate.split('-').join('. ')+' '+day;
 if(hideTime)return datePart;
 return datePart+' '+(dt.getHours()%12||12)+(dt.getMinutes()?':'+String(dt.getMinutes()).padStart(2,'0'):'')+(dt.getHours()<12?'AM':'PM');
}
export const TYPE_MIN=70,TYPE_MAX=160;
export const COVER_X_MIN=-36,COVER_X_MAX=36,COVER_Y_MIN=-48,COVER_Y_MAX=48;
export const COVER_SIZE_MIN=60,COVER_SIZE_MAX=160;
export const PHOTO_ZOOM_MIN=100,PHOTO_ZOOM_MAX=200;
export const PHOTO_FIT_KEYS=['coverPhoto','gPortrait','bPortrait','gChildPhoto','bChildPhoto','fullPhoto','secondPhoto','endingPhoto','gLetterPhoto','bLetterPhoto'];
export const fontCss=name=>fonts[name]||bodyFonts[name]||'';
export const coverFonts=()=>[...new Set([...Object.keys(fonts),...Object.keys(bodyFonts)])];
export function coverTypeOf(state,template=state?.template){
 const i=String(Math.max(0,Math.min(templates.length-1,Number(template)||0)));
 const raw=state?.coverType?.[i];
 return raw&&typeof raw==='object'?raw:{};
}
export function defaultPhotoFit(key,template=0){
 if(key==='coverPhoto')return {z:100,x:50,y:Number(template)===12?62:32};
 if(key==='gPortrait'||key==='bPortrait'||key==='gChildPhoto'||key==='bChildPhoto')return {z:100,x:50,y:18};
 return {z:100,x:50,y:28};
}
export function photoFitOf(state,key){
 const d=defaultPhotoFit(key,state?.template);
 const v=state?.photoFit?.[key];
 if(!v||typeof v!=='object'||Array.isArray(v))return d;
 const num=(n,min,max,fallback)=>{const x=Math.round(Number(n));return Number.isFinite(x)?Math.max(min,Math.min(max,x)):fallback};
 return {z:num(v.z,PHOTO_ZOOM_MIN,PHOTO_ZOOM_MAX,d.z),x:num(v.x,0,100,d.x),y:num(v.y,0,100,d.y)};
}
export function cleanPhotoFit(raw){
 const out={};
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
 for(const key of PHOTO_FIT_KEYS){
  const v=raw[key];
  if(!v||typeof v!=='object'||Array.isArray(v))continue;
  const c={};
  const z=Math.round(Number(v.z)),x=Math.round(Number(v.x)),y=Math.round(Number(v.y));
  if(Number.isFinite(z)){const zz=Math.max(PHOTO_ZOOM_MIN,Math.min(PHOTO_ZOOM_MAX,z));if(zz!==100)c.z=zz}
  if(Number.isFinite(x)){const xx=Math.max(0,Math.min(100,x));if(xx!==50)c.x=xx}
  if(Number.isFinite(y))c.y=Math.max(0,Math.min(100,y));
  if(Object.keys(c).length)out[key]=c;
 }
 return out;
}
export function airyFadeDepthOf(state){
 const raw=state?.airyFadeDepth;
 if(typeof raw==='boolean'||(raw!=null&&typeof raw==='object'))return AIRY_FADE_DEFAULT;
 return clampInt(raw,AIRY_FADE_MIN,AIRY_FADE_MAX,AIRY_FADE_DEFAULT);
}
export function cleanCoverType(raw){
 const out={};
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
 for(const [id,v] of Object.entries(raw)){
  if(!/^\d{1,2}$/.test(id)||!v||typeof v!=='object'||Array.isArray(v))continue;
  if(Number(id)>=templates.length)continue;
  const c={};
  const x=Math.round(Number(v.x)),y=Math.round(Number(v.y)),size=Math.round(Number(v.size));
  if(Number.isFinite(x)&&x!==0)c.x=Math.max(COVER_X_MIN,Math.min(COVER_X_MAX,x));
  if(Number.isFinite(y)&&y!==0)c.y=Math.max(COVER_Y_MIN,Math.min(COVER_Y_MAX,y));
  if(Number.isFinite(size)&&size!==100)c.size=Math.max(COVER_SIZE_MIN,Math.min(COVER_SIZE_MAX,size));
  if(typeof v.font==='string'&&fontCss(v.font))c.font=v.font;
  if(Object.keys(c).length)out[id]=c;
 }
 return out;
}
export function cleanSectionType(raw){
 const out={};
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
 for(const [id,v] of Object.entries(raw)){
  if(!/^[A-Za-z]{1,24}$/.test(id)||!v||typeof v!=='object')continue;
  const c={};
  for(const k of ['tf','bf'])if(typeof v[k]==='string'&&fontCss(v[k]))c[k]=v[k];
  for(const k of ['ts','bs']){const n=Math.round(Number(v[k]));if(Number.isFinite(n)&&n!==100)c[k]=Math.max(TYPE_MIN,Math.min(TYPE_MAX,n))}
  if(Object.keys(c).length)out[id]=c;
 }
 return out;
}
function cleanTitleBodyList(raw){
 if(!Array.isArray(raw))return [];
 return raw.filter(x=>x&&typeof x==='object'&&!Array.isArray(x)).map(x=>({
  title:typeof x.title==='string'?x.title:'',
  body:typeof x.body==='string'?x.body:''
 }));
}
function cleanTimelineList(raw){
 if(!Array.isArray(raw))return [];
 return raw.filter(x=>x&&typeof x==='object'&&!Array.isArray(x)).map(x=>({
  date:typeof x.date==='string'?x.date:'',
  title:typeof x.title==='string'?x.title:'',
  body:typeof x.body==='string'?x.body:'',
  photo:typeof x.photo==='string'?x.photo:''
 }));
}
function cleanSectionColors(raw){
 const out={};
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
 for(const [k,v] of Object.entries(raw)){
  if(!/^[A-Za-z]{1,24}$/.test(k))continue;
  const c=cleanHexColor(v);
  if(c)out[k]=c;
 }
 return out;
}
const VALID_ORDER_KEYS=new Set([...order,'secondPhoto']);
export function normalizeState(data={}){
 const src=data&&typeof data==='object'&&!Array.isArray(data)?data:{};
 const base=defaultState();
 const s={...base,...src};
 const strOr=(k,fallback)=>typeof src[k]==='string'?src[k]:fallback;
 for(const k of ['groom','bride','groomEn','brideEn','subtitle','date','time','venue','hall','address','venuePhone','ending','thanks','togetherStart','wreathMessage','groomBaptism','brideBaptism','dogPhoto','dayParking','dayTransit','dayNotice']){
  s[k]=strOr(k,base[k]);
 }
 for(const k of ['greeting','photoCaption','secondCaption','filmUrl','gIntro','bIntro','gLetter','bLetter','gChildCaption','bChildCaption','shareTitle','shareText','shareMode','sharePhoto','coverPhoto','fullPhoto','secondPhoto','endingPhoto','gPortrait','bPortrait','gChildPhoto','bChildPhoto','gLetterPhoto','bLetterPhoto','audio','cutout','gRelation','bRelation','gParent0','gParent1','bParent0','bParent1','tel0','tel1','tel2','tel3','tel4','tel5']){
  if(k in src&&typeof src[k]!=='string')s[k]='';
 }
 for(const k of Object.keys(titles)){
  if((k+'Title') in src&&typeof src[k+'Title']!=='string')s[k+'Title']='';
  if((k+'Sub') in src&&typeof src[k+'Sub']!=='string')s[k+'Sub']='';
 }
 s.template=clampInt(src.template,0,templates.length-1,base.template);
 s.palette=clampInt(src.palette,0,palettes.length-1,base.palette);
 s.accent=cleanHexColor(src.accent)||base.accent;
 s.paper=cleanHexColor(src.paper)||base.paper;
 s.font=typeof src.font==='string'&&fonts[src.font]?src.font:base.font;
 s.bodyFont=typeof src.bodyFont==='string'&&bodyFonts[src.bodyFont]?src.bodyFont:base.bodyFont;
 s.align=INVITATION_ALIGNS.includes(src.align)?src.align:base.align;
 s.weight=['얇게','보통','굵게'].includes(src.weight)?src.weight:base.weight;
 s.size=clampInt(src.size,25,75,base.size);
 s.bodySize=clampInt(src.bodySize,12,25,base.bodySize);
 s.spacing=['좁게','보통','넓게'].includes(src.spacing)?src.spacing:base.spacing;
 s.texture=['기본','종이','줄무늬'].includes(src.texture)?src.texture:base.texture;
 s.textScale=['보통','크게','더 크게'].includes(src.textScale)?src.textScale:base.textScale;
 s.lang=src.lang==='en'?'en':'ko';
 s.openingType=['없음','커튼','라인'].includes(src.openingType)?src.openingType:base.openingType;
 s.particles=['없음','벚꽃','눈','반딧불'].includes(src.particles)?src.particles:base.particles;
 s.particleScope=['표지','전체'].includes(src.particleScope)?src.particleScope:base.particleScope;
 s.mood=typeof src.mood==='string'?src.mood:base.mood;
 s.sticker=typeof src.sticker==='string'?src.sticker:base.sticker;
 s.stickerX=clampInt(src.stickerX,0,100,base.stickerX);
 s.stickerY=clampInt(src.stickerY,0,100,base.stickerY);
 s.stickerSize=clampInt(src.stickerSize,4,70,base.stickerSize);
 s.stickerMotion=['고정','살랑이기','반짝이기'].includes(src.stickerMotion)?src.stickerMotion:base.stickerMotion;
 s.music=typeof src.music==='string'?src.music:base.music;
 s.endingStyle=['기본','스크롤 페이드','블러 카드'].includes(src.endingStyle)?src.endingStyle:base.endingStyle;
 for(const k of ['gLateStyle0','gLateStyle1','bLateStyle0','bLateStyle1'])s[k]=src[k]==='국화'?'국화':'故';
 s.mapEmbed=src.mapEmbed!==false;
 s.dayAuto=src.dayAuto!==false;
 s.rsvp=src.rsvp!==false;
 s.rsvpMeal=src.rsvpMeal!==false;
 s.sectionColors=cleanSectionColors(src.sectionColors);
 s.gallery=Array.isArray(src.gallery)?src.gallery.filter(x=>typeof x==='string'):[];
 s.accounts=cleanTitleBodyList(src.accounts);
 s.directions=cleanTitleBodyList(src.directions);
 s.infoItems=cleanTitleBodyList(src.infoItems);
 s.questions=cleanTitleBodyList(src.questions);
 s.interview=cleanTitleBodyList(src.interview);
 s.timeline=cleanTimelineList(src.timeline);
 s.stickers=Array.isArray(src.stickers)?src.stickers.filter(x=>x&&typeof x==='object'&&!Array.isArray(x)):[];
 const rawOrder=Array.isArray(src.order)?src.order.filter(k=>typeof k==='string'):null;
 const list=[];
 if(rawOrder&&rawOrder.length){
  for(const k of rawOrder)if(VALID_ORDER_KEYS.has(k)&&!list.includes(k))list.push(k);
 }
 if(!list.length)list.push(...order);
 const insert=(key,after)=>{
  if(list.includes(key))return;
  if(key==='cover'){list.unshift('cover');return;}
  const i=after?list.indexOf(after):-1;
  if(i>=0)list.splice(i+1,0,key);else list.push(key);
 };
 insert('cover');
 insert('childhood','parents');
 insert('guestbook','guests');
 for(const k of order)if(!list.includes(k))list.push(k);
 s.order=list;
 const hidden=Array.isArray(src.hidden)?[...new Set(src.hidden.filter(k=>typeof k==='string'))]:[...base.hidden];
 if(!rawOrder?.includes('childhood')&&!hidden.includes('childhood'))hidden.push('childhood');
 for(const k of ['interview','timeline','together','wreath'])if(rawOrder&&!rawOrder.includes(k)&&!hidden.includes(k))hidden.push(k);
 if(!rawOrder?.includes('quiz')&&!hidden.includes('quiz'))hidden.push('quiz');
 if(!rawOrder?.includes('guestbook')&&src.guestbook===false&&!hidden.includes('guestbook'))hidden.push('guestbook');
 s.hidden=hidden;
 s.pinned=Array.isArray(src.pinned)?[...new Set(src.pinned.filter(k=>typeof k==='string'&&list.includes(k)))]:['cover'];
 if(!Array.isArray(src.pinned)&&list.includes('cover')&&!s.pinned.includes('cover'))s.pinned=['cover',...s.pinned];
 s.guestbook=!s.hidden.includes('guestbook');
 const ct=src.chapterTitles&&typeof src.chapterTitles==='object'&&!Array.isArray(src.chapterTitles)?src.chapterTitles:{};
 s.chapterTitles=Object.fromEntries(Object.entries(base.chapterTitles).map(([k,v])=>[k,typeof ct[k]==='string'?ct[k].slice(0,40):v]));
 s.sectionType=cleanSectionType(src.sectionType);
 s.coverType=cleanCoverType(src.coverType);
 s.coverTextStyle=cleanCoverTextStyle(src.coverTextStyle);
 s.airyFadeDepth=airyFadeDepthOf(src);
 s.coverCustomName=cleanCoverCustomName(src.coverCustomName);
 s.coverOrder=cleanCoverOrder(src.coverOrder);
 s.coverDateEn=Boolean(src.coverDateEn);
 s.coverVenueEn=Boolean(src.coverVenueEn);
 s.venueEn=typeof src.venueEn==='string'?src.venueEn.slice(0,80):'';
 s.hallEn=typeof src.hallEn==='string'?src.hallEn.slice(0,80):'';
 s.coverVenueTwoLine=Boolean(src.coverVenueTwoLine);
 s.openingTone=cleanOpeningTone(src.openingTone);
 s.openingText=cleanOpeningText(src.openingText);
 s.openingTextColor=cleanHexColor(src.openingTextColor);
 s.openingFontSize=clampInt(src.openingFontSize,OPENING_FONT_MIN,OPENING_FONT_MAX,34);
 s.openingSpeed=clampStep(src.openingSpeed,OPENING_SPEED_MIN,OPENING_SPEED_MAX,.1,1);
 s.openingDuration=clampStep(src.openingDuration,OPENING_DUR_MIN,OPENING_DUR_MAX,.1,2.9);
 s.bgGradient=Boolean(src.bgGradient);
 s.bgGradientStart=cleanHexColor(src.bgGradientStart)||cleanHexColor(s.paper)||'#fffdf7';
 s.bgGradientEnd=cleanHexColor(src.bgGradientEnd)||'#f3e7dc';
 s.bgGradientDir=BG_GRADIENT_DIRS.includes(src.bgGradientDir)?src.bgGradientDir:'180deg';
 s.photoFit=cleanPhotoFit(src.photoFit);
 s.infoStyle=cleanInfoStyle(src.infoStyle);
 s.invitationStyle=INVITATION_STYLES.includes(src.invitationStyle)?src.invitationStyle:'기본';
 s.invitationAlign=INVITATION_ALIGNS.includes(src.invitationAlign)?src.invitationAlign:'가운데';
 s.parentsLayout=PARENTS_LAYOUTS.includes(src.parentsLayout)?src.parentsLayout:'기본';
 s.nameColors=cleanNameColors(src.nameColors);
 s.multiDay=Boolean(src.multiDay);
 s.extraDays=cleanExtraDays(src.extraDays);
 s.hideTime=Boolean(src.hideTime);
 s.mapOffsetX=clampInt(src.mapOffsetX,MAP_OFFSET_MIN,MAP_OFFSET_MAX,0);
 s.mapOffsetY=clampInt(src.mapOffsetY,MAP_OFFSET_MIN,MAP_OFFSET_MAX,0);
 s.calendarStyle=CALENDAR_STYLES.includes(src.calendarStyle)?src.calendarStyle:'기본형';
 s.calendarLang=cleanCalendarLang(src.calendarLang);
 s.galleryLayout=GALLERY_LAYOUTS.includes(src.galleryLayout)?src.galleryLayout:'모아보기';
 s.galleryLightbox=src.galleryLightbox!==false;
 s.galleryProtect=Boolean(src.galleryProtect);
 s.galleryFit=cleanGalleryFit(src.galleryFit,s.gallery.length);
 s.guestbookStyle=GUESTBOOK_STYLES.includes(src.guestbookStyle)?src.guestbookStyle:'기본';
 s.guestbookPassword=typeof src.guestbookPassword==='string'?src.guestbookPassword.trim().slice(0,40):'';
 s.guestbookHasAdmin=Boolean(src.guestbookHasAdmin);
 s.rsvpDeadline=cleanDateYmd(src.rsvpDeadline);
 s.rsvpCompanionName=Boolean(src.rsvpCompanionName);
 s.rsvpCompanionCount=Boolean(src.rsvpCompanionCount);
 s.rsvpMealSplit=Boolean(src.rsvpMealSplit);
 s.rsvpShuttle=Boolean(src.rsvpShuttle);
 s.rsvpReception=Boolean(src.rsvpReception);
 s.rsvpAfterparty=Boolean(src.rsvpAfterparty);
 s.rsvpQuestions=cleanRsvpQuestions(src.rsvpQuestions);
 s.rsvpOrder=cleanRsvpOrder(src.rsvpOrder,s.rsvpQuestions);
 s.musicAutoplay=Boolean(src.musicAutoplay);
 s.audioName=typeof src.audioName==='string'?src.audioName.trim().slice(0,80):'';
 s.shareSlug=cleanSlug(src.shareSlug);
 s.shareRatio=SHARE_RATIOS.includes(src.shareRatio)?src.shareRatio:'기본';
 s.sharePosX=clampInt(src.sharePosX,0,100,50);
 s.sharePosY=clampInt(src.sharePosY,0,100,50);
 s.shareRendered=typeof src.shareRendered==='string'?src.shareRendered:'';
 s.gardenBg=['default','meadow','wildflower'].includes(src.gardenBg)?src.gardenBg:'meadow';
 if(Array.isArray(src.noticeItems))s.noticeItems=src.noticeItems.filter(x=>x&&typeof x==='object'&&!Array.isArray(x)).map(x=>({tab:typeof x.tab==='string'?x.tab:'',photo:typeof x.photo==='string'?x.photo:'',body:typeof x.body==='string'?x.body:''}));
 else s.noticeItems=typeof src.wreathMessage==='string'&&src.wreathMessage.trim()?[{tab:'화환 안내',photo:'',body:src.wreathMessage}]:[];
 s.quiz=cleanQuizItems(src.quiz);
 s.quizResults=cleanQuizResults(src.quizResults);
 s.quizBody=typeof src.quizBody==='string'?src.quizBody.replace(/\r\n?/g,'\n').slice(0,400):'';
 s.quizAlign=['왼쪽','가운데','오른쪽'].includes(src.quizAlign)?src.quizAlign:'가운데';
 s.quizRevealRank=src.quizRevealRank!==false;
 s.quizRankTop=clampInt(src.quizRankTop,1,10,3);
 return s;
}
export const COVER_AREAS=['name','date','venue'];
export const COVER_WEIGHTS=[100,200,300,400,500,600,700,800,900];
export const COVER_TRACK_MIN=-10,COVER_TRACK_MAX=40;
export const COVER_LEAD_MIN=80,COVER_LEAD_MAX=240;
export const OPENING_TEXT_MAX=40;
export const OPENING_FONT_MIN=18,OPENING_FONT_MAX=56;
export const OPENING_SPEED_MIN=.5,OPENING_SPEED_MAX=2;
export const OPENING_DUR_MIN=1.2,OPENING_DUR_MAX=6;
export const BG_GRADIENT_DIRS=['180deg','135deg','90deg'];
export const MIN_PHOTO_PX=430;
export function cleanHexColor(v){
 return typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v)?v.toLowerCase():'';
}
function clampInt(v,min,max,fallback){
 if(v==null||v==='')return fallback;
 const n=Math.round(Number(v));
 return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback;
}
function clampStep(v,min,max,step,fallback){
 if(v==null||v==='')return fallback;
 const n=Number(v);
 if(!Number.isFinite(n))return fallback;
 const clamped=Math.max(min,Math.min(max,n));
 return Math.round(clamped/step)*step===0?0:Number((Math.round(clamped/step)*step).toFixed(2));
}
export function cleanCoverAreaStyle(raw){
 const out={};
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
 if(typeof raw.font==='string'&&fontCss(raw.font))out.font=raw.font;
 if(raw.weight!=null&&raw.weight!==''){
  const n=Number(raw.weight);
  if(Number.isFinite(n)&&n>0)out.weight=Math.max(100,Math.min(900,Math.round(n/100)*100));
 }
 const color=cleanHexColor(raw.color);
 if(color)out.color=color;
 if(raw.tracking!=null&&raw.tracking!==''){
  const t=Math.round(Number(raw.tracking));
  if(Number.isFinite(t))out.tracking=Math.max(COVER_TRACK_MIN,Math.min(COVER_TRACK_MAX,t));
 }
 if(raw.leading!=null&&raw.leading!==''){
  const l=Math.round(Number(raw.leading));
  if(Number.isFinite(l))out.leading=Math.max(COVER_LEAD_MIN,Math.min(COVER_LEAD_MAX,l));
 }
 return out;
}
export function cleanCoverTextStyle(raw){
 const out={};
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
 for(const area of COVER_AREAS){
  const c=cleanCoverAreaStyle(raw[area]);
  if(Object.keys(c).length)out[area]=c;
 }
 return out;
}
export function cleanCoverCustomName(raw){
 return typeof raw==='string'?raw.replace(/\r\n?/g,'\n').slice(0,80):'';
}
export function cleanCoverOrder(raw){
 return raw==='groom'||raw==='bride'?raw:'';
}
export function coverIsBrideFirst(state){
 if(state?.coverOrder==='bride')return true;
 if(state?.coverOrder==='groom')return false;
 return Boolean(state?.brideFirst);
}
export function coverNameInfo(state){
 const raw=cleanCoverCustomName(state?.coverCustomName);
 if(raw.trim()){
  return {custom:true,text:raw,lines:raw.split('\n')};
 }
 const brideFirst=coverIsBrideFirst(state);
 const str=(v,fb)=>typeof v==='string'&&v?v:fb;
 const koPair=[str(state?.groom,'신랑'),str(state?.bride,'신부')];
 const enPair=[str(state?.groomEn,'Groom'),str(state?.brideEn,'Bride')];
 if(brideFirst){koPair.reverse();enPair.reverse()}
 return {custom:false,brideFirst,koPair,enPair,ko:koPair.join(' · ')};
}
const EN_WEEKDAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const EN_MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
export function englishDateLabel(state){
 const m=String(state?.date||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
 if(!m)return '';
 const y=Number(m[1]),mo=Number(m[2]),d=Number(m[3]);
 const dt=new Date(Date.UTC(y,mo-1,d));
 if(Number.isNaN(+dt)||dt.getUTCFullYear()!==y||dt.getUTCMonth()!==mo-1||dt.getUTCDate()!==d)return '';
 let out=`${EN_WEEKDAYS[dt.getUTCDay()]}, ${EN_MONTHS[mo-1]} ${d}, ${y}`;
 if(!state?.hideTime){
  const tm=String(state?.time||'').match(/^(\d{1,2}):(\d{2})/);
  if(tm){
   const hh=Number(tm[1]),mm=Number(tm[2]);
   if(hh>=0&&hh<24&&mm>=0&&mm<60){
    out+=` · ${hh%12||12}:${String(mm).padStart(2,'0')} ${hh<12?'AM':'PM'}`;
   }
  }
 }
 return out;
}
export function coverDateText(state,template=state?.template,lang=state?.lang){
 if(state?.coverDateEn)return englishDateLabel(state)||dateLabel(state);
 const typ=Number(template)||0;
 if(typ===10||typ===12||typ===16){
  const [y,m,d]=String(state?.date||'').split('-').map(Number);
  const tm=!state?.hideTime&&String(state?.time||'').match(/^(\d{1,2}):(\d{2})/);
  const hh=tm?Number(tm[1]):NaN,mm=tm?Number(tm[2]):NaN;
  if(lang==='en'||!y||!m||!d)return dateLabel(state);
  if(typ===10)return `${y}년 ${m}월 ${d}일`+(Number.isFinite(hh)?`  ·  ${hh<12?'오전':'오후'} ${hh%12||12}시${mm?' '+mm+'분':''}`:'');
  const wdShort=['일','월','화','수','목','금','토'][new Date(Date.UTC(y,m-1,d)).getUTCDay()];
  if(typ===16)return `${y}.${String(m).padStart(2,'0')}.${String(d).padStart(2,'0')} ${wdShort}`+(Number.isFinite(hh)?` ${hh<12?'오전':'오후'} ${hh%12||12}시${mm?' '+mm+'분':''}`:'');
  const wd=wdShort+'요일';
  return `${y}년 ${m}월 ${d}일 ${wd}`+(Number.isFinite(hh)?` ${hh<12?'오전':'오후'} ${hh%12||12}시${mm?' '+mm+'분':''}`:'');
 }
 return dateLabel(state);
}
export function coverVenueInfo(state,template=state?.template){
 const rawVenue=String(state?.venue||'').trim();
 const rawHall=String(state?.hall||'').trim();
 let venue=rawVenue,hall=rawHall;
 if(state?.coverVenueEn){
  venue=String(state?.venueEn||'').trim()||(rawVenue==='예식장 이름'?'Wedding Venue':rawVenue);
  hall=String(state?.hallEn||'').trim()||(rawHall==='층 · 홀 이름'?'Floor · Hall':rawHall);
 }
 const typ=Number(template)||0;
 const lines=[venue,hall].filter(Boolean);
 const sep=typ===12?' · ':' ';
 return {venue,hall,lines,twoLine:Boolean(state?.coverVenueTwoLine)||typ===10,text:lines.join(sep)};
}
export function cleanOpeningText(raw){
 return typeof raw==='string'?raw.replace(/\r\n?/g,'\n').slice(0,OPENING_TEXT_MAX):'';
}
export function cleanOpeningTone(raw){
 if(raw==='accent')return 'accent';
 return cleanHexColor(raw)||'#1c1a19';
}
export function openingConfig(state){
 const tone=cleanOpeningTone(state?.openingTone);
 const bgColor=tone==='accent'?(cleanHexColor(state?.accent)||'#624141'):tone;
 return {
  text:cleanOpeningText(state?.openingText),
  tone,
  bgColor,
  textColor:cleanHexColor(state?.openingTextColor),
  fontSize:clampInt(state?.openingFontSize,OPENING_FONT_MIN,OPENING_FONT_MAX,34),
  speed:clampStep(state?.openingSpeed,OPENING_SPEED_MIN,OPENING_SPEED_MAX,.1,1),
  duration:clampStep(state?.openingDuration,OPENING_DUR_MIN,OPENING_DUR_MAX,.1,2.9)
 };
}
export function isLowResolution(width,height,min=MIN_PHOTO_PX){
 const w=Number(width),h=Number(height);
 if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return false;
 return w<min||h<min;
}
export const INFO_SIZE_MIN=70,INFO_SIZE_MAX=160;
export const INFO_TRACK_MIN=-8,INFO_TRACK_MAX=24;
export const INFO_LEAD_MIN=120,INFO_LEAD_MAX=240;
export function cleanInfoStyle(raw){
 const out={};
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
 if(typeof raw.color==='string'&&/^#[0-9a-fA-F]{6}$/.test(raw.color))out.color=raw.color.toLowerCase();
 if(typeof raw.font==='string'&&fontCss(raw.font))out.font=raw.font;
 const size=Math.round(Number(raw.size));
 if(Number.isFinite(size)&&size!==100)out.size=Math.max(INFO_SIZE_MIN,Math.min(INFO_SIZE_MAX,size));
 for(const key of ['labelSize','titleSize','bodySize']){
  const n=Math.round(Number(raw[key]));
  if(Number.isFinite(n)&&n!==100)out[key]=Math.max(INFO_SIZE_MIN,Math.min(INFO_SIZE_MAX,n));
 }
 const tracking=Math.round(Number(raw.tracking));
 if(Number.isFinite(tracking)&&tracking!==0)out.tracking=Math.max(INFO_TRACK_MIN,Math.min(INFO_TRACK_MAX,tracking));
 const leading=Math.round(Number(raw.leading));
 if(Number.isFinite(leading)&&leading!==180)out.leading=Math.max(INFO_LEAD_MIN,Math.min(INFO_LEAD_MAX,leading));
 return out;
}
export function infoSizeOf(style,key){
 const s=style&&typeof style==='object'?style:{};
 const own=Math.round(Number(s[key]));
 if(Number.isFinite(own))return Math.max(INFO_SIZE_MIN,Math.min(INFO_SIZE_MAX,own));
 const base=Math.round(Number(s.size));
 if(Number.isFinite(base))return Math.max(INFO_SIZE_MIN,Math.min(INFO_SIZE_MAX,base));
 return 100;
}
export const ACCOUNT_BANKS=['카카오뱅크','토스뱅크','케이뱅크','국민은행','신한은행','우리은행','하나은행','농협은행','농협','기업은행','새마을금고','우체국','SC제일은행','씨티은행','수협','대구은행','부산은행','경남은행','광주은행','전북은행','제주은행','산업은행','KB국민','NH농협','IBK기업'];
export function parseAccountLine(line){
 const raw=String(line||'').trim();
 if(!raw)return null;
 const number=(raw.match(/\d[\d-]{2,}\d|\d{4,}/)||[])[0]||'';
 const bank=ACCOUNT_BANKS.find(b=>raw.includes(b))||'';
 let holder=raw;
 if(number)holder=holder.replace(number,' ');
 if(bank)holder=holder.replace(bank,' ');
 holder=holder.replace(/[·|,/]/g,' ').replace(/\s+/g,' ').trim();
 return {raw,holder,bank,number,copy:[bank,number].filter(Boolean).join(' ')||raw};
}
export function parseAccountBody(body){
 return String(body||'').split(/\n+/).map(parseAccountLine).filter(Boolean);
}
export function formatAccountBody(rows){
 return (rows||[]).map(r=>[r.holder,r.bank,r.number].map(x=>String(x||'').trim()).filter(Boolean).join(' ')||String(r.raw||'').trim()).filter(Boolean).join('\n');
}
export function accountRole(title){
 const t=String(title||'');
 if(/신부/.test(t))return '신부';
 if(/신랑/.test(t))return '신랑';
 return '';
}
export function moveGalleryItem(list,from,to){
 if(!Array.isArray(list)||from===to||from<0||to<0||from>=list.length||to>=list.length)return list;
 const next=[...list], [item]=next.splice(from,1);
 next.splice(to,0,item);
 return next;
}
export const INVITATION_STYLES=['기본','카드형'];
export const INVITATION_ALIGNS=['왼쪽','가운데','오른쪽'];
export const PARENTS_LAYOUTS=['기본','세로형','이름만'];
export const NAME_COLOR_KEYS=['groom','bride','groomParents','brideParents'];
export const MAP_OFFSET_MIN=-25,MAP_OFFSET_MAX=25;
export const CALENDAR_STYLES=['기본형','간략형'];
export const GALLERY_LAYOUTS=['넘겨보기','모아보기','아치형'];
export const EXTRA_DAYS_MAX=10;
export function cleanNameColors(raw){
 const out={};
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
 const fallbackParents=cleanHexColor(raw.parents);
 for(const k of NAME_COLOR_KEYS){
  const c=cleanHexColor(raw[k])||((k==='groomParents'||k==='brideParents')?fallbackParents:'');
  if(c)out[k]=c;
 }
 return out;
}
export function isParentsBeforeInvitation(orderList){
 if(!Array.isArray(orderList))return false;
 const inv=orderList.indexOf('invitation'),par=orderList.indexOf('parents');
 return inv>=0&&par>=0&&par<inv;
}
export function setInvitationParentsOrder(orderList,parentsFirst){
 if(!Array.isArray(orderList))return orderList;
 const inv=orderList.indexOf('invitation'),par=orderList.indexOf('parents');
 if(inv<0||par<0)return [...orderList];
 const currentlyParentsFirst=par<inv;
 if(currentlyParentsFirst===Boolean(parentsFirst))return [...orderList];
 const next=[...orderList];
 [next[inv],next[par]]=[next[par],next[inv]];
 return next;
}
export function splitTextByNames(text,entries){
 const src=String(text??'');
 if(!src)return [];
 const active=(entries||[])
  .filter(e=>e&&typeof e.name==='string'&&e.name.trim().length>=2&&e.color)
  .map(e=>({name:e.name.trim(),color:e.color,role:e.role||''}))
  .sort((a,b)=>b.name.length-a.name.length);
 if(!active.length)return [{text:src,color:'',role:''}];
 const map=new Map();
 for(const e of active)if(!map.has(e.name))map.set(e.name,e);
 const pattern=new RegExp('('+[...map.keys()].map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','g');
 return src.split(pattern).filter(Boolean).map(part=>{
  const hit=map.get(part);
  return hit?{text:part,color:hit.color,role:hit.role}:{text:part,color:'',role:''};
 });
}
export function cleanExtraDays(raw){
 if(!Array.isArray(raw))return [];
 const out=[];
 for(const item of raw){
  if(!item||typeof item!=='object'||Array.isArray(item))continue;
  out.push({
   label:typeof item.label==='string'?item.label.slice(0,40):'',
   date:typeof item.date==='string'?item.date.slice(0,20):'',
   time:typeof item.time==='string'?item.time.slice(0,10):'',
   venue:typeof item.venue==='string'?item.venue.slice(0,80):'',
   hall:typeof item.hall==='string'?item.hall.slice(0,80):''
  });
  if(out.length>=EXTRA_DAYS_MAX)break;
 }
 return out;
}
export function formatExtraDayDate(ev,{lang='ko',hideTime=false}={}){
 const rawDate=String(ev?.date||'').trim();
 const m=rawDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
 let dateStr=rawDate;
 if(m){
  const y=Number(m[1]),mo=Number(m[2]),d=Number(m[3]);
  const dt=new Date(Date.UTC(y,mo-1,d));
  if(!Number.isNaN(+dt)&&dt.getUTCFullYear()===y&&dt.getUTCMonth()===mo-1&&dt.getUTCDate()===d){
   if(lang==='en')dateStr=`${EN_WEEKDAYS[dt.getUTCDay()]}, ${EN_MONTHS[mo-1]} ${d}, ${y}`;
   else dateStr=`${y}년 ${mo}월 ${d}일 ${['일','월','화','수','목','금','토'][dt.getUTCDay()]}요일`;
  }
 }
 let timeStr='';
 if(!hideTime){
  const tm=String(ev?.time||'').trim().match(/^(\d{1,2}):(\d{2})/);
  if(tm){
   const hh=Number(tm[1]),mm=Number(tm[2]);
   if(hh>=0&&hh<24&&mm>=0&&mm<60){
    if(lang==='en')timeStr=`${hh%12||12}:${String(mm).padStart(2,'0')} ${hh<12?'AM':'PM'}`;
    else timeStr=`${hh<12?'오전':'오후'} ${hh%12||12}시${mm?' '+mm+'분':''}`;
   }
  }
 }
 return [dateStr,timeStr].filter(Boolean).join(lang==='en'?' · ':' ');
}
export function cleanCalendarLang(raw){
 return raw==='ko'||raw==='en'?raw:'';
}
export function resolveCalendarLang(state,fallbackLang=state?.lang){
 if(state?.calendarLang==='en')return 'en';
 if(state?.calendarLang==='ko')return 'ko';
 return fallbackLang==='en'?'en':'ko';
}
const EN_WEEKDAYS_SHORT=['SUN','MON','TUE','WED','THU','FRI','SAT'];
const KO_WEEKDAYS=['일','월','화','수','목','금','토'];
export function calendarMeta(state,fallbackLang=state?.lang){
 const m=String(state?.date||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
 if(!m)return null;
 const year=Number(m[1]),month=Number(m[2]),day=Number(m[3]);
 const dt=new Date(Date.UTC(year,month-1,day));
 if(Number.isNaN(+dt)||dt.getUTCFullYear()!==year||dt.getUTCMonth()!==month-1||dt.getUTCDate()!==day)return null;
 const lang=resolveCalendarLang(state,fallbackLang);
 const explicit=cleanCalendarLang(state?.calendarLang);
 const monthName=lang==='en'?EN_MONTHS[month-1]:`${month}월`;
 let header;
 if(lang==='en')header=`${EN_MONTHS[month-1]} ${year}`;
 else if(explicit==='ko')header=`${year}년 ${month}월`;
 else header=`${year}. ${String(month).padStart(2,'0')}`;
 const weekdayIdx=dt.getUTCDay();
 const daysInMonth=new Date(Date.UTC(year,month,0)).getUTCDate();
 const firstWeekday=new Date(Date.UTC(year,month-1,1)).getUTCDay();
 const weekStart=day-weekdayIdx;
 const weekCells=[];
 for(let i=0;i<7;i++){
  const num=weekStart+i;
  weekCells.push(num>=1&&num<=daysInMonth?num:null);
 }
 return {
  year,month,day,lang,monthName,header,
  weekdays:lang==='en'?EN_WEEKDAYS_SHORT:KO_WEEKDAYS,
  weekdayShort:lang==='en'?EN_WEEKDAYS_SHORT[weekdayIdx]:KO_WEEKDAYS[weekdayIdx],
  weekdayFull:lang==='en'?EN_WEEKDAYS[weekdayIdx]:KO_WEEKDAYS[weekdayIdx]+'요일',
  daysInMonth,firstWeekday,weekCells
 };
}
export function mapOffsetOf(state){
 const x=clampInt(state?.mapOffsetX,MAP_OFFSET_MIN,MAP_OFFSET_MAX,0);
 const y=clampInt(state?.mapOffsetY,MAP_OFFSET_MIN,MAP_OFFSET_MAX,0);
 return {x,y,adjusted:x!==0||y!==0};
}
export function defaultGalleryFit(){return {z:100,x:50,y:50}}
export function galleryFitOf(state,index){
 const d=defaultGalleryFit();
 const key=String(index);
 const v=state?.galleryFit?.[key];
 if(!v||typeof v!=='object'||Array.isArray(v))return d;
 return {
  z:clampInt(v.z,PHOTO_ZOOM_MIN,PHOTO_ZOOM_MAX,d.z),
  x:clampInt(v.x,0,100,d.x),
  y:clampInt(v.y,0,100,d.y)
 };
}
export function cleanGalleryFit(raw,maxLen){
 const out={};
 if(!raw||typeof raw!=='object')return out;
 const entries=Array.isArray(raw)?raw.map((v,i)=>[String(i),v]):Object.entries(raw);
 for(const [k,v] of entries){
  if(!/^\d{1,2}$/.test(k)||!v||typeof v!=='object'||Array.isArray(v))continue;
  const idx=Number(k);
  if(maxLen!=null&&idx>=maxLen)continue;
  const c={};
  const z=clampInt(v.z,PHOTO_ZOOM_MIN,PHOTO_ZOOM_MAX,100);
  const x=clampInt(v.x,0,100,50);
  const y=clampInt(v.y,0,100,50);
  if(z!==100)c.z=z;
  if(x!==50)c.x=x;
  if(y!==50)c.y=y;
  if(Object.keys(c).length)out[String(idx)]=c;
 }
 return out;
}
export function moveGalleryState(list,fitMap,from,to){
 if(!Array.isArray(list)||from===to||from<0||to<0||from>=list.length||to>=list.length){
  return {gallery:Array.isArray(list)?[...list]:[],galleryFit:cleanGalleryFit(fitMap,Array.isArray(list)?list.length:0)};
 }
 const clean=cleanGalleryFit(fitMap,list.length);
 const paired=list.map((src,i)=>({src,fit:clean[String(i)]||null}));
 const [moved]=paired.splice(from,1);
 paired.splice(to,0,moved);
 const nextFit={};
 paired.forEach((p,i)=>{if(p.fit)nextFit[String(i)]=p.fit});
 return {gallery:paired.map(p=>p.src),galleryFit:nextFit};
}
export function removeGalleryState(list,fitMap,index){
 if(!Array.isArray(list)||index<0||index>=list.length){
  return {gallery:Array.isArray(list)?[...list]:[],galleryFit:cleanGalleryFit(fitMap,Array.isArray(list)?list.length:0)};
 }
 const clean=cleanGalleryFit(fitMap,list.length);
 const paired=list.map((src,i)=>({src,fit:clean[String(i)]||null}));
 paired.splice(index,1);
 const nextFit={};
 paired.forEach((p,i)=>{if(p.fit)nextFit[String(i)]=p.fit});
 return {gallery:paired.map(p=>p.src),galleryFit:nextFit};
}
export function moveUnpinned(orderList,pinned,fromId,beforeId){
 if(!orderList.includes(fromId)||pinned.includes(fromId))return orderList;
 const pin=new Set(pinned.filter(k=>orderList.includes(k)));
 const without=orderList.filter(k=>k!==fromId);
 let insert=beforeId==null?without.length:without.indexOf(beforeId);
 if(insert<0)insert=without.length;
 without.splice(insert,0,fromId);
 const result=new Array(orderList.length);
 orderList.forEach((k,i)=>{if(pin.has(k))result[i]=k});
 const rest=without.filter(k=>!pin.has(k));
 let u=0;
 for(let i=0;i<result.length;i++)if(!result[i])result[i]=rest[u++];
 return result;
}
// ── 묶음 3: RSVP · 방명록 · BGM · 공유 ──
export const RSVP_BUILTIN_ITEMS=['attend','side','guests','companion','meal','shuttle','bus','reception','afterparty'];
export const RSVP_QUESTION_TYPES=['text','choice'];
export const RSVP_QUESTIONS_MAX=10;
export const RSVP_OPTIONS_MAX=8;
export const GUESTBOOK_STYLES=['기본','카드','리스트','슬라이드','포스트잇','강아지 카드','버튼식 팝업'];
export const SHARE_RATIOS=['기본','세로','정사각','가로','2:1'];
export const SHARE_RATIO_META={
 '기본':{w:0,h:0,aspect:null,label:'기본 (원본)'},
 '세로':{w:600,h:800,aspect:3/4,label:'세로 (3:4)'},
 '정사각':{w:800,h:800,aspect:1,label:'정사각 (1:1)'},
 '가로':{w:800,h:600,aspect:4/3,label:'가로 (4:3)'},
 '2:1':{w:800,h:400,aspect:2,label:'와이드 (2:1)'}
};
export const AUDIO_MAX_BYTES=10*1024*1024;
export const RESERVED_SLUGS=new Set([
 'api','cover','assets','fonts','vendor','index','app','style','model','invite','panels',
 'extras','garden','music','store','motion','i18n','location','stickers','samples','assistant',
 'cutout','typography','favicon','robots','sitemap','admin','edit','new','login','logout','slugs'
]);
export function cleanDateYmd(raw){
 const s=String(raw??'').trim();
 const m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
 if(!m)return '';
 const y=Number(m[1]),mo=Number(m[2]),d=Number(m[3]);
 const dt=new Date(Date.UTC(y,mo-1,d));
 if(Number.isNaN(+dt)||dt.getUTCFullYear()!==y||dt.getUTCMonth()!==mo-1||dt.getUTCDate()!==d)return '';
 return s;
}
export function todayKstYmd(now=Date.now()){
 return new Date(now).toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'});
}
export function isRsvpDeadlinePassed(deadline,today=todayKstYmd()){
 const d=cleanDateYmd(deadline);
 if(!d)return false;
 const t=cleanDateYmd(today);
 if(!t)return false;
 return t>d;
}
export function cleanRsvpQuestions(raw){
 if(!Array.isArray(raw))return [];
 const out=[],seen=new Set();
 for(const item of raw){
  if(!item||typeof item!=='object'||Array.isArray(item))continue;
  let id=typeof item.id==='string'?item.id.trim():'';
  if(!/^q_[a-z0-9_-]{1,20}$/.test(id)){
   let n=out.length+1;
   while(seen.has('q_'+n))n++;
   id='q_'+n;
  }
  if(seen.has(id))continue;
  seen.add(id);
  const label=typeof item.label==='string'?item.label.replace(/[\r\n]+/g,' ').trim().slice(0,60):'';
  const type=RSVP_QUESTION_TYPES.includes(item.type)?item.type:'text';
  const rawOpts=Array.isArray(item.options)?item.options:typeof item.options==='string'?item.options.split(/[\n,]/):[];
  const options=[];
  for(const o of rawOpts){
   const txt=String(o??'').replace(/[\r\n]+/g,' ').trim().slice(0,30);
   if(txt&&!options.includes(txt))options.push(txt);
   if(options.length>=RSVP_OPTIONS_MAX)break;
  }
  out.push({id,label,type,options,required:Boolean(item.required)});
  if(out.length>=RSVP_QUESTIONS_MAX)break;
 }
 return out;
}
export function cleanRsvpOrder(raw,questions=[]){
 const qIds=(Array.isArray(questions)?questions:[]).map(q=>q.id).filter(Boolean);
 const valid=new Set([...RSVP_BUILTIN_ITEMS,...qIds]);
 const out=[];
 if(Array.isArray(raw)){
  for(const k of raw){
   if(typeof k==='string'&&valid.has(k)&&!out.includes(k))out.push(k);
  }
 }
 for(const k of RSVP_BUILTIN_ITEMS)if(!out.includes(k))out.push(k);
 for(const k of qIds)if(!out.includes(k))out.push(k);
 return out;
}
const cleanRsvpPart=v=>String(v??'').replace(/\s*·\s*/g,' / ').replace(/[\r\n]+/g,' ').trim();
export function formatRsvpMessage(p={}){
 const no=Boolean(p.noAttend);
 const base=[
  cleanRsvpPart(p.attend),
  cleanRsvpPart(p.side),
  no?'':cleanRsvpPart(p.meal),
  no?'':cleanRsvpPart(p.bus)
 ];
 const extras=[];
 if(!no){
  if(p.companionCount!=null&&p.companionCount!==''&&Number.isFinite(Number(p.companionCount))){
   const c=Math.max(0,Math.min(19,Math.trunc(Number(p.companionCount))));
   extras.push(`동행인 ${c}명`);
  }
  const cName=cleanRsvpPart(p.companionName);
  if(cName)extras.push(`동행인 성함: ${cName}`);
  if(p.mealSplit&&(p.mealAdults!=null||p.mealKids!=null)){
   const a=Math.max(0,Math.min(20,Math.trunc(Number(p.mealAdults)||0)));
   const k=Math.max(0,Math.min(20,Math.trunc(Number(p.mealKids)||0)));
   extras.push(`식사 인원: 어른 ${a}명 / 아이 ${k}명`);
  }
  const sh=cleanRsvpPart(p.shuttle);if(sh)extras.push(sh);
  const rc=cleanRsvpPart(p.reception);if(rc)extras.push(rc);
  const ap=cleanRsvpPart(p.afterparty);if(ap)extras.push(ap);
 }
 if(Array.isArray(p.customAnswers)){
  for(const item of p.customAnswers){
   if(!item||typeof item!=='object')continue;
   const lbl=cleanRsvpPart(item.label),ans=cleanRsvpPart(item.answer);
   if(lbl&&ans)extras.push(`${lbl}: ${ans}`);
  }
 }
 return [...base,...extras].join(' · ');
}
export function parseRsvpMessage(msg){
 const parts=String(msg??'').split(' · ');
 const [attend='',side='',meal='',bus='',...rest]=parts;
 const extras=rest.map(x=>x.trim()).filter(Boolean);
 let companionCount=null,companionName='',mealSplit='',shuttle='',reception='',afterparty='';
 const custom=[];
 for(const item of extras){
  let m;
  if((m=item.match(/^동행인\s+(\d+)명$/))){companionCount=Number(m[1]);continue}
  if((m=item.match(/^동행인 성함:\s*(.+)$/))){companionName=m[1].trim();continue}
  if((m=item.match(/^식사 인원:\s*(.+)$/))){mealSplit=m[1].trim();continue}
  if(/^(셔틀|Shuttle)\s*[OX]/i.test(item)){shuttle=item;continue}
  if(/^(피로연|Reception)\s*[OX]/i.test(item)){reception=item;continue}
  if(/^(애프터파티|Afterparty)\s*[OX]/i.test(item)){afterparty=item;continue}
  custom.push(item);
 }
 return {attend,side,meal,bus,extras,extraText:extras.join(' · '),companionCount,companionName,mealSplit,shuttle,reception,afterparty,custom};
}
export function validateSlug(raw){
 const slug=String(raw??'').trim().toLowerCase();
 if(!slug)return {valid:true,slug:'',error:''};
 if(slug.length<2||slug.length>40)return {valid:false,slug,error:'URL 경로는 2~40자로 입력해 주세요.'};
 if(!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])$/.test(slug))return {valid:false,slug,error:'영문 소문자, 숫자, 하이픈(-)만 사용할 수 있고 처음과 끝은 영문 또는 숫자여야 해요.'};
 if(RESERVED_SLUGS.has(slug))return {valid:false,slug,error:'예약된 경로라 사용할 수 없어요. 다른 이름을 입력해 주세요.'};
 return {valid:true,slug,error:''};
}
export function cleanSlug(raw){
 const res=validateSlug(raw);
 return res.valid?res.slug:'';
}
export function shareCoverDimensions(ratio){
 return SHARE_RATIO_META[ratio]||SHARE_RATIO_META['기본'];
}
const AUDIO_MIME_RE=/^audio\/(mpeg|mp3|mp4|x-m4a|m4a|aac|ogg|wav|x-wav|wave|webm|flac)$/i;
const AUDIO_EXT_RE=/\.(mp3|m4a|aac|ogg|wav|webm|flac)$/i;
export function isSupportedAudioFile(file){
 if(!file||typeof file!=='object')return {ok:false,error:'음악 파일을 선택해 주세요.'};
 if(Number(file.size)>AUDIO_MAX_BYTES||Number(file.size)<=0)return {ok:false,error:'10MB 이하의 MP3·M4A 음악 파일을 선택해 주세요.'};
 const mime=String(file.type||'').toLowerCase();
 const name=String(file.name||'');
 const okMime=AUDIO_MIME_RE.test(mime);
 const okExt=AUDIO_EXT_RE.test(name);
 if(!okMime&&!okExt)return {ok:false,error:'MP3 또는 M4A 형식의 음악 파일을 선택해 주세요.'};
 return {ok:true,error:''};
}
export function normalizeAudioDataUrl(dataUrl,fileName=''){
 const raw=String(dataUrl||'');
 const m=raw.match(/^data:([^;]*);base64,(.*)$/i);
 if(!m)return raw;
 const mime=m[1].toLowerCase();
 if(AUDIO_MIME_RE.test(mime))return raw;
 const ext=(String(fileName||'').toLowerCase().match(/\.([a-z0-9]+)$/)||[])[1]||'';
 const mapped={mp3:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',ogg:'audio/ogg',wav:'audio/wav',webm:'audio/webm',flac:'audio/flac'}[ext];
 return mapped?`data:${mapped};base64,${m[2]}`:raw;
}
// ── 묶음 4: 퀴즈쇼 (커플 퀴즈) ──
export const QUIZ_MAX_ITEMS=15;
export const QUIZ_MIN_OPTIONS=2;
export const QUIZ_MAX_OPTIONS=4;
export const QUIZ_QUESTION_MAX=120;
export const QUIZ_OPTION_MAX=60;
export const QUIZ_EXPLANATION_MAX=160;
export const QUIZ_RESULT_MSG_MAX=160;
export const QUIZ_TYPES=['객관식','주관식'];
export const QUIZ_WIN_RULES=['선착순 1명','선착순 여러 명','맞힌 사람 전원'];
export const QUIZ_TIME_LIMITS=[0,10,20,30];
export const QUIZ_ALIGN=['왼쪽','가운데','오른쪽'];
export const DEFAULT_QUIZ_BODY='예식 직후 가족·친지 사진 촬영 동안\n기다리시는 시간이 지루하지 않도록\n휴대폰으로 즐기는 작은 이벤트를 준비했어요!\n소소한 선물도 준비되어 있습니다 🎁\n\n자리에서 편하게 참여해 주세요!';
export const DEFAULT_QUIZ_RESULTS={
 ko:{
  high:'두 사람을 정말 잘 알고 계시네요! 최고의 하객으로 임명합니다 💐',
  mid:'꽤 잘 아시네요! 결혼식 날 반갑게 인사해요 😊',
  low:'괜찮아요! 오늘 결혼식에서 두 사람을 더 알아가 봐요 💌'
 },
 en:{
  high:'You know us so well! Best guest award goes to you 💐',
  mid:'Pretty close! We cannot wait to celebrate with you 😊',
  low:'No worries! Come get to know us even better at the wedding 💌'
 }
};
export const DEFAULT_QUIZ_SAMPLES=[
 {
  question:'두 사람이 처음 만난 계절은 언제일까요?',
  options:['따뜻한 봄','푸른 여름','선선한 가을','포근한 겨울'],
  answer:0,
  explanation:'벚꽃이 흩날리던 봄날에 처음 인연이 시작되었어요.'
 },
 {
  question:'두 사람이 함께 가장 자주 즐기는 데이트는?',
  options:['맛집 탐방','영화 보기','산책과 카페','여행 떠나기'],
  answer:2,
  explanation:'주말마다 동네를 걸으며 커피 한 잔 나누는 시간을 가장 좋아해요.'
 },
 {
  question:'먼저 고백한 사람은 누구일까요?',
  options:['신랑','신부','동시에'],
  answer:0,
  explanation:'긴장된 마음으로 신랑이 먼저 진심을 전했어요.'
 }
];
export function cleanQuizItems(raw){
 if(!Array.isArray(raw))return [];
 const out=[];
 for(const item of raw){
  if(!item||typeof item!=='object'||Array.isArray(item))continue;
  const question=typeof item.question==='string'?item.question.replace(/[\r\n]+/g,' ').slice(0,QUIZ_QUESTION_MAX):'';
  const rawOpts=Array.isArray(item.options)?item.options:[];
  const options=rawOpts.slice(0,QUIZ_MAX_OPTIONS).map(o=>String(o??'').replace(/[\r\n]+/g,' ').slice(0,QUIZ_OPTION_MAX));
  while(options.length<QUIZ_MIN_OPTIONS)options.push('');
  const answer=clampInt(item.answer,0,options.length-1,0);
  const explanation=typeof item.explanation==='string'?item.explanation.replace(/\r\n?/g,'\n').slice(0,QUIZ_EXPLANATION_MAX):'';
  const type=QUIZ_TYPES.includes(item.type)?item.type:'객관식';
  const winRule=QUIZ_WIN_RULES.includes(item.winRule)?item.winRule:'맞힌 사람 전원';
  const timeLimit=QUIZ_TIME_LIMITS.includes(Number(item.timeLimit))?Number(item.timeLimit):0;
  const answerText=typeof item.answerText==='string'?item.answerText.replace(/[\r\n]+/g,' ').slice(0,QUIZ_OPTION_MAX):'';
  out.push({question,options,answer,explanation,type,winRule,timeLimit,answerText});
  if(out.length>=QUIZ_MAX_ITEMS)break;
 }
 return out;
}
export function cleanQuizResults(raw){
 const src=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 const clean=k=>typeof src[k]==='string'?src[k].replace(/\r\n?/g,'\n').slice(0,QUIZ_RESULT_MSG_MAX):'';
 return {high:clean('high'),mid:clean('mid'),low:clean('low')};
}
export function playableQuizItems(raw){
 const cleaned=cleanQuizItems(raw);
 const out=[];
 for(const item of cleaned){
  const question=item.question.trim();
  if(!question)continue;
  const kept=[];
  item.options.forEach((opt,origIdx)=>{
   const text=opt.trim();
   if(text)kept.push({text,origIdx});
  });
  if(item.type!=='주관식'&&kept.length<QUIZ_MIN_OPTIONS)continue;
  if(item.type==='주관식'&&!item.answerText.trim()&&!kept.length)continue;
  const mappedAnswer=kept.findIndex(k=>k.origIdx===item.answer);
  out.push({
   question,
   options:kept.map(k=>k.text),
   answer:mappedAnswer>=0?mappedAnswer:0,
   explanation:item.explanation.trim(),
   type:item.type||'객관식',
   winRule:item.winRule||'맞힌 사람 전원',
   timeLimit:item.timeLimit||0,
   answerText:(item.answerText||'').trim()|| (kept[mappedAnswer>=0?mappedAnswer:0]?.text||'')
  });
 }
 return out;
}
export function moveQuizItem(list,from,to){
 return moveGalleryItem(list,from,to);
}
export function quizResultTier(score,total){
 const t=Number(total);
 if(!Number.isFinite(t)||t<=0)return 'low';
 const s=Math.max(0,Math.min(t,Number(score)||0));
 const ratio=s/t;
 if(ratio>=0.8)return 'high';
 if(ratio>=0.4)return 'mid';
 return 'low';
}
export function quizResultMessage(score,total,customResults,lang='ko'){
 const tier=quizResultTier(score,total);
 const custom=cleanQuizResults(customResults)[tier].trim();
 if(custom)return custom;
 const dict=DEFAULT_QUIZ_RESULTS[lang==='en'?'en':'ko'];
 return dict[tier];
}
export function gradeQuiz(questions,selections,customResults,lang='ko'){
 const items=playableQuizItems(questions);
 const total=items.length;
 const norm=v=>String(v??'').trim().toLowerCase().replace(/\s+/g,'');
 const details=items.map((q,i)=>{
  const rawSel=Array.isArray(selections)?selections[i]:null;
  if(q.type==='주관식'){
   const text=typeof rawSel==='string'?rawSel:'';
   const correct=Boolean(norm(text))&&norm(text)===norm(q.answerText||q.options[q.answer]||'');
   return {index:i,selected:text,answer:q.answer,correct};
  }
  const n=rawSel===null||rawSel===undefined||rawSel===''?NaN:Number(rawSel);
  const selected=Number.isInteger(n)&&n>=0&&n<q.options.length?n:-1;
  const correct=selected===q.answer;
  return {index:i,selected,answer:q.answer,correct};
 });
 const score=details.filter(d=>d.correct).length;
 const percent=total>0?Math.round((score/total)*100):0;
 const tier=quizResultTier(score,total);
 const message=quizResultMessage(score,total,customResults,lang);
 return {score,total,percent,tier,message,details};
}
export function quizWinLimit(rule){
 if(rule==='선착순 1명')return 1;
 if(rule==='선착순 여러 명')return 3;
 return Infinity;
}
export function applyQuizWinRules(questions,plays){
 const items=playableQuizItems(questions);
 const ordered=[...plays].sort((a,b)=>(a.created-b.created)||(a.id-b.id));
 const winners=items.map(()=>[]);
 return ordered.map(play=>{
  const details=Array.isArray(play.details)?play.details:[];
  let score=0;
  items.forEach((q,i)=>{
   const d=details[i];
   if(!d?.correct)return;
   const limit=quizWinLimit(q.winRule);
   if(winners[i].length<limit){winners[i].push(play.id);score+=1}
  });
  return {...play,score};
 }).sort((a,b)=>b.score-a.score||a.elapsed-b.elapsed||a.created-b.created);
}
export function quizDateNote(date,lang='ko'){
 const m=String(date||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
 if(!m)return lang==='en'?'The quiz opens on the wedding day.':'퀴즈쇼는 예식 당일에 열려요.';
 const month=Number(m[2]),day=Number(m[3]);
 return lang==='en'?`The quiz opens on ${month}/${day}, the wedding day.`:`퀴즈쇼는 ${month}월 ${day}일 행사 당일에 열려요.`;
}
