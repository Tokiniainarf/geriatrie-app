/* Cours, rappels et glossaire. Progression conservée localement, par chapitre. */
window.Pocket=(()=>{
 const $=id=>document.getElementById(id);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const get=k=>{try{return localStorage.getItem('gPocket.'+k)}catch{return null}};
 const save=(k,v)=>{try{localStorage.setItem('gPocket.'+k,v)}catch{}};
 const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const words=Object.assign(Object.fromEntries(ABBREVIATIONS.filter(x=>x.complet&&x.abbr!=='SA').map(x=>[x.abbr,x.complet])),{
 ICOPE:'Integrated Care for Older People. Programme de l’OMS pour les soins intégrés aux personnes âgées.',
 DXA:'Absorptiométrie biphotonique à rayons X, utilisée pour mesurer la densité minérale osseuse.',
 KDIGO:'Kidney Disease Improving Global Outcomes. Organisation internationale de recommandations en néphrologie.',
 OCT:'Tomographie en cohérence optique. Examen d’imagerie de la rétine.',ORL:'Oto-rhino-laryngologie. Spécialité des oreilles, du nez et de la gorge.',
 VEGF:'Vascular Endothelial Growth Factor. Facteur de croissance de l’endothélium vasculaire.',
 '25-OH':'25-hydroxyvitamine D, aussi appelée calcidiol.',PTH:'Parathormone.',COFER:'Collège français des enseignants en rhumatologie.',
 PPC:'En rhumatologie, pyrophosphate de calcium. En pneumologie, pression positive continue.',
 DOLOPLUS:'Échelle comportementale d’évaluation de la douleur chez la personne âgée.',DN4:'Douleur neuropathique en quatre questions.',
 B12:'Vitamine B12 ou cobalamine.',B1:'Vitamine B1 ou thiamine.',EEG:'Électroencéphalogramme.',
 'DSM-5':'Manuel diagnostique et statistique des troubles mentaux, 5ᵉ édition.',J7:'Septième jour.',
 DIAPPERS:'Moyen mnémotechnique pour rechercher les causes réversibles d’incontinence urinaire.',
 ADL:'Activities of Daily Living. Activités de base de la vie quotidienne. Préciser ce que la personne fait seule, avec aide ou plus du tout.',
 IADL:'Instrumental Activities of Daily Living. Activités instrumentales de la vie quotidienne, par exemple gérer ses médicaments et ses finances.',
 CAM:'Confusion Assessment Method. Repérage de la confusion aiguë en recherchant un début aigu et fluctuant, une inattention et une pensée désorganisée ou une vigilance modifiée.',
 GDS:'Geriatric Depression Scale. En gériatrie, échelle de dépistage de la dépression. À interpréter selon la version et le contexte.',
 MNA:'Mini Nutritional Assessment. Outil de repérage nutritionnel. Vérifier la version avant de lire les seuils.',
 SC:'Dans le cours sur la confusion, syndrome confusionnel. Pour une voie d’administration, sous-cutanée.',
 MMSE:'Mini-Mental State Examination. Test cognitif sur 30 points. Son résultat seul ne pose pas un diagnostic.',
 MoCA:'Montreal Cognitive Assessment. Test bref de repérage des troubles cognitifs.',
 TNC:'Trouble neurocognitif. Préciser son évolution et ses conséquences sur l’autonomie.',
 DLB:'Dementia with Lewy bodies. Démence à corps de Lewy.',MCI:'Mild Cognitive Impairment. Terme anglais qui désigne un trouble cognitif léger. Dans le chapitre 9, le Collège emploie la formulation « trouble neurocognitif léger ».',
 TNCL:'Trouble neurocognitif léger.',TNCM:'Trouble neurocognitif majeur.',NPI:'Neuropsychiatric Inventory. Inventaire des symptômes psychologiques et comportementaux.',
 ALGOPLUS:'Échelle d’hétéroévaluation de la douleur aiguë chez la personne âgée ayant des difficultés à communiquer.',
 APA:'Allocation personnalisée d’autonomie. En rééducation, APA peut également désigner l’activité physique adaptée.',
 ECPA:'Échelle comportementale pour personnes âgées. Évaluation de la douleur pendant et en dehors des soins.',MMS:'Mini-Mental State. Aussi appelé MMSE, test de repérage cognitif.',
 BREF:'Batterie rapide d’efficience frontale.',TSH:'Thyréostimuline. Hormone qui stimule la thyroïde.',FLAIR:'Fluid-attenuated inversion recovery. Séquence d’imagerie par résonance magnétique.',
 SSR:'Soins de suite et de réadaptation. Ancienne dénomination des soins médicaux et de réadaptation.',EHPAD:'Établissement d’hébergement pour personnes âgées dépendantes.',
 ESA:'Équipe spécialisée Alzheimer.',DAC:'Dispositif d’appui à la coordination.',CLIC:'Centre local d’information et de coordination.',AVD:'Activités de la vie quotidienne.',
 DEXA:'Dual-energy X-ray absorptiometry. Absorptiométrie biphotonique à rayons X, aussi appelée DXA.',FRAX:'Fracture Risk Assessment Tool. Estimation du risque de fracture à dix ans.',PEG:'Gastrostomie percutanée endoscopique selon le contexte. Peut aussi désigner le polyéthylène glycol.',TVT:'Tension-free vaginal tape. Bandelette sous-urétrale.',CI:'Contre-indication.',AINS:'Anti-inflammatoire non stéroïdien.',IEC:'Inhibiteur de l’enzyme de conversion.',ARA2:'Antagoniste des récepteurs de l’angiotensine II.',OAP:'Œdème aigu du poumon.',LP:'Libération prolongée pour une forme médicamenteuse.',
 RGO:'Reflux gastro-œsophagien.',IPP:'Inhibiteur de la pompe à protons.',SGLT2:'Cotransporteur sodium-glucose de type 2.',PO:'Par voie orale.',IM:'Voie intramusculaire.',IO:'Voie intraosseuse.',ALAT:'Alanine aminotransférase.',ASAT:'Aspartate aminotransférase.',TBD:'Troubles du comportement liés à une démence.',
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
 IRSN:'Inhibiteur de la recapture de la sérotonine et de la noradrénaline.',EN:'Échelle numérique de douleur.',ACB:'Anticholinergic Cognitive Burden. Échelle de charge anticholinergique des médicaments.',STOPP:'Outil pour repérer les prescriptions potentiellement inappropriées.',START:'Outil pour repérer les traitements potentiellement indiqués mais absents.',
 EVCF:'Ancienne appellation des épreuves de connaissances fondamentales.',EVCP:'Ancienne appellation des épreuves de connaissances pratiques.',QRM:'Question à réponses multiples.',QRU:'Question à réponse unique.'
 });
 const terms=Object.keys(words).filter(k=>k.length>1&&/^[\p{L}\d]+(?:-[\p{L}\d]+)*$/u.test(k)).sort((a,b)=>b.length-a.length);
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
 function show(t,html){
  const d=$('pDialog');d.innerHTML=`<header><strong>${esc(t)}</strong><button type="button" aria-label="Fermer" onclick="this.closest('dialog').close()">×</button></header>${html}`;
  if(!d.open)d.showModal();d.scrollTop=0;return d;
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
  copy(1,'library','Manuel','WorkspaceUI.openLibrary()');copy(2,'synth','Fiches',"sw('synth')");copy(3,'quiz','Exercices',"sw('quiz')");
  const bar=$('workspaceSidebar');const close=document.createElement('button');close.className='pDismiss';close.textContent='Fermer ×';close.onclick=()=>WorkspaceUI.toggleMenu(false);bar.prepend(close);

 }
 // Un seul vocabulaire pour le texte, la recherche et le dictionnaire.
 const full={MCI:'Mild Cognitive Impairment',IADL:'Instrumental Activities of Daily Living',ADL:'Activities of Daily Living',DLB:'Dementia with Lewy bodies',GDS:'Geriatric Depression Scale',MNA:'Mini Nutritional Assessment',MMSE:'Mini-Mental State Examination',INR:'International Normalized Ratio'};
 ABBREVIATIONS.splice(0,ABBREVIATIONS.length,...terms.map(abbr=>({abbr,complet:full[abbr]||words[abbr].split('.')[0],fr:words[abbr]})));
 if(typeof MEGA_CASES!=='undefined')MEGA_CASES.length=0;
 return {mount,gloss,words,show,guide,esc,get,save,normal};
})();
