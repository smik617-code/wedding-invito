import test from 'node:test';
import assert from 'node:assert/strict';

// Lightweight DOM stub so we can exercise invite.js, panels.js, extras.js, location.js in Node
class MockNode {
 constructor(tag){
  this.tagName=String(tag).toUpperCase();
  this.nodeType=1;
  this.style={setProperty(k,v){this[k]=v;}};
  this.dataset={};
  this.attrs={};
  this.children=[];
  this.childNodes=[];
  this.listeners={};
  this.className='';
  this.value='';
  this.innerHTML='';
  this.parentElement=null;
  this.isConnected=true;
  this.disabled=false;
  this.hidden=false;
  this.open=false;
  this.classList={
   _set:()=>new Set(String(this.className||'').split(/\s+/).filter(Boolean)),
   add:(...cs)=>{const s=this.classList._set();cs.filter(Boolean).forEach(c=>s.add(c));this.className=[...s].join(' ');},
   remove:(...cs)=>{const s=this.classList._set();cs.forEach(c=>s.delete(c));this.className=[...s].join(' ');},
   toggle:(c,f)=>{const s=this.classList._set();const on=f===undefined?!s.has(c):Boolean(f);on?s.add(c):s.delete(c);this.className=[...s].join(' ');return on;},
   contains:c=>this.classList._set().has(c),
  };
 }
 get textContent(){
  if(this._text!=null)return this._text;
  return this.childNodes.map(c=>c.nodeType===3?c.nodeValue:c.textContent).join('');
 }
 set textContent(v){
  this._text=String(v??'');
  this.children=[];
  this.childNodes=[{nodeType:3,nodeValue:this._text}];
 }
 setAttribute(k,v){
  const str=String(v);
  this.attrs[k]=str;
  if(k==='class')this.className=str;
  if(k==='disabled')this.disabled=true;
  if(k==='hidden')this.hidden=true;
  if(k==='open')this.open=true;
  if(k.startsWith('data-')){
   const dk=k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase());
   this.dataset[dk]=str;
  }
 }
 getAttribute(k){return Object.prototype.hasOwnProperty.call(this.attrs,k)?this.attrs[k]:null;}
 append(...kids){
  this._text=null;
  for(const k of kids.flat(Infinity)){
   if(k==null||k===false)continue;
   if(k instanceof MockNode){
    k.parentElement=this;
    this.children.push(k);
    this.childNodes.push(k);
   }else{
    this.childNodes.push({nodeType:3,nodeValue:String(k)});
   }
  }
 }
 prepend(...kids){
  this._text=null;
  const nodes=[];
  for(const k of kids.flat(Infinity)){
   if(k==null||k===false)continue;
   if(typeof k==='string'||typeof k==='number')nodes.push({nodeType:3,nodeValue:String(k)});
   else{k.parentElement=this;nodes.push(k);}
  }
  this.children=[...nodes.filter(n=>n.nodeType===1),...this.children];
  this.childNodes=[...nodes,...this.childNodes];
 }
 replaceChildren(...kids){
  this.children=[];
  this.childNodes=[];
  this._text=null;
  this.append(...kids);
 }
 remove(){
  if(this.parentElement){
   this.parentElement.children=this.parentElement.children.filter(c=>c!==this);
   this.parentElement.childNodes=this.parentElement.childNodes.filter(c=>c!==this);
   this.parentElement=null;
  }
  this.isConnected=false;
 }
 addEventListener(ev,fn){(this.listeners[ev]||=[]).push(fn);}
 removeEventListener(ev,fn){if(this.listeners[ev])this.listeners[ev]=this.listeners[ev].filter(f=>f!==fn);}
 dispatch(ev,eventObj={}){
  const e={preventDefault(){},stopPropagation(){},target:this,currentTarget:this,...eventObj};
  for(const fn of (this.listeners[ev]||[]))fn(e);
  if(ev==='click'&&typeof this.onclick==='function')this.onclick(e);
  if(ev==='input'&&typeof this.oninput==='function')this.oninput(e);
 }
 matchesSimple(part){
  part=part.trim();
  if(!part||part==='*')return true;
  if(part.startsWith(':scope>'))part=part.slice(7);
  if(part.startsWith('[')){
   const m=part.match(/^\[([a-z0-9_-]+)(?:=["']?([^"'\]]+)["']?)?\]$/i);
   if(!m)return false;
   const val=this.getAttribute(m[1]);
   return m[2]!==undefined?val===m[2]:val!==null;
  }
  const notMatch=part.match(/:not\(\.([^)]+)\)/);
  if(notMatch){
   if(this.classList.contains(notMatch[1]))return false;
   part=part.replace(notMatch[0],'');
  }
  const tokens=part.split(/(?=[.#])/).filter(Boolean);
  for(const t of tokens){
   if(t.startsWith('.')){if(!this.classList.contains(t.slice(1)))return false;}
   else if(t.startsWith('#')){if(this.attrs.id!==t.slice(1))return false;}
   else{if(this.tagName!==t.toUpperCase())return false;}
  }
  return true;
 }
 matchesSelector(sel){
  return sel.split(',').some(branch=>{
   const parts=branch.trim().split(/\s+/).filter(Boolean);
   if(!parts.length)return false;
   if(!this.matchesSimple(parts[parts.length-1]))return false;
   if(parts.length===1)return true;
   let cur=this.parentElement;
   for(let i=parts.length-2;i>=0;i--){
    let found=false;
    while(cur){
     if(cur.matchesSimple(parts[i])){found=true;cur=cur.parentElement;break;}
     cur=cur.parentElement;
    }
    if(!found)return false;
   }
   return true;
  });
 }
 querySelectorAll(sel){
  const out=[];
  const direct=sel.startsWith(':scope>');
  const walk=(node,depth)=>{
   for(const c of node.children){
    if(!direct||depth===0){
     if(c.matchesSelector(sel))out.push(c);
    }
    if(!direct)walk(c,depth+1);
   }
  };
  walk(this,0);
  return out;
 }
 querySelector(sel){return this.querySelectorAll(sel)[0]||null;}
 closest(sel){let cur=this;while(cur){if(cur.matchesSelector(sel))return cur;cur=cur.parentElement;}return null;}
 getContext(){
  return {
   fillStyle:'',strokeStyle:'',font:'',textAlign:'',shadowColor:'',shadowBlur:0,
   fillRect(){},strokeRect(){},fillText(){},measureText:()=>({width:10}),setTransform(){},
   clearRect(){},beginPath(){},arc(){},fill(){},save(){},restore(){},translate(){},rotate(){},
   ellipse(){},createRadialGradient:()=>({addColorStop(){}})
  };
 }
 toDataURL(){return 'data:image/png;base64,AAAA';}
}

function installMockDom(){
 globalThis.location={search:'',href:'https://invito.test/',origin:'https://invito.test',host:'invito.test',pathname:'/'};
 globalThis.matchMedia=()=>({matches:false});
 globalThis.requestAnimationFrame=()=>0;
 globalThis.CSS={escape:s=>String(s)};
 globalThis.localStorage={_m:new Map(),getItem(k){return this._m.get(k)??null;},setItem(k,v){this._m.set(k,String(v));}};
 globalThis.sessionStorage={_m:new Map(),getItem(k){return this._m.get(k)??null;},setItem(k,v){this._m.set(k,String(v));}};
 globalThis.indexedDB={open:()=>({})};
 globalThis.document={
  createElement:t=>new MockNode(t),
  body:new MockNode('body'),
  querySelector:()=>null,
  querySelectorAll:()=>[],
 };
}

installMockDom();

const {normalizeState,defaultState,sections,templates,order}=await import('../public/model.js');
const {invitation}=await import('../public/invite.js');
const {panel}=await import('../public/panels.js');
const {intro,mountExtras,summary,csv}=await import('../public/extras.js');
const {playMusic}=await import('../public/music.js');
const {handleApi,guestView}=await import('../src/api.js');

const noopAct=stateRef=>({
 state:()=>stateRef.cur,
 patch(obj){stateRef.cur={...stateRef.cur,...obj};},
 edit(){},copy(){},lightbox(){},save(){},guest(){},snap(){},responses(){},toast(){},
 toggle(){},pin(){},reorder(list){stateRef.cur={...stateRef.cur,order:list};},
 preview(){},previewOpening(){},replayOpening(){},play(){},stop(){},
 shareUrl:()=>'https://invito.test/?card=abc123',shareId:()=>'abc123',shareSlug:()=>'',
 addSticker(){},readDog(){}
});

test('legacy saved JSON without any new fields normalizes cleanly and renders identically across all 13 templates',()=>{
 const legacyRaw={
  groom:'김민수',bride:'이지영',groomEn:'Minsu',brideEn:'Jiyoung',
  date:'2027-04-17',time:'13:00',venue:'더채플',hall:'3층 홀',address:'서울 강남구',
  order:['cover','invitation','parents','day','gallery','location','account','guests','guestbook','ending'],
  hidden:['film','snaps','childhood'],
  gallery:['data:image/jpeg;base64,/9j/4AAQSkZJRg=='],
  accounts:[{title:'신랑측',body:'김민수 국민은행 123-456-789'}],
  directions:[{title:'지하철',body:'2호선 역삼역'}],
  infoItems:[{title:'주차',body:'2시간 무료'}],
  guestbook:true,rsvp:true
 };
 const s=normalizeState(legacyRaw);
 // Legacy defaults stay unchanged
 assert.equal(s.bgGradient,false);
 assert.equal(s.coverCustomName,'');
 assert.equal(s.coverOrder,'');
 assert.equal(s.coverDateEn,false);
 assert.equal(s.coverVenueEn,false);
 assert.equal(s.coverVenueTwoLine,false);
 assert.deepEqual(s.coverTextStyle,{});
 assert.equal(s.invitationStyle,'기본');
 assert.equal(s.invitationAlign,'가운데');
 assert.equal(s.parentsLayout,'기본');
 assert.deepEqual(s.nameColors,{});
 assert.equal(s.multiDay,false);
 assert.equal(s.hideTime,false);
 assert.equal(s.calendarStyle,'기본형');
 assert.equal(s.calendarLang,'');
 assert.equal(s.galleryLayout,'모아보기');
 assert.equal(s.galleryLightbox,true);
 assert.equal(s.galleryProtect,false);
 assert.equal(s.rsvpSheet,false);
 assert.equal(s.rsvpDeadline,'');
 assert.equal(s.guestbookStyle,'기본');
 assert.equal(s.musicAutoplay,false);
 assert.equal(s.shareSlug,'');
 assert.equal(s.shareRatio,'기본');
 assert.ok(s.hidden.includes('quiz'),'legacy cards hide quiz');
 assert.ok(s.hidden.includes('interview'),'legacy cards hide new optional sections');

 // Render every template in both editor and publicView without error
 for(let tpl=0;tpl<templates.length;tpl++){
  const st={...s,template:tpl};
  const act=noopAct({cur:st});
  for(const pub of [false,true]){
   const root=invitation(st,act,pub,true);
   assert.ok(root.classList.contains('tpl'+tpl));
   assert.equal(root.classList.contains('has-bg-gradient'),false);
   assert.equal(root.querySelector('.block.quiz'),null,'quiz must not render on legacy card');
   assert.ok(root.querySelector('.cover'),'cover renders');
   assert.ok(root.querySelector('.block.day .calendar'),'calendar renders');
   assert.equal(root.querySelector('.calendar-compact'),null,'legacy calendar stays full month');
  }
 }
});

test('malformed / wrong-type JSON never crashes normalizeState, invitation, panels, or extras',()=>{
 // Null and non-object inputs
 for(const badRoot of [null,undefined,'str',123,[1,2,3]]){
  const norm=normalizeState(badRoot);
  assert.equal(norm.groom,'신랑');
  assert.ok(Array.isArray(norm.order)&&norm.order.length>=order.length);
  assert.ok(Array.isArray(norm.hidden));
 }

 const malformed={
  groom:123,bride:null,groomEn:{},brideEn:[],
  subtitle:456,date:20270417,time:null,
  venue:789,hall:null,venueEn:12,hallEn:{},
  address:999,venuePhone:1012345678,mapEmbed:'yes',
  template:'invalid',palette:'x',accent:123,paper:null,
  font:123,bodyFont:{},align:42,size:'huge',bodySize:null,
  weight:123,mood:null,sticker:'♡',stickerX:'bad',stickerY:null,stickerSize:{},
  music:123,spacing:{},texture:null,lang:99,
  order:[123,null,'cover','cover','unknown'],
  hidden:{a:1},
  pinned:'cover',
  sectionColors:['bad'],
  sectionType:'bad',
  coverType:null,
  coverTextStyle:['bad'],
  coverCustomName:12345,
  coverOrder:99,
  openingTone:123,openingText:{},openingTextColor:999,
  openingFontSize:'big',openingSpeed:'fast',openingDuration:null,
  bgGradient:1,bgGradientStart:123,bgGradientEnd:null,bgGradientDir:99,
  photoFit:'bad',infoStyle:[],
  invitationStyle:1,invitationAlign:2,parentsLayout:3,nameColors:'red',
  multiDay:1,extraDays:{a:1},hideTime:'no',
  mapOffsetX:'x',mapOffsetY:{},calendarStyle:null,calendarLang:123,
  gallery:{0:'x'},galleryLayout:5,galleryLightbox:null,galleryProtect:1,galleryFit:'bad',
  accounts:{a:1},directions:'bad',infoItems:{bad:1},questions:123,
  interview:'bad',timeline:{a:1},stickers:['bad',null,123],noticeItems:'bad',
  quiz:{a:1},quizResults:'bad',
  rsvpDeadline:20270410,rsvpQuestions:'bad',rsvpOrder:'bad',
  guestbookStyle:123,guestbookPassword:9999,
  shareSlug:123,shareRatio:null,sharePosX:'x',sharePosY:{},shareRendered:123,
  tel0:1012345678,tel1:{},gParent0:123,bParent0:null,
  greeting:12345,ending:null,thanks:999,
  coverTitle:123,dayTitle:{},quizTitle:null,
  coverPhoto:123,audio:456,filmUrl:789,
 };

 const s=normalizeState(malformed);
 assert.equal(typeof s.date,'string');
 assert.equal(typeof s.groom,'string');
 assert.ok(Array.isArray(s.gallery));
 assert.ok(Array.isArray(s.accounts));
 assert.ok(Array.isArray(s.directions));
 assert.ok(Array.isArray(s.infoItems));
 assert.ok(Array.isArray(s.questions));
 assert.ok(Array.isArray(s.interview));
 assert.ok(Array.isArray(s.timeline));
 assert.ok(Array.isArray(s.stickers));
 assert.equal(s.order.filter(k=>k==='cover').length,1,'duplicates removed from order');
 assert.ok(!s.order.includes('unknown'),'unknown keys removed from order');
 assert.equal(s.guestbookPassword,'');

 const act=noopAct({cur:s});
 // Render invitation in both modes
 const edRoot=invitation(s,act,false,true);
 const pubRoot=invitation(s,act,true,true);
 assert.ok(edRoot.querySelector('.cover'));
 assert.ok(pubRoot.querySelector('.cover'));

 // Also test calling invitation directly with unnormalized raw malformed object
 const directRoot=invitation(malformed,act,true,false);
 assert.ok(directRoot);

 // Render EVERY editor panel without throwing
 for(const [id] of sections){
  const p=panel(id,s,act);
  assert.ok(p,'panel '+id+' rendered');
 }

 // Extras summary & csv with malformed items
 assert.equal(summary([]).total,0);
 assert.ok(csv([]).startsWith('\uFEFF'));

 // guestView never exposes non-string guestbookPassword
 const gv=guestView({groom:'신랑',bride:'신부',date:'2027-04-17',guestbookPassword:12345});
 assert.equal('guestbookPassword' in gv,false);
 assert.equal('guestbookHasAdmin' in gv,false);
});

test('end-to-end DOM check: Bundles 1, 2, 3, and 4 features render and interact cleanly',()=>{
 const st=normalizeState({
  groom:'민수',bride:'지영',groomEn:'Minsu',brideEn:'Jiyoung',
  date:'2027-04-17',time:'13:00',venue:'더채플',hall:'3층 홀',venueEn:'The Chapel',hallEn:'3F Hall',
  address:'서울 강남구',
  // Bundle 1
  coverCustomName:'민수 그리고\n지영의 날',
  coverOrder:'bride',
  coverDateEn:true,
  coverVenueEn:true,
  coverVenueTwoLine:true,
  coverTextStyle:{name:{font:'마루부리',weight:700,color:'#112233',tracking:8,leading:145},date:{color:'#445566'},venue:{weight:300}},
  bgGradient:true,bgGradientStart:'#fffdf7',bgGradientEnd:'#f7e7e8',bgGradientDir:'135deg',
  openingType:'커튼',openingText:'우리의 봄날에 초대해요',openingTextColor:'#ffffff',openingFontSize:40,openingSpeed:1.5,openingDuration:2.4,
  // Bundle 2
  invitationStyle:'카드형',invitationAlign:'왼쪽',
  parentsLayout:'세로형',
  nameColors:{groom:'#112233',bride:'#882244',groomParents:'#334455',brideParents:'#554433'},
  greeting:'민수와 지영의 결혼식에 초대합니다.',
  multiDay:true,extraDays:[{label:'피로연',date:'2027-04-18',time:'18:00',venue:'연회장',hall:'2층'}],
  hideTime:true,mapOffsetX:10,mapOffsetY:-8,
  directions:[{title:'셔틀버스',body:'동탄역에서 운행합니다.'}],
  calendarStyle:'간략형',calendarLang:'en',
  gallery:['data:image/jpeg;base64,/9j/4AAQSkZJRg==','data:image/jpeg;base64,/9j/2wBDAAEBAQ=='],
  galleryLayout:'아치형',galleryLightbox:false,galleryProtect:true,
  galleryFit:{0:{z:140,x:30,y:20}},
  // Bundle 3
  rsvp:true,rsvpDeadline:'2020-01-01',
  guestbook:true,guestbookStyle:'슬라이드',
  // Bundle 4
  order:['cover','parents','invitation','day','gallery','location','guests','guestbook','quiz','ending'],
  hidden:[],
  quiz:[
   {question:'처음 만난 계절은?',options:['봄','여름','가을'],answer:0,explanation:'벚꽃 필 때!'},
   {question:'좋아하는 여행지는?',options:['제주','부산'],answer:1,explanation:'바다가 좋아요'}
  ],
  quizResults:{high:'최고의 하객!',mid:'잘 아시네요!',low:'오늘 더 알아가요!'}
 });

 const act=noopAct({cur:st});
 const root=invitation(st,act,true,false);

 // Bundle 1 DOM checks
 assert.ok(root.classList.contains('has-bg-gradient'));
 assert.equal(root.style['--bg-grad-start'],'#fffdf7');
 assert.equal(root.style['--bg-grad-end'],'#f7e7e8');
 assert.equal(root.querySelectorAll('.cover-name-line').length,2);
 assert.equal(root.querySelector('.cover .date').textContent,'Saturday, April 17, 2027');
 assert.equal(root.querySelector('.cover .venue-name').textContent,'The Chapel');
 assert.equal(root.querySelector('.cover .venue-hall').textContent,'3F Hall');
 assert.equal(root.querySelector('.cover .cover-custom-name').style.fontWeight,'700');
 assert.equal(root.querySelector('.cover .date').style.color,'#445566');

 // Bundle 2 DOM checks
 const invSec=root.querySelector('.block.invitation');
 assert.ok(invSec.classList.contains('inv-style-card'));
 assert.ok(invSec.classList.contains('inv-align-left'));
 assert.ok(invSec.querySelector('.inv-card'));
 assert.equal(invSec.querySelectorAll('.inv-name').length,2);
 const parSec=root.querySelector('.block.parents');
 assert.ok(parSec.classList.contains('parents-vertical'));
 assert.ok(parSec.classList.contains('before-inv'));
 assert.ok(root.querySelector('.calendar.calendar-compact.cal-en'));
 assert.ok(root.querySelector('.extra-days .extra-day-item'));
 const locMap=root.querySelector('.loc-map.loc-map-adjusted');
 assert.ok(locMap);
 assert.equal(locMap.style['--map-ox'],'10');
 assert.equal(locMap.style['--map-oy'],'-8');
 assert.ok(root.querySelector('.loc-map.is-locked .loc-lock'));
 assert.equal(root.querySelectorAll('.loc-apps .loc-app').length,3);
 assert.ok(root.querySelector('.loc-acc'));
 const gal=root.querySelector('.gallery-grid.arch.gallery-protected');
 assert.ok(gal);
 assert.equal(gal.querySelectorAll('.gal-tile').length,2,'lightbox OFF renders non-button tiles');
 assert.equal(gal.querySelectorAll('button').length,0);
 assert.equal(gal.querySelector('img').style.objectPosition,'30% 20%');

 // Bundle 3 DOM checks
 assert.ok(root.querySelector('.rsvp-closed-btn'),'past deadline disables RSVP button in publicView');
 assert.ok(root.querySelector('.gb-slide-wrap .gb-slide'),'slide guestbook template renders with wrap');

 // Bundle 4 interactive quiz play-through in DOM
 const quizWrap=root.querySelector('[data-quiz]');
 assert.ok(quizWrap);
 assert.equal(quizWrap.querySelector('.quiz-show-title').textContent,'하객 참여 미니 이벤트');
 quizWrap.querySelector('.quiz-show-go').dispatch('click');
 const quizStage=root.querySelector('.quiz-show-stage');
 assert.equal(quizStage.querySelector('.quiz-q').textContent,'처음 만난 계절은?');
 // Pick correct option A (index 0)
 quizStage.querySelectorAll('.quiz-opt')[0].dispatch('click');
 assert.ok(quizStage.querySelector('.quiz-feedback.ok'));
 // Click next question
 quizStage.querySelector('.quiz-next').dispatch('click');
 assert.equal(quizStage.querySelector('.quiz-q').textContent,'좋아하는 여행지는?');
 // Pick correct option B (index 1)
 quizStage.querySelectorAll('.quiz-opt')[1].dispatch('click');
 assert.ok(quizStage.querySelector('.quiz-feedback.ok'));
 // Click see results
 quizStage.querySelector('.quiz-next').dispatch('click');
 assert.equal(quizStage.querySelector('.quiz-score b').textContent,'2');
 assert.equal(quizStage.querySelector('.quiz-res-msg').textContent,'최고의 하객!');
 assert.equal(quizStage.querySelectorAll('.quiz-review li.ok').length,2);
 // Click retry resets back to Q1
 quizStage.querySelector('.quiz-retry').dispatch('click');
 assert.equal(quizStage.querySelector('.quiz-q').textContent,'처음 만난 계절은?');
});

test('intro overlay applies custom text, colors, font size, speed, and duration',async()=>{
 const layer=new MockNode('div');
 const st=normalizeState({
  openingType:'라인',
  openingText:'함께하는 첫 페이지',
  openingTone:'#223344',
  openingTextColor:'#fefefe',
  openingFontSize:44,
  openingSpeed:1.6,
  openingDuration:1.5
 });
 const p=intro(layer,st,'라인',st.openingTone);
 const ov=layer.querySelector('.overlay.intro');
 assert.ok(ov);
 assert.equal(ov.querySelector('.intro-custom').textContent,'함께하는 첫 페이지');
 assert.equal(ov.style['--tone'],'#223344');
 assert.equal(ov.style['--tone-fg'],'#fefefe');
 assert.equal(ov.style['--intro-size'],'44px');
 assert.equal(ov.style['--intro-speed'],'1.6');
 assert.equal(ov.style['--intro-dur'],'1.5s');
 // Click to close immediately (with reduced motion disabled, close resolves after timer; clean up via mountExtras)
 globalThis.matchMedia=()=>({matches:true});
 ov.onclick();
 await p;
 globalThis.matchMedia=()=>({matches:false});
});

test('playMusic rejects cleanly when custom music is selected without audio data',async()=>{
 await assert.rejects(
  ()=>playMusic({music:'내 음악',audio:''}),
  /no-audio/
 );
});

test('D1 backward compatibility: pre-existing legacy card row with no card_slugs row works cleanly on GET/PUT/responses',async()=>{
 // Simulate a legacy DB that already has a card row without any new fields and no card_slugs entries
 const cards=new Map([
  ['legacyCardId123',{
   id:'legacyCardId123',
   owner:'legacyOwnerSecret',
   version:3,
   content:JSON.stringify({
    groom:'김철수',bride:'박영희',date:'2027-05-20',
    rsvp:true,guestbook:true,order:['cover','guests','guestbook'],hidden:[]
   })
  }]
 ]);
 const replies=[
  {id:10,card:'legacyCardId123',kind:'book',name:'옛친구',message:'미리 축하해!',guests:0,created:1700000000}
 ];
 const db={
  prepare(sql){
   const q=sql.trim().replace(/\s+/g,' ');
   const mk=(params=[])=>({
    bind(...a){return mk(a);},
    async first(){
     if(q==='SELECT * FROM cards WHERE id=?')return cards.get(params[0])??null;
     if(q==='SELECT slug FROM card_slugs WHERE card_id=?')return null;
     return null;
    },
    async all(){
     if(q.startsWith('SELECT id,kind,name,message,guests,created FROM replies'))return {results:replies.filter(r=>r.card===params[0])};
     return {results:[]};
    },
    async run(){
     if(q.startsWith('UPDATE cards')){
      const row=cards.get(params[1]);
      if(!row||row.version!==params[2])return {meta:{changes:0}};
      row.content=params[0];row.version+=1;
      return {meta:{changes:1}};
     }
     if(q.startsWith('INSERT INTO replies')){
      replies.push({id:11,card:params[0],kind:params[1],name:params[2],message:params[3],guests:params[4],created:params[5]});
      return {meta:{changes:1}};
     }
     return {meta:{changes:0}};
    }
   });
   return mk();
  },
  async batch(stmts){return stmts.map(()=>({results:[],meta:{changes:0}}));}
 };
 const env={DB:db};
 const req=(path,method='GET',body,headers={})=>handleApi(new Request('https://invito.test'+path,{
  method,
  headers:{...(body?{'Content-Type':'application/json'}:{}),...headers},
  body:body?JSON.stringify(body):undefined
 }),env);

 // Legacy card GET succeeds and has no admin password flag
 const getRes=await req('/api/cards/legacyCardId123');
 assert.equal(getRes.status,200);
 const getBody=await getRes.json();
 assert.equal(getBody.data.groom,'김철수');
 assert.equal(getBody.data.guestbookHasAdmin,undefined);

 // Legacy guestbook GET returns existing reply
 const gbRes=await req('/api/cards/legacyCardId123/responses');
 assert.equal(gbRes.status,200);
 assert.equal((await gbRes.json()).items.length,1);

 // Legacy RSVP POST succeeds (no rsvpDeadline set)
 const rsvpRes=await req('/api/cards/legacyCardId123/responses','POST',{kind:'rsvp',name:'이친구',message:'참석합니다 · 신랑측 · 식사 O · ',guests:2});
 assert.equal(rsvpRes.status,201);

 // Non-owner DELETE fails with 403 since legacy card has no guestbookPassword
 const delRes=await req('/api/cards/legacyCardId123/responses/10','DELETE',{password:'anything'});
 assert.equal(delRes.status,403);

 // Legacy PUT without shareSlug succeeds
 const putRes=await req('/api/cards/legacyCardId123','PUT',{
  version:3,
  data:{groom:'김철수',bride:'박영희',date:'2027-05-20',rsvp:true,guestbook:true}
 },{Authorization:'Bearer legacyOwnerSecret'});
 assert.equal(putRes.status,200);
 assert.equal((await putRes.json()).slug,'');
});

test('location card locks the map, and notices keep separate text sizes',async()=>{
 const {applyInfoStyle}=await import('../public/typography.js');
 const {locationTransportItems}=await import('../public/location.js');
 const st=normalizeState({
  groom:'민수',bride:'지영',date:'2027-04-17',venue:'아르떼벨라',hall:'b1 단독홀',
  address:'경기 화성시 동탄영천로 150',locationNoTitle:false,
  directions:[],
  infoItems:[{title:'주차 안내',body:'3시간 무료'},{title:'식사 안내',body:'연회장'}],
  infoStyle:{size:95,labelSize:120,titleSize:80,bodySize:140},
  order:['cover','location','info'],hidden:[]
 });
 assert.deepEqual(locationTransportItems(st).map(x=>x.title),['주차 안내']);
 const root=invitation(st,noopAct({cur:st}),true,false);
 assert.equal(root.querySelector('.loc-title').textContent,'예식 장소 안내');
 assert.equal(root.querySelector('.loc-venue').textContent,'아르떼벨라 b1 단독홀');
 assert.ok(root.querySelector('.loc-copy'));
 assert.ok(root.querySelector('.loc-map.is-locked'));
 assert.equal(root.querySelector('.loc-lock').textContent,'지도를 눌러 움직일 수 있어요');
 assert.deepEqual([...root.querySelectorAll('.loc-app span')].map(n=>n.textContent),['네이버지도','T MAP','카카오내비']);
 assert.equal(root.querySelector('.loc-acc summary span').textContent,'주차 안내');
 const info=root.querySelector('.block.info');
 applyInfoStyle(info,st.infoStyle);
 assert.equal(info.querySelector('h2').style.fontSize,'1.2em');
 assert.equal(info.querySelector('.note b').style.fontSize,'0.8em');
 assert.equal(info.querySelector('.note p').style.fontSize,'1.4em');
 const legacy=normalizeState({groom:'민수',bride:'지영',date:'2027-04-17',infoItems:[{title:'식사',body:'안내'}],infoStyle:{size:95},order:['info'],hidden:[]});
 const legacyRoot=invitation(legacy,noopAct({cur:legacy}),true,false);
 const legacyInfo=legacyRoot.querySelector('.block.info');
 applyInfoStyle(legacyInfo,legacy.infoStyle);
 assert.equal(legacyInfo.querySelector('h2').style.fontSize,'0.95em');
 assert.equal(legacyInfo.querySelector('.note').style.fontSize,'0.95em');
});
