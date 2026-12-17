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
 // Les identifiants restent stables pour le suivi des cas courts. Les réponses
 // correspondent à l’ordre des questions après le filtrage des anciennes séries.
 const shortCases = {
  "1": {
   title: "Chutes répétées et traitements à risque",
   answers: [
    "Âge de 84 ans, chutes répétées, marche avec canne et gonarthrose. Rechercher une neuropathie ou une atteinte visuelle liée au diabète.",
    "Le tramadol, le zolpidem et le lorazépam cumulent sédation et troubles de l’équilibre. Le zolpidem à 10 mg dépasse la dose gériatrique recommandée. L’amlodipine peut favoriser une hypotension au lever.",
    "Timed Up and Go, chronométré sous surveillance. Se lever, parcourir 3 m, faire demi-tour, revenir et se rasseoir. Observer aussi les transferts et la stabilité. Trois chutes imposent déjà une évaluation multifactorielle.",
    "Rechercher traumatisme, malaise et hypotension orthostatique. Réévaluer l’analgésie et réduire progressivement les hypnotiques si usage régulier. Rééducation de l’équilibre et de la force, adaptation de la canne, du domicile et des aides."
   ]
  },
  "2": {
   title: "Agitation pendant une pneumopathie",
   answers: [
    "Confusion aiguë hyperactive probable sur pneumopathie, avec changement brutal de comportement et désorientation nocturne.",
    "CAM positive si début aigu et fluctuant avec inattention, associés à une pensée désorganisée ou à une vigilance anormale. Vérifier ces signes au lit du patient.",
    "Rechercher hypoxémie ou hypercapnie sur BPCO, aggravation infectieuse, trouble glycémique, rénal ou hydroélectrolytique, douleur, globe et fécalome. Revoir la prednisolone et les doses adaptées au rein.",
    "Sécuriser, contrôler constantes, SpO₂, glycémie et gaz du sang. Traiter la cause, réorienter et favoriser la présence d’un proche. Éviter contention et sédation systématiques."
   ]
  },
  "3": {
   title: "Amaigrissement et fatigue à domicile",
   answers: [
    "Au MNA complet, 17/30 correspond au risque de malnutrition, de 17 à 23,5. Le diagnostic clinique repose sur les critères HAS.",
    "IMC à 19 kg/m² et perte de 6 kg. Confirmer la réduction des apports sur plus de deux semaines ou d’au moins 50 % sur plus d’une semaine. Avec ce critère étiologique, la dénutrition est sévère car l’IMC est inférieur à 20.",
    "Reconstituer la courbe de poids et quantifier les apports. Examiner la bouche, la déglutition et l’humeur. NFS, CRP, albumine, ionogramme, créatinine, glycémie et bilan orienté. Phosphate, magnésium et potassium si risque de renutrition.",
    "Traiter les causes et privilégier, si déglutition sûre, repas enrichis fractionnés, aide et compléments. À terme, viser 30 à 40 kcal/kg/j et 1,2 à 1,5 g de protéines/kg/j selon tolérance. Progression prudente si risque de renutrition. Suivre ingesta et poids."
   ]
  },
  "4": {
   title: "Oublis et difficultés de gestion du quotidien",
   answers: [
    "Trouble neurocognitif à prédominance amnésique, possiblement majeur si l’aide pour les comptes est devenue indispensable. Évoquer une maladie d’Alzheimer sans la conclure sur les seuls scores.",
    "Rechercher une confusion surajoutée devant l’agitation récente, une dépression, un effet médicamenteux, un trouble métabolique ou sensoriel et une cause vasculaire ou structurelle.",
    "Entretien avec la fille, ADL et IADL, bilan neuropsychologique. NFS, CRP, ionogramme, calcémie, glycémie, créatinine, albumine, TSH et, selon contexte, vitamines B12 et B9. IRM cérébrale si possible."
   ]
  },
  "5": {
   title: "Douleur pendant la toilette",
   answers: [
    "Observer avant et pendant la toilette avec l’ECPA. Pour une douleur aiguë, utiliser ALGOPLUS, évocateur dès 2/5. Réévaluer avec la même échelle après traitement.",
    "Rechercher douleur articulaire, rétraction, fracture méconnue, point d’appui ou escarre. Examiner également la bouche et l’abdomen, notamment pour un globe ou un fécalome."
   ]
  },
  "6": {
   title: "Prévenir une nouvelle fracture de fragilité",
   answers: [
    "Rééducation et remise en charge selon l’avis chirurgical, travail de force et d’équilibre, aide à la marche, prévention des chutes et aménagement du logement. Assurer des apports alimentaires suffisants en protéines et calcium, corriger les facteurs de risque modifiables."
   ]
  },
  "7": {
   title: "Retrait social après un deuil",
   answers: [
    "Épisode dépressif caractérisé probable, à confirmer par la durée, le retentissement et l’entretien clinique. Évaluer immédiatement idées suicidaires, intention, scénario et accès aux moyens. Mettre en sécurité si risque imminent.",
    "Le deuil peut évoluer par vagues avec des moments de plaisir préservé. Une anhédonie persistante, un retrait marqué, une dévalorisation ou des idées de mort orientent vers une dépression. Les deux peuvent coexister."
   ]
  },
  "8": {
   title: "Revue de prescription et critères STOPP/START",
   answers: [
    "Priorités STOPP, diphénhydramine anticholinergique, lorazépam devant les chutes et diclofénac avec DFG à 35 et aspirine. Vérifier indication et durée de l’IPP, de l’aspirine et de la statine. Aucun oubli START certain sans les antécédents.",
    "Recenser les prises réelles, y compris l’automédication. Pour chaque médicament, vérifier indication, bénéfice, dose rénale, interactions et tolérance. Décider avec le patient, programmer la diminution des sédatifs et le suivi.",
    "Diphénhydramine et lorazépam à éviter. Diclofénac oral à risque digestif et rénal, surtout associé à l’aspirine. Revoir l’IPP si usage prolongé injustifié et l’aspirine si prévention primaire."
   ]
  },
  "9": {
   title: "Rougeur sacrée après un AVC",
   answers: [
    "Waterlow à 22, très haut risque de lésions de pression. Le score apprécie le risque et ne définit pas le stade de la lésion.",
    "Décharger sacrum et talons, adapter les changements de position et le support, mobiliser, inspecter la peau, traiter l’humidité et prendre en charge la dénutrition.",
    "Stade 1 si la peau est intacte et l’érythème non blanchissable. Supprimer l’appui, protéger de l’humidité et du cisaillement, tracer et surveiller. Ne pas masser la zone."
   ]
  },
  "10": {
   title: "Douleur et sédation en fin de vie",
   answers: [
    "Diminution intentionnelle et proportionnée de la vigilance pour soulager une souffrance réfractaire. Elle peut être temporaire. Une demande de soulagement ne vaut pas demande de sédation profonde jusqu’au décès.",
    "Pour une sédation profonde continue jusqu’au décès demandée par un patient atteint d’une maladie grave incurable, souffrance réfractaire avec pronostic vital engagé à court terme, ou arrêt de traitement décidé par le patient engageant ce pronostic à court terme et susceptible d’entraîner une souffrance insupportable. Vérification collégiale et traçabilité, avec analgésie et arrêt des traitements de maintien en vie.",
    "Clarifier dès maintenant les souhaits du patient et traiter la douleur sans attendre. Titrer un opioïde fort selon les prises antérieures et les fonctions rénale et hépatique. Prévoir des interdoses, surveiller douleur, vigilance et respiration et solliciter les soins palliatifs."
   ]
  },
  "11": {
   title: "Chutes et interactions médicamenteuses",
   answers: [
    "Aspirine et clopidogrel majorent le risque hémorragique. L’oméprazole peut réduire l’activation du clopidogrel. Losartan et spironolactone exposent à l’hyperkaliémie. Le furosémide favorise la déplétion. Lorazépam et codéine cumulent la sédation. Le gliclazide expose à l’hypoglycémie.",
    "Vérifier l’indication et la durée de la double antiagrégation avant toute modification. Revoir l’IPP, la charge sédative et l’analgésie. Contrôler PA au lever, glycémies, HbA1c, fonction rénale et ionogramme. Planifier les réductions et leur suivi."
   ]
  },
  "12": {
   title: "Somnolence après une fracture du poignet",
   answers: [
    "Confusion hypoactive probable devant le changement en deux jours. Vérifier sans délai la vigilance, les fonctions vitales et la glycémie. Évaluer l’attention et les fluctuations si la patiente est réveillable.",
    "Hypoxie, hypoglycémie, infection, douleur, effets des antalgiques ou sédatifs, déshydratation, trouble ionique, globe ou fécalome. Écarter une complication neurologique ou traumatique selon l’examen."
   ]
  },
  "13": {
   title: "Aide à domicile et évaluation du GIR",
   answers: [
    "GIR indéterminable. Compléter les dix variables discriminantes AGGIR avec les cotations A, B ou C. Les courses, le ménage et la gestion relèvent des variables illustratives.",
    "À partir de 60 ans et sous condition de résidence, les GIR 1 à 4 ouvrent droit à l’APA. Pour les GIR 5 ou 6, rechercher des aides de la caisse de retraite ou une aide ménagère sous conditions."
   ]
  },
  "14": {
   title: "Fuites urinaires à la toux",
   answers: [
    "Incontinence urinaire d’effort évoquée par les fuites à la toux, à l’éternuement et à l’effort sans urgenturie décrite.",
    "Mesurer la gêne, examiner le périnée et objectiver les fuites à la toux. Rééducation périnéale supervisée et prise en charge des facteurs aggravants. Avis spécialisé si échec ou prolapsus gênant."
   ]
  },
  "15": {
   title: "Équilibre et test de Tinetti",
   answers: [
    "Tinetti à 18/28 et Timed Up and Go à 22 s en faveur d’une altération de la marche et de l’équilibre. L’appréhension justifie une intervention même sans chute récente.",
    "Programme progressif et supervisé de renforcement, équilibre, transferts et marche. Vérifier orthostatisme, ordonnance, vision, chaussage et sécurité du domicile. Réévaluer la marche et la peur de tomber."
   ]
  },
  "av2-1": {
   answers: [
    "Chutes répétées, marche avec canne, gonarthrose, Tinetti à 14/28, baisse du MMSE de 26 à 23 et chute de PA de 30/20 mmHg au lever. Tramadol, zolpidem, lorazépam et amlodipine favorisent le déséquilibre. Troisième étage sans ascenseur.",
    "Radiographies du poignet droit, examen neurovasculaire distal. Glycémie, ECG selon suspicion de malaise, PA et pouls après repos couché puis à 1 et 3 minutes debout. NFS, ionogramme et créatinine selon le contexte.",
    "Aucun seuil d’ADL ou d’IADL ne tranche seul. Évaluer avec la patiente ses préférences, les escaliers, les transferts, l’usage de la canne avec le poignet blessé et les aides possibles. Organiser un retour sécurisé ou une réadaptation temporaire."
   ]
  },
  "av2-2": {
   answers: [
    "Confusion postopératoire probable. La CAM est annoncée positive. Début aigu fluctuant et inattention sont précisés. Documenter aussi une pensée désorganisée ou une vigilance anormale, indispensable pour compléter l’algorithme.",
    "Sécuriser, contrôler oxygénation et gaz du sang selon la BPCO. Rechercher infection, douleur, hypovolémie, rétention et fécalome. Corriger la déshydratation et l’atteinte rénale, ajuster les doses, réévaluer le tramadol associé à la sertraline et le paracétamol à 4 g/j.",
    "Éviter benzodiazépines hors sevrage, hypnotiques et anticholinergiques, qui aggravent la confusion. Éviter le tramadol avec la sertraline en raison du risque sérotoninergique. Pas d’antipsychotique systématique.",
    "Constantes, SpO₂, vigilance, attention et douleur. Diurèse, entrées et sorties, glycémie, ionogramme et créatinine rapprochés. Rechercher une aggravation respiratoire ou infectieuse et surveiller les risques de chute et d’arrachement."
   ]
  },
  "av2-3": {
   situation: "Mme PETIT Louise, 86 ans, hospitalisée pour dénutrition sévère. Sa fille rapporte que sa mère ne mange presque plus depuis 3 mois, reste au lit, a perdu 8 kg.\n\nATCD: Alzheimer stade GDS 5, HTA (ramipril 5mg), ostéoporose (alendronate 70mg/sem + Vit D 1000UI), FA permanente (warfarine INR 2-3), dépression (paroxétine 20mg).\n\nÉVALUATION: MMS 8/30. GDS-15 14/15. ADL 2/6. IADL 0/8. MNA 9/30. Tinetti 6/28. Braden 12/23. PAINAD 4/10. Poids 42 kg (IMC 17,5 kg/m²). Taille 155 cm.\n\nBIOLOGIE: Albumine 22 g/L. Pré-albumine 0.08 g/L. Hb 10.5 g/dL. Vit D 8 ng/mL. Créatinine 95 (DFG 52). INR 3.8.\n\nEXAMEN: Escarre sacrée de 3 × 4 cm à fond fibrineux. Profondeur à réévaluer après examen du lit de la plaie. Peau sèche, turgescence diminuée. Sarcopénie sévère.",
   answers: [
    "Perte de 8 kg sur 50, soit 16 % en trois mois, prises quasi nulles et IMC à 17,5. Dénutrition sévère par perte pondérale, IMC et albumine à 22 g/L. Rechercher douleur, dépression, trouble buccal ou de déglutition. Risques de sarcopénie, escarre, infection et dépendance.",
    "Urgence nutritionnelle avec risque de renutrition inappropriée. Thiamine avant les apports glucidiques, progression prudente et contrôles du phosphate, K et Mg. Privilégier l’oral aidé si sûr. Discuter une sonde temporaire seulement si cause réversible, bénéfice réaliste et accord. Éviter en démence sévère ou terminale.",
    "Pronostic préoccupant, sans délai de survie déductible. Rechercher les volontés et fixer des objectifs avec la patiente, ses proches et l’équipe. Soulager la douleur, décharger les appuis, réévaluer l’INR à 3,8 et la faisabilité de l’alendronate. Solliciter les soins palliatifs selon les besoins."
   ]
  },
  "av2-4": {
   answers: [
    "Amitriptyline fortement anticholinergique et hypotensive. Oxazépam et codéine cumulent sédation, chutes et dépression respiratoire. Réévaluer le gliclazide pour hypoglycémie, le donépézil si bradycardie ou syncope, l’IPP si usage prolongé injustifié et l’aspirine si prévention primaire.",
    "L’amitriptyline peut aggraver cognition et constipation, la codéine majore le ralentissement du transit. Une dégradation cognitive médicamenteuse a pu motiver le donépézil, dont l’action s’oppose à celle de l’amitriptyline. Cette cascade reste à confirmer.",
    "Traiter les causes urgentes de confusion, rechercher un fécalome et corriger l’orthostatisme. Réduire progressivement amitriptyline, oxazépam et codéine, par étapes. Revoir furosémide et amlodipine selon congestion et PA. Réévaluer indication du donépézil, du gliclazide, de l’IPP et de l’aspirine.",
    "Suivre vigilance, douleur, transit, chutes et PA couchée puis debout. Contrôler ECG, glycémies, HbA1c, fonction rénale et ionogramme. Répéter tests de marche, évaluation cognitive et autonomie après stabilisation.",
    "Les troubles sont réels. Plusieurs médicaments peuvent les provoquer ou les aggraver. Nous traiterons les causes réversibles puis réévaluerons mémoire et autonomie. Le MMSE seul ne permet pas de diagnostiquer une maladie d’Alzheimer."
   ]
  },
  "av2-5": {
   answers: [
    "Évaluation clinique de la dépression et du risque suicidaire, entretien avec la fille et bilan neuropsychologique. Revoir l’amitriptyline, documenter l’hypotension au lever et la baisse des prises. Compléter par NFS, ionogramme, calcémie, glycémie, CRP et folates selon contexte. TSH, B12 et IRM déjà disponibles.",
    "Suivi rapproché de l’humeur et du risque suicidaire. Organiser la réduction progressive de l’amitriptyline avec relais adapté si indiqué. Suivre PA, poids, prises et autonomie. Refaire le bilan cognitif après amélioration et proposer une consultation mémoire si les troubles persistent."
   ]
  },
  "av2-6": {
   answers: [
    "Agitation aiguë sur maladie à corps de Lewy. Rechercher une confusion surajoutée. CAM positive si changement aigu fluctuant et inattention, avec pensée désorganisée ou vigilance anormale. La seule agitation ne confirme pas le diagnostic.",
    "Douleur en priorité, PAINAD à 6/10. Rechercher rétention urinaire sur hypertrophie prostatique, fécalome, infection, hypoxie, trouble métabolique, modification de traitement, perturbation du sommeil ou de l’environnement.",
    "Ne pas donner d’halopéridol, contre-indiqué dans cette maladie. Éviter les autres bloqueurs dopaminergiques compte tenu du syndrome malin antérieur. Éviter les sédatifs systématiques, qui majorent confusion et chutes.",
    "Protéger le patient et les soignants, renfort et désescalade verbale au calme. Évaluer fonctions vitales, douleur et causes somatiques. Traiter rapidement la douleur et la cause identifiée. Avis spécialisé urgent si danger persistant.",
    "Repérer les déclencheurs, programmer les passages aux toilettes et l’évaluation de la douleur, préserver sommeil et repères familiers. Réviser l’ordonnance et tracer clairement l’antécédent de syndrome malin et les médicaments à éviter."
   ]
  },
  "cas-1": {
   answers: [
    "Par ordre de vraisemblance clinique, hypotension orthostatique favorisée par les médicaments, confusion aiguë, trouble neurocognitif sous-jacent, épisode dépressif et hématome intracrânien post-traumatique. Ce dernier doit être écarté en urgence.",
    "Glycémie et constantes immédiates, scanner cérébral urgent devant traumatisme et confusion, ECG pour trouble du rythme. NFS, ionogramme, glycémie, urée, créatinine et calcémie. Compléter selon symptômes. Confirmer l’orthostatisme en sécurité.",
    "Sécuriser et surveiller la vigilance. Traiter lésions et causes réversibles. Corriger une hypovolémie si présente. Réévaluer amitriptyline, tamsulosine et amlodipine. Réorientation, aide au lever et évaluation cognitive après résolution."
   ]
  },
  "cas-2": {
   situation: "Mme Garcia, 84 ans, est hospitalisée en SSR après une fracture du col fémoral opérée il y a 3 semaines.\n\nATCD : HTA, BPCO, dépression traitée (sertraline 100mg). Vit seule, fille à 200 km.\n\nÉvolution postopératoire : escarre sacrée découverte à J10. Agitation nocturne, arrêt de l'alimentation. MMS préopératoire 24/30.\n\nExamen aujourd'hui : amaigrie visiblement. IMC 17. Albumine 20 g/L. MNA 12/30. Escarre sacrée de 4 × 3 cm à fond fibrineux, stade à réévaluer. MMS 20/30. GDS-15 13/15. ADL 2/6. Se lève avec aide, marche 10 mètres avec déambulateur.",
   answers: [
    "Fracture, chirurgie et arrêt de l’alimentation favorisent une dénutrition sévère avec IMC à 17 et albumine à 20 g/L. La fonte musculaire limite les transferts, augmente l’appui sacré et retarde la cicatrisation. La douleur diminue mobilité et prises. Décharge, réévaluation de la plaie fibrineuse, antalgie, nutrition et réadaptation sont indissociables."
   ]
  },
  "evc-1": {
   answers: [
    "Maladie d’Alzheimer débutante, trouble cognitif lié à une anxiodépression et effets cognitifs du lorazépam.",
    "Interroger le proche, évaluer cognition et autonomie par MMSE ou MoCA, ADL et IADL. Rechercher dépression, trouble sensoriel et dénutrition. NFS, CRP, glycémie, ionogramme, calcémie, albumine, créatinine, TSH, B12 selon contexte et IRM cérébrale.",
    "Réévaluer en priorité le lorazépam. Si usage régulier, organiser une réduction progressive individualisée, surveiller le sevrage et traiter anxiété et insomnie par des mesures adaptées."
   ]
  },
  "evc-2": {
   answers: [
    "Chutes antérieures, âge, gonarthrose, dépression, escalier et effets sédatifs et hypotenseurs de l’amitriptyline. Documenter la PA sous losartan. L’association ibuprofène et losartan augmente le risque rénal.",
    "Bilan traumatique et recherche de malaise, mesure de l’orthostatisme, examen neurologique, marche, équilibre, vision, chaussage et domicile. Revue des traitements, fonction rénale, ionogramme et évaluation du risque de fracture ostéoporotique."
   ]
  },
  "evc-3": {
   title: "Amaigrissement après un deuil",
   answers: [
    "IMC à 17 kg/m² et prise alimentaire réduite, dont la durée doit être confirmée. Si les prises sont diminuées depuis plus de deux semaines, la dénutrition est sévère par IMC inférieur à 20 et albumine à 22 g/L. Les 8 kg perdus ne peuvent être convertis en pourcentage sans poids initial.",
    "Deuil, repas solitaires, épisode dépressif possible et difficultés de mastication dues à la dentition. Rechercher aussi dysphagie, médicament anorexigène et maladie organique."
   ]
  },
  "evc-4": {
   title: "Constipation et confusion sous plusieurs traitements",
   situation: "M. Dubois, 88 ans, consulte pour chutes, constipation et confusion. Traitement : oxazépam 10 mg, amitriptyline 50mg, codéine 30mg, amlodipine 10mg, gliclazide 80mg.",
   prompts: {"1":"Quels effets indésirables peuvent s’enchaîner ? Peut-on conclure à une cascade de prescriptions ?"},
   answers: [
    "Amitriptyline anticholinergique, oxazépam sédatif et codéine constipante. L’association opioïde et benzodiazépine expose à une dépression respiratoire. Revoir gliclazide pour hypoglycémie et amlodipine si hypotension.",
    "Sédation et instabilité favorisent la chute. Amitriptyline et codéine favorisent la constipation, pouvant aboutir à un fécalome puis à une confusion. Aucune introduction médicamenteuse en réponse à un effet indésirable n’est documentée."
   ]
  },
  "evc-5": {
   answers: [
    "Cancer métastatique, alitement et dépendance complète, baisse des prises et confusion vespérale. Les symptômes, la complexité des décisions et la détresse familiale justifient un accompagnement palliatif.",
    "Écouter les inquiétudes, rechercher les souhaits de la patiente et évaluer sa capacité à décider. Si elle ne peut s’exprimer, consulter directives, personne de confiance ou proches. Discuter collégialement toute limitation de traitement et maintenir les soins de confort.",
    "Évaluer et traiter douleur, dyspnée et confusion selon les objectifs retenus. Soins de bouche, installation, prévention des points d’appui et alimentation de plaisir tolérée. Réévaluer les traitements sans bénéfice attendu et anticiper les symptômes avec l’équipe palliative."
   ]
  },
  "evc-6": {
   title: "Agitation après une fracture du col fémoral",
   situation: "M. Garcia, 85 ans, est opéré d'une prothèse de hanche pour fracture du col fémoral. J1 post-op : agité la nuit, arrache sa perfusion, appelle sa femme (décédée). MMS pré-op : 26/30. Température 38.1°C. CRP 95. Il prend du tramadol 100mg/j.",
   answers: [
    "Confusion postopératoire probable. Le début aigu est documenté. Pour conclure avec la CAM, vérifier fluctuation et inattention, puis pensée désorganisée ou vigilance anormale. L’agitation isolée ne suffit pas.",
    "Douleur, tramadol, résidus anesthésiques, hypoxie, rétention, déshydratation, trouble métabolique et perturbation du sommeil. Rechercher une infection selon l’examen. À J1, fièvre et CRP ne la prouvent pas.",
    "Sécuriser, contrôler SpO₂ et glycémie, évaluer douleur, globe, transit et plaie opératoire. Revoir le tramadol et optimiser l’antalgie. Corriger les causes, réorienter, mobiliser avec aide et préserver le sommeil."
   ]
  },
  "evc-7": {
   answers: [
    "Incontinence urinaire d’effort probable. Fuites provoquées par la hausse de pression abdominale, favorisées par trois accouchements vaginaux.",
    "Quantifier la gêne et les fuites par calendrier mictionnel. Examen pelvipérinéal avec test à la toux, recherche de prolapsus et évaluation de la contraction volontaire. L’ECBU est négatif. Pas d’urodynamique systématique avant la rééducation d’une forme simple.",
    "Rééducation périnéale supervisée avec exercices à domicile. Corriger si présents surpoids, toux chronique et constipation. Réévaluer après environ trois mois."
   ]
  },
  "evc-8": {
   title: "Douleur chez une personne qui ne peut plus la verbaliser",
   answers: [
    "Recueillir les observations des proches et soignants. ALGOPLUS pour la douleur aiguë, évocateur dès 2/5, ou ECPA avant et pendant les soins. Réévaluer après antalgie.",
    "Rechercher douleur articulaire, rétraction, fracture occulte, escarre, lésion buccale, globe ou fécalome. L’agitation récente impose aussi de rechercher une confusion.",
    "Adapter les mobilisations et traiter la cause. Si voie orale sûre et sans contre-indication, essai de paracétamol 500 mg avant les soins. Ajuster au poids et au foie, maximum 60 mg/kg/j sans dépasser 3 g/j. Réévaluer rapidement et intensifier si nécessaire."
   ]
  },
  "evc24-1": {
   situation: "M. Martin, 79 ans, consulte pour troubles de mémoire depuis 8 mois. ATCD: HTA, dépression, hypertrophie bénigne de la prostate. Traitement: amlodipine 10mg, amitriptyline 50mg, tamsulosine 0.4mg. MMS 22/30, GDS-15 12/15. Perte 4 kg en 3 mois.",
   answers: [
    "Dépression avec retentissement cognitif, effet anticholinergique de l’amitriptyline et trouble neurocognitif dégénératif sous-jacent.",
    "Évaluer le risque suicidaire, la cognition, l’autonomie et les apports alimentaires. Entretien avec un proche, revue de l’ordonnance et PA au lever. NFS, glycémie, calcémie, ionogramme, créatinine, albumine, CRP et TSH. Vitamines B12 et B9 selon contexte, IRM cérébrale."
   ]
  },
  "evc24-2": {
   answers: [
    "Âge, chutes répétées, équilibre altéré au Tinetti et baisse tensionnelle au lever de 35/20 mmHg. Sédation et troubles de l’équilibre sous lorazépam et tramadol, hypotension sous amlodipine et déplétion possible sous furosémide. La fracture du poignet est un signe de gravité."
   ]
  },
  "evc24-3": {
   answers: [
    "Fracture et inflammation majorent les besoins tandis que les prises peuvent diminuer. Dénutrition sévère avec IMC à 17,5 et albumine à 22 g/L sur agression récente. La fonte musculaire limite la mobilité et augmente les appuis. L’escarre douloureuse freine la rééducation et la cicatrisation exige des apports suffisants. Associer décharge, nutrition, antalgie et mobilisation."
   ]
  },
  "evc24-4": {
   title: "Agitation nocturne et fièvre à J1",
   prompts: {"0":"La CAM peut-elle être déclarée positive avec les seules observations rapportées ?","1":"Quelles causes postopératoires recherchez-vous, et comment interprétez-vous la fièvre ?","2":"Quels soins engagez-vous immédiatement à J1 ?"},
   answers: [
    "Confusion possible devant le changement nocturne brutal. Rechercher une inattention et des fluctuations, puis une pensée désorganisée ou une vigilance altérée. La baisse du MMSE ne fait pas partie des critères de la CAM.",
    "Rechercher douleur, effet du tramadol, hypoxémie, rétention urinaire, constipation et pertes sanguines. Rechercher aussi une infection. À J1, les seuls résultats de température et de CRP sont insuffisants pour la prouver.",
    "Évaluer immédiatement la vigilance, la respiration, la glycémie et les constantes. Contrôler le site opératoire et les pertes. Soulager la douleur en réévaluant le tramadol, corriger la cause et sécuriser les soins avec réorientation et présence rassurante."
   ]
  },
  "evc24-5": {
   title: "Interactions et risque de cascade de prescriptions",
   situation: "M. Dubois, 88 ans, consulte pour chutes, constipation et confusion. Traitement: oxazépam 10 mg, amitriptyline 50mg, codéine 30mg, amlodipine 10mg, gliclazide 80mg.",
   prompts: {"0":"Quels médicaments ou associations sont à risque selon les critères de Beers ? Quels paramètres vérifier ?","1":"Décrivez les effets indésirables susceptibles de s’enchaîner et précisez ce qui manque pour affirmer une cascade de prescriptions."},
   answers: [
    "Amitriptyline pour la charge anticholinergique et oxazépam pour la sédation. La codéine associée à la benzodiazépine majore le risque de dépression respiratoire. Vérifier la glycémie sous gliclazide et la PA au lever sous amlodipine.",
    "Constipation sous codéine et amitriptyline, puis possible fécalome aggravant la confusion. La somnolence cumulée favorise les chutes. Vérifier si un médicament a été ajouté pour traiter un effet indésirable avant de conclure à une cascade de prescriptions."
   ]
  },
  "evc23-1": {
   title: "Troubles de mémoire et symptômes dépressifs",
   answers: [
    "Déclin objectivé avec perte d’indépendance d’origine cognitive en faveur d’un trouble majeur. Une plainte isolée conserve les performances et l’autonomie. La dépression peut perturber l’attention et coexister avec un trouble cognitif. MMSE 24/30 et GDS 9/15 justifient un bilan, sans établir le diagnostic.",
    "Préciser l’évolution avec un proche, les activités quotidiennes, l’humeur et le risque suicidaire. Revoir médicaments et déficits sensoriels. Examen neurologique, NFS, ionogramme, créatinine, calcémie, glycémie et TSH. Compléter selon le contexte. Consultation mémoire et IRM cérébrale si trouble confirmé.",
    "Avec son accord, associer le fils. Évaluer les risques liés aux médicaments, aux repas, aux finances et à la conduite. Proposer des aides ciblées et réévaluer cognition, humeur et autonomie après prise en charge."
   ]
  },
  "evc23-2": {
   answers: [
    "Changement aigu probable. Vérifier les fluctuations, tester l’attention, rechercher une pensée désorganisée et une vigilance anormale. La CAM exige début aigu ou fluctuant et inattention, avec pensée désorganisée ou vigilance altérée. Confusion probable, CAM non confirmable sur l’énoncé seul.",
    "Âge, hospitalisation, infection respiratoire, hypoxémie possible, hyponatrémie, douleur, tramadol et sonde urinaire. Un ECBU positif isolé ne prouve pas une infection urinaire.",
    "Évaluer oxygénation et glycémie, rechercher traumatisme urétral, globe et fécalome. Corriger les causes, réévaluer tramadol et antibiothérapie. Réorienter, favoriser sommeil, lunettes et proches. Réserver un traitement symptomatique bref à une agitation dangereuse persistante."
   ]
  },
  "evc23-3": {
   situation: "Mme Roche, 78 ans, 2 lipothymies en 1 mois, toujours le matin au lever. ATCD : HTA, diabète type 2. Traitement : indapamide 1,5 mg, ramipril 10 mg, metformine 1000 mg x2, sitagliptine. PA couchée 158/72, debout à 1 min : 92/58, FC 88 régulière. Pas de traumatisme. ECG : BAV 1, pas de signe d’ischémie.",
   answers: [
    "Baisse soutenue d’au moins 20 mmHg de systolique ou 10 de diastolique dans les trois minutes suivant le lever. Ici, chute de 66/14 mmHg à une minute, très évocatrice. Recontrôler à trois minutes si le maintien debout est sûr.",
    "Préciser prodromes, circonstances, traitements, hydratation et variation du pouls. Contrôler ECG, glycémie, NFS, ionogramme et rein. Revoir en priorité l’indapamide et le ramipril. Si syncope inexpliquée ou à risque, monitorage, avis cardiologique et échographie selon les signes."
   ]
  },
  "evc23-4": {
   answers: [
    "Risque nutritionnel au MNA-SF. La fracture et la chirurgie sont des facteurs étiologiques. Calculer la perte relative avec le poids antérieur, mesurer l’IMC et rechercher une sarcopénie confirmée. Il manque un critère phénotypique documenté. S’il est présent, albumine à 28 g/L en faveur d’une forme sévère.",
    "Évaluer déglutition, douleur et capacité de préparer les repas. Diététicien, aide à domicile, portage de repas, enrichissement et compléments si nécessaire, adaptés à la fonction rénale. Rééducation musculaire, relevé des ingesta, pesée hebdomadaire et suivi médical précoce."
   ]
  },
  "evc23-5": {
   prompts: {"0":"Pourquoi le lorazépam est-il inapproprié dans cette situation selon les critères de Beers de 2023 ?"},
   answers: [
    "Le lorazépam expose à la dépendance, à la somnolence, aux troubles cognitifs, à la confusion et aux chutes avec fracture. La chute antérieure et l’usage prolongé pour insomnie renforcent le risque. Une durée d’action courte ne l’annule pas.",
    "Éviter le renouvellement automatique et l’arrêt brutal. Vérifier les prises réelles, expliquer les risques et convenir de petits paliers de réduction sur plusieurs mois. Ralentir selon les symptômes. Associer thérapie cognitivo-comportementale de l’insomnie et suivi rapproché."
   ]
  },
  "evc23-6": {
   answers: [
    "Rechercher en priorité FA rapide ou autre arythmie, ischémie, infection, poussée hypertensive et aggravation rénale. Vérifier observance, apports salés, AINS, anémie, embolie pulmonaire et valvulopathie selon les signes.",
    "Traiter rapidement la congestion puis maintenir le poids sec à la dose minimale efficace de diurétique. Actualiser l’échographie. À FEVG de 45 %, discuter gliflozine et antagoniste des minéralocorticoïdes selon tolérance. Vérifier l’indication de la dose réduite d’apixaban. Préserver autonomie et prévenir les réhospitalisations."
   ]
  },
  "evc23-7": {
   answers: [
    "Colonisation très probable après deux ans de sondage. Leucocyturie et bactériurie n’établissent pas une infection. En l’absence de signe urinaire ou systémique, rechercher une autre cause de somnolence et surveiller étroitement.",
    "Évaluer immédiatement constantes, vigilance, glycémie, hydratation et diurèse. Vérifier la perméabilité de la sonde, rechercher obstacle, iatrogénie ou autre infection. Contrôler rein et ionogramme. Pas d’antibiotique sur le seul ECBU. Prise en charge urgente si instabilité.",
    "Réévaluer l’indication de la sonde et l’enlever si possible. Maintenir un drainage clos et déclive, assurer l’hygiène et former les soignants aux signes d’alerte. Éviter ECBU systématiques et antibioprophylaxie prolongée."
   ]
  },
  "evc23-8": {
   answers: [
    "Évoquer une accumulation des métabolites de la morphine sur insuffisance rénale devant somnolence, déclin cognitif et constipation. Vérifier immédiatement respiration et vigilance. Rechercher fécalome, occlusion et compression médullaire. L’ibuprofène majore le risque rénal et digestif.",
    "Arrêter l’ibuprofène. En cas de toxicité, suspendre la morphine et évaluer en urgence. Si dépression respiratoire, assistance ventilatoire et naloxone titrée. Après stabilisation, discuter une rotation spécialisée à dose prudente, avec interdoses adaptées, laxatif après exclusion d’obstacle et radiothérapie antalgique.",
    "Dès maintenant. Douleur sévère persistante, cancer métastatique, toxicité probable et insuffisance rénale justifient une aide spécialisée pour l’antalgie, le soutien et le projet de soins."
   ]
  },
  "evc23-9": {
   answers: [
    "Scanner cérébral sans injection en urgence, idéalement dans l’heure suivant l’admission. Le traitement par apixaban place la patiente à haut risque hémorragique. La confusion avec Glasgow à 14 renforce l’indication, même sans perte de connaissance.",
    "Surveiller conscience, pupilles et déficit focal jusqu’au retour à l’état habituel. Si confusion persistante, poursuivre l’évaluation hospitalière. Répéter le scanner en cas d’aggravation. Pas d’antagonisation systématique. Retour seulement si surveillance fiable et consignes écrites d’alerte.",
    "Rechercher malaise, hypotension orthostatique et médicaments favorisants. Évaluer marche, équilibre, vision et risque fracturaire. Adapter la salle de bains, proposer rééducation et vérifier la posologie de l’anticoagulant."
   ]
  },
  "evc23-10": {
   situation: "M. Perrin, 91 ans, démence Alzheimer stade sévère (MMS 8), pneumopathie d’inhalation récurrente. Troisième épisode en 4 mois. La famille refuse une nouvelle hospitalisation. Patient grabataire, dysphagie, déshydratation légère. Directives anticipées rédigées il y a 5 ans : « pas de réanimation, pas d'intubation ».",
   answers: [
    "Évaluer gravité et volonté actuelle. Si le patient ne peut s’exprimer, appliquer les directives pertinentes. Le refus de réanimation et d’intubation ne règle pas à lui seul l’hospitalisation ou l’antibiothérapie. Adapter oxygène, antibiotiques, hydratation et lieu de soins aux objectifs retenus.",
    "La famille rapporte les souhaits du patient. La personne de confiance est consultée en priorité. Le coordonnateur organise les soins avec le médecin traitant. Si le patient ne peut décider, toute limitation pour obstination déraisonnable relève du médecin responsable après procédure collégiale tracée.",
    "Poursuivre soulagement de la dyspnée et de la douleur, soins buccaux, installation confortable et prévention des lésions de pression. Offrir les prises acceptées si elles sont sûres. Accompagner le patient et ses proches."
   ]
  },
  "evc20-1": {
   answers: [
    "Fracture sous-capitale après chute de faible énergie, fracture de fragilité sévère si absence de cause tumorale ou autre fragilité osseuse. Rechercher une cause secondaire et demander une DXA du rachis et de la hanche controlatérale. Un T-score ≤ −2,5 définit l’ostéoporose densitométrique.",
    "Antalgie, prévention du delirium et des thromboses, lever et rééducation précoces selon les consignes d’appui. Évaluer nutrition, calcium, vitamine D et rein. Organiser la prévention secondaire, notamment le traitement antiostéoporotique, le bilan de chute et l’adaptation du domicile."
   ]
  },
  "evc20-2": {
   answers: [
    "Gonarthrose mécanique probable devant douleur dans les escaliers, raideur brève, pincement médial et ostéophytes. Dérouillage prolongé, douleur de repos et synovite orienteraient vers une arthrite. Un genou chaud avec épanchement impose de rechercher infection ou cristaux par ponction.",
    "Arrêter l’automédication chronique. Risques rénal, digestif, cardiovasculaire et de déséquilibre tensionnel malgré l’oméprazole. Privilégier exercices, renforcement, canne adaptée et éventuellement AINS local de courte durée après recherche de contre-indications.",
    "Discuter une prothèse si douleur et limitation fonctionnelle altèrent durablement la qualité de vie malgré un traitement conservateur bien conduit. Confirmer la concordance radioclinique, évaluer risques opératoires et attentes. La radiographie seule ne suffit pas."
   ]
  },
  "evc20-3": {
   answers: [
    "Douleur neuropathique périphérique probable sur polyneuropathie diabétique distale. Préciser symétrie, sensibilité et DN4, évocateur dès 4/10. L’absence de perception au monofilament signale une perte de sensibilité protectrice. Vérifier vitamine B12 sous metformine et état vasculaire.",
    "Orientation urgente si pied rouge, chaud et gonflé, suspicion de Charcot, plaie infectée, nécrose, ischémie ou déficit moteur récent. Hospitaliser si infection sévère, menace pour le membre ou décompensation générale. Sinon organiser rapidement soins des pieds et prise en charge de la douleur."
   ]
  },
  "evc20-4": {
   answers: [
    "Épisode dépressif caractérisé possible au cours du deuil. Le GDS très élevé, l’isolement et l’amaigrissement sont préoccupants. Rechercher directement idées de mort, intention, scénario, moyens et antécédents. Si danger imminent, ne pas laisser seul et organiser une évaluation psychiatrique urgente.",
    "Proposer une psychothérapie de soutien centrée sur le deuil, rétablir les contacts et les activités progressivement. Avec son accord, associer sa fille et organiser aide aux repas et visites. Suivre précocement humeur, poids et risque suicidaire. Discuter un antidépresseur selon la gravité."
   ]
  },
  "evc20-5": {
   answers: [
    "Perte de connaissance brève constatée et réveil rapide évoquent une syncope. Bradycardie et cumul bisoprolol-amiodarone font suspecter un mécanisme rythmique. Monitorage urgent, ECG, électrolytes, glycémie et revue des ralentisseurs. Scanner cérébral urgent pour le traumatisme sous apixaban.",
    "Rechercher une corrélation entre bradycardie et symptômes après correction des causes réversibles. Avis cardiologique pour enregistrement prolongé et éventuelle stimulation. Une pause nocturne isolée de 3,2 secondes ne suffit pas. Rechercher aussi une hypotension orthostatique et réévaluer les traitements."
   ]
  },
  "evc21-1": {
   answers: [
    "Alitement, pression prolongée, cisaillement, humidité liée aux selles, maladie récente et vulnérabilité nutritionnelle. Décharger les talons, adapter support et changements de position, protéger la peau et évaluer les apports. L’albumine seule ne diagnostique pas la dénutrition.",
    "Antalgie avant soin, lavage au sérum physiologique, pansement adapté à la profondeur et aux exsudats. Protéger la perte superficielle du talon. Pour le sacrum, évaluer cavité et nécrose, déterger si indiqué. Antibiotique systémique si cellulite extensive, sepsis ou ostéite, jamais sur simple colonisation.",
    "Organiser repositionnements aidés, mobilisation au lit, transferts et reprise progressive de la station debout selon tolérance. Limiter les appuis sur le sacrum. Coordonner infirmier, kinésithérapeute, médecin et aidants, renforcer les passages ou proposer une HAD si les soins dépassent les moyens disponibles."
   ]
  },
  "evc21-2": {
   answers: [
    "Incontinence mixte associant effort et urgenturie. L’oxybutynine ne traite que l’urgenturie et reste ici peu efficace. Sa charge anticholinergique expose à confusion, constipation, sécheresse buccale et rétention. Un résidu isolé de 80 mL ne prouve pas un regorgement.",
    "Calendrier mictionnel, rééducation périnéale et entraînement vésical. Traiter la constipation, faciliter l’accès aux toilettes et revoir horaire et indication du furosémide. Réévaluer l’arrêt de l’oxybutynine. Si urgenturie persistante, discuter une alternative adaptée aux comorbidités et à la PA.",
    "Si la composante d’effort reste invalidante malgré rééducation, demander un avis urogynécologique. Discuter bénéfices et risques, notamment rétention et persistance de l’urgenturie. Suivre gêne, épisodes, protections, tolérance et résidu si symptômes de vidange."
   ]
  },
  "evc21-3": {
   answers: [
    "Le patient conscient doit exprimer sa demande. En cas d’affection grave incurable, la loi vise une souffrance réfractaire avec pronostic vital à court terme ou l’arrêt demandé d’un traitement engageant ce pronostic et risquant une souffrance insupportable. Procédure collégiale et traçabilité. La demande familiale ne suffit pas.",
    "Rechercher une cause soulageable de dyspnée, adapter installation, ventilation du visage et opioïdes selon tolérance. Clarifier les souhaits. Coordonner médecin, équipe palliative, infirmiers et HAD, prescriptions anticipées et contact permanent. Si sédation indiquée, associer analgésie et arrêt des traitements de maintien en vie."
   ]
  },
  "evc21-4": {
   situation: "Mme Giraud, 85 ans, fille signale : oublis de cuisson (casserole brûlée), courses impossibles, hygiène partielle. Vit seule en appartement. ADL : toilette avec aide, habillage 0/1, continence 1/1, transferts 1/1, alimentation 1/1 (évaluation partielle). IADL : 2/8. MMS 23/30. Pas de chute récente. Revenus modestes.",
   answers: [
    "IADL 2/8, dépendance instrumentale importante avec danger domestique. Une aide à la toilette traduit une limitation. Les six activités de Katz ne sont pas toutes documentées, donc aucun total ADL fiable ni GIR déductible. Le MMSE à 23 justifie une évaluation cognitive.",
    "Vérifier ses choix et sa capacité de décision. Sécuriser immédiatement la cuisson, les repas et les médicaments. Organiser aides quotidiennes, téléassistance, évaluation APA et soutien de la fille. Discuter un hébergement adapté si le maintien à domicile reste dangereux malgré les aides.",
    "Rechercher causes aiguës et réversibles, dépression, dénutrition, troubles sensoriels et iatrogénie. Évaluer cognition, marche, équilibre, continence, capacité de gérer les finances, habitat et charge de l’aidante."
   ]
  },
  "evc21-5": {
   answers: [
    "Cataracte et correction obsolète réduisent contraste et appréciation des marches. La surdité limite les repères sonores. Mesurer l’acuité corrigée, demander un bilan ophtalmologique et une audiométrie après otoscopie. Compléter le bilan multifactoriel de chutes et mesurer la PA au lever.",
    "Discuter la chirurgie de cataracte selon le handicap fonctionnel, les chutes et ses souhaits. Actualiser les lunettes. Proposer un appareillage auditif selon l’audiométrie, avec adaptation et contrôle du bénéfice.",
    "Éclairer les escaliers, contraster les nez de marche, installer des mains courantes et supprimer les obstacles. Rééduquer l’équilibre. Parler en face, dans le calme, vérifier la compréhension et compléter par un écrit lisible."
   ]
  },
  "evc22-1": {
   answers: [
    "Deux fractures vertébrales de faible énergie, T12 et L2, évocatrices d’ostéoporose fracturaire sévère. Rechercher corticoïdes, cancer, myélome et ostéomalacie. NFS, CRP, calcémie, phosphatémie, créatinine, phosphatases alcalines, vitamine D et électrophorèse des protéines. DXA sur sites interprétables.",
    "Antalgie adaptée au rein, éviter les AINS systémiques si possible. Si douleur intense, opioïde prudent de courte durée avec surveillance et prévention de la constipation. Mobilisation précoce et orthèse temporaire discutée si douleur invalidante. IRM urgente si déficit neurologique. Organiser la prévention antifracturaire."
   ]
  },
  "evc22-2": {
   answers: [
    "Préciser autonomie, marche, fragilité, cognition et soutien au retour. MNA 20/30, risque nutritionnel. GDS 8/15, dépistage dépressif à approfondir. Optimiser BPCO, état cardiaque, anémie, nutrition et traitements avec anesthésiste, gériatre et chirurgien.",
    "La morphine prolongée expose à tolérance, confusion, constipation, chutes et dépression respiratoire sous BPCO. Discuter une baisse progressive sans interruption brutale. Associer aide à la marche, exercices adaptés et stratégie antalgique périopératoire multimodale avec l’anesthésiste.",
    "Prévenir thrombose, confusion et complications respiratoires. Mobiliser précocement selon l’appui autorisé. Viser transferts sûrs, marche avec aide, augmentation progressive du périmètre et retour dans un environnement adapté, avec réévaluation individualisée."
   ]
  },
  "evc22-3": {
   answers: [
    "Après la fracture, peur de retomber, évitement des sorties et perte d’autonomie évoquent une désadaptation post-chute. Chercher rétropulsion, troubles du lever et de l’initiation de la marche. Évaluer anxiété, humeur, douleur et isolement.",
    "Reprise graduée et sécurisée avec kinésithérapeute. Travailler transferts, équilibre, force, marche puis sorties accompagnées. Adapter l’aide technique aux consignes d’appui du membre supérieur. Fixer des objectifs mesurables et suivre peur, activité et autonomie.",
    "Reconstituer les circonstances, rechercher syncope et hypotension orthostatique. ECG et biologie selon les signes. Réévaluer le zolpidem à forte dose pour l’âge, le citalopram, la natrémie et le QT. Bilan sensoriel, osseux et environnemental."
   ]
  },
  "evc22-4": {
   situation: "M. André, 83 ans, lombalgies chroniques depuis 15 ans, pas de sciatalgie actuelle. Épisodes de lombosciatique passés. Traitement : paracétamol-codéine 500/30 mg × 4/j, diazépam 5 mg × 2/j, baclofène 10 mg × 3/j. Constipation sévère, MMS 25/30. Rx : discarthrose L4-L5.",
   answers: [
    "Codéine et diazépam majorent ensemble sédation, chutes et dépression respiratoire. La codéine favorise la constipation. Le baclofène ajoute un risque neurologique, surtout en insuffisance rénale. Selon Beers 2023, l’éviter si DFG < 60 mL/min. Vérifier la fonction rénale.",
    "Évaluer d’abord la constipation sévère et exclure un fécalome ou une occlusion. Reprendre progressivement exercices et kinésithérapie. Revoir la nécessité de chaque molécule. Réduire par étapes individualisées diazépam, baclofène et codéine, sans arrêt brutal. Vérifier la dose totale de paracétamol.",
    "IRM urgente si déficit moteur progressif, anesthésie en selle, rétention ou incontinence récente avec suspicion de queue de cheval. Fièvre, immunodépression, cancer, amaigrissement ou traumatisme imposent une recherche rapide d’infection, tumeur ou fracture avec imagerie ciblée."
   ]
  },
  "evc22-5": {
   title: "Dépression et refus de soins en EHPAD",
   answers: [
    "Rechercher tristesse et perte d’intérêt persistantes, risque suicidaire, rupture aiguë de l’attention, douleur non verbalisée et cause somatique. Le GDS élevé alerte mais sa fiabilité baisse avec le déclin cognitif. Compléter par l’échelle de Cornell et l’avis des proches. Réévaluer la quétiapine prescrite pour dormir.",
    "Relever les circonstances des refus, privilégier un soignant familier, expliquer chaque geste et proposer un autre horaire. Respecter intimité et consentement. Associer la famille selon les souhaits de la résidente et convenir d’un plan commun réévalué en équipe."
   ]
  },
  "evc18-1": {
   situation: "Mme Durand, 78 ans, consulte pour « fatigue » et ralentissement depuis 1 an. Autonome (ADL 5/6, seule la toilette est difficile). IMC 22. PA 135/80. Pas de pathologie chronique majeure. Marche 400 m sans aide. Perte de 2 kg en 6 mois. Vitesse de marche mesurée : 0,7 m/s. Albumine 38 g/L. MMS 28/30.",
   answers: [
    "Une lenteur à 0,7 m/s, la fatigue et la difficulté pour la toilette font suspecter une vulnérabilité. Rechercher les cinq critères de Fried et leurs seuils. Un ou deux critères définissent une préfragilité, trois ou plus une fragilité. Les données ne suffisent pas à classer définitivement cette patiente.",
    "Quantifier force de préhension, activité, épuisement, marche et perte pondérale involontaire. Compléter par ADL et IADL, humeur, apports et examen clinique. NFS, fonction rénale, ionogramme et TSH selon les signes. Une albumine normale n’exclut pas la dénutrition."
   ]
  },
  "evc18-2": {
   situation: "M. Roche, 86 ans, démence Alzheimer stade modéré (MMS 18/30), vit en EHPAD. Refuse le traitement d'une pneumonie (antibiothérapie, oxygène). Le fils se présente comme personne de confiance et invoque une mention sur la carte Vitale. La désignation écrite reste à vérifier. Fille opposée au fils, demande « tout faire ». Directives anticipées absentes. Patient conscient, exprime clairement « laissez-moi tranquille ».",
   answers: [
    "Évaluer la capacité à comprendre la situation, apprécier les conséquences et exprimer un choix. Le MMSE seul ne décide pas. Selon l’article L1111-4, respecter un refus libre et éclairé après information. Si la vie est en jeu, faire réitérer ce refus dans un délai raisonnable et tracer la démarche.",
    "Vérifier la désignation écrite et cosignée de la personne de confiance. Entendre les proches avec l’accord du patient et recentrer la discussion sur ses souhaits. S’il ne peut plus décider, son fils, si valablement désigné, témoigne en priorité. Une limitation de traitement vital requiert une procédure collégiale.",
    "Poursuivre les soins acceptés, le soulagement de la dyspnée et de la douleur, les soins de bouche, l’installation et l’accompagnement. Réévaluer symptômes, compréhension et souhaits. Proposer des alternatives sans contrainte."
   ]
  },
  "evc18-3": {
   answers: [
    "Suspicion de trouble neurocognitif à dominante mnésique, léger seulement si le déclin est objectivé et l’indépendance préservée. L’évolution progressive et l’atrophie hippocampique évoquent une maladie d’Alzheimer sans la prouver. Une atteinte vasculaire légère peut coexister.",
    "Documenter les activités instrumentales auprès du patient et d’un proche. MoCA et bilan neuropsychologique, notamment mémoire avec indiçage, attention et fonctions exécutives. Compléter l’examen neurologique, la revue médicamenteuse, le bilan biologique et l’évaluation sensorielle.",
    "Expliquer ce qui est établi et ce qui reste incertain, avec un proche si le patient le souhaite. Discuter sécurité, aides, activité physique et contrôle vasculaire. Organiser la consultation mémoire puis un suivi cognitif et fonctionnel à 6–12 mois ou plus tôt si aggravation."
   ]
  },
  "evc18-4": {
   answers: [
    "Dénutrition sévère. L’IMC à 19 kg/m² est un critère phénotypique et la décompensation cardiaque un facteur étiologique. IMC < 20 et albumine ≤ 30 g/L sont des critères de sévérité. La perte de 4 kg peut refléter la décongestion. Le MNA seul ne tranche pas.",
    "Évaluer poids sec, apports et déglutition. Installer et aider aux repas, enrichir, fractionner et ajouter des compléments si nécessaire. Individualiser selon rein et congestion. Surveiller ingesta, poids, œdèmes et électrolytes. À la sortie, organiser repas aidés et suivi médical et diététique rapproché.",
    "Si la voie orale optimisée reste insuffisante ou dangereuse, discuter nutrition entérale si tube digestif fonctionnel, bénéfice attendu et accord. Réévaluer régulièrement tolérance et objectifs. Réserver la parentérale aux échecs ou impossibilités digestives. La nutrition artificielle n’abolit pas le risque de fausse route."
   ]
  },
  "evc18-5": {
   answers: [
    "À 5,6 mmol/L, recontrôler rapidement la kaliémie sur prélèvement non hémolysé et la fonction rénale. Revoir dès maintenant spironolactone et ramipril. ECG urgent si signes, aggravation ou doute. Suivre ensuite K, Na, créatinine, PA, poids, glycémies et saignements. Vérifier les doses rénales, dont metformine au maximum 1 g/j si DFG stable à 32."
   ]
  },
  "evc19-1": {
   prompts: {"0":"Comment documentez-vous la sarcopénie ?"},
   answers: [
    "EWGSOP2. Force réduite si préhension < 27 kg chez l’homme ou cinq levers de chaise en plus de 15 secondes, soit une sarcopénie probable. Confirmer par masse musculaire basse en DXA ou impédancemétrie. Une performance physique basse, par exemple vitesse de marche ≤ 0,8 m/s, indique une forme sévère si confirmée.",
    "Fixer avec le patient un objectif mesurable de lever de chaise et de marche sécurisée. Renforcement progressif, travail de l’équilibre, apports adaptés et correction du déficit vitaminique D. À trois mois, comparer temps des cinq levers, vitesse de marche, nombre de chutes et autonomie au bilan initial."
   ]
  },
  "evc19-2": {
   title: "Sédation profonde et continue en fin de vie",
   answers: [
    "Vérifier la demande actuelle de la patiente, la maladie grave incurable, le pronostic vital à court terme et la souffrance réellement réfractaire. Autre indication, arrêt demandé d’un traitement engageant ce pronostic et risquant une souffrance insupportable. Si incapable de s’exprimer, cadre spécifique de l’arrêt d’un maintien en vie pour obstination déraisonnable. Procédure collégiale et traçabilité.",
    "La sédation proportionnée ajuste l’altération de conscience au soulagement nécessaire, avec réévaluation de la profondeur et de la durée. L’euthanasie vise à provoquer le décès. Le but de la sédation est de soulager la souffrance.",
    "Soulager sans attendre et rechercher causes réversibles et toxicité médicamenteuse. Vérifier capacité, volonté, directives et témoignages. La demande familiale ne suffit pas. Avec l’équipe palliative, documenter réfractarité et collégialité. Si indication retenue, prévoir sédatif titré, analgésie maintenue, arrêt des traitements de maintien en vie et suivi du confort."
   ]
  },
  "evc19-3": {
   title: "Changement brutal du comportement et troubles cognitifs",
   answers: [
    "Confusion aiguë probable sur Alzheimer. Début aigu et vigilance altérée sont présents. Tester l’inattention et rechercher une pensée désorganisée. La CAM requiert début aigu ou fluctuations, inattention et soit pensée désorganisée, soit vigilance altérée. Rechercher déshydratation hypernatrémique, infection, iatrogénie ou événement neurologique.",
    "Évaluation urgente de vigilance, PA, oxygénation, glycémie et volémie. Rechercher foyer infectieux, globe et fécalome. Contrôler natrémie, rein, osmolalité et diurèse. Restaurer la circulation si hypovolémie puis apporter de l’eau progressivement par voie sûre, avec contrôles rapprochés. Réévaluer la quétiapine.",
    "Préserver les repères, rétablir les aides sensorielles et réduire les stimulations nocturnes. Rechercher une cause persistante. Si danger immédiat malgré ces mesures, traitement bref individualisé après vérification des contre-indications, du QT et du risque de sédation. Pas de majoration automatique de la quétiapine."
   ]
  },
  "evc19-4": {
   answers: [
    "Forte suspicion de dysphagie oropharyngée liée au Parkinson. Évaluer vigilance, posture, bouche, toux et voix, puis demander un bilan orthophonique. Si besoin, nasofibroscopie ou vidéofluoroscopie de déglutition. Quantifier poids, prises et hydratation. Une inhalation peut être silencieuse.",
    "Interrompre les prises dangereuses. Installation assise, petites quantités, rythme lent et aide au repas. Adapter textures homogènes et viscosité après évaluation. Soins de bouche. Vérifier chaque médicament avec le pharmacien. Ne pas écraser les formes à libération prolongée ou gastro-résistantes. Préserver les horaires antiparkinsoniens.",
    "Discuter la voie entérale si apports insuffisants ou dangereux malgré adaptation et si bénéfice attendu. Préciser pronostic, souhaits, capacité et objectifs avec le patient et l’équipe. La sonde ne supprime pas les inhalations. Prévoir une réévaluation et une alternative de confort."
   ]
  },
  "evc19-5": {
   answers: [
    "Le cumul lorazépam-zolpidem favorise somnolence, amnésie, confusion, chutes et fractures. Tolérance et dépendance sont probables après douze ans. Risque de rebond, confusion ou convulsions en cas d’arrêt brutal.",
    "Vérifier les prises et convenir d’un calendrier écrit avec la patiente. Réduire une molécule à la fois, par petits paliers espacés sur plusieurs mois. Ajuster les paliers à la tolérance. Associer thérapie cognitivo-comportementale de l’insomnie et prise en charge de l’humeur.",
    "Suivre sommeil, anxiété, tremblements, vigilance et chutes à chaque palier. Ralentir ou prolonger le palier si rebond. Confusion aiguë ou convulsions imposent une évaluation urgente. Viser arrêt durable ou réduction significative avec amélioration fonctionnelle, sans substitution par un autre sédatif."
   ]
  },
  "evc15-1": {
   title: "Baisse de tonus et vieillissement",
   situation: "M. Lefebvre, 74 ans, consulte pour « moins de tonus » depuis 2 ans. Retraité actif (jardinage 3 h/j). ADL 6/6, IADL 7/8 (difficultés pour faire les courses seul). PA 128/72, FC 68. Pas d'ATCD cardiaque. MMS 29/30. Vitesse marche 0,95 m/s. Pas de perte de poids. Sommeil correct. Il demande « un traitement pour vieillir moins vite ».",
   prompts: {"0":"Quels éléments évoquent un vieillissement physiologique ?"},
   answers: [
    "Les activités de base sont préservées, la marche à 0,95 m/s et le MMSE à 29/30 sont rassurants. Un vieillissement habituel est possible. Préciser la gêne pour les courses et l’évolution de la fatigue avant de conclure.",
    "Rechercher humeur dépressive, douleur, trouble du sommeil, baisse sensorielle, effets médicamenteux et perte de force. Selon l’examen, contrôler hémogramme, créatinine, glycémie et TSH.",
    "Maintenir jardinage et marche, compléter par renforcement et équilibre. Vérifier alimentation et sommeil. Aucun médicament anti-âge indiqué. Revoir si aggravation ou perte d’autonomie."
   ]
  },
  "evc15-2": {
   answers: [
    "Fracture intracapsulaire déplacée. Antalgie immédiate, bloc locorégional si possible, avis orthopédique et anesthésique. Arthroplastie le jour même ou le lendemain après correction des instabilités. Prévenir thrombose, confusion et escarres. Lever précoce selon consignes.",
    "Fracture sévère et T-score à −3,1. Vérifier calcémie corrigée, corriger toute hypocalcémie et la carence en vitamine D. Si clairance de Cockcroft-Gault ≥ 35 mL/min et absence de contre-indication, zolédronate 5 mg IV sur au moins 15 minutes, au moins deux semaines après chirurgie, puis annuel avec réévaluation.",
    "Rééducation de la marche et des gestes quotidiens. Évaluer le domicile, les aides techniques et la sécurité d’un retour seule. Réviser le plan d’aide APA et organiser le suivi orthopédique et osseux."
   ]
  },
  "evc15-3": {
   answers: [
    "Confusion aiguë hyperactive sur trouble neurocognitif, avec fluctuations, inattention et désorganisation de la pensée. Rechercher hypoxémie, infection persistante, déshydratation hypernatrémique, atteinte rénale et effet du lorazépam récent.",
    "Vérifier immédiatement les fonctions vitales et la glycémie. Traiter les causes, supprimer le lorazépam récemment introduit, rechercher douleur, globe et fécalome. Réorienter, rassurer, remettre lunettes et appareils auditifs. Réserver une sédation brève à un danger persistant après évaluation médicale.",
    "Risque de déclin fonctionnel ou cognitif, récidive et prolongation du séjour. Mobilisation, hydratation, sommeil préservé et revue de l’ordonnance. Réévaluer cognition et autonomie après résolution."
   ]
  },
  "evc15-4": {
   answers: [
    "Cumul de trois sédatifs avec risque de chute et de dépression respiratoire. Tramadol et amitriptyline exposent aussi au syndrome sérotoninergique. Charge anticholinergique et opioïde favorisant la constipation. Vérifier l’adaptation rénale de la prégabaline et l’indication de la prednisone.",
    "Évaluer vigilance, respiration, traumatisme et fécalome. Réduire progressivement les traitements peu utiles, adapter la prégabaline à la clairance et traiter la constipation. Ne pas arrêter brutalement la prednisone après huit mois. Reprendre activité adaptée, kinésithérapie et antalgie ciblée selon le mécanisme.",
    "Revoir rapidement douleur, marche, vigilance, respiration, transit et fonction rénale. À chaque palier, rechercher un sevrage, une recrudescence des douleurs ou des signes d’insuffisance surrénalienne."
   ]
  },
  "evc15-5": {
   answers: [
    "Perte d’autonomie touchant les activités instrumentales et de base, avec suspicion de trouble neurocognitif. Humeur, mobilité et hypotension au lever peuvent aggraver le retentissement. Le MMSE seul ne pose pas le diagnostic.",
    "Comparer ADL et IADL à l’état antérieur. Compléter cognition, humeur, nutrition, marche et bilan sensoriel. Mesurer PA et pouls couché puis debout à 1 et 3 minutes. Revoir l’ordonnance et rechercher une cause médicale réversible.",
    "Sécuriser médicaments et toilette, aménager la salle de bains. Réévaluer en priorité la doxazosine et l’indication du métoprolol. Kinésithérapie, évaluation sociale, soutien de l’épouse et suivi coordonné avec le médecin traitant."
   ]
  },
  "evc16-1": {
   prompts: {"1":"Pourquoi la quétiapine pose-t-elle problème ici ?"},
   answers: [
    "Maladie à corps de Lewy probable si retentissement sur l’autonomie confirmé. Fluctuations cognitives et hallucinations visuelles récurrentes constituent déjà deux signes cardinaux. Préciser le parkinsonisme et rechercher un trouble du comportement en sommeil paradoxal.",
    "Risque d’hypersensibilité aux neuroleptiques, sédation, hypotension orthostatique et aggravation motrice ou cognitive. La quétiapine peut contribuer aux chutes. Réévaluer rapidement son indication et sa tolérance.",
    "Rechercher les causes d’agitation, sécuriser la marche, adapter l’environnement et soutenir les proches. Avis spécialisé pour réduire l’antipsychotique et discuter des traitements cognitifs et moteurs selon la gêne. Les hallucinations bien tolérées ne réclament pas systématiquement de médicament."
   ]
  },
  "evc16-2": {
   answers: [
    "Chutes répétées à haut risque. Troubles d’équilibre, baisse tensionnelle systolique de 25 mmHg au lever et déficit visuel. Risque iatrogène par sédation sous psychotropes ou déplétion et hypotension sous traitements cardiovasculaires.",
    "Rechercher une complication traumatique, documenter PA et pouls au lever, corriger une éventuelle déplétion. Revoir les quatre médicaments, corriger la vision, traiter la constipation. Travail d’équilibre, aide aux transferts et aménagement des cheminements.",
    "Évaluation urgente si traumatisme crânien récent à risque, perte de connaissance, déficit neurologique, douleur avec impotence, instabilité vitale ou séjour prolongé au sol. Des chutes inexpliquées justifient notamment une recherche de syncope."
   ]
  },
  "evc16-3": {
   answers: [
    "MNA à 14/30, perte de 6 kg et repas prolongés avec toux aux liquides, en faveur d’une dénutrition avec dysphagie. Documenter poids initial, IMC, apports et cause. Si dénutrition confirmée, albumine à 26 g/L en faveur d’une forme sévère. Bilan de déglutition et des complications respiratoires.",
    "Évaluer le stade clinique et la volonté du patient. En démence sévère, ne pas initier de nutrition par gastrostomie. Elle ne prévient pas les inhalations. Si démence modérée et obstacle réversible, discuter un soutien temporaire selon le bénéfice attendu.",
    "Rechercher douleur buccale, inconfort ou cause de refus. Alimentation manuelle accompagnée sans contrainte, en position assise, petites portions enrichies et textures validées. Soins de bouche et réévaluation avec orthophoniste, diététicien et proches."
   ]
  },
  "evc16-4": {
   situation: "Mme Lambert, 81 ans, cancer bronchique métastatique, dyspnée de repos. Oxygénothérapie 4 L/min. DA rédigées il y a 2 ans : « refus réanimation, refus intubation, accepte analgésie forte ». Fils demande transfert en réanimation « pour une dernière chance ». Patiente consciente, dit « j'ai assez souffert ».",
   answers: [
    "Préciser avec la patiente sa volonté actuelle et sa capacité à décider. Si elle confirme son refus après information, respecter et tracer la limitation. Les directives guident la décision si elle ne peut plus s’exprimer. Le fils ne peut imposer l’intubation.",
    "Avec l’accord de la patiente, écouter ses inquiétudes, expliquer pronostic et bénéfices attendus des interventions, puis détailler les soins poursuivis. Proposer une rencontre avec l’équipe palliative.",
    "Évaluer sans délai la dyspnée et les causes réversibles compatibles avec ses souhaits. Position assise, courant d’air, oxygène selon hypoxémie et bénéfice. Si dyspnée réfractaire, opioïde titré selon fonction rénale et exposition antérieure, avec surveillance."
   ]
  },
  "evc16-5": {
   answers: [
    "L’oxybutynine pour urgenturie favorise la constipation, puis le recours aux laxatifs. Avec la prométhazine, elle favorise rétention urinaire et confusion. Alprazolam, codéine et méthocarbamol majorent somnolence et chutes.",
    "Vérifier la vidange vésicale et traiter un éventuel globe. Retirer les anticholinergiques évitables, réévaluer codéine et méthocarbamol. Diminuer progressivement l’alprazolam en cas de prise régulière. Traiter les symptômes initiaux par des alternatives adaptées.",
    "Conciliation incluant automédication, critères STOPP/START et échelle de charge anticholinergique. Pour chaque médicament, vérifier indication, bénéfice, dose et fonction rénale. Planifier les arrêts avec le patient et le pharmacien."
   ]
  },
  "evc17-1": {
   answers: [
    "Identifier la nature, les dates, le bénéfice et les effets indésirables des quatre infiltrations. Examiner le genou, rechercher un épanchement ou une infection, vérifier glycémie et risque hémorragique. Écarter un schéma mensuel systématique.",
    "Renforcement du quadriceps, activité adaptée, canne du côté opposé au genou le plus douloureux et perte de poids progressive sans fonte musculaire. AINS topique si possible. Éviter les AINS oraux prolongés vu les risques rénaux et cardiovasculaires.",
    "Explorer ses craintes et ses objectifs de marche. Expliquer bénéfices, risques et rééducation d’une prothèse. Proposer un avis orthopédique sans engagement, respecter le choix et convenir d’une réévaluation."
   ]
  },
  "evc17-2": {
   answers: [
    "Incontinence mixte associant effort et urgenturie. Parité, ménopause, constipation et augmentation de la diurèse sous torasémide peuvent contribuer. Un résidu de 80 mL ne prouve pas une rétention par regorgement.",
    "Traiter la constipation, adapter horaires du diurétique et boissons sans déshydrater. Rééducation périnéale et entraînement vésical. Si gêne persistante, cibler la composante dominante après évaluation des risques.",
    "Calendrier mictionnel sur trois jours, examen périnéal avec test à la toux et recherche de prolapsus, bandelette urinaire. Recontrôler le résidu si nécessaire. Urodynamique selon avis spécialisé en cas de situation complexe."
   ]
  },
  "evc17-3": {
   answers: [
    "Une surdité sévère augmente l’effort d’écoute et peut fausser les tests cognitifs. Elle favorise retrait social et erreurs de compréhension. Rechercher aussi un deuil difficile et réévaluer la cognition dans de bonnes conditions d’écoute.",
    "Entretien face à face, au calme, avec reformulation écrite. Bilan ORL et essai d’aides auditives bilatérales discrètes avec réglages progressifs, aides pour télévision et téléphone. Associer sa fille avec son accord.",
    "Rechercher bouchon, otite ou anomalie nécessitant un avis ORL avant adaptation. Les difficultés de manipulation et une discrimination vocale faible limitent parfois le bénéfice. Discuter les alternatives spécialisées si résultat insuffisant et respecter son refus."
   ]
  },
  "evc17-4": {
   answers: [
    "Évaluer la gravité, les souhaits actuels et les directives applicables. Discuter un antibiotique s’il apporte un bénéfice proportionné. Transfert ou voie IV seulement si nécessaires aux objectifs de soins. Tracer la décision collégiale si limitation chez un patient incapable de s’exprimer.",
    "Évaluer la douleur par ALGOPLUS, assurer position confortable, soins de bouche, antipyrétique et antalgie adaptée. Rechercher une source de douleur ou de refus. Ne pas forcer l’alimentation. Traiter la dyspnée si présente.",
    "Aucune indication automatique. Si le patient ne peut s’exprimer, une décision collégiale d’arrêt d’un traitement de maintien en vie pour obstination déraisonnable impose d’examiner le cadre légal de la sédation profonde continue, avec analgésie et traçabilité."
   ]
  },
  "evc17-5": {
   answers: [
    "Décompensation congestive probable de l’insuffisance cardiaque à fraction d’éjection préservée. La fibrillation atriale peut précipiter ou accompagner l’épisode. Rechercher infection, ischémie même indolore, HTA, traitement omis, excès de sel et aggravation rénale.",
    "Évaluation urgente, PA, SpO₂, ECG et contrôle de K et créatinine. Oxygène si hypoxémie. Si congestion et perfusion conservée, furosémide IV adapté à la dose orale, puis ajusté à la diurèse. Réévaluer la spironolactone et l’hyperkaliémie. Cardioversion synchronisée si instabilité imputable à la FA.",
    "Après stabilisation, discuter un inhibiteur de SGLT2 et optimiser la décongestion. CHA₂DS₂-VA au moins 3, anticoagulation indiquée sauf contre-indication. Les chutes seules ne l’excluent pas. Organiser suivi du poids, du rein, du potassium et prévention des chutes."
   ]
  },
  "evc10-1": {
   answers: [
    "Marche quotidienne, ADL 6/6, MMSE 28/30 et poids stable rassurent sans exclure une maladie. Préciser durée, retentissement, sommeil, humeur et traitements. Examiner puis rechercher anémie, dysthyroïdie ou autre cause selon les signes.",
    "Maintenir la marche, associer renforcement et exercices d’équilibre. Veiller à l’alimentation, aux liens sociaux, au sommeil, aux vaccinations et à la correction des déficits sensoriels.",
    "Explorer ce qu’elle redoute à partir de l’histoire de sa mère. Expliquer les facteurs modifiables et convenir d’objectifs concrets avec un suivi de la marche et de l’autonomie."
   ]
  },
  "evc10-2": {
   answers: [
    "Escalier, trouble de l’équilibre, autonomie déjà réduite et PA basse debout sous ramipril et tamsulosine. Zolpidem 10 mg exposant à la sédation et aux chutes. La mesure debout seule ne confirme pas une hypotension orthostatique.",
    "Rechercher traumatisme crânien et lésion du genou. Mesurer PA et pouls couché puis debout, évaluer l’hydratation et les indications des médicaments. Prévoir une réduction progressive du zolpidem si prise régulière. Kinésithérapie et sécurisation des escaliers.",
    "Radiographies du genou devant ce traumatisme à 81 ans. Selon le contexte, ECG si doute sur un malaise, hémogramme, créatinine, ionogramme et glycémie. Pas d’imagerie cérébrale systématique sans signe d’appel."
   ]
  },
  "evc10-3": {
   title: "Perte de poids et polymorbidité",
   answers: [
    "Denture inadaptée, gêne arthrosique pour les courses et la préparation des repas, effets indésirables des traitements. Rechercher aussi dépression ou affection évolutive. MNA 19/30 indiquant un risque nutritionnel, sans classement possible de la sévérité.",
    "Soins dentaires et alimentation facile à mâcher, enrichie et fractionnée. Organiser une aide aux repas. Proposer des compléments si les prises restent insuffisantes. Fixer un objectif de stabilisation pondérale et revoir rapidement.",
    "Calculer IMC et pourcentage de perte à partir du poids initial. Quantifier les apports et leur durée, chercher une sarcopénie et une cause médicale. Interpréter l’albumine avec la CRP, sans poser le diagnostic sur l’albumine seule."
   ]
  },
  "evc10-4": {
   answers: [
    "Confirmer l’HTA et la tolérance au lever. Après 80 ans, repère HAS de PAS en consultation < 150 mmHg sans hypotension orthostatique. Individualiser selon fragilité, antécédent d’AVC et chutes.",
    "Vérifier mesures à domicile, observance et iatrogénie. Réévaluer le thiazidique si déplétion ou troubles ioniques. Si HTA persistante et bonne tolérance debout, discuter un IEC ou un ARA2 à faible dose selon créatinine et potassium.",
    "PA couchée et debout, malaises et chutes. Contrôler sodium, potassium et créatinine avant et une à deux semaines après toute modification pertinente, plus tôt si déshydratation."
   ]
  },
  "evc10-5": {
   answers: [
    "Addition des effets antimuscariniques de la diphénhydramine et de l’oxybutynine. Confusion centrale et défaut de contraction du détrusor. Le globe lui-même peut aggraver la confusion.",
    "Suspendre les deux produits. Confirmer et drainer sans délai la rétention aiguë. Évaluer constantes, glycémie, fonction rénale, autres causes de confusion et diurèse après drainage.",
    "Revoir l’automédication et les autres anticholinergiques. Privilégier des alternatives peu sédatives selon l’indication et la rééducation pour l’urgenturie. Contrôler reprise des mictions et cognition."
   ]
  },
  "evc11-1": {
   title: "Troubles cognitifs et annonce diagnostique",
   answers: [
    "Trouble neurocognitif possible d’origine Alzheimer, à documenter. Les tests et l’atrophie hippocampique orientent sans prouver l’étiologie. Préciser évolution et perte d’indépendance, rechercher dépression, iatrogénie et causes réversibles.",
    "Consultation mémoire, bilan étiologique et fonctionnel, maintien des activités, aides au quotidien et sécurisation des traitements. Soutien et répit de l’épouse. Aucun traitement spécifique sur les seuls scores.",
    "Informer d’abord le patient selon ses souhaits et ses capacités. Associer l’épouse avec son accord. Expliquer progressivement les résultats, ce qui reste à confirmer et les ressources disponibles. Programmer une consultation de suivi."
   ]
  },
  "evc11-2": {
   answers: [
    "Suspecter une confusion hypoactive postopératoire. Rechercher une rupture aiguë avec fluctuations et inattention, par exemple avec la CAM. CRP et hyponatrémie modérée ne suffisent pas à identifier la cause.",
    "Vérifier vigilance, SpO₂, glycémie, douleur, médicaments et constantes. Rechercher saignement, rétention, fécalome, troubles hydroélectrolytiques et infection selon l’examen. Corriger les causes, sécuriser les repas et mobiliser avec aide.",
    "Risque de dénutrition, inhalation, retard de rééducation et perte d’autonomie. Surveiller la récupération cognitive et fonctionnelle et organiser le suivi après la sortie."
   ]
  },
  "evc11-3": {
   title: "Douleur et gabapentine",
   answers: [
    "Rechercher le mécanisme de la douleur et le bénéfice réel de la gabapentine. Vérifier dose, clairance et autres sédatifs. Somnolence et chutes justifient une réduction adaptée, progressive en cas d’utilisation régulière.",
    "Pour douleur neuropathique localisée, discuter un traitement topique, notamment lidocaïne en cas de névralgie post-zostérienne. Associer mesures physiques et réadaptation. Éviter d’ajouter un autre sédatif sans réévaluation.",
    "Évaluer les traumatismes, l’équilibre, la PA au lever, la vision et l’environnement. Réévaluer précocement vigilance, douleur et capacité de marche après modification."
   ]
  },
  "evc11-4": {
   answers: [
    "Rechercher douleur aiguë, signe neurologique et cause tumorale ou infectieuse du tassement. Si fracture ostéoporotique, antalgie adaptée, mobilisation précoce et correction de la carence en vitamine D et de toute hypocalcémie.",
    "Fracture vertébrale de fragilité et T-score à −3 justifient un traitement spécifique. Rechercher une cause secondaire et vérifier le rein. Discuter un bisphosphonate adapté ou un avis spécialisé si risque très élevé.",
    "Rééducation du dos, renforcement, équilibre, sécurisation du logement, apport suffisant en protéines et calcium. Suivre taille, nouvelles douleurs rachidiennes, observance et tolérance."
   ]
  },
  "evc11-5": {
   answers: [
    "Préciser le moment et les déclencheurs des cris avec l’équipe. Chercher douleur, globe, fécalome, confusion, inconfort, peur ou perturbation du sommeil. Adapter les routines et rassurer.",
    "Réévaluer sans délai l’indication et la tolérance de l’halopéridol. Des cris isolés ne justifient pas un traitement chronique. Organiser une réduction puis un arrêt surveillé si absence d’indication. Rechercher rigidité, somnolence et risque de QT long.",
    "Informer le résident et recueillir son accord selon ses capacités. Tracer le symptôme cible, les alternatives et la date de réévaluation. Réserver un traitement de crise aux situations sévères après évaluation."
   ]
  },
  "evc12-1": {
   situation: "Mme Nguyen, 83 ans, glycémie 2,8 mmol/L. Gliclazide, metformine. MNA à 17, version non précisée.",
   answers: [
    "Hypoglycémie à 2,8 mmol/L. Si éveillée et déglutition sûre, 15 g de glucose oral, contrôle à 15 minutes et répétition si nécessaire. Sinon, glucose IV immédiat selon protocole. Suspendre le gliclazide et organiser une surveillance médicale prolongée pour récidive.",
    "Priorité à la prévention des hypoglycémies. Individualiser l’HbA1c selon le profil, par exemple ≤ 8 % si fragilité confirmée. Réévaluer la nécessité du sulfamide.",
    "Gliclazide, apport insuffisant, repas omis, insuffisance rénale ou erreur de prise à rechercher. Clarifier la version du MNA et le statut nutritionnel. La metformine seule provoque rarement une hypoglycémie."
   ]
  },
  "evc12-2": {
   answers: [
    "Suspicion d’insuffisance cardiaque congestive avec FA rapide. Évaluer immédiatement PA, perfusion, SpO₂, ECG, K et rein. Oxygène si hypoxémie, diurétique de l’anse IV si congestion. Cardioversion synchronisée si instabilité imputable à la FA.",
    "CHA₂DS₂-VA au moins 2 par l’âge. Anticoagulation indiquée sauf contre-indication. Les chutes seules ne suffisent pas à l’écarter. Vérifier type de valve, clairance, poids, interactions et facteurs hémorragiques avant choix de la dose.",
    "Échocardiographie et recherche du facteur déclenchant. Adapter traitement de l’insuffisance cardiaque et contrôle de fréquence selon FEVG et tolérance. Suivi du poids, du rein et du potassium, prévention des chutes et aide à la prise."
   ]
  },
  "evc12-3": {
   title: "Dyspnée aiguë et expectoration purulente",
   answers: [
    "Urgence respiratoire. Oxygène titré, monitorage, gaz du sang et imagerie thoracique. Cibler 88–92 % si risque d’hypercapnie en attendant les gaz. Rechercher pneumonie et sepsis. Si exacerbation de BPCO documentée, bronchodilatateurs inhalés et traitement adapté à la gravité.",
    "Hospitalisation urgente devant SpO₂ à 88 % et confusion. Rechercher épuisement, acidose et instabilité. Avis de soins critiques pour assistance ventilatoire si nécessaire.",
    "Après stabilisation, confirmer une éventuelle BPCO par spirométrie. Sevrage tabagique si besoin, vaccination, technique d’inhalation, réhabilitation respiratoire et plan d’action en cas d’aggravation."
   ]
  },
  "evc12-4": {
   answers: [
    "Incontinence mixte. Préciser la composante la plus gênante et le contexte des fuites. Le résidu de 80 mL ne suffit pas à affirmer une rétention.",
    "Calendrier mictionnel, rééducation périnéale et entraînement vésical. Traiter constipation et facteurs médicamenteux, aménager l’accès aux toilettes, éviter la restriction hydrique excessive.",
    "En cas d’urgenturie persistante, discuter un traitement de vessie hyperactive après contrôle du résidu et des contre-indications. Limiter la charge anticholinergique et surveiller la PA si bêta-3 agoniste. Aucun de ces traitements ne corrige les fuites d’effort."
   ]
  },
  "evc12-5": {
   title: "Accompagnement d’un cancer avancé",
   answers: [
    "Évaluer dyspnée, douleur et anxiété, rechercher une cause accessible au traitement. Position de confort, air frais, oxygène si hypoxémie. Si gêne réfractaire, opioïde titré selon fonction rénale, tolérance et traitement antérieur.",
    "Rechercher la volonté actuelle si le patient peut s’exprimer. Sinon, appliquer les directives anticipées selon le cadre légal. Le refus de réanimation reste compatible avec des traitements proportionnés et des soins de confort actifs.",
    "Avec son accord, expliquer aux proches les objectifs et les soins poursuivis, recueillir leurs inquiétudes et organiser le relais de l’équipe palliative."
   ]
  },
  "evc13-1": {
   answers: [
    "Amitriptyline inadaptée pour le seul sommeil en raison des effets anticholinergiques, de la sédation et de l’hypotension. Le tramadol ajoute risque de chute, constipation, convulsions et syndrome sérotoninergique.",
    "Concilier les douze médicaments, automédication incluse. Revoir indication, efficacité, fonction rénale et interactions avec STOPP/START. Programmer des réductions progressives si traitements réguliers, avec alternatives pour douleur et insomnie.",
    "Suivre vigilance, douleur, sommeil, transit, mictions et chutes. Vérifier la natrémie si tramadol poursuivi ou signes évocateurs. Rechercher un sevrage à chaque palier."
   ]
  },
  "evc13-2": {
   title: "Évaluation de l’humeur après un deuil",
   answers: [
    "GDS à 11/15 évocatrice de dépression. Confirmer par entretien, durée d’au moins deux semaines, symptômes et retentissement. Distinguer deuil et épisode dépressif. Rechercher immédiatement idées et scénario suicidaires.",
    "Proposer soutien et psychothérapie. Si épisode modéré ou sévère justifiant un médicament, discuter un ISRS comme la sertraline, introduit prudemment. Hospitalisation urgente si risque suicidaire élevé.",
    "Consultation rapprochée pour vérifier sécurité, tolérance, observance et évolution de l’humeur. Surveiller la natrémie sous ISRS et réévaluer l’efficacité après plusieurs semaines de traitement adapté."
   ]
  },
  "evc13-3": {
   title: "Hémiplégie et retour à domicile",
   answers: [
    "Évaluer transferts, marche, escaliers, autonomie, déglutition, communication, cognition et éventuelle négligence spatiale. Visite du logement par l’ergothérapeute et recueil des possibilités réelles de l’épouse.",
    "Si les transferts ou les escaliers restent dangereux, réadaptation ou solution temporaire accessible. Préparer matériel, aides humaines, kinésithérapie, soins infirmiers, suivi orthophonique selon besoins et répit de l’aidante.",
    "Si séquelle d’AVC, vérifier d’abord le mécanisme. Après infarctus cérébral, antithrombotique selon l’étiologie, traitement des facteurs vasculaires et suivi neurovasculaire. Aucun antithrombotique systématique sans connaître le type d’AVC."
   ]
  },
  "evc13-4": {
   title: "Escarre sacrée de stade III",
   answers: [
    "Décrire dimensions, profondeur, décollements, exsudat, douleur et peau autour de la plaie. Décharger immédiatement le sacrum, nettoyer et déterger si indiqué. Choisir le pansement selon le lit et l’exsudat. Évaluer et traiter la dénutrition.",
    "Aucun antibiotique systémique pour la seule présence d’une escarre ou une colonisation. En prescrire si infection invasive, cellulite extensive, ostéomyélite ou sepsis, avec prélèvements adaptés si possible sans retard de traitement.",
    "Braden 10, risque élevé. Repositionnements individualisés, support de redistribution de pression, gestion de l’humidité, décharge des talons, inspection quotidienne et suivi mesuré de la cicatrisation."
   ]
  },
  "evc13-5": {
   title: "Vaccinations en EHPAD",
   answers: [
    "Vérifier le carnet. Grippe annuelle, Covid-19 selon campagne, pneumocoque en dose unique si jamais vacciné avec préférence HAS pour le VPC21, zona par Shingrix à M0 et M2, une dose contre le VRS si non faite. Vérifier le rappel dTcaP à 65 ans puis tous les dix ans.",
    "Recueillir l’accord, organiser les campagnes collectives et tracer les doses. À 82 ans en EHPAD, proposer aussi le renouvellement Covid-19 du printemps selon les consignes de campagne. Vérifier la vaccination des professionnels.",
    "Anaphylaxie à une dose précédente ou à un composant du vaccin concerné. Reporter si maladie aiguë fébrile importante. Une BPCO stable ne contre-indique pas la vaccination."
   ]
  },
  "evc14-1": {
   title: "Évaluation de la fragilité selon Fried",
   answers: [
    "Fragilité probable. Vérifier si perte de poids involontaire, lenteur de marche et faiblesse de préhension atteignent les seuils de Fried. Trois critères sur cinq définissent la fragilité. Compléter par épuisement et activité physique.",
    "Risque accru de chute, perte d’autonomie, hospitalisation et décompensation lors d’un stress aigu. ADL 5/6 indique déjà une limitation à préciser.",
    "Évaluation gériatrique multidimensionnelle, recherche de la cause de l’amaigrissement, renforcement et équilibre supervisés, soutien nutritionnel, revue des médicaments et suivi de l’autonomie."
   ]
  },
  "evc14-2": {
   title: "Mobilité réduite et sarcopénie possible",
   answers: [
    "SPPB 8/12 indiquant une baisse des performances. Mesurer la préhension ou chronométrer cinq levers de chaise. Force basse pour une sarcopénie probable, masse musculaire basse en plus pour confirmation. Si confirmée, le SPPB indique ici la sévérité.",
    "Renforcement progressif des membres inférieurs, travail des transferts et de l’équilibre, activité adaptée. Corriger la dénutrition ou les carences après évaluation et rechercher les causes de faiblesse.",
    "Faciliter le lever sans les bras et sécuriser la marche. Suivre le temps des cinq levers, la vitesse de marche, le SPPB, les chutes et les activités quotidiennes."
   ]
  },
  "evc14-3": {
   answers: [
    "Syncope cardiaque probable sur bloc atrioventriculaire du deuxième degré de type Mobitz II. Le bêtabloquant peut l’aggraver ou révéler un trouble conductif sous-jacent. Rechercher aussi une cardiopathie structurelle devant la syncope d’effort.",
    "Suspendre le bêtabloquant, surveiller en continu et solliciter la cardiologie en urgence. Corriger les causes réversibles. En cas d’instabilité, stimulation externe immédiate puis temporaire si nécessaire. Stimulateur définitif si absence de cause réversible.",
    "Hospitalisation monitorée avec matériel de stimulation disponible, prévention des chutes et absence de conduite jusqu’à réévaluation médicale. Ne pas attendre une nouvelle syncope pour agir."
   ]
  },
  "evc14-4": {
   answers: [
    "Hypernatrémie avec déficit en eau probable dans le contexte de canicule. Évaluer hydratation extracellulaire, vigilance, température, glycémie, rein, diurèse et capacité à boire. Éliminer un coup de chaleur.",
    "Si hypovolémie menaçante, restaurer d’abord la perfusion par cristalloïde isotonique. Puis eau orale si déglutition sûre ou glucose à 5 % IV, calcul selon poids et pertes. Si durée inconnue, baisse de sodium ≤ 10 mmol/L en 24 h avec contrôles rapprochés.",
    "Organiser boissons régulières et aide pour boire, accès à un lieu frais, contrôle des prises et surveillance clinique. Réévaluer le diurétique selon hydratation et indication, sans arrêt automatique à chaque canicule."
   ]
  },
  "evc14-5": {
   title: "Fracture du poignet en EHPAD",
   answers: [
    "Évaluer peau, sensibilité du territoire médian et perfusion distale. Antalgie, radiographies, avis orthopédique urgent pour réduction et immobilisation, avec contrôle radiologique et neurovasculaire. Décision chirurgicale selon stabilité et besoins fonctionnels.",
    "Si fracture de faible énergie, revoir traitement antérieur, observance, densitométrie et causes secondaires. Corriger déficits en calcium et vitamine D et choisir un traitement anti-ostéoporotique selon risque et fonction rénale.",
    "MMSE 23/30 à interpréter selon le niveau antérieur, la douleur et le contexte. Prévenir la confusion et adapter l’aide aux repas, à l’habillage et à la marche avec un poignet immobilisé. Informer l’équipe des signes de compression sous plâtre."
   ]
  }
 };
 for(const a of archives.flat()){
  if(a.official || !Object.hasOwn(shortCases, a.id))continue;
  const row=shortCases[a.id];
  if(a.questions?.length!==row.answers.length){
   // Une évolution des données ne doit jamais décaler les réponses du dossier.
   console.warn('Cas à réviser, questions modifiées',a.id);
   a.questions=[];
   continue;
  }
  a.title=row.title||a.title||a.titre;
  if(row.situation)a.situation=row.situation;
  delete a.juryTips;
  a.questions.forEach((q,i)=>{
   if(row.prompts?.[i])q.q=row.prompts[i];
   q.a=row.answers[i];
   if('answer' in q)q.answer=q.a;
  });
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
