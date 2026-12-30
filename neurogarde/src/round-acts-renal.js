import {R} from './round.js';
// Chez André, les contrôles du drainage se poursuivent sans confondre
// le volume de la rétention et le volume des heures suivantes.
const retention={
  2:R('lit/ide','Au lit d’André','La vessie contient environ 780 mL. Il souffre et essaie de se lever. Il a une maladie de Parkinson. Un collègue propose de le calmer.',
   'Quelle priorité donner à l’équipe ?',
   'Rester auprès de lui et traiter la rétention douloureuse en urgence|Administrer de l’halopéridol pour faciliter le soin|Le faire dormir et réévaluer la vessie au réveil',
   'p','Ça fait mal tout en bas du ventre… D’accord, restez près de moi et expliquez-moi.',
   'Sécuriser et rassurer André. Expliquer les soins, rechercher son accord et organiser sans délai le drainage de la rétention aiguë. Écarter l’halopéridol, contre-indiqué dans la maladie de Parkinson.',
   'La douleur et la distension vésicale peuvent entretenir une confusion aiguë. Un traitement sédatif ne lève pas l’obstacle.',
   'Ce neuroleptique présente un risque moteur majeur chez André.','La distension douloureuse persisterait pendant le sommeil.',
   {mood:'sad'}),
  3:R('lit/obs','Préparation du drainage','André accepte le soin. L’équipe s’apprête à choisir la voie de drainage.',
   'Quelle vérification change le choix de la voie urétrale ?',
   'Rechercher notamment traumatisme pelvien, urétrorragie et antécédents urétraux|Attendre une culture d’urines avec antibiogramme|Mesurer le débit d’une miction spontanée',
   'doc/Choix de la voie','Pas de traumatisme pelvien, d’urétrorragie ni de sténose urétrale connue. Le clinicien ne retrouve pas de contre-indication au sondage urétral.',
   'Rechercher une contre-indication au sondage urétral, en particulier une lésion urétrale possible après traumatisme du bassin. En cas de doute, éviter tout sondage à l’aveugle et demander immédiatement un avis urologique pour le drainage.',
   'Un saignement au méat ou un traumatisme évocateur modifie la voie d’abord. Rechercher aussi des antécédents de difficultés de sondage.',
   'Attendre la culture prolongerait la distension douloureuse.','André n’arrive précisément plus à uriner.',
   {mood:'sad',values:['Aucun choc pelvien','Pas d’urétrorragie','Pas de sténose connue']}),
  4:R('lit/obs','Rétention aiguë confirmée','La douleur persiste. L’équipe n’a pas identifié de contre-indication à la voie urétrale.',
   'Quelle décision prendre immédiatement ?',
   'Faire réaliser un drainage vésical aseptique en système clos|Essayer un alpha-bloquant avant de décider du drainage|Augmenter les boissons puis contrôler le volume ultérieurement',
   'drainage/Recueil initial','Après sondage par l’équipe habilitée, la poche recueille 780 mL. La douleur régresse et la pression reste stable. L’heure de fin de vidange est notée.',
   'Drainer la vessie en urgence en respectant l’asepsie et le circuit clos. Ne pas forcer en cas de difficulté et demander un avis urologique urgent. Tracer le volume initial, surveiller la douleur, la pression, les urines et la fonction rénale.',
   'Les 780 mL étaient déjà dans la vessie. Pour suivre la production rénale, relever séparément la quantité produite après sa vidange.',
   'Le médicament n’assure pas une vidange immédiate.','Augmenter les apports ne lève pas l’obstacle.',
   {duration:3950,play:'Après le sondage · temps accéléré',captions:[[2090,'Volume de la rétention']] }),
  7:R('lit/bilan','Troisième heure','Après les 780 mL initiaux, André a produit 350 mL par heure pendant trois heures. Sa kaliémie baisse et il se sent faible.',
   'Quelle conduite adopter devant cette évolution ?',
   'Alerter, évaluer la volémie et adapter la compensation sous surveillance|Accélérer la sortie puisque la vessie se vide|Réduire systématiquement tous les apports',
   'tel/Médecin de garde','Le médecin réévalue André et fait adapter les apports et la correction des troubles ioniques aux pertes mesurées. La surveillance se poursuit.',
   'Évoquer une polyurie après levée d’obstacle. Alerter, évaluer pression, volémie et pertes. Suivre la diurèse horaire, le bilan hydrique, l’ionogramme et la fonction rénale. Adapter la compensation et corriger l’hypokaliémie sous surveillance.',
   'Une diurèse supérieure à 200 mL/h pendant au moins deux heures consécutives ou à 3 L en 24 h est un repère. La réponse dépend de la tolérance et des pertes. Une compensation forfaitaire est inadaptée.',
   'La faiblesse et la baisse du potassium signalent un risque de complication.','Une restriction systématique peut majorer l’hypovolémie.',
   {read:['350 mL/h depuis 3 h','Na     146 mmol/L','K       3,1 mmol/L']}),
  8:R('lit/ide','Pendant la surveillance','La douleur a cédé mais André se déconcentre encore et ne reconnaît pas sa chambre par moments.',
   'Comment poursuivre la prise en charge ?',
   'Poursuivre l’enquête étiologique et le réorienter avec ses proches|Interpréter dès maintenant un test de mémoire comme preuve de démence|Arrêter le bilan dès le soulagement de la douleur',
   'fam','Il me reconnaît de nouveau. Je vais rapporter ses lunettes et son appareil auditif. Hier il savait encore où il était.',
   'Rechercher d’autres facteurs de confusion et corriger les causes associées. Réévaluer régulièrement la vigilance et l’attention, réorienter, remettre les aides sensorielles et associer les proches.',
   'Le caractère fluctuant est compatible avec une confusion persistante. Un trouble métabolique, un effet médicamenteux ou une autre cause aiguë peut coexister avec la rétention.',
   'L’attention fluctuante perturbe les tests cognitifs.','La disparition de la douleur ne rend pas compte des fluctuations persistantes.')
};


// Le bilan urgent a déjà été prescrit à l’étape précédente. On s’en sert
// pour décider, sans refaire choisir les mêmes examens ni prédire leur résultat.
const renal={
  3:R('lit/ide','Revue de l’ordonnance','Le bilan urgent est en cours. René a continué l’ibuprofène malgré les diarrhées. Le potassium est à 5,6 mmol/L et les bicarbonates à 18 mmol/L.',
   'Quelle modification demander au prescripteur dès maintenant ?',
   'Suspendre l’ibuprofène et réévaluer les traitements à risque|Remplacer l’ibuprofène par du kétoprofène oral|Conserver les doses antérieures jusqu’au prochain bilan de routine',
   'rx/Ordonnance du jour','L’ibuprofène est suspendu. L’équipe reprend les indications et les doses de chaque traitement. Le contrôle du potassium et l’ECG sont en cours.',
   'Suspendre l’AINS. Rechercher les autres néphrotoxiques et adapter les médicaments à élimination rénale. En parallèle, évaluer la volémie et surveiller diurèse, kaliémie, ECG, créatinine et équilibre acido-basique.',
   'Une déplétion en eau et en sel après des diarrhées augmente le risque d’atteinte rénale sous AINS. La prescription doit tenir compte de la variation rapide de la fonction rénale.',
   'Le kétoprofène expose au même effet rénal de classe.','Certains médicaments peuvent déjà s’accumuler.',
   {values:['Ibuprofène suspendu','Doses à réévaluer','K et ECG à contrôler']}),
  4:R('lit/reins','Résultat de l’échographie','Aucune dilatation des cavités rénales. Vessie peu remplie. René a perdu deux kilos en trois jours de diarrhée, la bouche est sèche, sans signe de congestion.',
   'Quelle hypothèse oriente la prise en charge ?',
   'Une déplétion aggravée par l’AINS, à corriger et à réévaluer|Une rétention vésicale justifiant un sondage évacuateur|Une insuffisance rénale chronique isolée expliquant la hausse en deux jours',
   'plan/Réévaluation au lit','L’équipe médicale corrige prudemment le déficit selon l’examen. Elle suit la pression artérielle, la tolérance respiratoire et la diurèse.',
   'Privilégier une composante fonctionnelle par hypovolémie majorée par l’AINS. Corriger les pertes selon la tolérance et contrôler la réponse clinique et biologique. Poursuivre l’enquête si l’évolution est défavorable.',
   'Une vessie peu remplie ne suggère pas un globe. L’absence de dilatation rend un obstacle moins probable ici, sans l’exclure si la suspicion persiste, notamment au début de l’obstruction.',
   'Le volume vésical ne correspond pas à une vessie distendue.','La variation en deux jours impose d’expliquer une atteinte aiguë.',
   {values:['Corriger les pertes','Pression et respiration','Diurèse et créatinine'],hint:'Croise le compte rendu avec l’évolution du poids et les pertes digestives.'}),
  5:R('lit/ide','Deux jours plus tard','La diurèse reprend. La créatinine est passée de 170 à 124 µmol/L. Avant cet épisode, elle était à 80. Un médecin prend le relais.',
   'Quelle transmission lui permet de poursuivre la surveillance ?',
   'Préciser la référence, le pic, le contrôle, les médicaments modifiés et le suivi|Transmettre uniquement le résultat le plus récent et le poids du jour|Annoncer le retour aux doses habituelles puisque les urines ont repris',
   'tel/Médecin du service','Je note les trois valeurs et l’arrêt de l’ibuprofène. Je reprends avec René les traitements à revoir et la date du prochain contrôle.',
   'Transmettre la cinétique de la créatinine avec les dates, la diurèse et la kaliémie, les causes suspectées, les traitements modifiés et les contrôles à organiser. Préciser qui reverra les résultats.',
   'Le médecin qui prend le relais doit pouvoir comparer le contrôle au niveau antérieur et décider de la suite de chaque prescription.',
   'Le résultat isolé ne renseigne ni sur l’évolution ni sur les changements de prescription.','Une diurèse revenue ne garantit pas une élimination normale des médicaments.')
};
const urinaryReview={
  5:R('lit/p','Reconstituer les prises','Mes gouttes, je les connais depuis longtemps. Pour les comprimés du soir, je me débrouille toute seule.',
   'Quelle question précise le mieux la chronologie de la rétention ?',
   '« Depuis quand prenez-vous ces comprimés, combien et avec quelles gouttes le soir ? »|« À quelle pharmacie allez-vous chercher votre traitement habituel ? »|« Quel médicament avez-vous pris pour dormir à l’hôpital ? »',
   'p','J’ai ajouté un comprimé de doxylamine à mes dix gouttes avant-hier soir, puis hier. J’ai eu du mal à uriner dès le lendemain de la première prise.',
   'Préciser la chronologie des symptômes et de toutes les prises, y compris en automédication. Relever noms, doses, horaires et dernières prises. Vérifier avec les emballages, l’ordonnance et le pharmacien après accord.',
   'La proximité entre l’ajout de la doxylamine et les difficultés urinaires renforce la suspicion d’un effet indésirable. Elle n’établit pas à elle seule une causalité.',
   'La pharmacie habituelle est utile pour recouper le récit, mais la question ne documente pas les prises.','Les difficultés ont commencé avant l’hospitalisation.'),
  6:R('lit/p','En poursuivant l’entretien','J’ai la bouche très sèche et je suis constipée. Ma fille dit qu’hier soir je me suis trompée de pièce pour aller aux toilettes.',
   'Quel autre effet rechercher sans l’attribuer trop vite aux médicaments ?',
   'Une confusion aiguë en comparant vigilance et attention à l’état habituel|Une démence constituée à confirmer sur cette seule erreur de trajet|Une allergie immédiate à enregistrer uniquement sur ces symptômes',
   'fam','D’habitude elle se repère sans problème. Hier soir, elle s’endormait au milieu de mes phrases. Ce matin, elle était plus attentive.',
   'Rechercher une confusion aiguë et fluctuante, notamment par l’évaluation de la vigilance et de l’attention et l’entretien avec un proche. Vérifier les constantes et les autres causes aiguës. Réévaluer la charge anticholinergique.',
   'La rétention, la constipation et la sécheresse buccale orientent vers des effets périphériques. Une modification aiguë de l’attention peut aussi être liée à ces traitements, à la douleur ou à une autre maladie.',
   'Un épisode inhabituel récent ne documente pas un déclin cognitif progressif.','Ces symptômes ne suffisent pas à retenir une allergie immédiate.')
};
const confusionOutput={
  4:R('lit/ide','En fin de journée','Yvette grimace à nouveau. Elle n’a émis que peu d’urines depuis le matin. L’équipe reprend ses constantes et vérifie que la douleur est soulagée.',
   'Comment distinguer une rétention d’une faible production urinaire ?',
   'Examiner la région sus-pubienne et mesurer le volume vésical avec son accord|Conclure à une rétention devant les seules grimaces|Déduire le volume de la vessie du dernier verre bu',
   'vessie/Échographie vésicale','Pas de voussure douloureuse au-dessus du pubis. Le volume vésical estimé est de 64 mL. Aucun globe n’est retrouvé à cet examen.',
   'Rechercher un globe par l’examen clinique et l’estimation échographique du volume vésical. Vérifier en parallèle la diurèse réelle, la tolérance et les autres causes de la douleur.',
   'Une vessie peu remplie oriente ici vers une faible production urinaire. La mesure est une estimation à confronter à la clinique et au moment de la dernière miction.',
   'Des grimaces peuvent avoir plusieurs causes après la chirurgie.','Les apports ne permettent pas de connaître le remplissage vésical.',
   {indice:'visage',duration:4120,play:'Accord obtenu · examen sus-pubien',captions:[[1110,'Mesure du volume'],[2520,'Lecture du résultat']],mood:'sad'}),
  5:R('lit/ide','Après la mesure','La vessie est peu remplie. Le relevé des urines est anormalement bas. Yvette est encore confuse.',
   'Que vérifier sans attendre pour évaluer la gravité ?',
   'Perfusion, constantes, diurèse mesurée, entrées et pertes, créatinine et ions|Volume vésical seul à la prochaine relève|Bandelette urinaire isolée avant de revoir les constantes',
   'doc/Feuille de surveillance','Le recueil est vérifié avec l’équipe. On compte 180 mL en huit heures pour 60 kg. Le médecin évalue Yvette au lit et fait contrôler le bilan sanguin.',
   'Alerter et rechercher une hypoperfusion, notamment un saignement postopératoire. Mesurer les constantes, quantifier la diurèse et les pertes et contrôler la fonction rénale, l’ionogramme et l’hémoglobine.',
   'Une faible diurèse peut révéler une défaillance circulatoire. Le contrôle clinique est immédiat, en parallèle du prélèvement.',
   'La vessie renseigne sur le stockage et non sur la perfusion.','Le résultat d’une bandelette ne renseigne pas sur l’état circulatoire.',
   {values:['Poids      60 kg','Recueil      8 h','Urines      180 mL']})
};


export const renalUpdates={p1:retention,kidney:renal,anti:urinaryReview,agitation:confusionOutput};
