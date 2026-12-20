// Gestes intégrés à des décisions qui existaient déjà. L'identifiant de
// l'étape et l'ordre logique des réponses restent stables pour la reprise.
import {R} from './round.js';
export const bedsideActs={
 lung:{
  2:R('lit/bilan','Sous oxygène à l’hôpital','Le test confirme la grippe au quatrième jour des symptômes. Margot reste hospitalisée pour l’atteinte respiratoire sévère.',
   'Quelle conduite anti-infectieuse discuter dès maintenant ?',
   'Traiter la grippe sans attendre et rechercher une co-infection bactérienne|Écarter tout antiviral car les symptômes datent de plus de deux jours|Attendre une seconde confirmation virale avant de traiter',
   'tel/Médecin du service','Le traitement antiviral est engagé et le foyer pulmonaire évalué sans délai. Dans les jours suivants, le besoin en oxygène diminue.',
   'Traiter sans attendre une grippe justifiant l’hospitalisation, y compris au-delà de 48 heures. Privilégier l’oseltamivir avec adaptation rénale. Rechercher une co-infection bactérienne et la traiter empiriquement en cas de présentation sévère évocatrice.',
   'La présentation respiratoire sévère et les crépitants localisés imposent une évaluation bactérienne en parallèle. Le bénéfice du traitement antiviral est plus grand lorsqu’il est précoce.',
   'La gravité et l’hospitalisation modifient la conduite au-delà des deux premiers jours.','La première confirmation est disponible et l’atteinte est sévère.',
   {label:'Virologie',read:['Grippe confirmée','Symptômes depuis 4 j']})
 },
 murmur:{
  2:R('lit/obs','Au repos, sous surveillance','Sonia a fait un malaise à l’effort. Le souffle systolique est maximal à la base et irradie vers les carotides.',
   'Quel examen précise la gravité de l’atteinte valvulaire ?',
   'Échographie cardiaque avec Doppler|ECG de repos et enregistrement prolongé|Radiographie thoracique et peptides natriurétiques',
   'echo/Doppler aortique','Valve aortique calcifiée, vitesse maximale 4,4 m/s, gradient moyen 46 mmHg et surface 0,74 cm².',
   'Demander une échocardiographie transthoracique avec Doppler. Évaluer morphologie, vitesse transvalvulaire maximale, gradient moyen, surface valvulaire et fonction ventriculaire gauche.',
   'Les paramètres sont concordants. L’ECG garde sa place dans le bilan du malaise sans permettre de quantifier l’obstacle.',
   'Un tracé électrique ne mesure pas un gradient à travers la valve.','Ces examens n’estiment pas directement la surface d’ouverture.',
   {location:'Échographie',duration:3570,play:'Échographie et Doppler aortique'}),
  3:R('lit/bilan','Interprétation du compte rendu','Dyspnée et malaise d’effort. Vitesse maximale 4,4 m/s, gradient moyen 46 mmHg et surface aortique 0,74 cm².',
   'Que conclure et quelle suite proposer ?',
   'Rétrécissement aortique sévère symptomatique, avis cardiologique urgent|Atteinte légère, reprise de l’effort sans bilan|Atteinte modérée, surveillance échographique annuelle isolée',
   'tel/Cardiologie','L’équipe demande de préciser la perte de contact et engage le bilan de l’obstacle valvulaire.',
   'Retenir un rétrécissement aortique sévère à haut gradient, symptomatique, et organiser une évaluation cardiologique urgente. Discuter l’intervention en équipe spécialisée avec Sonia.',
   'Un gradient moyen ≥ 40 mmHg, une vitesse maximale ≥ 4 m/s et une surface ≤ 1 cm² sont ici concordants avec une obstruction sévère.',
   'La vitesse et le gradient sont nettement augmentés.','Le malaise d’effort ne permet pas un simple contrôle à distance.',
   {label:'Doppler aortique',read:['4,4 m/s   •   46 mmHg','Surface   0,74 cm²']}),
  4:R('lit/p','Pendant l’évaluation urgente','Je ne me souviens plus de la fin de la montée. Mon mari m’a vue perdre connaissance dans l’escalier.',
   'Comment qualifier l’épisode transmis à l’équipe ?',
   'Syncope d’effort à haut risque de cause cardiaque|Simple fatigue sans rupture de contact|Hypotension orthostatique démontrée par l’âge',
   'doc/Circonstances de la syncope','Le récit du témoin confirme une perte de connaissance brève pendant l’effort avec récupération spontanée. La surveillance rythmique continue.',
   'Évoquer une syncope d’effort à haut risque cardiaque devant l’obstacle aortique sévère. Maintenir une évaluation urgente, recueillir le témoignage et rechercher une cause rythmique associée.',
   'La cardiopathie structurelle et la survenue pendant l’effort sont des signes de risque. Ne pas reproduire l’effort pour tenter de déclencher les symptômes.',
   'Le témoignage rapporte une véritable perte de connaissance.','Le malaise est survenu dans l’effort et aucune mesure orthostatique n’établit cette cause.')
 },
 knee:{
  2:R('lit/obs','Genou natif chaud et gonflé','Fièvre, impotence fonctionnelle et épanchement du genou. Agathe est encore stable. L’équipe médicale est présente.',
   'Quel examen est déterminant pour documenter la cause ?',
   'Ponction articulaire urgente avec analyse et culture du liquide|Radiographie et dosage de l’acide urique|Échographie et bilan inflammatoire sanguin',
   'lame/Liquide articulaire','Le laboratoire signale des cristaux dans le liquide inflammatoire. Les prélèvements microbiologiques sont en cours.',
   'Réaliser rapidement une ponction articulaire aseptique avec examen bactériologique et culture, numération et formule, recherche de cristaux. Prélever des hémocultures devant la fièvre. En cas de sepsis, ne pas retarder l’antibiothérapie urgente.',
   'La microbiologie du liquide est prioritaire si le volume est faible. Le premier examen microscopique ne résume pas le bilan.',
   'L’uricémie et l’image osseuse ne documentent pas la microbiologie de l’articulation.','Ces examens ne fournissent pas de prélèvement articulaire.',
   {location:'Laboratoire',duration:3350,play:'Laboratoire · examen du prélèvement'}),
  4:R('lit/bilan','Deuxième résultat','La coloration de Gram ne montre pas de bactérie. Le prélèvement a été mis en culture et les hémocultures sont parties.',
   'Comment utiliser ce résultat immédiat ?',
   'Garder l’hypothèse infectieuse et poursuivre les cultures et la prise en charge|Annuler les cultures car le Gram est négatif|Autoriser une infiltration de corticoïde dès maintenant',
   'tel/Microbiologie','Le laboratoire maintient les cultures. L’équipe poursuit les soins après prélèvements et surveille l’état général.',
   'L’absence de bactérie à la coloration de Gram n’exclut pas une arthrite septique. Maintenir les cultures, poursuivre la prise en charge urgente et adapter l’antibiothérapie aux résultats.',
   'La sensibilité de la coloration directe est limitée. Un résultat immédiat négatif ne démontre pas la stérilité du liquide.',
   'Une absence de bactérie visible ne suffit pas pour arrêter l’enquête.','Une infection articulaire reste possible.',
   {label:'Examen direct',read:['Aucun germe visible','Cultures en cours']})
 },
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
