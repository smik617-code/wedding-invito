import test from 'node:test';
import assert from 'node:assert/strict';
import {
 defaultState,
 normalizeState,
 RSVP_BUILTIN_ITEMS,
 RSVP_QUESTIONS_MAX,
 GUESTBOOK_STYLES,
 SHARE_RATIOS,
 cleanDateYmd,
 isRsvpDeadlinePassed,
 cleanRsvpQuestions,
 cleanRsvpOrder,
 formatRsvpMessage,
 parseRsvpMessage,
 validateSlug,
 cleanSlug,
 shareCoverDimensions,
 isSupportedAudioFile,
 normalizeAudioDataUrl,
 AUDIO_MAX_BYTES
} from '../public/model.js';
import {parseRsvp,summary,csv} from '../public/extras.js';
import {handleApi,guestView} from '../src/api.js';
import {handleCover} from '../src/cover.js';
import {handlePage} from '../src/page.js';
import worker from '../src/worker.js';

// Minimal in-memory fake D1 supporting all SQL statements used by src/*.js
function createFakeD1(){
 const cards=new Map();       // id -> { id, owner, version, content }
 const slugs=new Map();       // slug -> card_id
 const replies=[];            // { id, card, kind, name, message, guests, created }
 const media=new Map();       // id -> { id, mime, data, size, created_at }
 const mediaParts=new Map();  // media_id -> [{ idx, data }]
 let replySeq=1;

 function exec(sql,params=[]){
  const q=sql.trim().replace(/\s+/g,' ');
  if(q.startsWith('CREATE TABLE')||q.startsWith('CREATE INDEX'))return {results:[],meta:{changes:0}};
  if(q==='SELECT * FROM cards WHERE id=?'){
   const row=cards.get(params[0]);
   return {results:row?[{...row}]:[],meta:{changes:0}};
  }
  if(q==='SELECT c.* FROM cards c JOIN card_slugs s ON c.id = s.card_id WHERE s.slug=?'){
   const cid=slugs.get(params[0]);
   const row=cid?cards.get(cid):null;
   return {results:row?[{...row}]:[],meta:{changes:0}};
  }
  if(q==='SELECT card_id FROM card_slugs WHERE slug=?'){
   const cid=slugs.get(params[0]);
   return {results:cid?[{card_id:cid}]:[],meta:{changes:0}};
  }
  if(q==='SELECT slug FROM card_slugs WHERE card_id=?'){
   for(const [k,v] of slugs.entries())if(v===params[0])return {results:[{slug:k}],meta:{changes:0}};
   return {results:[],meta:{changes:0}};
  }
  if(q==='INSERT INTO cards VALUES(?,?,1,?)'){
   cards.set(params[0],{id:params[0],owner:params[1],version:1,content:params[2]});
   return {results:[],meta:{changes:1}};
  }
  if(q==='UPDATE cards SET content=?, version=version+1 WHERE id=? AND version=?'){
   const row=cards.get(params[1]);
   if(!row||row.version!==params[2])return {results:[],meta:{changes:0}};
   row.content=params[0];row.version+=1;
   return {results:[],meta:{changes:1}};
  }
  if(q==='DELETE FROM card_slugs WHERE card_id=?'){
   let changes=0;
   for(const [k,v] of [...slugs.entries()])if(v===params[0]){slugs.delete(k);changes++}
   return {results:[],meta:{changes}};
  }
  if(q==='INSERT INTO card_slugs(slug,card_id) VALUES(?,?)'){
   if(slugs.has(params[0]))throw new Error('UNIQUE constraint failed: card_slugs.slug');
   slugs.set(params[0],params[1]);
   return {results:[],meta:{changes:1}};
  }
  if(q.startsWith('SELECT id,kind,name,message,guests,created FROM replies WHERE card=?')){
   const onlyBook=q.includes("AND kind='book'");
   const list=replies.filter(r=>r.card===params[0]&&(!onlyBook||r.kind==='book')).sort((a,b)=>b.id-a.id).slice(0,500).map(r=>({...r}));
   return {results:list,meta:{changes:0}};
  }
  if(q==='INSERT INTO replies(card,kind,name,message,guests,created) VALUES(?,?,?,?,?,?)'){
   replies.push({id:replySeq++,card:params[0],kind:params[1],name:params[2],message:params[3],guests:params[4],created:params[5]});
   return {results:[],meta:{changes:1}};
  }
  if(q==='DELETE FROM replies WHERE id=? AND card=?'){
   const idx=replies.findIndex(r=>r.id===params[0]&&r.card===params[1]);
   if(idx<0)return {results:[],meta:{changes:0}};
   replies.splice(idx,1);
   return {results:[],meta:{changes:1}};
  }
  if(q==="DELETE FROM replies WHERE id=? AND card=? AND kind='book'"){
   const idx=replies.findIndex(r=>r.id===params[0]&&r.card===params[1]&&r.kind==='book');
   if(idx<0)return {results:[],meta:{changes:0}};
   replies.splice(idx,1);
   return {results:[],meta:{changes:1}};
  }
  if(q==='SELECT 1 FROM media WHERE id=?'){
   return {results:media.has(params[0])?[{'1':1}]:[],meta:{changes:0}};
  }
  if(q==='SELECT mime, data, size FROM media WHERE id=?'){
   const row=media.get(params[0]);
   return {results:row?[{mime:row.mime,data:row.data,size:row.size}]:[],meta:{changes:0}};
  }
  if(q==='SELECT data FROM media_parts WHERE media_id=? ORDER BY idx'){
   const parts=(mediaParts.get(params[0])||[]).slice().sort((a,b)=>a.idx-b.idx);
   return {results:parts.map(p=>({data:p.data})),meta:{changes:0}};
  }
  if(q==='INSERT OR IGNORE INTO media(id,mime,data,size,created_at) VALUES(?,?,?,?,?)'){
   if(!media.has(params[0]))media.set(params[0],{id:params[0],mime:params[1],data:params[2],size:params[3],created_at:params[4]});
   return {results:[],meta:{changes:1}};
  }
  if(q==='DELETE FROM media_parts WHERE media_id=?'){
   mediaParts.delete(params[0]);
   return {results:[],meta:{changes:1}};
  }
  if(q==='INSERT INTO media_parts(media_id,idx,data) VALUES(?,?,?)'){
   const arr=mediaParts.get(params[0])||[];arr.push({idx:params[1],data:params[2]});mediaParts.set(params[0],arr);
   return {results:[],meta:{changes:1}};
  }
  throw new Error('Unhandled SQL in fake D1: '+q);
 }

 const stmt=(sql,params=[])=>({
  bind(...args){return stmt(sql,args)},
  async first(){const r=exec(sql,params);return r.results[0]??null},
  async all(){return exec(sql,params)},
  async run(){return exec(sql,params)},
  _exec(){return exec(sql,params)}
 });

 return {
  prepare(sql){return stmt(sql)},
  async batch(stmts){return stmts.map(s=>s._exec())}
 };
}

test('legacy cards without bundle 3 fields normalize cleanly with defaults',()=>{
 const s=normalizeState({groom:'김민수',bride:'이지영',date:'2027-04-17'});
 assert.equal(s.rsvp,true);
 assert.equal(s.rsvpSheet,false);
 assert.equal(s.rsvpMeal,true);
 assert.equal(s.rsvpBus,false);
 assert.equal(s.rsvpDeadline,'');
 assert.equal(s.rsvpCompanionName,false);
 assert.equal(s.rsvpCompanionCount,false);
 assert.equal(s.rsvpMealSplit,false);
 assert.equal(s.rsvpShuttle,false);
 assert.equal(s.rsvpReception,false);
 assert.equal(s.rsvpAfterparty,false);
 assert.deepEqual(s.rsvpQuestions,[]);
 assert.deepEqual(s.rsvpOrder,RSVP_BUILTIN_ITEMS);
 assert.equal(s.guestbookStyle,'기본');
 assert.equal(s.guestbookPassword,'');
 assert.equal(s.guestbookHasAdmin,false);
 assert.equal(s.musicAutoplay,false);
 assert.equal(s.audioName,'');
 assert.equal(s.shareSlug,'');
 assert.equal(s.shareRatio,'기본');
 assert.equal(s.sharePosX,50);
 assert.equal(s.sharePosY,50);
 assert.equal(s.shareRendered,'');
 assert.deepEqual(defaultState().rsvpOrder,RSVP_BUILTIN_ITEMS);
});

test('RSVP deadline check (KST) is inclusive on deadline day and closed after',()=>{
 assert.equal(cleanDateYmd('2027-04-10'),'2027-04-10');
 assert.equal(cleanDateYmd('2027-02-30'),'');
 assert.equal(cleanDateYmd('not-a-date'),'');
 assert.equal(isRsvpDeadlinePassed('','2027-04-15'),false);
 assert.equal(isRsvpDeadlinePassed('2027-04-10','2027-04-09'),false);
 assert.equal(isRsvpDeadlinePassed('2027-04-10','2027-04-10'),false);
 assert.equal(isRsvpDeadlinePassed('2027-04-10','2027-04-11'),true);
});

test('RSVP custom questions and drag order sanitize cleanly',()=>{
 const rawQs=Array.from({length:12},(_,i)=>({
  id:i===0?'q_food':i===1?'bad id':'q_'+i,
  label:'질문 '+i+' '.repeat(10),
  type:i%2===0?'choice':'text',
  options:['한식','양식','한식','','채식'],
  required:i===0
 }));
 const cleaned=cleanRsvpQuestions(rawQs);
 assert.equal(cleaned.length,RSVP_QUESTIONS_MAX);
 assert.equal(cleaned[0].id,'q_food');
 assert.equal(cleaned[0].type,'choice');
 assert.deepEqual(cleaned[0].options,['한식','양식','채식']);
 assert.equal(cleaned[0].required,true);
 assert.match(cleaned[1].id,/^q_\d+$/);

 const ord=cleanRsvpOrder(['meal','q_food','attend','unknown','meal'],cleaned.slice(0,2));
 assert.equal(ord[0],'meal');
 assert.equal(ord[1],'q_food');
 assert.equal(ord[2],'attend');
 assert.ok(!ord.includes('unknown'));
 assert.equal(ord.length,RSVP_BUILTIN_ITEMS.length+2);
});

test('RSVP message format stays 100% backward compatible with legacy parser, summary, and CSV',()=>{
 // Legacy 4-part message matches byte-for-byte
 const legacy=formatRsvpMessage({attend:'참석합니다',side:'신랑측',meal:'식사 O',bus:'버스 O'});
 assert.equal(legacy,'참석합니다 · 신랑측 · 식사 O · 버스 O');
 const pLegacy=parseRsvp(legacy);
 assert.equal(pLegacy.attend,'참석합니다');
 assert.equal(pLegacy.side,'신랑측');
 assert.equal(pLegacy.meal,'식사 O');
 assert.equal(pLegacy.bus,'버스 O');
 assert.deepEqual(pLegacy.extras,[]);

 // Extended message preserves first 4 slots and appends extras cleanly
 const ext=formatRsvpMessage({
  attend:'참석합니다',
  side:'신부측',
  meal:'식사 O',
  bus:'버스 X',
  companionCount:2,
  companionName:'홍길동 · 김영희',
  mealSplit:true,
  mealAdults:2,
  mealKids:1,
  shuttle:'셔틀 O',
  reception:'피로연 O',
  afterparty:'애프터파티 X',
  customAnswers:[{label:'알레르기',answer:'견과류 없음'},{label:'축하 한마디',answer:''}]
 });
 const pExt=parseRsvpMessage(ext);
 assert.equal(pExt.attend,'참석합니다');
 assert.equal(pExt.side,'신부측');
 assert.equal(pExt.meal,'식사 O');
 assert.equal(pExt.bus,'버스 X');
 assert.equal(pExt.companionCount,2);
 assert.equal(pExt.companionName,'홍길동 / 김영희');
 assert.equal(pExt.mealSplit,'어른 2명 / 아이 1명');
 assert.equal(pExt.shuttle,'셔틀 O');
 assert.equal(pExt.reception,'피로연 O');
 assert.equal(pExt.afterparty,'애프터파티 X');
 assert.deepEqual(pExt.custom,['알레르기: 견과류 없음']);

 const items=[
  {id:1,kind:'rsvp',name:'김철수',message:legacy,guests:2,created:1700000000},
  {id:2,kind:'rsvp',name:'박영희',message:ext,guests:3,created:1700000100},
  {id:3,kind:'rsvp',name:'이민수',message:'참석이 어렵습니다 · 신랑측 ·  · ',guests:0,created:1700000200},
  {id:4,kind:'book',name:'최지은',message:'축하해요!',guests:0,created:1700000300}
 ];
 const sum=summary(items);
 assert.equal(sum.total,3);
 assert.equal(sum.yes,2);
 assert.equal(sum.no,1);
 assert.equal(sum.guests,5);
 assert.equal(sum.meal,2);
 assert.equal(sum.bus,1);
 assert.equal(sum.shuttle,1);
 assert.equal(sum.reception,1);
 assert.equal(sum.afterparty,0);
 assert.equal(sum.book,1);

 const outCsv=csv(items);
 assert.ok(outCsv.includes('구분'));
 assert.ok(outCsv.includes('추가 응답'));
 assert.ok(outCsv.includes('알레르기: 견과류 없음'));
 assert.ok(outCsv.includes('축하해요!'));
});

test('guestbook styles coexist with legacy styles and guestView strips password',()=>{
 for(const st of GUESTBOOK_STYLES){
  assert.equal(normalizeState({guestbookStyle:st}).guestbookStyle,st);
 }
 assert.equal(normalizeState({guestbookStyle:'없는스타일'}).guestbookStyle,'기본');

 const raw={groom:'신랑',bride:'신부',date:'2027-04-17',guestbookPassword:'secret1234',sharePhoto:'data:image/jpeg;base64,AA==',shareRendered:'data:image/jpeg;base64,BB=='};
 const view=guestView({...raw});
 assert.equal(view.guestbookPassword,undefined);
 assert.equal(view.guestbookHasAdmin,true);
 assert.equal(view.sharePhoto,undefined);
 assert.equal(view.shareRendered,undefined);

 const noPwView=guestView({groom:'신랑',bride:'신부',date:'2027-04-17',guestbookPassword:''});
 assert.equal(noPwView.guestbookPassword,undefined);
 assert.equal(noPwView.guestbookHasAdmin,undefined);
});

test('BGM audio file validation and MIME normalization handle MP3/M4A reliably',()=>{
 assert.equal(isSupportedAudioFile({name:'song.mp3',type:'audio/mpeg',size:1024}).ok,true);
 assert.equal(isSupportedAudioFile({name:'song.m4a',type:'audio/mp4',size:2048}).ok,true);
 assert.equal(isSupportedAudioFile({name:'song.m4a',type:'',size:2048}).ok,true);
 assert.equal(isSupportedAudioFile({name:'song.mp3',type:'audio/mpeg',size:AUDIO_MAX_BYTES+1}).ok,false);
 assert.equal(isSupportedAudioFile({name:'photo.jpg',type:'image/jpeg',size:1024}).ok,false);
 assert.equal(normalizeAudioDataUrl('data:application/octet-stream;base64,AAAA','wedding.m4a'),'data:audio/mp4;base64,AAAA');
 assert.equal(normalizeAudioDataUrl('data:video/mp4;base64,AAAA','track.m4a'),'data:audio/mp4;base64,AAAA');
 assert.equal(normalizeAudioDataUrl('data:audio/mpeg;base64,AAAA','track.mp3'),'data:audio/mpeg;base64,AAAA');
});

test('slug validation and share ratio/position sanitize cleanly',()=>{
 assert.deepEqual(validateSlug(''),{valid:true,slug:'',error:''});
 assert.equal(validateSlug('Minsu-Jiyoung-2027').valid,true);
 assert.equal(cleanSlug('Minsu-Jiyoung-2027'),'minsu-jiyoung-2027');
 assert.equal(validateSlug('a').valid,false);
 assert.equal(validateSlug('-abc').valid,false);
 assert.equal(validateSlug('abc-').valid,false);
 assert.equal(validateSlug('한글슬러그').valid,false);
 assert.equal(validateSlug('my.card').valid,false);
 assert.equal(validateSlug('api').valid,false);
 assert.equal(validateSlug('cover').valid,false);
 assert.equal(cleanSlug('api'),'');

 for(const r of SHARE_RATIOS){
  assert.equal(normalizeState({shareRatio:r}).shareRatio,r);
 }
 assert.equal(normalizeState({shareRatio:'16:9'}).shareRatio,'기본');
 assert.equal(normalizeState({sharePosX:-20,sharePosY:180}).sharePosX,0);
 assert.equal(normalizeState({sharePosX:-20,sharePosY:180}).sharePosY,100);
 assert.deepEqual(shareCoverDimensions('2:1').w,800);
 assert.deepEqual(shareCoverDimensions('2:1').h,400);
});

test('Worker API: custom slug, duplicate check, RSVP deadline enforcement, guestbook admin delete, cover & OG tags',async()=>{
 const db=createFakeD1();
 const env={
  DB:db,
  ASSETS:{
   async fetch(){
    return new Response('<!doctype html><html><head><title>invito</title></head><body></body></html>',{
     status:200,
     headers:{'Content-Type':'text/html; charset=utf-8'}
    });
   }
  }
 };
 const apiReq=(path,method='GET',body,headers={})=>handleApi(new Request('https://invito.test'+path,{
  method,
  headers:{...(body?{'Content-Type':'application/json'}:{}),...headers},
  body:body?JSON.stringify(body):undefined
 }),env);

 // 1. Create card with custom slug, admin password, future RSVP deadline, and 2:1 cover
 const coverJpeg='data:image/jpeg;base64,/9j/4AAQSkZJRg==';
 const croppedJpeg='data:image/jpeg;base64,/9j/2wBDAAEBAQ==';
 const createRes=await apiReq('/api/cards','POST',{
  data:{
   groom:'김민수',bride:'이지영',date:'2027-04-17',
   rsvp:true,rsvpDeadline:'2099-12-31',
   guestbook:true,guestbookStyle:'카드',guestbookPassword:'my-secret-pw',
   shareSlug:'Minsu-Jiyoung',shareMode:'표지 사진',shareRatio:'2:1',sharePosX:30,sharePosY:70,
   coverPhoto:coverJpeg,shareRendered:croppedJpeg,
   order:['cover','guests','guestbook'],hidden:[]
  }
 });
 assert.equal(createRes.status,200);
 const created=await createRes.json();
 assert.equal(created.slug,'minsu-jiyoung');
 assert.ok(created.id&&created.owner);

 // 2. Both id and custom slug resolve the card; guestbookPassword is NEVER exposed
 for(const ref of [created.id,'minsu-jiyoung']){
  const getRes=await apiReq('/api/cards/'+ref);
  assert.equal(getRes.status,200);
  const body=await getRes.json();
  assert.equal(body.data.groom,'김민수');
  assert.equal(body.data.guestbookPassword,undefined);
  assert.equal(body.data.guestbookHasAdmin,true);
  assert.equal(body.data.shareRendered,undefined);
 }

 // 3. Slug availability check: taken for new card, available for same card, rejected for reserved
 const chkOther=await (await apiReq('/api/slugs/check?slug=minsu-jiyoung')).json();
 assert.equal(chkOther.available,false);
 const chkSelf=await (await apiReq('/api/slugs/check?slug=minsu-jiyoung&card='+created.id)).json();
 assert.equal(chkSelf.available,true);
 const chkReserved=await (await apiReq('/api/slugs/check?slug=api')).json();
 assert.equal(chkReserved.valid,false);
 assert.equal(chkReserved.available,false);

 // 4. Creating a second card with duplicate slug fails with 409
 const dupRes=await apiReq('/api/cards','POST',{
  data:{groom:'홍길동',bride:'성춘향',date:'2027-05-01',shareSlug:'minsu-jiyoung'}
 });
 assert.equal(dupRes.status,409);

 // 5. RSVP POST succeeds before deadline (including >300 chars extended RSVP message)
 const longMsg=formatRsvpMessage({
  attend:'참석합니다',side:'신랑측',meal:'식사 O',bus:'버스 O',
  companionCount:2,companionName:'홍길동, 김철수',
  mealSplit:true,mealAdults:2,mealKids:1,
  shuttle:'셔틀 O',reception:'피로연 O',afterparty:'애프터파티 O',
  customAnswers:[{label:'요청사항',answer:'가'.repeat(320)}]
 });
 assert.ok(longMsg.length>300);
 const rsvpOk=await apiReq('/api/cards/minsu-jiyoung/responses','POST',{kind:'rsvp',name:'박하객',message:longMsg,guests:3});
 assert.equal(rsvpOk.status,201);

 // 6. Guestbook POST + GET returns id; admin password deletion works and wrong password gets 403
 const gbPost=await apiReq('/api/cards/minsu-jiyoung/responses','POST',{kind:'book',name:'최친구',message:'결혼 축하해요!',guests:0});
 assert.equal(gbPost.status,201);
 const gbList=await (await apiReq('/api/cards/minsu-jiyoung/responses')).json();
 assert.equal(gbList.items.length,1);
 assert.ok(gbList.items[0].id>0);
 const gbId=gbList.items[0].id;

 const wrongDel=await apiReq('/api/cards/minsu-jiyoung/responses/'+gbId,'DELETE',{password:'wrong-pw'});
 assert.equal(wrongDel.status,403);

 // Admin password cannot delete RSVP entries
 const ownerList=await (await apiReq('/api/cards/'+created.id+'/responses','GET',null,{Authorization:'Bearer '+created.owner})).json();
 const rsvpRow=ownerList.items.find(x=>x.kind==='rsvp');
 const rsvpDelByPw=await apiReq('/api/cards/minsu-jiyoung/responses/'+rsvpRow.id,'DELETE',{password:'my-secret-pw'});
 assert.equal(rsvpDelByPw.status,404);

 // Admin password deletes guestbook entry
 const okDel=await apiReq('/api/cards/minsu-jiyoung/responses/'+gbId,'DELETE',{password:'my-secret-pw'});
 assert.equal(okDel.status,200);
 const gbAfter=await (await apiReq('/api/cards/minsu-jiyoung/responses')).json();
 assert.equal(gbAfter.items.length,0);

 // Owner Bearer token can delete RSVP entry
 const ownerDel=await apiReq('/api/cards/'+created.id+'/responses/'+rsvpRow.id,'DELETE',null,{Authorization:'Bearer '+created.owner});
 assert.equal(ownerDel.status,200);

 // 7. Update card to set past RSVP deadline -> server rejects new RSVP with 400
 const updRes=await apiReq('/api/cards/'+created.id,'PUT',{
  version:1,
  data:{
   groom:'김민수',bride:'이지영',date:'2027-04-17',
   rsvp:true,rsvpDeadline:'2020-01-01',
   guestbook:true,guestbookStyle:'카드',guestbookPassword:'my-secret-pw',
   shareSlug:'minsu-jiyoung',shareMode:'표지 사진',shareRatio:'2:1',sharePosX:30,sharePosY:70,
   coverPhoto:coverJpeg,shareRendered:croppedJpeg,
   order:['cover','guests','guestbook'],hidden:[]
  }
 },{Authorization:'Bearer '+created.owner});
 assert.equal(updRes.status,200);

 const rsvpClosed=await apiReq('/api/cards/minsu-jiyoung/responses','POST',{kind:'rsvp',name:'늦은하객',message:'참석합니다 · 신랑측 · 식사 O · ',guests:1});
 assert.equal(rsvpClosed.status,400);

 // 8. Cover endpoint serves cropped shareRendered image via both id and slug
 const coverBySlug=await handleCover(env,'minsu-jiyoung.jpg');
 assert.equal(coverBySlug.status,200);
 assert.equal(coverBySlug.headers.get('X-Share-Ratio'),'2:1');
 assert.equal(coverBySlug.headers.get('X-Share-Position'),'30% 70%');
 const coverBuf=new Uint8Array(await coverBySlug.arrayBuffer());
 const expectedBuf=Uint8Array.from(atob('/9j/2wBDAAEBAQ=='),c=>c.charCodeAt(0));
 assert.deepEqual(coverBuf,expectedBuf);

 // 9. Page handler renders OG image size & invito-card meta for /<slug> and /?card=<slug>
 const pageSlug=await handlePage(new Request('https://invito.test/minsu-jiyoung'),env,'minsu-jiyoung');
 assert.equal(pageSlug.status,200);
 const htmlSlug=await pageSlug.text();
 assert.ok(htmlSlug.includes('property="og:image" content="https://invito.test/cover/minsu-jiyoung.jpg"'));
 assert.ok(htmlSlug.includes('property="og:image:width" content="800"'));
 assert.ok(htmlSlug.includes('property="og:image:height" content="400"'));
 assert.ok(htmlSlug.includes('name="twitter:card" content="summary_large_image"'));
 assert.ok(htmlSlug.includes('name="invito-card" content="minsu-jiyoung"'));

 const pageQuery=await handlePage(new Request('https://invito.test/?card=minsu-jiyoung'),env);
 assert.equal(pageQuery.status,200);
 const htmlQuery=await pageQuery.text();
 assert.ok(htmlQuery.includes('property="og:image:width" content="800"'));

 // 10. Worker fetch routes /<slug> and redirects /<slug>/ cleanly
 const wSlug=await worker.fetch(new Request('https://invito.test/minsu-jiyoung'),env);
 assert.equal(wSlug.status,200);
 assert.ok((await wSlug.text()).includes('name="invito-card" content="minsu-jiyoung"'));

 const wTrail=await worker.fetch(new Request('https://invito.test/minsu-jiyoung/?lang=en'),env);
 assert.equal(wTrail.status,302);
 assert.equal(wTrail.headers.get('Location'),'https://invito.test/minsu-jiyoung?lang=en');
});

test('Worker API PUT /api/cards/:id preserves slug when shareSlug is omitted, clears on empty string, and validates/replaces when provided',async()=>{
 const db=createFakeD1();
 const env={
  DB:db,
  ASSETS:{
   async fetch(req){
    const u=new URL(req.url);
    if(u.pathname==='/'){
     return new Response('<!doctype html><html><head><title>invito</title></head><body></body></html>',{
      status:200,
      headers:{'Content-Type':'text/html; charset=utf-8'}
     });
    }
    return new Response('Not Found',{status:404});
   }
  }
 };
 const apiReq=(path,method='GET',body,headers={})=>handleApi(new Request('https://invito.test'+path,{
  method,
  headers:{...(body?{'Content-Type':'application/json'}:{}),...headers},
  body:body?JSON.stringify(body):undefined
 }),env);

 // Create card with slug "second-card" and another card with slug "other-card"
 const c1Res=await apiReq('/api/cards','POST',{
  data:{groom:'김철수',bride:'이영희',date:'2027-06-12',shareSlug:'second-card'}
 });
 assert.equal(c1Res.status,200);
 const c1=await c1Res.json();
 assert.equal(c1.slug,'second-card');

 const c2Res=await apiReq('/api/cards','POST',{
  data:{groom:'박민호',bride:'최수진',date:'2027-07-04',shareSlug:'other-card'}
 });
 assert.equal(c2Res.status,200);

 // 1. PUT without shareSlug preserves existing slug mapping and returns existing slug
 const putOmit=await apiReq('/api/cards/'+c1.id,'PUT',{
  version:1,
  data:{groom:'김철수(수정)',bride:'이영희',date:'2027-06-12'}
 },{Authorization:'Bearer '+c1.owner});
 assert.equal(putOmit.status,200);
 const omitBody=await putOmit.json();
 assert.equal(omitBody.id,c1.id);
 assert.equal(omitBody.version,2);
 assert.equal(omitBody.slug,'second-card');

 // /second-card, /?card=second-card, /?card=<id>, and /api/cards/<id|slug> all stay live
 const pageSlug=await worker.fetch(new Request('https://invito.test/second-card'),env);
 assert.equal(pageSlug.status,200);
 const htmlSlug=await pageSlug.text();
 assert.ok(htmlSlug.includes('name="invito-card" content="second-card"'));
 assert.ok(htmlSlug.includes('김철수(수정)'));

 const pageQuerySlug=await worker.fetch(new Request('https://invito.test/?card=second-card'),env);
 assert.equal(pageQuerySlug.status,200);
 assert.ok((await pageQuerySlug.text()).includes('김철수(수정)'));

 const pageQueryId=await worker.fetch(new Request('https://invito.test/?card='+c1.id),env);
 assert.equal(pageQueryId.status,200);
 assert.ok((await pageQueryId.text()).includes('김철수(수정)'));

 const getBySlug=await (await apiReq('/api/cards/second-card')).json();
 assert.equal(getBySlug.data.groom,'김철수(수정)');
 assert.equal(getBySlug.data.shareSlug,'second-card');
 assert.equal(getBySlug.version,2);

 // PUT addressed by slug without shareSlug also keeps slug intact
 const putBySlugOmit=await apiReq('/api/cards/second-card','PUT',{
  version:2,
  data:{groom:'김철수(재수정)',bride:'이영희',date:'2027-06-12'}
 },{Authorization:'Bearer '+c1.owner});
 assert.equal(putBySlugOmit.status,200);
 assert.equal((await putBySlugOmit.json()).slug,'second-card');
 assert.equal((await worker.fetch(new Request('https://invito.test/second-card'),env)).status,200);

 // 2. Invalid or duplicate shareSlug fails without removing existing slug
 const putInvalid=await apiReq('/api/cards/'+c1.id,'PUT',{
  version:3,
  data:{groom:'김철수',bride:'이영희',date:'2027-06-12',shareSlug:'api'}
 },{Authorization:'Bearer '+c1.owner});
 assert.equal(putInvalid.status,400);
 assert.equal((await worker.fetch(new Request('https://invito.test/second-card'),env)).status,200);

 const putDup=await apiReq('/api/cards/'+c1.id,'PUT',{
  version:3,
  data:{groom:'김철수',bride:'이영희',date:'2027-06-12',shareSlug:'other-card'}
 },{Authorization:'Bearer '+c1.owner});
 assert.equal(putDup.status,409);
 assert.equal((await worker.fetch(new Request('https://invito.test/second-card'),env)).status,200);

 // 3. Providing a valid new shareSlug replaces the old mapping
 const putReplace=await apiReq('/api/cards/'+c1.id,'PUT',{
  version:3,
  data:{groom:'김철수',bride:'이영희',date:'2027-06-12',shareSlug:'Renamed-Card'}
 },{Authorization:'Bearer '+c1.owner});
 assert.equal(putReplace.status,200);
 const repBody=await putReplace.json();
 assert.equal(repBody.version,4);
 assert.equal(repBody.slug,'renamed-card');

 assert.equal((await worker.fetch(new Request('https://invito.test/second-card'),env)).status,404);
 assert.equal((await apiReq('/api/cards/second-card')).status,404);
 assert.equal((await worker.fetch(new Request('https://invito.test/renamed-card'),env)).status,200);
 assert.equal((await worker.fetch(new Request('https://invito.test/?card=renamed-card'),env)).status,200);
 assert.equal((await worker.fetch(new Request('https://invito.test/?card='+c1.id),env)).status,200);

 // 4. Explicit empty string clears the slug mapping while keeping id links working
 const putClear=await apiReq('/api/cards/'+c1.id,'PUT',{
  version:4,
  data:{groom:'김철수',bride:'이영희',date:'2027-06-12',shareSlug:''}
 },{Authorization:'Bearer '+c1.owner});
 assert.equal(putClear.status,200);
 const clearBody=await putClear.json();
 assert.equal(clearBody.version,5);
 assert.equal(clearBody.slug,'');

 assert.equal((await worker.fetch(new Request('https://invito.test/renamed-card'),env)).status,404);
 assert.equal((await apiReq('/api/cards/renamed-card')).status,404);
 assert.equal((await apiReq('/api/cards/'+c1.id)).status,200);
 assert.equal((await worker.fetch(new Request('https://invito.test/?card='+c1.id),env)).status,200);
 const chkFreed=await (await apiReq('/api/slugs/check?slug=renamed-card')).json();
 assert.equal(chkFreed.available,true);

 // 5. PUT without shareSlug on a card that has no slug keeps slug empty
 const putNoSlug=await apiReq('/api/cards/'+c1.id,'PUT',{
  version:5,
  data:{groom:'김철수(최종)',bride:'이영희',date:'2027-06-12'}
 },{Authorization:'Bearer '+c1.owner});
 assert.equal(putNoSlug.status,200);
 const noSlugBody=await putNoSlug.json();
 assert.equal(noSlugBody.version,6);
 assert.equal(noSlugBody.slug,'');
});
