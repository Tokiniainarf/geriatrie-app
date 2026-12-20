/* Dessins et lectures d’images · Gériatrie App */
(({planche,vue,doc,reglage,schema,pile,graphe,fleche,trait,texte,rect,cercle,ovale,repere,etiquette,groupe,definition,os,bleu,vert,encre,corail,or,violet,clair,gris,pale,blanc})=>{
planche('tnc-independance','Une facture oubliée et trois degrés de retentissement',
 ...[
  ['Plainte','La personne remarque un oubli unique. L’examen ne retrouve pas de déclin objectivable et les paiements sont vérifiés sans aide. La plainte justifie d’en rechercher les circonstances et d’en prévoir le suivi.',0,'Aucune aide nouvelle',vert],
  ['Trouble léger','Des erreurs de mémoire sont objectivées. La personne a créé seule un tableau et une alarme. Les démarches restent indépendantes au prix d’un effort nouveau.',1,'Compensation personnelle',bleu],
  ['Trouble majeur','Malgré cette organisation, les impayés se répètent. Le proche vérifie et réalise désormais les virements en raison du déficit cognitif. Une aide nécessaire pour cette activité instrumentale peut suffire à caractériser le retentissement majeur.',2,'Aide devenue indispensable',corail]
 ].map(([label,cap,i,summary,c])=>vue(label,cap,()=>schema(243,
   rect(12,13,376,216,blanc,16,'#cbdce7'),rect(32,34,86,96,pale,6,bleu),
   texte(75,57,'Facture',bleu,15),[73,85,97].map(y=>trait(`M47 ${y}h53`,bleu,1.8)),
   texte(93,119,'€',encre,19,'end'),fleche(126,83,156,83,gris),
   i===0?[cercle(201,82,30,clair,vert),trait('M183 82l11 11 22-24',vert,5)]:
   i===1?[cercle(201,82,30,pale,bleu),trait('M201 62v20l16 8M178 49l-8 9M224 49l8 9',bleu,4)]:
   [cercle(201,66,15,'#fae2d4',corail),trait('M174 109q2-24 27-24t27 24Z',corail,2,'#fae2d4')],
   fleche(245,83,271,83,c),rect(282,48,81,69,clair,9,vert),trait('M302 82l12 12 26-28',vert,4),
   texte(75,159,'Recevoir'),texte(202,159,['Décider','Rappel','Proche'][i],c),texte(322,159,'Payer',vert),
   rect(26,179,348,39,c),texte(200,204,summary,blanc,17)),summary))
);
planche('tnc-temps','Le délai d’installation modifie la priorité',
 ...[
  ['Rupture','M41 62H167L176 158 196 109 226 174 255 149 276 187 306 140 332 163 375 135','Heures ou jours',corail,'Connaître l’état habituel','L’alternance entre périodes de lucidité et inattention depuis ce matin fait rechercher immédiatement une confusion et son facteur déclenchant. Un signe focal brutal appelle les secours pour suspicion d’AVC.'],
  ['Paliers','M41 59H114V98Q150 83 180 90H223V143Q253 132 271 135H332V181H376','Mois ou années',violet,'Dater les événements','Les ruptures successives évoquent notamment des événements vasculaires. Des améliorations partielles sont possibles. Certaines maladies des petits vaisseaux progressent de façon beaucoup plus régulière.'],
  ['Déclin lent','M41 55C260 67 266 130 375 183','Mois ou années',bleu,'Rechercher le premier domaine atteint','Une installation lente permet d’étudier la première difficulté, sa progression et ses compensations. Une rupture aiguë surajoutée garde son caractère urgent, quelle que soit la cause du déclin initial.']
 ].map(([name,d,x,c,k,cap])=>vue(name,cap,()=>schema(303,
  graphe('Fonction par rapport à l’état antérieur',x,242),trait(d,c,4),
  rect(13,251,374,41,blanc,8,c),texte(200,277,k,c,16)),k+'. Axe vertical qualitatif.'))
);
planche('tnc-memoire','De l’apprentissage au rappel différé',
 vue('Encodage','Pour interpréter un oubli, il faut d’abord s’assurer que l’information a été perçue et identifiée. Une mauvaise audition, un trouble attentionnel ou un mot inconnu peuvent fausser le rappel.',
  ()=>pile([['Présenter une information','Sans distraction, dans la langue usuelle.',bleu],['Vérifier la compréhension','Faire reconnaître la catégorie.',vert],['Contrôler le rappel immédiat','Reprendre si l’encodage a échoué.',violet]])),
 vue('Indice utile','Exemple conceptuel. Après l’apprentissage, la personne ne retrouve spontanément que deux éléments. Trois de plus reviennent avec un indice. Ce bénéfice est compatible avec une difficulté de récupération spontanée.',()=>rappelTnc(3),'Deux rappels libres et trois rappels supplémentaires aidés.'),
 vue('Indice peu utile','Même encodage initial et même rappel libre. Cette fois, le guidage apporte peu. Si les conditions étaient bonnes, une mauvaise conservation est possible. Seul un examen standardisé permet d’interpréter un tel profil.',()=>rappelTnc(1),'Deux rappels libres et un seul rappel supplémentaire aidé.')
);
function rappelTnc(k){
 return schema(253,[[5,'Encodés',bleu],[2,'Rappel libre',vert],[2+k,'Avec indice',violet]].map(([n,l,c],j)=>{
   const y=38+60*j;
   return [texte(17,y+5,l,c,16,'start'),Array.from({length:5},(_,i)=>cercle(164+i*43,y,14,i>=n?'#d8e2e8':j===2&&i<2?vert:c)),texte(382,y+5,n+'/5',c,16,'end')]}),
  rect(10,193,380,47,blanc),texte(200,223,'Gain par l’indice  + '+k,violet,19));
}

{
// Une seule moitié de coupe coronale. Le liquide est codé en bleu.
function temporal(atrophie){
 const h=atrophie?22:47,y=157-h;
 return schema(327,
  texte(16,23,'Médial',gris,15,'start'),texte(384,23,'Latéral',gris,15,'end'),
  trait('M38 43Q108 27 149 47T245 52Q283 38 298 63Q330 64 321 102Q343 134 319 160C329 184 308 228 280 229Q259 261 219 246Q191 263 160 239Q123 252 96 225C68 210 63 174 101 148Q124 129 93 98Q63 115 38 92Z',gris,2,'#e9d8c6'),
  trait('M41 74C81 72 105 85 146 77Q177 72 198 65M121 167Q115 203 139 218M266 62Q303 100 284 140Q287 171 258 211M151 230L160 205M218 241L220 216M273 223L266 210M307 163L283 159M313 102L293 112',gris,2.1),
  trait(atrophie?'M93 105C165 78 224 54 256 99Q270 147 229 172Q213 129 187 139L132 150Z':'M94 111Q166 82 241 81Q260 113 235 143L218 113L144 119Z',bleu,2,'#bddcf6'),
  trait(`M117 153Q113 ${y+4} 139 ${y+4}Q152 ${y-7} 171 ${y+3}C192 ${y-3} 227 ${y+6} 224 152C212 167 192 172 171 166Q140 178 117 153Z`,vert,2.5,'#77cbbb'),
  trait(`M129 148Q148 ${y+8} 171 ${y+12}T212 151`,vert,2),
  repere(135,atrophie?105:108,97,128,'Fissure',bleu,'start',15),
  repere(236,atrophie?128:107,320,60,'Corne',bleu,'end',16),
  repere(174,151,224,193,'Hippocampe',vert,'end',16),
  rect(13,267,374,48,atrophie?'#fce5d8':clair),
  texte(200,297,atrophie?'Moins de tissu, plus de liquide':'Hauteur hippocampique conservée',atrophie?corail:vert,17));
}
planche('tnc-hippocampe','Repérer l’atrophie temporale médiale',
 vue('Repères','Sur une coupe coronale passant par le corps de l’hippocampe, identifier la fissure choroïdienne, la corne temporale du ventricule latéral et la hauteur de l’hippocampe. Sur ce dessin, le bleu matérialise les espaces liquidiens.',()=>temporal(false),'Coupe coronale schématique. L’hippocampe vert se situe sous la corne temporale bleue.'),
 vue('Perte de volume','La fissure s’ouvre, la corne temporale s’élargit et l’hippocampe s’amincit. L’échelle visuelle de Scheltens tient compte de ces trois signes, de 0 à 4 par côté. Son interprétation dépend de l’âge et du contexte.',()=>temporal(true),'Les espaces liquidiens occupent davantage de place au-dessus d’un hippocampe plus petit.'),
 vue('Cotation','La cotation MTA, pour atrophie temporale médiale, se fait sur des coupes correctement orientées et comparables. L’ouverture isolée de la fissure est le premier changement. Ces repères qualitatifs doivent être confrontés aux images complètes.',
 ()=>schema(336,['Repères préservés','Ouverture de la fissure','Corne élargie, hauteur un peu réduite','Perte de hauteur marquée','Perte de volume très sévère'].map((l,i)=>{
   const y=34+i*66,c=[vert,bleu,violet,or,corail][i];
   return [rect(12,y-26,376,53,blanc,10),cercle(39,y,16,c),texte(39,y+6,i,blanc,18),texte(68,y+6,l,encre,16,'start')];
 })))
);
// Deux hémisphères et ventricules en coupe axiale. Même repère pour les comparaisons.
function axialTnc(mode='',grade=0){
 const wide=mode==='atrophie'||mode==='hpn',dense=mode==='hpn';
 const liquid=mode==='flair'?'#192635':'#aed7ef',tissue=mode==='flair'?'#677e92':'#eee0d5';
 function hemi(){
  const c=mode==='flair'?'#354657':gris,w=dense?2.3:wide?6:3;
  const wall=trait('M-3 -86Q-7 -103 -30 -96C-58 -94 -82 -72 -86 -39Q-106 -13 -88 32C-88 63 -70 88 -49 93Q-33 113 -9 95C-1 67 -8 19 -3 2Q-8 -25 -3 -86Z',c,2,tissue);
  const grooves=trait('M-63 -75L-44 -52 -49 -41M-22 -95L-21 -69M-84 -39L-67 -29 -52 -32M-94 -5L-67 3M-87 34L-73 29 -68 17M-72 74L-53 53M-41 97L-32 81 -35 67M-7 58L-19 64M-56 83L-55 71',liquid,w);
  const vent=trait(wide?'M-9 -21Q-55 -62 -40 -24C-30 -6 -37 14 -47 39C-59 70 -40 63 -27 45Q-13 30 -9 19Z':'M-9 -19Q-38 -45 -27 -22Q-18 -9 -24 13L-40 45Q-43 58 -28 42L-12 21Z',c,1.8,liquid);
  const lesions=grade===0?'':grade===1?[[47,18,3],[51,39,4],[33,-51,3],[58,-28,3],[36,61,3]].map(([x,y,r])=>cercle(-x,y,r,blanc)).join(''):
    grade===2?trait('M-47 -40q-6-9-13 3t9 11q10 3 12-8t-8-6M-43 22q-9-12-15 2t7 13q5 14 12 3t-4-18',blanc,1,blanc)+cercle(-32,62,4,blanc)+cercle(-35,-62,3,blanc):
    trait('M-40 -58C-53 -62 -64 -29 -55 -8Q-45 0 -60 22C-75 50 -58 70 -42 63Q-54 55 -41 37Q-26 13 -33 3C-40 -25 -24 -20 -40 -58Z',blanc,1.5,blanc);
  const lat=dense?trait('M-89 3Q-69 -8 -55 10L-66 16Z',bleu,1,liquid):'';
  return wall+grooves+vent+lesions+lat;
 }
 const side=hemi();
 return ovale(0,0,103,114,liquid,gris,2.5)+side+'<g transform="scale(-1 1)">'+side+'</g>';
}
const faz=['Sans foyer','Points séparés','Début de confluence','Plages confluentes'];
planche('tnc-vasculaire','Trois lectures différentes de la substance blanche',
 doc('FLAIR','substance-blanche','Coupe axiale FLAIR, liquide ventriculaire noir et plusieurs foyers plus clairs dans la substance blanche des deux hémisphères.','Sur cette coupe, partir des ventricules noirs puis examiner le tissu autour. Plusieurs zones de signal plus élevé sont visibles dans la substance blanche. L’étendue et la topographie s’apprécient sur toute la série. Ce seul cliché ne permet ni cotation complète ni attribution d’un déclin cognitif.'),
 reglage(vue('Fazekas','Faire varier l’étendue des **hypersignaux profonds** de 0 à 3. Les foyers se rejoignent puis occupent de larges plages. Les lésions périventriculaires ont leurs propres repères. Cette transition illustre des catégories, sans prédire l’évolution d’une personne.',
 n=>schema(294,groupe(200,119,axialTnc('flair',n),1),
   rect(24,245,352,40,encre),texte(200,271,n+' sur 3 · '+faz[n],blanc,17)),
  'Vue axiale simplifiée avec modification de la confluence des zones blanches profondes.'),'Comparer les degrés',0,3,1,n=>n+' sur 3 · '+faz[n]),
 doc('Microhémorragies','microhemorragies','Coupe axiale en séquence sensible aux produits du sang. Petits points noirs, nombreux en périphérie postérieure.','Agrandir et regarder les points arrondis très sombres près du cortex. Une distribution strictement lobaire évoque notamment une angiopathie amyloïde. Des atteintes profondes font discuter une artériolopathie hypertensive. Examiner toutes les coupes, éliminer vaisseaux et autres artefacts avant d’interpréter cette répartition.')
);
planche('tnc-dat','Le signal dopaminergique du striatum',
 ...[false,true].map(loss=>vue(loss?'Diminution':'Fixation préservée',loss?
  'Une atténuation postérieure donne une image raccourcie, parfois asymétrique. Cette diminution de fixation du transporteur de la dopamine peut aider à distinguer une maladie à corps de Lewy d’une maladie d’Alzheimer dans une situation incertaine. D’autres syndromes parkinsoniens peuvent produire une anomalie voisine.':
  'La scintigraphie cérébrale au transporteur de la dopamine, ou TEMP au FP-CIT, explore les terminaisons dopaminergiques présynaptiques. Dans ce dessin, les noyaux caudés en avant et les putamens en arrière forment deux virgules. Les couleurs sont conventionnelles.',
  ()=>schema(291,
    texte(200,22,'Avant',gris,16),ovale(200,141,108,109,'#202e47'),
    [-1,1].map(s=>'<g transform="translate(200 131) scale('+s+' 1)">'+
     [28,19,10].map((w,j)=>trait(loss?(s===1?'M21 -22Q28 -18 31 -8':'M21 -22Q34 -19 40 14'):'M21 -22Q44 -20 47 28',[bleu,'#4ecca0','#fbd66b'][j],w)).join('')+
     cercle(22,-22,10,loss&&s===1?'#e49545':'#ff7745')+'</g>'),
    repere(177,109,91,67,'Caudé',or,'start'),
    loss?repere(232,123,307,80,'Réduit',corail):repere(247,157,301,199,'Putamen',or),
    texte(200,277,'Arrière',gris,16)),loss?'Signal plus court, surtout sur le côté droit du dessin.':'Deux signaux en forme de virgule.'))
);

function lobes(kind){
 return schema(304,
  trait('M52 105C63 67 95 50 130 47Q166 22 205 35Q254 31 284 52C323 58 360 109 349 150Q361 189 319 211L273 218Q248 249 190 229Q149 248 122 210Q107 199 103 170C53 187 24 141 52 105Z',encre,2.2,'#ede2d7'),
  trait('M212 39Q184 73 206 92L190 122M76 124Q120 97 158 109L172 94M116 162Q164 130 204 140L267 119M164 184Q220 180 272 157M240 65L272 87 310 83M222 89Q245 84 268 100M173 207Q197 195 225 204L249 192M300 113L312 168 292 195M81 93L110 70 123 77','#b7a598',3.3),
  kind==='frontal'?[
    trait('M52 105C72 63 97 50 132 48Q147 34 177 36Q148 66 166 100L150 129 104 170C55 187 24 141 52 105Z',corail,2,'#f1bcac'),
    trait('M108 170Q148 143 179 142L166 232Q132 234 109 195Z',corail,1.8,'#f2bead'),
    trait('M132 50L120 79 82 95M51 130Q89 125 97 140L110 163M140 112L128 136M113 185L138 179M143 222L154 183',blanc,5),
    repere(115,100,159,83,'Frontal',corail),
    repere(141,198,120,255,'Temporal',corail,'start',16)]:
    [trait('M207 36Q255 31 284 52C323 58 360 109 349 150Q361 189 319 211L273 218Q248 249 190 229L211 177 266 119Q230 112 202 95Q176 66 207 36Z',violet,2,'#d7c8f2'),
    trait('M234 37L257 84 309 75M277 113L265 150 232 159M303 96L320 138 284 182M228 227L241 199 272 179',blanc,5),repere(278,147,207,122,'Postérieur',violet,'start')],
  texte(16,292,'Avant',gris,16,'start'),texte(384,292,'Arrière',gris,16,'end'));
}
planche('tnc-reseaux','Répartition des troubles et régions à examiner',
 vue('Frontotemporal','Un changement des conduites ou du sens des mots conduit à examiner les régions frontales et temporales antérieures, parfois de façon asymétrique. Sur l’imagerie, chercher des sillons élargis et une diminution du volume des circonvolutions dans ces régions.',()=>lobes('frontal'),'Vue latérale du cerveau, régions frontale et temporale antérieure mises en évidence.'),
 vue('Postérieur','Devant des erreurs de lecture, d’orientation du regard ou de localisation dans l’espace, examiner les régions pariétales et occipitales. Un tableau d’atrophie corticale postérieure peut correspondre à une maladie d’Alzheimer. Le dessin ne définit pas la cause de l’atteinte.',()=>lobes('post'),'La zone colorée indique la partie postérieure du cerveau à examiner.'),
 doc('IRM frontotemporale','frontotemporal','Six images en coupes axiales, sagittale et coronale. Les régions frontales et temporales ont perdu du volume et les ventricules se sont élargis.','Dans cette forme à début jeune, les flèches vertes désignent l’atrophie frontale et les jaunes l’atteinte temporale. Les sillons se creusent et les cornes ventriculaires se dilatent, en orange. Suivre la même région sur plusieurs plans. La répartition s’interprète avec les changements du comportement et du langage.')
);
planche('tnc-ventricules','De grands ventricules ont plusieurs explications',
 doc('Coupe T2','atrophie','Sur une coupe axiale en pondération T2, les deux ventricules latéraux et plusieurs sillons sont larges et brillants.','Au centre, le liquide des ventricules latéraux apparaît clair. Comparer leur taille aux espaces situés entre les circonvolutions à la périphérie. L’élargissement conjoint des ventricules et des sillons suggère une perte de volume cérébral. Une coupe seule ne tranche pas entre les causes.'),
 ...[['atrophie','Perte de volume','En cas d’atrophie, la perte de tissu libère de l’espace à la périphérie et au centre. Les ventricules se dilatent passivement, phénomène appelé dilatation ex vacuo.'],
 ['hpn','Hydrocéphalie','Un aspect évocateur associe des ventricules élargis, des scissures sylviennes larges et des espaces serrés à la haute convexité. La distribution disproportionnée des espaces liquidiens, ou DESH, se vérifie sur plusieurs niveaux, en particulier en coronal. L’aspect est schématisé ici en réunissant deux niveaux.']].map(([mode,name,cap])=>vue(name,cap,
 ()=>schema(335,texte(200,24,'Espaces liquidiens en bleu',bleu,16),
  groupe(200,155,axialTnc(mode),1.04),
  rect(13,283,374,42,blanc,8,bleu),texte(200,310,mode==='hpn'?'Convexité serrée, scissures ouvertes':'Sillons et ventricules élargis',bleu,17),
  repere(175,144,95,148,'Ventricule',bleu,'start',15),
  repere(270,mode==='hpn'?160:186,310,mode==='hpn'?120:209,mode==='hpn'?'Scissure':'Sillon',bleu)),name+' et dilatation des ventricules.'))
);
planche('tnc-prion','Un déclin très rapide et des hypersignaux en diffusion',
 doc('Quatre coupes','prion','Quatre IRM repérées de A à D. En B les noyaux gris centraux sont brillants. En C le signal dessine un ruban cortical. En D une région profonde postérieure est mise en évidence.','Les vignettes réunissent des exemples différents. Comparer en A la séquence FLAIR et en B la diffusion, plus démonstrative au niveau des noyaux gris. En C, suivre le ruban cortical lumineux en diffusion dans une autre forme sporadique. En D, l’hypersignal postérieur des thalamus, appelé signe du pulvinar, illustre la forme variante.'),
 vue('Orientation','Ces dessins localisent les deux grands territoires d’intérêt en diffusion. Vérifier la concordance sur la carte ADC et l’ensemble des séquences. Ni ce dessin ni une image isolée ne prouvent une maladie à prions.',
 ()=>schema(296,groupe(200,144,axialTnc('flair'),.94),
  [-1,1].map(s=>ovale(200+s*30,136,9,23,'#fcd067')),
  trait('M130 178Q136 209 160 219L171 214M247 216Q267 210 275 181','#ecfcff',7),
  repere(230,136,284,83,'Noyaux gris',or,'end',15),repere(146,210,103,236,'Cortex',vert,'start',16),
  texte(200,281,'Repérage axial simplifié',gris,16)))
);
planche('tnc-tep','Lire la répartition du métabolisme cérébral en TEP',
 doc('Comparaison','tep-temoin','Illustration de référence en TEP au FDG. Une grande partie de la périphérie corticale est en rouge ou jaune.','Chez ce témoin, observer la continuité du signal cortical et le contraste entre cortex et structures centrales. Les couleurs représentent une intensité relative selon la palette de l’image.'),
 doc('Maladie d’Alzheimer','tep-ad','Exemple de TEP au FDG avec une diminution visible des couleurs chaudes du cortex, plus marquée dans certaines régions bilatérales.','Dans cet exemple de maladie d’Alzheimer, le signal cortical est globalement moindre sur cette représentation. Un profil typique comporte souvent un hypométabolisme temporopariétal, du précunéus et du cingulaire postérieur. Sans normalisation identique et sans la série complète, on ne quantifie pas une différence entre deux images.'),
 vue('Choisir le marqueur','La question posée guide l’examen. Un biomarqueur positif ne mesure pas l’indépendance dans la vie quotidienne.',
  ()=>pile([['IRM anatomique','Où le tissu a-t-il perdu du volume ?',bleu],['TEP au FDG','Quelles régions consomment moins ?',vert],['TEP amyloïde','Y a-t-il des dépôts amyloïdes ?',violet],['TEMP dopaminergique','La fixation striatale est-elle diminuée ?',or]]))
);
planche('tnc-aidant','Quand le refus d’un soin traduit un autre besoin',
 vue('Reconstituer','Situation fictive. Le refus débute depuis une chute. Il faut apprécier d’abord la sécurité et rechercher une douleur ou une lésion. Demander son accord à la personne, fractionner la toilette et interrompre un geste douloureux.',
  ()=>pile([['Avant le geste','Elle sourit et parle normalement.',bleu],['Pendant le geste','Elle repousse la main à l’habillage.',corail],['Après l’arrêt','Elle tient son épaule et se calme.',or]])),
 vue('Répondre','Après prise en charge de la cause, définir une adaptation avec la personne et la réévaluer en présence du proche. Si le refus est nouveau, conserver le raisonnement aigu, y compris devant des troubles cognitifs anciens.',
  ()=>pile([['Examiner','Traumatisme, douleur, confusion.',corail],['Aménager le soin','Choisir l’heure et respecter les pauses.',vert],['Faire le point','Douleur, participation et charge du soin.',bleu]]))
);
}

planche('tnc-volumes','Comparer deux IRM au niveau des hippocampes',
 doc('Volume préservé','volume-temoin','Chez un témoin, les hippocampes en jaune sont bien visibles dans les trois plans. Une fine zone violette correspond aux cornes temporales.','Regarder d’abord la coupe en haut à droite. En jaune, chaque **hippocampe** se situe sous une fine corne temporale violette. Le vert délimite la partie haute des ventricules latéraux. En bas à gauche, la croix représente le volume hippocampique de cette personne dans une population de référence du même âge.'),
 doc('Atrophie','volume-reduit','Dans ce second exemple, le jaune occupe moins de place et les cornes temporales violettes s’agrandissent. La croix du graphique de gauche est au-dessous du premier percentile.','Chez cette autre personne présentant un trouble neurocognitif majeur, les hippocampes sont plus petits et les cornes temporales plus larges. Le rapport du volume des cornes à celui des hippocampes augmente, comme l’illustre le graphique central. La volumétrie dépend de la méthode utilisée et ne suffit pas à identifier la cause du trouble.')
);
planche('tnc-hpn','Hydrocéphalie à pression normale, deux examens à interpréter',
 doc('Cas 1 · FLAIR','hpn-flair','Sur trois coupes axiales, les ventricules latéraux et les cornes temporales sont dilatés. Des flèches indiquent la largeur des scissures sylviennes et le resserrement des sillons vers le sommet.','En A, diviser la largeur maximale des cornes frontales par le diamètre interne maximal du crâne. Ici, 48,62 divisé par 115,75 donne un **indice d’Evans de 0,42**. En B, regarder les cornes temporales élargies. En C, les scissures sylviennes sont larges et les sillons près du sommet sont serrés. Ce contraste est plus évocateur que la seule taille des ventricules.'),
 doc('Cas 2 · T2','hpn-angle','Chez une autre personne, les ventricules sont dilatés en T2. L’angle entre les ventricules sur la coupe coronale D mesure 86 degrés.','Chez cette seconde personne, l’indice d’Evans est de **0,36** en A. En D, l’angle calleux mesuré en coupe coronale est de 86°. Un angle resserré renforce la suspicion si la coupe est bien orientée. Un indice supérieur à 0,30 documente une ventriculomégalie, fréquente aussi dans d’autres affections. Revenir à la marche, à l’évolution et au bilan spécialisé avant de discuter une dérivation.')
);

planche('humeur-activite','Pourquoi la promenade s’est-elle arrêtée ?',
 ...[
  ['Obstacle physique','Elle souhaite sortir, souffre au premier pas et retrouve le plaisir lorsqu’un accompagnement rend la sortie possible. Explorer la douleur et la mobilité, puis vérifier les autres domaines de l’humeur.',[1,1,1,0,1,1,1],or,'Douleur à la marche','Sortie aménagée'],
  ['Initiative','Elle n’organise plus la promenade. Une fois accompagnée, elle prend plaisir à l’activité. Ce contraste fait explorer l’initiative et les fonctions exécutives, ainsi que l’humeur.',[0,0,0,0,1,1,1],bleu,'Le départ est difficile','Une fois sur place'],
  ['Plaisir','Elle se rend au parc mais n’éprouve plus le plaisir habituel, même lorsqu’elle retrouve ses amis. Rechercher une anhédonie plus générale et les autres symptômes d’un épisode dépressif.',[0,0,0,0,0,0,0],violet,'Sortie possible','Peu de satisfaction']
 ].map(([label,cap,d,c,a,b])=>vue(label,cap,()=>schema(250,
   texte(16,28,'Plaisir anticipé ou éprouvé',gris,16,'start'),
   rect(18,48,171,135,blanc,11,'#ccdae3'),rect(212,48,170,135,blanc,11,'#ccdae3'),
   texte(103,77,'Avant de sortir',c,16),texte(297,77,'Au parc',c,16),
   [0,1].map((j)=>{
    const x=104+193*j,ok=d[j?6:1];
    return [cercle(x,126,37,ok?clair:pale,ok?vert:gris,2),
     cercle(x-13,118,3,encre),cercle(x+13,118,3,encre),
     trait(`M${x-15} 135q15 ${ok?18:0} 30 0`,ok?vert:gris,3)];
   }),fleche(188,128,212,128,c),
   texte(101,214,a,c,15),texte(299,214,b,c,15)),
   a+' puis '+b+'.'))
);
planche('humeur-episode','Documenter les symptômes sur une même période',
 vue('Journal fictif','Chaque colonne correspond à une journée. Le journal aide à préciser les dates et le chevauchement de difficultés. Les cases blanches sont des jours où la personne dit ne pas avoir ressenti le symptôme. Cet exemple ne couvre pas l’ensemble de l’entretien.',
 ()=>schema(303,texte(15,27,'Quatorze jours successifs',encre,18,'start'),
  [1,4,7,10,14].map(i=>texte(118+18.8*i,58,'J'+i,gris,14)),
  [['Humeur',bleu,[2]],['Plaisir',violet,[]],['Sommeil',or,[0,3]],['Énergie',vert,[6]],['Attention',bleu,[1,9]],['Poids',corail,[0,1,2,3,4,5,6,7,8,9,10,11,12,13]]].map(([l,c,skip],i)=>{
    const y=70+i*30;
    return [texte(16,y+16,l,c,16,'start'),Array.from({length:14},(_,j)=>rect(129+j*18.8,y,15,20,skip.includes(j)?blanc:c,4,skip.includes(j)?'#b4c6cf':'none'))];
  }),rect(15,270,16,19,bleu,3),texte(42,285,'Symptôme présent selon le récit',encre,16,'start')),
 'Sur deux semaines, cinq domaines fréquemment atteints et poids stable.'),
 vue('Lecture clinique','L’examen vérifie notamment le changement par rapport à l’état antérieur, la souffrance, le retentissement et les diagnostics différentiels. Une idée suicidaire impose une évaluation, quelle que soit la durée des autres symptômes.',
 ()=>schema(260,rect(15,10,370,60,pale),texte(200,35,'Humeur dépressive ou perte',bleu,18),texte(200,56,'d’intérêt ou de plaisir',bleu,18),
  fleche(199,73,199,92),rect(15,99,370,61,blanc,9,vert),texte(200,123,'Au moins 5 domaines sur 9 au total',vert,17),texte(200,145,'sur au moins 2 semaines',vert,17),
  fleche(200,165,200,184),rect(15,190,370,60,encre),texte(200,214,'Retentissement, autres causes,',blanc,17),texte(200,237,'antécédents et sécurité',blanc,17)))
);
planche('humeur-securite','Sécuriser la situation avant la sortie',
 vue('Danger immédiat','Le tableau décrit une priorité d’action en France. Assurer une présence et solliciter les secours sans attendre. Une mesure de sécurité ne doit pas exposer les intervenants à un danger.',
  ()=>schema(290,rect(10,9,380,55,corail),texte(200,43,'Danger imminent ou geste récent',blanc,18),
   [14,208].map((x,i)=>[fleche(x+89,69,x+89,100,corail),
    rect(x,106,178,73,'#fde8dd',10),texte(x+89,133,['Assurer une','Demander un'][i],corail,16),texte(x+89,156,['présence continue','secours urgent'][i],corail,16),
    fleche(x+89,186,x+89,210,vert)]),
   rect(10,216,380,63,clair),texte(200,241,'Transmettre au soignant qui prend',vert,17),texte(200,263,'effectivement le relais',vert,17))),
 vue('Plan partagé','En l’absence de danger immédiat, anticiper une aggravation avec des contacts utilisables et un prochain rendez-vous. Le plan se construit avec la personne et se met à jour si la situation change.',
  ()=>pile([['Reconnaître','Ses premiers signes personnels.',bleu],['Se mettre en sécurité','Présence, lieu sûr, appui du proche.',vert],['Joindre une aide','Contact accessible, recours urgent.',corail],['Revoir ensemble','Date et personne chargée du suivi.',violet]]))
);
planche('humeur-profils','Humeur et cognition dans le temps',
 ...[
  ['Amélioration liée','M45 77Q94 196 161 187T277 100Q325 52 368 63','Les difficultés cognitives deviennent moins marquées en même temps que l’humeur s’améliore. Comparer les activités antérieures et les tests réalisés dans de bonnes conditions. Prévoir un suivi en cas de difficulté persistante.'],
  ['Difficultés persistantes','M45 79Q111 86 158 130T265 159Q311 168 370 179','Malgré la reprise du plaisir et une amélioration de l’humeur, la gestion des activités complexes continue à se dégrader. Poursuivre la recherche de troubles cognitifs et des autres causes. Les deux affections peuvent coexister.']
 ].map(([l,d,cap])=>vue(l,cap,()=>schema(298,
   graphe('Fonctionnement habituel en haut','Mois',245),trait('M45 57C65 105 85 180 136 174S210 155 252 96T367 44',vert,4),trait(d,violet,4,'none','8 7'),
   trait('M23 269h36',vert,4),texte(71,275,'Humeur',vert,16,'start'),
   trait('M190 269h35',violet,4,'none','7 6'),texte(239,275,'Cognition',violet,16,'start')),
   'Courbes qualitatives fictives. '+l+'.'))
);
planche('humeur-reperage','Interpréter la mini-GDS française à quatre items',
 ...[0,2].map(n=>vue(n?'Deux réponses cotées':'Aucune réponse cotée',n?
 'Une seule réponse cotée ou davantage conduit à explorer une dépression possible. Un total de deux ne renseigne ni sur l’intensité de l’épisode ni sur la sécurité de la personne. Utiliser les consignes validées du questionnaire.':
 'Dans cet exemple, les quatre réponses ont pu être recueillies et aucune n’est cotée. La probabilité est plus faible. Si l’entourage rapporte un changement, si l’entretien est incertain ou si la personne évoque la mort, poursuivre l’évaluation clinique.',
  ()=>schema(212,texte(200,27,'Quatre items, de 0 à 1 chacun',encre,17),
   [0,1,2,3].map(i=>{
    const yes=n&&i%2;return [cercle(69+87*i,78,25,yes?or:pale),texte(69+87*i,85,yes?1:0,yes?blanc:gris,19)];
   }),rect(14,123,372,77,n?'#fae6d3':clair),texte(200,154,n+' sur 4',n?or:vert,20),
   texte(200,181,n?'Approfondir en entretien':'Probabilité plus faible',n?or:vert,18)),
   n?'Deux items sur quatre cotés. Entretien nécessaire.':'Zéro sur quatre, sans exclusion diagnostique.'))
);
planche('humeur-therapies','Passer de l’objectif à une activité réalisable',
 vue('Reprise progressive','Exemple d’activation comportementale. Choisir une activité qui a du sens, lever l’obstacle le plus concret et mesurer le ressenti après l’essai. L’objectif peut changer si la fatigue ou la douleur augmente.',
 ()=>pile([['Souhait','Revoir une amie du quartier.',bleu],['Obstacle','Le trajet à pied est trop long.',or],['Premier essai','Proposer un trajet accompagné.',vert],['Retour','Plaisir, fatigue, difficulté du trajet.',violet]])),
 vue('Suivre un objectif','Toujours avec le patient, choisir un indicateur simple. Dans cet exemple, la reprise des contacts progresse avant la durée des sorties. Cette mesure fonctionnelle personnelle complète l’entretien clinique.',
 ()=>schema(251,texte(15,27,'Jours avec une sortie dans la semaine',encre,17,'start'),
 [0,1,2,2,4].map((v,i)=>[rect(33+72*i,58,42,130,pale,6),rect(33+72*i,188-v*18.5,42,v*18.5,vert,3),texte(54+72*i,179-v*18.5,v,vert,17),texte(54+72*i,220,'S'+(i+1),encre,16)])),
 'Exemple sur cinq semaines. Aucune sortie au départ puis quatre à la fin.')
);
planche('humeur-suivi','Surveiller la sécurité avant de juger l’efficacité',
 vue('Repères de suivi','Exemple de calendrier à adapter à la sévérité et au traitement. Le premier contact a lieu plus tôt en cas de risque particulier. Chez la personne âgée, le délai de six à douze semaines se compte à partir de la dose minimale efficace. Le danger ou une aggravation entraîne une évaluation immédiate.',
  ()=>schema(335,trait('M40 43V290','#b5cfd7',6),
   [['Début','Bilan initial et plan de sécurité',bleu],['1re semaine si risque suicidaire','Revoir la sécurité et le soutien',corail],['Dans les deux premières semaines','Vérifier tolérance et prises réelles',or],['Après 6 à 12 semaines à la dose','minimale efficace, évaluer l’effet',vert]].map(([t,l,c],i)=>{
    const y=12+i*81;return [cercle(40,y+31,10,c,blanc,3),rect(67,y,320,63,blanc),texte(79,y+25,t,c,16,'start'),texte(79,y+48,l,encre,15.5,'start',570)];
   })))
);
planche('humeur-rechute','Réponse, rémission et nouvelle aggravation',
 ...[
  ['Rechute','M45 51Q116 158 156 170Q193 187 220 181C269 170 278 97 370 76','Les symptômes reprennent avant une récupération durable. Réévaluer sans attendre la sécurité, l’adhésion, le diagnostic et les événements intercurrents.'],
  ['Récidive','M45 51Q116 158 156 170Q203 190 265 181C317 178 322 93 370 70','Après un rétablissement durable, un nouvel épisode correspond à une récidive. Le dessin schématise les périodes sans imposer de durée diagnostique à l’axe du temps.']
 ].map(([l,path,cap],k)=>vue(l,cap,()=>schema(276,
  graphe('Intensité des symptômes','Temps',266),
  rect(39,155,337,61,'#def4e9',0),trait('M40 154H377',vert,1.8,'none','5 7'),texte(53,200,'Rémission',vert,15,'start'),
  trait(path,violet,4),repere(k?333:277,k?120:132,224,79,l,violet,'start',16)),l+' après une phase d’amélioration.'))
);


planche('vigilance-fluctuante','Un examen normal entre deux épisodes',
 ...[
  ['Attention','À midi, une conversation brève paraît normale. La transmission du matin et l’aide au repas du soir montrent des décrochages. La ligne relie des observations, sans mesure entre les visites.',['Perd le fil','Suit le récit','Se disperse','Décroche'],[169,57,119,164],bleu],
  ['Éveil','La même personne est difficile à réveiller tôt le matin, puis éveillée et enfin hypervigilante. Le passage par un contact habituel ne clôt pas l’enquête.',['Somnolence','Éveil usuel','Éveil usuel','Hyperéveil'],[174,116,116,54],violet]
 ].map(([label,cap,values,y,c])=>vue(label,cap,()=>schema(243,
   texte(16,23,label+' au fil de la journée',gris,16,'start'),
   [53,150,246,344].map((x,i)=>[trait(`M${x} 39V201`,'#d7e5ea',1.5),texte(x,227,['7 h','12 h','16 h','20 h'][i],encre,16)]),
   trait(`M53 ${y[0]}L150 ${y[1]}L246 ${y[2]}L344 ${y[3]}`,c,3,'none','5 6'),
   [53,150,246,344].map((x,i)=>[cercle(x,y[i],7,c,blanc,2),texte(x,y[i]+(i===2?31:y[i]>150?23:-14),values[i],c,15)])),
   values.join(', ')+'.')));
planche('confusion-comparer','Quelle information manque au premier entretien ?',
 ...[
   ['Au lit','Le patient n’écoute plus la fin des questions. Une seule observation ne permet pas de dater cette difficulté.',['Entretien actuel','Attention brève. Regard détourné.'],['État de référence','Pas encore documenté.'],['Donnée à obtenir','Dernier échange habituel daté.']],
   ['Avec le proche','La chronologie identifie un changement. On peut rechercher ce qui est arrivé entre le dîner et le petit-déjeuner et vérifier les fluctuations depuis cette rupture.',['La veille à 19 h','Il racontait sa journée à sa sœur.'],['Ce matin à 8 h','Il s’endort au petit-déjeuner.'],['À la visite de 11 h','Il perd le fil en quelques mots.']]
 ].map(([t,cap,a,b,d])=>vue(t,cap,()=>pile([[...a,bleu],[...b,or],[...d,vert]]),[a,b,d].map(row=>row.join(' ')).join(' '))));
planche('confusion-reserve','Quand les agressions dépassent la réserve',
 ...[
  ['Réserve réduite','Exemple conceptuel. Chez une personne déjà fragile, plusieurs facteurs d’intensité modérée peuvent se conjuguer. Aucun seuil chiffré ne permet de prédire une confusion.',126,[['Douleur',42],['Rétention',46],['Nuit blanche',39]]],
  ['Réserve préservée','Une affection sévère peut aussi provoquer un syndrome confusionnel chez une personne auparavant autonome. L’urgence s’apprécie sur l’état clinique actuel.',75,[['Infection grave',96],['Hypoxémie',76]]]
 ].map(([t,cap,seuil,risques])=>vue(t,cap,()=>{
  let h=219;
  return schema(260,texte(15,26,'Charge des facteurs déclenchants',encre,17,'start'),
   rect(24,44,352,175,'#e4f3f1',9),rect(24,44,352,seuil-44,'#ffe7df',9),
   trait(`M25 ${seuil}H375`,corail,2,'none','5 6'),texte(35,seuil-10,'Rupture',corail,16,'start'),
   texte(35,seuil+24,'Réserve',vert,16,'start'),texte(35,seuil+45,'disponible',vert,16,'start'),
   risques.map(([label,charge],i)=>{
    h-=charge;
    return [rect(176,h,179,charge-2,[bleu,violet,or][i],6),texte(265,h+charge/2+5,label,blanc,16)];
   }),texte(199,244,'Représentation sans unité clinique',gris,15));
 },t+' et accumulation de '+risques.map(a=>a[0].toLowerCase()).join(', ')+'.')));
planche('confusion-orienter','Organiser les soins en fonction du risque',
 vue('Urgence','Un danger clinique immédiat appelle les secours. La faisabilité du bilan et de la surveillance intervient aussi dans la décision d’hospitaliser.',()=>schema(271,
 rect(12,10,376,54,corail),texte(200,33,'Pronostic menacé ou danger immédiat',blanc,16),texte(200,53,'pour la personne ou son entourage',blanc,16),
 fleche(199,67,199,84,corail),rect(37,89,326,52,'#ffe4d8'),texte(200,113,'Appel urgent et protection',corail,17),texte(200,132,'15 ou 112 en France',encre,16),
 fleche(198,146,198,168,corail),rect(12,174,376,84,blanc),texte(200,200,'Transmettre dès le premier appel',bleu,18),
 texte(200,223,'Dernier état habituel, constantes,',encre,16),texte(200,245,'signes focaux, traitements et risques.',encre,16)),
 'En cas de menace ou de danger, alerter, protéger et préciser la chronologie.'),
 vue('Sur place','Il faut pouvoir satisfaire l’ensemble de ces conditions. Un seul obstacle important peut imposer une hospitalisation, même si les constantes sont encore rassurantes.',()=>pile([
  ['Évaluer et traiter sans délai','Bilan et soins réellement possibles.',bleu],
  ['Préserver les besoins de base','Boire, manger, éliminer en sécurité.',vert],
  ['Garantir une surveillance','Proche ou soignant disponible.',violet],
  ['Programmer le nouvel examen','Heure et motifs de recours urgent.',corail]
 ])));

planche('confusion-4at','4AT et poids de la chronologie',
 ...[
  ['Avant l’appel','Au moment de la visite, éveil normal, une erreur parmi les quatre repères et cinq mois correctement énoncés à rebours. La chronologie reste inconnue. Ce total provisoire ne doit pas rassurer.',0],
  ['Après l’appel','La fille rapporte une rupture marquée depuis la veille, encore manifeste ce matin. Les observations au lit sont inchangées. Ce renseignement ajoute quatre points. Il faut apprécier cliniquement le syndrome et en chercher la cause.',4]
 ].map(([t,cap,k])=>vue(t,cap,()=>schema(294,
   ['Éveil','Repères','Attention','Changement aigu'].map((label,i)=>{
     const n=[0,1,1,k][i],y=14+i*46,c=[bleu,bleu,bleu,corail][i];
     return [texte(19,y+23,label,encre,16,'start'),Array.from({length:i===1||i===2?2:4},(_,j)=>rect(179+36*j,y,29,30,j<n?c:'#dce7ec',6)),texte(359,y+22,i===3&&!k?'?':n,c,19)];
   }),rect(14,207,372,72,k?'#ffe5da':pale),texte(200,236,k?'6 sur 12':'2 points connus',k?corail:bleu,20),
   texte(200,264,k?'Confusion possible':'Chronologie à documenter',encre,17)),
  k?'Le témoignage porte le total de 2 à 6. Une confusion est possible.':'Les repères et l’attention valent chacun un point. Le changement aigu reste à vérifier.')));
planche('confusion-cam','Comment les domaines de la CAM s’associent',
 ...[
   ['Raisonnement','Les deux premiers domaines sont nécessaires. Il faut en plus une pensée désorganisée ou un niveau de conscience anormal, parfois les deux. Interpréter le résultat avec l’examen et l’évolution.',0],
   ['Forme hypoactive','Depuis hier, la patiente décroche et s’assoupit de façon inhabituelle. Malgré des réponses cohérentes pendant les brefs échanges, les domaines 1, 2 et 4 sont présents.',1],
   ['Confusion à préciser','Il existe une rupture récente et un discours décousu. L’attention reste à évaluer dans de bonnes conditions. La règle ne peut pas être appliquée tant que ce domaine nécessaire manque.',2]
 ].map(([t,cap,k])=>vue(t,cap,()=>{
  const actif=k===1?[1,1,0,1]:k===2?[1,0,1,0]:[1,1,1,1];
  const couleur=i=>actif[i]?vert:gris;
  const fond=i=>actif[i]?clair:blanc;
  return schema(327,
   rect(12,10,376,46,fond(0),9,couleur(0)),texte(201,39,'1 · Début aigu ou fluctuations',couleur(0),17),
   texte(200,78,'ET',gris,15),rect(12,88,376,46,fond(1),9,couleur(1)),texte(201,116,k===2?'2 · Inattention à explorer':'2 · Inattention',couleur(1),17),
   texte(200,156,'ET',gris,15),rect(10,166,171,74,fond(2),9,couleur(2)),rect(219,166,171,74,fond(3),9,couleur(3)),
   texte(95,197,'3 · Pensée',couleur(2),16),texte(95,218,'désorganisée',couleur(2),16),texte(200,208,'OU',gris,15),
   texte(305,197,'4 · Niveau de',couleur(3),16),texte(305,218,'conscience altéré',couleur(3),16),
   rect(11,264,378,48,k===2?or:bleu),texte(200,294,['Domaines 1 et 2 avec 3 ou 4','Domaines 1, 2 et 4 présents','Données encore incomplètes'][k],blanc,17));
 },cap)));
planche('confusion-bilan','Du signe d’appel à l’examen utile',
 ...[
   ['Dès l’arrivée','La glycémie capillaire et l’évaluation des détresses sont immédiates. La suite du bilan est adaptée au terrain, à l’examen et aux prises réelles.',[
     ['Menace vitale','Éveil, respiration, pouls, tension.'],['Anomalie corrigible','Glycémie, oxygénation, température.'],['Contexte et point d’appel','Douleur, vessie, transit, neurologie.'],['Bilan initial','Biologie, ECG et prises réelles.']]],
   ['Neurologie','Ces lignes représentent trois voies indépendantes selon les signes. En cas de déficit focal brutal, engager la filière neurovasculaire sans attendre la fin du bilan biologique.',[
    ['Déficit ou traumatisme','Imagerie cérébrale selon l’urgence.'],['Suspicion de crise persistante','EEG et avis neurologique urgents.'],['Tableau méningé','Bilan urgent et ponction si possible.']]],
   ['Persistance','Une première cause traitée ne doit pas faire ignorer les conséquences de la confusion elle-même. La réévaluation peut révéler une nouvelle affection.',[
    ['Évolution','Revoir éveil, attention et constantes.'],['Cause initiale','Traitement reçu et effet attendu.'],['Événement intercurrent','Chute, déshydratation, inhalation.'],['Nouvelle hypothèse','Examens de seconde intention.']]]
 ].map(([t,cap,rows],j)=>vue(t,cap,()=>j===1?schema(257,rows.map(([a,b],i)=>[
  rect(13,9+i*83,374,70,blanc,9),rect(13,9+i*83,7,70,[corail,bleu,violet][i],3),texte(33,36+i*83,a,[corail,bleu,violet][i],17,'start'),texte(33,60+i*83,b,encre,16,'start')
 ])):pile(rows.map((r,i)=>[...r,[corail,bleu,violet,vert][i]])),rows.map(row=>row.join('. ')).join(' '))));
planche('confusion-journee','Prévenir la désorganisation du rythme de vie',
 vue('Sur 24 heures','Exemple de journée à adapter aux habitudes. Préserver le sommeil tout en maintenant chaque soin nécessaire à la sécurité.',()=>schema(310,
  trait('M49 32V280','#b1c7d4',6),
  [['Réveil','Lumière, lunettes et appareil auditif.',or],['Matinée','Mobilisation et accès aux toilettes.',vert],['Repas','Douleur, boissons et aide adaptée.',bleu],['Soirée','Repères familiers et environnement.',violet],['Nuit','Calme et soins regroupés si possible.',encre]].map(([a,b,c],i)=>{
    const y=30+62*i;
    return [cercle(49,y,14,c,blanc,3),texte(79,y-1,a,c,17,'start'),texte(79,y+20,b,encre,16,'start')];
  })),
  'Repères sensoriels au réveil, mobilité le jour, repas accompagnés et sommeil protégé la nuit.'),
 vue('À la relève','Privilégier des faits observés plutôt qu’une appréciation générale comme « va mieux ». Comparer les activités sur plusieurs relèves.',()=>pile([
  ['Contact','Conversation suivie au petit-déjeuner.',bleu],
  ['Déplacement','Trajet aux toilettes avec une aide.',vert],
  ['Apports','Un verre bu sans toux au repas.',violet],
  ['Nouvelle alerte','Difficile à éveiller à 16 h. Réévaluer.',corail]
 ])));
planche('confusion-danger','Face à un geste dangereux',
 vue('Premier contact','Ne jamais différer la correction d’une détresse. Le soin peut lui-même être le déclencheur du geste de défense.',()=>pile([
  ['Protéger et appeler du renfort','Écarter le danger et laisser un espace.',corail],
  ['Réduire les stimulations','Une voix, une explication à la fois.',bleu],
  ['Chercher ce qui gêne','Peur, douleur, besoin d’uriner.',or],
  ['Réévaluer le risque','Le geste dangereux persiste-t-il ?',vert]
 ])),
 vue('Si le danger persiste','Le recours au médicament est une décision médicale individualisée. Documenter l’objectif et l’horaire du prochain examen avant de renouveler une prise.',()=>pile([
  ['Décrire le risque concret','Vérifier les autres solutions.',bleu],
  ['Vérifier les contre-indications','Terrain neurologique, ECG, cumuls.',corail],
  ['Si prescription nécessaire','Dose minimale et traitement bref.',or],
  ['Revoir avant de poursuivre','Éveil, respiration, tension, déglutition.',vert]
 ])));



planche('palliatif-trajectoires','Une même perte d’autonomie peut suivre plusieurs trajectoires',
 ...[
  ['Décompensations','M43 48Q90 50 108 70L119 140Q139 84 167 88L186 99L196 176Q219 114 251 122L277 138L294 201Q313 145 336 170T371 213',119,140,'Crise','Certaines défaillances d’organe alternent des crises et des récupérations partielles. Comparer la capacité fonctionnelle après chaque retour à domicile.'],
  ['Déclin lent','M43 96Q99 107 135 118T217 148Q243 165 274 166T372 216',222,151,'Besoins croissants','Une fragilité importante ou une maladie neurocognitive avancée peut évoluer par petites pertes successives. Interroger les proches sur la marche et les repas.'],
  ['Inflexion rapide','M43 53Q167 54 207 65C276 80 273 120 303 166L368 219',280,121,'Inflexion','Après une période relativement stable, la dépendance peut progresser en peu de temps. Rechercher une cause réversible et anticiper sans attendre la prochaine crise.']
 ].map(([l,path,x,y,t,cap],k)=>vue(l,cap+' Courbe illustrative sans valeur pronostique individuelle.',()=>schema(268,
  graphe('Autonomie','Temps',266),trait(path,bleu,4),repere(x,y,k===0?169:k===1?184:218,k===0?187:k===1?70:131,t,corail,k===0?'end':'start')
 ),l+'. Le tracé représente une évolution possible de l’autonomie.'))
);
planche('palliatif-besoins','Ce que révèle la peur de manquer d’air',
 ...[
  ['La personne',bleu,'« Je n’ose plus dormir. »',[['Corps','Essoufflement au repos ou couché'],['Vécu','Peur de la nuit et de la prochaine crise'],['Priorité','Rester à table avec son mari']]],
  ['Son conjoint',violet,'« Je la surveille toute la nuit. »',[['Ressources','Qui peut venir la nuit ?'],['Charge','Sommeil du proche et épuisement'],['Soutien','Prévoir une aide et du répit']]],
  ['Une décision partagée',vert,'Conserver ce qui compte pour elle',[['Aujourd’hui','Rechercher une congestion'],['Ce soir','Recours et prescriptions accessibles'],['Au prochain contact','Repas, sommeil et gêne respiratoire']]]
 ].map(([name,c,t,rows])=>vue(name,'Situation fictive du chapitre. '+(name==='La personne'?'Demander ce que la personne veut préserver et ce qui l’empêche actuellement de le faire.':name==='Son conjoint'?'Vérifier avec son accord ce que l’entourage peut assurer et pour combien de temps.':'Le suivi porte sur l’objectif de vie autant que sur la réponse physiologique.'),()=>schema(316,
   rect(13,10,374,53,c,14),texte(200,43,t,blanc,17),rows.map(([t,l],j)=>[rect(13,78+79*j,374,66,blanc,8),texte(28,103+79*j,t,c,17,'start'),texte(28,129+79*j,l,encre,16,'start',560)]))))
);
planche('entretien-palliatif','Ouvrir la discussion sans décider à la place du patient',
 ...[
  ['Comprendre','Que retenez-vous de ce séjour ?','Je respire un peu mieux,','mais la nuit me fait peur.','Faire préciser ce qui se passe la nuit avant de présenter un projet ou une information pronostique.'],
  ['Explorer','Qu’est-ce qui vous inquiète le plus ?','Que mon mari ne sache pas','qui appeler si cela revient.','La crainte porte sur une difficulté concrète de recours. Elle ne signifie pas que la personne refuse l’hospitalisation.'],
  ['Vérifier','Si la gêne revient, que ferez-vous ?','Je montre le plan à mon mari.','On sait qui appeler d’urgence.','Faire reformuler la conduite prévue, vérifier les numéros et réexaminer l’organisation avec l’aidant.']
 ].map(([name,q,a,b,cap])=>vue(name,'Exemple de dialogue fictif. '+cap,()=>schema(244,
  texte(16,25,'Soignant',bleu,16,'start'),rect(12,37,362,59,pale,14),texte(193,72,q,bleu,16),
  trait('M32 91L22 111L52 91',pale,2,pale),texte(384,132,'Patiente',vert,16,'end'),
  rect(50,144,337,76,clair,14),trait('M355 215L373 235L373 214',clair,2,clair),texte(218,175,a,vert,17),texte(218,201,b,vert,17)
 ),'Soignant. '+q+' Patiente. '+a+' '+b))
);
planche('proportion-soins','Une ponction pleurale a-t-elle aidé ?',
 vue('Avant le geste','Exemple d’une personne qui veut pouvoir parler plus longtemps avec sa famille. L’évaluation médicale et les souhaits du patient déterminent la pertinence du geste.',()=>schema(284,
  trait('M199 29V87L152 122M199 87L243 122',gris,12),
  trait('M165 42C104 35 64 149 77 207Q134 219 173 190L179 99Q175 50 165 42Z','#a85b4c',3,'#f8cbba'),
  trait('M224 48C277 28 337 119 332 210Q270 232 223 191L220 94Z',bleu,3,'#a8d7f0'),
  trait('M232 46Q291 51 310 133Q277 159 226 142L219 81Q219 53 232 46Z','#a85b4c',3,'#f8cbba'),
  repere(268,175,227,247,'Épanchement pleural',bleu,'start',16),repere(257,98,312,43,'Poumon',corail,'end',15)
 ),'Une collection de liquide dans la plèvre limite l’expansion du poumon.'),
 vue('Essai limité','Une amélioration brève et un transport épuisant ne conduisent pas nécessairement à répéter le geste. Faire préciser ce qui serait acceptable pour la personne.',()=>pile([
  ['But choisi','Parler avec moins d’essoufflement',bleu],['Bénéfice perçu','Durée et intensité du soulagement',vert],['Contraintes','Transport, douleur, récidive',or],['Décision à revoir','Souhaits et options disponibles',violet]
 ]))
);
planche('palliatif-collegialite','Volonté de la personne et responsabilité médicale',
 vue('Décision exprimable','Adapter l’échange aux capacités du moment. Un proche peut soutenir la personne lorsqu’elle le souhaite. Le maintien d’un suivi est nécessaire après un refus.',()=>pile([
  ['Créer les conditions du choix','Audition, vigilance et douleur',bleu],['Informer et écouter','Bénéfices, risques et alternatives',vert],['Si le refus met la vie en danger','Réitération dans un délai raisonnable',or],['Tracer et accompagner','Suivi et soulagement maintenus',vert]
 ])),
 vue('Volonté inaccessible','Pour envisager la limitation ou l’arrêt d’un traitement au titre du refus de l’obstination déraisonnable, rechercher la volonté et conduire la procédure collégiale prévue.',()=>pile([
  ['Rechercher les directives','Dernière version applicable',bleu],['À défaut, recueillir le témoignage','Personne de confiance puis proches',violet],['Organiser la concertation','Équipe et avis du médecin consultant',or],['Décision du médecin en charge','Motiver, informer, tracer et soulager',vert]
 ]))
);

planche('dyspnee-confort','Installer une personne essoufflée et observer sa réponse',
 vue('Position choisie','Une inclinaison vers l’avant et l’appui des avant-bras peuvent aider certaines personnes. Proposer sans imposer. Une gêne nouvelle ou sévère appelle une évaluation urgente, quelle que soit la position.',()=>schema(328,
  trait('M28 306H377','#c3d6df',4),
  trait('M63 117L84 230H210M95 230L80 301M197 230L193 301',encre,9),
  rect(78,206,132,22,'#95c9d2',6,encre),
  trait('M125 198L212 201L237 281',bleu,28),trait('M234 282L262 295H235L229 288',encre,15),
  trait('M126 184C135 140 133 102 185 86',vert,57),trait('M154 89L186 62','#bf8663',23),
  ovale(203,57,32,34,'#dda582','#744b38',2),trait('M182 77Q153 45 183 30T232 39Q212 29 194 59L188 77Z',gris,2,'#b5c8cf'),
  trait('M229 53L239 65L231 68','#875846',2,'#dda582'),cercle(222,50,2.4,encre),trait('M222 76l7 -1',corail,2),
  trait('M182 105L213 160L295 159',vert,24),trait('M288 159H316','#dda582',18),
  rect(199,172,168,15,os,3,or),trait('M324 190V301M291 301H352',gris,8),
  repere(150,117,101,63,'Buste',bleu,'start',16),repere(303,163,286,112,'Appui',bleu,'end',16),
  fleche(316,42,255,54,bleu),fleche(325,62,260,73,bleu)
 ),'Personne assise, buste légèrement avancé et avant-bras soutenus. Un courant d’air doux peut être proposé si apprécié.'),
 vue('Évaluer','Le patient peut encore avoir une sensation d’étouffement malgré une saturation conservée. L’oxygène se discute en cas d’hypoxémie symptomatique. Adapter le traitement aux causes, au projet et à la réponse.',()=>pile([
  ['Écouter la personne','Gêne, peur et capacité à parler',bleu],['Repérer une détresse','Effort, coloration et vigilance',corail],['Chercher une cause accessible','Congestion, infection, douleur',or],['Mesurer la réponse','Souffle, confort et effets indésirables',vert]
 ]))
);
planche('bouche-confort','Une bouche sèche mérite un examen local',
 vue('Regarder','Inspecter aussi sous les prothèses retirées avec l’accord de la personne. Rechercher une lésion, un dépôt, un saignement, une douleur ou une difficulté de déglutition.',()=>schema(242,
  trait('M43 123Q112 22 187 61Q260 22 345 127Q235 267 118 201Q74 166 43 123Z','#b45749',3,'#e49c8f'),
  trait('M61 123Q190 73 323 128Q187 234 61 123Z','#823944',3,'#8e4046'),
  Array.from({length:8},(_,i)=>rect(92+24*i,99+Math.pow(i-3.5,2)*.98,23,22,'#fff8e4',5,'#c4a282')),
  trait('M99 142Q141 113 188 130Q238 115 289 147Q210 217 99 142Z','#ab4b52',2,'#ea8f88'),
  trait('M188 131L192 157','#b05454',2),repere(122,81,75,38,'Lèvre',encre,'start'),repere(271,115,300,49,'Dents',bleu),
  repere(228,155,289,203,'Langue',encre)
 ),'Repères de l’examen de bouche. Lèvres, langue, dents et prothèses doivent être inspectées.'),
 vue('Choisir le soin','L’humidification régulière de la bouche vise directement le confort. Discuter à part l’indication d’une hydratation artificielle et suivre les effets d’un essai.',()=>pile([
  ['Douleur ou lésion','Examiner puis traiter la cause',corail],['Bouche sèche','Nettoyer doucement et humidifier',bleu],['Envie de boire','Vérifier éveil et déglutition',vert],['Essai d’hydratation assistée','Bénéfice, encombrement et œdèmes',or]
 ]))
);
planche('confort-intention','Soulagement et vigilance se surveillent séparément',
 ...[
  ['Analgésie','La douleur diminue, l’échange reste possible. Une somnolence nouvelle justifierait de rechercher un effet indésirable.','M41 49C110 49 122 152 203 174S304 184 368 199','M41 73L368 71'],
  ['Sédation proportionnée','La baisse de vigilance s’adapte à la souffrance. La durée peut être limitée, avec une réévaluation de la possibilité d’échanger.','M41 49C85 49 98 184 190 185S296 181 368 188','M41 73Q101 76 129 123T222 146Q278 146 313 98L368 77'],
  ['Profonde et continue','Si toutes les conditions légales sont réunies, la conscience reste profondément altérée jusqu’au décès. L’analgésie et l’observation des signes d’inconfort se poursuivent.','M41 50C82 46 112 149 161 162S320 172 368 175','M41 73C132 73 103 209 180 209H368']
 ].map(([name,cap,d,l])=>vue(name,cap+' Illustration qualitative, sans durée ni cible de dose.',()=>schema(298,
  graphe('Intensité relative','Temps',266),trait(d,corail,3.8),trait(l,bleu,3.8,'none','7 6'),
  trait('M20 276H56',corail,4),texte(68,282,'Inconfort',corail,16,'start'),trait('M210 276H246',bleu,4,'none','7 5'),texte(258,282,'Vigilance',bleu,16,'start')
 ),cap))
);

planche('refractaire-analyse','Le symptôme persiste, comprendre pourquoi',
 vue('Voie perdue','Un médicament resté dans le pilulier depuis que la personne n’avale plus ne peut plus assurer le soulagement attendu. Réévaluer l’indication et la voie avec le prescripteur.',()=>pile([
  ['Constat','Douleur et difficulté à avaler',corail],['Traitement pris ?','Les comprimés restent au pilulier',or],['Action','Revoir la voie et la prescription',bleu],['Nouvelle évaluation','Confort et tolérance après adaptation',vert]
 ])),
 vue('Réfractarité possible','L’évaluation est à la fois clinique, temporelle et centrée sur la souffrance ressentie. Un avis spécialisé aide à identifier les options réalistes et acceptables.',()=>pile([
  ['Écouter le patient','Qu’est-ce qui reste insupportable ?',corail],['Revoir les traitements','Doses, voies, délais et intolérances',or],['Explorer les options','Bénéfice possible dans le temps utile',bleu],['Se concerter','Choisir et suivre le soulagement',vert]
 ]))
);
planche('sedation-conditions','Vérifier la situation qui motive la demande',
 ...[
  ['Souffrance réfractaire','Demande du patient','Maladie grave et incurable','Pronostic vital à court terme','Quelques heures ou quelques jours','Souffrance réfractaire','Évaluation avec la personne','La souffrance est ici déjà réfractaire. Vérifier les moyens mis en œuvre ou proposés et le délai cliniquement utile.'],
  ['Arrêt demandé','Décision du patient','Maladie grave et incurable','Arrêt d’un traitement','Pronostic vital engagé à court terme','Conséquence prévisible','Risque de souffrance insupportable','Ici, l’arrêt décidé par le patient engage son pronostic à court terme et expose à une souffrance insupportable. Il faut anticiper cette conséquence.'],
  ['Volonté inaccessible','Patient incapable de s’exprimer','Rechercher sa volonté antérieure','Arrêt du maintien en vie','Refus de l’obstination déraisonnable','Vérifier les directives','Rechercher une opposition antérieure','Le médecin décide l’arrêt dans le cadre prévu par la loi. Vérifier les directives et les témoignages. La situation ne repose pas sur une décision de la famille.']
 ].map(([label,t,l,u,a,v,b,cap])=>vue(label,cap+' Associer l’analgésie, organiser les soins continus et tracer les motifs.',()=>pile([[t,l,bleu],[u,a,or],[v,b,violet],['Procédure collégiale','Vérifier les conditions et tracer',vert]])))
);
planche('sedation-surveiller','Observer ce que la personne ne peut plus dire',
 vue('Trois observations','La baisse de vigilance visée ne renseigne pas à elle seule sur la douleur. Croiser l’observation des soignants et celle des proches, puis réévaluer après toute modification.',()=>schema(278,
   [[bleu,'Vigilance','Réaction, niveau de sédation'],[corail,'Douleur','Grimace, posture, tension au soin'],[vert,'Respiration','Effort, rythme et signes de détresse']].map(([c,t,l],i)=>{
    const y=8+90*i;
    return [rect(12,y,376,78,blanc,11,c),cercle(54,y+39,26,pale),
     i===0?[trait('M34 46Q54 20 74 46Q54 68 34 46Z',c,2,blanc),cercle(54,46,8,c)]:i===1?[cercle(54,137,19,blanc,c),trait('M41 128l9 5M67 128l-9 5M44 145Q54 136 64 145',c,2)]:trait('M32 227H38Q43 200 47 227T57 227T67 227H76',c,3),
     texte(95,y+31,t,c,18,'start'),texte(95,y+57,l,encre,15.3,'start',570)];
   }))),
 vue('Continuité à domicile','Sécuriser le relais de jour et de nuit. En cas d’impossibilité, solliciter sans délai une autre organisation ou un lieu approprié.',()=>pile([
  ['Avant l’instauration','Prescription et matériel disponibles',bleu],['Équipe soignante','Médecin et infirmier joignables 24 h/24',bleu],['Une présence continue','Personne en mesure d’alerter',vert],['Si le confort se dégrade','Recours et transfert anticipés',or]
 ]))
);
planche('palliatif-lieux','Organiser les relais autour du lieu de vie',
 ...[
  ['Soutien','Lieu de vie','Médecin et soignants habituels','Équipe mobile','Expertise et soutien des équipes','HAD si indiquée','Soins hospitaliers au lieu de vie','En fonction des besoins et de l’offre locale, l’équipe mobile peut conseiller et l’hospitalisation à domicile organiser des soins hospitaliers.'],
  ['Nuit et week-end','Risque anticipé','Symptôme, consigne et prescription','Recours vérifié','Numéro, disponibilité et délai','Si les moyens sont insuffisants','Transfert et accueil préparés','Le lieu préféré et les moyens réels se discutent ensemble. Donner à la personne et à l’aidant une conduite simple à reformuler.'],
  ['Transmission','Fiche Urgence Pallia','Contexte et décisions déjà prises','Prescription personnalisée','Indication, voie et surveillance','Évaluation de la situation','Adapter au besoin et à la volonté','Préparer les documents avec l’accord de la personne, en vérifier l’accessibilité et la date. La fiche de liaison ne remplace ni une prescription ni une évaluation.']
 ].map(([name,t,a,u,b,v,c,cap])=>vue(name,cap,()=>pile([[t,a,bleu],[u,b,violet],[v,c,vert]])))
);

})(Planches);
