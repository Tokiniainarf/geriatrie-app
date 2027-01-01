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
    { id: 'all', label: 'Tous', icon: '🌟', badge: '106 vidéos', desc: 'Choisis une vidéo ou filtre par thème.' },
    { id: 'cardio', label: 'Cardio et médecine générale', icon: '🫀', badge: 'Cardio', desc: 'Cardiologie, métabolisme, infections, os et articulations' },
    { id: 'neuro', label: 'Neuro & Cognition', icon: '🧠', badge: 'Neuro', desc: 'Confusion CAM, TNC Alzheimer/Lewy, dépression, chutes, sommeil' },
    { id: 'pharma', label: 'Pharmacologie & Iatrogénie', icon: '💊', badge: 'Pharma', desc: 'STOPP/START, anticoagulants AVK/AOD, psychotropes, morphiniques' },
    { id: 'nutrition', label: 'Nutrition & Autonomie', icon: '🍽️', badge: 'Nutrition', desc: 'Dénutrition HAS 2021, SRI, escarres, sarcopénie, grilles ADL/GIR' },
    { id: 'ethique', label: 'Éthique et vie en établissement', icon: '⚖️', badge: 'Éthique', desc: 'Protection, vie en collectivité, fin de vie et raisonnement clinique' }
  ];

  const P_MAP = {
    cardio: [4, 13, 16, 17, 28, 29, 30, 31, 38, 40, 44, 45, 48, 53, 57, 58, 63, 72, 73, 74, 75, 76, 78, 84, 86, 90, 91, 101, 102],
    neuro: [7, 8, 9, 10, 15, 20, 21, 23, 34, 36, 42, 43, 49, 54, 61, 67, 69, 71, 96, 97, 98, 99, 103],
    pharma: [5, 6, 14, 24, 27, 32, 33, 37, 39, 41, 46, 51, 52, 55, 56, 60, 62, 64, 65, 66, 68, 70, 77, 85, 87, 88, 89, 93, 100],
    nutrition: [1, 2, 3, 11, 12, 18, 19, 35, 47, 50, 59, 80, 81, 82, 95, 104],
    ethique: [22, 25, 26, 79, 83, 92, 94, 105, 106]
  };

  let activePlaylist = 'all';
  let lastReel = '';
  let sheetSelectedPlaylist = 'all';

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
    { value: 15, unit: ' secondes', line: 'Timed Up and Go · Dans le repérage des chutes selon la HAS, le test signale un trouble de la marche ou de l’équilibre au-delà de…', source: 'HAS · Risque de chute, 2024' },
    { value: 19, unit: '/28', line: 'Tinetti sur 28 points · en dessous de quel score le risque est-il élevé dans la grille à trois niveaux ?', source: 'Tinetti · grille de repérage à 3 niveaux' },
    { value: 5, unit: '/15', line: 'GDS-15 : un score ≥ ... justifie une évaluation clinique de la dépression', source: 'GDS-15' },
    { value: 7, unit: '/14', line: 'MNA-SF : un score ≤ ... évoque une dénutrition', source: 'MNA-SF' },
    { value: 5, unit: ' médicaments', line: 'Définition usuelle de la polymédication : au moins ... traitements quotidiens', source: 'CNEG — prescription' },
    { value: 5, unit: '% en 1 mois', line: 'Dénutrition à partir de 70 ans : une perte de poids ≥ ... est un critère phénotypique', source: 'HAS 2021' },
    { value: 22, unit: ' kg/m²', line: 'À partir de 70 ans, un IMC < ... est un critère phénotypique de dénutrition à associer à un critère étiologique', source: 'HAS 2021' },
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
    { id:'tug', chapter:'ch12', question:'Selon la HAS (2024), quel temps au Timed Up and Go (TUG) signale un trouble de la marche ou de l’équilibre ?', correct:'Plus de 15 secondes.', wrong:['Moins de 10 secondes.', 'Exactement 12 secondes.', 'De 10 à 12 secondes.'], explanation:'Le patient se lève, marche 3 mètres, fait demi-tour, revient et se rassoit. Au-delà de 15 secondes, le test signale un trouble de la marche ou de l’équilibre. Pour estimer le risque de chute, tenir compte aussi des antécédents et du contexte.' },
    { id:'tinetti', chapter:'ch12', question:'Quel score de Tinetti évoque un risque élevé de chute ?', correct:'Un score inférieur à 19 sur 28.', wrong:['Un score supérieur à 26 sur 28.', 'Un score de 28 sur 28.', 'Le Tinetti ne comporte aucun seuil de risque.'], explanation:'Le Tinetti évalue équilibre et marche. Dans la grille à trois niveaux, un score inférieur à 19/28 signale un risque élevé. Rechercher les facteurs modifiables.' },
    { id:'fried', chapter:'ch1', question:'À partir de combien de critères de Fried parle-t-on de fragilité ?', correct:'Au moins 3 critères sur 5.', wrong:['1 critère sur 5.', '2 critères sur 5.', '5 critères sont nécessaires pour toute pré-fragilité.'], explanation:'Les critères sont perte de poids involontaire, fatigue, faible activité, lenteur de marche et faiblesse musculaire. Un ou deux critères définissent la pré-fragilité.' },
    { id:'mna', chapter:'ch14', question:'Comment interpréter un MNA-SF à 7/14 ?', correct:'Il évoque une dénutrition et impose une évaluation et une prise en charge nutritionnelle.', wrong:['Il correspond à un statut nutritionnel normal.', 'Il élimine une sarcopénie.', 'Il indique seulement un surpoids.'], explanation:'Le MNA-SF est un outil de repérage. Un score de 7/14 ou moins alerte. À partir de 70 ans, confirmer selon la HAS avec un critère phénotypique et un critère étiologique.' },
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
    'qf-curated-tug': ['3 mètres', 'plus de 15 secondes', 'HAS 2024'],
    'qf-curated-tinetti': ['équilibre et marche', '< 19/28', 'facteurs corrigibles'],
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

  function hashDay(seed) {
    const d = new Date().toDateString();
    let h = 0;
    const s = d + seed;
    for (let i = 0; i < s.length; i++) h = ((h << 5) - h) + s.charCodeAt(i) | 0;
    // Les cartes ont souvent des numéros consécutifs dans un même chapitre.
    // Mélanger les bits évite de classer ces identifiants en bloc chaque jour.
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
    return (h ^ (h >>> 16)) >>> 0;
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
    // Les posologies et modifications d’ordonnance restent dans les fiches contextualisées.
    if (/\d\s*(?:mg|µg|UI)\b(?!\s*\/\s*(?:L|dL))/i.test(q+' '+a)) return false;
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

    const clinicalCases = [];
    // Curated recent cases come first so a later duplicate never replaces the
    // richer/current version with a legacy vignette.
    if (typeof CAS_EVC_2024 !== 'undefined') clinicalCases.push(...CAS_EVC_2024);
    if (typeof CAS_EVC_2023 !== 'undefined') clinicalCases.push(...CAS_EVC_2023);
    if (typeof CAS_EVC_2020_2022 !== 'undefined') clinicalCases.push(...CAS_EVC_2020_2022);
    if (typeof CAS_EVC_2018_2019 !== 'undefined') clinicalCases.push(...CAS_EVC_2018_2019);
    if (typeof CAS_EVC_2015_2017 !== 'undefined') clinicalCases.push(...CAS_EVC_2015_2017);
    if (typeof CAS_EVC_2010_2014 !== 'undefined') clinicalCases.push(...CAS_EVC_2010_2014);
    if (typeof ANNALES_V2 !== 'undefined') clinicalCases.push(...ANNALES_V2);
    if (typeof CAS_INTERACTIFS !== 'undefined') clinicalCases.push(...CAS_INTERACTIFS);
    if (typeof SITUATIONS_EVC !== 'undefined') clinicalCases.push(...SITUATIONS_EVC);
    if (typeof ANNALES !== 'undefined') clinicalCases.push(...ANNALES);
    if (typeof ANNALES_EXPANDED !== 'undefined') clinicalCases.push(...ANNALES_EXPANDED);
    // ANNALES_ARCHIVE is intentionally not injected: its 36 generated cases
    // repeat the same long station template and add no feed-level decision.

    const casChoc = [];
    const seenCases = [];
    clinicalCases.forEach(a => {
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
          tags: ['Cas fictif', 'Raisonnement clinique'],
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
      chapter: ['ch1','ch12','ch12','ch10','ch14','ch16','ch14','ch14','ch12','ch6'][i], rang: '',
      srsKey: 'ck-'+i, srs: srs['ck-'+i] || {nextReview:0},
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
      { media: 'images/feed/videos/reel_01_vieillissement_fragilite_fried.mp4', isVideo: true, chapter: 'ch1', title: 'Reel 1 · Fragilité et critères de Fried', desc: 'Quels éléments rechercher à l’entretien et à l’examen ?' },
      { media: 'images/feed/videos/reel_02_autonomie_adl_iadl.mp4', isVideo: true, chapter: 'ch3', title: 'Reel 2 · Autonomie au quotidien', desc: 'Quelles tâches relèvent des ADL ou des IADL ?' },
      { media: 'images/feed/videos/reel_03_dependance_iatrogene_hopital.mp4', isVideo: true, chapter: 'ch13', title: 'Reel 3 · Perte d’autonomie à l’hôpital', desc: 'Quelles capacités comparer à l’entrée et à la sortie ?' },
      { media: 'images/feed/videos/reel_04_osteoporose_tscore.mp4', isVideo: true, chapter: 'ch6', title: 'Reel 4 · Ostéoporose et densitométrie', desc: 'Quand interpréter le T-score avec les antécédents de fracture ?' },
      { media: 'images/feed/videos/reel_05_arthrose_geriatrique_pieges.mp4', isVideo: true, chapter: 'ch7', title: 'Reel 5 · Arthrose', desc: 'Quelles activités sont limitées par la douleur ?' },
      { media: 'images/feed/videos/reel_06_douleur_invisible_algoplus_dn4.mp4', isVideo: true, chapter: 'ch8', title: 'Reel 6 · Douleur peu exprimée', desc: 'Quand passer à une évaluation comportementale ?' },
      { media: 'images/feed/videos/reel_07_tnc_leger_vs_majeur.mp4', isVideo: true, chapter: 'ch9', title: 'Reel 7 · Trouble neurocognitif léger ou majeur', desc: 'Quelle aide est devenue indispensable au quotidien ?' },
      { media: 'images/feed/videos/reel_08_depression_masquee_score_rud.mp4', isVideo: true, chapter: 'ch10', title: 'Reel 8 · Dépression masquée', desc: 'Comment explorer le risque suicidaire ?' },
      { media: 'images/feed/videos/reel_09_syndrome_confusionnel_urgences_pieges.mp4', isVideo: true, chapter: 'ch11', title: 'Reel 9 · Repérage par la CAM', desc: 'Quels signes rechercher avec la méthode CAM ?' },
      { media: 'images/feed/videos/reel_10_chute_risques_syndrome_post_chute.mp4', isVideo: true, chapter: 'ch12', title: 'Reel 10 · Après une chute', desc: 'Comment reconnaître la peur de remarcher ?' },
      { media: 'images/feed/videos/reel_11_immobilisation_escarres_4_stades.mp4', isVideo: true, chapter: 'ch13', title: 'Reel 11 · Immobilisation et escarres', desc: 'Quelles zones d’appui examiner en priorité ?' },
      { media: 'images/feed/videos/reel_12_nouveaux_criteres_has_denutrition.mp4', isVideo: true, chapter: 'ch14', title: 'Reel 12 · Dénutrition à partir de 70 ans', desc: 'Comment associer les deux familles de critères de la HAS ?' },
      { media: 'images/feed/videos/reel_13_incontinence_diappers_globe.mp4', isVideo: true, chapter: 'ch15', title: 'Reel 13 · Fuites urinaires', desc: 'Quelles causes réversibles évoquer avec le mémo DIAPPERS ?' },
      { media: 'images/feed/videos/reel_14_stopp_start_surdosage_avk.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 14 · Ordonnance et antivitamines K', desc: 'Quelles prescriptions reprendre et quel risque vérifier ?' },
      { media: 'images/feed/videos/reel_15_lecanemab_surveillance_aria.mp4', isVideo: true, chapter: 'ch9', title: 'Reel 15 · Lécanémab', desc: 'Quels contrôles d’imagerie vérifier dans le résumé du produit ?' },
      { media: 'images/feed/videos/reel_16_insuffisance_cardiaque_protocole_hanon.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 16 · Insuffisance cardiaque', desc: 'Comment surveiller la tolérance d’un changement de traitement ?' },
      { media: 'images/feed/videos/reel_17_exacerbation_bpco_choix_antibiotique.mp4', isVideo: true, chapter: 'ch2', title: 'Reel 17 · Exacerbation de bronchopneumopathie chronique obstructive', desc: 'Quels arguments orientent la décision antibiotique ?' },
      { media: 'images/feed/videos/reel_18_grille_aggir_evaluation_autonomie.mp4', isVideo: true, chapter: 'ch3', title: 'Reel 18 · Grille AGGIR', desc: 'Comment décrire l’aide nécessaire au quotidien ?' },
      { media: 'images/feed/videos/reel_19_diagnostic_denutrition_geriatrique.mp4', isVideo: true, chapter: 'ch14', title: 'Reel 19 · Diagnostic nutritionnel', desc: 'À quel moment évaluer la sévérité ?' },
      { media: 'images/feed/videos/video_20_delirium_evc_geriatrie_apercu.mp4', isVideo: true, chapter: 'ch11', title: 'Reel 20 · Causes de la confusion aiguë', desc: 'Comment hiérarchiser les causes possibles ?' },
      { media: 'images/feed/videos/reel_21_presbyacousie_isolement_cognitif.mp4', isVideo: true, chapter: 'ch5', title: 'Reel 21 · Presbyacousie et isolement', desc: 'Que demander à la personne et à ses proches ?' },
      { media: 'images/feed/videos/reel_22_tutelle_curatelle_protection_juridique.mp4', isVideo: true, chapter: 'ch4', title: 'Reel 22 · Protection juridique', desc: 'Comment vérifier le périmètre de la mesure de protection ?' },
      { media: 'images/feed/videos/reel_23_antidepresseur_confusion_hyponatremie.mp4', isVideo: true, chapter: 'ch10', title: 'Reel 23 · Antidépresseurs et confusion', desc: 'Quel changement récent rechercher sur l’ordonnance ?' },
      { media: 'images/feed/videos/reel_24_cascade_therapeutique_iatrogene.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 24 · Cascade médicamenteuse', desc: 'Quel symptôme nouveau peut être lié au traitement ?' },
      { media: 'images/feed/videos/reel_25_routines_soins_maltraitance_ordinaire.mp4', isVideo: true, chapter: 'ch4', title: 'Reel 25 · Bientraitance', desc: 'Quels gestes du quotidien questionner avec l’équipe ?' },
      { media: 'images/feed/videos/reel_26_decision_sedation_profonde_continue.mp4', isVideo: true, chapter: 'ch17', title: 'Reel 26 · Sédation profonde et continue', desc: 'Quelles conditions légales faut-il vérifier ?' },
      { media: 'images/feed/videos/reel_27_conciliation_medicamenteuse_ordonnance.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 27 · Conciliation médicamenteuse', desc: 'Quelles sources comparer pour connaître les prises réelles ?' },
      { media: 'images/feed/videos/reel_28_calendrier_vaccinal_seniors.mp4', isVideo: true, chapter: 'ch2', title: 'Reel 28 · Vaccination après 65 ans', desc: 'Où vérifier le calendrier en vigueur pour ce patient ?' },
      { media: 'images/feed/videos/reel_29_cibles_hba1c_diabete_sujet_age.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 29 · Diabète et objectifs glycémiques', desc: 'Comment individualiser l’objectif d’hémoglobine glyquée ?' },
      { media: 'images/feed/videos/reel_30_transfusion_seniors_prevention_taco.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 30 · Transfusion', desc: 'Comment repérer une surcharge circulatoire ?' },
      { media: 'images/feed/videos/reel_31_sepsis_geriatrique_sans_fievre.mp4', isVideo: true, chapter: 'ch1', title: 'Reel 31 · Sepsis et présentation atypique', desc: 'Quels signes de gravité rechercher au-delà de la température ?' },
      { media: 'images/feed/videos/reel_32_danger_neuroleptiques_surmortalite.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 32 · Neuroleptiques', desc: 'Quels effets indésirables anticiper ?' },
      { media: 'images/feed/videos/reel_33_bacteriurie_asymptomatique_piege_bu.mp4', isVideo: true, chapter: 'ch15', title: 'Reel 33 · Bactériurie sans symptômes', desc: 'Que peut-on conclure d’une bandelette positive ?' },
      { media: 'images/feed/videos/reel_34_causes_cachees_agitation_aigue.mp4', isVideo: true, chapter: 'ch11', title: 'Reel 34 · Agitation aiguë', desc: 'Quelles causes rechercher à l’examen ?' },
      { media: 'images/feed/videos/reel_35_syndrome_renutrition_inappropriee_sri.mp4', isVideo: true, chapter: 'ch14', title: 'Reel 35 · Syndrome de renutrition inappropriée', desc: 'Comment repérer les personnes à risque ?' },
      { media: 'images/feed/videos/reel_36_rhabdomyolyse_chute_prolongee.mp4', isVideo: true, chapter: 'ch12', title: 'Reel 36 · Chute avec séjour au sol', desc: 'Quand évoquer une atteinte musculaire ?' },
      { media: 'images/feed/videos/reel_37_algorithme_surdosage_inr_avk.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 37 · Surdosage en antivitamines K', desc: 'Que changent la présence de saignement et la cible d’INR ?' },
      { media: 'images/feed/videos/reel_38_glucose_5_rehydratation_pieges.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 38 · Perfusion de glucose à 5 %', desc: 'Quel est l’objectif de la perfusion ?' },
      { media: 'images/feed/videos/reel_39_hemorragie_cerebrale_anticoagulants.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 39 · Saignement sous anticoagulant', desc: 'Quels renseignements transmettre sans délai ?' },
      { media: 'images/feed/videos/reel_40_titration_l_thyroxine_hypothyroidie.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 40 · Lévothyroxine', desc: 'Quels éléments guident une adaptation de dose ?' },
      { media: 'images/feed/videos/reel_41_cocktail_reins_triple_whammy.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 41 · Interactions et risque rénal', desc: 'Quelles associations rechercher sur l’ordonnance ?' },
      { media: 'images/feed/videos/reel_42_spcd_hallucinations_delires_alzheimer.mp4', isVideo: true, chapter: 'ch9', title: 'Reel 42 · Hallucinations et maladie d’Alzheimer', desc: 'Qu’est-ce qui a changé récemment ?' },
      { media: 'images/feed/videos/reel_43_insomnie_sujet_age_deprescription_bzd.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 43 · Insomnie', desc: 'Comment analyser les habitudes de sommeil et les traitements ?' },
      { media: 'images/feed/videos/reel_44_urgence_hypoglycemie_resucrage_g30.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 44 · Hypoglycémie', desc: 'Comment évaluer la gravité et le risque de récidive ?' },
      { media: 'images/feed/videos/reel_45_pneumopathie_inhalation_troubles_deglutition.mp4', isVideo: true, chapter: 'ch2', title: 'Reel 45 · Pneumopathie d’inhalation', desc: 'Quelles difficultés de déglutition rechercher ?' },
      { media: 'images/feed/videos/reel_46_deprescription_protecteurs_gastriques_ipp.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 46 · Inhibiteurs de la pompe à protons', desc: 'Quelle indication justifie encore le traitement ?' },
      { media: 'images/feed/videos/reel_47_syndrome_de_glissement_urgence_geriatrique.mp4', isVideo: true, chapter: 'ch1', title: 'Reel 47 · Altération de l’état général', desc: 'Quelles causes rechercher devant un retrait récent ?' },
      { media: 'images/feed/videos/reel_48_fonction_renale_cockcroft_fonte_musculaire.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 48 · Fonction rénale et masse musculaire', desc: 'Quelles limites prendre en compte pour interpréter la créatinine ?' },
      { media: 'images/feed/videos/reel_49_depistage_risque_chute_appui_unipodal_tug.mp4', isVideo: true, chapter: 'ch12', title: 'Reel 49 · Risque de chute en consultation', desc: 'HAS 2024 · Un TUG de plus de 15 secondes signale un trouble de la marche ou de l’équilibre.' },
      { media: 'images/feed/videos/reel_50_diagnostic_traitement_sarcopenie.mp4', isVideo: true, chapter: 'ch1', title: 'Reel 50 · Sarcopénie', desc: 'Comment distinguer repérage, confirmation et sévérité ?' },
      { media: 'images/feed/videos/reel_51_traitement_douleur_piege_iatrogene.mp4', isVideo: true, chapter: 'ch8', title: 'Reel 51 · Antalgiques', desc: 'Quels risques vérifier avant de renouveler une prescription ?' },
      { media: 'images/feed/videos/reel_52_antibiotiques_voie_sous_cutanee.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 52 · Antibiotiques et voie sous-cutanée', desc: 'Où vérifier les voies autorisées pour cette molécule ?' },
      { media: 'images/feed/videos/reel_53_oap_sujet_age_coeur_rigide_diastolique.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 53 · Œdème aigu pulmonaire', desc: 'Quels signes de détresse reconnaître immédiatement ?' },
      { media: 'images/feed/videos/reel_54_syndrome_post_chute_desadaptation_motrice.mp4', isVideo: true, chapter: 'ch12', title: 'Reel 54 · Syndrome post-chute', desc: 'Comment évaluer l’équilibre et la peur de tomber ?' },
      { media: 'images/feed/videos/reel_55_psychotropes_seniors_piege_mortel.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 55 · Psychotropes', desc: 'Quels risques rechercher en cas de cumul ?' },
      { media: 'images/feed/videos/reel_56_bandelette_urinaire_piege_bacteriurie.mp4', isVideo: true, chapter: 'ch15', title: 'Reel 56 · Bandelette urinaire', desc: 'Quels signes cliniques faut-il associer au résultat ?' },
      { media: 'images/feed/videos/reel_57_perfusion_evc_piege_mortel_g5.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 57 · Choisir une perfusion', desc: 'Comment interpréter le bilan hydrique et la natrémie ?' },
      { media: 'images/feed/videos/reel_58_levothyrox_risque_cardiaque_fa_ischemie.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 58 · Lévothyroxine et cœur', desc: 'Comment repérer une mauvaise tolérance ?' },
      { media: 'images/feed/videos/reel_59_renutrition_inappropriee_hypophosphoremie.mp4', isVideo: true, chapter: 'ch14', title: 'Reel 59 · Renutrition', desc: 'Quels paramètres surveiller au début de la prise en charge ?' },
      { media: 'images/feed/videos/reel_60_antagonisation_urgence_hemorragie_avk.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 60 · Hémorragie grave sous antivitamines K', desc: 'Quels éléments guident la prise en charge urgente ?' },
      { media: 'images/feed/videos/reel_61_neuroleptiques_geriatrie_spcd_risperidone.mp4', isVideo: true, chapter: 'ch9', title: 'Reel 61 · Troubles du comportement', desc: 'Que vérifier avant de discuter un neuroleptique ?' },
      { media: 'images/feed/videos/reel_62_antalgiques_opiaces_forts_laxatifs.mp4', isVideo: true, chapter: 'ch8', title: 'Reel 62 · Opioïdes et transit', desc: 'Comment anticiper la constipation et surveiller son évolution ?' },
      { media: 'images/feed/videos/reel_63_gliflozines_sglt2_pleine_dose.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 63 · Gliflozines', desc: 'Où vérifier la dose selon la molécule et son indication ?' },
      { media: 'images/feed/videos/reel_64_bisphosphonates_osteoporose_prise_stricte.mp4', isVideo: true, chapter: 'ch6', title: 'Reel 64 · Bisphosphonates', desc: 'Quelles modalités de prise vérifier selon le produit ?' },
      { media: 'images/feed/videos/reel_65_somniferes_benzodiazepines_demi_vie_longue.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 65 · Benzodiazépines et sommeil', desc: 'Comment repérer une somnolence résiduelle ?' },
      { media: 'images/feed/videos/reel_66_tramadol_seniors_syndrome_serotoninergique.mp4', isVideo: true, chapter: 'ch8', title: 'Reel 66 · Tramadol', desc: 'Quelles interactions rechercher sur l’ordonnance ?' },
      { media: 'images/feed/videos/reel_67_alzheimer_deremboursement_anticholinesterasiques.mp4', isVideo: true, chapter: 'ch9', title: 'Reel 67 · Maladie d’Alzheimer et traitements symptomatiques', desc: 'Comment réévaluer les bénéfices et les risques ?' },
      { media: 'images/feed/videos/reel_68_deprescription_statines_apres_80_ans.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 68 · Statines après 80 ans', desc: 'Quelle indication et quel objectif de prévention ?' },
      { media: 'images/feed/videos/reel_69_dopamine_ldopa_delire_sujet_age.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 69 · Traitements dopaminergiques', desc: 'Quelle chronologie rechercher devant des hallucinations ?' },
      { media: 'images/feed/videos/reel_70_securiser_hbpm_anticoagulation_preventive.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 70 · Héparines de bas poids moléculaire', desc: 'Que vérifier avant de choisir la dose ?' },
      { media: 'images/feed/videos/reel_71_charge_anticholinergique_medicaments_confus.mp4', isVideo: true, chapter: 'ch11', title: 'Reel 71 · Charge anticholinergique', desc: 'Quels symptômes rapprocher des prises médicamenteuses ?' },
      { media: 'images/feed/videos/reel_72_securiser_betabloquants_geriatrie.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 72 · Bêtabloquants', desc: 'Comment surveiller la tolérance clinique ?' },
      { media: 'images/feed/videos/reel_73_iec_ara2_surveillance_toux_iatrogene.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 73 · Traitements du système rénine-angiotensine', desc: 'Quels contrôles biologiques organiser ?' },
      { media: 'images/feed/videos/reel_74_diuretiques_anse_vs_thiazidiques_lasilix_esidrex.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 74 · Diurétiques', desc: 'Quelle classe pour quelle indication ?' },
      { media: 'images/feed/videos/reel_75_isrs_antidepresseurs_siadh_hyponatremie.mp4', isVideo: true, chapter: 'ch10', title: 'Reel 75 · Antidépresseurs et natrémie', desc: 'Quand suspecter un effet indésirable ?' },
      { media: 'images/feed/videos/reel_76_maladie_horton_urgence_vision_corticoides.mp4', isVideo: true, chapter: 'ch1', title: 'Reel 76 · Maladie de Horton', desc: 'Quels symptômes font craindre une complication urgente ?' },
      { media: 'images/feed/videos/reel_77_douleur_neuropathique_aine_traitement.mp4', isVideo: true, chapter: 'ch8', title: 'Reel 77 · Douleur neuropathique', desc: 'Quels symptômes orientent et quels risques anticiper ?' },
      { media: 'images/feed/videos/reel_78_sepsis_sur_sonde_urinaire_regle_or.mp4', isVideo: true, chapter: 'ch15', title: 'Reel 78 · Infection urinaire sur sonde', desc: 'Quelles données cliniques et microbiologiques recueillir ?' },
      { media: 'images/feed/videos/reel_79_gale_hyperkeratosique_institution_prurit.mp4', isVideo: true, chapter: 'ch1', title: 'Reel 79 · Gale en établissement', desc: 'Quelles mesures coordonner avec l’équipe ?' },
      { media: 'images/feed/videos/reel_80_escarre_profonde_soins_pansements.mp4', isVideo: true, chapter: 'ch13', title: 'Reel 80 · Escarre profonde', desc: 'Comment décrire le lit de la plaie avant de choisir un soin ?' },
      { media: 'images/feed/videos/reel_81_fecalome_geriatrique_constipation_severe.mp4', isVideo: true, chapter: 'ch15', title: 'Reel 81 · Fécalome', desc: 'Quels signes rechercher devant des troubles du transit ?' },
      { media: 'images/feed/videos/reel_82_dysphagie_solides_urgence_cancer_oesophage.mp4', isVideo: true, chapter: 'ch2', title: 'Reel 82 · Dysphagie aux solides', desc: 'Quelles caractéristiques de la gêne préciser ?' },
      { media: 'images/feed/videos/reel_83_sedation_detresse_midazolam_phase_terminale.mp4', isVideo: true, chapter: 'ch17', title: 'Reel 83 · Détresse en fin de vie', desc: 'Quel symptôme cherche-t-on à soulager et dans quel cadre ?' },
      { media: 'images/feed/videos/reel_84_urgence_hyperkaliemie_ecg_gluconate_calcium.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 84 · Hyperkaliémie', desc: 'Quels signes de gravité et facteurs déclenchants rechercher ?' },
      { media: 'images/feed/videos/reel_85_aod_apixaban_adaptation_posologique_personne_agee.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 85 · Anticoagulants oraux directs', desc: 'Pourquoi vérifier la dose pour chaque molécule et chaque indication ?' },
      { media: 'images/feed/videos/reel_86_compression_veineuse_bas_contention_ips.mp4', isVideo: true, chapter: 'ch12', title: 'Reel 86 · Compression veineuse', desc: 'Quel bilan vasculaire vérifier avant prescription ?' },
      { media: 'images/feed/videos/reel_87_sevrage_ultra_lent_benzodiazepines.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 87 · Arrêt des benzodiazépines', desc: 'Comment préparer les étapes et le suivi avec le patient ?' },
      { media: 'images/feed/videos/reel_88_vitamine_d_piege_megadoses_annuelles.mp4', isVideo: true, chapter: 'ch6', title: 'Reel 88 · Vitamine D', desc: 'Quelles prises cumulées et quelle indication vérifier ?' },
      { media: 'images/feed/videos/reel_89_goutte_sujet_age_piege_ains_colchicine.mp4', isVideo: true, chapter: 'ch7', title: 'Reel 89 · Crise de goutte', desc: 'Quels risques et interactions vérifier avant traitement ?' },
      { media: 'images/feed/videos/reel_90_anemie_carentielle_secret_absorption_fer.mp4', isVideo: true, chapter: 'ch1', title: 'Reel 90 · Anémie ferriprive', desc: 'Comment rechercher la cause et surveiller la réponse ?' },
      { media: 'images/feed/videos/reel_91_troubles_vesico_sphincteriens.mp4', isVideo: true, chapter: 'ch15', title: 'Reel 91 · Troubles vésicosphinctériens', desc: 'Quelles circonstances précisent le mécanisme des fuites ?' },
      { media: 'images/feed/videos/reel_92_soins_palliatifs_france.mp4', isVideo: true, chapter: 'ch17', title: 'Reel 92 · Soins palliatifs', desc: 'Comment définir les priorités avec la personne et ses proches ?' },
      { media: 'images/feed/videos/reel_93_prescription_geriatrique_iatrogenie.mp4', isVideo: true, chapter: 'ch16', title: 'Reel 93 · Prescription en gériatrie', desc: 'Quels traitements manquent ou méritent une réévaluation ?' },
      { media: 'images/feed/videos/reel_94_pathologie_silencieuse_atypies.mp4', isVideo: true, chapter: 'ch1', title: 'Reel 94 · Signes atypiques', desc: 'Comment dater une rupture par rapport à l’état habituel ?' },
      { media: 'images/feed/videos/reel_95_danger_alitement_hospitalier.mp4', isVideo: true, chapter: 'ch13', title: 'Reel 95 · Alitement hospitalier', desc: 'Comment préserver les capacités de déplacement ?' },
      { media: 'images/feed/videos/reel_96_chute_geriatrique_evc_mecanismes.mp4', isVideo: true, chapter: 'ch12', title: 'Reel 96 · Présenter un bilan de chute', desc: 'Comment présenter les priorités puis la prévention ?' },
      { media: 'images/feed/videos/reel_97_syndrome_confusionnel_urgence_etiologique.mp4', isVideo: true, chapter: 'ch11', title: 'Reel 97 · Confusion et signes de gravité', desc: 'Quels signes imposent une évaluation immédiate ?' },
      { media: 'images/feed/videos/reel_98_depression_geriatrique_gds_pieges.mp4', isVideo: true, chapter: 'ch10', title: 'Reel 98 · Dépression en gériatrie', desc: 'Quels diagnostics associés explorer ?' },
      { media: 'images/feed/videos/reel_99_plainte_mnesique_tnc_leger_vs_majeur.mp4', isVideo: true, chapter: 'ch9', title: 'Reel 99 · Plainte de mémoire', desc: 'Comment documenter le retentissement fonctionnel ?' },
      { media: 'images/feed/videos/reel_100_douleur_et_iatrogenie_morphiniques.mp4', isVideo: true, chapter: 'ch8', title: 'Reel 100 · Opioïdes et douleur', desc: 'Quels effets surveiller après une adaptation du traitement ?' },
      { media: 'images/feed/videos/reel_101_vieillissement_a_arthrose_pieges.mp4', isVideo: true, chapter: 'ch7', title: 'Reel 101 · Arthrose et vieillissement', desc: 'Quels facteurs influencent le projet de soins ?' },
      { media: 'images/feed/videos/reel_102_decision_osteoporose_evc_bilan.mp4', isVideo: true, chapter: 'ch6', title: 'Reel 102 · Prévenir une nouvelle fracture', desc: 'Comment articuler bilan osseux et prévention des chutes ?' },
      { media: 'images/feed/videos/reel_103_vision_et_audition_evc_presbyacousie.mp4', isVideo: true, chapter: 'ch5', title: 'Reel 103 · Vision et audition', desc: 'Quelles aides techniques vérifier pendant la consultation ?' },
      { media: 'images/feed/videos/reel_104_autonomie_et_dependance_grilles.mp4', isVideo: true, chapter: 'ch3', title: 'Reel 104 · Évaluation fonctionnelle', desc: 'Quelle grille choisir selon la question posée ?' },
      { media: 'images/feed/videos/reel_105_puzzle_de_la_geriatrie_polypathologie.mp4', isVideo: true, chapter: 'ch2', title: 'Reel 105 · Polypathologie', desc: 'Comment hiérarchiser plusieurs problèmes actifs ?' },
      { media: 'images/feed/videos/reel_106_geriatrie_et_vieillissement_physiologie.mp4', isVideo: true, chapter: 'ch1', title: 'Reel 106 · Vieillissement physiologique', desc: 'Comment expliquer la diminution des réserves ?' },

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
    // Le numéro de la vidéo ne fait pas partie du titre affiché. Dédupliquer
    // les fichiers eux-mêmes tout en conservant les angles complémentaires.
    const mediaSeen = new Set();
    const uniqueVisualExplanations = visualExplanations.filter(v => {
      const file = v.media.split(/[?#]/)[0];
      if (mediaSeen.has(file)) return false;
      mediaSeen.add(file);
      return true;
    });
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

    // L’édition Pages reprend les cartes filtrées par ce même moteur lors du build.
    // Les rappels restent ceux du navigateur, y compris pour les anciennes sauvegardes.
    if (typeof feedRecall !== 'undefined' && typeof feedCases !== 'undefined') {
      const restore = c => ({ ...c, srs: srs[c.srsKey] || { ease: 2.5, interval: 0, nextReview: 0 } });
      flashRecall.push(...feedRecall.map(restore));
      casChoc.push(...feedCases.map(restore));
    }
    return { memoJour, casChoc, quizFlash, chiffreCle, citation, piegeExam, flashRecall, visualExplanations: [...nativeDiagrams, ...uniqueVisualExplanations], allFlash, srs };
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

  // Plusieurs formats peuvent tester exactement la même décision ou le même
  // seuil. Les identifiants historiques restent intacts pour les favoris et le SRS.
  const concepts = new Map();
  for (const variants of [
    ['qf-curated-bouchon-3', 'mj-bouchon', 'fc-9534'],
    ['qf-curated-cam', 'fc-9002', 'fc-3991', 'fc-9540'],
    ['qf-curated-hypoactive', 'px-delirium-hypoactif', 'fc-9010'],
    ['qf-curated-delirium-cause', 'mj-delirium', 'fc-9004', 'fc-9545'],
    ['qf-curated-delirium-bzd', 'fc-9007'],
    ['qf-curated-tug', 'ck-1', 'fc-11004', 'fc-3568'],
    ['qf-curated-tinetti', 'ck-2', 'fc-11007', 'fc-3974'],
    ['qf-curated-fried', 'ck-0', 'fc-9535'],
    ['qf-curated-mna', 'ck-4', 'fc-14003'],
    ['qf-curated-ecpa', 'fc-9547', 'px-douleur'],
    ['qf-curated-osteoporosis', 'ck-9'],
    ['qf-curated-diappers', 'mj-diappers'],
    ['qf-curated-gds', 'ck-3'],
    ['qf-curated-presbyacousie', 'fc-3989'],
    ['qf-curated-pseudodementia', 'px-depression'],
    ['qf-curated-polypharmacy', 'ck-5'],
    ['px-chute-symptome', 'mj-chute'],
    ['px-albumine', 'fc-3672'],
    ['px-mms-isole', 'fc-10034'],
    ['px-contention', 'fc-3904', 'fc-9531'],
    ['ck-6', 'fc-3665', 'fc-3987'],
    ['ck-7', 'fc-3666'],
    ['fc-9548', 'fc-3979'],
    ['fc-9543', 'fc-14009', 'fc-4000'],
    ['fc-3884', 'fc-3998'],
    ['fc-3914', 'fc-3194'],
    ['fc-3956', 'fc-3994']
  ]) for (const id of variants) concepts.set(id,variants[0]);

  function cardContentSignature(card) {
    if (concepts.has(card.id)) return concepts.get(card.id);
    // Une seule question par vignette dans une série de cartes.
    const prompt = card.vignette || card.question || card.trap || card.line || card.text;
    return prompt ? String(prompt).toLowerCase().normalize('NFD')
      .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9<>≤≥]+/g,' ').trim() : card.id;
  }

  // Les filtres et le fil partagent la progression du jour. Une carte à
  // réviser est prioritaire sur une variante neuve de la même notion.
  function feedPicker(pools, targeted=false, review=false) {
    const stats=loadStats();
    const done=new Set(!review && stats.dailyDate===new Date().toDateString() && Array.isArray(stats.doneIds) ? stats.doneIds : []);
    const seen=new Set(), scheduled=new Map(), now=Date.now();
    const all=[...pools.flashRecall,...pools.quizFlash,...pools.memoJour,...pools.casChoc,...pools.piegeExam,...pools.chiffreCle];
    for (const card of all) {
      const key=cardContentSignature(card);
      if (done.has(card.id)) seen.add(key);
      const next=pools.srs[card.srsKey]?.nextReview;
      if (next!=null && (!scheduled.has(key)||next<scheduled.get(key).next))
        scheduled.set(key,{id:card.id,next});
    }
    function pick(list,count,salt) {
      const eligible=list.filter(card=>{
        if (isLowQualityCard(card)) return false;
        const key=cardContentSignature(card);
        if (seen.has(key)) return false;
        const pending=scheduled.get(key);
        return targeted || review || !pending || (pending.next<=now && pending.id===card.id);
      });
      const due=card=>pools.srs[card.srsKey]?.nextReview ?? (now+1);
      const ordered=dayPick(eligible,eligible.length,salt).sort((a,b)=>due(a)-due(b));
      const chosen=[], chapters=new Set();
      // Espacer les chapitres sans écarter une révision déjà due.
      for (const varied of [true,false]) {
        for (const card of ordered) {
          if (chosen.length>=count) return chosen;
          const key=cardContentSignature(card);
          if (seen.has(key)||(varied && due(card)>now && chapters.has(card.chapter))) continue;
          seen.add(key);
          chapters.add(card.chapter);
          chosen.push(card);
        }
      }
      return chosen;
    }
    return pick;
  }

  function freshFeedDay(stats) {
    const today = new Date().toDateString();
    if (stats.dailyDate !== today) {
      stats.dailyDone = 0;
      stats.doneIds = [];
      stats.dailyDate = today;
      saveStats(stats);
    }
  }

  function isHighYieldFeedCase(card) {
    if (!card) return false;
    const vignette = String(card.vignette || '').replace(/\s+/g, ' ').trim();
    const prompt = String(card.prompt || '').replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/\s+/g, ' ').trim();
    const answer = String(card.diagnosis || '').replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/\s+/g, ' ').trim();
    if (/\d\s*(?:mg|µg|UI)\b(?!\s*\/\s*(?:L|dL))|dénutrition.{0,30}(?:albumine basse|MNA)|GLIM/i.test(answer)) return false;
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

  function buildDailyDeck(pools,review=false) {
    const add=feedPicker(pools,false,review);
    const strongCases=pools.casChoc.filter(isCompactFeedCase);
    const all=[...pools.quizFlash,...pools.flashRecall,...pools.memoJour,...strongCases,...pools.piegeExam,...pools.chiffreCle];
    const core = [
      ...add(pools.flashRecall, 6, 'core-flash'),
      ...add(pools.quizFlash, 5, 'core-quiz'),
      ...add(strongCases, 3, 'core-cas'),
      ...add(pools.memoJour, 2, 'core-memo'),
      ...add(pools.piegeExam, 3, 'core-piege'),
      ...add(pools.chiffreCle, 1, 'core-chiffre')
    ];
    if (core.length < DAILY_GOAL) core.push(...add(all, DAILY_GOAL - core.length, 'core-fill'));
    const bonus = [
      ...add(pools.flashRecall, 6, 'bonus-flash'),
      ...add(pools.quizFlash, 5, 'bonus-quiz'),
      ...add(strongCases, 3, 'bonus-cas'),
      ...add(pools.memoJour, 2, 'bonus-memo'),
      ...add(pools.piegeExam, 3, 'bonus-piege'),
      ...add(pools.chiffreCle, 1, 'bonus-chiffre')
    ];
    if (core.length + bonus.length < FEED_LENGTH) bonus.push(...add(all, FEED_LENGTH - core.length - bonus.length, 'bonus-fill'));
    // Terminer tous les essentiels avant d'intercaler les cartes bonus.
    function alternate(selection, feedTier) {
      const cards = selection.map(card=>({...card, feedTier}));
      const cadence = ['flash', 'quiz_flash', 'piege_exam', 'cas_choc', 'memo_jour', 'chiffre_cle'];
      const ordered = [];
      while (cards.length) {
        const previous=cards.length;
        for (const type of cadence) {
          let at=cards.findIndex(c=>c.type===type && c.chapter!==ordered.at(-1)?.chapter);
          if(at<0 && !cards.some(c=>c.chapter!==ordered.at(-1)?.chapter)) at=0;
          if(at>=0) ordered.push(...cards.splice(at,1));
          if(!cards.length) break;
        }
        if (cards.length===previous) ordered.push(cards.shift());
      }
      return ordered;
    }
    return [...alternate(core.slice(0,DAILY_GOAL),'essential'),
      ...alternate(bonus.slice(0,FEED_LENGTH-DAILY_GOAL),'bonus')];
  }

  let activeSubFilter = 'all';
  function buildDeck(review=false) {
    const stats = loadStats();
    freshFeedDay(stats);
    streak = stats.streak || 0;
    points = stats.points || 0;
    dailyDone = stats.dailyDone || 0;
    const pools = buildSpecialPools();
    if (activeSession === 'visual') {
      const videos=pools.visualExplanations.filter(card=>card.isVideo);
      return videos.filter(card=>activePlaylist==='all'||card.playlist===activePlaylist);
    }
    if(activeSubFilter==='all')return buildDailyDeck(pools,review);
    const targeted={
      flash:pools.flashRecall, piege_exam:pools.piegeExam,
      quiz_flash:pools.quizFlash, cas_choc:pools.casChoc.filter(isHighYieldFeedCase)
    };
    return feedPicker(pools,true,review)(targeted[activeSubFilter],30,'sub-'+activeSubFilter);
  }

  function filterSubCategory(subType) {
    if(!['all','flash','piege_exam','quiz_flash','cas_choc'].includes(subType))return;
    if(activeSubFilter===subType && deck.length)return;
    activeSubFilter = subType;
    document.querySelectorAll('#bfSubFilterBar .bf-sub-chip').forEach(b => {
      b.classList.toggle('active', b.dataset.filter === activeSubFilter);
    });
    deck = buildDeck();
    idx = 0;
    combo = quizCombo = 0;
    completedCardIds = new Set();
    const feed = document.getElementById('bfFeed');
    if (feed) feed.scrollTop = 0;
    renderSlides();
  }

  // Mode Annales du Feed. Un seul chrono, uniquement sur la carte arrêtée.
  const exam=(()=>{
    let owner,rail,toolbar,controller,observer,watcher,session,subjects,index=-1,spent,started,timeout,settle,paused,reading,pages;
    const durations=[0,10,20,30,45,60,90,120],bookmarks='evc.feed.position.',clockKey='evc.feed.seconds';
    const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
    const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
    const reduce=()=>!motionOK()||read('evc.ui.quiet')==='1';
    const parts=['Fondamentales','Pratiques'];
    const icon=(path,size=22)=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="${path}"/></svg>`;
    const prev=icon('M17 7l-5-5-5 5M12 2v20'),next=icon('M17 17l-5 5-5-5M12 22V2'),play=icon('M6 4l13 8-13 8z',16),pause=icon('M8 5v14M16 5v14',16);
    // Repères visuels calculés à partir de la consigne et du corrigé du lecteur.
    // Les éléments de solution restent absents du document pendant la réflexion.
    // Un repère par question, sans donner davantage d'indices que la consigne.
    const guidance={
      'q2025-1-1':'Critères du syndrome',
      'q2025-1-2':'Critères et score',
      'q2025-1-3':'Dans l’ordre',
      'q2025-1-4':'Doses et rappels',
      'q2025-1-5':'Démarche à J7',
      'q2025-1-6':'6 causes',
      'q2025-1-7':'Données du calcul',
      'q2025-1-8':'Choix probabiliste',
      'q2025-1-9':'4 signes',
      'q2025-1-10':'Test puis résultat',
      'q2025-1-11':'3 échelles',
      'q2025-1-12':'Un outil',
      'q2025-1-13':'7 effets précoces',
      'q2025-1-14':'Première ligne',
      'q2025-1-15':'Définir le syndrome',
      'q2025-1-16':'Quelle molécule ?',
      'q2025-1-17':'Définition clinique',
      'q2025-1-18':'Forme humide',
      'q2025-1-19':'Mesure et seuils',
      'q2025-1-20':'Après la chute',
      'q2025-1-21':'Une échelle',
      'q2025-1-22':'Accès à l’APA',
      'q2025-1-23':'3 missions',
      'q2025-1-24':'4 réponses',
      'q2025-1-25':'5 sites',
      'q2025-1-26':'Sens des variations',
      'q2025-1-27':'6 complications',
      'q2025-1-28':'Mécanisme de l’HTA',
      'q2025-1-29':'3 étiologies',
      'q2025-1-30':'4 formes',
      'q2025-1-31':'2 par catégorie',
      'q2025-1-32':'Vie quotidienne',
      'q2025-1-33':'Options de traitement',
      'q2025-1-34':'Axes de soins',
      'q2025-1-35':'Tableau typique',
      'q2024-1-1':'5 exemples',
      'q2024-1-2':'3 éléments légaux',
      'q2024-1-3':'Oui ou non',
      'q2024-1-4':'Oui ou non',
      'q2024-1-5':'2 outils',
      'q2024-1-6':'Dose puis relais',
      'q2024-1-7':'5 effets',
      'q2024-1-8':'Mécanisme',
      'q2024-1-9':'Définir la dépendance',
      'q2024-1-10':'6 causes',
      'q2024-1-11':'5 complications',
      'q2024-1-12':'Trouble majeur',
      'q2024-1-13':'2 non modifiables',
      'q2024-1-14':'5 modifiables',
      'q2024-1-15':'Trouble léger',
      'q2024-1-16':'Hausse ou baisse',
      'q2024-1-17':'4 signes cardinaux',
      'q2024-1-18':'Outil et 4 critères',
      'q2024-1-19':'3 critères',
      'q2024-1-20':'2 critères',
      'q2024-1-21':'5 paramètres',
      'q2024-1-22':'Décrire le stade',
      'q2024-1-23':'Seuils et délai',
      'q2023-1-1':'3 changements et effets',
      'q2023-1-2':'4 critères',
      'q2023-1-3':'5 causes',
      'q2023-1-4':'4 activités',
      'q2023-1-5':'2 conditions',
      'q2023-1-6':'5 aides et financeurs',
      'q2023-1-7':'3 caractéristiques',
      'q2023-1-8':'4 sites',
      'q2023-1-9':'Classer les sites',
      'q2023-1-10':'6 effets précoces',
      'q2023-1-11':'2 différences',
      'q2023-1-12':'2 lésions',
      'q2023-1-13':'4 signes cardinaux',
      'q2023-1-14':'Profil du LCS',
      'q2023-1-15':'5 critères',
      'q2023-1-16':'2 diagnostics',
      'q2023-1-17':'Examen et objectif',
      'q2023-1-18':'2 indications',
      'q2023-1-19':'2 tests à décrire',
      'q2023-1-20':'5 complications',
      'q2023-1-21':'6 classes seules',
      'q2023-1-22':'Procédure et seuils',
      'q2023-1-23':'3 manifestations',
      'q2023-1-24':'5 prédispositions',
      'q2023-1-25':'Nature et stade',
      'q2023-1-26':'4 axes',
      'q2023-1-27':'Critères de gravité',
      'q2023-1-28':'Cibles par jour',
      'q2023-1-29':'Rythme par lieu',
      'q2023-1-30':'Seuils et cibles',
      'q2023-1-31':'2 axes',
      'q2023-1-32':'3 étiologies',
      'q2023-1-33':'Intra puis extra',
      'q2023-1-34':'Classer les signes',
      'q2023-1-35':'3 causes',
      'q2021-1-1':'Seuils et délai',
      'q2021-1-2':'5 manifestations',
      'q2021-1-3':'5 critères DSM-5',
      'q2021-1-4':'Bilan des chutes',
      'q2021-1-5':'8 facteurs',
      'q2021-1-6':'Première intention',
      'q2021-1-7':'Risque par score',
      'q2021-1-8':'3 critères',
      'q2021-1-9':'4 tests',
      'q2021-1-10':'Indications du scanner',
      'q2021-1-11':'5 familles',
      'q2021-1-12':'3 critères HAS',
      'q2021-1-13':'Échelle et 5 critères',
      'q2021-1-14':'5 classes',
      'q2021-1-15':'4 stades',
      'q2021-1-16':'6 facteurs internes',
      'q2021-1-17':'Bilan initial',
      'q2021-1-18':'4 classes',
      'q2021-1-19':'3 échelles',
      'q2021-1-20':'3 caractères',
      'q2021-1-21':'Classe à éviter',
      'q2021-1-22':'3 critères de Fried',
      'q2021-1-23':'2 paramètres',
      'q2020-1-1':'Diagnostic et indices',
      'q2020-1-2':'Connus et à chercher',
      'q2020-1-3':'Bilan puis traitement',
      'q2020-1-4':'Explorer davantage ?',
      'q2020-1-5':'Mesures sans médicament',
      'q2020-1-6':'Décision motivée',
      'q2020-2-1':'Profil de la douleur',
      'q2020-2-2':'Examen physique',
      'q2020-2-3':'Mesurer l’intensité',
      'q2020-2-4':'Retentissement',
      'q2020-2-5':'Signes radiologiques',
      'q2020-2-6':'2 autres causes',
      'q2020-2-7':'Mesures sans médicament',
      'q2020-2-8':'Premier traitement',
      'q2020-2-9':'Options et arguments',
      'q2019-1-1':'Définir la répétition',
      'q2019-1-2':'Après le séjour au sol',
      'q2019-1-3':'Tableau clinique',
      'q2019-1-4':'3 familles et exemples',
      'q2019-1-5':'Seuils et délai',
      'q2019-1-6':'Selon le contexte',
      'q2019-1-7':'Hors routine',
      'q2019-1-8':'2 tests',
      'q2019-1-9':'Principes communs',
      'q2019-2-1':'Croiser les indices',
      'q2019-2-2':'2 mécanismes',
      'q2019-2-3':'2 complications',
      'q2019-2-4':'4 mécanismes',
      'q2019-2-5':'Une échelle',
      'q2019-2-6':'3 mesures',
      'q2019-2-7':'Formule de l’IMC',
      'q2019-2-8':'État nutritionnel',
      'q2018-1-1':'Lire le bilan',
      'q2018-1-2':'Urgence à exclure',
      'q2018-1-3':'4 examens',
      'q2018-1-4':'Risque et sodium',
      'q2018-1-5':'Baisse du potassium',
      'q2018-1-6':'Hausse du potassium',
      'q2018-1-7':'Mécanisme probable',
      'q2018-1-8':'Corriger le trouble',
      'q2018-2-1':'Anomalies de la NFS',
      'q2018-2-2':'Déficit probable',
      'q2018-2-3':'Un seul dosage',
      'q2018-2-4':'Relier au déficit',
      'q2018-2-5':'Relier au résultat',
      'q2018-2-6':'Diagnostic commun',
      'q2018-3-1':'Nom du tableau',
      'q2018-3-2':'Causes iatrogènes',
      'q2018-3-3':'Imagerie urgente',
      'q2018-3-4':'4 au maximum',
      'q2018-3-5':'Médicament à risque',
      'q2018-3-6':'2 autres causes',
      'q2018-3-7':'Suivi et objectif',
      'q2018-4-1':'Éléments du score',
      'q2018-4-2':'Calcul du risque',
      'q2018-4-3':'Indication motivée',
      'q2018-4-4':'Avant traitement',
      'q2018-4-5':'Nom de la loi',
      'q2018-4-6':'Terme juridique',
      'q2018-4-7':'Rôle du conjoint',
      'q2017-1-1':'Symptômes rapportés',
      'q2017-1-2':'Signes à rechercher',
      'q2017-1-3':'Causes de fond',
      'q2017-1-4':'Déclencheurs',
      'q2017-1-5':'Bilan de poussée',
      'q2017-1-6':'Phase aiguë',
      'q2017-1-7':'Traitement adapté',
      'q2017-1-8':'Suivi à domicile',
      'q2017-1-9':'Prévention',
      'q2017-2-1':'Définition DSM-5',
      'q2017-2-2':'3 signes cardinaux',
      'q2017-2-3':'Examen clinique',
      'q2017-2-4':'Hypothèses',
      'q2017-2-5':'Signes distinctifs',
      'q2017-2-6':'Critères actuels',
      'q2017-2-7':'Avec et sans médicament',
      'q2016-1-1':'Autres signes',
      'q2016-1-2':'Diagnostics proches',
      'q2016-1-3':'Déclencheurs',
      'q2016-1-4':'Bilan justifié',
      'q2016-1-5':'Soins immédiats',
      'q2016-1-6':'Suivi au long cours',
      'q2015-1-1':'Agents probables',
      'q2015-1-2':'3 signes',
      'q2015-1-3':'5 signes de gravité',
      'q2015-1-4':'Indices biologiques',
      'q2015-1-5':'Bactériologie',
      'q2015-1-6':'Antibiotiques et doses',
      'q2015-1-7':'Autres médicaments',
      'q2015-1-8':'Mesures de soins',
      'q2015-1-9':'5 facteurs de terrain',
      'q2015-1-10':'En institution',
      'q2014-1-1':'Signes cognitifs',
      'q2014-1-2':'Comportement',
      'q2014-1-3':'3 traits évolutifs',
      'q2014-1-4':'2 signes physiques',
      'q2014-1-5':'Terrain prédisposant',
      'q2014-1-6':'Causes iatrogènes',
      'q2014-1-7':'Autres déclencheurs',
      'q2014-1-8':'Complications',
      'q2014-1-9':'Bilan initial',
      'q2014-1-10':'Principes de soins',
      'q2013-1-1':'Risque osseux',
      'q2013-1-2':'Anomalie et causes',
      'q2013-1-3':'Critères nutritionnels',
      'q2013-1-4':'Effets du décubitus',
      'q2013-1-5':'Prévention et 4 stades',
      'q2013-1-6':'Règles de prescription',
      'q2012-1-1':'Urgences à chercher',
      'q2012-1-2':'Causes fréquentes',
      'q2012-1-3':'Bilan en deux temps',
      'q2012-1-4':'Risque de récidive',
      'q2012-1-5':'Tableau post-chute',
      'q2011-1-1':'Critères DSM-IV',
      'q2011-1-2':'Interroger le patient',
      'q2011-1-3':'Apport de l’aidant',
      'q2011-1-4':'Examen et motifs',
      'q2011-1-5':'Noms seuls',
      'q2011-1-6':'Examens et résultats',
      'q2011-1-7':'Traitement spécifique',
      'q2011-1-8':'Suivi sous traitement',
      'q2011-1-9':'Organisation au quotidien',
      'q2011-1-10':'Manifestations à citer',
      'q2010-1-1':'Diagnostic clinique',
      'q2010-1-2':'Prédispositions',
      'q2010-1-3':'Déclencheurs',
      'q2010-1-4':'Premiers examens',
      'q2010-1-5':'Scanner d’emblée',
      'q2010-1-6':'Seconde intention',
      'q2010-1-7':'Principes généraux',
      'q2010-1-8':'Indication et stratégie',
      'q2009-1-1':'Examen à l’arrivée',
      'q2009-1-2':'Explorations',
      'q2009-1-3':'Risques par mécanisme',
      'q2009-1-4':'Conduite thérapeutique',
      'p2025-1-1':'Hiérarchiser',
      'p2025-1-2':'2 associations',
      'p2025-1-3':'Examen et résultat',
      'p2025-1-4':'Adapter et justifier',
      'p2025-1-5':'Prescription initiale',
      'p2025-2-1':'Ordonnance de fond',
      'p2025-2-2':'Indices en faveur',
      'p2025-2-3':'2 outils et emploi',
      'p2025-2-4':'Autres causes',
      'p2025-2-5':'Lire les D-dimères',
      'p2025-2-6':'Confirmer le diagnostic',
      'p2025-2-7':'Score et 3 signes',
      'p2025-2-8':'Dix jours à prescrire',
      'p2025-2-9':'Prévenir les risques',
      'p2025-3-1':'Signes de gravité',
      'p2025-3-2':'Diagnostic retenu',
      'p2025-3-3':'Réponse motivée',
      'p2025-3-4':'À l’arrivée',
      'p2025-3-5':'Choix et durée',
      'p2025-3-6':'Indication de SMR',
      'p2025-4-1':'Diagnostic et gravité',
      'p2025-4-2':'Médicaments et risques',
      'p2025-4-3':'Facteurs et gravité',
      'p2025-4-4':'Critères et contexte',
      'p2025-4-5':'Tests puis bilan',
      'p2024-1-1':'Précaution de prescription',
      'p2024-1-2':'Analyse de prescription',
      'p2024-1-3':'Créatininémie',
      'p2024-1-4':'Hypernatrémie',
      'p2024-1-5':'Interpréter la CRP',
      'p2024-1-6':'Bilan à ce stade',
      'p2024-1-7':'Premières 24 h',
      'p2024-1-8':'Diagnostic et indices',
      'p2024-1-9':'Déclencheurs présents',
      'p2024-1-10':'2 autres facteurs',
      'p2024-1-11':'Adapter les soins',
      'p2024-1-12':'Nouvelle hypothèse',
      'p2024-2-1':'Discuter le stade',
      'p2024-2-2':'Discuter l’IMC',
      'p2024-2-3':'Relier au cas',
      'p2024-2-4':'Arguments contre',
      'p2024-2-5':'Plan de soins',
      'p2024-2-6':'Justifier le recours',
      'p2023-1-1':'Mécanismes et indices',
      'p2023-1-2':'Qualifier la baisse',
      'p2023-1-3':'Indices en faveur',
      'p2023-1-4':'Objectifs de l’IRM',
      'p2023-1-5':'Médical et social',
      'p2023-1-6':'Trouble suspecté',
      'p2023-1-7':'Lire l’ECG',
      'p2023-1-8':'Lire la coupe',
      'p2023-2-1':'Urgence et ordonnance',
      'p2023-2-2':'2 mécanismes',
      'p2023-2-3':'Pertinence du choix',
      'p2023-2-4':'Trouble et cause',
      'p2023-2-5':'Sortie et encadrement',
      'p2023-2-6':'Après réintroduction',
      'p2023-3-1':'Terrain de chute',
      'p2023-3-2':'Un effet par traitement',
      'p2023-3-3':'Complications aiguës',
      'p2023-3-4':'Anomalies et causes',
      'p2023-3-5':'Décisions à 24 h',
      'p2023-3-6':'Voie, soluté, volume',
      'p2020-1-1':'Hypothèses et indices',
      'p2020-1-2':'Après le bilan',
      'p2020-1-3':'Plan des 24 h',
      'p2020-1-4':'Réviser l’ordonnance',
      'p2020-1-5':'Étapes de décision',
      'p2020-2-1':'Premières mesures',
      'p2020-2-2':'Réviser les hypothèses',
      'p2020-2-3':'Diagnostic et soins',
      'p2020-2-4':'Causes et bilan',
      'p2019-1-1':'Indices du récit',
      'p2019-1-2':'Critères à compléter',
      'p2019-1-3':'Formes cliniques',
      'p2019-1-4':'Déclencheurs et causes',
      'p2019-1-5':'Examen justifié',
      'p2019-1-6':'Lire l’ECG',
      'p2019-1-7':'Diagnostic retenu',
      'p2019-1-8':'Biologie urgente',
      'p2019-1-9':'Indication et emploi',
      'p2019-1-10':'Nouveaux syndromes',
      'p2018-1-1':'NFS et réticulocytes',
      'p2018-1-2':'2 examens',
      'p2018-1-3':'Calcul et sens',
      'p2018-1-4':'Évaluation clinique',
      'p2018-1-5':'2 signes physiques',
      'p2018-1-6':'4 anomalies',
      'p2018-1-7':'8 facteurs',
      'p2018-1-8':'2 médicaments',
      'p2018-1-9':'Cause des myalgies',
      'p2018-1-10':'Retour à domicile',
      'p2018-2-1':'Signes présents',
      'p2018-2-2':'2 points à préciser',
      'p2018-2-3':'6 éléments',
      'p2018-2-4':'10 au maximum',
      'p2018-2-5':'Famille à choisir',
      'p2018-2-6':'Adapter sans délai',
      'p2018-3-1':'Première hypothèse',
      'p2018-3-2':'Examen décisif',
      'p2018-3-3':'4 au maximum',
      'p2018-3-4':'Traitement immédiat',
      'p2018-3-5':'3 paramètres',
      'p2018-4-1':'Définir la répétition',
      'p2018-4-2':'3 indices',
      'p2018-4-3':'3 examens',
      'p2018-4-4':'Bilan anormal',
      'p2018-4-5':'Révision justifiée',
      'p2018-4-6':'Risque psychologique',
      'p2017-1-1':'Caractères du souffle',
      'p2017-1-2':'Donnée manquante',
      'p2017-1-3':'Lecture de l’ECG',
      'p2017-1-4':'Compléter le bilan',
      'p2017-1-5':'Urgence et justification',
      'p2017-1-6':'Intervention et motif',
      'p2017-1-7':'Lire la NFS',
      'p2017-1-8':'Chercher la cause',
      'p2017-1-9':'2 priorités',
      'p2017-2-1':'3 hypothèses',
      'p2017-2-2':'Examen à compléter',
      'p2017-2-3':'But de chaque examen',
      'p2017-2-4':'Geste à double visée',
      'p2017-2-5':'Cause, bilan et soins',
      'p2017-2-6':'Mécanismes en jeu',
      'p2017-2-7':'Diagnostic et stratégie',
      'p2017-2-8':'Nutrition et albumine',
      'p2017-2-9':'Soins par étapes',
      'p2016-1-1':'Facteurs de chute',
      'p2016-1-2':'Biologie initiale',
      'p2016-1-3':'Imagerie et indications',
      'p2016-1-4':'Hypothèses à ce stade',
      'p2016-1-5':'Urgence par hypothèse',
      'p2016-1-6':'Causes probables',
      'p2016-1-7':'Sortie et ordonnance',
      'p2015-1-1':'État et arguments',
      'p2015-1-2':'Causes suspectées',
      'p2015-1-3':'Bilan nutritionnel',
      'p2015-1-4':'Bilan et médicaments',
      'p2015-1-5':'3 domaines et outils',
      'p2015-1-6':'Adapter l’ordonnance',
      'p2015-1-7':'Aider à domicile',
      'p2014-1-1':'5 hypothèses',
      'p2014-1-2':'Diagnostic et séquence',
      'p2014-1-3':'Autres examens',
      'p2014-1-4':'Risques aigus',
      'p2014-1-5':'Traitement proposé',
      'p2014-1-6':'Soins sur 48 h',
      'p2014-1-7':'Décision et conditions',
      'p2014-1-8':'Bilan et suite des soins',
      'p2014-1-9':'Trier les traitements',
      'p2013-1-1':'Expliquer les chutes',
      'p2013-1-2':'Un seul examen',
      'p2013-1-3':'Interpréter le bilan',
      'p2013-1-4':'Ordonnance sur 24 h',
      'p2013-1-5':'Diagnostic argumenté',
      'p2013-1-6':'2 examens',
      'p2013-1-7':'Tests brefs',
      'p2013-1-8':'Profil des erreurs',
      'p2013-1-9':'Classement pour l’APA',
      'p2012-1-1':'Syndrome et causes',
      'p2012-1-2':'Interpréter et prescrire',
      'p2012-1-3':'Hypothèse et contrôle',
      'p2012-1-4':'Syndrome et orientation',
      'p2012-1-5':'Aides et financement',
      'p2011-1-1':'4 examens',
      'p2011-1-2':'Expliquer la valeur',
      'p2011-1-3':'Réagir à l’INR',
      'p2011-1-4':'Contrôles cliniques',
      'p2011-1-5':'Biologie sur 24 h',
      'p2011-1-6':'Imagerie et motif',
      'p2011-1-7':'Lire l’hémogramme',
      'p2011-1-8':'Poursuivre le bilan',
      'p2011-1-9':'Recherche de cause',
      'p2011-1-10':'Conseils au retour',
      'p2010-1-1':'Urgences vitales',
      'p2010-1-2':'Explorations urgentes',
      'p2010-1-3':'Soins immédiats',
      'p2010-1-4':'4 causes',
      'p2010-1-5':'Facteurs de chute',
      'p2010-1-6':'Consignes à l’équipe',
      'p2010-1-7':'Mesurer l’autonomie',
      'p2010-1-8':'Aides au retour',
      'p2009-1-1':'Terrain et cause',
      'p2009-1-2':'Étiologie et indices',
      'p2009-1-3':'Tests cognitifs',
      'p2009-1-4':'Indices de fragilité',
      'p2009-1-5':'Hypothèse et soins',
    };
    function promptFocus(t){
      if(t.forecast){
        const task=globalThis.EvcVisuals?.items[t.id];
        const quantity=task?.cue?.match(/^([2-9]|10) /);
        return [task?.cue||(t.track==='F'?'Fondamentales':'Pratique'),Number(quantity?.[1]||0)];
      }
      const label=guidance[t.id]||'À résoudre';
      const n=label.match(/(?:^| et )([2-9]|10) /);
      return [label,t.id==='q2025-1-31'?0:Number(n?.[1]||0)];
    }
    function cue(t){
      const [word,n]=promptFocus(t);
      const slots=n?Array.from({length:n},(_,i)=>`<i style="--j:${i}"></i>`).join(''):'';
      return `<div class="eaCue"><strong>${esc(word)}</strong>${slots?'<span aria-hidden="true">'+slots+'</span>':''}</div>`;
    }
    function underline(root,pattern){
      if(!root)return;
      const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
      let node;
      while((node=walker.nextNode())){
        const m=node.nodeValue.match(pattern);if(!m)continue;
        const tail=node.splitText(m.index);tail.splitText(m[0].length);
        const mark=document.createElement('mark');mark.textContent=tail.nodeValue;tail.replaceWith(mark);return true;
      }
    }
    const act=/\b(?:précisez|donnez|décrivez|expliquez|citez|nommez|calculez|indiquez|proposez|justifiez|argumentez|relevez|recherchez|analysez|identifiez|définissez|interprétez)\b|énumérez|mécanisme|propriété pharmacologique|oui ou non|critères|conduite à tenir|hypothèse|diagnostic|précaution|traitement|démarche|signes|précisez|définit|famille|proposez|interventions|distinguez|caractérisez|explorations|examens|indices|choisissez|décidez|commentez|calcul|modalités|mécanismes|manifestations|anomalies|facteurs|retentissement|classe|conditions|mesurez|nommez|estimez|réagissez|recherchez|est-il|retenez|complétez|détaillez|organisez|suggèrent/i;
    function preparePrompt(el,t){
      const [,n]=promptFocus(t),q=el.querySelector('h2');
      const digit=['','','deux','trois','quatre','cinq','six','sept','huit','neuf','dix'][n];
      const count=n&&new RegExp('(?:^|(?<=\\s))('+n+'|'+digit+')(?:\\s+(?:grandes? |principales? |autres? )?[a-zéèêàâîôùûç-]+)?(?![a-z0-9])','iu');
      if(!n||!underline(q,count))underline(q,act);
      const texts=document.createTreeWalker(el.querySelector('.eaAsk'),NodeFilter.SHOW_TEXT);
      while(texts.nextNode())texts.currentNode.nodeValue=texts.currentNode.nodeValue.replace(/ (?=[?!:;])/g,'\u00a0');
      const info=t.id==='q2020-1-6'?'Le sujet numérote aussi cette sixième question « 4 ».':
        session.instruction&&t===session.rows[0].item?session.instruction:'';
      if(info){
        const note=document.createElement('p');
        note.className='eaInstruction';note.textContent=info;
        el.querySelector('.eaAsk').append(note);
      }
    }
    // Petites scènes vectorielles originales. Le mouvement porte sur la fonction
    // illustrée, par exemple le ralentissement du transit ou la rétention.
    const drawings={
      // Pictogrammes animés des deux séries de blancs.
      home:'<path fill="#fff" d="M12 27v27h40V27L32 10Z"/><path fill="#f3b56c" d="M5 29 32 6l27 23-5 5-22-19-22 19Z"/><path class="edBeat" stroke="#148779" stroke-width="6" d="M32 29v15m-7.5-7.5h15"/>',
      law:'<path d="M32 10v43M17 55h30M24 50h16"/><circle fill="#fac675" cx="32" cy="10" r="4"/><g class="edRoll"><path d="M9 18h46M15 18 5 38h20ZM49 18 39 38h20Z"/><path d="M5 38a10 9 0 0 0 20 0Z" fill="#6ed4c1"/><path d="M39 38a10 9 0 0 0 20 0Z" fill="#ffbf79"/></g>',
      scan:'<circle cx="27" cy="26" r="21" fill="#e1f4fd"/><path stroke-width="8" d="M43 42l13 13"/><path pathLength="1" class="edPath" stroke="#137a7e" d="M11 27h8l5-11 5 19 5-10h8"/>',
      pain:'<circle cx="32" cy="32" r="25" fill="#ffdbbb" stroke="#ce613e"/><path class="edBeat" d="m32 5-13 30h12l-3 23 17-31H33l6-22Z" fill="#fff2a1"/>',
      blood:'<path fill="#f59b98" d="M32 5Q13 28 13 40a19 18 0 0 0 38 0Q51 28 32 5Z"/><path d="M20 39q0 11 11 12" stroke="white" stroke-width="4"/><g class="edBeat" stroke="#9d273b" fill="#da4e66"><ellipse cx="35" cy="32" rx="8" ry="5"/><path d="M32 32h6"/></g>',
      kidney:'<path class="edShow" fill="#f49a8a" d="M25 14Q16 5 8 18C0 32 7 49 18 45Q28 40 22 33Q18 28 26 24Q30 19 25 14ZM39 14Q48 5 56 18C64 32 57 49 46 45Q36 40 42 33Q46 28 38 24Q34 19 39 14Z"/><path class="edPath" pathLength="1" stroke="#188284" d="M21 28q8 0 8 11v17m14-28q-8 0-8 11v17"/>',
      vax:'<g transform="rotate(42 32 32)"><path d="M25 5h14m-7 0v12M18 17h28m-14 26v18"/><rect x="22" y="17" width="20" height="27" rx="3" fill="#fff"/><path class="edDrain" d="M25 23h14v18H25Z" stroke="none" fill="#43beab"/><path d="M22 24h7m-7 7h5m-5 7h7"/></g>',
      sugar:'<rect x="9" y="6" width="35" height="44" rx="7" fill="#94d5dc"/><rect x="14" y="12" width="25" height="19" rx="2" fill="#fff"/><path d="M21 50h10v10H21Z" fill="#fff"/><path pathLength="1" class="edPath" d="M17 22h4l3-6 4 11 4-6h4"/><circle cx="26" cy="40" r="4" fill="white"/><path class="edBeat" fill="#f48c8a" d="M52 23q-14 19 0 20 14-1 0-20Z"/>',
      infection:'<g class="edRoll"><path d="M32 5v54M5 32h54M12 12l40 40m0-40L12 52"/><circle cx="32" cy="32" r="19" fill="#83d8c6"/><path d="M28 5h8M5 28v8m54-8v8m-31 23h8M9 15l6-6m34 0 6 6M9 49l6 6m34 0 6-6"/><g fill="#fff"><circle cx="27" cy="25" r="4"/><circle cx="39" cy="31" r="3"/><circle cx="29" cy="40" r="3"/></g></g>',
      ecg:'<rect x="4" y="9" width="56" height="40" rx="6" fill="#dcf3fa"/><path d="M32 49v7M19 56h26"/><path d="M9 31h9l5-7 5 16 6-25 5 18 6-5h10" pathLength="1" class="edPath" stroke="#098274" stroke-width="3"/>',

     artere:`<path d="M5 8h54v48H5" fill="#edb7ab" stroke="none"/><path d="M5 20h54v24H5" fill="#fff2ed" stroke="none"/><path d="M5 8h54M5 20h54M5 44h54M5 56h54"/><path class="edPath" d="M10 32h42m-8-7 8 7-8 7" pathLength="1" stroke="#ad493c" stroke-width="4"/>`,
     reflexe:`<circle cx="18" cy="10" r="6" fill="#fad399"/><path d="M12 19h12l3 18h-3l-2 21h-8l-2-21H9Z" fill="#8ad4c4"/><g class="edDown"><path d="M45 10v37m-9-10 9 10 9-10" stroke="#ac5531" stroke-width="4"/></g><path d="M34 57h22"/>`,
     salive:`<path fill="#f1aaa1" d="M5 31Q21 19 26 21L32 24Q39 17 45 22L59 31Q49 48 32 48T5 31Z"/><path d="M6 31Q32 37 58 31"/><path class="edDry" fill="#60c5ea" d="M43 40q-12 15 0 16 11-2 0-16Z"/><path class="edShow" d="M22 35l2 5-2 4m15-9-2 6 2 6"/>`,
     bowel:`<path d="M13 44V20Q13 11 22 13H46Q53 13 52 21V42Q52 48 45 48H34V57" stroke="#984c47" stroke-width="12"/><path d="M13 44V20Q13 11 22 13H46Q53 13 52 21V42Q52 48 45 48H34V57" stroke="#f5af99" stroke-width="8"/><path d="M23 27h13q8 0 3 6H25q-6 4 0 8h12" stroke="#cd7d64" stroke-width="5"/><path d="M7 25h5m-5 9h5m13-27v6m12-6v6m15 17h6m-7 9h6"/><circle class="edSlow" cx="32" cy="13" r="4" fill="#824437"/>`,
     bladder:`<path d="M13 6q0 12 9 18M51 6q0 12-9 18M29 46v13m6-13v13"/><path class="edFill" d="M11 28C11 9 53 9 53 28Q53 48 32 50Q11 48 11 28" fill="#edb866"/><path d="M15 27q15 4 34 0" opacity=".6"/><path class="edShow" stroke="#b53f3e" stroke-width="4" d="M25 54h14"/>`,
     focus:`<path fill="#fff" d="M4 31Q32 0 60 31Q32 62 4 31Z"/><circle cx="32" cy="31" r="12" fill="#72cad2"/><circle class="edBlur" cx="32" cy="31" r="7" fill="#183c52"/><path class="edShow" d="M6 16V9h8m36 0h8v7M6 46v7h8m36 0h8v-7"/>`,
     thought:`<path d="M19 54v-9C3 34 10 8 31 8q18 0 20 18l6 10-6 2v9H39v9" fill="#e1dcff"/><path class="edPath" pathLength="1" d="M14 30q12-22 19-9t-6 10q-6-2 5-12t10 14q-1 6-10 5" stroke="#7353bd" stroke-width="3"/><circle cx="42" cy="29" r="1.5" fill="#214566"/>`,
     scale:`<rect x="7" y="9" width="50" height="46" rx="9" fill="#c6e8df"/><path d="M17 25q15-21 30 0l-7 7H24Z" fill="#fff"/><path d="M32 30V19" stroke-width="3" class="edNeedle"/><path d="M18 41v6m28-6v6"/>`,
     energy:`<rect x="6" y="19" width="48" height="26" rx="5" fill="#fff"/><path d="M56 27h3v10h-3"/><rect class="edDrain" x="11" y="24" width="10" height="16" rx="2" fill="#e49353" stroke="none"/>`,
     muscle:`<path d="M5 38l9-24 13-4 5 7-10 7-2 9c10-7 20-4 24 1l10-4 5 19q-17 8-46 0Z" fill="#edaf89"/><path class="edFlex" d="M23 39q6-15 18-3m-7 9q6 0 10-4"/><path class="edShow" d="M39 15v7m9-4-4 6"/>`,
     walking:`<g fill="#72beb1"><path class="edStep" d="M17 30C2 4 35 6 28 29l-2 7H16Zm0 10h10v4q-5 10-10 0Z"/><path class="edStep2" d="M46 20C60-4 29-4 36 19l2 7h10zm0 10H36v4q6 10 10 0Z"/></g><path d="M14 57h35" stroke-dasharray="3 5"/>`,
     grip:`<rect x="27" y="8" width="25" height="43" rx="6" fill="#99d2d5"/><rect x="34" y="16" width="10" height="26" rx="4" fill="white"/><g class="edFlex" fill="#eeb887"><path d="M13 57q3-6-3-15Q3 23 14 23l8 6V16q0-5 5-5h10q7 0 5 7 6 4 1 10 6 3 0 9 4 7-6 10l-6 10"/><path d="M27 19h15m-15 9h16m-16 9h16"/></g>`,
     heart:`<path class="edBeat" d="M32 54C-21 14 23 0 32 20 42 0 84 14 32 54Z" fill="#ee9c9b"/><path class="edPath" pathLength="1" d="M3 32h18l6-9 7 19 6-10h21"/>`,
     lungs:`<path d="M32 6v22m-13 9 13-12 13 12" stroke-width="5"/><g class="edFlex" fill="#ffb6ab"><path d="M27 16Q12 11 6 44T27 44ZM37 16Q52 11 58 44T37 44Z"/></g><path d="M17 40l10-11m10 0 10 11"/>`,
     pill:`<g class="edRoll" transform="rotate(-40 32 32)"><rect x="6" y="20" width="52" height="24" rx="12" fill="#fff"/><path d="M31 20H18a12 12 0 0 0 0 24h13Z" fill="#7dc7af"/></g><path d="m43 52 5 5 11-13" class="edPath" pathLength="1"/>`,
     pressure:`<path fill="#f2bc93" d="M4 36q11-4 16 0q12 6 24 0q5-4 16 0v15H4z"/><path fill="#cf7670" d="M4 51h56v8H4z"/><g class="edDown"><path d="M32 6v23M21 19l11 11 11-11" stroke-width="4"/><rect x="13" y="29" width="38" height="7" rx="3" fill="#b9c9e6"/></g>`,
     shear:`<path fill="#f2bc93" d="M4 30h43l13 22H16z"/><path d="M5 53h55M11 16h37l-7-7m7 7-7 7" class="edPath" pathLength="1"/><path d="M19 31l11 18m0-18 10 18" stroke="#bf6451"/>`,
     friction:`<path d="M5 46h54M5 54h54" stroke="#d88b78" stroke-width="6"/><g class="edSide"><rect x="14" y="28" width="36" height="12" rx="3" fill="#abc7ec"/><path d="M13 16h38m-31-7-7 7 7 7m24-14 7 7-7 7"/></g>`,
     water:`<path fill="#91d2e8" d="M32 6C18 27 12 35 17 46q15 21 30 0C52 35 46 27 32 6Z"/><path class="edShow" d="M23 34q-3 9 5 12" stroke="white" stroke-width="4"/>`,
     protein:`<path fill="#e4edfb" d="M21 10h22v39a11 11 0 0 1-22 0Z"/><path fill="#f5c762" class="edFill" d="M22 30h20v19a10 10 0 0 1-20 0Z"/><path d="M22 24h6m-6 10h6m-6 10h6M16 9h32" stroke-width="4"/>`,
     meal:`<circle cx="32" cy="32" r="19" fill="#fff"/><circle cx="32" cy="32" r="13" stroke="#80b69f"/><path d="M5 11v17h4V11m-2 17v25M59 12q-8 9-5 20h5m0-20v41"/><path class="edPath" pathLength="1" stroke-width="7" stroke="#d69252" d="M24 32h15"/>`,
     bone:`<path fill="#fff" d="M10 17Q5 1 20 7q8 2 8 12l18 18q13-2 12 8 0 8-9 8-4 12-13 3-4-4-2-10L17 28Q0 30 5 20Z"/><path class="edPath" pathLength="1" stroke="#a75435" d="m23 32 9-4-4 10 11-4"/>`,
     balance:`<circle cx="32" cy="9" r="6" fill="#efa777"/><path class="edFlex" d="M32 16v18L20 53m12-19 12 19M12 19l20 6 20-9" stroke-width="5"/><path d="M8 57h48"/>`,
     time:`<circle cx="32" cy="34" r="23" fill="white"/><path d="M32 5v5M25 5h14M32 34h12"/><path class="edTick" stroke-width="4" d="M32 34V17"/>`,
     age:`<path class="edPath" pathLength="1" d="M7 52V9m0 43h50M15 43l12-9 9 2 18-22m-11 0h11v11" stroke-width="3"/>`,
     merge:`<circle cx="12" cy="16" r="7" fill="#e5a56d"/><circle cx="12" cy="48" r="7" fill="#92cfc6"/><path class="edPath" pathLength="1" d="M20 16q9 0 12 16H47M20 48q9 0 12-16"/><circle cx="52" cy="32" r="8" fill="#c4b5e3"/>`,
     care:`<path class="edPath" pathLength="1" d="M4 32l10-8 10 9 13-3q11 0 4 7l-11 5h13l12-10q10 0 3 8L44 53H20L5 44"/><path fill="#9adac6" d="M29 5h10v8h8v10h-8v7H29v-7h-8V13h8Z"/>`
    };
    Object.assign(drawings,{
      leak:`<path d="M13 6q0 12 9 18M51 6q0 12-9 18M29 40v10m6-10v10"/><path d="M11 25C11 9 53 9 53 25Q53 43 32 43Q11 43 11 25" fill="#edb866"/><path fill="#65c7ec" class="edLeak" d="M32 46q-10 13 0 14 10-1 0-14Z"/>`,
      rest:`<path d="M6 17v34m52-12v12M6 39h52q2-12-9-12H29v12" fill="#9adac6"/><circle cx="18" cy="31" r="6" fill="#ecaf93"/><path class="edPath" pathLength="1" d="M36 8v14m-5-6 5 6 5-6" stroke-width="4"/>`,
      up:`<path d="M9 49h46" stroke="#90b0ca" stroke-dasharray="3 4"/><g stroke="#7d387d" stroke-width="5" class="edHigher"><path d="M32 48V12m-13 13 13-13 13 13"/></g>`,
      down:`<path d="M9 15h46" stroke="#90b0ca" stroke-dasharray="3 4"/><g stroke="#126d86" stroke-width="5" class="edLower"><path d="M32 16v36M19 39l13 13 13-13"/></g>`
    });
    const selected={
      'q2023-1-1':'artere heart reflexe',
      'q2025-1-26':'down up up','q2024-1-16':'down up up','q2023-1-14':'down up up',
      'q2024-1-7':'salive bowel bladder focus thought',
      'q2025-1-2':'scale energy muscle walking grip','q2023-1-2':'scale energy walking grip','q2021-1-22':'scale energy walking',
      'q2025-1-1':'age merge balance care','q2024-1-1':'balance thought meal leak rest',
      'q2019-2-4':'pressure shear friction water','q2023-1-27':'scale scale protein','q2024-1-19':'scale scale muscle',
      'q2025-1-20':'balance balance walking walking'
    };
    function mini(key){
      return `<svg aria-hidden="true" viewBox="0 0 64 64" class="edMini" fill="none" stroke="#213f55" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${drawings[key]}</svg>`;
    }
    function findDrawing(line){
      const names=[
        [/xérostomie|sécheresse buccale/i,'salive'],[/constipation|fécalome|transit intestinal/i,'bowel'],
        [/rétention (aiguë )?(d.urine|urinaire)|globe vésical/i,'bladder'],[/incontinence urinaire/i,'leak'],
        [/acuité visuelle|accommodation|vision floue|ophtalmolog/i,'focus'],
        [/syndrome confusionnel|confusion aiguë|troubles cognitifs|inattention/i,'thought'],
        [/perte (de |du )?poids|amaigrissement|\bIMC\b/i,'scale'],[/préhension|dynamomètre/i,'grip'],
        [/sarcopénie|musculaire/i,'muscle'],[/épuisement|asthénie/i,'energy'],
        [/vitesse de marche|troubles? de (la )?marche|aide à la marche/i,'walking'],
        [/tachycardie|fréquence cardiaque|insuffisance cardiaque|fibrillation (atriale|auriculaire)/i,'heart'],
        [/dyspnée|pneumopathie|respiratoire|SpO₂/i,'lungs'],[/révision de l.ordonnance|réévalu.*traitement|polymédication|médicaments? (à risque|favorisant)/i,'pill'],
        [/déshydratation|hydratation|apports hydriques|natrémie|déficit (en eau|hydrique)/i,'water'],
        [/albuminémie|bilan biologique|prélèvement sanguin|hémogramme/i,'protein'],[/dénutrition|apports (nutritionnels|alimentaires|énergétiques)|enrichissement/i,'meal'],
        [/fracture (de|du|vertébrale)/i,'bone'],[/équilibre|chutes répétées/i,'balance']
      ];
      return names.find(([re])=>re.test(line))?.[1];
    }

    const casesWithMath={
      'p2018-1-3':['Indice de masse corporelle','42|÷|1,58²','≈ 16,8 kg/m²'],
      'p2025-4-1':['Perte de poids en six mois','(60 − 52)|÷|60|×|100','≈ 13,3 %'],
      'p2024-1-4':['Natrémie corrigée · Katz','148|+|1,6|×|(15,7 − 5,6) / 5,6','≈ 150,9 mmol/L'],
      'p2025-2-5':['Seuil ajusté si dosage en FEU','85|×|10|=|850 ng/mL','1 200 > 850 · EP non exclue'],
      'p2014-1-2':['Osmolarité efficace','2|×|168|+|22','= 358 mOsm/L'],
      'q2025-1-7':['Déficit en eau · repère à 140 mmol/L','Poids (kg)|×|Fraction d’eau|×|(160 / 140 − 1)','Volume en litres inconnu sans le poids'],
      'q2019-2-7':['IMC après une perte de 6 %','62 × 0,94|÷|1,74²','≈ 19,25 kg/m²'],
      'q2018-4-2':['CHA₂DS₂-VASc demandé','IC 1|+|Âge 2|+|Sexe 1','= 4 points'],
      'q2024-1-19':['Dénutrition à partir de 70 ans','1 critère phénotypique|+|1 critère étiologique','Les deux sont nécessaires'],
      'q2023-1-27':['Dénutrition déjà diagnostiquée','Perte de poids|ou|IMC|ou|Albuminémie','Un critère de sévérité suffit'],
      'q2025-1-1':['Plusieurs facteurs peuvent se cumuler','Terrain prédisposant|+|Événement aigu','Risque de perte d’autonomie']
    };
    function formula(t,parts=casesWithMath[t.id]){
      const [title,values,result]=parts.map(esc);
      return `<div class="edBoard edFormula"><strong>${title}</strong><div>${values.split('|').map((x,i)=>`<span style="--j:${i}" class="${i%2?'edOperator':'edValue'}">${x}</span>`).join('')}</div>
        <b style="--j:${values.split('|').length}">${result}</b></div>`;
    }
    function ordinalModel(cam,preset){
      const terms=cam?['1 · Début aigu et fluctuations','2 · Inattention','3 · Pensée désorganisée','4 · Vigilance altérée']:['Poids','Épuisement','Activité','Marche','Préhension'];
      return `<div class="edBoard edTest" data-rule="${cam?'cam':'fried'}">
       <strong>${cam?'CAM · 1 et 2, avec 3 ou 4':'Fried · 1 point par critère'}</strong>
       <small>${preset?'Critères du cas · modifie-les pour comparer.':'Exemple fictif · touche les critères présents.'}</small>
       <div class="edTerms">${terms.map((v,i)=>`<button type="button" aria-pressed="${preset?.includes(i)===true}" data-criterion="${i}" style="--j:${i}">${v}</button>`).join('')}</div>
       <output aria-live="polite"></output></div>`;
    }
    function updateRule(box){
      const picks=[...box.querySelectorAll('button')].map(b=>b.getAttribute('aria-pressed')==='true');
      const n=picks.filter(Boolean).length;
      const title=box.dataset.rule==='cam'?
        !picks[0]?'Critère 1 nécessaire':!picks[1]?'Critère 2 nécessaire':picks[2]||picks[3]?'CAM positive':'Il manque le critère 3 ou 4':
        n+' / 5 · '+(n>=3?'Fragile':n?'Préfragile':'Robuste');
      const out=box.querySelector('output');out.textContent=title;
      out.dataset.high=String(title==='CAM positive'||title.includes('Fragile'));
      if(!reduce())out.animate?.([{transform:'translateY(4px)',opacity:.45},{transform:'none',opacity:1}],{duration:205});
    }
    // Coupes indépendantes. Les tissus exposés guident le classement, sans échelle de profondeur.
    function wound(stage){
      const names=['','Peau intacte','Derme exposé','Graisse visible','Muscle exposé'];
      const y=[0,12,25,48,70][stage];
      return `<svg class="edCut" role="img" aria-label="Schéma du stade ${stage} · ${names[stage]}" viewBox="0 0 152 94">
       <rect x="4" y="12" width="144" height="76" rx="6" fill="#ec9a82"/>
       <rect x="4" y="12" width="144" height="6" rx="3" fill="#a65943"/>
       <path fill="#f3ce77" d="M4 35q9-8 18 0t18 0t18 0t18 0t18 0t18 0t18 0t18 0v26H4Z"/>
       <g fill="#e2aa42">${[16,34,52,70,88,106,124,141].map((x,i)=>`<ellipse cx="${x}" cy="${45+i%2*6}" rx="7" ry="6"/>`).join('')}</g>
       <rect x="4" y="61" width="144" height="27" rx="3" fill="#c15e58"/>
       <path stroke="#e89184" stroke-width="2" d="M7 67h138M7 74h138M7 81h138"/>
       ${stage===1?'<ellipse cx="76" cy="15" rx="30" ry="6" fill="#c0383d"/>':
         `<path d="M41 8Q55 ${y} 76 ${y}T111 8Z" fill="#fff" stroke="#a34143" stroke-width="3"/><path d="M38 6h77" stroke="#fff" stroke-width="9"/>`}
       <path class="edPath" stroke="#193650" stroke-width="2.8" stroke-linecap="round" fill="none" pathLength="1" d="M76 2V${y}m-4-4 4 4 4-4"/>
       <circle class="edShow" cx="76" cy="${y}" r="5" stroke="#fff" fill="#193650" stroke-width="1.5"/>
      </svg>`;
    }
    function receptor(){
      return `<figure class="edBoard edReceptor">
       <svg viewBox="0 0 294 114" aria-hidden="true">
        <path stroke="#73b9bb" stroke-width="12" stroke-linecap="round" d="M14 78H280"/>
        <path d="M116 95V54h17v12h28V54h17v41" fill="#217373" stroke="#195061" stroke-width="3"/>
        <g class="edBlock"><rect x="135" y="45" width="24" height="18" rx="4" fill="#b5483f"/><path stroke="#b5483f" stroke-width="2" d="M161 52h31"/></g>
        <g fill="#244977" class="edBounce"><circle cx="147" cy="17" r="9"/><circle cx="132" cy="13" r="5.5"/></g>
        <path stroke="#244977" stroke-width="1.6" d="M103 15h18"/>
        <g fill="#1e3b56" font-size="12" font-weight="650">
         <text x="6" y="19">Acétylcholine</text><text x="195" y="56" fill="#91372f">Amitriptyline</text>
         <text x="147" y="110" text-anchor="middle">Récepteur muscarinique</text>
        </g>
       </svg><figcaption>Le médicament occupe le récepteur et réduit l’action de l’acétylcholine.</figcaption>
      </figure>`;
    }
    function standing(){
      return `<figure class="edBoard edStanding">
       <strong>Pression artérielle et pouls</strong>
       <div class="edPostures">
        <div><svg viewBox="0 0 84 54" aria-hidden="true"><path d="M4 41h76M5 23v25m74-6v6"/><path d="M24 33h48" stroke-width="8"/><circle cx="13" cy="32" r="5"/></svg>Allongé<br>≥ 5 min</div>
        ${['1 min','3 min'].map((time,i)=>`<div style="--j:${i+1}"><svg viewBox="0 0 84 54" aria-hidden="true"><path d="M19 48h46M42 17v15l-7 14m7-14 7 14M34 30l8-12 8 12"/><circle cx="42" cy="9" r="5"/></svg>Debout<br>${time}</div>`).join('')}
       </div>
       <figcaption>Baisse soutenue en 3 min<br><strong>PAS ≥ 20 ou PAD ≥ 10 mmHg</strong></figcaption>
      </figure>`;
    }
    // Les repères ne sont créés qu’à l’ouverture du corrigé. Les dossiers
    // conservent leur propre barème, le texte intégral et leurs références.
    function mockDiagram(t,v){
      if(v.formula)return formula(t,v.formula);
      if(v.rule==='cam'||v.rule==='fried')return ordinalModel(v.rule==='cam',v.preset);
      if(v.rule==='standing')return standing();
      if(v.rule==='receptor')return t.id==='cg-s1F19'?receptor().replace('Amitriptyline','Médicament'):receptor();
      if(v.rule==='compare')return `<div class="edBoard edCompare">
       <strong>Quel impact sur l’indépendance ?</strong>
       <div><div style="--j:0">${mini('home')}<b>TNC léger</b>Déclin modeste<br>Indépendance préservée</div>
       <div style="--j:1">${mini('care')}<b>TNC majeur</b>Déclin significatif<br>Aide nécessaire</div></div></div>`;
      if(v.rule==='wound'){
        const caption=['','Peau intacte','Derme exposé','Graisse visible','Muscle exposé ici'];
        return `<figure class="edBoard edSections"><strong>${esc(v.title)}</strong><div>${v.stages.map((n,j)=>
          `<div style="--j:${j}">${wound(n)}<b>Stade ${n}</b>${caption[n]}</div>`).join('')}</div></figure>`;
      }
      if(v.rule==='ecg'){
        const fast=t.id==='cg-s4D4Q2';
        const peaks=fast?[22,65,131,187,225,294,343,414,453,525,573]:[61,181,301,421,541];
        return `<figure class="edBoard edRhythm"><strong>${fast?'Intervalles RR irréguliers':'Intervalles RR réguliers'}</strong>
          <div><img src="diffusion/evc-pub-rythme-0${fast?4:5}.svg" alt="Bande ECG du cas, dérivation DII">${peaks.map(x=>`<i aria-hidden="true" style="left:${x/6}%;--ms:${x*4}ms"></i>`).join('')}</div>
          <figcaption>${fast?'11 QRS en 6 s · ≈ 110/min':'5 QRS en 6 s · 50/min · PR de 240 ms'}</figcaption></figure>`;
      }
      return `<div class="edBoard edMemory"><div>${mini(v.icon)}<strong>${esc(v.title)}</strong></div>
        <ul aria-label="Mots-clés">${v.keys.map((key,i)=>`<li style="--j:${i}">${esc(key)}</li>`).join('')}</ul></div>`;
    }
    function diagram(t){
      const visual=globalThis.EvcVisuals?.items[t.id];
      if(visual)return mockDiagram(t,visual);
      // Respecter les consignes partielles. Les outils de calcul ne remplacent pas la liste demandée.
      if(casesWithMath[t.id])return formula(t);
      if(t.id==='q2024-1-8')return receptor();
      if(t.id==='q2024-1-18'||t.id==='q2025-1-2')return ordinalModel(t.id==='q2024-1-18');
      if(['q2025-1-19','q2024-1-23','q2023-1-22','q2021-1-1','q2019-1-5'].includes(t.id))return standing();
      if(t.id==='q2023-1-25')return `<figure class="edBoard edWound">${wound(2)}<figcaption><strong>Exemple de stade 2</strong>Perte superficielle avec derme exposé. Une phlyctène séreuse liée à la pression est une autre présentation possible.</figcaption></figure>`;
      if(t.id==='q2024-1-22')return `<figure class="edBoard edWound">${wound(3)}<figcaption><strong>Stade 3</strong>La perte de peau atteint la graisse. Le muscle reste recouvert.</figcaption></figure>`;
      return '';
    }
    const measurement=/(?:≥|≤|>|<|≈)?\s*\d+(?:[,.]\d+)?\s*(?:mmHg|mL\/min|mL|mmol\/L|mOsm\/L|mg\/L|ng\/mL|kg\/m²|kg|g\/L|g\/dL|minutes?|min|ans?|jours?|mois|heures?|semaines?|%)(?![a-z])/i;
    function assemble(sol,t){
      const plan=sol.querySelector('.wrPlan');
      if(!plan)return;
      const h=sol.querySelector('h3');
      h.insertAdjacentHTML('beforeend',`<button type="button" class="edReplay" data-exam="replay" aria-label="Rejouer les repères animés">${icon('M4 3v6h6M4 9a9 9 0 1 1-1 6',18)}Rejouer</button>`);
      const blocks=[...plan.querySelectorAll('.wrLines>li')];
      const special=diagram(t);
      if(special){
        const end=['q2024-1-18','q2025-1-2','q2024-1-8','q2024-1-19','q2023-1-27','q2025-1-1'].includes(t.id);
        plan.querySelector('.wrLines').insertAdjacentHTML(end?'afterend':'beforebegin',special);
        const box=plan.querySelector('.edTest');if(box)updateRule(box);
      }
      const visual=globalThis.EvcVisuals?.items[t.id];
      if(visual&&plan.querySelector('.edMemory')&&t.synthese==='Mots-clés · '+visual.keys.join(' · ')){
        sol.querySelector('.wrConclusion')?.remove();
      }
      const pics=visual?.lines||selected[t.id]?.split(' ')||[];
      const isStages=['q2021-1-15','q2013-1-5'].includes(t.id);
      if(isStages)plan.querySelector('.wrSubject small').textContent='Coupes indépendantes';
      const order=plan.dataset.layout==='ordre';
      blocks.forEach((li,i)=>{
        const value=li.querySelector('.wrText');if(!value)return;
        const line=value.textContent;
        const level=isStages&&line.match(/stade ([1-4]),/i)?.[1];
        const drawing=pics[i]||(!pics.length&&!special&&!order&&!isStages&&findDrawing(line));
        if(level||drawing){
          const svg=level?wound(+level):mini(drawing);
          const num=li.querySelector('.wrNo');
          li.classList.add('edPicture');
          // Une illustration complète le numéro, elle ne le remplace jamais.
          if(num)num.insertAdjacentHTML('afterend',svg);
          else li.insertAdjacentHTML('afterbegin',svg);
        }
        // Souligner le seuil exact sans le recomposer ni modifier les unités.
        if(!underline(value,measurement)&&!li.querySelector('.wrCaption,strong')){
          underline(value,/^(?:[a-z]\)\s)?[^,.():;]{2,38}(?=[,.():;]|\s(?:si|car|en cas de|dans|avec|pour|par|puis|afin de)\s|$)/i);
        }
        if(/^(?:oui|non)[.!]?$/i.test(line))li.dataset.binary=/^oui/i.test(line)?'oui':'non';
      });
    }
    function illustrateWritten(d,t){
      const sol=d.querySelector('.wrBody');
      if(!sol)return;
      if(!sol.classList.contains('eaSolution')){
        sol.classList.add('eaSolution','writtenVisual');
        sol.insertAdjacentHTML('afterbegin','<h3>Repères de correction</h3>');
        assemble(sol,t);
        sol.addEventListener('click',e=>{
          const b=e.target.closest('button');
          if(b?.hasAttribute('data-criterion')){
            b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));
            updateRule(b.closest('.edTest'));
          }
          if(b?.dataset.exam==='replay')illustrateWritten(d,t);
        });
      }
      sol.classList.toggle('eaQuiet',reduce());
      sol.querySelectorAll('.edPlay').forEach(el=>el.classList.remove('edPlay'));
      if(reduce())return;
      void sol.offsetWidth;
      sol.querySelectorAll('.wrLines>li,.edBoard,.wrConclusion').forEach((el,i)=>{
        el.style.setProperty('--wait',Math.min(5,i)*70+'ms');el.classList.add('edPlay');
      });
    }
    function runLesson(sol){
      watcher?.disconnect();
      if(reduce())return;
      const items=sol.querySelectorAll('.wrLines>li,.edBoard,.wrLead,.wrTrap,.wrConclusion');
      const play=entries=>{
        let i=0;
        for(const entry of entries){
          if(!entry.isIntersecting)continue;
          const el=entry.target;
          el.style.setProperty('--wait',Math.min(4,i++)*75+'ms');
          el.classList.add('edPlay');
          watcher?.unobserve(el);
        }
      };
      if(!window.IntersectionObserver){items.forEach(el=>el.classList.add('edPlay'));return}
      watcher=new IntersectionObserver(play,{root:sol.closest('.eaReading'),threshold:0});
      items.forEach(el=>watcher.observe(el));
    }

    // Vignettes originales, liées au lieu ou au motif annoncé. Aucun indice
    // diagnostique n'est tiré du corrigé pour la présentation initiale.
    const scenes={
      visit:`<path fill="#fff" d="M37 27v-7q0-5 5-5h11q6 0 6 5v7h-5v-6H42v6Z"/>
       <rect x="17" y="25" width="62" height="41" rx="8" fill="#41b5a7"/><path d="M24 28v35m47-35v35M18 45h60" opacity=".55"/>
       <circle cx="47" cy="45" r="13" fill="#fff"/><path d="M47 39v12M41 45h12" stroke="#168f83" stroke-width="5"/>
       <path fill="#fff" d="M72 55l5-8q4-6 10-2t1 11l-5 7z"/><path fill="#f3a274" d="M72 55l11 8-4 5q-5 6-10 2t-1-10Z"/>`,
      urgent:`<path d="M23 27h39v-7H23Z" fill="#f6ad67"/><path d="M41 18v-6m-10 7-5-6m25 6 5-6" stroke="#cd6938" stroke-width="3"/>
       <path fill="white" d="M14 28q0-4 5-4h39v8h14l13 16v14H14Z"/><path fill="#4ab7b4" d="M14 48h71v8H14Z"/>
       <path d="M59 34V51M26 35h13m-6-6v13" stroke-width="4"/><path d="M64 37h7l8 9H64Z" fill="#c0e8f4"/>
       <circle cx="28" cy="62" r="8" fill="#23465c"/><circle cx="70" cy="62" r="8" fill="#23465c"/><path d="M28 62h.1M70 62h.1" stroke="white" stroke-width="6"/>`,
      home:`<path fill="#fff" d="M19 36v29h51V35L44 14Z"/><path fill="#f3a577" d="M12 37l31-26q2-2 4 0l31 26-5 6-28-24-28 24Z"/>
       <path d="M28 64V44h15v20M52 43h10v10H52Z" fill="#80cfc4"/><path d="M12 66h76M38 54v1"/>
       <path d="M79 54V65m-6-21q-4 12 6 13 12 0 7-14-6-15-13 1Z" fill="#60ba9b"/>`,
      ward:`<path d="M13 68h74" stroke-width="3"/><path fill="#b0dfe1" d="M17 65V31h60v34"/><path fill="#fff" d="M30 67V14h34v53"/>
       <path stroke-width="6" stroke="#148e81" d="M47 22v13M40 28h14"/><path d="M41 66V51h12v15M24 40v3m0 7v3m46-13v3m0 7v3" fill="#f4b16b" stroke-width="3"/>
       <path d="M79 64V52m-7-7q-2 10 7 11 11 0 7-11-7-15-14 0Z" fill="#72caad"/>`,
      consult:`<g transform="rotate(-8 42 39)"><rect x="19" y="12" width="46" height="58" rx="5" fill="#77c9c5"/><rect x="24" y="17" width="36" height="48" rx="3" fill="#fff"/>
       <rect x="34" y="9" width="16" height="13" rx="4" fill="#ffc585"/><path d="M31 33h19m-19 9h23m-23 9h13"/></g>
       <path d="M58 31v10a12 12 0 0 0 24 0V30M58 31h4m20-1h-4M70 54v4a9 9 0 0 1-18 0" stroke-width="3"/>
       <circle cx="52" cy="54" r="6" fill="#ffc585"/>`,
      heart:`<path fill="#f8a58d" d="M48 66C36 53 5 38 19 20q11-14 29 1 17-15 29-1C91 37 61 54 48 66Z"/>
       <path d="M9 39h24l7-9 10 20 8-11h29" stroke="white" stroke-width="6"/><path d="M9 39h24l7-9 10 20 8-11h29" stroke-width="3"/>`
    };
    function vignette(row){
      const setting=row.c.scene||{
        'p2025-1-1':'urgent','p2025-2-1':'consult','p2025-3-1':'ward','p2025-4-1':'visit',
        'p2024-1-1':'visit','p2024-2-1':'ward','p2023-1-1':'consult','p2023-2-1':'ward','p2023-3-1':'home',
        'p2020-1-1':'visit','p2020-2-1':'ward','p2019-1-1':'urgent','p2018-1-1':'consult','p2018-2-1':'urgent',
        'p2018-3-1':'urgent','p2018-4-1':'home','p2017-1-1':'consult','p2017-2-1':'ward','p2016-1-1':'home',
        'p2015-1-1':'consult','p2014-1-1':'ward','p2013-1-1':'visit','p2012-1-1':'urgent','p2011-1-1':'urgent',
        'p2010-1-1':'visit','p2009-1-1':'ward','q2016-1-1':'heart'
      }[row.c.items[0].id];
      return setting?`<svg aria-hidden="true" class="eaSketch" viewBox="0 0 98 80" fill="none" stroke="#213e57" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path fill="var(--ea-bg)" stroke="none" d="M9 47Q-2 20 35 9T88 28Q106 62 68 73T9 47"/><path d="M9 19h8m-4-4v8m64-9h7m-3-4v8" stroke="var(--ea-color)"/>${scenes[setting]}</svg>`:'';
    }
    const symbols={
      history:'M3 11a9 9 0 1 1 2 7M3 4v7h6m3-4v6l4 2',
      pill:'M4 13l9-9a5 5 0 1 1 7 7l-9 9a5 5 0 0 1-7-7ZM8 9l7 7',
      exam:'M2 12h5l3-7 4 14 3-7h5',
      tests:'M8 3h8m-6 0v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 14h8',
      time:'M4 6h16v15H4ZM8 3v6m8-6v6M4 11h16m-12 5h4',
      clinical:'M6 4h12v17H6zM9 9h6m-6 4h6m-6 4h3'
    };
    function styleStory(block,first){
      for(const strong of block.querySelectorAll('.eaSubhead')){
        if(first&&block.firstElementChild===strong)continue;
        const t=strong.textContent;
        const key=/antécédents|terrain|histoire|pathologies/i.test(t)?'history':
          /ordonnance|traitement|médicament/i.test(t)?'pill':/examen|clinique|évaluation/i.test(t)?'exam':
          /bilan|biolog|résultat|prélèvement/i.test(t)?'tests':/J[0-9]|jours?|après|évolution/i.test(t)?'time':'clinical';
        strong.insertAdjacentHTML('afterbegin',icon(symbols[key],18));
      }
      const walker=document.createTreeWalker(block,NodeFilter.SHOW_TEXT),lines=[];
      while(walker.nextNode())lines.push(walker.currentNode);
      for(const node of lines){
        if(node.nodeValue.startsWith('• ')&&(!node.nextSibling||node.nextSibling.nodeName==='BR')){
          const item=document.createElement('span');item.className='eaRx';
          const dot=document.createElement('span');dot.className='eaDot';dot.textContent='• ';
          const dose=node.nodeValue.slice(2).match(/^(.+?) (\d[\d ]* mg) (· \d+ fois\/j)$/);
          if(dose){
            item.classList.add('eaDose');
            for(const word of dose.slice(1)){
              const cell=document.createElement('span');
              cell.textContent=word;
              if(!item.firstChild)cell.prepend(dot);else item.append(' ');
              item.append(cell);
            }
          }else item.append(dot,node.nodeValue.slice(2));
          if(node.nextSibling?.nodeName==='BR')node.nextSibling.remove();
          node.replaceWith(item);
        }
      }
    }

    // Lorsque chaque mesure de la ligne a une unité et un intervalle associé,
    // les aligner sans calcul, interprétation ou perte des décimales du sujet.
    function alignResults(block){
      const walker=document.createTreeWalker(block,NodeFilter.SHOW_TEXT),lines=[];
      while(walker.nextNode())lines.push(walker.currentNode);
      for(const node of lines){
        const raw=node.nodeValue,items=raw.split(/(?<=[.,])\s+(?=[A-Za-zÀ-ÿ])/);
        if(items.length<2)continue;
        const pairs=items.map(x=>x.match(/^([A-Za-zÀ-ÿ⁺⁻]+)\s+(\d[\d, ]*\s*(?:mmol\/L|µmol\/L|mg\/L|g\/L|T\/L|G\/L|%|fL|µm³))\s+(\([^)]+\))([,.]?)$/));
        if(!pairs.every(Boolean))continue;
        const rows=document.createElement('span');rows.className='eaMeasures';
        for(const [,key,value,range,stop] of pairs){
          const line=document.createElement('span');line.className='eaMeasure';
          for(const [tag,str] of [['span',key+' '],['b',value+' '],['small',range]]){
            const unit=document.createElement(tag);unit.textContent=str;line.append(unit);
          }
          if(stop){const punctuation=document.createElement('span');punctuation.hidden=true;punctuation.textContent=stop;line.append(punctuation)}
          rows.append(line);
        }
        if(node.nextSibling?.nodeName==='BR')node.nextSibling.remove();
        node.replaceWith(rows);
      }
    }

    // Un même texte clinique et un seul défilement pour toute la situation.
    // Les ajouts n'existent dans la feuille qu'à partir de leur question.
    let narrative,seriesCase,returnY=0,touch;
    function articleText(markup){
      const section=document.createElement('div');
      section.innerHTML=markup;
      // Éviter les retours à la ligne au milieu d’un nombre ou avant l’unité.
      const texts=document.createTreeWalker(section,NodeFilter.SHOW_TEXT);
      while(texts.nextNode()){
        const node=texts.currentNode;
        if(!node.nodeValue.startsWith('• '))node.nodeValue=node.nodeValue
          .replace(/ (?=[?!:;])/g,'\u00a0')
          .replace(/(\d) (?=\d{3}(?!\d)|%|°C|mg\b|kg\b|mmHg\b)/g,'$1\u00a0');
      }
      // Sous-titres déjà présents dans l'énoncé, sans interpréter les résultats.
      for(const strong of section.querySelectorAll('strong')){
        const before=strong.previousSibling,after=strong.nextSibling;
        if((!before||before.nodeName==='BR')&&after?.nodeName==='BR'){
          strong.className='eaSubhead';
          after.remove();
        }
      }
      return section;
    }
    function insertNarrative(row,oldY,fromBack,direct,atQuestion){
      const box=face().querySelector('.eaReading');
      const changed=seriesCase!==row.c;
      seriesCase=row.c;
      if(changed){
        narrative=document.createElement('div');
        narrative.className='eaStory';
      }
      const parts=api().caseParts(row);
      while(narrative.children.length>parts.length)narrative.lastElementChild.remove();
      let addition;
      for(const {key,html} of parts.slice(narrative.children.length)){
        const block=articleText(html);
        block.dataset.step=key;
        if(key>=0){
          block.insertAdjacentHTML('afterbegin',`<small class="eaMoment">${session.selection?'Document du cas':'Suite du cas · Q'+(key+1)}</small>`);
          addition=block;
        }
        styleStory(block,key<0);alignResults(block);
        if(key<0)block.insertAdjacentHTML('afterbegin',vignette(row));
        narrative.append(block);
      }
      box.prepend(narrative);
      const ask=box.querySelector('.eaAsk');
      // Le repère fait partie de la question elle-même, sous le dernier paragraphe.
      const number=face().querySelector('.eaCount');
      const lead=face().querySelector('.eaCue');
      lead.insertAdjacentHTML('afterbegin',`<span class="eaOrdinal">${session.selection?'Q'+(row.d+1):'Q'+(row.k+1)+'/'+row.c.items.length}</span>`);
      ask.prepend(lead);
      number.outerHTML=`<div class="eaFolio"><b>${session.selection?'Cas':'Dossier'} ${row.d+1}${session.cases.length>1?' / '+(session.dossiers||session.cases.length):''}</b>${session.selection?'<span>'+esc(row.item.forecast.p)+'</span>':session.creator?'<span>'+esc(session.creator)+'</span>':session.adapted?'<span>Adapté du CNG</span>':''}</div>
        <button type="button" class="eaGoTo" data-exam="jump" hidden></button>`;
      // Si la question suivante est plus courte, la dernière ligne du dossier
      // reste au même endroit. En quittant le corrigé, restaurer le point de lecture.
      if(changed){
        box.scrollTop=direct&&row.k?Math.max(0,box.scrollHeight-box.clientHeight):0;
      }else if(addition){
        const edge=addition.offsetTop-14,maxY=box.scrollHeight-box.clientHeight;
        // Éviter de montrer un fragment isolé du paragraphe précédent.
        if(maxY>0&&edge>maxY&&edge-maxY<box.clientHeight*.18)
          box.style.setProperty('--ea-end',(edge-maxY)+'px');
        box.scrollTop=edge;
        if(!reduce())addition.animate?.([{opacity:.55,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'});
      }else{
        const maxY=Math.max(0,box.scrollHeight-box.clientHeight);
        // Une consigne plus longue reste entièrement lisible. Si l’utilisateur
        // relit un passage plus haut, conserver sa position dans le texte.
        const y=atQuestion?Math.max(oldY,Math.min(maxY,ask.offsetTop-12)):oldY;
        const slack=y-maxY;
        if(!fromBack&&slack>0&&slack<box.clientHeight*.35&&maxY>0)
          box.style.setProperty('--ea-end',slack+'px');
        box.scrollTop=y;
      }
      returnY=box.scrollTop;
    }
    function inStory(){return !!session?.rows[index]?.c.intro}
    // Mesurer le bas naturel du texte. Une consigne qui accompagne la
    // lecture est toujours le même nœud, sans copie ni défilement propre.
    function unreadStory(box){
      return box.scrollHeight-box.scrollTop-box.clientHeight-parseFloat(getComputedStyle(box).paddingBottom)>2;
    }
    function updateJump(){
      if(!inStory())return;
      const f=face(),box=f.querySelector('.eaReading'),jump=f.querySelector('.eaGoTo');
      if(!jump)return;
      const ask=box.querySelector('.eaAsk');
      const top=box.scrollTop, end=top+box.clientHeight;
      const remains=!isSolved()&&unreadStory(box);
      const pin=remains&&ask.offsetHeight<=Math.min(box.clientHeight*.42,box.clientHeight-206);
      f.classList.toggle('eaPinned',pin);
      const y=ask.offsetTop,below=isSolved()?y+ask.offsetHeight>end+2:remains&&!pin;
      const above=y+ask.offsetHeight<top+32;
      const action=f.querySelector('[data-exam=answer]');
      const readingCase=!isSolved()&&below;
      if(!isSolved()){
        const label=!readingCase?'Voir le corrigé':y<=top+24?'Suite de la question ↓':'Voir la question ↓';
        if(label!==action.textContent)action.textContent=label;
      }
      action.dataset.read=readingCase?'yes':'no';
      jump.hidden=box.scrollHeight<=box.clientHeight+6||(readingCase&&top<22);
      const target=pin?'Fin du texte':above||below&&!readingCase?'Question':isSolved()&&end<box.querySelector('.eaSolution').offsetTop+25?'Corrigé':'Début';
      const text=target+(pin||target==='Question'&&below||target==='Corrigé'?' ↓':' ↑');
      if(jump.textContent!==text)jump.textContent=text;
      jump.dataset.to=target;
    }
    function travelTo(target){
      const box=face().querySelector('.eaReading');
      if(!reading)freeze();
      const ask=box.querySelector('.eaAsk');
      // En paysage, une question peut à elle seule dépasser la hauteur disponible.
      const inside=ask.offsetTop<=box.scrollTop+24&&ask.offsetTop+ask.offsetHeight>box.scrollTop+box.clientHeight;
      const y=target==='Fin du texte'?box.scrollHeight:target==='Question'?(inside?box.scrollTop+box.clientHeight*.8:ask.offsetTop-12):
        target==='Corrigé'?box.querySelector('.eaSolution').offsetTop-14:0;
      box.scrollTo({top:Math.max(0,y),behavior:reduce()?'instant':'smooth'});
    }
    function storyGestures(opt){
      // La verticale est toujours réservée à la lecture, même en bout de page.
      rail.addEventListener('touchstart',e=>{
        touch=null;
        if(!inStory()||e.touches.length!==1||e.target.closest('button,input,select,a,summary'))return;
        const {clientX:x,clientY:y}=e.touches[0];
        if(x>22&&x<innerWidth-22)touch={x,y,index};
      },{...opt,passive:true});
      rail.addEventListener('touchcancel',()=>{touch=null},{...opt,passive:true});
      rail.addEventListener('touchend',e=>{
        const origin=touch;touch=null;
        if(!origin||index!==origin.index||e.touches.length||!e.changedTouches.length||!inStory())return;
        const {clientX,clientY}=e.changedTouches[0];
        const dx=clientX-origin.x,dy=clientY-origin.y;
        if(Math.abs(dx)>=Math.max(56,Math.abs(dy)*1.6)&&!window.getSelection()?.toString())go(index+(dx<0?1:-1));
      },{...opt,passive:true});
    }


    const face=()=>pages?.[index];
    const api=()=>window.EvcAnnals.feed;
    const duration=()=>Number(toolbar.querySelector('[data-time]').value);
    const isSolved=()=>face()?.classList.contains('eaSolved');
    function decorate(i){
      const f=pages[i];if(!f||f.firstChild)return;
      const row=session.rows[i];
      const ordinal=String(row.k+1).padStart(2,'0'),episode=row.code==='F'?'Question':session.cases.length>1?'Dossier '+(row.d+1):'Question';
      f.innerHTML=`<article class="eaPaper">
        <header class="eaBanner">
          <div class="eaCount"><small>${episode}</small><div><span>Q</span>${ordinal}</div></div>
          ${cue(row.item)}
          <button type="button" class="eaClock" data-exam="pause" aria-label="Mettre en pause">
            <svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="32" opacity=".16"/><circle class="eaHand" cx="36" cy="36" r="32" pathLength="1"/></svg>
            <b></b><span>${pause}</span></button>
        </header>
        <div class="eaReading" tabindex="0" role="region" aria-label="Énoncé et correction">
         <div class="eaAsk">${api().prompt(session,i,true)}</div><div class="eaSolution"></div>
        </div>
        <footer class="eaFoot">
          <button type="button" data-exam="prev" aria-label="Question précédente" ${i?'':'disabled'}>${prev}</button>
          <button type="button" data-exam="answer">Voir le corrigé</button>
          <button type="button" data-exam="next" aria-label="${i===pages.length-1?'Épreuve suivante':'Question suivante'}">${next}</button>
        </footer>
      </article>`;
      if(session.selection&&i===pages.length-1){
        const btn=f.querySelector('[data-exam=next]');
        if(session.track==='P'){
          btn.setAttribute('aria-label','Voir mon bilan');
          btn.innerHTML=icon('M4 20h16M6 16v-5m6 5V4m6 12V8');
        }else btn.setAttribute('aria-label','Passer aux pratiques');
      }
      preparePrompt(f,row.item);
      previewClock(f.querySelector('.eaClock'));
    }
    function previewClock(clock){
      const seconds=duration();
      clock.querySelector('b').textContent=seconds||'Libre';
      clock.querySelector('span').innerHTML=seconds?pause:'';
      clock.disabled=!seconds;
    }
    function stop(){
      clearTimeout(timeout);
      if(started!=null)spent+=Math.max(0,performance.now()-started);
      started=null;
    }
    const timerKey=()=> 'evc.feed.chrono.'+session.id+(session.track?'.'+session.track:'');
    function rememberTime(){
      if(!session||!face()||index<0||isSolved())return;
      const t=duration();
      if(t&&spent>0&&spent<t*1000)
        save(timerKey(),JSON.stringify({question:index+1,seconds:t,elapsed:Math.round(spent)}));
    }
    function clearTime(){
      try{localStorage.removeItem(timerKey())}catch{}
    }
    function freeze(){
      stop();rememberTime();
      if(!face()||isSolved())return;
      paused=true;paint();
    }
    function paint(){
      if(!face()||isSolved())return;
      const t=duration(),clock=face().querySelector('.eaClock');
      clock.classList.toggle('eaWaiting',reading);
      if(reading){
        clock.disabled=false;clock.setAttribute('aria-label','Lire la suite avant le départ du minuteur');
        clock.querySelector('b').textContent='Lire';
        clock.querySelector('span').innerHTML=next;clock.dataset.icon='read';
        clock.querySelector('.eaHand').style.strokeDashoffset=0;
        return;
      }
      const remaining=Math.max(0,t*1000-spent-(started==null?0:performance.now()-started));
      const seconds=Math.ceil(remaining/1000);
      clock.querySelector('b').textContent=t?seconds:'Libre';
      clock.querySelector('.eaHand').style.strokeDashoffset=t?1-remaining/(t*1000):0;
      clock.disabled=!t;
      clock.setAttribute('aria-label',!t?'Temps libre':(paused?'Reprendre':'Mettre en pause')+' · '+seconds+' secondes');
      const symbol=!t?'':paused?play:pause;
      if(clock.dataset.icon!==symbol){clock.dataset.icon=symbol;clock.querySelector('span').innerHTML=symbol}
      if(started==null)return;
      if(remaining<=0){reveal();return}
      timeout=setTimeout(paint,Math.min(remaining,remaining%1000+15));
    }
    function waiting(){
      const box=face().querySelector('.eaReading');
      return duration()>0 && (inStory()?unreadStory(box):box.scrollHeight-box.scrollTop>box.clientHeight+8);
    }
    function checkReading(e){
      if(!face()||!e.target.classList?.contains('eaReading')||!face().contains(e.target))return;
      if(inStory()){
        updateJump();
        if(!reading&&started!=null&&waiting())freeze();
      }
      if(isSolved())return;
      if(reading && !waiting()){reading=false;start()}
    }
    function start(){
      if(!face()||isSolved()||started!=null)return;
      if(document.hidden)paused=true;
      if(duration()&&!paused&&!reading)started=performance.now();
      paint();
    }
    function reset(keepPlace=false,resume=false){
      const f=face();if(!f)return;
      stop();watcher?.disconnect();spent=0;paused=false;
      if(resume){
        try{
          const saved=JSON.parse(read(timerKey()));
          if(saved?.question===index+1&&saved.seconds===duration()&&Number.isInteger(saved.elapsed)
              &&saved.elapsed>0&&saved.elapsed<duration()*1000){
            spent=saved.elapsed;paused=true;
          }
        }catch{}
      }
      if(!paused)clearTime();
      f.classList.remove('eaSolved');
      f.querySelector('.eaSolution').replaceChildren();
      if(!keepPlace)f.querySelector('.eaReading').scrollTop=inStory()?returnY:0;
      reading=waiting();
      f.querySelector('[data-exam=answer]').textContent='Voir le corrigé';
      updateJump();
      start();
    }
    function announce(text){owner.querySelector('.eaLive').textContent=text}
    function reveal(){
      const f=face();if(!f||isSolved())return;
      stop();clearTime();
      const sol=f.querySelector('.eaSolution'),item=session.rows[index].item;
      if(inStory())returnY=f.querySelector('.eaReading').scrollTop;
      // Le balisage complet est créé au dévoilement, jamais dans l'énoncé.
      const content=document.createElement('template');content.innerHTML=api().correction(item);
      sol.innerHTML='<h3 tabindex="-1">Corrigé pédagogique</h3>';
      sol.append(content.content.querySelector('.wrBody'));
      assemble(sol,item);
      f.classList.remove('eaEnter');f.classList.add('eaSolved');
      f.querySelector('[data-exam=answer]').textContent='Revoir la question';
      const box=f.querySelector('.eaReading');
      if(inStory()){
        f.classList.remove('eaPinned');
        const ask=f.querySelector('.eaAsk');
        // Conserver la question avec la réponse quand elles tiennent ensemble.
        box.scrollTop=ask.offsetHeight<box.clientHeight*.44?Math.max(0,ask.offsetTop-22):sol.offsetTop-12;
        updateJump();
      }else box.scrollTop=sol.offsetTop<box.clientHeight*.38?0:sol.offsetTop-8;
      runLesson(sol);
      announce('Corrigé disponible. '+api().label(session,session.rows[index]));
    }
    function activate(n,force=false){
      if(!pages?.[n]||n===index&&!force){start();return}
      stop();clearTimeout(settle);
      const old=face(),transfer=old?.contains(document.activeElement);
      const oldBox=old?.querySelector('.eaReading');
      const oldY=isSolved()?returnY:oldBox?.scrollTop||0;
      const atQuestion=oldBox&&(isSolved()||!unreadStory(oldBox));
      const back=n<index,direct=index===-1,wasCase=owner.classList.contains('eaWithCase');
      if(old){old.classList.remove('eaHere','eaSolved','eaEnter','eaPinned');old.inert=true;old.replaceChildren()}
      index=n;
      owner.classList.toggle('eaWithCase',inStory());
      if(inStory())decorate(n);
      else{decorate(n-1);decorate(n);decorate(n+1)}
      const f=face();f.inert=false;
      f.classList.toggle('eaQuiet',reduce());
      f.classList.add('eaHere','eaEnter');
      if(inStory())insertNarrative(session.rows[n],oldY,back,direct,atQuestion);
      else{
        seriesCase=narrative=null;
        if(wasCase)rail.scrollTop=n*rail.clientHeight;
      }
      const counter=(index+1)+' / '+pages.length;
      const pos=owner.querySelector('.eaPosition');
      if(session.selection){
        pos.innerHTML=icon('M4 20h16M6 16v-5m6 5V4m6 12V8',15)+'<span>'+counter+'</span>';
        pos.setAttribute('aria-label','Bilan du blanc prioritaire · '+counter);
      }else pos.textContent=counter;
      owner.querySelector('.eaProgress').style.setProperty('--pos',(index+1)*100/pages.length+'%');
      const fullRank=api().absolute(session,index+1);
      save(bookmarks+session.id,String(fullRank));
      if(session.creator){
        save('evc.feed.mock',session.id);
        api().rememberMock(session,index+1);
      }else{
        save('evc.reprise.position.'+session.id,String(fullRank));
        save('evc.feed.subject',session.id);save('evc.reprise.sujet',session.id);
        save('evc.feed.recent.'+session.code,session.id);
      }
      window.EvcPublic?.feedTab?.(false,session.id,fullRank);
      announce((session.creator?session.title:parts[session.code==='F'?0:1]+' '+session.year)+' · '+api().label(session,session.rows[index])+'. '+counter);
      reset(inStory(),direct);
      if(transfer)rail.focus({preventScroll:true});
    }
    function settleScroll(){
      if(!rail?.clientHeight||inStory())return;
      const n=Math.max(0,Math.min(pages.length-1,Math.round(rail.scrollTop/rail.clientHeight)));
      activate(n);
    }
    function motion(){
      if(inStory())return;
      stop();clearTimeout(settle);
      // Faire entrer la question pendant le geste, avant la fin de l'inertie.
      const offset=rail.scrollTop/Math.max(1,rail.clientHeight);
      const n=Math.round(offset),incoming=pages[n];
      if(incoming && n!==index){
        decorate(n);
        incoming.classList.toggle('eaQuiet',reduce());
        incoming.classList.add('eaEnter');
      }
      settle=setTimeout(settleScroll,45);
    }
    function selectionReport(){
      if(!session?.selection||owner.querySelector('dialog'))return;
      const paper=subjects.find(s=>s.id===session.id);
      const resume=started!=null;
      freeze();
      const dlg=document.createElement('dialog');
      dlg.className='eaSummary';
      dlg.setAttribute('aria-labelledby','eaSummaryTitle');
      const groups=['F','P'].map((code,i)=>{
        const list=paper.rows.filter(r=>r.code===code);
        const ok=list.filter(r=>api().status(r.item.id)==='Acquis').length;
        const retry=list.filter(r=>api().status(r.item.id)==='À revoir').length;
        const missing=list.length-ok-retry;
        const buttons=list.map((r,j)=>{
          const state=api().status(r.item.id);
          const title=parts[i]+' · '+(j+1)+' · '+(state||'Sans évaluation')+' · '+r.item.forecast.p;
          const rank=paper.rows.indexOf(r)+1;
          return `<button type="button" title="${title}" aria-label="${title}" data-state="${state}" data-rank="${rank}" ${code===session.track&&j===index?'aria-current="step"':''}>${j+1}</button>`;
        }).join('');
        return `<section><h3>${parts[i]} <span>${ok}/${list.length} acquis</span></h3>
         <p>${retry} à revoir · ${missing} sans évaluation</p><div>${buttons}</div></section>`;
      });
      const first=predicate=>paper.rows.findIndex(row=>predicate(api().status(row.item.id)))+1;
      const retry=first(v=>v==='À revoir'),unseen=first(v=>!v);
      dlg.innerHTML=`<header><h2 id="eaSummaryTitle">Blanc prioritaire</h2><button type="button" data-dismiss aria-label="Fermer le bilan">×</button></header>
       <p>Chaque numéro ouvre la question. Tes marques sont partagées avec les huit blancs.</p>
       ${groups.join('')}
       <footer><button type="button" ${retry||unseen?'data-rank="'+(retry||unseen)+'"':'data-dismiss'}>${retry?'Revoir ma première erreur':unseen?'Première question à évaluer':'Revenir au blanc'}</button></footer>`;
      dlg.addEventListener('close',()=>{
        dlg.remove();
        if(resume&&!dlg.returnValue&&session===saved&&owner?.isConnected&&!document.hidden){paused=false;start()}
      },{once:true});
      const saved=session;
      dlg.addEventListener('click',e=>{
        const b=e.target.closest('button');
        if(!b)return;
        if(!b.dataset.rank){dlg.close();return}
        dlg.close('jump');
        load(paper.id,Number(b.dataset.rank));
      });
      owner.appendChild(dlg);
      dlg.showModal();
    }

    function go(n){
      if(!pages||n<0)return;
      if(n>=pages.length){
        if(session.selection){
          if(session.track==='F')return load(session.id,undefined,'P');
          return selectionReport();
        }
        const nextSubject=subjects[(subjects.findIndex(s=>s.id===session.id)+1)%subjects.length];
        return load(nextSubject.id,session.track==='P'?nextSubject.rows.findIndex(row=>row.code==='P')+1:1,session.track);
      }
      stop();decorate(n);
      // Les flèches changent la carte dans le même événement que l'appui.
      if(!inStory()&&!session.rows[n].c.intro)rail.scrollTop=n*rail.clientHeight;
      activate(n);
    }
    function load(id,rank,preferred){
      stop();rememberTime();clearTimeout(settle);
      const original=subjects.find(s=>s.id===id)||subjects[0];
      const view=api().splitPaper(original,rank,preferred);
      session=view.paper;
      const pos=toolbar.querySelector('.eaPosition');
      if(session.selection&&pos.tagName!=='BUTTON')pos.outerHTML='<button type="button" class="eaPosition" title="Bilan et accès par question" aria-haspopup="dialog"></button>';
      if(!session.selection&&pos.tagName==='BUTTON')pos.outerHTML='<span class="eaPosition"></span>';
      const tabs=toolbar.querySelector('.wrTracks');
      if(session.track){
        const html=api().mockTabs(session);
        if(tabs)tabs.outerHTML=html;else toolbar.insertAdjacentHTML('beforeend',html);
      }else tabs?.remove();
      seriesCase=narrative=touch=null;returnY=0;
      owner.classList.remove('eaWithCase');
      watcher?.disconnect();
      owner.dataset.edition=session.creator?session.number%6:(2025-session.year)%6;
      const idInput=toolbar.querySelector('select[data-subject]');
      idInput.value=session.id;
      if(session.priority)idInput.title=session.title+' · moyenne des estimations par question, '+session.priority.score;
      const target=view.rank-1;
      index=-1;
      rail.innerHTML=session.rows.map((row,i)=>`<section class="eaPage" aria-label="${api().label(session,row)}" data-index="${i}" inert></section>`).join('');
      pages=[...rail.children];
      decorate(target);
      rail.scrollTop=target*rail.clientHeight;
      activate(target);
    }
    function commands(e){
      const b=e.target.closest('button');
      if(!b||!face()?.contains(b))return;
      if(b.hasAttribute('data-criterion')){
        b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));
        updateRule(b.closest('.edTest'));return;
      }
      if(b.dataset.exam==='replay'){
        const sol=b.closest('.eaSolution');
        sol.querySelectorAll('.edPlay').forEach(el=>el.classList.remove('edPlay'));
        // Un seul calcul de disposition pour tout le corrigé, sans perdre les choix.
        void sol.offsetWidth;
        runLesson(sol);return;
      }
      if(b.dataset.mark){
        const id=session.rows[index].item.id,mark=api().mark(id,b.dataset.mark);
        face().querySelectorAll('[data-mark]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.mark===mark)));
        announce(mark==='ok'?'Question acquise':mark==='retry'?'Question à revoir':'Marque retirée');
        return;
      }
      switch(b.dataset.exam){
        case 'jump':return travelTo(b.dataset.to);
        case 'prev':return go(index-1);
        case 'next':return go(index+1);
        case 'pause':
          if(reading){
            const box=face().querySelector('.eaReading');
            box.scrollBy({top:box.clientHeight*.85,behavior:reduce()?'instant':'smooth'});
            checkReading({target:box});return;
          }
          if(paused){paused=false;start()}else freeze();return;
        case 'answer':
          if(!isSolved()&&inStory()&&b.dataset.read==='yes')return travelTo('Question');
          return isSolved()?reset():reveal();
      }
    }
    function keyboard(e){
      if(owner?.querySelector('dialog[open]'))return;
      if(e.key==='Escape'){e.preventDefault();document.querySelector('#vFeed .bf-close-btn')?.click();return}
      if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.target.closest?.('input,textarea,select,summary,a,button,[contenteditable=true]'))return;
      if(inStory()&&['ArrowDown','ArrowUp','PageDown','PageUp','Home','End','ArrowLeft','ArrowRight'].includes(e.key)){
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
          e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1));return;
        }
        // La même feuille se parcourt au clavier et au toucher.
        if(e.target.closest?.('.eaReading'))return;
        e.preventDefault();
        const box=face().querySelector('.eaReading');
        if(e.key==='Home'||e.key==='End')box.scrollTop=e.key==='Home'?0:box.scrollHeight;
        else box.scrollBy(0,(e.key.startsWith('Page')?box.clientHeight*.85:52)*(e.key.endsWith('Up')?-1:1));
        return;
      }
      if(e.key==='ArrowDown'||e.key==='PageDown'){e.preventDefault();go(index+1)}
      else if(e.key==='ArrowUp'||e.key==='PageUp'){e.preventDefault();go(index-1)}
      else if(e.key===' '){e.preventDefault();face()?.querySelector('.eaClock').click()}
      else if(e.key==='Enter'){e.preventDefault();face()?.querySelector('[data-exam=answer]').click()}
    }
    function mount(id,rank){
      if(controller)unmount();
      controller=new AbortController();
      const opt={signal:controller.signal};
      const root=document.getElementById('vFeed');
      const mocks=activeSession==='blancs';
      subjects=mocks?api().mocks():api().subjects().sort((a,b)=>b.year-a.year||a.code.localeCompare(b.code));
      const options=mocks?subjects.map(s=>`<option value="${s.id}">${esc(api().mockName(s))}</option>`).join(''):subjects.map(s=>`<option value="${s.id}">${s.year} · ${parts[s.code==='F'?0:1]}</option>`).join('');
      root.classList.add('bfExam');
      owner=document.createElement('div');owner.className='eaWrap';
      const seconds=Number(read(clockKey)??30);
      owner.innerHTML=`<div class="eaTools">
       <select aria-label="${mocks?'Blancs par moyenne estimée décroissante':'Année et épreuve'}" data-subject>${options}</select>
       <select aria-label="Temps avant la réponse" data-time>${durations.map(t=>`<option value="${t}" ${t===(durations.includes(seconds)?seconds:30)?'selected':''}>${t?t+' s':'Libre'}</option>`).join('')}</select>
       <span class="eaPosition"></span></div><div class="eaProgress" aria-hidden="true"></div>
       <div class="eaRail" aria-label="${mocks?'Examens blancs':'Questions des annales'}" role="region" tabindex="0"></div>
       <div class="eaLive" role="status"></div>`;
      root.append(owner);
      rail=owner.querySelector('.eaRail');toolbar=owner.querySelector('.eaTools');
      toolbar.querySelector('[data-time]').addEventListener('change',e=>{
        save(clockKey,e.target.value);
        // Les voisines deviennent visibles avant la fin du balayage.
        rail.querySelectorAll('.eaPage[inert] .eaClock').forEach(previewClock);
        if(!isSolved())reset(true);
      },opt);
      toolbar.querySelector('[data-subject]').addEventListener('change',e=>load(e.target.value,undefined,session.track),opt);
      if(mocks)toolbar.addEventListener('click',e=>{
        if(e.target.closest('button.eaPosition'))return selectionReport();
        const choice=e.target.closest('button[data-track]')?.dataset.track;
        if(!choice||choice===session.track)return;
        load(session.id,undefined,choice);
        toolbar.querySelector('.wrTracks [aria-pressed=true]')?.focus({preventScroll:true});
      },opt);
      storyGestures(opt);
      rail.addEventListener('scroll',checkReading,{...opt,passive:true,capture:true});
      rail.addEventListener('scroll',motion,{...opt,passive:true});
      rail.addEventListener('scrollend',settleScroll,opt);
      rail.addEventListener('click',commands,opt);
      owner.addEventListener('focusin',e=>{if(e.target.matches('select')&&!reading)freeze()},opt);
      rail.addEventListener('toggle',e=>{if(e.target.open&&e.target.classList.contains('wrHistory'))freeze()}, {...opt,capture:true});
      document.addEventListener('keydown',keyboard,opt);
      document.addEventListener('visibilitychange',()=>{if(document.hidden)freeze()},opt);
      window.addEventListener('pagehide',freeze,opt);
      if(typeof ResizeObserver==='function'){
        observer=new ResizeObserver(()=>{
          if(!rail||!face()||!rail.clientHeight)return;
          if(inStory())checkReading({target:face().querySelector('.eaReading')});
          else rail.scrollTop=index*rail.clientHeight;
        });
        observer.observe(rail);
      }
      load(id||read(mocks?'evc.feed.mock':'evc.feed.subject'),rank);
    }
    function unmount(){
      if(!controller)return;
      stop();rememberTime();controller.abort();watcher?.disconnect();watcher=null;observer?.disconnect();clearTimeout(settle);owner.remove();
      controller=observer=rail=owner=toolbar=session=pages=null;index=-1;
      narrative=seriesCase=touch=null;returnY=0;
      document.getElementById('vFeed')?.classList.remove('bfExam');
    }
    function tab(){
      const list=document.getElementById('bfSessionTabs');
      if(!window.EvcAnnals?.feed||!list||list.querySelector('[data-session=annales]'))return;
      const btn=document.createElement('button');btn.type='button';
      btn.className='bf-session-tab';btn.dataset.session='annales';btn.setAttribute('role','tab');
      btn.textContent='Annales';btn.onclick=()=>selectSession('annales');list.append(btn);
      if(api().mocks?.().length){
        const blank=btn.cloneNode(false);blank.dataset.session='blancs';
        blank.textContent='Blancs';blank.onclick=()=>selectSession('blancs');list.append(blank);
      }
    }
    return {mount,unmount,tab,illustrateWritten};
  })();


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
      mix: 'Feed',
      visual: 'Vidéos',
      fiches: 'Fiches'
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
    if (counter) counter.setAttribute('title', 'Cartes travaillées aujourd’hui');
  }

  function selectSession(session) {
    if (session==='fiches' && window.EvcMemos) {
      if(activeSession!=='fiches')sw('feed',{memo:'chapitres',replace:true});
      return;
    }
    if ((session==='annales'||session==='blancs'&&window.EvcAnnals?.feed?.mocks?.().length) && window.EvcAnnals?.feed) {
      if(activeSession===session)return;
      destroy();
      activeSession=session;
      deck=[];
      document.getElementById('bfFeed')?.replaceChildren();
      updateSessionChrome();
      exam.mount();
      return;
    }
    if(activeSession==='annales'||activeSession==='blancs'||activeSession==='fiches'){
      destroy();
      window.EvcPublic?.feedTab?.(session==='visual');
      return init(session==='visual');
    }
    if (session === 'flash') session = 'mix';
    if (!['mix', 'visual'].includes(session)) session = 'mix';
    if (session === activeSession && deck.length) return;
    if (activeSession === 'visual') lastReel = deck[idx]?.id || '';
    activeSession = session;
    window.EvcPublic?.feedTab?.(session === 'visual');

    if (observer) observer.disconnect();
    activeTimers.forEach(t => clearTimeout(t));
    activeTimers.clear();
    deck = buildDeck();
    idx = activeSession === 'visual' ? Math.max(0,deck.findIndex(c=>c.id === lastReel)) : 0;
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

  // The saved choice and the browser's current playback permission can differ.
  let isSoundEnabled = (() => {
    try { return localStorage.getItem('bf_sound_unmuted') !== 'false'; }
    catch (_) { return true; }
  })();
  const playAttempts = new WeakMap();
  const manualPauses = new WeakSet();

  function inPlayer(video) {
    return video.isConnected !== false && !!video.closest('.bf-slide-active') &&
      document.getElementById('vFeed')?.classList.contains('active') &&
      !document.getElementById('bfPlaylistSheet')?.classList.contains('is-open');
  }

  function soundOn(video) {
    return !video.muted && video.volume !== 0;
  }

  function reflectSound(video) {
    const button = video.closest('.bf-reel-media')?.querySelector('.bf-sound-toggle-btn');
    if (!button) return;
    const audible = soundOn(video);
    button.classList.toggle('is-unmuted', audible);
    button.classList.toggle('bf-needs-sound', !audible && isSoundEnabled);
    button.setAttribute('aria-pressed', String(audible));
    button.title = audible ? 'Couper le son' : 'Activer le son';
    button.setAttribute('aria-label', button.title);
    const label = button.querySelector('.bf-sound-label');
    if (label) label.textContent = audible ? 'Couper' : 'Activer';
  }

  function setSound(video, enabled) {
    video.defaultMuted = !enabled;
    video.muted = !enabled;
    if (enabled && video.volume === 0) {
      // On iOS only the physical buttons can change the output volume.
      try { video.volume = 1; } catch (_) {}
    }
    reflectSound(video);
  }

  function stopVideo(video) {
    playAttempts.delete(video);
    video.pause();
  }

  // Call play() in the same gesture as the user's tap. A stale refusal must
  // never mute a later request or restart a slide that has been left.
  async function playFeedVideo(video, explicit = false) {
    if (!inPlayer(video) || video.dataset.err) return;
    if (!explicit && (!video.paused || manualPauses.has(video) || playAttempts.has(video))) return;
    const token = {};
    playAttempts.set(video, token);
    manualPauses.delete(video);
    const current = () => playAttempts.get(video) === token && inPlayer(video);
    setSound(video, isSoundEnabled);
    try {
      await video.play();
    } catch (error) {
      if (!current() || error?.name === 'AbortError') return;
      if (error?.name === 'NotAllowedError' && isSoundEnabled) {
        setSound(video, false);
        if (explicit) showToast('Lecture avec son bloquée. Vérifie les réglages du site.');
        else if (video.closest('.bf-reel-media')) showToast('Touche « Activer » pour entendre la vidéo.');
        try { await video.play(); } catch (_) { /* Keep the play control visible. */ }
      }
    } finally {
      if (playAttempts.get(video) === token) {
        playAttempts.delete(video);
        reflectSound(video);
      }
    }
  }

  function onReelEnd(vid, unavailable = false) {
    const box=vid.closest('.bf-reel-media');
    if (!box) return;
    box.classList.remove('is-playing','is-paused');
    box.classList.add('bf-finished');
    if (unavailable) {
      vid.dataset.err='1';
      box.classList.add('bf-media-missing');
      const actions=box.querySelector('.bfAfterVideo');
      if(actions&&!actions.querySelector('.bfRetry')){
        const retry=document.createElement('button');
        retry.type='button';retry.className='bfRetry';retry.textContent='Réessayer';
        retry.onclick=()=>{
          delete vid.dataset.err;
          box.classList.remove('bf-media-missing','bf-finished');
          box.classList.add('is-paused');
          retry.remove();
          vid.load();
          toggleReelPlay(null,box);
        };
        actions.prepend(retry);
      }
    }
    const label=box.querySelector('.bf-recall-label');
    if(label) label.textContent=unavailable?(navigator.onLine===false?'Hors ligne · vidéo indisponible':'Vidéo indisponible'):'À retenir';
  }

  function onReelPlay(vid) {
    if (!inPlayer(vid)) {
      stopVideo(vid);
      return;
    }
    reflectSound(vid);
    document.getElementById('podAudioElement')?.pause?.();
    const container = vid.closest('.bf-reel-media');
    if (container) {
      const label=container.querySelector('.bf-recall-label');
      if(label) label.textContent=label.dataset.topic;
      container.classList.remove('is-paused','bf-finished');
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
    if (!vid || vid.dataset.err) return;

    if (vid.paused || (isSoundEnabled && !soundOn(vid))) {
      playFeedVideo(vid, true);
      showRipple(ripple, '▶');
    } else {
      manualPauses.add(vid);
      stopVideo(vid);
      showRipple(ripple, '❚❚');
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
    playFeedVideo(vid, true);
  }

  function openReelChapter(e, chapId) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    if (typeof showCh === 'function') {
      showCh(chapId);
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
    const video = btn?.closest('.bf-reel-media')?.querySelector('video') || activeSlide()?.querySelector('video');
    if (!video || !inPlayer(video)) return;
    isSoundEnabled = !soundOn(video);
    try { localStorage.setItem('bf_sound_unmuted', String(isSoundEnabled)); } catch (_) {}
    playAttempts.delete(video);
    if (isSoundEnabled && !video.ended) playFeedVideo(video, true);
    else setSound(video, isSoundEnabled);
  }

  function renderVisual(card, slideIdx) {
    const src = card.media || card.video || card.image || '';
    const isVid = card.isVideo || /\.mp4($|\?)/i.test(src);
    const posterSrc = card.image || (!isVid ? src : '');
    const poster = posterSrc ? ` poster="${esc(posterSrc)}"` : '';
    const chapId = card.chapter || 'ch1';

    if (isVid) {
      const n = window.EvcReperes?.cardInfo?.(card)?.n ?? Number(chapId.slice(2));
      const targetChapter = n?'ch'+n:'';
      const caption = (n?`Chapitre ${n} · `:"")+`Vidéo ${card.reelNum}`;
      const warning = {
        12:'HAS 2021 · À partir de 70 ans, associer un critère phénotypique et un critère étiologique. L’albumine intervient pour la sévérité.',
        15:'Lécanémab · Vérifier les contrôles d’imagerie dans le résumé européen du produit en vigueur.',
        19:'HAS 2021 · L’albumine seule ne permet pas de diagnostiquer une dénutrition.',
        26:'Vérifier le cadre légal en vigueur dans le Code de la santé publique, article L. 1110-5-2.',
        28:'Vérifier le calendrier vaccinal français en vigueur, notamment pour le pneumocoque.',
        85:'La règle des deux critères sur trois de l’apixaban en fibrillation atriale non valvulaire ne s’applique pas à tous les anticoagulants.'
      }[card.reelNum];
      const topic = card.title.replace(/^Reel \d+ · /,'');
      return `
        <div class="bf-vertical-reel-container" id="bfScroll-${slideIdx}">
          <div class="bf-visual-page bf-reel-single-page">
            <div class="bf-visual-stack bf-reel-fullstack">

              <!-- Video Player & Interaction Surface -->
              <div class="bf-media-container bf-reel-media is-paused" onclick="BrainFeed.toggleReelPlay(event, this)">
                <video class="bf-visual-media bf-reel-video"
                  aria-label="${esc(topic)}"
                  tabindex="0"
                  onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();BrainFeed.toggleReelPlay(event,this.parentElement)}"
                  data-src="${esc(src)}"
                  ${isSoundEnabled ? '' : 'muted'}
                  playsinline
                  webkit-playsinline
                  x5-playsinline
                  preload="none"${poster}
                  onvolumechange="BrainFeed.reflectSound(this)"
                  onplay="BrainFeed.onReelPlay(this)"
                  onpause="BrainFeed.onReelPause(this)"
                  ontimeupdate="BrainFeed.onReelTimeUpdate(this)"
                  onended="BrainFeed.onReelEnd(this)"
                  onerror="BrainFeed.onReelEnd(this,true)"></video>
                <div class="bfReelCaption">
                  <span class="bf-recall-label" data-topic="${caption}">${caption}</span>
                  <strong>${esc(topic)}</strong>
                  <p>${esc(card.desc)}</p>
                  <div class="bfAfterVideo" onclick="event.stopPropagation()">
                    ${n?`<button onclick="Fiches.choose(${n})">Fiche ${n} ↗</button>`:''}
                    ${window.EvcReperes?.cardLinks?.(card)||''}
                    ${slideIdx+1<deck.length?'<button onclick="BrainFeed.moveBy(1)">Suite →</button>':''}
                  </div>
                </div>
                ${warning ? `<div class="reel-review-note">${esc(warning)}</div>` : ''}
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
                  <button type="button" class="bf-reel-action-btn bf-sound-toggle-btn ${isSoundEnabled ? 'is-unmuted' : ''}" onclick="BrainFeed.toggleSound(event, this)" aria-pressed="${isSoundEnabled}" aria-label="${isSoundEnabled ? 'Couper le son' : 'Activer le son'}" title="${isSoundEnabled ? 'Couper le son' : 'Activer le son'}">
                    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M3 9h4l5-4v14l-5-4H3Z"/>
                      <path class="bfSoundWaves" d="M16 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12"/>
                      <path class="bfSoundCross" d="m16 9 6 6m0-6-6 6"/>
                    </svg>
                    <span class="bf-act-label bf-sound-label">${isSoundEnabled ? 'Couper' : 'Activer'}</span>
                  </button>

                  <button type="button" class="bf-reel-action-btn bf-speed-toggle-btn" onclick="BrainFeed.cycleReelSpeed(event, this)" title="Vitesse de lecture">
                    <span class="bf-act-icon"></span>
                    <span class="bf-act-label bf-speed-label">1x</span>
                  </button>

                  <button type="button" class="bf-reel-action-btn" onclick="BrainFeed.replayReel(event, this)" title="Rejouer depuis le début">
                    <span class="bf-act-icon">↺</span>
                    <span class="bf-act-label">Revoir</span>
                  </button>

                  ${targetChapter?`<button type="button" class="bf-reel-action-btn bf-act-chap" onclick="BrainFeed.openReelChapter(event, '${targetChapter}')" title="Ouvrir le chapitre complet">
                    <span class="bf-act-icon"></span>
                    <span class="bf-act-label">${targetChapter.toUpperCase()}</span>
                  </button>`:''}

                  <button type="button" class="bf-reel-action-btn bf-act-playlist ${activePlaylist !== 'all' ? 'is-filtered' : ''}" onclick="BrainFeed.openPlaylistSheet(event)" title="Vidéos par thème" aria-label="Vidéos par thème">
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


              </div>

                <!-- Floating Close Button for pure Reel immersion -->
                <button type="button" class="bf-reel-exit-btn" onclick="BrainFeed.selectSession('mix')" title="Revenir aux cartes" aria-label="Revenir aux cartes">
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
    if (typeof feedSource === 'function' && (card.media || card.image)) {
      card = { ...card, media: feedSource(card.media), image: feedSource(card.image) };
    }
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

    const answerHeader=slide.querySelector('.page-2 .bf-card-hdr');
    if(answerHeader){
      const n=window.EvcReperes?.cardInfo?.(card)?.n ?? (/^ch([1-9]|1\d|20)$/.test(card.chapter)?Number(card.chapter.slice(2)):0);
      if(n)answerHeader.insertAdjacentHTML('beforeend',`<button class="bfReadSheet" onclick="Fiches.choose(${n})">Fiche ${n} ↗</button>`);
      slide.querySelector('.page-2 .bf-card-main')?.insertAdjacentHTML('beforeend',window.EvcReperes?.cardLinks?.(card)||'');
    }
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
          l = l.replace(/^\d+[.)]\s+/, '').trim();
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
          <span class="bf-keyword-heading" style="font-size: 0.72rem; font-weight: bold; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px;"> Mots-clés</span>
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
          <div class="bf-coach-tip-title" style="font-weight: 700; color: #d97706; margin-bottom: 2px; font-size: 0.75rem;"> À retenir</div>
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
    const chName = window.EvcReperes?.cardInfo?.(card)?.label || getChapterName(card.chapter);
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
              <span class="bf-type-badge"> Mémo</span>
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
              <span class="bf-type-badge"> CAS D’ENTRAÎNEMENT</span>
              ${card.timer ? `<span class="bf-choc-timer-chip"><span class="bf-choc-time">${card.timer}</span> s</span>` : ''}
            </header>
            <main class="bf-card-main bf-cas-main">
              <div class="bf-cas-vignette">${esc(card.vignette)}</div>
              <div class="bf-cas-prompt">
                <span class="bf-cas-prompt-label"> Question</span>
                <p class="bf-cas-prompt-text">${esc(card.prompt || 'Quelle est votre conduite diagnostique et thérapeutique ?')}</p>
              </div>
            </main>
            <footer class="bf-card-ftr">
              <button type="button" class="bf-action-reveal bf-reveal-compact" data-bf-reveal="${slideIdx}" data-stop-timer="1">Voir la correction</button>
            </footer>
          </article>
        </div>
        <!-- PAGE 2 : DIAGNOSTIC & CONDUITE -->
        <div class="bf-horiz-page page-2 bf-theme-choc-back">
          <article class="bf-card-content bf-card-shell bf-card-cas">
            <header class="bf-card-hdr">
              <span class="bf-type-badge"> Réponse proposée</span>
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
              <button type="button" class="bf-action-reveal bf-reveal-compact" data-bf-reveal="${slideIdx}">Voir la correction</button>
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
              ${card.video ? `<div class="bf-media-container"><video src="${card.video}" controls ${isSoundEnabled ? '' : 'muted'} loop playsinline></video></div>` : ''}
              ${!card.video && card.image ? `<div class="bf-media-container"><img src="${card.image}" alt=""></div>` : ''}
              <p class="bf-question-text" style="font-size: 1.05rem; margin-top: 8px;">${esc(card.line)}</p>
            </main>
            <footer class="bf-card-ftr">
              <button type="button" class="bf-action-reveal" data-bf-reveal="${slideIdx}">Voir la correction</button>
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
              ${card.video ? `<div class="bf-media-container"><video src="${card.video}" controls ${isSoundEnabled ? '' : 'muted'} loop playsinline></video></div>` : ''}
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
              <button type="button" class="bf-action-reveal" data-bf-reveal="${slideIdx}">Voir la correction</button>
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
              <button type="button" class="bf-action-reveal" data-bf-reveal="${slideIdx}">Voir la correction</button>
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
              ${card.video ? `<div class="bf-media-container"><video src="${card.video}" controls ${isSoundEnabled ? '' : 'muted'} playsinline></video></div>` : ''}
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
        if (active && !video.getAttribute('src') && video.dataset.src) {
          video.src = video.dataset.src;
        }
      } catch (_) {}

      // FOR REELS: If slide is active, it IS visible!
      const isVisible = isReel ? true : (visiblePage && visiblePage.contains(video));

      if (!active || !isVisible) {
        stopVideo(video);
        return;
      }

      if (video.dataset.err || video.ended || !motionOK()) return;
      try {
        video.playsInline = true;
        video.setAttribute('playsinline', '');
        video.setAttribute('webkit-playsinline', '');
        video.setAttribute('x5-playsinline', '');

        playFeedVideo(video);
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
        if (horizontalScroller.scrollLeft>horizontalScroller.clientWidth*.55) slide.dataset.revealed='1';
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
        const reveal = slide.querySelector('[data-bf-reveal]');
        if(reveal) reveal.textContent = correct?'Bonne réponse · Pourquoi ?':'Voir la correction →';
        btn.classList.add(correct ? 'bf-quiz-correct' : 'bf-quiz-wrong');
        const fb = btn.querySelector('.bf-quiz-feedback');
        if (fb) fb.textContent = correct ? '✓' : '✕';
        slide.querySelectorAll('.bf-quiz-opt').forEach(b => {
          if (b.dataset.correct === '1') b.classList.add('bf-quiz-correct');
          b.disabled = true;
        });
        slide.querySelector('.bf-quiz-expl')?.classList.remove('hidden');
        slide.dataset.quizDone = '1';
        fitQuiz(slide.closest('#bfFeed'));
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
      if (slide.querySelector('.bf-reel-media') || e.target.closest('button,.evcTrail') || e.target.closest('.bf-quiz-opt')) return;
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
    activeTimers.forEach(t=>clearTimeout(t));
    activeTimers.clear();
    feed.querySelectorAll('video').forEach(stopVideo);
    feed.innerHTML = '';
    if (!deck.length && activeSession !== 'visual') {
      observer?.disconnect();
      renderedRange = {start:0, end:0};
      feed.innerHTML = '<div style="height:100%;display:grid;place-content:center;text-align:center;padding:1rem"><p>Cette sélection est terminée pour aujourd’hui.</p><button class="bf-action-reveal" type="button">Revoir les cartes</button></div>';
      const again = feed.querySelector('button');
      if (again) again.onclick = () => { deck = buildDeck(true); idx = 0; renderSlides(); };
      updateHeader();
      return;
    }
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

  let cardResize;
  function fitQuiz(feed){
    if(!feed?.dataset || activeSession==='visual')return;
    delete feed.dataset.size;
    const main=feed.querySelector?.('.bf-slide-active .page-1 .bf-quiz-main');
    if(!main||!main.clientHeight)return;
    for(const level of [1,2,3]){
      if(main.scrollHeight<=main.clientHeight+1)break;
      feed.dataset.size=String(level);
    }
  }

  function setupObserver() {
    if (observer) observer.disconnect();
    const feed = document.getElementById('bfFeed');
    if (!feed) return;

    if(typeof ResizeObserver==='function'){
      cardResize?.disconnect();
      cardResize=new ResizeObserver(()=>fitQuiz(feed));
      cardResize.observe(feed);
    }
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
      s.inert = !on;
      syncSlideMedia(s, on);
    });
    updateActionRail();
    fitQuiz(feed);
    globalThis.requestAnimationFrame?.(()=>{if(feed.isConnected)fitQuiz(feed)});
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
    if (position) position.textContent = deck.length ? `${idx + 1} / ${deck.length}` : 'Terminé';
    const videoPosition=document.getElementById('bfVideoPosition');
    if(videoPosition)videoPosition.textContent=activeSession==='visual'?`${idx+1} / ${deck.length}`:'';
    const topic = document.getElementById('pulseTopic');
    if (topic) topic.textContent = window.EvcReperes?.cardInfo?.(deck[idx])?.label || getChapterName(deck[idx]?.chapter) || 'Révision transversale';
    const prefix = document.querySelector('#vFeed .pulse-context strong');
    if(prefix)prefix.textContent = deck[idx]?.feedTier==='bonus' ? 'Pour approfondir' : activeSubFilter==='all'?'Essentiels du jour':'Révision ciblée';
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
    if (counter){
      counter.textContent = `${dailyDone} / ${DAILY_GOAL}`;
      counter.setAttribute('aria-label',`${dailyDone} cartes révisées aujourd’hui sur ${DAILY_GOAL}`);
    }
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
    const stats = loadStats();
    freshFeedDay(stats);
    if (!Array.isArray(stats.doneIds)) stats.doneIds = [];
    // Une relecture volontaire ne modifie ni les XP ni la prochaine échéance.
    if (stats.doneIds.includes(card.id)) {
      card.earned = 0;
      return true;
    }
    const earned = globalThis.RevisionPath?.award('carte-'+card.id,correct?2:1);
    card.earned = earned;
    if (card.srsKey) updateSRS(card, correct);

    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (stats.lastStudyDay !== today) {
      stats.streak = stats.lastStudyDay === yesterday ? (stats.streak || 0) + 1 : 1;
      stats.lastStudyDay = today;
    }
    streak = stats.streak || 1;
    stats.doneIds.push(card.id);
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
      const bonus = earned ?? 2;
      points += bonus;
      playSound('ding');
      showCombo();
      if (combo === COMBO_CONFETTI_AT) {
        sessionCombo10Unlocked = true;
        launchConfetti('bfComboConfetti');
        showToast(` COMBO x${combo} !`);
      }
    } else {
      points += earned ?? 1;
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
    showToast(card.earned===0?'Déjà comptée aujourd’hui':`+${card.earned??2} XP`);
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
    if(activeSession==='annales'||activeSession==='blancs')return;
    if (!document.getElementById('vFeed')?.classList.contains('active')) return;
    if (e.key === 'Escape') {
      const sheet = document.getElementById('bfPlaylistSheet');
      if (sheet && sheet.classList.contains('is-open')) {
        e.preventDefault();
        closePlaylistSheet();
        return;
      }
    }
    const dialog=document.getElementById('bfPlaylistSheet');
    if (dialog?.classList.contains('is-open')) {
      if (e.key==='Tab') {
        const controls=[...dialog.querySelectorAll('input,button,[tabindex="0"]')].filter(el=>el.offsetWidth);
        const edge=e.shiftKey?controls[0]:controls.at(-1);
        if (document.activeElement===edge) {
          e.preventDefault();
          (e.shiftKey?controls.at(-1):controls[0])?.focus();
        }
      }
      return;
    }
    if (e.target?.closest?.('input,textarea,select,button,a,summary,[contenteditable="true"]') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (activeSession==='visual' && e.key===' ') {
      const media=activeSlide()?.querySelector('.bf-reel-media');
      if (media) {e.preventDefault();toggleReelPlay(e,media);}
      return;
    }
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

  function init(videos = false,serie,question,memo) {
    exam.tab();
    if(memo&&window.EvcMemos?.valid(memo)){
      activeSession='fiches';
      deck=[];
      document.getElementById('bfFeed')?.replaceChildren();
      updateSessionChrome();
      window.EvcMemos.mount(memo);
      return;
    }
    if(serie && window.EvcAnnals?.feed){
      activeSession=window.EvcAnnals.resolve?.(serie)?.creator?'blancs':'annales';
      deck=[];
      document.getElementById('bfFeed')?.replaceChildren();
      updateSessionChrome();
      exam.mount(serie,question);
      return;
    }
    activeSession = videos ? 'visual' : 'mix';
    activeSubFilter='all';
    document.querySelectorAll('#bfSubFilterBar .bf-sub-chip').forEach(b=>b.classList.toggle('active', b.dataset.filter==='all'));
    const stream = document.getElementById('bfFeed');
    if(stream) stream.scrollTop = 0;
    deck = buildDeck();
    idx = activeSession === 'visual' ? Math.max(0,deck.findIndex(c=>c.id === lastReel)) : 0;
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
    if(activeSession==='fiches')window.EvcMemos?.unmount();
    exam.unmount();
    if (activeSession === 'visual') lastReel = deck[idx]?.id || '';
    cardResize?.disconnect();
    document.querySelectorAll('#bfFeed video').forEach(stopVideo);
    if (observer) observer.disconnect();
    activeTimers.forEach(t => clearTimeout(t));
    activeTimers.clear();
    document.removeEventListener('keydown', onKeyDown);
    closePlaylistSheet(false);
    const feed = document.getElementById('bfFeed');
    if (feed && feedScrollHandler) feed.removeEventListener('scroll', feedScrollHandler);
    feedScrollHandler = null;
  }

  /* ═══════════════════════════════════════════════════════════════
     PLAYLIST BOTTOM SHEET CONTROLLER (OPTION 1 — 100% IMMERSIF)
     ═══════════════════════════════════════════════════════════════ */

  let pausedForSheet;
  function openPlaylistSheet(e) {
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    const player=activeSlide()?.querySelector('video');
    pausedForSheet=player&&!player.paused ? player : null;
    if (player) stopVideo(player);
    const search=document.getElementById('bfSearchVideos');
    if(search){search.value='';search.oninput=filterVideos}
    sheetSelectedPlaylist = activePlaylist;
    renderPlaylistSheet();
    const sheet = document.getElementById('bfPlaylistSheet');
    const backdrop = document.getElementById('bfPlaylistBackdrop');
    if (sheet) {
      sheet.inert=false;
      sheet.classList.add('is-open');
      sheet.querySelector('.bf-sheet-close-btn')?.focus({preventScroll:true});
    }
    if (backdrop) backdrop.classList.add('is-open');
  }

  function closePlaylistSheet(resume=true) {
    const sheet = document.getElementById('bfPlaylistSheet');
    const backdrop = document.getElementById('bfPlaylistBackdrop');
    if (sheet){
      const wasOpen=sheet.classList.contains('is-open');
      sheet.classList.remove('is-open');
      sheet.inert=true;
      if (resume&&wasOpen) activeSlide()?.querySelector('.bf-act-playlist')?.focus({preventScroll:true});
    }
    if (resume && pausedForSheet?.isConnected) playFeedVideo(pausedForSheet, true);
    pausedForSheet=null;
    if (backdrop) backdrop.classList.remove('is-open');
  }

  function selectSheetTab(pId) {
    sheetSelectedPlaylist = pId || 'all';
    renderPlaylistSheet();
    document.getElementById('bfSheetTabs')?.querySelector('.active')?.focus();
  }

  function filterVideos() {
    const search=document.getElementById('bfSearchVideos');
    const list=document.getElementById('bfSheetContent');
    if (!search||!list) return;
    const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
    const words=normalize(search.value||'').trim().split(/\s+/);
    let count=0;
    for (const card of list.querySelectorAll('.bf-sheet-video-card')){
      const terms=normalize(card.textContent);
      card.hidden=!words.every(w=>terms.includes(w));
      if (!card.hidden) count++;
    }
    const status=document.getElementById('bfSearchCount');
    if(status)status.textContent=search.value ? count ? count+' vidéo'+(count>1?'s':'') : 'Aucune vidéo dans ce thème' : '';
    list.scrollTop=0;
  }

  function applyPlaylist(pId) {
    if ((pId || 'all') === activePlaylist && deck.length) return closePlaylistSheet();
    closePlaylistSheet(false);
    activePlaylist = pId || 'all';
    deck = buildDeck();
    idx = 0;
    renderSlides();
    const feed = document.getElementById('bfFeed');
    if (feed) feed.scrollTop = 0;
    const pDef = PLAYLIST_DEFS.find(p => p.id === activePlaylist) || PLAYLIST_DEFS[0];
    showToast(`Playlist : ${pDef.icon} ${pDef.label} (${deck.length} vidéos)`);
  }

  function jumpToReel(cardId) {
    const pools = buildSpecialPools();
    const allVideos = pools.visualExplanations.filter(card => card.isVideo || /\.mp4($|\?)/i.test(card.media || card.video || ''));
    const targetCard = allVideos.find(c => c.id === cardId);
    if (!targetCard) return;

    closePlaylistSheet(false);
    activePlaylist = sheetSelectedPlaylist === 'all' ? 'all' : targetCard.playlist;
    deck = buildDeck();
    const targetIdx = deck.findIndex(c => c.id === cardId);
    idx = targetIdx >= 0 ? targetIdx : 0;
    renderSlides();
    const feed = document.getElementById('bfFeed');
    if (feed) {
      const el = document.getElementById(`bfScroll-${idx}`);
      if (el) el.scrollIntoView({ behavior: 'auto' });
    }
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
        <div class="bf-sheet-video-card ${isCurrent ? 'is-playing' : ''}" onclick="BrainFeed.jumpToReel('${v.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}" role="button" tabindex="0">
          <div class="bf-sheet-card-num">#${v.reelNum || ''}</div>
          <div class="bf-sheet-card-info">
            <div class="bf-sheet-card-title">${esc(v.title.replace(/^Reel \d+ · /,''))}</div>
            <div class="bf-sheet-card-desc">${esc(v.desc || '')}</div>
          </div>
          <div class="bf-sheet-card-meta">
            <span class="bf-sheet-card-tag">${esc((v.chapter || '').toUpperCase())}</span>
            <span class="bf-sheet-card-play">${isCurrent ? '▶' : '›'}</span>
          </div>
        </div>
      `;
    }).join('');
    filterVideos();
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
    illustrateWritten:exam.illustrateWritten,
    moveBy,
    filterSubCategory,
    toggleSound,
    reflectSound,
    toggleReelPlay,
    onReelEnd,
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
