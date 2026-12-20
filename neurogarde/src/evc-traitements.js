// Corrigés de décisions validées. Les médicaments proposés et le dialogue restent dans le scénario.
export const traitements={
 low:{
  5:"Prévenir une nouvelle hypoglycémie en vérifiant avec l’équipe le type d’insuline et en coordonnant l’injection liée au repas avec sa disponibilité. Vérifier les apports réels, la dose reçue et la fonction rénale. Adapter le schéma et la surveillance glycémique.",
 },
 haldrop:{
  0:"Avant toute administration, confirmer l’indication et la possibilité d’une prise orale. Rechercher les contre-indications, les interactions et les facteurs de risque d’allongement du QT. Vérifier la concentration de la solution et le dispositif doseur.",
  2:"Ne pas administrer l’halopéridol, contre-indiqué dans la maladie de Parkinson. Alerter le prescripteur et faire corriger l’ordonnance en raison du risque d’aggravation du syndrome parkinsonien.",
  3:"Rechercher en priorité une cause aiguë de l’agitation. Évaluer la douleur, la saturation en oxygène et la glycémie capillaire. Rechercher une rétention urinaire, un fécalome, une infection et une modification récente des traitements.",
  4:"Poursuivre l’analgésie adaptée, les mesures d’apaisement et la surveillance clinique. La résolution de l’agitation après soulagement de la douleur ne justifie pas l’ajout d’un neuroleptique.",
  5:"Inscrire dans le dossier et les transmissions la maladie de Parkinson, la contre-indication à l’halopéridol et l’absence d’administration. Faire confirmer l’annulation de la prescription et retirer la ligne du plan de soins.",
 },
 bottle:{
  1:"Bromazépam, benzodiazépine anxiolytique commercialisée sous le nom de Lexomil.",
  2:"Somnolence résiduelle et effet myorelaxant du bromazépam au réveil, responsables d’une baisse de vigilance et d’une instabilité au lever. Contribution médicamenteuse possible aux chutes matinales.",
  4:"Bilan multifactoriel des chutes et réévaluation de l’indication du bromazépam et des autres sédatifs. Organiser avec Martin une décroissance progressive, individualisée et surveillée afin de limiter le risque de sevrage.",
  5:"Dose totale de bromazépam prise le soir = 2 × (6 mg ÷ 4) = 3 mg.",
 },
 anti:{
  1:"Cumul d’effets anticholinergiques de l’amitriptyline et de la doxylamine. La diminution de la contraction du détrusor favorise une rétention aiguë d’urine d’origine médicamenteuse.",
 },
 withdraw:{
  1:"Syndrome de sevrage de l’alprazolam. Apparition brutale d’anxiété, de tremblements et d’insomnie 48 heures après l’arrêt involontaire d’une prise quotidienne depuis deux ans.",
  2:"Évaluation médicale immédiate de la gravité, notamment confusion ou convulsions. Vérifier la dose habituelle et les traitements associés. Organiser la prise en charge du sevrage et, après stabilisation, une réduction progressive sous surveillance médicale.",
  5:"Décision partagée avec Esther. Établir un calendrier écrit de réduction par paliers, adapté aux symptômes. Programmer des réévaluations et préciser qui contacter en cas de difficulté. Transmettre le plan à chaque changement de lieu de soins.",
 },
 patch:{
  1:"Surdosage en rivastigmine par superposition de deux dispositifs transdermiques, celui de la veille et celui du matin. Nausées, vertiges et bradycardie sont compatibles avec un excès cholinergique.",
  5:"Transmettre le nombre de dispositifs retrouvés, leur dosage, leurs sites et les heures de pose et de retrait. Confirmer l’absence de dispositif résiduel, tracer les symptômes et préciser la conduite médicale retenue.",
 },
 mood:{
  2:"Risque suicidaire imminent au vu du projet prévu le soir même et de l’isolement. Maintenir une présence continue, sécuriser l’environnement et organiser une évaluation médicale et psychiatrique en urgence malgré la rétractation.",
  4:"Le délai d’action du traitement antidépresseur laisse persister le risque de passage à l’acte. Maintenir les mesures de protection et réévaluer les idées suicidaires, l’intention et l’accès aux moyens, en particulier en début de traitement.",
  5:"Organiser un relais nominatif avec un rendez-vous daté et un contact rapproché. Formaliser avec André un plan de sécurité incluant signes d’alerte, proches et professionnels à joindre, 3114 pour la prévention du suicide et 15 ou 112 en cas de danger immédiat.",
 },
 adjust:{
  1:"Réponse partielle à la dose initiale après six semaines de traitement régulier. La reprise du petit déjeuner contraste avec la persistance de l’anhédonie, de l’insomnie et du retentissement fonctionnel.",
  3:"Discuter avec Irène une augmentation prudente de la monothérapie compte tenu de la réponse partielle, de la bonne tolérance et du bilan de sécurité rassurant. Poursuivre la psychothérapie et programmer une réévaluation.",
  7:"Programmer un contact rapproché et une réévaluation de l’efficacité à quelques semaines. Surveiller l’humeur, les idées suicidaires, les chutes et les symptômes cardiaques. Contrôler la natrémie, notamment sous diurétique, et réévaluer le risque d’allongement du QT.",
 },
 resist:{
  1:"Un seul essai adéquat sans efficacité, l’escitalopram à 10 mg/j pendant huit semaines. L’arrêt de la sertraline après dix jours pour intolérance digestive ne permet pas de juger de son efficacité.",
  2:"Confirmer le diagnostic d’épisode dépressif unipolaire et sa gravité. Rechercher une bipolarité, des symptômes psychotiques, un risque suicidaire, des comorbidités somatiques et des addictions. Vérifier l’observance, les doses, les durées, les interactions et le contexte psychosocial.",
  3:"En l’absence de réponse, discuter avec le psychiatre une substitution par un autre antidépresseur. Planifier la transition selon les molécules pour limiter sevrage et interactions. Maintenir la prise en charge psychothérapeutique et le suivi du risque suicidaire.",
  4:"Quantifier la réponse partielle, les symptômes résiduels et le bénéfice fonctionnel. Revoir la tolérance et les préférences d’Andréa avant de discuter avec le psychiatre du rapport bénéfice-risque d’une modification du traitement.",
  5:"Association venlafaxine et mirtazapine. Option de recours proposée par un consensus d’experts chez l’adulte en cas de réponse partielle. Bénéfice incertain chez la personne âgée, justifiant une décision spécialisée et individualisée.",
  6:"Surveiller la vigilance, la marche, les chutes, la pression artérielle couchée et debout, la natrémie, l’appétit et le poids. Réévaluer l’humeur, les idées suicidaires et le bénéfice fonctionnel. Rechercher un syndrome sérotoninergique en cas de symptômes nouveaux.",
 },
 pump:{
  1:"Confirmer en équipe une dyspnée réfractaire malgré des traitements adaptés. Recueillir les souhaits et le consentement éclairé du patient, définir l’objectif de soulagement, organiser la surveillance et tracer la décision et ses motifs.",
  2:"Sédation proportionnée à la souffrance, titrée à la profondeur minimale permettant le soulagement souhaité. Réévaluer la dyspnée, le confort et la vigilance pour adapter la sédation, en poursuivant les soins de confort.",
 },
 sugar:{
  6:"Reconstituer avec Alice le type, la dose et l’heure de l’injection, le délai avant le repas et les apports réels. Vérifier qu’elle sait reconnaître et traiter une récidive, contrôler sa glycémie et appeler de l’aide. Réévaluer le schéma avec le prescripteur.",
 },
 metformin:{
  1:"Déshydratation aiguë avec oligurie après pertes digestives et poursuite de la metformine. Risque d’insuffisance rénale aiguë, d’accumulation de metformine et d’acidose lactique nécessitant une évaluation médicale urgente.",
  2:"Suspendre immédiatement et temporairement la metformine dès la déshydratation, sans attendre la créatininémie. Revoir les autres médicaments à risque et surveiller la glycémie pendant l’interruption.",
  4:"Insuffisance rénale aiguë de stade 2 selon le critère de créatinine KDIGO (82 à 186 µmol/L en 48 h, soit × 2,27). Absence d’acidose lactique documentée avec un pH à 7,39, des bicarbonates à 23 mmol/L et un lactate à 1,4 mmol/L.",
  5:"Surveiller la pression artérielle, la perfusion, la diurèse, le bilan des entrées et sorties et les signes de surcharge. Contrôler l’ionogramme, les bicarbonates, la créatininémie et les glycémies. Adapter la réhydratation à la réponse clinique et biologique.",
  6:"Ne pas reprendre la metformine. Le DFG stable à 25 mL/min est inférieur au seuil de contre-indication de 30 mL/min. Adapter la stratégie antidiabétique à la fonction rénale et remettre des consignes écrites en cas de maladie intercurrente.",
 },
 fragileDM:{
  1:"Hypoglycémies matinales répétées. Sueurs et confusion au réveil avec des glycémies de 0,52 à 0,61 g/L et amélioration après le petit déjeuner, malgré une glycémie normale le jour de la consultation.",
  3:"Hypoglycémies probablement favorisées par le gliclazide, sulfamide qui stimule la sécrétion d’insuline. Les dîners sautés et le DFG estimé à 34 mL/min/1,73 m² majorent le risque.",
  4:"Priorité à la prévention des hypoglycémies et des chutes. Une HbA1c à 6,1 % avec des épisodes répétés justifie de réévaluer rapidement la cible avec Mireille et de discuter une réduction ou une suspension du gliclazide selon les apports et la fonction rénale.",
  5:"Relever les glycémies à des horaires ciblés, notamment lors des symptômes, l’heure et la teneur des repas, les prises réelles et les erreurs éventuelles. Vérifier la disparition des malaises et la tolérance du nouveau traitement.",
 },
};
