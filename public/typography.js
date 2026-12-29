// 섹션별 글꼴·글자 크기 덮어쓰기. 값이 없으면 전체 설정(--english, --bodyfont, --type, --bodytype)을 그대로 따릅니다.
// 저장 형태: sectionType = { [섹션id]: { tf: 제목 글꼴 이름, ts: 제목 크기 %, bf: 본문 글꼴 이름, bs: 본문 크기 % } }
import {fontCss} from './model.js';
const TITLE='h2,h2+small,.chapter strong,.en-names,.ss-names';
const SKIP='svg,script,style,iframe,textarea,input,select,option';

function apply(node,{font,scale}){
 if(font)node.style.fontFamily=font;
 if(scale&&scale!==100)node.style.zoom=String(scale/100);
}
const ownText=n=>[...n.childNodes].some(c=>c.nodeType===3&&c.nodeValue.trim());

export function applySectionType(root,cfg){
 if(!root||!cfg)return root;
 const title={font:fontCss(cfg.tf),scale:cfg.ts},body={font:fontCss(cfg.bf),scale:cfg.bs};
 const titles=[...root.querySelectorAll(TITLE)];
 for(const t of titles)apply(t,title);
 if(!body.font&&!(body.scale&&body.scale!==100))return root;
 // 본문: 글자를 직접 가진 요소에만 글꼴을 주고, 크기는 가장 바깥 요소에만 한 번 적용해 겹쳐서 커지지 않게 합니다.
 const zoomed=new Set();
 for(const n of root.querySelectorAll('*')){
  if(n.closest(SKIP)||titles.some(t=>t===n||t.contains(n))||!ownText(n))continue;
  if(body.font)n.style.fontFamily=body.font;
  if(body.scale&&body.scale!==100){let p=n.parentElement,inside=false;while(p&&p!==root){if(zoomed.has(p)){inside=true;break}p=p.parentElement}if(!inside){n.style.zoom=String(body.scale/100);zoomed.add(n)}}
 }
 return root;
}

export function applyInfoStyle(root,cfg){
 if(!root||!cfg||typeof cfg!=='object')return root;
 const nodes=[root,...root.querySelectorAll('h2,h2+small,.note,.note b,.note p')];
 const paint=n=>{
  if(cfg.color)n.style.color=cfg.color;
  if(cfg.font&&fontCss(cfg.font))n.style.fontFamily=fontCss(cfg.font);
  if(cfg.tracking)n.style.letterSpacing=(cfg.tracking/100)+'em';
  if(cfg.leading&&cfg.leading!==180)n.style.lineHeight=String(cfg.leading/100);
 };
 const separate=['labelSize','titleSize','bodySize'].some(k=>cfg[k]&&cfg[k]!==100);
 if(!separate){
  for(const n of nodes){
   paint(n);
   if(cfg.size&&cfg.size!==100)n.style.fontSize=(cfg.size/100)+'em';
  }
  return root;
 }
 for(const n of nodes)paint(n);
 const base=cfg.size&&cfg.size!==100?cfg.size:100;
 const label=cfg.labelSize||base,title=cfg.titleSize||base,body=cfg.bodySize||base;
 if(label!==100)for(const n of root.querySelectorAll('h2,h2+small'))n.style.fontSize=(label/100)+'em';
 if(title!==100)for(const n of root.querySelectorAll('.note b'))n.style.fontSize=(title/100)+'em';
 if(body!==100)for(const n of root.querySelectorAll('.note p'))n.style.fontSize=(body/100)+'em';
 return root;
}

export function applyCoverTextStyle(cover,cfg){
 if(!cover||!cfg||typeof cfg!=='object')return cover;
 const applyArea=(nodes,style,childNodes=[])=>{
  if(!style||typeof style!=='object')return;
  const font=style.font&&fontCss(style.font);
  const weight=style.weight?String(style.weight):'';
  const color=style.color||'';
  const tracking=style.tracking!=null?(style.tracking/100)+'em':'';
  const leading=style.leading!=null?String(style.leading/100):'';
  for(const n of nodes){
   if(font)n.style.fontFamily=font;
   if(weight)n.style.fontWeight=weight;
   if(color)n.style.color=color;
   if(tracking)n.style.letterSpacing=tracking;
   if(leading)n.style.lineHeight=leading;
  }
  for(const c of childNodes){
   if(font)c.style.fontFamily=font;
   if(weight&&c.tagName!=='I')c.style.fontWeight=weight;
   if(color)c.style.color=color;
  }
 };
 applyArea(
  cover.querySelectorAll('.en-names,.ss-names,h1:not(.sr-only),.cover-custom-name'),
  cfg.name,
  cover.querySelectorAll('.en-names span,.ss-names span,.ss-names i,h1:not(.sr-only) span,.cover-custom-name span')
 );
 applyArea(cover.querySelectorAll('.date'),cfg.date);
 applyArea(cover.querySelectorAll('.venue,.hall'),cfg.venue,cover.querySelectorAll('.venue span'));
 return cover;
}
