/* Deux parcours longitudinaux. Les sites d'une même personne ont chacun
   leur histoire, leurs mesures et leurs prescriptions. Le risque de survenue
   et le suivi de la cicatrisation ne modifient pas le stade initial. */
export const scaleTerms=[
 ['Norton','Risque de lésion de pression','État physique, état mental, activité, mobilité, incontinence. Cinq domaines de 1 à 4, total de 5 à 20. Un total bas traduit un risque accru. Le repère utilisé ici est inférieur à 14. Vérifie la version du service.'],
 ['Braden','Risque de lésion de pression','Perception sensorielle, humidité, activité, mobilité, nutrition et friction ou cisaillement. Cinq domaines de 1 à 4, le dernier de 1 à 3. Total de 6 à 23. Le risque augmente quand le total baisse. Dans la grille utilisée ici, 10 à 12 correspond à un risque élevé.'],
 ['Waterlow','Autre outil de risque','La cotation combine des facteurs cliniques, nutritionnels et des risques particuliers. Le sens est inverse de Braden et Norton. Plus le score monte, plus le risque augmente. Repères adultes du protocole cité, 10 ou plus à risque, 15 ou plus à haut risque, 20 ou plus à très haut risque. Ne convertis pas une échelle en une autre.'],
 ['PUSH','Suivi d’une même plaie','Associe le produit longueur × largeur, la quantité d’exsudat et le type de tissu. Une diminution du score va dans le sens d’une amélioration. Mesurer aussi la profondeur, les décollements, la douleur, les berges et la peau voisine.'],
 ['Douleur','Au repos, au geste, après le soin','Privilégier l’autoévaluation si possible. Sinon, évaluer le comportement, par exemple avec ALGOPLUS pour une douleur aiguë. Une cote de 2 sur 5 ou plus oriente vers une douleur et impose une prise en charge. La réévaluation utilise le même outil.']
];
export const woundSources=[
 ['International Guideline · Risque et jugement clinique','https://www.internationalguideline.com/risk'],
 ['International Guideline · Supports redistribuant la pression','https://www.internationalguideline.com/surfaces'],
 ['International Guideline · Évolution d’une lésion','https://www.internationalguideline.com/woundhealing'],
 ['AHRQ · Outils de risque, Braden et Norton','https://www.ahrq.gov/sites/default/files/publications/files/putoolkit.pdf#page=47'],
 ['MSD, professionnels · Échelle de Norton','https://www.msdmanuals.com/fr/professional/troubles-dermatologiques/ulc%C3%A8re-de-pression-escarre/ulc%C3%A8res-de-pression-escarres'],
 ['Salisbury NHS · Repères de Braden','https://mg.salisbury.nhs.uk/media/1817/bradenscale.pdf#page=2'],
 ['East London NHS · Grille de risque de Waterlow chez l’adulte','https://www.elft.nhs.uk/sites/default/files/Pressure%20Ulcer%20Prevention%20and%20Management%204.3.pdf#page=9'],
 ['Stotts et coll. · Validation de l’outil PUSH','https://pubmed.ncbi.nlm.nih.gov/11723157/'],
 ['HAS · Dénutrition chez les personnes de 70 ans et plus','https://www.has-sante.fr/upload/docs/application/pdf/2021-11/reco368_recommandations_denutrition_pa_cd_20211110_v1.pdf#page=14'],
 ['Équipe Doloplus · Évaluer la douleur aiguë','https://www.doloplus.fr/lechelle-algoplus/']
];
function scale(key,name,rows,value,max,tip,why){
 return {kind:'dose',custom:true,scale:{key,name,rows},value,unit:'/ '+max,
   ask:'Quel est le total de '+name+' ?',
   context:rows.map(([t,n])=>t+' '+n).join(' · '),hint:tip,why,
   event:'Le score de risque est ajouté au dossier de soins.'}
}
const stageTurn=(key,block,changes={})=>({...block,segment:key,...changes});
export function emma(c,second,decide){
 const h=c.steps,a=second.steps;
 const local=decide('lifted','Que mets-tu sur la rougeur intacte ?', 'Le talon est libre. Peau sèche et fermée, sans écoulement. Il n’y a plus de frottement ni de contact avec le lit.',
  ['Garder la zone visible et surveillée','Appliquer un hydrogel sous film occlusif','Poser une mèche d’alginate sur le talon'],
  'Au stade 1, je supprime les pressions et le cisaillement. Je surveille la peau intacte sans massage. Aucun pansement curatif systématique n’est nécessaire.',
  'La rougeur est mesurée et transmise. L’examen des autres points d’appui commence.',
  'Une mousse préventive peut se discuter en complément chez une personne à haut risque. Elle ne doit ni remettre le talon en appui ni empêcher l’inspection.',
  {edge:false,errors:['','L’humidification sous occlusion risque de macérer une peau fermée.','Les fibres sur une peau sèche n’absorbent aucun liquide.']});
 const norton=scale('lifted','Norton',[['État physique',2],['État mental',4],['Activité',1],['Mobilité',2],['Incontinence',3]],12,20,
  'Additionne les cinq cotations déjà relevées pour Emma.',
  '2 + 4 + 1 + 2 + 3 = 12/20. Le risque est élevé avec la grille retenue ici. Le risque augmente lorsque le total diminue. La lésion existante suffit déjà à justifier une prévention renforcée.');
 const mattress=decide('lifted','Quel support et quelle surveillance prévoir ?', 'Emma a un score de Norton de 12/20. Elle ne se tourne pas seule. Son matelas ordinaire s’affaisse sous le bassin.',
  ['Matelas redistribuant la pression et positions aidées individualisées','Matelas dynamique seul, sans mobilisation aidée','Matelas ordinaire et anneau sous chaque saillie osseuse'],
  'Je remplace le support inadapté par un matelas redistribuant la pression, par exemple une mousse haute spécification. Je programme avec l’équipe des changements de position adaptés et tracés.',
  'Au premier changement de position, l’équipe vérifie le talon, les deux hanches, le sacrum et les points de contact des dispositifs.',
  'La fréquence dépend du support, de la tolérance, de la peau, de la mobilité et des objectifs. Vérifier les consignes postopératoires. Rediscuter un support dynamique si la redistribution est insuffisante.',
  {edge:false,errors:['','Un matelas ne permet pas à lui seul d’assurer la surveillance ni tous les changements de position.','Les bords des anneaux concentrent la pression sur les tissus voisins.']});
 const analgesia=decide('ulcer','Comment reprendre le soin ?', 'Une seconde lésion du sacrum, déjà protégée à l’admission, doit être examinée. L’équipe aide Emma à rester sur le côté autorisé. Elle chiffre sa douleur à 6/10 au retrait.',
  ['Suspendre le geste douloureux, traiter et réévaluer','Finir le retrait à sec avant l’antalgie','Remplacer sa note par une échelle comportementale'],
  'Je suspends le geste, précise la douleur et adapte l’antalgie au terrain. Je reprends avec l’accord d’Emma après contrôle de l’effet, en privilégiant un retrait atraumatique.',
  'Après antalgie adaptée, Emma évalue la douleur à 2/10 et accepte la poursuite du soin.',
  'Anticiper les soins douloureux selon le délai d’action de l’antalgique. Une patiente qui peut coter sa douleur reste la première source. Sinon, une hétéroévaluation adaptée est utile.',
  {base:'foam',speech:'Attendez, ça me fait très mal quand vous décollez le bord.',errors:['','La douleur augmente lors de la traction. Le soin est interrompu.','Emma peut exprimer sa douleur et la chiffrer. Son évaluation doit être prise en compte.']});
 const derme={...a[1],treatment:{...a[1].treatment,remove:'foam',intro:'La douleur est contrôlée. Avec son accord, retire la protection du sacrum pour examiner le fond.'}};
 const hygiene=decide('clean','Comment nettoyer cette plaie non infectée ?', 'Une faible quantité de résidus est visible après le retrait. Le fond est fragile. Il n’y a pas de tissu nécrotique ni de signe d’infection.',
  ['Rincer doucement au sérum physiologique','Frotter énergiquement le fond avec une compresse','Appliquer systématiquement un antiseptique concentré'],
  'Après hygiène des mains et préparation du matériel selon le protocole, je rince doucement avec du sérum physiologique sans traumatiser le fond. Je sèche la peau voisine en tamponnant.',
  'Le fond est propre. L’exsudat est modéré. Les berges restent fragiles.',
  'Choisir une solution non agressive adaptée à la situation. Éviter les antiseptiques de routine et la friction. Adapter les précautions au contexte infectieux.',
  {apply:'rinse',errors:['','Le frottement risque de léser le derme exposé.','Ce geste peut léser les cellules réparatrices et n’est pas indiqué en routine.']});
 const follow=decide('pink','Quelles données comparer dans la grille PUSH ?', 'La fièvre a cédé. La plaie du sacrum passe de 3 × 2 cm à 1,8 × 1,2 cm. La même méthode de mesure est utilisée à chaque soin.',
  ['Longueur × largeur, exsudat et type de tissu','Profondeur, douleur et température corporelle','Mobilité, continence et nutrition'],
  'Pour le suivi PUSH, je compare le produit longueur × largeur, l’exsudat et le type de tissu. Ici, le produit des axes passe de 6 à 2,16 cm², avec moins de liquide et un début d’épithélialisation.',
  'L’amélioration du sacrum est documentée. Le stade initial reste inscrit au dossier.',
  'PUSH suit la cicatrisation. Norton et Braden évaluent le risque. Le produit des axes sert de repère et surestime souvent la surface réelle. Compléter par la profondeur, la peau voisine, la douleur et les complications.',
  {base:'absorb',before:'clean',errors:['','Ces observations complètent le suivi clinique, mais ne constituent pas les trois composantes de PUSH.','Ces données évaluent des facteurs de risque et ne décrivent pas la variation de la plaie.']});
 const exit=decide('resolving','Que transmettre à l’équipe de réadaptation ?', 'Emma peut se lever avec aide. La douleur diminue. Les repas restent à moitié consommés et elle ne se repositionne pas encore seule au fauteuil.',
  ['Sites, évolution, soins, appuis, mobilité, douleur et apports','Dimension actuelle de la plaie et date du prochain pansement seules','Ancien score de risque et ordonnance de pansements seuls'],
  'Je transmets l’état séparé du talon et du sacrum, les soins tolérés et les signes d’alerte. Je programme avec Emma les mobilisations aidées, le support d’assise, la surveillance cutanée et un bilan des apports et du poids.',
  'Emma sait signaler une brûlure, une nouvelle rougeur ou un pansement humide. L’équipe a reçu le plan de prévention au lit et au fauteuil.',
  'Réévaluer les risques à chaque changement d’état. Associer kinésithérapeute, ergothérapeute, équipe soignante et diététicien selon les besoins. Informer les proches avec son accord.',
  {errors:['','Une mesure isolée ne précise ni les sites à protéger ni les aides nécessaires.','Le score initial est ancien. Le risque au fauteuil et les apports ont changé.']});
 const p=(n,tag,items)=>items.map((s,i)=>stageTurn(tag,s,{phase:n}));
 const steps=[
  ...p(1,'Talon · au réveil',[h[0],h[1],h[2],h[3],local]),
  ...p(2,'Prévenir les autres appuis',[norton,mattress]),
  ...p(3,'Sacrum · premier soin',[analgesia,derme,{...a[2],event:'Avec l’accord d’Emma et de l’équipe, le support stabilise la position autorisée. Le sacrum est libre.'},hygiene,a[3]]),
  ...p(4,'Talon · le lendemain',[h[4],h[5],h[6]]),
  ...p(5,'Sacrum · évolution',[a[4],a[5],a[6],a[7]]),
  ...p(6,'Contrôle et transmission',[a[8],follow,h[7],exit])
 ];
 for(const s of steps){
  if(s.treatment?.context)s.treatment.context=s.treatment.context.replaceAll('Charles','Emma');
  if(s.event)s.event=s.event.replaceAll('Charles','Emma');
 }
 return {...c,steps,exams:[...new Set([...c.exams,...second.exams])],
  title:'Emma · talon et sacrum',
  brief:c.brief+' Une deuxième zone est surveillée au sacrum depuis l’admission.',
  intro:'Après une opération de la hanche droite, Emma bouge peu. Suis séparément son talon gauche et son sacrum, de l’examen au transfert en réadaptation.',
  question:'Précisez les stades des lésions du talon et du sacrum. Proposez la décharge, les soins locaux et la surveillance. Distinguez l’irritation liée aux selles de l’infection en extension.',
  memo:[c.memo[0],c.memo[1], 'Au sacrum, une perte partielle avec derme exposé relève du stade 2. Contrôler l’exsudat. Protéger la peau irritée par les selles. Fièvre et rougeur en extension imposent une évaluation urgente.']};
}


export function gisele(c,decide){
 const s=c.steps;
 const braden=scale('deep','Braden',[
  ['Perception sensorielle',3],['Humidité',2],['Activité',1],['Mobilité',2],['Nutrition',2],['Friction ou cisaillement',1]
 ],11,23,'Additionne les cotations des six domaines.',
 '3 + 2 + 1 + 2 + 2 + 1 = 11/23. C’est un risque élevé dans la grille proposée. Un faible score de friction et cisaillement appelle une attention particulière lors des transferts.');
 const team=decide('deep','Comment éviter le cisaillement pendant le transfert ?', 'Gisèle s’affaisse dans le lit. Elle a besoin d’une aide complète et ne peut pas se soulever seule. Un dispositif de transfert et deux soignants formés sont disponibles.',
  ['Utiliser une aide au transfert et vérifier les nouveaux appuis','La tirer par les épaules sur le drap du lit','Redresser complètement le dossier et la laisser glisser'],
  'Je prévois un transfert aidé avec un matériel adapté et une équipe formée. J’évite la traction sur la peau et le glissement. Je vérifie la position, les points d’appui et la tolérance.',
  'La position est revue avec les soignants. La douleur reste contrôlée et la protection ne plisse pas.',
  'La position dépend aussi des impératifs respiratoires, des repas et de la tolérance. Ne pas imposer une inclinaison identique à tous.',
  {base:'absorb',errors:['','La traction sur les épaules et le frottement risquent de blesser Gisèle.','Le bassin glisse et les forces de cisaillement augmentent.']});
 const nutrition=decide('deep','Comment interpréter cette évolution nutritionnelle ?', 'Gisèle est passée de 60 à 56 kg en un mois, sans œdème. Elle a réduit ses apports de plus de moitié depuis dix jours.',
  ['Dénutrition constituée, sévérité à évaluer','Risque seul, car la perte reste sous 10 %','Diagnostic impossible sans albuminémie'],
  'À 89 ans, je retiens une dénutrition. La perte de 6,7 % en un mois remplit un critère phénotypique et la réduction des apports d’au moins 50 % depuis plus d’une semaine un critère étiologique. J’évalue ensuite la sévérité.',
  'Gisèle décrit une douleur buccale. Le repas est adapté et une aide est organisée. Un suivi des apports et du poids est programmé.',
  'Chercher et traiter la cause, examiner la bouche et la déglutition. Adapter l’enrichissement, les protéines, les liquides et les compléments au bilan et aux comorbidités. Évaluer le risque de renutrition inappropriée.',
  {base:'absorb',speech:'J’ai mal quand je mâche, je laisse la moitié du plateau.',errors:['','La durée considérée change le seuil de perte de poids.','L’albuminémie ne suffit pas à définir le diagnostic initial.']});
 const escalation=decide('filled','La cicatrisation stagne. Que réévaluer ?', 'Sur plusieurs contrôles, la profondeur se stabilise à 1,4 cm malgré les soins. Pas de signe de sepsis. L’équipe signale que le coussin du fauteuil s’affaisse.',
  ['Revoir appuis, perfusion, infection, nutrition et soins avec l’équipe spécialisée','Augmenter seulement le volume de la mèche','Poursuivre sans réévaluation tant que l’os est couvert'],
  'Je reprends l’évaluation de la plaie et de la personne. Je vérifie les pressions au lit et au fauteuil, la perfusion, l’infection profonde, les apports et la technique de soin. Je rediscute le plan avec l’équipe spécialisée et Gisèle.',
  'La mise en charge est revue. Une consultation spécialisée permet de discuter les options et leurs contraintes avec Gisèle.',
  'Une détersion, une thérapie par pression négative ou une couverture chirurgicale relèvent d’indications précises. Aucune n’est systématique sur le seul stade. Protéger les structures à risque et tenir compte du projet de vie.',
  {base:'cmc',before:'bone',errors:['','Le bourrage comprimerait les tissus en cours de réparation.','Une stagnation persistante justifie de rechercher un obstacle à la cicatrisation.']});
 const pressure=decide('black','Quel changement impose une nouvelle alerte immédiate ?', 'Le talon droit a été vu par l’équipe vasculaire. La plaque reste sèche et stable. Une surveillance rapprochée a été organisée en attendant la suite de la prise en charge.',
  ['Décollement humide avec douleur ou inflammation nouvelle','Persistance de la même couleur noire sèche','Baisse isolée de la douleur après l’antalgique'],
  'Un décollement humide, une fluctuation, un écoulement, une inflammation ou une douleur nouvelle imposent une réévaluation urgente. Je recherche une aggravation de l’ischémie et une infection locale ou générale.',
  'La plaque est toujours sèche. Les critères d’alerte sont transmis aux équipes de jour et de nuit.',
  'Une nécrose sèche stable du talon ischémique peut être laissée en place et protégée. Une nécrose humide ou infectée modifie l’urgence. La conduite est médicochirurgicale et vasculaire.',
  {base:'dryShield',errors:['','L’aspect sombre et sec est connu. Cherche un changement de stabilité ou un signe de complication.','L’effet attendu de l’antalgique n’établit pas à lui seul une aggravation.']});
 const p=(n,tag,items)=>items.map(row=>stageTurn(tag,row,{phase:n}));
 const steps=[
  ...p(1,'Trochanter · premier soin',[s[0],s[1],s[2],s[3],s[4]]),
  ...p(2,'Ischion · bilan spécialisé',[s[10],s[11],s[12],s[13],s[14]]),
  ...p(3,'Talon droit · ischémie',[s[16],s[17],pressure]),
  ...p(4,'Prévention et nutrition',[braden,team,nutrition]),
  ...p(5,'Trochanter · suivi',[s[5],s[6],s[7],s[8],s[9]]),
  ...p(6,'Ischion · évolution',[s[15],escalation,s[19]])
 ];
 // Le pansement secondaire repose sur le produit réellement choisi, y compris si plusieurs solutions conviennent.
 for(const item of steps){
   if(Number.isInteger(item.treatment?.appliedAt)){
     const prior=s[item.treatment.appliedAt];item.treatment.appliedAt=steps.findIndex(v=>v.treatment===prior.treatment)
   }
 }
 return {...c,steps,title:'Gisèle · les plaies profondes',
  brief:'Gisèle, 89 ans, est très dépendante après un séjour en réanimation. Trois lésions distinctes sont déjà suivies. Les appuis sont supprimés et l’équipe vasculaire prend en charge le pied droit. Le soin commence au trochanter après antalgie.',
  intro:'Trois plaies distinctes, déjà présentes au transfert. Au trochanter, une cavité très humide. À l’ischion, une douleur nouvelle. Au talon, une plaque noire sur pied froid.'};
}
