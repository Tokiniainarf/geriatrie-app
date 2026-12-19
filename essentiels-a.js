Object.assign(window.Essentiels ||= {}, {
  1: {
    objectif: 'Une personne autonome se lève difficilement. Comment distinguer une alerte de fragilité d’une sarcopénie confirmée ?',
    lignes: [
      ['Éviter deux pièges liés à l’âge',
        'La soif peut être tardive. Devant une fatigue récente, vérifier les apports et rechercher une déshydratation.',
        'Si la masse musculaire est faible, une créatininémie normale peut masquer une insuffisance rénale.'],
      ['Repérer avec ICOPE',
        'Explorer six fonctions à distance d’un épisode aigu.',
        'Tester cognition (trois mots et date), mobilité, vision et audition.',
        'Pour la nutrition et l’humeur, rechercher perte de poids, baisse d’appétit, tristesse ou perte d’intérêt.'],
      ['Orienter après le repérage',
        'Si une fonction décline, informer le médecin traitant et organiser une évaluation gériatrique standardisée.',
        'Si le repérage est négatif, le répéter dans 6 à 12 mois ou dès un changement clinique.'],
      ['Mesurer la force',
        'Préhension faible au dynamomètre si < 16 kg chez la femme ou < 27 kg chez l’homme.',
        'Autre signe de faiblesse selon EWGSOP2 → plus de 15 s pour cinq levers de chaise sans les bras.'],
      ['Qualifier la sarcopénie',
        'Probable si la force est basse. Vérifier si une douleur a gêné le test.',
        'Pour confirmer, documenter aussi une masse ou une qualité musculaire basse. La DXA ou l’impédancemétrie permettent d’estimer la masse musculaire.',
        'Sévère si les performances sont aussi altérées, par exemple une vitesse de marche ≤ 0,8 m/s.'],
      ['Organiser le suivi',
        'Chercher dénutrition, sédentarité, effets médicamenteux et isolement.',
        'Adapter les apports et proposer un renforcement musculaire progressif.',
        'Suivre le poids et répéter le même test fonctionnel.']
    ],
    situation: 'À 79 ans, une femme autonome met 18 s pour se lever cinq fois sans les bras. Sa préhension est de 14 kg. Sa masse musculaire est inconnue.',
    consigne: 'Les deux tests suffisent-ils pour confirmer une sarcopénie ?',
    correction: [
      'Non. Les deux tests mesurent la force. Ils indiquent une sarcopénie probable.',
      'Mesurer la masse musculaire pour confirmer, puis la vitesse de marche pour apprécier la gravité.',
      'Évaluer dès maintenant les apports et les causes de la faiblesse.'
    ],
    refs: [
      ['HAS · Repérage de la fragilité · 2026', 'https://www.has-sante.fr/upload/docs/application/pdf/2026-07/dir4/ac_2026_0039_reperage_fragilite_kine.pdf'],
      ['HAS · Sarcopénie, seuils EWGSOP2 · 2021', 'https://www.has-sante.fr/upload/docs/application/pdf/2021-11/argumentaire_denutrition_pa_10_nov_2021_v2.pdf#page=53'],
      ['HAS · Fragilité en ambulatoire · 2013', 'https://www.has-sante.fr/jcms/c_1718248/fr/comment-prendre-en-charge-les-personnes-agees-fragiles-en-ambulatoire'],
      ['Ameli · Déshydratation · 2025', 'https://www.ameli.fr/assure/sante/urgence/pathologies/deshydratation'],
      ['CUEN · Créatininémie · 2026', 'https://manuel.cuen.fr/wp-content/uploads/2025/10/CUEN-12e-ed-Chap13-elevation-de-la-creatininemie.pdf']
    ]
  },
  2: {
    objectif: 'Devant une confusion et une baisse de diurèse, comment identifier une décompensation rénale et ses déclencheurs ?',
    lignes: [
      ['Reconnaître une présentation atypique',
        'Une pneumonie peut se révéler par une confusion sans fièvre.',
        'Penser à la sémiologie d’emprunt si une infection se manifeste par une décompensation cardiaque.',
        'Contrôler vigilance, pression artérielle, pouls, température, fréquence respiratoire, SpO₂ et glycémie capillaire.'],
      ['Dater la décompensation',
        'Demander les derniers résultats de créatinine, le poids habituel et les volumes urinaires.',
        'Préciser apports, diarrhée, vomissements et prises réelles, y compris les AINS en automédication.'],
      ['Identifier une insuffisance rénale aiguë',
        'Un seul critère KDIGO suffit.',
        'Hausse de créatininémie ≥ 26,5 µmol/L en 48 h ou créatininémie ≥ 1,5 fois la valeur de base en 7 jours.',
        'Ou diurèse < 0,5 mL/kg/h pendant au moins 6 h.'],
      ['Chercher une menace immédiate',
        'Rechercher hyperkaliémie, acidose et œdème aigu pulmonaire.',
        'Demander ionogramme avec bicarbonates, urée, créatinine, ECG et bilan urinaire.',
        'Chercher un globe et demander une échographie réno-vésicale même si une déshydratation paraît probable.'],
      ['Corriger puis surveiller',
        'Arrêter les AINS. Si déshydratation, suspendre transitoirement l’IEC ou le sartan.',
        'Corriger une hypovolémie en surveillant la tolérance respiratoire.',
        'Suivre pression, diurèse, poids, kaliémie et créatininémie. Revoir les traitements à la récupération.']
    ],
    situation: 'Un homme de 86 ans, insuffisant rénal chronique sous ramipril, devient confus après deux jours de diarrhée. Il a pris de l’ibuprofène. Sa créatininémie passe de 130 à 170 µmol/L en 48 h.',
    consigne: 'Que conclure malgré une hausse inférieure à 50 % ? Appliquer le modèle de Bouchon.',
    correction: [
      'La hausse de 40 µmol/L en 48 h suffit à diagnostiquer une insuffisance rénale aiguë sur maladie rénale chronique.',
      'Le vieillissement réduit les réserves rénales. La maladie chronique les réduit encore. La diarrhée et l’ibuprofène sous ramipril sont les déclencheurs probables.',
      'Évaluer en urgence la confusion, la volémie et la kaliémie. Écarter un obstacle avant de retenir un mécanisme purement fonctionnel.'
    ],
    refs: [
      ['HAS · Confusion aiguë · 2009', 'https://www.has-sante.fr/jcms/c_819557/confusion-aigue-chez-la-personne-agee-prise-en-charge-initiale-de-l-agitation'],
      ['CEP · Pneumonie du sujet âgé · 2023', 'https://cep.splf.fr/wp-content/uploads/2023/07/ITEM_154_INFECTIONS_RESPIRATOIRES_2023.pdf#page=2'],
      ['KDIGO · Critères rénaux · 2012', 'https://kdigo.org/wp-content/uploads/2019/01/KDIGO-2012-AKI-Guideline-English.pdf#page=11'],
      ['CUEN · Insuffisance rénale aiguë · 2026', 'https://manuel.cuen.fr/wp-content/uploads/2025/10/CUEN-12e-ed-Chap14-insuffisance-renale-aigue-anurie.pdf']
    ]
  },
  3: {
    objectif: 'Comment chiffrer une perte d’indépendance pendant le séjour et organiser les aides au retour ?',
    lignes: [
      ['Comparer trois dates',
        'Reconstituer avec le patient et l’aidant les activités réalisées 15 jours avant l’admission.',
        'Comparer ce niveau aux scores d’entrée et de sortie pour dater le déclin.'],
      ['Coter les ADL sur 6',
        'Version HAS à trois niveaux → 1 si autonome, 0,5 si aide partielle et 0 si dépendant.',
        'Canne sans aide humaine → 1 aux transferts. Aide limitée au lavage du dos → 0,5 à la toilette.'],
      ['Dépister six causes iatrogènes',
        'Immobilisation et chutes. Aider au lever et à la marche dès que possible.',
        'Confusion et dénutrition. Vérifier les repères et les quantités ingérées.',
        'Incontinence nouvelle et effets médicamenteux. Faciliter l’accès aux toilettes et revoir les prescriptions.'],
      ['Organiser le retour',
        'Préciser qui aide au lever, à la toilette, aux repas et aux prises de médicaments dès le premier jour.',
        'Si l’aidant s’épuise, discuter accueil de jour ou hébergement temporaire.',
        'Transmettre au médecin traitant les capacités perdues et les objectifs de récupération.'],
      ['Demander l’APA à domicile',
        'L’équipe du département évalue la perte d’autonomie avec la grille AGGIR.',
        'Allocation personnalisée d’autonomie dès 60 ans en GIR 1 à 4, sous condition de résidence stable et régulière en France.',
        'Les ressources modulent la participation financière. En GIR 5 ou 6, solliciter la caisse de retraite.']
    ],
    situation: 'Une patiente de 83 ans avait des ADL à 6/6 à l’entrée. À la sortie, elle a besoin d’aide uniquement pour laver son dos et boutonner sa chemise.',
    consigne: 'Calculer ses ADL selon la version HAS. Peut-on déduire son GIR ?',
    correction: [
      'Quatre actes à 1 point et deux à 0,5 donnent 5/6. La perte est de 1 point.',
      'Chercher la cause du déclin et prévoir une aide ciblée à la toilette et à l’habillage.',
      'Le score ADL ne donne pas le GIR. Une évaluation AGGIR distincte est nécessaire.'
    ],
    refs: [
      ['HAS et CNPG · Dépendance et ADL · 2017', 'https://www.has-sante.fr/upload/docs/application/pdf/2017-10/prevenir_la_dependance_iatrogene_liee_a_lhospitalisation_chez_les_personnes_agees_-_fiche_points_cles.pdf#page=20'],
      ['Service Public · APA · 2026', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F10009'],
      ['Service Public · AGGIR · 2026', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1229']
    ]
  },
  4: {
    objectif: 'Un majeur protégé refuse un soin. Qui décide et que faut-il inscrire au dossier ?',
    lignes: [
      ['Lire le jugement',
        'Sous sauvegarde de justice, le majeur agit seul sauf pour les actes confiés au mandataire spécial.',
        'Curatelle → assistance pour les actes importants. Tutelle → représentation dans les actes civils.',
        'Vérifier si la mesure couvre les biens, la personne ou les deux.'],
      ['Vérifier qui consent',
        'Si le majeur peut exprimer sa volonté, recueillir son consentement, avec assistance si besoin.',
        'Sinon, le représentant habilité pour la personne autorise le soin en tenant compte de l’avis du patient.',
        'En cas de désaccord entre eux, hors urgence, le juge désigne celui qui décide.',
        'Si le refus du représentant expose le patient à des conséquences graves, le médecin donne les soins indispensables.'],
      ['Respecter un refus éclairé',
        'Expliquer les conséquences et leur gravité. Poursuivre le suivi.',
        'Si le refus met la vie en danger, demander au patient de le réitérer dans un délai raisonnable.',
        'Un autre avis médical est possible. Consigner toute la démarche au dossier.'],
      ['Recueillir la volonté du patient',
        'S’il ne peut s’exprimer, consulter la personne de confiance, la famille ou à défaut un proche, sauf urgence ou impossibilité.',
        'La désignation de la personne de confiance se fait par écrit cosigné. Son témoignage prime sur les autres.'],
      ['Appliquer les directives de fin de vie',
        'Si le patient ne peut s’exprimer, les directives les plus récentes s’imposent, quel que soit leur support.',
        'En urgence vitale, leur application peut attendre le temps nécessaire à l’évaluation complète.',
        'Directives manifestement inappropriées ou non conformes à la situation → procédure collégiale avant de les écarter.',
        'Tracer la décision et informer la personne de confiance ou, à défaut, la famille ou les proches.']
    ],
    situation: 'Une patiente de 82 ans sous curatelle comprend les bénéfices et les risques d’une endoscopie non urgente et la refuse. Son fils, curateur et personne de confiance, demande de la réaliser.',
    consigne: 'Le fils peut-il autoriser l’endoscopie à sa place ?',
    correction: [
      'Non. La patiente exprime un choix éclairé. Aucun de ces deux rôles ne permet de passer outre son refus.',
      'Respecter sa décision, discuter les alternatives et maintenir le suivi.',
      'Documenter l’information donnée, la compréhension, le refus et la suite convenue.'
    ],
    refs: [
      ['CSP · L. 1111-4, consentement · 2026', 'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000054137430'],
      ['CSP · L. 1111-6, personne de confiance · 2026', 'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000054137811'],
      ['CSP · L. 1111-11, directives anticipées · 2026', 'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000054137791'],
      ['Service Public · Mesures de protection · 2026', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F10424?lang=fr']
    ]
  },
  5: {
    objectif: 'Quel délai d’orientation et quel examen choisir devant une gêne visuelle ou auditive nouvelle ?',
    lignes: [
      ['Trier une perte de vision',
        'Tester chaque œil séparément. Dater le début et préciser quelle partie du champ visuel manque.',
        'Voile noir d’un œil avec perte de champ visuel → suspecter un décollement de rétine et adresser en urgence le jour même.'],
      ['Reconnaître une atteinte maculaire',
        'Après 50 ans, des lignes devenues ondulées (métamorphopsies) font suspecter une DMLA même si l’acuité reste bonne.',
        'Tester la vision de près avec une grille d’Amsler, œil par œil.',
        'Obtenir en moins d’une semaine un bilan ophtalmologique avec fond d’œil bilatéral et OCT maculaire.'],
      ['Distinguer trois atteintes chroniques',
        'Cataracte → baisse progressive et indolore par opacification du cristallin.',
        'Glaucome chronique → perte progressive du champ visuel périphérique.',
        'Diabète → dépister une rétinopathie au fond d’œil même en l’absence de plainte.'],
      ['Évoquer une presbyacousie',
        'Perte de perception progressive, bilatérale et symétrique, d’abord sur les fréquences aiguës.',
        'Faire une otoscopie à la recherche d’un bouchon ou d’une atteinte tympanique.',
        'Demander une audiométrie tonale pour les seuils et vocale pour la compréhension avant appareillage.'],
      ['Orienter une surdité soudaine',
        'Une baisse brutale unilatérale avec otoscopie normale fait craindre une surdité de perception.',
        'Avis ORL et audiométrie en urgence. Si l’ORL est indisponible, adresser aux urgences hospitalières.']
    ],
    situation: 'À 76 ans, un patient suivi pour cataracte décrit depuis hier des lignes ondulées quand il lit de l’œil droit. Il lit encore les petits caractères.',
    consigne: 'Comment nommer le symptôme et quel examen organiser ?',
    correction: [
      'Ce sont des métamorphopsies récentes. Rechercher une DMLA exsudative même si la lecture reste possible.',
      'Contacter dès maintenant l’ophtalmologiste pour un fond d’œil des deux yeux et une OCT en moins d’une semaine.',
      'Si une forme exsudative rétrofovéolaire est confirmée, le spécialiste débute rapidement les injections intravitréennes d’anti-VEGF.'
    ],
    refs: [
      ['HAS · Diagnostic de la DMLA · 2022', 'https://www.has-sante.fr/upload/docs/application/pdf/2022-11/app_364_guide_dmla_cd_2022_10_20_v0.pdf#page=10'],
      ['Ameli · Décollement de rétine · 2025', 'https://www.ameli.fr/assure/sante/urgence/pathologies/decollement-retine'],
      ['Ameli · Diabète et vision · 2024', 'https://www.ameli.fr/node/3868'],
      ['Ameli · Presbyacousie · 2025', 'https://www.ameli.fr/assure/sante/themes/perte-acuite-auditive/presbyacousie'],
      ['Ameli · Surdité soudaine · 2026', 'https://www.ameli.fr/assure/sante/urgence/pathologies/surdite-soudaine-que-faire']
    ]
  },
  6: {
    objectif: 'Après une fracture de fragilité chez une femme ménopausée, quels examens et quels seuils guident le traitement ?',
    lignes: [
      ['Identifier une fracture sévère',
        'Vertèbre, bassin, fémur proximal ou distal, humérus proximal, tibia proximal ou au moins trois côtes simultanément.',
        'Un poignet fracturé après une chute de sa hauteur justifie aussi un bilan, même hors de cette liste.'],
      ['Rechercher une fracture vertébrale',
        'Mesurer la taille et la comparer à celle déclarée à l’âge adulte.',
        'Demander des radiographies dorsolombaires si perte ≥ 4 cm ou rachialgies dans ce contexte.'],
      ['Écarter une autre cause',
        'NFS, CRP, électrophorèse des protéines sériques. Un pic monoclonal impose de rechercher un myélome.',
        'Calcémie, phosphatémie, créatininémie avec estimation de la fonction rénale.',
        '25-OH-vitamine D, PTH, ASAT, ALAT et phosphatases alcalines.'],
      ['Interpréter la DXA',
        'Mesurer la densité minérale osseuse au rachis lombaire et à la hanche.',
        'Un T-score ≤ −2,5 définit l’ostéoporose densitométrique. Une fracture de fragilité reste possible au-dessus de ce seuil.'],
      ['Décider après la ménopause',
        'Selon le COFER, traiter dès un T-score ≤ −1 après fracture sévère de fragilité.',
        'Après fracture non sévère, traiter si T-score ≤ −2. Sans fracture, traiter si T-score ≤ −3.',
        'En situation intermédiaire, discuter l’avis spécialisé et le risque de fracture à 10 ans estimé par FRAX.'],
      ['Sécuriser le traitement',
        'Corriger les carences en calcium et vitamine D et prévenir les chutes.',
        'Avant un bisphosphonate, vérifier la fonction rénale et l’état bucco-dentaire.',
        'Le dénosumab vient en deuxième intention après bisphosphonate.',
        'À son arrêt, prévoir un relais par bisphosphonate pour prévenir les fractures vertébrales de rebond.']
    ],
    situation: 'À 82 ans, une femme se fracture l’humérus proximal en tombant de sa hauteur. Son T-score le plus bas est de −1,8. Le bilan ne retrouve pas d’autre cause.',
    consigne: 'Faut-il attendre un T-score à −2,5 pour proposer un traitement spécifique ?',
    correction: [
      'Non. La fracture de l’humérus proximal est une fracture sévère de fragilité.',
      'Le T-score de −1,8 est inférieur à −1. Les recommandations du COFER indiquent un traitement dans cette situation.',
      'Discuter un bisphosphonate après les vérifications préalables et organiser la prévention des nouvelles chutes.'
    ],
    refs: [
      ['COFER · Ostéopathies fragilisantes · 2024', 'https://www.lecofer.org/item-cours-1-7-0.php'],
      ['HAS · Médicaments de l’ostéoporose · 2023', 'https://www.has-sante.fr/upload/docs/application/pdf/2019-05/bum_osteoporose_maj_avril2019.pdf']
    ]
  },
  7: {
    objectif: 'Quand une gonalgie impose-t-elle une ponction urgente plutôt que des radiographies programmées ?',
    lignes: [
      ['Examiner aussi la hanche',
        'Une coxarthrose peut donner une douleur de l’aine, de la cuisse ou du genou seul.',
        'Rechercher une limitation douloureuse de la rotation interne et de l’extension de hanche.'],
      ['Explorer une gonalgie mécanique',
        'Premier épisode non traumatique sans suspicion infectieuse → radiographies du genou.',
        'Demander face en charge, profil, schuss et défilé fémoro-patellaire.',
        'Chercher pincement localisé, ostéophytes, condensation et géodes sous-chondrales.',
        'Pas d’IRM en première intention. Pas de nouvelle imagerie pour une récidive identique d’arthrose connue.'],
      ['Traiter la gonarthrose',
        'Discuter un AINS local. Avant tout AINS oral, examiner les risques rénal, digestif et cardiovasculaire.',
        'Suivre la douleur à la marche et le périmètre de marche.',
        'Discuter une prothèse si le handicap reste important malgré un traitement médical bien conduit.'],
      ['Ponctionner un genou chaud',
        'Sur genou natif avec épanchement aigu inexpliqué, suspecter une arthrite septique et adresser en urgence.',
        'Faire des hémocultures et une ponction articulaire avant antibiothérapie si l’état le permet.',
        'Demander numération et formule, examen direct, culture et recherche de microcristaux.'],
      ['Interpréter le liquide',
        'Un liquide mécanique contient habituellement moins de 2 000 leucocytes/mm³.',
        'Urate monosodique → goutte. Pyrophosphate de calcium → arthrite à cristaux de PPC.',
        'Des cristaux n’excluent pas une infection associée. Une uricémie normale en crise n’écarte pas la goutte.'],
      ['Décider de l’antibiothérapie',
        'En cas de sepsis ou de choc septique, ne pas retarder l’antibiothérapie pour attendre la ponction.',
        'Pus et signes d’infection → commencer après prélèvements sans attendre les résultats des cultures.']
    ],
    situation: 'Un patient de 81 ans a un genou natif chaud et gonflé avec fièvre et frissons. La ponction ramène du pus avec des cristaux de pyrophosphate de calcium. L’examen direct est négatif.',
    consigne: 'Peut-on retenir une arthrite microcristalline isolée et attendre la culture ?',
    correction: [
      'Non. Les cristaux et l’examen direct négatif n’écartent pas une arthrite septique concomitante.',
      'Évaluer immédiatement la gravité, mettre le liquide en culture et prélever les hémocultures.',
      'Devant le pus et les signes infectieux, débuter une antibiothérapie probabiliste urgente et demander un avis médico-chirurgical.'
    ],
    refs: [
      ['HAS · Imagerie du genou · 2022', 'https://www.has-sante.fr/upload/docs/application/pdf/2022-06/app_445_fiche_imagerie_gonalgie_non_trauma_mel_2022-06-24_12-03-4_460.pdf'],
      ['COFER · Arthrose · 2024', 'https://www.lecofer.org/item-cours-1-8-0.php'],
      ['COFER · Liquide articulaire · 2024', 'https://www.lecofer.org/item-cours-1-21-0.php'],
      ['COFER · Microcristaux · 2024', 'https://www.lecofer.org/item-cours-1-19-0.php'],
      ['SPILF · Arthrite bactérienne · 2026', 'https://recospilf.infectiologie.com/pathologie/osteo-articulaires/arthrite/']
    ]
  },
  8: {
    objectif: 'Comment coter une douleur si la parole manque et quels signes doivent alerter sous opioïde ?',
    lignes: [
      ['Coter une douleur aiguë',
        'Si l’autoévaluation est impossible, observer avec ALGOPLUS le visage, le regard, les plaintes, le corps et le comportement.',
        'Compter 1 point par domaine présent, même si plusieurs signes s’y associent.',
        'Dès 2/5, prendre en charge la douleur puis vérifier que le score repasse sous 2.'],
      ['Repérer une douleur persistante',
        'DOLOPLUS comporte 10 items somatiques, psychomoteurs et psychosociaux cotés de 0 à 3.',
        'Un total ≥ 5/30 justifie une prise en charge. Recueillir les changements observés par l’équipe et les proches.'],
      ['Chercher une composante neuropathique',
        'Si l’entretien est possible, rechercher brûlures, décharges électriques, fourmillements et engourdissement.',
        'Tester le tact, la piqûre et la douleur au frottement dans la zone douloureuse.',
        'Un DN4 ≥ 4/10 évoque une composante neuropathique. Il ne mesure pas l’intensité.'],
      ['Débuter un opioïde si indiqué',
        'En ambulatoire, pour une douleur aiguë chez un patient sans opioïde, choisir la libération immédiate.',
        'Prescrire la plus faible dose efficace, pour la durée la plus courte possible.',
        'Rechercher une prise de benzodiazépine et vérifier la quantité totale de paracétamol dans les associations.',
        'Prévenir la constipation par un laxatif en cas de traitement morphinique régulier.'],
      ['Surveiller dès les premières prises',
        'Réévaluer soulagement, vigilance, fréquence respiratoire, mictions et transit.',
        'Moins de 10 respirations/min → suspecter un surdosage, suspendre la prise et évaluer immédiatement.',
        'Dépression respiratoire et vigilance altérée → alerter les secours, soutenir la ventilation et donner la naloxone.',
        'Poursuivre la surveillance. La dépression respiratoire peut récidiver après la naloxone.']
    ],
    situation: 'Pendant un pansement, un patient non communicant fronce les sourcils, serre les mâchoires et gémit. Le regard, la posture et le comportement général restent habituels.',
    consigne: 'Quel score ALGOPLUS retenir et que modifier pour le prochain soin ?',
    correction: [
      'Le froncement des sourcils et la crispation des mâchoires comptent ensemble pour 1 point au visage. Le gémissement ajoute 1 point.',
      'Le score est de 2/5. Soulager dès maintenant et rechercher ce qui rend le soin douloureux.',
      'Anticiper l’antalgie avant le prochain pansement et répéter ALGOPLUS au cours du soin.'
    ],
    refs: [
      ['Collectif Doloplus · Grille ALGOPLUS · 2017', 'https://www.doloplus.fr/pdf/algoplus-fr.pdf'],
      ['HAS · Échelles de douleur · 2025', 'https://www.has-sante.fr/upload/docs/application/pdf/2025-01/iqss_2025_liste_echelles_douleur_2025.pdf#page=5'],
      ['HAS · DN4 · 2023', 'https://www.has-sante.fr/upload/docs/application/pdf/2023-02/questionnaire_dn4.pdf'],
      ['HAS · Bon usage des opioïdes · 2022', 'https://www.has-sante.fr/upload/docs/application/pdf/2022-03/reco_opioides.pdf#page=15'],
      ['COFER · Antalgiques · 2024', 'https://www.lecofer.org/item-cours-1-10-0.php']
    ]
  }
})
