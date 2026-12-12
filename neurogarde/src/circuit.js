import {cases,interim} from './cases.js';
import {practical,tracks} from './practical.js';
import {med,fmt,quantity,unit,shortForm} from './armoire.js';
export const topics={
 conf:['Confusion','brain','Brutal et fluctuant ? Sécurise, vérifie les constantes et la glycémie. Cherche ce qui a changé, notamment douleur, globe, fécalome, infection et médicaments.'],
 fall:['Chute','fall','Vérifie les lésions et le temps au sol. Cherche malaise, hypotension au lever et traitements. Organise une reprise de la marche en sécurité.'],
 nut:['Dénutrition','food','Après 70 ans, associe un signe physique à une cause. Puis apprécie la gravité et les apports.'],
 dry:['Déshydratation','drop','Vérifie d’abord la circulation et la vigilance. Compare boissons, pertes, poids, diurèse, sodium et fonction rénale.'],
 skin:['Escarres','bed','Supprime l’appui, observe la peau et décris la profondeur. Mobilité, nutrition et soins de peau font partie du traitement.'],
 ions:['Troubles ioniques','pulse','Devant un sodium anormal, cherche les signes neurologiques, la vitesse d’installation, les pertes et les médicaments.'],
 heart:['Cœur et malaise','heart','Compare respiration, tension, pouls et électrocardiogramme. Une syncope à l’effort est un signal d’alerte.'],
 infect:['Infections','temp','Vérifie la gravité, recherche le foyer et réévalue après la prise en charge. La fièvre peut être absente.'],
 cog:['Mémoire','brain','Questionne aussi un proche sur le délai, les changements et le retentissement sur la vie quotidienne.'],
 renal:['Rein et urines','renal','Compare la créatinine au niveau habituel et vérifie la diurèse. Cherche pertes, médicaments et obstacle.'],
 pain:['Douleur et os','bone','Évalue la douleur même si la personne communique peu. Recherche la cause et mesure à nouveau après intervention.'],
 diab:['Diabète','drop','En cas de malaise, mesure tout de suite la glycémie. La vigilance et la déglutition conditionnent la voie du resucrage.'],
 brain:['AVC et déglutition','brain','Un déficit brutal impose une alerte immédiate. Note la dernière heure normale et sécurise la déglutition.'],
 auto:['Fragilité et autonomie','shield','Compare les activités avant et après l’épisode aigu. Cherche ce qui peut être récupéré et organise les aides.'],
 eth:['Fin de vie et consentement','heart','Écoute d’abord la personne. Si elle ne peut plus s’exprimer, recherche ses directives et le témoignage de ses proches.'],
 psy:['Psychotropes','pill','Quel symptôme vise-t-on ? Vérifie d’abord les causes traitables. Pour chaque médicament, retiens son effet, son risque et ce que tu surveilles.']
};
export const q=(ask,good,bad,other,why,hint='',extra={})=>({kind:'act',ask,opts:[good,bad,other],why,hint,...extra});
export function pour(m,goal=m.goal,label='Calcul seul · dose fictive à convertir'){
 const n=quantity({...m,goal});
 return {kind:'pour',drug:m.id,goal,n,label,ask:`${m.brand} · ${fmt(goal)} mg${m.type==='patch'?'/24 h':''}`,hint:shortForm(m).replace(/[.]$/,'')+'. '+(m.type==='pip'?'Lis directement la graduation en mg.':'Divise la quantité demandée par celle d’une unité.'),
 why:shortForm(m).replace(/[.]$/,'')+'. '+(m.type==='pip'?`Lis ${fmt(goal)} mg sur la pipette.`:`${fmt(goal)} ÷ ${fmt(m.strength)} = ${fmt(n)} ${unit(m,n)}.`)}
}
const reflex=[
 q('Avant un neuroleptique, que vérifier ?','Douleur, danger et mesures de soins déjà essayées','La fréquence des cris uniquement','L’existence du diagnostic d’Alzheimer suffit','Une cause traitable doit être recherchée. Ici les coups persistent malgré les soins adaptés, avec risque de blessure.','Pourquoi envisager un traitement maintenant ?'),
 q('Quel syndrome évoquer en premier ?','Une confusion aiguë','Une démence apparue ce matin','Une psychose isolée','La rupture brutale avec l’état habituel et l’attention fluctuante évoquent une confusion. Sécuriser et chercher la cause en urgence.','Compare ce matin à hier. L’attention reste-t-elle stable ?'),
 q('Avant la première prise, que rechercher ?','Risque suicidaire et antécédent de manie','Uniquement la qualité du sommeil','Uniquement le poids','Le risque suicidaire détermine l’urgence. Un passé de manie modifie la stratégie.','Cherche ce qui changerait la sécurité du traitement.'),
 q('Avant un hypnotique, quel bilan ?','Causes du réveil, autres sédatifs, respiration et chutes','Vérifier uniquement l’heure de coucher','Se fier au seul nombre d’heures dormies','Douleur et environnement ont été corrigés. Un éventuel traitement doit rester exceptionnel et bref.','Pense à ce qui peut rendre une nuit sous sédatif dangereuse.'),
 q('Que rechercher après cette chute ?','Traumatisme et gravité puis médicaments favorisant la chute','Le somnifère explique forcément tout','Uniquement une anomalie de la vision','Une chute est souvent multifactorielle. Les causes urgentes ont été évaluées ici.','Vérifie d’abord les conséquences immédiates.'),
 q('À quoi font penser tremblements et marche instable ?','Une intoxication possible au lithium','Un effet banal tant que le patient est éveillé','Une rechute psychiatrique certaine','La déshydratation, la dégradation rénale et un anti-inflammatoire favorisent l’accumulation. Urgence.','Quel traitement est éliminé par le rein ?'),
 q('Quel bilan cibler en plus du suivi de l’humeur ?','Le sodium sanguin','La seule vitamine D','Le taux sanguin de sérotonine','Diurétique et nouvel antidépresseur peuvent abaisser le sodium.','Regarde le traitement déjà pris.'),
 q('Quel contrôle conditionne ce traitement spécialisé ?','Numération sanguine avec neutrophiles','Test de mémoire seul','Densité osseuse','La clozapine peut faire baisser les neutrophiles, des cellules de défense. Le suivi est obligatoire.','Quelle anomalie peut rendre une angine dangereuse ?'),
 q('Que mesurer avant le traitement ?','Poids, prises alimentaires et risque de chute','Seulement la durée du sommeil','Seulement la taille','Il faut suivre à la fois l’état nutritionnel et l’effet sédatif.','Compare le bénéfice attendu et le risque du matin.'),
 q('Qu’est-ce qui change la progression des doses ?','La présence de valproate ou d’un inducteur enzymatique','L’ancienneté de la dernière hospitalisation','Le seul horaire des repas','Le schéma dépend des associations. Une augmentation trop rapide expose à une réaction cutanée grave.','Vérifie ce qui modifie l’élimination du médicament.'),
 q('Quelle précaution organiser dès ce soir ?','Sécuriser le lever et vérifier les autres sédatifs','Réserver une seconde dose en cas de réveil','Ajouter une benzodiazépine','La baisse de vigilance peut persister après le sommeil.','Pense au trajet jusqu’aux toilettes.'),
 q('Que contrôler avant un anxiolytique ?','Causes somatiques, respiration et sédatifs associés','La durée du sommeil uniquement','La seule fréquence des visites','Un problème somatique ou un médicament peut expliquer l’anxiété. Le cumul de sédatifs est dangereux.','Qu’est-ce qui peut faire ralentir la respiration ?'),
 q('Quel diagnostic vital suspecter ?','Syndrome malin des neuroleptiques','Simple somnolence liée à l’âge','Syndrome post-chute isolé','Fièvre, rigidité et conscience altérée sous neuroleptique imposent arrêt et appel urgent.','Relie les trois signes à la nouvelle prescription.'),
 q('Quel danger fait craindre le tracé cardiaque ?','Un trouble grave du rythme','Une baisse isolée du sucre','Une déshydratation prouvée par le tracé','Le QT est un intervalle sur l’électrocardiogramme. Il est ici très prolongé et le potassium est bas.','Une anomalie électrique et le potassium bas s’additionnent.')
];
const detail={
 1:[
 q('Avant de drainer, quelle vérification ?','Rechercher un traumatisme urétral ou une autre contre-indication','Attendre le résultat de la culture d’urines','Donner un somnifère avant le bilan','Le globe douloureux est une urgence. Si un traumatisme urétral est suspecté, ne pas sonder à l’aveugle et appeler l’urologue.','Un traumatisme du bassin avec du sang au méat changerait la voie de drainage.'),
 q('Aucune contre-indication retrouvée. Quel geste maintenant ?','Faire réaliser un sondage vésical évacuateur en asepsie','Prescrire un diurétique pour forcer les urines','Faire boire puis attendre deux heures','Le drainage vésical soulage l’obstacle. En cas d’échec, ne pas forcer. Demander un avis urologique urgent pour une alternative.','La vessie est pleine mais elle ne se vide pas.',{event:'La sonde draine 850 mL. André se détend.',mood:'calm'}),
 q('Après le drainage, que noter et surveiller ?','Volume, diurèse horaire, tension, sang dans les urines et bilan rénal','La couleur de la poche seule','Le sommeil uniquement','Noter le volume initial. Une diurèse excessive après levée de l’obstacle peut déshydrater. Surveiller aussi la créatinine et les ions.','Que peut-il se passer si les urines deviennent très abondantes ?')],
 4:[q('Concrètement, comment commencer ?','Relever les doses réelles et convenir de petits paliers avec suivi','Remplacer immédiatement par deux hypnotiques','Diviser chaque prise par dix dès demain','La diminution se prépare avec la patiente. Le rythme dépend des symptômes, de la dose et de la durée.','Évite une coupure brutale.')],
 5:[q('Quel bilan demander sans attendre ?','Lithiémie, créatinine, ions et électrocardiogramme','Seulement une bandelette urinaire','Uniquement une lithiémie dans une semaine','Noter aussi l’heure de la dernière prise. Ne pas attendre le résultat pour organiser la prise en charge urgente.','Mesure le médicament, son élimination et les complications.')],
 12:[q('En attendant la réanimation, que faire ?','Soutenir les fonctions vitales, refroidir et contrôler le rein et les muscles','Attendre le dosage du médicament avant de surveiller','Éprouver le diagnostic avec une nouvelle prise','Surveillance rapprochée, refroidissement et recherche de destruction musculaire, de troubles ioniques et rénaux.','Pense au risque de destruction musculaire.')],
 13:[q('Quelle surveillance immédiate ?','Monitorage cardiaque, correction du potassium et contrôle du tracé','Recontrôler uniquement dans un mois','Attendre que la patiente dorme','Le danger électrique persiste même si le comportement s’améliore. Revoir aussi les autres traitements qui allongent le QT.','Le calme ne donne aucune information sur le rythme cardiaque.')]
};
const specific={
 1:['La rétention douloureuse peut déclencher une confusion. Ici, traiter cette cause et rassurer sont prioritaires.','L’halopéridol est contre-indiqué dans la maladie de Parkinson. Il peut aggraver la raideur.','Le zolpidem risque d’aggraver la confusion. Il ne vide pas la vessie.'],
 4:['Après neuf mois, organiser un arrêt progressif.','Un arrêt brutal expose à un sevrage.','Le cumul de sédatifs augmente le risque de chute.'],
 5:['Suspendre le lithium et faire évaluer en urgence.','Le lithium peut encore s’accumuler. Attendre est dangereux.','Le sédatif masquerait un signe d’intoxication.'],
 12:['Arrêt et appel urgents devant ce tableau potentiellement mortel.','Le risque vital interdit d’attendre.','Poursuivre le neuroleptique peut aggraver le syndrome.'],
 13:['QT prolongé, potassium bas et escitalopram imposent d’écarter Haldol.','L’association majore le risque de trouble du rythme et est contre-indiquée.','Réduire la dose ne lève pas les contre-indications.']
};
const timings=['Deux prises par jour. Prépare une seule prise.','','Une prise par jour.','Une seule prise au coucher.','','','Repère adulte du cas avant adaptation.','Premier soir, en milieu spécialisé.','Une prise le soir.','Semaines 1 et 2, en monothérapie.','Une seule prise au coucher.','Total sur 24 h à répartir, jamais en une prise.'];
export const clinical=tracks.map(i=>{
 const c=cases[i],p=practical[i],m=med[c.id],steps=[reflex[i]];
 if(c.dose){
   steps.push(q(c.task,...c.choices.map(k=>med[k].brand),m.brand+' contient '+m.dci.toLowerCase()+'.',p[6],{kind:'pick',boxes:c.choices,feedback:c.choices.map(k=>med[k].brand+' contient '+med[k].dci.toLowerCase()+'. '+med[k].risk+'.')}));
   steps.push({kind:'dose',ask:c.dose[0],value:c.dose[1],unit:c.dose[2],drug:c.id,why:c.dose[3],hint:c.dose[3]});
   steps.push(pour(m,c.dose[1],timings[i]));
 }else{
   steps.push(q(c.task,...c.choices,specific[i][0],p[6],{feedback:specific[i]}),...detail[i]);
 }
 const follow=q('Quelle suite donner ?',...c.follow,c.why,p[7],{frame:c.after,before:interim[i]});
 steps.push(follow);
 return {id:'p'+i,group:i===1?'conf':'psy',title:p[0],patient:c.name+' · '+c.age+' ans',avatar:i,mood:c.mood,v:c.v,brief:c.history,notes:[c.chat,c.obs,c.rx],intro:p[3],effect:p[2],drug:c.id,steps,question:p[4],memo:p[5],chapter:c.ch,source:i===1?'globe':i===4?'psych':i===5?'lith':'conf',orig:i,exams:i===1?['evcp-2012-5','evcp-2024-39']:p[8]?[{2016:'evcp-2016-16',2021:'evcp-2021-32',2024:'evcp-2024-39'}[p[8]]]:[]}
});
