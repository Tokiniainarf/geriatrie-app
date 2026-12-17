/*
 * Annales réellement sourcées. Les recueils 2009-2024 sont conservés tels
 * qu'ils ont été rendus publics : aucune correction ni réécriture locale.
 * La séparation voie interne / voie externe n'existe qu'à partir de 2025.
 */
const ANNALES_AUTHENTIQUES = {
  archives: [
    {
      id: 'evcf-2009-2024',
      title: 'Connaissances fondamentales (EVCF)',
      period: '2009-2024',
      format: 'Ancien format national',
      pages: 34,
      file: 'assets/annales/evcf-geriatrie-2009-2024.pdf',
      sourceUrl: 'https://prepevc.fr/annales-evc-geriatrie-non-corrigees/',
      provenance: 'Recueil de sujets CNG reproduit par PrepEVC',
      note: 'Sujet non corrigé. Certaines sessions récentes n’ont pas été publiées directement par le CNG.'
    },
    {
      id: 'evcp-2009-2024',
      title: 'Connaissances pratiques (EVCP)',
      period: '2009-2024',
      format: 'Ancien format national',
      pages: 42,
      file: 'assets/annales/evcp-geriatrie-2009-2024.pdf',
      sourceUrl: 'https://prepevc.fr/annales-evc-geriatrie-non-corrigees/',
      provenance: 'Recueil de sujets CNG reproduit par PrepEVC',
      note: 'Sujet non corrigé. Le PDF original est intégré sans découpage ni réinterprétation.'
    }
  ],
  session2025: {
    internal: {
      title: '2025 · voie interne',
      format: 'QCM · épreuve unique de 2 h',
      completeness: 'Extrait des 10 premiers QCM',
      sourceUrl: 'https://prepevc.fr/annales-evc-geriatrie-2025-correction/',
      provenance: 'Questions reformulées à partir de l’extrait public de PrepEVC. Corrigés pédagogiques non officiels.',
      questions: [
        {
          q: 'Chez un homme de 86 ans atteint de la maladie d’Alzheimer, quelles anomalies morphologiques sont classiquement évocatrices à l’IRM cérébrale ?',
          options: [
            'Atrophie hippocampique',
            'Atrophie prédominante du mésencéphale',
            'Lésions isolées de la substance blanche',
            'Atrophie cortico-sous-corticale avec dilatation ventriculaire',
            'Hypersignal cortical en diffusion'
          ]
        },
        {
          q: 'Parmi ces examens sanguins, lesquels demander en première intention devant une hypercalcémie symptomatique chez un patient âgé ?',
          options: [
            'Glycémie à jeun',
            'Albuminémie',
            'Électrophorèse des protéines sériques',
            'Dosage de la parathormone',
            'Kaliémie'
          ]
        },
        {
          q: 'Quelles propositions concernant les idées suicidaires chez la personne âgée sont exactes ?',
          options: [
            'Les idées suicidaires peuvent devenir de plus en plus envahissantes au cours de la crise',
            'Interroger le patient sur ces idées augmente le risque de passage à l’acte',
            'La mortalité par suicide est particulièrement élevée chez les hommes âgés',
            'Un scénario suicidaire précis est un facteur de risque de passage à l’acte',
            'Un trouble neurocognitif majeur exclut toute idée suicidaire'
          ]
        },
        {
          q: 'Quelles propositions concernant le vieillissement des organes des sens sont exactes ?',
          options: [
            'Le glaucome correspond à une opacification de la cornée',
            'La grille d’Amsler aide à repérer les premiers symptômes d’une DMLA',
            'La cataracte ne diminue pas l’acuité visuelle',
            'La presbyacousie atteint d’abord les fréquences graves',
            'Une audiométrie vocale dans le bruit peut révéler une presbyacousie débutante malgré des tests normaux dans le silence'
          ]
        },
        {
          q: 'Quelles propositions concernant le vieillissement cognitif normal ou pathologique sont exactes ?',
          options: [
            'Le trouble neurocognitif majeur compromet l’indépendance dans la vie quotidienne',
            'Une difficulté isolée à retrouver des noms propres signe une maladie d’Alzheimer',
            'La maladie d’Alzheimer typique ne s’accompagne d’aucune plainte mnésique',
            'La réalisation simultanée de deux tâches devient souvent moins performante avec l’âge',
            'La mémoire procédurale s’altère fortement après 80 ans'
          ]
        },
        {
          q: 'Quelles propositions concernant les soins palliatifs en gériatrie sont exactes ?',
          options: [
            'Ils imposent l’arrêt de tout traitement actif',
            'La loi Claeys-Leonetti a instauré un droit à la sédation profonde et continue jusqu’au décès dans des situations précises',
            'Des lits identifiés de soins palliatifs peuvent exister en médecine gériatrique ou en soins médicaux et de réadaptation',
            'La scopolamine peut être utilisée contre les râles agoniques liés à un excès de sécrétions',
            'En France, malgré le souhait fréquent de mourir chez soi, une majorité des décès en 2024 a eu lieu en établissement de santé'
          ]
        },
        {
          q: 'Quelles propositions concernant la sauvegarde de justice sont exactes ?',
          options: [
            'La personne conserve l’exercice de ses droits civils, sauf pour les actes confiés à un mandataire spécial',
            'La sauvegarde permet d’organiser sa représentation à l’avance en cas d’incapacité future',
            'La mesure autorise systématiquement à choisir le lieu de vie à la place du majeur',
            'Certains actes préjudiciables au majeur peuvent être remis en cause',
            'En ville, la seule déclaration du médecin traitant généraliste suffit pour placer le patient sous sauvegarde médicale'
          ]
        },
        {
          q: 'Quelles propositions concernant les effets indésirables et les interactions des psychotropes chez le sujet âgé sont exactes ?',
          options: [
            'La fluoxétine peut favoriser une hyponatrémie par sécrétion inappropriée d’ADH',
            'Le tiapride peut entraîner un syndrome extrapyramidal',
            'Une hypertension artérielle est possible sous rispéridone',
            'L’arrêt brutal de l’alprazolam peut provoquer un syndrome de sevrage',
            'L’association de tramadol et de paroxétine expose à un syndrome sérotoninergique'
          ]
        },
        {
          q: 'Parmi ces conditions, lesquelles sont nécessaires pour bénéficier de l’allocation personnalisée d’autonomie (APA) ?',
          options: [
            'Être de nationalité française',
            'Être classé en GIR 1 à 4',
            'Être en affection de longue durée',
            'Avoir des ressources inférieures à 1 500 € par mois',
            'Vivre en dehors d’un EHPAD'
          ]
        },
        {
          q: 'La pose d’une voie intraveineuse est impossible. Quelles propositions concernant une éventuelle administration sous-cutanée de ceftriaxone sont exactes ?',
          options: [
            'La voie sous-cutanée a récemment obtenu une autorisation de mise sur le marché',
            'Elle est à exclure en cas de sepsis ou de choc septique',
            'Il faut surveiller le point de ponction au moins une fois par jour',
            'La posologie de ceftriaxone est la même que par voie intraveineuse pour une indication donnée',
            'Il faut privilégier un relais oral dès qu’il devient possible et adapté'
          ]
        }
      ]
    },
    external: {
      title: '2025 · voie externe',
      format: 'Deux écrits de deux heures, connaissances fondamentales et connaissances pratiques.',
      sourceUrl: 'https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000054245644'
    }
  }
};
