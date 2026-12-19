/* Améliorations de lecture appliquées uniquement à l’exemplaire déjà sur l’appareil.
   Aucune requête, importation ni transcription de la bibliothèque. */
(()=>{
 'use strict';
 const root=document.getElementById('chContent');
 if(!root)return;
 document.body.classList.add('personalEdition');
 const home=document.createElement('a');
 home.href='../index.html';home.textContent='Retour à l’édition de révision';
 home.className='editionReturn';
 document.querySelector('#vHome .ws-welcome')?.after(home);
 const chapters=document.createElement('nav');
 chapters.className='personalPages';chapters.setAttribute('aria-label','Aides à la lecture');
 chapters.innerHTML='<a href="../index.html?mode=library">Manuel illustré</a><button type="button" aria-label="Réduire le texte">A−</button><button type="button" aria-label="Agrandir le texte">A+</button><button type="button" id="findVisuals">Visuels</button>';
 root.before(chapters);
 const buttons=chapters.querySelectorAll('button'),images=()=>[...root.querySelectorAll('.readMedia,.manual-media-grid')].filter(el=>!el.parentElement.closest('.readMedia'));
 function size(delta){
   let pixels=19;
   try{pixels=(Number(localStorage.getItem('gfs'))||19)+delta}catch{}
   pixels=Math.min(26,Math.max(16,pixels));
   root.style.setProperty('--personal-size',pixels+'px');
   if(delta){try{localStorage.setItem('gfs',pixels)}catch{}}
 }
 size(0);buttons[0].onclick=()=>size(-1);buttons[1].onclick=()=>size(1);
 const refresh=()=>{
   const all=images();buttons[2].hidden=!all.length;
   buttons[2].textContent='Visuels · '+all.length;
   for(const a of document.querySelectorAll('a[href^="neurogarde/"]'))a.setAttribute('href','../'+a.getAttribute('href'));
 };
 const observer=new MutationObserver(refresh);
 observer.observe(root,{childList:true,subtree:true});refresh();
 buttons[2].onclick=()=>{
   const all=images();
   const d=document.createElement('dialog');d.className='personalVisuals';
   d.setAttribute('aria-label','Visuels du chapitre');
   d.innerHTML='<form method="dialog"><button autofocus>Fermer ×</button></form>';
   all.forEach((v,i)=>{
     const label=v.dataset.figure?'Figure '+v.dataset.figure:v.dataset.table?'Tableau '+v.dataset.table:'Illustration '+(i+1);
     const b=document.createElement('button');b.textContent=label+' · '+(v.closest('.readSegment,.readPart')?.querySelector('summary')?.textContent?.trim().slice(0,95)||'Dans le chapitre');
     b.onclick=()=>{
       d.close();
       for(const el of [v.closest('.readPart'),v.closest('.readSegment')])if(el)el.open=true;
       requestAnimationFrame(()=>requestAnimationFrame(()=>{
         v.tabIndex=-1;v.focus({preventScroll:true});v.scrollIntoView({block:'center',behavior:'instant'});
       }));
     };
     d.appendChild(b);
   });
   document.body.appendChild(d);d.onclose=()=>d.remove();d.showModal();
 };
 root.addEventListener('error',e=>{
   const media=e.target.closest?.('.readMedia,.manual-media-item');
   if(!media||media.querySelector('.missingPersonal'))return;
   const info=document.createElement('span');info.className='missingPersonal';
   info.textContent='Ce visuel n’a pas été téléchargé sur cet appareil.';
   e.target.hidden=true;media.appendChild(info);
 },true);
})();
