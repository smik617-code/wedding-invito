import test from 'node:test';
import assert from 'node:assert/strict';
import {
 defaultState,
 normalizeState,
 cleanCoverAreaStyle,
 cleanCoverTextStyle,
 cleanCoverCustomName,
 cleanCoverOrder,
 coverIsBrideFirst,
 coverNameInfo,
 englishDateLabel,
 coverDateText,
 coverVenueInfo,
 cleanOpeningText,
 cleanOpeningTone,
 openingConfig,
 isLowResolution,
 MIN_PHOTO_PX
} from '../public/model.js';
import {applyCoverTextStyle} from '../public/typography.js';

test('legacy cards without bundle 1 fields normalize cleanly with defaults',()=>{
 const s=normalizeState({groom:'김민수',bride:'이지영',date:'2027-04-17',paper:'#fff8ec',accent:'#94734f'});
 assert.deepEqual(s.coverTextStyle,{});
 assert.equal(s.coverCustomName,'');
 assert.equal(s.coverOrder,'');
 assert.equal(s.coverDateEn,false);
 assert.equal(s.coverVenueEn,false);
 assert.equal(s.venueEn,'');
 assert.equal(s.hallEn,'');
 assert.equal(s.coverVenueTwoLine,false);
 assert.equal(s.openingText,'');
 assert.equal(s.openingTextColor,'');
 assert.equal(s.openingTone,'#1c1a19');
 assert.equal(s.openingFontSize,34);
 assert.equal(s.openingSpeed,1);
 assert.equal(s.openingDuration,2.9);
 assert.equal(s.bgGradient,false);
 assert.equal(s.bgGradientStart,'#fff8ec');
 assert.equal(s.bgGradientEnd,'#f3e7dc');
 assert.equal(s.bgGradientDir,'180deg');
});

test('coverTextStyle sanitizes 3 areas independently and clamps ranges',()=>{
 const cleaned=cleanCoverTextStyle({
  name:{font:'마루부리',weight:700,color:'#Aa11Bb',tracking:12,leading:160},
  date:{font:'세리프',weight:950,color:'#000000',tracking:-30,leading:50},
  venue:{font:'없는글꼴',weight:460,color:'red',tracking:0,leading:300},
  extra:{font:'세리프',weight:400}
 });
 assert.deepEqual(cleaned,{
  name:{font:'마루부리',weight:700,color:'#aa11bb',tracking:12,leading:160},
  date:{font:'세리프',weight:900,color:'#000000',tracking:-10,leading:80},
  venue:{weight:500,tracking:0,leading:240}
 });
 assert.deepEqual(cleanCoverAreaStyle({font:'',weight:0,color:'invalid',tracking:'',leading:null}),{});
 assert.deepEqual(cleanCoverTextStyle({name:{},date:'bad',venue:null}),{});
});

test('coverTextStyle coexists with coverType in normalizeState',()=>{
 const s=normalizeState({
  groom:'신랑',bride:'신부',date:'2027-04-17',template:2,
  coverType:{2:{x:10,y:-8,size:115,font:'세리프'}},
  coverTextStyle:{name:{weight:300,color:'#ffffff'},date:{tracking:20}}
 });
 assert.deepEqual(s.coverType,{2:{x:10,y:-8,size:115,font:'세리프'}});
 assert.deepEqual(s.coverTextStyle,{name:{weight:300,color:'#ffffff'},date:{tracking:20}});
});

test('applyCoverTextStyle applies only configured area properties without touching translate/zoom',()=>{
 const mkNode=(tag='DIV')=>({tagName:tag,style:{}});
 const en=mkNode('DIV'),enSpan=mkNode('SPAN'),dateNode=mkNode('P'),venueNode=mkNode('P');
 const cover={
  querySelectorAll(sel){
   if(sel.includes('.en-names,.ss-names'))return [en];
   if(sel.includes('.en-names span'))return [enSpan];
   if(sel==='.date')return [dateNode];
   if(sel==='.venue,.hall')return [venueNode];
   if(sel==='.venue span')return [];
   return [];
  }
 };
 applyCoverTextStyle(cover,{});
 assert.deepEqual(en.style,{});
 assert.deepEqual(dateNode.style,{});
 applyCoverTextStyle(cover,{
  name:{font:'Pretendard',weight:600,color:'#123456',tracking:5,leading:135},
  date:{color:'#654321',tracking:0}
 });
 assert.equal(en.style.fontWeight,'600');
 assert.equal(en.style.color,'#123456');
 assert.equal(en.style.letterSpacing,'0.05em');
 assert.equal(en.style.lineHeight,'1.35');
 assert.equal(en.style.translate,undefined);
 assert.equal(en.style.zoom,undefined);
 assert.equal(enSpan.style.fontWeight,'600');
 assert.equal(enSpan.style.color,'#123456');
 assert.equal(dateNode.style.color,'#654321');
 assert.equal(dateNode.style.letterSpacing,'0em');
 assert.deepEqual(venueNode.style,{});
});

test('coverCustomName supports line breaks and falls back when empty',()=>{
 assert.equal(cleanCoverCustomName('민수\r\n그리고\r지영'),'민수\n그리고\n지영');
 assert.equal(cleanCoverCustomName('a'.repeat(120)).length,80);

 const custom=coverNameInfo({groom:'민수',bride:'지영',coverCustomName:'우리의 시작\n민수 · 지영'});
 assert.equal(custom.custom,true);
 assert.deepEqual(custom.lines,['우리의 시작','민수 · 지영']);

 const blank=coverNameInfo({groom:'민수',bride:'지영',groomEn:'Minsu',brideEn:'Jiyoung',coverCustomName:'   \n  '});
 assert.equal(blank.custom,false);
 assert.equal(blank.ko,'민수 · 지영');
 assert.deepEqual(blank.enPair,['Minsu','Jiyoung']);
});

test('coverOrder switches only cover order without affecting legacy brideFirst',()=>{
 assert.equal(cleanCoverOrder('groom'),'groom');
 assert.equal(cleanCoverOrder('bride'),'bride');
 assert.equal(cleanCoverOrder('other'),'');

 // Legacy card without coverOrder follows brideFirst
 assert.equal(coverIsBrideFirst({brideFirst:false,coverOrder:''}),false);
 assert.equal(coverIsBrideFirst({brideFirst:true,coverOrder:''}),true);

 // Explicit coverOrder overrides brideFirst only for cover
 const s1=normalizeState({groom:'현우',bride:'가영',groomEn:'Hyunwoo',brideEn:'Gayoung',brideFirst:false,coverOrder:'bride'});
 assert.equal(s1.brideFirst,false);
 assert.equal(coverIsBrideFirst(s1),true);
 assert.equal(coverNameInfo(s1).ko,'가영 · 현우');
 assert.deepEqual(coverNameInfo(s1).enPair,['Gayoung','Hyunwoo']);

 const s2=normalizeState({groom:'현우',bride:'가영',groomEn:'Hyunwoo',brideEn:'Gayoung',brideFirst:true,coverOrder:'groom'});
 assert.equal(s2.brideFirst,true);
 assert.equal(coverIsBrideFirst(s2),false);
 assert.equal(coverNameInfo(s2).ko,'현우 · 가영');
 assert.deepEqual(coverNameInfo(s2).enPair,['Hyunwoo','Gayoung']);
});

test('englishDateLabel and coverDateText handle English and template formats',()=>{
 assert.equal(englishDateLabel({date:'2027-04-17',time:'13:00'}),'Saturday, April 17, 2027 · 1:00 PM');
 assert.equal(englishDateLabel({date:'2027-04-17',time:'00:05'}),'Saturday, April 17, 2027 · 12:05 AM');
 assert.equal(englishDateLabel({date:'2027-04-17',time:''}),'Saturday, April 17, 2027');
 assert.equal(englishDateLabel({date:'2027-02-30',time:'13:00'}),'');

 const enState=normalizeState({date:'2027-04-17',time:'13:00',coverDateEn:true});
 assert.equal(coverDateText(enState,0,'ko'),'Saturday, April 17, 2027 · 1:00 PM');
 assert.equal(coverDateText(enState,10,'ko'),'Saturday, April 17, 2027 · 1:00 PM');
 assert.equal(coverDateText(enState,12,'ko'),'Saturday, April 17, 2027 · 1:00 PM');

 const koState=normalizeState({date:'2027-04-17',time:'13:00',coverDateEn:false});
 assert.equal(coverDateText(koState,0,'ko'),'2027. 04. 17 SAT 1PM');
 assert.equal(coverDateText(koState,10,'ko'),'2027년 4월 17일  ·  오후 1시');
 assert.equal(coverDateText(koState,12,'ko'),'2027년 4월 17일 토요일 오후 1시');
});

test('coverVenueInfo handles English venue option and two-line display',()=>{
 const def=coverVenueInfo(defaultState(),0);
 assert.equal(def.twoLine,false);
 assert.equal(def.text,'예식장 이름 층 · 홀 이름');

 const two=coverVenueInfo({...defaultState(),venue:'더채플',hall:'3층 커티지홀',coverVenueTwoLine:true},0);
 assert.equal(two.twoLine,true);
 assert.deepEqual(two.lines,['더채플','3층 커티지홀']);

 const enCustom=coverVenueInfo({...defaultState(),venue:'더채플',hall:'3층 홀',venueEn:'The Chapel',hallEn:'3F Cottage Hall',coverVenueEn:true,coverVenueTwoLine:true},12);
 assert.equal(enCustom.venue,'The Chapel');
 assert.equal(enCustom.hall,'3F Cottage Hall');
 assert.equal(enCustom.twoLine,true);
 assert.equal(enCustom.text,'The Chapel · 3F Cottage Hall');

 const enDefault=coverVenueInfo({...defaultState(),coverVenueEn:true},0);
 assert.equal(enDefault.venue,'Wedding Venue');
 assert.equal(enDefault.hall,'Floor · Hall');

 const enFallback=coverVenueInfo({...defaultState(),venue:'라움아트센터',hall:'',coverVenueEn:true},0);
 assert.equal(enFallback.venue,'라움아트센터');
});

test('opening customization sanitizes text length, colors, font size, speed, and duration',()=>{
 assert.equal(cleanOpeningText('가'.repeat(55)).length,40);
 assert.equal(cleanOpeningTone('accent'),'accent');
 assert.equal(cleanOpeningTone('#AbCdEf'),'#abcdef');
 assert.equal(cleanOpeningTone('not-a-color'),'#1c1a19');

 const s=normalizeState({
  accent:'#596c5d',
  openingTone:'accent',
  openingText:'두 사람의 새로운 시작에 초대합니다',
  openingTextColor:'#FFFDF7',
  openingFontSize:99,
  openingSpeed:3.5,
  openingDuration:0.2
 });
 const cfg=openingConfig(s);
 assert.equal(cfg.text,'두 사람의 새로운 시작에 초대합니다');
 assert.equal(cfg.bgColor,'#596c5d');
 assert.equal(cfg.textColor,'#fffdf7');
 assert.equal(cfg.fontSize,56);
 assert.equal(cfg.speed,2);
 assert.equal(cfg.duration,1.2);

 const low=normalizeState({openingFontSize:4,openingSpeed:0.1,openingDuration:99});
 assert.equal(low.openingFontSize,18);
 assert.equal(low.openingSpeed,0.5);
 assert.equal(low.openingDuration,6);
});

test('background gradient normalizes and sanitizes colors and direction',()=>{
 const on=normalizeState({bgGradient:true,bgGradientStart:'#FFF0F5',bgGradientEnd:'#E6EEF8',bgGradientDir:'135deg'});
 assert.equal(on.bgGradient,true);
 assert.equal(on.bgGradientStart,'#fff0f5');
 assert.equal(on.bgGradientEnd,'#e6eef8');
 assert.equal(on.bgGradientDir,'135deg');

 const bad=normalizeState({bgGradient:true,paper:'#fff8ec',bgGradientStart:'bad',bgGradientEnd:'bad',bgGradientDir:'45deg'});
 assert.equal(bad.bgGradientStart,'#fff8ec');
 assert.equal(bad.bgGradientEnd,'#f3e7dc');
 assert.equal(bad.bgGradientDir,'180deg');
});

test('isLowResolution checks 430x430 minimum recommendation cleanly',()=>{
 assert.equal(MIN_PHOTO_PX,430);
 assert.equal(isLowResolution(430,430),false);
 assert.equal(isLowResolution(1200,800),false);
 assert.equal(isLowResolution(429,800),true);
 assert.equal(isLowResolution(800,429),true);
 assert.equal(isLowResolution(200,200),true);
 assert.equal(isLowResolution(0,0),false);
 assert.equal(isLowResolution(NaN,500),false);
});
