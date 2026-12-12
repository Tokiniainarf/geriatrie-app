import {q,pour,topics} from './circuit.js';
import {med} from './armoire.js';
import {references} from './indexation.js';
import {external} from './sources.js';
// Original short vignettes. Archive codes indicate topics for comparison and never an official correction.
const raw=`
quiet conf F14,P19,F10,F21 4 dizzy conf|Odette, 87 ans|Le calme trompeur
Depuis ce matin, elle dort pendant les soins. Hier elle bavardait. Sa fille pense à une démence.
Quelle priorité ?|Vigilance, respiration, tension, glycémie et examen urgent|Programmer un bilan mémoire à trois mois|Laisser dormir jusqu’à demain|La somnolence récente est un signal d’alerte. Vérifie les fonctions vitales avant les tests de mémoire.|Le changement date de quelques heures.
Elle se réveille, perd le fil, puis répond normalement. Diagnostic probable ?|Confusion hypoactive|Vieillissement habituel|Dépression prouvée|L’attention fluctue et le début est brutal. Une confusion peut être silencieuse.|Observe l’attention au fil du temps.
Glycémie normale. Que rechercher ensuite ?|Infection, douleur, globe, transit et médicaments récents|Une démence comme seule explication|Un trouble du sommeil isolé|Interroge aussi les proches. Une cause aiguë doit être traitée, même sur une démence connue.|Cherche ce qui a changé depuis hier.

agitation conf P24,I25 0 agit conf|Yvette, 88 ans|Agitation après chirurgie
À J3 d’une fracture opérée, elle ne reconnaît plus les soignants et veut quitter le service. L’équipe peut rester auprès d’elle.
Quelle première action ?|Rester avec elle et vérifier les urgences somatiques|L’enfermer pour la nuit|Prescrire d’emblée un sédatif|Sécurise et apaise. La priorité est de repérer une hypoxie, une hypoglycémie ou une autre cause aiguë.|Le comportement vient de changer.
Constantes stables. Elle grimace au mouvement. Que faire ?|Évaluer et traiter la douleur, vérifier le transit et les urines|Attribuer les cris à sa personnalité|Poser une contention systématique|La douleur postopératoire peut déclencher une confusion. Vérifie aussi les traitements et les complications.|Que signifie la grimace ?
Après soulagement, elle accepte les soins. Quelle suite ?|Réorientation, lunettes, présence et surveillance répétée|Neuroleptique préventif au long cours|Supprimer les visites|Les repères sensoriels aident. Rechercher les facteurs associés et réévaluer l’attention.|Restaure ses repères habituels.

stool conf P12,P20 5 agit stool|Paul, 82 ans|Des selles liquides
Agitation récente. Bilan vital rassurant. De petites fuites de selles liquides surviennent après huit jours sans selle normale.
Quelle cause ne pas manquer ?|Une accumulation de selles dures, le fécalome|Une gastro-entérite certaine|Une intolérance au lait certaine|Du liquide peut contourner un bouchon de selles. L’histoire du transit compte.|Les fuites suivent une longue constipation.
Quel examen cibler ?|Examen abdominal et toucher rectal si indiqué et consenti|Un test de mémoire en premier|Un dosage de vitamine D seul|Recherche aussi douleur, distension, vomissements et signes d’occlusion. Un rectum vide n’écarte pas un obstacle plus haut.|Localise un éventuel obstacle.
Un fécalome est confirmé sans signe de complication. Quelle suite ?|Organiser l’évacuation adaptée puis prévenir la récidive|Donner un ralentisseur du transit|Restreindre les boissons|Traiter le bouchon sous supervision. Revoir hydratation, mobilité, médicaments et transit.|Le liquide n’est que le symptôme.

floor fall F12,F19,P16,P10 2 sick falls|Élise, 91 ans|Une nuit au sol
La voisine la retrouve à 8 h. Chute probable la veille au soir. Elle est consciente et se plaint de la hanche.
Avant de la relever ?|Évaluer fonctions vitales, douleur et traumatisme|Tester immédiatement la marche seule|Donner son traitement habituel sans examen|Écarte d’abord une urgence et une fracture. La durée au sol augmente le risque de complications.|Un déplacement pourrait aggraver une lésion.
Douleur de hanche et appui impossible. Que demander ?|Imagerie urgente de la hanche et du bassin|Un test d’équilibre sans aide|Une densitométrie comme seul examen aigu|Soulager et rechercher une fracture. Si le doute persiste malgré des clichés normaux, poursuivre les investigations.|L’impossibilité d’appui est un signe d’alerte.
Que rechercher après plusieurs heures au sol ?|Lésion musculaire, atteinte rénale, froid et escarres|Uniquement une plaie visible|Rien si elle parle normalement|Examiner la peau, mesurer température et hydratation. Contrôler enzymes musculaires, créatinine, potassium et diurèse.|Pense aux muscles comprimés et au rein.

stand fall P23,F21 3 dizzy bp|Émile, 85 ans|Vertige au lever
Deux chutes au lever. Traumatisme et urgence immédiate écartés. Il prend un diurétique et un antihypertenseur.
Quel test faire au lit ?|Tension et pouls couché puis debout avec aide|Tension assise uniquement|Épreuve de marche sans surveillance|Après repos couché, mesure au lever, notamment à 1 et 3 minutes, si le test est sûr.|Reproduis le changement de position en sécurité.
Tension couchée 148/82 puis 120/70 à 1 minute. Conclusion ?|Hypotension orthostatique|Test négatif car la systolique reste à 120|Hypertension isolée|La systolique baisse de 28 et la diastolique de 12 mmHg. Le seuil est une baisse de 20 ou 10 dans les 3 minutes.|Calcule les deux différences.
Quelle mesure proposer ?|Lever progressif accompagné et revue des traitements et pertes|Augmenter le diurétique sur ce seul test|Arrêter tous les traitements sans bilan|Sécurise le lever et recherche déshydratation ou médicament favorisant. Poursuis le bilan des chutes.|Corrige les facteurs modifiables.

fear fall F12,F23,P18 10 panic mob|Denise, 83 ans|Elle ne se relève plus
Après une chute sans fracture retrouvée, elle se rejette en arrière au lever et refuse de marcher. Elle marchait seule auparavant.
Que suspecter après avoir réévalué douleur et causes aiguës ?|Un syndrome post-chute|Une perte définitive de la marche|Une démence certaine|Peur, recul du tronc et perte rapide de mobilité après une chute orientent vers ce syndrome.|Compare l’équilibre avant et après la chute.
Que mettre en place ?|Remobilisation précoce graduée et sécurisée avec le kiné|Repos au lit jusqu’à disparition de la peur|Marche seule pour vaincre l’angoisse|Accompagner les transferts puis la marche limite la perte d’autonomie.|Rassurer sans immobiliser.
Que prévoir au domicile ?|Revoir éclairage, obstacles, chaussures, aides et traitement|Uniquement une nouvelle ordonnance de lunettes|Une contention au fauteuil|La prévention associe travail d’équilibre, environnement, traitement et suivi des chutes.|Pense à la prochaine nuit.

trauma fall P11 1 sick head|Joseph, 85 ans|La tête a heurté le sol
Il parle normalement après une chute avec choc crânien. Il prend un anticoagulant de type antivitamine K.
Quelle priorité ?|Évaluation urgente neurologique et du traumatisme|Rassurer parce qu’il parle normalement|Attendre uniquement des vomissements|Un saignement intracrânien peut être initialement discret, surtout sous anticoagulant.|Le traitement augmente le risque hémorragique.
Quel bilan cibler ?|Scanner cérébral urgent et INR pour l’antivitamine K|Radiographie du crâne seule|Seulement un test de mémoire|Le scanner recherche un saignement. L’INR renseigne sur l’anticoagulation par antivitamine K.|Quel examen voit un saignement intracrânien ?
Une somnolence apparaît pendant l’attente. Que faire ?|Alerter immédiatement et réévaluer les fonctions vitales|Reporter le scanner au lendemain|Le laisser dormir sans surveillance|Toute dégradation neurologique impose une prise en charge immédiate et une conduite adaptée aux résultats.|La situation vient de changer.

weight nut P15,F23,P25 5 sad acute|Jean, 86 ans|Sept kilos perdus
Il pesait 70 kg il y a un mois et pèse maintenant 63 kg. Depuis trois semaines, il mange moins de la moitié de ses repas.
Quel pourcentage de poids a-t-il perdu ?|10 %|7 %|11,1 %|La différence est 7 kg. On divise par le poids initial de 70 kg et on multiplie par 100.|Le dénominateur est le poids avant la perte.
Le diagnostic est-il possible sans albumine ?|Oui, perte de poids et réduction prolongée des apports|Non, une albumine basse est obligatoire|Non, il faut obligatoirement un indice de masse corporelle bas|Après 70 ans on associe un critère physique et un critère de cause. Ils sont présents ici.|Cherche un effet mesuré et sa cause.
Quel niveau de gravité ?|Dénutrition sévère|Dénutrition modérée car il mange encore|Simple risque nutritionnel|Une perte d’au moins 10 % en un mois suffit pour la sévérité une fois la dénutrition établie. Évaluer rapidement la cause et les risques de renutrition.|Dix pour cent en un mois est un seuil inclusif.

plate nut P17,P18,F19 8 sad nut|Marie, 81 ans|Le plateau revient plein
Dénutrition confirmée. Marie est stable et peut avaler sans difficulté. Son dentier fait mal. Elle ne finit plus ses repas.
Quelle première démarche ?|Corriger la douleur buccale et mesurer les apports|Prescrire une sonde d’emblée|Imposer le même menu sans bilan|Une cause accessible et une mauvaise installation peuvent suffire à empêcher de manger.|Commence par observer le repas.
Elle accepte de petites quantités. Comment les adapter ?|Enrichir et fractionner, proposer aide et collations|Laisser seulement un grand repas par jour|Imposer un régime restrictif systématique|Adapter aux goûts et aux besoins. Envisager des compléments oraux si les apports sont insuffisants.|Augmente les apports sans augmenter beaucoup le volume.
Que suivre ?|Poids, prises réelles, tolérance et autonomie|Albumine seule chaque matin|Le nombre de plateaux livrés|Consigner ce qui est consommé et réévaluer l’efficacité. Adapter la prise en charge si échec.|Un plateau livré n’est pas un repas mangé.

bmi nut F13,F23,F24 0 calm acute|Alice, 79 ans|Un poids trompeur
Son indice de masse corporelle est de 24. Elle a perdu 8 % en un mois et a réduit ses apports de moitié depuis deux semaines.
Quelle conclusion ?|Dénutrition malgré un indice à 24|Aucune dénutrition avec un indice supérieur à 22|Diagnostic impossible sans scanner|La perte dépasse 5 % en un mois. La baisse prolongée des apports apporte le critère de cause.|Un indice normal peut masquer une perte récente.
L’albumine est à 28 g/L. Comment l’utiliser ?|Critère de sévérité après le diagnostic|Seul critère obligatoire de diagnostic|Signe qui exclut une inflammation|Une albumine inférieure à 30 g/L est un critère de sévérité. Interprète-la dans le contexte inflammatoire.|Le diagnostic est déjà posé.
Quel suivi est pertinent ?|Causes, apports et évolution pondérale|Attendre la normalisation de l’albumine avant d’agir|Un régime amaigrissant|Traiter les causes et organiser une prise en charge nutritionnelle adaptée sans attendre.|Reviens à ce qui a changé.

heat dry P23,I25,P14 6 dizzy dry3|Fatou, 88 ans|Canicule en EHPAD
Confusion depuis la veille. Fatou ne peut plus atteindre sa carafe. Sa bouche est sèche, elle boit peu et urine moins.
Que vérifier en premier ?|Vigilance, circulation, glycémie, pertes et possibilité d’avaler|Uniquement la sensation de soif|Uniquement le pli cutané|La soif peut être émoussée. L’examen urgent recherche d’abord un défaut de perfusion ou de vigilance.|Une personne âgée peut ne pas demander à boire.
Sodium à 154 mmol/L, glycémie normale et créatinine en hausse. Comment lire le bilan ?|Déficit relatif en eau avec hypernatrémie|Excès d’eau libre|Baisse du sodium|Le sodium est trop concentré par rapport à l’eau. Évaluer aussi le volume circulant et la fonction rénale.|Le sodium est au-dessus de 145 mmol/L.
Circulation stable mais déglutition dangereuse. Que décider ?|Réhydratation médicalisée progressive et surveillance rapprochée|Forcer plusieurs verres d’eau|Normaliser brutalement le sodium|On adapte la voie et les liquides au terrain. Contrôler régulièrement sodium, diurèse, vigilance et tolérance cardiaque.|La voie orale doit être sûre. La durée du trouble est incertaine.

loss dry P17,P14 9 sick renal|Victor, 84 ans|Diarrhée et tension basse
Depuis trois jours, diarrhées et peu de boissons. Il devient confus, ses mains sont froides. Tension 82/50, pouls 116.
Quelle priorité ?|Alerte médicale urgente et prise en charge circulatoire|Attendre la pesée du lendemain|Faire un test debout|Les signes suggèrent une mauvaise perfusion. Ne pas verticaliser ce patient instable.|Regarde la pression et les extrémités.
L’équipe retient une hypovolémie. Quel principe initial ?|Restaurer la circulation avec cristalloïde isotonique et réévaluations|Donner uniquement de l’eau par la bouche|Augmenter le diurétique|En état de choc hypovolémique la perfusion des organes prime. Adapter les apports à la réponse et au risque de surcharge.|Il faut d’abord restaurer le volume circulant.
Quelle surveillance ?|Tension, pouls, diurèse, ions, rein et signes de surcharge|Couleur des selles seulement|Poids au prochain rendez-vous annuel|La surveillance clinique et biologique guide la suite du remplissage. Rechercher et traiter la cause des pertes.|Le cœur et le rein peuvent mal tolérer un excès comme un manque.

sip dry I25,P23 13 calm gut|Léonie, 90 ans|Le verre hors de portée
Après correction d’une déshydratation, elle est vigilante et avale normalement. Aucune restriction hydrique prescrite. Elle ne demande pourtant jamais à boire.
Quelle action concrète ?|Boissons accessibles, proposées régulièrement avec aide|Attendre qu’elle réclame|Laisser une bouteille fermée hors de portée|L’accès et l’aide comptent autant que la soif, surtout en cas de dépendance.|Regarde si elle peut réellement saisir et ouvrir la bouteille.
Que tracer pendant la journée ?|Volumes réellement bus, pertes et diurèse|Le seul nombre de verres distribués|Uniquement la température extérieure|Tenir un bilan des apports et pertes, adapté à l’état clinique. Individualiser les besoins.|Ce qui compte est ce qui a été avalé.
Elle devient difficile à réveiller. Que faire ?|Alerter en urgence et interrompre les apports oraux non sûrs|Poursuivre les boissons à la cuillère|Attendre le soir|La vigilance a changé. Il faut une évaluation urgente, avec risque de fausse route.|La conduite dépend de la capacité à avaler.
`;

const second=`
heel skin F23,F13 10 calm press|Emma, 82 ans|Un talon rouge
Après une fracture, le talon reste rouge quand on relâche une légère pression. La peau est intacte.
Quel stade évoquer ?|Escarre de stade 1|Stade 2 car la peau est rouge|Rougeur normale car la peau est fermée|Une rougeur persistante qui ne blanchit pas sur peau intacte évoque un stade 1. Sur peau foncée, compare aussi chaleur, consistance et douleur.|La peau est-elle ouverte ?
Quel geste immédiat ?|Décharger le talon en soutenant la jambe|Masser fortement la rougeur|Laisser le talon sur le matelas|Supprimer l’appui protège la peau. Éviter pression, friction et massage de la zone.|Agis sur la pression.
Quel plan inscrire ?|Positions adaptées, inspection de peau et bilan nutritionnel|Un pansement sans changement de position|Aucun suivi avant une plaie|Planifier les changements de position selon la tolérance et les supports. Réévaluer le risque et la douleur.|Associe mobilité, peau et nutrition.

sacrum skin F19,F23,F24 7 sick beds|Charles, 89 ans|Immobilisation prolongée
Au sacrum, une perte superficielle de peau liée à l’appui laisse voir un fond rose humide. Ni tissu graisseux ni nécrose visibles.
Quel stade est compatible ?|Stade 2|Stade 1|Stade 4|Une perte cutanée partielle avec derme exposé évoque un stade 2. Un stade 1 conserve une peau intacte.|Observe la profondeur réelle.
Quelle prise en charge associer au soin local ?|Décharge, réduction du cisaillement et évaluation de la douleur|Massage sur la plaie|Maintien assis sur la zone en continu|Le soin local ne corrige pas la cause mécanique. Adapter support et mobilisations.|Le pansement seul est insuffisant.
Comment juger de l’évolution ?|Noter dimensions, aspect, douleur et peau autour|Noter uniquement la marque du pansement|Attendre une fièvre pour réexaminer|Documente régulièrement. Une rougeur qui s’étend, une douleur croissante ou une fièvre doivent faire rechercher une infection.|Utilise des éléments comparables d’un soin à l’autre.

sodium ions F18,F23,F25 0 dizzy dry3|Lucette, 86 ans|Confusion et sodium à 116
Somnolence inhabituelle, vomissements, sodium à 116 mmol/L. Elle prend un diurétique thiazidique. Glycémie normale.
Quelle priorité ?|Évaluation urgente monitorée et traitement spécialisé|Recontrôler dans un mois|Faire boire de l’eau libre en abondance|Les signes neurologiques et le sodium très bas sont une urgence. La prise en charge ne doit pas attendre tout le bilan étiologique.|Regarde surtout la vigilance.
En parallèle des soins, quel bilan oriente la cause ?|Osmolalité sanguine, urines, volume circulant et traitements|Albumine seule|Calcium alimentaire seul|Confirme le mécanisme et analyse les médicaments dont les diurétiques. Rechercher aussi une cause endocrinienne selon le contexte.|Il faut relier eau, sodium et médicaments.
Quel piège pendant la correction ?|Une remontée trop rapide du sodium|La surveillance rapprochée du sodium|Le contrôle des urines|Une surcorrection peut provoquer des lésions neurologiques graves. Surveiller natrémie et diurèse de façon rapprochée.|La vitesse compte autant que la valeur.

potassium ions P24,P14 3 tremor renal|Louis, 85 ans|Un potassium inquiétant
Baisse importante des urines avec insuffisance rénale aiguë. Le laboratoire appelle pour un potassium confirmé à 6,7 mmol/L.
Quelle priorité ?|Alerter immédiatement et faire un électrocardiogramme sous surveillance|Attendre la visite du lendemain|Prescrire un complément de potassium|Une hyperkaliémie sévère menace le rythme cardiaque et impose un traitement urgent.|Quel organe risque de s’arrêter brutalement ?
Le tracé est initialement normal. Que faire ?|Maintenir la prise en charge urgente et le monitorage|Renvoyer le patient chez lui|Considérer le résultat comme faux|Un tracé normal n’écarte pas le danger. Le potassium élevé est confirmé.|Le tracé est une photographie à un instant donné.
En parallèle, que rechercher ?|Médicaments favorisant le potassium élevé et obstacle urinaire|Seulement un repas riche en sel|Un trouble isolé du sommeil|Rechercher cause rénale et facteurs médicamenteux, contrôler de nouveau le potassium après traitement.|Pourquoi le potassium n’est-il plus éliminé ?

fluid heart F16,F17 2 sick heart|Lina, 87 ans|Elle dort assise
Elle a pris 3 kg en quatre jours, ses chevilles gonflent et elle ne peut plus respirer allongée.
Quel diagnostic prioritaire ?|Décompensation cardiaque|Prise de masse musculaire|Simple insomnie|Dyspnée couchée, prise rapide de poids et œdèmes suggèrent une congestion. Évaluer immédiatement la gravité respiratoire.|Associe le poids et la position.
Quel bilan initial ?|Saturation, tracé cardiaque, rein, ions et imagerie adaptée|Un test de marche seul malgré la dyspnée|Une densitométrie|Évaluer l’oxygénation et rechercher le déclencheur. Les peptides natriurétiques et l’échographie aident selon le contexte.|Examine à la fois cœur, poumons et rein.
Pendant le traitement, que suivre ?|Respiration, poids, diurèse, tension et bilan rénal|Œdèmes seulement|Pouls une fois à la sortie|La disparition de l’essoufflement ne suffit pas. Rechercher infection, arythmie ou changement de traitement.|Évalue bénéfice et tolérance.

murmur heart P17 6 dizzy aor|Sonia, 85 ans|Malaise à l’effort
Dyspnée croissante et malaise en montant un escalier. Un souffle au cœur est entendu pendant la contraction et irradie vers le cou.
Quelle cause redouter ?|Rétrécissement de la valve aortique|Vertige positionnel certain|Anxiété isolée|Un obstacle à la sortie du cœur peut provoquer dyspnée et malaise à l’effort. Évaluation urgente.|Le souffle irradie vers les carotides.
Quel examen précise la gravité de la valve ?|Échographie cardiaque avec Doppler|Radiographie de hanche|Mesure isolée de la tension|L’échographie mesure notamment le gradient et la surface valvulaire. Faire aussi le bilan immédiat du malaise.|Il faut voir la valve et le flux sanguin.
La forme est serrée et symptomatique. Quelle suite ?|Évaluation cardiologique rapide et décision partagée|Épreuve d’effort seule sans surveillance|Refuser tout avis en raison de l’âge|La décision dépend du retentissement, de la fragilité et des souhaits, au-delà de l’âge.|La présence de symptômes change la priorité.

pe heart P25 10 sick dvt|Nadia, 85 ans|Essoufflement brutal
Après immobilisation, essoufflement brutal, douleur à l’inspiration et pouls rapide. Une jambe a gonflé.
Quel diagnostic ne pas manquer ?|Embolie pulmonaire|Dépression isolée|Simple déconditionnement certain|Un caillot peut migrer vers les poumons. Alerte et évaluation urgente, sans faire marcher la patiente.|Relie la jambe gonflée au poumon.
Quel élément change en priorité la stratégie ?|La stabilité circulatoire et respiratoire|Le côté de la douleur seul|La présence de fièvre hier|Repérer choc et détresse respiratoire. Le bilan diagnostique dépend ensuite de la stabilité et de la probabilité clinique.|Cherche une défaillance vitale.
Embolie confirmée, patiente stable. Avant l’anticoagulant ?|Vérifier risque hémorragique, rein, poids et interactions|Reprendre le schéma d’un voisin du même âge|Diviser toute dose par deux à cause de l’âge|Vérifier l’indication précise. Les règles de dose d’une arythmie ne s’appliquent pas automatiquement à une embolie.|Distingue l’indication du médicament.

lung infect F15,P25 13 sick infect|Margot, 90 ans|Fièvre et essoufflement
En période de grippe, toux et confusion nouvelle. Respiration à 32 par minute et saturation à 88 % à l’air ambiant.
Quelle priorité ?|Alerte urgente, évaluation respiratoire et oxygène adapté|Attendre le test viral avant d’agir|Prescrire un somnifère|La désaturation et la confusion signalent une situation grave. Prendre en charge sans attendre la cause exacte.|Regarde la respiration et la vigilance.
Le test grippal est positif. Quel piège ?|Méconnaître une pneumonie bactérienne associée|Croire qu’une grippe peut donner de la fièvre|Continuer de surveiller la respiration|Un test viral positif n’exclut pas une infection bactérienne. Évaluer avec examen, imagerie et bilan de gravité.|Deux causes peuvent coexister.
Après stabilisation elle ne se lève plus seule. Que prévoir ?|Évaluer autonomie, nutrition et besoins de réadaptation|Décider du retour sur la seule température|Imposer un alitement jusqu’à la sortie|Comparer au niveau antérieur pour préparer la réadaptation et la sortie.|Guérison de l’infection et autonomie sont deux objectifs.

sepsis infect P10,P20 5 sick infect|Henri, 88 ans|Confusion et frissons
Nouveau trouble de vigilance, respiration rapide et tension à 85/49 avec suspicion d’infection.
Que craindre ?|Sepsis avec défaillance circulatoire|Vieillissement habituel|Anxiété isolée|L’association infection possible, hypotension et confusion impose une alerte immédiate.|Recherche la défaillance d’organe.
Quelle action coordonner immédiatement ?|Soutien vital, bilan urgent et antibiothérapie rapide adaptée|Attendre toutes les cultures définitives|Réévaluer uniquement le soir|Prélèvements, dont hémocultures si possible sans retarder le traitement. Évaluer lactate, perfusion et besoin de remplissage.|Les prélèvements ne doivent pas retarder les soins.
Que réévaluer après les premières mesures ?|Tension, perfusion, respiration, diurèse et état mental|Température seule|Absence de frissons uniquement|L’amélioration de la perfusion et des défaillances guide la suite. Poursuivre la recherche du foyer.|Le thermomètre ne mesure pas la perfusion.

memory cog F11,P19,I25 8 sad cog|Aline, 80 ans|Les factures s’accumulent
Depuis un an, elle répète les questions et oublie de payer ses factures. Pas de changement aigu.
Que préciser avec elle et un proche si elle l’accepte ?|Chronologie et autonomie pour courses, argent et médicaments|La seule orientation dans le temps|Le diagnostic à partir du seul âge|Le retentissement sur les activités complexes aide à distinguer trouble léger et trouble majeur.|Que faisait-elle seule auparavant ?
Elle entend mal. Comment tester ?|Corriger les obstacles sensoriels et adapter le test|Conclure sur le score obtenu sans appareil auditif|Poser d’emblée le diagnostic d’Alzheimer|Le score dépend de la langue, du niveau scolaire et des conditions sensorielles. Un test isolé ne donne pas la cause.|Vérifie si la consigne est entendue.
Quelle suite ?|Revoir humeur, médicaments, bilan des causes et sécurité au domicile|Attendre un accident avant toute aide|Commencer un sédatif|Une évaluation globale permet de chercher les causes traitables et d’organiser les aides avec la personne.|Pense aux risques dans les activités quotidiennes.

kidney renal P24,P14 3 dizzy renal|René, 81 ans|Moins d’urines
La créatinine est passée de 80 à 170 µmol/L en deux jours après des diarrhées. Il a pris un anti-inflammatoire et urine peu.
Quelle interprétation ?|Insuffisance rénale aiguë|Anomalie habituelle liée à l’âge|Maladie rénale chronique certaine|La rapidité de l’élévation et la baisse des urines imposent une évaluation urgente.|Compare au résultat précédent.
Quel bilan sans attendre ?|Potassium, état circulatoire, diurèse et recherche d’obstacle|Albumine seule|Un contrôle annuel|Rechercher gravité, pertes et obstacle sur les voies urinaires. Vérifier la vessie et envisager une échographie.|Cherche une complication du rein qui menace le cœur.
Quelle mesure sur l’ordonnance ?|Suspendre l’anti-inflammatoire et revoir les doses selon le rein|Augmenter l’anti-inflammatoire|Garder toutes les doses malgré l’évolution|Réévaluer les traitements à risque et la réhydratation selon le bilan. Contrôler diurèse, ions et créatinine.|Le rein élimine moins bien certains traitements.

knee pain P25 0 sick joint|Agathe, 82 ans|Genou chaud
Un seul genou est rouge, chaud et gonflé depuis hier. Fièvre et impossibilité de marcher. La circulation est stable.
Que faut-il exclure en urgence ?|Une infection articulaire|Une simple usure chronique comme unique cause|Une fragilité isolée|Une arthrite infectieuse peut détruire rapidement l’articulation. Évaluer aussi la gravité générale.|Fièvre et douleur aiguë touchent une seule articulation.
Quel examen est déterminant ?|Ponction articulaire urgente avec analyse et culture du liquide|Radiographie seule|Dosage sanguin de l’acide urique seul|Organiser la ponction avec recherche de germes, cellules et cristaux. Ne pas retarder le traitement si gravité.|Il faut analyser le contenu de l’articulation.
Des cristaux sont retrouvés. Que conclure ?|Une infection associée reste possible|La culture est devenue inutile|Le diagnostic d’arthrose est certain|Les cristaux n’excluent pas une infection. Poursuivre les investigations et la prise en charge urgente.|Deux mécanismes peuvent coexister.

fracture pain P09,F13 2 sick ortho|Berthe, 83 ans|Hanche douloureuse
Après une chute de sa hauteur, douleur de l’aine, jambe raccourcie et tournée en dehors. Appui impossible.
Quelle hypothèse en premier ?|Fracture du haut du fémur|Entorse bénigne certaine|Anxiété seule|La déformation et l’impossibilité d’appui imposent une évaluation urgente sans mobilisation forcée.|Regarde la position de la jambe.
Quelle conduite ?|Soulager, organiser l’imagerie et l’avis orthopédique urgent|Tester la montée des escaliers|Attendre plusieurs jours sans bilan|Évaluer aussi le traumatisme, les traitements, l’autonomie et les complications de l’immobilité.|Évite les transferts non sécurisés.
Après la phase aiguë, que prévenir ?|Nouvelle chute et fracture de fragilité|Uniquement le retour de la douleur|Toute marche future|Rechercher ostéoporose et facteurs de chute, organiser mobilisation et prévention secondaire.|Une fracture après faible traumatisme est un signal.

low diab P13,F21 7 tremor hypo|André, 83 ans|Malaise avant le repas
Sous insuline, il tremble, transpire et a failli tomber. Il est conscient et peut avaler.
Quelle mesure immédiate ?|Glycémie capillaire|Hémoglobine glyquée seule|Test de marche|La glycémie capillaire vérifie la situation actuelle. Une hypoglycémie peut expliquer la chute.|Quel effet de l’insuline peut survenir avant un repas ?
Glycémie à 0,52 g/L. Quelle action ici ?|15 g de sucre rapide par voie orale|Une dose supplémentaire d’insuline|Attendre le prochain repas|La personne est consciente et avale sans risque. En cas de perte de conscience, rien par la bouche et secours immédiats.|Vérifie d’abord la déglutition.
Quand vérifier à nouveau ?|Après 15 minutes|Dans une semaine|Seulement si une chute survient|Contrôler à 15 minutes, resucrer si nécessaire et rechercher l’origine du déséquilibre. Alerter si aggravation ou persistance.|Le resucrage nécessite un contrôle rapide.

stroke brain F09 9 sick avc2|Éloi, 82 ans|Les mots ne sortent plus
À domicile, difficulté soudaine à parler et faiblesse du bras droit.
Quel premier geste ?|Appeler immédiatement le 15 ou le 112|Attendre de voir si cela passe|Donner un comprimé d’aspirine sans bilan|Un accident vasculaire cérébral est possible. L’urgence s’applique aussi si les symptômes régressent.|Le début est brutal.
Quelle heure transmettre ?|Début des signes ou dernier moment connu normal|Heure de la prochaine consultation|Heure estimée sans interroger les témoins|La chronologie oriente l’accès aux traitements urgents. Préparer également la liste des médicaments.|Si découvert au réveil, quand a-t-il été vu normal ?
En attendant les secours ?|Surveiller et ne rien donner par la bouche|Faire boire pour tester|Le faire marcher pour confirmer|Risque de fausse route. Surveiller conscience et respiration, suivre les consignes du régulateur.|Une difficulté à avaler peut passer inaperçue.

swallow brain I25 6 sick stroke|Aïcha, 86 ans|Une voix mouillée
Après un accident vasculaire, elle tousse à la première gorgée et sa voix devient humide. Elle respire et peut encore parler.
Que faire immédiatement ?|Interrompre la prise et vérifier la respiration|Redonner un grand verre d’eau|Faire avaler les comprimés à sec|Une fausse route est possible. Si une détresse apparaît, alerter et appliquer les gestes d’urgence adaptés.|La priorité est la voie respiratoire.
Avant de reprendre les boissons ?|Évaluation de déglutition par une équipe formée|Se fier uniquement à la demande d’eau|Attendre une fièvre pour explorer|La déglutition doit être évaluée avant de choisir la voie, la texture et l’installation.|Une fausse route peut aussi être silencieuse.
Que faut-il aussi adapter ?|Médicaments, eau et nutrition en lien avec l’équipe|Écraser tous les comprimés sans vérification|Supprimer l’hydratation sans alternative|Prévoir des apports sûrs et vérifier les formes avec le pharmacien. Certains comprimés ne doivent pas être écrasés.|Pense aux formes à libération prolongée.

frail auto F23,F25,F00 13 calm fg|Solange, 80 ans|Elle ralentit
Toujours autonome, elle présente trois critères de Fried objectivés, perte de poids involontaire, épuisement et marche lente.
Comment la classer selon Fried ?|Fragile|Robuste parce qu’elle vit seule|Dépendante par définition|Au moins trois critères sur cinq définissent la fragilité selon Fried. L’autonomie peut être conservée.|Compte les critères présents.
Quels sont les deux autres critères ?|Faible force de préhension et faible activité physique|Âge et nombre d’enfants|Trouble visuel et hypertension|Les cinq critères couvrent poids, épuisement, marche, force et activité.|Pense aux mains et à la quantité de mouvement.
Quelle suite ?|Évaluation globale, activité adaptée et bilan nutritionnel|Repos au lit préventif|Attendre une perte d’autonomie|Le repérage sert à mettre en place des interventions personnalisées et à suivre l’évolution.|Agis avant la dépendance.

home auto F25,P15,P16 8 calm emi|Rosa, 84 ans|Retour à domicile
Après sept jours d’hospitalisation, elle a besoin d’aide pour la toilette et marche moins. Elle était autonome.
Que mesurer d’abord ?|Écart entre activités habituelles et capacités actuelles|Âge seul|Seul diagnostic d’entrée|Compare les actes de base et les activités complexes, avec la personne et ses proches.|Que pouvait-elle faire deux semaines avant l’hospitalisation ?
Quelles causes liées au séjour rechercher ?|Alitement, confusion, défaut d’apports et effets médicamenteux|Le vieillissement comme seule cause|La seule durée du trajet en ambulance|Rechercher aussi chutes et incontinence récente. Plusieurs facteurs hospitaliers sont modifiables.|Pense aux événements depuis l’admission.
Quel plan de sortie ?|Associer la patiente, organiser aides, rééducation et suivi|Retour sans évaluation du logement|Décision automatique d’institutionnalisation|Adapter le projet aux capacités, au domicile, aux souhaits et au soutien disponible.|Vérifie concrètement le prochain repas et le prochain lever.

will eth F24,F25,F18 12 sick pall2|Luc, 87 ans|Une décision difficile
En situation de fin de vie, il ne peut plus exprimer sa volonté. Une limitation de traitement est envisagée hors urgence immédiate.
Que rechercher en premier ?|Des directives anticipées applicables|La préférence du premier visiteur|Un seuil d’âge pour arrêter les soins|Les directives expriment la volonté de la personne. Elles s’imposent en principe dans les conditions légales.|Qui doit rester au centre de la décision ?
En leur absence, qui interroger en priorité sur ses souhaits ?|La personne de confiance si elle est désignée|Le voisin le plus proche par principe|La famille pour un vote majoritaire|On recherche le témoignage de la volonté du malade. À défaut, consulter la famille ou les proches.|La personne désignée témoigne de sa volonté.
Comment décider d’une limitation pouvant entraîner le décès ?|Procédure collégiale, décision médicale motivée et tracée|Décision du seul entourage|Interruption de tous les soins de confort|La procédure doit respecter la volonté du patient et le cadre légal. Poursuivre les soins de confort et l’accompagnement.|Limiter un traitement n’interrompt pas l’accompagnement.

comfort eth P24,I25 4 sad pain|Jeanne, 90 ans|Elle grimace au fauteuil
Trouble cognitif avancé. Elle ne parvient pas à décrire sa douleur et gémit à chaque mobilisation.
Comment la reconnaître ?|Observer le comportement avec une échelle adaptée|Conclure à une absence de douleur|Se fier uniquement au pouls|Si l’autoévaluation est impossible, utiliser une évaluation comportementale, par exemple ALGOPLUS pour une douleur aiguë.|Son visage et ses gestes donnent des indices.
Que faire pendant le soin ?|Interrompre le geste douloureux, repositionner et rechercher la cause|Serrer davantage la ceinture|Sédater sans examen|Rechercher douleur d’appui, mauvaise installation, lésion ou autre cause. Adapter le soulagement.|Qu’est-ce qui déclenche les grimaces ?
Après intervention ?|Répéter l’évaluation et vérifier la tolérance|Ne plus observer si elle reste silencieuse|Augmenter automatiquement le traitement|Utiliser la même échelle, tracer le résultat et réexaminer les objectifs de confort avec l’équipe.|Il faut pouvoir comparer avant et après.
`;

const extra=`
haldrop psy P24 7 agit conf|Yves, 82 ans|Haldol · vérifier un flacon
Exercice de contrôle d’une ordonnance fictive, distinct du cas de Parkinson. Dose écrite de 0,5 mg. Deux flacons différents sont dans le service.
Que vérifier avant tout calcul ?|Indication, contre-indications, concentration et dispositif|La seule couleur du flacon|La seule dose d’un autre patient|Le calcul ne valide jamais l’indication. Ici on vérifie la correspondance avec le compte-gouttes, sans administrer le produit.|Un même nom peut cacher plusieurs dispositifs.
Le flacon porte 2 mg/mL et 0,1 mg par goutte. Quelle donnée utiliser pour compter ?|0,1 mg par goutte|2 mg par goutte|Une équivalence universelle|La concentration par mL est différente de la quantité par goutte. Vérifie le tableau de cette présentation.|Regarde l’unité de la prescription et celle du dispositif.
Le dossier révèle finalement une maladie de Parkinson. Quelle décision ?|Ne pas donner et signaler la contre-indication|Donner puisque le calcul est exact|Donner la moitié|L’halopéridol est contre-indiqué dans cette maladie. Un calcul exact peut aboutir à une prescription à refuser.|Le terrain passe avant le calcul.

bottle psy I25 5 dizzy psych|Martin, 81 ans|Lexomil · le quart de comprimé
L’ordonnance habituelle indique un quart de Lexomil 6 mg. Des chutes surviennent le matin. On vérifie ce qu’il prend réellement.
Quelle substance contient cette boîte ?|Bromazépam|Alprazolam|Oxazépam|Lexomil contient du bromazépam. Xanax contient de l’alprazolam et Seresta de l’oxazépam.|Bromazépam est la substance du comprimé quadrisécable.
À combien correspond un quart ?|1,5 mg|3 mg|0,25 mg|Le chiffre 6 correspond au comprimé entier. On divise 6 par 4.|La fraction du comprimé n’est pas le nombre de mg.
Après des mois de prises, que proposer ?|Réévaluation des chutes et projet de diminution graduée|Arrêt brutal ce soir|Ajout systématique de zolpidem|Rechercher toutes les causes de chute, revoir les autres sédatifs et organiser une décroissance individualisée.|Évite à la fois le cumul et le sevrage brutal.

anti psy I25 6 dizzy globe|Suzanne, 83 ans|Laroxyl et vessie pleine
L’ordonnance mentionne 10 mg de Laroxyl en gouttes. Elle prend aussi de la doxylamine et n’arrive plus à uriner. Le bas-ventre est douloureux.
Quelle priorité ?|Vérifier en urgence une rétention et organiser le drainage si confirmé|Augmenter le somnifère|Attendre le lendemain|Certains médicaments empêchent la vessie de se contracter normalement. Un globe douloureux nécessite une prise en charge urgente.|La douleur et l’absence d’urines vont ensemble.
Après drainage, quel cumul rechercher ?|Deux produits qui ralentissent la vidange de la vessie|Deux traitements de l’hypertension|Deux diurétiques|L’amitriptyline et la doxylamine ont des effets anticholinergiques qui s’additionnent. Reconstituer la prise, sans nouvelle administration.|Regarde aussi ce qui est acheté sans ordonnance.
Que transmettre au prescripteur ?|Rétention et cumul à réévaluer, avec surveillance de la reprise des urines|Renouveler à l’identique sans signaler|Remplacer les gouttes par un autre sédatif au hasard|Tracer l’effet suspect et revoir les causes possibles. Réévaluer aussi transit et confusion.|Cherche à éviter la récidive.

withdraw psy P20 0 panic benz|Esther, 90 ans|L’ordonnance oubliée
Deux jours après l’entrée en institution, anxiété, tremblements et insomnie brutalement apparus. L’ordonnance de ville est incomplète.
Quelle démarche ?|Bilan urgent et comparaison des prises avant et après l’arrivée|Attribuer tout au changement de chambre|Ajouter d’office un hypnotique|Rechercher urgence somatique, ajout, oubli ou arrêt brutal d’un traitement. Vérifier auprès du pharmacien et des proches.|Une omission peut avoir autant d’effet qu’un ajout.
Le Xanax pris depuis deux ans a disparu de l’ordonnance. Quelle piste ?|Sevrage d’alprazolam|Un surdosage prouvé par l’absence de prise|Une démence débutée ce soir|L’arrêt brutal expose à anxiété, confusion et parfois convulsions. Il faut une évaluation médicale immédiate.|Quelle substance contient Xanax ?
Que prévoir ensuite ?|Prise en charge médicale et décroissance encadrée si indiquée|Attendre des convulsions pour intervenir|Doubler durablement les doses|La conduite dépend de la gravité et des doses réellement prises. Préparer le relais à chaque transition de soins.|La surveillance évite une nouvelle rupture.

patch psy I25 4 dizzy alz|Violette, 83 ans|Deux patchs dans le dos
Nausées, pouls lent et vertiges. Deux patchs d’Exelon sont retrouvés, celui d’hier et celui du jour.
Que suspecter ?|Un surdosage de rivastigmine|Une dose normale du fait de l’âge|Un manque de traitement|Le patch précédent doit être retiré avant le suivant. L’exposition peut s’additionner.|Compte les dispositifs sur la peau.
Que faire immédiatement ?|Retirer les patchs et demander une évaluation médicale urgente|Ajouter un troisième patch|Attendre le lendemain|Rechercher les autres dispositifs, surveiller pouls et symptômes. Demander un avis toxicologique et médical pour la suite.|Il faut interrompre l’exposition et évaluer la gravité.
Comment prévenir la récidive ?|Tracer le retrait de l’ancien patch et le site du nouveau|Cacher le patch sous le précédent|Couper un patch au hasard|Un seul patch à la fois si le traitement est repris sur décision médicale. Vérifier la peau et les transmissions.|Un changement doit comporter un retrait.

mood psy I25,F21 3 sad suic|André, 78 ans|Une phrase inquiétante
Il dit ne plus vouloir se réveiller. Il est isolé depuis un deuil récent et dort mal.
Quelle question poser clairement ?|Avez-vous des pensées suicidaires maintenant ?|Pourquoi ne faites-vous pas un effort ?|On en reparlera dans un mois ?|Demander directement permet d’évaluer la souffrance et le risque immédiat. Écouter sans juger.|Cherche le risque vital avant le choix du traitement.
Il décrit une intention imminente. Que faire ?|Rester avec lui, sécuriser et appeler les secours|Le laisser seul avec une ordonnance|Attendre le délai d’effet d’un antidépresseur|Ne pas le laisser seul. Protéger et organiser une prise en charge urgente par le 15 ou le 112 en France.|Il faut une protection immédiate.
Après prise en charge de crise ?|Coordonner suivi rapproché, entourage adapté et équipe de soins|Renouveler sans entretien|Surveiller seulement le sommeil|Réévaluer régulièrement le risque, la tolérance et l’évolution, surtout en début de traitement.|Le risque peut évoluer.
`;
const special={haldrop:'hal',bottle:'bro',anti:'ami',withdraw:'alp',patch:'riv',mood:'ser'};
const vitals={loss:[116,82,50,96,37],lung:[112,104,61,88,38.8],sepsis:[121,85,49,92,38.9],heat:[102,120,68,97,37.6],stand:[76,148,82,97,36.7],patch:[46,108,62,97,36.8],knee:[99,121,68,96,38.6],pe:[116,119,70,91,37.4],fluid:[102,146,78,93,37.1],low:[101,129,75,97,36.8],stroke:[90,166,89,96,37.1]};
const code=k=>k[0]==='F'?'evcf':'evcp';
export function session(k){
 if(external[k])return k;
 const key=Object.keys(references).find(v=>v.startsWith(code(k)+'-'+(k==='F00'?'non-date':'20'+k.slice(1))+'-'));
 if(!key)throw Error('Missing reference '+k);
 return key
}
export const annals=[raw,second,extra].flatMap(block=>block.trim().split(/\n\n+/).map(item=>{
 const [meta,brief,...rest]=item.split('\n'),[hdr,name,title]=meta.split('|'),[id,group,keys,index,mood,source]=hdr.split(' ');
 const steps=rest.map(line=>q(...line.split('|')));
 const memo=steps.map(s=>s.opts[0]);
 if(['haldrop','bottle','anti'].includes(id))steps.splice(2,0,pour(med[special[id]],{haldrop:.5,bottle:1.5,anti:10}[id],'Reconstitution seulement · aucune administration'));
 const exams=keys.split(',').map(session);
 const v=vitals[id]||[79+(+index),126+(+index),72,97,36.8];
 return {id,group,exams,patient:name.replace(', ',' · '),title,avatar:+index,mood,v,brief,source,steps,memo,drug:special[id],intro:topics[group][2],question:'En trois lignes, que retiens-tu du cas ? Précise le problème, ta décision et la surveillance.'}
}));
