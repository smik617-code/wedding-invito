import {tracks} from './model.js';
let audio,context,timer;
export function stopMusic(){
 if(audio){audio.pause();audio=null}if(timer){clearInterval(timer);timer=null}if(context){context.close().catch(()=>{});context=null}
}
export async function playMusic(s){
 stopMusic();
 if(s.music==='내 음악'&&/^(data:audio\/|\/api\/media\/[A-Za-z0-9_-]{16,64}$)/.test(s.audio||'')){audio=new Audio(s.audio);audio.loop=true;await audio.play();return}
 const index=tracks.indexOf(s.music);if(index<0)return;
 context=new AudioContext();await context.resume();let step=0;
 const patterns=[[0,4,7,12,7,4,2,7],[4,7,11,14,12,7,4,2],[0,3,7,10,7,5,3,2],[7,9,12,16,14,12,9,5],[0,4,7,11,9,7,4,2]];
 const roots=[60,57,55,53,58];const beat=[570,620,650,540,470][index];
 function note(){
  const now=context.currentTime,osc=context.createOscillator(),gain=context.createGain();
  osc.type='sine';osc.frequency.value=440*2**((roots[index]+patterns[index][step++%8]-69)/12);
  gain.gain.setValueAtTime(.001,now);gain.gain.exponentialRampToValueAtTime(.095,now+.035);gain.gain.exponentialRampToValueAtTime(.001,now+1.5);
  osc.connect(gain).connect(context.destination);osc.start(now);osc.stop(now+1.55);
 }
 note();timer=setInterval(note,beat);
}
