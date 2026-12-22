import {el,btn,groups,components,defaultState,normalizeState,moveUnpinned,labels} from './model.js';
import {panel} from './panels.js';
import {invitation} from './invite.js';
import {enhance} from './motion.js';
import {dogGarden,gardenItems,stationeryRead,stationeryWrite} from './garden.js';
import {enableStickerDrag,cleanEmoji,dogCard,newId,selectSticker} from './stickers.js';
import {mountExtras,hasProfanity,summary,csv,download} from './extras.js';
import {langOf} from './i18n.js';
import {persist,drafts,api,imageFile,hoistMedia} from './store.js';
import {interpret} from './assistant.js';
import {playMusic,stopMusic} from './music.js';
const $=id=>document.getElementById(id), dlg=$('dlg'), body=$('dlgBody');
let s=defaultState(),record=null,undo=[],redo=[],timer,toastTimer,dirty=false,busy=false,mode='edit',playing=false;
let modalSession=0,draftQueue=Promise.resolve();
const params=new URLSearchParams(location.search);
const fresh=()=>({id:crypto.randomUUID(),updated:Date.now(),data:defaultState(),share:null,published:false});
function toast(message){const n=$('notice');n.textContent=message;n.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.hidden=true,3200)}
function modal(name,...contents){
 modalSession++;dlg.querySelector('h2').textContent=name;body.replaceChildren(...contents);if(!dlg.open)dlg.showModal();return modalSession;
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
async function fillGuestbook(n){
 const box=n.querySelector('[data-guestbook]');if(!box)return;if(s.guestbookPrivate&&!box.classList.contains('dg-track'))return;
 if(box.classList.contains('dg-track')){const en=langOf(s)==='en';try{const {items}=await api('/'+encodeURIComponent(params.get('card'))+'/responses');const notes=items.filter(x=>x.kind==='book').slice(0,30);box.replaceChildren(...(notes.length?gardenItems(s,notes,{lang:langOf(s)}):[el('p',{class:'dg-empty'},en?'Be the first puppy in our garden!':'첫 번째 강아지 편지를 남겨 주세요.')]));box.closest('.dog-garden')?.refreshGarden?.()}catch{}return}
 try{const {items}=await api('/'+encodeURIComponent(params.get('card'))+'/responses');const dog=box.dataset.guestbook==='dog';const notes=items.filter(x=>x.kind==='book').slice(0,box.dataset.guestbook==='postit'||dog?12:5);
  box.replaceChildren(...(notes.length?notes.map(x=>dog?dogCard(s,{name:x.name,message:x.message,v:x.guests,created:x.created}):el('div',{class:'gb-item'},el('p',{},x.message),el('b',{},x.name))):[el('p',{class:'gb-private'},langOf(s)==='en'?'Be the first to leave a note.':'첫 번째 축하 메시지를 남겨 주세요.')]))}catch{}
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
function link(){const u=new URL('./',location.href);u.searchParams.set('card',record.share.id);return u.href}
function sharedDialog(){
 const url=link(),input=el('input',{readonly:true,value:url,'aria-label':'하객용 링크'});
 modal('청첩장을 저장했어요',el('p',{},'아래 링크를 하객에게 보내 주세요.'),input,el('div',{class:'actions'},btn('링크 복사',()=>copy(url),{class:'primary'}),btn('청첩장 열기',()=>window.open(url,'_blank','noopener')),btn('보내기',async()=>{if(!navigator.share)return copy(url);try{await navigator.share({title:s.shareTitle||'결혼식에 초대합니다',text:s.shareText||'',url})}catch(e){if(e.name!=='AbortError')toast(e.message)}})));
}
async function publish(){
 if(busy)return;busy=true;$('save').disabled=true;const submit=body.querySelector('button.primary');if(submit)submit.disabled=true;
 try{
  const before=s,hoisted=await hoistMedia(s);if(s===before)s=hoisted;
  const payload=hoisted;await saveLocal();const previous=record.share;
  const req=await api(previous?'/'+previous.id:'',previous?'PUT':'POST',{data:payload,version:previous?.version},previous?.owner);
  record={...record,share:{...previous,...req}};dirty=s!==payload;await saveLocal();status();sharedDialog();
 }catch(err){modal('저장할 수 없어요',el('p',{},err.message),el('div',{class:'actions'},btn('다시 시도',publish,{class:'primary'})))}finally{busy=false;$('save').disabled=false}
}
function save(){
 if(record.share&&!dirty)return sharedDialog();
 modal(record.share?'공유본에 수정 내용 반영':'청첩장 저장',el('p',{},record.share?'기존 하객 링크에 지금 편집한 내용을 반영합니다.':'저장하면 하객용 링크가 만들어집니다. 링크를 받은 사람은 청첩장에 표시한 이름, 사진과 연락처 등을 볼 수 있어요.'),el('div',{class:'actions'},btn(record.share?'수정 내용 저장':'저장하고 링크 만들기',publish,{class:'primary'}),btn('편집 계속',()=>dlg.close())));
}
async function loadRecord(r){
 record=r;s=normalizeState(r.data);dirty=!r.published;undo=[];redo=[];localStorage.setItem('lalaland-active',r.id);stopMusic();render([]);window.scrollTo(0,0);$('screen').scrollTop=0;
}
async function library(){
 if(busy)return;await saveLocal();const all=await drafts();modal('내 청첩장',...all.map(r=>btn((r.data.groom||'신랑')+' · '+(r.data.bride||'신부')+'　'+r.data.date+'\n'+(r.share?'공유 링크 있음':'이 기기에 저장됨'),async()=>{await loadRecord(r);dlg.close()},{class:'library-card'})),el('div',{class:'actions'},btn('+ 새 청첩장',async()=>{await loadRecord(fresh());await saveLocal();dlg.close()},{class:'primary'})));
}
async function responses(){
 if(!record?.share)return modal('받은 응답',el('p',{},'청첩장을 저장하고 하객용 링크를 보내면 여기에 응답이 모입니다.'));
 const n=modal('받은 응답',el('p',{},'불러오는 중…'));
 try{const {items}=await api('/'+record.share.id+'/responses','GET',null,record.share.owner);if(n!==modalSession)return;const m=summary(items);modal('받은 응답',el('div',{class:'rsvp-summary'},...[['참석',m.yes+'명 응답'],['총 인원',m.guests+'명'],['불참',m.no],['식사',m.meal],['버스',m.bus],['방명록',m.book]].map(([k,v])=>el('div',{},el('small',{},k),el('b',{},String(v))))),btn('엑셀(CSV) 내려받기',()=>download(URL.createObjectURL(new Blob([csv(items)],{type:'text/csv;charset=utf-8'})),'invito-응답-'+new Date().toISOString().slice(0,10)+'.csv'),{class:'primary'}),...(items.length?items.map(x=>el('div',{class:'reply'},el('b',{},x.name),x.kind==='snap'?el('img',{class:'large',src:x.message,alt:'하객 사진'}):el('p',{},x.message),el('small',{},x.kind==='snap'?'하객 사진':x.kind==='book'?'방명록':'참석 응답 · '+x.guests+'명'))):[el('p',{},'아직 받은 응답이 없어요.')]))}catch(e){toast(e.message)}
}
async function guest(kind){
 const preview=mode!=='view',en=langOf(s)==='en',L=(ko,e)=>en?e:ko;
 const card=params.get('card');const name=el('input',{required:true,maxlength:40,placeholder:L('성함','Name'),'aria-label':L('성함','Name')});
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
  const attend=seg(L('참석 여부','Attendance'),[L('참석합니다','Attending'),L('참석이 어렵습니다','Can\'t make it')]),side=seg(L('어느 쪽 하객인가요','Guest of'),[L('신랑측','Groom'),L('신부측','Bride')]);
  const count=el('input',{type:'number',min:1,max:20,value:1,required:true,'aria-label':L('참석 인원','Party size')});
  const meal=s.rsvpMeal&&seg(L('식사','Meal'),[L('식사 O','Meal O'),L('식사 X','Meal X'),L('미정','Not sure')]);
  const bus=s.rsvpBus&&seg(L('대절버스','Shuttle bus'),[L('버스 X','Bus X'),L('버스 O','Bus O')]);
  form=el('form',{class:'rsvp-form'},el('label',{class:'field'},L('성함','Name'),name),attend,side,el('label',{class:'field'},L('본인 포함 인원','Party size incl. you'),count),meal,bus,el('div',{class:'actions'},send));
  attend.querySelector('.seg').addEventListener('change',()=>{const no=attend.querySelector('.seg').value().includes('어렵')||attend.querySelector('.seg').value().includes('make');count.disabled=no});
  const v=n=>n?n.querySelector('.seg').value():'';
  collect=()=>{const no=count.disabled;return {message:[v(attend),v(side),no?'':v(meal),no?'':v(bus)].join(' · '),guests:no?0:+count.value}};
 }
 modal(kind==='book'?(s.guestbookStyle==='강아지 카드'?L('강아지 편지 쓰기','Puppy letter'):L('방명록','Guestbook')):L('참석 여부 전하기','RSVP'),preview?el('p',{class:'muted'},'미리보기예요. 실제 전송은 하객용 링크에서 돼요.'):'',form,list);
 if(kind==='book'&&s.guestbookStyle==='강아지 카드')stationery();
 if(kind==='book'&&!preview&&!s.guestbookPrivate&&s.guestbookStyle!=='강아지 카드'){try{const res=await api('/'+card+'/responses');list.append(...res.items.map(x=>el('div',{class:'reply'},el('b',{},x.name),el('p',{},x.message))))}catch(e){toast(e.message)}}
 form.onsubmit=async e=>{e.preventDefault();const data=collect();
  if(hasProfanity(name.value+' '+data.message)){toast(L('따뜻한 말로 다시 적어 주세요. 부적절한 표현이 있어요.','Please keep it kind — some words aren\'t allowed.'));return}
  if(preview){toast('미리보기라 전송하지 않았어요.');dlg.close();return}
  send.disabled=true;try{await api('/'+card+'/responses','POST',{kind,name:name.value,...data});dlg.close();toast(L('전달했어요.','Sent. Thank you!'));if(kind==='book')fillGuestbook($('paper').firstChild)}catch(err){toast(err.message)}finally{send.disabled=false}};
}
async function snap(){
 if(mode!=='view')return modal('하객 사진',el('p',{},'하객은 공유 링크에서 예식 사진을 보낼 수 있어요.'));
 const name=el('input',{required:true,maxlength:40,'aria-label':'성함'}),file=el('input',{type:'file',required:true,accept:'image/*','aria-label':'사진'});
 const send=el('button',{type:'submit',class:'primary'},'사진 보내기');
 const form=el('form',{},el('label',{class:'field'},'성함',name),el('label',{class:'field'},'사진 한 장',file),el('div',{class:'actions'},send));
 modal('신랑·신부에게 사진 보내기',form);
 form.onsubmit=async e=>{e.preventDefault();send.disabled=true;try{const message=await imageFile(file.files[0]);await api('/'+params.get('card')+'/responses','POST',{kind:'snap',name:name.value,message,guests:0});dlg.close();toast('사진을 전달했어요.')}catch(err){toast(err.message)}finally{send.disabled=false}};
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
function readDog(note){const en=langOf(s)==='en';if(s.guestbookPrivate&&(mode==='view'||!note.ownerView))note={...note,locked:true};modal(en?'A puppy letter':'강아지 편지',stationeryRead(s,note,langOf(s)),el('div',{class:'actions'},btn(en?'Close':'닫기',()=>dlg.close(),{class:'primary dl-send'})));stationery()}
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
const act={state:()=>s,readDog,addSticker,shareUrl:()=>record?.share?link():'',preview:previewExtra,patch,edit,copy,lightbox,save,guest,snap,responses,toast,toggle:k=>{const hidden=s.hidden.includes(k)?s.hidden.filter(v=>v!==k):[...s.hidden,k];patch({hidden,...(k==='guestbook'?{guestbook:!hidden.includes('guestbook')}:{})},true)},pin:k=>patch({pinned:s.pinned.includes(k)?s.pinned.filter(v=>v!==k):[...s.pinned,k]},true),reorder:list=>patch({order:list},true),previewOpening:()=>expand(true),replayOpening,play:()=>playMusic(s).catch(()=>toast('음악을 재생할 수 없어요.')),stop:stopMusic};
applyTheme();$('theme').onclick=toggleTheme;$('save').onclick=save;$('library').onclick=library;$('brand').onclick=library;$('undo').onclick=()=>travel(undo,redo);$('redo').onclick=()=>travel(redo,undo);$('expand').onclick=()=>expand();$('mPreview').onclick=()=>expand(true);$('assist').onclick=assist;$('mAssist').onclick=()=>{if($('assistantPanel').hidden)assist();$('assistantPanel').scrollIntoView({block:'center'});$('assistantPanel').querySelector('input')?.focus()};
$('help').onclick=()=>modal('청첩장 사용법',el('p',{},'1. 오른쪽 꾸미기에서 템플릿, 색, 한글 글씨를 고르세요.\n2. 왼쪽 청첩장 구성에서 넣을 칸을 추가하고, 내용을 고치고, 끌어서 순서를 바꾸세요.\n3. 고정하면 그 칸은 제자리에 머뭅니다. 표지는 처음에 맨 위가 고정되어 있어요.\n4. 사용법 옆에서 화이트·다크 화면을 바꿀 수 있어요. 저장을 누르면 하객용 링크가 만들어집니다.'),el('div',{class:'actions'},btn('편집하기',()=>dlg.close(),{class:'primary'})));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlg.open&&document.body.classList.contains('expanded'))expand(false);if(mode!=='edit'||dlg.open||/INPUT|TEXTAREA/.test(e.target.tagName))return;if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();if(e.shiftKey)travel(redo,undo);else travel(undo,redo)}});
async function boot(){
 if(params.has('card')){
  mode='view';document.body.classList.add('public');try{const res=await api('/'+encodeURIComponent(params.get('card')));s=normalizeState(res.data);document.title=s.shareTitle||s.groom+' ♥ '+s.bride+' 결혼합니다';if(s.noZoom)document.querySelector('meta[name=viewport]')?.setAttribute('content','width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no');paint(true);
  if(s.music!=='없음'){const b=btn('♫ 음악 재생',async()=>{try{if(playing)stopMusic();else await playMusic(s);playing=!playing;b.textContent=playing?'Ⅱ 음악 정지':'♫ 음악 재생'}catch{toast('음악을 재생할 수 없어요.')}},{class:'music-toggle'});document.body.append(b)}
  }catch(err){$('paper').replaceChildren(el('div',{class:'error'},err.message))}return;
 }
 const all=await drafts();await loadRecord(all.find(r=>r.id===localStorage.getItem('lalaland-active'))||all[0]||fresh());
}
boot().catch(err=>{toast('편집기를 열 수 없어요. '+err.message)});
