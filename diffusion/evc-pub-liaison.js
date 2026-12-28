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
 let detach=()=>{};
 const watched=[];
 const pending=new Map();
 function remove(){
   active=false;detach();
   for(const obs of watched)obs.disconnect();
   for(const fn of [...pending.values()])fn();
   document.querySelectorAll('.linkedPractice').forEach(n=>n.remove());
 }
 window.addEventListener('storage',ev=>{if(ev.key===key&&ev.newValue!==origin)remove()});
 window.addEventListener('pagehide',()=>{for(const fn of [...pending.values()])fn()});
 window.addEventListener('pageshow',ev=>{if(ev.persisted&&fixed&&read()!==origin)remove()});
 // L’entretien privé rend sa propre interface sur son origine. Seules la
 // hauteur du cadre, la disponibilité et la pause circulent entre les deux pages.
 function clinical(){
   const root=document.getElementById('clinicalApp'),local=root?.querySelector('.it-local');
   if(!active||!local||root.querySelector('.it-access'))return;
   const access=document.createElement('div');
   access.className='linkedPractice it-access';
   access.innerHTML=`<details><summary>Options de confidentialité</summary>
     <p>Les deux modes sont séparés. Le récit saisi ici ne passe jamais d’un mode à l’autre.</p>
     <button type="button" class="it-swap" hidden>Rester sur cet appareil</button>
     <button type="button" class="it-unpair">Masquer les raccourcis privés</button></details>`;
   root.append(access);
   const wait=document.createElement('div');
   wait.className='it-waiting linkedPractice';wait.hidden=true;
   wait.innerHTML='<div role="status"><span aria-hidden="true"></span>Connexion au Coach…</div><button type="button">Rester sur cet appareil</button>';
   local.before(wait);
   const swap=access.querySelector('.it-swap');
   const frame=document.createElement('iframe'),nonce=crypto.randomUUID();
   frame.className='it-host linkedPractice';frame.title='Accueil patient · Coach privé';frame.hidden=true;
   frame.referrerPolicy='no-referrer';
   frame.allow="microphone "+origin;
   frame.setAttribute('sandbox','allow-scripts allow-same-origin');
   let ready=false,timer,chosen=false,gone=false;
   const eligible=()=>active&&root.isConnected&&!root.closest('[hidden]')&&!document.hidden&&navigator.onLine&&
      !chosen&&!gone&&!local._conversation?.hasText()&&!local.contains(document.activeElement);
   function release(){
     clearTimeout(timer);wait.hidden=true;local.hidden=false;
     if(!ready)frame.remove();
   }
   function pause(){
     if(!ready){release();return}
     if(frame.isConnected&&!frame.hidden)frame.contentWindow?.postMessage({type:'evc.pause',nonce},origin);
     frame.classList.remove('it-call');
   }
   function show(remote){
      if(!remote)pause();
      wait.hidden=true;frame.hidden=!remote;local.hidden=remote;
      swap.textContent=remote?'Rester sur cet appareil':'Reprendre avec le Coach';
      swap.hidden=!ready;
      if(!remote&&!navigator.onLine)swap.disabled=true;
   }
   function offline(){
     if(!ready){release();return}
     if(frame.hidden)swap.disabled=true;
   }
   function receive(e){
     if(!active||!frame.isConnected||e.source!==frame.contentWindow||e.origin!==origin||
       e.data?.type!=='evc.accueil'||e.data.nonce!==nonce||!Number.isFinite(e.data.height))return;
     frame.style.height=Math.min(8600,Math.max(410,Math.round(e.data.height)+12))+'px';
     frame.classList.toggle('it-call',ready&&!frame.hidden&&e.data.panel===true);
     if(ready)return;
     clearTimeout(timer);ready=true;
     show(eligible());
   }
   function firstParty(){
      if(ready)return;
      const redirect=eligible()&&!wait.hidden&&location.protocol==='https:';
      release();
      // Les navigateurs qui bloquent la session dans un cadre exigent une
      // navigation de premier niveau. Aucun texte dans l'URL ni changement d'onglet.
      if(redirect){
        gone=true;
        location.replace(origin+'/?mode=clinique&depuis=app');
      }
   }
   function start(){
      if(ready){swap.disabled=!navigator.onLine;return}
      if(!eligible()||frame.isConnected)return;
      wait.hidden=false;local.hidden=true;
      frame.src=origin+'/entretien#'+nonce;
      local.after(frame);
      timer=setTimeout(firstParty,4200);
   }
   function resume(){
      gone=false;
      if(document.hidden){if(!ready)release();return}
      start();
   }
   wait.querySelector('button').onclick=()=>{
      chosen=true;release();local.querySelector('textarea').focus();
   };
   document.addEventListener('entretien:pause',pause);
   document.addEventListener('entretien:actif',start);
   document.addEventListener('visibilitychange',resume);
   window.addEventListener('pageshow',resume);
   detach=()=>{
     document.removeEventListener('entretien:pause',pause);
     document.removeEventListener('entretien:actif',start);
     document.removeEventListener('visibilitychange',resume);
     window.removeEventListener('pageshow',resume);
     clearTimeout(timer);frame.remove();wait.remove();access.remove();local.hidden=false;
     window.removeEventListener('message',receive);
     window.removeEventListener('online',start);window.removeEventListener('offline',offline);
   };
   swap.onclick=()=>{
     if(frame.hidden&&local._conversation?.hasText()&&!confirm('Ton récit restera sur cet appareil. Ouvrir un entretien privé séparé pour un cas inventé ?'))return;
     chosen=true;local._conversation?.stop();show(frame.hidden);access.querySelector('details').open=false;
   };
   access.querySelector('.it-unpair').onclick=()=>{
      if(ready&&!confirm('Fermer la conversation privée et masquer les raccourcis sur cet appareil ?'))return;
      try{localStorage.removeItem(key)}catch{}remove();
   };
   window.addEventListener('message',receive);
   window.addEventListener('online',start);
   window.addEventListener('offline',offline);
   start();
 }
 document.addEventListener('entretien:pret',clinical);
 clinical();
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
 // Seuls les appareils déjà reliés ont cet accès facultatif, après le corrigé.
 function attach(area){
   if(area.classList.contains('wrBody')){
     if(area.querySelector('.wrDraft'))return;
     const card=area.closest('.wrArticle');
     const draft=document.createElement('details');
     draft.className='linkedPractice wrDraft';
     draft.innerHTML='<summary>Revoir avec le Coach</summary><textarea rows="4" maxlength="5000" aria-label="Texte pour le Coach" placeholder="Écris ici ta proposition…"></textarea>';
     area.append(draft);
     area=draft.querySelector('textarea');
     try{area.value=localStorage.getItem('evc.ecrits.draft.'+card.id.slice(8))||''}catch{}
   }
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
 const selector='#annalesAuthentiquesContent .wrBody,.learnerResponse textarea[data-exercise],.wrDraft textarea,.recallDraft textarea';
 for(const id of ['vQuiz','vCh','synthGrid','paperList','annalesAuthentiquesContent']){
    const root=document.getElementById(id);
    if(!root)continue;
    const init=()=>root.querySelectorAll(selector).forEach(attach);
    const observer=new MutationObserver(records=>{
     if(!active)return;
     for(const change of records)for(const el of change.addedNodes)if(el.nodeType===1){
       if(el.matches(selector))attach(el);
       else el.querySelectorAll(selector).forEach(attach);
     }
    });
    observer.observe(root,{childList:true,subtree:true});watched.push(observer);init();
 }
})().catch(()=>{ /* Les révisions classiques restent disponibles. */ });
