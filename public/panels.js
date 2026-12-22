import {el,btn,labels,order,titles,templates,templatePresets,defaultState,bgPics,palettes,fonts,bodyFonts,tracks,TYPE_MIN,TYPE_MAX,COVER_X_MIN,COVER_X_MAX,COVER_Y_MIN,COVER_Y_MAX,COVER_SIZE_MIN,COVER_SIZE_MAX,PHOTO_ZOOM_MIN,PHOTO_ZOOM_MAX,INFO_SIZE_MIN,INFO_SIZE_MAX,INFO_TRACK_MIN,INFO_TRACK_MAX,INFO_LEAD_MIN,INFO_LEAD_MAX,COVER_WEIGHTS,COVER_TRACK_MIN,COVER_TRACK_MAX,COVER_LEAD_MIN,COVER_LEAD_MAX,OPENING_TEXT_MAX,OPENING_FONT_MIN,OPENING_FONT_MAX,OPENING_SPEED_MIN,OPENING_SPEED_MAX,OPENING_DUR_MIN,OPENING_DUR_MAX,MIN_PHOTO_PX,coverFonts,coverTypeOf,photoFitOf,defaultPhotoFit,moveGalleryItem,cleanInfoStyle,cleanCoverTextStyle,coverIsBrideFirst,openingConfig,isLowResolution,parseAccountBody,formatAccountBody} from './model.js';
import {imageFileWithMeta} from './store.js';
import {greetingSamples,noticeSamples,interviewSamples,wreathSamples} from './samples.js';
import {encodeLetter,qrCanvas,download} from './extras.js';
import {EMOJI_QUICK,cleanEmoji,STICKERS,stickerKeys,stickerImage,selectedSticker,selectSticker} from './stickers.js';
let coverStyleTab='name';
let coverStyleOpen=false;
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
 async function processImageFiles(files,multiple=false,existingCount=0){
  const picked=multiple?files:files.slice(0,1);
  if(!picked.length)return [];
  if(multiple&&picked.length+existingCount>40)throw Error('사진은 40장까지 넣을 수 있어요.');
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
 function bindGalleryDrag(item,grid,index,move){
  item.addEventListener('pointerdown',e=>{
   if(e.button!=null&&e.button!==0)return;
   if(e.target.closest('button'))return;
   const startX=e.clientX,startY=e.clientY;let drag=false,over=null,place='before';
   const clear=()=>grid.querySelectorAll('.drop-before,.drop-after,.dragging').forEach(n=>n.classList.remove('drop-before','drop-after','dragging'));
   const mark=ev=>{
    grid.querySelectorAll('.drop-before,.drop-after').forEach(n=>n.classList.remove('drop-before','drop-after'));
    const hit=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.gal-item');
    if(!hit||hit===item||!grid.contains(hit)){over=null;return}
    const box=hit.getBoundingClientRect();
    place=ev.clientX<box.left+box.width/2?'before':'after';
    hit.classList.add(place==='before'?'drop-before':'drop-after');
    over=hit;
   };
   const onMove=ev=>{
    if(!drag){
     if(Math.hypot(ev.clientX-startX,ev.clientY-startY)<7)return;
     drag=true;item.classList.add('dragging');item.setPointerCapture(e.pointerId);
    }
    ev.preventDefault();mark(ev);
   };
   const onUp=ev=>{
    item.removeEventListener('pointermove',onMove);
    item.removeEventListener('pointerup',onUp);
    item.removeEventListener('pointercancel',onUp);
    if(!drag)return;
    try{item.releasePointerCapture(ev.pointerId)}catch{}
    const target=over,side=place;clear();
    if(!target)return;
    const from=index;let to=Number(target.dataset.i);
    if(side==='after')to+=1;
    if(from<to)to-=1;
    if(to!==from)move(from,to);
   };
   item.addEventListener('pointermove',onMove);
   item.addEventListener('pointerup',onUp);
   item.addEventListener('pointercancel',onUp);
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
 if(titles[id])add(el('div',{class:'fields'},field(id+'Title','제목','text',titles[id]),field(id+'Sub','부제','text',labels[id])),check(id+'NoTitle','제목 없이'));
 switch(id){
 case 'template':
  add(el('div',{class:'template-grid'},...templates.map((t,i)=>btn([el('span',{class:'mini n'+i},el('i'),s.groomEn+' & '+s.brideEn),t],()=>{const pr=templatePresets[i];if(pr){const [,accent,paper]=palettes[pr.palette];act.patch({template:i,...pr,accent,paper},true)}else change('template',i,true)},{class:i===s.template?'active':''}))));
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
 case 'music':
  add(h('배경음악'),choice('music',['없음',...tracks,...(s.audio?['내 음악']:[])]),el('div',{class:'actions'},btn('재생',act.play),btn('정지',act.stop)),
   el('label',{class:'upload'},'+ 내 음악 올리기 · 10MB까지',el('input',{type:'file',accept:'audio/*',onchange:e=>{
    const f=e.target.files[0];if(!f)return;if(f.size>10*1024*1024||!f.type.startsWith('audio/'))return act.toast('10MB 이하의 음악 파일을 선택해 주세요.');
    const reader=new FileReader();reader.onload=()=>act.patch({audio:reader.result,music:'내 음악'},true);reader.onerror=()=>act.toast('음악 파일을 읽을 수 없어요.');reader.readAsDataURL(f);
   }})));break;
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
   let areaResetBtn;
   const syncAreaReset=()=>{const next=allStyles();areaBadge.hidden=!Object.keys(next).length;if(areaResetBtn)areaResetBtn.disabled=!Object.keys(next[coverStyleTab]||{}).length};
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
     hasAny&&btn('전체 초기화',()=>{coverStyleOpen=true;change('coverTextStyle',{},true)},{class:'ty-reset'})));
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
 case 'guestbook':add(h('보여 주는 방식'),choice('guestbookStyle',['기본','포스트잇','강아지 카드','버튼식 팝업']),...(s.guestbookStyle==='강아지 카드'?[el('p',{class:'muted'},'하객이 강아지 카드 3종 중 하나를 골라 메시지를 남겨요. 우리 강아지 사진을 넣으면 그 사진 카드도 고를 수 있어요.'),photoSlot('dogPhoto','우리 강아지 사진'),h('강아지 마당 배경'),bgPick('gardenBg')]:[]),check('guestbookPrivate','신랑신부만 보기 (하객에게는 글이 보이지 않아요)'),el('p',{class:'muted'},'부적절한 표현이 들어간 글은 보내기 전에 걸러져요.'),el('div',{class:'actions'},btn('방명록 작성 미리보기',()=>act.guest('book')),btn('받은 응답 보기',act.responses)));break;
 case 'day':add(el('div',{class:'fields'},field('date','날짜','date'),field('time','시간','time')),field('venue','장소'),field('hall','홀 이름'),field('address','주소'),check('countdown','예식까지 남은 시간 카운트다운'));break;
 case 'parents':
  for(const [k,n,r] of [['g','신랑','아들'],['b','신부','딸']]){add(h(n+' 측'));for(const [i,w] of ['아버지','어머니'].entries()){add(el('div',{class:'fields'},field(k+'Parent'+i,n+' '+w,'text',w+' 성함'),check(k+'Late'+i,'고인')));if(s[k+'Late'+i])add(el('div',{class:'late-style'},el('small',{},w+' 표기'),choice(k+'LateStyle'+i,['故','국화'])))}add(field(k+'Relation','관계','text',r))}
  add(h('세례명 (선택)'),el('div',{class:'fields'},field('groomBaptism','신랑 세례명','text','예: 요셉'),field('brideBaptism','신부 세례명','text','예: 마리아')),check('brideFirst','신부측 먼저 표기'));break;
  case 'gallery':{
  const move=(from,to)=>change('gallery',moveGalleryItem(act.state().gallery,from,to),true);
  const grid=el('div',{class:'thumbs gallery-edit',role:'list'});
  s.gallery.forEach((v,i)=>{
   const item=el('div',{class:'gal-item',role:'listitem','data-i':String(i),'aria-label':'갤러리 사진 '+(i+1)+', 끌어서 순서 바꾸기'});
   const img=el('img',{src:v,alt:'갤러리 사진 '+(i+1),draggable:false});
   const remove=btn('빼기',e=>{e.preventDefault();e.stopPropagation();change('gallery',act.state().gallery.filter((_,j)=>i!==j),true)},{class:'gal-del'});
   const prev=btn('앞',e=>{e.preventDefault();e.stopPropagation();move(i,i-1)},{class:'gal-move',disabled:i===0,'aria-label':(i+1)+'번째 사진을 앞으로'});
   const next=btn('뒤',e=>{e.preventDefault();e.stopPropagation();move(i,i+1)},{class:'gal-move',disabled:i===s.gallery.length-1,'aria-label':(i+1)+'번째 사진을 뒤로'});
   item.append(img,el('div',{class:'gal-actions'},prev,next,remove));
   bindGalleryDrag(item,grid,i,move);
   grid.append(item);
  });
  add(upload('gallery','+ 갤러리 사진',true),el('p',{class:'muted photo-hint'},`최소 ${MIN_PHOTO_PX}×${MIN_PHOTO_PX}px 이상 권장 · 여러 장을 한꺼번에 끌어다 놓을 수 있어요.`),el('p',{class:'muted'},'사진을 끌어 순서를 바꿀 수 있어요. 모바일에서는 앞·뒤 버튼으로도 옮길 수 있어요.'),grid,choice('galleryLayout',['넘겨보기','모아보기']));
  break;}
 case 'invitation':add(samples('샘플 문구',Object.keys(greetingSamples),n=>change('greeting',greetingSamples[n],true)),field('greeting','인사말','textarea','인사말을 입력해 주세요.',{maxlength:300}));break;
 case 'couple':
  for(const [k,n] of [['g','신랑'],['b','신부']])add(h(n),photoSlot(k+'Portrait',n+' 사진 넣기'),photoFitBox(k+'Portrait',n+' 사진'),field(k+'Intro',n+' 소개','textarea','',{maxlength:200}));
  add(h('인터뷰'),entries('questions','질문','답변'));break;
 case 'letter':for(const [k,n] of [['g','신랑'],['b','신부']])add(field(k+'Letter',n+' 측 편지','textarea','',{maxlength:400}),photoSlot(k+'LetterPhoto',n+' 측 손편지 사진'),photoFitBox(k+'LetterPhoto',n+' 측 손편지 사진'));break;
 case 'location':add(field('address','주소','text','예: 서울 강남구 테헤란로 123'),field('venuePhone','예식장 전화번호 (선택)','tel','02-000-0000'),check('mapEmbed','청첩장 안에 지도 바로 보여 주기'),entries('directions','교통 안내','설명'));break;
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
   const cur=style()[key]??fallback;
   const out=el('output',{},fmt(cur));
   const r=el('input',{type:'range',min,max,step,value:cur,'aria-label':'안내사항 '+label,oninput:e=>{const v=Number(e.target.value);out.textContent=fmt(v);writeStyle({[key]:v})}});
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
   el('p',{class:'muted'},'이 안내사항 칸의 글자 색, 글꼴, 크기, 자간, 행간만 바뀌어요.'),
   el('label',{class:'field'},'글자 색',colorRow),
   el('label',{class:'field'},'직접 고르기',el('input',{type:'color',value:style().color||s.accent||'#624141','aria-label':'안내사항 글자 색',oninput:e=>writeStyle({color:e.target.value})})),
   el('label',{class:'field'},'글꼴',font),
   range('글씨 크기','size',INFO_SIZE_MIN,INFO_SIZE_MAX,5,v=>v+'%',100),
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
 case 'guests':add(check('rsvp','참석 여부 받기'),check('rsvpSheet','청첩장을 열면 아래에서 응답 창 띄우기'),check('rsvpMeal','식사 여부 묻기'),check('rsvpBus','대절버스 이용 여부 묻기'),el('div',{class:'actions'},btn('응답 창 미리보기',()=>act.preview('rsvp')),btn('응답 양식 보기',()=>act.guest('rsvp')),btn('받은 응답 보기',act.responses)));break;
 case 'rsvpTools':add(el('p',{class:'muted'},'참석 인원, 식사, 대절버스 응답을 모아 보고 엑셀에서 열 수 있는 CSV로 내려받아요.'),btn('응답 요약 · CSV 내려받기',act.responses,{class:'solid-btn'}));break;
 case 'dayGuide':add(check('dayAuto','예식 당일(한국 시간)에 청첩장을 열면 먼저 보여 주기'),field('dayParking','주차 안내','textarea','예: 지하 2~4층 2시간 무료'),field('dayTransit','교통 안내','textarea','비워 두면 오시는 길의 교통 안내를 써요'),field('dayNotice','당일 공지','textarea','예: 식사는 2층 연회장'),btn('당일 안내 미리보기',()=>act.preview('day'),{class:'solid-btn'}));break;
 case 'letterLink':{
  let d;try{d=JSON.parse(localStorage.getItem('invito-letter-draft')||'{}')}catch{d={}}
  const out=el('input',{readonly:true,'aria-label':'편지 링크'});const save=()=>{localStorage.setItem('invito-letter-draft',JSON.stringify(d));const base=act.shareUrl();out.value=base?base+'&letter='+encodeLetter(d):'저장해서 하객 링크를 만들면 편지 링크가 완성돼요'};
  const inp=(k,label,area)=>el('label',{class:'field'},label,el(area?'textarea':'input',{value:d[k]||'',maxlength:area?1000:40,oninput:e=>{d[k]=e.target.value;save()}}));
  add(el('p',{class:'muted'},'받는 사람만을 위한 편지를 쓰면, 그 링크로 연 하객에게 편지가 먼저 보이고 청첩장으로 이어져요. 편지는 링크 안에만 담기고 서버에는 저장되지 않아요.'),inp('to','받는 사람'),inp('body','편지 내용',true),inp('from','보내는 사람 (비우면 두 사람 이름)'),out,el('div',{class:'actions'},btn('편지 미리보기',()=>{save();act.preview('letter')}),btn('링크 복사',()=>out.value.startsWith('http')?act.copy(out.value):act.toast(out.value))));save();break;}
 case 'language':{const u=act.shareUrl();add(choice('lang',['ko','en']),el('p',{class:'muted'},'en으로 바꾸면 제목·날짜·달력·버튼 같은 기본 문구가 영어로 바뀌어요. 이름과 직접 쓴 글은 그대로예요.'),u?el('div',{class:'fields'},el('label',{class:'field'},'영문 링크',el('input',{readonly:true,value:u+'&lang=en'}))):el('p',{class:'muted'},'저장 후에는 링크 끝에 &lang=en을 붙이면 영문으로 열려요.'));break;}
 case 'qr':{const u=act.shareUrl()||new URL('./',location.href).href;const c=qrCanvas(u,8);c.className='qr-preview';add(el('p',{class:'muted'},act.shareUrl()?'하객용 링크 QR이에요. 종이 청첩장에 넣어 보세요.':'아직 저장 전이라 편집기 주소로 만들었어요. 저장하면 하객용 링크 QR로 바뀌어요.'),c,el('small',{class:'muted'},u),btn('PNG로 내려받기',()=>download(qrCanvas(u,16).toDataURL('image/png'),'invito-qr.png'),{class:'solid-btn'}));break;}
 case 'thanks':add(check('thanksAfter','예식 다음 날 감사장으로 바꾸기'),field('thanks','감사 인사','textarea','',{maxlength:200}));break;
 case 'share':{
  const img=s.shareMode==='사진 없이'?'':(s.shareMode==='다른 사진'?s.sharePhoto:s.coverPhoto);
  const card=el('div',{class:'og-card'},img?el('img',{src:img,alt:''}):el('div',{class:'og-noimg'},'사진 없음'),el('div',{},el('b',{},s.shareTitle||s.groom+' ♥ '+s.bride+' 결혼합니다'),el('p',{},s.shareText||[s.date,s.venue].filter(Boolean).join(' · ')),el('small',{},location.host)));
  add(h('메신저에 보이는 모습'),card,field('shareTitle','제목','text',s.groom+' ♥ '+s.bride+' 결혼합니다'),field('shareText','설명','text',s.venue),choice('shareMode',['표지 사진','다른 사진','사진 없이']),s.shareMode==='다른 사진'?photoSlot('sharePhoto','공유 사진'):el('span'),btn('공유 링크 만들기',act.save));
  box.addEventListener('input',e=>{if(e.target.closest('.field'))setTimeout(()=>{const st=act.state();card.querySelector('b').textContent=st.shareTitle||st.groom+' ♥ '+st.bride+' 결혼합니다';card.querySelector('p').textContent=st.shareText||[st.date,st.venue].filter(Boolean).join(' · ')})});break;}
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
