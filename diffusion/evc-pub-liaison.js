/* Raccourcis facultatifs vers l’espace personnel. Aucun appel serveur ici.
   L’adresse de destination n'est pas distribuée avec le site public. */
(async()=>{
 'use strict';
 const key='evc.raccourci.revisions';
 const pin='111254cba947c2af411aa9f9c853a6e5252c1d1a1bab57ad8bad3079dbdfa3ce';
 const received=new URLSearchParams(location.hash.slice(1)).get('revisions');
 if(received)history.replaceState(history.state,'',location.pathname+location.search);
 const read=()=>{try{return localStorage.getItem(key)}catch{return null}};
 const origin=received||read();
 if(!origin||!crypto.subtle||origin.length>165||!/^https:\/\/[a-z\d.-]+$/.test(origin))return;
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(origin));
 if([...new Uint8Array(bytes)].map(v=>v.toString(16).padStart(2,'0')).join('')!==pin)return;
 let active=true;
 if(received)try{localStorage.setItem(key,origin)}catch{}
 const fixed=read()===origin;
 const modes={admission:'Chute à domicile',hospital:'Changement de comportement',consult:'Perte de poids',ehpad:'Talon douloureux'};
 const stages=['Premier contact','Gravité','Interrogatoire','Examen','Outils','Transmission'];
 const watched=[];
 const pending=new Map();
 function remove(){
   active=false;
   for(const obs of watched)obs.disconnect();
   for(const fn of [...pending.values()])fn();
   document.querySelectorAll('.linkedPractice').forEach(n=>n.remove());
 }
 window.addEventListener('storage',ev=>{if(ev.key===key&&ev.newValue!==origin)remove()});
 window.addEventListener('pagehide',()=>{for(const fn of [...pending.values()])fn()});
 window.addEventListener('pageshow',ev=>{if(ev.persisted&&fixed&&read()!==origin)remove()});
 const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" width="22" height="22" aria-hidden="true"><path d="M3 10v4m4.5-9v14M12 3v18m4.5-14v10M21 10v4"/></svg>';
 function clinical(root){
   const el=root.firstElementChild;
   if(el?.hasAttribute('data-priority')||el?.querySelector('.clinical-active-alerts,.clinical-auto-alert')){
     el.querySelector('.patientLink')?.remove();return;
   }
   const setting=el?.dataset.context,stage=Number(el?.dataset.stage)||1;
   if(!Object.hasOwn(modes,setting)||!stages[stage-1]||el.querySelector('.linkedPractice'))return;
   const start=el.classList.contains('clinical-landing');
   // Le choix du service et le numéro de l’étape sont les seuls paramètres.
   // Le formulaire, les motifs, les constantes et les notes restent dans cet onglet.
   const place=start?el.querySelector('.clinical-hero'):el.querySelector('.clinical-stepper');
   if(!place)return;
   const block=document.createElement('aside');
   block.className='linkedPractice patientLink'+(start?'':' smallLink');
   const url=new URL('/',origin);
   url.searchParams.set('mode','clinique');url.searchParams.set('contexte',setting);url.searchParams.set('etape',stage);
   block.innerHTML=`<div><strong>${start?'Coach en ligne · Cas fictif':'Cas fictif · '+stages[stage-1]}</strong>
    <p>${modes[setting]} · ${start?'Avec ou sans micro. Choisis le contexte ci-dessous.':'Aucune donnée du patient transmise.'}</p></div>
    <a target="_blank" rel="noopener noreferrer">${icon}${start?'Ouvrir le Coach':'S’entraîner'}</a>`;
   const link=block.querySelector('a');
   const label=link.innerHTML;
   block.refresh=()=>{
     if(navigator.onLine){
       link.href=url.href;link.removeAttribute('aria-disabled');link.innerHTML=label;
     }else{
       link.removeAttribute('href');link.setAttribute('aria-disabled','true');link.textContent='Coach hors ligne';
     }
   };
   block.refresh();
   place.after(block);
   if(start){
     const manage=document.createElement('div');manage.className='linkedPractice linkSettings';
     manage.innerHTML=`<span>${fixed?'Raccourcis privés activés sur ce navigateur.':'Raccourcis disponibles pour cette page.'}</span><button type="button">Masquer les raccourcis</button>`;
     manage.querySelector('button').onclick=()=>{try{localStorage.removeItem(key)}catch{}remove()};
     el.append(manage);
   }
 }
 function lookup(area){
   const match=area.dataset.exercise?.match(/^evc\.public\.(draft|cas)\.(\d{1,2})(?:\.(\d))?$/);
   const recall=area.closest('.noteAsk'),article=area.closest('.wrArticle');
   if(match){
     const [,type,n,k]=match;
     if(+n<1||+n>20)return;
     const id=type==='cas'?'cas-'+n+'-'+k:'test-'+n;
     return {id,param:'exercice='+id};
   }
   if(recall){
     const n=recall.querySelector('.judgeNote')?.dataset.number;
     if(!/^(?:[1-9]|1\d|20)$/.test(n))return;
     const id='memo-'+n+'-'+(recall.dataset.version==='1'?1:0);
     return {id,param:'exercice='+id};
   }
   if(article){
     const id=article.id.slice(8),index=Number(article.dataset.rank);
     const paper=article.closest('#paperList,#annalesAuthentiquesContent')?.querySelector('[data-select="session"]')?.value;
     if(!paper||EvcAnnals.resolve(paper)?.rows[index-1]?.item.id!==id)return;
     return {id,param:'sujet='+encodeURIComponent(paper)+'&question='+index};
   }
 }
 function attach(area){
   const container=area.closest('.learnerResponse,.wrDraft,.recallDraft');
   if(!container||container.dataset.linked)return;
   const task=lookup(area);
   if(!task)return;
   container.dataset.linked='1';
   const wrap=document.createElement('div');wrap.className='linkedPractice linkAnswer';
   wrap.innerHTML='<button type="button">Correction</button><small role="status">Ouvrir cette réponse dans mon espace privé. Cas fictif uniquement.</small>';
   if(container.tagName==='LABEL')container.after(wrap);else container.append(wrap);
   const button=wrap.querySelector('button'),msg=wrap.querySelector('small');
   button.onclick=()=>{
     if(!active||pending.has(button)||!area.isConnected)return;
     if(!navigator.onLine){msg.textContent='Hors ligne. Le corrigé reste accessible ici.';return}
     const url=new URL('/?'+task.param,origin),value=area.value;
     if(!value.trim()){window.open(url.href,'_blank','noopener,noreferrer');return}
     if(/(?:@|\bsk-[a-zA-Z0-9_-]{10,}|(?:^|\D)(?:0|\+33\s?)[1-9](?:[ .-]?\d{2}){4}(?!\d)|\b[12]\s?\d{2}\s?\d{2}\s?(?:\d{2}|2[AB])\s?\d{3}\s?\d{3}\s?\d{2}\b|né[e]? le|date de naissance|n[°o] de dossier|numéro de sécurité sociale|adresse du patient|dossier patient|mon patient réel)/iu.test(value)){
      msg.textContent='Retire les données personnelles avant de continuer.';return;
     }
     const nonce=crypto.randomUUID();
     url.hash='copie='+nonce;
     const child=window.open(url.href,'_blank');
     if(!child){msg.textContent='Autorise l’ouverture de l’édition privée ou consulte le corrigé ici.';return}
     button.disabled=true;
     msg.textContent='Relis ta réponse dans l’espace privé. Si elle n’apparaît pas, copie-la depuis cet écran.';
     const timer=setTimeout(cancel,60000);
     function cancel(){
       clearTimeout(timer);window.removeEventListener('message',onReady);
       pending.delete(button);button.disabled=false;
     }
     function onReady(ev){
       if(!active||ev.source!==child||ev.origin!==origin||ev.data?.type!=='evc.pret'||ev.data?.nonce!==nonce||ev.data?.id!==task.id)return;
       cancel();
       if(!area.isConnected||area.value!==value||!area.closest('.view.active')||lookup(area)?.id!==task.id){
        msg.textContent='Copie modifiée ou exercice quitté. Aucune réponse transmise.';return;
       }
       child.postMessage({type:'evc.copie',id:task.id,value,nonce},origin);
       msg.textContent='Copie transmise à ton espace privé. La correction y reste à ta demande.';
     }
     pending.set(button,cancel);window.addEventListener('message',onReady);
   };
 }
 function refresh(){document.querySelector('.linkedPractice.patientLink')?.refresh?.()}
 window.addEventListener('offline',refresh);
 window.addEventListener('online',refresh);
 const selector='.learnerResponse textarea[data-exercise],.wrDraft textarea,.recallDraft textarea';
 for(const id of ['clinicalApp','vQuiz','vCh','synthGrid','paperList','annalesAuthentiquesContent']){
    const root=document.getElementById(id);
    if(!root)continue;
    const init=()=>id==='clinicalApp'?clinical(root):root.querySelectorAll(selector).forEach(attach);
    const observer=new MutationObserver(records=>{
     if(!active)return;
     if(id==='clinicalApp'){clinical(root);return}
     for(const change of records)for(const el of change.addedNodes)if(el.nodeType===1){
       if(el.matches(selector))attach(el);
       else el.querySelectorAll(selector).forEach(attach);
     }
    });
    observer.observe(root,{childList:true,subtree:true,...(id==='clinicalApp'?{attributes:true,attributeFilter:['data-priority']}:{} )});watched.push(observer);init();
 }
})().catch(()=>{ /* Les révisions classiques restent disponibles. */ });
