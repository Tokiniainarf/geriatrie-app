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
    let owner,rail,toolbar,controller,observer,session,subjects,index=-1,spent,started,timeout,settle,paused,reading,pages;
    const durations=[0,10,20,30,45,60,90,120],bookmarks='evc.feed.position.',clockKey='evc.feed.seconds';
    const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
    const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
    const reduce=()=>!motionOK()||read('evc.ui.quiet')==='1';
    const parts=['Fondamentales','Pratiques'];
    const icon=(path,size=22)=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="${path}"/></svg>`;
    const prev=icon('M17 7l-5-5-5 5M12 2v20'),next=icon('M17 17l-5 5-5-5M12 22V2'),play=icon('M6 4l13 8-13 8z',16),pause=icon('M8 5v14M16 5v14',16);
    const lines=[
      'M0 40h45l6-9 9 18 10-42 12 57 8-24h14c9-22 17-22 26 0h46',
      'M0 35h26c18 0 14-21 32-21s14 42 32 42 14-42 32-42 14 21 32 21h22',
      'M0 44h30V28h24V12h24v46h24V28h24v16h50',
      'M0 35h45C97 35 73-3 54 18c-9 12 9 26 34 43 25-17 43-31 34-43-19-21-43 17 9 17h45',
      'M0 35h23q11 0 13-7l4-13 7 39 6-19h17l6-14 6 27 7-13h12l8-26 8 52 6-26h53',
      'M0 44h26c12 0 14-30 30-30s17 37 34 37 11-27 30-27c13 0 12 20 24 20h32'
    ];
    const face=()=>pages?.[index];
    const api=()=>window.EvcAnnals.feed;
    const duration=()=>Number(toolbar.querySelector('[data-time]').value);
    const isSolved=()=>face()?.classList.contains('eaSolved');
    function decorate(i){
      const f=pages[i];if(!f||f.firstChild)return;
      const row=session.rows[i],pattern=(i+session.year+row.d*2+(session.code==='P'?1:0))%lines.length;
      const ordinal=String(row.k+1).padStart(2,'0'),episode=session.cases.length>1?'Dossier '+(row.d+1):'Question';
      f.dataset.theme=pattern;
      f.innerHTML=`<article class="eaPaper">
        <header class="eaBanner">
          <div class="eaCount"><small>${episode}</small><div><span>Q</span>${ordinal}</div></div>
          <svg aria-hidden="true" class="eaLines" viewBox="0 0 176 70" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
           <path stroke-width="1" opacity=".18" d="M0 10h176M0 35h176M0 60h176M27 1v68M88 1v68M149 1v68"/>
           <path class="eaDraw" pathLength="1" d="${lines[pattern]}"/><circle cx="170" cy="${[40,35,44,35,35,44][pattern]}" r="4" fill="currentColor"/>
          </svg>
          <button type="button" class="eaClock" data-exam="pause" aria-label="Mettre en pause">
            <svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="32" opacity=".16"/><circle class="eaHand" cx="36" cy="36" r="32" pathLength="1"/></svg>
            <b></b><span>${pause}</span></button>
        </header>
        <div class="eaReading" tabindex="0" role="region" aria-label="Énoncé et correction">
         <div class="eaAsk">${api().prompt(session,i)}</div><div class="eaSolution"></div>
        </div>
        <footer class="eaFoot">
          <button type="button" data-exam="prev" aria-label="Question précédente" ${i?'':'disabled'}>${prev}</button>
          <button type="button" data-exam="answer">Voir la réponse</button>
          <button type="button" data-exam="next" aria-label="${i===pages.length-1?'Épreuve suivante':'Question suivante'}">${next}</button>
        </footer>
      </article>`;
      const clock=f.querySelector('.eaClock');
      clock.querySelector('b').textContent=duration()||'Libre';
      clock.disabled=!duration();
    }
    function stop(){
      clearTimeout(timeout);
      if(started!=null)spent+=Math.max(0,performance.now()-started);
      started=null;
    }
    function freeze(){
      stop();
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
      return duration()>0 && box.scrollHeight-box.scrollTop>box.clientHeight+8;
    }
    function checkReading(e){
      if(!face()||isSolved()||!e.target.classList?.contains('eaReading')||!face().contains(e.target))return;
      if(reading && !waiting()){reading=false;start()}
    }
    function start(){
      if(!face()||isSolved()||started!=null)return;
      if(document.hidden)paused=true;
      if(duration()&&!paused&&!reading)started=performance.now();
      paint();
    }
    function reset(keepPlace=false){
      const f=face();if(!f)return;
      stop();spent=0;paused=false;
      f.classList.remove('eaSolved');
      f.querySelector('.eaSolution').replaceChildren();
      if(!keepPlace)f.querySelector('.eaReading').scrollTop=0;
      reading=waiting();
      f.querySelector('[data-exam=answer]').textContent='Voir la réponse';
      start();
    }
    function announce(text){owner.querySelector('.eaLive').textContent=text}
    function reveal(){
      const f=face();if(!f||isSolved())return;
      stop();
      const sol=f.querySelector('.eaSolution'),item=session.rows[index].item;
      // Le balisage complet est créé au dévoilement, jamais dans l'énoncé.
      const content=document.createElement('template');content.innerHTML=api().correction(item);
      sol.innerHTML='<h3 tabindex="-1">Corrigé pédagogique</h3>';
      sol.append(content.content.querySelector('.wrBody'));
      f.classList.remove('eaEnter');f.classList.add('eaSolved');
      f.querySelector('[data-exam=answer]').textContent='Revoir la question';
      const box=f.querySelector('.eaReading');
      box.scrollTop=sol.offsetTop<box.clientHeight*.38?0:sol.offsetTop-8;
      announce('Corrigé disponible. '+api().label(session,session.rows[index]));
    }
    function activate(n,force=false){
      if(!pages?.[n]||n===index&&!force){start();return}
      stop();clearTimeout(settle);
      const old=face(),transfer=old?.contains(document.activeElement);
      if(old){old.classList.remove('eaHere','eaSolved','eaEnter');old.inert=true;old.replaceChildren()}
      index=n;
      decorate(n-1);decorate(n);decorate(n+1);
      const f=face();f.inert=false;
      f.classList.toggle('eaQuiet',reduce());
      f.classList.add('eaHere','eaEnter');
      const counter=(index+1)+' / '+pages.length;
      owner.querySelector('.eaPosition').textContent=counter;
      owner.querySelector('.eaProgress').style.setProperty('--pos',(index+1)*100/pages.length+'%');
      save(bookmarks+session.id,String(index+1));save('evc.feed.subject',session.id);
      window.EvcPublic?.feedTab?.(false,session.id,index+1);
      announce(parts[session.code==='F'?0:1]+' '+session.year+' · '+api().label(session,session.rows[index])+'. '+counter);
      reset();
      if(transfer)rail.focus({preventScroll:true});
    }
    function settleScroll(){
      if(!rail?.clientHeight)return;
      const n=Math.max(0,Math.min(pages.length-1,Math.round(rail.scrollTop/rail.clientHeight)));
      activate(n);
    }
    function motion(){
      stop();clearTimeout(settle);
      settle=setTimeout(settleScroll,95);
    }
    function go(n){
      if(!pages||n<0)return;
      if(n>=pages.length){
        const nextSubject=subjects[(subjects.indexOf(session)+1)%subjects.length];
        return load(nextSubject.id,1);
      }
      stop();decorate(n);
      rail.scrollTo({top:n*rail.clientHeight,behavior:reduce()?'instant':'smooth'});
      motion();
    }
    function load(id,rank){
      stop();clearTimeout(settle);
      session=subjects.find(s=>s.id===id)||subjects[0];
      const idInput=toolbar.querySelector('select[data-subject]');
      idInput.value=session.id;
      const n=Number(rank||read(bookmarks+session.id));
      const target=Number.isInteger(n)&&n>=1&&n<=session.rows.length?n-1:0;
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
      if(b.dataset.mark){
        const id=session.rows[index].item.id,mark=api().mark(id,b.dataset.mark);
        face().querySelectorAll('[data-mark]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.mark===mark)));
        announce(mark==='ok'?'Question acquise':mark==='retry'?'Question à revoir':'Marque retirée');
        return;
      }
      switch(b.dataset.exam){
        case 'prev':return go(index-1);
        case 'next':return go(index+1);
        case 'pause':
          if(reading){
            const box=face().querySelector('.eaReading');
            box.scrollBy({top:box.clientHeight*.85,behavior:reduce()?'instant':'smooth'});
            checkReading({target:box});return;
          }
          if(paused){paused=false;start()}else freeze();return;
        case 'answer':return isSolved()?reset():reveal();
      }
    }
    function keyboard(e){
      if(e.key==='Escape'){e.preventDefault();document.querySelector('#vFeed .bf-close-btn')?.click();return}
      if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.target.closest?.('input,textarea,select,summary,a,button,[contenteditable=true]'))return;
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
      subjects=api().subjects().sort((a,b)=>b.year-a.year||a.code.localeCompare(b.code));
      root.classList.add('bfExam');
      owner=document.createElement('div');owner.className='eaWrap';
      const seconds=Number(read(clockKey)??30);
      owner.innerHTML=`<div class="eaTools">
       <select aria-label="Année et épreuve" data-subject>${subjects.map(s=>`<option value="${s.id}">${s.year} · ${parts[s.code==='F'?0:1]}</option>`).join('')}</select>
       <select aria-label="Temps avant la réponse" data-time>${durations.map(t=>`<option value="${t}" ${t===(durations.includes(seconds)?seconds:30)?'selected':''}>${t?t+' s':'Libre'}</option>`).join('')}</select>
       <span class="eaPosition"></span></div><div class="eaProgress" aria-hidden="true"></div>
       <div class="eaRail" aria-label="Questions des annales" role="region" tabindex="0"></div>
       <div class="eaLive" role="status"></div>`;
      root.append(owner);
      rail=owner.querySelector('.eaRail');toolbar=owner.querySelector('.eaTools');
      toolbar.querySelector('[data-time]').addEventListener('change',e=>{
        save(clockKey,e.target.value);
        if(!isSolved())reset(true);
      },opt);
      toolbar.querySelector('[data-subject]').addEventListener('change',e=>load(e.target.value),opt);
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
        observer=new ResizeObserver(()=>{if(rail&&face()&&rail.clientHeight)rail.scrollTop=index*rail.clientHeight});
        observer.observe(rail);
      }
      load(id||read('evc.feed.subject'),rank);
    }
    function unmount(){
      if(!controller)return;
      controller.abort();observer?.disconnect();clearTimeout(settle);stop();owner.remove();
      controller=observer=rail=owner=toolbar=session=pages=null;index=-1;
      document.getElementById('vFeed')?.classList.remove('bfExam');
    }
    function tab(){
      const list=document.getElementById('bfSessionTabs');
      if(!window.EvcAnnals?.feed||!list||list.querySelector('[data-session=annales]'))return;
      const btn=document.createElement('button');btn.type='button';
      btn.className='bf-session-tab';btn.dataset.session='annales';btn.setAttribute('role','tab');
      btn.textContent='Annales';btn.onclick=()=>selectSession('annales');list.append(btn);
    }
    return {mount,unmount,tab};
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
      visual: 'Vidéos'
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
    if (session === 'annales' && window.EvcAnnals?.feed) {
      if(activeSession==='annales')return;
      destroy();
      activeSession='annales';
      deck=[];
      document.getElementById('bfFeed')?.replaceChildren();
      updateSessionChrome();
      exam.mount();
      return;
    }
    if(activeSession==='annales'){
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
      const n = Number(chapId.slice(2));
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
                  <span class="bf-recall-label" data-topic="Chapitre ${n} · Vidéo ${card.reelNum}">Chapitre ${n} · Vidéo ${card.reelNum}</span>
                  <strong>${esc(topic)}</strong>
                  <p>${esc(card.desc)}</p>
                  <div class="bfAfterVideo" onclick="event.stopPropagation()">
                    <button onclick="Fiches.choose(${n})">Fiche ${n} ↗</button>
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

                  <button type="button" class="bf-reel-action-btn bf-act-chap" onclick="BrainFeed.openReelChapter(event, '${chapId}')" title="Ouvrir le chapitre complet">
                    <span class="bf-act-icon"></span>
                    <span class="bf-act-label">${chapId.toUpperCase()}</span>
                  </button>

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

        // Social author bar removed for clean, focused card UX
    const answerHeader=slide.querySelector('.page-2 .bf-card-hdr');
    if(answerHeader && /^ch([1-9]|1\d|20)$/.test(card.chapter)){
      const n=Number(card.chapter.slice(2));
      answerHeader.insertAdjacentHTML('beforeend',`<button class="bfReadSheet" onclick="Fiches.choose(${n})">Fiche ${n} ↗</button>`);
      slide.querySelector('.page-2 .bf-card-main')?.insertAdjacentHTML('beforeend',window.EvcReperes?.group('ch:'+n)||'');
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
    if (topic) topic.textContent = getChapterName(deck[idx]?.chapter) || 'Révision transversale';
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
    if(activeSession==='annales')return;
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

  function init(videos = false,serie,question) {
    exam.tab();
    if(serie && window.EvcAnnals?.feed){
      activeSession='annales';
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
