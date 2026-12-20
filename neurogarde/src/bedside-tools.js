/* Matériel et effets visuels attachés aux décisions existantes. L’index du geste
 * est celui de l’option clinique. Aucune étape ni aucun point en plus. */
import {bladderExam} from './instruments.js';
const tools=(model,label,observation)=>({model,label,observation});
const scene=(subject,caption,context,question,options,answer,source='')=>({subject,caption,context,question,options,answer,source});
export const cartSteps={
 heel:{
  2:scene('heelRed','Talon · installation',
   'Une collègue tient la jambe gauche. Choisis comment l’installer au lit entre deux mobilisations.',
   'Quelle installation prend le relais de la main ?',[
    tools('calf','Soutenir le mollet','Un espace est visible entre le talon et le matelas.'),
    tools('foam','Mousse seule','Le talon reposerait à nouveau sur le matelas malgré la protection.'),
    tools('shortPad','Coussin sous le talon','Le coussin concentrerait la pression sur le point déjà lésé.')
   ],'Placer un support sous toute la longueur du mollet pour suspendre le talon gauche. Répartir la charge sans comprimer le tendon d’Achille ni le creux poplité. Contrôler la tolérance et l’absence de contact entre le talon et le lit.','heel'),
  9:scene('sacral','Sacrum · installation','Le sacrum est dégagé pendant le soin. Après la chirurgie, le positionnement est adapté avec l’équipe. Une aide est disponible.',
   'Comment conserver la décharge entre les soins ?',[
    tools('wedge','Repositionner avec aide','Le support maintient la position autorisée avec Emma. Le sacrum est libre.'),
    tools('donut','Bouée en anneau','Les bords de la bouée concentrent la pression sur les tissus voisins.'),
    tools('rub','Friction des bords','Le frottement agresse les berges déjà fragiles.')
   ],'Maintenir le sacrum en décharge par un positionnement individualisé et des mobilisations aidées, sans glissement. Évaluer la douleur avant et après le soin, respecter les précautions de mobilisation et vérifier les nouveaux points d’appui.','pressure')
 },
 sacrum:{
  2:scene('sacral','Sacrum · installation',
   'Le maintien temporaire pour l’examen prend fin. Charles glisse sur le dos et l’appui revient au sacrum. Une aide est disponible.',
   'Comment protéger la zone entre deux soins ?',[
    tools('wedge','Repositionner avec aide','Le support stabilise la position choisie avec Charles. Le sacrum est libéré de l’appui.'),
    tools('donut','Bouée en anneau','Les bords de l’anneau concentrent la pression sur les tissus voisins.'),
    tools('rub','Friction des bords','Le frottement agresse les berges déjà fragiles.')
   ],'Je soulage l’appui par un positionnement individualisé et une mobilisation aidée sans glissement. Je mesure la douleur avant et après le soin.','pressure'),
 },
 footDM:{
  1:scene('sole','Pied diabétique · sensibilité',
   'Léon est assis, sans appui sur la plaie plantaire indolore. La peau est intacte à distance de la plaie et des callosités.',
   'Comment tester la sensibilité protectrice ?',[
    tools('mono','Fil 10 g sur peau saine','Le filament se courbe sur la peau intacte. Léon ne perçoit pas plusieurs contacts testés.'),
    tools('timer','Chronométrer la marche','La marche ne mesure pas directement la sensibilité protectrice. L’appui est suspendu.'),
    tools('monoWound','Fil 10 g dans la plaie','La lésion fausserait la mesure. Le geste est arrêté avant le contact.')
   ],'Monofilament de 10 g, après démonstration et hors de la vue du patient. Tester les sites plantaires prévus sur peau saine, hors plaie, callosité et cicatrice. Appliquer perpendiculairement jusqu’à courbure puis retirer, en environ deux secondes au total. Alterner contacts réels et simulés.','diabetes'),
  2:scene('sole','Pied diabétique · protection',
   'Léon ne perçoit pas plusieurs contacts. Le pied reste chaud. Aucun signe d’infection ni de gravité générale. L’équipe spécialisée est joignable.',
   'Quelle conduite organiser dès maintenant ?',[
    tools('offload','Protéger, décharger et adresser','La plaie est couverte, l’appui évité. Tu obtiens un avis spécialisé pour le lendemain.'),
    tools('timer','Attendre la douleur','Le déficit sensitif rend la douleur peu fiable comme signal d’alerte.'),
    tools('shoe','Marcher en appui','L’appui répété sollicite le bord de la plaie. L’essai de marche est interrompu.')
   ],'Plaie du pied diabétique à risque. Protéger la plaie, maintenir la décharge, évaluer la perfusion, l’infection et la gravité. Organiser ici un avis spécialisé sous 24 à 48 h. Adresser directement aux urgences en cas de gravité ou d’impossibilité de prise en charge rapide.','diabetes'),
  4:scene('coldFoot','Pied diabétique · évolution',
   'Le soir, le pied devient brusquement froid et pâle. La douleur est faible.',
   'Quelle est la priorité ?',[
    tools('phone','Urgence vasculaire','L’équipe d’urgence est prévenue de la modification brutale de couleur et de température.'),
    tools('calendar','Rendez-vous habituel','Le changement brutal de perfusion reste sans évaluation.'),
    tools('shoe','Essai de marche','Le test est interrompu. Un appui supplémentaire exposerait ce pied froid à une lésion.')
   ],'Ischémie aiguë du membre inférieur à suspecter devant le refroidissement et la pâleur brutale du pied. La neuropathie peut atténuer la douleur. Organiser immédiatement une prise en charge vasculaire en urgence, maintenir la décharge et éviter toute compression.','diabetes')
 }
};

// Les objets restent liés à un fait du dossier. Les essais n’administrent
// aucun traitement au personnage tant que la décision n’est pas validée.
const smallMeals=[
 tools('bowls','Petits repas enrichis','Des portions plus petites sont proposées à plusieurs moments et les prises sont notées.'),
 tools('bigMeal','Un grand repas','La quantité proposée en une seule fois dépasse ce que la personne arrive à manger.'),
 tools('empty','Retirer la collation','Une possibilité d’apport disparaît alors que les prises sont déjà insuffisantes.')
];
const support=[
 tools('cup','Verre à portée et aide','Un verre léger est à portée de main. Les volumes effectivement bus sont relevés.'),
 tools('folder','Objectif verbal seul','Le volume annoncé ne garantit ni l’accès au verre ni les prises réelles.'),
 tools('jug','Grande carafe','Le poids de la carafe reste un obstacle pour servir le verre.')
];
const glucose=tools('glucose','Sucre rapide','Le resucrage oral est effectué avec la personne installée et surveillée.');
const repeat=tools('glucose','Resucrer et contrôler','Nouvelle prise de sucre rapide et contrôle programmé. La patiente reste accompagnée.');
const clock=tools('timer','Attendre','L’hypoglycémie persiste. Le simple passage du temps ne garantit pas sa correction.');
const biscuit=tools('biscuit','Biscuit gras seul','L’absorption est trop lente pour corriger rapidement cette hypoglycémie.');
Object.assign(cartSteps,{
 plate:{
  2:scene('meal','Repas · petites quantités','La douleur a diminué. Marie peut avaler sans difficulté, mais elle est vite rassasiée.',
   'Comment adapter les apports ?',smallMeals,
   'Fractionner les prises et enrichir de petites portions en énergie et en protéines pour tenir compte de la satiété précoce. Adapter la présentation aux préférences de Marie, prévoir des collations et une aide, puis relever les ingesta.','food'),
  4:scene('meal','Organisation des prises','Marie garde ses repas et un complément nutritionnel oral est indiqué.',
   'À quel moment proposer le complément ?',[
    tools('supplement','En collation','Le complément est ajouté entre les repas et les prises sont relevées.'),
    tools('empty','À la place du repas','Remplacer le repas peut annuler le gain d’apports attendu.'),
    tools('calendar','Avant la pesée seule','Une prise isolée ne répond pas au déficit quotidien.')
   ],'Proposer le complément nutritionnel oral en collation, à distance des repas, ici au moins deux heures après le repas pour préserver l’appétit. Adapter les goûts et la texture. Tracer les quantités réellement prises.','food'),
  7:scene('drinking','Repas · changement brutal','Pendant la boisson, Marie tousse, puis sa voix devient humide. Elle parle et respire.',
   'Quelle est la première décision ?',[
    tools('pause','Interrompre la prise','Le verre est écarté pendant le contrôle respiratoire et l’évaluation de la déglutition.'),
    tools('bowls','Essayer des textures','Le risque de fausse route persiste. L’essai est interrompu.'),
    tools('straw','Poursuivre à la paille','La paille ne garantit pas la sécurité de la déglutition. Le geste est suspendu.')
   ],'Interrompre immédiatement la prise orale devant la toux et la voix humide. Vérifier la respiration et l’efficacité de la toux, maintenir Marie assise et surveillée. Évaluer la déglutition avant toute reprise et alerter en urgence si la respiration se dégrade.','swallow')
 },
 weight:{
  5:scene('meal','Repas · fatigue','Jean mange moins de la moitié de ses repas depuis trois semaines. Il mâche sans douleur mais s’épuise avant la fin du repas.',
   'Comment commencer ?',[smallMeals[0],tools('vial','Attendre l’albumine','L’attente retarde une intervention alors que la dénutrition est déjà établie.'),smallMeals[1]],
   'Débuter par une alimentation orale enrichie en énergie et en protéines, en petites portions fractionnées. Proposer des collations et une aide au repas, quantifier les ingesta et surveiller le poids et la tolérance.','food')
 },
 sip:{
  1:scene('volume','Verre gradué','Le verre contenait 150 mL au départ. Il en reste 70 mL après la boisson. Rien n’a été renversé.',
   'Quel volume faut-il noter comme bu ?',[
    tools('measure80','80 mL','La différence entre le volume servi et le reste est portée sur la feuille de suivi.'),
    tools('measure150','150 mL','Tu as reporté la quantité servie, alors que le verre n’est pas vide.'),
    tools('measure70','70 mL','Tu as reporté la quantité qui reste dans le verre.')
   ],'Volume réellement bu = volume servi − volume restant = 150 − 70 = 80 mL, en l’absence de perte ou de renversement.'),
  2:scene('access','Au fauteuil','Léonie est vigilante et avale sans problème. Sa carafe est trop lourde et elle ne demande pas à boire.',
   'Quelle mesure prendre au quotidien ?',support,
   'Installer une boisson à portée de main dans un récipient facile à manipuler. Proposer une aide régulière sans attendre la demande. Mesurer les prises sur la journée et les comparer à un objectif hydrique individualisé.','water')
 },
 heat:{
  6:scene('access','Prévention en EHPAD','Après récupération, la déglutition est de nouveau sûre. Fatou a besoin d’aide pour saisir sa boisson.',
   'Comment éviter une nouvelle insuffisance d’apports ?',[support[0],tools('jug','Même volume pour tous','Un volume uniforme ne tient pas compte des pertes et des éventuelles restrictions.'),tools('timer','Attendre la demande','Fatou ne signale pas toujours sa soif. Le verre posé seul reste plein.')],
   'Organiser des propositions régulières de boissons adaptées aux besoins, aux préférences et aux éventuelles restrictions. Laisser le verre accessible et fournir une aide. Tracer les volumes réellement bus et réévaluer les apports et les pertes.','water')
 },
 sugar:{
  1:scene('gly54','Glycémie · domicile','Alice est éveillée, avale sans danger et sa glycémie capillaire est à 0,54 g/L.',
   'Que faire d’abord ?',[tools('glucose','Sucre rapide','Alice est installée au repos. Sa voisine reste auprès d’elle pendant la préparation du resucrage oral.'),tools('vial','Attendre la biologie','La mesure capillaire et les symptômes sont déjà concordants.'),biscuit],
   'Hypoglycémie symptomatique à 0,54 g/L. Installer Alice au repos, rester auprès d’elle et administrer immédiatement du sucre d’absorption rapide par voie orale puisque la vigilance et la déglutition sont conservées.','sugar'),
  5:scene('gly62','Premier contrôle','Quinze minutes plus tard, la glycémie est à 0,62 g/L. Les tremblements diminuent. Alice est toujours vigilante et avale normalement.',
   'Quelle est la suite ?',[repeat,tools('pen','Injecter de l’insuline','L’insuline abaisserait encore la glycémie. L’injection est bloquée.'),tools('door','La laisser seule','L’amélioration des tremblements ne garantit pas la correction de la glycémie.')],
   'Glycémie encore basse à 0,62 g/L malgré l’amélioration clinique. Renouveler les 15 g de sucre rapide par voie orale si la déglutition reste sûre, puis contrôler à 15 minutes. Rester auprès d’Alice et alerter les secours si persistance ou aggravation.','sugar')
 },
 low:{
  1:scene('gly52','Glycémie · après la mesure','André est conscient, répond clairement et avale sans difficulté. La glycémie est à 0,52 g/L.',
   'Quel premier traitement choisir ?',[tools('glucose','15 g de sucre rapide',glucose.observation),tools('bread','Pain seul','L’apport est trop lent en première intention devant ce malaise.'),tools('pen','Glucagon en premier','L’injection n’est pas prioritaire ici. André est éveillé et avale sans risque.')],
   'Hypoglycémie à 0,52 g/L chez André, conscient et capable d’avaler. Administrer immédiatement 15 g de glucides d’absorption rapide par voie orale. Maintenir le repos et la surveillance jusqu’au contrôle clinique et glycémique.','sugar'),
  3:scene('gly58','Glycémie · contrôle','Au contrôle, André est à 0,58 g/L. Il est toujours conscient et avale sans problème.',
   'Que proposer ?',[tools('glucose','Resucrer et contrôler','Le resucrage est renouvelé et la glycémie est de nouveau contrôlée.'),clock,tools('bread','Aliment riche en fibres','La correction serait trop lente avec ce seul aliment.')],
   'Hypoglycémie persistante à 0,58 g/L. Si la déglutition reste sûre, renouveler immédiatement le resucrage oral de 15 g et recontrôler la glycémie après 15 minutes. Solliciter une aide médicale en cas de persistance et alerter immédiatement si aggravation.','sugar')
 },
 swallow:{
  4:scene('longRelease','Médicaments · forme LP','Après un AVC, la déglutition d’Aïcha est altérée. Le pharmacien repère une forme à libération prolongée.',
   'Comment préparer la suite du traitement ?',[
    tools('phone','Vérifier avec la pharmacie','La prise est suspendue le temps de valider la forme et la voie appropriées.'),
    tools('mortar','Écraser en compote','L’écrasement peut provoquer une libération trop rapide du principe actif.'),
    tools('openPill','Ouvrir sans vérifier','La possibilité d’ouvrir une gélule dépend de la spécialité et de son contenu.')
   ],'Vérifier la forme galénique et le RCP avec le pharmacien. Éviter l’écrasement d’une forme à libération modifiée sans autorisation explicite. Faire prescrire une formulation ou une voie compatible avec l’évaluation de la déglutition.','swallow')
 },
 patch:{
  2:scene('patches','Peau · contrôle du traitement','Deux dispositifs de rivastigmine sont en place. Violette présente un malaise, des nausées et un pouls lent.',
   'Que faire immédiatement ?',[
    tools('patchTwo','Retirer les deux, alerter','Les deux dispositifs sont retirés. Une évaluation médicale urgente est en cours.'),
    tools('patchOne','Retirer l’ancien seul','Un dispositif continue de délivrer le médicament malgré les signes de surdosage.'),
    tools('calendar','Conserver les deux','L’exposition au médicament se poursuit. La situation nécessite une action immédiate.')
   ],'Retirer immédiatement les deux dispositifs de rivastigmine et vérifier toute la peau. Ne pas remettre de dispositif. Alerter en urgence devant la bradycardie symptomatique. Surveiller conscience, ventilation, pouls, pression artérielle et ECG.','patch'),
  3:scene('patchRecord','Traitement · relève','Après prise en charge médicale, l’équipe révise sa procédure pour éviter une nouvelle double pose.',
   'Que doit préciser la feuille de suivi ?',[
    tools('folder','Retrait et nouveau site','L’équipe peut vérifier le retrait précédent, la date et le site de la nouvelle pose autorisée.'),
    tools('patchOne','Alterner les épaules','Changer de site ne prouve pas que le dispositif précédent a été retiré.'),
    tools('timer','Heure de pose seule','Il manque la trace du contrôle de la peau et du retrait précédent.')
   ],'Lors d’une reprise décidée par le médecin, vérifier le retrait du dispositif précédent et choisir un nouveau site sur peau saine. Consigner dosage, dates, heures, sites de pose et de retrait. Contrôler qu’un seul dispositif est en place.','patch')
 },
 p1:{
  1:scene('bladder','Au lit · bas-ventre','André désigne le bas du ventre. Pas de miction depuis hier. Les fonctions vitales ont été contrôlées.',
   'Quel geste oriente immédiatement le diagnostic ?',[
    tools('scan','Examen et écho vésicale','La mesure au lit montre une vessie très remplie.'),
    tools('vial','Culture d’urine','Le prélèvement ne renseigne pas sur le volume contenu dans la vessie.'),
    tools('folder','Bilan rénal seul','Ce bilan peut être utile mais ne localise pas un obstacle à la vidange.')
   ],bladderExam,'urine')
 },
 anti:{
  4:scene('bag','Après drainage','La poche se remplit très vite après levée de l’obstacle. Suzanne est surveillée.',
   'Que faut-il suivre ?',[
    tools('chart','Diurèse, tension et ions','La diurèse horaire et la pression sont tracées. Le bilan hydrique et les électrolytes sont surveillés.'),
    tools('volume','Volume initial seul','Le volume de la première vidange ne reflète pas les pertes qui suivent.'),
    tools('vial','Couleur des urines','La couleur seule ne quantifie ni la diurèse ni les pertes d’électrolytes.')
   ],'Rechercher une polyurie après levée de l’obstacle. Surveiller diurèse horaire, pression artérielle, fréquence cardiaque, bilan des entrées et sorties, créatininémie et ionogramme. Réévaluer les apports pour prévenir hypovolémie et troubles ioniques.','urine')
 }
});
export function cartFor(c,index){
 const config=cartSteps[c?.id]?.[index];
 if(!config||!['act','exam'].includes(c.steps[index]?.kind)||c.steps[index].opts?.length!==3)return;
 return config;
}

// Ces répliques n'apparaissent qu'après la décision. Elles décrivent
// l'action en cours. Les demandes et le corrigé restent séparés.
const cartClips={
 heelRed:['Le mollet est soutenu','Le talon reste libre'],
 sacral:['Repositionnement avec aide','Le sacrum est déchargé'],
 mono:['Exemple sur un site sain','Le filament se courbe au contact','Léon ne perçoit pas le contact simulé'],
 offload:['Plaie protégée, sans remise en appui','Prise de contact avec l’équipe spécialisée'],
 coldFoot:['Pas de remise en charge','Appel en urgence pour le pied froid et pâle'],
 bowls:['Le grand plat est retiré','De petites portions enrichies sont servies'],
 supplement:['Le repas est maintenu','Un complément est prévu à distance du repas'],
 drinking:['La prise est interrompue','Le verre est écarté'],
 volume:['Volume servi et fond du verre','Inscription du volume réellement bu'],
 access:['Le verre est rapproché','La personne peut le saisir avec aide'],
 gly54:['Mise au repos et surveillance','Préparation du resucrage oral'],
 glucose:['Resucrage oral en sécurité','Surveillance et nouveau contrôle'],
 gly62:['Nouveau resucrage oral','Contrôle après un nouvel intervalle de surveillance','Le repas est disponible'],
 longRelease:['Prise suspendue, gélule intacte','Appel au pharmacien'],
 patches:['Alerte médicale et retrait du premier patch','Retrait du deuxième patch','Vérification des deux sites et surveillance'],
 patchRecord:['Contrôle du retrait précédent','Date et heure de pose','Identification du site'],
 bag:['Lecture de la diurèse','Inscription et surveillance du bilan hydrique']
};
export const bedsideSequence=({subject,options})=>cartClips[subject]||cartClips[options[0].model]||[];
