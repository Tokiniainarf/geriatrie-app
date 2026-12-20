// Gestes intégrés à des décisions qui existaient déjà. L'identifiant de
// l'étape et l'ordre logique des réponses restent stables pour la reprise.
import {R} from './round.js';
export const bedsideActs={
 low:{
  2:R('lit/obs','Après la prise de sucre','André a reçu le resucrage oral et reste éveillé. Un lecteur se trouve auprès de lui.',
   'En l’absence d’aggravation, quand recontrôler la glycémie ?',
   'Après 15 minutes|Après 45 minutes|Avant le repas suivant',
   'glucose/Glycémie de contrôle','Au contrôle la glycémie est de 0,58 g/L. André parle clairement et avale encore sans difficulté.',
   'Recontrôler la glycémie capillaire à 15 minutes. Rester auprès du patient, surveiller sa vigilance et alerter sans attendre si son état se dégrade.',
   'Une amélioration des symptômes ne garantit pas la correction de la glycémie.',
   'L’hypoglycémie peut persister pendant cette attente.','L’horaire du prochain repas est incertain.',
   {duration:2960,play:'Contrôle à 15 minutes',value:'0,58'}),
  4:R('lit/fam','Après le deuxième contrôle','André a récupéré. Si le malaise revenait à la maison et qu’il ne répondait plus, que devrais-je éviter ?',
   'En attendant les secours, quelle option exclure si André est inconscient ?',
   'Boisson ou sucre par la bouche|Glucose intraveineux par l’équipe formée|Glucagon si indiqué selon le protocole',
   'fam','S’il ne répond plus, j’appelle le 15, je vérifie sa respiration et je ne lui fais rien avaler.',
   'Exclure toute administration orale chez le patient inconscient. Alerter immédiatement le 15 ou le 112 et vérifier la respiration. Le mettre sur le côté si elle est normale, sinon commencer la réanimation guidée par les secours.',
   'Pendant le trouble de conscience, la voie orale expose à une inhalation. Un traitement de secours adapté peut être donné par une personne formée.',
   'La voie veineuse reste utilisable par une équipe formée.','Un traitement de secours prescrit peut être administré par un proche formé.')
 },
 agitation:{
  3:R('lit/ide','Après soulagement','Elle accepte les soins. Elle cherche ses lunettes et ne sait plus dans quel service elle se trouve.',
   'Comment poursuivre la prise en charge ?',
   'Réorientation, lunettes, présence et surveillance répétée|Poursuivre un neuroleptique jusqu’à la fin du séjour|Limiter les contacts familiers pour réduire la stimulation',
   'lunettes/Lunettes d’Yvette','Avec son accord, on lui remet ses lunettes. Elle reconnaît le visage de la soignante. L’équipe lui explique où elle se trouve.',
   'Poursuivre les mesures non médicamenteuses et traiter les causes. Rassurer, réorienter, faciliter les contacts familiers et corriger les déficits sensoriels. Réévaluer régulièrement.',
   'L’apaisement ne signifie pas que la confusion est résolue. Le soin et l’environnement restent à adapter.',
   'Le danger immédiat s’est apaisé. Une prolongation expose à des effets indésirables.','L’isolement peut accentuer la désorientation.',{duration:3490})
 },
 memory:{
  1:R('cab/fam','Avant le test','J’ai apporté la pile neuve pour son appareil. Maman entend mal dans le bruit.',
   'Comment rendre l’évaluation cognitive interprétable ?',
   'Corriger les obstacles sensoriels et adapter le test|Interpréter tel quel le score obtenu sans appareil|Faire répondre sa fille aux questions de mémoire',
   'auditif/Appareil auditif','L’appareil fonctionne avec la nouvelle pile. Aline le remet avec aide et répète correctement la consigne dans une pièce calme.',
   'Vérifier l’audition, la vision et la compréhension des consignes. Installer la personne au calme et utiliser une épreuve adaptée. Recueillir le témoignage de la fille séparément.',
   'Une mauvaise perception des consignes peut abaisser artificiellement la performance.',
   'Une consigne mal perçue peut suffire à fausser le score.','Les réponses de la fille ne mesurent pas la mémoire d’Aline.',{duration:3430})
 },
 p1:{
  5:R('lit/diurese','Une heure après le sondage','Au drainage initial, 780 mL recueillis. Une heure plus tard, la poche non vidée indique 1 130 mL.',
   'Quelle diurèse noter pour la première heure après la vidange vésicale ?',
   '350 mL en une heure|1 130 mL en une heure|780 mL en une heure',
   'diurese/Diurèse horaire','Le niveau monte de 780 à 1 130 mL. La quantité produite pendant la première heure est de 350 mL.',
   '1 130 − 780 = 350 mL en une heure. Noter à part le volume initial de rétention, puis relever la diurèse horaire et la tolérance.',
   'Le premier volume était déjà présent dans la vessie. Une diurèse importante après drainage impose une surveillance rapprochée.',
   'Cette quantité inclut les urines accumulées avant le drainage.','Cette valeur correspond à la vidange initiale de la vessie.',
   {duration:3060,amount:[780,1130],hint:'Repère le niveau du liquide au début et à la fin de la période demandée.'})
 },
 anti:{
  3:R('lit/ide','Revue des prises','Le drainage vient d’être réalisé. Voici les médicaments que Suzanne utilise le soir.',
   'Que transmettre au prescripteur ?',
   'Rétention et cumul à réévaluer, avec surveillance de la reprise des urines|Conseiller un décalage d’horaire sans revoir l’association|Changer la forme galénique sans revoir les molécules',
   'boites/Deux médicaments','Sur les emballages, amitriptyline et doxylamine. Les deux contribuent à la charge anticholinergique.',
   'Signaler la rétention aiguë et le cumul d’anticholinergiques, dont la doxylamine en automédication. Réévaluer avec le prescripteur et surveiller la diurèse.',
   'Les effets atropiniques des deux molécules peuvent s’additionner. Rechercher aussi constipation, troubles de vigilance et confusion.',
   'Modifier l’horaire ne supprime pas le cumul.','Les principes actifs resteraient les mêmes.',
   {duration:2910,packs:[['Laroxyl','Ordonnance','Amitriptyline','Antidépresseur'],['Doxylamine','Automédication','Doxylamine','Antihistaminique']]})
 }
};
export function showActions(c){
 const changes=bedsideActs[c.id];
 if(!changes)return c;
 const steps=c.steps.map((s,i)=>changes[i]?{...s,...changes[i],extension:s.extension}:s);
 return {...c,steps}
}
