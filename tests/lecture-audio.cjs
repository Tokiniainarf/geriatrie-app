/* Pilotage du lecteur local avec une synthèse vocale factice, sans enregistrement. */
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4181/geriatrie-app/');
assert(['localhost','127.0.0.1','tokiniainarf.github.io'].includes(root.hostname));
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-webgl']});
 try{
   const ctx=await b.newContext({hasTouch:true,isMobile:true,viewport:{width:360,height:740},locale:'fr-FR'});
   await ctx.addInitScript(()=>{
     const mock=new EventTarget();
     Object.assign(mock,{
       voices:[{lang:'fr-FR',localService:false,default:true},{lang:'en-US',localService:true}],
       spoken:[],paused:false,active:null,
       getVoices(){return this.voices},
       pause(){this.paused=true},resume(){this.paused=false},
       speak(utterance){
         if(this.active||!utterance.voice?.localService||utterance.lang!=='fr-FR')throw Error('Moteur vocal ou piste incorrecte');
         this.active=utterance;this.spoken.push(utterance.text);
       },
       finish(type='end'){
         const item=this.active;this.active=null;
         if(item)item['on'+type]?.({type});
       },
       cancel(){this.finish()},
       available(){
         this.voices.push({lang:'fr-FR',localService:true});
         this.dispatchEvent(new Event('voiceschanged'));
       }
     });
     Object.defineProperty(window,'speechSynthesis',{value:mock});
     Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}}});
   });
   const p=await ctx.newPage(),l=q=>p.locator(q),errors=[],requests=[],dir=process.env.QA_DIR;
   p.on('pageerror',err=>errors.push(err.message));
   p.on('request',req=>requests.push(req.url()));
   p.setDefaultTimeout(11000);
   await p.goto(new URL('?mode=library',root).href);
   await p.waitForFunction(()=>window.__geriBooted&&navigator.serviceWorker.controller,null,{timeout:85000});
   await ctx.setOffline(true);
   await l('#manualAudio summary').tap();
   const chapter=n=>l('#manualAudio .guideGrid button').nth(n-1);
   const toggle=l('#speechToggle'),state=l('#listenState'),menu=l('#listenAt');
   await chapter(13).press('Enter');
   assert(await toggle.isDisabled());
   assert.match(await state.innerText(),/indisponible/);
   await l('#listenNext').tap();
   assert.match(await l('#listenSection').innerText(),/Effets de l’immobilisation/);
   await p.evaluate(()=>speechSynthesis.available());
   assert(await toggle.isEnabled());
   assert.equal(await p.evaluate(()=>speechSynthesis.spoken.length),0);
   await toggle.tap();
   await p.evaluate(()=>speechSynthesis.finish());
   assert.equal(await l('#listenText').innerText(),await p.evaluate(()=>speechSynthesis.active.text));
   await toggle.tap();
   assert(await p.evaluate(()=>speechSynthesis.paused));
   await l('#listenNext').press('Enter');
   assert.equal(await p.evaluate(()=>speechSynthesis.active),null);
   assert.equal(await p.evaluate(()=>speechSynthesis.spoken.length),2);
   await toggle.tap();
   assert.equal(await p.evaluate(()=>speechSynthesis.spoken.length),3);
   await l('#listenPrev').tap();
   assert.equal(await p.evaluate(()=>speechSynthesis.spoken.length),4);
   const {position,part}=await p.evaluate(()=>{
     const lines=listeningSegments(13),index=lines.findIndex(([,s,o])=>o.figure==='escarre-mousses'&&o.vue===2);
     return {position:index,part:lines.findIndex(x=>x[0]===lines[index][0])};
   });
   await menu.selectOption(String(part));
   await p.evaluate(n=>{for(let i=0;i<n;i++)speechSynthesis.finish()},position-part);
   assert.match(await l('#listenView img').getAttribute('src'),/mousse-talon/);
   await l('#listenView img').evaluate(img=>img.decode());
   assert.equal(await l('#listenView .plateCredit a').count(),2);
   for(const theme of ['clair','sombre']){
     const weak=await p.evaluate(()=>{
       function light(value){
         const [r,g,b]=value.match(/[\d.]+/g).slice(0,3).map(c=>c/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
         return r*.2126+g*.7152+b*.0722;
       }
       const weak=[];
       for(const el of document.querySelectorAll('#voiceTrack h2,#voiceTrack label,#voiceTrack button:not([disabled]),#voiceTrack select,#listenState,#listenText,#listenSection,#listenView a,#manualAudio .guideGrid button,#manualAudio .guideGrid small')){
         let parent=el;
         while(parent&&getComputedStyle(parent).backgroundColor==='rgba(0, 0, 0, 0)')parent=parent.parentElement;
         const a=light(getComputedStyle(el).color),b=light(getComputedStyle(parent).backgroundColor);
         const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
         if(ratio<4.5)weak.push([el.id||el.tagName,ratio.toFixed(2)]);
       }
       return weak;
     });
     if(dir)await p.screenshot({path:dir+'/ecoute-figure-'+theme+'.png'});
     assert.deepEqual(weak.slice(0,7),[],theme+' · contraste de lecture');
     await p.evaluate(async()=>{
       toggleTheme();
       await new Promise(resolve=>requestAnimationFrame(resolve));
       await Promise.allSettled(document.getAnimations().filter(a=>a instanceof CSSTransition).map(a=>a.finished));
     });
   }
   await l('#listenRead').press('Enter');
   assert.equal(new URL(p.url()).search,'?chapitre=ch13&figure=escarre-mousses&vue=2');
   assert.equal(await p.evaluate(()=>speechSynthesis.active),null);
   assert.equal(await l('#figure-escarre-mousses').getAttribute('data-view'),'1');
   await p.goBack();await chapter(16).tap();
   await menu.selectOption({label:'Points clés'});
   await p.evaluate(()=>{for(let k=0;k<200&&speechSynthesis.active;k++)speechSynthesis.finish()});
   assert.match(await state.innerText(),/terminée/);
   await toggle.tap();await p.evaluate(()=>speechSynthesis.finish('error'));
   assert.match(await state.innerText(),/interrompue/);
   await toggle.tap();await chapter(9).tap();
   assert.equal(await p.evaluate(()=>speechSynthesis.active.text),await l('#voiceTrack h2').innerText());
   if(dir)await p.screenshot({path:dir+'/ecoute-intro.png'});
   for(const width of [320,360,760,1280]){
     await p.setViewportSize({width,height:720});
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Débordement à '+width+' px');
   }
   await l('#listenRead').press('Enter');
   assert.equal(await p.evaluate(()=>speechSynthesis.active),null);
   const audits=await p.evaluate(()=>Array.from({length:20},(_,i)=>{
     const lines=listeningSegments(i+1);
     return lines.every(([,text,where])=>text.trim()&&text.length<=195&&!text.includes('**')&&
       (!where.figure||where.figure==='figure'||Planches.get(where.figure)?.views[where.vue-1]));
   }));
   assert(audits.every(Boolean));
   assert(!requests.some(url=>!url.startsWith(root.href)));
   assert.deepEqual(errors,[]);
   console.log('Synthèse simulée · voix locale uniquement, navigation, pause, arrêt, coupure, figure et retour au cours hors ligne, 20 parcours vérifiés.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
