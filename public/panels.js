import {el,btn,labels,order,titles,templates,visibleTemplateIds,templatePresets,defaultState,bgPics,palettes,fonts,bodyFonts,tracks,TYPE_MIN,TYPE_MAX,COVER_X_MIN,COVER_X_MAX,COVER_Y_MIN,COVER_Y_MAX,COVER_SIZE_MIN,COVER_SIZE_MAX,PHOTO_ZOOM_MIN,PHOTO_ZOOM_MAX,AIRY_FADE_MIN,AIRY_FADE_MAX,AIRY_FADE_DEFAULT,INFO_SIZE_MIN,INFO_SIZE_MAX,INFO_TRACK_MIN,INFO_TRACK_MAX,INFO_LEAD_MIN,INFO_LEAD_MAX,COVER_WEIGHTS,COVER_TRACK_MIN,COVER_TRACK_MAX,COVER_LEAD_MIN,COVER_LEAD_MAX,OPENING_TEXT_MAX,OPENING_FONT_MIN,OPENING_FONT_MAX,OPENING_SPEED_MIN,OPENING_SPEED_MAX,OPENING_DUR_MIN,OPENING_DUR_MAX,MIN_PHOTO_PX,INVITATION_STYLES,INVITATION_ALIGNS,PARENTS_LAYOUTS,MAP_OFFSET_MIN,MAP_OFFSET_MAX,CALENDAR_STYLES,GALLERY_LAYOUTS,EXTRA_DAYS_MAX,GUESTBOOK_STYLES,RSVP_QUESTIONS_MAX,SHARE_RATIOS,SHARE_RATIO_META,QUIZ_MAX_ITEMS,QUIZ_MIN_OPTIONS,QUIZ_MAX_OPTIONS,QUIZ_QUESTION_MAX,QUIZ_OPTION_MAX,QUIZ_EXPLANATION_MAX,QUIZ_RESULT_MSG_MAX,DEFAULT_QUIZ_RESULTS,QUIZ_TYPES,QUIZ_WIN_RULES,DEFAULT_QUIZ_BODY,playableQuizItems,coverFonts,coverTypeOf,airyFadeDepthOf,photoFitOf,defaultPhotoFit,moveGalleryItem,cleanInfoStyle,infoSizeOf,cleanCoverTextStyle,coverIsBrideFirst,openingConfig,isLowResolution,parseAccountBody,formatAccountBody,cleanNameColors,isParentsBeforeInvitation,setInvitationParentsOrder,resolveCalendarLang,mapOffsetOf,galleryFitOf,defaultGalleryFit,cleanGalleryFit,moveGalleryState,removeGalleryState,cleanRsvpOrder,isSupportedAudioFile,normalizeAudioDataUrl,validateSlug,isRsvpDeadlinePassed,cleanQuizItems,cleanQuizResults,moveQuizItem} from './model.js';
import {imageFileWithMeta,checkSlugApi} from './store.js';
import {greetingSamples,noticeSamples,interviewSamples,wreathSamples,quizSamples} from './samples.js';
import {encodeLetter,qrCanvas,download} from './extras.js';
import {EMOJI_QUICK,cleanEmoji,STICKERS,stickerKeys,stickerImage,selectedSticker,selectSticker} from './stickers.js';
let coverStyleTab='name';
let coverStyleOpen=false;
let galleryFitIdx=-1;
let quizEditIdx=-1;
const GAL_MAX=30;
const GAL_UPLOAD_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4"/><path d="m7.5 8.5 4.5-4.5 4.5 4.5"/><path d="M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16"/></svg>';
const GAL_DRAG_SVG='<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="3.5" r="1.3"/><circle cx="10.5" cy="3.5" r="1.3"/><circle cx="5.5" cy="8" r="1.3"/><circle cx="10.5" cy="8" r="1.3"/><circle cx="5.5" cy="12.5" r="1.3"/><circle cx="10.5" cy="12.5" r="1.3"/></svg>';
const GAL_TRASH_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16"/><path d="M9.5 4h5a1 1 0 0 1 1 1v2h-7V5a1 1 0 0 1 1-1Z"/><path d="M6.5 7l.8 11.4A1.6 1.6 0 0 0 8.9 20h6.2a1.6 1.6 0 0 0 1.6-1.6L17.5 7"/><path d="M10 11v5"/><path d="M14 11v5"/></svg>';
export function panel(id,s,act){
 const box=el('div',{class:'panel'}), add=(...nodes)=>box.append(...nodes.filter(n=>n!=null&&n!==false));
 const change=(k,v,refresh=false)=>act.patch({[k]:v},refresh);
 function field(k,name,type='text',placeholder='',attrs={}){
  const area=type==='textarea';
  const n=el(area?'textarea':'input',{...(!area?{type}:{}),placeholder,...attrs,value:s[k]??'',oninput:e=>change(k,type==='range'?Number(e.target.value):e.target.value)});
  return el('label',{class:'field'},name,n);
 }
 function choice(k,values){return el('div',{class:'choices'},...values.map(v=>btn(v,()=>change(k,v,true),{class:(s[k]===v?'active':'')})))}
 function bgPick(k){return el('div',{class:'bg-pick',role:'radiogroup'},...bgPics.map(([v,name])=>{const b=btn([el('i',{class:'bg-thumb bg-'+v}),el('small',{},name)],()=>change(k,v,true),{class:'bg-opt'+(s[k]===v?' active':''),role:'radio','aria-checked':String(s[k]===v)});return b}))}
 function check(k,name){return el('label',{class:'check'},el('input',{type:'checkbox',checked:s[k],onchange:e=>change(k,e.target.checked,true)}),name)}
 const h=t=>el('h4',{},t);
 const samples=(label,names,pick)=>el('div',{class:'samples'},el('small',{},label),...names.map(n=>btn(n,()=>pick(n),{class:'sample'})));
 function list(k,fields,blank){
  return el('div',{},...s[k].map((it,i)=>{const update=(name,v)=>change(k,act.state()[k].map((x,j)=>i===j?{...x,[name]:v}:x));
   return el('div',{class:'note'},...fields.map(([f,label,type])=>el('label',{class:'field'},label,el(type==='textarea'?'textarea':'input',{...(type&&type!=='textarea'?{type}:{}),value:it[f]||'',oninput:e=>update(f,e.target.value)}))),btn('빼기',()=>change(k,act.state()[k].filter((_,j)=>i!==j),true)));
  }),btn('+ 더하기',()=>change(k,[...act.state()[k],{...blank}],true)));
 }
 function bindPhotoDrop(zone,onFiles){
  let depth=0;
  zone.addEventListener('dragenter',e=>{e.preventDefault();depth++;zone.classList.add('drag-over')});
  zone.addEventListener('dragover',e=>{e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect='copy';zone.classList.add('drag-over')});
  zone.addEventListener('dragleave',e=>{e.preventDefault();depth=Math.max(0,depth-1);if(!depth)zone.classList.remove('drag-over')});
  zone.addEventListener('drop',e=>{
   e.preventDefault();e.stopPropagation();depth=0;zone.classList.remove('drag-over');
   zone.closest('.photo-drop')?.classList.remove('drag-over');
   const files=[...(e.dataTransfer?.files||[])];
   if(files.length)onFiles(files);
  });
  return zone;
 }
 async function processImageFiles(files,multiple=false,existingCount=0,maxCount=40){
  const picked=multiple?files:files.slice(0,1);
  if(!picked.length)return [];
  if(multiple&&picked.length+existingCount>maxCount)throw Error(`사진은 ${maxCount}장까지 넣을 수 있어요.`);
  const images=[],low=[];
  for(const f of picked){
   const res=await imageFileWithMeta(f);
   images.push(res.dataUrl);
   if(isLowResolution(res.width,res.height))low.push(res);
  }
  if(low.length===1)act.toast(`해상도가 낮은 사진(${low[0].width}×${low[0].height}px)이에요. 선명하게 보이려면 ${MIN_PHOTO_PX}×${MIN_PHOTO_PX}px 이상을 권장해요.`);
  else if(low.length>1)act.toast(`해상도가 낮은 사진 ${low.length}장이 있어요. ${MIN_PHOTO_PX}×${MIN_PHOTO_PX}px 이상을 권장해요.`);
  return images;
 }
 function upload(k,label,multiple=false){
  const handle=async files=>{
   try{
    const cur=act.state()[k];
    const images=await processImageFiles(files,multiple,Array.isArray(cur)?cur.length:0);
    if(images.length)change(k,multiple?[...(Array.isArray(cur)?cur:[]),...images]:images[0],true);
   }catch(err){act.toast(err.message)}
  };
  const node=el('label',{class:'upload dropzone'},el('span',{},label),el('small',{class:'drop-hint'},'끌어다 놓기'),el('input',{type:'file',accept:'image/*',multiple,onchange:async e=>{
   const files=[...e.target.files];if(!files.length)return;
   try{await handle(files)}finally{e.target.value=''}
  }}));
  return bindPhotoDrop(node,handle);
 }
 function photoSlot(k,label){
  const handle=async files=>{
   try{
    const images=await processImageFiles(files,false,0);
    if(images.length)change(k,images[0],true);
   }catch(err){act.toast(err.message)}
  };
  const wrap=el('div',{class:'photo-drop'},
   el('div',{class:'thumbs'},s[k]&&el('img',{src:s[k],alt:label}),upload(k,'+ '+label),s[k]&&btn('빼기',()=>change(k,'',true))),
   el('p',{class:'muted photo-hint'},`최소 ${MIN_PHOTO_PX}×${MIN_PHOTO_PX}px 이상 권장 · 클릭하거나 사진을 끌어다 놓으세요.`));
  return bindPhotoDrop(wrap,handle);
 }
 function bindInfoDrag(handle,card,list,index,move){
  handle.addEventListener('pointerdown',e=>{
   if(e.button!=null&&e.button!==0)return;
   e.preventDefault();e.stopPropagation();
   handle.setPointerCapture(e.pointerId);
   card.classList.add('dragging');
   let over=null,place='before';
   const clear=()=>list.querySelectorAll('.drop-before,.drop-after,.dragging').forEach(n=>n.classList.remove('drop-before','drop-after','dragging'));
   const mark=ev=>{
    list.querySelectorAll('.drop-before,.drop-after').forEach(n=>n.classList.remove('drop-before','drop-after'));
    const cards=[...list.querySelectorAll('.info-card')].filter(n=>n!==card);
    let hit=null,best=Infinity;
    for(const n of cards){
     const box=n.getBoundingClientRect();
     const mid=box.top+box.height/2,dist=Math.abs(ev.clientY-mid);
     if(dist<best){best=dist;hit=n;place=ev.clientY<mid?'before':'after'}
    }
    if(!hit){over=null;return}
    hit.classList.add(place==='before'?'drop-before':'drop-after');
    over=hit;
   };
   const onMove=ev=>{ev.preventDefault();mark(ev)};
   const onUp=ev=>{
    handle.removeEventListener('pointermove',onMove);
    handle.removeEventListener('pointerup',onUp);
    handle.removeEventListener('pointercancel',onUp);
    try{handle.releasePointerCapture(ev.pointerId)}catch{}
    const target=over,side=place;clear();
    if(!target)return;
    const from=index;let to=Number(target.dataset.i);
    if(side==='after')to+=1;
    if(from<to)to-=1;
    if(to!==from)move(from,to);
   };
   handle.addEventListener('pointermove',onMove);
   handle.addEventListener('pointerup',onUp);
   handle.addEventListener('pointercancel',onUp);
  });
 }
 function bindGalleryDrag(handle,item,grid,index,move,dragState){
  const clearAll=()=>grid.querySelectorAll('.drop-before,.drop-after,.dragging').forEach(n=>n.classList.remove('drop-before','drop-after','dragging'));
  const startHtml5=e=>{
   if(e.target?.closest?.('.gal-del,.gal-focus')){e.preventDefault();return}
   dragState.from=index;
   if(e.dataTransfer){
    e.dataTransfer.effectAllowed='move';
    try{e.dataTransfer.setData('text/plain',String(index))}catch{}
   }
   item.classList.add('dragging');
  };
  handle.addEventListener('dragstart',startHtml5);
  item.addEventListener('dragstart',startHtml5);
  item.addEventListener('dragover',e=>{
   e.preventDefault();
   if(e.dataTransfer)e.dataTransfer.dropEffect='move';
   grid.querySelectorAll('.drop-before,.drop-after').forEach(n=>n.classList.remove('drop-before','drop-after'));
   const from=dragState.from;
   if(from>=0&&from!==index)item.classList.add(from<index?'drop-after':'drop-before');
  });
  item.addEventListener('dragleave',e=>{
   if(!item.contains(e.relatedTarget))item.classList.remove('drop-before','drop-after');
  });
  item.addEventListener('drop',e=>{
   e.preventDefault();e.stopPropagation();
   let from=dragState.from;
   if(from<0&&e.dataTransfer){
    const raw=e.dataTransfer.getData('text/plain');
    if(/^\d+$/.test(raw))from=Number(raw);
   }
   clearAll();dragState.from=-1;
   if(Number.isInteger(from)&&from>=0&&from!==index)move(from,index);
  });
  const endHtml5=()=>{clearAll();dragState.from=-1};
  handle.addEventListener('dragend',endHtml5);
  item.addEventListener('dragend',endHtml5);
  handle.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
  handle.addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();if(index>0)move(index,index-1)}
   else if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();if(index<act.state().gallery.length-1)move(index,index+1)}
  });
  handle.addEventListener('pointerdown',e=>{
   if(e.button!=null&&e.button!==0)return;
   e.stopPropagation();
   const isTouch=e.pointerType&&e.pointerType!=='mouse';
   if(isTouch)e.preventDefault();
   const startX=e.clientX,startY=e.clientY;
   let dragging=false,over=null;
   const mark=ev=>{
    grid.querySelectorAll('.drop-before,.drop-after').forEach(n=>n.classList.remove('drop-before','drop-after'));
    const hit=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.gal-item');
    if(!hit||hit===item||!grid.contains(hit)){over=null;return}
    const targetIdx=Number(hit.dataset.i);
    hit.classList.add(index<targetIdx?'drop-after':'drop-before');
    over=hit;
   };
   const detach=()=>{
    handle.removeEventListener('pointermove',onMove);
    handle.removeEventListener('pointerup',onUp);
    handle.removeEventListener('pointercancel',onCancel);
   };
   const onMove=ev=>{
    if(dragState.from>=0){detach();return}
    if(!dragging){
     if(!isTouch&&Math.hypot(ev.clientX-startX,ev.clientY-startY)<6)return;
     dragging=true;item.classList.add('dragging');
     try{handle.setPointerCapture(e.pointerId)}catch{}
    }
    ev.preventDefault();mark(ev);
   };
   const onCancel=ev=>{
    detach();
    if(!dragging)return;
    try{handle.releasePointerCapture(ev.pointerId)}catch{}
    clearAll();
   };
   const onUp=ev=>{
    detach();
    if(!dragging)return;
    try{handle.releasePointerCapture(ev.pointerId)}catch{}
    const target=over;clearAll();
    if(!target)return;
    const to=Number(target.dataset.i);
    if(Number.isInteger(to)&&to!==index)move(index,to);
   };
   handle.addEventListener('pointermove',onMove);
   handle.addEventListener('pointerup',onUp);
   handle.addEventListener('pointercancel',onCancel);
  });
 }
 function photoFitBox(key,title){
  if(!s[key])return null;
  const fit=()=>photoFitOf(act.state(),key),def=()=>defaultPhotoFit(key,act.state().template);
  const write=(patch,refresh=false)=>{
   const all={...(act.state().photoFit||{})},next={...fit(),...patch},base=def();
   if(next.z===base.z&&next.x===base.x&&next.y===base.y)delete all[key];
   else all[key]={z:next.z,x:next.x,y:next.y};
   change('photoFit',all,refresh);
  };
  let resetBtn;
  const dirty=()=>{const c=fit(),base=def();return c.z!==base.z||c.x!==base.x||c.y!==base.y};
  const range=(label,k,min,max,step,fmt)=>{
   const out=el('output',{},fmt(fit()[k]));
   const r=el('input',{type:'range',min,max,step,value:fit()[k],'aria-label':title+' '+label,oninput:e=>{const v=Number(e.target.value);out.textContent=fmt(v);write({[k]:v});if(resetBtn)resetBtn.disabled=!dirty()}});
   return el('label',{class:'field ty-size'},el('span',{class:'ty-label'},label,out),r);
  };
  return el('div',{class:'photo-fit'},
   el('p',{class:'muted'},title+' 크기와 위치를 맞춰 머리나 얼굴이 잘리지 않게 조절해요.'),
   range('사진 크기','z',PHOTO_ZOOM_MIN,PHOTO_ZOOM_MAX,5,v=>v+'%'),
   range('가로 위치','x',0,100,1,v=>v+'%'),
   range('세로 위치','y',0,100,1,v=>v+'%'),
   resetBtn=btn('사진 위치 초기화',()=>write({...def()},true),{class:'ch-reset',disabled:!dirty()}));
 }
 function entries(k,titleLabel,bodyLabel){
  const list=s[k];
  return el('div',{},...list.map((it,i)=>{
   const update=(name,v)=>{const current=act.state()[k];change(k,current.map((x,j)=>i===j?{...x,[name]:v}:x))};
   return el('div',{class:'note'},el('label',{class:'field'},titleLabel,el('input',{value:it.title,oninput:e=>update('title',e.target.value)})),
    el('label',{class:'field'},bodyLabel,el('textarea',{value:it.body,oninput:e=>update('body',e.target.value)})),
    btn('빼기',()=>change(k,act.state()[k].filter((_,j)=>i!==j),true)));
  }),btn('+ '+titleLabel+' 더하기',()=>change(k,[...act.state()[k],{title:'',body:''}],true)));
 }
 function invParentsOrderBox(){
  const parFirst=isParentsBeforeInvitation(s.order);
  const setOrder=parentsFirst=>{
   const next=setInvitationParentsOrder(act.state().order,parentsFirst);
   if(next.join()!==act.state().order.join())act.reorder(next);
  };
  return el('div',{class:'sub-group'},
   h('인사말 · 혼주 소개 순서'),
   el('div',{class:'choices'},
    btn('인사말 먼저',()=>setOrder(false),{class:!parFirst?'active':''}),
    btn('혼주 소개 먼저',()=>setOrder(true),{class:parFirst?'active':''})),
   el('p',{class:'muted'},'청첩장 구성 순서와 함께 바뀌어요.'));
 }
 function nameColorsBox(){
  const cur=()=>cleanNameColors(act.state().nameColors);
  const hasAny=Object.keys(cur()).length>0;
  const setColor=(key,val,refresh=false)=>{
   const next={...cur()};
   if(val)next[key]=val;else delete next[key];
   change('nameColors',cleanNameColors(next),refresh);
  };
  const items=[['groom','신랑 이름'],['bride','신부 이름'],['groomParents','신랑측 혼주'],['brideParents','신부측 혼주']];
  let resetBtn;
  const badge=el('i',{class:'ty-on',hidden:!hasAny},'설정됨');
  const sync=()=>{const on=Object.keys(cur()).length>0;badge.hidden=!on;if(resetBtn)resetBtn.disabled=!on};
  return el('details',{class:'ty-box name-colors-box',open:hasAny},
   el('summary',{},'신랑 · 신부 · 혼주 이름 색상',badge),
   el('p',{class:'muted'},'인사말과 혼주 소개 영역의 이름 색을 각각 지정할 수 있어요. 비워 두면 기본 글자색을 따라요.'),
   el('div',{class:'name-color-grid'},...items.map(([k,label])=>{
    const val=cur()[k]||'';
    let itemReset;
    const inp=el('input',{type:'color',value:val||s.accent||'#624141','aria-label':label+' 색상',oninput:e=>{setColor(k,e.target.value);if(itemReset)itemReset.disabled=false;sync()}});
    itemReset=btn('기본',()=>{setColor(k,'',true)},{class:'mini-reset',disabled:!val});
    return el('div',{class:'name-color-item'},
     el('span',{class:'name-color-lbl'},label),
     el('div',{class:'name-color-ctrl'},inp,itemReset));
   })),
   resetBtn=btn('이름 색상 초기화',()=>change('nameColors',{},true),{class:'ty-reset',disabled:!hasAny}));
 }
 if(titles[id]&&id!=='quiz')add(el('div',{class:'fields'},field(id+'Title','제목','text',titles[id]),field(id+'Sub','부제','text',labels[id])),check(id+'NoTitle','제목 없이'));
 switch(id){
 case 'template':
  add(el('div',{class:'template-grid'},...visibleTemplateIds.map(i=>{
   const t=templates[i];
   return btn([el('span',{class:'mini n'+i},el('i'),s.groomEn+' & '+s.brideEn),t],()=>{
    const pr=templatePresets[i];
    if(pr){
     const [,pAccent,pPaper]=palettes[pr.palette]||palettes[0];
     act.patch({template:i,accent:pAccent,paper:pPaper,...pr},true);
    }else change('template',i,true);
   },{class:i===s.template?'active':''});
  })));
  {
   const tpl=Math.max(0,Math.min(templates.length-1,Number(s.template)||0)),key=String(tpl),cur=()=>coverTypeOf(act.state(),tpl);
   const write=(patch,refresh=false)=>{
    const all={...(act.state().coverType||{})},next={...(all[key]||{}),...patch};
    for(const k of ['x','y'])if(!next[k])delete next[k];
    if(!next.size||next.size===100)delete next.size;
    if(!next.font)delete next.font;
    if(Object.keys(next).length)all[key]=next;else delete all[key];
    change('coverType',all,refresh);
   };
   let resetBtn;
   const dirty=()=>{const c=cur();return !!(c.x||c.y||(c.size&&c.size!==100)||c.font)};
   const syncReset=()=>{if(resetBtn)resetBtn.disabled=!dirty()};
   const range=(label,k,min,max,step,fmt)=>{
    const out=el('output',{},fmt(cur()[k]));
    const r=el('input',{type:'range',min,max,step,value:cur()[k]??(k==='size'?100:0),'aria-label':label,oninput:e=>{const v=Number(e.target.value);out.textContent=fmt(v);write({[k]:v});syncReset()}});
    return el('label',{class:'field ty-size'},el('span',{class:'ty-label'},label,out),r);
   };
   const font=el('select',{'aria-label':templates[tpl]+' 표지 글꼴',onchange:e=>write({font:e.target.value},true)},el('option',{value:''},'기본값'));
   for(const name of coverFonts())font.append(el('option',{value:name,...(cur().font===name?{selected:true}:{})},name));
   add(h(templates[tpl]+' 표지 글자'),
    el('p',{class:'muted'},'지금 고른 표지 템플릿에만 저장돼요. 다른 템플릿으로 바꿔도 각 템플릿의 위치·크기·글꼴이 그대로 남아요.'),
    range('좌우 위치','x',COVER_X_MIN,COVER_X_MAX,1,v=>(Number(v)||0)>0?'오른쪽 '+(Number(v)||0):(Number(v)||0)<0?'왼쪽 '+Math.abs(Number(v)||0):'가운데'),
    range('상하 위치','y',COVER_Y_MIN,COVER_Y_MAX,1,v=>(Number(v)||0)>0?'아래 '+(Number(v)||0):(Number(v)||0)<0?'위 '+Math.abs(Number(v)||0):'기본'),
    range('글씨 크기','size',COVER_SIZE_MIN,COVER_SIZE_MAX,5,v=>(Number(v)||100)+'%'),
    el('label',{class:'field'},'표지 글꼴',font),
    resetBtn=btn('이 템플릿 기본값으로 초기화',()=>write({x:0,y:0,size:100,font:''},true),{class:'ch-reset',disabled:!dirty()}));
  }
  if(Number(s.template)===12){
   const curFade=airyFadeDepthOf(s);
   let fadeResetBtn;
   const fadeOut=el('output',{},curFade+'%');
   const fadeRange=el('input',{type:'range',min:AIRY_FADE_MIN,max:AIRY_FADE_MAX,step:1,value:curFade,'aria-label':'에어리 그라데이션 깊이',oninput:e=>{
    const v=Number(e.target.value);
    fadeOut.textContent=v+'%';
    change('airyFadeDepth',v);
    if(fadeResetBtn)fadeResetBtn.disabled=v===AIRY_FADE_DEFAULT;
   }});
   add(h('에어리 그라데이션'),
    el('p',{class:'muted'},'사진 위쪽의 흰색 페이드 깊이를 조절해요. 0%로 두면 그라데이션 없이 사진 전체가 선명하게 보여요.'),
    el('label',{class:'field ty-size'},el('span',{class:'ty-label'},'에어리 그라데이션 깊이',fadeOut),fadeRange),
    fadeResetBtn=btn('그라데이션 기본값으로',()=>change('airyFadeDepth',AIRY_FADE_DEFAULT,true),{class:'ch-reset',disabled:curFade===AIRY_FADE_DEFAULT}));
  }
  if(Number(s.template)===11){const labels11={invitation:'Chapter 01 초대',day:'Chapter 02 예식일',gallery:'Chapter 03 갤러리',location:'Chapter 04 오시는 길',guestbook:'Chapter 05 방명록'};
   const setCh=(k,v)=>change('chapterTitles',{...act.state().chapterTitles,[k]:v});
   add(h('챕터 제목'),el('p',{class:'muted'},'챕터 스크롤에서 각 칸 위에 붙는 제목이에요. 비워 두면 제목 없이 CHAPTER 번호만 보여요.'),
    el('div',{class:'ch-edit'},...Object.keys(labels11).map(k=>el('label',{class:'field'},labels11[k],el('input',{type:'text',maxlength:40,value:s.chapterTitles?.[k]??'','placeholder':defaultState().chapterTitles[k],'aria-label':labels11[k]+' 제목',oninput:e=>setCh(k,e.target.value)})))),
    btn('챕터 제목 기본값으로',()=>act.patch({chapterTitles:{...defaultState().chapterTitles}},true),{class:'ch-reset'}));
  }
  break;
 case 'color':{
  const gradPresets=[
   ['크림 로즈','#fffdf7','#f7e7e8'],
   ['새벽 하늘','#f4f8fc','#e1ebf5'],
   ['세이지 미스트','#f6f8f2','#e3ebde'],
   ['선셋 베이지','#fff8ec','#f0dfd0']
  ];
  const gradDirs=[['180deg','위 → 아래'],['135deg','대각선'],['90deg','좌 → 우']];
  const gradPrev=s.bgGradient?el('div',{class:'grad-preview',style:{background:`linear-gradient(${s.bgGradientDir||'180deg'},${s.bgGradientStart||s.paper},${s.bgGradientEnd||'#f3e7dc'})`}}):null;
  const syncGradPrev=()=>{if(!gradPrev)return;const st=act.state();gradPrev.style.background=`linear-gradient(${st.bgGradientDir||'180deg'},${st.bgGradientStart||st.paper},${st.bgGradientEnd||'#f3e7dc'})`};
  const gradColorField=(k,name)=>el('label',{class:'field'},name,el('input',{type:'color',value:s[k]||s.paper,oninput:e=>{change(k,e.target.value);syncGradPrev()}}));
  add(h('색'),el('div',{class:'swatches'},...palettes.map(([name,accent,paper],i)=>{const b=btn(name,()=>act.patch({palette:i,accent,paper},true),{class:s.palette===i?'active':''});b.style.setProperty('--swatch',accent);return b})),
   el('div',{class:'fields'},field('accent','직접 고르기','color'),field('paper','바탕색','color')),
   h('바탕'),choice('texture',['기본','종이','줄무늬']),
   h('배경 그라데이션'),
   check('bgGradient','그라데이션 배경 사용하기'),
   ...(s.bgGradient?[
    gradPrev,
    el('div',{class:'fields'},gradColorField('bgGradientStart','배경 색상 1'),gradColorField('bgGradientEnd','배경 색상 2')),
    el('div',{class:'choices'},...gradDirs.map(([val,label])=>btn(label,()=>change('bgGradientDir',val,true),{class:(s.bgGradientDir||'180deg')===val?'active':''}))),
    el('div',{class:'swatches'},...gradPresets.map(([name,c1,c2])=>{const b=btn(name,()=>act.patch({bgGradientStart:c1,bgGradientEnd:c2},true));b.style.setProperty('--swatch',c2);return b}))
   ]:[el('p',{class:'muted'},'켜면 두 가지 색이 자연스럽게 이어지는 배경이 적용돼요. 끄면 기존 바탕색을 그대로 써요.')]),
   h('칸마다 색'),
   el('div',{class:'fields'},...s.order.map(k=>el('label',{class:'field'},labels[k],el('input',{type:'color',value:(s.sectionColors||{})[k]||s.paper,oninput:e=>change('sectionColors',{...act.state().sectionColors,[k]:e.target.value})})))));break;}
 case 'font':
  add(h('영문 이름'),choice('font',Object.keys(fonts)),field('size','글자 크기','range','',{min:25,max:75}),choice('align',['왼쪽','가운데','오른쪽']),choice('weight',['얇게','보통','굵게']),h('본문'),choice('bodyFont',Object.keys(bodyFonts)),field('bodySize','본문 크기','range','',{min:12,max:25}),h('칸 사이 간격'),choice('spacing',['좁게','보통','넓게']));break;
 case 'mood':{
  const oc=openingConfig(s);
  const textCount=el('output',{},(s.openingText||'').length+' / '+OPENING_TEXT_MAX);
  const textIn=el('input',{type:'text',maxlength:OPENING_TEXT_MAX,value:s.openingText||'',placeholder:'비워 두면 신랑·신부 이름이 표시돼요',oninput:e=>{const v=e.target.value.slice(0,OPENING_TEXT_MAX);textCount.textContent=v.length+' / '+OPENING_TEXT_MAX;change('openingText',v)}});
  const openRange=(label,k,min,max,step,fmt,curVal)=>{
   const out=el('output',{},fmt(curVal));
   const r=el('input',{type:'range',min,max,step,value:curVal,'aria-label':'오프닝 '+label,oninput:e=>{const v=Number(e.target.value);out.textContent=fmt(v);change(k,v)}});
   return el('label',{class:'field ty-size'},el('span',{class:'ty-label'},label,out),r);
  };
  const fgSwatches=[['자동',''],['화이트','#ffffff'],['먹색','#1c1a19'],['포인트',s.accent]];
  add(h('인트로 화면'),choice('openingType',['없음','커튼','라인']),el('p',{class:'muted'},'커튼: 양쪽으로 열리며 문구와 날짜가 떠올라요 · 라인: 가는 선과 글씨가 차분히 나타나요'),
   el('label',{class:'field ty-size'},el('span',{class:'ty-label'},'오프닝 문구 (최대 40자)',textCount),textIn),
   h('배경 색'),el('div',{class:'swatches tone'},...[['먹색','#1c1a19'],['화이트','#ffffff'],['크림','#f6f0e8'],['포인트색','accent']].map(([n,v])=>{const b=btn(n,()=>change('openingTone',v,true),{class:s.openingTone===v?'active':''});b.style.setProperty('--swatch',v==='accent'?s.accent:v);return b})),
   el('label',{class:'field'},'배경 색 직접 고르기',el('input',{type:'color',value:oc.bgColor,'aria-label':'오프닝 배경 색',oninput:e=>change('openingTone',e.target.value)})),
   h('문구 색'),el('div',{class:'swatches tone'},...fgSwatches.map(([n,v])=>{const active=v===''?!s.openingTextColor:s.openingTextColor===v;const b=btn(n,()=>change('openingTextColor',v,true),{class:active?'active':''});if(v)b.style.setProperty('--swatch',v);return b})),
   el('label',{class:'field'},'문구 색 직접 고르기',el('input',{type:'color',value:s.openingTextColor||'#ffffff','aria-label':'오프닝 문구 색',oninput:e=>change('openingTextColor',e.target.value)})),
   h('오프닝 세부 조절'),
   openRange('폰트 크기','openingFontSize',OPENING_FONT_MIN,OPENING_FONT_MAX,1,v=>v+'px',oc.fontSize),
   openRange('모션 속도','openingSpeed',OPENING_SPEED_MIN,OPENING_SPEED_MAX,.1,v=>Number(v).toFixed(1)+'x',oc.speed),
   openRange('재생 길이','openingDuration',OPENING_DUR_MIN,OPENING_DUR_MAX,.1,v=>Number(v).toFixed(1)+'초',oc.duration),
   el('div',{class:'actions'},
    btn('바로 재생',act.replayOpening,{class:'solid-btn'}),
    btn('전체 화면 보기',()=>act.preview('opening')),
    btn('오프닝 초기화',()=>act.patch({openingText:'',openingTone:'#1c1a19',openingTextColor:'',openingFontSize:34,openingSpeed:1,openingDuration:2.9},true))),
   h('표지 효과'),choice('particles',['없음','벚꽃','눈','반딧불']),choice('particleScope',['표지','전체']),
   h('표지 글씨 등장'),choice('mood',['없음','이름 떠오르기','영화 타이틀','초점 맞추기','손글씨','가운데서 열리기']),
   el('div',{class:'actions'},btn('표지 등장 바로 재생',act.replayOpening),btn('전체 화면 미리보기',act.previewOpening)),
   h('스크롤'),check('reveal','스크롤하면 섹션이 천천히 떠오르기'),el('p',{class:'muted'},'기기에서 동작 줄이기를 켠 하객에게는 움직임 없이 보여요.'));break;}
 case 'reading':add(h('글자 크기'),choice('textScale',['보통','크게','더 크게']),h('사진'),check('noZoom','사진 확대(핀치 줌) 막기'));break;
 case 'sticker':{
  const list=Array.isArray(s.stickers)?s.stickers:[];const sel=selectedSticker();
  const setOne=(id,obj,refresh)=>act.patch({stickers:act.state().stickers.map(x=>x.id===id?{...x,...obj}:x)},refresh);
  const pal=el('div',{class:'st-palette'},...stickerKeys.map(k=>{const b=btn('',()=>act.addSticker(k),{class:'st-add','aria-label':STICKERS[k][0]+' 붙이기',title:STICKERS[k][0]});b.innerHTML=STICKERS[k][1]+'<small>'+STICKERS[k][0]+'</small>';return b}));
  const handleStickerImg=async files=>{const f=files[0];if(!f)return;try{act.addSticker('img',await stickerImage(f))}catch(err){act.toast(err.message)}};
  const up=bindPhotoDrop(el('label',{class:'upload dropzone'},el('span',{},'+ 내 이미지 스티커 (PNG 투명 배경 OK)'),el('small',{class:'drop-hint'},'끌어다 놓기'),el('input',{type:'file',accept:'image/png,image/jpeg,image/webp',onchange:async e=>{const files=[...e.target.files];if(!files.length)return;try{await handleStickerImg(files)}finally{e.target.value=''}}})),handleStickerImg);
  const secName=k=>({cover:'표지'}[k]||(titles[k]||k));
  const rows=list.map((st,i)=>{
   const prev=el('span',{class:'st-thumb'});if(st.kind==='img')prev.append(el('img',{src:st.src,alt:''}));else if(st.kind==='emoji'){prev.classList.add('emoji');prev.textContent=cleanEmoji(st.text)}else prev.innerHTML=STICKERS[st.kind]?.[1]||'';
   const range=(label,key,min,max,step)=>el('label',{class:'st-range'},el('small',{},label),el('input',{type:'range',min,max,step,value:st[key]??0,oninput:e=>setOne(st.id,{[key]:+e.target.value},false)}));
   return el('div',{class:'st-row'+(st.id===sel?' sel':''),onclick:ev=>{selectSticker(st.id);document.querySelectorAll('.st-row').forEach(r=>r.classList.toggle('sel',r===ev.currentTarget));document.querySelectorAll('#paper .fs-sticker').forEach(n=>n.classList.toggle('sel',n.dataset.sid===st.id))}},
    el('div',{class:'st-head'},prev,el('b',{},(st.kind==='img'?'내 이미지':STICKERS[st.kind]?.[0]||'스티커')+' · '+secName(st.sec)),btn('삭제',e=>{e.stopPropagation();act.patch({stickers:act.state().stickers.filter(x=>x.id!==st.id)},true)},{class:'st-del'})),
    range('크기','size',4,70,.5),range('회전','rot',-180,180,1));
  });
  const emIn=el('input',{type:'text',id:'emoji-in',maxlength:24,placeholder:'🐶 💍 💐',inputmode:'text','aria-label':'아이폰 이모티콘 입력',autocomplete:'off'});
  const emAdd=()=>{const v=cleanEmoji(emIn.value);if(!v){emIn.focus();return}act.addSticker('emoji','',v);emIn.value=''};
  emIn.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();emAdd()}});
  const emoji=el('div',{class:'em-box'},el('label',{class:'field em-field'},'아이폰 이모티콘 입력',el('div',{class:'em-input'},emIn,btn('붙이기',emAdd,{class:'primary em-add'}))),
   el('div',{class:'em-quick',role:'group','aria-label':'자주 쓰는 이모티콘'},...EMOJI_QUICK.map(e=>btn(e,()=>act.addSticker('emoji','',e),{class:'em-q','aria-label':e+' 붙이기'}))),
   el('p',{class:'muted'},'아이폰 키보드의 🌐/😊 버튼으로 이모티콘을 골라 입력하세요. 한 번에 3개까지 붙어요.'));
  add(h('자유 스티커'),el('p',{class:'muted'},'고르면 지금 보고 있는 섹션에 붙어요. 미리보기에서 스티커를 끌어 원하는 곳에 놓고, 오른쪽 아래 동그란 손잡이로 크기와 각도를 바꿔요.'),pal,up,h('이모티콘 스티커'),emoji,...(rows.length?[h('붙인 스티커 '+rows.length+'개'),...rows]:[]));
  add(h('표지 문자 스티커 (간단)'),choice('sticker',['없음','❦','✿','♡','✧','🕊','🌿','🌷','💐',...(s.cutout?['내 스티커']:[])]),
   el('label',{class:'upload'},'사진에서 사람만 오리기',el('input',{type:'file',accept:'image/*',onchange:async e=>{
    const f=e.target.files[0];if(!f)return;act.toast('사진에서 사람을 오리고 있어요.');
    try{const {cutout}=await import('./cutout.js');act.patch({cutout:await cutout(f),sticker:'내 스티커'},true)}catch(err){act.toast(err.message)}
   }})),field('stickerX','가로 위치','range','',{min:0,max:80}),field('stickerY','세로 위치','range','',{min:0,max:80}),field('stickerSize','스티커 크기','range','',{min:5,max:55}),h('움직임'),choice('stickerMotion',['고정','살랑이기','반짝이기']));break;}
 case 'music':{
  add(
   h('배경음악'),
   choice('music',['없음',...tracks,...(s.audio?['내 음악']:[])]),
   el('div',{class:'actions'},btn('재생',act.play),btn('정지',act.stop)),
   check('musicAutoplay','청첩장 열릴 때 자동 재생'),
   el('p',{class:'muted'},'브라우저 정책으로 자동 재생이 막히면, 하객이 화면을 처음 터치·클릭할 때 자동으로 재생돼요.'),
   h('내 노래 파일 업로드 (MP3 · M4A)'),
   el('label',{class:'upload'},'+ 내 노래 파일 올리기 (MP3 · M4A · 10MB까지)',el('input',{type:'file',accept:'.mp3,.m4a,audio/mpeg,audio/mp3,audio/mp4,audio/x-m4a,audio/m4a,audio/aac,audio/ogg,audio/wav,audio/webm,audio/flac',onchange:e=>{
    const f=e.target.files[0];if(!f)return;
    const chk=isSupportedAudioFile(f);
    if(!chk.ok){e.target.value='';return act.toast(chk.error)}
    const reader=new FileReader();
    reader.onload=()=>{
     const normalized=normalizeAudioDataUrl(reader.result,f.name);
     act.patch({audio:normalized,audioName:f.name.slice(0,80),music:'내 음악'},true);
     act.toast('음악 파일을 올렸어요.');
    };
    reader.onerror=()=>act.toast('음악 파일을 읽을 수 없어요.');
    reader.readAsDataURL(f);
   }})),
   s.audio&&el('div',{class:'audio-meta'},
    el('small',{class:'muted'},'등록된 파일: '+(s.audioName||'내 음악')),
    btn('내 음악 빼기',()=>act.patch({audio:'',audioName:'',music:s.music==='내 음악'?'없음':s.music},true),{class:'mini-reset'})),
   el('p',{class:'muted'},'MP3, M4A 등 10MB 이하의 음악 파일을 올릴 수 있어요.'));
  break;}
 case 'fullPhoto':
  add(photoSlot('fullPhoto','사진 한 장 넣기'),photoFitBox('fullPhoto','사진 한 장'),field('photoCaption','사진 위 문구'));
  if(!s.order.includes('secondPhoto'))add(btn('+ 사진 한 장 더 넣기',()=>{const a=[...s.order];const i=a.indexOf('ending');if(i>=0)a.splice(i,0,'secondPhoto');else a.push('secondPhoto');act.patch({order:a},true)}));
  break;
 case 'secondPhoto':
  add(photoSlot('secondPhoto','두 번째 사진'),photoFitBox('secondPhoto','두 번째 사진'),field('secondCaption','두 번째 사진 문구'),btn('이 칸 빼기',()=>act.patch({order:s.order.filter(k=>k!=='secondPhoto')},true)));
  break;
 case 'film':add(field('filmUrl','유튜브 영상 주소','url','https://youtu.be/…'));break;
 case 'snaps':add(el('p',{class:'muted'},'하객이 공유된 청첩장에서 사진을 남길 수 있어요.'));break;
 case 'cover':{
  const brideFirst=coverIsBrideFirst(s);
  const allStyles=()=>cleanCoverTextStyle(act.state().coverTextStyle);
  const areaLabels={name:'이름',date:'날짜',venue:'장소'};
  const weightLabels={100:'100 · 아주 얇게',200:'200 · 얇게',300:'300 · 가볍게',400:'400 · 보통',500:'500 · 중간',600:'600 · 약간 굵게',700:'700 · 굵게',800:'800 · 아주 굵게',900:'900 · 가장 굵게'};
  const writeArea=(area,patch,refresh=false)=>{
   const all={...allStyles()};
   const next={...(all[area]||{}),...patch};
   for(const [k,v] of Object.entries(next))if(v===''||v==null)delete next[k];
   if(Object.keys(next).length)all[area]=next;else delete all[area];
   change('coverTextStyle',cleanCoverTextStyle(all),refresh);
  };
  const anyAreaCustom=Object.keys(allStyles()).length>0;
  const areaBadge=el('i',{class:'ty-on',hidden:!anyAreaCustom},'설정됨');
  const areaContent=el('div');
  const renderArea=()=>{
   const st=act.state(),styles=allStyles(),cur=styles[coverStyleTab]||{},hasAny=Object.keys(styles).length>0,hasCur=Object.keys(cur).length>0;
   areaBadge.hidden=!hasAny;
   const fontSel=el('select',{'aria-label':areaLabels[coverStyleTab]+' 영역 글꼴',onchange:e=>{writeArea(coverStyleTab,{font:e.target.value});renderArea()}},el('option',{value:''},'전체 설정 따르기'));
   for(const name of coverFonts())fontSel.append(el('option',{value:name,...(cur.font===name?{selected:true}:{})},name));
   const weightSel=el('select',{'aria-label':areaLabels[coverStyleTab]+' 영역 굵기',onchange:e=>{writeArea(coverStyleTab,{weight:e.target.value?Number(e.target.value):''});renderArea()}},el('option',{value:''},'전체 설정 따르기'));
   for(const w of COVER_WEIGHTS)weightSel.append(el('option',{value:String(w),...(cur.weight===w?{selected:true}:{})},weightLabels[w]));
   const colorSwatches=[['기본',''],['포인트',st.accent],['먹색','#2c2825'],['화이트','#ffffff']];
   const colorRow=el('div',{class:'swatches info-swatches'},...colorSwatches.map(([n,v])=>{
    const active=v===''?!cur.color:cur.color===v;
    const b=btn(n,()=>{writeArea(coverStyleTab,{color:v});renderArea()},{class:active?'active':''});
    if(v)b.style.setProperty('--swatch',v);
    return b;
   }));
   let areaResetBtn,allResetBtn;
   const syncAreaReset=()=>{const next=allStyles(),any=Object.keys(next).length>0;areaBadge.hidden=!any;if(areaResetBtn)areaResetBtn.disabled=!Object.keys(next[coverStyleTab]||{}).length;if(allResetBtn)allResetBtn.disabled=!any};
   const trackOut=el('output',{},cur.tracking!=null?(cur.tracking/100).toFixed(2)+'em':'전체 설정 따르기');
   const trackRange=el('input',{type:'range',min:COVER_TRACK_MIN,max:COVER_TRACK_MAX,step:1,value:cur.tracking??0,'aria-label':areaLabels[coverStyleTab]+' 영역 자간',oninput:e=>{const v=Number(e.target.value);trackOut.textContent=(v/100).toFixed(2)+'em';writeArea(coverStyleTab,{tracking:v});syncAreaReset()}});
   const leadOut=el('output',{},cur.leading!=null?(cur.leading/100).toFixed(2):'전체 설정 따르기');
   const leadRange=el('input',{type:'range',min:COVER_LEAD_MIN,max:COVER_LEAD_MAX,step:5,value:cur.leading??140,'aria-label':areaLabels[coverStyleTab]+' 영역 행간',oninput:e=>{const v=Number(e.target.value);leadOut.textContent=(v/100).toFixed(2);writeArea(coverStyleTab,{leading:v});syncAreaReset()}});
   areaContent.replaceChildren(
    el('div',{class:'choices cover-style-tabs'},...Object.entries(areaLabels).map(([k,n])=>btn(n+(styles[k]?' ·':''),()=>{coverStyleTab=k;coverStyleOpen=true;renderArea()},{class:(coverStyleTab===k?'active':'')+(styles[k]?' has-val':'')}))),
    el('label',{class:'field'},areaLabels[coverStyleTab]+' 글꼴',fontSel),
    el('label',{class:'field'},areaLabels[coverStyleTab]+' 굵기 (100~900)',weightSel),
    el('label',{class:'field'},areaLabels[coverStyleTab]+' 글자 색',colorRow),
    el('label',{class:'field'},'직접 고르기',el('input',{type:'color',value:cur.color||st.accent||'#624141','aria-label':areaLabels[coverStyleTab]+' 글자 색 직접 고르기',oninput:e=>{writeArea(coverStyleTab,{color:e.target.value});syncAreaReset()}})),
    el('label',{class:'field ty-size'},el('span',{class:'ty-label'},'자간',trackOut),trackRange),
    el('label',{class:'field ty-size'},el('span',{class:'ty-label'},'행간',leadOut),leadRange),
    el('div',{class:'actions'},
     areaResetBtn=btn(areaLabels[coverStyleTab]+' 영역 초기화',()=>{const all={...allStyles()};delete all[coverStyleTab];coverStyleOpen=true;change('coverTextStyle',all,true)},{class:'ty-reset',disabled:!hasCur}),
     allResetBtn=btn('전체 초기화',()=>{coverStyleOpen=true;change('coverTextStyle',{},true)},{class:'ty-reset',disabled:!hasAny})));
  };
  renderArea();
  const areaBox=el('details',{class:'ty-box cover-style-box',open:coverStyleOpen||anyAreaCustom},
   el('summary',{},'표지 글자 영역별 설정 (이름 · 날짜 · 장소)',areaBadge),
   el('p',{class:'muted'},'이름, 날짜, 장소 3영역의 글꼴·굵기·색·자간·행간을 따로 조절해요. 비워 둔 항목은 기존 전체 글씨 설정을 따라요.'),
   areaContent);
  areaBox.addEventListener('toggle',()=>{coverStyleOpen=areaBox.open});
  let clearCustomBtn;
  const customArea=el('textarea',{maxlength:80,placeholder:'비워 두면 신랑·신부 이름이 표시돼요.\n엔터로 줄바꿈할 수 있어요.',value:s.coverCustomName||'',oninput:e=>{change('coverCustomName',e.target.value);if(clearCustomBtn)clearCustomBtn.disabled=!e.target.value}});
  add(
   el('div',{class:'fields'},field('groom','신랑 이름'),field('bride','신부 이름')),
   el('div',{class:'fields'},field('groomEn','신랑 영문 이름'),field('brideEn','신부 영문 이름')),
   field('subtitle','영문 부제','text','Our First Page'),
   h('표지 이름 순서'),
   el('div',{class:'choices'},
    btn('신랑 먼저',()=>change('coverOrder','groom',true),{class:!brideFirst?'active':''}),
    btn('신부 먼저',()=>change('coverOrder','bride',true),{class:brideFirst?'active':''})),
   el('p',{class:'muted'},'표지에서만 순서가 바뀌어요. 혼주·연락처 등 다른 섹션은 영향 없어요.'),
   h('표지에만 다르게 쓰기'),
   el('label',{class:'field'},'표지 전용 이름 문구',customArea),
   clearCustomBtn=btn('기본 이름으로 돌아가기',()=>change('coverCustomName','',true),{disabled:!s.coverCustomName}),
   h('표지 날짜 · 장소 표기'),
   check('coverDateEn','날짜 영문 표기'),
   check('coverVenueEn','장소 영문 표기'),
   s.coverVenueEn&&el('div',{class:'fields'},field('venueEn','영문 예식장 이름','text','The Chapel at Cheongdam',{maxlength:80}),field('hallEn','영문 층·홀 이름','text','3F Grand Ballroom',{maxlength:80})),
   check('coverVenueTwoLine','장소 두 줄로 표시 (예식장 이름 / 층·홀 이름)'),
   h('표지 사진'),
   photoSlot('coverPhoto','표지 사진 넣기'),
   photoFitBox('coverPhoto','표지 사진'),
   areaBox);
  break;}
 case 'childhood':
  add(h('신랑'),photoSlot('gChildPhoto','신랑 어린 시절 사진'),photoFitBox('gChildPhoto','신랑 어린 시절 사진'),field('gChildCaption','사진 설명'),h('신부'),photoSlot('bChildPhoto','신부 어린 시절 사진'),photoFitBox('bChildPhoto','신부 어린 시절 사진'),field('bChildCaption','사진 설명'));
  break;
 case 'guestbook':{
  let pwShown=false;
  const pwInput=el('input',{type:'password',maxlength:40,value:s.guestbookPassword||'',placeholder:'방명록 삭제용 비밀번호 (선택)',autocomplete:'new-password',oninput:e=>change('guestbookPassword',e.target.value.trim())});
  const togglePw=btn('보기',()=>{pwShown=!pwShown;pwInput.type=pwShown?'text':'password';togglePw.textContent=pwShown?'숨기기':'보기'},{class:'mini-reset'});
  add(
   h('보여 주는 방식'),
   choice('guestbookStyle',GUESTBOOK_STYLES),
   ...(s.guestbookStyle==='강아지 카드'?[el('p',{class:'muted'},'하객이 강아지 카드 중 하나를 골라 메시지를 남겨요. 우리 강아지 사진을 넣으면 그 사진 카드도 고를 수 있어요.'),photoSlot('dogPhoto','우리 강아지 사진'),h('강아지 마당 배경'),bgPick('gardenBg')]:[]),
   check('guestbookPrivate','신랑신부만 보기 (하객에게는 글이 보이지 않아요)'),
   h('관리자 비밀번호'),
   el('label',{class:'field'},'방명록 삭제 비밀번호',el('div',{class:'pw-row'},pwInput,togglePw,s.guestbookPassword&&btn('지우기',()=>change('guestbookPassword','',true),{class:'mini-reset'}))),
   el('p',{class:'muted'},'설정해 두면 하객용 청첩장에서도 비밀번호를 입력해 원하는 방명록 글을 삭제할 수 있어요. 비밀번호는 하객에게 노출되지 않아요.'),
   el('p',{class:'muted'},'부적절한 표현이 들어간 글은 보내기 전에 걸러져요.'),
   el('div',{class:'actions'},btn('방명록 작성 미리보기',()=>act.guest('book')),btn('받은 응답 보기',act.responses)));
  break;}
 case 'day':{
  const calLang=resolveCalendarLang(s);
  const extraList=Array.isArray(s.extraDays)?s.extraDays:[];
  const updExtra=(i,name,v)=>change('extraDays',act.state().extraDays.map((x,j)=>i===j?{...x,[name]:v}:x));
  add(
   el('div',{class:'fields'},field('date','날짜','date'),field('time','시간','time')),
   check('hideTime','시간 표시 안 함 (표지 · 달력 · 예식 정보)'),
   field('venue','장소'),
   field('hall','홀 이름'),
   field('address','주소'),
   check('countdown','예식까지 남은 시간 카운트다운'),
   h('달력 스타일'),
   choice('calendarStyle',CALENDAR_STYLES),
   h('달력 표기 (요일 · 월 이름)'),
   el('div',{class:'choices'},
    btn('한글',()=>change('calendarLang','ko',true),{class:calLang==='ko'?'active':''}),
    btn('영문',()=>change('calendarLang','en',true),{class:calLang==='en'?'active':''})),
   h('여러 날 진행'),
   check('multiDay','여러 날 진행 (추가 날짜 · 시간 · 장소 표시)'),
   ...(s.multiDay?[
    el('p',{class:'muted'},'피로연, 2부 예식 등 추가로 진행하는 일정을 입력하면 예식 정보에 함께 표시돼요.'),
    el('div',{},...extraList.map((ev,i)=>el('div',{class:'note extra-day-card'},
     el('label',{class:'field'},'일정 이름',el('input',{type:'text',maxlength:40,placeholder:'예: 피로연, 2부 예식',value:ev.label||'',oninput:e=>updExtra(i,'label',e.target.value)})),
     el('div',{class:'fields'},
      el('label',{class:'field'},'날짜',el('input',{type:'date',value:ev.date||'',oninput:e=>updExtra(i,'date',e.target.value)})),
      el('label',{class:'field'},'시간',el('input',{type:'time',value:ev.time||'',disabled:Boolean(s.hideTime),oninput:e=>updExtra(i,'time',e.target.value)}))),
     el('div',{class:'fields'},
      el('label',{class:'field'},'장소',el('input',{type:'text',maxlength:80,placeholder:'예식장 / 장소 이름',value:ev.venue||'',oninput:e=>updExtra(i,'venue',e.target.value)})),
      el('label',{class:'field'},'홀 · 세부 장소',el('input',{type:'text',maxlength:80,placeholder:'층 · 홀 이름',value:ev.hall||'',oninput:e=>updExtra(i,'hall',e.target.value)}))),
     btn('빼기',()=>change('extraDays',act.state().extraDays.filter((_,j)=>j!==i),true))))),
    btn('+ 일정 더하기',()=>change('extraDays',[...(act.state().extraDays||[]),{label:'',date:s.date||'',time:'',venue:'',hall:''}],true),{disabled:extraList.length>=EXTRA_DAYS_MAX})
   ]:[]));
  break;}
 case 'parents':
  add(h('혼주 소개 레이아웃'),choice('parentsLayout',PARENTS_LAYOUTS),invParentsOrderBox());
  for(const [k,n,r] of [['g','신랑','아들'],['b','신부','딸']]){add(h(n+' 측'));for(const [i,w] of ['아버지','어머니'].entries()){add(el('div',{class:'fields'},field(k+'Parent'+i,n+' '+w,'text',w+' 성함'),check(k+'Late'+i,'고인')));if(s[k+'Late'+i])add(el('div',{class:'late-style'},el('small',{},w+' 표기'),choice(k+'LateStyle'+i,['故','국화'])))}add(field(k+'Relation','관계','text',r))}
  add(h('세례명 (선택)'),el('div',{class:'fields'},field('groomBaptism','신랑 세례명','text','예: 요셉'),field('brideBaptism','신부 세례명','text','예: 마리아')),check('brideFirst','신부측 먼저 표기'),nameColorsBox());break;
 case 'gallery':{
  if(galleryFitIdx>=s.gallery.length)galleryFitIdx=-1;
  const move=(from,to)=>{
   const res=moveGalleryState(act.state().gallery,act.state().galleryFit,from,to);
   if(galleryFitIdx===from)galleryFitIdx=to;
   else if(galleryFitIdx>from&&galleryFitIdx<=to)galleryFitIdx-=1;
   else if(galleryFitIdx<from&&galleryFitIdx>=to)galleryFitIdx+=1;
   act.patch(res,true);
  };
  const removeAt=i=>{
   const res=removeGalleryState(act.state().gallery,act.state().galleryFit,i);
   if(galleryFitIdx===i)galleryFitIdx=-1;
   else if(galleryFitIdx>i)galleryFitIdx-=1;
   act.patch(res,true);
  };
  const grid=el('div',{class:'thumbs gallery-edit',role:'list'});
  const fitHost=el('div',{class:'gal-fit-host'});
  const itemRefs=[];
  const dragState={from:-1};
  const syncGridState=()=>{
   const st=act.state();
   itemRefs.forEach(({item,img,focusBtn},i)=>{
    const c=galleryFitOf(st,i);
    const hasFit=c.z!==100||c.x!==50||c.y!==50;
    item.classList.toggle('has-fit',hasFit);
    item.classList.toggle('editing-fit',galleryFitIdx===i);
    focusBtn.classList.toggle('active',galleryFitIdx===i);
    img.style.objectPosition=hasFit?c.x+'% '+c.y+'%':'';
    img.style.transform=c.z!==100?'scale('+(c.z/100)+')':'';
    img.style.transformOrigin=hasFit?c.x+'% '+c.y+'%':'';
   });
  };
  const renderFitEditor=()=>{
   syncGridState();
   const st=act.state();
   if(galleryFitIdx<0||galleryFitIdx>=st.gallery.length){fitHost.replaceChildren();return}
   const idx=galleryFitIdx,key=String(idx);
   const fit=()=>galleryFitOf(act.state(),idx),def=defaultGalleryFit;
   const writeFit=(patch,refresh=false)=>{
    const all={...(act.state().galleryFit||{})},next={...fit(),...patch},base=def();
    if(next.z===base.z&&next.x===base.x&&next.y===base.y)delete all[key];
    else all[key]={z:next.z,x:next.x,y:next.y};
    change('galleryFit',cleanGalleryFit(all,act.state().gallery.length),refresh);
    syncGridState();
   };
   const f0=fit();
   const prevImg=el('img',{src:st.gallery[idx],alt:'크롭 미리보기',draggable:false,style:{objectPosition:f0.x+'% '+f0.y+'%',transform:'scale('+(f0.z/100)+')',transformOrigin:f0.x+'% '+f0.y+'%'}});
   const dot=el('span',{class:'gal-fit-dot',style:{left:f0.x+'%',top:f0.y+'%'}});
   const prevBox=el('div',{class:'gal-fit-preview'+(st.galleryLayout==='아치형'?' arch':'')},prevImg,dot);
   let resetFitBtn,xRange,yRange,xOut,yOut;
   const syncPreview=()=>{
    const c=fit();
    prevImg.style.objectPosition=c.x+'% '+c.y+'%';
    prevImg.style.transform='scale('+(c.z/100)+')';
    prevImg.style.transformOrigin=c.x+'% '+c.y+'%';
    dot.style.left=c.x+'%';dot.style.top=c.y+'%';
    if(resetFitBtn)resetFitBtn.disabled=c.z===100&&c.x===50&&c.y===50;
   };
   const pickPoint=ev=>{
    const r=prevBox.getBoundingClientRect();
    const nx=Math.max(0,Math.min(100,Math.round(((ev.clientX-r.left)/r.width)*100)));
    const ny=Math.max(0,Math.min(100,Math.round(((ev.clientY-r.top)/r.height)*100)));
    if(xRange)xRange.value=String(nx);if(xOut)xOut.textContent=nx+'%';
    if(yRange)yRange.value=String(ny);if(yOut)yOut.textContent=ny+'%';
    writeFit({x:nx,y:ny});syncPreview();
   };
   prevBox.addEventListener('pointerdown',e=>{
    e.preventDefault();prevBox.setPointerCapture(e.pointerId);pickPoint(e);
    const mv=ev=>pickPoint(ev);
    const up=ev=>{prevBox.removeEventListener('pointermove',mv);prevBox.removeEventListener('pointerup',up);prevBox.removeEventListener('pointercancel',up);try{prevBox.releasePointerCapture(ev.pointerId)}catch{}};
    prevBox.addEventListener('pointermove',mv);prevBox.addEventListener('pointerup',up);prevBox.addEventListener('pointercancel',up);
   });
   const mkRange=(label,k,min,max,step,fmt)=>{
    const out=el('output',{},fmt(fit()[k]));
    const r=el('input',{type:'range',min,max,step,value:fit()[k],'aria-label':'사진 '+(idx+1)+' '+label,oninput:e=>{const v=Number(e.target.value);out.textContent=fmt(v);writeFit({[k]:v});syncPreview()}});
    if(k==='x'){xRange=r;xOut=out}if(k==='y'){yRange=r;yOut=out}
    return el('label',{class:'field ty-size'},el('span',{class:'ty-label'},label,out),r);
   };
   fitHost.replaceChildren(el('div',{class:'gal-fit-panel'},
    el('div',{class:'gal-fit-head'},el('b',{},'사진 '+(idx+1)+' 크롭 · 초점 조절'),btn('닫기',()=>{galleryFitIdx=-1;renderFitEditor()},{class:'mini-reset'})),
    el('p',{class:'muted'},'미리보기를 누르거나 슬라이더로 사진의 초점 위치와 확대 정도를 맞출 수 있어요.'),
    prevBox,
    mkRange('확대','z',PHOTO_ZOOM_MIN,PHOTO_ZOOM_MAX,5,v=>v+'%'),
    mkRange('가로 초점','x',0,100,1,v=>v+'%'),
    mkRange('세로 초점','y',0,100,1,v=>v+'%'),
    resetFitBtn=btn('이 사진 초점 초기화',()=>{writeFit(def(),false);renderFitEditor()},{class:'ch-reset',disabled:f0.z===100&&f0.x===50&&f0.y===50})));
  };
  s.gallery.forEach((v,i)=>{
   const curFit=galleryFitOf(s,i);
   const hasFit=curFit.z!==100||curFit.x!==50||curFit.y!==50;
   const item=el('div',{class:'gal-item'+(hasFit?' has-fit':'')+(galleryFitIdx===i?' editing-fit':''),role:'listitem',draggable:'true','data-i':String(i),'aria-label':'갤러리 사진 '+(i+1)});
   const imgStyle=hasFit?{objectPosition:curFit.x+'% '+curFit.y+'%',...(curFit.z!==100?{transform:'scale('+(curFit.z/100)+')',transformOrigin:curFit.x+'% '+curFit.y+'%'}:{})}:null;
   const img=el('img',{class:'gal-img',src:v,alt:'갤러리 사진 '+(i+1),draggable:false,style:imgStyle});
   const dragHandle=el('button',{type:'button',class:'gal-drag',draggable:'true','aria-label':(i+1)+'번째 사진 순서 바꾸기',title:'끌어서 순서 바꾸기'});
   dragHandle.innerHTML=GAL_DRAG_SVG;
   const remove=btn('',e=>{e.preventDefault();e.stopPropagation();removeAt(i)},{class:'gal-del','aria-label':(i+1)+'번째 사진 삭제',title:'사진 삭제'});
   remove.innerHTML=GAL_TRASH_SVG;
   const toggleFit=e=>{e.preventDefault();e.stopPropagation();galleryFitIdx=galleryFitIdx===i?-1:i;renderFitEditor()};
   const focusBtn=btn('편집',toggleFit,{class:'gal-focus'+(galleryFitIdx===i?' active':''),'aria-label':(i+1)+'번째 사진 크롭 · 초점 조절'});
   item.addEventListener('click',e=>{
    if(e.target.closest('.gal-drag,.gal-del,.gal-focus'))return;
    galleryFitIdx=galleryFitIdx===i?-1:i;renderFitEditor();
   });
   item.append(img,el('div',{class:'gal-overlay'},dragHandle,remove,focusBtn));
   itemRefs.push({item,img,focusBtn});
   bindGalleryDrag(dragHandle,item,grid,i,move,dragState);
   grid.append(item);
  });
  renderFitEditor();
  const handleGalleryUpload=async files=>{
   try{
    const cur=Array.isArray(act.state().gallery)?act.state().gallery:[];
    const images=await processImageFiles(files,true,cur.length,GAL_MAX);
    if(images.length)change('gallery',[...cur,...images],true);
   }catch(err){act.toast(err.message)}
  };
  const upIcon=el('span',{class:'gal-up-ico','aria-hidden':'true'});
  upIcon.innerHTML=GAL_UPLOAD_SVG;
  const dropzone=bindPhotoDrop(el('label',{class:'gal-dropzone dropzone'},
   el('span',{class:'gal-up-row'},upIcon,el('strong',{class:'gal-up-title'},`사진 추가 (최대 ${GAL_MAX}장)`)),
   el('small',{class:'gal-up-sub'},`JPG·PNG·WebP · 최소 ${MIN_PHOTO_PX}×${MIN_PHOTO_PX}px 권장`),
   el('small',{class:'gal-up-sub2'},'여기로 끌어다 놓아도 돼요'),
   el('input',{type:'file',accept:'image/*',multiple:true,onchange:async e=>{
    const files=[...e.target.files];if(!files.length)return;
    try{await handleGalleryUpload(files)}finally{e.target.value=''}
   }})),handleGalleryUpload);
  add(
   el('div',{class:'gal-head'},el('strong',{class:'gal-count'},`사진 ${s.gallery.length} / ${GAL_MAX}장`)),
   el('p',{class:'muted gal-guide'},'사진을 누르면 보일 영역·자르기 창이 열려요 · 손잡이(⋮⋮)를 끌면 순서가 바뀌어요 · 휴지통으로 지워요'),
   dropzone,
   grid,
   fitHost,
   h('갤러리 레이아웃'),
   choice('galleryLayout',GALLERY_LAYOUTS),
   h('보기 · 사진 보호'),
   check('galleryLightbox','사진 크게 보기 (라이트박스)'),
   check('galleryProtect','사진 보호 (우클릭 · 드래그 · 길게 눌러 저장 · 확대 방지)'));
  break;}
 case 'invitation':
  add(
   h('인사말 템플릿'),
   choice('invitationStyle',INVITATION_STYLES),
   h('정렬'),
   choice('invitationAlign',INVITATION_ALIGNS),
   samples('샘플 문구',Object.keys(greetingSamples),n=>change('greeting',greetingSamples[n],true)),
   field('greeting','인사말','textarea','인사말을 입력해 주세요.',{maxlength:300}),
   invParentsOrderBox(),
   nameColorsBox());
  break;
 case 'couple':
  for(const [k,n] of [['g','신랑'],['b','신부']])add(h(n),photoSlot(k+'Portrait',n+' 사진 넣기'),photoFitBox(k+'Portrait',n+' 사진'),field(k+'Intro',n+' 소개','textarea','',{maxlength:200}));
  add(h('인터뷰'),entries('questions','질문','답변'));break;
 case 'letter':for(const [k,n] of [['g','신랑'],['b','신부']])add(field(k+'Letter',n+' 측 편지','textarea','',{maxlength:400}),photoSlot(k+'LetterPhoto',n+' 측 손편지 사진'),photoFitBox(k+'LetterPhoto',n+' 측 손편지 사진'));break;
 case 'location':{
  const off=mapOffsetOf(s);
  let mapResetBtn;
  const syncMapReset=()=>{if(mapResetBtn)mapResetBtn.disabled=!mapOffsetOf(act.state()).adjusted};
  const mapRange=(label,k,fmt)=>{
   const out=el('output',{},fmt(mapOffsetOf(s)[k==='mapOffsetX'?'x':'y']));
   const r=el('input',{type:'range',min:MAP_OFFSET_MIN,max:MAP_OFFSET_MAX,step:1,value:mapOffsetOf(s)[k==='mapOffsetX'?'x':'y'],'aria-label':'지도 '+label,oninput:e=>{const v=Number(e.target.value);out.textContent=fmt(v);change(k,v);syncMapReset()}});
   return el('label',{class:'field ty-size'},el('span',{class:'ty-label'},label,out),r);
  };
  add(
   field('address','주소','text','예: 서울 강남구 테헤란로 123'),
   field('venuePhone','예식장 전화번호 (선택)','tel','02-000-0000'),
   check('mapEmbed','청첩장 안에 지도 바로 보여 주기'),
   ...(s.mapEmbed!==false?[
    h('지도 중앙 핀 위치 미세 조정'),
    el('p',{class:'muted'},'약도 지도 위 핀(지도 중심)을 상하좌우로 조금 옮길 수 있어요. 기본값은 기존 위치 그대로예요.'),
    mapRange('좌우 위치','mapOffsetX',v=>v>0?'오른쪽 '+v:v<0?'왼쪽 '+Math.abs(v):'가운데'),
    mapRange('상하 위치','mapOffsetY',v=>v>0?'아래 '+v:v<0?'위 '+Math.abs(v):'기본'),
    mapResetBtn=btn('지도 위치 초기화',()=>act.patch({mapOffsetX:0,mapOffsetY:0},true),{class:'ch-reset',disabled:!off.adjusted})
   ]:[]),
   entries('directions','교통 안내','설명'));
  break;}
 case 'info':{
  const items=()=>act.state().infoItems||[];
  const move=(from,to)=>change('infoItems',moveGalleryItem(items(),from,to),true);
  const list=el('div',{class:'info-edit'});
  (s.infoItems||[]).forEach((it,i)=>{
   const card=el('div',{class:'note info-card','data-i':String(i)});
   const handle=btn('⋮⋮',null,{class:'drag-handle info-handle','aria-label':(it.title||'안내 '+(i+1))+' 순서 바꾸기',title:'끌어서 순서를 바꿔요'});
   const update=(name,v)=>change('infoItems',items().map((x,j)=>i===j?{...x,[name]:v}:x));
   card.append(el('div',{class:'info-card-head'},handle,el('b',{},it.title||('안내 '+(i+1)))),
    el('label',{class:'field'},'안내',el('input',{value:it.title||'',oninput:e=>update('title',e.target.value)})),
    el('label',{class:'field'},'내용',el('textarea',{value:it.body||'',oninput:e=>update('body',e.target.value)})),
    btn('빼기',()=>change('infoItems',items().filter((_,j)=>i!==j),true)));
   bindInfoDrag(handle,card,list,i,move);
   list.append(card);
  });
  const style=()=>cleanInfoStyle(act.state().infoStyle);
  const writeStyle=(patch,refresh=false)=>change('infoStyle',cleanInfoStyle({...style(),...patch}),refresh);
  const range=(label,key,min,max,step,fmt,fallback)=>{
   const cur=key==='size'?(style()[key]??fallback):infoSizeOf(style(),key);
   const out=el('output',{},fmt(cur));
   const r=el('input',{type:'range',min,max,step,value:cur,'aria-label':'안내사항 '+label,oninput:e=>{
    const v=Number(e.target.value);out.textContent=fmt(v);
    if(key==='labelSize'||key==='titleSize'||key==='bodySize'){
     const curStyle=style();
     writeStyle({labelSize:infoSizeOf(curStyle,'labelSize'),titleSize:infoSizeOf(curStyle,'titleSize'),bodySize:infoSizeOf(curStyle,'bodySize'),[key]:v});
    }else writeStyle({[key]:v});
   }});
   return el('label',{class:'field ty-size'},el('span',{class:'ty-label'},label,out),r);
  };
  const font=el('select',{'aria-label':'안내사항 글꼴',onchange:e=>writeStyle({font:e.target.value},true)},el('option',{value:''},'기본값'));
  for(const name of coverFonts())font.append(el('option',{value:name,...(style().font===name?{selected:true}:{})},name));
  const swatches=[['기본',''],['포인트','accent'],['먹색','#2c2825'],['갈색','#6b5344'],['회색','#6f6a64']];
  const colorRow=el('div',{class:'swatches info-swatches'},...swatches.map(([name,val])=>{
   const active=val==='accent'?style().color===s.accent:val?style().color===val:!style().color;
   const b=btn(name,()=>writeStyle({color:val==='accent'?s.accent:val},true),{class:active?'active':''});
   if(val&&val!=='accent')b.style.setProperty('--swatch',val);
   if(val==='accent')b.style.setProperty('--swatch',s.accent);
   return b;
  }));
  const dirty=Object.keys(style()).length>0;
  add(samples('샘플 공지',noticeSamples.map(x=>x.title),n=>change('infoItems',[...items(),noticeSamples.find(x=>x.title===n)],true)),
   el('p',{class:'muted'},'왼쪽 손잡이를 끌어 안내 순서를 바꿀 수 있어요. 입력칸과 빼기 버튼은 그대로 사용할 수 있어요.'),
   list,
   btn('+ 안내 더하기',()=>change('infoItems',[...items(),{title:'',body:''}],true)),
   h('안내사항 글씨'),
   el('p',{class:'muted'},'이 안내사항 칸의 글자 색, 글꼴, 자간, 행간과 제목·항목 글씨 크기를 따로 바꿀 수 있어요.'),
   el('label',{class:'field'},'글자 색',colorRow),
   el('label',{class:'field'},'직접 고르기',el('input',{type:'color',value:style().color||s.accent||'#624141','aria-label':'안내사항 글자 색',oninput:e=>writeStyle({color:e.target.value})})),
   el('label',{class:'field'},'글꼴',font),
   range('칸 제목 크기','labelSize',INFO_SIZE_MIN,INFO_SIZE_MAX,5,v=>v+'%',100),
   range('항목 제목 크기','titleSize',INFO_SIZE_MIN,INFO_SIZE_MAX,5,v=>v+'%',100),
   range('항목 내용 크기','bodySize',INFO_SIZE_MIN,INFO_SIZE_MAX,5,v=>v+'%',100),
   range('자간','tracking',INFO_TRACK_MIN,INFO_TRACK_MAX,1,v=>(v/100).toFixed(2)+'em',0),
   range('행간','leading',INFO_LEAD_MIN,INFO_LEAD_MAX,5,v=>(v/100).toFixed(2),180),
   btn('안내사항 글씨 기본값으로',()=>change('infoStyle',{},true),{class:'ty-reset',disabled:!dirty}));
  break;}
 case 'interview':add(samples('샘플 질문',Object.keys(interviewSamples),n=>change('interview',interviewSamples[n].map(x=>({...x})),true)),list('interview',[['title','질문'],['body','답변','textarea']],{title:'',body:''}));break;
 case 'timeline':{
   const k='timeline';
   const upd=(i,name,v,refresh=false)=>change(k,act.state()[k].map((x,j)=>i===j?{...x,[name]:v}:x),refresh);
   const photoBox=(it,i)=>{
     const handle=async files=>{try{const imgs=await processImageFiles(files,false,0);if(imgs.length)upd(i,'photo',imgs[0],true)}catch(err){act.toast(err.message)}};
     return bindPhotoDrop(el('div',{class:'thumbs tl-photo-edit photo-drop'},
      it.photo?el('img',{src:it.photo,alt:'타임라인 사진 미리보기'}):el('small',{class:'tl-nophoto'},'사진 없음'),
      el('label',{class:'upload dropzone'},el('span',{},it.photo?'사진 바꾸기':'사진 올리기'),el('input',{type:'file',accept:'image/*','aria-label':(i+1)+'번째 타임라인 사진',onchange:async e=>{
        const files=[...e.target.files];if(!files.length)return;
        try{await handle(files)}finally{e.target.value=''}
      }})),
      it.photo&&btn('사진 빼기',()=>upd(i,'photo','',true))),handle);
   };
   add(el('p',{class:'muted'},'각 순간마다 사진을 넣을 수 있어요. 사진이 없는 항목은 글만 보여요.'),
    el('div',{},...s[k].map((it,i)=>el('div',{class:'note'},
     ...[['date','날짜','date'],['title','제목'],['body','짧은 메모']].map(([f,label,type])=>el('label',{class:'field'},label,el('input',{...(type?{type}:{}),value:it[f]||'',oninput:e=>upd(i,f,e.target.value)}))),
     photoBox(it,i),
     btn('항목 빼기',()=>change(k,act.state()[k].filter((_,j)=>i!==j),true)))),
    btn('+ 더하기',()=>change(k,[...act.state()[k],{date:'',title:'',body:'',photo:''}],true))));
   break}
 case 'together':add(field('togetherStart','처음 만난 날','date'),check('togetherInDay','달력 섹션에도 함께 보여 주기'));break;
case 'wreath':{
   const k='noticeItems';
   const items=()=>act.state()[k]||[];
   const upd=(i,name,v,refresh=false)=>change(k,items().map((x,j)=>i===j?{...x,[name]:v}:x),refresh);
   const photoBox=(it,i)=>{
     const handle=async files=>{try{const imgs=await processImageFiles(files,false,0);if(imgs.length)upd(i,'photo',imgs[0],true)}catch(err){act.toast(err.message)}};
     return bindPhotoDrop(el('div',{class:'thumbs tl-photo-edit notice-photo-edit photo-drop'},
      it.photo?el('img',{src:it.photo,alt:'안내 사진 미리보기'}):el('small',{class:'tl-nophoto'},'사진 없음'),
      el('label',{class:'upload dropzone'},el('span',{},it.photo?'사진 바꾸기':'사진 올리기'),el('input',{type:'file',accept:'image/*','aria-label':(i+1)+'번째 안내 사진',onchange:async e=>{
        const files=[...e.target.files];if(!files.length)return;
        try{await handle(files)}finally{e.target.value=''}
      }})),
      it.photo&&btn('사진 빼기',()=>upd(i,'photo','',true))),handle);
   };
   add(el('p',{class:'muted'},'탭마다 안내 하나를 넣을 수 있어요. 하객은 탭을 누르거나 옆으로 밀어서 넘겨 봐요. 사진은 선택이에요.'),
    samples('화환 안내 샘플',['정중하게','따뜻하게','안내형'],n=>{const text=wreathSamples[['정중하게','따뜻하게','안내형'].indexOf(n)];const cur=items();change(k,cur.length?cur.map((x,j)=>j===0?{...x,body:text}:x):[{tab:'화환 안내',photo:'',body:text}],true)}),
    el('div',{},...s[k].map((it,i)=>el('div',{class:'note'},
     el('label',{class:'field'},'탭 이름',el('input',{value:it.tab||'',maxlength:20,placeholder:'예: 식사 안내',oninput:e=>upd(i,'tab',e.target.value)})),
     photoBox(it,i),
     el('label',{class:'field'},'안내 문구',el('textarea',{value:it.body||'',maxlength:400,placeholder:'안내 문구를 적어 주세요.',oninput:e=>upd(i,'body',e.target.value)})),
     btn('항목 빼기',()=>change(k,items().filter((_,j)=>i!==j),true)))),
    btn('+ 더하기',()=>change(k,[...items(),{tab:'',photo:'',body:''}],true))));
   break}
 case 'quiz':{
  const items=()=>cleanQuizItems(act.state().quiz);
  const current=cleanQuizItems(s.quiz);
  const setItems=(next,refresh=false)=>change('quiz',next,refresh);
  const updItem=(i,patchObj,refresh=false)=>{
   const next=items().map((x,j)=>j===i?{...x,...patchObj}:x);
   setItems(next,refresh);
  };
  const moveQ=(from,to)=>{
   const cur=items();
   const next=moveQuizItem(cur,from,to);
   if(next!==cur)setItems(next,true);
  };
  const delQ=i=>setItems(items().filter((_,j)=>j!==i),true);
  const addQ=()=>{
   const cur=items();if(cur.length>=QUIZ_MAX_ITEMS)return;
   quizEditIdx=cur.length;
   setItems([...cur,{question:'',options:['','','',''],answer:0,explanation:'',type:'객관식',winRule:'맞힌 사람 전원',timeLimit:0,answerText:''}],true);
  };
  const ready=playableQuizItems(current).length;
  const seg=(label,options,value,onPick)=>el('div',{class:'quiz-seg',role:'group','aria-label':label},...options.map(opt=>btn(opt,()=>onPick(opt),{class:opt===value?'active':''})));
  add(
   el('div',{class:'quiz-info'},el('b',{},'퀴즈쇼 안내 ⓘ'),el('p',{},'식장 스크린에 문제를 띄우고, 하객이 휴대폰으로 답하는 실시간 퀴즈예요.'),el('p',{},'식장에 스크린(TV·프로젝터)과 인터넷이 필요해요.')),
   el('div',{class:'quiz-copy-box'},
    el('label',{class:'field'},'제목',el('input',{type:'text',maxlength:40,value:s.quizTitle||'','placeholder':'하객 참여 미니 이벤트',oninput:e=>change('quizTitle',e.target.value)})),
    el('label',{class:'field'},'내용',el('textarea',{rows:5,maxlength:400,value:s.quizBody||'',placeholder:DEFAULT_QUIZ_BODY,oninput:e=>change('quizBody',e.target.value)})),
    el('div',{class:'field'},'문구 정렬',el('div',{class:'quiz-align'},...[['왼쪽','☰'],['가운데','≡'],['오른쪽','☰']].map(([v,ico])=>btn(ico,()=>change('quizAlign',v,true),{class:(s.quizAlign||'가운데')===v?'active':'','aria-label':v+' 정렬','aria-pressed':String((s.quizAlign||'가운데')===v)}))))),
   el('div',{class:'quiz-make'},
    el('div',{class:'quiz-make-head'},el('b',{},'✓ 문제 만들기'),el('span',{class:'quiz-ready'+(ready?' on':'')},ready?`준비 완료 · 문제 ${ready}개`:'문제를 준비해 주세요')),
    el('div',{class:'quiz-rank-set'},
     el('p',{},'퀴즈가 끝나면 최종 순위 공개하기 ⓘ'),
     seg('순위 공개',['끄기','켜기'],s.quizRevealRank===false?'끄기':'켜기',v=>change('quizRevealRank',v==='켜기',true)),
     el('label',{class:'quiz-topn'},'몇 등까지 공개할까요?',el('input',{type:'number',min:1,max:10,value:s.quizRankTop||3,'aria-label':'공개할 등수',oninput:e=>change('quizRankTop',Math.max(1,Math.min(10,Number(e.target.value)||3)))}),'등까지'),
     el('p',{class:'muted'},'많이 맞힌 순, 같으면 답변 시간이 빠른 순입니다.'))));

  const listWrap=el('div',{class:'info-edit quiz-edit-list'});
  current.forEach((it,i)=>{
   const card=el('div',{class:'info-card quiz-q-card'+(quizEditIdx===i?' is-edit':''),'data-i':String(i)});
   const handle=btn('⋮⋮',null,{class:'drag-handle info-handle','aria-label':(i+1)+'번 질문 순서 바꾸기',title:'끌어서 순서를 바꿔요'});
   if(quizEditIdx!==i){
    card.append(el('button',{type:'button',class:'quiz-sum',onclick:()=>{quizEditIdx=i;act.patch({},true)}},el('b',{},String(i+1)),el('span',{},it.question||'새 문제'),el('small',{},(it.type||'객관식')+' · '+(it.timeLimit?it.timeLimit+'초':'제한 없음'))),btn('삭제',()=>delQ(i),{class:'mini-reset'}));
    bindInfoDrag(handle,card,listWrap,i,moveQ);
    listWrap.append(card);
    return;
   }
   const head=el('div',{class:'info-card-head quiz-card-head'},
    handle,
    el('strong',{class:'quiz-q-num'},String(i+1)),
    el('div',{class:'quiz-card-acts'},
     btn('삭제',()=>delQ(i),{class:'mini-reset'})));
   const optRows=it.options.map((opt,oi)=>{
    const isAns=it.answer===oi;
    const pickAns=()=>updItem(i,{answer:oi},true);
    const delOpt=()=>{
     const cur=items()[i];
     if(!cur||cur.options.length<=QUIZ_MIN_OPTIONS)return;
     const nextOpts=cur.options.filter((_,k)=>k!==oi);
     let nextAns=cur.answer;
     if(oi<nextAns)nextAns-=1;
     else if(oi===nextAns)nextAns=Math.min(nextAns,nextOpts.length-1);
     updItem(i,{options:nextOpts,answer:Math.max(0,nextAns)},true);
    };
    return el('div',{class:'quiz-opt-row'+(isAns?' is-ans':'')},
     btn('',pickAns,{class:'quiz-radio'+(isAns?' active':''),'aria-pressed':String(isAns),'aria-label':`${i+1}번 문제 ${oi+1}번 보기를 정답으로 선택`}),
     el('input',{type:'text',maxlength:QUIZ_OPTION_MAX,value:opt||'',placeholder:(oi+1)+'번 보기','aria-label':`${i+1}번 문제 ${oi+1}번 보기`,oninput:e=>{
      const cur=items()[i];if(!cur)return;
      const nextOpts=cur.options.map((v,k)=>k===oi?e.target.value:v);
      updItem(i,{options:nextOpts},false);
     }}),
     btn('×',delOpt,{class:'quiz-opt-del',disabled:it.options.length<=QUIZ_MIN_OPTIONS,'aria-label':`${i+1}번 문제 ${oi+1}번 보기 삭제`,title:it.options.length<=QUIZ_MIN_OPTIONS?'보기는 최소 2개 필요해요':'보기 삭제'}));
   });
   const addOpt=btn('+ 보기 추가',()=>{
    const cur=items()[i];if(!cur||cur.options.length>=QUIZ_MAX_OPTIONS)return;
    updItem(i,{options:[...cur.options,'']},true);
   },{class:'mini-reset quiz-add-opt',disabled:it.options.length>=QUIZ_MAX_OPTIONS});
   card.append(
    head,
    el('div',{class:'field'},'종류',seg('종류',QUIZ_TYPES,it.type||'객관식',v=>updItem(i,{type:v},true))),
    el('label',{class:'field'},'문제',el('input',{type:'text',maxlength:QUIZ_QUESTION_MAX,value:it.question||'',placeholder:'예: 두 사람이 처음 만난 계절은?',oninput:e=>updItem(i,{question:e.target.value},false)})),
    (it.type||'객관식')==='주관식'
     ?el('label',{class:'field'},'정답',el('input',{type:'text',maxlength:QUIZ_OPTION_MAX,value:it.answerText||'',placeholder:'주관식 정답',oninput:e=>updItem(i,{answerText:e.target.value},false)}))
     :el('div',{class:'quiz-opts-edit'},
      el('div',{class:'quiz-opts-head'},el('small',{class:'muted'},'보기 · 동그라미 = 정답'),addOpt),
      ...optRows),
    el('div',{class:'field'},'정답자 기준',seg('정답자 기준',QUIZ_WIN_RULES,it.winRule||'맞힌 사람 전원',v=>updItem(i,{winRule:v},true))),
    el('div',{class:'field'},'제한 시간',seg('제한 시간',['제한 없음','10초','20초','30초'],it.timeLimit?it.timeLimit+'초':'제한 없음',v=>updItem(i,{timeLimit:v==='제한 없음'?0:Number(v.replace('초',''))},true))),
    el('p',{class:'muted'},'진행자도 진행자 링크에서 미리 바꿀 수 있어요(나중에 바꾼 쪽이 적용돼요).'),
    btn('수정 완료',()=>{quizEditIdx=-1;act.patch({},true)},{class:'quiz-done'}));
   bindInfoDrag(handle,card,listWrap,i,moveQ);
   listWrap.append(card);
  });
  const resCur=()=>cleanQuizResults(act.state().quizResults);
  const res0=cleanQuizResults(s.quizResults);
  const hasCustomRes=Boolean(res0.high.trim()||res0.mid.trim()||res0.low.trim());
  const resBadge=el('i',{class:'ty-on',hidden:!hasCustomRes},'설정됨');
  let resResetBtn;
  const syncRes=()=>{
   const r=resCur();
   const on=Boolean(r.high.trim()||r.mid.trim()||r.low.trim());
   resBadge.hidden=!on;
   if(resResetBtn)resResetBtn.disabled=!on;
  };
  const setRes=(tier,v)=>{
   change('quizResults',{...resCur(),[tier]:v.slice(0,QUIZ_RESULT_MSG_MAX)},false);
   syncRes();
  };
  const resBox=el('details',{class:'ty-box quiz-results-box',open:hasCustomRes},
   el('summary',{},'결과 문구 설정 (점수별 메시지)',resBadge),
   el('p',{class:'muted'},'마지막 점수 화면에 보여 줄 문구예요. 비워 두면 기본 문구가 표시돼요.'),
   el('label',{class:'field'},'높은 점수 (80% 이상)',el('textarea',{rows:2,maxlength:QUIZ_RESULT_MSG_MAX,value:res0.high,placeholder:DEFAULT_QUIZ_RESULTS.ko.high,oninput:e=>setRes('high',e.target.value)})),
   el('label',{class:'field'},'중간 점수 (40% ~ 79%)',el('textarea',{rows:2,maxlength:QUIZ_RESULT_MSG_MAX,value:res0.mid,placeholder:DEFAULT_QUIZ_RESULTS.ko.mid,oninput:e=>setRes('mid',e.target.value)})),
   el('label',{class:'field'},'낮은 점수 (40% 미만)',el('textarea',{rows:2,maxlength:QUIZ_RESULT_MSG_MAX,value:res0.low,placeholder:DEFAULT_QUIZ_RESULTS.ko.low,oninput:e=>setRes('low',e.target.value)})),
   resResetBtn=btn('결과 문구 초기화',()=>change('quizResults',{high:'',mid:'',low:''},true),{class:'ty-reset',disabled:!hasCustomRes}));
  add(
   current.length?listWrap:el('p',{class:'muted quiz-edit-empty'},'아직 추가된 질문이 없어요. 샘플 퀴즈를 불러오거나 아래 버튼으로 질문을 추가해 보세요.'),
   samples('샘플 퀴즈',Object.keys(quizSamples),n=>setItems(quizSamples[n].map(x=>({...x,options:[...x.options]})),true)),
   btn('+ 질문 추가하기',addQ,{disabled:current.length>=QUIZ_MAX_ITEMS}),
   resBox);
  break;}
 case 'account':{
  const list=()=>act.state().accounts||[];
  const saveRows=(i,rows,refresh=false)=>change('accounts',list().map((x,j)=>i===j?{...x,body:formatAccountBody(rows)}:x),refresh);
  add(check('accountOpen','계좌 처음부터 펼쳐 보이기'),el('p',{class:'muted'},'여러 줄로 적어 둔 계좌도 한 줄씩 나뉘어 보이고, 하객은 계좌마다 복사할 수 있어요.'));
  (s.accounts||[]).forEach((it,i)=>{
   const rows=parseAccountBody(it.body);
   const card=el('div',{class:'note acct-edit'});
   card.append(el('label',{class:'field'},'계좌 이름',el('input',{value:it.title||'',placeholder:'예: 신랑측',oninput:e=>change('accounts',list().map((x,j)=>i===j?{...x,title:e.target.value}:x))})));
   const rowBox=el('div',{class:'acct-edit-rows'});
   const paintRows=current=>{
    rowBox.replaceChildren(...current.map((row,ri)=>el('div',{class:'acct-edit-row'},
     el('input',{value:row.holder||'',placeholder:'예금주','aria-label':'예금주',oninput:e=>{current[ri]={...current[ri],holder:e.target.value,raw:''};saveRows(i,current)}}),
     el('input',{value:row.bank||'',placeholder:'은행','aria-label':'은행',oninput:e=>{current[ri]={...current[ri],bank:e.target.value,raw:''};saveRows(i,current)}}),
     el('input',{value:row.number||'',placeholder:'계좌번호','aria-label':'계좌번호',oninput:e=>{current[ri]={...current[ri],number:e.target.value,raw:''};saveRows(i,current)}}),
     btn('빼기',()=>{current.splice(ri,1);saveRows(i,current,true)})
    )),btn('+ 계좌 추가',()=>{current.push({holder:'',bank:'',number:'',raw:''});paintRows(current)}));
   };
   paintRows(rows.map(r=>({...r})));
   card.append(rowBox,btn('이 묶음 빼기',()=>change('accounts',list().filter((_,j)=>i!==j),true)));
   add(card);
  });
  add(btn('+ 계좌 묶음 더하기',()=>change('accounts',[...list(),{title:'',body:''}],true)));
  break;}
 case 'contact':for(const [i,n] of ['신랑','신랑 아버지','신랑 어머니','신부','신부 아버지','신부 어머니'].entries())add(field('tel'+i,n,'tel','010-0000-0000'));break;
 case 'ending':add(h('스타일'),choice('endingStyle',['기본','스크롤 페이드','블러 카드']),field('ending','마지막 인사','textarea','',{maxlength:150}),photoSlot('endingPhoto','마지막 사진 넣기'),photoFitBox('endingPhoto','마지막 사진'));break;
 case 'guests':{
  const qs=()=>Array.isArray(act.state().rsvpQuestions)?act.state().rsvpQuestions:[];
  const curOrder=cleanRsvpOrder(s.rsvpOrder,s.rsvpQuestions);
  const qById=Object.fromEntries((s.rsvpQuestions||[]).map(q=>[q.id,q]));
  const metaMap={
   attend:{label:'참석 여부',on:true,core:true},
   side:{label:'신랑측 / 신부측',on:true,core:true},
   guests:{label:s.rsvpCompanionCount?'동행인 수 (본인 제외)':'본인 포함 인원',on:true,core:true},
   companion:{label:'동행인 성함',on:Boolean(s.rsvpCompanionName)},
   meal:{label:s.rsvpMealSplit?'식사 여부 · 인원 분리':'식사 여부',on:Boolean(s.rsvpMeal)},
   shuttle:{label:'셔틀버스',on:Boolean(s.rsvpShuttle)},
   bus:{label:'전세버스(대절버스)',on:Boolean(s.rsvpBus)},
   reception:{label:'피로연 참석',on:Boolean(s.rsvpReception)},
   afterparty:{label:'애프터파티 참석',on:Boolean(s.rsvpAfterparty)}
  };
  const orderList=el('div',{class:'rsvp-order-edit'});
  const orderRowRefs=new Map();
  const moveOrder=(from,to)=>{
   const next=moveGalleryItem(cleanRsvpOrder(act.state().rsvpOrder,qs()),from,to);
   change('rsvpOrder',next,true);
  };
  curOrder.forEach((key,i)=>{
   const q=qById[key];
   const info=metaMap[key]||{label:q?.label?.trim()||'직접 만든 질문',on:Boolean(q?.label?.trim()),custom:true};
   const card=el('div',{class:'info-card rsvp-order-row'+(info.on?'':' is-off'),'data-i':String(i)});
   const handle=btn('⋮⋮',null,{class:'drag-handle info-handle','aria-label':info.label+' 순서 바꾸기',title:'끌어서 순서를 바꿔요'});
   const lblNode=el('span',{class:'rsvp-order-lbl'},info.label);
   const badge=el('small',{class:'rsvp-badge'+(info.on?' on':'')},info.core?'기본':info.custom?'직접 질문':info.on?'켜짐':'꺼짐');
   card.append(handle,lblNode,badge);
   orderRowRefs.set(key,{card,lblNode,badge});
   bindInfoDrag(handle,card,orderList,i,moveOrder);
   orderList.append(card);
  });
  const updQ=(idx,patchObj,refresh=false)=>{
   const next=qs().map((item,j)=>j===idx?{...item,...patchObj}:item);
   change('rsvpQuestions',next,refresh);
  };
  const addQ=()=>{
   const cur=qs();if(cur.length>=RSVP_QUESTIONS_MAX)return;
   let n=cur.length+1;const used=new Set(cur.map(x=>x.id));
   while(used.has('q_'+n))n++;
   const id='q_'+n;
   const nextQs=[...cur,{id,label:'',type:'text',options:[],required:false}];
   const nextOrd=cleanRsvpOrder([...(act.state().rsvpOrder||[]),id],nextQs);
   act.patch({rsvpQuestions:nextQs,rsvpOrder:nextOrd},true);
  };
  const delQ=idx=>{
   const cur=qs(),removed=cur[idx];
   const nextQs=cur.filter((_,j)=>j!==idx);
   const nextOrd=cleanRsvpOrder((act.state().rsvpOrder||[]).filter(k=>k!==removed?.id),nextQs);
   act.patch({rsvpQuestions:nextQs,rsvpOrder:nextOrd},true);
  };
  const deadlineClosed=Boolean(s.rsvpDeadline)&&isRsvpDeadlinePassed(s.rsvpDeadline);
  add(
   check('rsvp','참석 여부 받기'),
   check('rsvpSheet','접속 시 팝업 띄우기 (청첩장을 열면 아래에서 응답 창 표시)'),
   h('응답 마감일'),
   el('div',{class:'fields'},
    field('rsvpDeadline','마감일 (한국 시간 기준)','date'),
    s.rsvpDeadline&&btn('마감일 지우기',()=>change('rsvpDeadline','',true),{class:'mini-reset'})),
   el('p',{class:'muted'},deadlineClosed?'현재 마감일이 지나 하객 화면과 서버에서 응답이 차단되어 있어요.':'마감일 당일까지 응답을 받고, 마감일 다음 날(한국 시간 0시)부터 하객 응답이 자동으로 막혀요.'),
   h('세부 항목 토글'),
   check('rsvpCompanionName','동행인 성함 입력 받기'),
   check('rsvpCompanionCount','동행인 수 별도 입력 (본인 제외)'),
   check('rsvpMeal','식사 여부 묻기'),
   s.rsvpMeal&&check('rsvpMealSplit','식사 인원 분리 (어른 / 아이)'),
   check('rsvpShuttle','셔틀버스 이용 여부 묻기'),
   check('rsvpBus','전세버스(대절버스) 이용 여부 묻기'),
   check('rsvpReception','피로연 참석 여부 묻기'),
   check('rsvpAfterparty','애프터파티 참석 여부 묻기'),
   h('응답 항목 순서 (끌어서 변경)'),
   el('p',{class:'muted'},'왼쪽 손잡이(⋮⋮)를 끌어 하객에게 보여 줄 항목 순서를 바꿀 수 있어요.'),
   orderList,
   h('직접 만든 질문'),
   el('p',{class:'muted'},'주관식 또는 선택형 질문을 최대 10개까지 추가할 수 있어요.'),
   el('div',{},...(s.rsvpQuestions||[]).map((q,i)=>el('div',{class:'note rsvp-q-card'},
    el('label',{class:'field'},'질문 내용',el('input',{type:'text',maxlength:60,placeholder:'예: 알레르기나 요청 사항이 있나요?',value:q.label||'',oninput:e=>{const v=e.target.value;updQ(i,{label:v});const ref=orderRowRefs.get(q.id);if(ref){const trimmed=v.trim();ref.lblNode.textContent=trimmed||'직접 만든 질문';ref.card.classList.toggle('is-off',!trimmed);ref.badge.classList.toggle('on',Boolean(trimmed))}}})),
    el('div',{class:'choices'},
     btn('주관식',()=>updQ(i,{type:'text'},true),{class:(q.type||'text')==='text'?'active':''}),
     btn('선택형',()=>updQ(i,{type:'choice',options:q.options?.length?q.options:['예','아니오']},true),{class:q.type==='choice'?'active':''})),
    q.type==='choice'&&el('label',{class:'field'},'선택지 (줄바꿈 또는 쉼표로 구분)',el('textarea',{rows:3,placeholder:'한식\n양식\n채식',value:(q.options||[]).join('\n'),oninput:e=>{const opts=e.target.value.split(/[\n,]/).map(x=>x.trim().slice(0,30)).filter(Boolean).slice(0,8);updQ(i,{options:opts})}})),
    el('label',{class:'check'},el('input',{type:'checkbox',checked:Boolean(q.required),onchange:e=>updQ(i,{required:e.target.checked},true)}),'필수 응답'),
    btn('질문 삭제',()=>delQ(i))))),
   btn('+ 질문 추가하기',addQ,{disabled:(s.rsvpQuestions||[]).length>=RSVP_QUESTIONS_MAX}),
   el('div',{class:'actions'},btn('응답 창 미리보기',()=>act.preview('rsvp')),btn('응답 양식 보기',()=>act.guest('rsvp')),btn('받은 응답 보기',act.responses)));
  break;}
 case 'rsvpTools':add(el('p',{class:'muted'},'참석 인원, 식사, 셔틀·전세버스, 피로연·애프터파티, 직접 만든 질문 응답을 모아 보고 엑셀에서 열 수 있는 CSV로 내려받아요.'),btn('응답 요약 · CSV 내려받기',act.responses,{class:'solid-btn'}));break;
 case 'dayGuide':add(check('dayAuto','예식 당일(한국 시간)에 청첩장을 열면 먼저 보여 주기'),field('dayParking','주차 안내','textarea','예: 지하 2~4층 2시간 무료'),field('dayTransit','교통 안내','textarea','비워 두면 오시는 길의 교통 안내를 써요'),field('dayNotice','당일 공지','textarea','예: 식사는 2층 연회장'),btn('당일 안내 미리보기',()=>act.preview('day'),{class:'solid-btn'}));break;
 case 'letterLink':{
  let d;try{d=JSON.parse(localStorage.getItem('invito-letter-draft')||'{}')}catch{d={}}
  const out=el('input',{readonly:true,'aria-label':'편지 링크'});const save=()=>{localStorage.setItem('invito-letter-draft',JSON.stringify(d));const base=act.shareUrl();out.value=base?base+(base.includes('?')?'&':'?')+'letter='+encodeLetter(d):'저장해서 하객 링크를 만들면 편지 링크가 완성돼요'};
  const inp=(k,label,area)=>el('label',{class:'field'},label,el(area?'textarea':'input',{value:d[k]||'',maxlength:area?1000:40,oninput:e=>{d[k]=e.target.value;save()}}));
  add(el('p',{class:'muted'},'받는 사람만을 위한 편지를 쓰면, 그 링크로 연 하객에게 편지가 먼저 보이고 청첩장으로 이어져요. 편지는 링크 안에만 담기고 서버에는 저장되지 않아요.'),inp('to','받는 사람'),inp('body','편지 내용',true),inp('from','보내는 사람 (비우면 두 사람 이름)'),out,el('div',{class:'actions'},btn('편지 미리보기',()=>{save();act.preview('letter')}),btn('링크 복사',()=>out.value.startsWith('http')?act.copy(out.value):act.toast(out.value))));save();break;}
 case 'language':{const u=act.shareUrl();const enUrl=u?u+(u.includes('?')?'&':'?')+'lang=en':'';add(choice('lang',['ko','en']),el('p',{class:'muted'},'en으로 바꾸면 제목·날짜·달력·버튼 같은 기본 문구가 영어로 바뀌어요. 이름과 직접 쓴 글은 그대로예요.'),enUrl?el('div',{class:'fields'},el('label',{class:'field'},'영문 링크',el('input',{readonly:true,value:enUrl}))):el('p',{class:'muted'},'저장 후에는 링크 끝에 lang=en을 붙이면 영문으로 열려요.'));break;}
 case 'qr':{
  const u=act.shareUrl()||new URL('./',location.href).href;
  const c=qrCanvas(u,8);c.className='qr-preview';
  const fname='invito-qr-'+(act.shareSlug?.()||act.shareId?.()||'card')+'.png';
  add(el('p',{class:'muted'},act.shareUrl()?'하객용 링크 QR이에요. 종이 청첩장에 넣어 보세요.':'아직 저장 전이라 편집기 주소로 만들었어요. 저장하면 하객용 링크 QR로 바뀌어요.'),c,el('small',{class:'muted'},u),btn('QR 이미지 저장 (PNG)',()=>download(qrCanvas(u,16).toDataURL('image/png'),fname),{class:'solid-btn'}));
  break;}
 case 'thanks':add(check('thanksAfter','예식 다음 날 감사장으로 바꾸기'),field('thanks','감사 인사','textarea','',{maxlength:200}));break;
 case 'share':{
  const img=s.shareMode==='사진 없이'?'':(s.shareMode==='다른 사진'?s.sharePhoto:s.coverPhoto);
  const ratio=SHARE_RATIOS.includes(s.shareRatio)?s.shareRatio:'기본';
  const ratioCls={'기본':'r-default','세로':'r-portrait','정사각':'r-square','가로':'r-landscape','2:1':'r-wide'}[ratio]||'r-default';
  const posX=Number.isFinite(Number(s.sharePosX))?Math.max(0,Math.min(100,Math.round(Number(s.sharePosX)))):50;
  const posY=Number.isFinite(Number(s.sharePosY))?Math.max(0,Math.min(100,Math.round(Number(s.sharePosY)))):50;
  const ogImg=img?el('img',{src:img,alt:'',draggable:false,style:{objectPosition:posX+'% '+posY+'%'}}):null;
  const ogFrame=el('div',{class:'og-img-wrap '+ratioCls},ogImg||el('div',{class:'og-noimg'},'사진 없음'));
  const card=el('div',{class:'og-card'+(ratio!=='기본'?' og-stacked':'')},ogFrame,el('div',{class:'og-meta'},el('b',{},s.shareTitle||s.groom+' ♥ '+s.bride+' 결혼합니다'),el('p',{},s.shareText||[s.date,s.venue].filter(Boolean).join(' · ')),el('small',{},location.host+(s.shareSlug?'/'+s.shareSlug:''))));
  let xRange,yRange,xOut,yOut,posReset;
  const updatePos=(nx,ny)=>{
   const cx=Math.max(0,Math.min(100,Math.round(nx))),cy=Math.max(0,Math.min(100,Math.round(ny)));
   if(ogImg)ogImg.style.objectPosition=cx+'% '+cy+'%';
   if(xRange)xRange.value=String(cx);if(xOut)xOut.textContent=cx+'%';
   if(yRange)yRange.value=String(cy);if(yOut)yOut.textContent=cy+'%';
   if(posReset)posReset.disabled=cx===50&&cy===50;
   act.patch({sharePosX:cx,sharePosY:cy});
  };
  if(ogImg&&ratio!=='기본'){
   ogFrame.classList.add('draggable-crop');
   const pick=ev=>{
    const r=ogFrame.getBoundingClientRect();
    updatePos(((ev.clientX-r.left)/r.width)*100,((ev.clientY-r.top)/r.height)*100);
   };
   ogFrame.addEventListener('pointerdown',e=>{
    e.preventDefault();ogFrame.setPointerCapture(e.pointerId);pick(e);
    const mv=ev=>pick(ev);
    const up=ev=>{ogFrame.removeEventListener('pointermove',mv);ogFrame.removeEventListener('pointerup',up);ogFrame.removeEventListener('pointercancel',up);try{ogFrame.releasePointerCapture(ev.pointerId)}catch{}};
    ogFrame.addEventListener('pointermove',mv);ogFrame.addEventListener('pointerup',up);ogFrame.addEventListener('pointercancel',up);
   });
  }
  const posControls=img?el('div',{class:'share-pos-box'},
   el('p',{class:'muted'},ratio==='기본'?'비율을 고르면 카톡·메신저 공유 이미지의 비율과 초점 위치를 맞출 수 있어요.':'미리보기 사진을 드래그하거나 슬라이더로 공유 이미지 위치를 맞춰 주세요.'),
   el('label',{class:'field ty-size'},el('span',{class:'ty-label'},'가로 위치',xOut=el('output',{},posX+'%')),xRange=el('input',{type:'range',min:0,max:100,step:1,value:posX,'aria-label':'공유 이미지 가로 위치',oninput:e=>updatePos(Number(e.target.value),act.state().sharePosY??50)})),
   el('label',{class:'field ty-size'},el('span',{class:'ty-label'},'세로 위치',yOut=el('output',{},posY+'%')),yRange=el('input',{type:'range',min:0,max:100,step:1,value:posY,'aria-label':'공유 이미지 세로 위치',oninput:e=>updatePos(act.state().sharePosX??50,Number(e.target.value))})),
   posReset=btn('이미지 위치 초기화',()=>act.patch({sharePosX:50,sharePosY:50},true),{class:'ch-reset',disabled:posX===50&&posY===50})
  ):null;
  const slugStatus=el('small',{class:'slug-status muted'},'');
  const slugPreview=el('small',{class:'muted slug-preview'},s.shareSlug?`${location.origin}/${s.shareSlug}  ·  ${location.origin}/?card=${s.shareSlug}`:'비워 두면 기본 고유 링크가 사용돼요.');
  const slugInput=el('input',{type:'text',maxlength:40,value:s.shareSlug||'',placeholder:'예: minsu-jiyoung','aria-label':'커스텀 URL 경로',oninput:e=>{
   const raw=e.target.value.trim().toLowerCase();
   const chk=validateSlug(raw);
   slugStatus.className='slug-status '+(raw?(chk.valid?'muted':'err'):'muted');
   slugStatus.textContent=raw?(chk.valid?'중복 확인을 눌러 사용 가능 여부를 확인하세요.':chk.error):'';
   slugPreview.textContent=chk.valid&&chk.slug?`${location.origin}/${chk.slug}  ·  ${location.origin}/?card=${chk.slug}`:'비워 두면 기본 고유 링크가 사용돼요.';
   card.querySelector('.og-meta small').textContent=location.host+(chk.valid&&chk.slug?'/'+chk.slug:'');
   change('shareSlug',raw);
  }});
  const checkBtn=btn('중복 확인',async()=>{
   const raw=slugInput.value.trim().toLowerCase();
   const chk=validateSlug(raw);
   if(!raw){slugStatus.className='slug-status muted';slugStatus.textContent='경로를 비우면 기본 고유 링크로 공유돼요.';return}
   if(!chk.valid){slugStatus.className='slug-status err';slugStatus.textContent=chk.error;return}
   checkBtn.disabled=true;slugStatus.className='slug-status muted';slugStatus.textContent='확인 중…';
   try{
    const res=await checkSlugApi(chk.slug,act.shareId?.()||'');
    slugStatus.className='slug-status '+(res.available?'ok':'err');
    slugStatus.textContent=res.available?'사용할 수 있는 URL 경로예요. 저장하면 바로 적용돼요.':(res.error||'이미 사용 중인 URL 경로예요.');
   }catch(err){slugStatus.className='slug-status err';slugStatus.textContent=err.message}
   finally{checkBtn.disabled=false}
  });
  const qrUrl=act.shareUrl()||new URL('./',location.href).href;
  const qrFname='invito-qr-'+(act.shareSlug?.()||act.shareId?.()||'card')+'.png';
  add(
   h('메신저에 보이는 모습'),
   card,
   field('shareTitle','제목','text',s.groom+' ♥ '+s.bride+' 결혼합니다'),
   field('shareText','설명','text',s.venue),
   choice('shareMode',['표지 사진','다른 사진','사진 없이']),
   s.shareMode==='다른 사진'?photoSlot('sharePhoto','공유 사진'):null,
   s.shareMode!=='사진 없이'&&h('공유 이미지 비율'),
   s.shareMode!=='사진 없이'&&el('div',{class:'choices'},...SHARE_RATIOS.map(r=>btn(SHARE_RATIO_META[r].label,()=>change('shareRatio',r,true),{class:ratio===r?'active':''}))),
   posControls,
   h('커스텀 URL 경로'),
   el('label',{class:'field'},'원하는 주소 이름 (영문 · 숫자 · 하이픈)',el('div',{class:'slug-row'},slugInput,checkBtn)),
   slugStatus,
   slugPreview,
   el('p',{class:'muted'},'저장하면 /<경로> 와 /?card=<경로> 로 모두 열리고, 기존 고유 링크도 계속 동작해요.'),
   el('div',{class:'actions'},
    btn('공유 링크 만들기',act.save,{class:'solid-btn'}),
    btn('QR 이미지 저장 (PNG)',()=>download(qrCanvas(qrUrl,16).toDataURL('image/png'),qrFname)),
    btn('관리자 이름·비밀번호',()=>act.credentials?.())),
   el('p',{class:'muted'},act.shareUrl()?'다른 기기에서 수정하려면 관리자 이름과 비밀번호로 로그인하세요. 비밀번호는 본인만 알고 있어야 해요.':'저장할 때 관리자 이름과 비밀번호를 정하면 다른 기기에서도 이어서 수정할 수 있어요.'));
  box.addEventListener('input',e=>{if(e.target.closest('.field'))setTimeout(()=>{const st=act.state();card.querySelector('.og-meta b').textContent=st.shareTitle||st.groom+' ♥ '+st.bride+' 결혼합니다';card.querySelector('.og-meta p').textContent=st.shareText||[st.date,st.venue].filter(Boolean).join(' · ')})});
  break;}
 }

 function typeBox(){
  const cur=()=>(act.state().sectionType||{})[id]||{};
  const set=(k,v)=>{const all={...(act.state().sectionType||{})};if(k==='reset'){delete all[id];return change('sectionType',all,true)}const c={...(all[id]||{})};if(v===''||v==null||v===100)delete c[k];else c[k]=v;if(Object.keys(c).length)all[id]=c;else delete all[id];change('sectionType',all,k==='reset')};
  const fontSel=(k,groups)=>{const n=el('select',{onchange:e=>change('sectionType',(()=>{const all={...(act.state().sectionType||{})},c={...(all[id]||{})};if(e.target.value)c[k]=e.target.value;else delete c[k];if(Object.keys(c).length)all[id]=c;else delete all[id];return all})(),true)},el('option',{value:''},'전체 설정 따르기'));
   for(const [label,map] of groups){const g=el('optgroup',{label});for(const name of Object.keys(map))g.append(el('option',{value:name,...(cur()[k]===name?{selected:true}:{})},name));n.append(g)}
   return n};
  let resetBtn;
  const sync=()=>{if(resetBtn)resetBtn.disabled=!Object.keys(cur()).length};
  const sizeRow=(k,label)=>{const out=el('output',{},cur()[k]?cur()[k]+'%':'전체 설정 따르기');
   const r=el('input',{type:'range',min:TYPE_MIN,max:TYPE_MAX,step:5,value:cur()[k]||100,oninput:e=>{const v=Number(e.target.value);out.textContent=v===100?'전체 설정 따르기':v+'%';set(k,v);sync()}});
   return el('label',{class:'field ty-size'},el('span',{class:'ty-label'},label,out),r)};
  const body=[el('label',{class:'field'},'제목 글꼴',fontSel('tf',[['영문 이름 글꼴',fonts],['본문 글꼴',bodyFonts]])),sizeRow('ts','제목 크기'),
   el('label',{class:'field'},'본문 글꼴',fontSel('bf',[['본문 글꼴',bodyFonts]])),sizeRow('bs','본문 크기'),
   el('p',{class:'muted'},'이 섹션만 바뀌어요. 다른 섹션은 \'글씨\'에서 정한 전체 설정을 그대로 따라요.'),
   resetBtn=btn('전체 설정으로 초기화',()=>set('reset',null),{class:'ty-reset',disabled:!Object.keys(cur()).length})];
  return el('details',{class:'ty-box',open:Object.keys(cur()).length>0},el('summary',{},'이 섹션 글씨 따로 정하기',Object.keys(cur()).length?el('i',{class:'ty-on'},'설정됨'):''),...body);
 }
 if(id==='cover'||(order.includes(id)))add(typeBox());
 return box;
}
