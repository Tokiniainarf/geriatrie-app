/* Dessins et lectures d’images · Gériatrie App */
(({planche,vue,doc,reglage,schema,pile,graphe,fleche,trait,texte,rect,cercle,ovale,repere,etiquette,groupe,definition,os,bleu,vert,encre,corail,or,violet,clair,gris,pale,blanc})=>{
planche('alitement-cascade','Pourquoi le premier lever devient difficile',
 vue('Perte de capacité','Les effets peuvent s’additionner. La verticalisation réduit le retour veineux au moment même où les membres inférieurs doivent produire un effort.',()=>schema(297,
   rect(66,10,268,42,encre),texte(200,37,'Temps prolongé au lit',blanc,17),
   [102,298].map((x,i)=>[fleche(x,55,x,78,gris),rect(x-91,83,182,77,i?pale:clair),texte(x,114,i?'Moins de':'Moins de travail',i?bleu:vert,16),texte(x,136,i?'verticalisation':'musculaire',i?bleu:vert,16),
    fleche(x,165,x,188,i?bleu:vert),texte(x,210,i?'Vertiges':'Faiblesse',i?bleu:vert,17),fleche(x,218,165+i*70,239,i?bleu:vert)]),
   rect(42,245,316,41,'#ffe6dc'),texte(200,271,'Lever évité ou interrompu',corail,17)),
  'La faiblesse et les vertiges peuvent se conjuguer au premier lever.'),
 vue('Agir sur les obstacles','Adapter le mouvement au niveau de sécurité du jour. Une restriction d’appui sur une jambe peut laisser possibles d’autres exercices.',()=>pile([
  ['Revoir les contraintes','Stabilité, douleur, appui autorisé.',corail],
  ['Réduire les obstacles','Lunettes, chaussures, accès à l’aide.',bleu],
  ['Choisir une tâche utile','Se redresser ou gagner le fauteuil.',vert],
  ['Observer la tolérance','Symptômes, durée, aide nécessaire.',violet]
 ])));
planche('alitement-muscle','Quantité de muscle, force et puissance',
 ...[
  ['Masse','La quantité de tissu n’indique pas à elle seule la performance. Sur ces coupes symboliques de cuisse, l’aire occupée par le muscle diminue, avec conservation du diamètre externe.',0],
  ['Force','Une mesure standardisée permet de comparer l’effort produit à deux dates. La douleur, la compréhension de la tâche et la fatigue modifient le résultat.',1],
  ['Puissance','Dans cet exemple, le travail effectué pour soulever la même charge est identique. Quand la durée double, la puissance mécanique moyenne est divisée par deux.',2]
 ].map(([label,cap,j])=>vue(label,cap,()=>schema(266,
  [0,1].map(i=>{
   const x=103+193*i,c=i?violet:bleu;
   return [rect(x-91,10,182,246,blanc,11,'#dae6ee'),texte(x,38,['A','B'][i],c,20),
    j===0?[cercle(x,136,68,'#ffe6ae','#c69060',1.8),cercle(x,136,i?40:55,'#c67562'),cercle(x,136,12,blanc,'#945640',2),
     [0,1,2].map(n=>trait(`M${x} 136l${Math.cos(n*2.094)*(i?40:55)} ${Math.sin(n*2.094)*(i?40:55)}`,'#fbebcd',2)),
     texte(x,235,i?'Aire réduite':'Aire musculaire',c,16)]:
    j===1?[rect(x-26,65,52,132,pale,14),rect(x-16,i?137:84,32,i?51:104,c,7),trait(`M${x-47} 204H${x+47}`,gris,2),
     texte(x,235,i?'Effort moindre':'Effort maximal',c,15)]:
    [trait(`M${x-58} 189H${x+58}`,gris,2),rect(x-40,75,80,40,c),texte(x,101,'180 J',blanc,17),fleche(x,184,x,124,c,3),
     texte(x,213,i?'En 6 secondes':'En 3 secondes',encre,16),texte(x,239,i?'30 watts':'60 watts',c,18)]];
  })),j===2?'Un travail de 180 joules en trois puis en six secondes représente 60 puis 30 watts.':label+' comparée en A puis en B.')));
planche('alitement-seuil','Réserve fonctionnelle et autonomie',
 ...[
  ['Avec réserve','Une même baisse transitoire de l’endurance peut ralentir la personne sans l’empêcher de réaliser son parcours habituel. Les courbes sont illustratives.',0],
  ['Près du seuil','La période d’alitement suffit ici à placer la capacité sous celle requise pour le trajet. Le temps de récupération détermine la durée du besoin d’aide.',1],
  ['Avec adaptation','La rééducation augmente progressivement la capacité. Dans l’intervalle, pauses et aide adaptée réduisent l’exigence de la tâche. Des symptômes nouveaux doivent être évalués.',2]
 ].map(([label,cap,k])=>vue(label,cap,()=>schema(309,
  graphe('Capacité à soutenir l’effort','Temps',252),rect(116,46,99,162,'#dbe9f5',4),texte(166,198,'Alitement',bleu,15),
  trait(k===0?'M43 57L115 65Q148 102 215 107Q290 89 370 61':'M43 83L115 98Q151 147 215 153C291 145 315 89 370 81',bleu,4),
  trait(k===2?'M43 122H164V167H292V122H370':'M43 122H370',corail,3,'none','7 5'),
  trait('M37 275H70',bleu,4),texte(83,280,'Capacité',bleu,16,'start'),trait('M183 275H217',corail,3,'none','6 5'),texte(228,280,'Effort requis',corail,16,'start')),
  label+'. '+cap)));
planche('alitement-fecalome','Impaction fécale et écoulement liquide',
 vue('Mécanisme','Des selles liquides peuvent contourner le bouchon et atteindre la marge anale. Une fausse diarrhée ne doit pas conduire à prescrire à l’aveugle un ralentisseur du transit.',()=>schema(284,
  trait('M54 15Q48 62 32 118T82 241L85 269H132L136 240Q208 194 175 89Q156 38 163 15','#b85948',5,'#ffded3'),
  trait('M66 21Q73 61 47 127Q25 195 92 233H124Q189 192 163 112Q145 56 149 21','#e88b6d',3,'#fff2e1'),
  [[90,70,23],[119,87,28],[79,118,29],[123,134,37],[76,154,26],[97,183,33],[134,174,22]].map(([x,y,r])=>cercle(x,y,r,'#a56542','#804829',2)),
  trait('M142 19Q136 47 155 94Q197 167 144 205Q105 231 111 258',bleu,6),fleche(111,241,111,270,bleu,4),
  repere(85,106,214,78,'Selles dures',or),repere(170,148,214,153,'Liquide',bleu),repere(132,244,214,226,'Canal anal',gris)),
  'Un amas de selles dures laisse passer du liquide en périphérie.'),
 doc('Radiographie','fecalome','Radiographie abdominale montrant une très volumineuse impaction fécale avec deux axes de mesure.','Le contenu d’aspect granité occupe une grande partie de l’abdomen depuis le pelvis. Il s’agit d’un cas extrême publié. Cette image illustre une complication et ne justifie pas une radiographie systématique pour chaque constipation.'));
planche('alitement-ogilvie','Une distension colique à ne pas banaliser',
 doc('Scanner','pseudo-obstruction','Coupe coronale abdominale avec dilatation majeure de segments du côlon remplis de gaz.','Les grandes zones noires correspondent au gaz intraluminal. Cette coupe provient d’une pseudo-obstruction colique. Il faut étudier l’ensemble de l’examen pour éliminer un obstacle et rechercher des signes de complication.'),
 vue('Conduite initiale','En cas d’ischémie, perforation ou péritonite, solliciter immédiatement un chirurgien. Le risque dépend du diamètre cæcal, de la durée et de l’évolution clinique.',()=>pile([
  ['Distension aiguë','Évaluer douleur et tolérance.',corail],
  ['Bilan hospitalier','Imagerie et recherche d’un obstacle.',bleu],
  ['Forme non compliquée','Corriger les causes et surveiller.',vert],
  ['Persistance ou aggravation','Rediscuter la décompression.',or]
 ])));
planche('alitement-lever','Réévaluer à chaque changement de position',
 vue('Progression accompagnée','Exemple de progression après stabilisation avec autorisation d’appui. Adapter le nombre d’étapes au niveau antérieur. Un malaise impose de remettre la personne en sécurité et d’en chercher la cause.',()=>pile([
  ['Au lit','Mobilité active, douleur, vigilance.',bleu],
  ['Assis, pieds soutenus','Stabilité du tronc et tolérance.',vert],
  ['Debout avec aide','Appuis, constantes et symptômes.',violet],
  ['Premier trajet','Distance et niveau d’assistance.',or]
 ])),
 vue('Mesurer la récupération','Exemple fictif d’un trajet lit-fauteuil. Une amélioration n’implique pas que la personne a retrouvé la capacité nécessaire pour vivre seule.',()=>schema(260,
  ['Avant la maladie','À l’admission','Après reprise','À la sortie'].map((t,i)=>{
    const x=[0,2,1,0][i],y=12+i*62;
    return [rect(12,y,376,53,blanc),texte(24,y+32,t,encre,16,'start'),rect(184,y+8,193,37,[clair,pale,'#ffe7df'][x],7),texte(280,y+32,['Seule','Aide d’une personne','Deux personnes'][x],[vert,bleu,corail][x],16)];
  })),
  'Transfert autonome avant la maladie, deux aides à l’admission, puis une, puis autonomie à la sortie.'));

planche('escarre-contrainte','Pression et cisaillement au-dessus d’un relief osseux',
 ...[
  ['Au repos','En coupe, le plan de support se trouve en bas et le relief osseux en haut. Les couches intermédiaires correspondent aux tissus qui amortissent les contraintes.',0],
  ['Pression','L’os se rapproche du support. La déformation la plus importante peut se situer en profondeur. Une peau apparemment intacte n’exclut pas une atteinte des tissus sous-jacents.',1],
  ['Glissement','Si le corps glisse alors que la peau adhère au drap, la déformation devient oblique. Soulever à l’aide du matériel indiqué permet de limiter le cisaillement.',2]
 ].map(([label,cap,j])=>vue(label,cap,()=>{
  const x=j===2?249:191,y=j===0?88:148;
  return schema(271,rect(17,45,366,140,'#f4bca3',8),
   trait(`M17 66C${x-86} ${y-42} ${x-80} ${y+20} ${x} ${y+20}C${x+72} ${y+20} ${x+88} ${y-29} 383 66V47H17Z`,'#cb796a',2,'#d78479'),
   trait(`M${x-67} 46Q${x-48} ${y} ${x} ${y}T${x+67} 46Z`,'#957248',2,os),
   trait(`M${x-26} 49Q${x} ${y-3} ${x+26} 49`,'#d4ab7f',2),
   [0,1,2,3,4,5].map(i=>trait(`M${103+i*31} 194L${x-90+i*36} ${y+15}`,j===0?'#ab7771':corail,2.4)),
   rect(17,184,366,12,'#b67349',3),rect(11,197,378,18,gris,4),texte(200,241,'Surface de soutien',gris,16),
   texte(42,27,'Os',or,16),trait(`M61 21L${x-20} 57`,or,1.8),
   texte(25,168,'Peau',encre,16,'start'),trait('M48 174V188',encre,1.9),
   j===1?fleche(x,8,x,44,corail,4):j===2?fleche(144,17,294,17,corail,4):'');
 },label+'. '+cap)));
function corpsAppui(cote){
 const vetement=cote?'#428987':'#4b7f9e';
 return [
  trait('M195 72L195 99',or,26),ovale(195,48,cote?26:29,35,'#d69d7d','#855837',2),
  trait('M168 51Q161 12 193 11Q221 10 223 42Q200 30 180 53L179 67Z',gris,1.2,'#d5d9d4'),
  cote?[trait('M219 45L226 53L218 55','#88543d',1.8,'#da9a7c'),cercle(211,43,2,encre)]:ovale(195,43,26,29,'#c6ccd1'),
  [-1,1].map((s,i)=>{
   const a=cote?i*15-8:s*22,b=cote?i*25-12:s*27;
   return [trait(`M${195+a} 208L${195+b} 284L${195+b} 357`,'#355973',cote?29:34),
    ovale(195+b,371,16,24,gris,encre,1.3),trait(`M${181+b} 373h28`,encre,2.4)];
  }),
  trait(cote?'M174 87Q143 116 171 170Q158 199 169 221Q194 238 223 216Q210 195 221 159Q234 119 213 87Z':'M169 86Q132 88 136 120L151 165Q149 185 144 217Q194 234 246 217L239 168L257 117Q259 91 218 86Q196 109 169 86Z',encre,2,vetement),
  (cote?[1]:[-1,1]).map(s=>[trait(cote?'M190 109L223 162L198 202':`M${195+s*53} 110L${195+s*69} 166L${195+s*75} 224`,encre,25),
    trait(cote?'M190 109L223 162L198 202':`M${195+s*53} 110L${195+s*69} 166L${195+s*75} 224`,vetement,22),
    ovale(cote?196:195+s*75,cote?208:230,10,16,'#d69d7d')])
 ];
}
planche('escarre-appuis','Où regarder après une installation ?',
 vue('Sur le dos','Vue de dos des zones en contact avec le lit. Inspecter aussi les coudes, les reliefs du rachis, les dispositifs et toute zone douloureuse.',()=>schema(412,corpsAppui(false),
  repere(195,41,131,45,'Occiput',corail,'start'),repere(232,119,279,107,'Omoplate',corail),repere(125,163,88,157,'Coude',corail,'start'),
  repere(193,204,89,222,'Sacrum',corail,'start'),repere(223,361,280,357,'Talons',corail)),
  'Les appuis postérieurs incluent occiput, omoplates, coudes, sacrum et talons.'),
 vue('Sur le côté','Les reliefs latéraux peuvent concentrer la charge. Éviter les contacts prolongés entre genoux ou entre malléoles. Une oreille peut se replier contre l’oreiller.',()=>schema(411,corpsAppui(true),
  repere(187,49,116,54,'Oreille',corail,'start'),repere(189,107,257,93,'Épaule',corail),repere(180,203,127,201,'Trochanter',corail,'start'),repere(208,282,260,271,'Genoux',corail),repere(181,349,123,338,'Malléoles',corail,'start')),
 'Reliefs de la face latérale du corps, de l’oreille à la malléole.'),
 vue('Au fauteuil','Une assise trop profonde, des pieds sans support ou le glissement du bassin modifient les pressions. Refaire le contrôle après quelques minutes dans la position habituelle.',()=>schema(328,
  trait('M85 65L113 219H264M119 220L101 305M251 219L269 305',gris,12),
  trait('M96 72L121 206H259',bleu,15),trait('M118 192L257 193L272 278','#355973',32),trait('M271 284L308 288',encre,22),
  trait('M138 70L155 172L121 177L103 83Z',vert,19,vert),trait('M131 58L138 80',or,19),
  ovale(133,46,26,32,'#d69d7d'),trait('M115 64Q78 28 123 12Q151 3 154 30L123 33Z',gris,2,'#c6ccd1'),cercle(149,42,2,encre),
  trait('M136 88L153 148L219 151',encre,23),trait('M136 88L153 148L219 151','#478b89',19),ovale(226,151,14,9,'#d69d7d'),
  trait('M252 302H329',gris,7),repere(113,169,79,107,'Sacrum',corail,'start',15),repere(152,206,88,263,'Ischions',corail,'start',15),
  repere(153,154,229,109,'Coudes',corail),repere(274,285,308,242,'Talons',corail)),
 'Au fauteuil, vérifier les ischions, le sacrum, les épaules, les coudes et les talons.'));
planche('escarre-risque','Braden, même total et priorités différentes',
 ...[
  ['Mobilité réduite','Exemple de cotations déjà établies à partir de la grille. La mobilité est très limitée et la personne reste au lit. Organiser l’aide aux changements de position et inspecter les appuis.',[3,3,1,1,3,1]],
  ['Peau humide','La même somme recouvre des expositions importantes à l’humidité et des apports défavorables. Traiter ces facteurs et conserver les mesures de mobilisation nécessaires.',[3,1,2,3,1,2]]
 ].map(([t,cap,d])=>vue(t,cap,()=>schema(316,
  ['Perception','Humidité','Activité','Mobilité','Nutrition','Friction'].map((l,i)=>{
    const y=11+41*i,c=d[i]===1?corail:bleu;
    return [texte(16,y+22,l,encre,16,'start'),Array.from({length:i===5?3:4},(_,j)=>rect(145+j*47,y,40,29,j<d[i]?c:'#dbe7ee',4)),texte(358,y+22,d[i],c,18)];
  }),rect(13,266,374,39,'#ffe7df'),texte(200,292,'Total de 12 sur 23 · risque élevé',corail,17)),
  'Braden. Valeurs '+d.join(', ')+'. Total de 12. '+cap)));
planche('escarre-mesure','Suivre les dimensions et le tissu visible',
 ...[
   ['Première mesure','Plaie fictive. Reporter les deux axes perpendiculaires selon la convention de suivi. Le produit donne une approximation rectangulaire. La surface réelle est irrégulière.',4,3,1.4],
   ['Réévaluation','Même orientation et mêmes unités. La surface estimée et la profondeur accessible diminuent. Vérifier également l’exsudat, les décollements, la douleur et le tissu observé.',3,2,.8]
 ].map(([t,cap,a,b,d])=>vue(t,cap,()=>{
   const w=25*b,h=25*a;
   return schema(359,rect(16,12,368,272,'#e7b599',14),
    groupe(205,145,`<g transform="scale(${w/75} ${h/100})">`+
     trait('M-28 -99Q7 -104 34 -77C56 -59 94 -41 64 6Q45 21 45 63Q18 120 -31 89Q-62 68 -68 18Q-78 -33 -52 -55Q-46 -85 -28 -99Z','#b25d4a',6,'#a9473d')+
     Array.from({length:28},(_,i)=>cercle(Math.sin(i*4.44)*(12+i*1.7),Math.cos(i*4.44)*(12+i*2.7),4,'#e88d77')).join('')+'</g>'),
    trait(`M${205-w} ${145-h}h${2*w}v${2*h}h-${2*w}Z`,encre,2,'none','4 5'),
    texte(205,145-h-11,b+' cm',encre,17),texte(205-w-12,150,a+' cm',encre,17,'end'),
    texte(200,311,'Produit des axes · '+(a*b)+' cm²',bleu,17),texte(200,340,'Profondeur · '+String(d).replace('.',',')+' cm',encre,16));
  },'Longueur '+a+' cm, largeur '+b+' cm, profondeur '+String(d).replace('.',',')+' cm.')));
planche('escarre-support','Supports de redistribution des pressions',
 doc('Au lit','lit-air','Vue de cellules d’air sous la housse d’un matelas.','Le support redistribue les pressions sur les régions en contact. Contrôler le fonctionnement, le réglage, les plis et l’installation. Un support adapté ne dispense ni des changements de position ni de la décharge du talon.'),
 doc('Au fauteuil','coussin-air','Coussin d’assise à cellules d’air vu sans la housse.','Les cellules se déforment pour élargir la surface de contact. L’efficacité dépend des réglages et de la posture réelle de la personne. Vérifier aussi la hauteur des repose-pieds et l’appui du bassin.'));

// Chaque illustration est un exemple indépendant. Le stade ne se déduit jamais de la seule couleur.
function vueDePlaie(n,peau='#d99c78'){
 const peauFoncee=peau==='#824b36';
 const bord=peauFoncee?'#5c322d':'#b35b4c';
 const ombre=peauFoncee?'#66402e':'#c48c6a';
 const base='M116 75Q157 35 207 55T277 103Q305 153 240 175Q186 206 138 172Q80 136 116 75Z';
 const contours=['M36 58Q62 65 91 51','M71 184Q98 178 113 190','M264 41Q289 56 332 46','M291 164Q315 154 353 175'].map(d=>trait(d,ombre,1.3));
 const grelots=Array.from({length:39},(_,i)=>{
   const a=2.4*i,r=Math.sqrt(i/39);
   return cercle(193+74*r*Math.cos(a),118+50*r*Math.sin(a),3+i%3,'#ec8e70','#bc5443',.8);
 });
 return schema(269,
  rect(13,8,374,207,peau,22),
  Array.from({length:87},(_,i)=>cercle(24+((i*73)%350),21+((i*64)%183),i%3===0?1.7:1.04,ombre)),
  contours,trait(base,bord,n===0?1.2:3,n===0?(peauFoncee?'#6e3832':'#cd7060'):n===1?'#e98d7a':'#ab5346'),
  n===0?[ovale(188,118,69,44,peauFoncee?'#62332e':'#ca6457'),
   Array.from({length:15},(_,i)=>cercle(125+i*8,105+Math.sin(i*3.1)*12,1,ombre))]:
  n===1?[trait('M118 130Q137 176 218 162Q258 156 269 120','#ffc2a6',5),trait('M159 81Q175 72 197 84','#fac5b4',4)]:
  n===4?[trait('M145 64Q206 50 245 88Q290 146 218 177Q122 182 117 117Q111 71 145 64Z','#652e2a',3,'#372a27'),trait('M142 102L179 133L171 158M179 133L211 93L244 98','#684336',3)]:
  [ovale(192,119,81,58,'#813534'),grelots,
   [[128,100],[146,96],[133,117],[149,114],[153,131],[235,147],[251,135],[228,154]].map(([x,y])=>ovale(x,y,10,9,'#f3c679','#d6a158',1.8)),
   n===3?[ovale(191,115,34,31,'#893c31'),trait('M164 125Q168 112 177 102Q188 83 209 96Q228 108 213 126Q190 147 164 125Z','#865940',2,os),trait('M178 108L203 117M194 103L209 110','#d3ac83',2)]:[]],
  texte(200,248,['Peau fermée','Derme humide','Lobules graisseux','Os visible','Profondeur inconnue'][n],encre,18));
}
planche('escarre-surface','Comparer la surface aux coupes des différents stades',
 ...[
  ['Stade 1','Dans cet exemple, la zone reste rouge après une pression douce et la peau est intacte. La persistance de la modification est une donnée d’examen. Une image fixe ne peut pas démontrer le caractère non blanchissable.',0],
  ['Peau foncée','Autre exemple de stade 1 avec peau fermée. Comparer à une zone voisine et rechercher chaleur, douleur ou consistance inhabituelle. Une coloration rouge sombre profonde, marron ou violacée conduit à rechercher une lésion tissulaire profonde.',0,'#824b36'],
  ['Stade 2','Surface rose, humide et superficielle dans ce dessin. Le derme est exposé. On ne voit ni graisse, ni fibrine, ni nécrose. Écarter une lésion liée à l’humidité ou un arrachement cutané.',1],
  ['Stade 3','Le tissu adipeux forme ici des lobules jaunes en bord de cavité. Aucune structure plus profonde n’est visible ou directement palpable à l’examen. La couleur jaune seule ne différencie pas graisse et fibrine.',2],
  ['Stade 4','La zone centrale claire représente un os exposé. Une atteinte du fascia, du muscle, du tendon ou du cartilage visible ou directement palpable suffit également au classement en stade 4.',3],
  ['Fond masqué','La plaque nécrotique empêche de déterminer la profondeur réelle. Évaluer sa stabilité et la perfusion avant tout projet de détersion. Une plaque sèche stable du talon doit être respectée.',4]
 ].map(([t,cap,n,peau])=>vue(t,cap,()=>vueDePlaie(n,peau),t+'. '+cap)));
planche('escarre-talon','Lire une plaie du pied sans surinterpréter la photo',
 vue('Lecture guidée','La seconde vue contient une photographie clinique de plaie. Avant d’ouvrir, repérer ce que l’image permettra de décrire et les informations qui exigent un examen au lit de la personne.',()=>pile([
  ['Localisation','Repérer le relief osseux et l’appui.',bleu],
  ['Aspect visible','Fond, contours et peau périphérique.',vert],
  ['Informations manquantes','Profondeur, douleur et perfusion.',or],
  ['Première mesure','Supprimer et contrôler l’appui.',corail]
 ])),
 doc('Photo clinique','plaie-pied','Plaie de pression du pied, proche du talon. Fond hétérogène avec zones rouges, pâles et foncées, bord irrégulier et modification de couleur autour de la plaie.','La lésion est proche d’un relief osseux. Le fond est hétérogène et la peau périphérique a changé de couleur. L’image ne documente ni la perfusion ni les structures palpables. Il serait imprudent d’attribuer un stade ou une infection à partir de cette seule photographie.'));
planche('escarre-mousses','Reconnaître un hydrocellulaire',
 doc('Plaque','mousse','Pansement de mousse avec coussinet blanc central plus épais et large bord périphérique.','Un hydrocellulaire peut associer une mousse absorbante centrale et un pourtour de fixation. Le centre doit couvrir la plaie. Contrôler l’état des bords et la quantité de liquide. Une peau fragile justifie un choix particulièrement attentif du contact et de la fixation.'),
 doc('Forme talonnière','mousse-talon','Mousse préformée en coque souple pour épouser la région du talon.','La coque épouse le talon pour limiter les plis. Même si la mousse est épaisse, le poids du membre doit reposer sur le mollet avec le talon libre. Distinguer une mousse absorbante de traitement et un dispositif destiné à la prévention.'),
 vue('Coupe','Schéma de principe d’un modèle avec bordure. Le liquide est absorbé au centre. Selon la référence, une couche de contact peut être intégrée. Ne pas superposer automatiquement une autre interface.',()=>schema(269,
  rect(24,178,350,68,'#edb68d',14),trait('M130 178Q190 264 263 178','#b45443',3,'#d76f5a'),rect(20,162,362,14,'#bbdad9',7),
  rect(83,109,234,50,'#fff7dd',9,or),Array.from({length:24},(_,i)=>cercle(95+(i*61)%206,116+(i*29)%36,2.4,'#ecd19b')),
  trait('M24 161H54Q79 159 84 108H317Q322 158 352 161H381',bleu,6),
  [158,194,228].map(x=>fleche(x,190,x,136,vert,3)),
  repere(229,105,263,58,'Film',bleu),repere(109,131,84,38,'Mousse',or,'start'),repere(310,169,298,211,'Contact',vert,'start')),
 'De bas en haut, contact, mousse absorbante puis couche externe. Un bord de fixation déborde sur la peau intacte.'));
planche('escarre-fibres','Distinguer alginate, fibres gélifiantes et hydrogel',
 doc('Alginate','alginate','Matériau d’alginate blanc, fibreux, disposé en longue mèche souple.','Exemple de mèche d’alginate. Les fibres absorbent l’exsudat. Selon le produit, un alginate de calcium peut aussi aider face à un saignement mineur. Utiliser une forme adaptée à la cavité évaluée, sans tasser. Un fond sec expose à l’adhérence.'),
 doc('Fibres sèches','fibres-seches','Deux plaques blanches de fibres gélifiantes avant contact avec du liquide.','À sec, certaines fibres gélifiantes ont l’aspect d’une plaque blanche. La présentation peut aussi être une mèche. Vérifier la nature et l’indication sur le conditionnement avant emploi.'),
 doc('Après absorption','fibres-gel','Sur une plaque de fibres, une zone bleutée hydratée montre la formation d’un gel.','La zone bleue résulte d’une démonstration avec un liquide coloré. Les fibres gélifient au contact du liquide. Réévaluer la capacité d’absorption lors de chaque retrait.'),
 doc('Hydrogel','hydrogel','Plaque d’hydrogel translucide dont la feuille protectrice a été partiellement enlevée.','L’hydrogel photographié est présenté en plaque. Il existe aussi des gels en tube. Un hydrogel apporte de l’humidité à un fond trop sec lorsque la détersion est indiquée. Il ne faut pas humidifier une plaque talonnière sèche et stable.'));
planche('escarre-couvertures','Choisir une couverture et surveiller les bords',
 doc('Surface siliconée','silicone','Compresse absorbante avec surface siliconée et zone périphérique de fixation.','Ici l’absorption est associée à un contact siliconé. Une simple interface en maille, à l’inverse, laisse le liquide la traverser et nécessite généralement une couverture absorbante. Respecter les consignes du produit.'),
 doc('Superabsorbant','superabsorbant','Coussinet superabsorbant de forme rectangulaire sans bord adhésif.','La capacité supplémentaire peut être utile devant une exsudation abondante. Choisir la fixation et vérifier la place de ce modèle comme pansement primaire ou secondaire. Des fuites nouvelles imposent aussi de rechercher une modification de la plaie.'));

function coupeCavite(etape){
 const y=[233,196,151][etape];
 return schema(316,
  rect(13,127,374,171,'#ffe5ac',7),
  [0,1,2,3,4].map(i=>[ovale(45+69*i,257,31,16,'#fbd287',or,1),ovale(60+69*i,205,31,15,'#ffd695','#d09c52',1)]),
  rect(13,119,374,52,'#df977e',5),rect(13,111,374,18,'#ba6958',5),
  trait(`M108 107Q132 114 136 ${y-32}Q150 ${y+22} 245 ${y-4}Q269 ${y-14} 266 ${y-37}L286 107`,'#b15345',7,'#f2f7fa'),
  etape===2?'':groupe(199,y-23,trait('M-42 -2Q-8 9 32 0Q49 -7 33 -16Q12 -21 -33 -14Q-57 -12 -47 -32Q-37 -42 32 -33'+(etape===0?'Q57 -30 42 -48Q17 -58 -37 -48Q-59 -47 -47 -67Q-34 -73 47 -69L65 -80':'L49 -44L62 -58'),'#347e78',11)),
  rect(62,71,274,42,blanc,10,bleu),rect(37,103,325,9,pale,4,bleu,1),
  texte(199,36,['Cavité exsudative','Comblement réduit','Surface peu profonde'][etape],encre,18),
  texte(199,96,etape===2?'Mousse à contact doux':'Couverture absorbante',bleu,16),
  etape<2?repere(217,y-26,270,218,'Fibres',vert):repere(214,149,265,233,'Bourgeon',corail),
  texte(198,288,'Évolution d’un même stade 3',encre,16));
}
planche('escarre-cavite','Réduire le comblement à mesure que le fond se relève',
 ...[
  ['Au départ','Exemple de stade 3 bien perfusé, évalué et déchargé. La mèche de fibres gélifiantes occupe une partie de la cavité sans pression. Il s’agit d’un seul matériau replié. Tracer son retrait complet et prévoir une couverture adaptée.'],
  ['En cours de soin','Le tissu de granulation progresse. Réévaluer le volume de la cavité, l’exsudat et les bords. Réduire le comblement en fonction du nouveau volume, sans reproduire automatiquement le soin de la veille.'],
  ['Fin de comblement','Quand le fond est presque au niveau de la peau et que les sécrétions diminuent, la mèche peut devenir inutile. Un hydrocellulaire à contact doux peut convenir. On décrit toujours une escarre de stade 3 en voie de cicatrisation.']
 ].map(([t,cap],k)=>vue(t,cap,()=>coupeCavite(k),cap)));
planche('escarre-parcours','La décision change avec le fond et l’état général',
 vue('Amélioration','Dans cet exemple, la diminution du volume et des écoulements permet d’alléger le soin. Continuer la décharge, la surveillance et la prévention de la récidive après fermeture.',()=>pile([
  ['Cavité moins profonde','Moins de liquide, bords préservés.',bleu],
  ['Réévaluer le comblement','Réduire le volume puis le retirer.',vert],
  ['Protéger l’épithélialisation','Limiter l’adhérence au retrait.',violet],
  ['Maintenir la prévention','Décharge et aide à la mobilité.',vert]
 ])),
 vue('Aggravation','Ces signes appellent une réponse clinique rapide, particulièrement lorsque la douleur s’intensifie ou que l’état général change. Une infection extensive avec signes de gravité est une urgence.',()=>pile([
  ['Peau inflammatoire, fièvre','Rechercher un sepsis sans attendre.',corail],
  ['Évaluer la profondeur','Collection, nécrose, atteinte osseuse.',corail],
  ['Prendre en charge le foyer','Avis médical et traitement adapté.',or],
  ['Surveiller et transmettre','Constantes et évolution de la plaie.',bleu]
 ])));


planche('nutrition-bilan','Comprendre le déficit entre apports et dépenses',
 ...[
  ['Équilibre','Exemple sans valeur de prescription. Les apports couvrent ici le repos, la digestion et les activités de la journée. Le poids reste globalement stable sur la durée.',100,65,10,25],
  ['Petites portions','Après une douleur dentaire, les prises diminuent. Même si la personne bouge moins, elle consomme moins que le coût de ses fonctions de base et de ses activités.',55,65,6,12],
  ['Maladie aiguë','Dans cette situation fictive, la maladie augmente le coût énergétique au repos malgré la réduction des déplacements. Traiter l’agression et corriger le déficit alimentaire sont complémentaires.',55,85,6,12]
 ].map(([t,cap,a,b,c,d])=>vue(t,cap,()=>schema(249,
   texte(16,26,'Énergie en unités relatives',gris,16,'start'),
   texte(17,63,'Reçue',vert,16,'start'),rect(98,40,2.7*a,35,vert,6),
   texte(17,118,'Utilisée',encre,16,'start'),rect(98,95,2.7*b,35,bleu,3),rect(98+2.7*b,95,2.7*c,35,violet,2),rect(98+2.7*(b+c),95,2.7*d,35,or,3),
   a<b+c+d?[trait(`M${98+2.7*a} 36V78M${98+2.7*(b+c+d)} 36V78M${98+2.7*a} 56H${98+2.7*(b+c+d)}`,corail,2),rect(104+1.35*(a+b+c+d)-35,44,60,23,'#f2f7fa'),texte(98+1.35*(a+b+c+d),62,'Déficit',corail,15)]:[],
   [[bleu,'Repos'],[violet,'Digestion'],[or,'Activité']].map(([col,n],i)=>[rect(17+i*125,155,17,17,col,2),texte(42+i*125,169,n,col,15,'start')]),
   rect(13,194,374,43,a===b+c+d?clair:'#ffe9e2'),texte(200,222,a===b+c+d?'Équilibre':'Apports inférieurs aux dépenses',a===b+c+d?vert:corail,17)),
  t+'. '+cap)));
planche('nutrition-poids','Changer la période de référence change la conclusion',
 ...[
  ['Un mois',1,'La perte depuis le mois dernier est de 1 kg sur 64, soit environ 1,6 %. Cette seule période ne fournit pas le critère phénotypique de perte pondérale.'],
  ['Six mois',0,'La pesée de départ est maintenant celle d’il y a six mois. La différence de 7 kg représente 10 % du poids initial. Le critère phénotypique est atteint. Rechercher ensuite une étiologie.']
 ].map(([label,j,cap])=>vue(label,cap,()=>schema(300,
  texte(16,26,'Poids mesuré en kg',gris,16,'start'),trait('M36 58L275 146L355 161','#abbfcd',4),
  trait(j?'M275 146L355 161':'M36 58L275 146L355 161',bleu,4),
  [[36,58,70,'−6 mois'],[275,146,64,'−1 mois'],[355,161,63,'Jour J']].map(([x,y,v,t],i)=>[
   cercle(x,y,7,i===j?vert:i===2?corail:gris,blanc,2),texte(x,y-14,v+' kg',i===j?vert:i===2?corail:gris,16),texte(x,195,t,gris,15)
  ]),rect(14,216,372,72,j?pale:clair),texte(200,244,j?'(64 − 63) ÷ 64 × 100':'(70 − 63) ÷ 70 × 100',encre,17),texte(200,271,j?'1,6 % de perte':'10 % de perte',j?bleu:vert,18)),
  cap)));
planche('nutrition-oedemes','Les œdèmes peuvent masquer une perte de poids',
 ...[
  ['Poids mesuré','Exemple fictif. La courbe de pesée reste à 65 kg. Une baisse des prises et une perte de force conduisent pourtant à examiner la répartition des liquides.',false],
  ['Compartiments','L’exemple suppose une perte de 3 kg de tissus associée à 3 kg d’eau accumulée. Une balance ne sépare pas ces compartiments. Rechercher des œdèmes et réévaluer après correction du trouble hydrique.',true]
 ].map(([t,cap,j])=>vue(t,cap,()=>schema(236,
  [0,1].map(i=>{
    const x=99+202*i;
    return [texte(x,29,i?'Aujourd’hui':'Pesée antérieure',encre,17),
      rect(x-48,66,96,101,pale,8,bleu),j&&i?[rect(x-48,66,96,32,'#c1e9ec',6),texte(x,87,'Eau +3 kg',vert,15),texte(x,133,'Tissus −3 kg',corail,15)]:cercle(x,114,15,bleu),
      rect(x-76,166,152,52,encre),texte(x,198,'65 kg',blanc,20)];
  }),texte(200,143,'=',gris,24)),cap)));
planche('nutrition-diagnostic','Croiser les deux familles de critères après 70 ans',
 ...[
   ['Un seul groupe','IMC de 21 et perte de 6 % en un mois. Les deux critères décrivent le phénotype. Il faut encore documenter une réduction des prises, un défaut d’assimilation ou une agression.',false],
   ['Deux groupes','Le même patient mange seulement les deux tiers de ses portions depuis trois semaines. Cette diminution de plus de deux semaines apporte le critère étiologique. Il reste à rechercher une forme sévère.',true]
 ].map(([t,cap,k])=>vue(t,cap,()=>schema(271,
  rect(13,9,374,67,pale),texte(200,37,'Phénotype documenté',bleu,17),texte(200,60,'IMC de 21 et perte de 6 % en un mois',encre,16),texte(200,107,'ET',gris,16),
  rect(13,119,374,68,k?clair:blanc),texte(200,147,k?'Étiologie documentée':'Étiologie à rechercher',k?vert:or,17),texte(200,170,k?'Prises réduites depuis trois semaines':'Prises, absorption ou agression',encre,16),
  fleche(200,188,200,207,gris),rect(13,213,374,47,k?vert:or),texte(200,243,k?'Dénutrition · préciser la sévérité':'Conclusion encore incomplète',blanc,17)),cap)));
planche('nutrition-sarcopenie','Suivre un bilan musculaire jusqu’au diagnostic nutritionnel',
 ...[
  ['Force diminuée','La préhension est basse chez cette patiente. Un SARC-F ou une plainte fonctionnelle a guidé le repérage. La force seule ne suffit pas pour utiliser la sarcopénie comme critère de dénutrition.',0],
  ['Masse mesurée','L’indice de masse musculaire appendiculaire est inférieur au seuil féminin de 5,5 kg/m². La sarcopénie est maintenant confirmée. Elle apporte un critère phénotypique, y compris si l’IMC est élevé.',1],
  ['Marche évaluée','La faible vitesse complète le diagnostic de sarcopénie sévère. Le diagnostic d’une dénutrition nécessite encore un critère étiologique et sa gravité se juge séparément.',2]
 ].map(([label,cap,j])=>vue(label,cap,()=>schema(285,
  [['Préhension','14 kg'],['Indice musculaire','5,2 kg/m²'],['Vitesse usuelle','0,7 m/s']].map(([a,b],i)=>{
    const y=12+68*i,c=i<=j?[bleu,vert,violet][i]:gris;
    return [rect(13,y,374,56,blanc,10,c),cercle(42,y+28,16,c),texte(42,y+34,i+1,blanc,16),texte(72,y+34,a,c,16,'start'),texte(367,y+34,i<=j?b:'À mesurer',c,16,'end')];
  }),rect(13,220,374,51,[bleu,vert,violet][j]),texte(200,252,'Sarcopénie '+['probable','confirmée','sévère'][j],blanc,18)),cap)));

planche('nutrition-gravite','Une fois la dénutrition établie, tester les bornes',
 ...[
   ['IMC','Chez ce patient de 76 ans, le diagnostic est déjà établi par une autre donnée phénotypique et une étiologie. Faire varier l’IMC. La borne de 20 est stricte. Un autre critère de gravité peut toujours intervenir.',18,24,20,.5,n=>n<20,'IMC',n=>n.toLocaleString('fr-FR')+' kg/m²'],
   ['Albumine','Comparer 30 et 31 g/L pour une mesure par méthode adaptée. L’albuminémie est ici un critère de gravité. Elle ne pose jamais à elle seule le diagnostic nutritionnel.',25,36,30,1,n=>n<=30,'Albuminémie',n=>n+' g/L'],
   ['Perte à six mois','Un amaigrissement de 15 % en six mois atteint le seuil de sévérité. Pour un mois, la borne est de 10 %. Toujours citer la période.',8,20,15,1,n=>n>=15,'Perte de poids en six mois',n=>n+' %']
 ].map(([label,cap,min,max,seuil,step,grave,name,display],j)=>reglage(vue(label,cap,n=>{
   const dx=v=>35+(v-min)*330/(max-min),x=dx(n),lim=dx(seuil),c=grave(n)?corail:bleu;
   return schema(222,texte(16,26,'Dénutrition déjà diagnostiquée',encre,17,'start'),
    rect(35,81,330,18,pale,6),rect(j===2?lim:35,81,j===2?365-lim:lim-35,18,'#f1b6a8',6),
    trait(`M${lim} 69V112`,corail,2,'none','4 5'),cercle(x,90,8,c,blanc,2),
    texte(Math.min(338,Math.max(62,x)),61,display(n),c,17),texte(lim,134,['IMC < 20','Albumine ≤ 30 g/L','Perte ≥ 15 %'][j],corail,16),
    rect(12,158,376,54,c),texte(200,191,grave(n)?'Critère de sévérité présent':'Ce critère de sévérité est absent',blanc,17));
 },cap),name,min,max,seuil,n=>display(n)+' · '+(grave(n)?'Seuil de gravité atteint':'Seuil de gravité non atteint'),step)));
planche('nutrition-repas','Regarder le plateau avant et après le repas',
 ...[
   ['Servi','Exemple de portions. Une petite portion de féculents, des légumes, un poisson, un laitage et un verre sont accessibles. Vérifier la capacité à couper, déboucher, saisir et porter les aliments à la bouche.',0],
   ['Après le repas','Le poisson est resté sur l’assiette et le pot est fermé. Le verre est presque plein. Vérifier les obstacles avant de conclure à une anorexie ou de retirer les aliments refusés.',1]
 ].map(([t,cap,k])=>vue(t,cap,()=>schema(284,
  rect(13,16,374,245,'#e1d5bc',17,'#bba37d',3),rect(22,25,356,227,'#ece3cd',12),
  cercle(142,141,100,blanc,gris,2),cercle(142,141,88,'#f9f8f2','#ccd5d7',2),
  Array.from({length:k?4:14},(_,i)=>ovale(109+Math.sin(i*2.15)*Math.sqrt(i)*8,103+Math.cos(i*2.15)*Math.sqrt(i)*8,13,10,'#f7cf8e','#ce924c',1)),
  Array.from({length:k?3:12},(_,i)=>cercle(173+Math.cos(i*2)*Math.sqrt(i)*8,106+Math.sin(i*2)*Math.sqrt(i)*9,10,'#8bbb73','#457750',1.2)),
  trait('M81 164Q91 137 153 146L205 185Q168 219 93 192Z','#ac6853',2,'#f1ae88'),
  [0,1,2,3].map(i=>trait(`M${105+19*i} ${149+4*i}l19 43`,'#fff2e1',3)),
  cercle(302,82,39,'#edf5ff',bleu,2),cercle(302,82,k?29:34,'#aad8ee',bleu,1.3),
  rect(265,154,74,68,'#f2faf9',9,vert),rect(259,151,86,9,vert,3),texte(302,190,'Laitage',vert,15),
  texte(301,242,k?'Pot fermé':'À ouvrir',encre,15)),
  k?'Après le repas, le poisson et le laitage sont restés sur le plateau.':'Un repas avec poisson, légumes, féculents, boisson et laitage.')));
planche('nutrition-cibles','Illustrer un objectif à terme à partir du poids de référence',
 reglage(vue('Énergie et protéines','Exemple arithmétique utilisant les repères français de prise en charge d’une dénutrition. Le poids fictif est supposé pertinent. Ne pas appliquer ces fourchettes à une reprise après privation ou à un patient sans évaluation individuelle.',n=>schema(264,
  rect(12,10,376,46,encre),texte(200,39,'Poids retenu pour l’exemple · '+n+' kg',blanc,17),
  [[bleu,pale,'30 à 40 kcal par kg',n*30+' à '+n*40+' kcal par jour'],[vert,clair,'1,2 à 1,5 g par kg',(n*1.2).toLocaleString('fr-FR')+' à '+(n*1.5).toLocaleString('fr-FR')+' g de protéines par jour']].map(([c,f,a,b],i)=>{
    const y=70+i*96;
    return [rect(12,y,376,80,f,12),texte(200,y+29,a,c,16),texte(200,y+57,b,encre,18)];
  })),
 'Appliquer les coefficients de 30 à 40 pour les kilocalories et de 1,2 à 1,5 pour les grammes de protéines par jour.'),
 'Poids de référence fictif',40,85,60,n=>n+' kg · '+n*30+' à '+n*40+' kcal et '+(n*1.2).toLocaleString('fr-FR')+' à '+(n*1.5).toLocaleString('fr-FR')+' g de protéines par jour',5));
planche('nutrition-choix','Comparer deux situations de dénutrition sévère',
 ...[
  ['Deux tiers des prises','Exemple stable avec déglutition sûre et sans risque particulier de renutrition. Les apports spontanés restent supérieurs à la moitié. Le suivi porte sur les quantités réellement prises.',false],
  ['Un tiers des prises','Lorsque la forme est sévère et que l’apport spontané est très faible, discuter immédiatement la voie entérale avec le patient et l’équipe, en fonction du tube digestif et des objectifs. Évaluer le risque de renutrition avant tout apport.',true]
 ].map(([t,cap,k])=>vue(t,cap,()=>schema(314,
   texte(200,28,'Fraction des apports habituels',encre,17),
   [0,1,2].map(i=>rect(23+i*120,49,111,42,i<(k?1:2)?vert:'#d7e6ed',6)),
   texte(200,121,k?'Environ un tiers':'Environ deux tiers',vert,17),
   fleche(199,133,199,153,bleu),rect(13,161,374,75,pale),
   texte(200,190,k?'Discuter immédiatement':'Enrichir les repas et ajouter',bleu,17),texte(200,214,k?'la nutrition entérale':'des compléments oraux',bleu,17),
   fleche(199,239,199,259,bleu),texte(200,286,'Contrôler au plus tard dans la semaine',encre,16)),cap)),
 reglage(vue('Complément oral','Deux unités sont proposées. La première est terminée. Faites varier la part réellement bue de la seconde. Chaque unité apporte ici 200 kcal et 15 g de protéines. Vérifier aussi les prises aux repas.',n=>schema(267,
  [100,n].map((v,i)=>{
    const x=98+i*202,y=141-v;
    return [rect(x-34,34,68,113,blanc,10,bleu),rect(x-24,17,48,18,bleu,5),
      rect(x-28,y,56,v,vert,6),texte(x,177,v+' % pris',encre,16)];
  }),rect(12,195,376,57,clair),texte(200,230,(200+2*n)+' kcal et '+(15+.15*n).toLocaleString('fr-FR')+' g de protéines',vert,18)),
  'La première unité est terminée. Une demi-unité supplémentaire donne un apport total de 300 kcal et 22,5 g de protéines.'),
  'Part consommée de la deuxième unité',0,100,50,n=>n+' % · '+(200+2*n)+' kcal et '+(15+.15*n).toLocaleString('fr-FR')+' g de protéines au total',25));
planche('nutrition-renutrition','Pourquoi les électrolytes chutent à la reprise',
 ...[
  ['Pendant le jeûne','Les réserves intracellulaires diminuent alors que la concentration sanguine peut paraître conservée. Le dessin représente le principe et ne quantifie aucune concentration.',0],
  ['Reprise glucidique','Sous l’effet de l’insuline, le glucose et plusieurs électrolytes entrent dans la cellule. Le phosphate est aussi utilisé pour les réactions énergétiques. Les concentrations sanguines peuvent alors chuter rapidement.',1]
 ].map(([t,cap,k])=>vue(t,cap,()=>schema(270,
   rect(10,36,111,207,'#ffe3dc',29),rect(218,36,171,207,clair,58,vert,2),
   texte(66,24,'Plasma',corail,17),texte(302,24,'Cellule',vert,17),
   ['K','P','Mg'].map((l,i)=>{
    const y=83+56*i,c=[bleu,or,violet][i];
    return [cercle(39,y,18,c),texte(39,y+6,l,blanc,15),cercle(k?323:90,y,18,c),texte(k?323:90,y+6,l,blanc,15),
     cercle(263,y,18,c),texte(263,y+6,l,blanc,15),k?fleche(99,y,234,y,c,3):''];
   })),cap)));
planche('nutrition-suivi','Un contrôle nutritionnel utile',
 vue('À chaque point','En présence d’un événement aigu ou d’une baisse des prises, rapprocher les contrôles. Les décisions déjà prises et leur efficacité doivent être accessibles à l’équipe suivante.',()=>pile([
  ['Mesurer','Poids, hydratation, IMC, force.',bleu],
  ['Vérifier','Appétit, prises, boissons, tolérance.',vert],
  ['Comparer','Objectifs et trajectoire antérieure.',violet],
  ['Décider','Mesures, date et personne référente.',or]
 ])),
 vue('Objectif fonctionnel','Les repères de temps sont fictifs. L’autonomie peut progresser avant que la courbe de poids ne rejoigne son niveau antérieur.',()=>schema(262,
  texte(17,26,'Distance avec la même aide',encre,16,'start'),
  [['Début',8],['Semaine 1',12],['Semaine 2',19],['Semaine 3',30]].map(([label,n],i)=>{
    const y=49+i*51;
    return [texte(16,y+22,label,encre,16,'start'),rect(121,y,6.6*n,33,vert,5),texte(131+6.6*n,y+22,n+' m',vert,16,'start')];
  })),
  'Dans cet exemple, la distance passe de 8 à 30 mètres avec la même aide technique.'));


function schemaVessie(ouverte,remplie){
 const seuil=ouverte?12:4;
 const u=ouverte?13:7;
 const contour=remplie?'M158 50C60 40 38 134 76 189C92 211 135 214 146 245':'M158 95C90 75 78 149 108 191Q145 223 146 245';
 const droit=remplie?'L170 245C185 210 222 215 240 189C274 137 261 39 158 50':'L170 245Q171 222 203 192C236 153 240 74 158 95';
 const d=contour+`V324H170V245`+droit;
 return [
  trait('M32 22Q40 99 55 146L116 186M282 22Q264 109 249 148L199 186','#bc8166',14),
  trait('M32 22Q40 99 55 146L116 186M282 22Q264 109 249 148L199 186','#fff3d4',7),
  trait(d,'#a34e42',14,remplie?'#f7d58a':'#ffe8bf'),trait(d,'#f1a08a',8),
  rect(158-u,243,u*2,83,ouverte?'#f9d078':'#f9e3be',1),
  [0,1].map(i=>ovale(158+(i?1:-1)*(12+seuil),276,14,17,ouverte?'#b98bc0':violet,'#654582',2)),
  ouverte?[fleche(158,183,158,246,or,3),fleche(158,289,158,337,or,3)]:trait('M148 245L168 245',encre,4),
  texte(16,354,ouverte?'Vidange · voie de sortie ouverte':'Remplissage · voie de sortie fermée',encre,17,'start')
 ];
}
planche('vessie-innervation','Commande nerveuse et alternance stockage–miction',
 vue('Stockage','Schéma de face. L’activité sympathique hypogastrique favorise le relâchement du détrusor et la fermeture du col. La commande somatique pudendale maintient la contraction du sphincter strié.',()=>schema(374,
   schemaVessie(false,true),repere(39,70,102,25,'Uretère',or),repere(251,100,273,85,'Détrusor',bleu),repere(166,240,263,211,'Col fermé',bleu),repere(179,276,257,280,'Sphincter',violet),
   texte(262,303,'contracté',violet,16,'start')),
 'Vessie qui se laisse remplir, col fermé et sphincter strié contracté.'),
 vue('Vidange','La commande parasympathique par les nerfs pelviens contracte le détrusor. La diminution des commandes sympathique et pudendale permet le relâchement de la voie de sortie.',()=>schema(374,
  schemaVessie(true,false),fleche(68,86,120,125,corail),fleche(248,89,199,125,corail),fleche(158,61,158,118,corail),
  repere(210,179,265,179,'Détrusor',corail),texte(270,201,'contracté',corail,16,'start'),repere(165,238,262,239,'Col ouvert',or),repere(188,276,252,282,'Sphincter',violet),
  texte(257,304,'relâché',violet,16,'start')),
  'La vessie se contracte et les sphincters se relâchent.'),
 vue('Voies nerveuses','La commande centrale coordonne les voies périphériques. Les nerfs pelviens et pudendaux partagent des racines sacrées mais contrôlent des muscles différents.',()=>schema(308,
   [['Hypogastrique','Sympathique','Col et détrusor','Stockage',bleu],['Pelviens','Parasympathique','Détrusor','Vidange',vert],['Pudendal','Somatique','Sphincter strié','Contrôle volontaire',violet]].map(([a,b,c,d,col],i)=>{
    const y=11+99*i;
    return [rect(12,y,376,83,blanc,10),texte(26,y+32,a,col,17,'start'),texte(26,y+56,b,gris,15,'start'),fleche(167,y+41,204,y+41,col),texte(221,y+32,c,col,16,'start'),texte(221,y+56,d,encre,15,'start')];
   })), 'Hypogastrique et stockage, nerfs pelviens et vidange, nerf pudendal et sphincter strié.'));
planche('vessie-effort','À quel moment survient la fuite ?',
 ...[
  ['Effort','Dans cet exemple, la fuite est synchrone de la toux, sans besoin urgent préalable. Une augmentation de la pression abdominale dépasse les possibilités de fermeture urétrale.',0],
  ['Urgenturie','Le besoin brutal précède ici la fuite. Le délai laissé pour rejoindre les toilettes est court. Un besoin impérieux peut aussi survenir sans fuite.',1],
  ['Accès difficile','Le besoin est reconnu et l’attente se prolonge. Un vêtement difficile, une aide tardive ou un trajet encombré peuvent suffire. Vérifier aussi les mécanismes urinaires associés.',2]
 ].map(([label,cap,j])=>vue(label,cap,()=>schema(212,
    texte(17,26,'Séquence rapportée',gris,16,'start'),fleche(23,105,374,105,encre,2.4),
    (j===0?[[190,63,'Toux',bleu],[190,158,'Fuite simultanée',corail]]:j===1?[[90,63,'Besoin brutal',bleu],[157,158,'Fuite',corail],[316,63,'Toilettes',vert]]:[[73,63,'Besoin',bleu],[157,158,'Aide attendue',or],[266,63,'Fuite',corail],[335,158,'Arrivée',vert]]).map(([x,y,a,c])=>[
      trait(`M${x} 105V${y<100?y+10:y-22}`,c,2),cercle(x,105,6,c,blanc,1.8),texte(x,y,a,c,16)
    ]),texte(376,199,'Temps',gris,15,'end')),cap)));
planche('vessie-calendrier','Un calendrier, trois profils de volumes',
 ...[
  ['Petits volumes','Le total est de 1 800 mL en douze mictions. La fréquence élevée ne correspond pas ici à une polyurie globale. Rechercher une irritation ou un défaut de vidange.',[120,130,100,190,130,150,170,210,120,140,170,170]],
  ['Gros volumes','Pour 70 kg, ce total dépasse 2 800 mL. Rechercher ce qui augmente la production d’urines. Vérifier les apports et les pertes non mesurées.',[430,380,360,400,410,440,390,390]],
  ['Pendant la nuit','Les deux réveils et la première miction du matin fournissent 760 mL sur 1 800. Le dernier passage avant le coucher est enregistré dans la journée. Les trois dernières barres correspondent à la production nocturne.',[240,310,280,210,240,220,300]]
 ].map(([label,cap,vol],j)=>vue(label,cap,()=>{
  const dx=306/vol.length;
  return schema(292,
    texte(16,28,'Volume de chaque miction en mL',gris,16,'start'),
    [0,200,400].map(v=>[trait(`M64 ${196-v*.3}H376`,'#b5cad5',1,'none','4 5'),texte(17,201-v*.3,v===0?'':v,gris,14,'start')]),
    vol.map((v,i)=>rect(67+i*dx,196-v*.3,dx-6,v*.3,j===2&&i>=4?violet:bleu,4)),
    texte(199,226,vol.length+' mictions · '+vol.reduce((a,b)=>a+b,0).toLocaleString('fr-FR')+' mL sur 24 h',encre,16),
    texte(199,263,j===2?'En violet · 42 % du volume total':j===1?'Polyurie pour un poids de 70 kg':'Moyenne · 150 mL par miction',j===2?violet:bleu,16));
  },cap)));
planche('vessie-medicaments','Trois effets distincts autour du lever nocturne',
 ...[
  ['Production','Les mictions deviennent plus abondantes après la prise. La mesure des volumes est décisive. Le besoin de traiter une congestion reste à prendre en compte.',[['Diurétique tardif','Débit urinaire augmenté.'],['Réveils plus fréquents','Diurèse et horaires à rapprocher.'],['Adaptation concertée','Revoir horaire et indication.']]],
  ['Vidange','Une nouvelle fuite sous anticholinergique peut traduire une difficulté de vidange. Augmenter la dose sans vérification risque alors d’aggraver le trouble.',[['Effets anticholinergiques','Contraction vésicale réduite.'],['Jet affaibli et petites fuites','Rechercher un résidu ou un globe.'],['Revue de prescription','Vérifier aussi transit et cognition.']]],
  ['Trajet','Un médicament peut gêner la continence sans agir directement sur le détrusor. Revoir la sédation et assurer la sécurité de nuit.',[['Hypnotique','Éveil retardé ou équilibre précaire.'],['Toilettes trop éloignées','Fuite ou quasi-chute sur le trajet.'],['Prévention','Aide, éclairage, revue du traitement.']]]
 ].map(([label,cap,r])=>vue(label,cap,()=>pile(r.map((row,i)=>[...row,[bleu,or,vert][i]])),cap)));

function reservoirVessie(x,y,ratio,couleur=bleu){
 const h=8+86*ratio;
 return [ovale(x,y,60,54,blanc,gris,3),
  trait(`M${x} ${y+53}v17`,gris,8),ovale(x,y+46-h/2,24+30*Math.sqrt(ratio),h/2,couleur),
  trait(`M${x-32} ${y-51}l-9 -18M${x+32} ${y-51}l9 -18`,gris,5)];
}
planche('vessie-residu','Distinguer volume vésical et résidu',
 ...[
  ['Aucune miction','La vessie contient ici 480 mL. La personne n’a pas encore uriné. Appeler ce volume « résidu » serait incorrect. En cas d’impossibilité d’uriner avec globe, une évaluation urgente est nécessaire.',null],
  ['Après miction','La personne a maintenant uriné 320 mL. Le contrôle immédiat retrouve 160 mL. Il s’agit du résidu post-mictionnel. Interpréter le résultat avec la qualité de la miction et les symptômes.',160]
 ].map(([label,cap,n])=>vue(label,cap,()=>schema(272,
   reservoirVessie(91,106,1),texte(91,208,'480 mL',bleu,18),
   n?[fleche(167,105,227,105,vert),reservoirVessie(305,106,n/480,or),texte(305,208,'160 mL',or,18),texte(200,24,'320 mL émis',vert,17)]:
   [rect(185,38,195,131,pale,14),texte(282,80,'Pas de miction',bleu,17),texte(282,105,'depuis le début',encre,16),texte(282,128,'du contrôle',encre,16)],
   texte(200,251,n?'Le résidu est mesuré juste après':'Il s’agit du volume présent',encre,16)),cap)));
planche('vessie-vidange','Calculer la part du volume qui a été évacuée',
 reglage(vue('Exemple','Le volume uriné reste fixé à 240 mL. Modifier le résidu mesuré juste après. L’efficacité est le quotient du volume émis par le volume total avant miction. Cet exemple ne fixe aucun seuil de sondage.',n=>{
   const t=n+240,a=352*240/t,b=352-a;
   return schema(229,texte(15,25,'Avant la miction · '+t+' mL',encre,17,'start'),
    rect(24,49,a,40,vert,6),n?rect(24+a,49,b,40,or,6):'',
    rect(20,110,18,18,vert,4),texte(46,125,'Émis 240 mL',vert,16,'start'),rect(198,110,18,18,or,4),texte(224,125,'Résidu '+n+' mL',or,16,'start'),
    rect(12,155,376,60,pale),texte(200,192,'240 ÷ '+t+' × 100 ≈ '+Math.round(24000/t)+' %',bleu,18));
  },'Volume avant miction estimé par la somme du volume émis et du résidu.'),
  'Résidu juste après la miction',0,360,120,n=>n+' mL · '+Math.round(24000/(240+n))+' % du volume évacué',20));
planche('vessie-urgence','Très peu d’urines, vessie pleine ou vide ?',
 vue('Deux situations','Devant des urines rares ou absentes, vérifier la vessie. Les deux situations peuvent relever d’une urgence. Un écoulement de quelques gouttes ne permet pas de trancher.',()=>schema(294,
   [0,1].map(i=>{
    const x=101+198*i,c=i?bleu:corail;
    return [reservoirVessie(x,89,i?0:1,c),texte(x,188,i?'Peu remplie':'Globe probable',c,16),rect(x-93,207,186,72,blanc),
     texte(x,235,i?'Évaluer perfusion,':'Organiser un',c,16),texte(x,258,i?'rein et obstacle haut':'drainage urgent',c,16)];
   })),
 'Une vessie très distendue évoque une rétention. Devant une vessie vide, évaluer d’autres causes de diminution des urines.'),
 vue('Voie de drainage','Un contexte de traumatisme, une lésion urétrale possible ou un matériel urologique particulier impose de sécuriser la voie avec une équipe expérimentée.',()=>pile([
  ['Globe avec rétention aiguë','Organiser le drainage sans délai.',corail],
  ['Vérifier la voie possible','Traumatisme, chirurgie, obstacle.',or],
  ['Sonde ou cathéter sus-pubien','Choix médical. Ne jamais forcer.',bleu],
  ['Surveiller après drainage','Urines, pression, rein et électrolytes.',vert]
 ])));
planche('vessie-polyurie','Distinguer la poche initiale de la production horaire',
 ...[
  ['Diminution rapide','Les 900 mL déjà présents au moment du sondage ne sont pas la production de la première heure. Continuer la surveillance selon le terrain et le retentissement rénal.',[120,90,80,70]],
  ['Diurèse excessive','Après le même volume initial, plus de 200 mL sont produits par heure pendant deux heures de suite. Ce signal justifie une surveillance médicale rapprochée du bilan hydrique et des électrolytes.',[245,280,185,160]]
 ].map(([label,cap,d])=>vue(label,cap,()=>schema(300,
  rect(13,10,374,52,encre),texte(200,42,'Volume initial distinct · 900 mL',blanc,17),texte(15,91,'Volumes horaires après vidange en mL',gris,16,'start'),
  trait('M55 240H383',gris,2),trait('M55 160H383',corail,2,'none','4 5'),texte(45,165,'200',corail,15,'end'),
  d.map((v,i)=>{
    const x=100+77*i,c=v>200?corail:bleu,y=240-v*.4;
    return [rect(x-23,y,46,v*.4,c,5),texte(x,y+(v>150&&v<=200?23:-9),v,v>150&&v<=200?blanc:c,16),texte(x,268,'H'+(i+1),encre,15)];
  })), 'Volume initial de 900 mL. Puis '+d.join(', ')+' mL par heure.')));
planche('vessie-choix','Orienter l’intervention selon la gêne dominante',
 ...[
  ['Effort','Chez la femme avec fuite d’effort, la première mesure est une rééducation supervisée après confirmation de la capacité à contracter le plancher pelvien.',[['Fuite à la toux','Rechercher un trouble de soutien.'],['Rééducation du périnée','Au moins trois mois, avec suivi.'],['Vérifier l’effet','Rire, toux et activité choisie.']]],
  ['Urgenturie','Chez la femme avec urgence mictionnelle, l’entraînement vésical est proposé en premier. Contrôler la vidange et le retentissement avant un traitement médicamenteux.',[['Besoin impérieux','Rechercher obstacle ou irritation.'],['Entraînement vésical','Au moins six semaines, si adapté.'],['Réévaluer les symptômes','Délai, fuites et tolérance.']]],
  ['Accès','Le traitement peut associer aide humaine et adaptation du trajet. L’objectif peut être de regagner de l’autonomie plutôt que de compter uniquement les protections.',[['Besoin bien perçu','Observer le trajet réel.'],['Solution individualisée','Vêtements, éclairage, aide à temps.'],['Contrôle','Délai, sécurité et satisfaction.']]]
 ].map(([label,cap,d])=>vue(label,cap,()=>pile(d.map((r,i)=>[...r,[bleu,vert,violet][i]])),cap)));
planche('vessie-sonde','Protéger l’écoulement et le circuit clos',
 vue('Installation','Schéma de principe. La poche reste en dessous de la vessie sans toucher le sol. La tubulure est libre, sans traction ni coude. Vérifier chaque jour si la sonde est encore indiquée.',()=>schema(327,
  rect(23,78,342,36,'#c7dded',10,bleu),rect(35,52,83,27,blanc,9,gris),trait('M31 118V293M342 118V295M13 300H387',gris,6),
  ovale(180,70,23,17,os,or,2),trait('M185 68C243 77 218 124 257 141V164',vert,5),fleche(257,141,257,163,vert,2),
  rect(210,165,94,97,blanc,16,bleu),rect(218,215,78,39,'#fde1a1',9),trait('M257 263V274H266',bleu,4),
  repere(179,61,237,29,'Vessie',corail),repere(238,117,127,150,'Tube libre',vert,'start'),
  repere(212,213,181,229,'Poche déclive',bleu,'start'),texte(100,284,'Sans toucher le sol',gris,15)),
  'La poche est suspendue plus bas que la vessie et le tube descend librement.'),
 vue('Réévaluation','La sonde ne doit pas être prolongée pour la seule commodité des soins. Organiser le contrôle de la reprise mictionnelle lorsqu’elle peut être retirée.',()=>pile([
  ['Vérifier l’indication','Quelle raison persiste aujourd’hui ?',bleu],
  ['Vérifier la tolérance','Écoulement, douleur, fièvre, traction.',corail],
  ['Prévoir une alternative','Retrait ou drainage intermittent.',vert],
  ['Après retrait','Mictions et résidu selon indication.',violet]
 ])));



// Modèle volontairement élémentaire. Le temps est exprimé en heures.
// Une arrivée instantanée toutes les douze heures, sans métabolite actif.
const arrondiRx=(n,k=1)=>n.toLocaleString('fr-FR',{maximumFractionDigits:k});
const cumulRx=n=>Array.from({length:6},(_,j)=>2**(-12*j/n)).reduce((a,b)=>a+b,0);
planche('medicament-exposition','Accumulation au fil des prises',
 reglage(vue('Six prises','Une dose fictive arrive immédiatement, toutes les douze heures. La courbe représente la quantité dans le corps après une prise puis avant la suivante. Allonger la demi-vie laisse davantage de médicament à la prise suivante. Le modèle ne prédit pas une concentration réelle.',n=>{
   let q=0;
   const py=q=>+(226-q*44).toFixed(2);
   return schema(327,texte(15,24,'Quantité dans le corps · unités',gris,16,'start'),
    [0,1,2,3,4].map(t=>[trait('M38 '+py(t)+'H382','#d1dfe9',1),texte(25,py(t)+5,t,gris,14)]),
    Array.from({length:6},(_,j)=>{
     const x=42+56*j;
     const init=q; q+=1;const peak=q;
     const d='M'+x+' '+py(init)+'V'+py(q)+Array.from({length:12},(_,i)=>'L'+(x+(i+1)*56/12)+' '+py(peak*2**(-(i+1)/n))).join('');
     q=peak*2**(-12/n);
     return [trait(d,bleu,3),cercle(x,py(peak),4,corail),texte(x,247,'P'+(j+1),encre,15)];
    }),rect(13,266,374,52,pale),texte(200,287,'Juste après la sixième prise',bleu,16),texte(200,309,arrondiRx(cumulRx(n),2)+' unité'+(cumulRx(n)>1?'s':''),bleu,19));
 },'Chaque prise fait monter la courbe. Plus la demi-vie est longue, moins la courbe redescend entre les prises.'),'Demi-vie d’élimination',4,36,12,n=>n+' h · après P6, '+arrondiRx(cumulRx(n),2)+' unités',2),
 reglage(vue('Une prise isolée','Au bout de chaque demi-vie, la moitié de la quantité précédente reste dans le corps. Déplacer le curseur pour observer la décroissance après une seule prise.',n=>schema(255,
  texte(16,25,'Part d’une seule dose encore présente',encre,16,'start'),
  [0,1,2,3,4,5].map(i=>{
    const x=17+i*61.5,q=2**-i;
    return [rect(x,72,49,118,'#edf4f7',5),rect(x,190-118*q,49,118*q,i===n?vert:'#99bed6',2),
     texte(x+24,57,arrondiRx(q*100,i>=3?1:0)+' %',i===n?vert:gris,14),texte(x+24,213,i,i===n?vert:gris,17),i===n?trait('M'+x+' 219h49',vert,3):''];
  }),texte(200,244,'Nombre de demi-vies',encre,16)
 ),'La quantité passe de 100 % à 50 %, puis 25 % après deux demi-vies.'),'Nombre de demi-vies écoulées',0,5,4,n=>n+' · reste '+arrondiRx(100*2**-n,2)+' %')
);
planche('traitement-ecarts','Une suspension à dater avant le transfert',
 vue('Sources','Situation fictive. Les trois sources ne documentent pas la même date. Aucune ne suffit à décider seule de la reprise.',()=>schema(303,
  [[1,'Ordonnance','Anticoagulant au long cours',bleu],[2,'Plan infirmier','Suspension avant le geste',or],[3,'Sortie proposée','Aucune ligne, aucun motif',corail]].map(([i,t,l,c],j)=>{
   const y=10+j*81;
   return [rect(16,y,367,67,blanc,10,c),rect(37,y+12,32,42,'#edf2f4',2,c),trait('M44 '+(y+22)+'h19m-19 9h15m-15 9h18',c,2),texte(85,y+26,t,c,18,'start'),texte(85,y+49,l,encre,16,'start',540)];
  }),texte(200,281,'Omission ou décision intentionnelle ?',corail,17))),
 vue('Résolution','Après vérification de la dernière prise et du geste, faire préciser si la suspension continue, quand réévaluer et qui tranche. Un simple libellé « à revoir » ne suffit pas.',()=>pile([
  ['Reconstituer','Prise réelle, dernier horaire, geste',bleu],['Faire arbitrer','Risque de saignement ou thrombose',or],['Tracer la décision','Motif, date, responsable et contrôle',vert],['Vérifier sa compréhension','Faire reformuler la prochaine prise',vert]
 ]))
);

function glomeruleRx(risque){
 return schema(343,
  rect(12,8,376,54,risque?'#ffe9db':pale),texte(200,31,risque?'Diurétique et pertes digestives':'Arrivée de sang suffisante',risque?corail:bleu),
  texte(200,51,risque?'Baisse du volume circulant efficace':'Pression de filtration préservée',encre,15),
  trait('M172 146Q120 97 146 86C181 69 271 99 278 155S268 217 239 223H224V262H188V223Q94 192 172 146Z',or,3,'#fcedcf'),
  trait('M194 224V256H218V224','#fae6bd',18),fleche(206,184,206,254,vert,3),
  trait('M20 128H96Q118 128 137 138L177 144',corail,risque?8:18),
  trait('M224 145Q263 133 293 128H378',corail,risque?19:12),
  trait('M164 144C122 165 186 220 181 163S220 88 220 135S250 197 187 179S173 87 197 123S267 188 249 141Q241 120 222 145','#bd5143',9),
  fleche(36,105,90,105,corail),fleche(307,104,361,104,corail),
  texte(64,91,'Afférente',corail,16),texte(334,91,'Efférente',corail,16),
  texte(63,172,risque?'AINS':'Entrée',encre,17),texte(333,172,risque?'IEC / sartan':'Sortie',encre,16),
  risque?[texte(62,197,'Moins de',corail,15),texte(62,216,'dilatation',corail,15),texte(337,197,'Moins de',corail,15),texte(337,216,'constriction',corail,15)]:[],
  texte(206,282,'Filtrat',vert,16),rect(11,298,378,38,risque?corail:vert),texte(200,323,risque?'Pression de filtration réduite':'Le glomérule filtre le plasma',blanc,16));
}
planche('interactions-rein','Pourquoi le rein devient vulnérable pendant une déshydratation',
 vue('Glomérule','Le sang entre par l’artériole afférente et ressort par l’efférente. Le filtrat passe dans le tubule. Cette vue simplifie les mécanismes de régulation du tonus artériolaire.',()=>glomeruleRx(false),'Deux artérioles encadrent une pelote de capillaires dans la capsule glomérulaire.'),
 vue('Trois effets conjugués','Une perte de volume sous diurétique réduit la perfusion. Un anti-inflammatoire non stéroïdien freine la vasodilatation afférente dépendante des prostaglandines. L’IEC ou le sartan réduit le tonus efférent lié à l’angiotensine II. La pression de filtration peut chuter.',()=>glomeruleRx(true),'La réduction de l’arrivée et la baisse de résistance à la sortie diminuent la pression dans les capillaires.'),
 vue('Dès les premiers signes','Rechercher un achat récent contre la douleur. Le contexte, les comorbidités et l’état clinique guident la réévaluation, sans arrêt systématique de toutes les lignes.',()=>pile([
  ['Repérer les pertes','Fièvre, diarrhée, apports et poids',or],['Évaluer la tolérance','Pression, vigilance, diurèse, œdèmes',corail],['Revoir les expositions','Automédication et dernière prise',bleu],['Réexaminer et surveiller','Créatinine, potassium et suivi',vert]
 ]))
);
planche('rein-unites','Désindexer un débit ou estimer une clairance',
 reglage(vue('Débit absolu','Débit indexé fixé à 45 mL/min/1,73 m². La désindexation multiplie par la surface corporelle et divise par 1,73. Elle change les unités du débit et ne le transforme pas en clairance de Cockcroft.',n=>schema(249,
  texte(200,26,'Débit indexé de départ',encre),texte(200,55,'45 mL/min/1,73 m²',bleu,21),
  rect(30,75,340,19,pale,6),rect(30,75,45/65*340,19,bleu,6),
  texte(200,130,'× '+arrondiRx(n/100,2)+' m² ÷ 1,73 m²',gris,18),fleche(200,139,200,159,vert),
  rect(30,168,340,19,clair,6),rect(30,168,45/65*340*n/173,19,vert,6),
  texte(200,220,arrondiRx(45*n/173)+' mL/min',vert,22),texte(200,242,'Débit absolu estimé',encre,15)
 ),'La ligne supérieure reste fixe. Le résultat varie avec la surface corporelle.'),'Surface corporelle de l’exemple',120,225,140,n=>arrondiRx(n/100,2)+' m² · débit '+arrondiRx(45*n/173)+' mL/min'),
 vue('Autre méthode','Femme de 86 ans, 50 kg, créatinine stable à 88 µmol/L. Illustration de la formule historique si elle est demandée. Utiliser le référentiel du produit et examiner la pertinence des données.',()=>schema(228,
  rect(12,12,376,69,pale),texte(200,40,'(140 − 86) × 50 × 1,04',bleu,19),trait('M65 49H335',bleu,2),texte(200,72,'88',bleu,19),fleche(200,90,200,118),
  texte(200,150,'31,9 mL/min',vert,23),texte(200,176,'Clairance estimée de créatinine',encre,16),texte(200,212,'Méthode de Cockcroft et Gault',gris,16)))
);
planche('iatrogenie-temps','Une cascade peut commencer par un effet indésirable',
 vue('Chronologie','Exemple plausible. Un inhibiteur calcique dihydropyridinique peut provoquer des œdèmes des chevilles par modification des pressions capillaires. Il faut d’abord rechercher une autre origine, en particulier une insuffisance cardiaque.',()=>pile([
  ['Introduction ou augmentation','Inhibiteur calcique',bleu],['Nouveau symptôme','Œdèmes bilatéraux des chevilles',or],['Ajout sans enquête','Diurétique pour les œdèmes',corail],['Perte de volume possible','Hypotension au lever et chute',corail]
 ])),
 vue('Revenir à la cause','Le retour à la chronologie permet d’éviter une escalade injustifiée. Réévaluer l’indication et la dose avec le prescripteur, puis contrôler pression et symptômes.',()=>pile([
  ['Rechercher la gravité','Dyspnée, douleur, asymétrie',corail],['Dater chaque changement','Traitement, dose et symptômes',bleu],['Examiner la volémie','Poids, congestion, pression debout',bleu],['Agir et réévaluer','Réviser la cause, mesurer l’effet',vert]
 ]))
);

planche('dose-volume','Une dose en milligrammes, deux volumes différents',
 reglage(vue('Solution buvable','Même dose fictive de 20 mg. Plus le produit est concentré, plus le volume diminue. Le dispositif gradué représente ici un volume oral. Il ne convient pas à tous les flacons.',n=>{
  const vol=20/n,x=62+vol*27;
  return schema(260,texte(16,25,'Dose fictive · 20 mg',bleu,18,'start'),texte(16,51,'Concentration · '+n+' mg/mL',encre,17,'start'),
   trait('M9 112H40V101H62V141H40V130H9Z',gris,2,pale),rect(61,88,281,66,blanc,5,gris),
   rect(62,90,vol*27,62,'#95dfd1',0),rect(x,87,9,67,bleu,2),rect(x+9,112,373-x-9,19,pale,2,gris),rect(372,95,11,54,pale,3,gris),
   Array.from({length:11},(_,i)=>[trait('M'+(62+i*27)+' 89v'+(i%2?10:17),encre,2),i%2?'':texte(62+i*27,80,i,encre,15)]),
   fleche(x,183,x,155,vert),texte(200,218,'20 mg ÷ '+n+' mg/mL',encre,17),texte(200,249,arrondiRx(vol,2)+' mL',vert,22)
  );
 },'Un liquide remplit une seringue orale graduée de zéro à dix millilitres.'),'Concentration fictive',2,10,4,n=>n+' mg/mL · volume '+arrondiRx(20/n,2)+' mL',2),
 vue('Débit de perfusion','Exemple de calcul sur une solution fictive. Pour convertir une prescription en mg par heure, il faut la concentration finale après dilution et la même unité de temps. Vérifier la vitesse réellement délivrée.',()=>pile([
  ['Quantité et volume final','40 mg dans un total de 80 mL',bleu],['Concentration finale','40 ÷ 80 = 0,5 mg/mL',bleu],['Débit prescrit','2 mg par heure',or],['Débit volumique','2 ÷ 0,5 = 4 mL par heure',vert]
 ]))
);
planche('psychotropes-signes','Trois présentations à reconnaître en urgence',
 ...[
  ['Sérotonine','Une association sérotoninergique, par exemple un ISRS avec du tramadol, peut précipiter une toxicité. Rechercher un clonus et des réflexes vifs.', 'Médicament sérotoninergique','Nouvelle association ou hausse','Agitation et sueurs','Diarrhée, hyperthermie possible','Clonus et hyperréflexie','Évoquer une toxicité sérotoninergique'],
  ['Antipsychotique','Face à une hyperthermie et une rigidité, une infection ou une autre cause aiguë reste possible. L’évaluation doit être urgente.','Antipsychotique','Introduction ou exposition récente','Fièvre et rigidité diffuse','Trouble de conscience possible','Pression et pouls instables','Suspecter un syndrome malin'],
  ['Lithium','Ne pas attribuer une ataxie nouvelle à l’âge. Une insuffisance rénale ou des pertes digestives peuvent majorer la concentration de lithium.', 'Prise de lithium','Déshydratation ou interaction','Tremblement et ataxie','Vomissements ou confusion','Intoxication possible','Lithiémie, rein, électrolytes, ECG']
 ].map(([l,c,t1,s1,t2,s2,t3,s3])=>vue(l,c,()=>pile([[t1,s1,bleu],[t2,s2,or],[t3,s3,corail],['Alerter immédiatement','Évaluation et soins urgents',corail]])))
);
planche('benzodiazepines-arret','Construire un sevrage qui reste tolérable',
 vue('Avant de diminuer','Distinguer une prise pour anxiété ou insomnie d’une indication neurologique. Convenir du but avec la personne. Plusieurs mois peuvent être nécessaires après une consommation prolongée.',()=>pile([
   ['Reconstituer l’exposition','Produits, durée et doses réelles',bleu],['Chercher les difficultés','Sevrages antérieurs, dépendances',or],['Décider du cadre','Suivi ambulatoire ou spécialisé',violet],['Prévoir les contacts','Un calendrier partagé et ajustable',vert]
 ])),
 vue('Paliers','Trajectoire fictive sans dose ni durée imposée. L’accompagnement se poursuit pendant une pause dans la réduction. Le rythme peut être ralenti en fonction des symptômes.',()=>schema(263,
  graphe('Dose quotidienne','Temps',260),
  rect(148,39,96,177,'#fcf1d8',5),trait('M39 59H97V102H150V131H243V169H300V194H343V217H374',bleu,4),
  texte(197,75,'Palier',or,16),texte(197,95,'prolongé',or,16),fleche(196,101,196,123,or,2),repere(342,216,325,137,'Arrêt',vert,'start',16)
 ),'La courbe descend par paliers, plus espacés en cas de difficulté.'),
 vue('Si des signes apparaissent','En cas de signe grave, appeler les secours. Un rebond ou un inconfort modéré se discute avec le prescripteur pour réajuster la réduction.',()=>schema(293,
  [[bleu,'Insomnie initiale majorée','Rebond transitoire possible'],[or,'Sueurs ou tremblements','Sevrage possible, réévaluer le palier'],[corail,'Confusion ou convulsions','Urgence, solliciter des secours']].map(([c,t,l],i)=>[
   rect(12,9+i*94,376,83,blanc,11,c),rect(19,17+i*94,6,66,c,3),texte(40,42+i*94,t,c,18,'start'),texte(40,69+i*94,l,encre,16,'start',560)
  ])))
);
planche('apixaban-indication','Lire les critères dans la bonne indication',
 ...[
  ['Un seul critère',84,67,94,'L’âge de 84 ans est le seul critère de cette règle. Il ne justifie pas à lui seul une réduction dans cette situation fictive.'],
  ['Deux critères',84,60,94,'À 60 kg exactement, la borne de poids est incluse. L’âge et le poids satisfont deux critères, même si la créatininémie est en dessous de 133 µmol/L.'],
  ['Autre paire',76,59,135,'Le poids et la créatininémie peuvent satisfaire la règle même avant 80 ans. Vérifier parallèlement la clairance, l’indication et les autres restrictions du RCP.']
 ].map(([label,a,p,c,cap])=>vue(label,'Prévention embolique en fibrillation atriale non valvulaire. '+cap,()=>{
  const vals=[['Âge ≥ 80 ans',a+' ans',a>=80],['Poids ≤ 60 kg',p+' kg',p<=60],['Créatinine ≥ 133 µmol/L',c+' µmol/L',c>=133]],total=vals.filter(v=>v[2]).length;
  return schema(292,texte(200,23,'Exemple · apixaban en FANV',bleu,17),vals.map(([l,t,oui],j)=>{
   const y=41+j*55;
   return [rect(12,y,376,47,oui?clair:'#f0f3f5'),texte(23,y+29,l,encre,15.5,'start'),texte(315,y+29,t,oui?vert:gris,15,'end'),texte(379,y+29,oui?'Oui':'Non',oui?vert:gris,15,'end')];
  }),texte(200,234,total+' critère'+(total>1?'s':'')+' sur 3',vert,20),texte(200,263,'Vérifier aussi la fonction rénale',corail,16),texte(200,284,'et le reste du RCP',corail,16));
 }))
);

planche('saignement-psoas','Hématome de l’ilio-psoas gauche sous warfarine',
 doc('Admission','psoas-entree','Scanner axial à l’admission. L’ilio-psoas gauche est augmenté de volume à droite de l’image, à côté du rachis.','Identifier la vertèbre puis comparer les deux côtés du bassin. La flèche de la publication montre l’hématome du côté gauche du patient. Dans ce cas publié, il comprimait le nerf fémoral.'),
 doc('Troisième jour','psoas-controle','À J3, l’asymétrie du muscle reste marquée. La flèche désigne la collection.','Les auteurs rapportent une taille sans changement significatif au troisième jour. Les coupes publiées ne sont pas strictement superposables. Une comparaison visuelle isolée ne mesure pas un volume.'),
 doc('Suivi','psoas-suivi','La flèche désigne la région de l’hématome, beaucoup moins volumineux au contrôle.','Deux mois après la sortie, le scanner de ce patient montre une régression nette. Ce délai appartient à ce cas publié. Le suivi clinique porte aussi sur la douleur et la fonction du quadriceps.'),
 vue('Nerf fémoral','Schéma de face de l’hémibassin gauche. Le nerf chemine entre le psoas et l’iliaque avant de gagner la cuisse. Son atteinte peut affaiblir l’extension du genou.',()=>schema(338,
  trait('M77 26Q182 58 253 21Q280 51 238 122L198 161Q151 224 87 198L47 154Z','#ad8664',3,os),
  trait('M163 155C119 179 143 219 169 213L190 209L204 311L229 311L222 178Q222 153 197 164Z','#ad8664',3,'#fbeccc'),
  trait('M75 26L114 34Q106 86 165 186L137 207Q68 130 75 26Z','#944937',3,'#dd8b7d'),
  trait('M123 67Q165 68 236 39Q215 133 153 180Q119 113 123 67Z','#9f5542',3,'#ecab91'),
  trait('M124 66Q123 103 154 162L174 216L177 311',or,8),trait('M124 66Q123 103 154 162L174 216L177 311','#ffd354',4),
  trait('M172 215Q158 239 138 267M174 223Q201 247 204 268',or,3),
  repere(88,73,56,36,'Psoas',corail,'start',15),repere(178,84,274,86,'Iliaque',corail),
  repere(161,187,243,162,'Nerf fémoral',or),repere(216,270,258,275,'Fémur',encre)
 ),'Le nerf fémoral descend entre les muscles puis se ramifie en avant de la cuisse.')
);
planche('saignement-cerveau','Hémorragie intracérébrale et œdème',
 doc('Scanner','hematome','Hématome très clair à gauche de l’image, bordé d’une zone plus sombre. Deux flèches sont présentes.','La flèche creuse indique le sang hyperdense dans le parenchyme et la flèche pleine l’œdème plus sombre en bordure. Ce document illustre la localisation, sans établir l’exposition à un anticoagulant.'),
 vue('Lecture guidée','Comparer les deux hémisphères, repérer le sang et rechercher une compression des structures voisines. Le schéma illustre le contraste relatif. Il ne sert pas à mesurer le volume du scanner.',()=>schema(281,
  ovale(153,144,122,127,blanc,encre,2.4),ovale(153,144,112,117,'#b7c8d4',gris,2),
  trait('M145 28Q147 103 169 152L151 261',gris,2),trait('M191 108Q178 149 199 180L217 179Q196 159 203 116Z',encre,2,'#59707d'),
  trait('M73 105C96 58 152 67 152 115S164 173 119 191S51 159 73 105Z',gris,2,'#748e9c'),
  trait('M87 116Q109 83 126 116T127 160C106 185 63 158 87 116Z',corail,2,blanc),
  repere(112,86,277,55,'Œdème',encre),repere(102,143,285,141,'Sang',corail),repere(209,171,273,213,'Ventricule',encre)
 ),'Une zone claire de sang siège dans le parenchyme et une zone d’œdème plus sombre l’entoure.')
);
planche('hemorragie-reversion','La réversion dépend de l’anticoagulant',
 ...[
  ['AVK','INR et gravité','INR > 1,5 ou > 1,2 en intracrânien','CCP et vitamine K','Adapter le CCP au RCP et à l’INR','Contrôler l’INR','Dans les 30 min, à 6–8 h et à 24 h'],
  ['Dabigatran','Dosage spécifique','Concentration en dabigatran','Antidote spécifique si indiqué','Idarucizumab par voie IV','Rechercher un rebond','Selon exposition et évolution'],
  ['Anti-Xa direct','Dosage adapté au produit','Concentration de l’AOD anti-Xa','CCP si indiqué','Référentiel français de 2024','Choc ou hémorragie intracrânienne','Réversion urgente sans délai']
 ].map(([label,t,l,t2,l2,t3,l3])=>vue(label,'Hémorragie grave en milieu hospitalier. Le contrôle de la cause et le soutien des fonctions vitales sont simultanés. '+(label==='AVK'?'Si l’INR tarde, ne pas retarder une réversion nécessaire.':'Pour ces AOD, considérer les seuils de 50 ng/mL ou de 30 ng/mL en intracrânien, et la conduite prévue si le dosage manque. Voir le tableau pour les conditions exactes.'),()=>pile([
  ['Stopper et alerter','Soutenir et contrôler la source',corail],[t,l,bleu],[t2,l2,or],[t3,l3,label==='Anti-Xa direct'?corail:vert]
 ])))
);

planche('vaccins-ages','Ce qui change à 65, 75 et 80 ans',
 ...[
  [65,'En France, pour une personne sans immunodépression et sans vaccination antérieure contre le zona ou le pneumocoque. Vérifier les antécédents et les campagnes en cours.',[['dTcaP','Rappel à âge fixe',bleu],['Zona et pneumocoque','Zona en deux doses, un VPC élargi',vert],['VRS dès 65 ans selon le risque','Maladie cardiaque ou respiratoire',or]]],
  [75,'À 75 ans, la vaccination contre le VRS entre dans les recommandations générales, même sans les facteurs de risque concernés à 65 ans. Vérifier les doses déjà reçues.',[['dTcaP','Nouveau rappel à âge fixe',bleu],['VRS','Une dose si non vacciné',vert],['Zona et pneumocoque','Vérifier et compléter si nécessaire',or]]],
  [80,'À 80 ans, une dose supplémentaire de vaccin Covid-19 peut être proposée au printemps. Les résidents d’EHPAD ou d’USLD peuvent également être concernés indépendamment de cet âge.',[['Covid-19 au printemps','Vérifier la dernière exposition',bleu],['Autres protections','Rechercher les doses manquantes',vert],['Prochain rappel dTcaP','À 85 ans si calendrier à jour',or]]]
 ].map(([age,caption,lignes])=>vue(age+' ans',caption,()=>pile([['Chaque automne','Campagnes grippe et Covid-19',violet],...lignes]))));
planche('vaccins-pneumocoque','Choisir la date selon les doses antérieures',
 ...[
  ['Aucune dose','Aucune vaccination documentée','Vérifier carnet et antécédents','Vacciner si éligible','Une dose de VPC20 ou VPC21','Ne pas les enchaîner','Pas de rappel systématique établi'],
  ['Une dose isolée','VPC13 seul ou VPP23 seul','Retrouver sa date exacte','Plus de 1 an','Depuis cette dose isolée','Compléter si indiqué','Une dose de VPC20 ou VPC21'],
  ['Séquence antérieure','VPC13 puis VPP23','Rechercher la date du VPP23','Au moins 5 ans','Depuis la dernière dose de VPP23','Compléter si indiqué','Une dose de VPC20 ou VPC21']
 ].map(([l,a,b,c,d,e,f])=>vue(l,'France, calendrier 2026. '+(l==='Aucune dose'?'Chez une personne non vaccinée à partir de 65 ans, une dose de vaccin conjugué élargi est recommandée.':'Exemple de rattrapage chez un adulte à risque élevé. Tenir compte de la dernière injection et de la nature des vaccins.'),()=>pile([[a,b,bleu],[c,d,or],[e,f,vert]])))
);
planche('anemie-transport','Même saturation, quantité d’oxygène transportée différente',
 reglage(vue('Hémoglobine','Exemple théorique à saturation artérielle constante de 98 %. Pour la fraction liée à l’hémoglobine, multiplier 1,34 par le taux d’hémoglobine en g/dL puis par 0,98. La fraction dissoute et le débit cardiaque ne sont pas représentés. Ce calcul ne décide pas d’une transfusion.',n=>schema(294,
  rect(13,10,374,40,pale),texte(200,36,'Saturation artérielle fixe · 98 %',bleu,17),
  [[14,vert,'Exemple de référence'],[n,corail,'Hémoglobine choisie']].map(([hb,c,t],i)=>{
    const y=76+i*96;
    return [texte(19,y,t,encre,16,'start'),texte(381,y,hb+' g/dL',c,17,'end'),
      rect(20,y+10,360,27,'#f1f3f5',6),rect(20,y+10,hb*20,27,c,6),
      Array.from({length:hb},(_,j)=>[ovale(30+20*j,y+23.5,8,6,'#ef9384','#fbd0c2',1),ovale(30+20*j,y+23.5,4,2,'#b74532')]),
      texte(20,y+61,arrondiRx(1.34*hb*.98)+' mL d’O₂ lié par dL de sang',c,16,'start')];
  }),texte(200,274,'À saturation égale, le contenu varie.',gris,16)
 ),'Deux lignes représentent une même saturation et des concentrations d’hémoglobine différentes.'),'Hémoglobine fictive',5,18,7,n=>n+' g/dL · '+arrondiRx(1.34*n*.98)+' mL d’O₂ lié par dL de sang')
);
function globuleABO(x,y,type){
 return groupe(x,y,ovale(0,0,34,25,'#ea8e80','#b4432d',2)+ovale(0,0,21,12,'#ba493b')+['A','B'].map((l,i)=>type.includes(l)?(i?[136,322]:[44,226]).map(a=>{
  const u=Math.cos(a*Math.PI/180)*35,v=Math.sin(a*Math.PI/180)*27;
  return i?rect(u-6,v-6,12,12,bleu,3):cercle(u,v,6,vert);
 }).join(''):'').join(''));
}
planche('compatibilite-abo','Quels globules rouges pour ce receveur ?',
 ...['O','A','B','AB'].map((g,j)=>{
  const oui=[['O'],['O','A'],['O','B'],['O','A','B','AB']][j];
  return vue('Receveur '+g,'Compatibilité ABO des CGR uniquement. '+['Le receveur O possède habituellement des anti-A et des anti-B.','Le receveur A possède habituellement des anti-B.','Le receveur B possède habituellement des anti-A.','Le receveur AB ne possède normalement ni anti-A ni anti-B ABO naturels.'][j]+' Les contrôles immuno-hématologiques restent indispensables. La compatibilité du plasma suit un autre raisonnement.',()=>schema(275,
    rect(13,7,374,48,pale),texte(200,37,'Receveur de groupe '+g,bleu,18),
    cercle(69,83,6,vert),texte(80,88,'Antigène A',encre,15,'start'),rect(218,77,12,12,bleu,3),texte(237,88,'Antigène B',encre,15,'start'),
    ['O','A','B','AB'].map((d,i)=>{
      const x=58+i*95,ok=oui.includes(d);
      return [texte(x,127,'CGR '+d,encre,16),globuleABO(x,170,d),rect(x-40,210,80,40,ok?vert:corail),texte(x,236,ok?'Oui':'Non',blanc,16)];
    })
  ),'Pour le groupe '+g+', groupes de CGR compatibles pour le seul système ABO : '+oui.join(', ')+'.');
 })
);

planche('transfusion-verifier','Contrôler au lit pour chaque poche',
 vue('Concordance','Exemple schématique. Confronter l’identité de la personne, la prescription, les examens, la fiche de délivrance et l’identification de la poche. La concordance des numéros est nécessaire sans suffire à la sécurité.',()=>schema(294,
  rect(25,27,135,174,'#eef5f7',8,encre),rect(61,14,65,21,bleu),texte(92,62,'Délivrance',encre,16),
  [0,1,2].map(i=>trait('M41 '+(80+16*i)+'h101','#829ca9',3)),
  rect(39,131,105,38,vert),texte(91,156,'CGR 042',blanc,16),
  trait('M260 28H275V14Q289 2 303 14V28H319Q356 29 356 54V173Q356 204 328 204H249Q220 204 220 174V54Q220 28 260 28Z',encre,3,pale),
  rect(226,66,124,132,'#ae4939',12),rect(236,85,104,75,blanc,5),texte(288,112,'Unité',encre,15),texte(288,143,'CGR 042',vert,17),
  trait('M266 204V226H280V204M311 204V236',encre,3),fleche(151,149,213,149,vert,3),
  texte(200,265,'Identifiants fictifs de l’unité',encre,16),texte(200,286,'Vérifier aussi ceux de la personne',corail,16))),
 vue('Compatibilité','Le même professionnel, en présence du patient et sans interruption, assure la procédure pour chaque unité. Utiliser le dispositif et les consignes validés par le service.',()=>pile([
  ['Identité et documents','Concordance avec le produit',bleu],['Contrôle ABO au lit','Sang du patient et CGR concerné',bleu],['Doute ou discordance','Suspendre, contacter la délivrance',corail],['Après validation','Transfuser, tracer et surveiller',vert]
 ]))
);
planche('transfusion-surveiller','La surveillance commence avant le branchement',
 vue('Surveillance','Repères en gériatrie hors hémorragie aiguë. Le prescripteur adapte le débit au poids et au risque de surcharge. Relever les signes respiratoires en plus de la température, de la fréquence cardiaque et de la pression.',()=>schema(356,
  trait('M41 34V313','#bfd7e2',6),
  [['Avant','Voie veineuse et constantes de départ',bleu],['15 premières minutes','Présence et surveillance continues',corail],['Ensuite','Contrôles rapprochés, débit ajusté',or],['Fin de la poche','Tolérance et besoin d’une autre unité',vert],['Après la fin','Surveillance prolongée selon le risque',bleu]].map(([t,l,c],i)=>{
    const y=8+69*i;
    return [cercle(41,y+30,10,c,blanc),rect(65,y,325,60,blanc),texte(76,y+23,t,c,17,'start'),texte(76,y+46,l,encre,15.3,'start',540)];
  }))),
 vue('Réaction possible','Ne pas attendre l’identification du mécanisme pour suspendre et appeler. Alerter immédiatement la structure de délivrance et l’hémovigilance. Suivre la procédure de l’établissement.',()=>pile([
  ['Interrompre immédiatement','Appeler et évaluer les fonctions vitales',corail],['Garder un abord sûr','Nouvelle ligne selon le protocole',or],['Contrôler et enquêter','Identités, produit, bilan orienté',bleu],['Préserver et signaler','Poche, tubulure, traçabilité et alerte',vert]
 ]))
);
function poumonRx(hydro){
 return schema(462,
  trait('M192 23V102L152 131M192 102L232 131',bleu,15),trait('M192 23V102L152 131M192 102L232 131',pale,8),
  [0,1].map(i=>'<g transform="translate('+(i?384:0)+' 0) scale('+(i?-1:1)+' 1)">'+
   trait('M156 40C98 34 61 153 65 212Q67 239 123 217L162 204Q176 194 171 163L169 83Q167 41 156 40Z','#946055',2.6,'#ffe0d1')+
   trait('M172 117L121 153L94 156M121 153L117 190M127 149L142 178',gris,5)+
   [[88,188],[114,202],[145,190],[93,161],[142,159],[113,176],[118,126]].map(([x,y])=>cercle(x,y,10,'#7cbbe5',bleu,1.3)).join('')+'</g>'),
  trait('M195 163C151 119 141 193 196 224C246 199 248 122 195 163Z',corail,2,hydro?'#d88171':'#fed3c1'),
  rect(23,244,354,99,blanc,10,gris),
  rect(37,254,326,31,'#fee6db',8),texte(200,276,hydro?'Capillaire sous pression':'Capillaire pulmonaire',corail,16),
  hydro?trait('M36 287H364',corail,3):Array.from({length:6},(_,j)=>trait('M'+(38+j*58)+' 287h35',corail,3)),
  [85,143,201,259,317].map(x=>fleche(x+1,289,x+1,306,bleu,hydro?3:2.5)),
  rect(37,310,326,28,pale),texte(200,330,'Liquide dans l’alvéole',bleu,16),
  texte(194,381,hydro?'Pression hydrostatique élevée':'Perméabilité pulmonaire accrue',bleu,18),
  rect(13,405,374,42,hydro?corail:violet),texte(200,431,hydro?'TACO · pendant ou jusqu’à 12 h':'TRALI · pendant ou dans les 6 h',blanc,16)
 );
}
planche('transfusion-souffle','Deux mécanismes de détresse respiratoire',
 vue('Surcharge','TACO. Une pression hydrostatique élevée favorise le passage de liquide dans le poumon. Une hypertension et un bilan hydrique positif peuvent orienter. La fenêtre de douze heures appartient à la définition de surveillance.',()=>poumonRx(true),'Œdème pulmonaire avec augmentation des pressions de remplissage.'),
 vue('Atteinte lésionnelle','TRALI. Une hypoxémie et un œdème bilatéral apparaissent dans les six heures sans élévation prédominante de la pression hydrostatique pour les expliquer. Ces deux schémas illustrent des mécanismes, sans permettre le diagnostic à partir du seul délai.',()=>poumonRx(false),'Œdème par fuite capillaire pulmonaire. Le délai recoupe celui de la surcharge.')
);

})(Planches);
