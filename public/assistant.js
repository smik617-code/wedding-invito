import {palettes,templates,labels} from './model.js';
export function interpret(text,s){
 const updates={};const out={};const aliases={'신랑 영문 이름':'groomEn','신부 영문 이름':'brideEn','신랑 이름':'groom','신부 이름':'bride','신랑':'groom','신부':'bride','예식장':'venue','장소':'venue','홀 이름':'hall','주소':'address','인사말':'greeting'};
 for(const part of text.split(/[,/\n]/)){
  const m=part.trim().match(/^(.+?)\s*[:：=]\s*(.+)$/);if(m&&aliases[m[1].trim()])updates[aliases[m[1].trim()]]=m[2].trim();
 }
 const date=text.match(/(20\d{2})[년.\s-]+(\d{1,2})[월.\s-]+(\d{1,2})/);
 if(date){const v=date.slice(1).map(x=>x.padStart(2,'0')).join('-'),d=new Date(v+'T12:00:00');if(!Number.isNaN(+d)&&d.getDate()===Number(date[3]))updates.date=v}
 const tm=text.match(/(오전|오후)?\s*(\d{1,2})(?:시\s*(\d{1,2})?분?|:(\d{2}))/);
 if(tm){const hr=tm[1]?(Number(tm[2])%12)+(tm[1]==='오후'?12:0):Number(tm[2]);const min=+(tm[3]||tm[4]||0);if(hr<24&&min<60)updates.time=String(hr).padStart(2,'0')+':'+String(min).padStart(2,'0')}
 const idx=palettes.findIndex(([name])=>text.includes(name));if(idx>=0){updates.palette=idx;updates.accent=palettes[idx][1];updates.paper=palettes[idx][2]}
 const template=templates.findLastIndex(t=>text.includes(t));if(template>=0)updates.template=template;
 if(/크게|키워/.test(text))updates.size=Math.min(75,s.size+4);if(/작게|줄여/.test(text))updates.size=Math.max(25,s.size-4);
 for(const k of s.order){if(!text.includes(labels[k]))continue;if(/숨겨|숨기|꺼줘/.test(text))out[k]=true;else if(/보여|켜줘/.test(text))out[k]=false}
 if(Object.keys(out).length)updates.hidden=s.order.filter(k=>out[k]??s.hidden.includes(k));
 return updates;
}
