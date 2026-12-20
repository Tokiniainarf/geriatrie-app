// Synthèses pédagogiques des seuls faits recueillis dans les dossiers fictifs.
// Le joueur doit encore choisir le diagnostic ou la conduite à tenir.
const summaries={
 p4:'Lorazépam chaque soir depuis neuf mois. Somnolence et instabilité au lever. Anxiété améliorée, souhait de réduire les prises.',
 p3:'Pas d’apnée connue, de myasthénie ni d’insuffisance respiratoire ou hépatique sévère rapportée. Aucun autre sédatif. Huit heures de repos possibles et lever accompagné.',
 p6:'Priorité de Fatou, retrouver le plaisir de manger. Diurétique toujours pris, indication à réévaluer. Proche disponible tous les jours.',
 p0:'Peur à l’approche du soignant depuis plusieurs semaines, malgré une adaptation de la toilette. Pas de modification récente de l’attention selon le proche.',
 p12:'Sous neuroleptique, température de 39,6 °C, troubles du contact, sueurs, tachycardie à 129/min et pression artérielle instable.',
 p2:'Alitement et perte d’autonomie depuis deux mois. Pas d’idée de mort exprimée ni d’antécédent évocateur de manie à cet entretien.',
 p7:'Hallucinations visuelles persistantes et angoissantes avec insomnie. Attention habituelle selon le proche. Bilan aigu négatif et traitement antiparkinsonien déjà ajusté.',
 p9:'Antécédent de manie hospitalisée et prédominance d’épisodes dépressifs. Trouble bipolaire de type I, sans épisode aigu actuellement.',
 p8:'Dépression sévère, sans danger suicidaire immédiat ni manie retrouvés. Apports réduits de moitié, perte de 3 kg, marche autonome. Souhait de poursuivre les entretiens et de débuter un traitement.',
 quiet:'Rupture avec l’état habituel depuis le petit déjeuner. Inattention au décompte et fluctuation de la vigilance avec somnolence.',
 agitation:'Gémissements, grimace et protection de la hanche opérée pendant le soin. Apaisement au repos. Douleur non chiffrable par la patiente.',
 stool:'Pas de selle normale depuis plusieurs jours, gaz conservés. Abdomen souple sans défense. Selles très dures dans l’ampoule rectale.',
 trauma:[
  'À 8 h 10, ouverture spontanée des yeux, parole orientée, exécution des ordres et maintien des deux bras. Pupilles symétriques et réactives.',
  'À 8 h 30, ouverture des yeux à la voix, parole confuse, ordres exécutés. Chute du bras gauche et mydriase droite peu réactive, nouvelles depuis le premier examen.'
 ],
 plate:'Plaie gingivale au contact de la prothèse et douleur à la mastication. Viande laissée, purée consommée. Pas de signe de fausse route au bilan.',
 bmi:'Perte de poids involontaire de 75 à 69 kg en un mois, sans œdème. Apports divisés par deux depuis deux semaines.',
 heat:'Vigilance fluctuante, fausses routes récentes rapportées, aucun essai oral. Perfusion conservée, glycémie à 1,06 g/L.',
 loss:'Extrémités froides et marbrées, recoloration cutanée lente et diurèse très diminuée pendant la prise en charge du choc.',
 sodium:'Ouverture des yeux à la voix, exécution lente d’une consigne puis réendormissement. Pas de convulsion constatée pendant cet examen.',
 fluid:'Dyspnée limitant la parole, orthopnée, fréquence respiratoire à 24/min. Crépitants aux deux bases et œdèmes symétriques prenant le godet.',
 murmur:'Dyspnée et sensation de perte de connaissance imminente à l’effort, améliorées au repos. Souffle systolique maximal à la base, irradiant vers les carotides.',
 pe:'Dyspnée récente avec douleur inspiratoire et mollet gauche augmenté de volume. Tachycardie à 116/min, pression artérielle conservée.',
 lung:'Seize inspirations en 30 secondes avec effort et parole limitée à quelques mots. Crépitants à droite et opacité basale droite à l’imagerie.',
 sepsis:'Recoloration toujours lente, doigts froids et altération du contact malgré la prise en charge en cours.',
 memory:[
  'Gêne auditive avec appareil déchargé. Préparation du pilulier et règlement des factures repris par la fille.',
  'Toilette et préparation du café préservées. Erreurs progressives de paiement sur un an et répétition des questions. Pas de fluctuation récente rapportée.'
 ],
 kidney:'Diurèse basse confirmée, sans voussure sus-pubienne palpable. Vessie peu remplie à l’échographie.',
 knee:'Genou chaud, gonflé avec épanchement et douleur majeure au moindre mouvement rapportée par la patiente. Pied chaud et pouls distal présent.',
 fracture:'Éveillée, respiration libre, pouls radial présent. Pas de choc crânien ni de perte de connaissance rapportés, traitement à confirmer. Douleur inguinale droite, raccourcissement et rotation externe. Pouls et sensibilité distaux conservés.',
 home:'Toilette et transfert lit-fauteuil autonomes avant l’épisode. Aide humaine nécessaire pour les deux activités actuellement.',
 will:'Le patient ne peut exprimer sa volonté malgré les aides. Pas de directives anticipées retrouvées après recherche. Sa sœur est désignée personne de confiance par écrit.',
 comfort:'Crispation du visage et geste de protection au début du soin, apaisement à l’arrêt. Intensité de la douleur non chiffrable par la patiente.',
 haldrop:'Halopéridol en gouttes prévu, aucune dose administrée. Maladie de Parkinson confirmée sous lévodopa.',
 bottle:'Lexomil à 6 mg par comprimé quadrisécable. Difficulté à émerger le matin, prise le soir et pilulier préparé par le patient. Quantité à reconstituer.',
 anti:'Agitation, besoin d’uriner avec émissions quasi nulles depuis la veille. Masse sus-pubienne douloureuse. Volume vésical estimé à 820 mL.',
 mood:'Projet suicidaire annoncé pour le soir même, avec accès au moyen envisagé et isolement prévisible au domicile. Danger imminent.',
 adjust:'Amélioration fonctionnelle partielle, perte d’intérêt, fatigue et insomnie persistantes. Pas de projet suicidaire exprimé. Prises régulières et nausées résolues.',
 resist:'Sertraline arrêtée à dix jours pour intolérance. Escitalopram à 10 mg/j depuis huit semaines sans amélioration. Prises vérifiées, sans excitation rapportée.',
 pump:'Dyspnée restant insupportable malgré les soins optimisés. Douleur contrôlée. Le patient souhaite si possible rester en mesure de parler à son fils.',
 wardfall:[
  'Pas de choc crânien rapporté ni de plaie visible, visage et parole habituels. Respiration libre, pouls régulier, pas de déformation du bassin. Sensibilité plantaire diminuée et chaussons ouverts.',
  'Voile noir au lever sans perte de connaissance, deux minutes au sol. Insuline, thiazidique et zolpidem récent avec somnolence matinale. Pas d’anticoagulant rapporté.'
 ],
 dressing:'Perte cutanée de pleine épaisseur avec graisse visible, sans exposition de muscle, tendon ou os. Exsudat abondant, saignement ponctuel et berges humides. Pas de signe clinique d’infection.',
 mixed:[
  'Désorientation et inattention nouvelles depuis midi, vigilance fluctuante et discours désorganisé. Oublis préexistants, orientation habituellement conservée.',
  'Attention fluctuante sans asymétrie faciale nouvelle. Muqueuses sèches et faibles apports. Ventre souple sans globe à l’échographie. Pouls régulier à 95/min sans marbrures.'
 ],
 sugar:'Malaise avec sueurs, tremblements et faim. Glycémie capillaire à 0,54 g/L. Patiente consciente avec déglutition évaluée comme sûre.',
 metformin:'Vomissements avec apports liquides très faibles, diurèse réduite depuis la veille. Metformine poursuivie jusqu’au matin.',
 fragileDM:'Épisodes matinaux de sueurs et confusion améliorés au petit déjeuner. Dîners souvent sautés, glycémies matinales entre 0,52 et 0,61 g/L. Aujourd’hui asymptomatique à 1,05 g/L.',
 footDM:'Plaie sous une callosité de l’avant-pied droit, sans pus ni rougeur diffuse. Pied chaud, pouls perçus, sans nécrose visible. Chaussures étroites et semelle déformée.'
};
export function synthesis(c,s){
 if(!s.entries)return '';
 if(s.evc)return s.evc.join(' ');
 const text=summaries[c.id];
 if(Array.isArray(text))return text[c.steps.filter(x=>x.entries).indexOf(s)];
 return text||s.entries.map(e=>e[2]).join(' ');
}
