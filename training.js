// Entraînements originaux. Les indices justes restent attachés à chaque vignette.
const Training=(()=>{
const refs={
 confusion:['HAS · Confusion aiguë','https://www.has-sante.fr/jcms/c_819557/fr/'],
 chute:['HAS · Chutes répétées','https://www.has-sante.fr/jcms/c_793371/fr/evaluation-et-prise-en-charge-des-personnes-agees-faisant-des-chutes-repetees'],
 nutrition:['HAS · Dénutrition à partir de 70 ans','https://www.has-sante.fr/jcms/p_3165944/fr/diagnostic-de-la-denutrition-chez-la-personne-de-70-ans-et-plus'],
 tc:['NICE · Traumatisme crânien, NG232','https://www.nice.org.uk/guidance/ng232/chapter/recommendations'],
 avk:['HAS · Accidents des antivitamines K','https://www.has-sante.fr/jcms/c_687296/fr/'],
 cardio:['HAS · Insuffisance cardiaque','https://www.has-sante.fr/jcms/c_1242983/fr/guide-parcours-de-soins-de-l-insuffisance-cardiaque'],
 diab:['Assurance Maladie · Glycémie','https://www.ameli.fr/assure/sante/themes/diabete-adulte/diabete-symptomes-evolution/acido-cetose-hypoglycemie-hyperglycemie'],
 rein:['Notice professionnelle · Metformine','https://base-donnees-publique.medicaments.gouv.fr/medicament/67335269/extrait'],
 ris:['Notice professionnelle · Risperdal','https://base-donnees-publique.medicaments.gouv.fr/medicament/65335345/extrait'],
 esc:['Notice professionnelle · Seroplex','https://base-donnees-publique.medicaments.gouv.fr/medicament/65503782/extrait'],
 zol:['Notice professionnelle · Stilnox','https://base-donnees-publique.medicaments.gouv.fr/medicament/63179285/extrait'],
 bzd:['HAS · Arrêt des benzodiazépines','https://www.has-sante.fr/jcms/c_2038262/fr/'],
 droit:['Service Public · Sauvegarde de justice','https://www.service-public.fr/particuliers/vosdroits/F2075']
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
function valid(q){
 return q.question?.trim()&&q.options.length>=2&&new Set(q.options).size===q.options.length&&q.options.every(o=>o&&o.trim())&&q.right.length&&new Set(q.right).size===q.right.length&&q.right.every(i=>Number.isInteger(i)&&i>=0&&i<q.options.length);
}
function bank(){
 const out=list.slice();
 const exam=typeof ANNALES_AUTHENTIQUES==='undefined'?[]:ANNALES_AUTHENTIQUES.session2025.internal.questions;
 exam.forEach((q,i)=>{
  const a=ANNALES_CORRECTIONS.qcm2025[i];
  // Une proposition ambiguë de protection juridique reste discutée dans les archives.
  if(!a?.correct||i===6)return;
  out.push({category:'annale',id:'interne-25-'+i,question:q.q,options:q.options,right:a.correct,why:a.answer.join(' ')+' '+(a.note||''),source:'Extrait 2025 · voie interne · Q'+(i+1)+' · correction pédagogique'});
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
   out.push({category:ch==='ch20'?'college':'dossier',id:ch+'-'+i,caseKey:ch+'-'+key,selection:q.selection,chapter:ch,question:q.stem,context:vignette,options:q.options.map(o=>o.text),right,why,source:'Collège · 5ᵉ éd. (2021) · '+q.label});
  }
 }
 return out.filter(valid);
}
return {bank,list,refs,valid};
})();
