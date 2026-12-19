/* Matériel et effets visuels attachés aux décisions existantes. L’index du geste
 * est celui de l’option clinique. Aucune étape ni aucun point en plus. */
const tools=(model,label,observation)=>({model,label,observation});
const scene=(subject,caption,context,question,options,answer,source='')=>({subject,caption,context,question,options,answer,source});
export const cartSteps={
 dressing:{
  2:scene('exudate','Trochanter · soin initial',
   'Le pansement retiré est saturé. Le fond suinte beaucoup, avec quelques points de saignement. La perfusion est satisfaisante.',
   'Quel pansement utiliser en premier parmi ces trois produits ?',[
    tools('alginate','Alginate de calcium','Les fibres absorbent l’exsudat. La couverture secondaire est en place.'),
    tools('gel','Hydrogel','L’apport d’eau s’ajoute à un écoulement déjà abondant.'),
    tools('film','Film seul','Du liquide reste sous le film. Les berges risquent de macérer.')
   ],'Je propose un alginate de calcium pour absorber l’exsudat et aider à contrôler le petit saignement, avec une couverture secondaire adaptée.','dressings'),
  3:scene('granulation','Trochanter · réévaluation',
   'Le fond est rouge et bourgeonnant. L’exsudat a diminué mais reste modéré. La peau des berges se déchire facilement.',
   'Quel matériel choisir pour le prochain soin ?',[
    tools('foam','Mousse à contact doux','La mousse couvre la plaie. Sa face de contact limite le traumatisme au retrait.'),
    tools('gel','Hydrogel','Le fond est déjà humide. L’ajout de gel expose les berges à la macération.'),
    tools('gauze','Compresse sèche','Une compresse sèche en contact direct peut adhérer au bourgeon et le léser au retrait.')
   ],'Je choisis un hydrocellulaire absorbant avec une face de contact atraumatique et une fixation qui respecte la peau fragile.','dressings'),
  4:scene('fibrin','Autre plaie · fond sec',
   'La plaie est bien perfusée, sèche, couverte de fibrine adhérente, sans signe d’infection. Une détersion autolytique est indiquée.',
   'Quel produit peut favoriser cette détersion ?',[
    tools('gel','Hydrogel','Le gel humidifie la fibrine. Une couverture secondaire protège la zone.'),
    tools('alginate','Alginate sec','Le lit sec ne fournit pas assez d’exsudat pour gélifier ces fibres.'),
    tools('powder','Poudre absorbante','Le produit absorbe l’humidité résiduelle. La fibrine reste sèche.')
   ],'J’applique un hydrogel sur la zone sèche pour réhydrater la fibrine, puis un pansement secondaire adapté. Je protège les berges et je réévalue.','dressings'),
  5:scene('epithelium','Autre plaie · fermeture',
   'La perte de substance est superficielle et propre, en voie d’épidermisation. Très peu de liquide. La peau périphérique tolère les adhésifs.',
   'Quelle protection proposer parmi ces options ?',[
    tools('colloid','Hydrocolloïde mince','La surface est protégée par une couche mince, sans comblement.'),
    tools('alginate','Alginate tassé','Le lit est peu exsudatif et il n’y a pas de cavité à combler.'),
    tools('gel','Gel épais sur les bords','L’humidité en excès risque de fragiliser la peau saine.')
   ],'Un hydrocolloïde mince est envisageable pour protéger la plaie peu exsudative en cours d’épidermisation. Je contrôle la tolérance de l’adhésif.','dressings'),
  6:scene('eschar','Talon opposé · perfusion',
   'Plaque noire sèche, adhérente, sans écoulement. Le pied est froid et les pouls ne sont pas perçus.',
   'Que faire de cette plaque ?',[
    tools('dryShield','Protéger à sec et alerter','Le talon est libéré de l’appui. La plaque reste intacte pendant l’évaluation urgente.'),
    tools('gel','Ramollir au gel','La perfusion du pied est incertaine. Le soin est interrompu avant de ramollir la plaque.'),
    tools('scissors','Déterger aussitôt','Le pied est froid. Retirer la plaque ici risquerait de créer une plaie qui ne cicatrise pas.')
   ],'Je supprime l’appui et protège la plaque au sec, sans la ramollir ni la déterger. Je demande une évaluation vasculaire urgente devant les signes d’ischémie.','eschar')
 },
 heel:{
  2:scene('heelRed','Talon · installation',
   'Peau intacte, rougeur persistante après relâchement. Emma doit rester au lit pour l’instant.',
   'Comment installer la jambe ?',[
    tools('calf','Soutenir le mollet','Un espace est visible entre le talon et le matelas.'),
    tools('foam','Couvrir sans déplacer','Le talon reste comprimé sur le matelas malgré la protection.'),
    tools('rub','Masser la zone','La friction sollicite les tissus déjà fragilisés. Le geste est interrompu.')
   ],'Je mets le talon en décharge complète en répartissant l’appui sur le mollet, sans pression sur le tendon d’Achille ni le creux poplité.','heel'),
  5:scene('heelBlister','Talon · contrôle',
   'Une phlyctène séreuse intacte est apparue. Le support doit être réajusté. Le genou reste en légère flexion.',
   'Quelle installation laisse le talon libre ?',[
    tools('calf','Sous le mollet','Le contrôle visuel confirme l’absence de contact entre le talon et le matelas.'),
    tools('shortPad','Coussin sous le talon','Le poids de la jambe reste concentré sur la phlyctène.'),
    tools('cloth','Drap plié sous la bulle','Le pli crée une zone de pression localisée sous la lésion.')
   ],'Je soutiens le mollet sur sa longueur, vérifie que le talon ne touche aucun support et contrôle régulièrement la peau et la position.','heel')
 },
 sacrum:{
  2:scene('sacral','Sacrum · installation',
   'La peau est ouverte au sacrum. Charles a mal lorsqu’il glisse dans le lit. La mobilisation assistée est possible.',
   'Comment protéger la zone entre deux soins ?',[
    tools('wedge','Repositionner avec aide','Le support stabilise la position choisie avec Charles. Le sacrum est libéré de l’appui.'),
    tools('donut','Bouée en anneau','Les bords de l’anneau concentrent la pression sur les tissus voisins.'),
    tools('rub','Friction des bords','Le frottement agresse les berges déjà fragiles.')
   ],'Je soulage l’appui par un positionnement individualisé et une mobilisation aidée sans glissement. Je mesure la douleur avant et après le soin.','pressure'),
  5:scene('infection','Sacrum · nouvel examen',
   'Charles a de la fièvre. Depuis le dernier soin, la zone chaude et rouge dépasse le bord qui avait été repéré.',
   'Quel geste prioriser maintenant ?',[
    tools('phone','Alerte médicale','L’équipe médicale est prévenue. Les constantes et l’extension locale sont transmises.'),
    tools('foam','Refaire et attendre','L’extension de la rougeur et la fièvre persistent malgré le changement de couverture.'),
    tools('folder','Classer sans suite','Les signes généraux et l’extension locale restent inexpliqués.')
   ],'Je demande une évaluation médicale urgente. Je recherche une infection des tissus voisins, des signes de sepsis et une défaillance d’organe.','pressure')
 },
 footDM:{
  1:scene('sole','Pied diabétique · sensibilité',
   'La décharge a commencé. Léon ne ressent pas sa plaie plantaire. La peau est intacte à distance de la plaie et des callosités.',
   'Comment tester la sensibilité protectrice ?',[
    tools('mono','Fil 10 g sur peau saine','Le filament se courbe sur la peau intacte. Léon ne perçoit pas plusieurs contacts testés.'),
    tools('timer','Chronométrer la marche','La marche ne mesure pas directement la sensibilité protectrice. L’appui est suspendu.'),
    tools('monoWound','Fil 10 g dans la plaie','La zone lésée ne permet pas une mesure fiable. Le geste est arrêté avant le contact.')
   ],'Je teste la sensibilité protectrice au monofilament de 10 g sur les sites plantaires prévus, hors plaie, callosité et cicatrice. Les réponses sont comparées selon le protocole.','diabetes'),
  2:scene('sole','Pied diabétique · protection',
   'Léon ne perçoit pas plusieurs contacts. Pas de signe actuel d’ischémie aiguë, d’infection profonde ni de gravité générale.',
   'Quelle conduite organiser dès maintenant ?',[
    tools('offload','Décharger et adresser','Le pied est protégé sans appui sur la plaie. L’équipe spécialisée est contactée.'),
    tools('timer','Attendre la douleur','Le déficit sensitif rend la douleur peu fiable comme signal d’alerte.'),
    tools('shoe','Marcher en appui','L’appui répété sollicite le bord de la plaie. L’essai de marche est interrompu.')
   ],'Je mets la plaie en décharge immédiate, la protège et contacte sans délai l’équipe spécialisée pour une prise en charge rapide. J’évalue aussi perfusion et infection.','diabetes'),
  4:scene('coldFoot','Pied diabétique · évolution',
   'Le soir, le pied devient brusquement froid et pâle. La douleur est faible.',
   'Quelle est la priorité ?',[
    tools('phone','Urgence vasculaire','L’équipe d’urgence est prévenue de la modification brutale de couleur et de température.'),
    tools('calendar','Rendez-vous habituel','Le changement brutal de perfusion reste sans évaluation.'),
    tools('shoe','Essai de marche','Le test est interrompu. Un appui supplémentaire exposerait ce pied froid à une lésion.')
   ],'Je suspecte une ischémie aiguë et j’organise immédiatement une évaluation vasculaire en urgence, sans mise en charge ni attente d’une douleur.','diabetes')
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
   'Je fractionne et enrichis les repas, propose une aide et des collations et relève les quantités réellement prises.','food'),
  4:scene('meal','Organisation des prises','Marie garde ses repas et un complément nutritionnel oral est indiqué.',
   'À quel moment proposer le complément ?',[
    tools('supplement','En collation','Le complément est ajouté entre les repas et les prises sont relevées.'),
    tools('empty','À la place du repas','Remplacer le repas peut annuler le gain d’apports attendu.'),
    tools('calendar','Avant la pesée seule','Une prise isolée ne répond pas au déficit quotidien.')
   ],'Je propose le complément à distance des repas, en adaptant les goûts et la texture. Je vérifie la quantité réellement consommée.','food'),
  7:scene('drinking','Repas · changement brutal','Pendant la boisson, Marie tousse, puis sa voix devient humide. Elle parle et respire.',
   'Quelle est la première décision ?',[
    tools('pause','Interrompre la prise','Le verre est écarté pendant le contrôle respiratoire et l’évaluation de la déglutition.'),
    tools('bowls','Essayer des textures','Le risque de fausse route persiste. L’essai est interrompu.'),
    tools('straw','Poursuivre à la paille','La paille ne garantit pas la sécurité de la déglutition. Le geste est suspendu.')
   ],'Je suspends les prises orales, vérifie immédiatement la respiration et fais évaluer la déglutition avant toute reprise.','swallow')
 },
 weight:{
  5:scene('meal','Repas · fatigue','Jean mange moins de la moitié de ses repas depuis trois semaines. Il mâche sans douleur mais s’épuise avant la fin du repas.',
   'Comment commencer ?',[smallMeals[0],tools('vial','Attendre l’albumine','L’attente retarde une intervention alors que la dénutrition est déjà établie.'),smallMeals[1]],
   'Je propose des portions enrichies et fractionnées, une aide au repas si nécessaire et le relevé des ingesta.','food')
 },
 sip:{
  1:scene('volume','Verre gradué','Le verre contenait 150 mL au départ. Il en reste 70 mL après la boisson. Rien n’a été renversé.',
   'Quel volume faut-il noter comme bu ?',[
    tools('measure80','80 mL','La différence entre le volume servi et le reste est portée sur la feuille de suivi.'),
    tools('measure150','150 mL','Tu as reporté la quantité servie, alors que le verre n’est pas vide.'),
    tools('measure70','70 mL','Tu as reporté la quantité qui reste dans le verre.')
   ],'Je note 80 mL consommés, soit 150 mL servis moins 70 mL restants.'),
  2:scene('access','Au fauteuil','Léonie est vigilante et avale sans problème. Sa carafe est trop lourde et elle ne demande pas à boire.',
   'Quelle mesure prendre au quotidien ?',support,
   'Je laisse une boisson accessible et propose régulièrement de l’aide. Je mesure les prises et adapte l’objectif au terrain.','water')
 },
 heat:{
  6:scene('access','Prévention en EHPAD','Après récupération, la déglutition est de nouveau sûre. Fatou a besoin d’aide pour saisir sa boisson.',
   'Comment éviter une nouvelle insuffisance d’apports ?',[support[0],tools('jug','Même volume pour tous','Un volume uniforme ne tient pas compte des pertes et des éventuelles restrictions.'),tools('timer','Attendre la demande','Fatou ne signale pas toujours sa soif. Le verre posé seul reste plein.')],
   'J’adapte les propositions à ses besoins, rends le verre accessible et organise l’aide et le relevé des quantités réellement bues.','water')
 },
 sugar:{
  1:scene('gly54','Glycémie · domicile','Alice est éveillée, avale sans danger et sa glycémie capillaire est à 0,54 g/L.',
   'Que faire d’abord ?',[glucose,tools('vial','Attendre la biologie','La mesure capillaire et les symptômes sont déjà concordants.'),biscuit],
   'Je l’installe au repos, la garde accompagnée et donne du sucre rapide par voie orale après vérification de la déglutition.','sugar'),
  5:scene('gly62','Premier contrôle','Quinze minutes plus tard, la glycémie est à 0,62 g/L. Les tremblements diminuent. Alice est toujours vigilante et avale normalement.',
   'Quelle est la suite ?',[repeat,tools('pen','Injecter de l’insuline','L’insuline abaisserait encore la glycémie. L’injection est bloquée.'),tools('door','La laisser seule','L’amélioration des tremblements ne garantit pas la correction de la glycémie.')],
   'Je renouvelle le resucrage rapide et le contrôle glycémique, sans laisser Alice seule. J’alerte les secours si l’hypoglycémie persiste ou si l’état se dégrade.','sugar')
 },
 low:{
  1:scene('gly52','Glycémie · après la mesure','André est conscient, répond clairement et avale sans difficulté. La glycémie est à 0,52 g/L.',
   'Quel premier traitement choisir ?',[tools('glucose','15 g de sucre rapide',glucose.observation),tools('bread','Pain seul','L’apport est trop lent en première intention devant ce malaise.'),tools('pen','Glucagon en premier','L’injection n’est pas prioritaire ici. André est éveillé et avale sans risque.')],
   'Je donne 15 g de glucides rapides par voie orale, au repos et sous surveillance, car le patient est conscient et déglutit sans difficulté.','sugar'),
  3:scene('gly58','Glycémie · contrôle','Au contrôle, André est à 0,58 g/L. Il est toujours conscient et avale sans problème.',
   'Que proposer ?',[tools('glucose','Resucrer et contrôler','Le resucrage est renouvelé et la glycémie est de nouveau contrôlée.'),clock,tools('bread','Aliment riche en fibres','La correction serait trop lente avec ce seul aliment.')],
   'Je répète le resucrage rapide et le contrôle glycémique. Je demande une aide urgente en cas de persistance ou d’aggravation.','sugar')
 },
 swallow:{
  4:scene('longRelease','Médicaments · forme LP','Après un AVC, la déglutition d’Aïcha est altérée. Le pharmacien repère une forme à libération prolongée.',
   'Comment préparer la suite du traitement ?',[
    tools('phone','Vérifier avec la pharmacie','La prise est suspendue le temps de valider la forme et la voie appropriées.'),
    tools('mortar','Écraser en compote','L’écrasement peut provoquer une libération trop rapide du principe actif.'),
    tools('openPill','Ouvrir sans vérifier','La possibilité d’ouvrir une gélule dépend de la spécialité et de son contenu.')
   ],'Je vérifie le résumé des caractéristiques du produit avec le pharmacien et demande une alternative compatible avec la déglutition et la voie autorisée.','swallow')
 },
 patch:{
  2:scene('patches','Peau · contrôle du traitement','Deux dispositifs de rivastigmine sont en place. Violette présente un malaise, des nausées et un pouls lent.',
   'Que faire immédiatement ?',[
    tools('patchTwo','Retirer les deux, alerter','Les deux dispositifs sont retirés. Une évaluation médicale urgente est en cours.'),
    tools('patchOne','Retirer l’ancien seul','Un dispositif continue de délivrer le médicament malgré les signes de surdosage.'),
    tools('calendar','Conserver les deux','L’exposition au médicament se poursuit. La situation nécessite une action immédiate.')
   ],'Je recherche et retire immédiatement tous les patchs de rivastigmine. J’alerte le médecin en urgence et surveille conscience, fréquence cardiaque et pression artérielle.','patch'),
  3:scene('patchRecord','Traitement · relève','Après prise en charge médicale, l’équipe révise sa procédure pour éviter une nouvelle double pose.',
   'Que doit préciser la feuille de suivi ?',[
    tools('folder','Retrait et nouveau site','L’équipe peut vérifier le retrait précédent, la date et le site de la nouvelle pose autorisée.'),
    tools('patchOne','Alterner les épaules','Changer de site ne prouve pas que le dispositif précédent a été retiré.'),
    tools('timer','Heure de pose seule','Il manque la trace du contrôle de la peau et du retrait précédent.')
   ],'Si la reprise est prescrite, je vérifie le retrait de l’ancien dispositif avant la nouvelle pose. Je trace retrait, heure, date et site et contrôle qu’il n’en reste qu’un.','patch')
 },
 p1:{
  1:scene('bladder','Au lit · bas-ventre','André désigne le bas du ventre. Pas de miction depuis hier. Les fonctions vitales ont été contrôlées.',
   'Quel geste oriente immédiatement le diagnostic ?',[
    tools('scan','Examen et écho vésicale','La mesure au lit montre une vessie très remplie.'),
    tools('vial','Culture d’urine','Le prélèvement ne renseigne pas sur le volume contenu dans la vessie.'),
    tools('folder','Bilan rénal seul','Ce bilan peut être utile mais ne localise pas un obstacle à la vidange.')
   ],'Je recherche un globe à l’examen sus-pubien et mesure rapidement le volume vésical à l’échographie si disponible, sans retarder la prise en charge d’une rétention évidente.','urine')
 },
 anti:{
  4:scene('bag','Après drainage','La poche se remplit très vite après levée de l’obstacle. Suzanne est surveillée.',
   'Que faut-il suivre ?',[
    tools('chart','Diurèse, tension et ions','La diurèse horaire et la pression sont tracées. Le bilan hydrique et les électrolytes sont surveillés.'),
    tools('volume','Volume initial seul','Le volume de la première vidange ne reflète pas les pertes qui suivent.'),
    tools('vial','Couleur des urines','La couleur seule ne quantifie ni la diurèse ni les pertes d’électrolytes.')
   ],'Je surveille la diurèse horaire, la pression artérielle, le bilan des entrées et sorties et l’ionogramme pour détecter un syndrome de levée d’obstacle.','urine')
 }
});
export function cartFor(c,index){
 const config=cartSteps[c?.id]?.[index];
 if(!config||!['act','exam'].includes(c.steps[index]?.kind)||c.steps[index].opts?.length!==3)return;
 return config;
}
