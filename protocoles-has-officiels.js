/* Synthèses pédagogiques. Dates de publication ou de mise à jour des pages HAS,
   ou de validation pour les PDF. Les compléments ont leur propre périmètre. */
const PROTOCOLES_HAS_OFFICIELS = [
  {
    id: "has-off-chutes",
    icon: "🚶",
    category: "Chutes et fractures",
    title: "Chutes répétées",
    scope: "Au moins deux chutes en douze mois chez une personne de plus de 65 ans.",
    steps: [
      "Chercher d’abord une lésion, une cause aiguë et les conséquences d’un séjour prolongé au sol.",
      "Reconstituer chaque chute avec la personne et un témoin. Préciser malaise, lever, obstacles et possibilité de se relever.",
      "Examiner la marche, l’équilibre, la pression au lever et la vision. Revoir les traitements et orienter les examens selon les constatations.",
      "Associer adaptation du domicile, chaussures et activité physique adaptée au risque de chute. Réévaluer la peur de tomber et les sorties."
    ],
    alert: "La fiche de 2024 complète la prévention par l’activité physique. Elle ne remplace pas le bilan initial.",
    drugs: [
      "Furosémide",
      "Amlodipine",
      "Lorazépam"
    ],
    keywords: "Chutes répétées chez la personne âgée chute traumatisme orthostatisme malaise tassement prévention",
    sourceUrl: "https://www.has-sante.fr/jcms/c_793371/fr/evaluation-et-prise-en-charge-des-personnes-agees-faisant-des-chutes-repetees",
    date: "23/06/2009",
    kind: "Recommandation",
    legacy: true,
    relatedSources: [
      {
        label: "Activité physique et risque de chute · 28/03/2024",
        url: "https://www.has-sante.fr/upload/docs/application/pdf/2024-04/synthese_aps_personnes_agees_a_risque_de_chute.pdf"
      }
    ]
  },
  {
    id: "has-off-confusion",
    icon: "🧠",
    category: "Cognition et comportement",
    title: "Confusion aiguë avec agitation",
    scope: "Agitation d’apparition récente, même si un trouble neurocognitif est déjà connu. Hors contexte postopératoire.",
    steps: [
      "Assurer la sécurité, évaluer la gravité et dater la rupture avec l’état habituel auprès d’un proche.",
      "Rechercher en urgence une cause somatique, un changement de traitement ou un sevrage. Plusieurs causes peuvent coexister.",
      "Traiter la cause et apaiser en adaptant les soins, les repères et le cadre. Réévaluer la vigilance et le comportement.",
      "En cas de danger persistant ou de soin indispensable impossible, demander un avis médical immédiat. Réévaluer très vite toute sédation décidée."
    ],
    alert: "Une agitation nouvelle impose une enquête sur sa cause. Éviter la prescription réflexe de psychotropes.",
    drugs: [
      "Solifénacine",
      "Tramadol",
      "Lorazépam"
    ],
    keywords: "Confusion aiguë avec agitation delirium confusion agitation agressivité hallucinations sevrage",
    sourceUrl: "https://www.has-sante.fr/jcms/c_819557/fr/confusion-aigue-chez-la-personne-agee-prise-en-charge-initiale-de-l-agitation",
    date: "08/07/2009",
    kind: "Recommandation",
    legacy: true
  },
  {
    id: "has-off-denutrition-diagnostic",
    icon: "⚖️",
    category: "Nutrition",
    title: "Perte de poids et suspicion de dénutrition",
    scope: "À partir de 70 ans, mesurer le poids et le comparer aux poids antérieurs. Le diagnostic exige au moins un élément de chaque groupe.",
    steps: [
      "Phénotype → perte de poids ≥ 5 % en un mois, ≥ 10 % en six mois ou ≥ 10 % depuis le poids habituel avant la maladie, ou indice de masse corporelle < 22 kg/m², ou sarcopénie confirmée.",
      "Cause → apports réduits de moitié ou plus pendant plus d’une semaine, toute réduction pendant plus de deux semaines, absorption réduite ou maladie aiguë, chronique évolutive ou maligne évolutive.",
      "Après le diagnostic, un seul critère de sévérité suffit → indice de masse corporelle < 20 kg/m², albuminémie ≤ 30 g/L, ou perte ≥ 10 % en un mois, ≥ 15 % en six mois ou ≥ 15 % depuis le poids habituel avant la maladie."
    ],
    alert: "L’albuminémie sert à apprécier la sévérité. Un poids élevé peut masquer une dénutrition.",
    keywords: "Diagnostic de la dénutrition après 70 ans amaigrissement IMC albumine MNA",
    sourceUrl: "https://www.has-sante.fr/jcms/p_3165944/fr/diagnostic-de-la-denutrition-chez-la-personne-de-70-ans-et-plus",
    date: "10/11/2021",
    kind: "Recommandation"
  },
  {
    id: "has-off-denutrition-prise-en-charge",
    icon: "🥣",
    category: "Nutrition",
    title: "Dénutrition confirmée et apports insuffisants",
    scope: "Prise en charge nutritionnelle. Pour le diagnostic à partir de 70 ans, utiliser les critères de 2021.",
    steps: [
      "Identifier les obstacles aux repas, estimer les apports et traiter les causes.",
      "Si la déglutition le permet, aider aux repas, enrichir les aliments et discuter des compléments nutritionnels oraux.",
      "Si la voie orale est impossible ou insuffisante, discuter une nutrition entérale selon le projet de soins.",
      "Fixer le délai de réévaluation selon la gravité. Suivre apports, poids, tolérance et acceptabilité."
    ],
    keywords: "Prise en charge nutritionnelle de la personne âgée complément CNO nutrition entérale",
    sourceUrl: "https://www.has-sante.fr/jcms/c_546549/fr/strategie-de-prise-en-charge-en-cas-de-denutrition-proteino-energetique-chez-la-personne-agee",
    date: "19/12/2008",
    kind: "Recommandation",
    legacy: true,
    relatedSources: [
      {
        label: "Diagnostic dès 70 ans · 10/11/2021",
        url: "https://www.has-sante.fr/jcms/p_3165944/fr/diagnostic-de-la-denutrition-chez-la-personne-de-70-ans-et-plus"
      }
    ]
  },
  {
    id: "has-off-prescription",
    icon: "💊",
    category: "Prescription et suivi",
    title: "Polymédication et nouvel effet indésirable",
    scope: "Devant un symptôme nouveau, reprendre les prises réelles avec la personne, son entourage et le pharmacien.",
    steps: [
      "Lister les médicaments prescrits, ceux pris sans ordonnance et les modifications récentes. Relier chaque prise à une indication.",
      "Comparer la chronologie du symptôme et des prises. Rechercher doublons, interactions et facteurs de mauvaise tolérance.",
      "Confronter les objectifs aux priorités de la personne. Vérifier la fonction rénale et les modalités d’emploi de chaque spécialité.",
      "Transmettre les changements, leur motif, les paramètres à surveiller et la date du contrôle. Désigner qui assurera le suivi."
    ],
    alert: "Le rapport de 2025 analyse les erreurs de prescription. Il complète la démarche de 2014.",
    keywords: "Sécuriser les prescriptions chez la personne âgée ordonnance iatrogénie déprescription conciliation interaction posologie traitement médicaments pharmacovigilance",
    sourceUrl: "https://www.has-sante.fr/jcms/c_1771468/fr/comment-ameliorer-la-qualite-et-la-securite-des-prescriptions-de-medicaments-chez-la-personne-agee",
    date: "28/10/2014",
    kind: "Outil de pratique",
    legacy: true,
    relatedSources: [
      {
        label: "Analyse des erreurs graves de prescription · 11/09/2025",
        url: "https://www.has-sante.fr/upload/docs/application/pdf/2025-09/dir6/analyse_des_declarations_des_evenements_indesirables_graves_associes_aux_soins_eigs_survenus_lors_de_la_prescription_medicam.pdf"
      }
    ]
  },
  {
    id: "has-off-dependance-iatrogene",
    icon: "🏥",
    category: "Hospitalisation",
    title: "Perte d’autonomie à l’hôpital",
    scope: "À partir de 70 ans, documenter l’autonomie habituelle dès l’entrée.",
    steps: [
      "Comparer chaque jour les capacités actuelles à celles d’avant l’admission. Repérer l’immobilisation et les chutes.",
      "Rechercher une confusion, une dénutrition ou une incontinence nouvelle. Revoir les médicaments.",
      "Organiser la mobilisation et les aides avec l’équipe. Solliciter la gériatrie si nécessaire et transmettre les capacités à la sortie."
    ],
    keywords: "Prévenir la dépendance iatrogène à l’hôpital alitement dépendance déconditionnement immobilisation",
    sourceUrl: "https://www.has-sante.fr/jcms/c_2801190/fr/prevenir-la-dependance-iatrogene-liee-a-l-hospitalisation-chez-les-personnes-agees",
    date: "27/10/2017",
    kind: "Outil de pratique",
    legacy: true
  },
  {
    id: "has-off-escarres",
    icon: "🩹",
    category: "Peau",
    title: "Rougeur sur une zone d’appui ou escarre",
    scope: "Évaluer l’état de la peau, la mobilité, la nutrition et l’humidité. Utiliser une échelle en complément de l’examen.",
    steps: [
      "Soulager la pression sur la zone et rechercher d’autres points d’appui à risque.",
      "Décrire le siège, la profondeur, les tissus, la peau autour et la douleur. Tracer l’évolution.",
      "Adapter le support, les changements de position et les soins locaux. Associer la personne et les aidants au suivi."
    ],
    alert: "Pour les pansements et les supports, vérifier les indications actuelles avec l’équipe plaies et cicatrisation.",
    keywords: "Prévention et traitement des escarres plaie pression sacrum talon braden alitement",
    sourceUrl: "https://www.has-sante.fr/jcms/c_271996/fr/prevention-et-traitement-des-escarres-de-l-adulte-et-du-sujet-age",
    date: "19/07/2006",
    kind: "Recommandation",
    legacy: true
  },
  {
    id: "has-off-douleur-communication",
    icon: "🫶",
    category: "Douleur",
    title: "Douleur chez une personne qui communique peu",
    scope: "À domicile ou en établissement, rechercher d’abord une façon adaptée de laisser la personne décrire sa douleur.",
    steps: [
      "Si l’autoévaluation est impossible, observer le visage, la posture, les mouvements et les réactions aux soins.",
      "Comparer au comportement habituel avec les proches et l’équipe. Choisir une échelle d’observation adaptée.",
      "Rechercher la cause, soulager et répéter la mesure dans des conditions comparables. Surveiller la tolérance."
    ],
    alert: "Le silence ne permet pas d’écarter la douleur. Utiliser des recommandations à jour pour le choix du traitement.",
    drugs: [
      "Paracétamol",
      "Morphine"
    ],
    keywords: "Douleur avec troubles de la communication verbale non communicant algoplus doloplus hétéroévaluation antalgique",
    sourceUrl: "https://www.has-sante.fr/jcms/c_272123/fr/evaluation-et-prise-en-charge-therapeutique-de-la-douleur-chez-les-personnes-agees-ayant-des-troubles-de-la-communication-verbale",
    date: "19/07/2006",
    kind: "Recommandation",
    legacy: true,
    relatedSources: [
      {
        label: "Bon usage des opioïdes · 24/03/2022",
        url: "https://www.has-sante.fr/jcms/p_3215131/fr"
      }
    ]
  },
  {
    id: "has-off-atb-principes",
    icon: "🧪",
    category: "Infections",
    title: "Infection courante et choix d’un antibiotique",
    scope: "Premier recours chez un patient stable. Les formes graves nécessitent une prise en charge urgente.",
    steps: [
      "Identifier le foyer, la gravité et les facteurs de complication avant de décider si un antibiotique est indiqué.",
      "Vérifier allergies, prises récentes, interactions, fonction rénale et prélèvements nécessaires.",
      "Consulter la fiche de l’infection pour choisir molécule, voie, posologie et durée. Prévoir la réévaluation et les signes de recours urgent."
    ],
    keywords: "Choix et durées d’antibiothérapies — principes (infections courantes) antibiotiques ATB infection fièvre antibiothérapie",
    sourceUrl: "https://www.has-sante.fr/jcms/p_3278764/fr/choix-et-durees-d-antibiotherapies-preconisees-dans-les-infections-bacteriennes-courantes",
    date: "13/05/2025",
    kind: "Recommandation"
  },
  {
    id: "has-off-atb-pac-adulte",
    icon: "🫁",
    category: "Infections",
    title: "Pneumonie communautaire de l’adulte",
    scope: "Décider en premier si une prise en charge en ville est possible.",
    steps: [
      "Discuter l’hospitalisation devant une mauvaise tolérance, une confusion, des comorbidités ou un isolement compromettant le suivi.",
      "Organiser une imagerie thoracique idéalement dans les 24 heures, sans retarder le traitement. Si elle est normale, reconsidérer le diagnostic.",
      "En ambulatoire sans gravité, vérifier comorbidités, antibiothérapie récente, hospitalisation et allergies. Ces éléments orientent notamment le choix entre amoxicilline seule et association à l’acide clavulanique.",
      "Réévaluer la réponse à 72 heures et plus tôt si aggravation. Conditionner la durée aux critères de stabilité de la fiche."
    ],
    drugs: [
      "Amoxicilline",
      "Amoxicilline + acide clavulanique",
      "Ceftriaxone"
    ],
    keywords: "Antibiothérapie — pneumonie aiguë communautaire adulte (ambulatoire) PAC pneumopathie toux fièvre dyspnée poumon",
    sourceUrl: "https://www.has-sante.fr/jcms/p_3575597/fr/choix-et-durees-d-antibiotherapies-pneumonie-aigue-communautaire-de-l-adulte-en-ambulatoire",
    date: "13/05/2025",
    kind: "Fiche mémo"
  },
  {
    id: "has-off-atb-cystite",
    icon: "🚽",
    category: "Infections",
    title: "Brûlures urinaires et cystite chez la femme",
    scope: "Distinguer une cystite d’une atteinte rénale ou d’une infection grave. Rechercher fièvre, douleur lombaire et altération générale.",
    steps: [
      "Rechercher un risque de complication. L’âge > 75 ans, ou > 65 ans avec au moins trois critères de Fried, en fait partie.",
      "Vérifier aussi grossesse, anomalie des voies urinaires, immunodépression grave et insuffisance rénale sévère.",
      "Forme simple → bandelette urinaire. Pas de culture initiale en routine. La fosfomycine-trométamol est le premier choix de la fiche.",
      "À risque → examen cytobactériologique des urines (ECBU). Si possible, attendre l’antibiogramme, puis choisir selon la sensibilité et le rein."
    ],
    alert: "Une culture positive seule ne justifie pas un antibiotique. Vérifier les exceptions liées à la grossesse et à certains gestes urologiques.",
    drugs: [
      "Nitrofurantoïne",
      "Amoxicilline"
    ],
    keywords: "Antibiothérapie — cystite aiguë de la femme (simple / complication / récidive) infection urinaire IU pollakiurie dysurie ECBU BU colonisation bactériurie fosfomycine",
    sourceUrl: "https://www.has-sante.fr/jcms/c_2722827/fr/choix-et-durees-d-antibiotherapies-cystite-aigue-simple-a-risque-de-complication-ou-recidivante-de-la-femme",
    date: "13/05/2025",
    kind: "Fiche mémo"
  },
  {
    id: "has-off-atb-eabpco",
    icon: "🌬️",
    category: "Infections",
    title: "Aggravation respiratoire sur BPCO",
    scope: "Bronchopneumopathie chronique obstructive. L’enjeu est de reconnaître une urgence et de décider si un antibiotique est utile.",
    steps: [
      "Mesurer la saturation et évaluer la détresse. Une désaturation ou une oxygénothérapie à domicile impose une orientation vers une structure de soins.",
      "Chercher une pneumonie, une embolie pulmonaire ou un œdème aigu pulmonaire.",
      "La purulence isolée ne suffit pas. Rechercher une hausse conjointe du volume et de la purulence des crachats pendant au moins 48 heures. Consulter la conduite spécifique pour les formes très sévères.",
      "Revoir les facteurs de risque d’échec dont l’âge > 65 ans. Organiser une réévaluation à 48–72 heures ou avant si aggravation."
    ],
    drugs: [
      "Amoxicilline",
      "Amoxicilline + acide clavulanique",
      "Salbutamol"
    ],
    keywords: "Antibiothérapie — exacerbations aiguës de BPCO (EABPCO) toux crachats dyspnée exacerbation EABPCO",
    sourceUrl: "https://www.has-sante.fr/jcms/p_3528903/fr/choix-et-durees-d-antibiotherapie-dans-les-exacerbations-aigues-de-bronchopneumopathie-chronique-obstructive-eabpco",
    date: "09/01/2025",
    kind: "Fiche mémo"
  },
  {
    id: "has-off-atb-pyelo",
    icon: "🫘",
    category: "Infections",
    title: "Fièvre et suspicion de pyélonéphrite chez la femme",
    scope: "Rechercher immédiatement un sepsis ou un obstacle et évaluer le besoin d’hospitalisation.",
    steps: [
      "Identifier les facteurs de complication, dont l’âge > 75 ans ou > 65 ans avec au moins trois critères de Fried.",
      "Prélever les urines pour examen cytobactériologique (ECBU), même si la bandelette est négative. Débuter rapidement le traitement probabiliste après prélèvement.",
      "En cas de risque de complication, compléter le bilan sanguin et organiser rapidement l’imagerie adaptée au terrain.",
      "Adapter le traitement à l’antibiogramme et à la fonction rénale. Réévaluer à 72 heures, plus tôt si aggravation."
    ],
    alert: "En cas de gravité, appliquer sans délai la filière urgente locale.",
    drugs: [
      "Ceftriaxone",
      "Ciprofloxacine"
    ],
    keywords: "Antibiothérapie — pyélonéphrite aiguë de la femme (repères HAS) infection urinaire douleur lombaire PNA ECBU",
    sourceUrl: "https://www.has-sante.fr/jcms/c_2722914/fr/choix-et-durees-d-antibiotherapies-pyelonephrite-aigue-de-la-femme",
    date: "13/05/2025",
    kind: "Fiche mémo"
  },
  {
    id: "has-off-psychotropes",
    icon: "🧠",
    category: "Prescription et suivi",
    title: "Traitement psychotrope à réévaluer",
    scope: "Une plainte de sommeil, une anxiété, une dépression et une agitation n’ont pas la même prise en charge.",
    steps: [
      "Clarifier le symptôme ciblé et la date de début avec la personne. Reconstituer la prescription réelle et les autres sédatifs.",
      "Comparer le bénéfice aux effets sur la vigilance, la marche et l’autonomie. Rechercher une cause somatique en cas de changement récent.",
      "Prévoir avec le prescripteur un objectif, une date de contrôle et les modalités de poursuite ou de réduction."
    ],
    alert: "Le communiqué de 2007 apporte un contexte historique. Pour chaque molécule, vérifier la fiche officielle en vigueur.",
    drugs: [
      "Lorazépam",
      "Rispéridone",
      "Sertraline"
    ],
    keywords: "Améliorer la prescription des psychotropes chez la personne âgée psychotropes sédation anxiété humeur sommeil",
    sourceUrl: "https://www.has-sante.fr/jcms/c_1771468/fr/comment-ameliorer-la-qualite-et-la-securite-des-prescriptions-de-medicaments-chez-la-personne-agee",
    date: "28/10/2014",
    kind: "Sécurité de la prescription",
    legacy: true,
    relatedSources: [
      {
        label: "Arrêt des benzodiazépines · 29/06/2015",
        url: "https://www.has-sante.fr/jcms/c_2038262/fr/arret-des-benzodiazepines-et-autres-agonistes-des-recepteurs-aux-benzodiazepines"
      },
      {
        label: "Communiqué historique · 07/11/2007",
        url: "https://www.has-sante.fr/jcms/c_601523/fr/ameliorer-la-prescription-des-psychotropes-chez-la-personne-agee"
      }
    ]
  },
  {
    id: "has-off-bzd-arret",
    icon: "💊",
    category: "Prescription et suivi",
    title: "Benzodiazépine prise au long cours",
    scope: "Arrêt en ambulatoire pour une insomnie ou une anxiété. La démarche doit être individualisée avec le prescripteur.",
    steps: [
      "Préciser indication, durée, prises effectives, autres substances et tentatives antérieures. Évaluer la dépendance.",
      "Discuter les bénéfices attendus et les risques. Préparer avec la personne une diminution progressive et des mesures de soutien.",
      "Prévoir des consultations de suivi. Rechercher signes de sevrage et réapparition des symptômes. Solliciter une équipe spécialisée si nécessaire."
    ],
    alert: "Éviter l’arrêt brutal après un usage prolongé.",
    drugs: [
      "Lorazépam",
      "Oxazépam",
      "Diazépam"
    ],
    keywords: "Modalités d’arrêt des benzodiazépines chez le patient âgé bzd benzodiazépines hypnotiques sevrage anxiolytique",
    sourceUrl: "https://www.has-sante.fr/jcms/c_2038262/fr/arret-des-benzodiazepines-et-autres-agonistes-des-recepteurs-aux-benzodiazepines",
    date: "29/06/2015",
    kind: "Recommandation",
    legacy: true,
    relatedSources: [
      {
        label: "Personne âgée · 22/09/2008",
        url: "https://www.has-sante.fr/jcms/c_601509/fr/modalites-d-arret-des-benzodiazepines-et-medicaments-apparentes-chez-le-patient-age"
      }
    ]
  },
  {
    id: "has-off-alzheimer-tcp",
    icon: "🧓",
    category: "Cognition et comportement",
    title: "Agitation ou opposition dans la maladie d’Alzheimer",
    scope: "Décrire le comportement, son horaire, les circonstances et son retentissement sur la personne et les aidants.",
    steps: [
      "Évaluer le danger. Si le changement est brutal, rechercher en urgence une confusion ou une cause intercurrente.",
      "Chercher douleur, problème somatique, médicament et facteurs du cadre de vie. Corriger les causes accessibles.",
      "Adapter la manière de communiquer et les soins. Observer les effets et soutenir les proches.",
      "Demander un avis si souffrance majeure ou danger persistant. Réévaluer toute prescription et sa durée."
    ],
    alert: "Les cris ou la déambulation seuls ne justifient pas une sédation.",
    drugs: [
      "Rispéridone"
    ],
    keywords: "Alzheimer — troubles du comportement perturbateurs (limiter les psychotropes) trouble comportement TNC démence agressivité",
    sourceUrl: "https://www.has-sante.fr/jcms/c_819667/fr/maladie-d-alzheimer-et-maladies-apparentees-prise-en-charge-des-troubles-du-comportement-perturbateurs",
    date: "08/06/2012",
    kind: "Recommandation",
    legacy: true,
    relatedSources: [
      {
        label: "Parcours cognitif · 21/02/2019",
        url: "https://www.has-sante.fr/jcms/c_2906096/fr/maladie-d-alzheimer-et-maladies-apparentees-diagnostic-et-prise-en-charge"
      }
    ]
  },
  {
    id: "has-off-psychotropes-confusion-alzheimer",
    icon: "⚠️",
    category: "Cognition et comportement",
    title: "Agitation récente sur trouble neurocognitif",
    scope: "Distinguer une rupture récente de l’état habituel d’un trouble du comportement déjà connu.",
    steps: [
      "Vérifier la sécurité et recueillir l’horaire du changement et ses fluctuations auprès d’un proche.",
      "Rechercher rapidement une cause aiguë et revoir les médicaments. Corriger les facteurs déclenchants.",
      "Privilégier des soins adaptés et réévaluer. Si l’agitation met en danger la personne ou son entourage, recourir à une évaluation médicale urgente."
    ],
    alert: "Cette situation impose de rechercher une confusion même en cas de maladie d’Alzheimer.",
    keywords: "Limiter les psychotropes : confusion agitée et Alzheimer/TCP confusion delirium psychotropes",
    sourceUrl: "https://www.has-sante.fr/jcms/c_819557/fr/confusion-aigue-chez-la-personne-agee-prise-en-charge-initiale-de-l-agitation",
    date: "08/07/2009",
    kind: "Recommandation",
    legacy: true,
    relatedSources: [
      {
        label: "Troubles du comportement · 08/06/2012",
        url: "https://www.has-sante.fr/jcms/c_819667/fr/maladie-d-alzheimer-et-maladies-apparentees-prise-en-charge-des-troubles-du-comportement-perturbateurs"
      },
      {
        label: "Communiqué historique · 08/07/2009",
        url: "https://www.has-sante.fr/jcms/c_819869/fr/limiter-la-prescription-de-psychotropes-chez-la-personne-agee-confuse-agitee-et-chez-le-patient-alzheimer-presentant-des-troubles-du-comportement-perturbateurs"
      }
    ]
  },
  {
    id: "has-off-osteoporose",
    icon: "🦴",
    category: "Chutes et fractures",
    title: "Fracture de fragilité et risque d’ostéoporose",
    scope: "Une fois la fracture prise en charge, estimer le risque de nouvelle fracture.",
    steps: [
      "Préciser le traumatisme, les fractures antérieures, les chutes et les facteurs de fragilité osseuse.",
      "Évaluer l’indication d’une mesure de densité osseuse. Interpréter le résultat avec les antécédents et les autres facteurs de risque.",
      "Prévenir les chutes, revoir les apports et corriger les carences. En cas de risque élevé, discuter un traitement adapté au profil et aux contre-indications de la spécialité."
    ],
    alert: "Prévoir la réévaluation et anticiper les conditions d’un arrêt ou d’un relais.",
    drugs: [
      "Alendronate",
      "Acide zolédronique",
      "Dénosumab"
    ],
    keywords: "Ostéoporose — repère HAS (parcours avec chutes) os tassement DMO densitométrie bisphosphonates",
    sourceUrl: "https://www.has-sante.fr/jcms/c_1751307/fr/les-medicaments-de-l-osteoporose",
    date: "24/01/2023",
    kind: "Bon usage des médicaments",
    relatedSources: [
      {
        label: "Prévention des chutes par l’activité physique · 28/03/2024",
        url: "https://www.has-sante.fr/upload/docs/application/pdf/2024-04/synthese_aps_personnes_agees_a_risque_de_chute.pdf"
      }
    ]
  },
  {
    id: "has-off-ald-alzheimer",
    icon: "📋",
    category: "Cognition et comportement",
    title: "Maladie d’Alzheimer et suivi en ALD 15",
    scope: "Affection de longue durée (ALD) couvrant la maladie d’Alzheimer et les autres démences.",
    steps: [
      "Préciser les besoins de la personne et de son aidant avec le médecin traitant.",
      "Utiliser la liste des actes et prestations pour préparer les interventions nécessaires.",
      "Suivre l’autonomie et le retentissement au domicile. Actualiser le projet de soins et d’accompagnement."
    ],
    alert: "Le guide de l’ALD concerne les prestations. Pour l’évaluation clinique, consulter le parcours cognitif.",
    keywords: "ALD 15 — Maladie d’Alzheimer et autres démences (guide actes) démence trouble neurocognitif TNC autonomie cognition",
    sourceUrl: "https://www.has-sante.fr/jcms/c_820000/fr/ald-n-15-maladie-d-alzheimer-et-autres-demences",
    date: "24/07/2023",
    kind: "Actes et prestations",
    relatedSources: [
      {
        label: "Parcours cognitif · 21/02/2019",
        url: "https://www.has-sante.fr/jcms/c_2906096/fr/maladie-d-alzheimer-et-maladies-apparentees-diagnostic-et-prise-en-charge"
      }
    ]
  },
  {
    id: "has-off-diabete",
    icon: "📋",
    category: "Prescription et suivi",
    title: "Diabète de type 2 et risque d’hypoglycémie",
    scope: "Révision du traitement de fond après stabilisation. Une hypoglycémie en cours relève du protocole aigu.",
    steps: [
      "Rechercher les hypoglycémies, les prises manquées ou doublées, les changements de repas et la capacité à gérer le traitement.",
      "Individualiser les objectifs selon la fragilité, les comorbidités, le rein et les priorités de la personne.",
      "Revoir les médicaments à risque et le plan de surveillance. Solliciter le diabétologue en cas d’hypoglycémies répétées ou sévères."
    ],
    alert: "Expliquer à la personne et aux aidants comment reconnaître un épisode et qui appeler.",
    drugs: [
      "Insuline humaine rapide",
      "Insuline glargine",
      "Gliclazide",
      "Metformine",
      "Dapagliflozine",
      "Sitagliptine",
      "Empagliflozine"
    ],
    keywords: "glycémie hypoglycémies DT2 insulines antidiabétiques sulfamides",
    sourceUrl: "https://www.has-sante.fr/jcms/p_3634754/fr/parcours-de-soins-du-patient-adulte-vivant-avec-un-diabete-de-type-2",
    date: "16/07/2025",
    kind: "Parcours de soins",
    relatedSources: [
      {
        label: "Stratégie thérapeutique · 30/05/2024",
        url: "https://www.has-sante.fr/upload/docs/application/pdf/2024-06/strategie_therapeutique_du_patient_vivant_avec_un_diabete_de_type_2_-_fiche_de_synthese.pdf"
      }
    ]
  },
  {
    id: "has-off-rein",
    icon: "📋",
    category: "Prescription et suivi",
    title: "Maladie rénale chronique et ordonnance",
    scope: "Réévaluation des traitements au cours du suivi rénal. Devant une dégradation brutale, rechercher une atteinte aiguë.",
    steps: [
      "Comparer les résultats rénaux récents et antérieurs. Revoir maladies associées et événements intercurrents.",
      "Recenser les traitements, y compris les anti-inflammatoires pris sans ordonnance. Identifier les risques rénaux et d’accumulation.",
      "Pour chaque spécialité, consulter le résumé des caractéristiques du produit et vérifier le paramètre rénal utilisé. Organiser la surveillance et expliquer les précautions."
    ],
    drugs: [
      "Metformine",
      "Ramipril",
      "Furosémide",
      "Spironolactone",
      "Digoxine",
      "Énoxaparine"
    ],
    keywords: "MRC IRC insuffisance rénale DFG créatinine clairance AINS",
    sourceUrl: "https://www.has-sante.fr/jcms/p_3288950/fr/guide-du-parcours-de-soins-maladie-renale-chronique-de-l-adulte",
    date: "17/11/2023",
    kind: "Parcours de soins"
  },
  {
    id: "has-off-anticoagulant",
    icon: "📋",
    category: "Prescription et suivi",
    title: "Fibrillation atriale et anticoagulation orale",
    scope: "Surveillance d’un traitement en cours hors saignement aigu. Pour l’indication et la dose, vérifier les recommandations actuelles et la spécialité.",
    steps: [
      "Identifier la molécule, l’indication, les dernières prises et les éventuels oublis. Rechercher un saignement ou une interaction.",
      "Contrôler la fonction rénale et son évolution. Vérifier les autres traitements, notamment les antiagrégants et les anti-inflammatoires.",
      "Pour un antivitamine K, revoir les contrôles de l’INR. Pour un anticoagulant oral direct, vérifier les critères propres à la spécialité et à son indication.",
      "Expliquer le suivi, les signes d’alerte et la nécessité de signaler le traitement avant un geste."
    ],
    alert: "Un saignement grave ou suspecté nécessite une évaluation urgente.",
    drugs: [
      "Apixaban",
      "Rivaroxaban",
      "Warfarine"
    ],
    keywords: "FA fibrillation auriculaire AVK AOD INR anticoagulants hémorragie",
    sourceUrl: "https://www.has-sante.fr/jcms/c_2851086/fr/les-anticoagulants-oraux",
    date: "01/06/2018",
    kind: "Bon usage des médicaments",
    legacy: true
  },
  {
    id: "has-off-opioide",
    icon: "📋",
    category: "Douleur",
    title: "Douleur traitée par opioïde",
    scope: "Préciser le type de douleur et les opioïdes déjà pris, y compris les associations.",
    steps: [
      "Évaluer le soulagement recherché, les alternatives et les risques individuels. Vérifier les médicaments sédatifs associés.",
      "Contrôler la molécule, la forme, la voie et la durée prévue. Expliquer les risques et les conditions d’arrêt.",
      "Réévaluer le bénéfice, la vigilance, la respiration, le transit et les signes de mésusage. Préparer la conduite à tenir en cas de surdose."
    ],
    alert: "Une respiration anormale associée à une somnolence profonde impose d’alerter immédiatement les secours.",
    drugs: [
      "Morphine",
      "Tramadol",
      "Naloxone"
    ],
    keywords: "antalgiques opioïdes surdose surdosage dépression respiratoire",
    sourceUrl: "https://www.has-sante.fr/jcms/p_3215131/fr",
    date: "24/03/2022",
    kind: "Recommandation"
  }
];
