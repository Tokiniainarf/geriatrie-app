// Effets non diagnostiques. Les voix, les sous-titres et l'auscultation
// ont des voies indépendantes. Les coordonnées du jeu sont en unités de 1/1,8 m.
import {Vector3,Quaternion} from 'three';
const samples=['pas-a','pas-b','battant','poignee','tissu','roule','verrou','rail','drawer','shut','beep','place','fabric','packet','click'];
const cache=new Map(),playing=new Set(),recent=new Map();
const front=new Vector3(),source=new Vector3(),rotation=new Quaternion();
let ctx,mix,active=false,talking=false,listenerCam,obstacle,lastPulse=-1,epoch=0;
const audible=()=>active&&!!globalThis.document&&!document.hidden&&!document.querySelector('#modal[open]');
const soundOf=(name)=>{
 if(!cache.has(name)){
   const pending=fetch('son/'+name+'.mp3',{credentials:'same-origin'}).then(r=>{
    if(!r.ok)throw Error('Son indisponible');
    return r.arrayBuffer()
   }).then(data=>ctx.decodeAudioData(data)).catch(()=>{cache.delete(name);return null});
   cache.set(name,pending);
 }
 return cache.get(name);
};
function open(){
 if(!active)return;
 try{
  if(!ctx){
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   ctx=new Audio({latencyHint:'interactive'});
   mix=ctx.createGain();mix.gain.value=talking?.16:.86;mix.connect(ctx.destination);
  }
  if(ctx.state==='suspended'&&navigator.userActivation?.isActive)ctx.resume().catch(()=>{});
  if(ctx.state==='running'&&cache.size<samples.length)samples.forEach(soundOf)
 }catch{}
}
globalThis.document?.addEventListener('pointerdown',open,{passive:true,capture:true});
globalThis.document?.addEventListener('keydown',open,{capture:true});
function ease(p,value){p.setTargetAtTime(value,ctx.currentTime,.028)}
function setPosition(slot){
 const {node,offset,panner,filter,level,gain}=slot;
 if(!node||!listenerCam)return;
 source.fromArray(offset);
 node.localToWorld(source);
 const occluded=obstacle?.(listenerCam.position,source,node);
 // L'écouteur reste à l'origine. Un changement de plan déplace toutes les
 // sources dans le même repère que le regard, sans allocation par image.
 front.copy(source).sub(listenerCam.position).applyQuaternion(rotation.copy(listenerCam.quaternion).invert()).divideScalar(1.8);
 if(panner.positionX){
   ease(panner.positionX,front.x);ease(panner.positionY,front.y);ease(panner.positionZ,front.z)
 }else panner.setPosition(front.x,front.y,front.z);
 ease(filter.frequency,occluded?1400:17800);
 ease(level.gain,gain*(occluded?.34:1))
}
function remove(slot){
 if(!playing.delete(slot))return;
 for(const n of [slot.audio,slot.level,slot.panner,slot.filter])n?.disconnect()
}
function cut(){
 epoch++;recent.clear();lastPulse=-1;
 for(const slot of playing){try{slot.audio.stop()}catch{}remove(slot)}
}
export const acoustique={
 on(value){
   active=!!value;
   if(!active){cut();return}
   open()
 },
 cut,
 lower(value){talking=!!value;if(mix)ease(mix.gain,talking?.16:.86)},
 listen(camera,barrier){
   listenerCam=camera;obstacle=barrier;
   if(!playing.size)return;
   if(!audible())return cut();
   for(const slot of playing)setPosition(slot)
 },
 async at(name,node,offset=[0,0,0],volume=.48,channel=name){
   if(!audible()||!ctx||ctx.state!=='running'||!mix||!samples.includes(name))return;
   const now=performance.now(),stamp=epoch;
   if(now-(recent.get(channel)??-Infinity)<85)return;
   recent.set(channel,now);
   const buf=await soundOf(name);
   if(!buf||!audible()||stamp!==epoch||recent.get(channel)!==now||
      performance.now()-now>(channel==='pouls'||channel==='pas'?155:410))return;
   for(const s of playing)if(s.channel===channel){s.audio.stop();remove(s)}
   if(playing.size>=5)return;
   const audio=ctx.createBufferSource(),level=ctx.createGain();
   const variable=name!=='beep'&&name!=='click';
   const gain=volume*(variable?.945+Math.random()*.092:1);
   const slot={audio,node,offset,gain,level,channel};
   audio.buffer=buf;level.gain.value=gain;
   if(variable)audio.playbackRate.value=.958+Math.random()*.077;
   if(node&&ctx.createPanner){
      const pan=slot.panner=ctx.createPanner(),low=slot.filter=ctx.createBiquadFilter();
      pan.panningModel='HRTF';pan.distanceModel='inverse';pan.refDistance=1.75;
      pan.rolloffFactor=.59;pan.maxDistance=18;low.type='lowpass';low.frequency.value=17800;
      audio.connect(low).connect(pan).connect(level);setPosition(slot)
   }else{slot.node=null;audio.connect(level)}
   level.connect(mix);playing.add(slot);audio.onended=()=>remove(slot);audio.start();
 },
 beat(node,instant,hz){
   if(!audible()||!hz||talking){lastPulse=-1;return}
   const beat=Math.floor(instant*hz-.226);
   if(lastPulse>=0&&beat===lastPulse+1)this.at('beep',node,[0,.7,.18],.092,'pouls');
   lastPulse=beat
 }
};
globalThis.document?.addEventListener('visibilitychange',()=>{if(document.hidden)cut()});
