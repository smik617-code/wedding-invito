import test from 'node:test';
import assert from 'node:assert/strict';
import {handleApi} from '../src/api.js';

function createFakeD1(){
 const cards=new Map();
 const slugs=new Map();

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
  if(q==='INSERT INTO card_slugs(slug,card_id) VALUES(?,?)'){
   if(slugs.has(params[0]))throw new Error('UNIQUE constraint failed: card_slugs.slug');
   slugs.set(params[0],params[1]);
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

function apiEnv(){
 const db=createFakeD1();
 const env={DB:db};
 const req=(path,method='GET',body,headers={})=>handleApi(new Request('https://invito.test'+path,{
  method,
  headers:{...(body?{'Content-Type':'application/json'}:{}),...headers},
  body:body?JSON.stringify(body):undefined
 }),env);
 return {req};
}

test('owner GET with the correct secret returns full editable card data and never the owner secret',async()=>{
 const {req}=apiEnv();
 const created=await (await req('/api/cards','POST',{
  data:{
   groom:'김민수',bride:'이지영',date:'2027-04-17',
   guestbook:true,guestbookPassword:'admin-secret',
   shareSlug:'minsu-jiyoung',sharePhoto:'/api/media/abcdefghijklmnopqrstuvwx123456',
   shareRendered:'data:image/jpeg;base64,/9j/cover',
   coverPhoto:'/api/media/abcdefghijklmnopqrstuvwx123456',
   hidden:['account'],accounts:[{title:'신랑측',body:'국민 123'}],
   order:['cover','account'],
  }
 })).json();
 assert.ok(created.id&&created.owner);

 const ownerRes=await req('/api/cards/'+created.id,'GET',null,{Authorization:'Bearer '+created.owner});
 assert.equal(ownerRes.status,200);
 const ownerBody=await ownerRes.json();
 const ownerText=JSON.stringify(ownerBody);
 assert.equal(ownerBody.id,created.id);
 assert.equal(ownerBody.slug,'minsu-jiyoung');
 assert.equal(ownerBody.version,1);
 assert.equal(ownerBody.data.groom,'김민수');
 assert.equal(ownerBody.data.guestbookPassword,'admin-secret');
 assert.equal(ownerBody.data.sharePhoto,'/api/media/abcdefghijklmnopqrstuvwx123456');
 assert.equal(ownerBody.data.shareRendered,'data:image/jpeg;base64,/9j/cover');
 assert.equal(ownerBody.data.coverPhoto,'/api/media/abcdefghijklmnopqrstuvwx123456');
 assert.deepEqual(ownerBody.data.hidden,['account']);
 assert.equal(ownerBody.data.accounts[0].body,'국민 123');
 assert.equal(ownerBody.owner,undefined);
 assert.equal(ownerText.includes(created.owner),false);

 const bySlug=await req('/api/cards/minsu-jiyoung','GET',null,{Authorization:'Bearer '+created.owner});
 assert.equal(bySlug.status,200);
 assert.equal((await bySlug.json()).id,created.id);
});

test('owner GET with a wrong or missing-format secret is rejected and public GET never leaks the owner secret',async()=>{
 const {req}=apiEnv();
 const created=await (await req('/api/cards','POST',{
  data:{groom:'박신랑',bride:'최신부',date:'2027-05-01',guestbookPassword:'keep-private',sharePhoto:'secret-share-photo'}
 })).json();

 const wrong=await req('/api/cards/'+created.id,'GET',null,{Authorization:'Bearer wrong-owner-secret-value'});
 assert.equal(wrong.status,403);
 const wrongBody=await wrong.json();
 assert.equal(JSON.stringify(wrongBody).includes(created.owner),false);
 assert.equal(wrongBody.data,undefined);

 const bare=await req('/api/cards/'+created.id,'GET',null,{Authorization:created.owner});
 assert.equal(bare.status,403);

 const missing=await req('/api/cards/no-such-card-id','GET',null,{Authorization:'Bearer '+created.owner});
 assert.equal(missing.status,404);

 const pub=await req('/api/cards/'+created.id);
 assert.equal(pub.status,200);
 const pubBody=await pub.json();
 const pubText=JSON.stringify(pubBody);
 assert.equal(pubBody.data.groom,'박신랑');
 assert.equal(pubBody.data.guestbookPassword,undefined);
 assert.equal(pubBody.data.sharePhoto,undefined);
 assert.equal(pubBody.owner,undefined);
 assert.equal(pubBody.id,undefined);
 assert.equal(pubText.includes(created.owner),false);
 assert.equal(pubText.includes('keep-private'),false);
});

test('imported owner credentials can still update the published card',async()=>{
 const {req}=apiEnv();
 const created=await (await req('/api/cards','POST',{
  data:{groom:'김민수',bride:'이지영',date:'2027-04-17',venue:'처음 장소'}
 })).json();
 const loaded=await (await req('/api/cards/'+created.id,'GET',null,{Authorization:'Bearer '+created.owner})).json();
 const put=await req('/api/cards/'+created.id,'PUT',{
  version:loaded.version,
  data:{...loaded.data,venue:'다른 기기에서 고친 장소'}
 },{Authorization:'Bearer '+created.owner});
 assert.equal(put.status,200);
 const after=await (await req('/api/cards/'+created.id)).json();
 assert.equal(after.data.venue,'다른 기기에서 고친 장소');
 assert.equal(JSON.stringify(after).includes(created.owner),false);
});
