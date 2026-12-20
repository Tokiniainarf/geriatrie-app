/* Dessins et lectures d’images · Gériatrie App */
(({planche,vue,doc,reglage,schema,pile,graphe,fleche,trait,texte,rect,cercle,ovale,repere,etiquette,groupe,definition,os,bleu,vert,encre,corail,or,violet,clair,gris,pale,blanc})=>{
planche('pop-age','Vieillissement de la population française',
 vue('Deux générations','En vingt ans, la part des 65 ans ou plus augmente de 5,8 points. Les deux séries utilisent la même échelle. Les données au 1ᵉʳ janvier 2026 sont provisoires. Source Insee, bilan démographique 2025.',()=>schema(259,
  texte(16,25,'Part de la population en France',encre,17,'start'),
  [[2006,25.1,16.4],[2026,22.5,22.2]].map(([date,a,b],i)=>{
    const y=43+i*84;
    return texte(16,y+33,date,encre,18,'start')+rect(74,y,10*a,27,bleu,5)+rect(74,y+33,b*10,27,vert,5)+
     texte(83+a*10,y+20,String(a).replace('.',',')+' %',bleu,16,'start')+
     texte(83+b*10,y+53,String(b).replace('.',',')+' %',vert,16,'start');
  }),rect(13,220,16,16,bleu,4),texte(37,234,'Moins de 20 ans',encre,16,'start'),rect(212,220,16,16,vert,4),texte(236,234,'65 ans ou plus',encre,16,'start')),
 'En 2006, 25,1 % ont moins de 20 ans et 16,4 % ont au moins 65 ans. En 2026, respectivement 22,5 % et 22,2 %.'),
 vue('Espérance de vie','En 2025, en France, l’espérance de vie à la naissance est estimée à 85,9 ans pour les femmes et 80,3 ans pour les hommes. Ces deux moyennes dépendent des conditions de mortalité de 2025. Source Insee.',()=>schema(215,
  texte(16,28,'Espérance de vie à la naissance en 2025',encre,17,'start'),
  ['Femmes','Hommes'].map((s,i)=>{
   const y=52+i*56;
   return texte(14,y+20,s,encre,16,'start')+rect(100,y,[257.7,240.9][i],30,[violet,bleu][i],6)+texte(110,y+21,['85,9 ans','80,3 ans'][i],blanc,17,'start');
  }),trait('M100 156H370',gris,1.8),[0,30,60,90].map(t=>trait('M'+(100+3*t)+' 156v5',gris,1.8)+texte(100+3*t,183,t,gris,15))),
 'Deux barres de même origine expriment les espérances de vie estimées, en années.'));

{
 function reserve(t,shock){
   return schema(297,graphe('Capacité fonctionnelle','Temps →',255,4),
    rect(38,163,340,46,'#ffded7',0),trait('M38 163H378',corail,2,'none','6 5'),texte(50,191,'Défaillance',corail,16,'start'),
    trait('M38 56Q170 60 372 103',vert,4),t>1?trait('M105 61C145 69 189 103 236 112L374 135',bleu,4):'',
    shock?trait('M236 112L252 120 275 198Q298 184 307 153T371 142',corail,4):'',
    etiquette(66,83,'1',vert),t>1?etiquette(175,122,'2',bleu):'',shock?[etiquette(276,92,'3',corail),fleche(276,106,267,157,corail)]:[],
    texte(53,155,'Seuil',corail,15,'start'),
    texte(200,280,shock?'Réserve dépassée puis récupération':t===2?'Réserve réduite':'Réserve disponible',encre,17));
 }
 planche('reserve','Du déclin des réserves à la défaillance',
  vue('1 + 2 + 3','Lire de gauche à droite. À la trajectoire liée à l’âge (1) s’ajoute celle d’une maladie chronique (2). L’événement aigu (3) fait passer la capacité sous le seuil. Après traitement, la récupération peut être partielle. Courbes de principe, modèle de Bouchon.',()=>reserve(3,true),'Une chute brutale de capacité survient sur une pente déjà accentuée par une maladie chronique.'),
  vue('1 · Âge','Tant que le niveau fonctionnel reste au-dessus du seuil, l’activité au repos peut rester normale. La distance verticale au seuil représente la marge disponible.',()=>reserve(1,false),'La courbe verte diminue lentement sans atteindre le seuil.'),
  vue('1 + 2 · Maladie','L’atteinte chronique réduit la marge. Une réadaptation ou un meilleur équilibre de la maladie peut en améliorer une partie.',()=>reserve(2,false),'La courbe bleue s’écarte de la verte et s’approche du seuil.'));
}
planche('cellules','Maintenance de la cellule et sénescence',
 vue('Entretien','Des systèmes de réparation entretiennent l’ADN. Les protéines anormales et certains organites altérés sont éliminés. Les mitochondries intactes contribuent à la production d’énergie.',()=>cellAge(false),'Cellule avec noyau, mitochondrie et petite vésicule de recyclage.'),
 vue('Dommages cumulés','Des lésions persistantes peuvent induire un arrêt du cycle cellulaire et une sécrétion de médiateurs qui influencent les cellules voisines. Les mécanismes représentés ne surviennent pas tous dans chaque cellule.',()=>cellAge(true),'Noyau en arrêt de cycle, mitochondrie altérée et signaux libérés dans le voisinage.'));
function cellAge(old){
 const out=old?corail:vert;
 return schema(292,
  ovale(153,144,122,105,old?'#ffede8':clair,out,3),ovale(109,120,47,45,'#e3dbf8',violet,2.5),
  ['M85 97Q126 108 106 124T135 144','M121 91Q90 110 102 129T85 146'].map(d=>trait(d,violet,3)),
  old?trait('M89 118l16 7 -8 12 19 -13 -14 -8 11 -9',corail,3,blanc):'',
  ovale(192,97,30,16,os,or,2),trait('M169 96l9 -9 5 19 9 -18 6 16 7 -16 7 11',or,2),
  cercle(176,189,25,pale,bleu,2),[0,1,2].map(i=>cercle(163+i*12,i===1?184:195,5,bleu)),
  old?[0,1,2,3,4,5].map(i=>cercle(265+(i%3)*16,148+15*Math.sin(i*2),4,corail)):'',
  repere(86,79,73,23,old?'Cycle arrêté':'Noyau',violet,'end',16),
  repere(217,89,253,73,'Mitochondrie',or,'end',16),
  old?repere(294,149,313,126,'Signaux',corail):'',
  repere(195,202,240,235,old?'Débris':'Recyclage',bleu),
  texte(200,279,old?'Effets sur le tissu voisin':'Réparation et renouvellement',out,17));
}

{
 function onde(e,a,slow=false){
   const y=188;
   const beat=x=>groupe(x,0,trait(`M0 ${y} Q22 ${y} 26 ${y-e*.35} L43 ${y-e} Q${slow?79:68} ${y-e*.07} 89 ${y-3} H99 L118 ${y-a} Q134 ${y} 146 ${y} Z`,bleu,2,'#b5d5ed')+
      texte(43,y-e-10,'E',bleu,19)+texte(118,y-a-10,'A',violet,19)+trait(`M99 ${y-3}L118 ${y-a} Q134 ${y} 146 ${y}`,violet,3));
   return schema(254,graphe('Vélocité du flux mitral','Temps',231,3),beat(43),beat(215),
     texte(200,245,slow?'E plus basse que A':'E plus haute que A',encre,17));
 }
 planche('mitral','Deux temps du remplissage mitral',
  vue('Relaxation ralentie','Le pic **E** correspond au remplissage précoce. Le pic **A** résulte de la contraction atriale. Avec une relaxation plus lente, E peut diminuer et A devenir prédominante. Ce tracé schématique en rythme sinusal ne suffit pas pour conclure à une insuffisance cardiaque.',()=>onde(63,104,true),'Deux cycles en rythme sinusal. Dans chacun, le second pic A dépasse le pic E.'),
  vue('Remplissage précoce','Au début de la diastole, une relaxation rapide favorise le remplissage précoce. Des pressions de remplissage élevées peuvent aussi augmenter E. Il faut confronter le rapport E/A aux autres mesures de l’échographie.',()=>onde(110,66),'Au cours de deux cycles, le premier pic E dépasse le second pic A.'),
  vue('Anatomie','En coupe apicale, le volume d’échantillonnage du Doppler pulsé est placé à l’extrémité des feuillets mitraux. Le flux va de l’oreillette au ventricule. Schéma limité aux cavités gauches.',()=>schema(304,
   trait('M87 169C20 82 75 29 128 23C191 69 210 117 173 169L169 188C233 247 166 293 101 279C40 267 37 215 87 169Z',corail,6,'#ffd9cf'),
   trait('M87 169Q104 154 108 136M173 169Q148 152 146 135',encre,5),
   texte(127,98,'VG',encre,18),texte(125,258,'OG',encre,18),trait('M127 20V221',bleu,2.4,'none','5 6'),
   rect(113,131,28,12,'none',1,bleu,3),fleche(127,230,127,158,vert,4),
   repere(141,136,218,87,'Mesure du flux',bleu),repere(160,159,218,153,'Valve mitrale',encre),texte(213,230,'OG vers VG',vert,17,'start')),
   'Le sang va de l’oreillette, en bas, au ventricule, en haut, à travers la valve mitrale.'),
  doc('Doppler réel','doppler-mitral','Deux échocardiographies avec, en dessous, les spectres Doppler. À gauche, le premier pic domine. À droite, le second est plus élevé.','Lire la rangée du bas de gauche à droite. Dans chaque paire de pics, le premier est **E**, le second **A**. En A, E dépasse A. En B, la contraction atriale contribue davantage au remplissage, comme sur le schéma de relaxation ralentie. Le rapport E/A dépend aussi des pressions de remplissage et de la fréquence cardiaque.'));
}
planche('muscle','Sarcopénie selon le consensus européen',
 vue('Étapes','Une mesure de force anormale suffit à engager la recherche de causes et des mesures de prise en charge. La faible performance précise la sévérité une fois le déficit musculaire confirmé.',()=>pile([
  ['Repérer','Plainte, chutes ou dépistage',gris],['Établir la probabilité','Préhension ou levers de chaise',bleu],
  ['Confirmer','Quantité ou qualité musculaire',violet],['Préciser la sévérité','Performance physique, dont la marche',corail]
 ]),'Repérage puis évaluation de la force, du muscle et des performances.'),
 vue('Mesurer la vitesse','Sur un parcours sécurisé de 4 m, préciser la consigne de marche habituelle, la méthode de chronométrage et l’aide utilisée. Calculer la vitesse en divisant la distance par la durée.',()=>schema(240,
   rect(30,75,340,86,clair,5),[0,1,2,3,4].map(i=>trait('M'+(30+i*85)+' 65v105',i===0||i===4?vert:'#99cabc',2,'none',i===0||i===4?'':'6 5')),
   fleche(30,45,370,45),texte(200,32,'4 mètres',vert,18),
   Array.from({length:7},(_,i)=>groupe(57+i*45,91+(i%2)*37,ovale(8,7,10,7,bleu)+ovale(-8,7,5,5,bleu))),
   texte(30,192,'Départ',encre,16,'start'),texte(370,192,'Arrivée',encre,16,'end'),
   etiquette(200,214,'4 m ÷ 6 s ≈ 0,67 m/s',bleu,17,210)),
  'Un trajet de quatre mètres en six secondes donne une vitesse de 0,67 mètre par seconde.'));

planche('activite','Construire une semaine d’activité',
 vue('Exemple à adapter','Le premier rang représente cinq marches de 30 minutes à intensité modérée. Les séances de force peuvent être combinées avec un travail de l’équilibre. Dans cet exemple trois séances associent les deux. Les jours sans séance structurée restent des jours de mobilité.',()=>schema(252,
   ['L','M','M','J','V','S','D'].map((l,i)=>texte(148+i*37,35,l,gris,16)),
   ['Marche','Force','Équilibre'].map((s,k)=>{
    const y=67+47*k,c=[bleu,vert,violet][k];
    return texte(11,y+6,s,c,17,'start')+
     Array.from({length:7},(_,i)=>{const x=148+37*i,ok=(k===0?[0,1,2,4,5]:[0,2,5]).includes(i);
      return rect(x-15,y-16,30,32,ok?c:'#dce7ef',6)+(ok?texte(x,y+6,k===0?'30':'✓',blanc,16):'');
     }).join('');
   }),trait('M15 195H385','#c7dce2',2),texte(200,224,'5 × 30 min = 150 min de marche',bleu,17)),
  'Marche lundi, mardi, mercredi, vendredi et samedi. Travail de force et d’équilibre lundi, mercredi et samedi.'));


planche('raisonner','Du terrain à la situation aiguë',
 vue('Dyspnée','Une aggravation respiratoire sur cardiopathie est un problème urgent. Une fois la gravité évaluée, rechercher l’événement nouveau et les autres causes possibles de dyspnée.',()=>pile([
  ['Réserve initiale','Adaptation à l’effort plus limitée',vert],['Atteinte de fond','Cardiopathie jusqu’ici compensée',bleu],['Événement nouveau','Arythmie rapide ou infection',corail],['Retentissement','Dyspnée au repos et orthopnée',violet]
 ]),'Exemple de décompensation respiratoire sur cardiopathie.'),
 vue('Confusion','Le trouble neurocognitif augmente la vulnérabilité. Une fluctuation nouvelle de l’attention constitue un changement clinique à explorer rapidement, même si une désorientation était déjà connue.',()=>pile([
   ['Réserve initiale','Adaptation au changement plus lente',vert],['Atteinte de fond','Trouble neurocognitif préexistant',bleu],['Événement nouveau','Globe, douleur ou médicament',corail],['Retentissement','Inattention aiguë et fluctuante',violet]
 ]),'Une confusion peut se surajouter à une maladie neurocognitive ancienne.'));

planche('cascade','Après une chute, deux trajectoires possibles',
 vue('Enchaînement','À gauche, la douleur persistante facilite le déconditionnement. À droite, les mesures sont réévaluées à chaque étape. Elles sont à adapter au diagnostic lésionnel et aux possibilités d’appui.',()=>schema(346,
   etiquette(200,33,'Chute avec douleur',bleu,18,217),fleche(166,49,100,77,corail),fleche(234,49,300,77,vert),
   [['Marche évitée','Lésion recherchée'],['Perte de force','Douleur traitée'],['Lever difficile','Lever sécurisé'],['Aide accrue','Suivi de la marche']].map(([a,b],i)=>{
     const y=85+66*i;
     return rect(9,y,184,45,'#ffe6df')+rect(207,y,184,45,clair)+texte(101,y+29,a,corail,16)+texte(299,y+29,b,vert,16)+
       (i<3?fleche(101,y+45,101,y+63,corail)+fleche(299,y+45,299,y+63,vert):'');
   })),'La marche évitée et la perte de force peuvent s’auto-entretenir. La recherche d’une lésion et une reprise sécurisée peuvent interrompre cette évolution.'));

planche('chrono','Retrouver l’ordre des événements',
 vue('Situation fictive','Le pilulier a changé avant la somnolence et la chute. On vérifie les prises et les causes concomitantes. Le traumatisme demeure à rechercher même si l’on suspecte un médicament.',()=>schema(331,
   trait('M49 32V290','#b0c9d4',4),
   [['J−7','Dernière sortie seule','Trajet habituel, sans aide.',vert],['J−3','Nouvelle ordonnance','Pilulier préparé par un proche.',bleu],['J−1','Somnolence au lever','Repas du matin peu consommé.',or],['J0','Chute non vue','Rechercher une urgence.',corail]].map(([date,t,s,c],i)=>{
     const y=34+i*79;
     return etiquette(49,y+7,date,c,16,66)+texte(96,y+2,t,encre,17,'start')+texte(96,y+26,s,gris,16,'start',540);
   })),'Chronologie d’une chute précédée par un changement du pilulier puis une somnolence.'));
planche('thorax-radio','Lire un cliché devant une dyspnée',
 doc('Silhouette du cœur','thorax','Radiographie thoracique de face. Les deux rayons cardiaques en rouge sont comparés à la largeur interne du thorax en bleu.','**Additionner les deux segments rouges** MRD et MLD puis diviser par la largeur bleue ID. Un rapport supérieur à 0,50 évoque une cardiomégalie sur un cliché de face postéroantérieur en inspiration correcte chez l’adulte. Il ne suffit pas pour affirmer une insuffisance cardiaque.'),
 doc('Lignes de Kerley B','kerley','Détail du champ pulmonaire droit avec courtes opacités linéaires périphériques horizontales.','**Regarder la périphérie du poumon**, au contact de la paroi à gauche sur l’image. Les petites lignes presque horizontales traduisent un épaississement des septa interlobulaires. Elles sont compatibles ici avec une congestion interstitielle. Il s’agit d’un autre cliché.'),
 vue('Où regarder','Les lignes B de Kerley sont courtes et perpendiculaires à la plèvre, surtout visibles dans les régions latérales basses. Elles diffèrent des vaisseaux qui se ramifient à partir du hile.',()=>schema(286,
   trait('M101 26Q25 37 26 236Q60 204 164 233L169 179Q117 157 143 100Q145 43 101 26Z',gris,3,pale),
   ['M139 119Q88 83 92 44M100 78L68 95M128 144Q105 156 82 204M108 160L74 154M134 143L65 121'].map(s=>trait(s,bleu,3)),
   [164,175,189,201].map((y,i)=>trait('M'+(32-i)+' '+y+'h23',corail,3)),
   repere(30,99,195,53,'Plèvre latérale',gris),repere(112,92,195,106,'Vaisseaux',bleu),
   repere(54,189,195,174,'Courtes lignes B',corail),texte(200,264,'Champ pulmonaire droit',encre,17)),
  'Schéma des lignes septales périphériques et des vaisseaux normaux.'));

planche('recuperer','Comparer la récupération après une maladie',
 vue('Retour au niveau initial','La baisse est transitoire. La trajectoire antérieure sert de cible. Le délai et l’amplitude sont illustratifs.',()=>returnToBase(true),'Courbe fonctionnelle avec récupération rapide puis retour au niveau antérieur.'),
 vue('Récupération partielle','Pour une contrainte comparable, un déclin plus long et incomplet peut mettre en évidence une fragilité sous-jacente. Rechercher aussi une complication persistante, un obstacle social ou un défaut de réadaptation.',()=>returnToBase(false),'Après la maladie, le niveau des activités reste au-dessous du niveau de départ.'));
function returnToBase(ok){
 return schema(258,graphe('Activités habituelles','Temps'),trait('M36 81H380',gris,1.8,'none','4 5'),
  trait('M38 81H125L136 111',bleu,4),fleche(126,40,126,69,corail),texte(144,54,'Maladie',corail,16,'start'),
  trait(ok?'M136 111Q149 148 169 111T261 81H372':'M136 111Q150 206 168 193C213 173 230 133 292 130H372',ok?vert:corail,4),
  texte(371,ok?110:158,ok?'Niveau retrouvé':'Difficultés persistantes',ok?vert:corail,16,'end'));
}
planche('inhalation','Infection respiratoire et perte de force',
 vue('Cercle de décompensation','La dénutrition et la maladie respiratoire peuvent se renforcer mutuellement. Vérifier la déglutition et les prises alimentaires, soutenir les soins de bouche, la toux efficace et la mobilisation, en parallèle du traitement de l’infection.',()=>schema(345,
  rect(94,16,212,51,'#ffe4d8'),texte(200,47,'Infection pulmonaire',corail,17),
  rect(214,126,177,73,pale),texte(302,155,'Fatigue et',bleu,17),texte(302,178,'baisse des prises',bleu,17),
  rect(81,263,238,57,'#eee8f8'),texte(200,297,'Perte de force musculaire',violet,17),
  rect(9,126,172,73,clair),texte(95,154,'Toux moins',vert,17),texte(95,177,'efficace',vert,17),
  fleche(285,70,302,119,bleu),fleche(302,206,270,255,violet),fleche(124,255,95,206,vert),fleche(95,119,119,71,corail)),
  'La fatigue diminue les apports, une dénutrition peut réduire la force de toux et favoriser l’encombrement bronchique.'));


{
 function escalier(asc){
  return schema(288,rect(34,30,324,213,blanc,10,'#c7dee5'),rect(35,178,320,63,pale,0),
   trait('M38 179H95V161H127V143H159V125H191V107H224V89H352',bleu,3),
   cercle(65,118,10,or),trait('M65 131L65 151L54 173M64 150L76 170M52 145L66 136L80 143',encre,7),
   trait('M80 143L84 177',or,3),
   asc?[rect(236,51,86,188,gris,6),rect(246,57,66,167,clair,3),rect(249,87,59,135,blanc,1,vert),trait('M278 88V220',vert,2),
    fleche(338,207,338,95,vert,3),texte(279,78,'Étage',vert,16)]:[trait('M104 137L181 94',or,4),trait('M158 80l26 26m0-26l-26 26',corail,5),texte(276,72,'Domicile',bleu,17)],
   texte(52,221,'Rue',bleu,17,'start'),texte(198,274,asc?'Un accès possible sans escalier':'Six marches limitent les sorties',asc?vert:corail,18));
 }
 planche('chaine-aide','Quand le logement transforme le handicap',
  vue('Escalier','La faiblesse d’un membre inférieur limite la montée des marches. Un étage sans accès adapté peut supprimer toute sortie autonome.',()=>escalier(false),'Une personne appuyée sur une canne se trouve devant un escalier.'),
  vue('Ascenseur','La même faiblesse peut avoir un retentissement différent si le cheminement et l’ascenseur sont accessibles. Vérifier également l’accès aux portes et la capacité à utiliser les commandes.',()=>escalier(true),'Un trajet par ascenseur préserve l’accès à l’étage.'));
}
planche('trajet-adl','Trois temps pour comprendre la récupération',
 vue('Exemple suivi','À J3, deux tâches supplémentaires demandent de l’aide. Une seule est récupérée à la sortie. Il faut nommer celle qui reste impossible et savoir qui aidera au domicile.',()=>{
  const vals=[5,3,4],xs=[77,208,338];
  return schema(269,texte(16,23,'Activités indépendantes sur 6',encre,17,'start'),
   [0,2,4,6].map(k=>[texte(22,213-26*k,k,gris,15),trait('M40 '+(208-26*k)+'H379','#ccdee3',1)]),
   trait('M77 78L208 130L338 104',bleu,3.8),
   vals.map((v,i)=>[cercle(xs[i],208-v*26,15,i===1?corail:vert,blanc,2),texte(xs[i],214-26*v,v,blanc,16),
    texte(xs[i],242,['Avant','J3','Sortie'][i],encre,16)]));
 },'Exemple fictif d’une ADL binaire à 5 sur 6 avant la maladie, 3 sur 6 au troisième jour, puis 4 sur 6 à la sortie.'));
planche('deux-adl','Deux personnes à 4 sur 6, deux plans différents',
 vue('Comparer','Un même total masque ici un besoin très différent. Le profil de gauche demande surtout une aide de matinée. À droite, les transferts et les toilettes doivent aussi être possibles le soir et la nuit.',()=>{
   const areas=['Toilette','Habillage','WC','Transferts','Continence','Alimentation'];
   return schema(313,texte(210,24,'Mme C.',bleu),texte(330,24,'M. V.',vert),
    areas.map((a,i)=>{
      const y=38+39*i;
      return [texte(16,y+22,a,encre,16,'start'),[i<2,i===2||i===3].map((need,j)=>{
       const x=210+120*j;
       return [rect(x-53,y,106,32,need?'#ffe5da':clair,7),texte(x,y+22,need?'Aide':'Seul',need?corail:vert,16)];
      })];
    }),
    texte(15,298,'Total ADL',gris,16,'start'),texte(210,298,'4 / 6',bleu,18),texte(330,298,'4 / 6',vert,18));
 },'Mme C. a besoin d’aide pour sa toilette et son habillage. M. V. a besoin d’aide pour les toilettes et les transferts.'));
planche('aggir-cote','Détailler une activité avant de la coter',
 vue('Quatre observations','Observer chaque activité dans les conditions ordinaires. L’utilisation autonome d’un appareil, comme des lunettes ou une canne, fait partie de ces conditions.',()=>pile([
  ['Spontanément','Le geste est initié sans stimulation.',bleu],
  ['Totalement','Toutes les étapes sont réalisées.',vert],
  ['Habituellement','Chaque fois que le besoin apparaît.',violet],
  ['Correctement','Résultat adapté, sans mise en danger.',or]
 ]),'Les quatre qualificatifs sont la spontanéité, la totalité, la régularité et la réalisation correcte.'),
 vue('Modalités A, B et C','Pour une variable simple, les quatre qualificatifs permettent de décrire la part effectuée seul. Les regroupements de sous-variables suivent les règles détaillées du guide AGGIR.',()=>schema(302,
  [['A',vert,'Seul, avec les quatre critères','Aucune aide humaine nécessaire'],['B',or,'Réalisation incomplète','Un ou plusieurs critères manquent'],['C',corail,'Ne réalise pas seul l’activité','Il faut faire à sa place']].map(([l,c,t,q],i)=>{
    const y=10+97*i;
    return [rect(11,y,378,84,blanc,10,'#cbdde1'),cercle(45,y+41,20,c),texte(45,y+48,l,blanc,20),texte(77,y+34,t,c,17,'start'),texte(77,y+59,q,encre,16,'start',540)];
  })), 'A quand la tâche est effectuée seul selon les quatre critères. B quand l’activité n’est effectuée qu’en partie ou imparfaitement. C quand la personne ne la réalise pas seule.'));
planche('apa-couts','À domicile, le plafond dépend du GIR',
 vue('Repères de 2026','Plafonds mensuels usuels du plan d’aide en France en 2026, hors majorations particulières. Le montant pris en charge dépend des dépenses retenues et de la participation liée aux ressources. Les plafonds évoluent.',()=>schema(267,
  texte(16,26,'Plafond du plan d’aide par mois',encre,18,'start'),
  [2080.33,1682.30,1215.99,811.52].map((v,i)=>{
   const y=47+53*i;
   return [texte(16,y+23,'GIR '+(i+1),encre,16,'start'),rect(70,y,207,32,'#dfecee',4),
    rect(70,y,v/10.05,32,[bleu,vert,violet,or][i],4),texte(388,y+23,v.toLocaleString('fr-FR',{minimumFractionDigits:2})+' €',encre,16,'end')];
  })),'En 2026, les plafonds ordinaires des GIR 1 à 4 sont de 2 080,33 €, 1 682,30 €, 1 215,99 € et 811,52 € par mois.'));
{
 function chambre(access){
  const c=access?vert:corail;
  return schema(292,rect(18,18,364,214,blanc,5,gris,3),
   rect(24,62,132,90,pale,7,bleu),rect(35,74,32,63,blanc,10,'#b3cde5'),
   texte(111,112,'Lit',bleu,17),rect(23,26,58,27,os,3),rect(304,37,44,55,'#c8dce2',12,gris),ovale(326,81,18,23,blanc,gris,2),
   ovale(326,81,10,14,'#c6e4ec'),trait('M265 20V119M265 184V230',gris,4),texte(330,145,'WC',gris,16),
   access?[trait('M292 59V99M360 59V99',vert,4),cercle(95,40,9,or),trait('M95 24V18M108 38H118M102 32L110 24',or,3),
    trait('M136 176L186 175Q200 175 200 157L200 150H274Q304 150 308 113',vert,4,'none','7 6'),fleche(309,120,309,108,vert,3)]:
    [rect(168,72,48,107,os,4,or),trait('M178 83L208 167M178 167L208 83',or,2),trait('M87 176Q98 155 112 177T138 178T163 190',corail,3),cercle(134,177,20,'none',corail,3)],
   texte(200,265,access?'Éclairage, trajet libre et appuis':'Câble au sol et passage encombré',c,17));
 }
 planche('retour-maison','Vérifier le trajet nocturne du lit aux toilettes',
  vue('Avant','La présence d’une personne le matin laisse entière la difficulté des levers nocturnes. Reconstituer le trajet au domicile aide à repérer les obstacles et l’éloignement des appuis.',()=>chambre(false),'Un câble et un meuble encombrent le trajet depuis le lit.'),
  vue('Après','Tester le trajet avec l’aide habituelle, la lumière accessible et les appuis adaptés. Si un tiers reste nécessaire pour le transfert, prévoir sa présence ou une autre solution avant le retour.',()=>chambre(true),'La lampe est accessible depuis le lit. Le passage est dégagé et des barres permettent un appui près du siège.'));
}

planche('ethique-choix','Quatre points de vue sur une décision de soin',
 vue('Retour à domicile','Mettre en regard la préférence exprimée et les effets prévisibles de chaque option. Le risque du retour et celui d’un séjour prolongé méritent tous deux d’être examinés.',()=>schema(317,
  [[16,12,vert,'Autonomie','Quel projet','pour la personne ?'],[208,12,bleu,'Bienfaisance','Quel gain sur','les transferts ?'],[16,202,corail,'Non-malfaisance','Quels dommages','à éviter ?'],[208,202,violet,'Justice','Les aides sont-elles','accessibles ?']].map(([x,y,c,t,a,b])=>[
   rect(x,y,176,101,blanc,10,c,2),texte(x+88,y+26,t,c,17),texte(x+88,y+56,a,encre,16),texte(x+88,y+78,b,encre,16)
  ]),
  trait('M108 114V203M294 114V203',gris,2),rect(58,132,284,50,encre,25),
  texte(200,164,'Choix à discuter ensemble',blanc,18)),
  'Autonomie, bienfaisance, non-malfaisance et justice sont à concilier avec le projet de soins.'));
planche('entretien-aptitude','Entendre le choix et comprendre son motif',
 vue('Une demande initiale','Un refus apparemment global peut porter sur un détail de l’organisation. Repérer le motif ouvre des options qui restent à expliquer au patient.',()=>schema(291,
  rect(15,13,327,68,pale,18),trait('M38 78L23 94L64 78',pale,3,pale),
  texte(31,40,'« Je n’irai plus à l’hôpital,',bleu,18,'start'),texte(31,64,'je l’ai déjà dit. »',bleu,18,'start'),
  rect(76,106,309,67,clair,18),trait('M330 170L375 185L358 170',clair,3,clair),
  texte(92,133,'« Qu’est-ce qui vous inquiète',vert,17,'start'),texte(92,156,'le plus dans ce séjour ? »',vert,17,'start'),
  rect(15,198,339,69,pale,18),trait('M38 262L23 277L64 262',pale,3,pale),
  texte(31,226,'« La dernière fois, mon mari',bleu,17,'start'),texte(31,250,'est resté seul toute la nuit. »',bleu,17,'start')),
  'Une femme explique que le problème est l’absence de relais pour son époux si elle est hospitalisée.'),
 vue('Reformuler','Organiser un relais acceptable si la personne le souhaite. Vérifier ensuite ce qu’elle a compris, son appréciation des risques et sa décision après explication de chaque option.',()=>pile([
  ['Comprendre','Quel soin vous propose-t-on ?',bleu],
  ['Se sentir concerné','Que pourrait-il vous arriver ?',vert],
  ['Comparer','Qu’est-ce qui compte pour vous ?',violet],
  ['Exprimer son choix','Que souhaitez-vous faire ?',or]
 ]),'Quatre exemples de formulations ouvertes pour un entretien sur le consentement.'));
planche('parole-relais','Identifier la volonté pertinente au moment du soin',
 vue('Décision actuelle','La personne qui peut décider exprime elle-même son choix, même si sa préférence diffère d’un document antérieur. En cas de doute, rechercher les causes accessibles d’une difficulté de communication.',()=>schema(305,
   rect(32,12,336,62,encre),texte(200,37,'Peut-elle exprimer sa volonté',blanc,18),texte(200,60,'pour cet acte ?',blanc,18),
   trait('M200 74V95H99V114M200 95H301V114',gris,2.4),etiquette(98,126,'Oui',vert,16,57),etiquette(302,126,'Non',bleu,16,57),
   fleche(98,139,98,161,vert),fleche(302,139,302,161,bleu),
   rect(9,166,178,122,clair),rect(212,166,178,122,pale),
   ['Informer','Laisser choisir','Vérifier l’accord','avant le geste'].map((l,i)=>texte(98,192+i*24,l,vert,16)),
   ['Évaluer l’urgence','Chercher les','volontés exprimées','antérieurement'].map((l,i)=>texte(301,192+i*24,l,bleu,16))),
   'Si la personne peut exprimer sa volonté, son accord actuel prime. Sinon évaluer l’urgence et rechercher ses volontés antérieures.'),
 vue('En fin de vie','En l’absence de directives pertinentes, consulter la personne de confiance, puis à défaut la famille ou les proches. Le médecin prend et motive la décision de traitement selon les règles applicables.',()=>pile([
  ['Directives anticipées','Identifier la version la plus récente.',vert],
  ['Si elles manquent','Consulter la personne de confiance.',bleu],
  ['À défaut','Famille ou proches témoignent.',violet],
  ['Décider et tracer','Respecter la procédure applicable.',or]
 ]),'Ordre de recherche de la volonté en fin de vie si la personne ne peut plus s’exprimer.'));
planche('protection-degres','Qui accomplit l’acte juridique ?',
 vue('Trois situations','Les actes couverts par la mesure et le jugement priment. Les figures schématisent un acte qui relève effectivement du dispositif considéré.',()=>schema(334,
  [['Sauvegarde',vert,'La personne agit en principe seule.'],['Curatelle',bleu,'Assistance pour les actes prévus.'],['Tutelle',violet,'Le tuteur représente si nécessaire.']].map(([titre,c,l],i)=>{
    const y=8+109*i;
    return [rect(12,y,376,98,blanc,10,'#cbdde1'),texte(26,y+27,titre,c,18,'start'),texte(26,y+54,l,encre,16,'start'),
      texte(26,y+82,['Personne','Personne + curateur','Tuteur'][i],c,16,'start'),fleche(227,y+76,303,y+76,c,2.4),texte(325,y+82,'Acte',encre,16)];
  })),'La sauvegarde laisse en principe la personne agir, la curatelle apporte une assistance et la tutelle organise une représentation dans les domaines visés.'),
 vue('Protéger la santé','Une représentation portant uniquement sur les biens n’autorise pas à décider des soins à la place du patient. Même en cas de représentation relative à la personne, sa volonté doit être recherchée.',()=>pile([
  ['Vérifier le jugement','Biens, personne ou les deux ?',bleu],
  ['Écouter le patient','Peut-il décider avec un appui ?',vert],
  ['Si le patient ne le peut pas','Vérifier le pouvoir du représentant.',violet],
  ['Conflit hors urgence','Recourir au juge si nécessaire.',corail]
 ])));
planche('justice-demarches','Deux voies de protection à distinguer',
 vue('Demande au juge','Une requête d’ouverture de curatelle ou de tutelle suppose un certificat circonstancié. Préserver les capacités restantes à chaque étape.',()=>pile([
  ['Décrire le besoin','Intérêts menacés et actes touchés.',vert],
  ['Constituer la requête','Médecin inscrit sur la liste requise.',bleu],
  ['Instruction par le juge','Audition, sauf dispense motivée.',violet],
  ['Décision individualisée','Étendue, intervenant et durée.',or]
 ])),
 vue('Déclaration médicale','Pour la sauvegarde médicale, le procureur compétent est celui du lieu de traitement. La condition d’avis psychiatrique varie avec le cadre de soins.',()=>schema(284,
  [[12,'En ville',bleu,'Déclaration possible','Avis conforme','d’un psychiatre'],[212,'En établissement',vert,'Déclaration requise','Si le médecin','constate le besoin']].map(([x,t,c,l,a,b])=>[
   rect(x,16,176,129,blanc,10,c,2),texte(x+88,45,t,c,17),texte(x+88,75,l,encre,15),texte(x+88,100,a,encre,16),texte(x+88,122,b,encre,16),fleche(x+88,146,x+88,173,c)]),
  rect(13,178,374,48,encre),texte(200,209,'Procureur du lieu de traitement',blanc,18),fleche(200,230,200,249,gris),
  texte(200,273,'Sauvegarde de justice médicale',vert,18)),
  'La déclaration au procureur en ville nécessite un avis psychiatrique conforme. En établissement, le médecin qui constate le besoin est tenu de le déclarer.'));
planche('proteger-victime','Organiser une mise en sécurité',
 vue('Face au danger','Un appel d’orientation ne remplace jamais les secours. Choisir le service adapté à la gravité et à la nature du danger. Vérifier également la sécurité à la sortie.',()=>schema(300,
  rect(12,10,376,132,'#ffefe9'),texte(200,39,'Danger immédiat en France',corail,18),
  [[80,'15','SAMU'],[200,'17','Police'],[318,'112','Urgences']].map(([x,n,l])=>[texte(x,87,n,corail,32),texte(x,120,l,encre,16)]),
  rect(12,152,376,135,pale),texte(200,181,'Maltraitance d’un majeur vulnérable',bleu,17),texte(200,229,'3133',bleu,35),texte(200,265,'Recueil du signalement et orientation',encre,16)),
 'En France, pour les urgences, 15, 17 ou 112 selon le danger. Pour signaler la maltraitance d’une personne adulte vulnérable, 3133.'));

{
 function oeil(cataracte){
   return schema(317,
    trait('M264 167Q295 197 353 203L348 229Q279 224 242 187Z','#984d26',2,'#ffcb8b'),
    trait('M264 178Q296 211 350 214','#d8843b',4),
    cercle(181,153,106,'#fbedd9',encre,2.4),cercle(181,153,98,'#dc8972','#964b30',2),
    cercle(181,153,92,'#ffcf88'),cercle(181,153,86,'#fff8e9'),
    trait('M92 96C40 111 40 195 92 209L101 192V115Z','#5286a9',3,'#daeff7'),
    trait('M88 100Q90 126 86 136M89 205Q89 184 86 170',vert,9),
    trait('M104 116Q74 153 104 190Q147 153 104 116Z',bleu,2.3,cataracte?'#bdb3a3':'#effcfe'),
    trait('M106 115L108 96L126 89M106 191L108 210L127 216','#935e3e',2.4),
    trait('M240 94Q280 144 250 202',corail,3),cercle(266,153,6.1,corail,blanc,1),
    !cataracte?[trait('M8 126L54 126 97 142 122 143 266 153M8 180L54 180 97 164 122 163 266 153',or,2),trait('M9 153H265',or,1.4)]:
     [trait('M8 133L54 133 96 147M8 174L54 174 96 160',or,2.4),[102,125,155,183,203].map((t,i)=>trait('M114 '+(148+2*i)+'L235 '+t,'#a78e73',1.8,'none','4 5'))],
    repere(60,120,54,49,'Cornée',bleu),repere(104,137,121,22,'Cristallin',bleu),
    repere(237,87,269,51,'Rétine',corail),repere(266,153,300,129,'Macula',corail),
    repere(320,209,272,264,'Nerf optique',or),repere(87,180,63,246,'Iris',vert,'start'),
    texte(197,304,cataracte?'Cristallin opacifié, lumière diffusée':'Œil corrigé, image sur la rétine',encre,17));
 }
 planche('oeil-coupe','De la cornée à la rétine',
  vue('Focalisation','Coupe schématique, sans respect des échelles. Les rayons qui traversent la pupille et le cristallin convergent sur la région maculaire dans cet exemple.',()=>oeil(false),'Structure du globe montrant la cornée, l’iris, le cristallin, la rétine et la sortie du nerf optique.'),
  vue('Cataracte','L’opacité du cristallin disperse une partie de la lumière. Une chirurgie peut lever cet obstacle. Le bénéfice visuel dépend aussi de l’état rétinien et du nerf optique.',()=>oeil(true),'Le cristallin opaque disperse les rayons lumineux.'));
 function sceneVision(mode){
  return schema(247,rect(11,10,378,193,'#e1f3fe',9),rect(11,122,378,81,'#d7e9c2',1),
   trait('M263 124L370 202H91L232 121Z','#c5b68f',0,'#f3d9b8'),
   [41,79,328,355].map((x,i)=>[rect(x,93,7,48,or,2),cercle(x+3,i%2?70:82,i%2?27:23,i%2?'#3a9267':'#448c4d')]),
   rect(115,72,147,75,'#feebc2',1),trait('M101 76L189 20L274 76Z','#b85b39',2,'#cf6745'),rect(172,92,34,56,'#24445c',2),rect(128,96,24,29,bleu,1,blanc),rect(222,96,24,29,bleu,1,blanc),
   trait('M210 155H353M203 176H353','#905e3f',4),[222,274,326].map(x=>rect(x,142,8,56,'#ab7948',2)),
   mode===1?[cercle(192,104,57,'#364053'),cercle(193,104,65,'#36405344')]:mode===2?[
    trait('M11 201V11H389V201H11 M305 106C305 23 111 18 98 99C85 211 305 201 305 106Z','none',0,'#2b3747')]:
    mode===3?rect(11,10,378,193,'#fffbddaa',9):[],
   texte(200,233,['Vue de comparaison','Scotome central','Perte périphérique avancée','Voile et baisse du contraste'][mode],encre,17));
 }
 planche('vision-champ','Lire la plainte visuelle dans une scène familière',
  vue('Repères','Comparer la porte, les fenêtres et la clôture. Les vues suivantes illustrent des difficultés possibles. Elles ne constituent ni un test ni une reproduction exacte de la perception.',()=>sceneVision(0),'Une maison se trouve au centre et des arbres en périphérie.'),
  vue('Centre','Le détail de la porte disparaît alors que le chemin et les arbres restent visibles. Une maculopathie peut gêner la lecture et la reconnaissance d’un visage.',()=>sceneVision(1),'Une zone centrale masque la porte.'),
  vue('Périphérie','Cette représentation simplifiée montre une atteinte périphérique évoluée. Les premiers déficits glaucomateux sont souvent localisés et inaperçus.',()=>sceneVision(2),'La porte reste visible, mais les éléments latéraux ont disparu.'),
  vue('Contraste','Les détails sont plus difficiles à discriminer dans toute la scène. Une cataracte peut gêner avant que l’acuité mesurée ne soit très basse.',()=>sceneVision(3),'Un voile pâle estompe le contraste dans tout le paysage.'));
}
planche('retine-drusen','Reconnaître les drusen au fond d’œil',
 doc('Fond d’œil','drusen','Papille claire sur la gauche du cliché et multiples dépôts jaunâtres autour de la macula.','La papille, très claire, se situe à gauche de l’image, à l’origine des gros vaisseaux. À sa droite, de nombreux points jaunes entourent le centre maculaire plus sombre. Ils correspondent aux drusen de cette maculopathie intermédiaire. Ce seul cliché ne prouve pas une exsudation active.'),
 vue('Lecture guidée','Partir de la papille, suivre les arcades vasculaires puis examiner le centre de la rétine. Le schéma indique les régions à comparer à la photographie.',()=>schema(304,
  ovale(158,147,147,134,'#c2562a'),ovale(59,139,17,26,'#ffe294'),ovale(181,150,29,24,'#983c29'),
  trait('M58 141Q78 65 165 51T279 88M58 141Q91 220 181 235T283 201','#752f23',4),
  trait('M78 104Q113 71 185 82L242 69M98 197Q164 214 211 202','#8e3525',2),
  Array.from({length:62},(_,i)=>{const a=i*2.39,r=34+((17*i)%39);return cercle(179+Math.sin(a)*r*1.14,146+Math.cos(a)*r,2+i%4*.52,'#ffcb69')}),
  repere(59,139,102,289,'Papille',encre),repere(186,149,307,167,'Macula',encre),
  repere(222,114,299,45,'Drusen',encre)),'Le schéma situe les drusen autour de la macula et la papille en nasal.'));
{
 function grille(onde){
  const grid=[];
  for(let i=-6;i<=6;i++){
   for(let axis=0;axis<2;axis++){
    let d='';
    for(let j=-54;j<=54;j++){
     let x=axis?j*2:i*18,y=axis?i*18:j*2;
     const r=(x-37)**2+(y+28)**2;
     const a=onde?Math.exp(-r/890)*.86:0;
     x+=(x-37)*a;y+=(y+28)*a;
     d+=(j===-54?'M':'L')+(200+x).toFixed(1)+' '+(121+y).toFixed(1);
    }
    grid.push(trait(d,encre,1.35));
   }
  }
  return schema(269,grid,cercle(200,121,4.7,encre),texte(200,257,onde?'Exemple de déformation localisée':'Fixer le centre, un œil à la fois',onde?corail:vert,17));
 }
 planche('grille-macula','Distinguer flou et déformation',
  vue('Lignes droites','Illustration du principe de la grille d’Amsler. Pour une autosurveillance, utiliser la grille fournie par le professionnel, avec correction de près, à bonne distance et sous un bon éclairage. Fixer le centre en cachant un œil puis l’autre.',()=>grille(false),'Quadrillage régulier avec un point central.'),
  vue('Métamorphopsie','Les lignes semblent incurvées en haut à droite du point fixé. Une déformation ou une tache nouvelle justifie de contacter rapidement l’ophtalmologiste. Une grille perçue comme normale n’exclut pas une atteinte.',()=>grille(true),'Le quadrillage se déforme localement. Le reste des lignes est régulier.'));
 function champs(zone){
  return schema(221,[[102,'Œil gauche'],[296,'Œil droit']].map(([x,s],i)=>{
    const shade=zone===2?'M0 -63A84 63 0 0 1 0 63Z':'';
    return [texte(x,26,s,encre,17),ovale(x,110,84,63,clair,vert,2),
     zone===1&&i===0?ovale(x,110,84,63,gris):zone===2?groupe(x,110,trait(shade,gris,1,gris)):'',cercle(x,110,4,corail,blanc,1)];
   }),texte(200,207,zone===1?'Déficit monoculaire gauche':'Hémianopsie homonyme droite',corail,17));
 }
 planche('champ-visuel','Localiser un déficit visuel brutal',
  vue('Un œil','Les zones grisées représentent le déficit. La perte limitée à un œil oriente vers une lésion préchiasmatique. Une perte brutale transitoire peut relever d’une urgence vasculaire.',()=>champs(1),'Le champ de l’œil gauche est entièrement grisé. Le champ droit est préservé.'),
  vue('Même hémichamp','Perte de la moitié droite du champ de chaque œil. Rechercher une lésion rétrochiasmatique gauche. Un début brutal est une urgence neurovasculaire.',()=>champs(2),'La moitié droite du champ visuel manque pour chacun des deux yeux.'));
}
planche('oreille-son','Localiser l’obstacle sur le trajet du son',
 vue('Coupe schématique','Du conduit au tympan, la vibration est transmise par les osselets à la fenêtre ovale. La cochlée convertit la stimulation mécanique en message nerveux. Le trajet est schématisé sans respect d’échelle.',()=>schema(302,
  rect(12,80,143,154,'#fff0dc'),rect(159,80,88,154,'#d9f3ea'),rect(251,80,137,154,pale),
  trait('M70 173C23 194 19 123 31 102C52 72 94 99 84 127Q80 136 89 138H147L156 164L75 164Q76 206 54 205Q38 204 40 177','#96522f',3.3,'#f1bb87'),
  trait('M58 139Q86 124 59 109Q37 101 40 138Q39 153 53 154L65 148H149','#96522f',3),
  trait('M146 133L157 168',corail,6),trait('M156 159L173 114L193 112L207 137L223 135','#755021',7),
  [174,193].map(x=>cercle(x,113,7,os,or,2)),trait('M221 135L238 125V145Z',or,3,os),
  trait('M217 176L244 225',vert,12),trait('M217 176L244 225',blanc,4),
  trait('M251 137C248 86 295 82 291 114C284 147 244 105 273 95M263 124C263 87 313 98 292 130',bleu,6),
  trait('M299 163L380 136M293 171L380 144','#b86b16',6),trait('M242 135C249 173 250 207 286 208C333 209 336 145 296 143C243 144 265 197 293 192C314 188 309 159 290 160Q278 160 286 174',bleu,10),
  fleche(96,156,135,156,or,2),repere(148,140,130,50,'Tympan',corail,'start'),
  repere(183,112,197,26,'Osselets',vert),repere(280,198,287,257,'Cochlée',bleu),
  repere(351,151,341,59,'Nerf',or,'start'),texte(96,255,'Conduit auditif',or,16),
  texte(16,289,'Transmission',vert,17,'start'),fleche(150,283,248,283,gris,2),texte(383,289,'Perception',bleu,17,'end')),
 'Oreille externe et moyenne pour la transmission, cochlée puis nerf auditif pour la perception.'));
{
 function tonal(air,os){
  const hz=[250,500,'1 k','2 k','4 k','8 k'];
  const xy=(k,n)=>[51+62*k,52+2.6*n];
  function curve(l,c,square){
   return [trait(l.map((n,k)=>(k?'L':'M')+xy(k,n).join(' ')).join(''),c,2.7,'none',square?'6 5':''),
    l.map((n,k)=>{const [x,y]=xy(k,n);return square?rect(x-4.9,y-4.9,9.8,9.8,blanc,1,c,2.6):cercle(x,y,5.6,blanc,c,2.8)})];
  }
  return schema(348,texte(15,24,'Seuil en dB HL',encre,17,'start'),texte(384,24,'Fréquence en Hz',gris,16,'end'),
   [0,20,40,60,80].map((n,i)=>[texte(31,58+52*i,n,encre,15,'end'),trait('M45 '+(52+52*i)+'H371','#cadde3',1)]),
   hz.map((t,i)=>[trait('M'+(51+i*62)+' 48V265','#cadde3',1),texte(51+i*62,287,t,gris,15)]),
   curve(air,corail,false),curve(os,bleu,true),
   cercle(44,321,6,blanc,corail,3),texte(59,327,'Voie aérienne',corail,16,'start'),
   rect(218,315,12,12,blanc,1,bleu,3),texte(240,327,'Voie osseuse',bleu,16,'start'));
 }
 planche('audiogrammes','Comparer les seuils en conduction aérienne et osseuse',
  vue('Transmission','Exemples pédagogiques pour une seule oreille, avec symboles simplifiés. Les seuils osseux sont conservés. Les seuils aériens sont plus élevés en dB, donc plus bas sur le graphique. Rechercher une cause externe ou moyenne.',()=>tonal([45,40,40,35,35,35],[10,10,5,10,10]),'Une différence importante sépare les seuils aériens et osseux normaux.'),
  vue('Perception','Les deux tracés descendent ensemble vers les aigus. Une telle pente bilatérale, symétrique et d’installation progressive est évocatrice d’une presbyacousie. Une asymétrie mérite un bilan spécifique.',()=>tonal([20,25,30,45,60,75],[15,20,25,40,55]),'Les deux voies sont atteintes avec une pente similaire sur les aigus.'),
  vue('Mixte','L’os est déjà altéré, surtout dans les aigus. La perte supplémentaire par voie aérienne révèle une composante de transmission associée. La mesure osseuse s’arrête ici à 4 kHz.',()=>tonal([50,55,60,65,75,80],[30,35,35,45,55]),'Des seuils osseux élevés et un écart air-os coexistent.'));
}

})(Planches);
