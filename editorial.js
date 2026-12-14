// Réconciliation des anciens lots avant la construction des index et des parcours.
window.EvcReview=(()=>{
 const severe='À partir de 70 ans, une fois la dénutrition diagnostiquée, un seul de ces critères suffit pour la forme sévère. Perte de poids ≥ 10 % en un mois, ≥ 15 % en six mois ou par rapport au poids habituel avant la maladie, indice de masse corporelle < 20 kg/m² ou albumine ≤ 30 g/L. Interpréter avec le contexte inflammatoire.';
 const diagnostic='Dès 70 ans, associer un critère physique (perte ≥ 5 % en un mois, ≥ 10 % en six mois ou par rapport au poids habituel avant la maladie, indice de masse corporelle < 22 ou sarcopénie confirmée) et une cause (apports réduits selon la durée, absorption réduite ou maladie aiguë, chronique évolutive ou maligne évolutive). Le MNA évalue le risque nutritionnel.';
 const confusion='Sécuriser, contrôler vigilance, respiration, saturation, tension et glycémie. Rechercher une douleur, un globe urinaire, un fécalome, une infection, une déshydratation ou un effet médicamenteux. Corriger la cause et rassurer avec les proches et les aides sensorielles. Si danger persistant malgré ces mesures, discuter un traitement bref, après contrôle des contre-indications, avec surveillance et réévaluation.';
 const changes={
  16028:['Une patiente de 76 ans a une prothèse mitrale mécanique. Quelle classe d’anticoagulants est indiquée ?', 'Un antivitamine K (AVK) au long cours, à vie. Vérifier la cible d’INR indiquée pour cette prothèse et les facteurs de risque de la patiente. Un anticoagulant oral direct ne convient pas à une valve mécanique.'],
  16030:['Une patiente de 79 ans devient confuse cinq jours après le début de la sertraline. Quel trouble électrolytique rechercher en urgence ?', 'Contrôler la natrémie. Une hyponatrémie peut survenir sous sertraline, en particulier chez la personne âgée. Évaluer sans délai la gravité, les autres causes possibles et les traitements associés.'],
  9008:['Face à une confusion chez une personne atteinte de maladie à corps de Lewy, pourquoi éviter une prescription réflexe de neuroleptique ?','Une hypersensibilité peut aggraver sévèrement les troubles neurologiques. Rechercher la cause du changement, privilégier les mesures non médicamenteuses et demander un avis spécialisé.'],
  10009:['Des hallucinations apparaissent brutalement chez une personne atteinte de maladie d’Alzheimer. Que rechercher ?','Évaluer la sécurité et rechercher une confusion aiguë, une douleur, un facteur somatique ou un changement médicamenteux. Adapter l’environnement et réévaluer.'],
  10034:['Comment interpréter un résultat bas à un test de repérage cognitif ?','Reprendre le contexte du test, la scolarité, la langue, les difficultés sensorielles et le niveau antérieur. Documenter le retentissement quotidien avant de conclure.'],
  9541:['À partir de 70 ans, quels critères phénotypiques de dénutrition rechercher ?', 'Perte de poids ≥ 5 % en un mois, ≥ 10 % en six mois ou par rapport au poids habituel avant maladie, indice de masse corporelle < 22 kg/m² ou sarcopénie confirmée. Associer un critère étiologique.'],
  14003:['Le Mini Nutritional Assessment en version courte (MNA-SF) suffit-il pour poser le diagnostic de dénutrition ?', 'Il sert au repérage. À partir de 70 ans, confirmer par un critère phénotypique associé à un critère étiologique selon la HAS.'],
  14009:['Quel repère protéique cite la HAS en 2007 pour la personne âgée dénutrie ?', 'La HAS propose 1,2 à 1,5 g de protéines par kilo et par jour. Individualiser selon le contexte clinique et les besoins réels.'],
  4000:['Quels objectifs d’apport la HAS proposait-elle en 2007 pour une personne âgée dénutrie ?', 'Repères à individualiser selon le contexte clinique. Énergie de 30 à 40 kcal/kg/j et protéines de 1,2 à 1,5 g/kg/j. Vérifier les apports réellement consommés.'],
  9538:['Comment réaliser le Timed Up and Go (TUG) en sécurité ?', 'Si la marche est possible en sécurité, chronométrer le lever de chaise, la marche sur 3 mètres, le demi-tour, le retour et la position assise. Observer aussi la stabilité.'],
  11004:['Quel repère retient la HAS en 2024 pour le Timed Up and Go ?', 'Plus de 15 secondes signalent un trouble de la marche ou de l’équilibre. Intégrer le résultat à l’évaluation multifactorielle des chutes.'],
  3568:['Un TUG à 13 secondes exclut-il le risque de chute ?', 'Non. La HAS (2024) décrit une zone limite entre 12 et 15 secondes. Rechercher notamment les chutes antérieures et le sentiment d’instabilité.'],
  3080:['Dans l’évaluation gériatrique, quels tests simples permettent de repérer un trouble de la marche ou de l’équilibre ?', 'Selon la HAS (2024), un TUG de plus de 15 secondes ou une marche sur 4 mètres en plus de 5 secondes signale un trouble. Compléter par les circonstances des chutes.'],
  11028:['Dans une sarcopénie confirmée, quel rôle joue le TUG selon EWGSOP2 ?', 'La force basse rend la sarcopénie probable. La baisse de masse ou de qualité musculaire la confirme. Une mauvaise performance, par exemple un TUG ≥ 20 secondes, indique alors une forme sévère. Ce seuil est propre à l’évaluation de la performance dans la sarcopénie.'],
  11007:['Que signifie un score de Tinetti de 18 sur 28 ?', 'La grille associe équilibre et marche. Dans la classification retenant un risque élevé sous 19/28, ce résultat alerte. Compléter le bilan selon les circonstances et les facteurs modifiables.'],
  9501:['Dans l’insuffisance cardiaque à fraction d’éjection réduite, quelles familles discuter si elles sont tolérées ?','Traitement du système rénine-angiotensine (sacubitril/valsartan ou alternative adaptée), bêtabloquant indiqué, antagoniste des récepteurs des minéralocorticoïdes et gliflozine. Vérifier la tension, le pouls, le rein, le potassium et les contre-indications.'],
  9502:['Une fraction d’éjection à 38 % correspond à quelle catégorie ?','Fraction d’éjection réduite (≤ 40 %). Relier ce chiffre aux symptômes et à l’examen. Rechercher des signes de congestion.'],
  9503:['Existe-t-il un délai unique entre deux augmentations de traitement cardiaque ?','Non. Identifier la molécule et son indication, vérifier pression au lever, fréquence cardiaque, congestion, fonction rénale et potassium selon le médicament. Utiliser les paliers propres au produit.'],
  9504:['Quels éléments peuvent faire reporter un palier cardiovasculaire ?','Rechercher un malaise, une hypotension symptomatique, une bradycardie, une déshydratation, une aggravation rénale ou une hyperkaliémie. Le choix du traitement à revoir dépend de la cause.'],
  9505:['Une fraction d’éjection à 55 % suffit-elle pour diagnostiquer une insuffisance cardiaque à fraction préservée ?','Non. Il faut un tableau compatible et des arguments objectifs d’anomalie cardiaque ou de pression de remplissage élevée. Échographie et peptides natriurétiques contribuent au bilan.'],
  9506:['Une dyspnée avec prise de poids et chevilles gonflées s’aggrave. Que vérifier immédiatement ?','Rechercher une détresse respiratoire, mesurer saturation, fréquence respiratoire, pression, pouls et vigilance. En cas de gravité, alerter immédiatement. Rechercher une congestion et son déclencheur.'],
  9507:['Quelle estimation de la fonction rénale choisir pour adapter un médicament ?','Utiliser celle du résumé officiel du produit. Certains traitements utilisent la clairance de Cockcroft-Gault, d’autres un débit de filtration glomérulaire. Vérifier unités, poids, stabilité de la créatinine et fonte musculaire.'],
  9509:['Une pression basse impose-t-elle automatiquement une réduction du traitement cardiaque ?','Reprendre la mesure, rechercher symptômes et chute tensionnelle au lever. Revoir hydratation, signes de congestion et autres traitements. Adapter à la tolérance et au médicament concerné.'],
  9511:['Que prévoir lors d’une modification d’un traitement agissant sur le système rénine-angiotensine ?','Contrôler tension, fonction rénale et potassium avant et après le changement. Fixer la date du contrôle selon la molécule et le risque individuel.'],
  3081:['Comment établir le diagnostic de dénutrition après 70 ans ?',diagnostic],
  3672:['Quel rôle joue l’albumine dans la dénutrition ?','Elle ne suffit pas au diagnostic. Une valeur ≤ 30 g/L est un critère de sévérité après confirmation du diagnostic chez une personne de 70 ans ou plus. Interpréter avec l’inflammation.'],
  3522:['Quel est le premier traitement devant une confusion aiguë agitée ?',confusion],
  9006:['Une personne change brutalement de comportement et se met en danger. Quelles priorités ?',confusion],
  9007:['Pourquoi éviter les benzodiazépines devant une confusion et quelles exceptions rechercher ?','Elles peuvent aggraver la confusion et entraîner une chute. Rechercher un sevrage alcoolique ou en benzodiazépines, qui nécessite une prise en charge spécifique.'],
  3865:['Comment modifier un psychotrope en gériatrie ?','Vérifier l’indication et la forme, puis le départ, les paliers et la limite propres au produit. Prévoir une date de contrôle et des critères d’arrêt. Éviter les arrêts brutaux en cas de risque de sevrage.']
 };
 changes[10025]=['Que signifie MCI dans un article sur la mémoire et que vérifier au quotidien ?','Mild Cognitive Impairment signifie trouble cognitif léger. Dans le vocabulaire du manuel, un trouble neurocognitif léger permet encore de réaliser seul les activités habituelles, parfois avec des stratégies de compensation. Demander qui prépare les médicaments et gère les comptes, puis comparer à l’état antérieur.'];
 for(const id of [3671,9542,14002])changes[id]=['Quels critères classent une dénutrition comme sévère à partir de 70 ans ?',severe];
 // Écarter les anciennes doses isolées de leur contexte plutôt que les mélanger aux fiches par indication.
 const isolatedDose=s=>/\d\s*(?:[µm]g|UI)\b(?!\s*\/\s*(?:L|dL))/i.test(s);
 const decks=[FLASHCARDS,FLASHCARDS_A,FLASHCARDS_B,FLASHCARDS_C,FLASHCARDS_MEMOS,FLASHCARDS_EXPANDED,MEGA_FLASHCARDS,EVC_FLASHCARDS,MEGA_FLASHCARDS_2,MEGA_FLASHCARDS_3,MEGA_FLASHCARDS_4,MEGA_FLASHCARDS_5,MEGA_FLASHCARDS_6,MEGA_FLASHCARDS_7,MEGA_FLASHCARDS_8,MEGA_FLASHCARDS_9,MEGA_FLASHCARDS_10];
 for(const deck of decks)for(let i=deck.length-1;i>=0;i--){
  const c=deck[i],id=Number(c.id);
  if(id>=9001&&id<=9040)c.chapter='ch11';
  if(id>=11001&&id<=11040)c.chapter='ch12';
  if(id>=10001&&id<=10040&&![10010,10011,10019,10020,10021,10022,10031].includes(id))c.chapter='ch9';
  if(changes[id]){[c.question,c.answer]=changes[id];c.tags=['Révision',c.chapter];continue}
  if(id!==3895&&isolatedDose(c.answer||c.a))deck.splice(i,1);
 }
 const chapters={'cas-1':9,'cas-2':14,'evc23-6':2,'evc23-7':15,'evc23-8':8,'evc23-9':12,'evc19-3':11,'evc17-5':2,'evc10-2':12,'evc10-3':14,'evc10-4':16,'evc10-5':16,'evc11-1':9,'evc11-5':11,'evc12-1':16,'evc12-2':2,'evc12-3':2,'evc12-4':15,'evc13-1':16,'evc13-2':10,'evc13-3':3,'evc13-4':13,'evc14-3':12,'evc14-4':14};
 const archives=[ANNALES,ANNALES_EXPANDED,ANNALES_V2,CAS_INTERACTIFS,SITUATIONS_EVC,CAS_EVC_2024,CAS_EVC_2023,CAS_EVC_2020_2022,CAS_EVC_2018_2019,CAS_EVC_2015_2017,CAS_EVC_2010_2014];
 for(const a of archives.flat()){
  if(chapters[a.id])a.chapter='ch'+chapters[a.id];
  if(a.official||!a.questions?.length)continue;
  for(const [i,q] of a.questions.entries()){
   if(String(a.id)==='3'){
    if(i===0)q.a='17/30 se situe dans la zone de risque nutritionnel (17 à 23,5). Le score seul ne pose pas le diagnostic. Confirmer avec les critères de la Haute Autorité de santé.';
    if(i===1)q.a='Son indice de masse corporelle à 19 est bas. Quantifier la baisse des apports et sa durée, le poids de départ et les maladies évolutives. Si une cause est confirmée, cet indice inférieur à 20 constitue déjà un critère de sévérité.';
   }
   if(a.id==='evc-3'&&!i)q.a='Dénutrition sévère très probable. L’indice de masse corporelle à 17 est un critère physique. Documenter la réduction des apports (durée et quantité) ou une autre cause avant de confirmer. L’indice inférieur à 20 et l’albumine à 22 g/L sont alors deux critères de sévérité.';
   if(String(a.id)==='9'&&!i)q.a='Un score de Waterlow de 22 correspond à un risque très élevé. Examiner les appuis, décharger le sacrum et les talons, évaluer mobilité, humidité et nutrition. Le stade de la lésion se détermine à l’examen de la peau.';
   if(['2','av2-2','cas-1','evc-6','evc24-4','evc23-2','evc19-3','evc15-3'].includes(String(a.id))&&/halopéridol/i.test(q.a)&&!/ne devez|éviter|contre.indication/i.test(q.q))q.a=(['av2-2','evc-6','evc24-4'].includes(a.id)?'Après chirurgie, évaluer douleur et antalgiques, saignement, manque d’oxygène et rétention urinaire. ':'')+confusion;
   if(a.id==='evc11-5'&&/DEMAND/.test(q.a))q.a='Comparer au comportement habituel, rechercher douleur, globe, constipation, trouble du sommeil et effets indésirables. Revoir avec le prescripteur le bénéfice de l’halopéridol, les risques et les possibilités de retrait, en adaptant les soins du soir.';
   if(a.id==='evc-5'&&/halopéridol/i.test(q.a))q.a='Évaluer douleur, dyspnée et confusion. Rechercher les causes accessibles à un traitement compatible avec les souhaits de la patiente. Assurer confort, soins de bouche, soutien des proches et recours à l’équipe palliative.';
   if(a.id==='evc19-2'&&/halopéridol/i.test(q.a))q.a='Réévaluer la dyspnée et les traitements essayés, adapter la position et les soins de confort. Vérifier les volontés de la patiente, appeler l’équipe palliative, discuter la réfractarité et le cadre de décision avant toute sédation.';
  }
  a.questions=a.questions.filter(q=>!isolatedDose(q.a||q.answer));
 }
 const frag=SYNTHESIS.find(s=>s.id==='fragilite')?.sections.find(s=>s.title.includes('sarcopénie'));
 if(frag)frag.content='<p>Une force basse rend la sarcopénie probable. La mesure de la masse ou de la qualité musculaire permet de la confirmer. Une performance physique basse en marque la gravité.</p><ol><li>Mesurer la force de préhension ou le temps de cinq levers de chaise si le patient peut les faire en sécurité.</li><li>Si la force est basse, compléter par une mesure musculaire adaptée.</li><li>Évaluer la vitesse de marche et organiser renforcement et prise en charge nutritionnelle.</li></ol>';
 const acute={
  sepsis:['Sepsis suspecté','www.has-sante.fr/upload/docs/application/pdf/2025-02/reco_sepsis.pdf','sepsis',
   ['Alerter immédiatement devant une défaillance d’organe suspectée. Évaluer respiration, perfusion, conscience et diurèse.','Mesurer le lactate, chercher le foyer et prélever les hémocultures sans retarder le traitement.','Antibiothérapie probabiliste urgente adaptée au foyer, au risque de résistance, aux allergies et au rein. Traiter le foyer.','Si hypoperfusion, remplissage par cristalloïdes sous réévaluation rapprochée. Appeler la réanimation si persistance ou aggravation.'],'Une absence de fièvre ne suffit pas à exclure un sepsis.'],
  avc:['Déficit neurologique brutal','www.has-sante.fr/upload/docs/application/pdf/2025-10/dir2/avc_-_guide_du_parcours_de_sante.pdf','stroke',
   ['Alerter le 15 ou la filière neurovasculaire immédiatement. Noter la dernière heure connue sans déficit et les anticoagulants.','Mesurer glycémie, saturation, pression et vigilance. Décrire le déficit et son évolution.','Imagerie cérébrale et vasculaire urgente pour déterminer la stratégie de reperfusion avec l’équipe spécialisée.','Rien par la bouche avant évaluation de la déglutition.'],'Un déficit régressif reste une urgence.'],
  oap:['Œdème aigu pulmonaire','www.nice.org.uk/guidance/cg187/resources/acute-heart-failure-diagnosis-andmanagement-pdf-35109817738693#page=11','fluid',
   ['Alerter, installer assis si toléré. Évaluer respiration, tension, saturation, perfusion et conscience.','Oxygène si hypoxémie. Discuter rapidement une ventilation non invasive si détresse et acidose, en l’absence de contre-indication.','Électrocardiogramme, imagerie et biologie ciblée. Chercher infarctus, trouble du rythme, infection ou poussée hypertensive.','Si congestion, diurétique de l’anse intraveineux adapté. Suivre diurèse, tension, poids, créatinine et électrolytes.'],'Pas de morphine systématique. Surveiller la tolérance hémodynamique.'],
  hypona:['Hyponatrémie symptomatique','www.endocrinology.org/media/xhrhxhxm/emergency-management-of-severe-and-moderately-severely-symptomatic-hyponatraemia-in-adult-patients-2022.pdf#page=3','sodium',
   ['Repérer convulsions, baisse de vigilance ou détresse. Alerter en urgence, dater les symptômes et les prélèvements.','Vérifier glycémie, sodium, osmolalité, fonction rénale, médicaments et état d’hydratation. Prélever les urines si possible sans retard thérapeutique.','Si symptômes sévères attribuables à l’hyponatrémie, solution saline hypertonique selon protocole hospitalier en secteur surveillé.','Contrôler fréquemment sodium, diurèse et état neurologique. Anticiper et traiter une surcorrection avec le spécialiste.'],'Tenir compte du risque de démyélinisation, surtout si dénutrition ou hypokaliémie.'],
  hyperk:['Hyperkaliémie','guidelines.ukkidney.org/wp-content/uploads/2026/06/FINAL-VERSION-UKKA-CLINICAL-PRACTICE-GUIDELINE-MANAGEMENT-OF-HYPERKALAEMIA-IN-ADULTS-UPDATED-JULY-2026.pdf#page=64','potassium',
   ['Évaluer la gravité et les médicaments. Tracé cardiaque urgent et monitorage si forme sévère. Vérifier une éventuelle hémolyse.','Si menace électrique, protéger le cœur par calcium intraveineux selon protocole, avec surveillance continue.','Transférer le potassium dans les cellules par insuline et glucose si indiqué. Contrôler étroitement la glycémie.','Organiser l’élimination du potassium. Avis néphrologique urgent si forme sévère ou résistante. Contrôler le rebond.'],'Un électrocardiogramme normal ne permet pas de rassurer à lui seul.'],
  tvp:['Suspicion de thrombose veineuse profonde','www.nice.org.uk/guidance/NG158/chapter/recommendations','pe',
   ['Rechercher d’abord dyspnée, douleur thoracique, syncope, hypoxémie ou instabilité faisant craindre une embolie pulmonaire.','Évaluer la probabilité clinique avec le score de Wells adapté à la thrombose veineuse profonde.','Si probable, échographie de compression rapide. Si peu probable, utiliser les D-dimères selon le parcours diagnostique.','Si retard des examens, discuter une anticoagulation transitoire après vérification du risque hémorragique et rénal.'],'Une jambe gonflée isolée ou des D-dimères positifs ne confirment pas le diagnostic.'],
  idm:['Infarctus suspecté','www.ameli.fr/assure/sante/themes/infarctus-myocarde/reconnaitre-infarctus-agir',null,
   ['Appeler immédiatement le 15 ou la filière urgente. Relever heure de début, constantes, antécédents et traitements.','Électrocardiogramme à 12 dérivations au plus vite, répété si nécessaire. Surveiller le rythme.','Si indication de reperfusion urgente, ne pas attendre la troponine. Sinon, évaluer la cinétique de troponine avec la clinique et les tracés.'],'Une dyspnée ou un malaise sans douleur peut révéler un infarctus.'],
  constipation:['Constipation et fécalome','www.ameli.fr/assure/sante/themes/constipation-adulte/que-faire-quand-consulter','stool',
   ['Préciser dernière selle, gaz, douleurs, vomissements, hydratation et médicaments constipants.','Distension, douleur importante, vomissements et arrêt des gaz font rechercher une occlusion en urgence.','Examiner l’abdomen et rechercher un fécalome par toucher rectal si indiqué et accepté. Adapter l’évacuation au siège et au terrain.','Après exclusion d’un obstacle, revoir traitements, boissons, activité et accès aux toilettes. Suivre les selles et la récidive.'],'Une fausse diarrhée peut masquer un fécalome.']
 };
 for(const p of PROTOCOLES_URGENCE){
  const row=acute[p.id.replace('proto-','')];if(!row)continue;
  const [title,url,game,steps,alert]=row;
  Object.assign(p,{title,sourceUrl:'https://'+url,game,steps,alert,sourceLabel:'Repère pédagogique'});
 }
 async function dossiers(){
  const root=document.getElementById('sujetsContent'),filters=document.getElementById('sujetsFilters');
  if(!root||!filters)return;
  root.innerHTML='<p>Ouverture des dossiers…</p>';
  try{
   const [{all,groups},{topics}]=await Promise.all([import('./neurogarde/src/programme.js'),import('./neurogarde/src/circuit.js')]);
   const rich=window.Pocket.gloss;
   filters.innerHTML='<label>Choisir une situation <select id="studyGroup"><option value="">Tous les thèmes</option>'+['psy',...groups].map(k=>'<option value="'+k+'">'+topics[k][0]+'</option>').join('')+'</select></label>';
   const picker=filters.querySelector('select');
   function turn(c,i,el){
    const s=c.steps[i],last=i===c.steps.length-1,answer=s.opts?.[0]||s.items?.slice(0,s.count).join(' · ')||s.entries?.map(e=>e[1]+' — '+e[2]).join('\n')||(s.kind==='dose'?String(s.value).replace('.',',')+' '+s.unit:'');
    const before=s.context||s.frame?.[3]||'';
    const result=[answer,s.why,s.event].filter(Boolean).map(t=>'<p>'+rich(t)+'</p>').join('');
    el.innerHTML=`<div class="roundFact">${rich(c.brief)}</div><a class="roundPlay" href="./neurogarde/index.html#play:${c.id}">Jouer ce cas en 3D ↗</a>
     <p>Étape ${i+1} sur ${c.steps.length}</p>
     ${i?'<details><summary>Revoir les résultats précédents</summary>'+c.steps.slice(0,i).map(x=>'<p>'+rich(x.entries?.map(e=>e[2]).join(' ')||x.event||x.opts?.[0]||x.why||'')+'</p>').join('')+'</details>':''}
     ${before?'<p>'+rich(before)+'</p>':''}<h3>${rich(s.kind==='pour'?'Comment préparer la prise ?':s.ask)}</h3>
     <details class="roundCheck"><summary>${s.entries?'Découvrir les observations':'Comparer ma réponse'}</summary>${result}
     ${last?'<p><b>Piège à retenir</b><br>'+rich(c.trap)+'</p>':''}
     <button class="roundPlay" data-next>${last?'Recommencer':'Étape suivante →'}</button></details>
     ${i?'<button class="roundBack" data-prev>← Étape précédente</button>':''}`;
    const move=n=>{turn(c,n,el);el.parentNode.scrollIntoView({block:'start'})};
    el.querySelector('[data-next]').onclick=()=>move(last?0:i+1);
    const prev=el.querySelector('[data-prev]');if(prev)prev.onclick=()=>move(i-1);
   }
   function refresh(){
    const items=all.filter(c=>!picker.value||c.group===picker.value);
    root.innerHTML='<p>'+items.length+' dossiers progressifs · Entraînement original. Décide à voix haute, puis ouvre la correction.</p>'+items.map(c=>`<details class="roundStudy"><summary><strong>${c.title}</strong><small>${c.patient} · ${c.steps.length} étapes</small></summary><div></div></details>`).join('');
    root.querySelectorAll('.roundStudy').forEach((el,i)=>el.ontoggle=()=>{if(el.open&&!el.lastElementChild.childElementCount)turn(items[i],0,el.lastElementChild)});
   }
   picker.onchange=refresh;refresh();
  }catch(e){root.innerHTML='<p>Le chargement des dossiers a échoué. <a href="./neurogarde/index.html">Ouvrir les simulations</a></p>';console.error(e)}
 }
 return {dossiers,isolatedDose};
})();
