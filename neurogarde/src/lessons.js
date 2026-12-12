import {book,drills} from './data.js';
import {actions} from './targets.js';

export const reading=[
 ['Neuroscience · La transmission synaptique','https://www.ncbi.nlm.nih.gov/books/NBK11089/'],
 ['Neuroscience · Cycle des neurotransmetteurs','https://www.ncbi.nlm.nih.gov/books/NBK10795/'],
 ['Assurance Maladie · Repérer la DCI','https://www.ameli.fr/assure/sante/medicaments/comprendre-les-differents-medicaments/medicaments-generiques/questionsreponses-sur-les-medicaments-generiques/comment-utiliser-les-medicaments-generiques'],
 ['HAS · Confusion et agitation','https://www.has-sante.fr/jcms/c_819663/fr/confusion-aigue-chez-la-personne-agee-recommandations'],
 ['HAS · Arrêt des benzodiazépines','https://www.has-sante.fr/jcms/c_2038262/fr/modalites-d-arret-des-benzodiazepines']
];
// Each page teaches one idea, then asks for retrieval. Correct answer stored first, shuffled at play time.
const basics=[
 ['syn','Comment deux neurones se parlent','Du courant au message chimique','pulse',0,[
 ['Le départ du message','Un neurone est une cellule qui transmet de l’information. Suivons une synapse chimique, la zone de communication entre deux neurones. Un bref signal électrique arrive au bout du premier neurone. On l’appelle potentiel d’action.',
 'Signal|Calcium|Libération',
 'Le calcium entre dans la terminaison. De petites poches, les vésicules, fusionnent avec la membrane. Elles libèrent un messager chimique appelé neurotransmetteur.',
 'Que contient la vésicule avant la libération ?',['Des neurotransmetteurs','Un deuxième neurone','Du médicament à prescrire'],'La vésicule sert de réserve au messager. Elle s’ouvre quand le signal arrive.'],
 ['La traversée','Le premier neurone est dit présynaptique, celui qui reçoit est postsynaptique. Un espace minuscule les sépare. C’est la fente synaptique.',
 'Émetteur|Fente|Récepteur',
 'Le messager diffuse dans la fente. En se fixant sur une protéine appelée récepteur, il modifie l’activité de la cellule qui le reçoit. L’effet dépend du récepteur et du circuit.',
 'Quel élément reconnaît le messager ?',['Le récepteur','La fente elle-même','La vésicule vide'],'Un récepteur reconnaît certains messagers. Tous les récepteurs ne produisent pas le même effet.'],
 ['Comment le signal prend fin','Le messager se détache. Il peut être recapté par une protéine de transport, dégradé par une enzyme ou s’éloigner de la synapse.',
 'Libération|Fixation|Élimination',
 'Par exemple, le transporteur SERT ramène de la sérotonine dans le neurone émetteur. Bloquer ce transporteur laisse davantage de sérotonine disponible dans la fente.',
 'Si la recapture ralentit, où reste le messager plus longtemps ?',['Dans la fente synaptique','Dans le comprimé','Dans les vésicules avant sa sortie'],'La recapture retire du messager de la fente. Son inhibition ralentit ce retrait.']
 ]],
 ['cible','Activer, bloquer ou moduler','Trois façons de modifier une réponse','target',1,[
 ['Reconnaître la cible','Une cible est la structure sur laquelle une molécule agit. Il peut s’agir d’un récepteur, d’un transporteur, d’un canal ou d’une enzyme. Affinité signifie capacité à se fixer. La fixation et l’activation sont deux étapes distinctes.',
 'Molécule|Cible|Conséquence',
 'Un agoniste active le récepteur. Un antagoniste empêche ou réduit son activation par un agoniste. Imagine une serrure occupée par une clé qui ne tourne pas.',
 'Un produit occupe D2 et empêche la dopamine de l’activer. Quel est son rôle ?',['Antagoniste','Agoniste','Transporteur'],'À cette cible, il réduit la réponse à la dopamine. Il ne détruit pas la dopamine.'],
 ['Renforcer un signal existant','Certains produits se fixent sur un site différent de celui du messager. On parle de modulation allostérique. Une modulation positive renforce la réponse au messager.',
 'GABA présent|Modulation positive|Frein renforcé',
 'Le GABA freine généralement les neurones adultes. Une benzodiazépine renforce sa réponse sur certains récepteurs GABA-A. Un canal s’ouvre alors plus souvent en présence du GABA.',
 'À quoi sert le GABA dans ce modèle ?',['Il active le récepteur que le médicament module','Il est remplacé par le comprimé','Il recapture la dopamine'],'Le GABA reste nécessaire à cet effet. Le médicament en renforce l’action.']
 ]],
 ['circuits','Les messagers et leurs circuits','Pourquoi une même cible produit plusieurs effets','brain',1,[
 ['Dopamine et mouvement','La dopamine participe à plusieurs fonctions. D2 désigne l’un de ses récepteurs. Dans certains circuits, le blocage D2 contribue à réduire des symptômes psychotiques comme les hallucinations.',
 'Blocage D2|Circuit moteur|Raideur possible',
 'La voie nigrostriée participe au contrôle du mouvement. Bloquer D2 dans cette voie peut ralentir les mouvements ou provoquer une rigidité. Ces effets sont dits extrapyramidaux.',
 'Une rigidité apparaît sous halopéridol. Quel circuit évoquer ?',['La voie nigrostriée','La recapture de sérotonine seule','L’élimination du lithium'],'La même cible est présente dans plusieurs circuits. Le bénéfice recherché et l’effet indésirable peuvent donc coexister.'],
 ['Sérotonine et délai clinique','5-HT signifie sérotonine. SERT est le transporteur qui la recapture. Les inhibiteurs sélectifs de la recapture de la sérotonine sont appelés ISRS. L’escitalopram en fait partie.',
 'SERT inhibé|5-HT disponible|Effet clinique différé',
 'Le changement synaptique est rapide. L’amélioration de l’humeur peut prendre plusieurs semaines. Une dépression ne se résume pas à un simple manque de sérotonine.',
 'Après deux jours sans amélioration sous ISRS, que peut-on conclure ?',['Il est trop tôt pour conclure à un échec','Le transporteur est forcément intact','Le diagnostic est forcément erroné'],'Il faut suivre la tolérance et le risque suicidaire dès le début, même si le bénéfice est différé.'],
 ['Les freins et la vigilance','Le GABA diminue généralement l’excitabilité. La noradrénaline et l’histamine participent à l’éveil. Le récepteur α2 présynaptique peut limiter la libération de noradrénaline.',
 'Bloquer α2|Lever un frein|Libération accrue',
 'La mirtazapine bloque notamment α2 et H1, un récepteur de l’histamine. Le blocage H1 aide à comprendre pourquoi elle peut faire somnoler très tôt.',
 'Quel blocage explique particulièrement la somnolence sous mirtazapine ?',['H1','SERT','D4 seul'],'Les cibles ont des rôles différents. Une sédation précoce ne prouve pas une amélioration de l’humeur.']
 ]],
 ['familles','Reconnaître les cinq familles','Partir du problème clinique','list',3,[
 ['Psychose et dépression','Un psychotrope agit sur le système nerveux central et peut modifier l’humeur, le comportement ou la vigilance. Une famille décrit un usage. Un médicament peut avoir plusieurs indications.',
 'Symptôme|Diagnostic|Indication',
 'Un antipsychotique, aussi nommé neuroleptique, peut atténuer certains symptômes psychotiques. Un antidépresseur peut être indiqué dans un épisode dépressif caractérisé. Une agitation seule ne suffit pas pour choisir une famille.',
 'Une personne âgée devient brutalement agitée. Première étape ?',['Rechercher une confusion et sa cause en urgence','Choisir immédiatement un neuroleptique','Présumer une dépression'],'L’apparition brutale change la priorité. Sécuriser et rechercher une cause passent en premier.'],
 ['Anxiété et sommeil','Un anxiolytique vise une anxiété invalidante. Un hypnotique facilite le sommeil. Les benzodiazépines et les hypnotiques apparentés peuvent tous deux diminuer la vigilance.',
 'GABA-A|Vigilance réduite|Chute possible',
 'L’oxazépam est ici un anxiolytique. Le zolpidem est un hypnotique. Leurs indications et leurs doses sont différentes. L’évaluation des causes et les mesures non médicamenteuses priment.',
 'Quel point commun surveiller chez une personne qui se lève la nuit ?',['La baisse de vigilance','Un blocage D2 obligatoire','Une neutropénie systématique'],'Le ralentissement des réflexes peut entraîner une chute, notamment au lever.'],
 ['Stabiliser l’humeur','Un thymorégulateur vise à limiter certains épisodes du trouble bipolaire. La prévention des rechutes et le traitement d’un épisode en cours sont deux questions distinctes.',
 'Histoire clinique|Phase du trouble|Objectif',
 'Le lithium nécessite un suivi sanguin. La lamotrigine peut prévenir certains épisodes dépressifs bipolaires et demande une augmentation lente. Les deux ne se substituent pas directement.',
 'Dans le trouble bipolaire, quel est l’objectif étudié ici avec la lamotrigine ?',['Prévenir des épisodes dépressifs','Traiter immédiatement une manie','Induire le sommeil ce soir'],'La prévention s’envisage dans la durée et dans une indication précise.']
 ]],
 ['boite','Déchiffrer une boîte','Marque, DCI, forme et dosage','pill',2,[
 ['Deux noms pour un médicament','La dénomination commune internationale, ou DCI, identifie la substance active. Le nom commercial est celui de la spécialité. Plusieurs boîtes peuvent contenir la même substance.',
 'Risperdal|Rispéridone|Antipsychotique',
 'Risperdal est la marque. Rispéridone est la DCI. Antipsychotique est la famille. Retrouver la DCI aide à détecter une prise en double lors de la comparaison des ordonnances.',
 'Une ordonnance mentionne Risperdal et rispéridone. Que vérifier ?',['Un éventuel doublon de substance','Deux familles toujours différentes','La couleur des comprimés'],'Comparer les prises effectives, les formes et les doses avant toute décision.'],
 ['La forme change le calcul','La forme précise comment le médicament se présente. Un comprimé de 5 mg contient cette quantité par comprimé. Une solution à 1 mg/mL contient 1 mg dans chaque millilitre.',
 'Nom|Forme|Quantité par unité',
 'LP signifie libération prolongée. La vitesse de libération peut modifier les horaires et le suivi. Vérifier la présentation exacte et le résumé des caractéristiques du produit, appelé RCP.',
 'Où vérifier la posologie de la présentation exacte ?',['Dans la rubrique 4.2 de son RCP','Sur la seule couleur de la boîte','Dans la posologie d’une autre molécule'],'Le RCP précise indication, posologie, adaptations, contre-indications, interactions et précautions.']
 ]],
 ['calcul','Calculer une prise','Distinguer mg, mL, gouttes et total quotidien','rx',2,[
 ['Une quantité ou un volume ?','Le milligramme mesure une masse de substance active. Le millilitre mesure le volume de liquide. La concentration en mg/mL relie ces deux grandeurs.',
 'mg par prise|÷ mg/mL|mL par prise',
 'Exercice fictif. Une solution contient 2 mg par mL. Pour mesurer 0,5 mg, divise 0,5 par 2. Tu obtiens 0,25 mL. Vérifie en multipliant le volume obtenu par la concentration.',
 'Une solution fictive contient 4 mg/mL. Quel volume contient 2 mg ?',['0,5 mL','2 mL','8 mL'],'2 mg ÷ 4 mg/mL = 0,5 mL. Le dispositif doit permettre de mesurer ce volume.'],
 ['Par prise ou par jour ?','La posologie précise la quantité, la fréquence et la durée. Pour des prises identiques, multiplie la quantité par prise par le nombre de prises dans la journée. Pour des prises différentes, additionne chaque quantité.',
 '0,25 mg|× 2 prises|0,5 mg/j',
 'Pour des gouttes, il faut la quantité par goutte du flacon concerné. Sur un compte-gouttes à 0,1 mg par goutte, 0,5 mg représentent 5 gouttes. Ce facteur ne se transpose pas à un autre flacon.',
 'Exercice fictif. 0,5 mg le matin et 1 mg le soir. Quel total ?',['1,5 mg/j','0,5 mg/j','2 mg/j'],'0,5 + 1 = 1,5. Le nombre de prises seul ne donne pas la dose totale.']
 ]],
 ['terrain','Raisonner en gériatrie','Intégrer le terrain avant la dose','scope',3,[
 ['Décrire le changement','Commence par le niveau habituel d’autonomie, de vigilance et de cognition. Une modification aiguë, fluctuante, avec trouble de l’attention, fait évoquer une confusion. C’est une urgence médicale.',
 'Sécuriser|Identifier la cause|Réévaluer',
 'Vérifie notamment douleur, rétention urinaire, constipation, infection, hydratation et médicaments modifiés. Rassurer, réorienter, remettre lunettes et appareils auditifs peut aider pendant le bilan.',
 'Le patient confus a mal au bas-ventre et n’urine plus. Quelle piste prioritaire ?',['Une rétention urinaire','Une indication automatique d’hypnotique','Une insomnie banale'],'Rechercher et traiter une cause réversible peut améliorer l’agitation. La surveillance reste nécessaire.'],
 ['Reconstituer les prises','Demande ce qui est réellement pris, y compris les médicaments occasionnels. Repère les introductions, arrêts, doublons et associations qui additionnent la sédation. Vérifie les fonctions rénale et hépatique selon la molécule.',
 'Indication|Terrain|Surveillance',
 'Le vieillissement et les maladies associées peuvent modifier l’exposition ou la sensibilité. La dose de départ et les paliers dépendent de la molécule. Une réduction systématique de moitié serait trompeuse.',
 'Pourquoi une dose adulte ne se transpose-t-elle pas automatiquement ?',['Le terrain et la molécule modifient le risque','Toutes les doses se divisent par deux','Seul le poids décide'],'Revenir à la forme, à l’indication et aux adaptations du RCP. Prévoir un objectif et une réévaluation.']
 ]],
 ['veille','Lire le suivi et repérer le danger','Interpréter ce que le patient te montre','shield',4,[
 ['Les constantes de la chambre','FC indique la fréquence cardiaque par minute. TA désigne la pression artérielle, avec une valeur systolique et une valeur diastolique. SpO₂ estime la saturation en oxygène. T° désigne la température.',
 'État initial|Après la prise|Comparaison',
 'Une valeur isolée ne suffit pas. Compare avec l’état initial, le moment de la prise, la position et les symptômes. Un patient plus calme peut aussi être trop sédaté.',
 'Le patient calme a des vertiges debout. Que contrôler ?',['La pression couchée puis debout, si le lever est sûr','La température seule','Le nombre de points du jeu'],'Sécuriser le lever. Une baisse de tension en position debout peut contribuer à une chute.'],
 ['Trois alertes à reconnaître','Une forte fièvre avec rigidité et confusion sous neuroleptique évoque un syndrome malin. Des tremblements marqués et une démarche instable sous lithium font craindre une intoxication. Une somnolence avec respiration lente impose une évaluation urgente, notamment sous sédatifs.',
 'Reconnaître|Alerter|Agir sans attendre',
 'Ces situations exigent une prise en charge médicale immédiate. Autre situation, une benzodiazépine utilisée depuis longtemps expose à un sevrage si on l’arrête brutalement. Hors urgence, prévoir une réduction individualisée avec le prescripteur.',
 'Fièvre, rigidité et confusion sous antipsychotique. Quelle priorité ?',['Évoquer un syndrome malin et déclencher la prise en charge urgente','Attendre la consultation prévue','Attribuer les signes au vieillissement'],'Un effet indésirable grave est possible. L’évaluation urgente prime sur la suite du programme.']
 ]]
];

export const basicCount=basics.length;
export const lessons=basics.map(([id,title,sub,icon,ref,pages])=>({id,title,sub,icon,ref,pages}));
export const order=['ris','hal','clo','esc','ser','mir','oxa','lor','zol','zop','lit','lam'];
export const groups=['Les bases','Antipsychotiques','Antidépresseurs','Anxiolytiques','Hypnotiques','Thymorégulateurs'];
export const outcomes={
 ris:['Quel effet peut suivre le blocage D2 dans la voie motrice ?','Une rigidité','Une recapture accrue de sérotonine','Une amélioration motrice garantie'],
 hal:['Pourquoi se méfier en cas de maladie de Parkinson ?','Le blocage D2 peut aggraver les troubles moteurs','Le traitement remplace la dopamine','Le traitement augmente le signal moteur'],
 clo:['Le modèle montre D4. Que peut-on en conclure ?','C’est une cible parmi plusieurs','D4 explique à lui seul tous les effets','La surveillance du sang devient inutile'],
 esc:['Le transporteur est déjà freiné. Que prévoir pour l’humeur ?','Un bénéfice souvent différé','Une guérison en quelques minutes','Une amélioration obligatoire dès le premier jour'],
 ser:['Que devient la sérotonine quand SERT est inhibé ?','Elle reste plus disponible dans la fente','Elle est recaptée plus vite','Elle ne peut plus être libérée'],
 mir:['Quel changement suit le blocage du frein α2 ?','La libération de noradrénaline peut augmenter','La libération s’arrête','Tous les récepteurs H1 sont activés'],
 oxa:['Le frein GABA est renforcé. Quel risque au lever ?','Une chute par baisse de vigilance','Une amélioration garantie de l’équilibre','Une rigidité par blocage D2'],
 lor:['Qu’arrive-t-il à la réponse au GABA ?','Elle est renforcée','Elle disparaît','Elle est remplacée par une réponse à la dopamine'],
 zol:['Le sommeil est facilité. Que surveiller au réveil ?','Une vigilance encore diminuée','Une absence certaine de somnolence','Un effet antipsychotique'],
 zop:['Quel effet peut accompagner le sommeil facilité ?','Une baisse de vigilance le lendemain','Un blocage D2','Une vigilance toujours intacte'],
 lit:['Que montre ce modèle du lithium ?','Des voies intracellulaires étudiées','Un mécanisme unique définitivement prouvé','Le blocage sélectif du transporteur SERT'],
 lam:['Que peut réduire la modulation des canaux sodium ?','Les décharges répétées et la libération de glutamate','La durée obligatoire des paliers','La nécessité de surveiller la peau']
};
const contrast=[
 ['Quel autre nom désigne la rispéridone ?','Risperdal','Haldol','Seroplex'],
 ['Quelle est la DCI de Haldol ?','Halopéridol','Rispéridone','Oxazépam'],
 ['Quel nom commercial retenir pour la clozapine ?','Leponex','Norset','Lamictal'],
 ['Quelle est la DCI de Seroplex ?','Escitalopram','Sertraline','Zopiclone'],
 ['Quelle marque contient la sertraline ?','Zoloft','Seroplex','Stilnox'],
 ['Quelle est la DCI de Norset ?','Mirtazapine','Lorazépam','Lithium'],
 ['Quel est le nom commercial de l’oxazépam ?','Seresta','Temesta','Haldol'],
 ['Quelle est la DCI de Temesta ?','Lorazépam','Oxazépam','Clozapine'],
 ['Quelle marque contient le zolpidem ?','Stilnox','Imovane','Zoloft'],
 ['Quelle est la DCI d’Imovane ?','Zopiclone','Zolpidem','Lamotrigine'],
 ['Quelle est la substance active de Téralithe ?','Lithium sous forme de carbonate','Lamotrigine','Halopéridol'],
 ['Quelle marque contient la lamotrigine ?','Lamictal','Leponex','Seresta']
];
for(const [i,id] of order.entries()){
 const m=book[id],a=actions[id],q=contrast[i],calc=drills[id];
 const pages=[
 ['Reconnaître et situer',m.ind,[m.brand,m.dci,m.family].join('|'),m.form+'. Dans cette leçon, une seule présentation et une indication précise servent de repère. Confirme toujours les autres usages dans le RCP.',q[0],q.slice(1),m.brand+' est le nom commercial. La DCI est '+m.dci.toLowerCase()+'.'],
 ['Comprendre la cible',a[2]+' '+a[3],a[1]+'|'+m.dci+'|Effet',a[4]+' '+a[5],outcomes[id][0],outcomes[id].slice(1),a[6]],
 ['Dose et suivi',m.ind,[m.brand,'Voie orale',m.form.split(' · ')[0]].join('|'),m.dose+'. '+m.detail,calc[0],null,calc[3],calc],
 ['Prévenir une complication',m.warn,'Bénéfice|Tolérance|Réévaluation',a[5],m.q,m.answers,m.warn]
 ];
 lessons.push({id,title:m.dci,sub:m.brand+' · '+m.family,icon:'pill',med:m,ref:null,pages});
}
