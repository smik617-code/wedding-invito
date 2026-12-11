let enginePromise;
async function engine(){
 if(!enginePromise)enginePromise=new Promise((resolve,reject)=>{
  const base=new URL('./vendor/segmentation/',import.meta.url);
  const script=document.createElement('script');script.src=new URL('selfie_segmentation.js',base);
  script.onload=()=>{const model=new window.SelfieSegmentation({locateFile:name=>new URL(name,base).href});model.setOptions({modelSelection:0});resolve(model)};
  script.onerror=()=>{enginePromise=null;reject(Error('사람 오리기 도구를 불러올 수 없어요.'))};document.head.append(script);
 });
 return enginePromise;
}
let running=false;
export async function cutout(file){
 if(running)throw Error('먼저 선택한 사진을 처리 중이에요.');
 running=true;const url=URL.createObjectURL(file);
 try{
  const image=new Image();image.src=url;await image.decode();
  const scale=Math.min(1,640/Math.max(image.width,image.height));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
  const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0,canvas.width,canvas.height);
  const model=await engine();let output;
  model.onResults(r=>{ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(r.segmentationMask,0,0,canvas.width,canvas.height);ctx.globalCompositeOperation='source-in';ctx.drawImage(image,0,0,canvas.width,canvas.height);output=canvas.toDataURL('image/png')});
  await model.send({image:canvas});if(!output)throw Error('사진에서 사람을 찾을 수 없어요.');return output;
 }finally{URL.revokeObjectURL(url);running=false}
}
