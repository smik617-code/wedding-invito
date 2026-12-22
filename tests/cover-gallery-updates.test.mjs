import test from 'node:test';
import assert from 'node:assert/strict';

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
 contains(node){
  let cur=node;
  while(cur){if(cur===this)return true;cur=cur.parentElement;}
  return false;
 }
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
}

globalThis.location={search:'',href:'https://invito.test/',origin:'https://invito.test',host:'invito.test',pathname:'/'};
globalThis.matchMedia=()=>({matches:false});
globalThis.requestAnimationFrame=()=>0;
globalThis.localStorage={_m:new Map(),getItem(k){return this._m.get(k)??null;},setItem(k,v){this._m.set(k,String(v));}};
globalThis.indexedDB={open:()=>({})};
globalThis.document={
 createElement:t=>new MockNode(t),
 body:new MockNode('body'),
 querySelector:()=>null,
 querySelectorAll:()=>[],
 elementFromPoint:()=>null
};

const {
 templates,
 hiddenTemplates,
 visibleTemplateIds,
 templatePresets,
 AIRY_FADE_MIN,
 AIRY_FADE_MAX,
 AIRY_FADE_DEFAULT,
 airyFadeDepthOf,
 defaultState,
 normalizeState,
 cleanCoverType,
 coverDateText,
 moveGalleryState,
 removeGalleryState
}=await import('../public/model.js');
const {invitation}=await import('../public/invite.js');
const {panel}=await import('../public/panels.js');

const makeAct=stateRef=>({
 state:()=>stateRef.cur,
 patch(obj,refresh=false){stateRef.cur={...stateRef.cur,...obj};stateRef.lastRefresh=refresh;},
 edit(){},copy(){},lightbox(){},save(){},guest(){},snap(){},responses(){},toast(){},
 toggle(){},pin(){},reorder(list){stateRef.cur={...stateRef.cur,order:list};},
 preview(){},previewOpening(){},replayOpening(){},play(){},stop(){},
 shareUrl:()=>'https://invito.test/?card=abc',shareId:()=>'abc',shareSlug:()=>'',
 addSticker(){},readDog(){}
});

test('airyFadeDepth normalizes, clamps 0..80, preserves 0, and defaults legacy cards cleanly',()=>{
 assert.equal(AIRY_FADE_MIN,0);
 assert.equal(AIRY_FADE_MAX,80);
 assert.equal(AIRY_FADE_DEFAULT,42);
 assert.equal(defaultState().airyFadeDepth,42);

 // Legacy saved card without airyFadeDepth gets default 42
 const legacy=normalizeState({groom:'민수',bride:'지영',template:12});
 assert.equal(legacy.airyFadeDepth,42);
 assert.equal(airyFadeDepthOf({}),42);

 // Explicit 0 is preserved (not treated as falsy)
 assert.equal(normalizeState({airyFadeDepth:0}).airyFadeDepth,0);
 assert.equal(airyFadeDepthOf({airyFadeDepth:0}),0);

 // Clamping out-of-range values
 assert.equal(normalizeState({airyFadeDepth:-15}).airyFadeDepth,0);
 assert.equal(normalizeState({airyFadeDepth:120}).airyFadeDepth,80);
 assert.equal(normalizeState({airyFadeDepth:33.6}).airyFadeDepth,34);

 // Malformed values fall back safely to default
 for(const bad of [null,undefined,'','abc',NaN,true,false,{},[]]){
  assert.equal(airyFadeDepthOf({airyFadeDepth:bad}),42);
  assert.equal(normalizeState({airyFadeDepth:bad}).airyFadeDepth,42);
 }
});

test('Airy cover sets gradient stop CSS variables and off-state at 0%, and template panel slider updates in real time',()=>{
 const actRef={cur:normalizeState({template:12,airyFadeDepth:0})};
 const root0=invitation(actRef.cur,makeAct(actRef),false,false);
 const cover0=root0.querySelector('.cover.t12');
 const fade0=cover0.querySelector('.airy-fade');
 assert.ok(fade0.classList.contains('is-off'));
 assert.equal(cover0.style['--airy-fade-depth'],'0%');
 assert.equal(cover0.style['--airy-stop-3'],'0%');

 const st42=normalizeState({template:12,airyFadeDepth:42});
 const root42=invitation(st42,makeAct({cur:st42}),false,false);
 const cover42=root42.querySelector('.cover.t12');
 const fade42=cover42.querySelector('.airy-fade');
 assert.equal(fade42.classList.contains('is-off'),false);
 assert.equal(cover42.style['--airy-fade-depth'],'42%');
 assert.equal(cover42.style['--airy-stop-1'],'19%');
 assert.equal(cover42.style['--airy-stop-2'],'29%');
 assert.equal(cover42.style['--airy-stop-3'],'42%');

 // Panel slider updates airyFadeDepth live without forcing panel reload (refresh=false)
 const ref={cur:st42,lastRefresh:null};
 const p=panel('template',ref.cur,makeAct(ref));
 const slider=p.querySelectorAll('input').find(n=>n.getAttribute('aria-label')==='에어리 그라데이션 깊이');
 assert.ok(slider,'Airy gradient depth slider renders on template 12');
 assert.equal(slider.getAttribute('min'),'0');
 assert.equal(slider.getAttribute('max'),'80');
 slider.value='60';
 slider.dispatch('input');
 assert.equal(ref.cur.airyFadeDepth,60);
 assert.equal(ref.lastRefresh,false);
});

test('hiddenTemplates excludes [1, 4, 5, 8, 9] from visibleTemplateIds while legacy indices 0..12 stay intact',()=>{
 const legacyNames=['액자','카드 액자','모노 필름','초대장','레이스','세이브 더 데이트','매거진','미드나잇','크림 페이퍼','핀스트라이프','씬 스크롤','챕터 스크롤','에어리'];
 assert.deepEqual(templates.slice(0,13),legacyNames);
 assert.deepEqual(hiddenTemplates,[1,4,5,8,9]);
 assert.deepEqual(visibleTemplateIds,[0,2,3,6,7,10,11,12,13,14,15,16]);

 // Editor template picker renders ONLY visible templates
 const st=normalizeState({template:0});
 const p=panel('template',st,makeAct({cur:st}));
 const btns=p.querySelectorAll('.template-grid button');
 assert.equal(btns.length,visibleTemplateIds.length);
 for(const hiddenIdx of hiddenTemplates){
  assert.equal(p.querySelector('.mini.n'+hiddenIdx),null,'hidden template '+hiddenIdx+' omitted from picker');
 }
 for(const visIdx of visibleTemplateIds){
  assert.ok(p.querySelector('.mini.n'+visIdx),'visible template '+visIdx+' present in picker');
 }

 // Legacy saved cards with hidden templates still render safely
 for(const hiddenIdx of hiddenTemplates){
  const legacyCard=normalizeState({template:hiddenIdx,groom:'철수',bride:'영희'});
  assert.equal(legacyCard.template,hiddenIdx);
  const root=invitation(legacyCard,makeAct({cur:legacyCard}),true,false);
  assert.ok(root.classList.contains('tpl'+hiddenIdx));
  assert.ok(root.querySelector('.cover.t'+hiddenIdx));
 }
});

test('4 new cover templates at indices 13..16 register presets, coverType, and render all cover options cleanly',()=>{
 assert.equal(templates[13],'시네마 포스터');
 assert.equal(templates[14],'컬러 블록');
 assert.equal(templates[15],'카라 릴리');
 assert.equal(templates[16],'에디토리얼');
 for(const id of [13,14,15,16]){
  assert.ok(templatePresets[id],'templatePresets['+id+'] exists');
  assert.equal(typeof templatePresets[id].palette,'number');
 }
 assert.equal(templatePresets[14].accent,'#b85243');
 assert.equal(templatePresets[15].paper,'#f6f5f0');

 // cleanCoverType accepts indices 13..16
 const ct=cleanCoverType({13:{x:10,y:-8,size:110,font:'세리프'},14:{x:-5},15:{size:90},16:{y:6},17:{x:5}});
 assert.deepEqual(ct,{13:{x:10,y:-8,size:110,font:'세리프'},14:{x:-5},15:{size:90},16:{y:6}});

 // Editorial date formatter (template 16)
 assert.equal(
  coverDateText({date:'2027-03-27',time:'12:20',hideTime:false,coverDateEn:false},16,'ko'),
  '2027.03.27 토 오후 12시 20분'
 );
 assert.equal(
  coverDateText({date:'2027-03-27',time:'12:20',hideTime:true,coverDateEn:false},16,'ko'),
  '2027.03.27 토'
 );

 // Render each new template with brideFirst order, custom text styles, English venue/two-line
 const base={
  groom:'김민수',bride:'김지안',groomEn:'Minsu',brideEn:'Jian',
  date:'2027-03-27',time:'15:30',venue:'경복궁 야외 웨딩홀',hall:'1층 가든',
  coverOrder:'bride',coverVenueTwoLine:true,
  coverTextStyle:{name:{color:'#112233',weight:700},date:{color:'#445566'},venue:{color:'#778899'}}
 };
 // 13 Cinema Poster
 const r13=invitation(normalizeState({...base,template:13}),makeAct({cur:base}),true,false);
 assert.ok(r13.querySelector('.cover.t13 .cp-title-main'));
 assert.equal(r13.querySelectorAll('.cover.t13 .cp-names span')[0].textContent,'김지안','respects brideFirst order');
 assert.ok(r13.querySelector('.cover.t13 .cp-credits').textContent.includes('JIAN AND MINSU'));
 assert.equal(r13.querySelector('.cover.t13 .cp-names').style.color,'#112233');
 assert.equal(r13.querySelector('.cover.t13 .date').style.color,'#445566');
 assert.equal(r13.querySelector('.cover.t13 .venue').style.color,'#778899');

 // 14 Color Block
 const r14=invitation(normalizeState({...base,template:14}),makeAct({cur:base}),true,false);
 assert.equal(r14.querySelector('.cover.t14 .cb-badge .date').textContent,'3.27');
 assert.ok(r14.querySelector('.cover.t14 .cb-panel'));
 assert.equal(r14.querySelectorAll('.cover.t14 .cb-names span')[0].textContent,'Jian');
 assert.equal(r14.querySelectorAll('.cover.t14 .cb-hearts .cb-heart').length,4);

 // 15 Calla Lily
 const r15=invitation(normalizeState({...base,template:15}),makeAct({cur:base}),true,false);
 assert.ok(r15.querySelector('.cover.t15 .cl-arc').innerHTML.includes('<textPath'));
 assert.ok(r15.querySelector('.cover.t15 .cl-pearl'));
 assert.ok(r15.querySelector('.cover.t15 .cl-botanical'));
 assert.equal(r15.querySelectorAll('.cover.t15 .cl-names .cl-name')[0].textContent,'Jian');

 // 16 Editorial
 const r16=invitation(normalizeState({...base,template:16}),makeAct({cur:base}),true,false);
 assert.ok(r16.querySelector('.cover.t16 .ed-footer'));
 assert.equal(r16.querySelector('.cover.t16 .ed-left .date').textContent,'2027.03.27 토 오후 3시 30분');
 assert.equal(r16.querySelectorAll('.cover.t16 .ed-names span')[0].textContent,'Jian');

 // Custom cover name works on all 4 new templates
 for(const id of [13,14,15,16]){
  const stCustom=normalizeState({...base,template:id,coverCustomName:'우리의\n봄날'});
  const root=invitation(stCustom,makeAct({cur:stCustom}),true,false);
  assert.equal(root.querySelectorAll('.cover-custom-name .cover-name-line').length,2,'template '+id+' renders coverCustomName');
 }
});

test('gallery 3-column UI renders dropzone, overlay controls, click-to-edit, delete, and HTML5 reorder keeping galleryFit synced',()=>{
 const imgs=[
  'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
  'data:image/jpeg;base64,/9j/2wBDAAEBAQ==',
  'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ=='
 ];
 const ref={cur:normalizeState({gallery:imgs,galleryFit:{0:{z:130,x:25,y:30},2:{z:150,x:70,y:80}}})};
 const act=makeAct(ref);
 const p=panel('gallery',ref.cur,act);

 assert.ok(p.querySelector('.gal-dropzone'),'dashed upload dropzone present');
 assert.ok(p.querySelector('.gal-count').textContent.includes('3 / 30'));
 assert.ok(p.querySelector('.gal-guide').textContent.includes('손잡이(⋮⋮)'));

 const items=p.querySelectorAll('.gallery-edit .gal-item');
 assert.equal(items.length,3);
 assert.equal(items[0].querySelector('.gal-focus').textContent,'편집');
 assert.ok(items[0].querySelector('.gal-drag'));
 assert.ok(items[0].querySelector('.gal-del'));
 assert.equal(items[0].querySelector('.gal-del').getAttribute('aria-label'),'1번째 사진 삭제');

 // Clicking photo opens fit editor
 items[0].dispatch('click');
 assert.ok(p.querySelector('.gal-fit-panel'),'clicking tile opens fit editor');
 // Clicking "편집" toggles fit editor closed
 items[0].querySelector('.gal-focus').dispatch('click');
 assert.equal(p.querySelector('.gal-fit-panel'),null,'clicking 편집 toggles fit editor closed');

 // HTML5 drag-and-drop moves item 0 to index 2 and keeps galleryFit synced
 const dt={effectAllowed:'',dropEffect:'',_d:{},setData(k,v){this._d[k]=v;},getData(k){return this._d[k]||'';}};
 items[0].querySelector('.gal-drag').dispatch('dragstart',{dataTransfer:dt});
 items[2].dispatch('dragover',{dataTransfer:dt});
 assert.ok(items[2].classList.contains('drop-after'));
 items[2].dispatch('drop',{dataTransfer:dt});
 assert.deepEqual(ref.cur.gallery,[imgs[1],imgs[2],imgs[0]]);
 assert.deepEqual(ref.cur.galleryFit,{1:{z:150,x:70,y:80},2:{z:130,x:25,y:30}});

 // Re-render panel and test pointer/touch drag via elementFromPoint (move index 2 back to 0)
 const pPtr=panel('gallery',ref.cur,act);
 const ptrItems=pPtr.querySelectorAll('.gallery-edit .gal-item');
 const dragBtn2=ptrItems[2].querySelector('.gal-drag');
 dragBtn2.setPointerCapture=()=>{};
 dragBtn2.releasePointerCapture=()=>{};
 globalThis.document.elementFromPoint=()=>ptrItems[0];
 dragBtn2.dispatch('pointerdown',{button:0,pointerId:1,pointerType:'touch',clientX:100,clientY:100});
 dragBtn2.dispatch('pointermove',{pointerId:1,pointerType:'touch',clientX:10,clientY:10});
 assert.ok(ptrItems[0].classList.contains('drop-before'));
 dragBtn2.dispatch('pointerup',{pointerId:1,pointerType:'touch',clientX:10,clientY:10});
 globalThis.document.elementFromPoint=()=>null;
 assert.deepEqual(ref.cur.gallery,[imgs[0],imgs[1],imgs[2]]);
 assert.deepEqual(ref.cur.galleryFit,{0:{z:130,x:25,y:30},2:{z:150,x:70,y:80}});

 // Re-render panel and click trash on index 1 (imgs[1])
 const p2=panel('gallery',ref.cur,act);
 p2.querySelectorAll('.gal-del')[1].dispatch('click');
 assert.deepEqual(ref.cur.gallery,[imgs[0],imgs[2]]);
 assert.deepEqual(ref.cur.galleryFit,{0:{z:130,x:25,y:30},1:{z:150,x:70,y:80}});

 // Direct helper checks
 const moved=moveGalleryState(['a','b','c'],{0:{z:120,x:10,y:20}},0,2);
 assert.deepEqual(moved,{gallery:['b','c','a'],galleryFit:{2:{z:120,x:10,y:20}}});
 const removed=removeGalleryState(moved.gallery,moved.galleryFit,0);
 assert.deepEqual(removed,{gallery:['c','a'],galleryFit:{1:{z:120,x:10,y:20}}});
});
