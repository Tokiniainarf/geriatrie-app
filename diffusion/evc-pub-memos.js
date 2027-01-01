/* Quatre mémos, une seule source pour le Feed, les renvois des fiches et les exports.
   Les identifiants des annales servent aux liens. Aucune note d'annale n'est modifiée. */
window.EvcMemos=(()=>{
  'use strict';
  const pub=id=>'https://pubmed.ncbi.nlm.nih.gov/'+id+'/';
  const has=path=>'https://www.has-sante.fr/jcms/'+path;
  const refs={
    chute:['HAS · Chutes répétées',has('c_793371/fr/evaluation-et-prise-en-charge-des-personnes-agees-faisant-des-chutes-repetees')],
    hto:['HAS · Mesure en orthostatisme',has('c_2059286/fr/prise-en-charge-de-l-hypertension-arterielle-de-l-adulte')],
    stop:['EuGMS · STOPPFall',pub(33349863)],
    cardio:['Leipzig et coll. · Médicaments cardiovasculaires et chutes',pub(9920228)],
    poly:['Masnoon et coll. · Définitions de la polymédication',pub(29017448)],
    os:['HAS · Médicaments et ostéoporose',has('c_1751307/fr/les-medicaments-de-l-osteoporose')],
    grio:['GRIO · Fractures sévères','https://www.grio.org/documents/page500/actualisation-2018-recommandations-opm.pdf'],
    sein:['IOF et coll. · Inhibiteurs de l’aromatase',pub(40726588)],
    prostate:['Shahinian et coll. · Privation androgénique',pub(15647578)],
    tam:['Love et coll. · Tamoxifène après la ménopause',pub(1542321)],
    anse:['Rejnmark et coll. · Bumétanide et calciurie',pub(16355285)],
    conf:['HAS · Confusion aiguë',has('c_819557/')],
    dep:['HAS · Dépendance iatrogène à l’hôpital',has('c_2801190/fr/prevenir-la-dependance-iatrogene-liee-a-l-hospitalisation-chez-les-personnes-agees')],
    sevrage:['HAS · Arrêt des benzodiazépines',has('c_601509/fr/modalites-d-arret-des-benzodiazepines-et-medicaments-apparentes-chez-le-patient-age')],
    fried:['Fried et coll. · Les cinq critères',pub(11253156)],
    muscle:['EWGSOP2 · Sarcopénie','https://pmc.ncbi.nlm.nih.gov/articles/PMC6322506/'],
    pneumo:['HAS · Pneumonie communautaire',has('p_3575597/fr/')],
    inhalation:['Langmore et coll. · Pneumonie d’inhalation',pub(9513300)],
    crb:['NICE · Pronostic et gravité d’une pneumonie','https://www.nice.org.uk/guidance/ng250/chapter/Recommendations'],
    ic:['HAS · Parcours de soins en insuffisance cardiaque',has('c_2906058/fr/insuffisance-cardiaque-parcours-de-soins')],
    precip:['OPTIMIZE-HF · Facteurs de décompensation',pub(18443260)],
    adhere:['ADHERE · Mortalité hospitalière',pub(15687312)],
    peau:['EPUAP, NPIAP et PPPIA · Risque d’escarre','https://www.internationalguideline.com/risk'],
    talon:['EPUAP, NPIAP et PPPIA · Décharge du talon','https://www.internationalguideline.com/heels'],
    plaie:['Bergstrom et coll. · Cicatrisation au stade 2',pub(18482291)],
    stress:['Clegg et coll. · Fragilité et événement aigu',pub(23395245)],
    recup:['DELINEATE · Durée de la confusion et récupération',pub(28263444)],
    apport:['HAS · Facteurs de dénutrition et prise en charge',has('c_546549/fr/strategie-de-prise-en-charge-en-cas-de-denutrition-proteino-energetique-chez-la-personne-agee')],
    nut:['HAS · Dénutrition, 70 ans et plus, p. 9–10','https://www.has-sante.fr/upload/docs/application/pdf/2021-11/reco368_recommandations_denutrition_pa_cd_20211110_v1.pdf']
  };
  // La colonne de gauche suffit quand la question demande les classes seules.
  const classes=[
    ['Benzodiazépines','Sédation, vigilance réduite'],
    ['Antipsychotiques','Syndrome parkinsonien'],
    ['Antidépresseurs','Hypotension orthostatique, surtout les tricycliques'],
    ['Diurétiques','Déplétion volémique'],
    ['Alpha-bloquants','Hypotension au lever'],
    ['Sulfamides hypoglycémiants','Hypoglycémie']
  ];
  const prevention=[
    ['Immobilisation','Mobiliser tôt'],
    ['Confusion aiguë','Restaurer les repères'],
    ['Dénutrition','Aider aux repas'],
    ['Chutes','Sécuriser le lever'],
    ['Incontinence urinaire de novo','Faciliter l’accès aux toilettes'],
    ['Effets indésirables des médicaments','Réviser l’ordonnance']
  ];
  const list=(pairs,extra='')=>`<dl class="mxPairs ${extra}">${pairs.map(([label,txt],i)=>`<div><dt><i aria-hidden="true">${i+1}</i><span>${label}</span></dt><dd>${txt}</dd></div>`).join('')}</dl>`;
  const cards=[
   {id:'chute',tab:'Chute',title:'Chute et médicaments',label:'Chute et médicaments',chapter:12,
    cue:'Distinguer ce qui fait tomber de ce qui aggrave la chute.',
    footer:'HAS · Chutes et HTA   /   EuGMS · STOPPFall',
    exam:'2023 · F Q21 et P Q16   /   2025 · F Q19',
    refs:['stop','chute','hto','poly','cardio'],
    more:'Sur une ordonnance, penser aussi aux hypnotiques apparentés, opioïdes et antiépileptiques (vigilance, équilibre), aux dérivés nitrés (hypotension) et aux anticholinergiques (confusion, vision trouble). Pour la digoxine et les antiarythmiques de classe IA, le lien observé est plus faible. Rechercher un malaise ou une toxicité selon le contexte.',
    blocks:[
      {key:'classes',ask:'Quelles six classes chercher après une chute ?',head:'6 classes à citer',link:['evcf-2023',21],also:['evcp-2023',16],
       body:`<div class="mxCols"><b>Classe à nommer</b><b>Mécanisme possible</b></div>${list(classes)}
       <p class="mxAside"><b>F 2023, Q21</b> · Classes seules. En pratique, relier chaque médicament du dossier au mécanisme plausible.</p>`},
      {key:'lever',ask:'Comment rechercher une hypotension orthostatique ?',head:'Le test au lever',link:['evcf-2025',19],
       body:`<p>Mesurer <b>pression artérielle et pouls</b> après au moins 5 min couché, puis debout à 1 et 3 min. Sécuriser le lever et noter les symptômes.</p>
       <div class="mxBig"><b>PAS ↓ ≥ 20</b><span>ou</span><b>PAD ↓ ≥ 10</b></div>
       <p>Baisse soutenue en <b>mmHg dans les 3 min</b>, même sans symptôme.</p>`},
      {key:'gravite',ask:'Quels traitements augmentent la gravité ?',head:'Le risque après le choc',link:['evcp-2025',23],
       body:`<p><b>Anticoagulants et antiagrégants</b> majorent le risque de saignement, surtout en cas de traumatisme crânien. Les classer parmi les facteurs de gravité.</p>`}
    ]},
   {id:'os',tab:'Os',title:'Ostéoporose',label:'Os, traitements et fractures',chapter:6,
    cue:'Une chute peut provoquer la fracture. Qu’est-ce qui a fragilisé l’os ?',
    footer:'HAS · Ostéoporose   /   GRIO   /   IOF, 2025',
    exam:'2013 · F Q1   /   2023 · F Q8   /   2025 · F Q25',
    refs:['os','grio','sein','prostate','tam','anse'],
    more:'L’effet d’un anti-œstrogène dépend de la molécule et du statut ménopausique. Pour les diurétiques de l’anse, un essai sur le bumétanide a montré une hausse de la calciurie et une perte de densité osseuse. Ce signal n’a pas le même poids que la corticothérapie générale prolongée.',
    blocks:[
      {key:'traitements',ask:'Quels traitements fragilisent l’os ?',head:'Les traitements à repérer',link:['evcf-2013',1],
       body:`<div class="mxDose"><strong>≥ 7,5 mg/j</strong><span>en équivalent prednisone<br>pendant <b>au moins 3 mois</b></span></div>
       <p><b>Corticoïdes par voie générale.</b> Ce seuil guide la demande de densitométrie. Le risque existe aussi à plus faible dose.</p>
       <ul class="mxList"><li><b>Sein</b> · Anti-aromatases, dont le létrozole. La baisse des œstrogènes accélère la perte osseuse.</li>
       <li><b>Prostate</b> · Privation androgénique, par exemple par un analogue de la GnRH.</li>
       <li><b>Diurétiques de l’anse</b> · Hausse de la calciurie. Contribution possible à la perte osseuse.</li></ul>
       <p class="mxAside"><b>Piège</b> · Après la ménopause, le tamoxifène peut préserver la densité osseuse lombaire.</p>`},
      {key:'recidive',ask:'Quel terrain expose à une nouvelle fracture ?',head:'Le risque de récidive',
       body:`<p>Rechercher d’abord une <b>fracture de fragilité récente</b>, puis l’âge avancé, une densité osseuse très basse et les chutes répétées. Préciser le poids, les antécédents familiaux de fracture de hanche, le tabac et l’alcool.</p>`},
      {key:'sites',ask:'Peux-tu citer cinq sites de fracture sévère ?',head:'5 sites de fracture sévère',link:['evcf-2025',25],also:['evcf-2023',8],
       body:`<ol class="mxSites"><li>Fémur proximal</li><li>Vertèbre</li><li>Humérus proximal</li><li>Bassin</li><li>Fémur distal</li></ol>
       <p class="mxAside"><b>4 sites en 2023, 5 en 2025.</b> Le poignet peut révéler une fragilité osseuse, mais ne compte pas parmi les sites sévères du GRIO.</p>`}
    ]},
   {id:'confusion',tab:'Confusion',title:'Confusion et autonomie',label:'Confusion et dépendance iatrogène',chapter:11,
    cue:'Reconstituer la chronologie avant d’attribuer les troubles à l’âge.',
    footer:'HAS · Confusion aiguë, 2009   /   Autonomie, 2017',
    exam:'2014 · F Q6   /   2024 · F Q10   /   2025 · F Q6',
    refs:['conf','recup','sevrage','dep','poly'],
    more:'Inclure l’automédication et demander les prises réelles au patient, à l’entourage ou au pharmacien. Benzodiazépines et anticholinergiques peuvent aussi compromettre l’autonomie. Une benzodiazépine au long cours ne doit pas être arrêtée brutalement. Une contention peut aggraver l’immobilisation. Si la question vise les six causes de la HAS, reprendre les six causes de cette fiche.',
    blocks:[
      {key:'temps',ask:'Quels indices orientent vers une confusion aiguë ?',head:'La rupture avec l’état habituel',
       body:`<p><b>Début aigu, fluctuation, inattention.</b> Faire préciser l’état antérieur par un proche. Un trouble neurocognitif préexistant est un terrain à risque.</p>`},
      {key:'ordonnance',ask:'Que rechercher sur l’ordonnance et dans les prises réelles ?',head:'Trois questions sur les prises',link:['evcf-2014',6],
       body:`<ul class="mxList"><li><b>Ajout ou hausse de dose ?</b> Anticholinergique (amitriptyline), benzodiazépine ou opioïde.</li>
       <li><b>Accumulation ?</b> Chercher une baisse de la fonction rénale, une interaction, une erreur de prise.</li>
       <li><b>Arrêt brutal ?</b> Penser au sevrage en benzodiazépines, même si le médicament n’est plus prescrit.</li></ul>
       <p class="mxAside"><b>Dès 5 médicaments</b>, penser à la polymédication. Chercher aussi infection, déshydratation, douleur, globe urinaire ou fécalome.</p>`},
      {key:'six',ask:'Quelles sont les six causes de dépendance iatrogène à l’hôpital ?',head:'À l’hôpital · les 6 causes HAS',link:['evcf-2025',6],also:['evcf-2024',10],
       body:`<div class="mxCols"><b>Cause à citer</b><b>Prévention possible</b></div>${list(prevention,'mxCare')}`}
    ]},
   {id:'fragilite',tab:'Fragilité',title:'Fragilité et muscle',label:'Fried et sarcopénie',chapter:1,
    cue:'Distinguer le phénotype de Fried de la sarcopénie.',
    footer:'Fried, 2001   /   EWGSOP2   /   HAS, 2021 · p. 9–10',
    exam:'2025 · F Q2 et Q15   /   2023 · F Q27',
    refs:['fried','muscle','stress'],
    more:'La force se mesure selon un protocole standardisé. Les seuils de force EWGSOP2 ne remplacent pas les seuils de Fried, qui dépendent du protocole.',
    blocks:[
      {key:'fried',ask:'Quels sont les cinq critères de Fried et comment les interpréter ?',head:'Fragilité · les 5 critères de Fried',link:['evcf-2025',2],
       body:`<p>Perte de poids involontaire, épuisement, faible activité physique, marche lente et faible force de préhension.</p>
       <div class="mxScale"><span><b>0</b> Robuste</span><span><b>1–2</b> Préfragile</span><span><b>≥ 3</b> Fragile</span></div>`},
      {key:'force',ask:'Comment passer d’une sarcopénie probable à une forme sévère ?',head:'Sarcopénie · EWGSOP2',link:['evcf-2025',15],also:['evcf-2024',20],
       body:`<ol class="mxFlow"><li><b>Probable</b> · Force basse. Préhension &lt; 27 kg chez l’homme ou &lt; 16 kg chez la femme, ou 5 levers de chaise en &gt; 15 s.</li>
       <li><b>Confirmée</b> · En plus, masse ou qualité musculaire diminuée.</li>
       <li><b>Sévère</b> · En plus, performance réduite, par exemple vitesse de marche ≤ 0,8 m/s.</li></ol>`}
    ]},
   {id:'pneumonie',tab:'Pneumonie',title:'Pneumonie',label:'Pneumonie et risque d’inhalation',art:21,
    refs:['pneumo','inhalation','crb'],
    more:'Une fausse route peut entraîner une atteinte chimique sans infection. Pour parler de pneumonie, il faut des arguments en faveur d’une infection pulmonaire. Une confusion nouvelle peut en être le premier signe chez la personne âgée.',
    blocks:[
      {key:'pronosticPac',ask:'Quels sont les 5 facteurs de terrain à citer pour le pronostic ?',link:['evcf-2015',9],
       body:'<p>Grand âge, dépendance fonctionnelle importante, dénutrition, insuffisance cardiaque chronique et insuffisance respiratoire chronique.</p><p class="mxAside"><b>Le mot décisif est « terrain ».</b> Pour cette question, décrire la personne avant la pneumonie. Une hypotension apparue aujourd’hui répond à une autre question.</p>'},
      {key:'gravitePac',ask:'Quels sont les 5 signes de gravité à rechercher à l’examen ?',link:['evcf-2015',3],
       body:'<p>Polypnée ≥ 30/min, hypoxémie marquée, pression systolique &lt; 90 mmHg, confusion aiguë, hypothermie &lt; 36 °C.</p><p class="mxAside">Ces signes appellent une évaluation urgente. Il suffit parfois d’un seul signe de gravité.</p>'}
    ]},
   {id:'coeur',tab:'Cœur',title:'Insuffisance cardiaque',label:'Décompensation cardiaque',art:22,
    refs:['ic','precip','adhere'],
    more:'La cardiopathie explique le terrain. Chercher ensuite ce qui déstabilise le patient aujourd’hui. En phase aiguë, une pression systolique basse et des marqueurs de fonction rénale perturbés sont associés à une mortalité hospitalière plus élevée.',
    blocks:[
      {key:'causeIC',ask:'Quelles maladies peuvent causer une insuffisance cardiaque ?',link:['evcf-2017',3],
       body:'<p>Rechercher une cardiopathie ischémique, hypertensive, valvulaire ou une cardiomyopathie. Interroger sur les anciens infarctus et relire l’échocardiographie.</p>'},
      {key:'poussee',ask:'Qu’est-ce qui a provoqué la poussée cardiaque ?',link:['evcf-2017',4],also:['evcf-2016',3],
       body:'<p><b>Causes urgentes</b> · Syndrome coronarien aigu, arythmie rapide, poussée hypertensive, embolie pulmonaire, complication valvulaire aiguë.</p><p><b>Autres causes</b> · Infection, anémie, dégradation rénale, écart de régime salé, interruption du traitement ou prise d’un anti-inflammatoire non stéroïdien.</p>'}
    ]},
   {id:'denutrition',tab:'Dénutrition',title:'Dénutrition',label:'Dénutrition et sévérité',chapter:14,art:14,
    refs:['nut','apport'],
    more:'Rechercher les causes qui réduisent les apports et celles qui augmentent les besoins. Une obésité ne protège pas de la dénutrition. L’albuminémie s’interprète après le diagnostic, en tenant compte du contexte inflammatoire.',
    blocks:[
      {key:'apports',ask:'Que rechercher si la personne mange moins ?',link:['evcp-2018',7],also:['evcp-2024',15],
       body:'<p><b>Accès au repas</b> · Ressources, courses, préparation, besoin d’aide pour manger.</p><p><b>Prise alimentaire</b> · Dentition, dysphagie, humeur, cognition, douleur et médicaments. Comparer les quantités réellement consommées aux apports habituels.</p>'},
      {key:'nutrition',ask:'Dès 70 ans, comment diagnostiquer puis classer la dénutrition ?',head:'Dénutrition · dès 70 ans',link:['evcp-2025',21],also:['evcf-2023',27],
       body:`<p><b>1 phénotype + 1 cause.</b> IMC &lt; 22 kg/m², sarcopénie confirmée (force et masse basses) ou perte de poids ≥ 5 % en 1 mois ou ≥ 10 % en 6 mois ou par rapport au poids habituel avant la maladie.</p>
       <p><b>Cause</b> · Apports réduits de ≥ 50 % pendant plus de 1 semaine ou toute réduction pendant plus de 2 semaines, malabsorption ou agression aiguë ou chronique évolutive.</p>
       <p class="mxAside"><b>Sévère si un seul critère</b> après diagnostic. IMC &lt; 20 kg/m², albumine ≤ 30 g/L ou perte ≥ 10 % en 1 mois, ≥ 15 % en 6 mois ou par rapport au poids habituel avant la maladie.</p>`}
    ]},
   {id:'escarres',tab:'Escarres',title:'Escarres',label:'Escarres et prévention',chapter:13,art:13,
    refs:['peau','talon','plaie'],
    more:'La pression, seule ou associée au cisaillement, provoque la lésion. L’humidité fragilise la peau. Une dermatite d’incontinence isolée est une autre lésion. Les stades décrivent les tissus atteints, sans succession obligatoire.',
    blocks:[
      {key:'terrainPeau',ask:'Peux-tu citer 5 maladies qui prédisposent aux escarres ?',link:['evcf-2023',24],also:['evcf-2021',16],
       body:'<p>Dénutrition, diabète avec neuropathie, artériopathie des membres inférieurs, hémiplégie après AVC et lésion médullaire avec perte de sensibilité.</p><p class="mxAside"><b>2023</b> · L’énoncé exclut l’alitement et les facteurs précipitants. <b>2021</b> · La question demande six facteurs intrinsèques, une liste différente.</p>'},
      {key:'appuis',ask:'Comment prévenir une escarre chez une personne immobilisée ?',link:['evcf-2023',26],
       body:'<p><b>Appuis</b> · Mobiliser et repositionner selon le risque et la tolérance. Dégager les talons en soutenant les mollets.</p><p><b>Support</b> · Répartir les pressions avec un matelas ou un coussin adapté.</p><p><b>Peau</b> · Examiner les points d’appui et limiter la macération. Éviter les massages sur une rougeur.</p><p><b>Nutrition</b> · Évaluer les apports, corriger la dénutrition et adapter l’hydratation.</p>'}
    ]}
  ];

  // Un seul contenu par situation. Les anciens liens et identifiants de rappel restent valides.
  const comparisons=[
    {ids:['chute','os'],name:'Chute et fracture',cue:'Le mécanisme de la chute et la fragilité de l’os se recherchent séparément.'},
    {ids:['pneumonie','coeur'],name:'Poumon et cœur',cue:'Une pneumonie peut elle-même déclencher une décompensation cardiaque.'},
    {ids:['confusion','fragilite'],name:'Confusion et fragilité',cue:'Préciser ce qui a changé en quelques heures et ce qui existait avant.'},
    {ids:['denutrition','escarres'],name:'Nutrition et peau',cue:'La dénutrition fragilise les tissus. La pression sur un appui provoque la lésion.'}
  ];
  const comparison=id=>comparisons.find(g=>g.ids.includes(id));
  const axes=[['Prédisposants','Quel terrain ?'],['Déclenchants','Quel événement ?'],['Pronostiques','Quel risque pour la suite ?']];
  const risks={
    chute:['<b>Chutes antérieures</b>, équilibre précaire, mauvaise vision, polymédication.',
      'Malaise au lever, hypoglycémie, <b>nouveau sédatif</b> ou obstacle.',
      'Un <b>séjour au sol prolongé</b> expose à la rhabdomyolyse, aux escarres et à la perte d’autonomie.'],
    os:['Ménopause précoce, faible poids, antécédent parental de fracture de hanche, <b>corticoïdes</b> prolongés.',
      'Une <b>chute de sa hauteur</b> peut provoquer une fracture. Parfois un simple effort suffit pour une vertèbre.',
      '<b>Fracture récente</b>, densité osseuse très basse et chutes répétées augmentent le risque de nouvelle fracture.'],
    pneumonie:['<b>Dysphagie</b>, aide nécessaire au repas, mauvais état buccodentaire, maladie respiratoire chronique.',
      '<b>Infection virale ou bactérienne</b>. Inhalation possible après une fausse route ou une baisse de vigilance.',
      '<b>Dépendance</b>, dénutrition et insuffisance cardiaque ou respiratoire chronique aggravent le pronostic.'],
    coeur:['<b>Cardiopathie</b> ischémique, hypertension ancienne ou valvulopathie.',
      '<b>Infection</b>, arythmie rapide, ischémie aiguë, excès de sel, anti-inflammatoire ou arrêt du traitement.',
      '<b>Pression systolique basse</b> et atteinte rénale augmentent le risque de décès pendant la poussée.'],
    confusion:['<b>Trouble neurocognitif</b>, confusion antérieure, mauvaise vision ou audition.',
      'Infection, douleur, déshydratation, <b>globe ou fécalome</b>, médicament ajouté ou arrêté brutalement.',
      '<b>Épisode prolongé</b> associé à une récupération fonctionnelle et cognitive moins bonne.'],
    fragilite:['<b>Réserves réduites</b> par la sarcopénie, l’inactivité et les maladies chroniques.',
      'Une infection, une chirurgie ou un <b>alitement</b> peuvent révéler une fragilité déjà présente.',
      'Plus les <b>critères de Fried</b> sont nombreux, plus le risque de chute, d’hospitalisation et de dépendance augmente.'],
    denutrition:['<b>Difficulté à manger</b>, isolement, troubles dentaires, dépression ou troubles cognitifs.',
      'Maladie aiguë, deuil, hospitalisation ou <b>chute des apports</b> après un changement de traitement.',
      'Une <b>perte de poids rapide</b> ou un IMC très bas signalent une forme sévère et un risque de déclin fonctionnel.'],
    escarres:['<b>Mobilité ou sensibilité réduite</b>, dénutrition, mauvaise perfusion, peau exposée à l’humidité.',
      '<b>Pression prolongée</b> sur un talon ou le sacrum, avec ou sans cisaillement. Penser aux dispositifs médicaux.',
      'Au stade 2, une <b>plaie plus étendue</b> cicatrise souvent plus lentement. Surveiller la profondeur et l’infection.']
  };
  const names={chute:'Chute',os:'Ostéoporose',pneumonie:'Pneumonie',coeur:'Insuffisance cardiaque',confusion:'Confusion aiguë',fragilite:'Fragilité',denutrition:'Dénutrition',escarres:'Escarre'};
  const byChapter={1:'fragilite',3:'confusion',6:'os',11:'confusion',12:'chute',13:'escarres',14:'denutrition',16:'chute'};
  const select=id=>cards.find(c=>c.id===id);
  const reviewKey='evc.memos.revoir.v1';
  const chapterKey=n=>'ch'+n;
  const validChapter=id=>/^ch[1-9]\d*$/.test(id)&&!!window.Fiches?.cards[Number(id.slice(2))-1];
  const allKeys=new Set([...cards.flatMap(c=>c.blocks.map(b=>b.key)),...comparisons.map(g=>'duo-'+g.ids[0])]);
  const marked=()=>{
    try{
      const data=JSON.parse(localStorage.getItem(reviewKey));
      return new Set(Array.isArray(data)?data.filter(k=>allKeys.has(k)||validChapter(k)):[]);
    }catch{return new Set()}
  };
  function words(n){
    const c=select(byChapter[n]);
    if(!c)return '';
    return [c.title,c.label,...risks[c.id],...c.blocks.map(b=>b.ask+' '+b.body.replace(/<[^>]+>/g,' '))].join(' ');
  }
  function entry(n){
    const card=select(byChapter[n]);
    if(n&&!card)return '';
    const nDue=marked().size;
    const label=card?comparison(card.id).name:'Fiches à faire défiler';
    const caption=card?'Feed · Facteurs · '+card.label:'Chapitres en ordre aléatoire · 4 comparaisons · 8 situations'+(nDue?' · '+nDue+' à revoir':'');
    return `<button type="button" class="mxEntry" onclick="sw('feed',{memo:'${card?.id||'chapitres'}'})">
      <span class="mxThumb" data-mx="${card?.id||'chute'}" aria-hidden="true">${card?.art?miniature(card.art):''}</span>
      <span><b>${label}</b><small>${caption}</small></span><span aria-hidden="true">→</span>
    </button>`;
  }
  const link=([session,n])=>{
    const [test,y]=session.split('-');
    const label=(test==='evcf'?'Fondamentales':'Pratiques')+' '+y+' · Q'+n;
    return `<a href="index.html?sujet=${session}&amp;question=${n}" data-paper="${session}" data-rank="${n}">${label} →</a>`;
  };
  const top=(c)=>`<header class="mxHero">
    <div><div class="mxKicker"><span>EVC</span> Gériatrie <i aria-hidden="true"></i> 0${cards.indexOf(c)+1} / 04</div>
      <h2 tabindex="-1">${c.title}</h2><p>${c.cue}</p></div>
    <div class="mxArt" aria-hidden="true"></div></header>`;
  const foot=c=>`<footer class="mxFoot"><b>${c.exam}</b><span>${c.footer}</span></footer>`;
  function printCard(id){
    const c=select(id);
    return `<article class="mxCard mxPrint" data-mx="${c.id}">${top(c)}
      <div class="mxPack">${c.blocks.map(b=>`<section class="mxSection"><h3>${b.head}</h3><div class="mxAnswer">${b.body}</div></section>`).join('')}</div>
      ${foot(c)}</article>`;
  }
  function block(b,selected,review){
    const on=selected.has(b.key);
    return `<details class="mxBlock" data-point="${b.key}">
      <summary><span>${b.ask}</span><b aria-hidden="true"></b></summary>
      <div class="mxAnswer">${b.body}</div>
      <div class="mxMark"><button type="button" data-keep="${b.key}" aria-pressed="${on}">${review?'Je sais maintenant ✓':on?'À revoir ✓':'À revoir'}</button>
      ${[b.link,b.also].filter(Boolean).map(link).join('')}</div>
    </details>`;
  }
  function references(c){
    return `<details class="mxSources"><summary>Nuances et sources</summary><p>${c.more}</p>
      ${c.refs.map(key=>{
        const [text,url]=refs[key];
        return `<a href="${url}" target="_blank" rel="noopener noreferrer">${text} ↗</a>`;
      }).join('')}</details>`;
  }

  // Les vignettes sont des repères graphiques, indépendants du contenu médical.
  // Une seule animation courte quand la fiche arrive au premier plan.
  const themes=[
    ['Fragilité','framboise'],['Raisonnement','bleu'],['Autonomie','vert'],['Droits','violet'],
    ['Perception','bleu'],['Os','ambre'],['Mobilité','vert'],['Douleur','framboise'],
    ['Cognition','violet'],['Humeur','bleu'],['Vigilance','violet'],['Mobilité','vert'],
    ['Peau','framboise'],['Nutrition','ambre'],['Continence','bleu'],['Médicaments','vert'],
    ['Accompagnement','violet'],['Méthode EVC','bleu'],['Méthode EVC','bleu'],['Méthode EVC','bleu']
  ];
  const miniature=n=>{
    const ink='#203e58',white='#fff',color='var(--dot)',deep='var(--mx)',light='var(--wash)',coral='#f58365';
    const p=(d,fill='none',s=ink,w=3)=>`<path d="${d}" fill="${fill}" stroke="${s}" stroke-width="${w}"/>`;
    const disk=(x,y,r,f,s='none',w=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
    const box=(x,y,w,h,r,fill=white,s=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" stroke="${s}" fill="${fill}" stroke-width="3"/>`;
    const change=(name,g)=>`<g class="mxFx-${name}">${g}</g>`;
    const trace=(d,s=deep,w=4)=>`<path d="${d}" pathLength="1" class="mxTrace" fill="none" stroke="${s}" stroke-width="${w}"/>`;
    const mark=(x,y)=>trace(`M${x} ${y}l5 5 10-12`);
    const hand=p('M9 65h18q9-8 17-5l14 5q7 2 3 8l17-10q6-4 9 2 2 4-6 10L63 87q-5 3-13 1L25 82H9Z','#ffcf9f')+p('M61 73q-4 3-17-1')+box(6,61,17,26,3,color);
    const heart=p('M49 57C44 53 24 40 27 28Q33 12 49 24Q63 12 71 26C76 38 60 51 49 57Z',coral);
    const pad=()=>box(17,11,65,80,10)+box(34,7,30,12,4,color);
    let g='';
    switch(n){
      case 1: // Réserves disponibles
        g=box(7,29,79,44,10)+box(86,41,7,19,3,deep)+box(15,37,17,28,4,color,'none')+
          change('rise',box(38,37,17,28,4,coral,'none'))+p('M63 40v22M69 40v22M75 40v22','none',light,4);break;
      case 2: // Effet en cascade
        g=box(10,21,15,59,3,white)+box(36,28,15,52,3,color)+change('tilt',box(61,32,15,48,3,coral))+
          p('M5 81h91')+trace('M18 10Q39 5 57 19m-9 0h9l-3-9');break;
      case 3: // Se vêtir et faire les courses
        g=p('M10 31 29 18Q38 33 47 18L66 30 55 44 49 40V73H22V40L18 44Z',color)+p('M31 38h9v10h-9Z',white)+
          change('rise',p('M50 54H86L90 86H46Z',white)+p('M59 60V49a9 9 0 0 1 18 0v11')+mark(60,73));break;
      case 4:
        g=p('M9 18H69V56H34L18 68V56H9Z',white)+p('M22 30h32M22 41h18','none',deep)+
          change('rise',p('M44 48H91V78H82L83 88 68 78H44Z',color))+trace('M56 62l7 7 15-15',ink);break;
      case 5:
        g=p('M5 48Q40 9 71 48Q40 85 5 48Z',white)+change('focus',disk(38,48,15,color,ink)+disk(38,48,7,ink)+disk(42,43,3.8,white))+
          trace('M78 38Q85 48 78 58M85 28Q101 48 85 68');break;
      case 6:
        g=p('M16 66C6 57 19 41 29 51L54 25C47 13 65 4 72 17C86 11 92 32 76 35L46 67C54 82 35 91 29 77C18 88 6 76 16 66Z','#ffdf9e')+
          p('M38 52l7 1-3 9 10-3')+change('focus',disk(66,62,18,white,ink)+p('M80 76l12 12','none',ink,8)+p('M55 60l9-8 2 11 10-5M55 69l11-6 5 9','none',deep));break;
      case 7:
        g=p('M31 7l5 20Q16 43 39 44L51 41Q80 48 65 27L69 7','#ffe3b4')+
          p('M36 88l1-17Q19 54 38 53H64Q80 54 62 71l4 17','#ffe3b4')+
          change('focus',p('M29 48Q50 44 71 48','none',color,5))+trace('M79 36l8-5M80 46h13M79 56l10 4',coral,3);break;
      case 8:
        g=p('M12 64A38 38 0 0 1 88 64','none',white,16)+p('M12 64Q12 48 20 41','none','#0c9981',11)+p('M27 34Q50 17 70 33','none','#ffb947',11)+p('M79 40Q88 50 88 64','none',coral,11)+
          change('dial',p('M50 62l19-20','none',ink,5))+disk(50,62,6,white,ink)+p('M24 78H76');break;
      case 9:
        g=p('M25 81V63L13 57Q14 15 49 13Q83 14 82 46Q83 63 65 70V84',white)+
          p('M29 42q-3-10 7-11 0-12 15-6 12-6 15 7 10 2 5 15 4 10-9 11L43 54Q26 59 29 42Z',color)+
          trace('M35 42h10l6-10 7 14 7-5',ink,3);break;
      case 10:
        g=box(11,19,75,64,9)+p('M11 37H86M27 11v16M70 11v16')+p('M23 49h47M23 61h47M23 73h22','none',light,6)+
          trace('M23 49h47M23 61h47',deep,6)+change('rise',disk(76,72,17,coral,ink)+p('M76 62v11','none',ink,4)+disk(76,80,2,ink));break;
      case 11:
        g=disk(49,47,38,white,ink)+p('M49 15v5M49 74v5M17 47h5M76 47h5')+
          change('dial',p('M49 47V25m0 22 17-7','none',ink,4))+disk(49,47,4.5,color)+
          trace('M9 77l21-1 8-10 9 19 8-10 21-1',deep);break;
      case 12:
        g=p('M8 83H92M68 79l-6-20Q56 42 39 50T19 60M16 48Q23 31 46 36','none',ink,3)+
          change('step',p('M14 30l16-9 16 17 27 7q13 5 10 13L46 61Q33 61 10 41Z',color)+p('M12 37l30 17 40-3M47 40l-5 7m13-5-4 7'))+
          trace('M50 82l15-10 13 10',coral,4);break;
      case 13:
        g=box(5,74,90,13,4,white)+change('lift',p('M7 39H54L67 14Q77 9 79 19L72 48Q73 67 52 66L7 60','#ffcc9a')+p('M45 61q14 6 23-5','none',coral,4))+
          change('rise',p('M8 73L22 54 43 55 51 73Z',color))+trace('M84 67v-22m-6 7 6-7 6 7',deep,3);break;
      case 14:
        g=disk(49,45,33,white,ink)+disk(49,45,25,light)+p('M7 19V41M12 19v22M3 19v18q0 7 9 4M8 41v34M92 75V19q-9 12-7 30h7')+
          change('rise',p('M33 53Q22 32 48 30Q57 54 33 53Z',color)+disk(60,44,9,coral,ink))+
          trace('M22 87H72m-7-6 7 6-7 6',deep,3);break;
      case 15:
        g=p('M26 9v20Q8 57 25 71Q38 75 43 80V90H55V80Q61 75 74 71Q90 57 72 29V9M34 10v17Q50 32 64 27V10',white)+
          change('rise',p('M25 51Q41 44 52 50Q65 55 73 51Q79 67 51 70Q23 67 25 51Z',color,'none'))+trace('M51 34v9m-4-4 4 4 4-4');break;
      case 16:
        g=box(11,28,49,56,8,white)+box(15,15,41,13,4,color)+p('M12 43H59V68H12Z',light)+p('M35 48v15M27 55h16','none',deep,5)+
          change('roll',p('M53 72l18-24a12 12 0 0 1 19 15L71 85a12 12 0 0 1-18-13Z',white)+p('M62 60l18 15L90 63a12 12 0 0 0-19-15Z',coral));break;
      case 17:g=hand+change('beat',heart);break;
      case 18:g=pad()+p('M33 33h31M33 47h19M33 61h28','none',color,4)+change('focus',disk(66,60,16,'#e1f4ff',ink)+p('M78 72l13 13','none',ink,8)+p('M58 54h14m-14 8h9','none',deep));break;
      case 19:g=disk(50,50,36,white,ink)+disk(50,50,25,light,deep)+disk(50,50,12,coral,ink)+trace('M50 50L87 13M74 24V10M75 24h15',ink);break;
      case 21:
        g=change('beat',p('M42 35Q33 20 24 33C15 45 4 79 16 82L36 76Q44 74 44 61Z','#ffa09b')+
          p('M58 35Q67 20 76 33C85 45 96 79 84 82L64 76Q56 74 56 61Z','#ffa09b'))+
          p('M50 13V38L30 54M50 38L70 54','none',ink,6)+trace('M50 13V38L30 54M50 38L70 54',white,2.4)+
          disk(69,66,5,'#c24654')+disk(78,61,3.8,'#c24654')+disk(78,72,3,'#c24654');break;
      case 22:
        g=change('beat',p('M50 81C33 69 5 48 16 28Q29 8 50 28Q71 8 84 28C95 48 67 69 50 81Z','#ff857c'))+
          trace('M6 48h24l7-9 10 23 10-33 10 19h27',ink,4);break;
      case 20:g=pad()+box(27,30,16,16,3,light)+box(27,57,16,16,3,light)+p('M52 38h20M52 65h20')+mark(31,35)+mark(31,62);break;
    }
    return `<svg class="mxMotion" aria-hidden="true" viewBox="0 0 100 100" stroke-linecap="round" stroke-linejoin="round">${disk(50,50,47,light)}${g}</svg>`;
  };


  // Les trois blocs de synthèse et le piège sont lus dans la fiche d’origine.
  function chapter(n){
    const [name,lead,a,b,c,trap]=Fiches.cards[n-1];
    const [theme,hue]=themes[n-1]||['Gériatrie','bleu'];
    let intro=lead;
    if(lead.startsWith(name+' · ')){
      const rest=lead.slice(name.length+3);
      intro=rest.charAt(0).toUpperCase()+rest.slice(1);
    }
    const h=Pocket.esc,lines=([,...points])=>`<ul class="mxList">${points.map(s=>`<li>${Fiches.highlight(s)}</li>`).join('')}</ul>`;
    const pair=items=>`<section><h3>${h(items[0])}</h3>${lines(items)}</section>`;
    return `<article class="mxCard mxChapter" data-hue="${hue}">
      <header class="mxHero">
        <div><div class="mxKicker"><span>Fiche ${String(n).padStart(2,'0')}</span>${theme}</div>
          <h2 tabindex="-1">${h(name)}</h2></div>${miniature(n)}
        <p>${Pocket.gloss(intro)}</p>
      </header>
      <div class="mxPack">
        ${Fiches.flow(n)}
        <div class="mxCompare">${pair(a)}${pair(b)}</div>
        <details class="mxBlock"><summary><span>${h(c[0])}</span><b aria-hidden="true"></b></summary>
        <div class="mxAnswer">${lines(c)}</div></details>
        <p class="mxWarning"><b>Piège</b> ${Pocket.gloss(trap)}</p>
        <div class="mxMark">
          <a data-chapter="${n}" href="index.html?fiche=${n}">Fiche complète →</a></div>
      </div>
    </article>`;
  }
  function focusPanel(c,saved,review){
    return `<section class="mxStudy" data-mx="${c.id}">
       <h3>${names[c.id]}</h3>
       ${c.blocks.filter(b=>!review||saved.has(b.key)).map(b=>block(b,saved,review)).join('')}
       ${review?'':`<div class="mxBottom">${c.chapter?`<a data-chapter="${c.chapter}" href="index.html?fiche=${c.chapter}">Fiche ${c.chapter} →</a>`:''}${references(c)}</div>`}
    </section>`;
  }
  function matrix(g){
    const members=g.ids.map(select);
    return `<div class="mxGrid">
      <div class="mxHeads">${members.map(c=>`<div data-mx="${c.id}">${miniature(c.art||c.chapter)}<b>${names[c.id]}</b></div>`).join('')}</div>
      ${axes.map(([label,question],i)=>`<details open class="mxAxis" data-axis="${i}">
        <summary><b>${label}</b><span>${question}</span></summary>
        <div>${g.ids.map(id=>`<p><span class="mxSr">${names[id]}. </span>${risks[id][i]}</p>`).join('')}</div>
      </details>`).join('')}
    </div>`;
  }
  function factor(g,saved,review){
    const children=g.ids.map(select).filter(c=>!review||c.blocks.some(b=>saved.has(b.key)));
    const full=!review||saved.has('duo-'+g.ids[0]);
    return `<article class="mxCard mxFactor" data-mx="${g.ids[0]}">
      <header class="mxTitle"><h2 tabindex="-1">${g.name}</h2>
       ${full?'<button type="button" data-test-axes>Me tester</button>':''}
      </header>
      ${full?matrix(g)+`<p class="mxInsight">${g.cue}</p>`:''}
      ${review?'':`<div class="mxPractice"><span>Questions de révision</span><button type="button" data-expand>Tout afficher</button></div>`}
      <div class="mxPack">${children.map(c=>focusPanel(c,saved,review)).join('')}</div>
    </article>`;
  }
  const tripKey='evc.memos.tour.v1';
  const shuffle=ids=>{
    const pool=ids.slice();
    for(let i=pool.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [pool[i],pool[j]]=[pool[j],pool[i]];
    }
    return pool;
  };
  function trip(){
    const ids=Fiches.cards.map((_,i)=>chapterKey(i+1));
    let state;
    try{state=JSON.parse(localStorage.getItem(tripKey))}catch{}
    const list=state?.list;
    if(!Array.isArray(list)||list.length!==ids.length||!ids.every(id=>list.includes(id)))return {list:shuffle(ids)};
    return {list,last:list.includes(state.last)?state.last:null};
  }
  let dispose;
  function unmount(){
    dispose?.();dispose=undefined;
    document.querySelector('#mxStage')?.remove();
    document.getElementById('vFeed')?.classList.remove('mxOn');
  }
  const shuffleIcon='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h3q2 0 3 2l6 10q1 2 3 2h3m-3-3 3 3-3 3M3 19h3q2 0 3-2l1-2m4-6 1-2q1-2 3-2h3m-3-3 3 3-3 3"/></svg>';
  function mount(requested){
    unmount();
    const host=document.getElementById('vFeed');
    host.classList.add('mxOn');
    const stage=document.createElement('section');
    stage.id='mxStage';stage.tabIndex=-1;stage.setAttribute('aria-label','Fiches de révision');
    host.append(stage);
    const saved=marked(),tour=trip();
    const tabs=[['chapitres','Chapitres'],['facteurs','Facteurs'],['revoir','À revoir']];
    stage.innerHTML=`<nav class="mxNav" aria-label="Fiches du Feed">${tabs.map(([k,t])=>
        `<button data-lane="${k}">${t}${k==='revoir'?' <span></span>':''}</button>`).join('')}</nav>
      <div class="mxScroll" tabindex="0" role="region" aria-label="Fiches à faire défiler"></div>
      <div class="mxActions">
       <button data-step="-1" aria-label="Fiche précédente">↑</button>
       <select class="mxIndex" aria-label="Comparer deux situations" hidden>${comparisons.map(g=>`<option value="${g.ids[0]}">${g.name}</option>`).join('')}</select>
       <span class="mxCounter"  aria-live="polite" aria-atomic="true"></span>
       <button data-shuffle title="Mélanger" aria-label="Mélanger les chapitres et recommencer">${shuffleIcon}</button>
       <button class="mxFlag" type="button" aria-pressed="false"></button>
       <button data-reveal>Tout afficher</button>
       <button data-step="1" aria-label="Fiche suivante">↓</button>
      </div>
      <div class="mxStatus" role="status"></div>`;
    const find=s=>stage.querySelector(s),scroll=find('.mxScroll');
    const previous=find('[data-step="-1"]'),next=find('[data-step="1"]'),reshuffle=find('[data-shuffle]'),reveal=find('[data-reveal]');
    let lane,active=-1,pages=[],lastFactor,frame,noticeTimer;
    const review=()=>lane==='revoir';
    const current=()=>pages[active];
    function announce(text){
      const el=find('.mxStatus');
      el.textContent=text;clearTimeout(noticeTimer);
      noticeTimer=setTimeout(()=>{el.textContent=''},2300);
    }
    function sync(){
      const page=current(),chapter=page?.querySelector('.mxChapter');
      reshuffle.hidden=lane!=='chapitres';
      const flag=find('.mxFlag');
      const index=find('.mxIndex');
      index.hidden=lane!=='facteurs';
      if(!index.hidden)index.value=page.dataset.sheet;
      flag.hidden=!page||(!chapter&&review()&&!saved.has('duo-'+page.dataset.sheet));
      if(!flag.hidden){
        const id=(chapter?'':'duo-')+page.dataset.sheet;
        flag.dataset.keep=id;
        flag.setAttribute('aria-pressed',String(saved.has(id)));
        flag.textContent=review()?'Retirer ✓':saved.has(id)?'À revoir ✓':'À revoir';
      }else delete flag.dataset.keep;
      reveal.hidden=!page||!!chapter||!page.querySelector('.mxBlock')||!review();
      const expander=review()?reveal:page?.querySelector('[data-expand]');
      if(page&&expander)expander.textContent=page.querySelector('.mxBlock:not([open])')?'Tout afficher':'Tout masquer';
      previous.disabled=active<=0;
      next.disabled=active>=pages.length-1;
      find('.mxCounter').hidden=lane==='facteurs';
      find('.mxCounter').textContent=pages.length?`${active+1} / ${pages.length}`:'';
      find('[data-lane=revoir] span').textContent=saved.size||'';
      stage.querySelectorAll('[data-lane]').forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.lane===lane)));
      stage.querySelector('.mxActions').hidden=!pages.length;
      stage.style.setProperty('--done',pages.length?((active+1)/pages.length*100)+'%':'0%');
    }
    function activate(index){
      if(index===active||!pages[index])return;
      current()?.classList.remove('mxHere');
      active=index;
      const page=current(),id=page.dataset.sheet;
      page.classList.add('mxHere');
      if(lane==='chapitres'){
        tour.last=id;
        try{localStorage.setItem(tripKey,JSON.stringify(tour))}catch{}
      }else if(lane==='facteurs')lastFactor=id;
      window.EvcPublic.memoPosition(review()?'revoir':page.dataset.alias||id);
      sync();
    }
    function jump(index,focus=false,instant=false){
      const page=pages[index];
      if(!page)return;
      const top=page.offsetTop;
      const motion=!instant&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
      scroll.scrollTo({top,behavior:motion?'smooth':'instant'});
      if(!motion)activate(index);
      if(focus)page.querySelector('h2')?.focus({preventScroll:true});
    }
    function track(){
      frame=0;
      // Sur les fiches longues, garder le repère tant que le texte reste majoritaire.
      const y=scroll.scrollTop+scroll.clientHeight*.46;
      const i=pages.findIndex(p=>p.offsetTop+p.offsetHeight>y);
      if(i!==-1)activate(i);
    }
    function draw(id,at=0){
      lane=id==='revoir'?'revoir':select(id)||id==='facteurs'?'facteurs':'chapitres';
      const factors=comparisons.map(g=>g.ids[0]);
      const subset=review()?[...tour.list.filter(k=>saved.has(k)),...factors.filter(k=>
        saved.has('duo-'+k)||comparison(k).ids.some(subject=>select(subject).blocks.some(b=>saved.has(b.key))))]:
        lane==='facteurs'?factors:tour.list;
      const alias=comparison(id);
      const target=id==='chapitres'?tour.last:id==='facteurs'?lastFactor:alias?.ids[0]||id;
      scroll.innerHTML=subset.length?subset.map(k=>`<div class="mxPage" data-sheet="${k}">${select(k)?factor(comparison(k),saved,review()):chapter(+k.slice(2))}</div>`).join(''):
        '<div class="mxEmpty"><h2 tabindex="-1">Aucun point à revoir</h2><p>Touche « À revoir » sous une fiche ou dans une réponse pour la retrouver ici.</p></div>';
      if(alias)scroll.children[subset.indexOf(target)].dataset.alias=id;
      pages=[...scroll.children].filter(e=>e.classList.contains('mxPage'));active=-1;
      if(pages.length)jump(subset.includes(target)?subset.indexOf(target):Math.min(at,pages.length-1),false,true);
      else {sync();window.EvcPublic.memoPosition('revoir')}
    }
    function toggle(b){
      const key=b.dataset.keep,on=!saved.has(key);
      if(on)saved.add(key);else saved.delete(key);
      let note=on?'Ajouté à « À revoir ».':'Retiré de « À revoir ».';
      try{localStorage.setItem(reviewKey,JSON.stringify([...saved]))}
      catch{note='Stockage indisponible. Ce choix ne vaut que pour cette séance.'}
      if(review()){
        draw('revoir',Math.max(0,active));
        (current()?.querySelector('h2')||find('.mxEmpty h2'))?.focus({preventScroll:true});
      }else{
        b.setAttribute('aria-pressed',String(on));
        b.textContent=on?'À revoir ✓':'À revoir';
        sync();
      }
      announce(note);
    }
    function handleKey(event){
      if(event.altKey||event.metaKey||event.ctrlKey||event.defaultPrevented)return;
      if(event.target.closest('input,textarea,select,[contenteditable=true],[role=dialog]'))return;
      let i;
      if(['ArrowRight','ArrowLeft'].includes(event.key))i=active+(event.key==='ArrowRight'?1:-1);
      else if(event.key==='Home')i=0;
      else if(event.key==='End')i=pages.length-1;
      else if(['ArrowDown','ArrowUp','PageDown','PageUp'].includes(event.key)){
        const sign=['ArrowUp','PageUp'].includes(event.key)?-1:1;
        event.preventDefault();
        scroll.scrollBy({top:sign*scroll.clientHeight*.82,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
        return;
      }else return;
      event.preventDefault();jump(i,true);
    }
    scroll.onscroll=()=>{if(!frame)frame=requestAnimationFrame(track)};
    // Le changement d’orientation ne doit pas faire sauter de chapitre.
    let width=scroll.clientWidth;
    const sizes=new ResizeObserver(()=>{
      if(width!==scroll.clientWidth){width=scroll.clientWidth;jump(active,false,true)}
    });
    sizes.observe(scroll);
    stage.addEventListener('toggle',event=>{
      if(!current()?.contains(event.target))return;
      if(event.target.matches('.mxBlock'))sync();
      if(event.target.matches('.mxAxis'))current().querySelector('[data-test-axes]').textContent=
        current().querySelector('.mxAxis:not([open])')?'Voir les trois':'Me tester';
    },true);
    find('.mxIndex').onchange=event=>{
      const at=pages.findIndex(p=>p.dataset.sheet===event.target.value);
      jump(at,false,true);
    };
    stage.onclick=event=>{
      const b=event.target.closest('button,a');
      if(!b)return;
      const d=b.dataset;
      if(d.paper||d.chapter){
        if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){
          event.preventDefault();
          if(d.paper)sw('annales',{session:d.paper,index:+d.rank});
          else Fiches.choose(+d.chapter);
        }
      }else if(b.hasAttribute('data-test-axes')){
        const rows=b.closest('.mxFactor').querySelectorAll('.mxAxis');
        const show=Array.from(rows).some(row=>!row.open);
        for(const row of rows)row.open=show;
        b.textContent=show?'Me tester':'Voir les trois';
        if(!show)announce('Retrouve les facteurs puis ouvre chaque ligne.');
      }else if(d.lane){
        if(d.lane!==lane)draw(d.lane);
      }else if(d.step)jump(active+Number(d.step),event.detail===0);
      else if(b.hasAttribute('data-shuffle')){
        const before=tour.last;
        tour.list=shuffle(tour.list);
        if(tour.list.length>1&&tour.list[0]===before)tour.list.push(tour.list.shift());
        tour.last=null;draw('chapitres');announce('Nouveau tour en ordre aléatoire.');
      }else if(b.hasAttribute('data-reveal')||b.hasAttribute('data-expand')){
        const page=current(),opening=!!page.querySelector('.mxBlock:not([open])');
        page.querySelectorAll('.mxBlock').forEach(el=>{el.open=opening});
        if(!opening&&review())jump(active,false,true);
        sync();
      }else if(d.keep&&(allKeys.has(d.keep)||validChapter(d.keep)))toggle(b);
    };
    document.addEventListener('keydown',handleKey);
    dispose=()=>{sizes.disconnect();document.removeEventListener('keydown',handleKey);cancelAnimationFrame(frame);clearTimeout(noticeTimer)};
    draw(requested);
  }
  return {mount,unmount,entry,words,printCard,count:()=>marked().size,
    valid:id=>['chapitres','facteurs','revoir'].includes(id)||!!select(id)||validChapter(id)};
})();
