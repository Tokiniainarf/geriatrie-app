// Fictional observations performed during the simulated consultation. No prediction of individual response.
export const course={
 conf:['Un changement en quelques heures ou jours, une attention qui varie. La personne peut être agitée ou très calme.','Vérifie les constantes et le sucre sanguin. Cherche une douleur, des urines bloquées, des selles bloquées, une infection ou un changement de traitement.','Un patient calmé peut encore être confus. Réévalue l’attention et reprends le bilan.'],
 fall:['Avant de relever, évalue la conscience, les lésions et le temps au sol. Demande si la tête a heurté le sol.','Cherche malaise, chute de tension au lever, baisse du sucre et médicaments. Interroge les témoins.','Après les urgences, observe la marche, la peur de tomber et le domicile. Prévois une reprise accompagnée.'],
 nut:['Après 70 ans, il faut un signe physique et une cause. Une perte de poids ou une baisse de force et de masse musculaire peut alerter.','Calcule la perte en pourcentage du poids habituel. Recherche une baisse des apports, une mauvaise absorption ou une maladie agressive.','Un poids élevé ne protège pas. L’albumine sert à grader la sévérité une fois le diagnostic établi.'],
 dry:['Compare les boissons et les pertes. Cherche diarrhée, fièvre, diurétiques et carafe inaccessible.','Vérifie tension, vigilance, urines, poids, sodium et rein. Une circulation défaillante est une urgence.','Vérifie que la personne avale sans danger. Adapte la voie et la vitesse à la situation, puis surveille la tolérance.'],
 skin:['Une rougeur persistante qui ne blanchit pas à la pression sur une peau intacte évoque un stade 1.','Retire l’appui sur la zone. Organise changements de position, support adapté, nutrition et soins de la peau.','Ne masse pas la zone rouge. Décris et suis la peau, la douleur et les dimensions de la lésion.'],
 ions:['Le sodium renseigne sur l’équilibre en eau. Le potassium peut perturber le rythme du cœur.','Trouble de conscience ou potassium très anormal imposent une évaluation urgente. Contrôle le tracé cardiaque en cas de trouble du potassium.','Vérifie les médicaments et le rein. Surveille les contrôles successifs et évite une correction trop rapide du sodium.'],
 heart:['Un essoufflement couché, des œdèmes et une prise de poids rapide orientent vers une congestion.','Devant un malaise ou un essoufflement brutal, vérifie d’abord respiration et circulation.','Un effort déclenche un malaise avec souffle cardiaque ? Recherche un obstacle à la sortie du cœur.'],
 infect:['Une confusion ou une perte d’autonomie brutale peut révéler une infection.','Vérifie respiration, oxygène, tension, vigilance et urines. Alerte immédiatement si une fonction vitale se dégrade.','Un test viral positif n’écarte pas une infection bactérienne associée.'],
 cog:['Distingue un changement récent d’un déclin progressif sur plusieurs mois.','Demande ce qui change dans les activités complexes, comme gérer l’argent ou les médicaments.','Vérifie audition, vue, humeur, traitements et langue avant de conclure sur un test.'],
 renal:['Compare la créatinine et la quantité d’urines à l’état habituel.','Recherche pertes, traitements récents et obstacle sur les voies urinaires. Contrôle le potassium.','Revois les médicaments qui s’accumulent ou altèrent le rein et contrôle l’évolution.'],
 pain:['Une articulation rouge et fébrile peut être infectée. Une hanche douloureuse après chute peut être fracturée.','Soulage et évalue rapidement la cause. Évite la marche forcée devant une fracture possible.','Des cristaux dans une articulation n’excluent pas une infection associée.'],
 diab:['Sous insuline, un malaise avec sueurs ou confusion fait vérifier la glycémie.','Si la glycémie est basse, la vigilance et la déglutition guident le resucrage. Jamais de sucre par la bouche si avaler est dangereux.','Contrôle à nouveau le sucre après resucrage et cherche la cause pour éviter une récidive.'],
 brain:['Un trouble soudain de la parole ou une faiblesse d’un côté impose un appel immédiat au 15 ou au 112.','Note le début des signes ou la dernière heure connue sans symptôme.','Toux ou voix mouillée après une gorgée peuvent révéler une fausse route. Suspends les prises orales en attendant l’évaluation.'],
 auto:['La fragilité augmente le risque de déclin après un événement aigu. Une personne fragile peut rester autonome.','Compare toilette, repas, marche et gestion des médicaments avant et après le séjour.','Cherche ce qui peut être corrigé et vérifie que les aides seront réellement disponibles à la sortie.'],
 eth:['Si la personne peut s’exprimer, recueille sa volonté. Sinon, recherche ses directives et le témoignage de la personne de confiance.','Documente la décision et respecte la procédure collégiale quand la situation l’impose.','Évalue la douleur même si la personne ne parle plus. Observe les réactions avant et après chaque soin.'],
 psy:['Apprends un couple à la fois. La DCI est le nom de la substance. Par exemple, Risperdal contient de la rispéridone.','Relie l’effet au risque. Freiner le signal de dopamine peut aussi gêner les mouvements. Un médicament qui endort peut favoriser une chute.','Lis la dose par prise, la quantité par comprimé ou par goutte, puis la fréquence. Deux flacons différents peuvent donner des quantités différentes.']
};
// Index of the decision after which the information becomes available, text, patient animation and optional repeat observations.
const events={
 quiet:[0,'Odette ouvre les yeux quand tu lui parles.','dizzy'],
 agitation:[1,'Elle se détend pendant le soin.','calm'],
 stool:[0,'L’équipe confirme huit jours sans selle normale.'],
 floor:[1,'La voisine précise que la dernière visite remonte à hier soir.'],
 stand:[0,'En se levant avec aide, il ressent un vertige.','dizzy',[88,120,70,97,36.7]],
 fear:[1,'Elle accepte de se mettre debout avec le kiné.','calm'],
 trauma:[1,'En attendant le scanner, son état de vigilance change.','sleep'],
 weight:[0,'Son entourage confirme la baisse des repas depuis trois semaines.'],
 plate:[0,'Une fois la douleur soulagée, Marie reprend quelques bouchées.','calm'],
 bmi:[0,'Le bilan sanguin arrive pendant la consultation.'],
 heat:[0,'La famille signale des fausses routes récentes.'],
 loss:[1,'Pendant le remplissage, la tension remonte un peu.','sick',[108,95,58,96,37]],
 sip:[1,'L’aide-soignante remarque un changement de vigilance.','sleep'],
 heel:[1,'Le talon ne repose plus sur le matelas.','calm'],
 sacrum:[1,'Le changement de position est mieux toléré.','calm'],
 sodium:[1,'Les premiers contrôles de sodium arrivent.'],
 potassium:[0,'Le patient reste sous surveillance cardiaque.'],
 fluid:[1,'L’équipe commence la prise en charge de la congestion.'],
 murmur:[0,'Le souffle est surtout audible à la base du cœur.'],
 pe:[1,'La patiente reste sous surveillance pendant les examens.'],
 lung:[1,'Quelques jours plus tard, la respiration s’améliore.','calm',[85,128,73,96,37.2]],
 sepsis:[1,'Les soins sont en cours. La tension reste basse.','sick',[114,91,54,94,38.7]],
 memory:[0,'Sa fille retrouve ses appareils auditifs dans son sac.'],
 kidney:[1,'L’ordonnance confirme la prise récente d’un anti-inflammatoire.'],
 knee:[1,'Le laboratoire appelle pour le premier résultat.'],
 fracture:[1,'À distance de l’intervention, la patiente commence à se mobiliser.','calm'],
 low:[1,'Le patient a pris le sucre. Il reste conscient.'],
 stroke:[1,'Les secours sont en route. Il veut boire de l’eau.'],
 swallow:[0,'Sa respiration reste stable. Le repas est suspendu.'],
 frail:[0,'Trois signes sont présents sur les cinq critères de Fried.'],
 home:[1,'La famille est disponible pour organiser le retour.'],
 will:[0,'Aucune directive anticipée n’a été retrouvée.'],
 comfort:[1,'Après le repositionnement, les grimaces diminuent.','calm'],
 haldrop:[2,'Avant toute prise, tu reçois une information du médecin traitant.'],
 bottle:[2,'La fille confirme les prises depuis plusieurs mois.'],
 anti:[0,'La rétention est confirmée et le drainage réalisé.','calm'],
 withdraw:[1,'La pharmacie confirme la dernière prise il y a deux jours.'],
 patch:[1,'L’équipe retire les deux patchs et surveille le pouls.'],
 mood:[1,'Le patient est accompagné et pris en charge en urgence.']
};
export function timeline(c){
 const obs=events[c.id];if(!obs)return c;
 const [i,event,mood,v]=obs;
 Object.assign(c.steps[i],{event,mood,repeat:v});
 return c
}
