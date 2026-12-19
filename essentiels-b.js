Object.assign(window.Essentiels ||= {}, {
  9: {
    objectif: 'Quel bilan demander devant un déclin cognitif progressif objectivé en consultation ?',
    lignes: [
      ['Préciser le déficit',
        'Évaluer la cognition globale par le MMSE sur 30 points.',
        'Selon la plainte, compléter par le rappel de 5 mots, le dessin de l’horloge ou une fluence verbale.',
        'Faire préciser une erreur récente et son retentissement sur les activités instrumentales (IADL).'],
      ['Repérer une forme atypique',
        'Examiner la marche, le tonus, les réflexes et rechercher un déficit focal.',
        'Des troubles précoces de la marche ou des sphincters font chercher une autre cause qu’Alzheimer.'],
      ['Prescrire la biologie initiale',
        'NFS, CRP, TSH, glycémie, natrémie, calcémie, albuminémie et bilan rénal.',
        'Selon le contexte, ajouter vitamine B12, folates, bilan hépatique ou sérologies ciblées.'],
      ['Choisir l’imagerie',
        'Pour un trouble avéré de découverte récente, demander une IRM cérébrale ou, à défaut, un scanner.',
        'Rechercher une masse, une hydrocéphalie, des lésions vasculaires et préciser la répartition de l’atrophie.'],
      ['Organiser la suite',
        'Déclin documenté → proposer une consultation mémoire avec l’accord du patient.',
        'Avis spécialisé sans délai si début avant 70 ans, forme atypique ou danger à domicile.',
        'Si la plainte reste isolée et le bilan normal, proposer de répéter les tests dans 6 à 12 mois.']
    ],
    situation: 'Depuis 8 mois, un homme de 78 ans marche à petits pas. Des urgenturies et des oublis apparaissent ensuite. Les tests confirment un déclin cognitif.',
    consigne: 'Quelle cause potentiellement traitable évoquer et que rechercher à l’imagerie ?',
    correction: [
      'Évoquer une hydrocéphalie chronique de l’adulte, dite à pression normale, devant l’association de troubles de la marche, cognitifs et urinaires.',
      'Demander une IRM cérébrale à la recherche d’une dilatation ventriculaire. Cette image seule ne confirme pas le diagnostic.',
      'Adresser rapidement en neurologie pour discuter une ponction lombaire soustractive avec comparaison de la marche avant et après.'
    ],
    refs: [
      ['HAS · Parcours diagnostique · 2018', 'https://www.has-sante.fr/upload/docs/application/pdf/2018-05/parcours_de_soins_alzheimer.pdf#page=11'],
      ['HAS · Tests et imagerie · 2011', 'https://www.has-sante.fr/upload/docs/application/pdf/2011-12/recommandation_maladie_d_alzheimer_et_maladies_apparentees_diagnostic_et_prsie_en_charge.pdf#page=11'],
      ['Hospices civils de Lyon · Hydrocéphalie · 2026', 'https://www.chu-lyon.fr/hydrocephalie-chronique-et-autres-pathologies-chroniques-du-liquide-cerebro-spinal']
    ]
  },
  10: {
    objectif: 'Comment confirmer un épisode dépressif caractérisé, décider de l’orientation et surveiller un antidépresseur ?',
    lignes: [
      ['Vérifier les critères du DSM-5',
        'Réunir au moins 5 des 9 symptômes pendant une même période de 2 semaines ou plus.',
        'L’un d’eux doit être une humeur dépressive ou une perte d’intérêt ou de plaisir presque chaque jour.',
        'Explorer sommeil, poids ou appétit, fatigue, agitation ou ralentissement, culpabilité ou dévalorisation, concentration et idées de mort.',
        'Vérifier la rupture avec l’état antérieur et la souffrance ou le retentissement fonctionnel.'],
      ['Écarter un autre diagnostic',
        'Chercher un antécédent de manie ou d’hypomanie avant de retenir une dépression unipolaire.',
        'Revoir maladies somatiques, substances, médicaments et sevrages possibles.'],
      ['Décider de l’urgence',
        'Préciser intention suicidaire, scénario, échéance, accès au moyen, antécédents de tentative et soutien disponible.',
        'Risque élevé → rester auprès du patient, le protéger et organiser une hospitalisation en urgence.',
        'Rechercher aussi délire, refus alimentaire et incapacité à assurer les soins de base.'],
      ['Adapter le traitement à l’intensité',
        'Épisode léger → psychothérapie de soutien en première intention.',
        'Modéré → psychothérapie et discussion d’un antidépresseur avec le patient.',
        'Sévère → évaluer l’indication d’hospitalisation, associer antidépresseur et psychothérapie avec avis psychiatrique rapide.'],
      ['Surveiller un ISRS',
        'Commencer à faible dose, augmenter progressivement et surveiller chutes, somnolence et risque suicidaire.',
        'Contrôler la natrémie à J7 et après chaque changement de dose, surtout sous diurétique ou en cas d’insuffisance rénale.',
        'Chez le sujet âgé, juger l’efficacité 6 à 12 semaines après obtention de la dose minimale efficace.',
        'Après rémission, viser au moins 1 an de traitement si la tolérance le permet.']
    ],
    situation: 'À 81 ans, une patiente sous diurétique débute un ISRS. Au huitième jour, elle devient confuse et tombe en se levant.',
    consigne: 'Quelle complication biologique rechercher en urgence et comment éviter une erreur d’attribution ?',
    correction: [
      'Évaluer immédiatement la confusion et les conséquences de la chute. Demander un ionogramme sanguin à la recherche d’une hyponatrémie.',
      'Revoir ensemble l’ISRS récemment introduit et le diurétique. La chronologie fait suspecter une cause médicamenteuse sans la prouver.',
      'Poursuivre la recherche des autres causes aiguës. Il est trop tôt pour conclure à un échec de l’antidépresseur.'
    ],
    refs: [
      ['HAS · Diagnostic et risque suicidaire · 2017', 'https://www.has-sante.fr/upload/docs/application/pdf/2017-10/depression_adulte_fiche_de_synthese_diagnostic.pdf'],
      ['HAS · Antidépresseurs chez le sujet âgé · 2017', 'https://www.has-sante.fr/upload/docs/application/pdf/2017-10/depression_adulte_recommandations_version_mel.pdf#page=24']
    ]
  },
  11: {
    objectif: 'Quels examens demander devant une confusion aiguë et quand le scanner cérébral devient-il prioritaire ?',
    lignes: [
      ['Tester l’attention au lit',
        'Faire réciter les mois à rebours à partir de décembre, après avoir vérifié l’audition et la compréhension.',
        'Le 4AT explore vigilance, orientation, attention et changement aigu ou fluctuant.',
        '4 points ou plus sur 12 évoquent une confusion, avec ou sans trouble cognitif préexistant. Confirmer cliniquement.',
        'De 1 à 3 points, un trouble cognitif est possible. Un score nul ne suffit pas à écarter une confusion si les informations sont incomplètes.'],
      ['Chercher une cause réversible',
        'Mesurer d’emblée saturation, fréquence respiratoire, glycémie capillaire, température, pouls et pression artérielle.',
        'Si rétention suspectée, rechercher un globe par échographie vésicale au lit.',
        'Vérifier les prises réelles, notamment ajout d’un anticholinergique ou arrêt brutal d’une benzodiazépine.'],
      ['Compléter le bilan urgent',
        'NFS, CRP, ionogramme, urée, créatinine, calcémie et protides totaux.',
        'Faire un ECG. Orienter la recherche d’infection selon les signes cliniques.'],
      ['Indiquer le scanner cérébral',
        'D’emblée si déficit focal, suspicion d’hémorragie méningée ou traumatisme crânien même mineur.',
        'Si le premier bilan est négatif, rediscuter l’imagerie et rechercher par EEG un état de mal non convulsif.'],
      ['Gérer l’agitation',
        'Rassurer, réduire le bruit, traiter la douleur et restaurer le rythme jour-nuit. Éviter la contention en première intention.',
        'Après échec de ces mesures, discuter un médicament si danger, souffrance majeure ou soins indispensables impossibles.',
        'Privilégier une seule molécule pour la durée minimale (24 à 48 h maximum) avec surveillance rapprochée.']
    ],
    situation: 'Aux urgences, un homme de 86 ans sous anticoagulant a heurté la tête en chutant. Il suit mal les questions, somnole par moments et a un score de Glasgow à 14. Aucun déficit focal.',
    consigne: 'Quelle complication éliminer en priorité et dans quel délai réaliser l’examen ?',
    correction: [
      'Rechercher une hémorragie intracrânienne, notamment un hématome sous-dural. L’absence de déficit focal ne l’exclut pas.',
      'Le traumatisme crânien léger sous anticoagulant est à haut risque. Réaliser une TDM cérébrale au plus tôt, idéalement dans l’heure suivant l’admission aux urgences.',
      'Surveiller la vigilance et l’examen neurologique tout en recherchant les autres facteurs de confusion.'
    ],
    refs: [
      ['HAS · Confusion et agitation · 2009', 'https://www.has-sante.fr/upload/docs/application/pdf/2009-07/confusion_aigue_chez_la_personne_agee_-_recommandations_2009-07-08_16-58-24_661.pdf#page=11'],
      ['SFMU et SFAR · Traumatisme crânien léger · 2022', 'https://www.sfmu.org/upload/consensus/RPP-TCL-2022.pdf'],
      ['4AT · Interprétation du score', 'https://www.the4at.com/4at-faq'],
      ['MacLullich et coll. · 4AT · 2014', 'https://www.the4at.com/4at-francais']
    ]
  },
  12: {
    objectif: 'Après une chute au lever, quels signes imposent un bilan et comment rechercher une hypotension orthostatique ?',
    lignes: [
      ['Reconnaître le haut risque',
        'Au moins 2 chutes en 12 mois définissent les chutes répétées.',
        'Une seule chute suffit à alerter si blessure nécessitant des soins, syncope possible, fragilité ou incapacité à se relever seul.'],
      ['Cibler les examens immédiats',
        'Plus d’une heure au sol → doser CPK et créatinine pour rechercher rhabdomyolyse et atteinte rénale.',
        'Malaise ou perte de connaissance → ECG. Diabète → glycémie capillaire.',
        'Douleur osseuse ou impotence → rechercher une fracture avant toute épreuve de marche.'],
      ['Mesurer la pression au lever',
        'Si le lever est sûr, mesurer pression et pouls après au moins 5 min couché, puis à 1 et 3 min debout.',
        'Une baisse de la systolique ≥ 20 mmHg ou de la diastolique ≥ 10 mmHg en 3 min suffit, même sans symptôme.'],
      ['Tester la marche en sécurité',
        'Timed Up and Go (TUG) → se lever, marcher 3 m, faire demi-tour, revenir et se rasseoir.',
        'Repères HAS 2024 pour un trouble de la marche ou de l’équilibre → TUG > 15 s ou 4 m parcourus en plus de 5 s.'],
      ['Prévenir la récidive',
        'Revoir psychotropes, diurétiques, hydratation et risques au domicile. Évaluer le risque de fracture.',
        'Prescrire un travail de l’équilibre et du renforcement des membres inférieurs adapté aux capacités.',
        'Dans la semaine, rechercher peur de tomber, restriction des activités et syndrome post-chute.']
    ],
    situation: 'À 83 ans, un homme chute au lever pour la deuxième fois en 6 mois et reste 2 h au sol. Après le bilan initial, sa pression passe de 148/78 mmHg couché à 126/74 à 1 min debout. TUG de 13 s.',
    consigne: 'Comment interpréter les mesures et quels dosages justifie le temps passé au sol ?',
    correction: [
      'La systolique baisse de 22 mmHg. Le critère d’hypotension orthostatique est rempli, même si la diastolique ne baisse que de 4 mmHg.',
      'Doser CPK et créatinine après 2 h au sol.',
      'Les chutes répétées placent le patient à haut risque malgré les 13 s au TUG. Rechercher notamment déshydratation et médicaments hypotenseurs.'
    ],
    refs: [
      ['HAS · Risque de chute et TUG · 2024', 'https://www.has-sante.fr/upload/docs/application/pdf/2024-04/synthese_aps_personnes_agees_a_risque_de_chute.pdf#page=4'],
      ['HAS · Bilan des chutes répétées · 2009', 'https://www.has-sante.fr/jcms/c_793371/fr/evaluation-et-prise-en-charge-des-personnes-agees-faisant-des-chutes-repetees'],
      ['SFHTA et SFGG · Hypotension orthostatique · 2014', 'https://www.sfhta.eu/wp-content/uploads/2012/07/Consensus_d_experts_decembre_2014_SFHTA.pdf#page=2']
    ]
  },
  13: {
    objectif: 'Comment limiter la perte d’autonomie à l’hôpital et décider des soins devant une escarre du talon ?',
    lignes: [
      ['Mesurer la perte fonctionnelle',
        'Comparer les ADL de Katz 15 jours avant l’admission, à l’entrée et à la sortie.',
        'Préciser l’aide nouvelle pour les transferts, la toilette, les repas et les déplacements aux toilettes.'],
      ['Réduire le temps au lit',
        'Revoir chaque jour le motif de l’alitement. Anticiper fonte musculaire, phlébite et perte de la marche.',
        'Dès que possible, organiser repas au fauteuil, transferts et marche accompagnée. Laisser l’aide technique à portée.'],
      ['Organiser la prévention cutanée',
        'Associer jugement clinique et échelle de Braden. Inspecter sacrum, trochanters et talons à chaque changement de position.',
        'Programmer les mobilisations selon la tolérance. Vérifier que les talons ne touchent plus le matelas.',
        'Corriger macération et apports insuffisants. Éviter les frictions lors des transferts.'],
      ['Adapter le soin local',
        'Anticiper la douleur du soin. Pour une plaie ouverte, nettoyer au sérum physiologique sans antiseptique systématique.',
        'Adapter le pansement à l’exsudat et aux tissus visibles. Suivre dimensions, douleur et état des berges.',
        'Devant une nécrose sèche du talon, évaluer la perfusion artérielle avant toute détersion mécanique.'],
      ['Distinguer infection et colonisation',
        'Douleur croissante, rougeur ou tuméfaction des berges → rechercher une infection locale et des signes généraux.',
        'Une culture positive isolée ne justifie pas une antibiothérapie. Éviter les prélèvements systématiques.']
    ],
    situation: 'Chez une patiente alitée de 89 ans, une plaque noire sèche et adhérente masque le fond d’une plaie du talon. Absence de rougeur ou de fluctuation. Les pouls du pied sont difficiles à percevoir.',
    consigne: 'Peut-on donner un stade précis et retirer immédiatement la plaque ?',
    correction: [
      'La profondeur reste inconnue sous la nécrose. La lésion est non classable en l’état.',
      'Décharger complètement le talon et surveiller la peau, la douleur et les signes d’infection.',
      'Ne pas ramollir ni retirer cette plaque stable. Mesurer l’index de pression systolique cheville-bras et demander un avis vasculaire.'
    ],
    refs: [
      ['HAS · Dépendance liée à l’hospitalisation · 2017', 'https://www.has-sante.fr/upload/docs/application/pdf/2017-10/prevenir_la_dependance_iatrogene_liee_a_lhospitalisation_chez_les_personnes_agees_-_fiche_points_cles.pdf#page=5'],
      ['Assurance Maladie · Plaies du talon · 2015', 'https://www.assurance-maladie.ameli.fr/sites/default/files/Documents/5122/document/plaies-chroniques-prise-en-charge_assurance-maladie.pdf#page=19'],
      ['NPUAP · Classification des escarres · 2016', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5098472/'],
      ['ANAES · Soins des escarres · 2001', 'https://www.has-sante.fr/jcms/c_271996/fr/prevention-et-traitement-des-escarres-de-l-adulte-et-du-sujet-age']
    ]
  },
  14: {
    objectif: 'À partir de 70 ans, comment démontrer une dénutrition, la classer et choisir la voie d’alimentation ?',
    lignes: [
      ['Identifier un critère phénotypique',
        'Perte en % = (poids de référence − poids actuel) × 100 / poids de référence.',
        'Perte ≥ 5 % en 1 mois, ≥ 10 % en 6 mois ou ≥ 10 % du poids habituel avant la maladie.',
        'Ou IMC < 22 kg/m² ou sarcopénie confirmée (force et masse musculaires basses).'],
      ['Ajouter un critère étiologique',
        'Baisse des prises ≥ 50 % pendant plus d’une semaine ou toute baisse pendant plus de 2 semaines.',
        'Ou malabsorption, maldigestion ou agression liée à une maladie aiguë, chronique évolutive ou maligne évolutive.',
        'Un critère de chaque famille suffit. Rechercher aussi douleur buccale et dysphagie.'],
      ['Classer la sévérité',
        'Une fois le diagnostic posé, un seul critère de gravité suffit pour classer la forme sévère.',
        'Perte ≥ 10 % en 1 mois, ≥ 15 % en 6 mois ou ≥ 15 % du poids habituel avant la maladie.',
        'Ou IMC < 20 kg/m² ou albuminémie ≤ 30 g/L. Sans critère de gravité, la dénutrition est modérée.'],
      ['Choisir la voie nutritionnelle',
        'Si la déglutition est sûre, aider aux repas, fractionner et enrichir.',
        'Forme sévère et prises réduites mais > 50 % des apports habituels → compléments nutritionnels oraux (CNO) d’emblée.',
        'Forme sévère et prises < 50 % → discuter d’emblée la nutrition entérale selon le projet de soins.'],
      ['Adapter les objectifs',
        'À terme, viser 30 à 40 kcal/kg/j et 1,2 à 1,5 g de protéines/kg/j, à adapter aux comorbidités.',
        'CNO en plus des repas pour apporter 400 kcal et/ou 30 g de protéines supplémentaires par jour.',
        'Après jeûne prolongé, prévenir le syndrome de renutrition inappropriée.',
        'Reprendre progressivement, donner de la vitamine B1 et surveiller phosphatémie, kaliémie et magnésémie.'],
      ['Vérifier la réponse',
        'Suivre le poids, les quantités réellement consommées, la tolérance et la force musculaire.',
        'À domicile, peser chaque mois et à chaque consultation.',
        'En court séjour ou en réadaptation, peser à l’entrée, au moins chaque semaine et à la sortie.',
        'En EHPAD ou en soins de longue durée, peser à l’entrée, au moins chaque mois et à la sortie. Rapprocher les contrôles en cas de maladie aiguë ou de baisse des prises.']
    ],
    situation: 'À 76 ans, une femme passe de 90 à 81 kg en 1 mois. Son IMC actuel est de 31 kg/m² et son albuminémie de 34 g/L. Elle mange les deux tiers de ses portions depuis 3 semaines et avale sans difficulté.',
    consigne: 'Calculer la perte pondérale, conclure sur la gravité et proposer le premier contrôle.',
    correction: [
      'La perte atteint 9 / 90 × 100 = 10 % en 1 mois. Elle fournit le critère phénotypique malgré l’obésité.',
      'La baisse des prises dépasse 2 semaines. Ce critère étiologique suffit même si la réduction est inférieure à 50 %.',
      'Dénutrition sévère par le seul seuil de perte de poids, malgré une albuminémie supérieure à 30 g/L.',
      'Rechercher la cause, enrichir les repas et ajouter des CNO. À 1 semaine, contrôler poids, prises et tolérance pour adapter la prise en charge.'
    ],
    refs: [
      ['HAS · Diagnostic et surveillance dès 70 ans · 2021', 'https://www.has-sante.fr/upload/docs/application/pdf/2021-11/reco368_recommandations_denutrition_pa_cd_20211110_v1.pdf#page=14'],
      ['HAS · Critères de gravité · 2021', 'https://www.has-sante.fr/upload/docs/application/pdf/2021-11/reco368_fiche_outil_denutrition_pa_cd_20211110_v1.pdf#page=4'],
      ['HAS · Stratégie nutritionnelle · 2007', 'https://www.has-sante.fr/upload/docs/application/pdf/denutrition_personne_agee_2007_-_recommandations.pdf#page=10'],
      ['HAS · Renutrition en soins critiques · 2026', 'https://www.has-sante.fr/upload/docs/application/pdf/2026-10/dir3/1._rfe-nutrition_clinique_fiches_outils_perioperatoire_et_soins_critiques_mel.pdf#page=9']
    ]
  },
  15: {
    objectif: 'Devant des fuites récentes, comment distinguer un trouble du stockage d’une mauvaise vidange vésicale ?',
    lignes: [
      ['Documenter les fuites',
        'Tenir un calendrier mictionnel sur 3 jours avec horaires, volumes, boissons, fuites et circonstances, y compris la nuit.',
        'Chez la femme, une fuite synchrone de la toux à vessie remplie objective une composante d’effort.',
        'Quantifier le recours aux protections et le retentissement sur les activités.'],
      ['Rechercher les causes réversibles',
        'DIAPPERS aide à retenir les causes transitoires. Chercher confusion, infection, atrophie vaginale et dépression.',
        'Compléter par médicaments, excès de diurèse, mobilité réduite et fécalome.',
        'Repérer en particulier diurétiques, opioïdes et médicaments anticholinergiques.'],
      ['Cibler les examens',
        'Jet faible, poussée ou vidange incomplète → mesurer le résidu post-mictionnel par échographie.',
        'Si infection suspectée, demander un ECBU. Une hématurie doit faire rechercher notamment une tumeur.',
        'Réserver le bilan urodynamique à la seconde intention si le mécanisme doit être précisé.'],
      ['Reconnaître la rétention aiguë',
        'Impossibilité d’uriner et globe douloureux → drainage vésical urgent. Une échographie au lit aide en cas de doute.',
        'Après drainage, vérifier créatinine, ionogramme et ECBU.',
        'Surveiller la diurèse horaire pour dépister un syndrome de levée d’obstacle.'],
      ['Choisir le traitement initial',
        'Fuites d’effort → rééducation périnéo-sphinctérienne.',
        'Urgenturie → rééducation comportementale avec programmation des mictions, adaptée aux capacités cognitives.',
        'Avant un anticholinergique, peser les risques de rétention, de constipation et de confusion.',
        'Au contrôle, comparer le nombre de fuites et la gêne quotidienne.']
    ],
    situation: 'À 84 ans, un homme reçoit un opioïde après une fracture. Depuis ce matin, sa protection est humide mais il ne parvient plus à uriner. Une voussure sus-pubienne douloureuse est mate à la percussion.',
    consigne: 'Quel diagnostic retenir, quel geste prioriser et quelle complication surveiller ensuite ?',
    correction: [
      'Rétention aiguë d’urine avec fuites par regorgement. Les gouttes émises ne prouvent pas que la vessie se vide.',
      'Drainer la vessie en urgence par la voie adaptée au contexte, sans attendre la biologie.',
      'Mesurer la diurèse horaire pour détecter une polyurie de levée d’obstacle. Contrôler le bilan rénal et les électrolytes.',
      'Revoir l’opioïde et rechercher un fécalome ainsi qu’un obstacle prostatique.'
    ],
    refs: [
      ['Collège d’urologie · Incontinence · 2024', 'https://www.urofrance.org/wp-content/uploads/2024/04/125-Troubles-de-la-miction-et-incontinence-urinaire-de-ladulte-et-du-su.pdf'],
      ['Collège d’urologie · Rétention aiguë · 2024', 'https://www.urofrance.org/wp-content/uploads/2024/04/347-Retention-aigue-durine-%E2%80%94-LiSA.pdf#page=2'],
      ['Assurance Maladie · Rééducation · 2026', 'https://www.ameli.fr/assure/sante/themes/incontinence-urinaire/traitement'],
      ['HAS · Anticholinergiques urinaires · 2013', 'https://www.has-sante.fr/upload/docs/application/pdf/2013-10/synthese_anticholinergiques_pdf_131003_2013-10-09_10-22-14_543.pdf']
    ]
  }
})
