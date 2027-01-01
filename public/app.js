import {el,btn,groups,components,defaultState,normalizeState,moveUnpinned,labels,RESERVED_SLUGS,isRsvpDeadlinePassed,cleanRsvpOrder,formatRsvpMessage} from './model.js';
import {panel} from './panels.js';
import {invitation} from './invite.js';
import {enhance} from './motion.js';
import {dogGarden,gardenItems,stationeryRead,stationeryWrite} from './garden.js';
import {enableStickerDrag,cleanEmoji,dogCard,newId,selectSticker} from './stickers.js';
import {mountExtras,hasProfanity,summary,csv,download,qrCanvas} from './extras.js';
import {langOf} from './i18n.js';
import {persist,drafts,api,imageFile,hoistMedia,renderShareCover,checkLoginName,adminLogin,cardCredentials} from './store.js';
import {interpret} from './assistant.js';
import {playMusic,stopMusic,autoplayMusic,cancelAutoplay} from './music.js';
const $=id=>document.getElementById(id), dlg=$('dlg'), body=$('dlgBody');
let s=defaultState(),record=null,undo=[],redo=[],timer,toastTimer,dirty=false,busy=false,mode='edit',playing=false;
let modalSession=0,draftQueue=Promise.resolve();
const params=new URLSearchParams(location.search);
function currentCardId(){
 const q=params.get('card');if(q)return q;
 const meta=document.querySelector('meta[name="invito-card"]')?.getAttribute('content');if(meta)return meta;
 const m=location.pathname.match(/^\/([a-zA-Z0-9][a-zA-Z0-9-]{0,38}[a-zA-Z0-9])$/);
 if(m&&!RESERVED_SLUGS.has(m[1].toLowerCase()))return m[1].toLowerCase();
 return '';
}
const fresh=()=>({id:crypto.randomUUID(),updated:Date.now(),data:defaultState(),share:null,published:false});
function toast(message){const n=$('notice');n.textContent=message;n.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.hidden=true,3200)}
function modal(name,...contents){
 modalSession++;dlg.querySelector('h2').textContent=name;body.replaceChildren(...contents.flat().filter(c=>c!=null&&c!==false));if(!dlg.open)dlg.showModal();return modalSession;
}
dlg.querySelector('.dlg-head button').onclick=()=>dlg.close();
dlg.onclick=e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}};
function status(){if(!record)return;$('undo').disabled=!undo.length;$('redo').disabled=!redo.length;
 $('status').textContent=record.share?(dirty?'수정 중 · 공유본에 반영하려면 저장해 주세요':'저장됨 · 공유 링크를 보낼 수 있어요'):'저장 전 · 이 기기에만 남아 있어요';}
function saveLocal(){
 if(!record||mode!=='edit')return Promise.resolve();
 clearTimeout(timer);const snapshot={...record,updated:Date.now(),data:s,published:!dirty&&!!record.share};record=snapshot;
 const next=draftQueue.catch(()=>{}).then(()=>persist(snapshot));draftQueue=next;
 return next.catch(()=>{toast('기기 저장 공간이 부족하거나 사용할 수 없어요.');});
}
function schedule(){clearTimeout(timer);timer=setTimeout(saveLocal,220);status()}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&record)saveLocal()});
function paint(opening=false,preview=null){
 const view=mode==='view',n=invitation(s,act,view,opening);$('paper').replaceChildren(n);enhance(n,view);
 if(!preview&&opening&&!view&&s.openingType!=='없음')preview={opening:1};
 mountExtras(n,s,{publicView:view&&opening,lang:langOf(s),preview,act}).catch(e=>console.warn(e));
 if(view)fillGuestbook(n);else enableStickerDrag(n,act);
}
function formatGbDate(ts,lang){
 if(!ts)return '';
 return new Date(ts*1000).toLocaleDateString(lang==='en'?'en-US':'ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric'});
}
function promptAdminDelete(note,onDone){
 const card=currentCardId();if(!card||!note?.id)return;
 const en=langOf(s)==='en',L=(ko,e)=>en?e:ko;
 const pw=el('input',{type:'password',required:true,maxlength:40,placeholder:L('관리자 비밀번호','Admin password'),'aria-label':L('관리자 비밀번호','Admin password'),autocomplete:'current-password'});
 const submit=el('button',{type:'submit',class:'primary'},L('삭제하기','Delete'));
 const form=el('form',{},el('p',{class:'muted'},L(`${note.name}님의 방명록 글을 삭제하려면 관리자 비밀번호를 입력해 주세요.`,`Enter the admin password to delete ${note.name}'s message.`)),el('label',{class:'field'},L('관리자 비밀번호','Admin password'),pw),el('div',{class:'actions'},submit,btn(L('취소','Cancel'),()=>dlg.close())));
 modal(L('방명록 글 삭제','Delete message'),form);
 pw.focus();
 form.onsubmit=async e=>{
  e.preventDefault();submit.disabled=true;
  try{
   await api('/'+encodeURIComponent(card)+'/responses/'+note.id,'DELETE',{password:pw.value});
   dlg.close();toast(L('방명록 글을 삭제했어요.','Message deleted.'));
   onDone?.();
  }catch(err){toast(err.message)}finally{submit.disabled=false}
 };
}
async function fillGuestbook(n){
 const box=n.querySelector('[data-guestbook]');if(!box)return;if(s.guestbookPrivate&&!box.classList.contains('dg-track'))return;
 const card=currentCardId();if(!card)return;
 const lang=langOf(s),en=lang==='en';
 if(box.classList.contains('dg-track')){try{const {items}=await api('/'+encodeURIComponent(card)+'/responses');const notes=items.filter(x=>x.kind==='book').slice(0,30);box.replaceChildren(...(notes.length?gardenItems(s,notes,{lang}):[el('p',{class:'dg-empty'},en?'Be the first puppy in our garden!':'첫 번째 강아지 편지를 남겨 주세요.')]));box.closest('.dog-garden')?.refreshGarden?.()}catch{}return}
 try{
  const {items}=await api('/'+encodeURIComponent(card)+'/responses');
  const style=box.dataset.guestbook;
  const limit=style==='postit'||style==='dog'||style==='card'||style==='slide'?16:style==='list-view'?12:5;
  const notes=items.filter(x=>x.kind==='book').slice(0,limit);
  const delBtn=x=>s.guestbookHasAdmin&&x.id?btn(en?'Delete':'삭제',e=>{e.stopPropagation();promptAdminDelete(x,()=>fillGuestbook($('paper').firstChild))},{class:'gb-del','aria-label':(en?'Delete ':'')+x.name+(en?'':' 글 삭제')}):null;
  box.replaceChildren(...(notes.length?notes.map(x=>{
   if(style==='dog')return dogCard(s,{name:x.name,message:x.message,v:x.guests,created:x.created});
   const dateStr=formatGbDate(x.created,lang);
   if(style==='card'||style==='slide'){
    return el('div',{class:'gb-item gb-card-item'},el('p',{},x.message),el('div',{class:'gb-meta'},el('b',{},x.name),dateStr&&el('small',{},dateStr),delBtn(x)));
   }
   if(style==='list-view'){
    return el('div',{class:'gb-item gb-list-item'},el('div',{class:'gb-meta'},el('b',{},x.name),dateStr&&el('small',{},dateStr),delBtn(x)),el('p',{},x.message));
   }
   return el('div',{class:'gb-item'},el('p',{},x.message),el('div',{class:'gb-meta'},el('b',{},x.name),delBtn(x)));
  }):[el('p',{class:'gb-private'},en?'Be the first to leave a note.':'첫 번째 축하 메시지를 남겨 주세요.')]));
 }catch{}
}
function previewExtra(kind){expand(true,true);paint(false,{[kind]:kind==='letter'?letterFromPanel():1})}
function letterFromPanel(){try{return JSON.parse(localStorage.getItem('invito-letter-draft')||'{}')}catch{return {}}}
function stopRow(e){e.preventDefault();e.stopPropagation()}
function bindDrag(handle,row,id){
 handle.addEventListener('click',stopRow);
 handle.addEventListener('pointerdown',e=>{
  if(s.pinned.includes(id)||(e.button!=null&&e.button!==0))return;
  e.preventDefault();e.stopPropagation();
  handle.setPointerCapture(e.pointerId);
  row.classList.add('dragging');
  const rows=()=>[...$('composeGroups').querySelectorAll('details.row.component')];
  const move=ev=>{
   rows().forEach(r=>r.classList.remove('drop-before','drop-after'));
   const over=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('details.row.component');
   if(!over||over===row)return;
   const box=over.getBoundingClientRect();
   over.classList.add(ev.clientY<box.top+box.height/2?'drop-before':'drop-after');
  };
  const up=ev=>{
   handle.releasePointerCapture(ev.pointerId);
   handle.removeEventListener('pointermove',move);
   handle.removeEventListener('pointerup',up);
   handle.removeEventListener('pointercancel',up);
   row.classList.remove('dragging');
   const target=$('composeGroups').querySelector('.drop-before,.drop-after');
   const before=target?.classList.contains('drop-before');
   rows().forEach(r=>r.classList.remove('drop-before','drop-after'));
   if(!target)return;
   let beforeId=null;
   if(before)beforeId=target.dataset.key;
   else{let n=target.nextElementSibling;while(n&&!n.matches('details.row.component'))n=n.nextElementSibling;beforeId=n?n.dataset.key:null}
   const next=moveUnpinned(s.order,s.pinned,id,beforeId);
   if(next.join()!==s.order.join())act.reorder(next);
  };
  handle.addEventListener('pointermove',move);
  handle.addEventListener('pointerup',up);
  handle.addEventListener('pointercancel',up);
 });
}
function addRow(list,id,en,ko,opened,kind){
 const d=el('details',{class:'row'+(kind==='component'?' component':'')+(s.pinned.includes(id)?' pinned':''),'data-key':id});
 const hint=el('small',{class:'hint'},'고치기 ›');
 const parts=[];
 if(kind==='component'){
  const pinned=s.pinned.includes(id), on=!s.hidden.includes(id);
  const handle=btn('⋮⋮',null,{class:'drag-handle',disabled:pinned,'aria-label':ko+' 순서 바꾸기',title:pinned?'고정되어 있어요':'끌어서 순서를 바꿔요'});
  const pin=btn(pinned?'잠금':'고정',e=>{stopRow(e);act.pin(id)},{class:'pin'+(pinned?' on':''),'aria-pressed':String(pinned),'aria-label':pinned?ko+' 고정 해제':ko+' 고정'});
  pin.addEventListener('mousedown',stopRow);
  const toggle=btn(on?'추가':'추가 없음',e=>{stopRow(e);act.toggle(id)},{class:'add-toggle'+(on?' on':''),'aria-pressed':String(on),'aria-label':ko+(on?' 빼기':' 넣기')});
  toggle.addEventListener('mousedown',stopRow);
  parts.push(handle,pin);if(!pinned)bindDrag(handle,d,id);
  d.append(el('summary',{},...parts,el('strong',{},en),el('span',{},ko),toggle,hint));
 }else d.append(el('summary',{},el('strong',{},en),el('span',{},ko),hint));
 const fill=()=>{d.querySelector('.panel')?.remove();if(d.open)d.append(panel(id,s,act));hint.textContent=d.open?'접기 ‹':'고치기 ›'};
 d.addEventListener('toggle',fill);list.append(d);if(opened.has(id)){d.open=true;fill()}
}
function render(openKeys){
 const compose=$('composeGroups'), decorate=$('decorateGroups');
 const opened=new Set(openKeys??[...document.querySelectorAll('#composeGroups details.row[open],#decorateGroups details.row[open]')].map(x=>x.dataset.key));
 compose.replaceChildren();decorate.replaceChildren();
 const meta=Object.fromEntries(components.map(x=>[x[0],x]));
 compose.append(el('h2',{class:'group-title'},el('small',{},'01'),'청첩장 구성',el('span',{},'추가하고, 순서를 바꾸고, 고정할 수 있어요')));
 for(const id of s.order){const item=meta[id]||[id,id,labels[id]||id];addRow(compose,id,item[1],item[2],opened,'component')}
 const [,styleDesc,styleItems]=groups[0];
 decorate.append(el('h2',{class:'group-title'},el('small',{},'02'),'꾸미기',el('span',{},styleDesc)));
 for(const [id,en,ko] of styleItems)addRow(decorate,id,en,ko,opened,'style');
 const [,finishDesc,finishItems]=groups[1];
 decorate.append(el('h2',{class:'group-title'},el('small',{},'03'),'마무리',el('span',{},finishDesc)));
 for(const [id,en,ko] of finishItems)addRow(decorate,id,en,ko,opened,'style');
 paint();status();
}

function patch(obj,refresh=false){
 if(mode!=='edit')return;
 undo.push(s);if(undo.length>75)undo.shift();redo=[];s={...s,...obj};dirty=true;
 if(refresh)render();else paint();schedule();
}
function travel(from,to){if(!from.length)return;to.push(s);s=from.pop();dirty=true;render();schedule()}
function expand(force,quiet=false){const show=force??!document.body.classList.contains('expanded');document.body.classList.toggle('expanded',show);$('expand').textContent=show?'‹ 편집으로 돌아가기':'⤢ 미리보기';if(!quiet)paint(show);if(show)$('screen').scrollTop=0}
function edit(id){if(mode!=='edit')return;if(document.body.classList.contains('expanded'))expand(false);const d=document.querySelector('#composeGroups [data-key="'+id+'"],#decorateGroups [data-key="'+id+'"]');if(d){d.open=true;d.scrollIntoView({behavior:'smooth',block:'center'})}}
async function copy(txt){
 try{await navigator.clipboard.writeText(txt);toast('복사했어요.')}catch{modal('복사할 내용',el('textarea',{readonly:true,value:txt}));body.querySelector('textarea').select()}
}
function lightbox(images,i){
 if(s.galleryLightbox===false)return;
 const protect=Boolean(s.galleryProtect);
 if(protect){
  dlg.classList.add('lightbox-protected');
  const stopCtx=e=>e.preventDefault();
  const stopWheel=e=>{if(e.ctrlKey)e.preventDefault()};
  const stopPinch=e=>{if(e.touches&&e.touches.length>1)e.preventDefault()};
  dlg.addEventListener('contextmenu',stopCtx);
  dlg.addEventListener('wheel',stopWheel,{passive:false});
  dlg.addEventListener('touchmove',stopPinch,{passive:false});
  dlg.addEventListener('close',()=>{
   dlg.classList.remove('lightbox-protected');
   dlg.removeEventListener('contextmenu',stopCtx);
   dlg.removeEventListener('wheel',stopWheel);
   dlg.removeEventListener('touchmove',stopPinch);
  },{once:true});
 }
 function show(at){
  const img=el('img',{class:'large'+(protect?' protected':''),src:images[at],alt:'갤러리 사진',...(protect?{draggable:'false'}:{})});
  let visual=img;
  if(protect){
   const stage=el('div',{class:'lightbox-stage protected'},img,el('div',{class:'lightbox-shield','aria-hidden':'true'}));
   const stop=e=>e.preventDefault();
   stage.addEventListener('contextmenu',stop);
   stage.addEventListener('dragstart',stop);
   stage.addEventListener('gesturestart',stop);
   stage.addEventListener('gesturechange',stop);
   stage.addEventListener('touchmove',e=>{if(e.touches&&e.touches.length>1)e.preventDefault()},{passive:false});
   stage.addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false});
   visual=stage;
  }
  modal('사진 '+(at+1)+' / '+images.length,visual,el('div',{class:'actions'},btn('이전',()=>show(at-1),{disabled:at===0}),btn('다음',()=>show(at+1),{disabled:at===images.length-1})));
 }
 show(i);
}
function permanentLink(){const u=new URL('./',location.href);u.searchParams.set('card',record.share.id);return u.href}
function link(){
 if(record?.share?.slug)return new URL('./'+encodeURIComponent(record.share.slug),location.href).href;
 return permanentLink();
}
function sharedDialog(){
 const url=link(),perm=permanentLink(),hasSlug=Boolean(record?.share?.slug);
 const input=el('input',{readonly:true,value:url,'aria-label':'하객용 링크'});
 const qr=qrCanvas(url,7);qr.className='qr-preview share-qr-mini';
 const fname='invito-qr-'+(record?.share?.slug||record?.share?.id||'card')+'.png';
 modal('청첩장을 저장했어요',
  el('p',{},'아래 링크를 하객에게 보내 주세요.'),
  input,
  hasSlug&&el('div',{class:'share-perm-row'},el('small',{class:'muted'},'고유 링크도 계속 열려요: '+perm),btn('고유 링크 복사',()=>copy(perm),{class:'mini-reset'})),
  el('div',{class:'actions'},
   btn('링크 복사',()=>copy(url),{class:'primary'}),
   btn('청첩장 열기',()=>window.open(url,'_blank','noopener')),
   btn('보내기',async()=>{if(!navigator.share)return copy(url);try{await navigator.share({title:s.shareTitle||'결혼식에 초대합니다',text:s.shareText||'',url})}catch(e){if(e.name!=='AbortError')toast(e.message)}}),
   btn(record?.share?.login?'비밀번호 변경':'관리자 이름·비밀번호 설정',()=>credentialDialog(record?.share?.login?'change':'set'))),
  el('div',{class:'share-qr-box'},qr,btn('QR 이미지 저장 (PNG)',()=>download(qrCanvas(url,16).toDataURL('image/png'),fname))));
}
async function publish(opts={}){
 if(busy)return false;busy=true;$('save').disabled=true;const submit=body.querySelector('button.primary');if(submit)submit.disabled=true;
 try{
  const before=s;
  let prep=s;
  if(s.shareMode!=='사진 없이'){
   const src=s.shareMode==='다른 사진'?s.sharePhoto:s.coverPhoto;
   if(src&&(s.shareRatio&&s.shareRatio!=='기본'||Number(s.sharePosX??50)!==50||Number(s.sharePosY??50)!==50)){
    try{const rendered=await renderShareCover(src,s.shareRatio,s.sharePosX,s.sharePosY);prep={...s,shareRendered:rendered}}catch{prep={...s,shareRendered:''}}
   }else if(s.shareRendered){prep={...s,shareRendered:''}}
  }else if(s.shareRendered){prep={...s,shareRendered:''}}
  const hoisted=await hoistMedia(prep);if(s===before)s=hoisted;
  const payload=hoisted;await saveLocal();const previous=record.share;
  const req=await api(previous?'/'+previous.id:'',previous?'PUT':'POST',{data:payload,version:previous?.version},previous?.owner);
  record={...record,share:{...previous,...req}};dirty=s!==payload;await saveLocal();status();
  if(!opts.deferDialog)sharedDialog();
  return true;
 }catch(err){modal('저장할 수 없어요',el('p',{},err.message),el('div',{class:'actions'},btn('다시 시도',()=>publish(opts),{class:'primary'})));return false}finally{busy=false;$('save').disabled=false}
}
function save(){
 if(record.share&&!dirty)return sharedDialog();
 if(!record.share)return credentialDialog('publish');
 modal('공유본에 수정 내용 반영',el('p',{},'기존 하객 링크에 지금 편집한 내용을 반영합니다.'),el('div',{class:'actions'},btn('수정 내용 저장',publish,{class:'primary'}),btn('편집 계속',()=>dlg.close())));
}
async function loadRecord(r){
 record=r;s=normalizeState(r.data);dirty=!r.published;undo=[];redo=[];localStorage.setItem('lalaland-active',r.id);stopMusic();render([]);window.scrollTo(0,0);$('screen').scrollTop=0;
}
function normalizeLoginName(raw){return String(raw||'').trim().toLowerCase()}
function loginNameError(raw){
 const name=normalizeLoginName(raw);
 if(!name)return '관리자 이름을 입력해 주세요.';
 if(name.length<2||name.length>30)return '관리자 이름은 2~30자로 입력해 주세요.';
 if(!/^[0-9a-z가-힣]+$/.test(name))return '관리자 이름은 한글, 영문, 숫자만 사용할 수 있어요.';
 return '';
}
async function rememberLogin(name){
 if(!record?.share)return;
 record={...record,share:{...record.share,login:name}};
 await saveLocal();
}
async function saveCredentials(name,password,confirm){
 if(!record?.share?.owner)throw Error('먼저 청첩장을 저장해 주세요.');
 const res=await cardCredentials(record.share.id,'PUT',{name,password,confirm},record.share.owner);
 await rememberLogin(res.name||normalizeLoginName(name));
 return res;
}
function credentialDialog(mode='set'){
 const changing=mode==='change'||Boolean(record?.share?.login);
 const publishing=mode==='publish';
 const name=el('input',{type:'text',maxlength:30,value:record?.share?.login||'',placeholder:'예: minsu2027','aria-label':'관리자 이름',autocomplete:'username'});
 const pw=el('input',{type:'password',maxlength:72,placeholder:'6자 이상','aria-label':'비밀번호',autocomplete:changing?'new-password':'new-password'});
 const confirm=el('input',{type:'password',maxlength:72,placeholder:'비밀번호를 한 번 더 입력해 주세요.','aria-label':'비밀번호 확인',autocomplete:'new-password'});
 const statusEl=el('small',{class:'muted login-status'},'');
 const err=el('p',{class:'transfer-error',hidden:true});
 const checkBtn=btn('중복 확인',async()=>{
  const problem=loginNameError(name.value);
  if(problem){statusEl.className='login-status err';statusEl.textContent=problem;return}
  checkBtn.disabled=true;statusEl.className='login-status muted';statusEl.textContent='확인 중…';
  try{
   const res=await checkLoginName(normalizeLoginName(name.value),record?.share?.id||'');
   statusEl.className='login-status '+(res.available?'ok':'err');
   statusEl.textContent=res.available?'사용할 수 있는 관리자 이름이에요.':(res.error||'이미 사용 중인 관리자 이름이에요.');
  }catch(e){statusEl.className='login-status err';statusEl.textContent=e.message}
  finally{checkBtn.disabled=false}
 });
 const submit=btn(publishing?'저장하고 링크 만들기':changing?'비밀번호 저장':'설정하기',async()=>{
  err.hidden=true;
  const problem=changing?'':loginNameError(name.value);
  if(problem){err.hidden=false;err.textContent=problem;return}
  if(pw.value.length<6){err.hidden=false;err.textContent='비밀번호는 6자 이상이어야 해요.';return}
  if(pw.value!==confirm.value){err.hidden=false;err.textContent='비밀번호가 서로 달라요.';return}
  submit.disabled=true;
  try{
   if(!changing){
    const chk=await checkLoginName(normalizeLoginName(name.value),record?.share?.id||'');
    if(!chk.available)throw Error(chk.error||'이미 사용 중인 관리자 이름이에요.');
   }
   if(publishing){
    const ok=await publish({deferDialog:true});
    if(!ok)return;
   }
   await saveCredentials(changing?(record.share.login||name.value):name.value,pw.value,confirm.value);
   if(publishing)sharedDialog();
   else{dlg.close();toast(changing?'비밀번호를 바꿨어요.':'관리자 이름과 비밀번호를 저장했어요.')}
  }catch(e){err.hidden=false;err.textContent=e.message}
  finally{submit.disabled=false}
 },{class:'primary'});
 modal(publishing?'청첩장 저장':changing?'비밀번호 변경':'관리자 이름·비밀번호 설정',
  el('p',{},publishing?'저장하면 하객용 링크가 만들어집니다. 다른 기기에서 수정하려면 관리자 이름과 비밀번호를 정해 주세요.':changing?'새 비밀번호를 입력해 주세요. 다른 기기에서는 관리자 이름과 이 비밀번호로 로그인합니다.':'다른 기기에서도 이 청첩장을 수정하려면 관리자 이름과 비밀번호를 설정해 주세요.'),
  !changing&&el('label',{class:'field'},'관리자 이름',el('div',{class:'slug-row'},name,checkBtn)),
  !changing&&statusEl,
  changing&&el('p',{class:'muted'},'관리자 이름: '+(record?.share?.login||'')),
  el('label',{class:'field'},'비밀번호',pw),
  el('label',{class:'field'},'비밀번호 확인',confirm),
  err,
  el('div',{class:'actions'},submit,btn(publishing?'편집 계속':'닫기',()=>dlg.close())));
 name.focus();
}
async function openCredentialAction(r){
 const rec=r||record;
 if(!rec?.share?.owner){
  modal('관리자 이름·비밀번호 설정',
   el('p',{},'이 기기에만 저장된 청첩장은 아직 로그인 정보를 만들 수 없어요. 먼저 저장해 주세요.'),
   el('div',{class:'actions'},btn('저장하기',async()=>{if(rec&&record?.id!==rec.id)await loadRecord(rec);save()},{class:'primary'}),btn('닫기',()=>dlg.close())));
  return;
 }
 if(record?.id!==rec.id)await loadRecord(rec);
 try{
  const st=await cardCredentials(rec.share.id,'GET',null,rec.share.owner);
  if(st.set)await rememberLogin(st.name);
  credentialDialog(st.set?'change':'set');
 }catch(e){toast(e.message)}
}
async function maybePromptCredentials(){
 if(mode!=='edit'||!record?.share?.owner)return;
 try{
  const st=await cardCredentials(record.share.id,'GET',null,record.share.owner);
  if(st.set){await rememberLogin(st.name);return}
  modal('관리자 이름·비밀번호 설정',
   el('p',{},'다른 기기에서도 이 청첩장을 수정하려면 관리자 이름과 비밀번호를 설정해 주세요.'),
   el('div',{class:'actions'},btn('설정하기',()=>credentialDialog('set'),{class:'primary'}),btn('나중에',()=>dlg.close())));
 }catch{}
}
async function importFromLogin(name,password){
 let res;
 try{res=await adminLogin(name,password)}
 catch(e){throw Error(e.message||'이름 또는 비밀번호가 올바르지 않아요.')}
 if(!res?.data||typeof res.data!=='object'||!res.id||!res.owner)throw Error('청첩장을 불러올 수 없어요.');
 const all=await drafts();
 const existing=all.find(r=>r.share&&r.share.id===res.id);
 const next={id:existing?.id||crypto.randomUUID(),updated:Date.now(),data:normalizeState(res.data),share:{id:res.id,owner:res.owner,version:res.version,slug:res.slug||res.data.shareSlug||'',login:res.name||normalizeLoginName(name)},published:true};
 await persist(next);
 await loadRecord(next);
}
function importDialog(){
 const name=el('input',{type:'text',maxlength:30,placeholder:'관리자 이름','aria-label':'관리자 이름',autocomplete:'username'});
 const pw=el('input',{type:'password',maxlength:72,placeholder:'비밀번호','aria-label':'비밀번호',autocomplete:'current-password'});
 const err=el('p',{class:'transfer-error',hidden:true});
 const submit=btn('로그인',async()=>{
  submit.disabled=true;err.hidden=true;
  try{await importFromLogin(name.value,pw.value);dlg.close();toast('청첩장을 불러왔어요.')}
  catch(e){err.hidden=false;err.textContent=e.message}
  finally{submit.disabled=false}
 },{class:'primary'});
 modal('다른 기기에서 불러오기 (로그인)',
  el('p',{},'저장할 때 정한 관리자 이름과 비밀번호를 입력하면 이 기기에서 이어서 수정할 수 있어요.'),
  el('label',{class:'field'},'관리자 이름',name),
  el('label',{class:'field'},'비밀번호',pw),
  err,
  el('div',{class:'actions'},submit,btn('취소',()=>dlg.close())));
 name.focus();
}
function libraryItem(r){
 return el('div',{class:'library-item'},
  btn((r.data.groom||'신랑')+' · '+(r.data.bride||'신부')+'　'+r.data.date+'\n'+(r.share?'공유 링크 있음':'이 기기에 저장됨'),async()=>{await loadRecord(r);dlg.close()},{class:'library-card'}),
  r.share&&btn(r.share.login?'비밀번호 변경':'관리자 이름·비밀번호 설정',()=>openCredentialAction(r),{class:'library-move'}));
}
async function library(){
 if(busy)return;await saveLocal();const all=await drafts();
 modal('내 청첩장',...all.map(libraryItem),el('div',{class:'actions'},btn('다른 기기에서 불러오기 (로그인)',importDialog),btn('+ 새 청첩장',async()=>{await loadRecord(fresh());await saveLocal();dlg.close()},{class:'primary'})));
}
async function responses(){
 if(!record?.share)return modal('받은 응답',el('p',{},'청첩장을 저장하고 하객용 링크를 보내면 여기에 응답이 모입니다.'));
 const n=modal('받은 응답',el('p',{},'불러오는 중…'));
 try{
  const {items}=await api('/'+record.share.id+'/responses','GET',null,record.share.owner);
  if(n!==modalSession)return;
  const m=summary(items);
  const stats=[['참석',m.yes+'명 응답'],['총 인원',m.guests+'명'],['불참',m.no],['식사',m.meal],['버스',m.bus],['방명록',m.book]];
  if(m.shuttle)stats.push(['셔틀',m.shuttle]);
  if(m.reception)stats.push(['피로연',m.reception]);
  if(m.afterparty)stats.push(['애프터파티',m.afterparty]);
  const delOwner=async item=>{
   if(!item.id)return;
   try{
    await api('/'+record.share.id+'/responses/'+item.id,'DELETE',null,record.share.owner);
    toast('응답을 삭제했어요.');
    responses();
   }catch(e){toast(e.message)}
  };
  modal('받은 응답',
   el('div',{class:'rsvp-summary'},...stats.map(([k,v])=>el('div',{},el('small',{},k),el('b',{},String(v))))),
   btn('엑셀(CSV) 내려받기',()=>download(URL.createObjectURL(new Blob([csv(items)],{type:'text/csv;charset=utf-8'})),'invito-응답-'+new Date().toISOString().slice(0,10)+'.csv'),{class:'primary'}),
   ...(items.length?items.map(x=>el('div',{class:'reply'},
    el('div',{class:'reply-head'},el('b',{},x.name),x.id&&btn('삭제',()=>delOwner(x),{class:'reply-del'})),
    x.kind==='snap'?el('img',{class:'large',src:x.message,alt:'하객 사진'}):el('p',{},x.message),
    el('small',{},x.kind==='snap'?'하객 사진':x.kind==='book'?'방명록':'참석 응답 · '+x.guests+'명'))):[el('p',{},'아직 받은 응답이 없어요.')]));
 }catch(e){toast(e.message)}
}
async function guest(kind){
 const preview=mode!=='view',en=langOf(s)==='en',L=(ko,e)=>en?e:ko;
 const card=currentCardId();
 if(kind==='rsvp'&&!preview&&isRsvpDeadlinePassed(s.rsvpDeadline)){
  toast(L('참석 응답 기간이 마감되었어요.','RSVP is closed.'));
  return;
 }
 const name=el('input',{required:true,maxlength:40,placeholder:L('성함','Name'),'aria-label':L('성함','Name')});
 const seg=(label,opts)=>{const box=el('div',{class:'seg',role:'radiogroup','aria-label':label});let val=opts[0];opts.forEach((o,i)=>{const b=btn(o,()=>{val=o;box.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));box.dispatchEvent(new Event('change'))},{class:i?'':'active'});box.append(b)});box.value=()=>val;return el('div',{class:'field'},el('span',{},label),box)};
 const send=el('button',{type:'submit',class:'primary'},preview?L('보내기 (미리보기)','Send (preview)'):L('보내기','Send')),list=el('div');
 let form,collect;
 if(kind==='book'){
  const message=el('textarea',{required:true,maxlength:300,placeholder:L('축하 메시지','Your message'),'aria-label':L('축하 메시지','Message')});
  const pick=null;
  form=el('form',{},pick&&el('div',{class:'field'},el('span',{},L('마음에 드는 강아지 카드를 골라 주세요','Pick a puppy card')),pick),el('label',{class:'field'},L('성함','Name'),name),el('label',{class:'field'},L('축하 메시지','Message'),message),s.guestbookPrivate&&el('p',{class:'muted'},L('🔒 이 방명록은 신랑·신부만 볼 수 있어요.','🔒 Only the couple can read these messages.')),el('div',{class:'actions'},send));
  collect=()=>({message:message.value,guests:pick?pick.value():0});
  const dogSt=s.guestbookStyle==='강아지 카드'?stationeryWrite(s,{name,lang:langOf(s)}):null;
  if(dogSt){send.textContent=preview?L('마당에 놓기 (미리보기)','Post (preview)'):L('마당에 편지 놓기','Post to the garden');send.classList.add('dl-send');form=el('form',{class:'dl-form'},dogSt.node,s.guestbookPrivate&&el('p',{class:'muted'},L('🔒 이 방명록은 신랑·신부만 볼 수 있어요.','🔒 Only the couple can read these messages.')),el('div',{class:'actions'},send));collect=()=>({message:dogSt.message.value,guests:dogSt.value()})}
 }else{
  const attend=seg(L('참석 여부','Attendance'),[L('참석합니다','Attending'),L('참석이 어렵습니다','Can\'t make it')]);
  const side=seg(L('어느 쪽 하객인가요','Guest of'),[L('신랑측','Groom'),L('신부측','Bride')]);
  const useCompCount=Boolean(s.rsvpCompanionCount);
  const count=el('input',{type:'number',min:useCompCount?0:1,max:useCompCount?19:20,value:useCompCount?0:1,required:true,'aria-label':useCompCount?L('동행인 수','Companions'):L('참석 인원','Party size')});
  const countTotal=useCompCount?el('small',{class:'muted rsvp-total-hint'},L('본인 포함 총 1명','Total incl. you: 1')):null;
  if(useCompCount)count.addEventListener('input',()=>{const c=Math.max(0,Math.min(19,Math.trunc(Number(count.value)||0)));countTotal.textContent=L(`본인 포함 총 ${c+1}명`,`Total incl. you: ${c+1}`)});
  const countWrap=el('label',{class:'field'},useCompCount?L('동행인 수 (본인 제외)','Companions (excl. you)'):L('본인 포함 인원','Party size incl. you'),count,countTotal);
  const compNameIn=s.rsvpCompanionName?el('input',{type:'text',maxlength:80,placeholder:L('예: 김철수, 이영희','e.g. Jane Doe'),'aria-label':L('동행인 성함','Companion names')}):null;
  const compNameWrap=compNameIn?el('label',{class:'field'},L('동행인 성함','Companion names'),compNameIn):null;
  const meal=s.rsvpMeal?seg(L('식사','Meal'),[L('식사 O','Meal O'),L('식사 X','Meal X'),L('미정','Not sure')]):null;
  const mealAdults=s.rsvpMeal&&s.rsvpMealSplit?el('input',{type:'number',min:0,max:20,value:1,'aria-label':L('어른 식사 인원','Adult meals')}):null;
  const mealKids=s.rsvpMeal&&s.rsvpMealSplit?el('input',{type:'number',min:0,max:20,value:0,'aria-label':L('아이 식사 인원','Child meals')}):null;
  const mealSplitWrap=mealAdults?el('div',{class:'fields rsvp-meal-split'},el('label',{class:'field'},L('식사 · 어른','Meals · Adults'),mealAdults),el('label',{class:'field'},L('식사 · 아이','Meals · Children'),mealKids)):null;
  const mealWrap=meal?el('div',{class:'rsvp-group'},meal,mealSplitWrap):null;
  const shuttle=s.rsvpShuttle?seg(L('셔틀버스','Shuttle'),[L('셔틀 X','Shuttle X'),L('셔틀 O','Shuttle O')]):null;
  const bus=s.rsvpBus?seg(L('전세버스','Charter bus'),[L('버스 X','Bus X'),L('버스 O','Bus O')]):null;
  const reception=s.rsvpReception?seg(L('피로연 참석','Reception'),[L('피로연 X','Reception X'),L('피로연 O','Reception O')]):null;
  const afterparty=s.rsvpAfterparty?seg(L('애프터파티 참석','Afterparty'),[L('애프터파티 X','Afterparty X'),L('애프터파티 O','Afterparty O')]):null;
  const customMap=new Map(),customCollectors=[];
  for(const q of (s.rsvpQuestions||[])){
   if(!q.label||!q.label.trim())continue;
   if(q.type==='choice'&&Array.isArray(q.options)&&q.options.length){
    const opts=q.required?q.options:[L('선택 안 함','None'),...q.options];
    const node=seg(q.label+(q.required?' *':''),opts);
    customMap.set(q.id,node);
    customCollectors.push(()=>{const val=node.querySelector('.seg').value();return {label:q.label,answer:(!q.required&&val===opts[0])?'':val}});
   }else{
    const inp=el('input',{type:'text',maxlength:120,required:Boolean(q.required),placeholder:L('답변을 입력해 주세요','Your answer'),'aria-label':q.label});
    const node=el('label',{class:'field'},q.label+(q.required?' *':''),inp);
    customMap.set(q.id,node);
    customCollectors.push(()=>({label:q.label,answer:inp.value}));
   }
  }
  const blocks={attend,side,guests:countWrap,companion:compNameWrap,meal:mealWrap,shuttle,bus,reception,afterparty};
  const ordered=cleanRsvpOrder(s.rsvpOrder,s.rsvpQuestions).map(k=>blocks[k]||customMap.get(k)).filter(Boolean);
  form=el('form',{class:'rsvp-form'},
   s.rsvpDeadline&&el('p',{class:'muted'},L(`응답 마감일: ${s.rsvpDeadline.replaceAll('-','. ')}`,`RSVP deadline: ${s.rsvpDeadline}`)),
   el('label',{class:'field'},L('성함','Name'),name),
   ...ordered,
   el('div',{class:'actions'},send));
  const v=n=>n?n.querySelector('.seg').value():'';
  const syncEnabled=()=>{
   const no=v(attend).includes('어렵')||v(attend).toLowerCase().includes('make');
   count.disabled=no;
   if(compNameIn)compNameIn.disabled=no;
   const mealOff=no||(meal&&v(meal)!==L('식사 O','Meal O'));
   if(mealAdults)mealAdults.disabled=mealOff;
   if(mealKids)mealKids.disabled=mealOff;
   for(const grp of [mealWrap,shuttle,bus,reception,afterparty]){
    if(grp)grp.classList.toggle('is-disabled',no);
   }
  };
  attend.querySelector('.seg').addEventListener('change',syncEnabled);
  meal?.querySelector('.seg')?.addEventListener('change',syncEnabled);
  syncEnabled();
  collect=()=>{
   const no=count.disabled;
   const rawCount=Math.trunc(Number(count.value)||0);
   const totalGuests=no?0:(useCompCount?Math.max(1,Math.min(20,rawCount+1)):Math.max(1,Math.min(20,rawCount)));
   const mealVal=v(meal);
   const mealIsYes=mealVal===L('식사 O','Meal O');
   const msg=formatRsvpMessage({
    attend:v(attend),
    side:v(side),
    meal:mealVal,
    bus:v(bus),
    noAttend:no,
    companionCount:useCompCount?Math.max(0,Math.min(19,rawCount)):null,
    companionName:compNameIn?compNameIn.value:'',
    mealSplit:Boolean(mealAdults&&mealIsYes),
    mealAdults:mealAdults?mealAdults.value:null,
    mealKids:mealKids?mealKids.value:null,
    shuttle:v(shuttle),
    reception:v(reception),
    afterparty:v(afterparty),
    customAnswers:customCollectors.map(fn=>fn())
   });
   return {message:msg,guests:totalGuests};
  };
 }
 modal(kind==='book'?(s.guestbookStyle==='강아지 카드'?L('강아지 편지 쓰기','Puppy letter'):L('방명록','Guestbook')):L('참석 여부 전하기','RSVP'),preview?el('p',{class:'muted'},'미리보기예요. 실제 전송은 하객용 링크에서 돼요.'):'',form,list);
 if(kind==='book'&&s.guestbookStyle==='강아지 카드')stationery();
 if(kind==='book'&&!preview&&!s.guestbookPrivate&&s.guestbookStyle!=='강아지 카드'){
  const loadPopupList=async()=>{
   try{
    const res=await api('/'+encodeURIComponent(card)+'/responses');
    list.replaceChildren(...res.items.map(x=>el('div',{class:'reply'},
     el('div',{class:'reply-head'},el('b',{},x.name),s.guestbookHasAdmin&&x.id&&btn(L('삭제','Delete'),()=>promptAdminDelete(x,()=>{fillGuestbook($('paper').firstChild)}),{class:'reply-del'})),
     el('p',{},x.message))));
   }catch(e){toast(e.message)}
  };
  loadPopupList();
 }
 form.onsubmit=async e=>{e.preventDefault();const data=collect();
  if(hasProfanity(name.value+' '+data.message)){toast(L('따뜻한 말로 다시 적어 주세요. 부적절한 표현이 있어요.','Please keep it kind — some words aren\'t allowed.'));return}
  if(preview){toast('미리보기라 전송하지 않았어요.');dlg.close();return}
  send.disabled=true;try{await api('/'+encodeURIComponent(card)+'/responses','POST',{kind,name:name.value,...data});dlg.close();toast(L('전달했어요.','Sent. Thank you!'));if(kind==='book')fillGuestbook($('paper').firstChild)}catch(err){toast(err.message)}finally{send.disabled=false}};
}
async function snap(){
 if(mode!=='view')return modal('하객 사진',el('p',{},'하객은 공유 링크에서 예식 사진을 보낼 수 있어요.'));
 const name=el('input',{required:true,maxlength:40,'aria-label':'성함'}),file=el('input',{type:'file',required:true,accept:'image/*','aria-label':'사진'});
 const send=el('button',{type:'submit',class:'primary'},'사진 보내기');
 const form=el('form',{},el('label',{class:'field'},'성함',name),el('label',{class:'field'},'사진 한 장',file),el('div',{class:'actions'},send));
 modal('신랑·신부에게 사진 보내기',form);
 form.onsubmit=async e=>{e.preventDefault();send.disabled=true;try{const message=await imageFile(file.files[0]);await api('/'+encodeURIComponent(currentCardId())+'/responses','POST',{kind:'snap',name:name.value,message,guests:0});dlg.close();toast('사진을 전달했어요.')}catch(err){toast(err.message)}finally{send.disabled=false}};
}
function assist(){
 const p=$('assistantPanel');p.hidden=!p.hidden;$('assist').textContent=p.hidden?'✦ AI 켜기':'✦ 입력 도우미 끄기';if(p.hidden)return;
 const input=el('input',{placeholder:'신랑: 최현우 / 신부: 박가영','aria-label':'바꿀 내용'}),msg=el('p',{class:'muted'},'이름, 날짜, 시간, 색을 간단한 문장으로 입력하세요.');
 const form=el('form',{},input,el('button',{type:'submit'},'적용'));
 form.onsubmit=async e=>{
  e.preventDefault();const text=input.value.trim();if(!text)return;const submit=form.querySelector('button');submit.disabled=true;const previous=record.id;
  try{
   let updates=interpret(text,s);
   if(!Object.keys(updates).length){
    msg.textContent='AI가 문장을 정리하고 있어요…';
    const res=await fetch('./api/assist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text})});
    const result=await res.json();if(!res.ok)throw Error(result.error);updates=result.updates;
   }
   if(previous!==record.id)return;
   if(!Object.keys(updates).length){msg.textContent='이름, 예식 정보, 인사말 등 바꾸고 싶은 내용을 구체적으로 알려 주세요.';return}
   patch(updates,true);input.value='';msg.textContent='미리보기에 반영했어요. 되돌리기로 취소할 수 있습니다.';
  }catch(err){msg.textContent=err.message}finally{submit.disabled=false}
 };
 p.replaceChildren(el('h4',{},'말로 채우고 바꾸기'),msg,form);input.focus();
}

function applyTheme(){
 const dark=document.documentElement.getAttribute('data-theme')==='dark';
 const b=$('theme');if(!b)return;
 b.setAttribute('aria-checked',String(dark));
 b.setAttribute('aria-label',dark?'화이트 모드로 바꾸기':'다크 모드로 바꾸기');
 const meta=document.querySelector('meta[name=theme-color]');if(meta)meta.setAttribute('content',dark?'#111111':'#ffffff');
}
function toggleTheme(){
 const dark=document.documentElement.getAttribute('data-theme')!=='dark';
 if(dark)document.documentElement.setAttribute('data-theme','dark');
 else document.documentElement.removeAttribute('data-theme');
 try{localStorage.setItem('invito-theme',dark?'dark':'light')}catch(e){}
 applyTheme();
}
function stationery(){dlg.classList.add('stationery');dlg.addEventListener('close',()=>dlg.classList.remove('stationery'),{once:true})}
function readDog(note){
 const en=langOf(s)==='en';
 if(s.guestbookPrivate&&(mode==='view'||!note.ownerView))note={...note,locked:true};
 const del=mode==='view'&&s.guestbookHasAdmin&&note.id&&!note.sample?btn(en?'Delete':'삭제',()=>promptAdminDelete(note,()=>fillGuestbook($('paper').firstChild))):null;
 modal(en?'A puppy letter':'강아지 편지',stationeryRead(s,note,langOf(s)),el('div',{class:'actions'},del,btn(en?'Close':'닫기',()=>dlg.close(),{class:'primary dl-send'})));
 stationery();
}
function addSticker(kind,src,text){
 const list=Array.isArray(s.stickers)?s.stickers:[];if(list.length>=40)return toast('스티커는 40개까지 붙일 수 있어요.');
 const scr=$('screen'),root=$('paper').querySelector('.invitation');let sec='cover',y=50;
 if(root&&scr){const r=scr.getBoundingClientRect(),mid=r.top+r.height/2;for(const n of root.querySelectorAll(':scope>[data-sec]')){const b=n.getBoundingClientRect();if(b.top<=mid&&b.bottom>=mid){sec=n.dataset.sec;y=Math.round(Math.min(90,Math.max(10,(mid-b.top)/b.height*100)));break}}}
 const st={id:newId(),kind,sec,x:50+Math.round(Math.random()*16-8),y,size:kind==='img'?26:kind==='emoji'?14:16,rot:Math.round(Math.random()*20-10),...(src?{src}:{}),...(kind==='emoji'?{text:cleanEmoji(text)}:{})};if(kind==='emoji'&&!st.text)return toast('붙일 이모티콘을 입력해 주세요.');
 selectSticker(st.id);patch({stickers:[...list,st]},true);toast('붙였어요. 미리보기에서 끌어서 원하는 곳에 옮겨 보세요.');
}
function replayOpening(){
 if(s.openingType==='없음'&&s.mood==='없음'){toast('인트로 화면 또는 표지 글씨 등장을 먼저 선택해 주세요.');return}
 if(matchMedia('(max-width:760px)').matches&&!document.body.classList.contains('expanded'))expand(true,true);
 const scr=$('screen');if(scr)scr.scrollTop=0;
 paint(true,s.openingType!=='없음'?{opening:1}:null);
}
const act={state:()=>s,shareId:()=>record?.share?.id||'',shareSlug:()=>record?.share?.slug||'',readDog,addSticker,shareUrl:()=>record?.share?link():'',preview:previewExtra,patch,edit,copy,lightbox,save,guest,snap,responses,toast,credentials:()=>openCredentialAction(record),toggle:k=>{const hidden=s.hidden.includes(k)?s.hidden.filter(v=>v!==k):[...s.hidden,k];patch({hidden,...(k==='guestbook'?{guestbook:!hidden.includes('guestbook')}:{})},true)},pin:k=>patch({pinned:s.pinned.includes(k)?s.pinned.filter(v=>v!==k):[...s.pinned,k]},true),reorder:list=>patch({order:list},true),previewOpening:()=>expand(true),replayOpening,play:()=>playMusic(s).catch(()=>toast('음악을 재생할 수 없어요.')),stop:stopMusic};
applyTheme();$('theme').onclick=toggleTheme;$('save').onclick=save;$('library').onclick=library;$('brand').onclick=library;$('undo').onclick=()=>travel(undo,redo);$('redo').onclick=()=>travel(redo,undo);$('expand').onclick=()=>expand();$('mPreview').onclick=()=>expand(true);$('assist').onclick=assist;$('mAssist').onclick=()=>{if($('assistantPanel').hidden)assist();$('assistantPanel').scrollIntoView({block:'center'});$('assistantPanel').querySelector('input')?.focus()};
$('help').onclick=()=>modal('청첩장 사용법',el('p',{},'1. 오른쪽 꾸미기에서 템플릿, 색, 한글 글씨를 고르세요.\n2. 왼쪽 청첩장 구성에서 넣을 칸을 추가하고, 내용을 고치고, 끌어서 순서를 바꾸세요.\n3. 고정하면 그 칸은 제자리에 머뭅니다. 표지는 처음에 맨 위가 고정되어 있어요.\n4. 사용법 옆에서 화이트·다크 화면을 바꿀 수 있어요. 저장을 누르면 하객용 링크가 만들어집니다.'),el('div',{class:'actions'},btn('편집하기',()=>dlg.close(),{class:'primary'})));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlg.open&&document.body.classList.contains('expanded'))expand(false);if(mode!=='edit'||dlg.open||/INPUT|TEXTAREA/.test(e.target.tagName))return;if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();if(e.shiftKey)travel(redo,undo);else travel(undo,redo)}});
async function boot(){
 const cardId=currentCardId();
 if(cardId){
  mode='view';document.body.classList.add('public');
  try{
   const res=await api('/'+encodeURIComponent(cardId));
   s=normalizeState(res.data);
   document.title=s.shareTitle||s.groom+' ♥ '+s.bride+' 결혼합니다';
   if(s.noZoom)document.querySelector('meta[name=viewport]')?.setAttribute('content','width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no');
   paint(true);
   if(s.music!=='없음'){
    const b=btn('♫ 음악 재생',null,{class:'music-toggle'});
    const setPlaying=on=>{playing=on;b.textContent=on?'Ⅱ 음악 정지':'♫ 음악 재생'};
    b.onclick=async()=>{
     cancelAutoplay();
     try{if(playing){stopMusic();setPlaying(false)}else{await playMusic(s);setPlaying(true)}}
     catch{toast('음악을 재생할 수 없어요.')}
    };
    document.body.append(b);
    if(s.musicAutoplay)autoplayMusic(s,setPlaying);
   }
  }catch(err){$('paper').replaceChildren(el('div',{class:'error'},err.message))}
  return;
 }
 const all=await drafts();await loadRecord(all.find(r=>r.id===localStorage.getItem('lalaland-active'))||all[0]||fresh());
 await maybePromptCredentials();
}
boot().catch(err=>{toast('편집기를 열 수 없어요. '+err.message)});
