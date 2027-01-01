const database=new Promise((resolve,reject)=>{
 const req=indexedDB.open('lalaland-wedding-studio',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('drafts',{keyPath:'id'});
 req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
});
export async function drafts(){
 const db=await database;
 return new Promise((resolve,reject)=>{const req=db.transaction('drafts').objectStore('drafts').getAll();req.onsuccess=()=>resolve(req.result.sort((a,b)=>b.updated-a.updated));req.onerror=()=>reject(req.error)});
}
export async function persist(record){
 const db=await database;return new Promise((resolve,reject)=>{
  const tx=db.transaction('drafts','readwrite');tx.objectStore('drafts').put(record);
  tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
 });
}
export async function api(path,method='GET',body,owner){
 const res=await fetch('./api/cards'+path,{method,cache:'no-store',headers:{...(body?{'Content-Type':'application/json'}:{}),...(owner?{Authorization:'Bearer '+owner}:{})},body:body?JSON.stringify(body):undefined});
 if(!res.headers.get('content-type')?.includes('json'))throw Error('공유 서버에 연결할 수 없어요.');
 const data=await res.json();if(!res.ok)throw Error(data.error||'요청을 완료할 수 없어요.');return data;
}
export async function checkSlugApi(slug,cardId=''){
 const u=new URL('./api/slugs/check',location.href);
 u.searchParams.set('slug',slug);
 if(cardId)u.searchParams.set('card',cardId);
 const res=await fetch(u,{cache:'no-store'});
 if(!res.headers.get('content-type')?.includes('json'))throw Error('공유 서버에 연결할 수 없어요.');
 const data=await res.json();if(!res.ok)throw Error(data.error||'확인할 수 없어요.');return data;
}
async function readApi(res){
 if(!res.headers.get('content-type')?.includes('json'))throw Error('공유 서버에 연결할 수 없어요.');
 const data=await res.json();if(!res.ok)throw Error(data.error||'요청을 완료할 수 없어요.');return data;
}
export async function checkLoginName(name,cardId=''){
 const u=new URL('./api/admin/check',location.href);
 u.searchParams.set('name',name);
 if(cardId)u.searchParams.set('card',cardId);
 return readApi(await fetch(u,{cache:'no-store'}));
}
export async function adminLogin(name,password){
 return readApi(await fetch('./api/admin/login',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,password})}));
}
export async function cardCredentials(cardId,method='GET',body,owner){
 return readApi(await fetch('./api/cards/'+encodeURIComponent(cardId)+'/credentials',{method,cache:'no-store',headers:{...(body?{'Content-Type':'application/json'}:{}),...(owner?{Authorization:'Bearer '+owner}:{})},body:body?JSON.stringify(body):undefined}));
}
// 사진 한 장이 D1 한 행(1MB)에 여유 있게 들어가도록: 긴 변 1400px, 목표 250KB, 최대 600KB 미만 JPEG
const MAX_SIDE=1400,TARGET=250*1024,HARD_LIMIT=600*1024;
export const mediaSrc=/^(data:image\/(jpeg|png|webp);base64,|\/api\/media\/[A-Za-z0-9_-]{16,64}$)/;
const bytesOf=dataUrl=>Math.floor((dataUrl.length-dataUrl.indexOf(',')-1)*3/4);
async function drawImage(src,maxSide){const img=new Image();img.src=src;await img.decode();
 const scale=Math.min(1,maxSide/Math.max(img.width,img.height));const canvas=document.createElement('canvas');
 canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));return {img,canvas}}
async function compress(src,{alpha=false}={}){
 for(const side of [MAX_SIDE,1200,1000,800,640]){
  const {img,canvas}=await drawImage(src,side);const ctx=canvas.getContext('2d');
  if(!alpha){ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height)}ctx.drawImage(img,0,0,canvas.width,canvas.height);
  if(alpha){const webp=canvas.toDataURL('image/webp',.86);const out=webp.startsWith('data:image/webp')?webp:canvas.toDataURL('image/png');if(bytesOf(out)<HARD_LIMIT)return out;continue}
  let best=null;for(const q of [.85,.78,.7,.62,.54]){best=canvas.toDataURL('image/jpeg',q);if(bytesOf(best)<=TARGET)return best}
  if(bytesOf(best)<HARD_LIMIT)return best;
 }
 throw Error('사진 용량을 줄일 수 없어요. 다른 사진을 선택해 주세요.');
}
export async function imageFile(file){
 if(!file||!file.type.startsWith('image/'))throw Error('사진 파일을 선택해 주세요.');
 const url=URL.createObjectURL(file);
 try{return await compress(url)}finally{URL.revokeObjectURL(url)}
}
export async function imageFileWithMeta(file){
 if(!file||!file.type.startsWith('image/'))throw Error('사진 파일을 선택해 주세요.');
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;await img.decode();
  const width=img.naturalWidth||img.width,height=img.naturalHeight||img.height;
  const dataUrl=await compress(url);
  return {dataUrl,width,height};
 }finally{URL.revokeObjectURL(url)}
}
// 저장(공유) 직전에 청첩장 안의 사진·음악 data URL을 /api/media/<id> 주소로 바꿔 올림
const uploaded=new Map();
async function uploadOne(dataUrl){
 if(uploaded.has(dataUrl))return uploaded.get(dataUrl);
 let data=dataUrl;
 if(/^data:image\//.test(data)&&bytesOf(data)>=HARD_LIMIT)data=await compress(data,{alpha:!/^data:image\/jpeg/.test(data)});
 const res=await fetch('./api/upload',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data})});
 const out=res.headers.get('content-type')?.includes('json')?await res.json():{};
 if(!res.ok||!out.url)throw Error(out.error||'사진을 올릴 수 없어요.');
 uploaded.set(dataUrl,out.url);return out.url;
}
const inlineMedia=/^data:(image\/(jpeg|png|webp|gif)|audio\/[a-z0-9.+-]+);base64,/i;
export async function renderShareCover(src,ratio,posX=50,posY=50){
 const dims={'세로':[600,800],'정사각':[800,800],'가로':[800,600],'2:1':[800,400]}[ratio];
 if(!src)return '';
 const customPos=Math.round(Number(posX))!==50||Math.round(Number(posY))!==50;
 if(!dims&&!customPos)return '';
 const img=new Image();
 img.src=src;
 await img.decode();
 const sw=img.naturalWidth||img.width,sh=img.naturalHeight||img.height;
 if(!sw||!sh)return '';
 const [tw,th]=dims||[800,600];
 const canvas=document.createElement('canvas');
 canvas.width=tw;canvas.height=th;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#ffffff';ctx.fillRect(0,0,tw,th);
 const scale=Math.max(tw/sw,th/sh);
 const drawW=sw*scale,drawH=sh*scale;
 const px=Math.max(0,Math.min(100,Number(posX)||0))/100;
 const py=Math.max(0,Math.min(100,Number(posY)||0))/100;
 ctx.drawImage(img,(tw-drawW)*px,(th-drawH)*py,drawW,drawH);
 for(const q of [.86,.78,.7,.6]){
  const out=canvas.toDataURL('image/jpeg',q);
  if(bytesOf(out)<HARD_LIMIT)return out;
 }
 return canvas.toDataURL('image/jpeg',.52);
}
export async function hoistMedia(value){
 if(typeof value==='string')return inlineMedia.test(value)?uploadOne(value):value;
 if(Array.isArray(value)){let changed=false;const out=[];for(const v of value){const n=await hoistMedia(v);changed||=n!==v;out.push(n)}return changed?out:value}
 if(value&&typeof value==='object'){let changed=false;const out={};for(const [k,v] of Object.entries(value)){const n=await hoistMedia(v);changed||=n!==v;out[k]=n}return changed?out:value}
 return value;
}
