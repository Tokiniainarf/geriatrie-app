/* ═══════════════════════════════════════════════════════════════
   BrainFeed 2.0 — Feed addictif type Reels pour révision gériatrie
   6 formats uniques · swipe · combo · confetti
   ═══════════════════════════════════════════════════════════════ */

const BrainFeed = (() => {
  let deck = [];
  let idx = 0;
  let streak = 0;
  let points = 0;
  let dailyDone = 0;
  let combo = 0;
  let quizCombo = 0;
  let activeSession = 'mix';
  const DAILY_GOAL = 20;
  const FEED_LENGTH = 40;
  const COMBO_BONUS_AT = 5;
  const COMBO_CONFETTI_AT = 10;
  const ACHIEVEMENTS = [
    { id: 'first_card', icon: '', title: 'Première carte', desc: '1 carte validée', check: (s) => (s.totalCards || 0) >= 1 },
    { id: 'streak_3', icon: '', title: 'En feu', desc: '3 jours de suite', check: (s) => (s.streak || 0) >= 3 },
    { id: 'streak_10', icon: '', title: 'Inferno', desc: '10 jours de suite', check: (s) => (s.streak || 0) >= 10 },
    { id: 'cards_50', icon: '', title: 'Demi-cent', desc: '50 cartes au total', check: (s) => (s.totalCards || 0) >= 50 },
    { id: 'cards_100', icon: '', title: 'Centurion', desc: '100 cartes au total', check: (s) => (s.totalCards || 0) >= 100 },
    { id: 'combo_10', icon: '', title: 'Combo x10', desc: '10 bonnes réponses d\'affilée', check: (s) => s._sessionCombo10 },
    { id: 'daily_goal', icon: '', title: 'Objectif jour', desc: '20 cartes utiles aujourd\'hui', check: (s) => (s.dailyDone || 0) >= DAILY_GOAL }
  ];
  let observer = null;
  let audioCtx = null;
  let sessionCombo10Unlocked = false;
  let renderedRange = { start: 0, end: 0 };
  const BATCH_SIZE = 5;
  let activeTimers = new Map();
  let completedCardIds = new Set();
  let feedScrollHandler = null;

  const PLAYLIST_DEFS = [
    { id: 'all', label: 'Tous', icon: '🌟', badge: '106 vidéos', desc: 'Flux complet des 106 Reels & Masterclasses' },
    { id: 'cardio', label: 'Cardio & Métabolisme', icon: '🫀', badge: 'Cardio', desc: 'Cœur rigide, HTA, AVC, dysnatrémies, kaliémie, perfusions, rein' },
    { id: 'neuro', label: 'Neuro & Cognition', icon: '🧠', badge: 'Neuro', desc: 'Confusion CAM, TNC Alzheimer/Lewy, dépression, chutes, sommeil' },
    { id: 'pharma', label: 'Pharmacologie & Iatrogénie', icon: '💊', badge: 'Pharma', desc: 'STOPP/START, anticoagulants AVK/AOD, psychotropes, morphiniques' },
    { id: 'nutrition', label: 'Nutrition & Autonomie', icon: '🍽️', badge: 'Nutrition', desc: 'Dénutrition HAS 2021, SRI, escarres, sarcopénie, grilles ADL/GIR' },
    { id: 'ethique', label: 'Éthique & Masterclasses', icon: '⚖️', badge: 'Éthique', desc: 'Soins palliatifs, loi Claeys-Leonetti, tutelle, synthèses CNEG' }
  ];

  const P_MAP = {
    cardio: [4, 13, 16, 17, 28, 29, 30, 31, 38, 40, 44, 45, 48, 53, 57, 58, 63, 72, 73, 74, 75, 76, 78, 84, 86, 90, 91, 101, 102],
    neuro: [7, 8, 9, 10, 15, 20, 21, 23, 34, 36, 42, 43, 49, 54, 61, 67, 69, 71, 96, 97, 98, 99, 103],
    pharma: [5, 6, 14, 24, 27, 32, 33, 37, 39, 41, 46, 51, 52, 55, 56, 60, 62, 64, 65, 66, 68, 70, 77, 85, 87, 88, 89, 93, 100],
    nutrition: [1, 2, 3, 11, 12, 18, 19, 35, 47, 50, 59, 80, 81, 82, 95, 104],
    ethique: [22, 25, 26, 79, 83, 92, 94, 105, 106]
  };

  let activePlaylist = 'all';
  let sheetSelectedPlaylist = 'all';

  const TYPE_RATIO = {
    // Le feed est une séance de révision, pas un mélange de citations,
    // chiffres isolés ou cartes OCR. Priorité aux décisions cliniques.
    memo_jour: 0.15,
    cas_choc: 0.22,
    quiz_flash: 0.32,
    chiffre_cle: 0,
    citation: 0,
    piege_exam: 0.16,
    visual: 0.22,
    flash: 0,
    synthesis: 0,
    case: 0,
    reco: 0.00
  };

  const CITATIONS = [
    { text: '« Chez le sujet âgé, tout symptôme atypique doit faire évoquer une infection. »', author: 'Gériatrie clinique' },
    { text: '« Une chute n\'est jamais un accident : c\'est toujours un symptôme. »', author: 'HAS' },
    { text: '« Le bon médicament, à la bonne dose, pour le bon patient, au bon moment. »', author: 'Appropriation gériatrique' },
    { text: '« La polymédication est le plus fréquent des facteurs de risque iatrogène. »', author: 'SFGG' },
    { text: '« Le delirium, urgence médicale masquée, a toujours une cause. »', author: 'CAM' },
    { text: '« Dépister la dépression, c\'est prévenir la démence. »', author: 'GDS-15' },
    { text: '« La prévention de la perte d\'autonomie passe par la préservation de l\'activité physique. »', author: 'PAQS' },
    { text: '« La nutrition est un médicament : il faut la prescrire et la réévaluer. »', author: 'MNA' }
  ];

  // Seulement des seuils cliniques actionnables. Les pourcentages épidémiologiques
  // approximatifs ont été retirés : ils vieillissent vite et n'aident pas à décider.
  const CHIFFRES_CLES = [
    { value: 3, unit: ' critères sur 5', line: 'Phénotype de Fried : au moins ... critères définissent la fragilité', source: 'Fried' },
    { value: 20, unit: ' secondes', line: 'Timed Up and Go : un temps ≥ ... signale un déficit de mobilité et un risque de chute', source: 'HAS — chutes répétées' },
    { value: 20, unit: '/28', line: 'Score de Tinetti inférieur à ... : risque élevé de chute', source: 'HAS — risque de chute' },
    { value: 5, unit: '/15', line: 'GDS-15 : un score ≥ ... justifie une évaluation clinique de la dépression', source: 'GDS-15' },
    { value: 7, unit: '/14', line: 'MNA-SF : un score ≤ ... évoque une dénutrition', source: 'MNA-SF' },
    { value: 5, unit: ' médicaments', line: 'Définition usuelle de la polymédication : au moins ... traitements quotidiens', source: 'CNEG — prescription' },
    { value: 5, unit: '% en 1 mois', line: 'Dénutrition après 70 ans : une perte de poids ≥ ... est un critère phénotypique', source: 'HAS 2021' },
    { value: 22, unit: ' kg/m²', line: 'Après 70 ans, un IMC < ... est un critère phénotypique de dénutrition à associer à un critère étiologique', source: 'HAS 2021' },
    { value: 20, unit: ' mmHg PAS', line: 'Hypotension orthostatique : baisse ≥ ... ou ≥ 10 mmHg de PAD dans les 3 minutes', source: 'HAS — HTA' },
    { value: -2.5, unit: ' T-score', line: 'Ostéoporose densitométrique : T-score ≤ ...', source: 'CNEG — ostéoporose' }
  ];

  const PIEGES_EXAM = [
    { trap: 'Dépression vs démence', explain: 'Une dépression peut imiter une démence (pseudo-démence). Utiliser GDS-15 et rechercher une réversibilité avant d\'attribuer un diagnostic de démence.' },
    { trap: 'Delirium = agitation seulement', explain: 'Le delirium peut être hypoactif (apathie, somnolence) dans 50 % des cas. Le CAM reste l\'outil de référence.' },
    { trap: 'Benzodiazépine dans le delirium', explain: 'Les BZD aggravent confusion et chutes. Privilégier la cause, l\'environnement, et les antipsychotiques de façon très brève si agitation dangereuse.' },
    { trap: 'MMS sans correction âge/éducation', explain: 'Le MMSE brut n\'est pas interprétable seul. Toujours pondérer selon l\'âge, la scolarité et le niveau socioculturel.' },
    { trap: 'Chute = accident', explain: 'Toute chute mérite un bilan multifactoriel : orthostatisme, vision, psychotropes, démarche (TUG/Tinetti), environnement.' },
    { trap: 'Douleur sous-estimée', explain: 'En cas d\'aphasie ou de trouble cognitif, utiliser l\'ECPA (échelle comportementale) plutôt que l\'EVA verbale.' },
    { trap: 'Arrêt brutal des psychotropes', explain: 'Le sevrage doit être progressif. L\'arrêt brutal peut déclencher delirium, insomnie sévère, agitation ou convulsions.' },
    { trap: 'Albumine basse = dénutrition', explain: 'L\'albuminémie est un marqueur d\'inflammation et d\'hydratation. Une hypoalbuminémie n\'est pas un diagnostic de dénutrition à elle seule.' },
    { trap: 'Polymédication = seulement ≥ 5 médicaments', explain: 'Au-delà de 5 médicaments, le risque d\'interactions et d\'effets indésirables augmente exponentiellement. Penser déprescription.' },
    { trap: 'Autonomie préservée = pas de bilan gériatrique', explain: 'Même un GIR 5-6 nécessite un dépistage de la fragilité, du risque de chute, de la dénutrition et de la dépression.' },
    { trap: 'Sédation profonde = euthanasie', explain: 'La SPCMD vise à soulager une souffrance réfractaire. Elle ne vise pas à provoquer la mort.' },
    { trap: 'AOMI = aspirine systématique', explain: 'Le bénéfice de l\'aspirine secondaire chez le très grand âge doit être pondéré par le risque hémorragique. La balance bénéfice/risque est individuelle.' }
  ];

  // Banque éditorialisée : le feed ne transforme plus des extraits de cours en QCM.
  // Chaque réponse erronée correspond au même problème clinique que la bonne réponse.
  const CURATED_QUIZZES = [
    { id:'bouchon-3', chapter:'ch2', question:'Dans le modèle 1 + 2 + 3 de Bouchon, que représente le facteur 3 ?', correct:'Un facteur précipitant aigu, souvent réversible et à rechercher en priorité.', wrong:['Le vieillissement physiologique de l’organe.', 'La maladie chronique déjà connue.', 'Le niveau d’autonomie antérieur.'], explanation:'Le raisonnement gériatrique distingue le vieillissement (1), les comorbidités (2) et le stress aigu décompensant (3). Identifier et corriger ce dernier est souvent le levier immédiat.' },
    { id:'cam', chapter:'ch11', question:'Quel outil validé peut dépister un delirium au lit du patient ?', correct:'La CAM : début aigu et fluctuant, trouble attentionnel, avec pensée désorganisée ou vigilance altérée.', wrong:['Le MMS seul, interprété sans données antérieures.', 'La GDS-15, centrée sur les symptômes dépressifs.', 'Le Tinetti, qui évalue l’équilibre et la marche.'], explanation:'La CAM aide à identifier le syndrome confusionnel aigu. Le diagnostic reste clinique et impose de rechercher rapidement un ou plusieurs facteurs déclenchants.' },
    { id:'delirium-bzd', chapter:'ch11', question:'Quelle attitude adopter devant un delirium avec agitation sans sevrage alcoolique ?', correct:'Chercher et traiter la cause ; éviter les benzodiazépines qui aggravent confusion et risque de chute.', wrong:['Prescrire une benzodiazépine systématiquement pour obtenir le sommeil.', 'Augmenter les anticholinergiques pour diminuer l’agitation.', 'Conclure à une démence irréversible sans bilan étiologique.'], explanation:'Le delirium est une urgence diagnostique. Les benzodiazépines sont surtout indiquées dans le sevrage alcoolique ou des indications très ciblées.' },
    { id:'hypoactive', chapter:'ch11', question:'Pourquoi un delirium hypoactif doit-il être activement recherché ?', correct:'Il est peu bruyant mais associé à un risque de retard diagnostique et à un mauvais pronostic.', wrong:['Il correspond toujours à une dépression chronique.', 'Il ne nécessite aucune recherche de cause aiguë.', 'Il confirme une maladie d’Alzheimer à début brutal.'], explanation:'Somnolence, retrait ou apathie peuvent révéler un delirium hypoactif. Il faut rechercher infection, douleur, fécalome, globe, iatrogénie ou trouble métabolique.' },
    { id:'orthostatic', chapter:'ch12', question:'Quel examen simple fait partie du bilan initial après une chute ?', correct:'La mesure de la pression artérielle couchée puis debout, à la recherche d’une hypotension orthostatique.', wrong:['Une épreuve d’effort maximale chez tout patient.', 'Une contention systématique avant toute évaluation.', 'Un scanner cérébral systématique en l’absence de signe d’alerte.'], explanation:'Une chute est un symptôme. L’orthostatisme, les médicaments, la vision, la marche et l’environnement doivent être évalués.' },
    { id:'tug', chapter:'ch12', question:'Quel résultat du Timed Up and Go (TUG) alerte sur un risque de chute ?', correct:'Un temps de 20 secondes ou plus.', wrong:['Un temps inférieur à 10 secondes.', 'Un temps de 5 secondes exactement.', 'Le TUG ne renseigne jamais sur la mobilité.'], explanation:'Le TUG explore le lever, la marche sur 3 mètres, le demi-tour et le retour assis. Le repère HAS est ≥ 20 secondes ; il conduit à une évaluation multifactorielle, pas à une conclusion isolée.' },
    { id:'tinetti', chapter:'ch12', question:'Quel score de Tinetti évoque un risque élevé de chute ?', correct:'Un score inférieur à 20 sur 28.', wrong:['Un score supérieur à 26 sur 28.', 'Un score de 28 sur 28.', 'Le Tinetti ne comporte aucun seuil de risque.'], explanation:'Le Tinetti évalue équilibre et marche. Un score < 20/28 signale un risque élevé et doit conduire à rechercher des facteurs corrigibles.' },
    { id:'fried', chapter:'ch1', question:'À partir de combien de critères de Fried parle-t-on de fragilité ?', correct:'Au moins 3 critères sur 5.', wrong:['1 critère sur 5.', '2 critères sur 5.', '5 critères sont nécessaires pour toute pré-fragilité.'], explanation:'Les critères sont perte de poids involontaire, fatigue, faible activité, lenteur de marche et faiblesse musculaire. Un ou deux critères définissent la pré-fragilité.' },
    { id:'mna', chapter:'ch14', question:'Comment interpréter un MNA-SF à 7/14 ?', correct:'Il évoque une dénutrition et impose une évaluation et une prise en charge nutritionnelle.', wrong:['Il correspond à un statut nutritionnel normal.', 'Il élimine une sarcopénie.', 'Il indique seulement un surpoids.'], explanation:'Pour le MNA-SF : 12–14 = statut normal, 8–11 = risque de dénutrition et ≤ 7 = dénutrition.' },
    { id:'adl-iadl', chapter:'ch3', question:'Quel couple d’échelles permet de distinguer autonomie de base et autonomie instrumentale ?', correct:'ADL de Katz pour les activités de base et IADL de Lawton pour les activités instrumentales.', wrong:['MMS pour l’autonomie de base et CAM pour l’autonomie instrumentale.', 'GDS-15 pour l’autonomie de base et MNA pour l’autonomie instrumentale.', 'Tinetti pour l’autonomie de base et TUG pour l’autonomie instrumentale.'], explanation:'Le MMS explore la cognition, pas l’autonomie. Les ADL et IADL objectivent le retentissement fonctionnel au quotidien.' },
    { id:'ecpa', chapter:'ch8', question:'Quelle échelle comportementale peut évaluer la douleur chez une personne âgée non communicante ?', correct:'L’ECPA, fondée sur l’observation avant et pendant les soins.', wrong:['L’EVA verbale uniquement.', 'Le MMS, qui mesure la mémoire.', 'La GDS-15, qui dépiste la dépression.'], explanation:'Toujours rechercher d’abord une auto-évaluation si elle reste possible. Sinon, une échelle comportementale adaptée comme l’ECPA aide à objectiver la douleur et à réévaluer l’effet du traitement.' },
    { id:'braden', chapter:'ch13', question:'Comment évolue le risque d’escarre sur l’échelle de Braden ?', correct:'Il augmente lorsque le score diminue.', wrong:['Il augmente lorsque le score augmente.', 'Il est indépendant de la mobilité et de la nutrition.', 'Il ne concerne que les patients en réanimation.'], explanation:'Braden prend notamment en compte mobilité, activité, humidité, nutrition, friction et cisaillement. Un score bas impose des mesures préventives.' },
    { id:'osteoporosis', chapter:'ch6', question:'Quel T-score définit l’ostéoporose densitométrique ?', correct:'Un T-score inférieur ou égal à −2,5.', wrong:['Un T-score supérieur à +2,5.', 'Un T-score compris entre 0 et +1.', 'Un T-score supérieur ou égal à −1.'], explanation:'L’ostéopénie correspond à un T-score entre −1 et −2,5. Le contexte fracturaire et les facteurs de risque orientent la prise en charge.' },
    { id:'diappers', chapter:'ch15', question:'Devant une incontinence urinaire récente, quelle première démarche est justifiée ?', correct:'Rechercher une cause transitoire et réversible, notamment selon le mémo DIAPPERS.', wrong:['Poser d’emblée une sonde à demeure au long cours.', 'Considérer l’incontinence comme normale avec l’âge.', 'Prescrire un anticholinergique sans évaluation clinique.'], explanation:'Une incontinence aiguë peut être liée à une infection, un médicament, une constipation, une rétention, une confusion ou un handicap. La cause doit être recherchée avant l’étiquetage chronique.' },
    { id:'renal-prescription', chapter:'ch16', question:'Quel réflexe de prescription est indispensable chez une personne âgée ?', correct:'Adapter la dose des médicaments à la fonction rénale et réévaluer régulièrement le rapport bénéfice-risque.', wrong:['Conserver les doses adultes sans tenir compte de la fonction rénale.', 'Multiplier les traitements pour chaque symptôme isolé.', 'Arrêter brutalement tous les psychotropes.'], explanation:'La réserve rénale et la polymédication exposent à l’iatrogénie. Toute prescription doit être revue, hiérarchisée et surveillée.' },
    { id:'gds', chapter:'ch10', question:'Quel score GDS-15 doit faire évoquer une dépression ?', correct:'Un score d’au moins 5 sur 15.', wrong:['Un score de 0 sur 15.', 'Un score de 1 sur 15 sans symptôme associé.', 'La GDS-15 ne sert pas au dépistage.'], explanation:'La GDS-15 dépiste les symptômes dépressifs. L’interprétation clinique doit tenir compte du contexte, du deuil, des comorbidités et du risque suicidaire.' },
    { id:'palliative', chapter:'ch17', question:'Quel est l’objectif de la sédation en situation palliative ?', correct:'Soulager une souffrance réfractaire, sans intention de provoquer la mort.', wrong:['Provoquer le décès lorsque la demande familiale est forte.', 'Remplacer toute évaluation de la douleur et de l’anxiété.', 'Éviter systématiquement la discussion collégiale.'], explanation:'La décision suit le cadre légal et clinique : symptôme réfractaire, proportionnalité, information, traçabilité et décision collégiale selon la situation.' },
    { id:'lewy', chapter:'ch9', question:'Pourquoi faut-il être prudent avec les neuroleptiques dans une démence à corps de Lewy ?', correct:'Une hypersensibilité peut entraîner une aggravation neurologique et des effets indésirables sévères.', wrong:['Ils améliorent toujours la cognition à long terme.', 'Ils sont obligatoires dès le diagnostic.', 'Ils n’ont aucun effet sur la marche ou la vigilance.'], explanation:'Les hallucinations visuelles et les fluctuations cognitives évoquent une démence à corps de Lewy. Toute prescription psychotrope doit être très prudente.' },
    { id:'bedrest', chapter:'ch13', question:'Quelle mesure prévient le mieux le syndrome d’immobilisation ?', correct:'La mobilisation et la réadaptation précoces, dès que l’état clinique le permet.', wrong:['Le repos strict prolongé pour éviter toute chute.', 'La contention au lit comme mesure de première intention.', 'La suppression de toute aide technique.'], explanation:'L’alitement favorise perte musculaire, escarres, thrombose, confusion et perte d’autonomie. La prévention repose sur mobilisation, soins de peau, nutrition et évaluation quotidienne.' },
    { id:'presbyacousie', chapter:'ch5', question:'Quelle proposition décrit le mieux la presbyacousie ?', correct:'Une baisse progressive, bilatérale et symétrique de l’audition, avec indication d’appareillage auditif si retentissement.', wrong:['Une surdité unilatérale brutale à traiter comme une urgence vasculaire.', 'Une douleur aiguë d’oreille avec fièvre.', 'Une perte auditive forcément due à un bouchon de cérumen.'], explanation:'La presbyacousie est fréquente et favorise isolement, troubles de communication et déclin fonctionnel. Un dépistage et un appareillage précoce sont utiles.' },
    { id:'pseudodementia', chapter:'ch10', question:'Pourquoi une dépression peut-elle imiter un trouble neurocognitif ?', correct:'Elle peut donner une plainte cognitive et un ralentissement réversibles après prise en charge adaptée.', wrong:['Elle entraîne toujours un delirium aigu.', 'Elle exclut toute évaluation cognitive.', 'Elle rend la GDS-15 inutile.'], explanation:'Face à une plainte cognitive, rechercher une dépression et d’autres causes réversibles avant de conclure à une maladie neurodégénérative.' },
    { id:'polypharmacy', chapter:'ch16', question:'À partir de quel nombre de médicaments parle-t-on habituellement de polymédication ?', correct:'Cinq médicaments ou plus pris quotidiennement.', wrong:['Deux médicaments ou plus.', 'Uniquement dix médicaments ou plus.', 'La polymédication ne dépend jamais du nombre de traitements.'], explanation:'Au-delà de cinq médicaments, le risque d’interactions et d’effets indésirables augmente. La pertinence de chaque traitement doit être réévaluée.' },
    { id:'delirium-cause', chapter:'ch11', question:'Que faut-il rechercher sans délai devant un delirium récent ?', correct:'Un ou plusieurs facteurs déclenchants : infection, douleur, globe, fécalome, iatrogénie ou trouble métabolique.', wrong:['Seulement l’âge chronologique du patient.', 'Uniquement les antécédents de démence.', 'Une décision d’institutionnalisation immédiate.'], explanation:'Le delirium est une urgence clinique souvent multifactorielle. L’objectif est d’identifier et de corriger rapidement les facteurs déclenchants.' },
    { id:'gir', chapter:'ch3', question:'Que mesure principalement le GIR ?', correct:'Le niveau de dépendance pour les actes de la vie quotidienne afin d’orienter notamment l’APA.', wrong:['La sévérité d’une dépression.', 'Le risque de dénutrition.', 'Le risque hémorragique sous anticoagulant.'], explanation:'La grille AGGIR classe la perte d’autonomie de GIR 1 à GIR 6. Elle ne remplace pas l’évaluation clinique globale.' }
  ];

  // Cartes volontairement courtes, vérifiées et orientées vers une décision.
  // Elles remplacent les extraits OCR et les pièges catégoriques dans Pulse.
  const DAILY_MEMOS = [
    { id:'bouchon', chapter:'ch2', question:'Devant une décompensation gériatrique, quel raisonnement résume le modèle 1 + 2 + 3 ?', mnemonic:'1 + 2 + 3', detail:'1 : vieillissement et baisse de réserve. 2 : maladies chroniques. 3 : facteur aigu précipitant. Le facteur 3 est souvent le premier levier à identifier et corriger.' },
    { id:'diappers', chapter:'ch15', question:'Quel mémo aide à rechercher une cause réversible d’incontinence récente ?', mnemonic:'DIAPPERS', detail:'Delirium, Infection, Atrophie, Pharmaceutiques, Psychologiques, Excès de diurèse, Restriction de mobilité, Selles impactées. Le mémo guide l’interrogatoire ; il ne remplace pas l’examen clinique.' },
    { id:'chute', chapter:'ch12', question:'Quels quatre axes garder en tête après une chute ?', mnemonic:'CAUSES + CONSÉQUENCES', detail:'Rechercher circonstance et gravité, hypotension orthostatique et médicaments, marche/vision/cognition, puis environnement. Une chute est un symptôme à expliquer.' },
    { id:'eggs', chapter:'ch3', question:'Quelles dimensions doit couvrir une évaluation gériatrique globale ?', mnemonic:'MÉDICAL · FONCTIONNEL · COGNITIF · SOCIAL', detail:'Elle articule maladies et médicaments, autonomie, cognition/humeur, nutrition/mobilité et contexte social. Le résultat doit déboucher sur un plan de soins individualisé.' },
    { id:'delirium', chapter:'ch11', question:'Quel réflexe adopter devant une confusion aiguë ?', mnemonic:'RECONNAÎTRE → CHERCHER → CORRIGER', detail:'Confirmer le caractère aigu et fluctuant avec atteinte attentionnelle, rechercher une cause réversible et traiter le facteur précipitant sans banaliser une forme hypoactive.' }
  ];

  const CURATED_PIEGES = [
    { id:'chute-symptome', chapter:'ch12', trap:'« C’est seulement une chute accidentelle. »', explain:'Une chute est un symptôme. Rechercher les circonstances, une gravité immédiate, l’orthostatisme, la iatrogénie, la marche, la vision et l’environnement.' },
    { id:'delirium-hypoactif', chapter:'ch11', trap:'« Un delirium est forcément agité. »', explain:'Non. Le delirium peut être hypoactif : retrait, calme inhabituel, somnolence, réponses lentes ou baisse de mobilité. Rechercher un début aigu et fluctuant avec inattention ou vigilance modifiée, puis une cause déclenchante ; c’est une urgence étiologique même sans agitation.' },
    { id:'mms-isole', chapter:'ch9', trap:'« Un MMSE isolé suffit à diagnostiquer un trouble neurocognitif majeur. »', explain:'Non. Le score s’interprète avec l’histoire et l’évolution, le niveau antérieur, le retentissement sur l’autonomie, l’examen clinique et la recherche de causes réversibles. Il ne pose jamais le diagnostic à lui seul.' },
    { id:'albumine', chapter:'ch14', trap:'« Une albumine basse suffit à diagnostiquer une dénutrition. »', explain:'Non. Selon la HAS 2021, l’albuminémie n’est pas un critère diagnostique : elle évalue la sévérité une fois la dénutrition diagnostiquée. Le diagnostic associe au moins un critère phénotypique et un critère étiologique.' },
    { id:'douleur', chapter:'ch8', trap:'« Sans plainte verbale, il n’y a pas de douleur. »', explain:'Chez une personne non communicante, observer le comportement avec une échelle adaptée comme l’ECPA et réévaluer après une intervention antalgique.' },
    { id:'prescription', chapter:'ch16', trap:'« Une ordonnance ancienne reste adaptée si elle est tolérée. »', explain:'Toute prescription doit être régulièrement réévaluée : indication, bénéfice attendu, risque iatrogène, fonction rénale, interactions et possibilité de simplification.' },
    { id:'contention', chapter:'ch13', trap:'« La contention est une façon simple de prévenir les chutes. »', explain:'Non. Elle peut aggraver agitation, blessures, perte de mobilité et dépendance. Elle reste exceptionnelle, limitée dans le temps, prescrite et surveillée après recherche des causes et mise en place d’alternatives individualisées.' },
    { id:'depression', chapter:'ch10', trap:'« Tout trouble cognitif nouveau est forcément neurodégénératif. »', explain:'Non. La temporalité oriente : un début aigu et fluctuant fait rechercher un delirium. Dépression, médicaments, déficits sensoriels et causes métaboliques doivent aussi être évalués avant de conclure.' }
  ];

  const EDUCATIONAL_DIAGRAMS = [
    { id:'delirium', chapter:'ch11', title:'Delirium : causes à rechercher', question:'Devant une confusion aiguë, quelles causes réversibles veux-tu vérifier sans tarder ?', answer:'Confirmer le caractère aigu et fluctuant, puis rechercher notamment infection, douleur, globe/rétention, fécalome, iatrogénie et désordre métabolique. Prioriser selon les constantes et l’examen clinique.', kind:'delirium' },
    { id:'fall', chapter:'ch12', title:'Chute : modèle multifactoriel', question:'Après une chute, quels grands domaines doivent être explorés ?', answer:'Articuler facteurs intrinsèques, médicaments, situation aiguë et environnement. Évaluer aussi les conséquences traumatiques, fonctionnelles et la peur de rechuter.', kind:'fall' },
    { id:'nutrition', chapter:'ch14', title:'Dénutrition et sarcopénie', question:'Comment se met en place le cercle dénutrition–sarcopénie ?', answer:'Baisse des apports, inflammation et maladie aiguë favorisent perte musculaire, faiblesse, baisse de mobilité et dépendance ; chacune peut à son tour aggraver les apports. Le dépistage précoce permet d’interrompre le cercle.', kind:'nutrition' }
  ];

  // Repères éditoriaux explicites. Aucun mot n'est désormais déclaré « requis »
  // simplement parce qu'il apparaît dans le texte de la réponse.
  const CURATED_KEYWORDS = {
    'mj-bouchon': ['baisse de réserve', 'maladies chroniques', 'facteur aigu précipitant'],
    'mj-diappers': ['DIAPPERS', 'cause réversible', 'examen clinique'],
    'mj-chute': ['gravité immédiate', 'hypotension orthostatique', 'iatrogénie', 'marche et environnement'],
    'mj-eggs': ['médical et traitements', 'autonomie', 'cognition et humeur', 'nutrition et mobilité', 'contexte social'],
    'mj-delirium': ['début aigu et fluctuant', 'inattention', 'facteur déclenchant', 'forme hypoactive'],
    'px-chute-symptome': ['gravité immédiate', 'hypotension orthostatique', 'iatrogénie', 'bilan multifactoriel'],
    'px-delirium-hypoactif': ['delirium hypoactif', 'début aigu et fluctuant', 'inattention', 'cause déclenchante'],
    'px-mms-isole': ['histoire et évolution', 'retentissement sur l’autonomie', 'causes réversibles', 'évaluation globale'],
    'px-albumine': ['pas un critère diagnostique', 'critère de sévérité', 'critère phénotypique + étiologique'],
    'px-douleur': ['auto-évaluation si possible', 'échelle comportementale', 'réévaluation antalgique'],
    'px-prescription': ['indication', 'fonction rénale', 'interactions', 'déprescription'],
    'px-contention': ['mesure exceptionnelle', 'alternatives', 'durée limitée', 'surveillance'],
    'px-depression': ['temporalité', 'delirium si aigu et fluctuant', 'causes réversibles', 'évaluation cognitive'],
    'qf-curated-bouchon-3': ['facteur aigu précipitant', 'réversible', 'prioritaire'],
    'qf-curated-cam': ['CAM', 'début aigu et fluctuant', 'inattention', 'pensée désorganisée ou vigilance'],
    'qf-curated-delirium-bzd': ['recherche étiologique', 'mesures non médicamenteuses', 'éviter les benzodiazépines'],
    'qf-curated-hypoactive': ['retrait ou somnolence', 'réponses lentes', 'cause aiguë', 'mauvais pronostic'],
    'qf-curated-orthostatic': ['pression couchée puis debout', 'hypotension orthostatique', 'bilan de chute'],
    'qf-curated-tug': ['3 mètres', '≥ 20 secondes', 'évaluation multifactorielle'],
    'qf-curated-tinetti': ['équilibre et marche', '< 20/28', 'facteurs corrigibles'],
    'qf-curated-fried': ['3 critères sur 5', 'pré-fragilité si 1 ou 2', 'phénotype de Fried'],
    'qf-curated-mna': ['MNA-SF', '≤ 7/14', 'évaluation nutritionnelle'],
    'qf-curated-adl-iadl': ['ADL de Katz', 'IADL de Lawton', 'retentissement fonctionnel'],
    'qf-curated-ecpa': ['auto-évaluation si possible', 'ECPA', 'observation comportementale', 'réévaluation'],
    'qf-curated-braden': ['score bas = risque élevé', 'mobilité', 'humidité', 'nutrition'],
    'qf-curated-osteoporosis': ['T-score ≤ −2,5', 'ostéopénie entre −1 et −2,5', 'contexte fracturaire'],
    'qf-curated-diappers': ['cause transitoire', 'DIAPPERS', 'avant traitement symptomatique'],
    'qf-curated-renal-prescription': ['fonction rénale', 'dose adaptée', 'bénéfice-risque', 'réévaluation'],
    'qf-curated-gds': ['GDS-15 ≥ 5', 'dépistage', 'évaluation clinique', 'risque suicidaire'],
    'qf-curated-palliative': ['souffrance réfractaire', 'proportionnalité', 'traçabilité', 'collégialité'],
    'qf-curated-lewy': ['hypersensibilité aux neuroleptiques', 'fluctuations', 'hallucinations visuelles', 'prudence'],
    'qf-curated-bedrest': ['mobilisation précoce', 'réadaptation', 'prévenir les complications'],
    'qf-curated-presbyacousie': ['bilatérale et progressive', 'retentissement', 'appareillage auditif'],
    'qf-curated-pseudodementia': ['dépression', 'plainte cognitive', 'causes réversibles', 'réévaluation'],
    'qf-curated-polypharmacy': ['définition usuelle ≥ 5', 'pertinence de chaque traitement', 'iatrogénie'],
    'qf-curated-delirium-cause': ['urgence clinique', 'facteurs déclenchants', 'souvent multifactoriel', 'corriger la cause'],
    'qf-curated-gir': ['AGGIR', 'GIR 1 à 6', 'perte d’autonomie', 'APA']
  };

  function loadSRS() {
    try { return JSON.parse(localStorage.getItem('bf_srs')) || {}; } catch { return {}; }
  }
  function saveSRS(srs) { localStorage.setItem('bf_srs', JSON.stringify(srs)); }
  function loadStats() {
    try {
      return JSON.parse(localStorage.getItem('bf_stats')) || { streak: 0, points: 0, lastDay: '', dailyDone: 0, totalCards: 0 };
    } catch {
      if (typeof window !== 'undefined') {
    const unlockAudio = () => {
      document.querySelectorAll('video').forEach(v => {
        if (isSoundEnabled) {
          v.muted = false;
          v.volume = 1.0;
        }
      });
      ['click', 'touchstart', 'pointerdown'].forEach(ev => window.removeEventListener(ev, unlockAudio));
    };
    ['click', 'touchstart', 'pointerdown'].forEach(ev => window.addEventListener(ev, unlockAudio, { passive: true }));
  }

  return { streak: 0, points: 0, lastDay: '', dailyDone: 0, totalCards: 0 };
    }
  }
  function saveStats(s) { localStorage.setItem('bf_stats', JSON.stringify(s)); }
  function loadAchievements() {
    try { return JSON.parse(localStorage.getItem('bf_achievements')) || []; } catch { return []; }
  }
  function saveAchievements(ids) { localStorage.setItem('bf_achievements', JSON.stringify(ids)); }

  function playSound(kind) {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      const t = audioCtx.currentTime;
      if (kind === 'ding') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, t);
        osc.frequency.exponentialRampToValueAtTime(1320, t + 0.08);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        osc.start(t);
        osc.stop(t + 0.25);
      } else if (kind === 'buzz') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(180, t);
        osc.frequency.exponentialRampToValueAtTime(90, t + 0.15);
        gain.gain.setValueAtTime(0.06, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        osc.start(t);
        osc.stop(t + 0.2);
      }
    } catch (_) { /* placeholder — no audio hardware */ }
  }
  function loadFavs() {
    try { return JSON.parse(localStorage.getItem('bf_favs')) || []; } catch { return []; }
  }
  function saveFavs(f) { localStorage.setItem('bf_favs', JSON.stringify(f)); }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickN(pool, n) {
    return shuffle(pool).slice(0, Math.min(n, pool.length));
  }

  function hashDay(seed) {
    const d = new Date().toDateString();
    let h = 0;
    const s = d + seed;
    for (let i = 0; i < s.length; i++) h = ((h << 5) - h) + s.charCodeAt(i) | 0;
    return Math.abs(h);
  }

  function motionOK() {
    return !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function haptic(pattern = 8) {
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (_) {}
  }

  function dayPick(pool, n, salt = '') {
    return [...pool]
      .sort((a, b) => hashDay(`${salt}|${a.id || a.question || ''}`) - hashDay(`${salt}|${b.id || b.question || ''}`))
      .slice(0, Math.min(n, pool.length));
  }

  function hasUnsafeGlycemiaMismatch(value) {
    const text = String(value || '').replace(/,/g, '.');
    if (!/hypoglyc|sucre oral|glucose 30\s*%|\bG30\b/i.test(text)) return false;
    return [...text.matchAll(/(\d+(?:\.\d+)?)\s*g\s*\/\s*l/gi)]
      .some(match => Number(match[1]) > 0.70);
  }

  function getAllFlash() {
    if (typeof collectAllFlashcards === 'function') {
      return collectAllFlashcards().filter(c => c && (c.question || c.q));
    }
    const all = [];
    const push = (arr) => { if (Array.isArray(arr) && arr.length) all.push(...arr); };
    push(typeof FLASHCARDS !== 'undefined' ? FLASHCARDS : null);
    push(typeof FLASHCARDS_A !== 'undefined' ? FLASHCARDS_A : null);
    push(typeof FLASHCARDS_B !== 'undefined' ? FLASHCARDS_B : null);
    push(typeof FLASHCARDS_C !== 'undefined' ? FLASHCARDS_C : null);
    push(typeof FLASHCARDS_MEMOS !== 'undefined' ? FLASHCARDS_MEMOS : null);
    push(typeof FLASHCARDS_EXPANDED !== 'undefined' ? FLASHCARDS_EXPANDED : null);
    // Legacy OCR-derived chapter excerpts are intentionally excluded: they are
    // traceable in the bundle but are not editorial flashcards.
    push(typeof MEGA_FLASHCARDS !== 'undefined' ? MEGA_FLASHCARDS : null);
    push(typeof EVC_FLASHCARDS !== 'undefined' ? EVC_FLASHCARDS : null);
    push(typeof MEGA_FLASHCARDS_2 !== 'undefined' ? MEGA_FLASHCARDS_2 : null);
    push(typeof MEGA_FLASHCARDS_3 !== 'undefined' ? MEGA_FLASHCARDS_3 : null);
    push(typeof MEGA_FLASHCARDS_4 !== 'undefined' ? MEGA_FLASHCARDS_4 : null);
    push(typeof MEGA_FLASHCARDS_5 !== 'undefined' ? MEGA_FLASHCARDS_5 : null);
    push(typeof MEGA_FLASHCARDS_6 !== 'undefined' ? MEGA_FLASHCARDS_6 : null);
    push(typeof MEGA_FLASHCARDS_7 !== 'undefined' ? MEGA_FLASHCARDS_7 : null);
    push(typeof MEGA_FLASHCARDS_8 !== 'undefined' ? MEGA_FLASHCARDS_8 : null);
    push(typeof MEGA_FLASHCARDS_9 !== 'undefined' ? MEGA_FLASHCARDS_9 : null);
    push(typeof MEGA_FLASHCARDS_10 !== 'undefined' ? MEGA_FLASHCARDS_10 : null);
    return all;
  }

  function isQuizReadyFlash(fc) {
    if (!fc) return false;
    const q = String(fc.question || fc.q || '').replace(/\s+/g, ' ').trim();
    const a = String(fc.answer || fc.a || '').replace(/\s+/g, ' ').trim();
    if (q.length < 18 || q.length > 130) return false;
    if (a.length < 20 || a.length > 220) return false;
    // Junk from revision-aids / OCR
    if (/points?\s*cl[eé]s?\s*:/i.test(q)) return false;
    if (/^points?\s*cl[eé]s?/i.test(q)) return false;
    if (/undefined|null|\[object/i.test(q + a)) return false;
    if (/rev-ch\d+_s\d+/i.test(String(fc.id || ''))) return false;
    // Une carte OCR ou une section de cours n’est jamais une bonne question.
    if (/\b(situations? de départ|rang rubrique|encadré|tableau|fig\.)\b/i.test(q + ' ' + a)) return false;
    if (/[•●]/.test(a) || /\.{3,}|\b(stnioP|vieillissemnt|viellissement)\b/i.test(q + ' ' + a)) return false;
    if (!/[?？]$/.test(q) && !/^(qu['’]|quel|quelle|quels|quelles|citer|donner|définir|seuil|critère|score|quand|comment|pourquoi|dans quelle)/i.test(q)) return false;
    return true;
  }

  function isCaseChocReady(vignette, diagnosis) {
    const stem = String(vignette || '').replace(/\s+/g, ' ').trim();
    const correction = String(diagnosis || '').replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/\s+/g, ' ').trim();
    // Une carte reste concise, mais aucune donnée n'est coupée pour rentrer.
    if (stem.length < 70 || stem.length > 650 || correction.length < 35 || correction.length > 620) return false;
    if (/…|\.\.\./.test(stem + ' ' + correction)) return false;
    if (!/\b\d{2,3}\s*ans\b/i.test(stem)) return false;
    if (/interrogatoire complété|examen clinique complet|constantes répétées|réunion de staff|dossier mentionne|station EVC|candidat dispose de|référentiels français|questions du jury/i.test(stem + ' ' + correction)) return false;
    return true;
  }

  function normaliseCaseText(value) {
    return String(value || '')
      .replace(/<br\s*\/?\s*>/gi, '\n')
      .replace(/<\/p\s*>/gi, '\n')
      .replace(/<\/?[a-z][^>]*>/gi, ' ')
      .replace(/[●➔]/g, '•')
      .replace(/[ \t]+/g, ' ')
      .replace(/\s*\n\s*/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function completeCaseText(value, max) {
    const text = normaliseCaseText(value);
    // Une carte incomplète est exclue, jamais terminée artificiellement par « … ».
    if (!text || text.length > max || /…|\.\.\./.test(text)) return '';
    return text;
  }

  function buildQuizOptions(correctAnswer, allFlash, fc) {
    const cleanAnswer = (ans) => {
      let a = (ans || '').trim();
      a = a.replace(/^[•\-–*]\s*/, '');
      a = a.replace(/^\d{1,2}(?:\.\s+|\s*[)-]\s*)/, '');
      // Take first 1–2 sentences max, cut at sensible boundary
      const parts = a.split(/(?<=[.!?])\s+/).filter(Boolean);
      a = parts.slice(0, 2).join(' ').trim() || a;
      if (a.length > 110) {
        const idx = a.lastIndexOf(' ', 105);
        a = (idx > 20 ? a.substring(0, idx) : a.substring(0, 105)).replace(/[,:;]\s*$/, '') + '…';
      }
      return a;
    };

    const correctClean = cleanAnswer(correctAnswer);
    if (!correctClean || correctClean.length < 8) {
      return shuffle([
        { text: correctClean || 'Réponse correcte', correct: true },
        { text: 'Aucune de ces propositions', correct: false },
        { text: 'Réponse non applicable', correct: false },
        { text: 'À revoir dans le cours', correct: false }
      ]);
    }

    // 1. Percentage
    const pctMatch = correctClean.match(/^(\d+(?:,\d+)?)\s*%/);
    if (pctMatch) {
      const val = parseFloat(pctMatch[1].replace(',', '.'));
      const offsets = [-15, 15, 30, -10, 10, 20];
      const uniqVals = new Set();
      while (uniqVals.size < 3 && offsets.length > 0) {
        const offset = offsets.shift();
        const n = Math.round(val + offset);
        if (n > 0 && n <= 100 && n !== Math.round(val)) uniqVals.add(n);
      }
      const options = [correctClean];
      uniqVals.forEach(v => options.push(`${v} %`));
      while (options.length < 4) {
        options.push(`${Math.round(val * 1.5)} %`);
      }
      return shuffle(options.map((t, i) => ({ text: t, correct: i === 0 })));
    }

    // 2. Score (e.g. 24/30)
    const scoreMatch = correctClean.match(/^(\d+)\s*\/\s*(\d+)$/);
    if (scoreMatch) {
      const num = parseInt(scoreMatch[1]);
      const den = parseInt(scoreMatch[2]);
      const uniqNums = new Set();
      const offsets = [-4, 4, -8, 8, -2, 2];
      while (uniqNums.size < 3 && offsets.length > 0) {
        const offset = offsets.shift();
        const n = num + offset;
        if (n >= 0 && n <= den && n !== num) uniqNums.add(n);
      }
      const options = [correctClean];
      uniqNums.forEach(v => options.push(`${v}/${den}`));
      while (options.length < 4) {
        options.push(`${Math.max(0, num - 5)}/${den}`);
      }
      return shuffle(options.map((t, i) => ({ text: t, correct: i === 0 })));
    }

    // 3. Duration/Count (e.g. 5 ans, 3 mois)
    const durMatch = correctClean.match(/^(\d+)\s*(ans|mois|jours|heures|semaines|critères|médicaments|molécules)$/i);
    if (durMatch) {
      const val = parseInt(durMatch[1]);
      const unit = durMatch[2];
      const offsets = [-2, 2, -4, 4, 3, -1];
      const uniqVals = new Set();
      while (uniqVals.size < 3 && offsets.length > 0) {
        const offset = offsets.shift();
        const n = val + offset;
        if (n > 0 && n !== val) uniqVals.add(n);
      }
      const options = [correctClean];
      uniqVals.forEach(v => options.push(`${v} ${unit}`));
      while (options.length < 4) {
        options.push(`${val + 5} ${unit}`);
      }
      return shuffle(options.map((t, i) => ({ text: t, correct: i === 0 })));
    }

    // 4. GIR
    if (/^GIR\s+\d$/i.test(correctClean)) {
      const girNum = parseInt(correctClean.match(/\d/)[0]);
      const options = [correctClean];
      const uniqGirs = new Set([1, 2, 3, 4, 5, 6].filter(n => n !== girNum));
      const wrongGirs = [...uniqGirs].slice(0, 3);
      wrongGirs.forEach(n => options.push(`GIR ${n}`));
      return shuffle(options.map((t, i) => ({ text: t, correct: i === 0 })));
    }

    const qLower = (fc.question || '').toLowerCase();
    const aLower = correctClean.toLowerCase();
    const ctx = qLower + ' ' + aLower;

    const isTreatment = /traitement|1ere intention|thérapeutique|prendre en charge|guérir|soigner|analgésie|médicament|prescrire|déprescri/.test(ctx);
    const isDefinition = /définition|qu'est-ce que|c'est quoi|signifie|correspond|désigne/.test(ctx);
    const isScore = /score|échelle|test|évaluation|seuil|interpréter|interprétation/.test(ctx);
    const isSymptom = /signe|symptôme|clinique|manifestation|douleur|marche/.test(ctx);
    const isExam = /bilan|exam|biologie|imagerie|radiographie|scanner|irm/.test(ctx);

    // Get distractors only from the same clinical topic. A random answer from
    // another chapter makes a question trivial rather than formative.
    let candidates = allFlash.filter(f => f.id !== fc.id && f.answer && isQuizReadyFlash(f));
    const ignoredTerms = new Set(['quel', 'quelle', 'quels', 'quelles', 'comment', 'pourquoi', 'chez', 'avec', 'dans', 'pour', 'plus', 'moins', 'patient', 'patients', 'personne', 'gériatrique', 'geriatrie', 'traitement', 'reference', 'référence', 'connaître', 'connaitre', 'définition', 'definition', 'trouble', 'troubles', 'syndrome', 'syndromes', 'grandes', 'familles', 'cause', 'causes', 'sujet', 'âgé', 'agée', 'aigu', 'aigue', 'aigus', 'aigues', 'outil', 'utilise', 'utiliser', 'validé', 'validée', 'service', 'soins', 'positif', 'positive', 'début', 'brutal', 'brutale', 'fluctuation', 'attention', 'altération', 'mesure', 'prioritaire', 'médicamenteuse', 'médicamenteux', 'présence', 'environnement']);
    const focusTerms = [...new Set((qLower + ' ' + aLower).toLowerCase().match(/[a-zà-öø-ÿ]{5,}/g) || [])]
      .filter(term => !ignoredTerms.has(term));
    const topicCandidates = candidates.filter(f => {
      const candidateText = String(f.question || '') + ' ' + String(f.answer || '');
      const normalized = candidateText.toLowerCase();
      return focusTerms.some(term => normalized.includes(term));
    });

    const getCleanDistractors = (list) => {
      return shuffle(list)
        .map(f => {
          const a = cleanAnswer(f.answer);
          if (a.length < 6 || a.length > 90 || a.toLowerCase() === correctClean.toLowerCase()) return null;
          // Match digits pattern to keep options comparable
          const hasDigitA = /\d/.test(a);
          const hasDigitC = /\d/.test(correctClean);
          if (hasDigitA !== hasDigitC) return null;
          return a;
        })
        .filter(Boolean);
    };

    let uniq = [...new Set(getCleanDistractors(topicCandidates))].slice(0, 3);
    // Better to omit a card than to manufacture three unrelated wrong answers.
    if (uniq.length < 3) return [];

    const options = shuffle([
      { text: correctClean, correct: true },
      ...uniq.map(t => ({ text: t, correct: false }))
    ]);
    return options.slice(0, 4);
  }

  function buildSpecialPools() {
    const allFlash = getAllFlash();
    const srs = loadSRS();
    const dailyMemo = DAILY_MEMOS[hashDay('memo') % DAILY_MEMOS.length];
    const memoJour = DAILY_MEMOS.map(m => ({
      type: 'memo_jour', id: 'mj-' + m.id,
      chapter: m.chapter, rang: 'A', title: m.id === dailyMemo.id ? 'MÉMO DU JOUR' : 'MÉMO FLASH',
      mnemonic: m.mnemonic, detail: m.detail, question: m.question, tags: ['Rappel actif'],
      expectedKeywords: CURATED_KEYWORDS['mj-' + m.id] || [],
      priority: m.id === dailyMemo.id ? 2 : 1,
      srsKey: 'memo-' + m.id, srs: srs['memo-' + m.id] || { ease: 2.5, interval: 0, nextReview: 0 }
    }));

    const annales = [];
    // Curated recent cases come first so a later duplicate never replaces the
    // richer/current version with a legacy vignette.
    if (typeof CAS_EVC_2024 !== 'undefined') annales.push(...CAS_EVC_2024);
    if (typeof CAS_EVC_2023 !== 'undefined') annales.push(...CAS_EVC_2023);
    if (typeof CAS_EVC_2020_2022 !== 'undefined') annales.push(...CAS_EVC_2020_2022);
    if (typeof CAS_EVC_2018_2019 !== 'undefined') annales.push(...CAS_EVC_2018_2019);
    if (typeof CAS_EVC_2015_2017 !== 'undefined') annales.push(...CAS_EVC_2015_2017);
    if (typeof CAS_EVC_2010_2014 !== 'undefined') annales.push(...CAS_EVC_2010_2014);
    if (typeof ANNALES_V2 !== 'undefined') annales.push(...ANNALES_V2);
    if (typeof CAS_INTERACTIFS !== 'undefined') annales.push(...CAS_INTERACTIFS);
    if (typeof SITUATIONS_EVC !== 'undefined') annales.push(...SITUATIONS_EVC);
    if (typeof ANNALES !== 'undefined') annales.push(...ANNALES);
    if (typeof ANNALES_EXPANDED !== 'undefined') annales.push(...ANNALES_EXPANDED);
    // ANNALES_ARCHIVE is intentionally not injected: its 36 generated cases
    // repeat the same long station template and add no feed-level decision.

    const casChoc = [];
    const seenCases = [];
    annales.forEach(a => {
      const text = a.situation || a.cas || a.case || a.title || '';
      const nameMatch = text.match(/M(?:me|\.?Monsieur|\.)\s+([A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ'-]+)/);
      const nameKey = nameMatch ? nameMatch[1] : '';
      const ageMatch = text.match(/(\d{2,3})\s*ans/);
      const ageKey = ageMatch ? ageMatch[1] : '';
      
      const caseTokens = new Set(String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .toLowerCase().replace(/\b\d+(?:[.,]\d+)?\b/g, ' ').replace(/[^a-z]+/g, ' ')
        .split(/\s+/).filter(word => word.length > 3 && !/^(avec|dans|pour|chez|elle|il|vous|patient|patiente|monsieur|madame)$/.test(word)));
      if (nameKey) {
        const duplicate = seenCases.some(previous => {
          if (previous.name !== nameKey.toLowerCase()) return false;
          let common = 0;
          caseTokens.forEach(token => { if (previous.tokens.has(token)) common++; });
          const union = caseTokens.size + previous.tokens.size - common;
          return union > 0 && common / union >= 0.60;
        });
        if (duplicate) return;
        seenCases.push({ name: nameKey.toLowerCase(), tokens: caseTokens, age: ageKey });
      }

      const caseText = completeCaseText(text, 450);
      if (!caseText) return;

      const sourceQuestions = Array.isArray(a.questions) && a.questions.length
        ? a.questions
            .map((q, i) => ({
              index: i,
              prompt: completeCaseText(q.q || q.question || '', 170),
              answer: completeCaseText(q.a || q.answer || '', 620)
            }))
            .filter(q => q.prompt && q.answer && !hasUnsafeGlycemiaMismatch(`${q.prompt} ${q.answer}`))
        : [{ index: 0, prompt: 'Quelle est votre conduite ?', answer: completeCaseText(a.correction || a.reponse || '', 620) }];

      sourceQuestions.forEach(q => {
        if (!q.answer || hasUnsafeGlycemiaMismatch(q.answer)) return;
        const fullStem = `${caseText}\n\nQuestion : ${q.prompt}`;
        if (!isCaseChocReady(fullStem, q.answer)) return;
        const key = `case-${a.id}-q${q.index + 1}`;
        casChoc.push({
          type: 'cas_choc', id: `cc-${a.id}-q${q.index + 1}`,
          chapter: a.chapter, rang: a.difficulty || 'A',
          vignette: caseText,
          prompt: q.prompt,
          diagnosis: q.answer,
          juryTips: completeCaseText(a.juryTips || '', 220),
          timer: fullStem.length > 470 ? 45 : 30,
          tags: ['Cas / CROQ d’entraînement', 'Raisonnement clinique'],
          srsKey: key,
          srs: srs[key] || { ease: 2.5, interval: 0, nextReview: 0 }
        });
      });
    });

    // The feed uses an editorial question bank instead of transforming OCR
    // flashcards into artificial MCQ. It guarantees clinically comparable
    // alternatives and a concise explanation for every card.
    const quizFlash = CURATED_QUIZZES.map(q => ({
      type: 'quiz_flash', id: 'qf-curated-' + q.id,
      chapter: q.chapter, rang: 'A', question: q.question,
      options: shuffle([
        { text: q.correct, correct: true },
        ...q.wrong.map(text => ({ text, correct: false }))
      ]),
      explanation: q.explanation,
      expectedKeywords: CURATED_KEYWORDS['qf-curated-' + q.id] || [],
      srsKey: 'curated-' + q.id,
      srs: srs['curated-' + q.id] || { ease: 2.5, interval: 0, nextReview: 0 },
      tags: ['Révision clinique', 'EVC']
    }));

    const chiffreCle = CHIFFRES_CLES.map((c, i) => ({
      type: 'chiffre_cle', id: 'ck-' + i,
      chapter: '', rang: 'A',
      value: c.value, unit: c.unit, line: c.line, source: c.source,
      tags: ['Chiffre clé', c.source]
    }));

    // Optional still posters only — AI videos removed (garbled FR + wrong topics).
    chiffreCle.forEach(c => {
      if (c.line && /timed up and go|tug/i.test(c.line)) {
        c.image = 'images/feed/illustrative/tug-steps-educational.jpg';
      }
      if (c.line && /chutent au moins une fois par an/i.test(c.line)) {
        c.image = 'images/feed/illustrative/falls-multifactorial-educational.jpg';
      }
      if (c.line && /fragilit|vitesse de marche/i.test(c.line)) {
        c.image = 'images/feed/frailty-walk.jpg';
      }
      if (c.line && /fried.*critères|nombre de critères de fried/i.test(c.line)) {
        c.image = 'images/feed/illustrative/fried-fragilite.jpg';
      }
    });

    const citation = CITATIONS.map((c, i) => ({
      type: 'citation', id: 'cit-' + i,
      chapter: '', rang: '',
      text: c.text, author: c.author,
      tags: ['Inspiration']
    }));

    const piegeExam = CURATED_PIEGES.map((p, i) => ({
      type: 'piege_exam', id: 'px-' + p.id,
      chapter: p.chapter, rang: 'A',
      trap: p.trap, explain: p.explain,
      expectedKeywords: CURATED_KEYWORDS['px-' + p.id] || [],
      tags: ['Erreur fréquente', 'À éviter'],
      srsKey: 'trap-' + p.id,
      srs: srs['trap-' + p.id] || { ease: 2.5, interval: 0, nextReview: 0 }
    }));

    // Optional still posters only (no AI videos — many Imagine clips had garbled FR).
    piegeExam.forEach(p => {
      const t = (p.trap || '').toLowerCase();
      if (t.includes('chute')) {
        p.image = 'images/chapters/educational/chute-multifactorielle-diagram.jpg';
      }
      if (t.includes('delirium') || t.includes('confusion')) {
        p.image = 'images/feed/educatif/delirium-hypoactif.webp';
      }
      if (t.includes('polymédication') || t.includes('ordonnance') || t.includes('prescription')) {
        p.image = 'images/feed/educatif/revue-medicamenteuse.webp';
      }
      if (t.includes('sarcopénie') || t.includes('dénutrition')) {
        p.image = 'images/feed/illustrative/feed-vis-22.jpg';
      }
    });

    /* ------------------------------------------------------------------
       Feed visuals quality gate (2026-07 audit)
       - ALL Imagine/AI .mp4 removed from Pulse: unreadable FR, wrong topic,
         stacked titles, invented labels (e.g. DIAPPERS+courbe de tension).
       - Only curated stills + chapter educational diagrams + native SVG diagrams.
       ------------------------------------------------------------------ */
        const visualMedias = [
      // ═══════════════════════════════════════════════════════════════
      // 106 Reels Cliniques EVC (Générés Gemini Notebook)
      // ═══════════════════════════════════════════════════════════════
      { media: 'images/feed/videos/reel_01_vieillissement_fragilite_fried.mp4', isVideo: true, chapter: 'ch1', title: 'Reel 1 : Vieillissement & Fragilité de Fried', desc: 'Physiopathologie (1+2+3 de Bouchon) & 5 critères phénotypiques de Fried' },
      { media: 'images/feed/videos/reel_02_autonomie_adl_iadl.mp4', isVideo: true, chapter: 'ch3', title: 'Reel 2 : Autonomie : ADL vs IADL', desc: 'Katz ADL (élémentaires) vs Lawton IADL (instrumentales & financières)' },
      { media: 'images/feed/videos/reel_03_dependance_iatrogene_hopital.mp4', isVideo: true, chapter: 'ch13', title: 'Reel 3 : Dépendance Iatrogène à l\'Hôpital', desc: 'Prévention de la perte d\'autonomie liée à l\'alitement hospitalier (HAS)' },
      { media: 'images/feed/videos/reel_04_osteoporose_tscore.mp4', isVideo: true, chapter: 'ch6', title: 'Reel 4 : Alerte Ostéoporose & T-Score', desc: 'Diagnostic ostéodensitométrique (T-score ≤ -2.5), fractures sévères & biphosphonates' },
      { media: 'images/feed/videos/reel_05_arthrose_geriatrique_pieges.mp4', isVideo: true, chapter: 'ch7', title: 'Reel 5 : Les Pièges de l\'Arthrose Gériatrique', desc: 'Gonarthrose destructrice rapide & contre-indications absolues des AINS' },
      { media: 'images/feed/videos/reel_06_douleur_invisible_algoplus_dn4.mp4', isVideo: true, chapter: 'ch8', title: 'Reel 6 : Repérer la Douleur Invisible', desc: 'Patient non communicant (Algoplus, ECPA) & douleur neuropathique (score DN4)' },
      { media: 'images/feed/videos/reel_07_tnc_leger_vs_majeur.mp4', isVideo: true, chapter: 'ch9', title: 'Reel 7 : Diagnostic des TNC : Léger vs Majeur', desc: 'Différenciation clinique des Troubles Neurocognitifs (TNC, Alzheimer, Lewy)' },
      { media: 'images/feed/videos/reel_08_depression_masquee_score_rud.mp4', isVideo: true, chapter: 'ch10', title: 'Reel 8 : Dépression Masquée & Score RUD', desc: 'Sémiologie atypique, risque suicidaire (RUD) et maniement des ISRS' },
      { media: 'images/feed/videos/reel_09_syndrome_confusionnel_urgences_pieges.mp4', isVideo: true, chapter: 'ch11', title: 'Reel 9 : Syndrome Confusionnel (CAM)', desc: 'Critères DSM-5, score CAM, urgence étiologique & éviction des contentions' },
      { media: 'images/feed/videos/reel_10_chute_risques_syndrome_post_chute.mp4', isVideo: true, chapter: 'ch12', title: 'Reel 10 : La Chute & Syndrome Post-Chute', desc: 'Évaluation motrice (TUG > 20s), syndrome post-chute et risque de rhabdomyolyse' },
      { media: 'images/feed/videos/reel_11_immobilisation_escarres_4_stades.mp4', isVideo: true, chapter: 'ch13', title: 'Reel 11 : Immobilisation & Escarres', desc: 'Échelles Norton/Braden, ischémie de pression & conduite selon les 4 stades' },
      { media: 'images/feed/videos/reel_12_nouveaux_criteres_has_denutrition.mp4', isVideo: true, chapter: 'ch14', title: 'Reel 12 : Nouveaux Critères HAS Dénutrition', desc: 'HAS ≥70 ans : un critère phénotypique et un étiologique ; albuminémie réservée à la sévérité (seuil < 30 g/L). Description corrigée ; vidéo à revalider.' },
      { media: 'images/feed/videos/reel_13_incontinence_diappers_globe.mp4', isVideo: true, chapter: 'ch15', title: 'Reel 13 : Incontinence & DIAPPERS', desc: 'Causes réversibles (DIAPPERS), rétention aiguë et miction par regorgement' },
      { media: 'images/feed/videos/reel_14_stopp_start_surdosage_avk.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 14 : STOPP-START & Surdosage AVK', desc: 'Sécurisation médicamenteuse, règles STOPP-START & algorithme d\'urgence AVK' },
      { media: 'images/feed/videos/reel_15_lecanemab_surveillance_aria.mp4', isVideo: true, chapter: 'ch9', title: 'Reel 15 : Lécanémab & Surveillance des ARIA', desc: 'Recommandations SFGG 2025 : critères d\'éligibilité, CI (APOE4, AVK) et protocole IRM' },
      { media: 'images/feed/videos/reel_16_insuffisance_cardiaque_protocole_hanon.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 16 : Insuffisance Cardiaque (Protocole Hanon)', desc: 'Optimisation cardiogériatrique (HFrEF), 4 piliers et titration prudente à 1/4 de dose' },
      { media: 'images/feed/videos/reel_17_exacerbation_bpco_choix_antibiotique.mp4', isVideo: true, chapter: 'ch2', title: 'Reel 17 : Exacerbation BPCO & Antibiothérapie', desc: 'Guide HAS : critères d\'hospitalisation, corticothérapie orale & antibiothérapie ciblée' },
      { media: 'images/feed/videos/reel_18_grille_aggir_evaluation_autonomie.mp4', isVideo: true, chapter: 'ch3', title: 'Reel 18 : Grille AGGIR & Évaluation de l\'Autonomie', desc: '10 variables discriminantes, 7 illustratives et calcul du GIR 1 à 6' },
      { media: 'images/feed/videos/reel_19_diagnostic_denutrition_geriatrique.mp4', isVideo: true, chapter: 'ch14', title: 'Reel 19 : Diagnostic de la Dénutrition Gériatrique', desc: 'Critères phénotypiques et étiologiques HAS 2021 chez la personne âgée' },
      { media: 'images/feed/videos/video_20_delirium_evc_geriatrie_apercu.mp4', isVideo: true, chapter: 'ch11', title: 'Reel 20 : Délirium EVC Gériatrie (Masterclass)', desc: 'Diagnostic positif, étiologies médicamenteuses et prise en charge globale' },
      { media: 'images/feed/videos/reel_21_presbyacousie_isolement_cognitif.mp4', isVideo: true, chapter: 'ch5', title: 'Reel 21 : Presbyacousie & Isolement Cognitif', desc: 'Perte des fréquences aiguës, sur-risque de démence et appareillage précoce' },
      { media: 'images/feed/videos/reel_22_tutelle_curatelle_protection_juridique.mp4', isVideo: true, chapter: 'ch4', title: 'Reel 22 : Tutelle vs Curatelle vs Habilitation', desc: 'Protection juridique des majeurs vulnérables, certificat médical circonstancié & libertés' },
      { media: 'images/feed/videos/reel_23_antidepresseur_confusion_hyponatremie.mp4', isVideo: true, chapter: 'ch10', title: 'Reel 23 : Antidépresseurs & Risque de Confusion', desc: 'Effets anticholinergiques, syndrome sérotoninergique et hyponatrémie (SIADH sous ISRS)' },
      { media: 'images/feed/videos/reel_24_cascade_therapeutique_iatrogene.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 24 : La Redoutable Cascade Médicamenteuse', desc: 'Traiter l\'effet indésirable d\'un médicament par une nouvelle molécule : briser la chaîne' },
      { media: 'images/feed/videos/reel_25_routines_soins_maltraitance_ordinaire.mp4', isVideo: true, chapter: 'ch4', title: 'Reel 25 : Bientraitance & Maltraitance Ordinaire', desc: 'Repérer la maltraitance passive, respect du rythme du patient et refus de soins' },
      { media: 'images/feed/videos/reel_26_decision_sedation_profonde_continue.mp4', isVideo: true, chapter: 'ch17', title: 'Reel 26 : Décider d\'une Sédation Profonde (Claeys-Leonetti)', desc: 'Pronostic engagé à court terme, souffrance réfractaire et procédure collégiale' },
      { media: 'images/feed/videos/reel_27_conciliation_medicamenteuse_ordonnance.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 27 : Conciliation Médicamenteuse', desc: 'Bilan médicamenteux d\'entrée, repérage des divergences non intentionnelles et réévaluation' },
      { media: 'images/feed/videos/reel_28_calendrier_vaccinal_seniors.mp4', isVideo: true, chapter: 'ch2', title: 'Reel 28 : Calendrier Vaccinal après 65 Ans', desc: 'Calendrier à actualiser : dès 65 ans, VPC20 ou VPC21 selon les antécédents vaccinaux ; consulter le calendrier en vigueur. Vidéo à revalider.' },
      { media: 'images/feed/videos/reel_29_cibles_hba1c_diabete_sujet_age.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 29 : Cibles HbA1c chez le Diabétique Âgé', desc: 'Patient vigoureux (<7%), fragile (<8%) vs dépendant (<9%) : éviter l\'hypoglycémie fatale' },
      { media: 'images/feed/videos/reel_30_transfusion_seniors_prevention_taco.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 30 : Transfusion du Sujet Âgé : Éviter le TACO', desc: 'Vitesse lente, 1 CGR à la fois, surveillance volémique et risque de surcharge pulmonaire' },
      { media: 'images/feed/videos/reel_31_sepsis_geriatrique_sans_fievre.mp4', isVideo: true, chapter: 'ch1', title: 'Reel 31 : Sepsis Gériatrique : Le Piège sans Fièvre', desc: 'Absence d\'hyperthermie, hypothermie (<36°C), polypnée et confusion inaugurale' },
      { media: 'images/feed/videos/reel_32_danger_neuroleptiques_surmortalite.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 32 : Danger Mortel des Neuroleptiques', desc: 'Surmortalité cardiovasculaire et AVC chez le patient Alzheimer : molécules de dernier recours' },
      { media: 'images/feed/videos/reel_33_bacteriurie_asymptomatique_piege_bu.mp4', isVideo: true, chapter: 'ch15', title: 'Reel 33 : Bactériurie Asymptomatique & Piège de la BU', desc: 'Pas d\'antibiothérapie sans signes urinaires ou sepsis : stopper la surprescription' },
      { media: 'images/feed/videos/reel_34_causes_cachees_agitation_aigue.mp4', isVideo: true, chapter: 'ch11', title: 'Reel 34 : Causes Cachées de l\'Agitation Aiguë', desc: 'Rechercher en priorité globe urinaire, fécalome, douleur aiguë ou hypoxie avant tout sédatif' },
      { media: 'images/feed/videos/reel_35_syndrome_renutrition_inappropriee_sri.mp4', isVideo: true, chapter: 'ch14', title: 'Reel 35 : Syndrome de Renutrition Inappropriée (SRI)', desc: 'Hypophosphorémie mortelle, recharge progressive calorique et supplémentation en vitamine B1' },
      { media: 'images/feed/videos/reel_36_rhabdomyolyse_chute_prolongee.mp4', isVideo: true, chapter: 'ch12', title: 'Reel 36 : Rhabdomyolyse & Chute Prolongée au Sol', desc: 'Dosage systématique des CPK (>5x la normale), hyperkaliémie et hydratation alcaline' },
      { media: 'images/feed/videos/reel_37_algorithme_surdosage_inr_avk.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 37 : Algorithme du Surdosage en AVK', desc: 'Protocole HAS : conduite selon l\'INR cible, saut de prise, vitamine K et PPSB d\'urgence' },
      { media: 'images/feed/videos/reel_38_glucose_5_rehydratation_pieges.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 38 : Pourquoi le G5% ne Remonte pas la Tension', desc: 'Répartition intracellulaire de l\'eau pure vs sérum physiologique isotonique pour l\'hypovolémie' },
      { media: 'images/feed/videos/reel_39_hemorragie_cerebrale_anticoagulants.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 39 : Hémorragie sous Anticoagulants (AOD & AVK)', desc: 'Antagonisation d\'extrême urgence : Idarucizumab (anti-IIa), Andexanet (anti-Xa) ou PPSB' },
      { media: 'images/feed/videos/reel_40_titration_l_thyroxine_hypothyroidie.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 40 : Titration Prudente de la L-Thyroxine', desc: 'Débuter à doses minimes (12.5 µg/j) chez le coronarien âgé pour éviter la décompensation' },
      { media: 'images/feed/videos/reel_41_cocktail_reins_triple_whammy.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 41 : Le Cocktail qui Détruit les Reins (Triple Whammy)', desc: 'Association fatale AINS + IEC/ARA2 + Diurétique : effondrement de la filtration glomérulaire et anurie aiguë' },
      { media: 'images/feed/videos/reel_42_spcd_hallucinations_delires_alzheimer.mp4', isVideo: true, chapter: 'ch9', title: 'Reel 42 : Hallucinations & Délires dans l\'Alzheimer (SPCD)', desc: 'Recommandations SFGG/SF3PA : éliminer une cause somatique, diversion, et recours ultra-limité à la Rispéridone' },
      { media: 'images/feed/videos/reel_43_insomnie_sujet_age_deprescription_bzd.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 43 : Insomnie du Sujet Âgé : Éviter les Somnifères', desc: 'Hygiène du sommeil vs danger mortel des Z-drugs et benzodiazépines (chutes nocturnes et confusion)' },
      { media: 'images/feed/videos/reel_44_urgence_hypoglycemie_resucrage_g30.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 44 : Urgence Hypoglycémie chez le Sujet Âgé', desc: 'Repérer les signes atypiques, resucrage oral 15g vs injection IV de Glucosé 30% (20 à 30 mL) en urgence' },
      { media: 'images/feed/videos/reel_45_pneumopathie_inhalation_troubles_deglutition.mp4', isVideo: true, chapter: 'ch2', title: 'Reel 45 : Pneumopathie d\'Inhalation & Fausses Routes', desc: 'Dépistage de la presbyphagie, eau gélifiée, position assise et antibiothérapie probabiliste ciblée' },
      { media: 'images/feed/videos/reel_46_deprescription_protecteurs_gastriques_ipp.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 46 : Pourquoi Arrêter les Protecteurs Gastriques (IPP)', desc: 'Surprescription iatrogène, risque de Clostridioides difficile, hypomagnésémie et règles de déprescription' },
      { media: 'images/feed/videos/reel_47_syndrome_de_glissement_urgence_geriatrique.mp4', isVideo: true, chapter: 'ch1', title: 'Reel 47 : Le Piège du Syndrome de Glissement', desc: 'Décompensation rapide post-agression : anorexie, mutisme, adynamie et réanimation gériatrique intensive' },
      { media: 'images/feed/videos/reel_48_fonction_renale_cockcroft_fonte_musculaire.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 48 : Fonction Rénale : Le Piège de la Fonte Musculaire', desc: 'Créatininémie faussement rassurante chez le sarcopénique : calcul systématique de la clairance (Cockcroft/CKD-EPI)' },
      { media: 'images/feed/videos/reel_49_depistage_risque_chute_appui_unipodal_tug.mp4', isVideo: true, chapter: 'ch12', title: 'Reel 49 : Dépister le Risque de Chute en 30 Secondes', desc: 'Tests de dépistage rapide en consultation : appui unipodal (<5s), Timed Up and Go (TUG) et lever de chaise' },
      { media: 'images/feed/videos/reel_50_diagnostic_traitement_sarcopenie.mp4', isVideo: true, chapter: 'ch1', title: 'Reel 50 : Diagnostiquer et Traiter la Sarcopénie', desc: 'Critères EWGSOP2 : force musculaire (grip test, lever de chaise 5x >15s), confirmation masse musculaire et apport protéique' },
      { media: 'images/feed/videos/reel_51_traitement_douleur_piege_iatrogene.mp4', isVideo: true, chapter: 'ch8', title: 'Reel 51 : Traitement de la Douleur : Le Piège Iatrogène', desc: 'Paliers antalgiques chez le sujet âgé : proscription des AINS, titration des opioïdes faibles/forts et coprescription de laxatifs' },
      { media: 'images/feed/videos/reel_52_antibiotiques_voie_sous_cutanee.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 52 : Antibiotiques Sous-Cutanés : Le Danger Caché', desc: 'Voie sous-cutanée en gériatrie : indications validées (Ceftriaxone), volumes max, dilution et contre-indications formelles (aminosides)' },
      { media: 'images/feed/videos/reel_53_oap_sujet_age_coeur_rigide_diastolique.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 53 : OAP du Sujet Âgé : Le Piège du Cœur Rigide', desc: 'Insuffisance cardiaque à FEVG préservée (IC-FEp) : dysfonction diastolique, risque d\'hypotension sous diurétiques excessifs et volémie' },
      { media: 'images/feed/videos/reel_54_syndrome_post_chute_desadaptation_motrice.mp4', isVideo: true, chapter: 'ch12', title: 'Reel 54 : Le Syndrome Post-Chute : La Marche Oubliée', desc: 'Désadaptation psychomotrice aiguë : rétropulsion, astasie-abasie, sidération anxieuse et verticalisation précoce dans les 24h' },
      { media: 'images/feed/videos/reel_55_psychotropes_seniors_piege_mortel.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 55 : Le Piège Mortel des Psychotropes chez les Seniors', desc: 'Effets anticholinergiques cumulés, risque de chutes graves, confusion iatrogène et règles strictes de déprescription progressive' },
      { media: 'images/feed/videos/reel_56_bandelette_urinaire_piege_bacteriurie.mp4', isVideo: true, chapter: 'ch15', title: 'Reel 56 : Le Piège de la Bandelette Urinaire en Gériatrie', desc: 'Valeur prédictive négative (VPN) de la BU vs absence d\'indication de l\'ECBU en l\'absence de signes cliniques ou de sepsis urinaire' },
      { media: 'images/feed/videos/reel_57_perfusion_evc_piege_mortel_g5.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 57 : Perfusion aux EVC : Le Piège Mortel du G5%', desc: 'Question piège typique EVC : jamais de Glucosé 5% pur sans NaCl pour corriger une déshydratation extracellulaire ou un collapsus' },
      { media: 'images/feed/videos/reel_58_levothyrox_risque_cardiaque_fa_ischemie.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 58 : Pourquoi le Lévothyrox Menace le Cœur Âgé', desc: 'Iatrogénie endocrinienne : risque de décompensation angineuse, de fibrillation auriculaire rapide et nécessité de surveillance ECG' },
      { media: 'images/feed/videos/reel_59_renutrition_inappropriee_hypophosphoremie.mp4', isVideo: true, chapter: 'ch14', title: 'Reel 59 : Le Piège Mortel de la Renutrition (SRI)', desc: 'Chute brutale du phosphore lors de la reprise glucidique, défaillance cardiorespiratoire aiguë et protocole de prévention systématique' },
      { media: 'images/feed/videos/reel_60_antagonisation_urgence_hemorragie_avk.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 60 : Stopper une Hémorragie Grave sous AVK', desc: 'Procédure d\'urgence vitale : PPSB (Kaskadil/Octaplex 25 UI/kg) associé à la Vitamine K1 (10 mg IVL) avec contrôle de l\'INR à H+30 min' },
      { media: 'images/feed/videos/reel_61_neuroleptiques_geriatrie_spcd_risperidone.mp4', isVideo: true, chapter: 'ch9', title: 'Reel 61 : Neuroleptiques & SPCD : Règles Strictes', desc: 'Symptômes Psychologiques et Comportementaux des Démences : éliminer cause somatique, diversion, Rispéridone à dose minime et durée ≤ 6 semaines' },
      { media: 'images/feed/videos/reel_62_antalgiques_opiaces_forts_laxatifs.mp4', isVideo: true, chapter: 'ch8', title: 'Reel 62 : Antalgiques Opiacés Forts & Coprescription Laxatif', desc: 'Initiation prudente de la morphine chez le sujet âgé : coprescription systématique et immédiate d\'un laxatif osmotique pour prévenir le fécalome' },
      { media: 'images/feed/videos/reel_63_gliflozines_sglt2_pleine_dose.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 63 : Gliflozines (iSGLT2) : Pas de Titration', desc: 'Cardio- et néphroprotection : pleine dose d\'emblée (Dapagliflozine 10 mg), mais alerte déshydratation, mycoses périnéales et acidocétose euglycémique' },
      { media: 'images/feed/videos/reel_64_bisphosphonates_osteoporose_prise_stricte.mp4', isVideo: true, chapter: 'ch6', title: 'Reel 64 : Bisphosphonates : Protocole Strict de Prise', desc: 'À jeun le matin avec un grand verre d\'eau du robinet, rester en position assise ou debout 30 minutes : prévention impérative des ulcérations œsophagiennes' },
      { media: 'images/feed/videos/reel_65_somniferes_benzodiazepines_demi_vie_longue.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 65 : Somnifères & BZD à Demi-Vie Longue : Danger', desc: 'Accumulation, sédation résiduelle diurne et chutes graves : proscrire Diazépam/Prazépam et privilégier Séresta (Oxazépam) si indication formelle' },
      { media: 'images/feed/videos/reel_66_tramadol_seniors_syndrome_serotoninergique.mp4', isVideo: true, chapter: 'ch8', title: 'Reel 66 : Le Piège du Tramadol chez les Seniors', desc: 'Opioïde de palier 2 piège : métabolisme hépatique variable (CYP2D6), confusion, chutes et risque de syndrome sérotoninergique si associé à un ISRS' },
      { media: 'images/feed/videos/reel_67_alzheimer_deremboursement_anticholinesterasiques.mp4', isVideo: true, chapter: 'ch9', title: 'Reel 67 : Traitements Alzheimer : Pourquoi le Déremboursement ?', desc: 'Donépézil, Rivastigmine, Galantamine : balance bénéfice/risque jugée défavorable par la HAS (syncopes, bradycardies sévères, troubles digestifs majeurs)' },
      { media: 'images/feed/videos/reel_68_deprescription_statines_apres_80_ans.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 68 : Déprescription des Statines après 80 Ans', desc: 'En prévention primaire chez le sujet très âgé ou fragile : absence de bénéfice démontré sur la mortalité, risque de myalgies, asthénie et fonte musculaire' },
      { media: 'images/feed/videos/reel_69_dopamine_ldopa_delire_sujet_age.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 69 : Dopaminergiques & Délire Gériatrique', desc: 'L-Dopa et agonistes dopaminergiques : risque majeur d\'hallucinations visuelles et d\'hypotension orthostatique ; proscription des neuroleptiques classiques' },
      { media: 'images/feed/videos/reel_70_securiser_hbpm_anticoagulation_preventive.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 70 : Sécuriser les HBPM chez le Sujet Âgé', desc: 'Évaluation stricte de la fonction rénale : accumulation des HBPM si clairance < 30 mL/min (risque hémorragique fatal) et relais par héparine non fractionnée' },
      { media: 'images/feed/videos/reel_71_charge_anticholinergique_medicaments_confus.mp4', isVideo: true, chapter: 'ch11', title: 'Reel 71 : La Charge Anticholinergique : Traquer les Coupables', desc: 'Médicaments courants responsables de confusion aiguë, sécheresse buccale, constipation et rétention urinaire : neuroleptiques, antihistaminiques H1, antispasmodiques' },
      { media: 'images/feed/videos/reel_72_securiser_betabloquants_geriatrie.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 72 : Bêtabloquants en Gériatrie : Titration & Dangers', desc: 'Start low, go slow : surveillance stricte de la FC au repos et debout, dépistage des BAV de haut degré et de l\'hypotension orthostatique iatrogène' },
      { media: 'images/feed/videos/reel_73_iec_ara2_surveillance_toux_iatrogene.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 73 : IEC et ARA2 : Surveillance Rénale & Toux', desc: 'Contrôle ionogramme et créatininémie à J7-J15 : tolérance d\'une hausse créatinine ≤ 30% ; toux rebelle sous IEC imposant le switch vers un ARA2' },
      { media: 'images/feed/videos/reel_74_diuretiques_anse_vs_thiazidiques_lasilix_esidrex.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 74 : Diurétiques de l\'Anse vs Thiazidiques', desc: 'Furosémide (Lasilix) efficace même en insuffisance rénale sévère vs Hydrochlorothiazide (Esidrex) inefficace si DFG < 30 mL/min et très hyponatrémiant' },
      { media: 'images/feed/videos/reel_75_isrs_antidepresseurs_siadh_hyponatremie.mp4', isVideo: true, chapter: 'ch10', title: 'Reel 75 : Antidépresseurs ISRS : Le Piège de l\'Hyponatrémie', desc: 'Sécrétion inappropriée d\'ADH (SIADH) sous Sertraline/Escitalopram : contrôle de la natrémie à J15 ou devant toute somnolence ou confusion débutante' },
      { media: 'images/feed/videos/reel_76_maladie_horton_urgence_vision_corticoides.mp4', isVideo: true, chapter: 'ch1', title: 'Reel 76 : Maladie de Horton : Urgence Diagnostique & Corticoïdes', desc: 'Céphalées temporales, claudication de la mâchoire, VS/CRP élevées : corticothérapie d\'urgence immédiate (0.7 mg/kg/j) avant même la biopsie de l\'artère temporale' },
      { media: 'images/feed/videos/reel_77_douleur_neuropathique_aine_traitement.mp4', isVideo: true, chapter: 'ch8', title: 'Reel 77 : Douleur Neuropathique de l\'Aîné : Les Bonnes Molécules', desc: 'Score DN4 ≥ 4 : proscription des antidépresseurs tricycliques ; privilégier la Gabapentine ou Prégabaline à doses très progressives (palier rénal adapté)' },
      { media: 'images/feed/videos/reel_78_sepsis_sur_sonde_urinaire_regle_or.mp4', isVideo: true, chapter: 'ch15', title: 'Reel 78 : Sepsis sur Sonde Urinaire : La Règle d\'Or', desc: 'Toujours changer ou retirer la sonde urinaire avant de prélever l\'ECBU et d\'instaurer l\'antibiothérapie : éliminer le biofilm bactérien protecteur' },
      { media: 'images/feed/videos/reel_79_gale_hyperkeratosique_institution_prurit.mp4', isVideo: true, chapter: 'ch1', title: 'Reel 79 : Gale Hyperkératosique en EHPAD : Alerte Épidémique', desc: 'Gale norvégienne souvent sans prurit franc mais hautement contagieuse : traitement combiné Ivermectine orale + scabicide topique et isolement strict' },
      { media: 'images/feed/videos/reel_80_escarre_profonde_soins_pansements.mp4', isVideo: true, chapter: 'ch13', title: 'Reel 80 : Escarre Profonde : Stades & Choix du Pansement', desc: 'Détersion mécanique douce, pas d\'antiseptiques cytotoxiques : hydrogel pour nécrose sèche, alginate/hydrocellulaire pour phase exsudative bourgeonnante' },
      { media: 'images/feed/videos/reel_81_fecalome_geriatrique_constipation_severe.mp4', isVideo: true, chapter: 'ch15', title: 'Reel 81 : Fécalome Gériatrique : Fausse Diarrhée & Débâcle', desc: 'Toucher rectal systématique devant toute diarrhée liquide chez l\'alité : évacuation manuelle après ramollissement par lavement et éviction des ralentisseurs du transit' },
      { media: 'images/feed/videos/reel_82_dysphagie_solides_urgence_cancer_oesophage.mp4', isVideo: true, chapter: 'ch2', title: 'Reel 82 : Dysphagie aux Solides : Alerte Lésionnelle Œsophage', desc: 'Dysphagie d\'apparition récente sélective aux solides : endoscopie digestive haute urgente pour éliminer un néoplasme de l\'œsophage avant de conclure à une presbyphagie' },
      { media: 'images/feed/videos/reel_83_sedation_detresse_midazolam_phase_terminale.mp4', isVideo: true, chapter: 'ch17', title: 'Reel 83 : Sédation de Détresse en Phase Terminale', desc: 'Asphyxie aiguë ou hémorragie cataclysmique : bolus de Midazolam IV/SC (1 à 5 mg) répété jusqu\'au soulagement complet, procédure collégiale et traçabilité' },
      { media: 'images/feed/videos/reel_84_urgence_hyperkaliemie_ecg_gluconate_calcium.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 84 : Urgence Hyperkaliémie : Sauver le Myocarde', desc: 'K+ > 6.5 mmol/L ou signes ECG (ondes T pointues, élargissement QRS) : Gluconate de Calcium IVD immédiat (membrane cardiotoxique), insuline-glucose et résines' },
      { media: 'images/feed/videos/reel_85_aod_apixaban_adaptation_posologique_personne_agee.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 85 : Anticoagulants Oraux Directs (AOD) : Règle des 2/3', desc: 'Apixaban (Eliquis) : réduction à 2.5 mg x2/j si au moins 2 critères sur 3 : âge ≥ 80 ans, poids ≤ 60 kg, créatininémie ≥ 133 µmol/L' },
      { media: 'images/feed/videos/reel_86_compression_veineuse_bas_contention_ips.mp4', isVideo: true, chapter: 'ch12', title: 'Reel 86 : Bas de Contention : Mesurer l\'IPS avant de Prescrire', desc: 'Contre-indication formelle si Index de Pression Systolique (IPS) < 0.6 : risque de nécrose cutanée aiguë par aggravation de l\'ischémie artérielle sous-jacente' },
      { media: 'images/feed/videos/reel_87_sevrage_ultra_lent_benzodiazepines.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 87 : Sevrage des Benzodiazépines : Protocole Ultra-Lent', desc: 'Diminution par paliers de 10 à 20% toutes les 2 à 4 semaines, switch vers une forme liquide ou demi-vie adaptée : prévenir rebond d\'anxiété, délirium et convulsions' },
      { media: 'images/feed/videos/reel_88_vitamine_d_piege_megadoses_annuelles.mp4', isVideo: true, chapter: 'ch6', title: 'Reel 88 : Vitamine D : Halte aux Mégadoses Annuelles', desc: 'Doses massives uniques (ex: 300 000 UI ou 500 000 UI) augmentant paradoxalement le risque de chutes et fractures : privilégier 50 000 à 100 000 UI tous les 2 à 3 mois' },
      { media: 'images/feed/videos/reel_89_goutte_sujet_age_piege_ains_colchicine.mp4', isVideo: true, chapter: 'ch7', title: 'Reel 89 : Crise de Goutte : Le Danger de la Colchicine & des AINS', desc: 'AINS contre-indiqués (rein/cœur) ; Colchicine à posologie ultra-réduite (max 1 mg à J1 puis 0.5 mg/j) avec adaptation rénale et surveillance des diarrhées aiguës' },
      { media: 'images/feed/videos/reel_90_anemie_carentielle_secret_absorption_fer.mp4', isVideo: true, chapter: 'ch1', title: 'Reel 90 : Anémie Ferriprive : Le Secret de l\'Absorption du Fer', desc: 'Pas de doses massives quotidiennes (stimulation hepcidine bloquant l\'absorption) : fer oral un jour sur deux ou 3 fois par semaine pour maximiser l\'assimilation et la tolérance' },
      { media: 'images/feed/videos/reel_91_troubles_vesico_sphincteriens.mp4', isVideo: true, chapter: 'ch15', title: 'Reel 91 : Troubles Vésico-Sphinctériens', desc: 'Urgences RAU, rétention aiguë, mictions par regorgement, globe vésical et acronyme DIAPPERS' },
      { media: 'images/feed/videos/reel_92_soins_palliatifs_france.mp4', isVideo: true, chapter: 'ch17', title: 'Reel 92 : Soins Palliatifs & Fin de Vie', desc: 'Loi Claeys-Leonetti, refus d\'obstination déraisonnable, directives anticipées et démarche collégiale' },
      { media: 'images/feed/videos/reel_93_prescription_geriatrique_iatrogenie.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 93 : Prescription Gériatrique & Iatrogénie', desc: 'Définitions de la iatrogénie (surutilisation, sous-utilisation, mésusage), grille STOPP-START et déprescription' },
      { media: 'images/feed/videos/reel_94_pathologie_silencieuse_atypies.mp4', isVideo: true, chapter: 'ch1', title: 'Reel 94 : La Pathologie Silencieuse chez l\'Aîné', desc: 'Sémiologie atypique, décompensation en cascade, absence de fièvre et dénutrition masquée' },
      { media: 'images/feed/videos/reel_95_danger_alitement_hospitalier.mp4', isVideo: true, chapter: 'ch13', title: 'Reel 95 : Danger de l\'Alitement Hospitalier', desc: 'Cascade des complications d\'alitement, perte d\'autonomie en 48h, thrombose veineuse et prévention des escarres' },
      { media: 'images/feed/videos/reel_96_chute_geriatrique_evc_mecanismes.mp4', isVideo: true, chapter: 'ch12', title: 'Reel 96 : Chute Gériatrique aux EVC', desc: 'Syndrome post-chute, rhabdomyolyse après station au sol prolongée, évaluation posturale (TUG, appui unipodal)' },
      { media: 'images/feed/videos/reel_97_syndrome_confusionnel_urgence_etiologique.mp4', isVideo: true, chapter: 'ch11', title: 'Reel 97 : Le Syndrome Confusionnel : Urgence Vitale', desc: 'Diagnostic d\'urgence EVC : critères DSM-5, score CAM, recherche de globe/fécalome et proscription des contentions' },
      { media: 'images/feed/videos/reel_98_depression_geriatrique_gds_pieges.mp4', isVideo: true, chapter: 'ch10', title: 'Reel 98 : Dépression Gériatrique & Pièges', desc: 'Formes masquées et pseudo-démentielles, échelle GDS, risque suicidaire (RUD) et maniement prudent des ISRS' },
      { media: 'images/feed/videos/reel_99_plainte_mnesique_tnc_leger_vs_majeur.mp4', isVideo: true, chapter: 'ch9', title: 'Reel 99 : Plainte Mnésique & TNC', desc: 'Différenciation TNC léger vs majeur (préservation de l\'autonomie instrumentale IADL) et bilan étiologique' },
      { media: 'images/feed/videos/reel_100_douleur_et_iatrogenie_morphiniques.mp4', isVideo: true, chapter: 'ch8', title: 'Reel 100 : Douleur & Iatrogénie des Morphiniques', desc: 'Sémiologie de la douleur chez le non-communicant (Algoplus), titration des morphiniques et coprescription de laxatifs' },
      { media: 'images/feed/videos/reel_101_vieillissement_a_arthrose_pieges.mp4', isVideo: true, chapter: 'ch7', title: 'Reel 101 : Vieillissement & Arthrose : Les Pièges', desc: 'Diagnostic articulaire EVC, coxarthrose destructrice rapide et contre-indication absolue des AINS après 75 ans' },
      { media: 'images/feed/videos/reel_102_decision_osteoporose_evc_bilan.mp4', isVideo: true, chapter: 'ch6', title: 'Reel 102 : Décision Ostéoporose aux EVC', desc: 'Fractures sévères, interprétation du T-score, bilan biologique éliminant une cause secondaire et bisphosphonates' },
      { media: 'images/feed/videos/reel_103_vision_et_audition_evc_presbyacousie.mp4', isVideo: true, chapter: 'ch5', title: 'Reel 103 : Vision & Audition de l\'Aîné', desc: 'Presbyacousie et repli social/cognitif, appareillage précoce, dépistage DMLA, glaucome et cataracte' },
      { media: 'images/feed/videos/reel_104_autonomie_et_dependance_grilles.mp4', isVideo: true, chapter: 'ch3', title: 'Reel 104 : Autonomie & Dépendance : Les Grilles', desc: 'Évaluation multidimensionnelle : ADL de Katz (soins personnels), IADL de Lawton (vie sociale) et grille AGGIR (GIR 1 à 6)' },
      { media: 'images/feed/videos/reel_105_puzzle_de_la_geriatrie_polypathologie.mp4', isVideo: true, chapter: 'ch2', title: 'Reel 105 : Le Puzzle de la Gériatrie (Polypathologie)', desc: 'Cascade gériatrique de Bouchon (1+2+3), fragilité d\'organe, polypathologie intriquée et plan personnalisé de soins' },
      { media: 'images/feed/videos/reel_106_geriatrie_et_vieillissement_physiologie.mp4', isVideo: true, chapter: 'ch1', title: 'Reel 106 : Gériatrie & Vieillissement Physiologique', desc: 'Biologie du vieillissement : sénescence cellulaire, diminution de la réserve homéostatique et résilience face au stress' },

      // Stills éducatifs et schémas complémentaires
      { media: 'images/feed/educatif/delirium-hypoactif.webp', title: 'Delirium hypoactif : le calme trompeur' },
      { media: 'images/feed/educatif/hypotension-orthostatique.webp', title: 'Hypotension orthostatique : lever sécurisé' },
      { media: 'images/feed/educatif/revue-medicamenteuse.webp', title: 'Revue médicamenteuse partagée' },
      { media: 'images/feed/educatif/denutrition-sarcopenie.webp', title: 'Rompre le cercle dénutrition–sarcopénie' },
      { media: 'images/chapters/educational/chute-multifactorielle-diagram.jpg', title: 'Chutes multifactorielles : diagramme' },
      { media: 'images/chapters/educational/ch16-prescription-appropriee.jpg', title: 'Prescription appropriée' },
      { media: 'images/feed/illustrative/feed-vis-6.jpg', title: 'Biologie du vieillissement et réserve fonctionnelle' },
      { media: 'images/feed/illustrative/feed-vis-22.jpg', title: 'Cercle dénutrition–sarcopénie' }
    ];
    const mediaOk = (path) => !!path && /images\/(feed|chapters)\//.test(path);
    const visualCue = (title) => {
      const t = String(title || '').toLowerCase();
      if (/chute/.test(t)) return 'Repérez les facteurs intrinsèques, les médicaments et l’environnement : une chute appelle toujours une évaluation multifactorielle.';
      if (/orthostatique/.test(t)) return 'Mesurez couché puis debout, recherchez les symptômes et sécurisez le lever.';
      if (/delirium|confusion|hypoactif/.test(t)) return 'Début aigu et fluctuant, inattention, chercher et corriger le facteur précipitant — y compris les formes hypoactives.';
      if (/dénutrition|nutrition|sarcop/.test(t)) return 'Reliez perte d’apports, inflammation et fonte musculaire ; dépister tôt (MNA) permet d’interrompre le cercle vicieux.';
      if (/braden|escarre/.test(t)) return 'Plus le score de Braden est bas, plus le risque est élevé : décharge, mobilisation, peaux et nutrition.';
      if (/tinetti/.test(t)) return 'Le score associe équilibre et marche ; un résultat bas signale un risque de chute et appelle une évaluation multifactorielle.';
      if (/vieillissement|réserve|biologie/.test(t)) return 'La baisse de réserve homéostatique explique la vulnérabilité : un facteur aigu bascule plus facilement le sujet âgé.';
      if (/prescription|médicamenteuse/.test(t)) return 'Réévaluer régulièrement indication, dose rénale, interactions et possibilité de déprescription.';
      if (/incontinence/.test(t)) return 'Devant une incontinence récente, chercher d’abord une cause réversible avant d’étiqueter une forme chronique.';
      if (/immobilisation/.test(t)) return 'L’alitement prolonge les complications : mobilisation précoce, peaux, nutrition, prévention thromboembolique.';
      if (/palliatif/.test(t)) return 'Clarifier objectifs de soins, symptômes prioritaires et décisions anticipées avec le patient et les proches.';
      return 'Observez le schéma, reformulez le message clinique en une phrase, puis mémorisez sans support.';
    };
    visualMedias.forEach((r, idx) => {
      const match = (r.title || '').match(/Reel\s+(\d+)/i);
      const num = match ? parseInt(match[1], 10) : (idx + 1);
      r.reelNum = num;
      for (const [pKey, nums] of Object.entries(P_MAP)) {
        if (nums.includes(num)) {
          r.playlist = pKey;
          break;
        }
      }
      if (!r.playlist) r.playlist = 'cardio';
    });

    const visualExplanations = visualMedias
      .filter(v => mediaOk(v.media))
      .map((v, i) => ({
        type: 'visual',
        id: 'vis-' + (i + 1),
        reelNum: v.reelNum || (i + 1),
        chapter: v.chapter || 'ch1',
        title: v.title,
        desc: v.desc || '',
        playlist: v.playlist || 'cardio',
        question: v.title,
        answer: visualCue(v.title),
        media: v.media,
        isVideo: v.isVideo ?? /\.mp4($|\?)/i.test(v.media)
      }));
    // Dedupe by title (one card per concept)
    const byTitle = {};
    visualExplanations.forEach(v => {
      const key = String(v.question || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if (!byTitle[key]) byTitle[key] = v;
    });
    const uniqueVisualExplanations = Object.values(byTitle);
    const nativeDiagrams = EDUCATIONAL_DIAGRAMS.map(d => ({
      type: 'visual', id: 'diagram-' + d.id, chapter: d.chapter,
      question: d.question, answer: d.answer, title: d.title, diagram: d.kind,
      tags: ['Figure interactive', 'Rappel actif'],
      srsKey: 'diagram-' + d.id,
      srs: srs['diagram-' + d.id] || { ease: 2.5, interval: 0, nextReview: 0 }
    }));

    const flashRecall = [];
    const seenFlashQuestions = new Set();
    allFlash.filter(isQuizReadyFlash).forEach((fc, i) => {
      const question = String(fc.question || fc.q || '').replace(/\s+/g, ' ').trim();
      const answer = String(fc.answer || fc.a || '').replace(/\s+/g, ' ').trim();
      const signature = question.toLowerCase();
      if (seenFlashQuestions.has(signature) || hasUnsafeGlycemiaMismatch(`${question} ${answer}`)) return;
      seenFlashQuestions.add(signature);
      const rawKey = fc.id || `quality-${i}`;
      flashRecall.push({
        type: 'flash', id: `fc-${rawKey}`, chapter: fc.chapter, rang: fc.rang || 'A',
        question, answer, tags: fc.tags || ['Rappel essentiel'],
        srsKey: rawKey,
        srs: srs[rawKey] || { ease: 2.5, interval: 0, nextReview: 0 }
      });
    });

    return { memoJour, casChoc, quizFlash, chiffreCle, citation, piegeExam, flashRecall, visualExplanations: [...nativeDiagrams, ...uniqueVisualExplanations], allFlash, srs };
  }

  function buildLegacyPools(allFlash, srs) {
    const legacy = [];
    allFlash.forEach(fc => {
      if (!fc.question || !fc.answer) return;
      const srsEntry = srs[fc.id] || { ease: 2.5, interval: 0, nextReview: 0 };
      const now = Date.now();
      legacy.push({
        type: 'flash', id: 'fc-' + fc.id, chapter: fc.chapter, rang: fc.rang,
        question: fc.question, answer: fc.answer, tags: fc.tags || [],
        priority: srsEntry.nextReview <= now ? 1 : 0, srsKey: fc.id, srs: srsEntry
      });
    });
    if (typeof SYNTHESIS !== 'undefined') {
      SYNTHESIS.forEach((syn, i) => {
        if (!syn.title || !syn.sections || !syn.sections.length) return;
        legacy.push({
          type: 'synthesis', id: 'syn-' + i, chapter: '', rang: '',
          question: syn.title,
          answer: syn.sections ? syn.sections.map(s => s.title).join(' · ') : '',
          tags: [syn.title.split(' ')[0]], priority: 0, srsKey: null, srs: null
        });
      });
    }
    const annales = [];
    if (typeof ANNALES !== 'undefined') annales.push(...ANNALES);
    if (typeof ANNALES_EXPANDED !== 'undefined') annales.push(...ANNALES_EXPANDED);
    if (typeof ANNALES_ARCHIVE !== 'undefined') annales.push(...ANNALES_ARCHIVE);
    if (typeof ANNALES_V2 !== 'undefined') annales.push(...ANNALES_V2);
    if (typeof CAS_INTERACTIFS !== 'undefined') annales.push(...CAS_INTERACTIFS);
    if (typeof SITUATIONS_EVC !== 'undefined') annales.push(...SITUATIONS_EVC);
    if (typeof CAS_EVC_2024 !== 'undefined') annales.push(...CAS_EVC_2024);
    if (typeof CAS_EVC_2023 !== 'undefined') annales.push(...CAS_EVC_2023);
    if (typeof CAS_EVC_2020_2022 !== 'undefined') annales.push(...CAS_EVC_2020_2022);
    if (typeof CAS_EVC_2018_2019 !== 'undefined') annales.push(...CAS_EVC_2018_2019);
    if (typeof CAS_EVC_2015_2017 !== 'undefined') annales.push(...CAS_EVC_2015_2017);
    if (typeof CAS_EVC_2010_2014 !== 'undefined') annales.push(...CAS_EVC_2010_2014);

    annales.forEach(a => {
      let answerText = '';
      if (a.questions && a.questions.length) {
        answerText = a.questions.map((q, i) => `<strong>Q${i+1}: ${q.q || q.question || ''}</strong><br>➔ ${q.a || q.answer || ''} ${q.points ? `[${q.points} pts]` : ''}`).join('<br><br>');
      } else {
        answerText = a.correction || a.reponse || '';
      }
      if (!answerText) return;

      legacy.push({
        type: 'case', id: 'ann-' + a.id, chapter: a.chapter, rang: a.difficulty,
        question: a.situation || a.cas || a.case || a.title || '',
        answer: answerText,
        juryTips: a.juryTips || '',
        tags: ['Cas clinique'], priority: 0, srsKey: null, srs: null
      });
    });
    const allHas = [];
    if (typeof HAS_RECOMMANDATIONS !== 'undefined') allHas.push(...HAS_RECOMMANDATIONS);
    if (typeof HAS_EXPANDED !== 'undefined') allHas.push(...HAS_EXPANDED);
    allHas.forEach(h => {
      legacy.push({
        type: 'reco', id: h.id, chapter: h.chapter, rang: '',
        question: h.theme + (h.objectif ? ' — ' + h.objectif : ''),
        answer: h.recommandations ? h.recommandations.join(' · ') : (h.reco || ''),
        tags: ['HAS'], priority: 0, srsKey: null, srs: null
      });
    });
    return legacy;
  }

  function interleaveDeck(pools, targetSize = 90) {
    const counts = {};
    Object.keys(TYPE_RATIO).forEach(k => {
      const r = TYPE_RATIO[k];
      counts[k] = r > 0 ? Math.max(1, Math.round(targetSize * r)) : 0;
    });
    const buckets = {
      memo_jour: pickN(pools.memoJour, counts.memo_jour),
      cas_choc: pickN(pools.casChoc, counts.cas_choc),
      quiz_flash: pickN(pools.quizFlash, counts.quiz_flash),
      chiffre_cle: pickN(pools.chiffreCle, counts.chiffre_cle),
      citation: pickN(pools.citation, counts.citation),
      piege_exam: pickN(pools.piegeExam, counts.piege_exam),
      visual: pickN(pools.visualExplanations, counts.visual),
      flash: [], synthesis: [], case: [], reco: []
    };
    const legacy = shuffle(buildLegacyPools(pools.allFlash, pools.srs));
    legacy.forEach(c => {
      if (buckets[c.type] && buckets[c.type].length < counts[c.type]) buckets[c.type].push(c);
    });
    Object.keys(buckets).forEach(key => { buckets[key] = shuffle(buckets[key]); });
    // Alternance éditoriale : jamais une longue série du même format.
    const cadence = ['quiz_flash', 'cas_choc', 'memo_jour', 'visual', 'piege_exam', 'quiz_flash'];
    const merged = [];
    let remaining = Object.values(buckets).reduce((sum, items) => sum + items.length, 0);
    while (remaining > 0) {
      let moved = false;
      cadence.forEach(type => {
        const card = buckets[type] && buckets[type].shift();
        if (card) { merged.push(card); remaining--; moved = true; }
      });
      if (!moved) break;
    }
    return merged;
  }

  function isLowQualityCard(card) {
    if (!card) return true;
    // Always keep pure visual media cards
    if (card.type === 'visual' && card.media) return false;
    if (card.type === 'chiffre_cle' && card.line) return false;
    if (card.type === 'piege_exam' && card.trap) return false;
    if (card.type === 'citation' && card.text) return false;
    const q = String(card.question || card.trap || card.line || card.text || '').replace(/\s+/g, ' ').trim();
    const a = String(card.answer || card.explain || card.diagnosis || card.detail || card.explanation || '').replace(/\s+/g, ' ').trim();
    if (q.length < 12 && a.length < 12) return true;
    // Placeholder / auto-generated junk
    if (/points?\s*cl[eé]s?/i.test(q)) return true;
    if (/^(n\/a|todo|tbd|xxx|\.{3,}|—{2,})$/i.test(q) || /^(n\/a|todo|tbd)$/i.test(a)) return true;
    if (/undefined|null|\[object object\]/i.test(q + ' ' + a)) return true;
    // OCR mashed / book-index junk
    if (/\bstniop\b|rang\s*rubrique|elsevier masson/i.test(q + ' ' + a)) return true;
    const sample = (q + ' ' + a).slice(0, 120);
    if (sample.length > 40 && (sample.match(/[aeiouyàâäéèêëïîôùûüœ]/gi) || []).length < 6) return true;
    return false;
  }

  function cardContentSignature(card) {
    const clean = (value) => String(value || '')
      .replace(/<\/?[a-z][^>]*>/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    const prompt = clean([
      card.vignette, card.prompt, card.question, card.trap, card.line, card.text
    ].filter(Boolean).join(' '));
    const answer = clean([
      card.diagnosis, card.answer, card.explain, card.detail, card.explanation
    ].filter(Boolean).join(' '));
    // Dans le flux quotidien, un dossier progressif ne doit apparaître
    // qu'une fois : ses autres questions restent accessibles en session Cas.
    if (card.type === 'cas_choc' && clean(card.vignette)) {
      return `cas_choc|case:${clean(card.vignette).slice(0, 700)}`;
    }
    if (!prompt && !answer) return `${card.type || 'card'}|id:${card.id || ''}`;
    return `${card.type || 'card'}|${prompt.slice(0, 520)}|${answer.slice(0, 520)}`;
  }

  function dedupeDeck(cards) {
    const seen = new Set();
    const out = [];
    for (const c of cards) {
      if (isLowQualityCard(c)) continue;
      const key = cardContentSignature(c);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(c);
    }
    return out;
  }

  function freshFeedDay(stats) {
    const today = new Date().toDateString();
    if (stats.dailyDate !== today) {
      stats.dailyDone = 0;
      stats.dailyDate = today;
      saveStats(stats);
    }
  }

  function isHighYieldFeedCase(card) {
    if (!card) return false;
    const vignette = String(card.vignette || '').replace(/\s+/g, ' ').trim();
    const prompt = String(card.prompt || '').replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/\s+/g, ' ').trim();
    const answer = String(card.diagnosis || '').replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/\s+/g, ' ').trim();
    if (vignette.length < 70 || vignette.length > 450 || prompt.length < 12 || prompt.length > 170) return false;
    if (answer.length < 70 || answer.length > 620) return false;
    if (/…|\.\.\./.test(vignette + ' ' + prompt + ' ' + answer)) return false;
    const expected = prompt.match(/\b([2-5])\s+(?:diagnostics?|facteurs?|causes?|mesures?|étapes?|objectifs?|éléments?)/i);
    if (expected) {
      const requiredLastItem = new RegExp(`(?:^|\\s)${expected[1]}[.)]\\s`);
      if (!requiredLastItem.test(answer)) return false;
    }
    return true;
  }

  function isCompactFeedCase(card) {
    const answer = String(card?.diagnosis || '').replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/\s+/g, ' ').trim();
    const totalPrompt = `${card?.vignette || ''} ${card?.prompt || ''}`.replace(/\s+/g, ' ').trim();
    return isHighYieldFeedCase(card) && totalPrompt.length <= 470 && answer.length <= 430;
  }

  function buildDailyDeck(pools) {
    const all = dedupeDeck([
      ...pools.quizFlash, ...pools.flashRecall, ...pools.memoJour, ...pools.casChoc,
      ...pools.piegeExam, ...pools.chiffreCle, ...pools.visualExplanations
    ]);
    const seen = new Set();
    const seenContent = new Set();
    const isDue = (card) => card.srsKey && Object.prototype.hasOwnProperty.call(pools.srs, card.srsKey) && pools.srs[card.srsKey].nextReview <= Date.now();
    const add = (list, count, salt = '') => {
      const localContent = new Set();
      const available = list.filter(card => {
        const signature = cardContentSignature(card);
        if (seen.has(card.id) || seenContent.has(signature) || localContent.has(signature)) return false;
        localContent.add(signature);
        return true;
      });
      const due = available.filter(isDue).sort((a, b) => (a.srs.nextReview || 0) - (b.srs.nextReview || 0));
      const fresh = dayPick(available.filter(card => !isDue(card)), Math.max(0, count - due.length), salt);
      const accepted = [...due.slice(0, count), ...fresh].slice(0, count);
      accepted.forEach(card => {
        seen.add(card.id);
        seenContent.add(cardContentSignature(card));
      });
      return accepted;
    };
    const strongCases = pools.casChoc.filter(isCompactFeedCase);
    const core = [
      ...add(pools.flashRecall, 7, 'core-flash'),
      ...add(pools.quizFlash, 5, 'core-quiz'),
      ...add(strongCases, 4, 'core-cas'),
      ...add(pools.memoJour, 2, 'core-memo'),
      ...add(pools.piegeExam, 3, 'core-piege'),
      ...add(pools.chiffreCle, 1, 'core-chiffre')
    ];
    if (core.length < DAILY_GOAL) core.push(...add(all, DAILY_GOAL - core.length, 'core-fill'));
    const bonus = [
      ...add(pools.flashRecall, 8, 'bonus-flash'),
      ...add(pools.quizFlash, 5, 'bonus-quiz'),
      ...add(strongCases, 4, 'bonus-cas'),
      ...add(pools.memoJour, 2, 'bonus-memo'),
      ...add(pools.piegeExam, 3, 'bonus-piege'),
      ...add(pools.chiffreCle, 1, 'bonus-chiffre')
    ];
    if (core.length + bonus.length < FEED_LENGTH) bonus.push(...add(all, FEED_LENGTH - core.length - bonus.length, 'bonus-fill'));
    const cards = [
      ...core.slice(0, DAILY_GOAL).map(card => ({ ...card, feedTier: 'essential' })),
      ...bonus.map(card => ({ ...card, feedTier: 'bonus' }))
    ];
    // Alternance éditoriale : rappel, décision, piège et défi clinique (sans vidéos)
    const cadence = ['flash', 'quiz_flash', 'piege_exam', 'cas_choc', 'memo_jour', 'chiffre_cle'];
    const buckets = Object.fromEntries(cadence.map(type => [type, cards.filter(card => card.type === type)]));
    const ordered = [];
    while (ordered.length < cards.length) {
      let moved = false;
      cadence.forEach(type => {
        const card = buckets[type]?.shift();
        if (card) { ordered.push(card); moved = true; }
      });
      if (!moved) break;
    }
    return ordered.slice(0, FEED_LENGTH);
  }

  function buildDeck() {
    const stats = loadStats();
    freshFeedDay(stats);
    streak = stats.streak || 0;
    points = stats.points || 0;
    dailyDone = stats.dailyDone || 0;

    const pools = buildSpecialPools();
    const mixed = buildDailyDeck(pools);
    if (activeSession === 'pieges') {
      const traps = dedupeDeck(pools.piegeExam);
      return dayPick(traps, 32, 'session-pieges');
    }
    if (activeSession === 'cas') {
      const cases = dedupeDeck(pools.casChoc.filter(isHighYieldFeedCase));
      return dayPick(cases, 32, 'session-cas');
    }
    if (activeSession === 'visual') {
      const videoCards = pools.visualExplanations.filter(card => card.isVideo || /\.mp4($|\?)/i.test(card.media || card.video || ''));
      const filtered = activePlaylist === 'all'
        ? videoCards
        : videoCards.filter(card => card.playlist === activePlaylist);
      return filtered.length > 0 ? filtered : videoCards;
    }
    return mixed;
  }

  let activeSubFilter = 'all';

  function filterSubCategory(subType, btn) {
    activeSubFilter = subType || 'all';
    document.querySelectorAll('#bfSubFilterBar .bf-sub-chip').forEach(b => {
      b.classList.toggle('active', b.dataset.filter === activeSubFilter);
    });
    const pools = buildSpecialPools();
    if (activeSubFilter === 'all') {
      deck = buildDailyDeck(pools);
    } else if (activeSubFilter === 'flash') {
      deck = dayPick(dedupeDeck(pools.flashRecall), 30, 'sub-flash');
    } else if (activeSubFilter === 'piege_exam') {
      deck = dayPick(dedupeDeck(pools.piegeExam), 30, 'sub-pieges');
    } else if (activeSubFilter === 'quiz_flash') {
      deck = dayPick(dedupeDeck(pools.quizFlash), 30, 'sub-quiz');
    } else if (activeSubFilter === 'cas_choc') {
      const cases = dedupeDeck(pools.casChoc.filter(isHighYieldFeedCase));
      deck = dayPick(cases, 30, 'sub-cas');
    }
    idx = 0;
    combo = 0;
    quizCombo = 0;
    completedCardIds = new Set();
    const feed = document.getElementById('bfFeed');
    if (feed) feed.scrollTop = 0;
    renderSlides();
    updateHeader();
  }

  function updateSessionChrome() {
    const vFeed = document.getElementById('vFeed');
    if (vFeed) {
      vFeed.classList.toggle('bf-session-reels', activeSession === 'visual');
    }
    const subBar = document.getElementById('bfSubFilterBar');
    if (subBar) {
      subBar.style.display = (activeSession === 'visual') ? 'none' : 'flex';
    }
    const labels = {
      mix: ' Pour toi · Les essentiels du jour & révision ciblée',
      visual: ' Reels 9:16 · Vidéos immersives plein écran'
    };
    let activeTab = null;
    document.querySelectorAll('#bfSessionTabs .bf-session-tab').forEach(tab => {
      const on = tab.dataset.session === activeSession;
      tab.classList.toggle('active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) activeTab = tab;
    });
    const tabs = document.getElementById('bfSessionTabs');
    if (tabs && activeTab) {
      const left = Math.max(0, activeTab.offsetLeft - (tabs.clientWidth - activeTab.offsetWidth) / 2);
      tabs.scrollTo({ left, behavior: motionOK() ? 'smooth' : 'auto' });
    }
    const subtitle = document.querySelector('#vFeed .bf-header-title span');
    if (subtitle) subtitle.textContent = labels[activeSession] || labels.mix;
    const counter = document.getElementById('bfCounter');
    if (counter) counter.setAttribute('title', activeSession === 'mix' ? 'Séance mixte' : labels[activeSession]);
  }

  function selectSession(session) {
    if (session === 'flash') session = 'mix';
    if (!['mix', 'visual'].includes(session)) session = 'mix';
    activeSession = session;
    activeSubFilter = 'all';
    document.querySelectorAll('#bfSubFilterBar .bf-sub-chip').forEach(b => {
      b.classList.toggle('active', b.dataset.filter === 'all');
    });
    try { localStorage.setItem('bf_session', activeSession); } catch (_) {}
    if (observer) observer.disconnect();
    activeTimers.forEach(t => clearTimeout(t));
    activeTimers.clear();
    deck = buildDeck();
    idx = 0;
    combo = 0;
    quizCombo = 0;
    completedCardIds = new Set();
    const feed = document.getElementById('bfFeed');
    if (feed) feed.scrollTop = 0;
    updateSessionChrome();
    renderSlides();
  }

  function getChapterName(chId) {
    if (typeof APP_DATA === 'undefined' || !chId) return '';
    const ch = APP_DATA.chapters.find(c => c.id === chId);
    return ch ? ch.t : '';
  }

  function esc(s) {
    const d = document.createElement('div');
    d.textContent = s || '';
    return d.innerHTML;
  }

  function renderEducationalDiagram(kind, revealed) {
    const diagrams = {
      delirium: {
        eyebrow: 'CONFUSION AIGUË', center: 'DELIRIUM', icon: '',
        nodes: [['', 'Hypoxie / infection'], ['', 'Iatrogénie'], ['', 'Douleur'], ['', 'Globe / fécalome'], ['', 'Trouble métabolique']],
        footer: 'Aigu + fluctuant + inattention = urgence diagnostique'
      },
      fall: {
        eyebrow: 'APRÈS UNE CHUTE', center: 'ÉVALUER', icon: '',
        nodes: [['', 'Marche · vision · cognition'], ['', 'Médicaments'], ['', 'Orthostatisme · cause aiguë'], ['', 'Environnement'], ['', 'Conséquences et peur de chuter']],
        footer: 'Une chute est un symptôme : penser multifactoriel'
      },
      nutrition: {
        eyebrow: 'CERCLE VICIEUX', center: 'FONTE\nMUSCULAIRE', icon: '↻',
        nodes: [['', 'Baisse des apports'], ['', 'Inflammation / maladie aiguë'], ['', 'Faiblesse et mobilité réduite'], ['', 'Perte d’autonomie'], ['↻', 'Risque de nouvelle dénutrition']],
        footer: 'Dépister tôt pour interrompre la cascade'
      }
    };
    const d = diagrams[kind] || diagrams.delirium;
    const nodes = d.nodes.map(([icon, label], i) => `
      <div class="bf-diagram-node node-${i + 1}">
        <span aria-hidden="true">${icon}</span><b>${revealed ? esc(label) : '…'}</b>
      </div>`).join('');
    return `<div class="bf-native-diagram bf-native-${kind} ${revealed ? 'is-revealed' : ''}" role="img" aria-label="${esc(d.eyebrow)} : ${revealed ? esc(d.footer) : 'réponse à révéler'}">
      <p class="bf-diagram-eyebrow">${esc(d.eyebrow)}</p>
      <div class="bf-diagram-orbit">${nodes}<div class="bf-diagram-center"><span>${d.icon}</span><strong>${d.center.replace('\n', '<br>')}</strong></div></div>
      <p class="bf-diagram-footer">${revealed ? esc(d.footer) : 'Formule mentalement les éléments avant de révéler.'}</p>
    </div>`;
  }

  let isSoundEnabled = (function() {
    try {
      const stored = localStorage.getItem('bf_sound_unmuted');
      return stored === null ? true : stored === 'true'; // ACTIVE PAR DÉFAUT
    } catch (_) { return true; }
  })();


  function onReelPlay(vid) {
    const container = vid.closest('.bf-reel-media');
    if (container) {
      container.classList.remove('is-paused');
      container.classList.add('is-playing');
    }
  }

  function onReelPause(vid) {
    const container = vid.closest('.bf-reel-media');
    if (container) {
      container.classList.remove('is-playing');
      container.classList.add('is-paused');
    }
  }

  function onReelTimeUpdate(vid) {
    const container = vid.closest('.bf-reel-media');
    if (!container) return;
    const fill = container.querySelector('.bf-reel-scrubber-fill');
    if (fill && vid.duration) {
      const pct = (vid.currentTime / vid.duration) * 100;
      fill.style.width = pct + '%';
    }
  }

  function toggleReelPlay(e, container) {
    if (e) {
      e.stopPropagation();
    }
    if (!container) return;
    const vid = container.querySelector('video');
    const ripple = container.querySelector('.bf-reel-ripple-icon');
    if (!vid) return;

    if (vid.paused) {
      vid.muted = !isSoundEnabled;
      if (isSoundEnabled) vid.volume = 1.0;
      vid.play().then(() => {
        showRipple(ripple, '▶');
        container.classList.remove('is-paused');
        container.classList.add('is-playing');
      }).catch(() => {
        vid.muted = true;
        vid.play().then(() => {
          showRipple(ripple, '▶');
          container.classList.remove('is-paused');
          container.classList.add('is-playing');
        }).catch(() => {});
      });
    } else {
      vid.pause();
      showRipple(ripple, '❚❚');
      container.classList.remove('is-playing');
      container.classList.add('is-paused');
    }
  }

  function showRipple(el, icon) {
    if (!el) return;
    el.textContent = icon;
    el.classList.remove('is-active');
    void el.offsetWidth;
    el.classList.add('is-active');
    setTimeout(() => el.classList.remove('is-active'), 450);
  }

  function cycleReelSpeed(e, btn) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    const container = btn.closest('.bf-reel-fullstack');
    const vid = container ? container.querySelector('video') : null;
    const label = btn.querySelector('.bf-speed-label') || btn;
    if (!vid) return;

    const speeds = [1.0, 1.25, 1.5, 2.0];
    const curIdx = speeds.indexOf(vid.playbackRate || 1.0);
    const nextSpeed = speeds[(curIdx + 1) % speeds.length];
    vid.playbackRate = nextSpeed;
    label.textContent = nextSpeed + 'x';
  }

  function replayReel(e, btn) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    const container = btn.closest('.bf-reel-fullstack');
    const vid = container ? container.querySelector('video') : null;
    if (!vid) return;
    vid.currentTime = 0;
    vid.muted = !isSoundEnabled;
    if (isSoundEnabled) vid.volume = 1.0;
    vid.play().catch(() => {});
  }

  function openReelChapter(e, chapId) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    if (typeof openCh === 'function') {
      openCh(chapId);
    } else if (typeof sw === 'function') {
      sw('ch');
    }
  }

  function seekReel(e, track) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    const container = track.closest('.bf-reel-media');
    const vid = container ? container.querySelector('video') : null;
    if (!vid || !vid.duration) return;
    const rect = track.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, clickX / rect.width));
    vid.currentTime = pct * vid.duration;
  }

  function toggleSound(e, btn) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    isSoundEnabled = !isSoundEnabled;
    try { localStorage.setItem('bf_sound_unmuted', isSoundEnabled ? 'true' : 'false'); } catch (_) {}
    
    document.querySelectorAll('.bf-sound-toggle-btn').forEach(b => {
      b.classList.toggle('is-unmuted', isSoundEnabled);
      const icon = b.querySelector('.bf-sound-icon');
      const label = b.querySelector('.bf-sound-label');
      if (icon) icon.textContent = isSoundEnabled ? 'VOL' : 'MUET';
      if (label) label.textContent = isSoundEnabled ? 'Son actif' : 'Son coupé';
    });

    document.querySelectorAll('#bfFeed video').forEach(v => {
      v.muted = !isSoundEnabled;
      if (isSoundEnabled) v.volume = 1.0;
    });
    syncSlideMedia(activeSlide(), true);
  }

      function renderVisual(card, slideIdx) {
    const src = card.media || card.video || card.image || '';
    const isVid = card.isVideo || /\.mp4($|\?)/i.test(src);
    const posterSrc = card.image || (!isVid ? src : '');
    const poster = posterSrc ? ` poster="${esc(posterSrc)}"` : '';
    const chapId = card.chapter || 'ch1';

    if (isVid) {
      return `
        <div class="bf-vertical-reel-container" id="bfScroll-${slideIdx}">
          <div class="bf-visual-page bf-reel-single-page">
            <div class="bf-visual-stack bf-reel-fullstack">
              
              <!-- Video Player & Interaction Surface -->
              <div class="bf-media-container bf-reel-media" onclick="BrainFeed.toggleReelPlay(event, this)">
                <video class="bf-visual-media bf-reel-video"
                  src="${esc(src)}"
                  data-src="${esc(src)}"
                  loop
                  autoplay
                  muted
                  playsinline
                  webkit-playsinline
                  x5-playsinline
                  preload="auto"${poster}
                  onplay="BrainFeed.onReelPlay(this)"
                  onpause="BrainFeed.onReelPause(this)"
                  ontimeupdate="BrainFeed.onReelTimeUpdate(this)"
                  onerror="this.dataset.err='1'; this.closest('.bf-media-container')?.classList.add('bf-media-missing');"></video>
                
                ${/reel_(12|28)_/.test(src) ? `<div class="reel-review-note">Contenu à actualiser : ${/reel_12_/.test(src) ? 'le diagnostic de dénutrition associe un critère phénotypique et un étiologique ; l’albumine évalue la sévérité.' : 'le calendrier pneumococcique a changé : consulter le calendrier vaccinal en vigueur.'}</div>` : ''}
                <!-- Center Play/Pause Ripple Indicator -->
                <div class="bf-reel-ripple-icon" aria-hidden="true">▶</div>

                <!-- Big Center Play Button for Mobile when paused -->
                <div class="bf-reel-play-overlay" aria-label="Lancer la vidéo" onclick="BrainFeed.toggleReelPlay(event, this.closest('.bf-reel-media'))">
                  <div class="bf-reel-play-circle">
                    <span class="bf-reel-play-triangle">▶</span>
                  </div>
                  <span class="bf-reel-play-hint">Toucher pour lancer la vidéo</span>
                </div>

                <!-- Floating Sidebar Controls (TikTok / Reels Style) -->
                <div class="bf-reel-actions-column" onclick="event.stopPropagation()">
                  <button type="button" class="bf-reel-action-btn bf-sound-toggle-btn ${isSoundEnabled ? 'is-unmuted' : ''}" onclick="BrainFeed.toggleSound(event, this)" title="Activer / Couper le son">
                    <span class="bf-act-icon bf-sound-icon">${isSoundEnabled ? 'VOL' : 'MUET'}</span>
                    <span class="bf-act-label">${isSoundEnabled ? 'Son' : 'Muet'}</span>
                  </button>

                  <button type="button" class="bf-reel-action-btn bf-speed-toggle-btn" onclick="BrainFeed.cycleReelSpeed(event, this)" title="Vitesse de lecture">
                    <span class="bf-act-icon"></span>
                    <span class="bf-act-label bf-speed-label">1x</span>
                  </button>

                  <button type="button" class="bf-reel-action-btn" onclick="BrainFeed.replayReel(event, this)" title="Rejouer depuis le début">
                    <span class="bf-act-icon">↺</span>
                    <span class="bf-act-label">Rejouer</span>
                  </button>

                  <button type="button" class="bf-reel-action-btn bf-act-chap" onclick="BrainFeed.openReelChapter(event, '${chapId}')" title="Ouvrir le chapitre complet">
                    <span class="bf-act-icon"></span>
                    <span class="bf-act-label">${chapId.toUpperCase()}</span>
                  </button>

                  <button type="button" class="bf-reel-action-btn bf-act-playlist ${activePlaylist !== 'all' ? 'is-filtered' : ''}" onclick="BrainFeed.openPlaylistSheet(event)" title="Thèmes & Playlists cliniques" aria-label="Playlists cliniques">
                    <span class="bf-act-icon">
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
                    </span>
                    <span class="bf-act-label">${activePlaylist !== 'all' ? esc(PLAYLIST_DEFS.find(p => p.id === activePlaylist)?.badge || 'Thème') : 'Thèmes'}</span>
                  </button>
                </div>

                <!-- Bottom Video Scrub Bar -->
                <div class="bf-reel-scrubber-track" onclick="BrainFeed.seekReel(event, this)" title="Naviguer dans la vidéo">
                  <div class="bf-reel-scrubber-fill"></div>
                </div>

                <div class="bf-media-fallback" hidden aria-hidden="true">Média indisponible</div>
              </div>

                <!-- Floating Close Button for pure Reel immersion -->
                <button type="button" class="bf-reel-exit-btn" onclick="sw('home')" title="Quitter le mode Reels" aria-label="Quitter le mode Reels">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>

            </div>
          </div>
        </div>`;
    }

    const mediaHtml = card.diagram
      ? renderEducationalDiagram(card.diagram, false)
      : src
      ? `<img class="bf-visual-media" src="${esc(src)}" alt="${esc(card.question || '')}" loading="eager" decoding="async"
           onerror="this.closest('.bf-media-container')?.classList.add('bf-media-missing')">`
      : '';
    const answerMediaHtml = card.diagram
      ? renderEducationalDiagram(card.diagram, true)
      : mediaHtml;
    return `
      <div class="bf-horiz-scroll" id="bfScroll-${slideIdx}">
        <div class="bf-horiz-page page-1 bf-visual-page">
          <div class="bf-visual-stack">
            <div class="bf-media-container bf-reel-media ${card.diagram ? 'bf-native-diagram-wrap' : ''}${!mediaHtml && !card.diagram ? ' bf-media-missing' : ''}">
              ${mediaHtml || ''}
              <div class="bf-media-fallback" hidden aria-hidden="true">Média indisponible</div>
            </div>
            <div class="bf-visual-caption">
              <p class="bf-visual-kicker">FIGURE INTERACTIVE</p>
              <p class="bf-visual-title">${esc(card.title || card.question)}</p>
              <p class="bf-visual-sub">${esc(card.question)}</p>
              <button type="button" class="bf-action-reveal" data-bf-reveal="${slideIdx}">Révéler et mémoriser</button>
            </div>
          </div>
        </div>
        <div class="bf-horiz-page page-2 bf-visual-page bf-visual-answer-page">
          <div class="bf-visual-stack">
            <div class="bf-media-container bf-reel-media ${card.diagram ? 'bf-native-diagram-wrap' : ''}">
              ${answerMediaHtml}
            </div>
            <div class="bf-visual-caption">
              <p class="bf-visual-kicker">À RETENIR</p>
              <p class="bf-visual-sub">${esc(card.answer || 'Illustration clinique')}</p>
              <span class="bf-swipe-left-hint">← Revoir la figure</span>
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderSlide(card, slideIdx) {
    const slide = document.createElement('div');
    slide.className = 'bf-slide';
    slide.dataset.type = card.type;
    slide.dataset.idx = slideIdx;
    slide.dataset.id = card.id || '';

    const renderers = {
      memo_jour: renderMemoJour,
      cas_choc: renderCasChoc,
      quiz_flash: renderQuizFlash,
      chiffre_cle: renderChiffreCle,
      citation: renderCitation,
      piege_exam: renderPiegeExam,
      visual: renderVisual
    };

    if (renderers[card.type]) {
      slide.innerHTML = renderers[card.type](card, slideIdx);
    } else {
      slide.innerHTML = renderClassicCard(card, slideIdx);
    }

        // Social author bar removed for clean, focused card UX
    slide.dataset.tier = card.feedTier || (activeSession === 'mix' && slideIdx < DAILY_GOAL ? 'essential' : 'session');

    bindSlideInteractions(slide, card, slideIdx);
    return slide;
  }

  function formatRichAnswer(card) {
    let answerText = '';
    if (card.type === 'flash' || card.type === 'synthesis' || card.type === 'case' || card.type === 'reco') {
      answerText = card.answer || '';
    } else if (card.type === 'memo_jour') {
      answerText = `<strong>Mnémonique :</strong> <span style="color: var(--teal-accent); font-weight: bold; font-size: 1.1rem; border-bottom: 2px dashed var(--teal-accent); padding-bottom: 2px;">${card.mnemonic}</span><br><br>${card.detail}`;
    } else if (card.type === 'cas_choc') {
      answerText = card.diagnosis || '';
    } else if (card.type === 'quiz_flash') {
      answerText = card.explanation || '';
    } else if (card.type === 'piege_exam') {
      answerText = card.explain || '';
    }

    const expectedKeywords = Array.isArray(card.expectedKeywords)
      ? card.expectedKeywords.filter(Boolean).slice(0, 5)
      : [];

    let formatted = answerText;
    // Pre-clean: remove OCR artifacts and normalize whitespace
    formatted = formatted.replace(/\s{3,}/g, ' ').replace(/\u25bc/g, '').trim();
    // Extract key takeaway (first meaningful sentence) for emphasis
    
    // Check if it's already got list tags, if not format it
    if (!formatted.includes('<ul') && !formatted.includes('<li') && !formatted.includes('<p')) {
      if (formatted.includes('\n') || formatted.includes('1.') || formatted.includes('•') || formatted.includes(' - ')) {
        const lines = formatted.split('\n');
        formatted = '<ul class="bf-answer-list" style="margin: 8px 0; padding-left: 20px; line-height: 1.5;">' + lines.map(line => {
          let l = line.trim();
          if (!l) return '';
          if (l.startsWith('•') || l.startsWith('-')) l = l.slice(1).trim();
          l = l.replace(/^\d+[\s.)-]/, '').trim();
          return `<li style="margin-bottom: 6px;">${l}</li>`;
        }).filter(Boolean).join('') + '</ul>';
      } else {
        const sentences = formatted.split(/(?<=[.!?])\s+/);
        if (sentences.length > 2) {
          formatted = '<ul class="bf-answer-list" style="margin: 8px 0; padding-left: 20px; line-height: 1.5;">' + sentences.map(s => `<li style="margin-bottom: 6px;">${s}</li>`).join('') + '</ul>';
        } else {
          formatted = `<p class="bf-answer-paragraph" style="margin: 8px 0; line-height: 1.5;">${formatted}</p>`;
        }
      }
    }

    // Aucun conseil fabriqué automatiquement : il risquait d'ajouter un seuil
    // imprécis à une carte dont le contenu était pourtant correct.
    const coachingTip = card.coachingTip || '';

    let keywordsHtml = '';
    if (expectedKeywords.length) {
      keywordsHtml = `
        <div class="bf-coach-keywords" style="margin-top: 8px; padding-top: 6px; border-top: 1px dashed var(--border); display: flex; flex-direction: column; gap: 4px;">
          <span class="bf-keyword-heading" style="font-size: 0.72rem; font-weight: bold; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px;"> Mots-clés attendus</span>
          <div class="bf-keyword-tags" style="display: flex; flex-wrap: wrap; gap: 4px;">
            ${expectedKeywords.map(k => `<span class="bf-keyword-tag" style="font-size: 0.72rem; background: var(--bg-body); border: 1px solid var(--border); color: var(--text); padding: 2px 7px; border-radius: 99px; font-weight: 500;">${esc(k)}</span>`).join('')}
          </div>
        </div>
      `;
    }

    let coachingHtml = '';
    if (coachingTip) {
      coachingHtml = `
        <div class="bf-coach-tip-box" style="margin-top: 8px; padding: 6px 10px; background: rgba(245, 158, 11, 0.06); border-left: 3px solid #f59e0b; border-radius: 0 6px 6px 0; font-size: 0.8rem;">
          <div class="bf-coach-tip-title" style="font-weight: 700; color: #d97706; margin-bottom: 2px; font-size: 0.75rem;"> Coaching EVC</div>
          <p class="bf-coach-tip-text" style="margin: 0; color: var(--text); line-height: 1.35;">${coachingTip}</p>
        </div>
      `;
    }

    return `
      <div class="bf-rich-answer" style="display: flex; flex-direction: column; gap: 4px;">
        <div class="bf-answer-body" style="color: var(--text); font-size: 0.92rem; line-height: 1.42;">${formatted}</div>
        ${keywordsHtml}
        ${coachingHtml}
      </div>
    `;
  }

  function renderClassicCard(card, slideIdx) {
    const chName = getChapterName(card.chapter);
    const typeLabels = { flash: 'Flashcard', synthesis: 'Synthèse', case: 'Cas clinique', reco: 'HAS' };
    const typeIcons = { flash: '', synthesis: '', case: '', reco: '' };
    const rangBadge = card.rang
      ? `<span class="bf-rang bf-rang-${String(card.rang).toLowerCase()}">Rang ${card.rang}</span>` : '';
    const chTag = chName ? `<span class="bf-card-chapter">${esc(chName)}</span>` : '';
    const tagsHtml = (card.tags || []).slice(0, 3).map(t => `<span class="bf-tag">${esc(t)}</span>`).join('');
    const progressDots = `<div class="bf-page-dots" aria-hidden="true"><span class="on"></span><span></span></div>`;

    return `
      <div class="bf-horiz-scroll" id="bfScroll-${slideIdx}">
        <!-- PAGE 1 : QUESTION -->
        <div class="bf-horiz-page page-1 bf-theme-classic">
          <div class="bf-bg-emoji" aria-hidden="true"></div>
          <article class="bf-card-content bf-card-shell">
            <header class="bf-card-hdr">
              <span class="bf-type-badge">${typeIcons[card.type] || ''} ${typeLabels[card.type] || 'Carte'}</span>
              ${rangBadge}
            </header>
            ${progressDots}
            <main class="bf-card-main">
              <p class="bf-question-text">${esc(card.question)}</p>
            </main>
            <footer class="bf-card-ftr">
              ${chTag}
              <button type="button" class="bf-action-reveal" data-bf-reveal="${slideIdx}">Révéler la réponse</button>
            </footer>
          </article>
        </div>
        <!-- PAGE 2 : RÉPONSE -->
        <div class="bf-horiz-page page-2 bf-theme-classic-back">
          <div class="bf-bg-emoji" aria-hidden="true"></div>
          <article class="bf-card-content bf-card-shell">
            <header class="bf-card-hdr">
              <span class="bf-type-badge"> Réponse</span>
              ${rangBadge}
            </header>
            <div class="bf-page-dots" aria-hidden="true"><span></span><span class="on"></span></div>
            <main class="bf-card-main scrollable">
              ${formatRichAnswer(card)}
            </main>
            <footer class="bf-card-ftr bf-answer-footer">
              <div class="bf-eval-buttons-inline">
                <button type="button" class="bf-eval-btn bf-eval-fail" onclick="BrainFeed.actionDontKnow()" aria-label="À revoir">✕ À revoir</button>
                <button type="button" class="bf-eval-btn bf-eval-pass" onclick="BrainFeed.actionKnow()" aria-label="Acquis">✓ Acquis</button>
              </div>
              <div class="bf-card-tags">${tagsHtml}</div>
              <span class="bf-swipe-left-hint">← Revoir la question</span>
            </footer>
          </article>
        </div>
      </div>`;
  }

  function renderMemoJour(card, slideIdx) {
    return `
      <div class="bf-horiz-scroll" id="bfScroll-${slideIdx}">
        <!-- PAGE 1 : ENONCE -->
        <div class="bf-horiz-page page-1 bf-theme-memo">
          <div class="bf-bg-emoji"></div>
          <article class="bf-card-content bf-card-shell">
            <header class="bf-card-hdr">
              <span class="bf-type-badge"> ${esc(card.title)}</span>
            </header>
            <div class="bf-page-dots" aria-hidden="true"><span class="on"></span><span></span></div>
            <main class="bf-card-main">
              <p class="bf-question-text">${esc(card.question)}</p>
            </main>
            <footer class="bf-card-ftr">
              <button type="button" class="bf-action-reveal" data-bf-reveal="${slideIdx}">Révéler la réponse</button>
            </footer>
          </article>
        </div>
        <!-- PAGE 2 : MNEMO -->
        <div class="bf-horiz-page page-2 bf-theme-memo-back">
          <div class="bf-bg-emoji" aria-hidden="true"></div>
          <article class="bf-card-content bf-card-shell">
            <header class="bf-card-hdr">
              <span class="bf-type-badge"> Rétention</span>
            </header>
            <div class="bf-page-dots" aria-hidden="true"><span></span><span class="on"></span></div>
            <main class="bf-card-main scrollable">
              ${formatRichAnswer(card)}
            </main>
            <footer class="bf-card-ftr bf-answer-footer">
              <div class="bf-eval-buttons-inline">
                <button type="button" class="bf-eval-btn bf-eval-fail" onclick="BrainFeed.actionDontKnow()" aria-label="À revoir">✕ À revoir</button>
                <button type="button" class="bf-eval-btn bf-eval-pass" onclick="BrainFeed.actionKnow()" aria-label="Acquis">✓ Acquis</button>
              </div>
              <span class="bf-swipe-left-hint">← Revoir l'énoncé</span>
            </footer>
          </article>
        </div>
      </div>`;
  }

  function renderCasChoc(card, slideIdx) {
    return `
      <div class="bf-horiz-scroll" id="bfScroll-${slideIdx}">
        <!-- PAGE 1 : CAS CLINIQUE -->
        <div class="bf-horiz-page page-1 bf-theme-choc">
          <article class="bf-card-content bf-card-shell bf-card-cas">
            <header class="bf-card-hdr">
              <span class="bf-type-badge"> CAS CLINIQUE EVC</span>
              ${card.timer ? `<span class="bf-choc-timer-chip"> ${card.timer}s</span>` : ''}
            </header>
            <main class="bf-card-main bf-cas-main">
              <div class="bf-cas-vignette">${esc(card.vignette)}</div>
              <div class="bf-cas-prompt">
                <span class="bf-cas-prompt-label"> QUESTION :</span>
                <p class="bf-cas-prompt-text">${esc(card.prompt || 'Quelle est votre conduite diagnostique et thérapeutique ?')}</p>
              </div>
            </main>
            <footer class="bf-card-ftr">
              <button type="button" class="bf-action-reveal bf-reveal-compact" data-bf-reveal="${slideIdx}" data-stop-timer="1">Révéler la réponse ➔</button>
            </footer>
          </article>
        </div>
        <!-- PAGE 2 : DIAGNOSTIC & CONDUITE -->
        <div class="bf-horiz-page page-2 bf-theme-choc-back">
          <article class="bf-card-content bf-card-shell bf-card-cas">
            <header class="bf-card-hdr">
              <span class="bf-type-badge"> Conduite attendue</span>
            </header>
            <main class="bf-card-main bf-cas-main">
              ${formatRichAnswer(card)}
            </main>
            <footer class="bf-card-ftr bf-answer-footer">
              <div class="bf-eval-buttons-inline">
                <button type="button" class="bf-eval-btn bf-eval-fail" onclick="BrainFeed.actionDontKnow()" aria-label="À revoir">✕ À revoir</button>
                <button type="button" class="bf-eval-btn bf-eval-pass" onclick="BrainFeed.actionKnow()" aria-label="Acquis">✓ Acquis</button>
              </div>
              <span class="bf-swipe-left-hint"> Revoir l'énoncé</span>
            </footer>
          </article>
        </div>
      </div>`;
  }

  function renderQuizFlash(card, slideIdx) {
    const opts = (card.options || []).map((o, i) =>
      `<button type="button" class="bf-quiz-opt" data-correct="${o.correct ? '1' : '0'}" data-idx="${i}">
        <span class="bf-quiz-letter">${['A', 'B', 'C', 'D'][i]}</span>
        <span class="bf-quiz-opt-text">${esc(o.text)}</span>
        <span class="bf-quiz-feedback"></span>
      </button>`
    ).join('');

    return `
      <div class="bf-horiz-scroll" id="bfScroll-${slideIdx}">
        <!-- PAGE 1 : QUESTIONS/CHOIX -->
        <div class="bf-horiz-page page-1 bf-theme-quiz">
          <article class="bf-card-content bf-card-shell bf-card-quiz">
            <header class="bf-card-hdr">
              <span class="bf-type-badge"> QUIZ FLASH</span>
            </header>
            <main class="bf-card-main bf-quiz-main">
              <h2 class="bf-quiz-q">${esc(card.question)}</h2>
              <div class="bf-quiz-options">${opts}</div>
            </main>
            <footer class="bf-card-ftr">
              <button type="button" class="bf-action-reveal bf-reveal-compact" data-bf-reveal="${slideIdx}">Révéler la réponse ➔</button>
            </footer>
          </article>
        </div>
        <!-- PAGE 2 : EXPLICATION -->
        <div class="bf-horiz-page page-2 bf-theme-quiz-back">
          <article class="bf-card-content bf-card-shell bf-card-quiz">
            <header class="bf-card-hdr">
              <span class="bf-type-badge"> Explication</span>
            </header>
            <main class="bf-card-main bf-quiz-main">
              ${formatRichAnswer(card)}
            </main>
            <footer class="bf-card-ftr">
              <span class="bf-swipe-left-hint"> Revoir la question</span>
            </footer>
          </article>
        </div>
      </div>`;
  }

  function renderChiffreCle(card, slideIdx) {
    const displayVal = Number.isInteger(card.value) ? card.value : card.value.toFixed(1).replace('.', ',');
    return `
      <div class="bf-horiz-scroll" id="bfScroll-${slideIdx}">
        <!-- PAGE 1 : QUESTION -->
        <div class="bf-horiz-page page-1 bf-theme-stat">
          <div class="bf-bg-emoji"></div>
          <article class="bf-card-content bf-card-shell">
            <header class="bf-card-hdr">
              <span class="bf-type-badge"> CHIFFRE CLÉ</span>
            </header>
            <main class="bf-card-main">
              ${card.video ? `<div class="bf-media-container"><video src="${card.video}" controls muted loop playsinline></video></div>` : ''}
              ${!card.video && card.image ? `<div class="bf-media-container"><img src="${card.image}" alt=""></div>` : ''}
              <p class="bf-question-text" style="font-size: 1.05rem; margin-top: 8px;">${esc(card.line)}</p>
            </main>
            <footer class="bf-card-ftr">
              <button type="button" class="bf-action-reveal" data-bf-reveal="${slideIdx}">Révéler la réponse ➔</button>
            </footer>
          </article>
        </div>
        <!-- PAGE 2 : RÉPONSE -->
        <div class="bf-horiz-page page-2 bf-theme-stat">
          <div class="bf-bg-emoji"></div>
          <article class="bf-card-content bf-card-shell">
            <header class="bf-card-hdr">
              <span class="bf-type-badge"> Valeur</span>
            </header>
            <main class="bf-card-main">
              ${card.video ? `<div class="bf-media-container"><video src="${card.video}" controls muted loop playsinline></video></div>` : ''}
              ${!card.video && card.image ? `<div class="bf-media-container"><img src="${card.image}" alt=""></div>` : ''}
              <div class="bf-stat-number-wrap">
                <span class="bf-stat-number" data-target="${card.value}">${displayVal}</span>
                <span class="bf-stat-unit">${esc(card.unit)}</span>
              </div>
            </main>
            <footer class="bf-card-ftr">
              <span class="bf-stat-source">${esc(card.source)}</span>
              <span class="bf-swipe-left-hint"> Revoir la question</span>
            </footer>
          </article>
        </div>
      </div>`;
  }

  function renderCitation(card, slideIdx) {
    return `
      <div class="bf-horiz-scroll" id="bfScroll-${slideIdx}">
        <!-- PAGE 1 : CITATION -->
        <div class="bf-horiz-page page-1 bf-theme-quote">
          <div class="bf-bg-emoji"></div>
          <article class="bf-card-content bf-card-shell">
            <header class="bf-card-hdr">
              <span class="bf-type-badge">CITATION</span>
            </header>
            <main class="bf-card-main">
              <div class="bf-quote-mark">“</div>
              <blockquote class="bf-quote-text" style="font-size: 1.15rem;">${esc(card.text)}</blockquote>
            </main>
            <footer class="bf-card-ftr">
              <button type="button" class="bf-action-reveal" data-bf-reveal="${slideIdx}">Révéler la réponse ➔</button>
            </footer>
          </article>
        </div>
        <!-- PAGE 2 : RÉPONSE -->
        <div class="bf-horiz-page page-2 bf-theme-quote">
          <div class="bf-bg-emoji"></div>
          <article class="bf-card-content bf-card-shell">
            <header class="bf-card-hdr">
              <span class="bf-type-badge">Auteur</span>
            </header>
            <main class="bf-card-main">
              <blockquote class="bf-quote-text" style="font-size: 1.1rem; margin-bottom: 12px;">${esc(card.text)}</blockquote>
              <cite class="bf-quote-author">— ${esc(card.author)}</cite>
            </main>
            <footer class="bf-card-ftr">
              <span class="bf-swipe-left-hint"> Revoir la citation</span>
            </footer>
          </article>
        </div>
      </div>`;
  }

  function renderPiegeExam(card, slideIdx) {
    return `
      <div class="bf-horiz-scroll" id="bfScroll-${slideIdx}">
        <!-- PAGE 1 : LE PIEGE -->
        <div class="bf-horiz-page page-1 bf-theme-trap">
          <div class="bf-bg-emoji"></div>
          <article class="bf-card-content bf-card-shell">
            <header class="bf-card-hdr">
              <span class="bf-type-badge"> ERREUR FRÉQUENTE</span>
            </header>
            <main class="bf-card-main">
              <div class="bf-trap-wrong">
                <span class="bf-trap-x">✕</span>
                <p>${esc(card.trap)}</p>
              </div>
              <p class="bf-trap-prompt"> Pourquoi est-ce une erreur et comment la corriger ?</p>
            </main>
            <footer class="bf-card-ftr">
              <button type="button" class="bf-action-reveal" data-bf-reveal="${slideIdx}">Révéler la réponse ➔</button>
            </footer>
          </article>
        </div>
        <!-- PAGE 2 : RECTIFICATION -->
        <div class="bf-horiz-page page-2 bf-theme-trap-back">
          <div class="bf-bg-emoji"></div>
          <article class="bf-card-content bf-card-shell">
            <header class="bf-card-hdr">
              <span class="bf-type-badge"> À retenir</span>
            </header>
            <main class="bf-card-main scrollable">
              ${formatRichAnswer(card)}
              ${card.video ? `<div class="bf-media-container"><video src="${card.video}" controls muted playsinline></video></div>` : ''}
              ${!card.video && card.image ? `<div class="bf-media-container"><img src="${card.image}" alt=""></div>` : ''}
            </main>
            <footer class="bf-card-ftr bf-answer-footer">
              <div class="bf-eval-buttons-inline">
                <button type="button" class="bf-eval-btn bf-eval-fail" onclick="BrainFeed.actionDontKnow()" aria-label="À revoir">✕ À revoir</button>
                <button type="button" class="bf-eval-btn bf-eval-pass" onclick="BrainFeed.actionKnow()" aria-label="Acquis">✓ Acquis</button>
              </div>
              <span class="bf-swipe-left-hint"> Revoir le piège</span>
            </footer>
          </article>
        </div>
      </div>`;
  }

  function syncSlideMedia(slide, active = true) {
    if (!slide) return;
    const isReel = !!slide.querySelector('.bf-reel-single-page');
    const scroller = slide.querySelector('.bf-horiz-scroll');
    const pages = [...slide.querySelectorAll('.bf-horiz-page')];
    const pageIndex = scroller
      ? Math.round(scroller.scrollLeft / Math.max(1, scroller.clientWidth))
      : 0;
    const visiblePage = pages[Math.max(0, Math.min(pageIndex, pages.length - 1))];

    slide.querySelectorAll('video').forEach(video => {
      try {
        if (!video.getAttribute('src') && video.dataset.src) {
          video.src = video.dataset.src;
        }
      } catch (_) {}

      // FOR REELS: If slide is active, it IS visible!
      const isVisible = isReel ? true : (visiblePage && visiblePage.contains(video));

      if (!active || !isVisible) {
        try { video.pause(); } catch (_) {}
        return;
      }

      try {
        video.playsInline = true;
        video.setAttribute('playsinline', '');
        video.setAttribute('webkit-playsinline', '');
        video.setAttribute('x5-playsinline', '');
        
        // Autoplay on mobile: start muted if unmuted playback is rejected
        video.muted = !isSoundEnabled;
        const p = video.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            video.muted = true;
            video.play().catch(() => {});
          });
        }
      } catch (_) {}
    });

    slide.querySelectorAll('img[src]').forEach(img => {
      if (!img.complete || img.naturalWidth === 0) {
        try { img.loading = 'eager'; img.decode?.().catch(() => {}); } catch (_) {}
      }
    });
  }

  function bindSlideInteractions(slide, card, slideIdx) {
    const horizontalScroller = slide.querySelector('.bf-horiz-scroll');
    if (horizontalScroller) {
      let mediaFrame = 0;
      horizontalScroller.addEventListener('scroll', () => {
        if (mediaFrame) cancelAnimationFrame(mediaFrame);
        mediaFrame = requestAnimationFrame(() => syncSlideMedia(slide, slide.classList.contains('bf-slide-active')));
      }, { passive: true });
    }
    slide.querySelectorAll('[data-bf-reveal]').forEach(btn => {
      btn.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (btn.dataset.stopTimer === '1') stopCasChocTimer(slideIdx);
        const scroller = slide.querySelector('.bf-horiz-scroll');
        if (!scroller) return;
        const target = Math.max(scroller.clientWidth, scroller.scrollWidth - scroller.clientWidth);
        haptic(7);
        // scrollTo est plus déterministe que scrollBy après un rerender du feed.
        try { scroller.scrollTo({ left: target, behavior: motionOK() ? 'smooth' : 'auto' }); }
        catch (_) { scroller.scrollLeft = target; }
        slide.dataset.revealed = '1';
        requestAnimationFrame(() => {
          if (scroller.scrollLeft < Math.min(8, target)) scroller.scrollLeft = target;
        });
        setTimeout(() => syncSlideMedia(slide, true), motionOK() ? 360 : 0);
      });
    });

    const memoBtn = slide.querySelector('.bf-memo-reveal-btn');
    if (memoBtn) {
      memoBtn.addEventListener('click', () => {
        const panel = slide.querySelector('.bf-panel-memo');
        panel.dataset.revealed = '1';
        panel.classList.add('revealed');
        memoBtn.style.display = 'none';
        slide.dataset.revealed = '1';
        haptic(7);
      });
    }

    const chocReveal = slide.querySelector('.bf-choc-reveal');
    if (chocReveal) {
      chocReveal.addEventListener('click', () => {
        slide.querySelector('.bf-choc-answer')?.classList.remove('hidden');
        chocReveal.style.display = 'none';
        stopCasChocTimer(slideIdx);
        slide.dataset.revealed = '1';
        haptic(7);
      });
    }

    const trapBtn = slide.querySelector('.bf-trap-reveal');
    if (trapBtn) {
      trapBtn.addEventListener('click', () => {
        slide.querySelector('.bf-trap-right')?.classList.remove('hidden');
        trapBtn.style.display = 'none';
        slide.dataset.revealed = '1';
        haptic(7);
      });
    }

    slide.querySelectorAll('.bf-quiz-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        if (slide.dataset.quizDone === '1') return;
        const correct = btn.dataset.correct === '1';
        btn.classList.add(correct ? 'bf-quiz-correct' : 'bf-quiz-wrong');
        const fb = btn.querySelector('.bf-quiz-feedback');
        if (fb) fb.textContent = correct ? '✓' : '✕';
        slide.querySelectorAll('.bf-quiz-opt').forEach(b => {
          if (b.dataset.correct === '1') b.classList.add('bf-quiz-correct');
          b.disabled = true;
        });
        slide.querySelector('.bf-quiz-expl')?.classList.remove('hidden');
        slide.dataset.quizDone = '1';
        slide.dataset.revealed = '1';
        haptic(correct ? 12 : [18, 35, 18]);
        completeCard(card, correct, true);
      });
    });

    setupDoubleTap(slide, slideIdx);
  }

  function setupDoubleTap(slide, slideIdx) {
    let lastTap = 0;
    slide.addEventListener('pointerup', (e) => {
      if (e.target.closest('button') || e.target.closest('.bf-quiz-opt')) return;
      const now = Date.now();
      const delay = now - lastTap;
      if (delay < 300 && delay > 0) {
        triggerDoubleTapHeart(slide, slideIdx);
        lastTap = 0;
        return;
      }
      lastTap = now;
    }, { passive: true });
  }

  function triggerDoubleTapHeart(slide, slideIdx) {
    // Créer le cœur animé
    let heart = slide.querySelector('.bf-doubletap-heart');
    if (!heart) {
      heart = document.createElement('div');
      heart.className = 'bf-doubletap-heart';
      heart.innerHTML = '';
      slide.appendChild(heart);
    }
    
    // Jouer son Ding
    playSound('ding');
    
    // Forcer le reflow
    heart.classList.remove('animate');
    void heart.offsetWidth;
    heart.classList.add('animate');
    
    // Action favori
    actionFavForIdx(slideIdx, true);
  }

  function startCasChocTimer(slideIdx, seconds) {
    stopCasChocTimer(slideIdx);
    let left = seconds;
    const tick = () => {
      const feed = document.getElementById('bfFeed');
      const slide = feed?.querySelector(`.bf-slide[data-idx="${slideIdx}"]`);
      if (!slide) return;
      const el = slide.querySelector('.bf-choc-time');
      const ring = slide.querySelector('.bf-choc-ring-fg');
      if (el) el.textContent = left;
      if (ring) {
        const pct = left / seconds;
        ring.style.strokeDashoffset = `${(1 - pct) * 100}`;
      }
      if (left <= 0) {
        slide.querySelector('.bf-croq-question')?.classList.add('bf-choc-pulse');
        return;
      }
      left--;
      activeTimers.set(slideIdx, setTimeout(tick, 1000));
    };
    tick();
  }

  function stopCasChocTimer(slideIdx) {
    const t = activeTimers.get(slideIdx);
    if (t) clearTimeout(t);
    activeTimers.delete(slideIdx);
  }

  function animateStatNumber(slide) {
    const num = slide.querySelector('.bf-stat-number');
    if (!num || num.dataset.animated === '1') return;
    num.dataset.animated = '1';
    const target = parseFloat(num.dataset.target);
    if (!motionOK()) {
      num.textContent = Number.isInteger(target) ? target : target.toFixed(1).replace('.', ',');
      return;
    }
    const isFloat = !Number.isInteger(target);
    let start = 0;
    const dur = 900;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      const v = target * ease;
      num.textContent = isFloat ? v.toFixed(1).replace('.', ',') : Math.round(v);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function renderSlides() {
    const feed = document.getElementById('bfFeed');
    if (!feed) return;
    feed.innerHTML = '';
    const end = Math.min(idx + BATCH_SIZE, deck.length);
    for (let i = idx; i < end; i++) {
      const slide = renderSlide(deck[i], i);
      feed.appendChild(slide);
    }
    renderedRange = { start: idx, end: end };
    setupObserver();
    updateHeader();
    highlightActiveSlide(feed);
  }

  function setupObserver() {
    if (observer) observer.disconnect();
    const feed = document.getElementById('bfFeed');
    if (!feed) return;

    observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        // Pause videos when off-screen
        if (!entry.isIntersecting) {
          syncSlideMedia(entry.target, false);
          return;
        }
        if (entry.intersectionRatio > 0.55) {
          const slideIdx = parseInt(entry.target.dataset.idx, 10);
          if (!isNaN(slideIdx) && slideIdx !== idx) {
            stopCasChocTimer(idx);
            idx = slideIdx;
            updateHeader();
            highlightActiveSlide(feed);
            if (idx >= renderedRange.end - 2) loadMoreSlides();
          }
          const type = entry.target.dataset.type;
          if (type === 'cas_choc') {
            const card = deck[slideIdx];
            if (card) startCasChocTimer(slideIdx, card.timer || 30);
          }
          if (type === 'chiffre_cle') animateStatNumber(entry.target);
          // Une seule vidéo est décodée : la page horizontale réellement visible.
          syncSlideMedia(entry.target, true);
        }
      });
    }, { root: feed, threshold: [0, 0.6] });

    feed.querySelectorAll('.bf-slide').forEach(slide => observer.observe(slide));
  }

  function loadMoreSlides() {
    const feed = document.getElementById('bfFeed');
    if (!feed) return;
    const end = Math.min(renderedRange.end + BATCH_SIZE, deck.length);
    const fragment = document.createDocumentFragment();
    const appended = [];
    for (let i = renderedRange.end; i < end; i++) {
      const slide = renderSlide(deck[i], i);
      fragment.appendChild(slide);
      appended.push(slide);
    }
    feed.appendChild(fragment);
    appended.forEach(slide => observer.observe(slide));
    renderedRange.end = end;
  }

  function highlightActiveSlide(feed) {
    if (!feed) feed = document.getElementById('bfFeed');
    if (!feed) return;
    feed.querySelectorAll('.bf-slide').forEach(s => {
      const on = parseInt(s.dataset.idx, 10) === idx;
      s.classList.toggle('bf-slide-active', on);
      syncSlideMedia(s, on);
    });
    updateActionRail();
  }

  function checkAchievements() {
    const unlocked = loadAchievements();
    const stats = loadStats();
    const snapshot = {
      streak: stats.streak,
      dailyDone: stats.dailyDone,
      totalCards: stats.totalCards,
      _sessionCombo10: sessionCombo10Unlocked
    };
    const newly = [];
    ACHIEVEMENTS.forEach(a => {
      if (!unlocked.includes(a.id) && a.check(snapshot)) {
        unlocked.push(a.id);
        newly.push(a);
      }
    });
    if (newly.length) {
      saveAchievements(unlocked);
      renderAchievementBadges();
      const first = newly[0];
      showToast(`${first.icon} Badge : ${first.title}`);
      showAchievementToast(newly);
    }
  }

  function showAchievementToast(badges) {
    let el = document.getElementById('bfAchievementPop');
    if (!el) {
      el = document.createElement('div');
      el.id = 'bfAchievementPop';
      el.className = 'bf-achievement-pop';
      document.getElementById('vFeed')?.appendChild(el);
    }
    el.innerHTML = badges.map(b =>
      `<div class="bf-achievement-pop-item"><span class="bf-ach-icon">${b.icon}</span><div><strong>${esc(b.title)}</strong><span>${esc(b.desc)}</span></div></div>`
    ).join('');
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 3200);
  }

  function renderAchievementBadges() {
    const tray = document.getElementById('bfAchTray');
    if (!tray) return;
    const unlocked = new Set(loadAchievements());
    tray.innerHTML = ACHIEVEMENTS.map(a => {
      const on = unlocked.has(a.id);
      return `<button type="button" class="bf-ach-badge ${on ? 'unlocked' : 'locked'}" title="${esc(a.title)} — ${esc(a.desc)}" aria-label="${esc(a.title)}">${a.icon}</button>`;
    }).join('');
  }

  function ensureFeedChrome() {
    const header = document.querySelector('#vFeed .bf-header');
    if (!header) return;
    header.classList.add('bf-header-enhanced');
    if (!document.getElementById('bfDailyGoal')) {
      const goalWrap = document.createElement('div');
      goalWrap.className = 'bf-daily-goal';
      goalWrap.id = 'bfDailyGoal';
      goalWrap.innerHTML = `
      <div class="bf-daily-goal-label">
        <span>Objectif du jour</span>
        <span id="bfCounterGoal">0 / ${DAILY_GOAL}</span>
      </div>
      <div class="bf-daily-goal-track"><div class="bf-daily-goal-fill" id="bfDailyGoalFill"></div></div>`;
      header.appendChild(goalWrap);

      const achTray = document.createElement('div');
      achTray.id = 'bfAchTray';
      achTray.className = 'bf-ach-tray';
      achTray.setAttribute('aria-label', 'Badges');
      header.appendChild(achTray);
    }

    const streakEl = document.getElementById('bfStreak');
    if (streakEl) streakEl.classList.add('bf-streak-fire');

    let comboCanvas = document.getElementById('bfComboConfetti');
    if (!comboCanvas) {
      comboCanvas = document.createElement('canvas');
      comboCanvas.id = 'bfComboConfetti';
      comboCanvas.className = 'bf-combo-confetti-canvas';
      document.getElementById('vFeed')?.appendChild(comboCanvas);
    }
    renderAchievementBadges();
  }

  function updateHeader() {
    const position = document.getElementById('pulsePosition');
    if (position) position.textContent = deck.length ? `${idx + 1} / ${deck.length}` : 'Aucune publication';
    const topic = document.getElementById('pulseTopic');
    if (topic) topic.textContent = getChapterName(deck[idx]?.chapter) || 'Révision transversale';
    const previous = document.getElementById('pulsePrevious');
    const next = document.getElementById('pulseNext');
    if (previous) previous.disabled = idx === 0;
    if (next) next.disabled = !deck.length || idx >= deck.length - 1;
    const counter = document.getElementById('bfCounter');
    const progressBar = document.getElementById('bfProgress');
    const goalFill = document.getElementById('bfDailyGoalFill');
    const counterGoal = document.getElementById('bfCounterGoal');
    const pointsEl = document.getElementById('bfPoints');
    const streakEl = document.getElementById('bfStreak');
    const comboEl = document.getElementById('bfComboBadge');

    const pct = Math.min(100, (dailyDone / DAILY_GOAL) * 100);
    if (counter) counter.textContent = `${dailyDone} / ${DAILY_GOAL}`;
    if (counterGoal) counterGoal.textContent = `${dailyDone} / ${DAILY_GOAL}`;
    if (progressBar) progressBar.style.width = `${pct}%`;
    if (goalFill) {
      goalFill.style.width = `${pct}%`;
      goalFill.classList.toggle('bf-goal-complete', dailyDone >= DAILY_GOAL);
    }
    const path = globalThis.RevisionPath?.stats();
    if (pointsEl) pointsEl.textContent = `${path?.total ?? points} XP`;
    if (streakEl) {
      streakEl.innerHTML = `<span class="bf-fire-emoji" aria-hidden="true"></span><span class="bf-streak-num">${path?.streak ?? streak}</span>`;
      streakEl.classList.toggle('bf-streak-hot', (path?.streak ?? streak) >= 3);
      streakEl.classList.toggle('bf-streak-mega', streak >= 10);
    }
    if (comboEl) {
      comboEl.textContent = combo >= 2 ? `x${combo}` : '';
      comboEl.classList.toggle('visible', combo >= 2);
      comboEl.classList.toggle('bf-combo-on-fire', combo >= COMBO_CONFETTI_AT);
    }
  }

  function completeCard(card, correct, fromQuiz = false) {
    if (!card || completedCardIds.has(card.id)) return false;
    completedCardIds.add(card.id);
    globalThis.RevisionPath?.award('carte-'+card.id,correct?2:1);
    if (card.srsKey) updateSRS(card, correct);

    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    const stats = loadStats();
    freshFeedDay(stats);
    if (stats.lastStudyDay !== today) {
      stats.streak = stats.lastStudyDay === yesterday ? (stats.streak || 0) + 1 : 1;
      stats.lastStudyDay = today;
    }
    streak = stats.streak || 1;
    dailyDone = Math.min(DAILY_GOAL, (stats.dailyDone || 0) + 1);
    stats.dailyDone = dailyDone;
    stats.totalCards = (stats.totalCards || 0) + 1;
    stats.correctCards = (stats.correctCards || 0) + (correct ? 1 : 0);
    stats.activityByDay = stats.activityByDay || {};
    const key = new Date().toISOString().slice(0, 10);
    stats.activityByDay[key] = (stats.activityByDay[key] || 0) + 1;

    if (correct) {
      combo++;
      if (fromQuiz) quizCombo++;
      const bonus = 10 + Math.min(combo * 2, 24);
      points += bonus;
      playSound('ding');
      showCombo();
      if (combo === COMBO_CONFETTI_AT) {
        sessionCombo10Unlocked = true;
        launchConfetti('bfComboConfetti');
        showToast(` COMBO x${combo} !`);
      }
    } else {
      combo = 0;
      quizCombo = 0;
      playSound('buzz');
    }
    stats.points = points;
    saveStats(stats);
    checkAchievements();
    if (dailyDone >= DAILY_GOAL) checkDailyGoal();
    updateHeader();
    return true;
  }

  function activeSlide() {
    return document.getElementById('bfFeed')?.querySelector(`.bf-slide[data-idx="${idx}"]`);
  }

  function requireRevealed(card) {
    const slide = activeSlide();
    if (card.type === 'quiz_flash') {
      showToast('Choisis une réponse sur la carte');
      return false;
    }
    if (!slide?.dataset.revealed) {
      showToast('Révèle d’abord la réponse, puis auto-évalue-toi');
      return false;
    }
    return true;
  }

  function actionKnow() {
    const card = deck[idx];
    if (!card) return;
    if (!requireRevealed(card) || completedCardIds.has(card.id)) return;
    if (!completeCard(card, true)) return;
    activeSlide()?.classList.add('bf-feedback-success');
    haptic(14);
    showToast(combo >= COMBO_BONUS_AT ? ` COMBO x${combo} !` : `+${10 + Math.min(combo * 2, 24)} pts`);
    scrollToNext();
  }

  function actionDontKnow() {
    const card = deck[idx];
    if (!card) return;
    if (!requireRevealed(card) || completedCardIds.has(card.id)) return;
    if (!completeCard(card, false)) return;
    activeSlide()?.classList.add('bf-feedback-review');
    haptic([18, 35, 18]);
    showToast('Programmé pour une nouvelle révision');
    scrollToNext();
  }

  function updateActionRail() {
    const btn = document.getElementById('bfFavAction');
    if (!btn) return;
    const card = deck[idx];
    const saved = !!card && loadFavs().includes(card.id);
    btn.classList.toggle('is-saved', saved);
    btn.setAttribute('aria-label', saved ? 'Retirer cette carte des favoris' : 'Garder cette carte');
    const label = btn.querySelector('span');
    if (label) label.textContent = saved ? 'Gardé' : 'Garder';
  }

  function actionFavForIdx(slideIdx, forceSave = false) {
    const card = deck[slideIdx];
    if (!card) return;
    const favs = loadFavs();
    const alreadySaved = favs.includes(card.id);
    if (!alreadySaved) {
      favs.push(card.id);
      saveFavs(favs);
    } else if (!forceSave) {
      favs.splice(favs.indexOf(card.id), 1);
      saveFavs(favs);
    }
    updateActionRail();
    haptic(9);
    showToast(alreadySaved && !forceSave ? 'Retiré des favoris' : ' Gardé pour plus tard');
  }

  function actionFav() {
    actionFavForIdx(idx);
  }

  function moveBy(direction) {
    const feed = document.getElementById('bfFeed');
    if (!feed || !deck.length) return;
    const target = idx + direction;
    if (target < 0 || target >= deck.length) {
      showToast(target < 0 ? 'Première publication' : 'Sélection terminée · explore une autre rubrique');
      return;
    }
    let slide = feed.querySelector(`.bf-slide[data-idx="${target}"]`);
    if (!slide) {
      idx = target;
      renderSlides();
      slide = feed.querySelector(`.bf-slide[data-idx="${target}"]`);
    }
    if (slide) feed.scrollTo({top: feed.scrollTop + slide.getBoundingClientRect().top - feed.getBoundingClientRect().top, behavior: motionOK() ? 'smooth' : 'auto'});
  }

  function scrollToNext() { moveBy(1); }

  function showCombo() {
    if (combo < 3) return;
    const feed = document.getElementById('bfFeed');
    if (!feed) return;
    let comboEl = feed.querySelector('.bf-combo-float');
    if (!comboEl) {
      comboEl = document.createElement('div');
      comboEl.className = 'bf-combo-float';
      feed.appendChild(comboEl);
    }
    comboEl.textContent = combo >= COMBO_BONUS_AT ? ` MEGA x${combo}` : `COMBO x${combo}`;
    comboEl.classList.remove('bf-combo-mega');
    if (combo >= COMBO_BONUS_AT) comboEl.classList.add('bf-combo-mega');
    comboEl.classList.add('show');
    setTimeout(() => comboEl.classList.remove('show'), combo >= COMBO_BONUS_AT ? 1400 : 900);
  }

  function updateSRS(card, correct) {
    const srs = loadSRS();
    const entry = srs[card.srsKey] || { ease: 2.5, interval: 0, nextReview: 0 };
    if (correct) {
      entry.interval = entry.interval === 0 ? 1 : Math.round(entry.interval * entry.ease);
      entry.ease = Math.max(1.3, entry.ease + 0.1);
    } else {
      entry.interval = 0;
      entry.ease = Math.max(1.3, entry.ease - 0.2);
    }
    entry.nextReview = Date.now() + entry.interval * 86400000;
    srs[card.srsKey] = entry;
    saveSRS(srs);
  }

  function updateStats() {
    const stats = loadStats();
    stats.points = points;
    stats.dailyDone = dailyDone;
    stats.streak = streak;
    stats.lastDay = new Date().toDateString();
    if (stats.totalCards == null) stats.totalCards = 0;
    saveStats(stats);
  }

  function showToast(msg) {
    const t = document.getElementById('bfToast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2200);
  }

  function shareCard(slideIdx = idx) {
    const card = deck[slideIdx];
    if (!card) return;
    let text = '';
    if (card.type === 'citation') text = card.text + '\n— ' + card.author;
    else if (card.type === 'chiffre_cle') text = `${card.value}${card.unit} — ${card.line}`;
    else if (card.type === 'piege_exam') text = `Piège: ${card.trap}\n\n${card.explain}`;
    else if (card.type === 'memo_jour') text = `${card.question}\n\n${card.mnemonic}`;
    else if (card.type === 'cas_choc') text = `${card.vignette}\n\n→ ${card.diagnosis}`;
    else if (card.type === 'quiz_flash') text = `${card.question}\n\n${card.explanation}`;
    else text = `${card.question || card.trap || ''}\n\n${card.answer || card.explain || card.detail || ''}`;
    const payload = text + '\n\n— Gériatrie App BrainFeed';
    if (navigator.share) {
      navigator.share({ title: 'BrainFeed Gériatrie', text: payload }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(payload).then(() => showToast(' Copié pour partage'));
    }
  }

  function onKeyDown(e) {
    if (!document.getElementById('vFeed')?.classList.contains('active')) return;
    if (e.key === 'Escape') {
      const sheet = document.getElementById('bfPlaylistSheet');
      if (sheet && sheet.classList.contains('is-open')) {
        e.preventDefault();
        closePlaylistSheet();
        return;
      }
    }
    if (e.target?.closest?.('input,textarea,select,button,a,[contenteditable="true"]') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); moveBy(1); }
    else if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); moveBy(-1); }
    else if (e.key === 'f') actionFav();
    else if (e.key === ' ') {
      const reveal = activeSlide()?.querySelector('[data-bf-reveal],.bf-memo-reveal,.bf-choc-reveal,.bf-trap-reveal');
      if (reveal) { e.preventDefault(); reveal.click(); }
    }
  }

  function launchConfetti(canvasId = 'bfConfetti') {
    if (!motionOK()) return;
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#22D3EE', '#34D399', '#FBBF24', '#F472B6', '#60A5FA', '#FB7185'];
    const pieces = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      r: 4 + Math.random() * 6,
      c: colors[Math.floor(Math.random() * colors.length)],
      vx: -2 + Math.random() * 4,
      vy: 2 + Math.random() * 5,
      rot: Math.random() * 360,
      vr: -8 + Math.random() * 16
    }));
    let frame = 0;
    const maxFrames = 180;
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > canvas.height) p.y = -10;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.4);
        ctx.restore();
      });
      frame++;
      if (frame < maxFrames) requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    draw();
  }

  function checkDailyGoal() {
    if (dailyDone < DAILY_GOAL) return;
    const stats = loadStats();
    const today = new Date().toDateString();
    if (stats.goalCelebratedDate === today) return;
    stats.goalCelebratedDate = today;
    globalThis.RevisionPath?.award('objectif-cartes',50);
    points += 50;
    stats.points = points;
    saveStats(stats);
    showBfCelebration();
  }

  function showBfCelebration() {
    let cel = document.querySelector('.bf-celebration');
    if (!cel) {
      cel = document.createElement('div');
      cel.className = 'bf-celebration';
      cel.innerHTML = `
        <canvas id="bfConfetti" class="bf-confetti-canvas"></canvas>
        <div class="bf-celebration-inner">
          <h2> Objectif du jour !</h2>
          <p>${DAILY_GOAL} cartes · +50 XP</p>
          <p class="bf-celebration-sub">Toucher pour continuer</p>
        </div>`;
      cel.onclick = () => cel.classList.remove('show');
      document.body.appendChild(cel);
    }
    cel.classList.add('show');
    requestAnimationFrame(() => launchConfetti('bfConfetti'));
    checkAchievements();
    updateHeader();
  }

  function init() {
    try {
      const stored = localStorage.getItem('bf_session');
      if (['mix', 'flash', 'cas', 'pieges', 'visual'].includes(stored)) activeSession = stored;
    } catch (_) {}
    deck = buildDeck();
    idx = 0;
    combo = 0;
    quizCombo = 0;
    completedCardIds = new Set();
    sessionCombo10Unlocked = false;
    ensureFeedChrome();
    updateSessionChrome();
    renderSlides();
    highlightActiveSlide();
    document.addEventListener('keydown', onKeyDown);

    const feed = document.getElementById('bfFeed');
    if (feed) {
      if (feedScrollHandler) feed.removeEventListener('scroll', feedScrollHandler);
      feedScrollHandler = () => {
        const scrollBottom = feed.scrollHeight - feed.scrollTop - feed.clientHeight;
        if (scrollBottom < feed.clientHeight && renderedRange.end < deck.length) loadMoreSlides();
      };
      feed.addEventListener('scroll', feedScrollHandler, { passive: true });
    }

    let comboBadge = document.getElementById('bfComboBadge');
    if (!comboBadge) {
      const bar = document.querySelector('.bf-stats-bar');
      if (bar) {
        comboBadge = document.createElement('span');
        comboBadge.id = 'bfComboBadge';
        comboBadge.className = 'bf-combo-header';
        bar.appendChild(comboBadge);
      }
    }
  }

  function destroy() {
    document.querySelectorAll('#bfFeed video').forEach(video => video.pause());
    if (observer) observer.disconnect();
    activeTimers.forEach(t => clearTimeout(t));
    activeTimers.clear();
    document.removeEventListener('keydown', onKeyDown);
    closePlaylistSheet();
    const feed = document.getElementById('bfFeed');
    if (feed && feedScrollHandler) feed.removeEventListener('scroll', feedScrollHandler);
    feedScrollHandler = null;
  }

  /* ═══════════════════════════════════════════════════════════════
     PLAYLIST BOTTOM SHEET CONTROLLER (OPTION 1 — 100% IMMERSIF)
     ═══════════════════════════════════════════════════════════════ */

  function openPlaylistSheet(e) {
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    sheetSelectedPlaylist = activePlaylist;
    renderPlaylistSheet();
    const sheet = document.getElementById('bfPlaylistSheet');
    const backdrop = document.getElementById('bfPlaylistBackdrop');
    if (sheet) sheet.classList.add('is-open');
    if (backdrop) backdrop.classList.add('is-open');
  }

  function closePlaylistSheet() {
    const sheet = document.getElementById('bfPlaylistSheet');
    const backdrop = document.getElementById('bfPlaylistBackdrop');
    if (sheet) sheet.classList.remove('is-open');
    if (backdrop) backdrop.classList.remove('is-open');
  }

  function selectSheetTab(pId) {
    sheetSelectedPlaylist = pId || 'all';
    renderPlaylistSheet();
  }

  function applyPlaylist(pId) {
    activePlaylist = pId || 'all';
    deck = buildDeck();
    idx = 0;
    renderSlides();
    const feed = document.getElementById('bfFeed');
    if (feed) feed.scrollTop = 0;
    closePlaylistSheet();
    const pDef = PLAYLIST_DEFS.find(p => p.id === activePlaylist) || PLAYLIST_DEFS[0];
    showToast(`Playlist : ${pDef.icon} ${pDef.label} (${deck.length} vidéos)`);
  }

  function jumpToReel(cardId) {
    const pools = buildSpecialPools();
    const allVideos = pools.visualExplanations.filter(card => card.isVideo || /\.mp4($|\?)/i.test(card.media || card.video || ''));
    const targetCard = allVideos.find(c => c.id === cardId);
    if (!targetCard) return;

    if (activePlaylist !== 'all' && targetCard.playlist !== activePlaylist) {
      activePlaylist = targetCard.playlist;
    }
    deck = buildDeck();
    const targetIdx = deck.findIndex(c => c.id === cardId);
    idx = targetIdx >= 0 ? targetIdx : 0;
    renderSlides();
    const feed = document.getElementById('bfFeed');
    if (feed) {
      const el = document.getElementById(`bfScroll-${idx}`);
      if (el) el.scrollIntoView({ behavior: 'auto' });
    }
    closePlaylistSheet();
  }

  function renderPlaylistSheet() {
    const tabsContainer = document.getElementById('bfSheetTabs');
    const activeBarContainer = document.getElementById('bfSheetActiveBar');
    const contentContainer = document.getElementById('bfSheetContent');
    if (!tabsContainer || !activeBarContainer || !contentContainer) return;

    const pools = buildSpecialPools();
    const allVideos = pools.visualExplanations.filter(card => card.isVideo || /\.mp4($|\?)/i.test(card.media || card.video || ''));

    // Render tabs
    tabsContainer.innerHTML = PLAYLIST_DEFS.map(p => {
      const count = p.id === 'all' ? allVideos.length : allVideos.filter(v => v.playlist === p.id).length;
      const isActive = p.id === sheetSelectedPlaylist;
      return `
        <button type="button" class="bf-sheet-tab ${isActive ? 'active' : ''}" onclick="BrainFeed.selectSheetTab('${p.id}')">
          <span>${p.icon}</span>
          <span>${esc(p.label)}</span>
          <span class="bf-sheet-tab-count">${count}</span>
        </button>
      `;
    }).join('');

    // Render active bar
    const curP = PLAYLIST_DEFS.find(p => p.id === sheetSelectedPlaylist) || PLAYLIST_DEFS[0];
    const filteredVideos = curP.id === 'all' ? allVideos : allVideos.filter(v => v.playlist === curP.id);
    const isAlreadyActive = curP.id === activePlaylist;

    activeBarContainer.innerHTML = `
      <div class="bf-sheet-active-text">
        <div class="bf-sheet-active-name">${curP.icon} ${esc(curP.label)} (${filteredVideos.length} vidéos)</div>
        <div class="bf-sheet-active-desc">${esc(curP.desc)}</div>
      </div>
      <button type="button" class="bf-sheet-apply-btn ${isAlreadyActive ? 'is-active-filter' : ''}" onclick="BrainFeed.applyPlaylist('${curP.id}')">
        ${isAlreadyActive ? '✓ En cours' : 'Activer'}
      </button>
    `;

    // Current playing card
    const curPlayingCard = deck[idx];

    // Render video list
    contentContainer.innerHTML = filteredVideos.map(v => {
      const isCurrent = curPlayingCard && curPlayingCard.id === v.id;
      return `
        <div class="bf-sheet-video-card ${isCurrent ? 'is-playing' : ''}" onclick="BrainFeed.jumpToReel('${v.id}')" role="button" tabindex="0">
          <div class="bf-sheet-card-num">#${v.reelNum || ''}</div>
          <div class="bf-sheet-card-info">
            <div class="bf-sheet-card-title">${esc(v.title || '')}</div>
            <div class="bf-sheet-card-desc">${esc(v.desc || '')}</div>
          </div>
          <div class="bf-sheet-card-meta">
            <span class="bf-sheet-card-tag">${esc((v.chapter || '').toUpperCase())}</span>
            <span class="bf-sheet-card-play">${isCurrent ? '▶' : '›'}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  return {
    init,
    destroy,
    actionKnow,
    actionDontKnow,
    actionFav,
    actionFavForIdx,
    shareCard,
    renderSlides,
    selectSession,
    moveBy,
    filterSubCategory,
    toggleSound,
    toggleReelPlay,
    onReelPlay,
    onReelPause,
    onReelTimeUpdate,
    cycleReelSpeed,
    replayReel,
    openReelChapter,
    seekReel,
    openPlaylistSheet,
    closePlaylistSheet,
    selectSheetTab,
    applyPlaylist,
    jumpToReel,
    audit: () => {
      const pools = buildSpecialPools();
      return { deck: buildDailyDeck(pools), pools };
    }
  };
})();

// Expose for inline handlers + cross-scope access (const is not a window property).

// Audio is unlocked only by the player's explicit sound/play controls.

if (typeof window !== 'undefined') window.BrainFeed = BrainFeed;

/* Pulse Social : double-tap sur une carte pour la garder (geste Instagram) */
(function () {
  function spawnHeart(x, y) {
    var heart = document.createElement('div');
    heart.className = 'bf-heart-burst';
    heart.textContent = '';
    heart.style.left = x + 'px';
    heart.style.top = y + 'px';
    document.body.appendChild(heart);
    setTimeout(function () { heart.remove(); }, 900);
  }
  var feedEl = document.getElementById('bfFeed');
  if (feedEl) {
    feedEl.addEventListener('dblclick', function (e) {
      var slide = e.target && e.target.closest ? e.target.closest('.bf-slide') : null;
      if (!slide) return;
      e.preventDefault();
      spawnHeart(e.clientX, e.clientY);
      try {
        var slideIdx = parseInt(slide.dataset.idx || '0', 10);
        var api = (typeof window !== 'undefined' && window.BrainFeed) || (typeof BrainFeed !== 'undefined' ? BrainFeed : null);
        if (api && typeof api.actionFavForIdx === 'function') {
          api.actionFavForIdx(slideIdx, true);
        }
      } catch (err) {}
    });
  }
})();
