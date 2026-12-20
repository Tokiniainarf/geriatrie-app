// Indices de programme.js conservés pour les sauvegardes et les révisions ciblées.
// Chaque libellé court désigne un geste sur un objet. Le dossier garde le texte long.
export const sourcesFloor={
 pouls:['NHS · Pouls radial au poignet','https://collingwoodsurgery.nhs.uk/collingwood/common-questions/accidents-first-aid-and-treatmentshow-do-i-check-someones-pulse'],
 tcl:['SFMU et SFAR · Traumatisme crânien léger de l’adulte','https://sfar.org/prise-en-charge-des-patients-presentant-un-traumatisme-cranien-leger-de-ladulte/'],
 tete:['NICE NG232 · Traumatisme crânien, interrogatoire et facteurs de risque','https://www.nice.org.uk/guidance/ng232/chapter/recommendations'],
 secours:['Assurance Maladie · Suspicion de fracture de hanche','https://www.ameli.fr/assure/sante/themes/fracture-col-femur/symptomes-diagnostic'],
 chute:['HAS · Gravité et bilan après une chute','https://www.has-sante.fr/jcms/c_793371/'],
 hanche:['NICE CG124 · Fracture de hanche','https://www.nice.org.uk/guidance/cg124/chapter/recommendations'],
 muscle:['AAST · Rhabdomyolyse après compression','https://tsaco.bmj.com/content/7/1/e000836'],
 potassium:['UK Kidney Association · ECG et monitorage, juillet 2026','https://guidelines.ukkidney.org/wp-content/uploads/2026/06/FINAL-VERSION-UKKA-CLINICAL-PRACTICE-GUIDELINE-MANAGEMENT-OF-HYPERKALAEMIA-IN-ADULTS-UPDATED-JULY-2026.pdf#page=64'],
 urgence:['Resuscitation Council UK · Hyperkaliémie','https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/special-circumstances-guidelines'],
 alerte:['CNSA · La téléassistance à domicile','https://www.pour-les-personnes-agees.gouv.fr/vivre-a-domicile/beneficier-d-aide-a-domicile/la-teleassistance'],
 suite:['NICE NG249 · Évaluation et prévention des chutes','https://www.nice.org.uk/guidance/ng249/chapter/Recommendations/']
};
export const story=[
 {
  place:'Salon · 8 h',ask:'Que fais-tu en premier ?',
  context:'Élise, 91 ans, vient d’être retrouvée au sol. « J’ai mal à la hanche… » La voisine appelle le 15.',
  objects:['kit','chair','cuff'],labels:['Évaluer au sol','Relever à deux','Prendre la TA debout'],
  cue:'Élise répond et respire normalement. Elle reste au sol, sous surveillance.',
  risks:['La voisine arrête le geste sur consigne du 15. Une fracture est possible, même avec de l’aide.','La mise debout est écartée. La douleur de hanche impose de différer le test.'],
  why:'Devant une suspicion de fracture de hanche, tout essai de marche peut déplacer une lésion. Le 15 ou le 112 est alerté sans délai.',
  refs:['secours','chute']
 },
 {
  place:'Salon · Appel au 15',ask:'Que précises-tu au médecin régulateur ?',
  context:'L’adresse, la conscience et la respiration ont été précisées. Élise aurait chuté hier soir. Elle décrit une douleur de l’aine droite.',
  objects:['phone','identity','walker'],labels:['Circonstances et risques','Âge seul','Essai d’appui'],
  cue:'Les secours sont en route. La voisine couvre Élise et reste en ligne.',
  risks:['Le régulateur redemande les circonstances et les signes de gravité.','Le régulateur interrompt le test. L’appui pourrait aggraver une lésion.'],
  why:'Ne pas attendre d’avoir tous les renseignements pour alerter. Signaler les incertitudes et compléter la transmission au fur et à mesure.',
  refs:['secours','chute']
 },
 {
  place:'Salon · Examen',ask:'Examine Élise sans la déplacer.',
  context:'Observe les quatre zones et interroge Élise. La voisine reste en ligne avec le 15.',
  objects:['head','pulse','hip','foot'],labels:['Tête','Thorax','Hanche','Pied'],
  cue:'La douleur de l’aine, le raccourcissement et la rotation externe font suspecter une fracture.',
  why:'L’absence de plaie visible n’exclut pas un traumatisme crânien. Transmettre au 15 les incertitudes sur le choc, la perte de connaissance, l’amnésie et les antithrombotiques. Réévaluer la conscience et la respiration. Vérifier l’ordonnance sans retarder les secours.',
  refs:['tcl','tete','secours','chute','pouls']
 },
 {
  place:'Urgences · Imagerie',ask:'Quel examen demandes-tu pour sa hanche ?',
  context:'Après transport et analgésie, la douleur de l’aine droite persiste. L’équipe évalue en parallèle le risque de traumatisme crânien.',
  objects:['xray','bone','probe'],labels:['Radio hanche et bassin','Densitométrie','Écho veineuse'],
  cue:'La radiographie confirme une fracture du col fémoral droit. L’équipe d’orthogériatrie est prévenue.',
  risks:['L’évaluation de la fragilité osseuse viendra ensuite. La fracture reste à documenter.','La demande d’échographie est réorientée. Elle ne permet pas d’écarter une fracture.'],
  why:'Les radiographies sont prioritaires. Si elles sont négatives malgré une suspicion persistante, privilégie l’IRM, ou envisage le scanner si l’IRM est indisponible dans les 24 h ou contre-indiquée.',
  refs:['secours','hanche']
 },
 {
  place:'Urgences · Surveillance',ask:'Quelles complications cherches-tu maintenant ?',
  context:'Pendant le bilan de la fracture, Élise se souvient être tombée vers 22 h. Elle est restée près de dix heures au sol.',
  objects:['samples','bone','glasses'],labels:['Muscle, rein, peau et froid','Fragilité osseuse','Vision et équilibre'],
  cue:'Les urines sont rares. L’équipe contrôle aussi les points d’appui, la température et l’hydratation.',
  risks:['La prévention des fractures ne dépiste pas une atteinte aiguë de compression.','Le bilan de l’équilibre est reporté. Une complication aiguë pourrait passer inaperçue.'],
  why:'Recherche rhabdomyolyse, atteinte rénale, hypothermie et lésions de pression. Le bilan des causes et la prévention restent nécessaires.',
  refs:['chute','muscle']
 },
 {
  place:'Urgences · Prélèvements',ask:'Quels trois groupes retiens-tu pour le bilan de compression ?',
  context:'Tu peux retirer un choix. Le troisième groupe sélectionné déclenche l’envoi.',
  labels:['CPK','Urée, créat. et diurèse','Ions dont K⁺','Vit. D et densito.','Électrophorèse','INR sans indication'],
  cue:'CPK 4 800 UI/L · Créatinine 156 µmol/L (82 auparavant) · Diurèse basse. Kaliémie en cours.',
  why:'Après un séjour prolongé au sol, recherche une atteinte musculaire et rénale. Contrôle le potassium et surveille la diurèse. Ce bilan ciblé ne remplace pas le bilan préopératoire.',
  refs:['chute','muscle']
 },
 {
  place:'Urgences · Résultats',ask:'Quelle hypothèse signales-tu en priorité ?',
  context:'CPK 4 800 UI/L, créatinine passée de 82 à 156 µmol/L et urines rares après la compression.',
  objects:['samples','weights','meal'],labels:['Rhabdomyolyse','Sarcopénie','Dénutrition certaine'],
  cue:'L’équipe suit le rein et les électrolytes. Le laboratoire rappelle pour la kaliémie.',
  risks:['Une perte chronique de force n’explique pas ce tableau aigu après compression.','Ces résultats ne suffisent pas à diagnostiquer une dénutrition.'],
  why:'Les CPK très élevées après immobilisation prolongée évoquent une rhabdomyolyse. L’augmentation de créatinine et l’oligurie alertent sur une atteinte rénale.',
  refs:['muscle']
 },
 {
  place:'Urgences · Alerte biologique',ask:'K⁺ à 6,6 mmol/L confirmé. Quelle priorité ?',
  context:'Le pouls paraît régulier. L’équipe a déjà commencé l’évaluation urgente dès la première alerte du laboratoire.',
  objects:['ecg','calendar','drip'],labels:['Alerte, ECG et traitement','Contrôle demain','Remplissage seul'],
  cue:'L’équipe intervient, réalise l’ECG à 12 dérivations, installe le monitorage continu et traite l’hyperkaliémie.',
  risks:['L’alerte reste active. Attendre demain exposerait à un trouble du rythme grave.','La perfusion seule ne traite pas cette urgence et expose à la surcharge en cas d’oligurie.'],
  why:'Une kaliémie confirmée à 6,6 mmol/L impose une prise en charge urgente même sans signe ECG. Surveille le rythme et contrôle la kaliémie après traitement.',
  refs:['potassium','urgence']
 },
 {
  place:'Service · Entretien',ask:'Que demandes-tu à la voisine ?',
  context:'Après stabilisation, avec l’accord d’Élise, tu échanges avec sa voisine venue lui rendre visite. La cause de la chute reste inconnue.',
  objects:['neighbor','shoe','clipboard'],labels:['Malaise, choc et horaires','Chaussures seules','Son diagnostic'],
  cue:'À 8 h, elle me répondait. Je n’ai pas vu la chute.',
  risks:['Les chaussures ne prouvent pas que la patiente a glissé. Le malaise reste à explorer.','La voisine n’a pas assisté à la chute. Son interprétation ne suffit pas.'],
  why:'Distingue les faits observés des hypothèses. Recherche malaise, perte de connaissance, choc crânien et horaires. Poursuis le bilan étiologique avec Élise et l’équipe.',
  refs:['chute','suite']
 },
 {
  place:'Retour à domicile',ask:'Comment limiter le risque de rester au sol ?',
  context:'Après l’opération et la réadaptation, Élise retrouve son salon. Elle vit seule et veut garder son autonomie.',
  objects:['alarm','walker','pills'],labels:['Alerte portée et aides','Retirer le cadre','Renouveler sans bilan'],
  cue:'Élise teste le médaillon de téléassistance. Le centre répond. La rééducation et le suivi sont organisés.',
  risks:['Le kiné conserve l’aide adaptée. La retirer ou limiter les sorties pourrait réduire l’autonomie.','L’ordonnance seule ne permet pas d’appeler à l’aide. L’équipe programme une revue des traitements.'],
  why:'Teste avec elle une alerte accessible et organise les aides. Personnalise la réadaptation, la revue des médicaments, la prévention des fractures et l’adaptation du logement.',
  refs:['chute','suite','hanche','alerte']
 }
];

// Propositions de rédaction pour les dix étapes, séparées des nouvelles du patient.
export const floorAnswers=[
 ['Évaluer immédiatement la conscience et la respiration.','Rechercher une douleur et une lésion traumatique sans relever la patiente. Maintenir la surveillance avec le 15.'],
 ['Préciser l’heure supposée, le mécanisme s’il est connu et la durée au sol.','Signaler la douleur inguinale droite et toute suspicion de choc crânien ou de malaise. Préciser les traitements connus et les informations manquantes.'],
 ['Patiente éveillée, respiration libre, pouls radial présent. Pas de plaie visible. Choc crânien et perte de connaissance non exclus. Traitements à confirmer.','Douleur inguinale droite, raccourcissement et rotation externe du membre inférieur droit. Pouls distal et sensibilité conservés.'],
 ['Demander en urgence des radiographies du bassin et de la hanche droite.'],
 ['Rechercher une rhabdomyolyse et une atteinte rénale aiguë.','Dépister une hypothermie, des lésions de pression et une déshydratation.'],
 ['Créatine kinase (CPK).','Urée et créatinine, avec surveillance de la diurèse.','Ionogramme sanguin avec kaliémie.'],
 ['Suspecter une rhabdomyolyse de compression avec retentissement rénal probable.','Immobilisation prolongée, CPK à 4 800 UI/L, créatinine presque doublée et oligurie.'],
 ['Alerter immédiatement devant cette hyperkaliémie sévère. Réaliser un ECG à 12 dérivations et instaurer une surveillance cardiaque continue.','Traiter sans attendre selon le protocole d’urgence et contrôler la kaliémie.'],
 ['Préciser la dernière heure où Élise a été vue en bonne santé, l’heure de découverte et son état à ce moment.','Demander si un malaise, une perte de connaissance ou un choc ont été observés. Distinguer les faits des suppositions.'],
 ['Proposer et tester avec Élise un dispositif d’alerte porté et utilisable au sol.','Organiser des passages et une réadaptation adaptés à son autonomie et à son logement.']
];

// Les nouvelles observations cliniques alimentent aussi la copie, le bilan et la révision.
export function enrichFloor(c){
 if(c.id!=='floor')return c;
 const steps=c.steps.map((s,i)=>{
   const a=story[i];
   return {...s,evc:floorAnswers[i],ask:a.ask,context:a.context,why:a.why,event:a.cue,
     ...(i===2?{hint:'Examine de la tête aux pieds sans provoquer de mouvement.'}:{}),
     ...(i===7?{hint:'Un pouls régulier ne suffit pas pour écarter un risque rythmique.'}:{}),
     ...(i===8?{hint:'La personne qui a découvert Élise a-t-elle assisté à la chute ?'}:{}),
     ...(i===9?{hint:'Comment appeler à l’aide depuis le sol ?'}:{})};
 });
 return {...c,steps,
   memo:['Alerter et évaluer sans relever devant la suspicion de fracture. Assurer l’analgésie et confirmer par imagerie.',
    'Après la nuit au sol, rechercher les lésions de pression, le refroidissement, la rhabdomyolyse et le retentissement rénal.',
    'Traiter en urgence l’hyperkaliémie sévère sous surveillance cardiaque. Après stabilisation, explorer la cause et sécuriser le retour.'],
   brief:'Élise a été retrouvée au sol à 8 h, consciente, avec une douleur de hanche. La voisine appelle le 15.'};
}
