// Les identifiants sont stables pour les favoris et la reprise.
// Durées des fichiers M4A, en secondes entières. Les notes ne sont pas des transcriptions.
const PODCASTS_DATA = [
  {
    "id": "pod-01",
    "title": "Quand les symptômes trompent",
    "duration": "15:21",
    "durationSec": 921,
    "category": "general",
    "categoryLabel": "Raisonnement",
    "chapter": "ch1",
    "chapterTitle": "Comprendre le vieillissement",
    "audioUrl": "audio/podcasts/02_pourquoi_le_corps_age_nous_trompe.m4a",
    "audioFilename": "Pourquoi_le_corps_âgé_nous_trompe.m4a",
    "tags": [
      "Sémiologie atypique",
      "Infection silencieuse",
      "Infarctus indolore",
      "Fièvre"
    ],
    "summary": "Depuis hier, un patient calme se désoriente. Que demander à son entourage ?",
    "keyPoints": [
      "Préciser l’état habituel et l’heure du changement.",
      "Rechercher une fluctuation de l’attention et de la vigilance.",
      "Devant une confusion aiguë, évaluer sans délai la gravité et les causes possibles."
    ],
    "sizeMB": "5.78",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Confusion aiguë, 2009",
    "sourceUrl": "https://www.has-sante.fr/jcms/c_819557/fr/"
  },
  {
    "id": "pod-02",
    "title": "Vieillissement et fragilité",
    "duration": "15:51",
    "durationSec": 951,
    "category": "general",
    "categoryLabel": "Raisonnement",
    "chapter": "ch1",
    "chapterTitle": "Comprendre le vieillissement",
    "audioUrl": "audio/podcasts/01_pourquoi_vieillir_n_est_pas_une_maladie.m4a",
    "audioFilename": "Pourquoi_vieillir_n_est_pas_une_maladie (1).m4a",
    "tags": [
      "Biologie",
      "Homéostasie",
      "Fried",
      "Sénescence",
      "Réserves organiques"
    ],
    "summary": "Deux personnes du même âge ont des capacités très différentes. Comment l’expliquer ?",
    "keyPoints": [
      "Comparer leur mobilité, leurs activités et leur état nutritionnel.",
      "Repérer une baisse récente des capacités et rechercher ses causes.",
      "La fragilité peut évoluer. Prévoir une réévaluation après les interventions."
    ],
    "sizeMB": "5.96",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Repérage de la fragilité, 2026",
    "sourceUrl": "https://www.has-sante.fr/upload/docs/application/pdf/2026-07/dir4/ac_2026_0039_reperage_fragilite_kine.pdf"
  },
  {
    "id": "pod-03",
    "title": "Éviter de conclure trop vite",
    "duration": "16:35",
    "durationSec": 995,
    "category": "general",
    "categoryLabel": "Raisonnement",
    "chapter": "ch2",
    "chapterTitle": "Raisonnement gériatrique",
    "audioUrl": "audio/podcasts/25_pieges_du_diagnostic_en_geriatrie.m4a",
    "audioFilename": "Les_pièges_du_diagnostic_en_gériatrie.m4a",
    "tags": [
      "Polypathologie",
      "Cascade",
      "Raisonnement",
      "Bouchon",
      "Diagnostic"
    ],
    "summary": "Plusieurs maladies, un symptôme nouveau. Par où commencer ?",
    "keyPoints": [
      "Dater le changement et préciser le problème prioritaire pour la personne.",
      "Relier le symptôme aux maladies connues et aux traitements réellement pris.",
      "Justifier chaque examen par la décision que son résultat pourrait changer."
    ],
    "sizeMB": "6.25",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Polypathologie, 2015",
    "sourceUrl": "https://www.has-sante.fr/jcms/c_2028194/fr/prendre-en-charge-une-personne-agee-polypathologique-en-soins-primaires"
  },
  {
    "id": "pod-04",
    "title": "Structurer une réponse aux EVC",
    "duration": "17:45",
    "durationSec": 1065,
    "category": "general",
    "categoryLabel": "Raisonnement",
    "chapter": "ch2",
    "chapterTitle": "Raisonnement gériatrique",
    "audioUrl": "audio/podcasts/26_maitriser_le_raisonnement_geriatrique_aux_evc.m4a",
    "audioFilename": "Maîtriser_le_raisonnement_gériatrique_aux_EVC.m4a",
    "tags": [
      "EVC Gériatrie",
      "Jury",
      "QROC",
      "Dossier clinique",
      "Stratégie"
    ],
    "summary": "Comment passer d’une liste de problèmes à un plan de soins ?",
    "keyPoints": [
      "En une phrase, nommer le problème principal et le fait qui le justifie.",
      "Relier les priorités médicales à l’autonomie et aux aides disponibles.",
      "Préciser qui réévalue la situation et sur quels éléments."
    ],
    "sizeMB": "6.67",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Polypathologie, 2015",
    "sourceUrl": "https://www.has-sante.fr/jcms/c_2028194/fr/prendre-en-charge-une-personne-agee-polypathologique-en-soins-primaires"
  },
  {
    "id": "pod-05",
    "title": "Préparer le retour dès l’admission",
    "duration": "23:12",
    "durationSec": 1392,
    "category": "general",
    "categoryLabel": "Raisonnement",
    "chapter": "ch2",
    "chapterTitle": "Raisonnement gériatrique",
    "audioUrl": "audio/podcasts/05_quand_l_hopital_aggrave_la_dependance.m4a",
    "audioFilename": "Quand_l_hôpital_aggrave_la_dépendance.m4a",
    "tags": [
      "Urgences",
      "Admission directe",
      "Court séjour",
      "Brancard"
    ],
    "summary": "Que faut-il connaître avant d’organiser le retour à domicile ?",
    "keyPoints": [
      "Décrire les activités réalisées seul avant l’hospitalisation.",
      "Repérer les nouvelles difficultés et les soutiens disponibles.",
      "Préciser les aides à organiser et transmettre les changements au médecin traitant."
    ],
    "sizeMB": "8.74",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Autonomie à l’hôpital, 2017",
    "sourceUrl": "https://www.has-sante.fr/jcms/c_2801190/fr/prevenir-la-dependance-iatrogene-liee-a-l-hospitalisation-chez-les-personnes-agees"
  },
  {
    "id": "pod-06",
    "title": "Présenter un dossier complexe",
    "duration": "19:20",
    "durationSec": 1160,
    "category": "general",
    "categoryLabel": "Raisonnement",
    "chapter": "ch2",
    "chapterTitle": "Raisonnement gériatrique",
    "audioUrl": "audio/podcasts/27_reussir_le_raisonnement_aux_evc_de_geriatrie.m4a",
    "audioFilename": "Réussir_le_raisonnement_aux_EVC_de_gériatrie.m4a",
    "tags": [
      "EVC",
      "Cas complexe",
      "Synthèse gériatrique",
      "Points clés",
      "Réussite"
    ],
    "summary": "En une minute, comment défendre ses priorités à l’oral ?",
    "keyPoints": [
      "Commencer par le changement récent et le risque immédiat.",
      "Pour chaque hypothèse, citer un indice du dossier et une vérification utile.",
      "Conclure par une action compatible avec les souhaits du patient et son suivi."
    ],
    "sizeMB": "7.27",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Polypathologie, 2015",
    "sourceUrl": "https://www.has-sante.fr/jcms/c_2028194/fr/prendre-en-charge-une-personne-agee-polypathologique-en-soins-primaires"
  },
  {
    "id": "pod-07",
    "title": "Mesurer l’autonomie au quotidien",
    "duration": "22:27",
    "durationSec": 1347,
    "category": "mobility",
    "categoryLabel": "Mobilité et autonomie",
    "chapter": "ch3",
    "chapterTitle": "Évaluation de l'autonomie",
    "audioUrl": "audio/podcasts/09_quinze_secondes_pour_evaluer_votre_autonomie.m4a",
    "audioFilename": "Quinze_secondes_pour_évaluer_votre_autonomie.m4a",
    "tags": [
      "ADL",
      "IADL",
      "Katz",
      "Lawton",
      "AGGIR",
      "APA"
    ],
    "summary": "Une patiente s’habille seule mais délègue ses comptes. Comment le décrire ?",
    "keyPoints": [
      "Activités de base (ADL de Katz) → toilette, habillage, repas, transferts.",
      "Activités instrumentales (IADL de Lawton) → courses, transports, médicaments, finances.",
      "Préciser ce qui a changé et l’aide réellement nécessaire pour chaque tâche."
    ],
    "sizeMB": "8.45",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Échelles d’autonomie, annexe 6",
    "sourceUrl": "https://www.has-sante.fr/jcms/c_767570/fr/ald-n-23-guide-medecin-sur-les-troubles-depressifs-recurrents-ou-persistants-de-l-adulte"
  },
  {
    "id": "pod-08",
    "title": "Qui consent sous tutelle ?",
    "duration": "13:10",
    "durationSec": 790,
    "category": "ethics",
    "categoryLabel": "Éthique et fin de vie",
    "chapter": "ch4",
    "chapterTitle": "Éthique et protection",
    "audioUrl": "audio/podcasts/24_maitre_de_son_corps_malgre_la_tutelle.m4a",
    "audioFilename": "Maître_de_son_corps_malgré_la_tutelle.m4a",
    "tags": [
      "Tutelle",
      "Curatelle",
      "Sauvegarde de justice",
      "Consentement aux soins"
    ],
    "summary": "Le tuteur accompagne le patient. À qui demander l’accord pour les soins ?",
    "keyPoints": [
      "S’adresser au patient et adapter l’information à ses capacités.",
      "S’il peut exprimer sa volonté, obtenir son consentement, avec assistance si besoin.",
      "Sinon, vérifier la portée exacte de la mesure de représentation relative à la personne."
    ],
    "sizeMB": "4.95",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "Code de la santé publique · L. 1111-4",
    "sourceUrl": "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000054137430"
  },
  {
    "id": "pod-09",
    "title": "Sécurité, liberté et contention",
    "duration": "19:48",
    "durationSec": 1188,
    "category": "ethics",
    "categoryLabel": "Éthique et fin de vie",
    "chapter": "ch4",
    "chapterTitle": "Éthique et protection",
    "audioUrl": "audio/podcasts/03_soigner_les_seniors_sans_les_briser.m4a",
    "audioFilename": "Soigner_les_seniors_sans_les_briser.m4a",
    "tags": [
      "Bientraitance",
      "Contention",
      "Éthique",
      "Liberté d aller et venir",
      "HAS"
    ],
    "summary": "Une équipe craint une chute. Que discuter avant toute restriction ?",
    "keyPoints": [
      "Identifier le danger précis et les circonstances qui le favorisent.",
      "Chercher des alternatives avec la personne et l’équipe, puis peser bénéfices et risques.",
      "Si une contention exceptionnelle est retenue, documenter prescription, surveillance et réévaluation."
    ],
    "sizeMB": "7.45",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "ANAES · Contention physique, 2000",
    "sourceUrl": "https://www.has-sante.fr/upload/docs/application/pdf/contention.pdf"
  },
  {
    "id": "pod-10",
    "title": "Mieux voir, mieux entendre",
    "duration": "15:19",
    "durationSec": 919,
    "category": "clinical",
    "categoryLabel": "Vie quotidienne",
    "chapter": "ch5",
    "chapterTitle": "Troubles sensoriels",
    "audioUrl": "audio/podcasts/23_vision_audition_et_autonomie_en_geriatrie.m4a",
    "audioFilename": "Vision_audition_et_autonomie_en_gériatrie.m4a",
    "tags": [
      "DMLA",
      "Glaucome",
      "Presbyacousie",
      "Chutes",
      "Isolement",
      "Audioprothèse"
    ],
    "summary": "La personne ne répond plus en groupe. Que vérifier avant d’interpréter son retrait ?",
    "keyPoints": [
      "Demander dans quelles situations elle voit ou entend moins bien.",
      "Contrôler la disponibilité et le fonctionnement des lunettes et appareils auditifs.",
      "Adapter l’environnement et orienter vers une évaluation si nécessaire."
    ],
    "sizeMB": "5.76",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Déficiences sensorielles",
    "sourceUrl": "https://www.has-sante.fr/jcms/c_2834910/fr/reperage-des-deficiences-sensorielles-et-accompagnement-des-personnes-qui-en-sont-atteintes-dans-les-etablissements-pour-personnes-agees-volet-residences-autonomie"
  },
  {
    "id": "pod-11",
    "title": "Fracture et fragilité osseuse",
    "duration": "17:29",
    "durationSec": 1049,
    "category": "mobility",
    "categoryLabel": "Mobilité et autonomie",
    "chapter": "ch6",
    "chapterTitle": "Ostéoporose et fractures",
    "audioUrl": "audio/podcasts/17_osteoporose_geriatrique_et_pieges_cliniques.m4a",
    "audioFilename": "L_ostéoporose_gériatrique_et_ses_pièges_cliniques.m4a",
    "tags": [
      "Ostéoporose",
      "T-Score",
      "Fracture fémur",
      "Bisphosphonates",
      "Vitamine D"
    ],
    "summary": "Après une fracture à faible traumatisme, comment raisonner sur le risque de récidive ?",
    "keyPoints": [
      "Préciser le mécanisme, le site et les fractures antérieures.",
      "Évaluer le risque global, avec la densité minérale osseuse selon la situation.",
      "Tenir compte du risque de chute et des contre-indications avant de choisir un traitement."
    ],
    "sizeMB": "6.57",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Ostéoporose, 2023",
    "sourceUrl": "https://www.has-sante.fr/jcms/c_2968249/fr/fiche-bum-les-medicaments-de-l-osteoporose-mise-a-jour-janvier-2023"
  },
  {
    "id": "pod-12",
    "title": "Arthrose et mobilité",
    "duration": "14:02",
    "durationSec": 842,
    "category": "mobility",
    "categoryLabel": "Mobilité et autonomie",
    "chapter": "ch7",
    "chapterTitle": "Arthrose",
    "audioUrl": "audio/podcasts/18_pieges_arthrose_geriatrique_aux_evc.m4a",
    "audioFilename": "Pièges_de_l_arthrose_gériatrique_aux_EVC.m4a",
    "tags": [
      "Arthrose",
      "Coxarthrose destructrice rapide",
      "Prothèse",
      "Antalgiques"
    ],
    "summary": "Une personne évite les escaliers à cause de son genou. Quel objectif lui proposer ?",
    "keyPoints": [
      "Mesurer la douleur et le retentissement sur une activité qu’elle veut retrouver.",
      "Choisir une activité physique adaptée à ses capacités et à sa tolérance.",
      "Suivre les progrès sur cette même activité et réajuster l’effort."
    ],
    "sizeMB": "5.27",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Activité physique et arthrose, 2023",
    "sourceUrl": "https://www.has-sante.fr/upload/docs/application/pdf/2023-11/has-110_doc_usager_activite_physique_fiche_arthrose.pdf"
  },
  {
    "id": "pod-13",
    "title": "Évaluer une douleur peu exprimée",
    "duration": "14:51",
    "durationSec": 891,
    "category": "pharmacology",
    "categoryLabel": "Médicaments et douleur",
    "chapter": "ch8",
    "chapterTitle": "Douleur",
    "audioUrl": "audio/podcasts/19_traquer_la_douleur_invisible_des_aines.m4a",
    "audioFilename": "Traquer_la_douleur_invisible_des_aînés.m4a",
    "tags": [
      "Douleur",
      "Algoplus",
      "Morphine",
      "Non communicant",
      "Constipation"
    ],
    "summary": "Un patient grimace pendant la toilette. Comment évaluer sa douleur ?",
    "keyPoints": [
      "Lui demander d’abord de décrire sa douleur avec des mots ou une échelle adaptée.",
      "Si cela reste impossible, observer le comportement au repos et pendant les soins.",
      "Tracer l’intervention et réévaluer avec le même outil."
    ],
    "sizeMB": "5.59",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "ANAES · Douleur et communication, 2000",
    "sourceUrl": "https://www.has-sante.fr/upload/docs/application/pdf/doulpersag.pdf"
  },
  {
    "id": "pod-14",
    "title": "Trouble neurocognitif léger ou majeur ?",
    "duration": "18:30",
    "durationSec": 1110,
    "category": "neuro",
    "categoryLabel": "Cognition et humeur",
    "chapter": "ch9",
    "chapterTitle": "Troubles neurocognitifs",
    "audioUrl": "audio/podcasts/13_mecanismes_troubles_neurocognitifs_majeurs.m4a",
    "audioFilename": "Les_mécanismes_des_troubles_neurocognitifs_majeurs.m4a",
    "tags": [
      "TNC",
      "Alzheimer",
      "Corps de Lewy",
      "Vasculaire",
      "MMSE",
      "IRM",
      "MCI"
    ],
    "summary": "La famille a repris les comptes. Quelle question permet de comprendre pourquoi ?",
    "keyPoints": [
      "Demander qui gérait les comptes auparavant et ce qui a changé.",
      "Une difficulté compensée peut laisser l’autonomie intacte dans un trouble neurocognitif léger.",
      "Un besoin d’aide lié au déclin cognitif oriente vers un trouble majeur. Un score seul ne suffit pas."
    ],
    "sizeMB": "6.96",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Troubles neurocognitifs, 2018",
    "sourceUrl": "https://www.has-sante.fr/upload/docs/application/pdf/2018-05/fiche_1_troubles_cognitifs_et_trouble_neurocognitifs.pdf"
  },
  {
    "id": "pod-15",
    "title": "Reconnaître une dépression",
    "duration": "17:33",
    "durationSec": 1053,
    "category": "neuro",
    "categoryLabel": "Cognition et humeur",
    "chapter": "ch10",
    "chapterTitle": "Dépression",
    "audioUrl": "audio/podcasts/14_depression_masquee_des_seniors.m4a",
    "audioFilename": "La_dépression_masquée_des_seniors.m4a",
    "tags": [
      "Dépression",
      "Mini-GDS",
      "RUD",
      "Suicide",
      "Sertraline",
      "ISRS"
    ],
    "summary": "Fatigue, retrait, perte d’intérêt. Que préciser pendant l’entretien ?",
    "keyPoints": [
      "Évaluer la durée des symptômes et leur effet sur le quotidien.",
      "Explorer directement les idées suicidaires, l’urgence et les appuis disponibles.",
      "Adapter la prise en charge au risque et prévoir sa réévaluation."
    ],
    "sizeMB": "6.60",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Dépression de l’adulte, 2017",
    "sourceUrl": "https://www.has-sante.fr/jcms/pprd_2974237/fr/depression-de-l-adulte-reperage-et-prise-en-charge-initiale"
  },
  {
    "id": "pod-16",
    "title": "Confusion aiguë, même sans agitation",
    "duration": "13:27",
    "durationSec": 807,
    "category": "neuro",
    "categoryLabel": "Cognition et humeur",
    "chapter": "ch11",
    "chapterTitle": "Syndrome confusionnel",
    "audioUrl": "audio/podcasts/12_urgence_vitale_syndrome_confusionnel.m4a",
    "audioFilename": "L_urgence_vitale_du_syndrome_confusionnel_gériatrique.m4a",
    "tags": [
      "Confusion",
      "CAM",
      "Globe",
      "Fécalome",
      "Infection",
      "Benzodiazépines"
    ],
    "summary": "Pourquoi un patient inhabituellement ralenti doit-il aussi alerter ?",
    "keyPoints": [
      "Chercher un début rapide, une fluctuation, une inattention ou un trouble de vigilance.",
      "Évaluer en urgence et rechercher plusieurs causes possibles, dont douleur et médicaments.",
      "Rassurer, rétablir les repères et traiter les causes identifiées."
    ],
    "sizeMB": "5.06",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Confusion aiguë, 2009",
    "sourceUrl": "https://www.has-sante.fr/jcms/c_819557/fr/"
  },
  {
    "id": "pod-17",
    "title": "Après une chute avec séjour au sol",
    "duration": "14:03",
    "durationSec": 843,
    "category": "mobility",
    "categoryLabel": "Mobilité et autonomie",
    "chapter": "ch12",
    "chapterTitle": "Chutes et marche",
    "audioUrl": "audio/podcasts/08_la_chute_n_est_jamais_banale.m4a",
    "audioFilename": "La_chute_n_est_jamais_banale.m4a",
    "tags": [
      "Chute",
      "Syndrome post-chute",
      "Rhabdomyolyse",
      "Séjour au sol",
      "Urgence"
    ],
    "summary": "Une personne est restée au sol toute la nuit. Quelles priorités annoncer ?",
    "keyPoints": [
      "Évaluer l’état général, les traumatismes et une éventuelle cause aiguë.",
      "Rechercher les conséquences du temps au sol, dont hypothermie, déshydratation et lésion musculaire.",
      "Évaluer la peur de rechuter et les capacités de déplacement avant le retour."
    ],
    "sizeMB": "5.28",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Chutes répétées, 2009",
    "sourceUrl": "https://www.has-sante.fr/jcms/c_793371/"
  },
  {
    "id": "pod-18",
    "title": "Marche et équilibre en consultation",
    "duration": "22:41",
    "durationSec": 1361,
    "category": "mobility",
    "categoryLabel": "Mobilité et autonomie",
    "chapter": "ch12",
    "chapterTitle": "Chutes et marche",
    "audioUrl": "audio/podcasts/07_quinze_secondes_pour_eviter_la_chute.m4a",
    "audioFilename": "Quinze_secondes_pour_éviter_la_chute.m4a",
    "tags": [
      "Chute",
      "TUG",
      "Station unipodale",
      "Facteurs intrinsèques",
      "Chaussage"
    ],
    "summary": "Que regarder quand le patient se lève, marche et fait demi-tour ?",
    "keyPoints": [
      "Observer le lever, la stabilité et les aides utilisées.",
      "Dans la fiche HAS de 2020, un Timed Up and Go de 20 secondes ou plus signale un risque de chute.",
      "Compléter l’évaluation par les circonstances des chutes et les facteurs modifiables."
    ],
    "sizeMB": "8.53",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Marche et équilibre, 2020",
    "sourceUrl": "https://www.has-sante.fr/upload/docs/application/pdf/2020-12/pied_de_la_personne_agee_-_fiche_outil_n12_medecin_premier_recours_evaluations_traitements_podologiques_risques_chutes.pdf"
  },
  {
    "id": "pod-19",
    "title": "Prévenir les effets de l’alitement",
    "duration": "23:36",
    "durationSec": 1416,
    "category": "mobility",
    "categoryLabel": "Mobilité et autonomie",
    "chapter": "ch13",
    "chapterTitle": "Alitement et escarres",
    "audioUrl": "audio/podcasts/10_l_alitement_est_une_urgence_geriatrique_absolue.m4a",
    "audioFilename": "L_alitement_est_une_urgence_gériatrique_absolue.m4a",
    "tags": [
      "Alitement",
      "Complications de décubitus",
      "Thrombose",
      "Rétropulsion"
    ],
    "summary": "Que planifier dès qu’une personne reste au lit à l’hôpital ?",
    "keyPoints": [
      "Vérifier la raison de l’alitement et réévaluer sa nécessité.",
      "Adapter les transferts et la reprise de la marche à l’état clinique.",
      "Repérer aussi confusion, baisse des apports et perte d’autonomie."
    ],
    "sizeMB": "8.87",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Autonomie à l’hôpital, 2017",
    "sourceUrl": "https://www.has-sante.fr/jcms/c_2801190/fr/prevenir-la-dependance-iatrogene-liee-a-l-hospitalisation-chez-les-personnes-agees"
  },
  {
    "id": "pod-20",
    "title": "Escarres, protéger les zones d’appui",
    "duration": "01:29",
    "durationSec": 89,
    "category": "mobility",
    "categoryLabel": "Mobilité et autonomie",
    "chapter": "ch13",
    "chapterTitle": "Alitement et escarres",
    "audioUrl": "audio/podcasts/11_mouvement_et_nutrition_contre_les_escarres.m4a",
    "audioFilename": "Mouvement_et_nutrition_contre_les_escarres.m4a",
    "tags": [
      "Escarres",
      "Stade 1-4",
      "Braden",
      "Matelas air",
      "Protéines"
    ],
    "summary": "Que faire devant une rougeur persistante au talon ?",
    "keyPoints": [
      "Supprimer l’appui sur la zone et examiner la peau.",
      "Adapter les changements de position et le support à la mobilité.",
      "Évaluer les apports et transmettre l’évolution observée."
    ],
    "sizeMB": "0.56",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "ANAES · Prévention des escarres, 2001",
    "sourceUrl": "https://www.has-sante.fr/jcms/c_266892/fr/escarres-recommandations-version-courte-pdf"
  },
  {
    "id": "pod-21",
    "title": "Quand le séjour réduit l’autonomie",
    "duration": "23:53",
    "durationSec": 1433,
    "category": "mobility",
    "categoryLabel": "Mobilité et autonomie",
    "chapter": "ch13",
    "chapterTitle": "Alitement et escarres",
    "audioUrl": "audio/podcasts/04_quand_l_hopital_rend_les_seniors_dependants.m4a",
    "audioFilename": "Quand_l_hôpital_rend_les_seniors_dépendants.m4a",
    "tags": [
      "Dépendance iatrogène",
      "Alitement",
      "Sonde urinaire",
      "Mobilisation précoce"
    ],
    "summary": "Une patiente marchait seule à l’arrivée. Comment analyser la perte d’autonomie ?",
    "keyPoints": [
      "Comparer les capacités avant et pendant l’hospitalisation.",
      "Examiner le rôle de l’immobilisation, de la confusion et des traitements.",
      "Préserver la participation aux gestes quotidiens et organiser les relais à la sortie."
    ],
    "sizeMB": "8.99",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Autonomie à l’hôpital, 2017",
    "sourceUrl": "https://www.has-sante.fr/jcms/c_2801190/fr/prevenir-la-dependance-iatrogene-liee-a-l-hospitalisation-chez-les-personnes-agees"
  },
  {
    "id": "pod-22",
    "title": "Dénutrition à partir de 70 ans",
    "duration": "22:58",
    "durationSec": 1378,
    "category": "nutrition",
    "categoryLabel": "Nutrition",
    "chapter": "ch14",
    "chapterTitle": "Nutrition",
    "audioUrl": "audio/podcasts/15_denutrition_et_sarcopenie_du_sujet_age.m4a",
    "audioFilename": "Dénutrition_et_sarcopénie_du_sujet_âgé.m4a",
    "tags": [
      "Dénutrition",
      "HAS 2021",
      "IMC 22",
      "Albumine",
      "CNO",
      "Sarcopénie"
    ],
    "summary": "Une personne de 82 ans a un indice de masse corporelle de 21. Que manque-t-il pour conclure ?",
    "keyPoints": [
      "Un indice inférieur à 22 kg/m² est un critère phénotypique.",
      "Rechercher un critère étiologique associé, par exemple une baisse des apports de moitié pendant plus d’une semaine.",
      "Après confirmation, un seul critère de sévérité suffit, par exemple une albuminémie ≤ 30 g/L ou un indice < 20 kg/m²."
    ],
    "sizeMB": "8.64",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Dénutrition après 70 ans, 2021",
    "sourceUrl": "https://www.has-sante.fr/jcms/p_3339904/fr/diagnostic-de-la-denutrition-de-l-enfant-et-de-l-adulte-fiche-outil-mise-a-jour-en-novembre-2021"
  },
  {
    "id": "pod-23",
    "title": "Comprendre des fuites urinaires",
    "duration": "21:11",
    "durationSec": 1271,
    "category": "clinical",
    "categoryLabel": "Vie quotidienne",
    "chapter": "ch15",
    "chapterTitle": "Incontinence urinaire",
    "audioUrl": "audio/podcasts/16_incontinence_geriatrique_au_dela_des_couches.m4a",
    "audioFilename": "L_incontinence_gériatrique_au-delà_des_couches.m4a",
    "tags": [
      "Incontinence",
      "DIAPPERS",
      "Globe",
      "Regorgement",
      "Sonde urinaire"
    ],
    "summary": "Effort, envie pressante ou autre situation. Comment distinguer les épisodes ?",
    "keyPoints": [
      "Préciser le début, les circonstances et le retentissement des fuites.",
      "Reprendre les antécédents et les traitements en cours.",
      "Un calendrier des mictions aide à préciser les horaires, les volumes et les circonstances."
    ],
    "sizeMB": "7.98",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "Assurance Maladie · Incontinence urinaire",
    "sourceUrl": "https://www.ameli.fr/assure/sante/themes/incontinence-urinaire/symptomes-diagnostic"
  },
  {
    "id": "pod-24",
    "title": "Insuffisance cardiaque et suivi",
    "duration": "16:09",
    "durationSec": 969,
    "category": "cardio",
    "categoryLabel": "Cardiologie",
    "chapter": "ch16",
    "chapterTitle": "Prescrire chez le patient âgé",
    "audioUrl": "audio/podcasts/06_insuffisance_cardiaque_cameleon_geriatrique.m4a",
    "audioFilename": "L_insuffisance_cardiaque_ce_caméléon_gériatrique.m4a",
    "tags": [
      "Insuffisance cardiaque",
      "Hanon",
      "HFpEF",
      "4 fantastiques",
      "Feux rouges"
    ],
    "summary": "Que comparer à l’état habituel lors du suivi d’une insuffisance cardiaque ?",
    "keyPoints": [
      "Rechercher un essoufflement nouveau, des œdèmes et une prise de poids rapide.",
      "Vérifier la tolérance du traitement, la pression artérielle et la fonction rénale.",
      "Prévoir les consignes d’alerte et coordonner le suivi avec le médecin traitant et le cardiologue."
    ],
    "sizeMB": "6.08",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Suivi de l’insuffisance cardiaque, 2014",
    "sourceUrl": "https://www.has-sante.fr/jcms/c_1242983/fr/guide-parcours-de-soins-de-l-insuffisance-cardiaque"
  },
  {
    "id": "pod-25",
    "title": "Réviser une ordonnance",
    "duration": "16:55",
    "durationSec": 1015,
    "category": "pharmacology",
    "categoryLabel": "Médicaments et douleur",
    "chapter": "ch16",
    "chapterTitle": "Prescrire chez le patient âgé",
    "audioUrl": "audio/podcasts/20_paradoxe_mortel_medicaments_seniors.m4a",
    "audioFilename": "Le_paradoxe_mortel_des_médicaments_pour_seniors.m4a",
    "tags": [
      "Iatrogénie",
      "STOPP-START",
      "Cascade iatrogénique",
      "Clairance",
      "Cockcroft"
    ],
    "summary": "Un symptôme apparaît après un changement de dose. Que vérifier avant d’ajouter un médicament ?",
    "keyPoints": [
      "Reconstituer les prises réelles, y compris l’automédication et les changements récents.",
      "Relier chaque médicament à son indication, au bénéfice attendu et aux risques.",
      "Convenir des adaptations avec la personne et prévoir la surveillance."
    ],
    "sizeMB": "6.37",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "HAS · Polypathologie, 2015",
    "sourceUrl": "https://www.has-sante.fr/jcms/c_2028194/fr/prendre-en-charge-une-personne-agee-polypathologique-en-soins-primaires"
  },
  {
    "id": "pod-26",
    "title": "Lire des directives anticipées",
    "duration": "15:24",
    "durationSec": 924,
    "category": "ethics",
    "categoryLabel": "Éthique et fin de vie",
    "chapter": "ch17",
    "chapterTitle": "Soins palliatifs",
    "audioUrl": "audio/podcasts/21_ethique_medicale_loi_claeys_leonetti.m4a",
    "audioFilename": "L_éthique_médicale_selon_la_loi_Claeys-Leonetti.m4a",
    "tags": [
      "Claeys-Leonetti",
      "Directives anticipées",
      "Personne de confiance",
      "Collégialité"
    ],
    "summary": "Le patient ne peut plus exprimer sa volonté. Comment prendre en compte ses directives ?",
    "keyPoints": [
      "Rechercher les directives et vérifier qu’il s’agit de la version la plus récente.",
      "Elles s’imposent, sauf urgence vitale pendant l’évaluation ou inadéquation manifeste à la situation médicale.",
      "Dans ce dernier cas, suivre la procédure collégiale, tracer la décision et informer la personne de confiance ou, à défaut, les proches."
    ],
    "sizeMB": "5.79",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "Code de la santé publique · L. 1111-11",
    "sourceUrl": "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000054137791"
  },
  {
    "id": "pod-27",
    "title": "Sédation profonde et continue",
    "duration": "01:29",
    "durationSec": 89,
    "category": "ethics",
    "categoryLabel": "Éthique et fin de vie",
    "chapter": "ch17",
    "chapterTitle": "Soins palliatifs",
    "audioUrl": "audio/podcasts/22_sedation_profonde_et_dignite_en_geriatrie.m4a",
    "audioFilename": "Sédation_profonde_et_dignité_en_gériatrie.m4a",
    "tags": [
      "Sédation profonde",
      "Midazolam",
      "Fin de vie",
      "Détresse",
      "RASS"
    ],
    "summary": "Quelles situations distinguer avant de discuter une sédation maintenue jusqu’au décès ?",
    "keyPoints": [
      "À la demande d’une personne gravement et incurablement malade avec pronostic vital engagé à court terme, examiner la souffrance réfractaire ou le risque de souffrance insupportable lié à l’arrêt d’un traitement qui engage ce pronostic.",
      "Si la personne ne peut s’exprimer, examiner le cas de l’arrêt d’un traitement de maintien en vie au titre du refus de l’obstination déraisonnable.",
      "Vérifier les conditions légales en procédure collégiale et tracer la décision. La sédation s’accompagne d’une analgésie."
    ],
    "sizeMB": "0.56",
    "reviewNote": "La piste audio n’a pas été réenregistrée. Les repères écrits peuvent différer de l’enregistrement.",
    "sourceTitle": "Code de la santé publique · L. 1110-5-2",
    "sourceUrl": "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000054137619"
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = PODCASTS_DATA;
}
