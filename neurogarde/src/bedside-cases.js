// Signes, chronologie et données inventés pour ces dossiers de formation.
const inspect=(ask,...entries)=>({kind:'inspect',ask,entries,hint:'Compare les signes et leur évolution. Le dossier garde les résultats déjà obtenus.'});
const reasoning={
 p12:'Associer la température mesurée à l’état de conscience et aux constantes. Une mesure isolée ne traduit pas l’instabilité de la pression artérielle.',
 trauma:'Dater séparément l’ouverture des yeux, la parole et la meilleure réponse motrice. Décrire aussi le diamètre et la réactivité de chaque pupille et la symétrie des mouvements.',
 fluid:'Préciser la position tolérée, le retentissement sur la parole et les signes de congestion. Ne pas imposer le décubitus pour reproduire la gêne.',
 pe:'Une pression artérielle conservée ne suffit pas à rassurer devant une dyspnée aiguë avec tachycardie. Préciser le côté et le caractère récent de l’asymétrie des mollets.',
 lung:'Décrire la durée du comptage, l’effort, la parole et le côté des signes auscultatoires. La gêne respiratoire se juge aussi cliniquement.',
 sugar:'Dater la glycémie par rapport au malaise. La vigilance et la déglutition doivent être évaluées séparément avant toute prise par la bouche.',
 metformin:'Confronter les prises réelles aux pertes digestives et à la baisse de la diurèse. L’ordonnance seule ne précise pas la dernière dose prise.',
 fragileDM:'Le chiffre du jour ne résume pas les épisodes matinaux. Rapprocher les valeurs basses de l’horaire des repas et des symptômes.',
 footDM:'Décrire la plaie même indolore, les signes d’infection et la perfusion. Des pouls perçus ne suffisent pas à exclure une artériopathie.'
};
function explain(id,steps){
 for(const s of steps)if(s.entries&&!s.why)s.why=reasoning[id];
 return steps;
}
const interview=(...entries)=>({...inspect('Que veux-tu préciser ?',...entries),kind:'interview'});
const choose=(ask,good,other,last,why,hint,event)=>({kind:'act',ask,opts:[good,other,last],why,hint,event});
const tests=(ask,items,event,why,hint)=>({kind:'order',ask,items,count:2,event,why,hint});
const calc=(ask,value,unit,why,hint)=>({kind:'dose',custom:true,ask,value,unit,why,hint});
const patient=(id,title,name,v,source,steps,brief,memo,trap,avatar=1,group='diab')=>({
 id,group,patient:name,title,brief,avatar,mood:id==='sugar'?'tremor':'sick',v,steps:explain(id,steps),source,exams:['evcp-2023-34'],memo,trap,
 intro:'Évalue la gravité, choisis les examens utiles et adapte ta conduite aux résultats.',
 question:'Quels éléments as-tu retrouvés ? Précise la décision, les risques et le suivi.'
});
const sugar=patient('sugar','Le déjeuner est en retard','Alice · 81 ans',[103,125,70,97,36.8],'hypo',[
 inspect('Au domicile, pendant le malaise, que constates-tu ?',
 ['talk','Contact et déglutition','Elle est bien éveillée, répond clairement et gère ses sécrétions.'],
 ['sugar','Glycémie au doigt','Le lecteur affiche 0,54 g/L.'],
 ['skin','Peau et mains','Front humide et tremblements des mains.']),
 choose('Quelle première action à domicile ?','La mettre au repos et donner du sucre rapide par la bouche','Attendre le taux de sucre du laboratoire','Donner seulement un biscuit gras et la laisser partir','Une glycémie basse chez une personne consciente qui avale permet un resucrage oral immédiat.','La vigilance détermine si elle peut avaler sans danger.'),
 calc('Combien de grammes de sucre rapide donner pour le premier resucrage oral standard chez cette adulte ?',15,'g','Donner 15 g de sucre rapide. Vérifier la teneur de la présentation disponible.','Cherche le repère du premier resucrage chez un adulte conscient.'),
 calc('Le sachet contient 5 g de sucre. Combien de sachets prépares-tu ?',3,'sachets','15 g ÷ 5 g par sachet = 3 sachets.','Divise la quantité choisie par le poids d’un sachet.'),
 calc('Après la prise, dans combien de minutes contrôles-tu à nouveau la glycémie ?',15,'min','Recontrôle à 15 minutes. Rester auprès d’elle et surveiller la vigilance.','Il faut laisser agir le sucre sans attendre le repas suivant.'),
 {...choose('Elle avale toujours normalement. Que fais-tu ?','Répéter le resucrage et la surveillance, alerter si persistance ou aggravation','Donner la dose d’insuline du soir','La laisser rentrer seule puisque les tremblements diminuent','Encore sous 0,70 g/L, elle doit être resucrée et réévaluée.','Compare la valeur au seuil de 0,70 g/L.','Après contrôle, 0,91 g/L. Elle se sent mieux, le repas est prêt.'),frame:['15 minutes plus tard','tremor',[90,124,70,98,36.8],'Glycémie à 0,62 g/L. Les tremblements diminuent.'],mood:'well'},
 choose('Que vérifier avec elle avant de conclure ?','Heure du repas, injection réelle et capacité à réagir à une récidive','Uniquement la prochaine date de pesée','Laisser la même organisation sans revoir les injections','Le repas a été retardé après l’injection. Organiser la concordance avec les repas et revoir le schéma avec le prescripteur.','Cherche pourquoi le sucre a baissé.')
],'Sa voisine te signale un malaise soudain. Alice vit avec un diabète traité par insuline.',['Vérifier glycémie et déglutition','Resucrer immédiatement si la voie orale est sûre','Recontrôler et éviter la récidive'],'Si la vigilance se dégrade, plus rien par la bouche. Appeler immédiatement le 15 ou le 112 et vérifier la respiration.',0);
const renal=patient('metformin','Trois jours de diarrhée','Yves · 78 ans',[105,102,62,97,37.4],'metformin',[
 interview(['patient','Qu’arrivez-vous à boire ?','Je vomis presque tout depuis ce matin.'],['proche','Quand a-t-il uriné ?','Très peu depuis hier soir.'],['patient','Quels médicaments avez-vous pris ?','Mes comprimés de metformine, même ce matin.']),
 choose('Quel risque justifie une évaluation urgente et une adaptation dès maintenant ?','Déshydratation avec accumulation possible de metformine','Déséquilibre ancien jugé uniquement sur son poids','Simple intolérance attendue ne demandant pas de bilan','Organiser une prise en charge médicale urgente devant oligurie et vomissements. Vérifier perfusion, signes d’acidose et tolérance.','Qu’est-ce qui conditionne l’élimination du médicament ?'),
 choose('Comment gères-tu la metformine pendant cette déshydratation ?','Suspension temporaire immédiate','Poursuite à la même dose tant que la glycémie est normale','Ajout de comprimés pour compenser les pertes','Ne pas attendre que la créatinine monte pour suspendre en cas de déshydratation. Réévaluer les autres médicaments.','Le patient ne compense pas ses pertes.'),
 tests('À l’arrivée, quels groupes apprécient les conséquences rénales et métaboliques immédiates ?',['Sodium, potassium, bicarbonates et créatinine','Glycémie, gaz du sang et lactate si acidose suspectée','Cholestérol et triglycérides','Anticorps antithyroïdiens','Hémoglobine glyquée seule'],'Créatinine à 186 µmol/L contre 82 il y a deux jours. Potassium 4,8 mmol/L, bicarbonates 23 mmol/L, pH 7,39, lactate 1,4 mmol/L. Glycémie 1,42 g/L.','Comparer à une valeur récente. Une glycémie isolée ne mesure ni la filtration rénale ni une acidose.','Ici il faut rechercher insuffisance rénale et acidose.'),
 choose('Que montre ce bilan ?','Insuffisance rénale aiguë sans acidose lactique documentée','Acidose lactique certaine car la créatinine est haute','Fonction rénale normale pour son âge','La créatinine a plus que doublé. Le pH et le lactate ne plaident pas pour une acidose lactique. Évaluer la volémie et rechercher les causes associées.','Compare la créatinine à la valeur de référence.'),
 choose('Pendant la correction des pertes, que surveilles-tu ?','Pression, diurèse, signes de surcharge, ions, créatinine et glycémies','Poids mensuel uniquement','Débit de filtration calculé une fois en phase instable','Adapter les apports au terrain et à la réponse. Une estimation de filtration isolée est peu fiable en phase aiguë.','Le bilan doit suivre à la fois la tolérance et la récupération.'),
 choose('À distance, le débit de filtration reste stable à 25 mL/min. Quelle décision ?','Ne pas reprendre la metformine et revoir le plan antidiabétique','Reprendre automatiquement après la dernière selle liquide','Reprendre à dose complète si le patient mange','La metformine est contre-indiquée si le débit est inférieur à 30 mL/min. Prévoir des consignes écrites pour les maladies intercurrentes.','Le trouble digestif a disparu, la fonction rénale reste altérée.')
],'Yves prend un traitement pour son diabète de type 2. Il ne tient plus debout après plusieurs jours de diarrhée.',['Évaluer la gravité et les pertes','Suspendre la metformine en cas de déshydratation','Surveiller diurèse, biologie et reprise éventuelle'],'Ne pas reprendre automatiquement un médicament suspendu. Vérifier la fonction rénale stabilisée.');
const fragile=patient('fragileDM','Des réveils difficiles','Mireille · 86 ans',[75,128,71,97,36.7],'dmGuide',[
 interview(['proche','Que se passe-t-il le matin ?','Elle se réveille en sueur et confuse, puis va mieux au petit déjeuner.'],['patient','Comment mangez-vous ?','Je saute souvent le dîner.'],['équipe','Qu’indique le carnet ?','Plusieurs glycémies matinales entre 0,52 et 0,61 g/L. Aujourd’hui 1,05 g/L et aucun symptôme.']),
 choose('Quelle hypothèse oriente ta revue de l’ordonnance ?','Des hypoglycémies répétées','Une aggravation certaine de la démence','Un diabète insuffisamment traité par principe','Les valeurs basses coïncident avec les symptômes. Ce matin la glycémie est normale, il faut comprendre et prévenir les récidives.','Compare les mesures aux symptômes dans le temps.'),
 tests('Quels examens aident à revoir le traitement de fond ?',['Hémoglobine glyquée, reflet des derniers mois','Créatinine, fonction rénale estimée et ionogramme','Troponine en série sans symptôme évocateur','Anticorps de la thyroïde','Dosage de l’insuline à chaque repas'],'Hémoglobine glyquée à 6,1 %. Débit de filtration estimé stable à 34 mL/min. Le pilulier contient du gliclazide.','Associer le carnet de glycémies au bilan rénal. Une moyenne ne suffit pas pour repérer les hypoglycémies.','Cherche le niveau de contrôle et les facteurs d’accumulation.'),
 choose('Quel lien fais-tu entre traitement et malaises ?','Le gliclazide peut favoriser des hypoglycémies avec les repas sautés','Le gliclazide exclut une hypoglycémie s’il est pris le matin','La moyenne rassure suffisamment pour ignorer les malaises','Le gliclazide est un sulfamide hypoglycémiant. Les apports irréguliers et l’insuffisance rénale augmentent le risque.','Quel traitement stimule la sécrétion d’insuline ?'),
 choose('Quel objectif privilégier chez cette patiente fragile ?','Réévaluer rapidement et alléger le traitement à risque avec un objectif individualisé','Intensifier pour viser moins de 6 %','Supprimer les contrôles matinaux','Éviter les hypoglycémies prime ici. Discuter la suspension du sulfamide et adapter le traitement aux fonctions rénales et aux repas.','Le contrôle actuel a un coût clinique.'),
 choose('Après adaptation, quelles données demandes-tu à l’équipe ?','Glycémies ciblées, symptômes, repas et erreurs de prise','Hémoglobine glyquée quotidienne','Seulement le nombre de comprimés livrés','Vérifier la disparition des épisodes, la tolérance et les glycémies à différents horaires. Transmettre un plan d’action au patient et à ses aidants.','Une moyenne sur plusieurs mois change-t-elle dès demain ?')
],'Consultation en établissement. Mireille est fragile et a fait deux chutes récentes. Elle est bien réveillée aujourd’hui.',['Documenter le lien avec une glycémie basse','Évaluer traitements, repas et rein','Alléger si besoin et surveiller les récidives'],'Un très bon chiffre moyen peut masquer des épisodes dangereux.',2);
const foot=patient('footDM','Une trace sur la chaussette','Léon · 76 ans',[82,139,72,97,36.7],'dmGuide',[
 inspect('Il ne se plaint pas. Que retrouves-tu en retirant les chaussures ?',['foot','Peau et points d’appui','Sous l’avant-pied droit, petite plaie sous une callosité. Pas de pus ni de rougeur diffuse.'],['knee','Perfusion des membres','Pied chaud. Pouls du pied perceptibles. Pas de nécrose visible.'],['hip','Chaussage et appuis','Semelle déformée sous l’avant-pied. Anciennes chaussures trop étroites.']),
 choose('Quelle exploration cible une perte de sensibilité protectrice ?','Test au monofilament de 10 g sur peau saine selon procédure','Score de marche uniquement','Pression directe du monofilament au fond de la plaie','La neuropathie peut rendre la plaie indolore. Compléter l’examen vasculaire, cutané et mécanique des deux pieds.','Ne pas tester sur une ulcération.','Il ne sent pas plusieurs contacts au monofilament sur les zones testées.'),
 choose('Quelle décision immédiate ?','Décharger le pied, protéger la plaie et organiser un avis spécialisé sous 24 à 48 h','Attendre que la plaie devienne douloureuse','Encourager la marche en appui sur la plaie','Évaluation médicale immédiate, suppression de l’appui et recherche d’infection ou d’ischémie. Ici, organiser un avis multidisciplinaire sous 24 à 48 h. En cas de signe de gravité, adresser directement aux urgences.','La douleur est un signal peu fiable chez lui.'),
 choose('Sans argument clinique d’infection, quel principe retenir ?','Soins locaux et décharge, sans antibiotique systématique','Antibiotique systématique jusqu’à fermeture','Désinfection seule en maintenant les mêmes appuis','Une plaie n’est pas nécessairement infectée. Réévaluer régulièrement sa profondeur et son évolution.','Distingue présence d’une plaie et infection clinique.'),
 choose('Le soir, un pied froid et pâle apparaît. Quelle priorité ?','Évaluation vasculaire en urgence','Prochain rendez-vous habituel','Contrôle après un essai de marche prolongée','Une ischémie aiguë doit être exclue immédiatement, même en l’absence de douleur.','L’évolution de la perfusion prime sur la taille de la plaie.'),
 choose('Après cicatrisation et prise en charge spécialisée, quel plan de prévention ?','Inspection quotidienne des pieds, chaussage adapté, suivi podologique et aide si besoin','Inspection seulement en cas de douleur','Marche pieds nus pour tester le sol','Prévenir la récidive en examinant les pieds et l’intérieur des chaussures. Vérifier que le patient ou un proche peut le faire.','La neuropathie persiste après cicatrisation.')
],'Léon vit avec son diabète depuis vingt ans. Une tache apparaît sur sa chaussette alors qu’il n’a aucune douleur.',['Inspecter peau, perfusion, appuis et sensibilité','Décharger et orienter sans attendre','Éduquer et organiser le suivi'],'Une plaie indolore peut être grave.',1);
export const additions=[sugar,renal,fragile,foot];

// Preserve step identifiers on existing cases so saved copies remain available.
const neuro=(later=false)=>({
 ...inspect(later?'Mardi 9 mars, 8 h 30 aux urgences. Équipe alertée. Compare l’examen au précédent pendant la stabilisation.':'Mardi 9 mars, 8 h 10 à domicile. Après contrôle des fonctions vitales, examine Joseph.',
 ['talk','Parole et orientation',later?'Il réagit quand on lui parle. Il commence une phrase, puis s’arrête.':'Il se tourne vers toi et te salue spontanément.'],
 ['pupils','Réaction des pupilles à la lumière',later?'À droite, pupille large et peu réactive. À gauche, elle se resserre à la lumière.':'Les deux pupilles ont la même taille et se resserrent à la lumière.'],
 ['arms','Motricité des deux bras',later?'Il obéit à la consigne mais le bras gauche retombe.':'Il lève ses deux bras à la demande et les maintient.'],
 ['head','Ouverture des yeux',later?'Il ouvre les yeux uniquement quand on l’appelle.':'Ses yeux s’ouvrent spontanément.']),
 followup:{talk:[['Comment vous appelez-vous ? Où sommes-nous et quel jour est-on ?',later?
  'Joseph… Je suis toujours chez moi, non ? On est dimanche, je crois.':
  'Je m’appelle Joseph. Chez moi, ce mardi 9 mars.']]}
});
export function bedsideCase(c){
 const a=c.steps;
 if(c.id==='trauma'){
  c.brief='Appelé à domicile après un choc crânien, tu as alerté les secours. Nous sommes le mardi 9 mars. Joseph prend un antivitamine K. Respiration et circulation stables. La surveillance commence sur place.';
  c.refs=['tcnice','avkUrgent'];
  c.memo=['Comparer les trois réponses de Glasgow, les pupilles et les mouvements.','Organiser un scanner urgent et le bilan de coagulation sans délai.','Si hémorragie sous antivitamine K, suspendre, réverser en urgence et contrôler.'];
  a.splice(0,a.length,neuro(),
   calc('Quel est le score de Glasgow initial sur 15 ?',15,'points','Yeux spontanés 4 + parole orientée 5 + réponse aux ordres 6 = 15. Les pupilles sont suivies séparément.','Additionne ouverture des yeux, réponse verbale et meilleure réponse motrice.'),
   choose('À l’arrivée aux urgences, quelle décision malgré le premier examen ?','Scanner cérébral sans injection en urgence et surveillance','Simple retour accompagné si le score reste à 15','Radiographie du crâne puis décision selon les clichés','L’anticoagulant augmente le risque hémorragique. Ne pas attendre un déficit pour explorer ni retarder le scanner pour le bilan sanguin.','Quelle exploration recherche directement le saignement ?'),
   a[2],
   {...choose('Pendant l’attente, il devient somnolent. Quelle est ta priorité ?','Appeler immédiatement du renfort et reprendre l’évaluation vitale','Conserver le délai prévu et attendre la prochaine visite','Finir le bilan de chute complet avant de prévenir l’équipe','Déclencher l’alerte, assurer la liberté des voies aériennes en protégeant le rachis, contrôler respiration, saturation et circulation. Surveiller en continu, vérifier la glycémie et accélérer le scanner.','La vigilance a changé. Que faut-il assurer en premier ?'),frame:['08 h 30','sleep',[90,148,82,96,36.8],'Somnolence nouvelle au retour de la prise de sang.']},
   neuro(true),
   calc('Quel est son nouveau score de Glasgow ?',13,'points','Yeux à la voix 3 + parole confuse 4 + obéit aux ordres 6 = 13. On cote la meilleure réponse motrice et on signale séparément l’asymétrie.','La pupille ne fait pas partie des trois composantes.'),
   choose('Quel message transmettre en priorité ?','Glasgow de 15 à 13, pupille droite dilatée et faiblesse gauche sous antivitamine K','Gaz du sang à attendre avant de signaler la dégradation','Fatigue probable, motricité normale car il répond aux ordres','Anisocorie nouvelle et déficit focal imposent une imagerie immédiate dès stabilisation et un avis spécialisé urgent. Dater le changement.','Compare aux constatations de 08 h 10.','Scanner immédiat après stabilisation. Hématome sous-dural aigu droit.'),
   choose('Quelle conduite spécifique avec cette hémorragie sous antivitamine K ?','Suspendre le traitement et organiser la réversion urgente par concentré de complexe prothrombinique et vitamine K','Attendre la décroissance spontanée du traitement','Donner uniquement la moitié de la prochaine dose','Hémorragie grave. Réversion sans délai selon le protocole local, surveillance neurologique rapprochée, contact immédiat avec réanimation et neurochirurgie.','L’anticoagulant identifié détermine la réversion.'),
   choose('Que contrôler après la réversion ?','Coagulation (INR rapidement après administration), Glasgow, pupilles, motricité et constantes','Temps de saignement seul','Retour de la marche avant tout contrôle','Contrôler l’efficacité de la réversion et surveiller une aggravation. L’INR est le rapport normalisé qui mesure ici l’effet de l’antivitamine K.','Deux risques persistent, neurologique et hémorragique.'),
   a[6]);
 }
 if(c.id==='floor'||c.id==='fracture'){
  const j=c.id==='floor'?1:0;
  a[j]=choose('À domicile, après contrôle des fonctions vitales, que transmets-tu au 15 ?','Heure possible, mécanisme, douleur, traitement et temps au sol','Le seul âge pour décider du mode de transport','Une estimation de la marche après essai d’appui','Rester auprès de la patiente, la protéger du froid et surveiller. Éviter la mise en charge et toute mobilisation forcée. Faire évaluer et soulager la douleur.','Quelles informations changent l’urgence et la sécurité du transport ?');
  a[j+1].ask='Sans déplacer la patiente, où retrouves-tu des signes de lésion ?';
  a[j+2].context='Aux urgences, après transport sécurisé et analgésie. Les résultats de terrain figurent dans le dossier.';
 }
 if(c.id==='fluid')a[0]=inspect('L’alerte est donnée. Examine la patiente pendant la prise en charge.',
  ['breath','Auscultation des bases','Crépitants aux deux bases. Fréquence respiratoire de 24 par minute.'],
  ['edema','Chevilles et signe du godet','Œdèmes symétriques. Une empreinte persiste après pression douce.'],
  ['talk','Parole et tolérance du décubitus','Elle reste assise et reprend son souffle au milieu des phrases.']);
 if(c.id==='pe')a[0]=inspect('L’alerte est donnée. Compare les signes sans masser les jambes.',
  ['breath','Respiration et douleur','Respiration rapide et superficielle, avec une grimace à l’inspiration.'],
  ['edema','Volume des deux mollets','Mollet gauche plus volumineux.'],
  ['pulse','Pouls et pression artérielle','Tachycardie à 116 par minute. La pression est encore conservée.']);
 if(c.id==='p12')a[3]=inspect('L’alerte est donnée. Précise les signes sous neuroleptique.',
  ['skin','Peau du visage et du cou','Front et cou couverts de sueur.'],
  ['pulse','Pouls et pression artérielle','Pouls à 129 par minute et pression fluctuante.'],
  ['head','Température et contact','Température mesurée à 39,6 °C, contact altéré.']);
 if(c.id==='lung')a[1]=inspect('Pendant les soins, précise les signes respiratoires.',
  ['breath','Respiration sur 30 secondes','Seize inspirations en trente secondes, avec effort visible.'],
  ['talk','Parole','Margot est essoufflée au repos. L’équipe poursuit les soins.'],
  ['ecg','Auscultation pulmonaire','Des crépitants sont localisés à la base droite.']);
 if(c.id==='lung')a[2].context='Le prélèvement confirme la grippe. La surveillance respiratoire continue.';
 if(c.id==='p0')a.find(s=>s.kind==='regimen').ask='Dans cette indication, quel rythme et quelle durée limite retenir ?';
 // Quantité préparée et dose écrite sont deux décisions. La conversion n’apparaît qu’après la seconde.
 for(let i=0;i<a.length;i++){
  const x=a[i];
  if(x.kind==='dose'&&a[i+1]?.kind==='pour'){
   const next=a[i+1];
   next.challenge=true;next.label='Préparation simulée · une seule prise';
   next.ask='la dose que tu viens de prescrire.';
   next.why=x.why+' '+next.why;
   x.why='La dose en milligrammes est correcte. Utilise maintenant la présentation disponible pour préparer une seule prise.';
   x.hint='Vérifie l’âge, l’indication et la fréquence. Écris les milligrammes avant de compter les unités.';
  }
  if(x.kind==='exam'&&x.why==='Le résultat est consigné dans le dossier.')x.why='Compare ces constatations au motif de consultation et aux constantes.';
  if(x.kind==='pour')x.challenge=true;
 }
 explain(c.id,a);
 return c;
}
