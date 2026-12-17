// Voie interne 2025, extrait reformulé. Les indices correspondent à l’ordre
// des options d’annales-authentiques.js. Le barème du jury n’est pas publié.
// Les corrigés de la voie externe sont attachés à chaque question dans annales-texte.js.
const ANNALES_CORRECTIONS = {
  qcm2025: [
    {
      correct: [0, 3],
      answer: [
        'Atrophie hippocampique, souvent bilatérale.',
        'Atrophie cortico-sous-corticale avec dilatation ventriculaire secondaire.'
      ],
      note: 'L’atteinte hippocampique est particulièrement évocatrice. Une atrophie diffuse peut s’y associer. Les lésions isolées de la substance blanche sont fréquentes avec l’âge et peu spécifiques.',
      ref: 'https://www.cen-neurologie.fr/second-cycle/i-connaissances/chapitre-22-item-108-confusion-demences-item-132-troubles-cognitifs-du-sujet-age-item-343-etat-confusionnel-et-trouble-de-conscience-chez-ladulte-et-chez-lenfant'
    },
    {
      correct: [1, 2, 3, 4],
      answer: [
        'Albuminémie pour interpréter la calcémie totale.',
        'Électrophorèse des protéines sériques pour rechercher un composant monoclonal.',
        'Parathormone pour orienter le diagnostic étiologique.',
        'Kaliémie dans le cadre de l’ionogramme sanguin.'
      ],
      note: 'L’albumine aide à interpréter la calcémie totale. La PTH et l’électrophorèse orientent la recherche de la cause. La kaliémie fait partie du bilan initial du retentissement. Ne pas attendre que le patient soit à jeun.',
      ref: 'https://manuel.cuen.fr/hypercalcemie-hypocalcemie/'
    },
    {
      correct: [0, 2, 3],
      answer: [
        'Idées suicidaires de plus en plus envahissantes.',
        'Mortalité par suicide élevée chez les hommes âgés.',
        'Risque accru en présence d’un scénario précis.'
      ],
      note: 'Poser la question directement n’augmente pas le risque de passage à l’acte. Un trouble neurocognitif ne dispense pas de rechercher des idées suicidaires.',
      ref: 'https://www.has-sante.fr/jcms/c_271964/fr/la-crise-suicidaire-reconnaitre-et-prendre-en-charge'
    },
    {
      correct: [1, 4],
      answer: [
        'Grille d’Amsler pour repérer les déformations visuelles évoquant une DMLA.',
        'Audiométrie vocale dans le bruit pour déceler une presbyacousie débutante.'
      ],
      note: 'La presbyacousie touche d’abord les aigus. La cataracte opacifie le cristallin et diminue l’acuité visuelle. Le glaucome atteint le nerf optique.',
      ref: 'https://www.ameli.fr/assure/sante/themes/perte-acuite-auditive/presbyacousie'
    },
    {
      correct: [0, 3],
      answer: [
        'Perte d’indépendance liée au déclin cognitif dans le trouble neurocognitif majeur.',
        'Moindre performance en double tâche au cours du vieillissement normal.'
      ],
      note: 'La recherche occasionnelle d’un nom propre peut être physiologique. Le déclin cognitif compromet l’indépendance dans le trouble majeur. La mémoire procédurale reste relativement préservée.',
      ref: 'https://www.has-sante.fr/upload/docs/application/pdf/2018-05/fiche_1_troubles_cognitifs_et_trouble_neurocognitifs.pdf'
    },
    {
      correct: [1, 2, 3, 4],
      answer: [
        'Droit à la sédation profonde et continue jusqu’au décès dans les conditions fixées par la loi.',
        'Lits identifiés de soins palliatifs possibles en gériatrie ou en SMR.',
        'Scopolamine pour limiter les sécrétions à l’origine des râles agoniques.',
        'En 2024, 52 % des décès en France ont eu lieu à l’hôpital ou en clinique.'
      ],
      note: 'Les soins palliatifs peuvent accompagner des traitements actifs. L’Insee a recensé en 2024 en France 52 % de décès en établissement de santé et 29 % à domicile, tous âges confondus.',
      ref: 'https://www.insee.fr/fr/statistiques/8655177'
    },
    {
      correct: [0, 3],
      answer: [
        'Exercice des droits conservé, sauf actes confiés au mandataire spécial.',
        'Possibilité de faire rescinder un acte pour lésion ou réduire un engagement excessif.'
      ],
      note: 'L’anticipation relève du mandat de protection future. En ville, la déclaration médicale au procureur requiert l’avis conforme d’un psychiatre. En établissement de santé, la déclaration du médecin qui constate le besoin de protection suffit.',
      ref: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2075'
    },
    {
      correct: [0, 1, 2, 3, 4],
      answer: [
        'Risque d’hyponatrémie par SIADH sous fluoxétine.',
        'Effets extrapyramidaux possibles sous tiapride.',
        'Hypertension artérielle possible sous rispéridone.',
        'Syndrome de sevrage après arrêt brutal de l’alprazolam.',
        'Risque de syndrome sérotoninergique avec le tramadol associé à la paroxétine.'
      ],
      note: 'Le résumé des caractéristiques de la rispéridone classe l’hypertension parmi les effets fréquents. Une hypotension orthostatique est également possible, surtout à l’instauration.',
      ref: 'https://base-donnees-publique.medicaments.gouv.fr/medicament/69505147/extrait'
    },
    {
      correct: [1],
      answer: ['Perte d’autonomie classée en GIR 1 à 4.'],
      note: 'Il faut aussi avoir au moins 60 ans et résider en France de façon stable et régulière. L’APA existe à domicile et en établissement. Les ressources modulent la participation financière.',
      ref: 'https://www.pour-les-personnes-agees.gouv.fr/preserver-son-autonomie/perte-d-autonomie-evaluation-et-droits/l-allocation-personnalisee-d-autonomie-apa'
    },
    {
      correct: [1, 2, 3, 4],
      answer: [
        'Exclure la voie sous-cutanée en cas de sepsis ou de choc septique.',
        'Contrôler le site à chaque perfusion et au moins une fois par jour.',
        'Utiliser la même posologie et la même dilution que par voie IV.',
        'Relayer par voie orale dès que possible si le traitement est adapté.'
      ],
      note: 'Selon la SPILF et la SFGG en 2026, cette voie hors AMM est réservée aux situations où les voies orale et IV sont inadaptées. Informer le patient et tracer son accord. Contrôler le site à chaque perfusion.',
      ref: 'https://www.infectiologie.com/UserFiles/File/spilf/atb/info-antibio/info-antibio-2026-02-atbsc.pdf'
    }
  ]
};
