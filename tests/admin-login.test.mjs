import test from 'node:test';
import assert from 'node:assert/strict';
import {handleApi} from '../src/api.js';

function createFakeD1(){
 const cards=new Map();
 const slugs=new Map();
 const creds=new Map(); // login -> row
 const credsByCard=new Map();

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
   slugs.set(params[0],params[1]);
   return {results:[],meta:{changes:1}};
  }
  if(q==='SELECT card_id FROM card_credentials WHERE login=?'){
   const row=creds.get(params[0]);
   return {results:row?[{card_id:row.card_id}]:[],meta:{changes:0}};
  }
  if(q==='SELECT login FROM card_credentials WHERE card_id=?'){
   const login=credsByCard.get(params[0]);
   return {results:login?[{login}]:[],meta:{changes:0}};
  }
  if(q==='SELECT * FROM card_credentials WHERE login=?'){
   const row=creds.get(params[0]);
   return {results:row?[{...row}]:[],meta:{changes:0}};
  }
  if(q==='INSERT INTO card_credentials(login,card_id,password_hash,salt,iterations,failed_attempts,locked_until) VALUES(?,?,?,?,?,0,0)'){
   if(creds.has(params[0])||credsByCard.has(params[1]))throw new Error('UNIQUE constraint failed');
   const row={login:params[0],card_id:params[1],password_hash:params[2],salt:params[3],iterations:params[4],failed_attempts:0,locked_until:0};
   creds.set(params[0],row);credsByCard.set(params[1],params[0]);
   return {results:[],meta:{changes:1}};
  }
  if(q==='UPDATE card_credentials SET login=?, password_hash=?, salt=?, iterations=?, failed_attempts=0, locked_until=0 WHERE card_id=?'){
   const oldLogin=credsByCard.get(params[5]);
   if(!oldLogin)return {results:[],meta:{changes:0}};
   const row=creds.get(oldLogin);
   creds.delete(oldLogin);
   row.login=params[0];row.password_hash=params[1];row.salt=params[2];row.iterations=params[3];row.failed_attempts=0;row.locked_until=0;
   creds.set(row.login,row);credsByCard.set(params[5],row.login);
   return {results:[],meta:{changes:1}};
  }
  if(q==='UPDATE card_credentials SET failed_attempts=?, locked_until=? WHERE login=?'){
   const row=creds.get(params[2]);
   if(!row)return {results:[],meta:{changes:0}};
   row.failed_attempts=params[0];row.locked_until=params[1];
   return {results:[],meta:{changes:1}};
  }
  if(q==='UPDATE card_credentials SET failed_attempts=0, locked_until=0 WHERE login=?'){
   const row=creds.get(params[0]);
   if(!row)return {results:[],meta:{changes:0}};
   row.failed_attempts=0;row.locked_until=0;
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
  async batch(stmts){return stmts.map(s=>s._exec())},
  _creds:creds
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
 return {req,db};
}

async function createCard(req, extra={}){
 const created=await (await req('/api/cards','POST',{data:{groom:'김민수',bride:'이지영',date:'2027-04-17',venue:'처음 장소',...extra}})).json();
 return created;
}

test('setting credentials requires the owner secret and stores only a password hash',async()=>{
 const {req,db}=apiEnv();
 const created=await createCard(req);
 const noAuth=await req('/api/cards/'+created.id+'/credentials','PUT',{name:'minsu',password:'secret1',confirm:'secret1'});
 assert.equal(noAuth.status,403);
 const wrong=await req('/api/cards/'+created.id+'/credentials','PUT',{name:'minsu',password:'secret1',confirm:'secret1'},{Authorization:'Bearer wrong-owner'});
 assert.equal(wrong.status,403);
 const ok=await req('/api/cards/'+created.id+'/credentials','PUT',{name:'Minsu',password:'secret1',confirm:'secret1'},{Authorization:'Bearer '+created.owner});
 assert.equal(ok.status,200);
 const body=await ok.json();
 assert.equal(body.name,'minsu');
 assert.equal(body.password,undefined);
 assert.equal(body.password_hash,undefined);
 const stored=[...db._creds.values()][0];
 assert.ok(stored.password_hash);
 assert.notEqual(stored.password_hash,'secret1');
 assert.equal(JSON.stringify(stored).includes('secret1'),false);
 const status=await (await req('/api/cards/'+created.id+'/credentials','GET',null,{Authorization:'Bearer '+created.owner})).json();
 assert.equal(status.set,true);
 assert.equal(status.name,'minsu');
 assert.equal(status.password_hash,undefined);
});

test('duplicate admin names are rejected across cards',async()=>{
 const {req}=apiEnv();
 const a=await createCard(req);
 const b=await createCard(req,{groom:'박신랑'});
 assert.equal((await req('/api/cards/'+a.id+'/credentials','PUT',{name:'우리결혼',password:'secret1'},{Authorization:'Bearer '+a.owner})).status,200);
 const dup=await req('/api/cards/'+b.id+'/credentials','PUT',{name:'우리결혼',password:'secret2'},{Authorization:'Bearer '+b.owner});
 assert.equal(dup.status,409);
 const check=await (await req('/api/admin/check?name=우리결혼')).json();
 assert.equal(check.available,false);
});

test('login success returns owner and full editable data, and public GET never leaks hash or owner',async()=>{
 const {req}=apiEnv();
 const created=await createCard(req,{guestbookPassword:'keep-private',sharePhoto:'secret-share-photo',hidden:['account'],accounts:[{title:'신랑',body:'계좌'}]});
 assert.equal((await req('/api/cards/'+created.id+'/credentials','PUT',{name:'jiyoung',password:'secret1'},{Authorization:'Bearer '+created.owner})).status,200);
 const login=await req('/api/admin/login','POST',{name:'JIYOUNG',password:'secret1'});
 assert.equal(login.status,200);
 const body=await login.json();
 assert.equal(body.id,created.id);
 assert.equal(body.owner,created.owner);
 assert.equal(body.data.venue,'처음 장소');
 assert.equal(body.data.guestbookPassword,'keep-private');
 assert.equal(body.data.sharePhoto,'secret-share-photo');
 assert.equal(body.password_hash,undefined);
 assert.equal(JSON.stringify(body).includes('password_hash'),false);
 const pub=await req('/api/cards/'+created.id);
 const pubBody=await pub.json();
 const pubText=JSON.stringify(pubBody);
 assert.equal(pub.status,200);
 assert.equal(pubBody.owner,undefined);
 assert.equal(pubText.includes(created.owner),false);
 assert.equal(pubText.includes('password_hash'),false);
 assert.equal(pubText.includes('keep-private'),false);
 const updated=await req('/api/cards/'+created.id,'PUT',{version:body.version,data:{...body.data,venue:'로그인 후 수정'}},{Authorization:'Bearer '+body.owner});
 assert.equal(updated.status,200);
});

test('wrong password and unknown name return the same generic 401',async()=>{
 const {req}=apiEnv();
 const created=await createCard(req);
 await req('/api/cards/'+created.id+'/credentials','PUT',{name:'minsu',password:'secret1'},{Authorization:'Bearer '+created.owner});
 const badPw=await req('/api/admin/login','POST',{name:'minsu',password:'nope12'});
 const unknown=await req('/api/admin/login','POST',{name:'nobody',password:'secret1'});
 assert.equal(badPw.status,401);
 assert.equal(unknown.status,401);
 assert.equal((await badPw.json()).error,'이름 또는 비밀번호가 올바르지 않아요.');
 assert.equal((await unknown.json()).error,'이름 또는 비밀번호가 올바르지 않아요.');
});

test('repeated failed logins lock the admin name for a short time',async()=>{
 const {req}=apiEnv();
 const created=await createCard(req);
 await req('/api/cards/'+created.id+'/credentials','PUT',{name:'minsu',password:'secret1'},{Authorization:'Bearer '+created.owner});
 for(let i=0;i<4;i++){
  const fail=await req('/api/admin/login','POST',{name:'minsu',password:'wrongpw'});
  assert.equal(fail.status,401);
 }
 const locked=await req('/api/admin/login','POST',{name:'minsu',password:'wrongpw'});
 assert.equal(locked.status,429);
 const stillLocked=await req('/api/admin/login','POST',{name:'minsu',password:'secret1'});
 assert.equal(stillLocked.status,429);
});
