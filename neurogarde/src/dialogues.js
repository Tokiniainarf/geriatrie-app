import {acoustique} from './acoustique.js';
import phrases from '../son/repliques.json' with {type:'json'};
import {indexVoix} from './voix.js';
const lines=indexVoix(phrases);
let lastCase='';
let speakingAs='',local=false;
let voice,fx,bg,room=false,active=false,token=0,stetho=false,prev='',current='';
function pause(p){if(p){p.pause();p.removeAttribute('src');p.load()}}
function play(p,file,volume,err){
 p.volume=volume;p.src=file;p.play().catch(e=>{if(e.name!=='AbortError')err?.()})
}
function roomSound(){
 acoustique.lower(local||!!voice&&!voice.paused&&!voice.ended);
 if(!room||stetho||document.hidden){bg?.pause();return}
 if(!bg){bg=new Audio('son/service.mp3');bg.loop=true}
 bg.volume=voice&&!voice.paused?.026:.067;
 if(bg.paused)bg.play().catch(()=>{})
}
function stopVoice(){token++;current='';local=false;speakingAs='';voice?.pause();roomSound()}
export const sound={
 lookup:lines,stopVoice,
 localSpeaker(who){local=!!who;speakingAs=who||''},
 get speaker(){return active&&!stetho&&(local||voice&&!voice.paused&&!voice.ended)?speakingAs:''},
 say(text,id,who,err){
  const file=lines(id,who,text);
  if(!file||!active||stetho||document.hidden)return false;
  fx?.pause();voice??=new Audio();const seq=++token;current=text;speakingAs=who;
  voice.onplaying=voice.onended=voice.onpause=voice.onerror=roomSound;
  acoustique.lower(true);
  play(voice,file,.94,()=>{if(seq===token&&active&&!document.hidden){acoustique.lower(false);err?.()}});
  return true
 },
 line(key,text,speak){if(!active||key===prev||!text)return;prev=key;if(active)speak(text)},
 fx(action){
  if(!active||stetho||document.hidden)return;
  const name=({file:'drawer',close:'shut',care:'packet',wound:'fabric',pick:'place',lab:'beep',object:'place',observe:'click',collected:'click',amount:'click',intro:'click'})[action];
  if(!name)return;
  if(voice&&!voice.paused)return;
  fx??=new Audio();play(fx,'son/'+name+'.mp3',name==='beep'?.16:.23)
 },
 configure(enabled,id){
  if(id!==lastCase){stopVoice();acoustique.cut();lastCase=id;prev=''}
  active=!!enabled&&typeof Audio==='function';acoustique.on(active&&!stetho);
  room=active&&!['floor','fear','home','will','wardfall'].includes(id);if(!active){prev='';stopVoice();fx?.pause()}roomSound()},
 scope(flag){stetho=flag;acoustique.on(active&&!flag);if(flag){fx?.pause();stopVoice()}roomSound()},
 close(){acoustique.on(false);room=false;prev='';active=false;stopVoice();pause(fx);pause(bg);bg=undefined},
 get speaking(){return !!this.speaker}
};
window.addEventListener('pagehide',sound.close);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopVoice();fx?.pause()}roomSound()})
