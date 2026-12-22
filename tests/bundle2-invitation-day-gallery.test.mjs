import test from 'node:test';
import assert from 'node:assert/strict';
import {
 defaultState,
 normalizeState,
 dateLabel,
 englishDateLabel,
 coverDateText,
 cleanNameColors,
 isParentsBeforeInvitation,
 setInvitationParentsOrder,
 splitTextByNames,
 cleanExtraDays,
 formatExtraDayDate,
 EXTRA_DAYS_MAX,
 cleanCalendarLang,
 resolveCalendarLang,
 calendarMeta,
 mapOffsetOf,
 MAP_OFFSET_MIN,
 MAP_OFFSET_MAX,
 defaultGalleryFit,
 galleryFitOf,
 cleanGalleryFit,
 moveGalleryState,
 removeGalleryState
} from '../public/model.js';

test('legacy cards without bundle 2 fields normalize cleanly with defaults',()=>{
 const s=normalizeState({groom:'김민수',bride:'이지영',date:'2027-04-17',time:'13:00'});
 assert.equal(s.invitationStyle,'기본');
 assert.equal(s.invitationAlign,'가운데');
 assert.equal(s.parentsLayout,'기본');
 assert.deepEqual(s.nameColors,{});
 assert.equal(s.multiDay,false);
 assert.deepEqual(s.extraDays,[]);
 assert.equal(s.hideTime,false);
 assert.equal(s.mapOffsetX,0);
 assert.equal(s.mapOffsetY,0);
 assert.equal(s.calendarStyle,'기본형');
 assert.equal(s.calendarLang,'');
 assert.equal(s.galleryLayout,'모아보기');
 assert.equal(s.galleryLightbox,true);
 assert.equal(s.galleryProtect,false);
 assert.deepEqual(s.galleryFit,{});
 assert.equal(isParentsBeforeInvitation(s.order),false);
});

test('invitation template and alignment normalize and reject invalid values',()=>{
 const ok=normalizeState({invitationStyle:'카드형',invitationAlign:'왼쪽'});
 assert.equal(ok.invitationStyle,'카드형');
 assert.equal(ok.invitationAlign,'왼쪽');

 const right=normalizeState({invitationStyle:'기본',invitationAlign:'오른쪽'});
 assert.equal(right.invitationStyle,'기본');
 assert.equal(right.invitationAlign,'오른쪽');

 const bad=normalizeState({invitationStyle:'알수없음',invitationAlign:'양쪽'});
 assert.equal(bad.invitationStyle,'기본');
 assert.equal(bad.invitationAlign,'가운데');
});

test('invitation and parents order swap stays consistent with order array',()=>{
 const base=defaultState().order;
 assert.equal(isParentsBeforeInvitation(base),false);

 const swapped=setInvitationParentsOrder(base,true);
 assert.equal(isParentsBeforeInvitation(swapped),true);
 assert.equal(swapped.indexOf('parents'),base.indexOf('invitation'));
 assert.equal(swapped.indexOf('invitation'),base.indexOf('parents'));
 assert.equal(swapped.length,base.length);
 // Input array must not be mutated
 assert.equal(isParentsBeforeInvitation(base),false);

 // Calling again with same target is a no-op preserving positions
 const same=setInvitationParentsOrder(swapped,true);
 assert.deepEqual(same,swapped);

 // Switching back restores original relative order
 const restored=setInvitationParentsOrder(swapped,false);
 assert.deepEqual(restored,base);

 // Persists through normalizeState
 const s=normalizeState({order:swapped});
 assert.equal(isParentsBeforeInvitation(s.order),true);
});

test('parents layout sanitizes 기본 / 세로형 / 이름만',()=>{
 assert.equal(normalizeState({parentsLayout:'세로형'}).parentsLayout,'세로형');
 assert.equal(normalizeState({parentsLayout:'이름만'}).parentsLayout,'이름만');
 assert.equal(normalizeState({parentsLayout:'기본'}).parentsLayout,'기본');
 assert.equal(normalizeState({parentsLayout:'가로형'}).parentsLayout,'기본');
});

test('nameColors sanitizes individual colors and splitTextByNames highlights safely',()=>{
 assert.deepEqual(cleanNameColors({
  groom:'#112233',
  bride:'#AAbbCC',
  groomParents:'#445566',
  brideParents:'not-hex',
  extra:'#ffffff'
 }),{
  groom:'#112233',
  bride:'#aabbcc',
  groomParents:'#445566'
 });

 // Shorthand `parents` populates both sides unless overridden
 assert.deepEqual(cleanNameColors({parents:'#778899',brideParents:'#123456'}),{
  groomParents:'#778899',
  brideParents:'#123456'
 });

 const segs=splitTextByNames('민수와 지영의 결혼식에 초대합니다. 민수 · 지영 올림',[
  {name:'민수',color:'#112233',role:'groom'},
  {name:'지영',color:'#aa2244',role:'bride'}
 ]);
 const highlighted=segs.filter(x=>x.color);
 assert.equal(highlighted.length,4);
 assert.deepEqual(highlighted.map(x=>[x.text,x.color]),[
  ['민수','#112233'],['지영','#aa2244'],['민수','#112233'],['지영','#aa2244']
 ]);
 assert.equal(segs.map(x=>x.text).join(''),'민수와 지영의 결혼식에 초대합니다. 민수 · 지영 올림');

 // Regex special characters and empty/1-char names handled safely
 const special=splitTextByNames('A.B & C+D',[{name:'A.B',color:'#111111',role:'groom'},{name:'X',color:'#222222',role:'bride'}]);
 assert.equal(special.filter(x=>x.color).length,1);
 assert.equal(special.filter(x=>x.color)[0].text,'A.B');
});

test('hideTime hides time across cover, calendar, and event date formatters',()=>{
 const shown=normalizeState({date:'2027-04-17',time:'13:00',hideTime:false});
 assert.match(dateLabel(shown,false),/1PM/);
 assert.match(englishDateLabel(shown),/1:00 PM/);
 assert.match(coverDateText(shown,10,'ko'),/오후 1시/);
 assert.match(coverDateText(shown,12,'ko'),/오후 1시/);

 const hidden=normalizeState({date:'2027-04-17',time:'13:00',hideTime:true});
 assert.equal(dateLabel(hidden,false),'2027. 04. 17 SAT');
 assert.equal(englishDateLabel(hidden),'Saturday, April 17, 2027');
 assert.equal(coverDateText(hidden,0,'ko'),'2027. 04. 17 SAT');
 assert.equal(coverDateText(hidden,10,'ko'),'2027년 4월 17일');
 assert.equal(coverDateText(hidden,12,'ko'),'2027년 4월 17일 토요일');
 assert.equal(coverDateText({...hidden,coverDateEn:true},0,'ko'),'Saturday, April 17, 2027');

 const longKo=dateLabel(hidden,true);
 assert.ok(!/오후|오전|1:00|13:00/.test(longKo),`long date should omit time, got: ${longKo}`);
 const longEn=dateLabel({...hidden,lang:'en'},true);
 assert.ok(!/PM|AM|1:00|13:00/.test(longEn),`long EN date should omit time, got: ${longEn}`);
});

test('multiDay and extraDays sanitize entries and format dates with hideTime',()=>{
 const raw=Array.from({length:15},(_,i)=>({
  label:'일정 '.repeat(20)+i,
  date:'2027-04-18',
  time:'18:30',
  venue:'피로연장',
  hall:'2층 연회장'
 }));
 const cleaned=cleanExtraDays([null,'bad',...raw]);
 assert.equal(cleaned.length,EXTRA_DAYS_MAX);
 assert.equal(cleaned[0].label.length,40);

 const ev={label:'피로연',date:'2027-04-18',time:'18:30',venue:'더채플',hall:'2층'};
 assert.equal(formatExtraDayDate(ev,{lang:'ko',hideTime:false}),'2027년 4월 18일 일요일 오후 6시 30분');
 assert.equal(formatExtraDayDate(ev,{lang:'ko',hideTime:true}),'2027년 4월 18일 일요일');
 assert.equal(formatExtraDayDate(ev,{lang:'en',hideTime:false}),'Sunday, April 18, 2027 · 6:30 PM');
 assert.equal(formatExtraDayDate(ev,{lang:'en',hideTime:true}),'Sunday, April 18, 2027');

 const s=normalizeState({multiDay:true,extraDays:[ev]});
 assert.equal(s.multiDay,true);
 assert.equal(s.extraDays.length,1);
 assert.equal(s.extraDays[0].venue,'더채플');
});

test('map pin offset clamps to valid range and defaults to unadjusted zero',()=>{
 const def=mapOffsetOf(defaultState());
 assert.deepEqual(def,{x:0,y:0,adjusted:false});

 const hi=normalizeState({mapOffsetX:999,mapOffsetY:-999});
 assert.equal(hi.mapOffsetX,MAP_OFFSET_MAX);
 assert.equal(hi.mapOffsetY,MAP_OFFSET_MIN);
 assert.deepEqual(mapOffsetOf(hi),{x:25,y:-25,adjusted:true});

 const bad=normalizeState({mapOffsetX:'abc',mapOffsetY:null});
 assert.deepEqual(mapOffsetOf(bad),{x:0,y:0,adjusted:false});
});

test('calendar style and ko/en labels compute month, weekdays, and compact week strip',()=>{
 assert.equal(cleanCalendarLang('en'),'en');
 assert.equal(cleanCalendarLang('ko'),'ko');
 assert.equal(cleanCalendarLang('jp'),'');
 assert.equal(resolveCalendarLang({lang:'ko',calendarLang:''}),'ko');
 assert.equal(resolveCalendarLang({lang:'en',calendarLang:''}),'en');
 assert.equal(resolveCalendarLang({lang:'ko',calendarLang:'en'}),'en');
 assert.equal(resolveCalendarLang({lang:'en',calendarLang:'ko'}),'ko');

 // Default untouched Korean card preserves legacy "YYYY. MM" header
 const legacyMeta=calendarMeta({date:'2027-04-17',lang:'ko',calendarLang:''});
 assert.equal(legacyMeta.header,'2027. 04');
 assert.deepEqual(legacyMeta.weekdays,['일','월','화','수','목','금','토']);
 assert.equal(legacyMeta.weekdayFull,'토요일');
 assert.deepEqual(legacyMeta.weekCells,[11,12,13,14,15,16,17]);

 // Explicit Korean calendar shows Korean month name
 const koMeta=calendarMeta({date:'2027-04-17',lang:'en',calendarLang:'ko'});
 assert.equal(koMeta.lang,'ko');
 assert.equal(koMeta.header,'2027년 4월');
 assert.equal(koMeta.monthName,'4월');

 // English calendar shows English month & weekday names
 const enMeta=calendarMeta({date:'2027-04-17',lang:'ko',calendarLang:'en'});
 assert.equal(enMeta.lang,'en');
 assert.equal(enMeta.header,'April 2027');
 assert.equal(enMeta.monthName,'April');
 assert.deepEqual(enMeta.weekdays,['SUN','MON','TUE','WED','THU','FRI','SAT']);
 assert.equal(enMeta.weekdayFull,'Saturday');

 // Month boundary week strip pads out-of-month days with null
 const startMeta=calendarMeta({date:'2027-04-01',lang:'ko'});
 assert.deepEqual(startMeta.weekCells,[null,null,null,null,1,2,3]);

 assert.equal(calendarMeta({date:'2027-02-30'}),null);
 assert.equal(normalizeState({calendarStyle:'간략형'}).calendarStyle,'간략형');
 assert.equal(normalizeState({calendarStyle:'invalid'}).calendarStyle,'기본형');
});

test('gallery arch layout, lightbox toggle, protection, and per-photo crop/focus stay synced',()=>{
 const s=normalizeState({
  gallery:['a','b','c'],
  galleryLayout:'아치형',
  galleryLightbox:false,
  galleryProtect:true,
  galleryFit:{
   0:{z:145,x:30,y:20},
   1:{z:100,x:50,y:50},
   2:{z:999,x:-5,y:150},
   5:{z:120,x:10,y:10}
  }
 });
 assert.equal(s.galleryLayout,'아치형');
 assert.equal(s.galleryLightbox,false);
 assert.equal(s.galleryProtect,true);
 assert.deepEqual(s.galleryFit,{
  0:{z:145,x:30,y:20},
  2:{z:200,x:0,y:100}
 });
 assert.deepEqual(galleryFitOf(s,0),{z:145,x:30,y:20});
 assert.deepEqual(galleryFitOf(s,1),defaultGalleryFit());
 assert.deepEqual(galleryFitOf(s,2),{z:200,x:0,y:100});

 // Reordering gallery keeps fit attached to each photo
 const moved=moveGalleryState(s.gallery,s.galleryFit,0,2);
 assert.deepEqual(moved.gallery,['b','c','a']);
 assert.deepEqual(moved.galleryFit,{
  1:{z:200,x:0,y:100},
  2:{z:145,x:30,y:20}
 });

 // Removing a photo shifts subsequent fit indices cleanly
 const removed=removeGalleryState(moved.gallery,moved.galleryFit,0);
 assert.deepEqual(removed.gallery,['c','a']);
 assert.deepEqual(removed.galleryFit,{
  0:{z:200,x:0,y:100},
  1:{z:145,x:30,y:20}
 });

 // Invalid galleryLayout falls back to 모아보기; galleryLightbox defaults to true
 const bad=normalizeState({galleryLayout:'원형'});
 assert.equal(bad.galleryLayout,'모아보기');
 assert.equal(bad.galleryLightbox,true);
 assert.equal(bad.galleryProtect,false);
 assert.deepEqual(cleanGalleryFit([{z:130,x:40,y:60},null],2),{0:{z:130,x:40,y:60}});
});
