// Entraînements originaux. Les indices justes restent attachés à chaque vignette.
const Training=(()=>{
const refs={
 confusion:['HAS · Confusion aiguë','https://www.has-sante.fr/jcms/c_819557/fr/confusion-aigue-chez-la-personne-agee-prise-en-charge-initiale-de-l-agitation'],
 loperamide:['RCP · Lopéramide','https://base-donnees-publique.medicaments.gouv.fr/medicament/62179122/extrait'],
 retention:['Collège d’urologie · Rétention aiguë d’urine','https://www.urofrance.org/lafu-academie/formation-du-college/referentiel-du-college-durologie-6eme-edition/chapitre-20-item-347-retention-aigue-durine/'],
 sarcopenie:['Consensus européen EWGSOP2 · Sarcopénie','https://pmc.ncbi.nlm.nih.gov/articles/PMC6322506/'],
 directives:['CSP · Art. L1111-11 et L1111-12','https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006072665/LEGISCTA000006185256/'],
 obstination:['CSP · Art. L1110-5-1','https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000054137468'],
 apa:['Service Public · APA','https://www.service-public.gouv.fr/particuliers/vosdroits/F10009'],
 gir:['Service Public · Groupes GIR','https://www.service-public.gouv.fr/particuliers/vosdroits/F1229'],
 eligibilite:['Code électoral · Art. L230','https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006353545'],
 prescription:['HAS · Prescription chez la personne âgée','https://www.has-sante.fr/upload/docs/application/pdf/2009-01/lettre_has_15.pdf'],
 oxybutynine:['RCP · Oxybutynine','https://base-donnees-publique.medicaments.gouv.fr/medicament/60620486/extrait'],
 warfarine:['RCP · Warfarine','https://base-donnees-publique.medicaments.gouv.fr/medicament/64631925/extrait'],
 hemovigilance:['DGS · Hémovigilance','https://bulletins-officiels.social.gouv.fr/instruction-ndeg-dgspp42026173-du-26-novembre-2026-relative-aux-recommandations-pratiques-pour-linvestigation-en-cas-de-suspicion-dinfections-bacteriennes-transmises-par-la-transfusion-ibtt'],
 ica:['ESC · Insuffisance cardiaque aiguë','https://doi.org/10.1093/eurheartj/ehab368'],
 sodium:['Collège de néphrologie · Hyponatrémie','https://manuel.cuen.fr/hyponatremie-hypernatremie/'],
 sodiumAigu:['Recommandations européennes · Hyponatrémie symptomatique','https://academic.oup.com/ndt/article/29/suppl_2/i1/1904943'],
 tutelle:['Code civil · Art. 441','https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000030253950'],
 protection:['Service Public · Protection juridique','https://www.service-public.gouv.fr/particuliers/vosdroits/N155'],
 dxa:['GRIO · Ostéodensitométrie','https://www.grio.org/fiches-du-grio-pdf.php?id=1'],
 douleur:['SFETD · Douleurs neuropathiques','https://pubmed.ncbi.nlm.nih.gov/32276788/'],
 transfusion:['HAS · Transfusion de globules rouges','https://www.has-sante.fr/jcms/c_1349939/fr/transfusions-de-globules-rouges-homologues-produits-indications-alternatives'],
 chute:['HAS · Chutes répétées','https://www.has-sante.fr/jcms/c_793371/fr/evaluation-et-prise-en-charge-des-personnes-agees-faisant-des-chutes-repetees'],
 nutrition:['HAS · Dénutrition à partir de 70 ans','https://www.has-sante.fr/jcms/p_3165944/fr/diagnostic-de-la-denutrition-chez-la-personne-de-70-ans-et-plus'],
 tc:['NICE · Traumatisme crânien, NG232','https://www.nice.org.uk/guidance/ng232/chapter/recommendations'],
 avk:['HAS · Accidents des antivitamines K','https://www.has-sante.fr/jcms/c_682188/'],
 cardio:['HAS · Insuffisance cardiaque','https://www.has-sante.fr/jcms/c_1242983/fr/guide-parcours-de-soins-de-l-insuffisance-cardiaque'],
 diab:['Assurance Maladie · Glycémie','https://www.ameli.fr/assure/sante/themes/diabete-adulte/diabete-symptomes-evolution/acido-cetose-hypoglycemie-hyperglycemie'],
 rein:['Notice professionnelle · Metformine','https://base-donnees-publique.medicaments.gouv.fr/medicament/67335269/extrait'],
 ris:['Notice professionnelle · Risperdal','https://base-donnees-publique.medicaments.gouv.fr/medicament/65335345/extrait'],
 esc:['Notice professionnelle · Seroplex','https://base-donnees-publique.medicaments.gouv.fr/medicament/65503782/extrait'],
 zol:['Notice professionnelle · Stilnox','https://base-donnees-publique.medicaments.gouv.fr/medicament/63179285/extrait'],
 bzd:['HAS · Arrêt des benzodiazépines','https://www.has-sante.fr/jcms/c_2038262/fr/'],
 droit:['Service Public · Sauvegarde de justice','https://www.service-public.gouv.fr/particuliers/vosdroits/F2075']
};
const list=[];
function vignette(title,context,chapter,ref,game,items){
 const key=game+'-'+list.length;
 for(const [question,options,right,why,source] of items){
  list.push({id:key+'-'+list.length,category:'cas',chapter:'ch'+chapter,game,title,context,question,options:options.split('|'),right:right.split('').map(Number),why,source:'Cas original · entraînement',ref:refs[source||ref]});
 }
}
vignette('Changement nocturne','Mme Petit, 79 ans, a des troubles de mémoire connus. Depuis hier soir, elle appelle sans cesse, perd le fil et ne reconnaît plus sa chambre. À midi, elle répondait normalement.',11,'confusion','mixed',[
 ['Quelle hypothèse faut-il explorer en priorité ?','Une confusion aiguë sur trouble neurocognitif|La progression habituelle de la maladie en une nuit|Une insomnie isolée','0','La rupture récente, les fluctuations et le trouble de l’attention imposent une recherche urgente de cause. Demander à l’entourage comment elle était avant.'],
 ['Le dépistage de la confusion était négatif à midi. Comment l’interpréter ?','Il élimine la confusion au cours des 24 heures|Refaire l’évaluation lors des signes et interroger l’équipe de nuit|Mesurer uniquement la mémoire à long terme','1','Un examen isolé peut manquer une fluctuation. Vérifier attention, vigilance, pensée et chronologie au moment des symptômes.'],
 ['Quelles données recherchent une cause immédiatement corrigeable ?','Glycémie capillaire et saturation en oxygène|Dernières mictions, douleur et transit|Modification récente du traitement|Score de mémoire comme seul bilan','012','Contrôler les constantes, examiner et revoir les prises réelles. Un score de mémoire ne détecte ni hypoglycémie ni rétention urinaire.'],
 ['Quelles mesures permettent de limiter la désorientation ?','Restituer les lunettes et les appareils auditifs|Réorienter calmement avec des repères familiers|Éviter tous les contacts avec les proches|Assurer un environnement calme le soir','013','Corriger les déficits sensoriels et les facteurs déclenchants. Préserver le sommeil et le contact avec les proches.']
]);
vignette('Retour à domicile','Mme Leroy, 85 ans, suivie pour insuffisance cardiaque, a pris 2 kg en trois jours. Ses deux chevilles gonflent. Elle respire mal au repos et doit dormir assise. Sa fraction d’éjection ventriculaire gauche est de 38 %.',2,'cardio','fluid',[
 ['Quel syndrome rend le mieux compte de cette évolution ?','Une décompensation cardiaque avec congestion|Une insuffisance veineuse isolée|Une déshydratation isolée','0','Dyspnée de repos, gêne en position couchée, prise de poids et œdèmes orientent vers une congestion. La dyspnée au repos appelle une évaluation urgente.'],
 ['Que recueillir sans attendre devant cette dyspnée ?','Fréquence respiratoire et saturation en oxygène|Pression artérielle, pouls et état de conscience|Capacité à marcher six minutes avant de décider|Signes de lutte et de mauvaise perfusion','013','Alerter immédiatement et évaluer la gravité respiratoire et circulatoire. Le test d’effort est inadapté à cette phase.'],
 ['Après modification du diurétique, quels éléments suivent son efficacité et sa tolérance ?','Poids, gêne respiratoire, œdèmes et diurèse|Pression artérielle et vertiges au lever|Créatinine, sodium et potassium|Un dosage isolé du cholestérol','012','La décongestion doit améliorer les symptômes. Chercher aussi hypotension, insuffisance rénale et troubles du sodium ou du potassium.'],
 ['Quelle donnée impose de réagir rapidement après sa sortie ?','Disparition progressive des œdèmes|Poids stable et respiration habituelle|Retour de la dyspnée au repos avec prise de poids rapide','2','Organiser une évaluation urgente. Transmettre le poids de référence, sa variation, les constantes et les prises de médicaments.']
]);
vignette('Après le petit-déjeuner','Un homme de 85 ans sous antivitamine K a heurté sa tête en tombant. Il parle normalement. Les fonctions vitales sont stables.',12,'tc','trauma',[
 ['Quels éléments consigner lors des examens neurologiques successifs ?','Ouverture des yeux, réponse verbale et réponse motrice|Taille et réactivité des deux pupilles|Symétrie des mouvements des membres|Score de fragilité seul','012','Noter les trois composantes de Glasgow et l’heure, les pupilles et la motricité. Les comparer aux examens précédents avec les constantes.'],
 ['Quelle exploration recherche directement une hémorragie intracrânienne ?','Un électroencéphalogramme|Un scanner cérébral sans injection|Une mesure de la coagulation seule','1','Une vigilance préservée ne suffit pas pour rassurer sous anticoagulant. Le bilan de coagulation complète l’imagerie.'],
 ['Il devient somnolent avec une pupille dilatée et moins réactive. Quelles actions sont urgentes ?','Prévenir l’équipe d’urgence et réévaluer respiration et circulation|Répéter l’examen neurologique et accélérer le scanner|Attendre la prochaine surveillance programmée|Transmettre le traitement et l’heure de la dégradation','013','Une anomalie pupillaire nouvelle ou une baisse de vigilance impose une réévaluation immédiate. Assurer les fonctions vitales en parallèle de l’imagerie et de l’avis spécialisé.'],
 ['Un saignement intracrânien est confirmé sous antivitamine K. Quelle conduite spécifique ?','Attendre quelques jours après arrêt du médicament|Suspendre et organiser immédiatement la réversion par concentré de complexe prothrombinique et vitamine K selon protocole|Diminuer de moitié la prise du soir','1','C’est une hémorragie grave. Associer surveillance neurologique, contrôle de la coagulation après réversion et avis spécialisé urgent.','avk']
]);
vignette('Deux chutes cette semaine','Une femme de 87 ans a passé trois heures au sol. Elle décrit des vertiges au lever et prend un hypnotique. À l’arrivée, elle ne présente pas de douleur localisée ni de déficit neurologique.',12,'chute','wardfall',[
 ['Quel bilan cible particulièrement le temps prolongé au sol ?','Enzymes musculaires (créatine kinase), créatinine, potassium|Cholestérol et triglycérides|Hormones thyroïdiennes seules','0','La compression musculaire peut provoquer une rhabdomyolyse, une hyperkaliémie et une atteinte rénale. Contrôler aussi diurèse, température et peau.'],
 ['Avant tout test de marche, quels éléments doivent être vérifiés ?','Douleur, déformation ou impotence évocatrice de fracture|Tolérance hémodynamique et neurologique|Malaise ou perte de connaissance|Capacité à monter un étage sans surveillance','012','Écarter une complication aiguë et rechercher un malaise. Les tests fonctionnels viennent ensuite, en sécurité.'],
 ['Après stabilisation, sa pression passe de 148/82 couchée à 120/70 mmHg après une minute debout avec vertiges. Quelle interprétation ?','Variation physiologique sans conséquence|Hypotension orthostatique symptomatique|Hypertension permanente démontrée','1','La baisse est de 28 et 12 mmHg. Une chute d’au moins 20 en systolique ou 10 en diastolique dans les trois minutes est significative. Sécuriser la patiente.'],
 ['Quelles interventions réduisent le risque de récidive ?','Analyser les médicaments et leurs horaires|Travailler la force et l’équilibre en sécurité|Vérifier chaussage, vue et obstacles à domicile|Restreindre durablement les déplacements','012','Établir un plan individualisé avec réévaluation. L’immobilité aggrave la perte de force et la peur de tomber.']
]);
vignette('Repas décalé','Mme Roy, 81 ans, diabétique sous insuline, est en sueur et tremble après un repas décalé. Elle est consciente, coopérante et avale normalement. Glycémie capillaire à 0,54 g/L.',2,'diab','sugar',[
 ['Quelle intervention est prioritaire ?','Administrer 15 g de sucre rapide par voie orale|Attendre le bilan sanguin de demain|Administrer un complément d’insuline','0','Le seuil de 0,70 g/L est franchi. Interrompre l’activité, resucrer sans tarder puis recontrôler.'],
 ['Quand recontrôler la glycémie après resucrage oral ?','À jeun le lendemain|Dans environ quinze minutes|Après deux heures seulement','1','Répéter le resucrage si la glycémie reste inférieure à 0,70 g/L et si la déglutition est sûre. Alerter en cas de persistance ou de gravité.'],
 ['Que change une perte de conscience ?','Passer à une boisson sucrée|Protéger les voies aériennes et appeler immédiatement les secours|Renoncer à toute prise orale|Contrôler la respiration','123','Le risque de fausse route interdit la voie orale. Prise en charge urgente et correction par voie adaptée selon le protocole.']
]);
vignette('Gastro-entérite','Un patient de 78 ans sous metformine présente des diarrhées profuses, des vomissements et une baisse des urines depuis deux jours.',16,'rein','metformin',[
 ['Comment adapter la metformine en attendant le bilan urgent ?','Poursuivre la dose habituelle|Suspendre temporairement en raison de la déshydratation|Doubler pour compenser les vomissements','1','La déshydratation expose à une dégradation rénale et à une accumulation de metformine. Évaluer le patient rapidement.'],
 ['Quels paramètres contrôler en priorité ?','Diurèse et état d’hydratation|Ionogramme, créatinine comparée à sa valeur habituelle et glycémie|Hémoglobine glyquée seule|Pression artérielle et signes de mauvaise perfusion','013','Chercher une insuffisance rénale aiguë et des troubles hydroélectrolytiques. Une estimation du débit de filtration est peu fiable en phase instable.'],
 ['Après récupération, le débit de filtration glomérulaire reste stable à 25 mL/min. Que décider ?','Reprendre automatiquement à demi-dose|Reprendre à la dose initiale|Ne pas reprendre la metformine et réévaluer le traitement','2','La metformine est contre-indiquée au-dessous de 30 mL/min. Choisir une stratégie adaptée à la fonction rénale et au risque d’hypoglycémie.']
]);
vignette('Retour de pneumologie','Mme Y., 82 ans, est passée de 70 à 65 kg en un mois après une pneumonie. Elle mange moins de la moitié de ses repas depuis dix jours. Son indice de masse corporelle est de 24 kg/m².',14,'nutrition','weight',[
 ['Quelle perte de poids relative retenir, arrondie au dixième ?','7,1 %|7,7 %|5,0 %','0','Diviser les 5 kg perdus par les 70 kg initiaux, puis multiplier par 100.'],
 ['Quels éléments permettent de retenir la dénutrition ici ?','La perte de poids d’au moins 5 % en un mois|La diminution des prises de plus de moitié pendant plus d’une semaine|L’indice de masse corporelle de 24 à lui seul|La seule présence d’une albumine basse','01','Il faut associer un critère physique et un critère causal. Un indice normal ne suffit pas à exclure le diagnostic.'],
 ['Une fois le diagnostic posé, quelle donnée suffit pour classer la dénutrition comme sévère à cet âge ?','Une perte de 6 % en un mois|Une albuminémie à 28 g/L|Un indice de masse corporelle de 21 kg/m²','1','Le seuil de sévérité pour l’albumine est de 30 g/L ou moins. Interpréter le résultat avec le contexte inflammatoire.'],
 ['Quels éléments suivre après mise en place de repas enrichis ?','Quantités consommées et tolérance|Poids dans des conditions comparables|Force et autonomie|Albumine quotidienne comme seul suivi','012','Mesurer ce qui est réellement mangé. Rechercher un obstacle buccal, digestif ou une difficulté de déglutition et adapter les apports.']
]);
vignette('Une demande de traitement','Mme R., 82 ans, a une maladie d’Alzheimer modérée. Les agressions physiques persistent malgré les mesures adaptées. Les causes somatiques ont été traitées. Un danger persiste pour son entourage.',16,'ris','p0',[
 ['Dans quel cadre peut-on envisager la rispéridone ?','Pour chaque réveil nocturne|Pour une agressivité persistante avec risque de préjudice malgré des mesures non médicamenteuses adaptées|En prévention systématique à l’entrée en institution','1','Seulement après évaluation individualisée des risques et des contre-indications, pour une durée courte et avec une cible de suivi.'],
 ['La solution orale à 1 mg/mL est retenue après vérifications. Quel schéma initial correspond à cette indication ?','0,25 mg deux fois par jour|1 mg deux fois par jour|0,25 mg chaque heure si agitation','0','Chaque prise initiale correspond à 0,25 mL avec le dispositif adapté. Ne pas convertir arbitrairement en gouttes.'],
 ['Quelles précautions retenir dans cette indication ?','Réévaluer fréquemment le bénéfice sur les agressions|Surveiller somnolence, chutes et raideur|Surveiller tout signe vasculaire cérébral|Prévoir d’emblée un traitement continu de six mois','012','Durée maximale de six semaines dans cette indication. Réévaluer avant ce terme, notamment en cas d’effet indésirable ou de perte de bénéfice.']
]);
vignette('Début de traitement','Un épisode dépressif caractérisé est confirmé à 74 ans. Le risque suicidaire est évalué. Après examen des comorbidités et des interactions, l’escitalopram a été retenu.',10,'esc','adjust',[
 ['Quel schéma oral de départ retenir après 65 ans ?','5 mg une fois par jour|20 mg le premier jour|10 mg matin et soir','0','La dose initiale recommandée après 65 ans est de 5 mg par jour. Une augmentation éventuelle à 10 mg dépend de la réponse individuelle.'],
 ['À la deuxième semaine apparaissent confusion et instabilité sous diurétique associé. Quelle anomalie rechercher rapidement ?','Une variation isolée du cholestérol|Une hyponatrémie|Une augmentation isolée de l’acide urique','1','Contrôler le sodium et rechercher aussi les autres causes de confusion. Réévaluer rapidement les médicaments associés.'],
 ['Le patient a une cardiopathie et une hypokaliémie. Que vérifier avant toute augmentation ?','Le rythme et l’intervalle QT sur l’électrocardiogramme|Les médicaments associés allongeant le QT|Les concentrations de potassium et de magnésium|La seule date du dernier renouvellement','012','Corriger les troubles ioniques et réévaluer les contre-indications. Une association avec un médicament qui allonge le QT est contre-indiquée.']
]);
vignette('Troubles du sommeil','Une patiente de 79 ans demande à renouveler automatiquement un hypnotique. Elle est tombée deux fois cette année.',16,'bzd','p3',[
 ['Que reconstituer avant toute décision ?','Doses et prises réelles, y compris les prises nocturnes|Durée et autres médicaments sédatifs|Vigilance le matin et lien temporel avec les chutes|Uniquement le nom de la marque','012','Identifier le problème de sommeil et évaluer le bénéfice, la dépendance et les effets indésirables.'],
 ['Elle prend une benzodiazépine chaque soir depuis plusieurs mois. Quelle démarche privilégier si l’arrêt est indiqué ?','Arrêt brutal dès ce soir|Diminution progressive concertée avec suivi|Remplacement automatique par deux hypnotiques','1','Individualiser le rythme, accompagner le sommeil et surveiller les signes de sevrage.'],
 ['Dans une autre situation, une insomnie occasionnelle sévère justifie exceptionnellement le zolpidem chez un sujet âgé après vérifications. Combien de comprimés sécables à 10 mg pour la dose usuelle gériatrique au coucher ?','Un entier|Un demi|Deux','1','5 mg correspondent à un demi-comprimé. Une seule prise, sans nouvelle administration la même nuit. Prudence devant le risque de chute.','zol']
]);
// Adaptations pédagogiques identifiées dans les deux lecteurs. Les libellés de
// l’édition sont les clés de rapprochement, pas les positions dans une page.
const revisions={
 ch18:{
  'DP 7 · Q5':{
   stem:'Après une chute avec traumatisme dorsal, M. D. a une douleur à la pression des épineuses, une température à 37,9 °C et un souffle aortique connu. Quels examens complémentaires demandez-vous parmi les propositions suivantes ?',ref:refs.chute
  },
  'DP 9 · Q6':{
   stem:'Après une somnolence marquée, vous suspendez la lévomépromazine prescrite pour agitation. Quarante-huit heures plus tard, le patient présente un pic fébrile. Quelles hypothèses faut-il envisager selon l’examen clinique ?',
   answer:'A, B, C, D, E.',ref:['RCP · Lévomépromazine','https://base-donnees-publique.medicaments.gouv.fr/medicament/68270422/extrait']
  },
  'DP 10 · Q4':{
   options:{A:'le patient a une intolérance orthostatique symptomatique sans hypotension orthostatique classique documentée',C:'une dysautonomie est à rechercher'},
   ref:['HAS · Pression artérielle à l’orthostatisme','https://www.has-sante.fr/jcms/c_2059286/fr/prise-en-charge-de-l-hypertension-arterielle-de-l-adulte']
  },
  'DP 11 · Q2':{
   options:{E:'une saturation basse de la transferrine avec ferritine normale peut évoquer une carence fonctionnelle en contexte inflammatoire'},
   ref:['HAS · Bilan martial en contexte inflammatoire','https://www.has-sante.fr/upload/docs/application/pdf/2026-06/rapport_coeff_sat_transferrine_inflammation_me.pdf']
  },
  'DP 11 · Q4':{
   options:{B:'ondes T négatives diffuses anciennes et inchangées',C:'fibrillation atriale de survenue récente',E:'sous-décalage récent du segment ST compatible avec une ischémie'},
   ref:['ESC · Signes d’ischémie myocardique','https://academic.oup.com/eurheartj/article/33/20/2551/447556']
  },
  'DP 13 · Q8':{
   options:{A:'arrêt définitif d’emblée de la nutrition entérale'},
   ref:['HAS · Position d’une sonde nasogastrique','https://www.has-sante.fr/jcms/p_3367515/fr/flash-securite-patient-changement-de-sonde-naso-gastrique-une-mauvaise-position-et-c-est-la-reanimation']
  },
  'DP 18 · Q3':{
   options:{D:'si son autonomie correspond aux GIR 5 ou 6, la patiente n’est pas éligible à l’APA'},ref:refs.apa
  },
  'DP 20 · Q7':{
   stem:'Pendant le deuxième concentré de globules rouges, la patiente présente une dyspnée et une fièvre à 39 °C. Après arrêt immédiat de la transfusion, quelles causes de fièvre ou de dyspnée aiguë devez-vous rechercher dans ce contexte ?',
   answer:'A, C, D, E.',ref:['Société canadienne du sang · Réactions transfusionnelles','https://professionaleducation.blood.ca/en/transfusion/clinical-guide/transfusion-reactions']
  },
  'DP 1 · Q4':{
   stem:'Le médecin a prescrit du lopéramide. Quel est son effet recherché et quels effets indésirables figurent dans son RCP ?',
   options:{C:'un myosis est possible, notamment en cas de surdosage',E:'il peut provoquer une rétention urinaire'},
   answer:'A, C, D, E. — Le lopéramide ralentit le transit par une action opioïde périphérique. Des nausées sont fréquentes. Un myosis et une rétention urinaire sont notamment décrits lors de surdosages.',ref:refs.loperamide
  },
  'DP 1 · Q5':{
   stem:'Le lopéramide vient d’être introduit. Quelle hypothèse retenir sur le déclenchement de la confusion ?',
   options:{D:'un rôle du lopéramide est à rechercher'},
   answer:'D. — Vérifier toutes les prises, y compris le tramadol au long cours. Rechercher aussi une déshydratation, un trouble ionique et une infection. Plusieurs causes peuvent coexister.',ref:refs.confusion
  },
  'DP 2 · Q1':{
   stem:'Quel changement urinaire récent doit faire suspecter des mictions par regorgement ?',
   options:{B:'introduction d’un médicament anticholinergique'},
   answer:'D. — Des fuites récentes peuvent masquer une rétention. Rechercher un globe, avec mesure échographique du volume vésical en cas de doute.',ref:refs.retention
  },
  'DP 2 · Q3':{
   options:{D:'infection ancienne guérie sans séquelle',E:'prise de tramadol'},
   answer:'B, C, E. — Les anticholinergiques et les opioïdes favorisent la rétention. Rechercher aussi un obstacle, notamment un fécalome.',ref:refs.retention
  },
  'DP 2 · Q4':{
   stem:'La rétention sur hypertrophie prostatique est confirmée. Quel bilan initial réaliser sans retarder le drainage ?',
   options:{A:'créatininémie et ionogramme sanguin',C:'ECBU après drainage',D:'échographie du haut appareil systématique avant drainage'},
   answer:'A, C. — Drainer sans délai. Évaluer la fonction rénale et rechercher une infection. Une fièvre ou une insuffisance rénale aiguë justifie une échographie du haut appareil.',ref:refs.retention
  },
  'DP 2 · Q5':{
   stem:'Quelle technique permet de vider immédiatement la vessie sans laisser de matériel en place, si le sondage urétral est possible ?',
   answer:'E. — Le sondage aller-retour répond à cette contrainte. Le choix de la voie et de la durée du drainage dépend de la cause et du patient. Surveiller la diurèse et le risque de récidive.',ref:refs.retention
  },
  'DP 12 · Q2':{
   stem:'Sans poussée d’insuffisance cardiaque depuis un an, que montrent à elles seules les pesées à six mois d’intervalle ?',
   options:{A:'une perte de 11,7 % en six mois, critère phénotypique de dénutrition',B:'une perte de poids suffisante pour classer la dénutrition comme sévère',D:'une diminution certaine de la masse maigre',E:'une diminution certaine de la masse grasse'},
   answer:'A. — Sept kilos perdus sur 60 représentent 11,7 %. Rechercher un critère étiologique associé. Le seuil de sévérité sur six mois est de 15 %. Le poids seul ne précise pas la composition corporelle.',ref:refs.nutrition
  },
  'DP 12 · Q4':{
   options:{C:'évaluer les apports et commencer dès maintenant une prise en charge nutritionnelle adaptée'},
   answer:'A, C. — Rechercher la cause et intervenir sur les apports en parallèle. Suivre le poids, les ingesta et la tolérance.',ref:refs.nutrition
  },
  'DP 12 · Q5':{
   stem:'La dénutrition est confirmée. Quels dosages permettent de classer sa sévérité et de préciser le contexte inflammatoire ?',
   answer:'C, D. — L’albuminémie ≤ 30 g/L est un critère de sévérité. La CRP renseigne sur l’inflammation. Ni l’albumine ni la préalbumine ne suffisent au diagnostic.',ref:refs.nutrition
  },
  'DP 13 · Q2':{
   stem:'Quels éléments associer pour confirmer une sarcopénie selon le consensus européen EWGSOP2 ?',
   options:{E:'masse musculaire basse mesurée par absorptiométrie biphotonique (DXA)'},
   answer:'C, E. — La force diminuée rend la sarcopénie probable. La baisse de la quantité ou de la qualité musculaire la confirme. Une mauvaise performance physique indique une forme sévère.',ref:refs.sarcopenie
  },
  'DP 15 · Q6':{
   stem:'Après la fracture du col fémoral de son mari, la patiente entre en hébergement temporaire. Elle dort mal, déambule, tente de sortir et devient agressive. En l’absence de danger immédiat, que retenir en première intention ?',
   options:{C:'introduire systématiquement un ISRS',D:'donner d’emblée une benzodiazépine',E:'prescrire systématiquement un neuroleptique'},
   answer:'A, B. — Sécuriser et rassurer. Rechercher une confusion et ses causes, notamment douleur, globe, fécalome, infection ou médicament. Restaurer les repères et réévaluer avant tout psychotrope.',ref:refs.confusion
  },
  'DP 18 · Q7':{
   options:{B:'l’impossibilité de communiquer suffit à autoriser l’arrêt d’un traitement vital sans procédure collégiale',D:'l’ancienneté des directives anticipées suffit à faire primer l’avis de la famille'},
   answer:'E. — Les directives sont révisables et révocables à tout moment. Elles s’imposent, sauf urgence vitale le temps de l’évaluation ou directives manifestement inappropriées ou non conformes à la situation médicale. Dans ce dernier cas, une procédure collégiale est requise.',ref:refs.directives
  },
  'DP 20 · Q8':{
   options:{D:'faire adresser la poche et sa tubulure au laboratoire habilité selon le protocole d’hémovigilance'},
   answer:'B, C, D. — Arrêter la transfusion, conserver un abord veineux, évaluer et traiter les défaillances. Alerter le service transfusionnel et l’hémovigilance. Faire des hémocultures chez la patiente. Confier l’analyse du produit au laboratoire.',ref:refs.hemovigilance
  }
 },
 ch19:{
  'KFP 7 · B':{
   answer:'4, 5, 6, 7.',ref:['RCP · Ramipril et hyponatrémie','https://base-donnees-publique.medicaments.gouv.fr/medicament/65578557/extrait']
  },
  'KFP 2 · A':{
   options:{1:'surveiller la SpO₂ et administrer de l’oxygène si elle passe sous 90 %',3:'injecter systématiquement un bolus de nitrés IV pour une PAS de 110 mmHg',8:'ventilation non invasive systématique, même sans détresse respiratoire'},
   answer:'1, 5, 6, 11. — Traiter la congestion et rechercher le facteur déclenchant. À 110 mmHg de pression systolique, un bolus de nitrés expose à une hypotension. Évaluer rapidement le besoin de ventilation non invasive en cas de détresse respiratoire.',ref:refs.ica
  },
  'KFP 2 · B':{
   stem:'Hb à 7 g/dL, VGM à 78 fL. L’ECG montre une fibrillation atriale connue et des ondes T négatives en DII, DIII et aVF. Quels facteurs aigus sont ici documentés ou à rechercher en priorité ?',
   options:{3:'modification récente du traitement favorisant une décompensation',8:'fibrillation atriale chronique à fréquence stable, sans modification récente',9:'complication ischémique du stent'},
   answer:'2, 3, 5, 9, 10. — L’anémie est documentée. Évaluer sans délai une ischémie par ECG et troponines. Rechercher également une infection ou un changement de traitement. Les ondes T seules ne prouvent pas un infarctus.',ref:refs.ica
  },
  'KFP 7 · A':{
   stem:'Deux jours plus tard, le patient est adressé aux urgences pour confusion. Quel trouble électrolytique lié à l’association du thiazidique et de l’ISRS faut-il rechercher en priorité ?',
   options:{10:'hyperkaliémie'},
   answer:'3. — Confusion, nausées et vomissements après introduction d’un ISRS sous thiazidique imposent de vérifier la natrémie en urgence. Le mécanisme reste à déterminer.',ref:refs.sodium
  },
  'KFP 7 · C':{
   stem:'La natrémie est à 120 mmol/L sous thiazidique et ISRS. Le patient est confus, sans signe clinique de surcharge ni de déshydratation. Quelle prise en charge immédiate proposer ?',
   options:{1:'prise en charge urgente en secteur surveillé et contrôles rapprochés de la natrémie',3:'suspendre le thiazidique et l’ISRS',5:'restriction hydrique seule, puis contrôle dans 48 h',6:'NaCl hypertonique à 3 % IV sous surveillance spécialisée si les symptômes sont imputables à l’hyponatrémie'},
   answer:'1, 3, 6. — L’hyponatrémie symptomatique est une urgence. Surveiller l’état neurologique, la diurèse et la natrémie pour éviter une correction trop rapide. Préciser le mécanisme par le bilan sanguin et urinaire avant de conclure à un SIADH.',ref:refs.sodiumAigu
  }
 },
 ch20:{
  'QRM 11':{
   options:{E:'effondrement de la fluence verbale avec retentissement sur le quotidien'},ref:['Vieillissement et fluence verbale','https://pubmed.ncbi.nlm.nih.gov/26299188/']
  },
  'QRM 28':{
   stem:'Quelles manifestations ou complications peuvent être associées à une presbyacousie chez une femme de 75 ans ?',
   answer:'A, B, C, D, E.',ref:['Étude ACHIEVE · Audition et chutes','https://pubmed.ncbi.nlm.nih.gov/40441816/']
  },
  'QRM 30':{
   options:{B:'les aides auditives conventionnelles sont proposées en première intention lorsque l’appareillage est indiqué',C:'une perte auditive moyenne supérieure à 30 dB est un critère d’appareillage'},
   ref:['Légifrance · Critères d’appareillage auditif','https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000037615111']
  },
  'QRM 31':{
   options:{B:'une tache sombre au centre du champ visuel peut en être un signe d’alerte'},
   ref:['Assurance Maladie · DMLA','https://www.ameli.fr/assure/sante/themes/dmla/symptomes-diagnostic']
  },
  'QRM 47':{
   answer:'A, D, E.',ref:['Assurance Maladie · Douleur projetée au genou','https://www.ameli.fr/assure/sante/themes/arthrose-hanche/symptomes-diagnostic']
  },
  'QRU 22':{
   options:{D:'personne confinée au fauteuil, dont les capacités mentales restent en partie préservées, dépendante pour la plupart des actes courants'},
   answer:'D. — Le GIR 2 comprend aussi les personnes encore mobiles avec une altération des fonctions mentales imposant une surveillance permanente. Le profil C correspond au GIR 1.',ref:refs.gir
  },
  'QRM 23':{
   stem:'Que retenir de la grille AGGIR et de l’allocation personnalisée d’autonomie (APA) en France ?',
   options:{E:'les ressources de la personne interviennent dans le calcul de sa participation financière'},
   answer:'A, E. — L’APA concerne les personnes de 60 ans ou plus résidant en France de façon stable et régulière, en GIR 1 à 4, à domicile ou en établissement. Aucun plafond de ressources ne conditionne l’accès à l’APA.',ref:refs.apa
  },
  'QRM 24':{
   stem:'Quelle mesure de protection temporaire peut être prise en urgence, notamment pendant l’instruction d’une demande de tutelle ?',
   answer:'E. — La sauvegarde de justice laisse à la personne l’exercice de ses droits, sauf pour les actes confiés à un mandataire spécial. Elle dure au maximum un an, renouvelable une fois.',ref:refs.droit
  },
  'QRM 25':{
   stem:'Quel acte reste interdit à un majeur sous tutelle, même avec une autorisation du juge ?',
   options:{E:'exercer un mandat de conseiller municipal'},
   answer:'E. — Le droit de vote est conservé. Le Code électoral exclut du conseil municipal les personnes sous tutelle ou curatelle.',ref:refs.eligibilite
  },
  'QRU 26':{
   stem:'En France, quelle durée maximale peut avoir une tutelle dès son ouverture, si les conditions dérogatoires de l’article 441 du Code civil sont réunies ?',
   answer:'C. — La durée initiale est de cinq ans au plus en règle générale. Le juge peut aller jusqu’à dix ans par décision spécialement motivée, sur avis conforme d’un médecin inscrit sur la liste, si aucune amélioration n’est manifestement prévisible.',ref:refs.tutelle
  },
  'QRM 27':{
   stem:'Quels dispositifs permettent soit de désigner à l’avance un mandataire, soit de faire habiliter un proche par le juge dans le cadre familial ?',
   answer:'B, C. — Le mandat de protection future permet d’anticiper sa représentation. L’habilitation familiale est décidée par le juge. Tous deux relèvent de la protection juridique des majeurs.',ref:refs.protection
  },
  'QRM 35':{
   answer:'B, D. — La DXA mesure la densité minérale osseuse, habituellement au rachis lombaire et à la hanche. Après la ménopause, un T-score ≤ −2,5 définit l’ostéoporose densitométrique. La mesure au poignet n’est pas obligatoire.',ref:refs.dxa
  },
  'QRM 53':{
   options:{A:'le questionnaire DN4 aide à identifier la composante neuropathique',B:'la douleur est liée à une lésion du système somatosensoriel',C:'les ISRS sont un traitement antalgique spécifique de première intention',D:'le paracétamol seul est un traitement de référence de la composante neuropathique'},
   answer:'A, B, E. — Le DN4 aide au repérage. Certains antidépresseurs inhibant la recapture de la sérotonine et de la noradrénaline (IRSN) ont une place dans ces douleurs. Les ISRS constituent une autre classe.',ref:refs.douleur
  },
  'QRM 77':{
   stem:'Chez une personne âgée confuse, dans quelles conditions une contention physique peut-elle se discuter ?',
   options:{B:'exceptionnellement pour permettre un examen indispensable si la sécurité immédiate est en jeu',C:'sur décision isolée d’un soignant, sans prescription médicale ni réévaluation',D:'en dernier recours si un danger immédiat persiste malgré les alternatives'},
   answer:'B, D. — Privilégier la présence humaine et l’adaptation de l’environnement. Toute contention exceptionnelle doit être justifiée, prescrite, surveillée et réévaluée pour être levée au plus tôt.',ref:refs.confusion
  },
  'QRM 79':{
   options:{B:'un neuroleptique peut exceptionnellement être discuté devant des symptômes psychotiques dangereux après vérification des contre-indications',C:'une benzodiazépine à courte durée d’action peut exceptionnellement se discuter en cas d’agitation anxieuse dangereuse malgré les mesures de réassurance'},
   answer:'B, C. — Traiter la cause et adapter l’environnement. Hors indication spécifique, réserver le traitement symptomatique aux situations graves après échec des mesures non médicamenteuses. Réévaluer très vite la tolérance et l’indication.',ref:refs.confusion
  },
  'QRM 104':{
   stem:'À 78 ans, la dénutrition est confirmée. Quel profil correspond à une forme modérée selon la HAS, en l’absence d’autre critère de sévérité ?',
   options:{A:'perte de 6 % en un mois, IMC à 21 kg/m² et albuminémie à 34 g/L',B:'perte de 15 % en six mois',C:'IMC à 18 kg/m²',D:'albuminémie à 30 g/L',E:'perte de 10 % en un mois'},
   answer:'A. — Le diagnostic associe au moins un critère phénotypique et un critère étiologique. Pour le profil A, aucun seuil de sévérité n’est atteint. Chacun des autres profils remplit un critère de sévérité.',ref:refs.nutrition
  },
  'QRM 105':{
   stem:'Chez une personne de 70 ans ou plus dont la dénutrition est confirmée, quels éléments suffisent chacun à la classer comme sévère selon la HAS ?',
   options:{C:'IMC < 20 kg/m²',D:'albuminémie ≤ 30 g/L'},
   answer:'A, B, C, D. — Un seul critère de sévérité suffit. Penser aussi à une perte ≥ 15 % par rapport au poids habituel avant la maladie. Le MNA aide au repérage mais ne classe pas la sévérité selon la HAS.',ref:refs.nutrition
  },
  'QRM 121':{
   stem:'Comment distinguer les trois principaux types de prescription sous-optimale ?',
   options:{A:'overuse désigne un traitement en excès, par exemple la poursuite d’un médicament sans indication',C:'misuse désigne uniquement l’omission d’un traitement nécessaire'},
   answer:'A, B, E. — Overuse signifie excès, underuse omission et misuse usage inapproprié. Vérifier pour chaque médicament l’indication, le bénéfice attendu, la dose et les risques individuels.',ref:refs.prescription
  },
  'QRM 122':{
   stem:'Concernant les antimuscariniques vésicaux tels que l’oxybutynine, quelles propositions sont exactes ?',
   options:{B:'un glaucome chronique à angle ouvert est à lui seul une contre-indication absolue',D:'le risque de confusion impose une vigilance particulière en cas de trouble neurocognitif',E:'l’oxybutynine peut être indiquée pour une incontinence par urgenturie liée à une hyperactivité vésicale'},
   answer:'A, C, D, E. — Rechercher rétention, constipation et troubles cognitifs. Vérifier les autres médicaments anticholinergiques. La contre-indication oculaire concerne la fermeture de l’angle ou une chambre antérieure peu profonde.',ref:refs.oxybutynine
  },
  'QRM 124':{
   options:{D:'vitamine K1 à 10 mg en perfusion IV lente',E:'administration immédiate de concentré de complexe prothrombinique (CCP)'},
   answer:'A, D, E. — En parallèle de la réanimation et du contrôle du saignement, réverser sans délai l’AVK. Le CCP agit immédiatement et la vitamine K1 prend le relais. Contrôler l’INR dans les 30 minutes suivant le CCP.',ref:refs.warfarine
  },
  'QRU 131':{
   answer:'E. — Les directives anticipées restent valables sans limite de temps. La personne peut les modifier ou les révoquer à tout moment.',ref:refs.directives
  },
  'QRU 132':{
   stem:'En fin de vie, hors urgence vitale, quel élément rechercher en priorité pour connaître la volonté d’un patient qui ne peut plus l’exprimer ?',
   answer:'D. — À défaut de directives anticipées, rechercher le témoignage de la personne de confiance puis, si elle fait défaut, celui de la famille ou des proches.',ref:refs.directives
  },
  'QRM 133':{
   options:{E:'hydratation artificielle'},
   answer:'A, B, C, D, E. — Respecter la volonté du patient. S’il ne peut plus l’exprimer, suivre la procédure collégiale prévue par la loi. Maintenir les soins de confort et l’accompagnement, y compris les soins de bouche.',ref:refs.obstination
  },
  'QRM 130':{
   stem:'Chez une personne âgée stable, hors hémorragie aiguë et syndrome coronarien aigu, quels seuils d’hémoglobine peuvent guider la discussion d’une transfusion de globules rouges ?',
   options:{B:'7 g/dL sans antécédent cardiovasculaire et avec bonne tolérance',C:'8 g/dL chez un patient coronarien stable',D:'8 g/dL comme seuil impératif même si l’anémie est mal tolérée'},
   answer:'B, C. — Ces seuils sont des repères. La tolérance clinique, les comorbidités et la rapidité d’installation de l’anémie guident la décision. L’âge seul ne fixe pas le seuil.',ref:refs.transfusion
  }
 }
};
// Explications ajoutées aux réponses qui ne comportaient qu’une clé dans le livre.
const explanations={
 "DP 1 · Q1": "L’apparition en 24 heures d’une agitation inhabituelle et la fluctuation des symptômes évoquent une confusion aiguë. Rechercher un trouble de l’attention et une cause déclenchante.",
 "DP 2 · Q2": "Un globe vésical peut se manifester par une voussure sus-pubienne douloureuse avec envie d’uriner. Chez un patient confus, l’agressivité à la palpation peut traduire la douleur.",
 "DP 3 · Q1": "Les fractures vertébrales ostéoporotiques prédominent sous T4 et peuvent passer inaperçues. Une perte de taille de plus de 4 cm par rapport à la taille de jeunesse justifie une imagerie vertébrale.",
 "DP 3 · Q2": "Une fracture de L2 après un traumatisme minime, associée à un antécédent de fracture du poignet, évoque une fragilité osseuse. L’absence d’ostéolyse et de recul du mur postérieur est compatible avec cette hypothèse, sans la prouver.",
 "DP 3 · Q4": "Le myélome et les métastases peuvent fragiliser une vertèbre par infiltration tumorale. L’hyperthyroïdie est une cause possible d’ostéoporose secondaire.",
 "DP 4 · Q2": "Après une fracture ostéoporotique sévère, un bisphosphonate peut être indiqué si la fonction rénale le permet. La perfusion annuelle de zolédronate facilite l’observance mais peut provoquer un syndrome pseudogrippal, surtout à la première administration.",
 "DP 4 · Q5": "Expliquer les bénéfices et les risques des soins dentaires, y compris les conséquences nutritionnelles d’une mastication difficile si elles sont présentes. Vérifier la compréhension de la patiente et respecter son refus.",
 "DP 5 · Q3": "La coxarthrose entraîne souvent une douleur progressive du pli de l’aine, aggravée par les mouvements. Se retourner dans le lit peut réveiller cette douleur mécanique.",
 "DP 5 · Q4": "La douleur peut entraîner un flessum de hanche et raccourcir l’appui du côté atteint. Une faiblesse des abducteurs de hanche provoque une chute du bassin du côté opposé lors de l’appui unipodal, caractéristique de la boiterie de Trendelenburg.",
 "DP 5 · Q5": "Le faux profil de Lequesne complète le cliché du bassin de face. Il peut révéler un pincement antérieur de l’interligne de hanche peu visible de face.",
 "DP 5 · Q6": "La perte de 5 kg sur 70 en un mois, soit environ 7 %, impose une évaluation nutritionnelle malgré l’IMC élevé. Adapter l’antalgie, organiser une aide à domicile et proposer des compléments oraux si les apports sont insuffisants.",
 "DP 7 · Q1": "Les antihypertenseurs et le rétrécissement aortique serré font rechercher une hypotension orthostatique ou une syncope. Vérifier aussi la natrémie et rechercher une arthrite douloureuse, notamment goutteuse compte tenu du traitement par allopurinol.",
 "DP 7 · Q5": "L’ionogramme recherche un trouble métabolique et la radiographie une fracture vertébrale après la chute. La dorsalgie associée à une fébricule chez ce patient valvulaire justifie des hémocultures.",
 "DP 8 · Q1": "Une déplétion en sel et en eau stimule la sécrétion de vasopressine, ce qui favorise une rétention d’eau et une hyponatrémie. Le pantoprazole est aussi une cause médicamenteuse possible, quoique rare.",
 "DP 8 · Q2": "Même sur un seul flacon, la présence de Staphylococcus aureus doit faire considérer une bactériémie comme réelle jusqu’à preuve du contraire. Répéter les hémocultures et rechercher le foyer infectieux.",
 "DP 8 · Q3": "Staphylococcus aureus colonise fréquemment la peau. Examiner les plaies, les escarres et les points d’insertion des cathéters à la recherche d’une porte d’entrée.",
 "DP 8 · Q5": "Le staphylocoque peut se disséminer par voie sanguine vers les valves, le rachis et les articulations. La valvulopathie et la dorsalgie orientent ici vers une endocardite et une spondylodiscite.",
 "DP 9 · Q1": "Une échographie transthoracique négative n’exclut pas une endocardite, surtout en cas de bactériémie à Staphylococcus aureus sur valvulopathie. Compléter par une échographie transœsophagienne et rechercher d’autres foyers, notamment rachidiens.",
 "DP 9 · Q3": "Une attention perturbée et des symptômes qui fluctuent au fil des heures sont caractéristiques d’une confusion aiguë. Une désorientation peut s’y associer.",
 "DP 9 · Q4": "Rechercher une rétention urinaire, un fécalome ou une neurotoxicité de l’antibiotique. Dans une endocardite gauche, une confusion aiguë peut aussi révéler un embole septique cérébral.",
 "DP 9 · Q5": "La lévomépromazine est fortement sédative. Ses effets anticholinergiques favorisent la confusion et la rétention urinaire, surtout en cas d’hypertrophie prostatique.",
 "DP 9 · Q6": "Rechercher une bactériémie persistante, une veinite, une inhalation après sédation ou une poussée de chondrocalcinose si une articulation est inflammatoire. Après un neuroleptique, une fièvre inexpliquée impose aussi de rechercher sans délai une rigidité et des troubles végétatifs évocateurs d’un syndrome malin.",
 "DP 10 · Q1": "Le début brutal du vertige sur un terrain vasculaire à risque impose d’éliminer un AVC. L’hypertension, le diabète et l’artériopathie renforcent cette suspicion.",
 "DP 10 · Q2": "Un AVC du cervelet ou du tronc cérébral peut se révéler par un vertige brutal avec chute, parfois sans déficit moteur. Ces deux territoires dépendent de la circulation vertébrobasilaire.",
 "DP 10 · Q4": "Les symptômes sont reproduits au lever, mais la baisse de 12/2 mmHg reste sous les seuils de l’hypotension orthostatique classique, soit au moins 20 mmHg de systolique ou 10 de diastolique en trois minutes. L’absence d’accélération du pouls invite à rechercher une dysautonomie sans l’affirmer.",
 "DP 10 · Q5": "La benzodiazépine introduite cinq jours auparavant peut précipiter la chute par somnolence ou trouble de l’équilibre. La cataracte et les chutes antérieures témoignent d’une vulnérabilité préexistante.",
 "DP 11 · Q2": "Une ferritine basse signe une carence en fer absolue. En contexte inflammatoire, une saturation basse avec ferritine normale peut traduire une carence fonctionnelle ou masquer une carence absolue associée.",
 "DP 11 · Q3": "L’anémie diminue le transport d’oxygène et peut provoquer une asthénie, une dyspnée ou un angor d’effort. Le méléna et l’amaigrissement orientent plutôt vers sa cause.",
 "DP 11 · Q4": "L’anémie peut provoquer une tachycardie sinusale, favoriser une fibrillation atriale ou déclencher une ischémie myocardique. Comparer le tracé à un ECG antérieur pour repérer les anomalies récentes, car des ondes Q isolées peuvent être séquellaires.",
 "DP 12 · Q3": "L’isolement, les douleurs et un régime pauvre en sel peu appétissant peuvent réduire les apports, tandis que l’insuffisance cardiaque favorise le catabolisme. La perte de près de 12 % du poids en six mois est préoccupante malgré un IMC de 22,1.",
 "DP 13 · Q4": "À 50 kg, les apports de 1 300 kcal par jour représentent 26 kcal/kg et la perte de poids se poursuit. Si la déglutition est sûre, poursuivre l’enrichissement des repas et ajouter des compléments nutritionnels oraux entre les repas.",
 "DP 13 · Q7": "Un seul de ces critères suffit à classer la patiente à haut risque de syndrome de renutrition inappropriée. Il peut s’agir d’un IMC inférieur à 16 kg/m², d’une perte involontaire de plus de 15 % du poids en trois à six mois ou d’apports négligeables pendant plus de dix jours.",
 "DP 13 · Q8": "Si la toux survient pendant la nutrition, suspendre l’administration et rechercher une inhalation ou un déplacement de la sonde. Avant toute reprise, confirmer la bonne position de la sonde, vérifier le débit et installer la patiente en position demi-assise.",
 "DP 14 · Q1": "Le deuil, la perte d’appétit et l’amaigrissement justifient de rechercher un épisode dépressif. Un score de 24/30 au MMSE ne suffit ni à établir ni à exclure un trouble neurocognitif.",
 "DP 14 · Q2": "Les erreurs de prise des médicaments et le besoin d’aide pour les démarches administratives témoignent d’une perte d’autonomie compatible avec un trouble neurocognitif majeur. Une atteinte progressive du stockage en mémoire épisodique oriente vers une maladie d’Alzheimer.",
 "DP 14 · Q3": "Des troubles précoces et progressivement croissants de la mémoire des événements récents orientent vers une maladie d’Alzheimer. Des antécédents familiaux renforcent cette hypothèse sans être nécessaires au diagnostic.",
 "DP 14 · Q6": "L’atrophie temporale interne, en particulier celle des hippocampes, soutient le diagnostic de maladie d’Alzheimer dans ce contexte. Elle ne suffit pas à elle seule à l’affirmer.",
 "DP 14 · Q7": "L’ALD 15 permet la prise en charge des soins liés à la maladie à 100 % du tarif de la Sécurité sociale. Selon les besoins, on sécurise la prise des médicaments avec une infirmière, on surveille le poids et on propose activité physique adaptée et orthophonie.",
 "DP 15 · Q1": "Une perte de dix points au test de cognition en un an impose de rechercher une cause surajoutée, en priorité un effet indésirable médicamenteux. Répéter simplement le test risquerait de retarder cette recherche.",
 "DP 15 · Q3": "L’infection digestive et la déshydratation qu’elle peut entraîner favorisent une confusion. L’hydroxyzine est anticholinergique et le tramadol comme l’halopéridol peuvent altérer la vigilance.",
 "DP 15 · Q4": "Un membre de la famille peut saisir le juge avec un certificat médical circonstancié établi par un médecin inscrit sur la liste du procureur. Un proche peut être nommé tuteur.",
 "DP 15 · Q5": "La perte de poids et l’épuisement du conjoint justifient un portage des repas, une aide à la toilette, une demande d’APA et un soutien aux aidants. Un antidépresseur suppose une évaluation clinique du conjoint.",
 "DP 16 · Q2": "Si les mesures non médicamenteuses échouent, une anxiété intense ou des coups mettant autrui en danger peuvent justifier un traitement bref. La gêne des soignants liée aux cris ne suffit pas.",
 "DP 16 · Q3": "Une benzodiazépine de courte durée d’action peut exceptionnellement calmer une anxiété majeure, au risque d’aggraver la confusion. Un neuroleptique se discute en cas de symptômes psychotiques dangereux après échec des mesures non médicamenteuses.",
 "DP 16 · Q4": "L’anxiété prédominante oriente vers un seul anxiolytique à faible dose, par voie orale si la déglutition le permet. Il faut réévaluer l’effet et la vigilance après chaque prise, sans attendre 48 heures.",
 "DP 16 · Q6": "La récupération après une confusion peut être lente et incomplète, surtout en cas de maladie d’Alzheimer. Le risque de récidive est accru et l’hydroxyzine, anticholinergique, reste à éviter.",
 "DP 18 · Q1": "Il faut expliquer l’urgence et ses risques à la patiente et, avec son accord, à ses proches. Les spécialistes précisent la cause et adaptent le traitement aux comorbidités et aux fragilités gériatriques.",
 "DP 18 · Q2": "L’annonce peut nécessiter plusieurs consultations pour expliquer le diagnostic, les options, leurs risques et les conséquences de l’absence de traitement. L’équipe coordonne l’accompagnement et adapte la chimiothérapie à la tolérance.",
 "DP 18 · Q3": "Des vomissements incoercibles exposent à la déshydratation et font craindre une occlusion qui justifie une hospitalisation urgente. Le cancer peut ouvrir droit à une ALD, tandis que l’APA dépend du degré de perte d’autonomie et concerne les GIR 1 à 4.",
 "DP 18 · Q4": "La patiente a le droit de connaître la décision d’arrêt de la chimiothérapie, sauf si elle souhaite rester dans l’ignorance. Le choix de l’antalgique et de sa voie d’administration dépend de la douleur et des capacités de déglutition.",
 "DP 18 · Q5": "En toute fin de vie, la perte d’appétit accompagne l’évolution de la maladie. On privilégie les soins de bouche et les prises plaisir si la déglutition le permet, sans nutrition ni hydratation artificielle systématique.",
 "DP 18 · Q6": "Les soins palliatifs soulagent les symptômes physiques et prennent en compte les souffrances psychiques, sociales et spirituelles. Ils peuvent être organisés à domicile ou à l’hôpital, avec les proches si la patiente le souhaite.",
 "DP 18 · Q8": "Dans le projet de soins de confort retenu, il faut soulager la gêne respiratoire et prévenir les proches de l’aggravation selon les souhaits de la patiente. Un examen reste pertinent si son résultat permet d’améliorer son confort.",
 "DP 18 · Q9": "Une nutrition ou une hydratation artificielle devenue inutile ou disproportionnée peut être arrêtée selon les volontés de la patiente, après procédure collégiale si elle ne peut plus s’exprimer. Les soins de bouche et le soulagement de la dyspnée et de l’angoisse se poursuivent.",
 "DP 18 · Q10": "Face à une souffrance réfractaire en toute fin de vie, la sédation profonde et continue vise à soulager la patiente. On titre le midazolam pour la sédation et le morphinique pour la douleur ou la dyspnée.",
 "DP 19 · Q1": "La sécheresse buccale et les œdèmes orientent l’évaluation de l’hydratation et de la volémie. On recherche aussi un globe vésical en faveur d’un obstacle et une fièvre évoquant une infection.",
 "DP 19 · Q2": "L’échographie rénale et vésicale recherche une dilatation des voies urinaires. L’absence de globe palpable n’exclut pas un obstacle plus haut situé.",
 "DP 19 · Q3": "Sans obstacle, la natriurèse basse et le rapport sodium sur potassium urinaire inférieur à 1 évoquent une rétention de sodium liée à une déshydratation extracellulaire avec insuffisance rénale fonctionnelle. La valeur d’urée urinaire paraît discordante et doit être vérifiée.",
 "DP 19 · Q4": "On suspend l’énalapril et on restaure prudemment la volémie avec du sérum salé isotonique en surveillant diurèse, fonction rénale et surcharge. La kaliémie est normale et le lorazépam pris au long cours ne doit pas être arrêté brutalement.",
 "DP 19 · Q5": "L’ibuprofène inhibe la synthèse des prostaglandines qui maintiennent dilatée l’artériole afférente. En cas d’hypovolémie, sa constriction réduit le débit sanguin rénal et la filtration glomérulaire.",
 "DP 19 · Q6": "Le patient et les professionnels de santé peuvent signaler un effet indésirable suspecté, même si le déclarant n’a pas prescrit le médicament. Il n’est pas nécessaire d’avoir prouvé le lien de causalité.",
 "DP 20 · Q1": "La baisse du volume sanguin peut provoquer soif et tachycardie, parfois atténuée par le bisoprolol. Une confusion peut traduire une mauvaise perfusion cérébrale.",
 "DP 20 · Q2": "Les œdèmes cardiaques sont habituellement bilatéraux, déclives, indolores et prennent le godet. La pression du doigt laisse une empreinte persistante.",
 "DP 20 · Q4": "Une hémorragie grave sous antivitamine K impose de suspendre l’anticoagulant et d’administrer sans délai un concentré de complexe prothrombinique intraveineux. On y associe 10 mg de vitamine K, ici par voie intraveineuse lente vu l’incertitude de l’absorption digestive.",
 "DP 20 · Q5": "On contrôle l’INR 30 minutes après la fin de l’administration du concentré de complexe prothrombinique pour vérifier qu’il est inférieur à 1,5. Si la correction est insuffisante, il faut réévaluer immédiatement la dose complémentaire.",
 "DP 20 · Q6": "À 7,5 g/dL d’hémoglobine, la mauvaise tolérance clinique et les antécédents coronariens plaident pour la transfusion de globules rouges. L’âge ou l’origine digestive du saignement ne suffisent pas à eux seuls.",
 "DP 20 · Q7": "Fièvre et dyspnée imposent d’arrêter immédiatement la transfusion et d’exclure une hémolyse aiguë, un sepsis ou une atteinte pulmonaire aiguë transfusionnelle. On recherche aussi une réaction liée aux anticorps antileucocytaires et une surcharge cardiaque, qui explique mal à elle seule une fièvre à 39 °C.",
 "KFP 5 · A": "Devant une somnolence après chute, on vérifie immédiatement les constantes et la glycémie capillaire pour rechercher une hypoglycémie réversible. L’examen neurologique, le score de Glasgow et l’ECG recherchent une atteinte neurologique ou un trouble du rythme.",
 "KFP 5 · B": "Le traumatisme crânien avec amnésie justifie un scanner cérébral et le séjour prolongé au sol impose de rechercher escarres, rhabdomyolyse et atteinte rénale par examen cutané, CPK, ionogramme et créatinine. On complète par une numération sanguine et, après stabilisation, un bilan de l’orthostatisme et du syndrome post-chute.",
 "KFP 5 · D": "L’hypoglycémie justifie l’arrêt du gliclazide et la révision des autres médicaments favorisant les chutes, dont la codéine. Kinésithérapie, exercice adapté, bon chaussage, téléalarme et évaluation du statut en calcium et vitamine D complètent la prévention.",
 "KFP 7 · B": "L’antidépresseur récemment introduit et le diurétique thiazidique sont les premiers suspects, mais le lansoprazole et plus rarement le ramipril peuvent aussi provoquer une hyponatrémie. Une natrémie à 120 mmol/L avec confusion et vomissements exige une évaluation hospitalière urgente.",
 "KFP 8 · A": "Devant une plainte cognitive avec erreurs de prise des médicaments, on mesure le retentissement sur l’autonomie et on recherche dépression, trouble du sommeil et consommation d’alcool. Un déficit neurologique focal oriente vers une lésion cérébrale.",
 "QRM 1": "La maladie d’Alzheimer et l’insuffisance cardiaque sont des maladies dont le risque augmente avec l’âge. Une sarcopénie primaire, la presbyacousie et la presbytie peuvent être liées au seul vieillissement.",
 "QRM 2": "La fragilité traduit une baisse des réserves qui limite la capacité à faire face à une agression. Une marche lente, une perte de force et une activité physique réduite en sont des manifestations.",
 "QRM 3": "L’espérance de vie est la durée moyenne de vie restante si les taux de mortalité par âge observés se maintiennent. En France, le recul de la mortalité infantile a beaucoup contribué aux gains du XXᵉ siècle.",
 "QRM 4": "La réserve fonctionnelle diminue progressivement, ce qui réduit la capacité d’adaptation à un stress. À poids stable, la masse maigre et la sensibilité à l’insuline tendent à diminuer.",
 "QRM 5": "Le cristallin perd de sa souplesse, ce qui réduit l’accommodation et gêne la vision de près. La presbyacousie atteint d’abord les sons aigus et la dégénérescence maculaire est une maladie rétinienne.",
 "QRM 6": "Le ventricule se distend moins bien et le remodelage du myocarde favorise les troubles du rythme. Au repos, fréquence, débit cardiaque et fonction systolique restent généralement préservés.",
 "QRM 7": "Dans des artères plus rigides, l’onde de pouls se propage plus vite. La hausse de pression systolique et des résistances périphériques augmente le travail du ventricule gauche et favorise son hypertrophie.",
 "QRM 8": "Le raccourcissement des télomères, la sénescence cellulaire et l’épuisement des cellules souches limitent le renouvellement des tissus. Les anomalies des mitochondries et de la communication entre cellules contribuent aussi au vieillissement.",
 "QRM 9": "Corriger un déficit en vitamine D contribue à la santé osseuse, et l’activité physique reste bénéfique à tout âge. Chez l’humain, le gain de longévité par restriction calorique ou hormone de croissance et la prévention du déclin cognitif par antioxydants ne sont pas démontrés.",
 "QRM 11": "Le ralentissement de la conduction nerveuse allonge le temps de transmission, et l’attention divisée peut diminuer. Une perte d’autonomie liée aux troubles de mémoire impose de rechercher une cause pathologique.",
 "QRM 12": "Le péristaltisme intestinal peut ralentir et la masse du foie diminue avec l’âge. Devant une constipation récente, rechercher aussi une cause médicamenteuse, une immobilisation ou des apports insuffisants.",
 "QRM 13": "L’évaluation gériatrique associe cognition, humeur, nutrition, autonomie quotidienne et revue des traitements. Elle sert à repérer les difficultés modifiables et à construire un plan de soins individualisé.",
 "QRM 14": "Une ischémie aiguë, une anémie importante ou une fibrillation atriale rapide peuvent précipiter un œdème pulmonaire. L’hypertrophie ventriculaire gauche et l’amylose constituent un terrain prédisposant.",
 "QRM 15": "Les troubles cognitifs et les déficits sensoriels rendent la personne plus vulnérable à la confusion. Fécalome, rétention urinaire et hypercalcémie sont des facteurs déclenchants à rechercher rapidement.",
 "QRM 16": "Fried retient la perte de poids involontaire, l’épuisement ressenti, la lenteur de marche, la faiblesse de préhension et la faible activité physique. Au moins trois de ces cinq critères définissent la fragilité.",
 "QRM 17": "Les activités instrumentales de Lawton demandent une organisation, comme faire les courses, téléphoner et utiliser les transports. Se laver et manger un repas déjà préparé sont des activités de base.",
 "QRM 18": "Katz évalue les gestes de base, dont s’habiller et aller aux toilettes. La gestion des médicaments, du budget et du linge relève des activités instrumentales de Lawton.",
 "QRM 19": "La version abrégée de Lawton explore l’usage du téléphone, les transports, la prise des médicaments et la gestion du budget. Une difficulté nouvelle dans ces tâches peut révéler un trouble cognitif précoce.",
 "QRU 20": "L’ergothérapeute observe les déplacements et les gestes au domicile. Il propose des aménagements et des aides techniques adaptés aux difficultés motrices et cognitives.",
 "QRM 21": "L’infirmier sécurise les soins et les traitements modifiés, le kinésithérapeute travaille la marche, l’auxiliaire de vie aide à la toilette et l’aide ménagère assure l’entretien. Aucun trouble du langage ou de la déglutition n’est rapporté.",
 "QRM 28": "L’effort pour suivre une conversation mobilise l’attention et peut favoriser l’isolement et la dépression. Des acouphènes peuvent s’y associer, et la perte auditive augmente aussi le risque de chutes.",
 "QRM 29": "La presbyacousie est une surdité de perception bilatérale, surtout dans les aigus, qui gêne la compréhension dans le bruit malgré des tympans normaux. Une impression d’oreilles bouchées est possible mais peu spécifique.",
 "QRM 30": "Aucun médicament ne restaure l’audition, et une perte auditive moyenne supérieure à 30 dB est un critère d’appareillage sur prescription médicale. Si les aides conventionnelles restent insuffisantes dans une surdité sévère à profonde, un implant cochléaire peut être discuté.",
 "QRM 31": "Une tache centrale nouvelle impose un avis ophtalmologique rapide, et le fond d’œil peut montrer des dépôts appelés drusen. L’obésité est un facteur de risque, tandis qu’une pression intraoculaire élevée évoque plutôt un risque de glaucome.",
 "QRM 32": "L’os se renouvelle toute la vie, mais avec l’âge la formation compense moins bien la résorption. À la ménopause, la baisse des œstrogènes stimule l’activité des ostéoclastes et accélère la perte osseuse.",
 "QRM 33": "Le sexe féminin, le tabagisme et des apports calciques insuffisants favorisent l’ostéoporose. Les autres facteurs classiques sont un faible poids et une ménopause précoce.",
 "QRM 34": "Hypogonadisme, corticoïdes prolongés, hyperparathyroïdie primaire et immobilisation favorisent la perte osseuse. Pour la thyroïde, rechercher une hyperthyroïdie ou un surdosage en hormones thyroïdiennes.",
 "QRM 36": "Une fracture périphérique de fragilité sur un site éligible ou une corticothérapie systémique prévue à au moins 7,5 mg/j d’équivalent prednisone pendant au moins trois mois ouvrent droit à la prise en charge. Après la ménopause, une fracture de hanche sans traumatisme majeur chez un parent du premier degré, une ménopause avant 40 ans ou un IMC inférieur à 19 suffisent aussi.",
 "QRM 37": "Les fractures de fragilité du bassin, des vertèbres, des deux extrémités du fémur et de l’humérus proximal sont classées comme sévères. Ces localisations sont associées à une augmentation de la mortalité.",
 "QRM 38": "Le bilan initial recherche notamment une insuffisance rénale, une anomalie de la calcémie, un déficit en vitamine D et une inflammation. L’électrophorèse des protéines sériques précède en général l’immunofixation, indiquée en cas d’anomalie ou de suspicion particulière.",
 "QRM 39": "Après 70 ans, les bisphosphonates sont souvent proposés en premier, le dénosumab en relais et le tériparatide notamment en cas de fractures vertébrales multiples. Le raloxifène et l’initiation d’un traitement hormonal de la ménopause ne sont pas des choix habituels à cet âge.",
 "QRM 40": "Les bisphosphonates oraux peuvent irriter l’œsophage et les perfusions provoquer un syndrome pseudogrippal. Les fractures fémorales atypiques et l’ostéonécrose de la mâchoire sont rares, et une carence en vitamine D doit être corrigée avant traitement.",
 "QRM 41": "Les seuils usuels de traitement sont un T-score inférieur ou égal à −1 après fracture sévère, à −2 après fracture non sévère et à −3 sans fracture en présence de facteurs de risque. Des chutes répétées seules ne suffisent pas à retenir le seuil de −1.",
 "QRM 42": "L’activité physique adaptée, la prévention des chutes, l’arrêt du tabac et la réduction des consommations excessives d’alcool réduisent le risque de fracture. Revoir les médicaments à risque et compléter les apports en calcium et en vitamine D s’ils sont insuffisants.",
 "QRM 43": "L’âge et les troubles métaboliques comme le diabète favorisent l’arthrose. L’hémochromatose et les arthropathies microcristallines peuvent aussi endommager les articulations et entraîner une arthrose secondaire.",
 "QRM 44": "Le cartilage articulaire est dépourvu de vaisseaux et de nerfs. Les chondrocytes entretiennent sa matrice riche en fibres de collagène, tandis que les ostéocytes appartiennent au tissu osseux.",
 "QRM 45": "Le liquide articulaire d’une arthrose isolée est habituellement mécanique, sans microcristaux. Leur absence seule ne prouve pas une coxarthrose, dont le diagnostic repose sur la clinique et la radiographie.",
 "QRM 46": "La coxarthrose destructrice rapide touche surtout les femmes obèses et peut suivre un traumatisme articulaire. Sa définition repose sur un pincement radiographique de l’interligne de plus de 50 % ou de plus de 2 mm en un an.",
 "QRM 47": "Plus fréquente que la coxarthrose, la gonarthrose touche souvent le compartiment fémoro-tibial interne, tandis qu’une douleur à la descente des escaliers évoque une atteinte fémoro-patellaire. Une douleur du genou peut aussi provenir de la hanche en cas de coxarthrose.",
 "QRM 48": "En cas de surpoids, une perte de poids progressive associée à l’exercice soulage le genou en préservant la masse musculaire. Tenir la canne du côté opposé au genou douloureux diminue la charge sur celui-ci.",
 "QRU 49": "Parmi ces localisations, l’arthrose radiographique des doigts est la plus fréquente. Elle peut rester indolore et passer inaperçue.",
 "QRM 50": "La douleur arthrosique typique est mécanique, déclenchée par l’effort et soulagée par le repos. Des décharges électriques ou des fourmillements orientent plutôt vers une composante neuropathique.",
 "QRM 51": "L’arthrose digitale atteint surtout la base du pouce, siège de la rhizarthrose, et les articulations interphalangiennes distales, où se forment les nodosités d’Heberden.",
 "QRM 52": "Si le patient peut s’exprimer, l’échelle verbale simple permet l’autoévaluation. ALGOPLUS et DOLOPLUS évaluent le comportement en cas de douleur respectivement aiguë et chronique, tandis que le DN4 recherche une composante neuropathique.",
 "QRM 54": "Avec l’âge, la douleur peut être perçue plus tard mais devenir plus vite intolérable. Souvent sous-estimée, surtout si un trouble cognitif gêne son expression, elle peut précipiter une confusion.",
 "QRM 55": "Le diagnostic repose sur un faisceau d’arguments car plusieurs lésions peuvent coexister, les causes vasculaires venant en fréquence après la maladie d’Alzheimer. Une perte d’autonomie liée au déclin cognitif évoque un trouble majeur et le médecin traitant peut participer à l’annonce.",
 "QRM 56": "Dans la maladie d’Alzheimer, la perte neuronale s’accompagne de plaques amyloïdes extracellulaires et de dégénérescences neurofibrillaires intracellulaires riches en protéine tau hyperphosphorylée.",
 "QRM 57": "Dans la forme typique, le stockage des souvenirs récents est perturbé dès le début et un syndrome dépressif peut apparaître précocement. Les fonctions exécutives sont généralement atteintes aux stades sévères.",
 "QRM 58": "L’IRM est privilégiée pour rechercher une atrophie temporale interne, notamment hippocampique, et peut montrer des signes indirects d’angiopathie amyloïde. La TSH fait partie du bilan initial et les biomarqueurs du liquide cérébrospinal relèvent d’un bilan spécialisé.",
 "QRM 59": "La maladie à corps de Lewy peut associer troubles attentionnels, exécutifs et comportementaux, dysautonomie et syndrome parkinsonien sans tremblement prédominant. Le syndrome parkinsonien se rencontre aussi dans la paralysie supranucléaire progressive.",
 "QRM 60": "Une marche apraxique, un déclin cognitif et des troubles urinaires évoquent une hydrocéphalie à pression normale. L’imagerie montre une dilatation ventriculaire disproportionnée par rapport aux sillons, parfois avec passage transépendymaire de liquide cérébrospinal.",
 "QRM 61": "Le spécialiste annonce le diagnostic au patient en adaptant les explications à ses capacités, puis le médecin traitant vérifie sa compréhension. La présence d’une personne de confiance et la rédaction de directives anticipées restent facultatives.",
 "QRM 62": "Le médecin peut demander une prise en charge en affection de longue durée à 100 % du tarif remboursable pour les soins liés à la maladie et aider à solliciter l’APA selon l’autonomie. Il adapte le soutien psychologique, le suivi nutritionnel et les traitements médicamenteux aux indications individuelles.",
 "QRM 63": "Un soutien psychologique, des associations d’aidants et l’éducation thérapeutique aident l’épouse à faire face aux difficultés quotidiennes. Un antidépresseur ou une mesure de protection juridique nécessitent chacun une indication propre.",
 "QRM 64": "L’Assurance Maladie rembourse les actes infirmiers prescrits et pris en charge à domicile. Les aides à la vie quotidienne et les frais d’accueil ou d’hébergement peuvent relever du plan d’aide de l’APA selon la situation.",
 "QRM 66": "Fréquente en gériatrie, la confusion se reconnaît cliniquement à un changement rapide et fluctuant de l’attention et du fonctionnement cognitif. Les examens complémentaires servent à en rechercher la cause.",
 "QRM 67": "La confusion est habituellement transitoire, mais la récupération cérébrale peut prendre plusieurs jours, parfois davantage, après correction de la cause.",
 "QRM 68": "La confusion s’installe en quelques heures ou jours et fluctue au cours de la journée, souvent avec une aggravation le soir. Des hallucinations sont possibles et la forme hypoactive peut se manifester par une simple apathie.",
 "QRM 69": "Un accident vasculaire cérébral, un médicament, une intoxication, une hypoperfusion d’origine cardiaque ou un trouble de la natrémie peuvent perturber brutalement le fonctionnement cérébral.",
 "QRM 70": "La confusion révèle une vulnérabilité cérébrale favorisée par des troubles cognitifs ou une baisse de vision. Une douleur aiguë peut la déclencher, notamment après une opération.",
 "QRM 71": "La polymédication, les maladies chroniques multiples et les troubles cognitifs même légers augmentent la vulnérabilité à la confusion. Une douleur aiguë ou une pneumopathie peuvent ensuite déclencher l’épisode.",
 "QRM 72": "Un anticholinergique ou un accident vasculaire cérébral peuvent perturber directement le fonctionnement cérébral. Une fracture, une grippe ou une gastro-entérite peuvent aussi déclencher une confusion par la douleur, la fièvre ou la déshydratation.",
 "QRM 73": "Une confusion aiguë impose une glycémie capillaire, la prise des constantes dont la température, un ECG et la recherche d’un fécalome par toucher rectal si indiqué. L’évaluation cognitive de fond est plus fiable après résolution de l’épisode.",
 "QRM 74": "L’ionogramme et la calcémie recherchent des troubles métaboliques réversibles, notamment une hyponatrémie ou une hypercalcémie. L’imagerie cérébrale, la TSH et la recherche de toxiques dépendent des signes d’appel.",
 "QRM 75": "Les proches, la lumière du jour, les lunettes et les appareils auditifs aident le patient à garder ses repères. Une mobilisation accompagnée et la limitation des gestes invasifs réduisent les facteurs d’aggravation.",
 "QRM 76": "La priorité est de traiter rapidement la cause et de rassurer le patient en restaurant ses repères. Les anticholinergiques et la contention peuvent aggraver la confusion.",
 "QRM 78": "En dernier recours, la contention physique impose une prescription médicale motivée et tracée dans le dossier, avec une surveillance infirmière plusieurs fois par jour. Sa nécessité doit être réévaluée médicalement au moins chaque jour.",
 "QRM 80": "La confusion révèle une fragilité cérébrale et peut récidiver, ce qui justifie de réévaluer la cognition à distance. L’oubli de l’épisode ne suffit pas à évoquer spécifiquement une maladie d’Alzheimer.",
 "QRM 81": "Avec l’âge, les réactions posturales restent efficaces en situation courante mais deviennent plus lentes face à un déséquilibre soudain. La marche ralentit, les pas sont plus courts et moins hauts, avec un temps de double appui allongé.",
 "QRM 82": "Les troubles chroniques de la marche, la dénutrition protéique et la polymédication augmentent le risque de chute. Ces facteurs se cumulent souvent et les troubles cognitifs ajoutent un risque supplémentaire.",
 "QRM 83": "L’âge avancé, les atteintes ostéoarticulaires et une baisse de vision prédisposent aux chutes. Une embolie pulmonaire aiguë peut déclencher une chute par malaise.",
 "QRM 84": "Après chaque chute, il faut rechercher un déclencheur cardiovasculaire, notamment une hypotension orthostatique, ainsi qu’un obstacle ou un autre danger dans l’environnement. Une maladie d’Alzheimer préexistante fragilise le patient sur le long terme.",
 "QRM 85": "Une chute inexpliquée chez un patient parkinsonien justifie de rechercher une hypotension orthostatique et un trouble du rythme ou de la conduction à l’ECG. Les radiographies ciblent les régions douloureuses à la recherche d’une fracture.",
 "QRM 86": "Un appui unipodal inférieur à cinq secondes, un séjour au sol de plus d’une heure et un trouble chronique de la marche signalent un risque de récidive. Le syndrome post-chute constitue une complication à repérer et à traiter rapidement.",
 "QRM 87": "La rétropulsion et l’hypertonie d’opposition peuvent bloquer le passage en position debout, même sans fracture. Une rééducation précoce est urgente pour éviter une perte durable de la marche.",
 "QRM 88": "Les causes de chute se cumulent. La prévention associe révision des traitements, correction des facteurs modifiables dont une éventuelle carence en vitamine D, chaussures adaptées et exercices réguliers de force et d’équilibre.",
 "QRM 89": "Chez le chuteur, mesurer la pression et le pouls après 5 minutes couché puis à 1 et 3 minutes debout. Une baisse d’au moins 20 mmHg de systolique ou 10 mmHg de diastolique suffit, et un test négatif peut devoir être répété.",
 "QRM 90": "Le Collège retient aux urgences l’ECG et la glycémie capillaire pour rechercher une cause rythmique ou métabolique. Dans le bilan des chutes répétées, la HAS cible notamment l’ECG sur les malaises ou signes cardiaques et la glycémie sur le diabète.",
 "QRM 91": "Deux chutes en un an ou une fréquence croissante signalent un risque de récidive. Les anticoagulants majorent le risque hémorragique, l’ostéoporose le risque de fracture et l’isolement le risque de rester longtemps au sol.",
 "QRM 92": "Vérifier immédiatement la glycémie et activer la filière AVC, car un AVC ischémique peut précéder ou suivre la chute et une hémorragie est possible sous anticoagulant. Une fracture du bassin ou du membre inférieur peut aussi empêcher de mobiliser la jambe.",
 "QRM 93": "L’immobilité ralentit le transit et favorise la stase veineuse, avec risque de thrombose puis d’embolie pulmonaire. La difficulté à uriner couché et un éventuel fécalome peuvent entraîner une rétention aiguë.",
 "QRM 95": "Après un mois de réanimation, la faiblesse neuromusculaire peut empêcher les changements d’appui. La dénutrition fragilise les tissus et l’anémie diminue leur apport en oxygène.",
 "QRU 96": "L’échelle de Norton estime le risque d’escarre à partir de l’état physique et mental, de l’activité, de la mobilité et de l’incontinence. Un score bas signale un risque élevé.",
 "QRM 97": "L’hypoxémie réduit l’oxygénation du sang et l’anémie diminue sa capacité à transporter l’oxygène. Ces deux facteurs aggravent la souffrance des tissus comprimés et freinent la cicatrisation.",
 "QRU 98": "Une pression externe prolongée déforme les tissus et comprime les petits vaisseaux. L’ischémie et la mort cellulaire peuvent ensuite survenir.",
 "QRM 99": "Douleur, maladie aiguë et peur de tomber peuvent se combiner et entretenir l’immobilisation. Ce syndrome gériatrique grave expose aux escarres et aux thromboses, mais une mobilisation précoce peut permettre la récupération.",
 "QRM 100": "Une force musculaire faible fait suspecter une sarcopénie, confirmée par une réduction de la quantité ou de la qualité musculaire. Alitement, dénutrition et hypercatabolisme accélèrent la perte musculaire.",
 "QRM 101": "Avec l’âge, la masse maigre diminue et la proportion de masse grasse augmente généralement. La tolérance au glucose peut se dégrader, tandis que les besoins en protéines restent importants.",
 "QRM 102": "Le Collège retient environ 30 kcal/kg/j, dont la moitié sous forme de glucides, et 1,2 g de protéines/kg/j en cas de fragilité. Les aliments peuvent fournir près de la moitié de l’eau quotidienne et, sous 1 500 kcal/j, le risque de déficits en micronutriments augmente.",
 "QRM 103": "L’hospitalisation, les troubles cognitifs et certains médicaments peuvent perturber les repas, tandis que l’inflammation peut couper l’appétit. L’hyperthyroïdie provoque surtout une augmentation des dépenses énergétiques.",
 "QRM 106": "Les repères enseignés dans cette édition du Collège sont de 3 à 4 produits laitiers par jour, des féculents à chaque repas selon l’appétit et au moins 5 portions de fruits et légumes par jour. Le repère de deux fois par semaine concerne le poisson seul.",
 "QRM 107": "Fractionner les prises, éviter un jeûne nocturne de plus de 12 heures et proposer une aide au repas facilitent les apports. La texture dépend des capacités de mastication et de déglutition, même en présence d’une prothèse dentaire.",
 "QRM 108": "Les compléments oraux, proposés en collation avec une texture adaptée, visent un supplément quotidien de 400 kcal ou de 30 g de protéines, ou les deux. Chez les patients âgés hospitalisés dénutris, ils pourraient réduire la mortalité à court terme, avec un niveau de preuve faible.",
 "QRM 109": "Une escarre sévère justifie les objectifs énergétiques et protéiques d’une personne dénutrie, et des compléments oraux sont recommandés après fracture du col fémoral. La décision de nutrition artificielle dépend de la sécurité de la déglutition, du pronostic et des objectifs de soins.",
 "QRU 110": "L’incontinence mixte associe des fuites à l’effort et des fuites précédées d’un besoin urgent d’uriner. Cette association est particulièrement fréquente chez la femme âgée.",
 "QRM 111": "Les centres cérébraux et médullaires coordonnent le détrusor et les sphincters par les voies nerveuses périphériques, autonomes et somatiques. Les reins assurent la production d’urine.",
 "QRM 112": "La vessie peut devenir moins sensible et le détrusor se contracter moins efficacement à la vidange malgré des contractions involontaires plus fréquentes au remplissage. Chez la femme, la pression de fermeture urétrale diminue aussi.",
 "QRM 113": "Une infection urinaire symptomatique, une confusion, une mobilité réduite ou un fécalome peuvent provoquer des fuites réversibles. Une diurèse excessive peut aussi dépasser les capacités de continence.",
 "QRM 114": "Les diurétiques accélèrent le remplissage vésical et les alphabloquants diminuent le tonus urétral. La toux provoquée par un inhibiteur de l’enzyme de conversion peut déclencher des fuites à l’effort.",
 "QRM 115": "La maladie de Parkinson, l’hydrocéphalie à pression normale, un AVC ou une neuropathie diabétique peuvent perturber le contrôle vésical et provoquer des urgenturies. La toux chronique de la BPCO favorise surtout les fuites à l’effort.",
 "QRM 116": "Rechercher d’abord une cause réversible, les comorbidités et les signes d’alerte comme une hématurie. Le calendrier mictionnel décrit les fuites et les volumes urinés, tandis que le bilan urodynamique est réservé à des indications ciblées.",
 "QRM 117": "Depuis la fracture, la lenteur des transferts laisse trop peu de temps pour atteindre les toilettes. Une chaise garde-robe et une aide aux transferts complètent les mictions programmées et la rééducation périnéale si elle est réalisable.",
 "QRM 118": "La maladie de Parkinson et le diabète peuvent favoriser les urgenturies, tandis que les accouchements répétés fragilisent le périnée. Rechercher aussi une cause médicamenteuse, en particulier la prise d’un diurétique pour l’insuffisance cardiaque.",
 "QRM 119": "Les facteurs déclenchants récents sont l’immobilisation postopératoire, les opioïdes qui freinent la vidange vésicale et le fécalome. Le diabète et la maladie de Parkinson constituent le terrain prédisposant.",
 "QRM 120": "Une vessie trop pleine peut fuir par regorgement et un globe peut provoquer une confusion aiguë. La stagnation des urines favorise les infections urinaires.",
 "QRM 123": "La filtration glomérulaire tend à diminuer avec l’âge, tandis que la masse grasse augmente aux dépens de la masse maigre et de l’eau corporelle. L’ajustement des doses dépend du médicament et de la fonction rénale du patient.",
 "QRM 125": "Plusieurs maladies peuvent justifier plusieurs traitements, mais la complexité de l’ordonnance favorise les oublis et les interactions. Hiérarchiser les objectifs avec le patient aide à conserver les médicaments les plus utiles.",
 "QRM 126": "Une infection ou une dénutrition peut modifier la tolérance aux médicaments, la polymédication multiplie les interactions et les déficits sensoriels favorisent les erreurs de prise. Une marge thérapeutique étroite accroît le risque de toxicité.",
 "QRM 127": "Un traitement complexe multiplie les occasions d’oubli, surtout en présence de troubles cognitifs, et un coût élevé peut empêcher le renouvellement. L’âge seul prédit mal l’observance.",
 "QRM 128": "Hypotension, tachycardie, frissons, prurit ou nausées d’apparition récente peuvent révéler une réaction transfusionnelle. Interrompre immédiatement la transfusion, conserver un accès veineux et évaluer la gravité.",
 "QRM 129": "Hors urgence hémorragique, transfuser un seul concentré de globules rouges à débit adapté puis réévaluer la tolérance et le besoin d’un second. Le furosémide préventif systématique et une durée minimale de quatre heures par poche ne sont pas recommandés."
};
function review(ch,rows){
 const changes=revisions[ch];
 if(!changes)return rows;
 return rows.map(q=>{
  const patch=changes[q.label];
  if(patch){
   const options=q.options.map(o=>({...o,text:patch.options?.[o.letter]??o.text}));
   const vignette=q.vignette?.replace('antidiarrhéique anticholinergique','antidiarrhéique opioïde périphérique')
     .replace('mais son mari est totalement autonome','mais il est habituellement autonome');
   q={...q,stem:patch.stem??q.stem,vignette,options,answer:patch.answer??q.answer,ref:patch.ref??q.ref,revised:true};
  }
  const note=explanations[q.label];
  if(!note||!/^([A-E0-9]+(?:,\s*[A-E0-9]+)*)\.$/.test(q.answer))return q;
  return {...q,answer:q.answer+' — '+note,supplement:true};
 });
}
function valid(q){
 return q.question?.trim()&&q.options.length>=2&&new Set(q.options).size===q.options.length&&q.options.every(o=>o&&o.trim())&&q.right.length&&new Set(q.right).size===q.right.length&&q.right.every(i=>Number.isInteger(i)&&i>=0&&i<q.options.length);
}
function bank(){
 const out=list.slice();
 const exam=typeof ANNALES_AUTHENTIQUES==='undefined'?[]:ANNALES_AUTHENTIQUES.session2025.internal.questions;
 exam.forEach((q,i)=>{
  const a=ANNALES_CORRECTIONS.qcm2025[i];
  // La question sur la sauvegarde de justice reste dans le dossier complet de la voie interne.
  if(!a?.correct||i===6)return;
  out.push({category:'annale',id:'interne-25-'+i,question:q.q,options:q.options,right:a.correct,why:a.note||'',
    ref:a.ref?['Référence du corrigé',a.ref]:null,source:'Extrait 2025 · voie interne · Q'+(i+1)+' · correction pédagogique'});
 });
 for(const ch of ['ch18','ch19','ch20']){
  let vignette='',dossier='';
  for(const [i,q] of (window.collegeReader?.practice(ch)||[]).entries()){
   const key=q.label.split(' · ')[0];
   if(dossier!==key){dossier=key;vignette=''}
   if(q.vignette)vignette=q.vignette;
   const letters=q.answer.match(/^([A-E0-9]+(?:,\s*[A-E0-9]+)*)\.(?:\s|$)/);
   if(!letters||q.figureId||!q.options.length||(ch==='ch18'&&['DP 6','DP 17'].includes(key)))continue;
   const right=letters[1].split(/,\s*/).map(l=>q.options.findIndex(o=>o.letter===l));
   if(q.selection==='QRU'&&right.length!==1)continue;
   const why=q.answer.slice(letters[0].length).replace(/^—\s*/,'').trim();
   out.push({category:ch==='ch20'?'college':'dossier',id:ch+'-'+i,caseKey:ch+'-'+key,selection:q.selection,chapter:ch,question:q.stem,context:vignette,options:q.options.map(o=>o.text),right,why,
     labels:q.options.map(o=>o.letter),max:Number(q.max)||0,ref:q.ref,revised:!!q.revised,supplement:!!q.supplement,
     source:(q.revised?'Adaptation pédagogique · ':'')+'Collège · 5ᵉ éd. (2021) · '+q.label});
  }
 }
 return out.filter(valid);
}
return {bank,list,refs,valid,review};
})();
