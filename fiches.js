/* Une fiche éditoriale par chapitre. Le plan du cours et les numéros du livre
   restent dans le manuel. Les rappels sont des exercices pédagogiques. */
window.Fiches=(()=>{
 const cards=[
 [
 'Vieillissement et fragilité',
 'Une chute des capacités en quelques jours impose de rechercher ce qui a changé.',
 ['Vieillissement','Les réserves fonctionnelles diminuent à des rythmes différents.','Un effort bien toléré avant la maladie peut devenir difficile après une infection.'],
 ['Fragilité','Une agression mineure peut entraîner une perte d’autonomie importante.','La personne peut encore vivre seule. La fragilité peut s’améliorer.'],
 ['Repérer la fragilité selon Fried','Rechercher un amaigrissement involontaire et un épuisement.','Évaluer l’activité physique, la vitesse de marche et la force de préhension.','Sur les cinq critères évalués selon le protocole, 1 ou 2 évoquent une préfragilité et au moins 3 une fragilité.'],
 'Fragilité et dépendance décrivent deux dimensions différentes. Demander ce que la personne fait réellement seule.',
 'Une personne autonome peut-elle être fragile ?',
 'Oui. Elle peut garder son indépendance tout en ayant peu de réserves pour faire face à un événement aigu.'],
 [
 'Raisonnement gériatrique',
 'Une décompensation associe un terrain vulnérable et un facteur déclenchant à rechercher.',
 ['Modèle de Bouchon · terrain','1 · Le vieillissement réduit les réserves de l’organe.','2 · Les maladies chroniques réduisent encore sa capacité d’adaptation.'],
 ['Le déclencheur','3 · Un événement récent rompt l’équilibre.','Chercher une maladie aiguë, une modification de traitement, une douleur ou une baisse des apports.'],
 ['Interrompre la cascade','Repérer d’abord une menace immédiate.','Comparer l’état actuel à l’état habituel avec le patient et un proche.','Traiter le facteur déclenchant et prévenir les complications de l’immobilisation.','Réévaluer marche, alimentation, cognition et aides disponibles.'],
 'Plusieurs facteurs peuvent agir ensemble. La découverte d’une première cause ne clôt pas le bilan.',
 'Une patiente insuffisante cardiaque se dégrade après une infection. Où placer l’infection dans le modèle de Bouchon ?',
 'C’est le troisième facteur, le déclencheur aigu. L’insuffisance cardiaque fait partie du deuxième facteur.'],
 [
 'Autonomie et dépendance',
 'Pour chaque activité, préciser qui la faisait avant, qui la fait maintenant et pourquoi.',
 ['Actes de base · Katz','ADL · Se laver, s’habiller, aller aux toilettes.','Se transférer, assurer sa continence et manger.'],
 ['Activités complexes · Lawton','IADL · Téléphone, transports, courses, repas.','Ménage, lessive, médicaments et finances.'],
 ['Du constat au plan d’aide','Distinguer ce que la personne fait seule, avec aide ou ne fait plus.','Identifier la cause possible et les obstacles à domicile.','Définir une aide concrète avec le patient et vérifier sa disponibilité.'],
 'Une tâche jamais pratiquée ne prouve aucune perte de capacité. Vérifier l’habitude antérieure.',
 'Il s’habille seul mais sa fille organise désormais son pilulier. Quelle dimension explorer ?',
 'Les activités instrumentales, notamment la gestion des médicaments. Rechercher la raison du changement.'],
 [
 'Consentement et protection',
 'S’adresser directement au patient et l’aider à exprimer son choix.',
 ['Il peut décider','Donner une information accessible, avec les bénéfices et les risques.','Vérifier sa compréhension et recueillir son accord ou son refus.'],
 ['Il ne peut pas s’exprimer','Rechercher ses directives anticipées si la situation relève de la fin de vie.','Recueillir le témoignage de la personne de confiance ou, à défaut, de ses proches.'],
 ['Documenter la décision','Adapter la communication et chercher un facteur réversible qui gêne l’expression.','Vérifier les mesures de protection et leur portée pour cet acte.','Tracer les souhaits, les personnes consultées, la décision et la date de réévaluation.','En cas de danger ou de maltraitance, protéger la personne et mobiliser les relais compétents.'],
 'Une dépendance physique ou un diagnostic de trouble cognitif ne permet pas de présumer de la capacité à consentir.',
 'Qui solliciter en premier si le patient comprend la proposition et peut exprimer sa volonté ?',
 'Le patient lui-même. Il peut demander à une personne de confiance de l’accompagner.'],
 [
 'Vision et audition',
 'Avant de conclure à un trouble cognitif, vérifier que les consignes sont entendues et comprises.',
 ['Vision','Demander si la gêne est récente, brutale ou progressive, d’un côté ou des deux.','Évaluer la lecture, les déplacements et les chutes. Vérifier les lunettes et l’éclairage.'],
 ['Audition','Rechercher une gêne en groupe, des demandes de répétition et un retrait social.','Vérifier les appareils et leurs piles. Examiner les conduits auditifs.'],
 ['Pendant la consultation','Se placer face à la personne dans un environnement calme et bien éclairé.','Parler distinctement et donner une consigne à la fois.','Faire reformuler avant une épreuve cognitive et préciser les adaptations utilisées.','Organiser le bilan sensoriel en fonction de la gêne et de son délai d’apparition.'],
 'Une baisse brutale de vision ou d’audition nécessite une évaluation urgente.',
 'Le patient répond à côté dans un service bruyant. Quel contrôle simple faire avant de le tester ?',
 'S’assurer qu’il entend, remettre les aides auditives si besoin et reprendre la consigne au calme.'],
 [
 'Ostéoporose et fractures',
 'Après une fracture à faible énergie, étudier à la fois la solidité de l’os et le risque de nouvelle chute.',
 ['Lésion actuelle','Préciser le mécanisme, le siège de la douleur et la possibilité d’appui.','Rechercher un traumatisme associé. Organiser une imagerie adaptée.'],
 ['Risque futur','Rechercher fractures antérieures, corticothérapie, chutes et amaigrissement.','Discuter densitométrie et bilan des causes secondaires selon le contexte.'],
 ['Après une fracture de hanche','Soulager la douleur, évaluer les comorbidités et prévenir la confusion.','Coordonner la prise en charge médicale et chirurgicale sans retard évitable.','Organiser mobilisation, rééducation et nutrition.','Préparer le retour au lieu de vie et le suivi osseux.'],
 'Une douleur de hanche persistante malgré des clichés normaux justifie de réévaluer la suspicion de fracture occulte.',
 'Pourquoi demander comment la personne marchait avant la chute ?',
 'Pour fixer des objectifs de récupération réalistes et prévoir les aides nécessaires à la sortie.'],
 [
 'Arthrose et douleur articulaire',
 'Un changement brutal du tableau oblige à réexaminer l’articulation.',
 ['Profil mécanique','Douleur surtout à l’effort, améliorée par le repos.','Raideur souvent brève au démarrage. Évaluer la gêne pour la marche et les gestes.'],
 ['Signaux d’alerte','Douleur aiguë, chaleur, gonflement ou impossibilité d’appui.','Éliminer en urgence une infection ou une fracture selon le contexte.'],
 ['Préserver la fonction','Relier les signes cliniques à l’imagerie si elle est indiquée.','Fixer un objectif concret, comme retourner au marché.','Proposer activité adaptée, renforcement, rééducation et aide technique si besoin.','Réévaluer le bénéfice des antalgiques, leur tolérance et les indications d’avis spécialisé.'],
 'La sévérité radiologique et la gêne quotidienne peuvent être très différentes.',
 'Un genou arthrosique devient chaud et très douloureux en une nuit. Peut-on simplement attribuer la douleur à l’arthrose ?',
 'Non. Rechercher notamment une arthrite septique en urgence et discuter une ponction selon l’examen.'],
 [
 'Évaluer et soulager la douleur',
 'Demander au patient de décrire sa douleur chaque fois qu’il le peut.',
 ['Autoévaluation','Localisation, début, type de sensation, intensité, facteurs déclenchants.','Proposer une échelle verbale ou une note de 0 à 10 si la personne la comprend.'],
 ['Observation','Si la communication est difficile, observer la mimique, les mouvements et les soins.','Choisir une échelle adaptée, par exemple ALGOPLUS pour une douleur aiguë.'],
 ['Réévaluer de la même façon','Rechercher la cause et mesurer le retentissement sur le sommeil et les activités.','Associer installation, soins adaptés et traitement individualisé.','Vérifier poids, fonction rénale et hépatique, interactions et prises cumulées.','Après intervention, reprendre la même échelle et contrôler la tolérance.'],
 'Une agitation inhabituelle ou un refus de mobilisation peuvent exprimer une douleur.',
 'Une patiente non communicante grimace aux transferts. Comment mesurer l’effet d’une intervention ?',
 'Observer la même situation avec la même échelle comportementale avant et après intervention, en évitant les gestes inutilement douloureux.'],
 [
 'Troubles neurocognitifs',
 'Le retentissement du déclin cognitif sur l’autonomie distingue un trouble neurocognitif léger d’un trouble majeur.',
 ['TNC léger','Déclin objectivé, indépendance préservée.','Exemple · Une patiente gère seule ses prises avec une alarme.'],
 ['TNC majeur','Le déclin cognitif impose une aide pour au moins une activité complexe.','Après plusieurs erreurs, un proche doit préparer le pilulier et contrôler les prises.'],
 ['Devant une plainte de mémoire','Dater le changement avec le patient et un proche. Un début aigu ou fluctuant fait rechercher une confusion en urgence.','Explorer les activités instrumentales (IADL), surtout téléphone, transports, médicaments et finances.','Vérifier humeur, audition, vision et traitements, y compris la charge anticholinergique.','Interpréter les tests selon la langue et le niveau antérieur. Compléter le bilan clinique, biologique et d’imagerie selon le contexte.'],
 'Un score isolé ne classe pas la sévérité. Vérifier que le besoin d’aide résulte bien du déclin cognitif.',
 'Sa fille a repris les comptes. Quelle question poser avant de conclure à un TNC majeur ?',
 '« Que s’est-il passé pour que votre fille gère vos comptes ? » Distinguer erreurs liées au déclin cognitif, difficulté visuelle, préférence et habitude familiale.'],
 [
 'Dépression',
 'Une perte d’intérêt, des plaintes physiques ou un retrait récent peuvent révéler une dépression.',
 ['Ce qui a changé','Dater tristesse, perte de plaisir, fatigue et changement de sommeil ou d’appétit.','Préciser le retentissement et les événements de vie, dont un deuil récent.'],
 ['Sécurité immédiate','Questionner directement les idées suicidaires, l’intention et l’accès à un moyen.','En cas de danger imminent, protéger, rester auprès de la personne et appeler les secours.'],
 ['Construire le suivi','Chercher causes somatiques, médicaments, confusion et troubles cognitifs associés.','Évaluer la sévérité en entretien. La GDS sert au repérage.','Discuter soutien, psychothérapie et traitement selon la situation.','Planifier un suivi rapproché de la sécurité, de la tolérance et de l’évolution.'],
 'Dépression et trouble neurocognitif peuvent coexister. Réexaminer la cognition au cours du suivi.',
 'Une GDS positive suffit-elle pour poser le diagnostic ?',
 'Non. Elle motive un entretien clinique qui explore les symptômes, le retentissement et le risque suicidaire.'],
 [
 'Confusion aiguë',
 'Un changement brutal de l’attention ou de la vigilance demande une évaluation urgente, même chez une personne déjà suivie pour sa mémoire.',
 ['Forme bruyante','Agitation récente, désorganisation du discours, perceptions inhabituelles.','Rechercher un danger immédiat pour le patient et les autres.'],
 ['Forme discrète','Ralentissement inhabituel, somnolence, repas délaissé.','Comparer au fonctionnement habituel avec les proches et les soignants.'],
 ['À rechercher sans attendre','Évaluer fonctions vitales, saturation, glycémie et signes neurologiques.','Préciser le début, les fluctuations et l’inattention. Revoir les traitements récents et les arrêts.','Chercher notamment douleur, rétention urinaire, fécalome, infection et déshydratation.','Traiter la cause, restaurer les repères, mettre lunettes et appareils auditifs. Réévaluer.'],
 'Un patient calme peut avoir une confusion sévère. Le caractère aigu compte autant que le comportement visible.',
 'Quelle information demander à l’équipe de nuit devant une somnolence nouvelle ?',
 'Quand le patient a-t-il été vu dans son état habituel pour la dernière fois ? Rechercher aussi des fluctuations et des changements de traitement.'],
 [
 'Chute et troubles de la marche',
 'Avant de faire marcher le patient, rechercher une lésion et une cause aiguë.',
 ['Au sol','Évaluer conscience, respiration et circulation. Chercher douleur, déformation et traumatisme crânien.','Demander la durée au sol et les prises d’anticoagulants.'],
 ['Juste avant','Que faisait la personne ? Y a-t-il eu un malaise ou une perte de connaissance ?','Recueillir le témoignage et vérifier les changements récents de traitement.'],
 ['Une fois la situation sécurisée','Après un temps prolongé au sol, rechercher hypothermie, déshydratation et atteinte musculaire.','Selon le contexte, évaluer pression au lever, rythme cardiaque et examen neurologique.','Observer lever de chaise, marche, équilibre, chaussage et aides techniques.','Proposer une prévention ciblée, vérifier la peur de retomber et assurer le suivi.'],
 'La présence d’un tapis ne suffit pas à expliquer la chute.',
 'Une personne chute chaque fois qu’elle se lève. Quel lien explorer ?',
 'Rechercher des symptômes au passage debout et une hypotension orthostatique, lorsque la mobilisation est sûre. Revoir les médicaments et l’hydratation.'],
 [
 'Immobilisation et escarres',
 'L’alitement expose à une perte d’autonomie et à des lésions de pression. Décharger immédiatement les zones atteintes.',
 ['Peau intacte','Rechercher une rougeur persistante qui ne blanchit pas à la pression.','Sur peau foncée, comparer aussi chaleur, consistance et sensibilité à la zone voisine.'],
 ['Plaie ouverte','Décrire siège, dimensions, profondeur, tissus, exsudat et peau autour.','Rechercher douleur, ischémie et signes d’infection.'],
 ['Prévenir une nouvelle lésion','Adapter les changements de position et le support. Décharger les talons.','Limiter cisaillement et humidité. Examiner les autres points d’appui.','Évaluer les apports et reprendre une mobilisation adaptée dès que possible.','Tracer l’évolution et coordonner les soins locaux avec l’équipe.'],
 'Un pansement seul laisse persister la pression. Ne pas masser une rougeur sur un point d’appui.',
 'Une rougeur du talon ne blanchit pas. Quelle action proposer immédiatement ?',
 'Mettre le talon en décharge, examiner la peau et organiser une surveillance rapprochée.'],
 [
 'Dénutrition à partir de 70 ans',
 'Dénutrition à partir de 70 ans · le diagnostic exige au moins un critère de chaque famille.',
 ['Critère phénotypique','Perte de poids ≥ 5 % en 1 mois, ≥ 10 % en 6 mois ou ≥ 10 % par rapport au poids habituel avant la maladie.','IMC < 22 kg/m².','Sarcopénie confirmée.'],
 ['Critère étiologique','Apports réduits d’au moins la moitié pendant plus de 1 semaine ou diminués pendant plus de 2 semaines.','Absorption digestive réduite.','Agression liée à une maladie aiguë, chronique évolutive ou maligne évolutive.'],
 ['Forme sévère · un critère suffit après le diagnostic','IMC < 20 kg/m².','Albuminémie ≤ 30 g/L.','Perte de poids ≥ 10 % en 1 mois, ≥ 15 % en 6 mois ou ≥ 15 % par rapport au poids habituel avant la maladie.'],
 'Le MNA aide à repérer le risque. L’albuminémie intervient pour classer la sévérité une fois la dénutrition établie.',
 'À 82 ans, IMC à 21 kg/m², apports divisés par deux depuis 10 jours et albuminémie à 29 g/L. Comment raisonner ?',
 'L’IMC et les apports réunissent les deux familles de critères. L’albuminémie à 29 g/L classe ensuite la dénutrition comme sévère.'],
 [
 'Incontinence urinaire',
 'Faire raconter une fuite typique. Préciser le besoin ressenti, l’effort et la possibilité d’atteindre les toilettes.',
 ['À l’effort','La fuite coïncide avec la toux, le rire ou un effort.','Rechercher un retentissement sur les sorties et les activités.'],
 ['Par urgenturie','Un besoin soudain et difficile à différer précède la fuite.','Les deux mécanismes peuvent coexister dans une forme mixte.'],
 ['Si les fuites sont récentes','Rechercher difficulté de vidange, globe et résidu après miction si indiqué.','Chercher un facteur favorisant, dont constipation, médicament récent, confusion ou infection symptomatique.','Évaluer marche, accès aux toilettes et aide disponible.','Proposer un calendrier mictionnel et une prise en charge adaptée au mécanisme.'],
 'De petites fuites répétées peuvent cacher une rétention par regorgement.',
 'Le patient perçoit le besoin, mais son déambulateur ne passe plus la porte. Quelle composante évoquer ?',
 'Une composante fonctionnelle. Examiner l’accès aux toilettes et adapter l’environnement, tout en recherchant une cause médicale associée.'],
 [
 'Réviser une ordonnance',
 'Pour chaque ligne, pouvoir dire pourquoi la personne la prend, ce qu’elle y gagne et ce qu’il faut surveiller.',
 ['Bénéfice attendu','Vérifier l’indication actuelle, la durée prévue et l’objectif du patient.','Repérer doublons, traitements sans indication retrouvée et omissions possibles.'],
 ['Risque individuel','Vérifier poids, fonction rénale, interactions et effets indésirables.','Contrôler la forme, la voie et la capacité à gérer les prises.'],
 ['Reconstituer les prises réelles','Rapprocher ordonnance, boîtes, automédication et informations de la pharmacie.','Dater l’apparition des symptômes par rapport aux changements de traitement.','Consulter le RCP de la présentation pour les adaptations et précautions.','Convenir des changements, expliquer le suivi et fixer un contrôle. Certains arrêts nécessitent une diminution progressive.'],
 'Une cascade de prescription commence lorsqu’un effet indésirable est pris pour une nouvelle maladie.',
 'Des œdèmes de chevilles apparaissent après introduction d’amlodipine. Quelle étape précède l’ajout d’un autre traitement ?',
 'Revoir la chronologie, rechercher les autres causes et évaluer le rôle de l’amlodipine.'],
 [
 'Soins palliatifs',
 'Partir de la gêne que la personne souhaite soulager en priorité.',
 ['Symptômes','Évaluer douleur, dyspnée, angoisse, confusion, nausées et inconfort.','Chercher ce qui est réversible et ce qui peut être traité sans charge disproportionnée.'],
 ['Souhaits et entourage','Recueillir les souhaits et la compréhension de la situation.','Identifier la personne de confiance et les besoins des proches.'],
 ['Définir un projet de soins','Préciser l’objectif avec la personne et l’équipe.','Organiser les mesures de confort et adapter les traitements.','Prévoir la conduite en cas d’aggravation et les interlocuteurs joignables.','Réévaluer le soulagement, la vigilance et la tolérance. Documenter les décisions.'],
 'Analgésie et sédation ont des objectifs distincts. Toute décision de sédation exige une évaluation spécifique et le respect du cadre applicable.',
 'La douleur diminue, mais la personne ne peut plus échanger comme elle le souhaitait. Que réévaluer ?',
 'Revoir avec elle et l’équipe l’équilibre recherché entre soulagement et vigilance, les traitements et les autres causes possibles de somnolence.'],
 [
 'Mini-dossiers progressifs',
 'À chaque étape, raisonner uniquement avec les informations déjà disponibles.',
 ['Lire la situation','Relever motif, état habituel, traitements et chronologie.','Isoler le danger immédiat et les éléments qui orientent le diagnostic.'],
 ['Construire la réponse','Commencer par la décision demandée.','Pour la justifier, reprendre un élément précis de la vignette.'],
 ['À chaque donnée nouvelle','Revoir la priorité et les hypothèses initiales.','Relier chaque examen à la question à trancher.','Prévoir la surveillance, la récupération fonctionnelle et les conditions du retour.'],
 'Une information révélée à la fin du dossier ne justifie pas une décision prise à la première étape.',
 'Trois heures au sol après une chute. Quels dosages pour rechercher une atteinte musculaire et son retentissement rénal ?',
 'CPK pour rechercher une rhabdomyolyse et créatinine à comparer à sa valeur antérieure. Compléter par un ionogramme avec kaliémie.'],
 [
 'Décisions cliniques clés',
 'Repérer la décision qui change la suite du cas.',
 ['Ce que tu sais','Souligner le problème central et les signes de gravité.','Distinguer ce qui est établi de ce qui reste à confirmer.'],
 ['Ce que tu dois décider','Repérer le verbe de la consigne et le nombre de réponses.','Distinguer la première mesure du bilan ou du suivi ultérieur.'],
 ['Justifier un choix','Nommer le risque que tu veux éviter.','Citer le fait clinique qui fait préférer cette option.','Préciser comment tu vérifieras son effet.'],
 'Une mesure pertinente à distance peut être une mauvaise réponse si la consigne demande la priorité immédiate.',
 'Confusion aiguë et natrémie à 116 mmol/L. Quelle est la priorité ?',
 'Évaluation urgente sous surveillance. Rechercher une somnolence profonde ou des convulsions et comparer aux natrémies antérieures sans retarder les soins.'],
 [
 'Questions isolées',
 'Lire la consigne jusqu’au bout avant de regarder les propositions.',
 ['Réponse unique','QRU · Une seule proposition attendue.','Comparer les deux dernières options avec les mots exacts de la question.'],
 ['Réponses multiples','QRM · Évaluer chaque proposition indépendamment.','Respecter le nombre maximal si la consigne en précise un.'],
 ['Corriger pour retenir','Repérer les négations, les unités et la période de référence.','Après correction, nommer la cause de l’erreur.','Reformuler la règle en une phrase et retenter la question à distance.'],
 'Une proposition peut être exacte en général et fausse dans la situation décrite. Relire le terrain et les réserves de la consigne.',
 'Kaliémie à 6,8 mmol/L et insuffisance rénale aiguë. L’ECG normal suffit-il à rassurer ?',
 'Non. Le risque rythmique persiste. Organiser immédiatement une prise en charge surveillée, un contrôle biologique et un traitement adapté.']
 ];
 const {gloss:g,guide,normal,esc:e,get,save}=Pocket;
 const visual={2:'2.4',5:'5.1',6:'6.1',7:'7.6',8:'8.3',9:'9.1',11:'11.2',12:'12.1',13:'13.9',14:'14.1',15:'15.2'};
 const aliases={1:'vieillissement réussi sarcopénie fried',2:'bouchon 1+2+3 polypathologie',3:'AVD aide sociale autonomie',9:'MCI Mild cognitive impairment trouble cognitif léger Alzheimer Lewy démence',10:'humeur',11:'delirium CAM',14:'nutrition amaigrissement',16:'médicaments prescription iatrogénie',19:'key features KFP'};
 const sources={
   1:['HAS · Fragilité','https://www.has-sante.fr/jcms/c_1718876/fr/fiche-points-cles-et-solutions-prendre-en-charge-les-personnes-agees-fragiles-en-ambulatoire'],
   3:['CNSA · Grille AGGIR','https://www.pour-les-personnes-agees.gouv.fr/preserver-son-autonomie/perte-d-autonomie-evaluation-et-droits/comment-fonctionne-la-grille-aggir'],
   6:['HAS · Ostéoporose','https://www.has-sante.fr/upload/docs/application/pdf/2019-05/bum_osteoporose_maj_avril2019.pdf#page=2'],
   4:['HAS · Directives anticipées','https://www.has-sante.fr/jcms/c_2722363/fr/les-directives-anticipees-concernant-les-situations-de-fin-de-vie'],
   16:['Base publique des médicaments','https://base-donnees-publique.medicaments.gouv.fr/']
 };
 const flow=(n)=>`<div class="noteFlow">${(({1:'Réserves|Fragilité|Suivi',2:'Terrain|Déclencheur|Cascade',3:'Avant|Aujourd’hui|Aides',4:'Volonté|Capacité|Décision',9:'Chronologie|Proche|Autonomie',10:'Durée|Impact|Sécurité',11:'Attention|Vigilance|Cause',14:'Repérer|Diagnostiquer|Classer',16:'Indication|Dose|Suivi',19:'Risque|Priorité|Suivi',20:'Consigne|Contexte|Choix'})[n]||guide[n-1][1]).split('|').map(t=>'<span>'+e(t)+'</span>').join('<i aria-hidden="true">→</i>')}</div>`;
 // Le deuxième passage interroge un autre point de la même fiche.
 const second=[
  ['Une force de préhension basse suffit-elle pour confirmer une sarcopénie ?','Elle la rend probable. Une masse ou une qualité musculaire basse la confirme. Une mauvaise performance physique indique une forme sévère.'],
  ['La douleur limite les transferts. Quel risque anticiper si la personne reste au lit ?','Une cascade peut s’installer. L’immobilisation favorise la perte de force et aggrave la difficulté à marcher.'],
  ['Pour la toilette et la gestion du budget, quelles échelles distinguer ?','La toilette est une activité de base (ADL). Gérer son budget est une activité instrumentale (IADL).'],
  ['Un proche demande de décider à la place du patient. Que vérifier avant tout ?','Rechercher ce que comprend et souhaite le patient. Adapter l’information et les moyens de communication pour recueillir sa volonté.'],
  ['Il ne lit plus ses ordonnances. Quel retentissement concret rechercher ?','Vérifier s’il peut identifier les médicaments et leurs consignes avec ses aides visuelles habituelles.'],
  ['La hanche reste très douloureuse malgré un premier cliché rassurant. Peut-on exclure une fracture ?','Non. Si la suspicion persiste, éviter le test d’appui et poursuivre le bilan en urgence.'],
  ['Après traitement de l’arthrose, quel résultat concret mesurer en plus de la douleur ?','Évaluer une activité choisie avec la personne, par exemple la distance de marche ou la facilité à se lever.'],
  ['La personne a un trouble cognitif mais comprend la question. Qui évalue d’abord sa douleur ?','La personne elle-même si elle peut répondre. Adapter la question et compléter au besoin par une observation du comportement.'],
  ['Des oublis sont objectivés. Elle continue à gérer seule ses comptes avec un agenda. Que faut-il préciser ?','Vérifier que l’indépendance est préservée dans les autres activités complexes. Le recours à une stratégie compensatoire ne suffit pas à définir un trouble majeur.'],
  ['La patiente dit qu’elle ne veut plus vivre. Quelle dimension explorer immédiatement ?','Questionner directement les idées suicidaires, l’intention et l’imminence du risque pour organiser sans délai sa sécurité.'],
  ['Une personne devenue silencieuse depuis ce matin peut-elle être confuse ?','Oui. Rechercher une inattention et une modification de vigilance, préciser les fluctuations et comparer à son état habituel.'],
  ['Après une nuit au sol, pourquoi demander la durée exacte avant le relevage ?','Le temps passé au sol oriente la recherche de complications comme une hypothermie, une déshydratation, une lésion de pression ou une rhabdomyolyse.'],
  ['La plaie est entièrement recouverte de nécrose. Peut-on conclure sur sa profondeur ?','Non. Le fond masqué empêche de déterminer la profondeur réelle. Décharger la zone et faire évaluer la plaie.'],
  ['Un IMC élevé exclut-il une dénutrition ?','Non. Rechercher en particulier la perte de poids et la diminution des prises. Il faut associer un critère phénotypique et un critère étiologique.'],
  ['Des fuites récentes avec sensation de mauvaise vidange excluent-elles une rétention ?','Non. Une rétention peut entraîner des fuites par regorgement. Rechercher un globe et évaluer le résidu après la miction.'],
  ['Le somnifère figure sur deux ordonnances. Quelle information manque ?','Reconstituer les prises réelles avec la personne, l’équipe et les documents disponibles, en précisant les horaires et les prises supplémentaires.'],
  ['Quel élément du projet de soins vérifier avant de définir un objectif de soulagement ?','Demander ce qui compte pour la personne, comme pouvoir communiquer avec ses proches, puis convenir d’un objectif et d’une réévaluation.'],
  ['Une chute sous anticoagulant est rapportée. Quel détail du traumatisme faut-il préciser en priorité ?','Rechercher un choc crânien. Vérifier la conscience et rechercher un déficit neurologique pour orienter le bilan urgent.'],
  ['Pourquoi vérifier la glycémie devant une natrémie basse ?','Une hyperglycémie importante peut abaisser la natrémie mesurée. Interpréter le résultat avec l’osmolalité plasmatique.'],
  ['Le laboratoire signale un prélèvement hémolysé et une kaliémie élevée. Que faire ?','Contrôler rapidement la kaliémie sur un nouveau prélèvement. Évaluer la tolérance et réaliser un ECG sans retarder les soins en cas de gravité.']
 ];
 function recall(n,prompt='Sans regarder le cours',version){
   const note=globalThis.RevisionPath?.read().notes?.[n];
   const alternate=version??note?.nextPrompt??0;
   const [q,a]=alternate?second[n-1]:cards[n-1].slice(6,8);
   return `<aside class="noteAsk" data-version="${alternate}"><small>${e(prompt)}</small><p>${g(q)}</p>
     <label class="recallDraft">Ma réponse <span>· facultative, non enregistrée</span>
      <textarea rows="2" maxlength="800" placeholder="Écris ton raisonnement en une phrase…"></textarea>
     </label>
     <details><summary>Vérifier ma réponse</summary><p>${g(a)}</p><div class="judgeNote" data-number="${n}"><button type="button" onclick="Fiches.assess(this,false)">À revoir</button><button type="button" onclick="Fiches.assess(this,true)">J’avais trouvé</button></div></details></aside>`;
 }

 function source(n){
   const ref=sources[n]||collegeReader.sources['ch'+n];
   return ref?`<a class="noteRef" target="_blank" rel="noopener" href="${e(ref[1])}">${e(ref[0])} →</a>`:'';
 }
 const block=([h,...lines],cls='')=>`<section class="${cls}"><h3>${g(h)}</h3><ul>${lines.map(t=>`<li>${highlight(t)}</li>`).join('')}</ul></section>`;
 const extras={
  1:['Sarcopénie','Force musculaire basse → suspicion.','Masse ou qualité musculaire basse en plus → confirmation.','Performance physique réduite en plus → forme sévère.'],
  2:['Un exemple de cascade','Douleur → immobilisation → perte de force → nouvelle difficulté à marcher.','À chaque étape, demander ce qui peut rompre la chaîne.'],
  3:['Grille AGGIR','Le GIR va de 1 (perte d’autonomie la plus importante) à 6.','En France, les GIR 1 à 4 permettent de bénéficier de l’APA si les autres conditions sont remplies.'],
  6:['Densitométrie','Chez la femme ménopausée, un T-score ≤ −2,5 au rachis lombaire, au col du fémur ou à la hanche totale définit l’ostéoporose densitométrique.','La décision de traitement dépend aussi des fractures antérieures et du risque global.'],
  9:['Indices à recouper','Alzheimer → début souvent progressif avec atteinte de la mémoire épisodique.','Atteinte vasculaire → événements vasculaires, signes focaux, évolution parfois par paliers.','Maladie à corps de Lewy → fluctuations, hallucinations visuelles, syndrome parkinsonien.','Atteinte frontotemporale → comportement ou langage perturbés au premier plan.','Après le bilan, discuter le projet avec la personne, sécuriser les prises et évaluer les besoins de l’aidant.'],
  11:['Repérage par la CAM','Début aigu et évolution fluctuante + inattention.','S’y ajoute une pensée désorganisée ou une modification de la vigilance.'],
  13:['Stades des lésions de pression','1 · Peau intacte et érythème persistant qui ne blanchit pas.','2 · Perte cutanée partielle avec derme exposé.','3 · Perte cutanée complète, graisse parfois visible.','4 · Perte tissulaire profonde avec exposition ou palpation de structures profondes.','Si le fond est masqué, ne pas déduire un stade de la seule couleur.'],
  14:['Suivi nutritionnel','Quantifier les prises et les difficultés à manger ou à avaler.','Rechercher les causes accessibles à une intervention. Adapter les apports et suivre le poids et la fonction.'],
  16:['Deux questions complémentaires','STOPP → existe-t-il un traitement potentiellement inapproprié dans ce contexte ?','START → manque-t-il un traitement indiqué pour cette personne ?']
 };
 const details=n=>window.Essentiels?.[n];
 // Le code est celui du fac-similé déjà présent, la vignette de la fiche est originale.
 const sessions=['evcf-2023:auto','evcp-2012:renal','evcp-2024:auto','evcf-2024:eth','evcp-2013:sensory','evcf-2013:pain','evcp-2011:joint','evcf-2024:pain','evcf-2011:cog','evcp-2014:mood','evcp-2019:conf','evcf-2012:fall','evcf-2019:skin','evcf-2023:nut','evcp-2017:urine','evcp-2020:rx','evcf-2024:eth','evcp-2023:fall','evcf-2023:ions','evcf-2019:ions'];
 const practical={8:'comfort',9:'memory',11:'agitation',12:'wardfall',14:'weight',16:'metformin',18:'floor',19:'sodium',20:'potassium'};
 // Les vignettes EVC illustrent le chapitre sans remplacer son intitulé.
 const examples={18:'Chute avec station au sol',19:'Hyponatrémie',20:'Hyperkaliémie'};
 const topics=[
  'Réserves, fragilité et sarcopénie','Modèle de Bouchon et cascade','Katz, Lawton et aides',
  'Consentement et protection juridique','Vision et audition','Fractures de fragilité et densitométrie',
  'Douleur mécanique et signes d’alerte','Échelles et réévaluation','Autonomie, bilan et étiologies',
  'Repérage et risque suicidaire','Attention, fluctuations et facteurs aigus','Gravité, marche et prévention',
  'Déconditionnement et escarres','Dénutrition à partir de 70 ans','Types de fuites et rétention',
  'Ordonnance et risque iatrogène','Soulagement et projet de soins',
  'Analyser un dossier par étapes','Décisions cliniques clés','Réponse unique ou multiple'
 ];
 if(typeof APP_DATA!=='undefined')cards.forEach((card,i)=>{
   const chapter=APP_DATA.chapters?.find(c=>c.id==='ch'+(i+1));
   if(chapter?.t)card[0]=chapter.t;
 });
 // Les critères déjà exposés dans les comparaisons ne sont pas réimprimés.
 const covered={6:[3],14:[0,1,2],16:[0],20:[0]};
 const rowsFor=n=>(details(n)?.lignes||[]).filter((_,i)=>!covered[n]?.includes(i));
 const titleFor=n=>cards[n-1][0];
 const highlight=t=>g(t).replace(/(?:(?:[≥≤]|&[gl]t;)\s*)?\d+(?:[,.]\d+)?(?: à \d+(?:[,.]\d+)?)?\s*(?:%|kg\/m²|mmol\/L|g\/L|mmHg|m\/s|kcal\/kg\/j|g\/kg\/j|mg\/j|mL\/min|secondes?|semaines?|mois|jours?|heures?)/g,'<mark>$&</mark>');
 function essentials(n) {
  const x=details(n);
  if(!x)return '';
  return `<div class="examLines">${rowsFor(n).map(([h,...points],i)=>`<section><h3><span>${i+1}</span>${g(h)}</h3><ul>${points.map(t=>`<li>${highlight(t)}</li>`).join('')}</ul></section>`).join('')}</div>`;
 }
 function exercise(n) {
  const x=details(n);
  if(!x)return '';
  const [id,theme]=sessions[n-1].split(':');
  if(globalThis.EvcPublic?.practice)return `<a class="sheetCase" href="?sujet=${id}&amp;theme=${theme}">Annale ${id.slice(5)} · ${id.startsWith('evcf')?'Fondamentales':'Pratique'} →</a>`;
  return `<section class="examTransfer"><h3>À toi de répondre</h3><p>${g(x.situation)}</p>
    <p><strong>${g(x.consigne)}</strong></p>
    <details><summary>Voir le corrigé proposé</summary><ul>${x.correction.map(t=>`<li>${g(t)}</li>`).join('')}</ul></details>
    <a href="?sujet=${id}&amp;theme=${theme}">Annale ${id.slice(5)} · ${id.startsWith('evcf')?'Fondamentales':'Pratique'} →</a></section>`;
 }
 function references(n){
   const links=details(n)?.refs||[];
   if(!links.length)return source(n);
   return `<details class="examSources"><summary>Sources de la fiche</summary>${links.map(([label,href])=>`<a href="${e(href)}" rel="noopener" target="_blank">${e(label)} ↗</a>`).join('')}</details>`;
 }


 const chapters=cards.map(([title,key,a,b,c,trap,q,r],i)=>({
   id:'syn-'+(i+1),title:titleFor(i+1),sections:[['À retenir',key],a,b,c,...(extras[i+1]?[extras[i+1]]:[]),['Piège',trap],...rowsFor(i+1),[q,r]].map(([title,...points])=>({title,points,content:points.map(e).join(' ')}))
 }));
 // Les fiches transversales sont intégrées aux chapitres 1, 2 et 3.
 for(const list of [SYNTHESIS_EXPANDED,SYNTHESIS])list.splice(0,list.length,...chapters);

 const idx=cards.map((a,i)=>normal([i+1,titleFor(i+1),topics[i],examples[i+1]||"",details(i+1)?.objectif||'',details(i+1)?.lignes.flat().join(' ')||'',a.flat().join(' '),aliases[i+1]||'',window.EvcMemos?.words(i+1)||'',guide[i][1],...(extras[i+1]||[])].join(' ')));
 let recallDay,current=0,query='',lastTop=0,recalling=false;
 function assess(btn,ok){
   const area=btn.closest('.judgeNote'),n=+area.dataset.number;
   const {delay,points}=RevisionPath.rate(n,ok,+btn.closest('.noteAsk').dataset.version,btn.closest('.sheetIndex')?recallDay:undefined);
   const due=RevisionPath.due();
   const label=delay===1?'demain':'dans '+delay+' jours';
   const next=Number.isInteger(recallDay)?undefined:due[0];
   area.setAttribute('role','status');
   const returnHome=btn.closest('.recallFirst')?`<button onclick="Fiches.leaveRecall()">Ma garde →</button>`:'';
   area.innerHTML=`<span>${points?'+'+points+' XP · ':''}Rappel ${label}</span>${next?`<button onclick="Fiches.choose(${next},true)">Rappel suivant →</button>`:returnHome||`<button onclick="this.closest('details').open=false">Refermer</button>`}`;
   area.querySelector('button,a')?.focus({preventScroll:true});
 }
 function jump(id){
   const section=document.getElementById(id);
   if(!section)return;
   if(section.tagName==='DETAILS')section.open=true;
   const heading=section.querySelector('summary,h3');
   heading.tabIndex=-1;
   heading.focus({preventScroll:true});
   section.scrollIntoView({block:'start',behavior:'instant'});
 }
 function choose(n,recallOnly=false,day){
  if(!cards[n-1])return;
  current=n;recalling=recallOnly;recallDay=day;save('note',n);
  sw('synth',{fiche:n,recall:recallOnly,day});
  if(recallOnly)requestAnimationFrame(()=>{
    const a=document.querySelector('#vSynth .noteAsk');
    if(a){a.scrollIntoView({block:'center',behavior:'instant'});a.querySelector('summary')?.focus({preventScroll:true})}
  });
 }
 function leaveRecall(){
  current=0;recalling=false;recallDay=undefined;
  sw('home');
 }
 function back(){
  const previous=current;
  globalThis.EvcPublic?.onIndex?.();
  current=0;recalling=false;recallDay=undefined;render();
  document.querySelector('[data-note="'+previous+'"]')?.focus({preventScroll:true});
  window.scrollTo({top:lastTop,behavior:'instant'});
 }
 async function showIllustration(container,id){
   const html=buildFigureBlock(id,'');
   if(!html){container.hidden=true;return}
   if(globalThis.navigator?.onLine===false&&html.includes('<img')){
     // Une illustration non consultée peut être absente du cache hors ligne.
     const template=document.createElement('template');
     template.innerHTML=html;
     const images=[...template.content.querySelectorAll('img')];
     const available=await Promise.all(images.map(async image=>{
       try{return !!await caches.match(new URL(image.getAttribute('src'),document.baseURI))}
       catch{return false}
     }));
     if(available.includes(false)){
       container.textContent='Illustration indisponible hors ligne. Rouvre la fiche une fois connecté.';
       return;
     }
   }
   container.innerHTML=html;
 }
 function render(version){
  const root=document.getElementById('synthGrid');if(!root)return;
  const links=document.getElementById('otherStudy');
  if(links)links.open=false;
  const n=current,ch='ch'+n;
  const view=document.getElementById('vSynth');view.classList.toggle('notebook-open',!!n);
  if(!n){
   const notes=globalThis.RevisionPath?.read().notes||{};
   function status(number){
    const item=notes[number];
    if(!item)return '';
    const delta=item.due-RevisionPath.date();
    return delta<=0?'À revoir · ':delta===1?'Rappel demain · ':'Rappel dans '+delta+' j · ';
   }
   const last=+get('note'),due=globalThis.RevisionPath?.due()||[];
   root.innerHTML=`<div class="sheetIndex"><div class="findNote"><input type="search" id="synthSearch" aria-label="Rechercher une fiche" placeholder="N° de chapitre, notion ou sigle…" value="${e(query)}" autocomplete="off"><span>${getSynthMastered().length} / ${cards.length} maîtrisées</span></div>
    ${due.length?`<button type="button" class="dueReminder" onclick="Fiches.choose(${due[0]},true)">${due.length} rappel${due.length>1?'s':''} aujourd’hui <span>Commencer →</span></button>`:''}
    ${window.EvcMemos?.entry()||''}
    <div class="noteGrid">${cards.map(([title],i)=>`<button type="button" data-note="${i+1}"><b>${String(i+1).padStart(2,'0')}</b><span>${e(titleFor(i+1))}<small>${status(i+1)|| (i+1===last?'Dernière lecture · ':'')}${e(topics[i])}</small>${window.EvcReperes?.stamp('ch:'+(i+1))||''}</span><i>${isSynthMastered('ch'+(i+1))?'✓':'›'}</i></button>`).join('')}</div>
    <p id="synthEmpty" hidden>Aucune fiche trouvée. Essaie un mot plus court.</p></div>`;
   const input=root.querySelector('input');
   const filter=()=>{
    query=input.value;const terms=normal(query.trim()).split(/\s+/);
    let count=0;
    const memos=root.querySelector('.mxEntry');
    if(memos)memos.hidden=!!query.trim();
    root.querySelectorAll('[data-note]').forEach((b,i)=>{
     b.hidden=!terms.every(t=>/^\d+$/.test(t)?Number(t)===i+1:idx[i].includes(t));
     if(!b.hidden)count++;
     b.onclick=()=>{lastTop=scrollY;choose(i+1)};
    });
    root.querySelector('#synthEmpty').hidden=count>0;
   };
   input.oninput=filter;filter();return;
  }
  const [title,key,a,b,c,trap]=cards[n-1],on=isSynthMastered(ch),fig=visual[n];
  const separate=!!globalThis.EvcPublic?.practice;
  root.innerHTML=`<div class="sheetIndex${recalling?' recallFirst':''}">
   <nav class="pageActions chapterNav" aria-label="Navigation des fiches"><button onclick="Fiches.back()">Sommaire</button>
     ${recalling?'':`<select aria-label="Changer de chapitre" onchange="Fiches.choose(+this.value)">${cards.map(([name],i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${i+1} · ${e(name)}</option>`).join('')}</select>`}
   </nav>
   <article class="studyNote" data-ch="${ch}">
    <small>Chapitre ${String(n).padStart(2,'0')} · L’essentiel</small><h2>${e(titleFor(n))}</h2>
    ${recalling?'':window.EvcMemos?.entry(n)||''}
    ${recalling?'':window.EvcReperes?.group('ch:'+n)||''}
    ${!recalling&&details(n)?`<nav class="sheetShortcuts" aria-label="Dans la fiche"><button onclick="Fiches.jump('chapterPoints')">Repères</button><button onclick="${separate?'EvcPublic.practice('+n+')':"Fiches.jump('examCase')"}">Cas EVC</button><button onclick="Fiches.choose(${n},true)">Me tester</button></nav>`:''}
    ${!recalling?(["","","","","<div class=\"anatomie-fiche\" data-fiche=\"5\"><details name=\"schema-partage\" data-schema=\"vision\"><summary><span aria-hidden=\"true\">3D</span> Vision centrale et périphérique</summary></details></div>","","<div class=\"anatomie-fiche\" data-fiche=\"7\"><details name=\"schema-partage\" data-schema=\"genou\"><summary><span aria-hidden=\"true\">3D</span> Cartilage et épanchement</summary></details></div>","","","","<div class=\"anatomie-fiche\" data-fiche=\"11\"><details name=\"schema-partage\" data-schema=\"siah\"><summary><span aria-hidden=\"true\">3D</span> SIADH et hyponatrémie</summary></details><details name=\"schema-partage\" data-schema=\"musca\"><summary><span aria-hidden=\"true\">3D</span> Effets anticholinergiques</summary></details></div>","","","","<div class=\"anatomie-fiche\" data-fiche=\"15\"><details name=\"schema-partage\" data-schema=\"musca\"><summary><span aria-hidden=\"true\">3D</span> Effets anticholinergiques</summary></details></div>","<div class=\"anatomie-fiche\" data-fiche=\"16\"><details name=\"schema-partage\" data-schema=\"siah\"><summary><span aria-hidden=\"true\">3D</span> SIADH et hyponatrémie</summary></details><details name=\"schema-partage\" data-schema=\"musca\"><summary><span aria-hidden=\"true\">3D</span> Effets anticholinergiques</summary></details></div>","","","",""])[n-1]||"":""}
    <p class="noteKey">${g(key)}</p>${flow(n)}
    <div class="notePair ${n===14?'joinCriteria':''}">${block(a)}${block(b)}</div>
    ${n===9?'<p class="noteAside">Dans les articles anglophones, '+g('MCI')+' signifie <em lang="en">Mild Cognitive Impairment</em> (trouble cognitif léger).</p>':''}
    ${block(c,n===14?'noteThreshold':'noteSteps')}
    ${extras[n]&&(!details(n)||![1,14].includes(n))?block(extras[n],'noteExtra'):''}
    ${n===14?'<p class="noteFormula"><b>Perte de poids (%)</b> = (poids de référence − poids actuel) × 100 / poids de référence.</p>':''}
    <aside class="noteTrap"><b>Piège à éviter</b>${g(trap)}${window.EvcReperes?.tools('ch:'+n)||''}</aside>
    ${details(n)?`<section class="chapterPoints" id="chapterPoints"><h3>${examples[n]?'Application · '+e(examples[n]):'Repères pratiques'}</h3>${essentials(n)}</section>`:''}
    ${fig?'<div class="noteImage"></div>':''}
    ${details(n)&&separate?(recalling?'':`<nav id="examCase" class="ficheLinks" aria-label="Pour aller plus loin">
      ${exercise(n)}
      ${practical[n]?`<a class="sheetCase" href="neurogarde/index.html#play:${practical[n]}">Cas clinique associé →</a>`:''}
    </nav>`):details(n)?`<details class="examBases" id="examCase"><summary>Cas EVC · S’entraîner</summary>
      ${exercise(n)}
      ${practical[n]?`<a class="sheetCase" href="neurogarde/index.html#play:${practical[n]}">Cas clinique associé <span aria-hidden="true">→</span></a>`:''}
    </details>`:''}
    ${recalling||!details(n)?recall(n,undefined,version):''}
    ${recalling?' <button class="revealSheet" type="button">Revoir la fiche entière ↓</button>':''}
    <footer>${!recalling&&[1,6,11,12,13,14,15,16].includes(n)?`<button type="button" class="testNote" onclick="showCh('ch${n}',new URLSearchParams('partie=${({1:5,6:1,11:1,12:5,13:2,14:2,15:4,16:4})[n]}'));requestAnimationFrame(()=>document.querySelector('evc-coupe')?.scrollIntoView({block:'center'}))">${n===6||n===13?'Voir la coupe 3D':n===16?'Eau et rein en 3D':'Voir en 3D'}</button>`:''}${!recalling&&n===16?`<button type="button" class="testNote" onclick="showCh('ch16',new URLSearchParams('partie=8'));requestAnimationFrame(()=>document.querySelector('evc-coupe[chapitre$=p]')?.scrollIntoView({block:'center'}))">Synapse en 3D</button>`:''}${!recalling?`<button type="button" onclick="synthPrint()" class="testNote">Imprimer</button>`:''}<button type="button" onclick="showCh('${ch}')">${n>=18?'Ouvrir les questions':'Lire le chapitre'} →</button>${n===16?'<button onclick="sw(\'meds\')">Médicaments →</button>':''}<button type="button" onclick="NotebookUI.open('evc-ch${n}')">Diaporama →</button></footer>
    ${references(n)}
   </article>
   <nav class="pageActions chapterEnd">${n>1?`<button onclick="Fiches.choose(${n-1})">Précédente</button>`:''}<button id="noteKnow" aria-pressed="${on}" onclick="toggleSynthMastered('${ch}')">${on?'✓ Maîtrisée':'Marquer comme maîtrisée'}</button>
   <button onclick="${n<20?'Fiches.choose('+(n+1)+')':'Fiches.back()'}">${n<20?'Fiche suivante →':'Toutes les fiches'}</button></nav></div>`;
  if(fig)showIllustration(root.querySelector('.noteImage'),fig);
  if(recalling)root.querySelector('.revealSheet').onclick=()=>{
    recalling=false;
    const sheet=root.querySelector('.sheetIndex');sheet.classList.remove('recallFirst');
    const check=sheet.querySelector('.noteAsk details');
    const isOpen=check.open,judged=check.querySelector('[role=status]')?.innerHTML;
    const draft=sheet.querySelector('.recallDraft textarea').value;
    render(+check.closest('.noteAsk').dataset.version);
    if(!root.querySelector('.recallDraft textarea'))root.querySelector('.studyNote footer').insertAdjacentHTML('beforebegin',recall(n,undefined,+check.closest('.noteAsk').dataset.version));
    root.querySelector('.recallDraft textarea').value=draft;
    const question=root.querySelector('.noteAsk details');
    if(judged){
      const area=question.querySelector('.judgeNote');
      area.setAttribute('role','status');area.innerHTML=judged;
    }
    question.open=isOpen;
    const heading=root.querySelector('.studyNote h2');
    heading.tabIndex=-1;heading.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'})
  };
 }
 return {jump,choose,assess,back,leaveRecall,render,cards,source,recall,flow,highlight,get current(){return current}};
})();
