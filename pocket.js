/* Cours, rappels et glossaire. Progression conservée localement, par chapitre. */
window.Pocket=(()=>{
 const $=id=>document.getElementById(id);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const get=k=>{try{return localStorage.getItem('gPocket.'+k)}catch{return null}};
 const save=(k,v)=>{try{localStorage.setItem('gPocket.'+k,v)}catch{}};
 const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const words=Object.assign(Object.fromEntries(ABBREVIATIONS.filter(x=>x.fr&&x.abbr!=='SA').map(x=>[x.abbr,x.fr])),{
 ADL:'Activités de base de la vie quotidienne. Préciser ce que la personne fait seule, avec aide ou plus du tout.',
 IADL:'Activités instrumentales de la vie quotidienne, par exemple gérer ses médicaments et ses finances.',
 CAM:'Confusion Assessment Method. Repérage de la confusion aiguë en recherchant un début aigu et fluctuant, une inattention et une pensée désorganisée ou une vigilance modifiée.',
 GDS:'En gériatrie, échelle de dépistage de la dépression. À interpréter selon la version et le contexte.',
 MNA:'Mini Nutritional Assessment. Outil de repérage nutritionnel. Vérifier la version avant de lire les seuils.',
 SC:'Dans le cours sur la confusion, syndrome confusionnel. Pour une voie d’administration, sous-cutanée.',
 MMSE:'Mini-Mental State Examination. Test cognitif sur 30 points. Son résultat seul ne pose pas un diagnostic.',
 MoCA:'Montreal Cognitive Assessment. Test bref de repérage des troubles cognitifs.',
 TNC:'Trouble neurocognitif. Préciser son évolution et ses conséquences sur l’autonomie.',
 DLB:'Démence à corps de Lewy.',MCI:'Trouble cognitif léger.',TBD:'Troubles du comportement liés à une démence.',
 DFT:'Dégénérescence frontotemporale.', DCL:'Selon le contexte, démence à corps de Lewy ou déficit cognitif léger.',
 PA:'Selon le contexte, personne âgée ou pression artérielle.',TA:'Tension artérielle.',PAS:'Pression artérielle systolique.',PAD:'Pression artérielle diastolique.',
 IC:'Insuffisance cardiaque.',FE:'Fraction d’éjection.',FEVG:'Fraction d’éjection du ventricule gauche.',FA:'Fibrillation atriale.',FC:'Fréquence cardiaque.',FR:'Fréquence respiratoire.',
 OMI:'Œdèmes des membres inférieurs.',TJ:'Turgescence jugulaire.',NYHA:'Classification du retentissement fonctionnel de l’insuffisance cardiaque.',
 IRC:'Insuffisance rénale chronique.',IRA:'Insuffisance rénale aiguë ou respiratoire aiguë selon le contexte.',ACR:'Arrêt cardiorespiratoire, ou rapport albumine/créatinine selon le contexte.',
 PSE:'Pousse-seringue électrique. Distinguer la concentration de la solution du débit en mL/h.', PEC:'Prise en charge.',RCP:'Résumé des caractéristiques du produit pour un médicament. Peut aussi désigner une réunion de concertation pluridisciplinaire ou une réanimation cardiopulmonaire.',
 DCI:'Dénomination commune internationale, nom de la substance active.',AMM:'Autorisation de mise sur le marché.',
 BZD:'Benzodiazépines.',AOD:'Anticoagulant oral direct.',AVK:'Antivitamine K, une famille d’anticoagulants.',INR:'Rapport international normalisé. Il permet notamment le suivi des antivitamines K.',
 QTc:'Intervalle QT de l’électrocardiogramme corrigé pour la fréquence cardiaque.',QT:'Intervalle de l’électrocardiogramme lié à l’activité électrique des ventricules.',
 CPK:'Créatine kinase. Enzyme libérée notamment en cas de lésion musculaire.',CK:'Créatine kinase, aussi appelée CPK.',Hb:'Hémoglobine.',HbA1c:'Hémoglobine glyquée, reflet de la glycémie des derniers mois.',
 Na:'Sodium.',K:'Potassium dans un ionogramme. Dans « vitamine K », le K désigne la vitamine.',Mg:'Magnésium.',
 IMC:'Indice de masse corporelle. Poids en kg divisé par la taille en mètres au carré.',CNO:'Complément nutritionnel oral.',IDDSI:'Classification internationale des textures des boissons et aliments pour les troubles de déglutition.',
 IDE:'Infirmière ou infirmier diplômé d’État.',ALD:'Affection de longue durée.',EGM:'Évaluation gériatrique multidimensionnelle.',EGS:'Évaluation gériatrique standardisée.',EVC:'Épreuves de vérification des connaissances.',HAS:'Haute Autorité de santé.',CNEG:'Collège national des enseignants de gériatrie.',
 GIR:'Groupe iso-ressources. Niveau de perte d’autonomie déterminé avec la grille AGGIR.',AGGIR:'Autonomie gérontologie groupes iso-ressources.',ASH:'Aide sociale à l’hébergement, ou agent des services hospitaliers selon le contexte.',MDPH:'Maison départementale des personnes handicapées.',
 SMR:'Soins médicaux et de réadaptation.',LISP:'Lits identifiés de soins palliatifs.',SPCMD:'Sédation profonde et continue maintenue jusqu’au décès.',
 IV:'Voie intraveineuse.',SIADH:'Syndrome de sécrétion inappropriée d’hormone antidiurétique.',IDM:'Infarctus du myocarde.',VPPB:'Vertige positionnel paroxystique bénin.',DMO:'Densité minérale osseuse.',
 TUG:'Timed Up and Go. Chronométrer le lever, la marche, le demi-tour, le retour et la position assise.',EWGSOP2:'Groupe européen de travail sur la sarcopénie, deuxième consensus.',
 ISRS:'Inhibiteur sélectif de la recapture de la sérotonine. Antidépresseur qui augmente la disponibilité de sérotonine.',
 IRSN:'Inhibiteur de la recapture de la sérotonine et de la noradrénaline.',EN:'Échelle numérique de douleur.',ACB:'Échelle de charge anticholinergique des médicaments.',STOPP:'Outil pour repérer les prescriptions potentiellement inappropriées.',START:'Outil pour repérer les traitements potentiellement indiqués mais absents.',
 EVCF:'Ancienne appellation des épreuves de connaissances fondamentales.',EVCP:'Ancienne appellation des épreuves de connaissances pratiques.',QRM:'Question à réponses multiples.',QRU:'Question à réponse unique.'
 });
 const terms=Object.keys(words).filter(k=>k.length>1&&/^[\p{L}\d]+$/u.test(k)).sort((a,b)=>b.length-a.length);
 const pattern=new RegExp('(^|[^\\p{L}\\d])('+terms.join('|')+')(?=$|[^\\p{L}\\d])','gu');
 function gloss(t){return esc(t).replace(pattern,(_,left,key)=>left+`<button type="button" class="pw" data-word="${key}" aria-label="Définir ${key}">${key}</button>`)}
 const guide=[
 ['Qu’est-ce qui a changé ?','État antérieur|Rupture récente|Cause à chercher','Une perte fonctionnelle récente mérite un bilan, même à un âge avancé.','frail'],
 ['Pourquoi maintenant ?','Réserves|Maladies chroniques|Événement aigu','Identifier ce qui a fait basculer le patient et ce qui peut être corrigé.','fluid'],
 ['Que faisait la personne seule ?','Avant|Aujourd’hui|Aide nécessaire','Comparer les actes de base et les tâches plus complexes.','home'],
 ['Qui décide ?','Volonté|Discernement|Accompagnement','Chercher en premier la parole de la personne.','will'],
 ['Voit-elle et entend-elle bien ?','Lunettes|Audition|Retentissement','Vérifier les aides sensorielles avant un test cognitif.','memory'],
 ['Après un traumatisme minime','Douleur|Imagerie|Prévention','Un premier cliché normal ne suffit pas toujours à écarter une fracture de hanche.','fracture'],
 ['Devant un genou douloureux','Horaire|Chaleur|Appui','Une articulation brutalement chaude et gonflée demande une évaluation urgente.','knee'],
 ['Comment évaluer la douleur ?','Écouter|Mesurer|Réévaluer','Si la personne ne peut pas répondre, observer son comportement avec une échelle adaptée.','comfort'],
 ['Depuis quand les difficultés existent-elles ?','Chronologie|Proche|Autonomie','Un score de mémoire isolé ne suffit pas. Documenter les changements au quotidien.','memory'],
 ['Quand l’humeur change','Durée|Retentissement|Sécurité','Questionner directement les idées suicidaires et le degré d’urgence.','mood'],
 ['Est-ce nouveau ou fluctuant ?','Attention|Vigilance|Facteur aigu','Un patient anormalement calme peut être confus. Demander son état habituel à un proche.','mixed'],
 ['Devant une personne au sol','Gravité|Lésions|Circonstances','Chercher choc crânien, anticoagulants, douleur et durée au sol avant un test de marche.','floor'],
 ['Que montre la peau ?','Décharge|Profondeur|Exsudat','La suppression de l’appui est essentielle, quel que soit le pansement retenu.','dressing'],
 ['Deux critères pour poser le diagnostic','Signe physique|Cause|Sévérité','À partir de 70 ans, associer un critère phénotypique et un critère étiologique. L’albumine intervient ensuite pour la gravité.','weight'],
 ['Comment expliquer une fuite récente ?','Début|Mictions|Résidu','Une fuite peut cacher une rétention. Rechercher un globe, une constipation et un médicament déclenchant.','p1'],
 ['Avant chaque prescription','Indication|Dose adaptée|Surveillance','Vérifier les prises réelles, les interactions et la fonction rénale. Prévoir la réévaluation.','adjust'],
 ['Quel symptôme veut-on soulager ?','Souhaits|Objectif|Suivi','Distinguer le traitement d’un symptôme et une décision de sédation.','pump'],
 ['Comment structurer le dossier ?','Faits|Hypothèses|Plan','Appuyer chaque décision sur une donnée de la vignette.','wardfall'],
 ['Quelle est la décision critique ?','Risque|Priorité|Réévaluation','Identifier ce qui peut changer le pronostic immédiatement.','trauma'],
 ['Avant de cocher','Consigne|Contexte|Exceptions','Vérifier la négation et le nombre de réponses demandées.','mixed']
 ];
 function lens(ch){
  const g=guide[Number(ch.slice(2))-1];if(!g)return '';
  return `<aside class="plens"><strong>${esc(g[0])}</strong><div>${g[1].split('|').map(t=>'<span>'+t+'</span>').join('<i>→</i>')}</div><details><summary>Vérifier mon raisonnement</summary><p>${gloss(g[2])}</p><a href="neurogarde/index.html#play:${g[3]}">Examiner un patient en 3D →</a></details></aside>`
 }
 function show(t,html){
  const d=$('pDialog');d.innerHTML=`<header><strong>${esc(t)}</strong><button type="button" aria-label="Fermer" onclick="this.closest('dialog').close()">×</button></header>${html}`;
  if(!d.open)d.showModal();d.scrollTop=0;return d;
 }
 let disconnect=()=>{};
 function resetReader(){disconnect();disconnect=()=>{}}
 function reader(cc,ch,questions,ref){
  const sheets=[...cc.querySelectorAll('.col-sheet')];if(!sheets.length)return;
  const items=[];
  const meta=document.createElement('details');meta.className='pMeta';meta.innerHTML='<summary>Plan du Collège et objectifs pédagogiques</summary>';
  let body=false;
  for(const sheet of sheets){
   if(!questions)for(const e of [...sheet.children]){
    if(e.classList.contains('col-page'))continue;
    if(e.tagName==='H3'&&/^(I\.\s|Généralités$)/.test(e.textContent.trim()))body=true;
    if(!body)meta.append(e);
    else if(e.tagName==='H3'){items.push(e);if(/^([IVX]+\.|Points clés)/i.test(e.textContent))e.classList.add('pMajor')}
   }
   if(!questions&&sheet.children.length<2)sheet.hidden=true;
   if(questions)items.push(sheet);
  }
  if(!items.length){sheets[0].hidden=false;sheets[0].append(meta);meta.open=true;return}
  if(!questions){
   for(const p of cc.querySelectorAll('.col-sheet p')){
    const rank=p.querySelector('.col-rank');if(rank)rank.remove();
    const t=p.textContent.trim();
    p.innerHTML=(rank?rank.outerHTML+' ':'')+(p.classList.contains('col-t')?t.split(' · ').map(x=>'<span>'+gloss(x)+'</span>').join(''):gloss(t));
   }
   // Les retours de page n'interrompent plus les phrases.
   const visible=sheets.filter(e=>!e.hidden);
   for(let j=1;j<visible.length;j++){
    const prev=visible[j-1].lastElementChild,first=visible[j].querySelector('.col-page + p');
    if(first?.matches('.col-p')&&prev?.matches('.col-p')&&/^[a-zàâéèêîôùç]/.test(first.textContent)&&!/[.:!?]$/.test(prev.textContent)){
     prev.append(' ',...first.childNodes);first.remove();
    }
   }
  }
  const main=document.createElement('div');main.className='pStart';
  main.innerHTML=questions?'<p>Travaille dans l’ordre du dossier. Les corrections restent masquées.</p>':lens(ch);
  if(!questions)main.append(meta);
  cc.prepend(main);
  const dock=document.createElement('nav');dock.className='pDock';dock.setAttribute('aria-label','Navigation du cours');
  dock.innerHTML=`<button data-dir="-1" aria-label="Partie précédente">‹</button><button id="pIndex">Sommaire</button><button data-dir="1" aria-label="Partie suivante">›</button><button id="pLook" aria-label="Confort de lecture">Aa</button><progress max="${items.length}" value="1"></progress>`;
  cc.append(dock);
  const title=e=>e.querySelector('.col-page b')?.textContent||e.textContent;
  let index=0,request=0;
  const key='cursor.'+ch,prior=Number(get(key))||0;
  function jump(n){
   index=Math.max(0,Math.min(n,items.length-1));items[index].scrollIntoView({block:'start',behavior:'instant'});refresh();
  }
  if(items[prior]&&prior>0){
   const b=document.createElement('button');b.className='pResume';b.textContent='Reprendre · '+title(items[prior]).slice(0,68);b.onclick=()=>jump(prior);main.prepend(b)
  }
  function refresh(){
   request=0;if(!$('vCh').classList.contains('active'))return;
   let current=0;while(items[current+1]?.getBoundingClientRect().top<=156)current++;
   index=current;dock.querySelector('progress').value=index+1;$('pIndex').textContent=(questions?'Question ':'Plan ')+(index+1)+' / '+items.length;
   dock.firstElementChild.disabled=index===0&&scrollY<100;dock.children[2].disabled=index===items.length-1;
   if(items[0].getBoundingClientRect().top<=156)save(key,index)
  }
  function tick(){if(!request)request=requestAnimationFrame(refresh)}
  dock.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.dir){if(b.dataset.dir==='-1'&&!index)window.scrollTo(0,0);else jump(index+Number(b.dataset.dir))}
   if(b.id==='pIndex'){
    const d=show(questions?'Questions':'Sommaire',`<input type="search" aria-label="Rechercher une partie" placeholder="Rechercher dans les titres"><div class="pList">${items.map((e,j)=>`<button type="button" data-go="${j}" aria-current="${j===index}"><span>${j+1}</span>${esc(title(e))}</button>`).join('')}</div>`);
    d.querySelector('input').oninput=e=>d.querySelectorAll('[data-go]').forEach(x=>x.hidden=!normal(x.textContent).includes(normal(e.target.value)));
    d.querySelector('.pList').onclick=e=>{const b=e.target.closest('button');if(b){d.close();jump(+b.dataset.go)}};
   }
   if(b.id==='pLook'){
    const d=show('Confort de lecture',`<p>Corps du texte</p><div class="pSet"><button data-size="-1">A−</button><button data-size="1">A+</button><button data-paper>Fond crème</button></div><p>Les sigles soulignés ouvrent leur définition. Le classement du livre et les objectifs restent accessibles en début de cours.</p><div class="pSet"><button data-pages>${questions?'Sélecteur de questions':'Repères de pages'}</button><button data-night>Clair / sombre</button></div>`);
    d.querySelectorAll('[data-size]').forEach(x=>x.onclick=()=>{adjustReaderText(+x.dataset.size);d.close()});
    d.querySelector('[data-paper]').onclick=()=>{save('cream',cc.classList.toggle('pCream')?'1':'0');d.close()};
    d.querySelector('[data-pages]').onclick=()=>{cc.classList.toggle('pPages');d.close();if(cc.classList.contains('pPages'))cc.querySelector('.col-guide').scrollIntoView({block:'start'})};
    d.querySelector('[data-night]').onclick=()=>{d.close();document.querySelector('[aria-label="Thème"]')?.click()}
   }
  };
  cc.classList.toggle('pCream',get('cream')==='1');cc.classList.remove('pPages');
  window.addEventListener('scroll',tick,{passive:true});tick();
  disconnect=()=>{window.removeEventListener('scroll',tick);cancelAnimationFrame(request);dock.remove()};
 }
 function mount(){
  if($('pDialog'))return;
  const d=document.createElement('dialog');d.id='pDialog';document.body.append(d);
  document.addEventListener('click',e=>{const b=e.target.closest('[data-word]');if(!b)return;e.preventDefault();e.stopPropagation();const k=b.dataset.word;show(k,'<p>'+esc(words[k])+'</p>')},true);
  if($('nbTools'))$('nbTools').textContent=typeof CALCULATEURS!=='undefined'?CALCULATEURS.length:'';
  const nav=$('bnav'),copy=(dest,source,label,fn)=>{
   const b=nav.children[dest];b.setAttribute('onclick',fn);b.dataset.v=source;b.querySelector('span').textContent=label;
   const svg=document.querySelector(source==='game'?'.ng-link svg':'[data-workspace-view="'+source+'"] svg');
   if(svg)b.querySelector('svg').replaceWith(svg.cloneNode(true))
  };
  copy(1,'library','Manuel','WorkspaceUI.openLibrary()');copy(2,'game','Cas 3D',"location.href='neurogarde/index.html'");copy(3,'quiz','Examen',"sw('quiz')");
  const bar=$('workspaceSidebar');const close=document.createElement('button');close.className='pDismiss';close.textContent='Fermer ×';close.onclick=()=>WorkspaceUI.toggleMenu(false);bar.prepend(close);
  if(!bar.querySelector('[data-workspace-view="feed"]')){
   const b=document.createElement('button');b.dataset.workspaceView='feed';b.textContent='Révision express';b.onclick=()=>sw('feed');bar.querySelector('.ng-link').after(b)
  }
  const hero=$('ng-title');if(hero)hero.innerHTML='Ta garde <span>du jour</span>';
 }
 return {mount,reader,resetReader,gloss,lens,words};
})();

// Corrections localisées avant construction de la recherche et des fiches.
// Les fac-similés et la transcription du Collège conservent leur millésime.
(()=>{
 if(typeof MEGA_CASES!=='undefined')MEGA_CASES.length=0;
 const edit=(n,sec,point,text)=>{const a=SYNTHESIS_EXPANDED.find(c=>c.id==='syn-'+n)?.sections[sec]?.points;if(a&&point<a.length)a[point]=text};
 const rows=[
 [1,1,3,'Sarcopénie · une force basse la rend probable. Une masse musculaire basse la confirme. Une mauvaise performance physique indique une forme sévère.'],
 [1,4,0,'Associer activité adaptée, renforcement, apports nutritionnels et prise en charge des maladies.'],
 [2,1,4,'🎯 EVC : Devant une confusion, rechercher une infection en fonction de l’examen. Une bactériurie isolée ne démontre pas une infection urinaire.'],
 [2,3,2,'Isolement · demander qui vient, qui appelle, qui aide pour les courses et qui peut intervenir en urgence. La GDS explore ici la dépression.'],
 [3,0,0,'Katz · se laver, s’habiller, utiliser les toilettes, se transférer, assurer sa continence et manger. Préciser le niveau d’aide pour chaque activité.'],
 [3,3,1,'La personne de confiance accompagne et témoigne de la volonté de la personne si celle-ci ne peut plus l’exprimer.'],
 [4,1,3,'Directives anticipées · rechercher les volontés écrites et les appliquer dans le cadre prévu par la loi.'],
 [4,3,2,'Suspicion de maltraitance · évaluer le danger, assurer la sécurité, documenter les faits et organiser la protection selon la situation et le cadre légal.'],
 [6,3,0,'Filière orthogériatrique · évaluation précoce et intervention dès que l’état médical le permet.'],
 [7,3,2,'Rééducation postopératoire et prévention du déconditionnement.'],
 [8,0,0,'Si la personne peut s’exprimer, lui demander d’évaluer sa douleur, par exemple de 0 à 10.'],
 [8,1,0,'Paracétamol · vérifier poids, fonction hépatique, nutrition et prises cumulées avant de retenir la dose maximale adaptée.'],
 [8,1,2,'Tramadol · avant toute prescription, évaluer rein, risque de confusion, chutes, convulsions et interactions avec les antidépresseurs.'],
 [9,0,0,'Un test cognitif aide au repérage. Interpréter le résultat selon le niveau scolaire, la langue, les déficits sensoriels et les capacités antérieures.'],
 [9,0,2,'Bilan orienté · histoire avec un proche, autonomie, examen, revue des médicaments dont les anticholinergiques, bilan biologique adapté et imagerie selon le contexte.'],
 [9,1,4,'💎 Perle : Maladie à corps de Lewy · hypersensibilité possible aux neuroleptiques. Éviter les prescriptions réflexes, vérifier les contre-indications et demander un avis spécialisé.'],
 [9,2,1,'Former les aidants à la communication et à la gestion des troubles du comportement. Sécuriser le domicile.'],
 [9,2,2,'Agitation nouvelle · chercher douleur, infection, rétention, constipation ou médicament avant un traitement sédatif.'],
 [9,2,3,'Conduite automobile · évaluer les risques, informer le patient et l’orienter vers un médecin agréé si nécessaire.'],
 [9,3,0,'Fixer des objectifs concrets avec la personne et ses proches. Organiser l’accompagnement, la stimulation adaptée et la réévaluation.'],
 [9,3,4,'🎯 EVC : Rechercher aussi une dépression, un déficit sensoriel et une cause aiguë en cas de changement récent.'],
 [10,0,4,'🎯 EVC : Le dépistage de la dépression ne remplace ni l’entretien clinique ni une évaluation du risque suicidaire.'],
 [10,1,4,'💎 Perle : Dépression et trouble cognitif peuvent coexister. Évaluer les deux et réévaluer après prise en charge.'],
 [10,2,0,'Si un antidépresseur est indiqué, choisir selon le terrain et les interactions. Vérifier la dose de départ de la molécule et surveiller notamment le sodium.'],
 [10,2,3,'Planifier la durée de consolidation après rémission selon les antécédents et le risque de rechute. Prévoir un arrêt progressif.'],
 [11,0,2,'Forme hypoactive · une personne calme, ralentie ou somnolente peut aussi être confuse.'],
 [11,0,4,'🎯 EVC : Rechercher la confusion en priorité. Évaluer la cognition de fond lorsque l’état clinique le permet.'],
 [11,1,0,'Causes fréquentes · médicaments, infection, déshydratation, rétention d’urine et fécalome.'],
 [11,1,4,'💎 Perle : Constantes, glycémie, examen, traitements et bilan orienté. Ne pas attribuer une confusion à la seule présence de bactéries dans les urines.'],
 [11,2,2,'Si danger immédiat persistant malgré les mesures adaptées, réévaluation médicale urgente. Avant tout sédatif, vérifier indication, contre-indications, interactions et surveillance.'],
 [12,0,3,'Bilan guidé par la clinique · glycémie, ions et fonction rénale selon le terrain, ECG si malaise, imagerie selon les lésions. Après station prolongée au sol, rechercher une atteinte musculaire.'],
 [12,1,3,'Reconstituer les prises réelles, les changements de dose et l’horaire de la chute.'],
 [12,2,4,'🎯 EVC : Prioriser le risque immédiat puis proposer des mesures de prévention liées aux causes réellement retrouvées.'],
 [13,1,0,'Pression prolongée et cisaillement peuvent léser les tissus sur une zone d’appui.'],
 [13,3,0,'Décharge et soins locaux adaptés au lit de la plaie, à la profondeur, à l’exsudat et à la peau autour. Rechercher une infection et une ischémie.'],
 [14,0,0,'À partir de 70 ans · le MNA aide à repérer le risque. Le diagnostic HAS 2021 associe au moins un critère phénotypique et un critère étiologique.'],
 [14,0,1,'Critère phénotypique · perte ≥ 5 % en un mois, ≥ 10 % en six mois ou ≥ 10 % par rapport au poids habituel avant la maladie, ou IMC < 22 kg/m², ou sarcopénie confirmée.'],
 [14,0,2,'Critère étiologique · apports diminués d’au moins la moitié pendant plus d’une semaine ou diminués pendant plus de deux semaines, absorption réduite, maladie aiguë, chronique évolutive ou maligne évolutive.'],
 [14,0,3,'Après diagnostic, un critère suffit pour la forme sévère · IMC < 20, albumine ≤ 30 g/L, perte ≥ 10 % en un mois ou ≥ 15 % en six mois ou par rapport au poids habituel avant la maladie.'],
 [14,0,4,'🎯 EVC : Distinguer dépistage, diagnostic et gravité. Un indice de masse corporelle élevé ne protège pas de la dénutrition.'],
 [15,3,0,'Protections adaptées, aide aux toilettes et prévention des lésions cutanées.'],
 [16,0,1,'Adaptation rénale · vérifier le paramètre et la formule prévus par le résumé des caractéristiques du produit, puis la stabilité de la fonction rénale.'],
 [16,3,2,'Anticoagulants · risque hémorragique. Insuline et certains antidiabétiques · risque d’hypoglycémie.'],
 [16,3,3,'Digoxine · vérifier indication, fonction rénale, potassium et interactions. Metformine · suspendre lors d’une déshydratation et réévaluer avant reprise.'],
 [18,0,4,'🎯 EVC : Hiérarchiser les mesures immédiates, le traitement de la cause et le suivi.'],
 [19,2,0,'Reprendre chaque dossier du Collège en justifiant les options retenues et celles écartées.'],
 [20,0,0,'Vérifier le programme correspondant à sa voie et s’entraîner sur les sujets disponibles.'],
 [20,1,3,'Associer chaque thème à une décision, un risque et un contrôle.'],
 [20,1,4,'🎯 EVC : Répondre à la consigne clinique avec les éléments du cas.'],
 [20,3,0,'Reprendre les erreurs du mode examen puis revoir le chapitre concerné.']
 ];
 rows.forEach(a=>edit(...a));
 for(const entry of ABBREVIATIONS){if(entry.abbr==='SA')continue;if(window.Pocket.words[entry.abbr])entry.fr=window.Pocket.words[entry.abbr]}
 delete window.Pocket.words.SA;
})();
