/* Dessins et lectures d’images · Gériatrie App */
(({planche,vue,doc,reglage,schema,pile,graphe,fleche,trait,texte,rect,cercle,ovale,repere,etiquette,groupe,definition,os,bleu,vert,encre,corail,or,violet,clair,gris,pale,blanc})=>{
{
 function trame(x,fragile){
  const layers=[];
  for(let i=0;i<6;i++)for(let j=0;j<7;j++){
    const [u,v]=[12+i*28+6*Math.cos(j*2.7+i),12+j*29+6*Math.sin(i+j*3.1)];
    for(const [a,b] of [[i+1,j],[i,j+1],[(j%2?i-1:i+1),j+1]]){
     if(a>5||a<0||b>6)continue;
     const r=Math.abs(Math.sin(34*i+78*j+19*a+3*b));
     if(fragile&&r>.68)continue;
     const xx=12+a*28+6*Math.cos(b*2.7+a),yy=12+b*29+6*Math.sin(a+b*3.1);
     layers.push(trait('M'+u+' '+v+'Q'+((u+xx)/2+r*5)+' '+((v+yy)/2-r*6)+' '+xx+' '+yy,r<.48?'#ffcd85':'#ffe6b7',fragile?3.4:5.7));
    }
  }
  return groupe(x,42,rect(0,0,165,204,'#934b31',15,fragile?'#d89b6e':'#f6cfa4',fragile?5:12)+layers.join(''));
 }
 planche('structure-os','Observer l’architecture de l’os',
  vue('Travées osseuses','Dessin de principe. À droite, la raréfaction des connexions et l’amincissement de l’enveloppe corticale diminuent la résistance. La DXA ne donne pas une image directe de ce réseau.',()=>schema(292,
   texte(101,23,'Réseau dense',vert),texte(297,23,'Réseau raréfié',corail),trame(20,false),trame(218,true),
   texte(200,280,'Même volume extérieur, structure différente',gris,16)),
   'À gauche, travées épaisses reliées entre elles. À droite, travées plus fines et interrompues.'),
  vue('Remodelage','L’ostéoclaste creuse une lacune de résorption. Les ostéoblastes synthétisent ensuite une matrice qui se minéralise. Si le volume formé ne compense pas le volume résorbé, la masse diminue.',()=>schema(251,
   rect(22,108,355,96,os,10),trait('M40 107C54 189 133 189 150 107Z','#f2f7fa',3,'#f2f7fa'),trait('M197 111Q282 179 363 111','#ffb973',9,'#ffb973'),
   trait('M202 113Q281 159 358 113','#f2f7fa',8,'#f2f7fa'),
   ovale(94,138,39,23,'#de885c',corail),[74,94,114].map((x,i)=>cercle(x,138-4*(i%2),6,'#7c3821')),
   [0,1,2,3,4,5].map(i=>rect(208+i*25,89+20*Math.sin(i*.625),23,27,clair,6,vert)),
   texte(95,29,'Ostéoclaste',corail),texte(283,29,'Ostéoblastes',vert),
   fleche(95,41,95,108,corail),fleche(280,41,280,99),texte(94,232,'Résorption',corail),texte(281,232,'Formation',vert)),
   'Une lacune de résorption est creusée puis partiellement comblée par les cellules qui forment l’os.'));
}
planche('capital-os','Trois périodes de la vie osseuse',
 vue('Exemple féminin','Schéma qualitatif. Après le pic de masse osseuse, la perte s’accélère notamment autour de la ménopause puis se poursuit. Les trajectoires individuelles varient selon le capital acquis et les facteurs de risque.',()=>schema(287,
  graphe('Masse osseuse relative','Âge',277),
  rect(212,49,50,184,'#ffd3c488',0),
  trait('M41 210C86 200 93 75 140 70S186 74 209 82C231 88 232 131 262 148Q324 172 371 184',corail,4),
  trait('M41 221C86 211 93 109 140 104S186 108 209 116C231 122 232 165 262 182Q324 206 371 218',bleu,3.8,'none','5 6'),
  texte(126,55,'Pic osseux',vert,16),texte(311,68,'Ménopause',corail,16),fleche(277,76,239,92,corail,2),
  texte(106,263,'Croissance',gris,16),texte(241,263,'Vie adulte',gris,16)),
 'Deux courbes illustrent l’effet d’un capital initial différent sur une perte osseuse similaire.'));
planche('sites-fragiles','Reconnaître deux fractures sévères hors de la hanche',
 doc('Humérus proximal','humerus','Radiographie de l’épaule avec plusieurs fragments à l’extrémité supérieure de l’humérus.','Suivre la corticale de la diaphyse jusqu’à l’épaule. La flèche désigne une rupture de continuité sous la tête humérale. Examiner les tubérosités et vérifier que la tête reste en regard de la glène.'),
 doc('Fémur distal','femur-distal','Deux incidences d’une fracture fémorale au-dessus du composant fémoral d’une prothèse du genou.','Le matériel prothétique est très blanc. Suivre la diaphyse au-dessus de l’implant et chercher la rupture de corticale et le déplacement, particulièrement visibles sur le profil. Le caractère périprothétique change la stratégie chirurgicale. Le mécanisme et le terrain restent à préciser.'));
planche('vertebre-tassee','Du profil vertébral à l’image après geste',
 vue('Profils','Trois hauteurs sont comparées sur un profil. Ici, l’avant de la vertèbre est à gauche. Les silhouettes aident à décrire la forme observée. La date de la fracture se discute avec les données cliniques et l’IRM.',()=>schema(276,
  texte(53,24,'Avant',gris,16),texte(329,24,'Arrière',gris,16),fleche(104,18,275,18,gris,2),
  ['M0 0H120V70H0Z','M0 27L120 0V70H0Z','M0 0Q60 36 120 0V70Q60 36 0 70Z','M0 27H120V59H0Z'].map((d,i)=>{
   const x=41+196*(i%2),y=43+113*Math.floor(i/2);
   return [groupe(x,y,trait(d,or,3,os)),texte(x+60,y+96,['Habituelle','Cunéiforme','Biconcave','Aplatie'][i],encre,16)];
  })),'Perte de hauteur en avant, au milieu ou sur toute la vertèbre.'),
 doc('Fracture de L3','vertebre','Radiographie de profil du rachis lombaire. La flèche rouge indique un tassement de L3.','Comparer les plateaux du corps vertébral fléché à ceux des niveaux voisins. La réduction de hauteur est nette. L’ancienneté et la cause ne se déduisent pas du profil seul.'),
 doc('Cimentoplastie','ciment','Radiographie de face montrant du ciment très opaque dans une vertèbre lombaire.','Autre patient, autre incidence. La flèche noire désigne le ciment radio-opaque. Cette image illustre un geste possible dans des indications sélectionnées. Elle ne permet pas de conclure à l’amélioration de la douleur.'));
{
 function femur(region){
   return schema(343,
    trait('M136 313C138 272 143 219 126 186Q115 172 120 152Q104 121 131 104Q155 85 169 111Q186 113 209 77C188 14 283 4 297 56C313 104 266 138 231 115L203 157Q196 170 209 178Q215 190 190 198Q176 235 182 313Z','#a45a30',3,os),
    trait('M150 306Q158 250 151 211Q145 170 171 144Q214 112 223 73M169 305Q170 221 160 193Q151 143 134 121','#d7905c',2.4),
    trait('M200 93C169 41 218 6 264 11Q321 18 306 88','#a8ccda',12),
    trait('M174 103Q172 66 192 39M260 128Q244 161 201 169',vert,2.1,'none','5 6'),
    region===0?trait('M183 100L192 114L204 119L216 139',corail,6):trait('M135 111L144 132L163 139L173 162L205 186',corail,6),
    repere(247,59,308,46,'Tête',bleu),repere(200,111,270,156,'Col',bleu),
    repere(130,123,99,69,'Grand',or,'start'),texte(94,94,'trochanter',or,16,'end'),
    repere(204,186,266,206,'Petit',or),texte(271,232,'trochanter',or,16,'start'),
    repere(155,245,114,264,'Diaphyse',or,'start'),
    texte(204,335,region===0?'Trait du col fémoral':'Trait pertrochantérien',corail,18));
 }
 planche('hanche-sites','Localiser le trait de fracture du fémur proximal',
  vue('Col','En rouge, exemple de trait intracapsulaire. Le déplacement des fragments peut interrompre la vascularisation de la tête fémorale. Les limites capsulaires sont schématisées en pointillés.',()=>femur(0),'Trait traversant le col entre la tête et les trochanters.'),
  vue('Trochanters','Le trait traverse la région trochantérienne. Examiner le petit trochanter, le prolongement vers la diaphyse et la corticale latérale pour apprécier la stabilité.',()=>femur(1),'Trait traversant le massif trochantérien.'),
  doc('Radiographie','trochanter','Radiographie de face d’une fracture pertrochantérienne droite multifragmentaire.','Le repère R indique le côté droit. La tête reste en regard du cotyle. Plus bas, le grand trochanter est fragmenté et la continuité avec la diaphyse est rompue. Comparer avec le dessin du trait trochantérien.'));
}
planche('col-occulte','Une fracture cervicale peu visible à la radiographie',
 doc('1 · Cliché seul','col','Radiographie d’une hanche avec anomalie sous-capitale discrète.','Partir de la tête fémorale, puis suivre le bord supérieur du col et les travées jusqu’à la région trochantérienne. Chercher une fine ligne de densité accrue juste sous la tête. La vue suivante situe l’anomalie.'),
 doc('2 · Repères','col-fleches','Même radiographie avec deux flèches blanches dans la région sous-capitale.','Les flèches désignent l’anomalie discrète de densité de la région sous-capitale. Une fracture en compression peut conserver un alignement apparent du col. Confronter à la douleur et au mécanisme.'),
 doc('3 · IRM','col-irm','Coupe coronale en pondération T1 de la même hanche avec zone de faible signal sous la tête.','Dans ce même cas, l’IRM en T1 montre une zone sombre sous la tête du fémur, contrastant avec la moelle adjacente. En cas de suspicion persistante après radiographie négative, protéger de l’appui et compléter l’imagerie.'));
planche('dxa-lire','Interpréter une DXA avec une discordance de sites',
 vue('Exemple chiffré','Le col à −2,7 classe cette femme ménopausée dans la zone d’ostéoporose si la mesure est valide. Le résultat lombaire, bien meilleur, impose de rechercher un artéfact ou une arthrose. Ne pas moyenner les trois résultats.',()=>schema(298,
  texte(16,26,'T-score par site',encre,18,'start'),texte(384,25,'Exemple fictif',gris,15,'end'),
  rect(38,60,120,166,'#ffe0d7',0),rect(158,60,120,166,'#ffefcc',0),rect(278,60,80,166,clair,0),
  [-4,-3,-2.5,-2,-1,0].map(t=>[trait('M'+(358+80*t)+' 57V231',gris,1.3,'none','4 4'),texte(358+t*80,253,String(t).replace('-', '−').replace('.',','),encre,15)]),
  [[-.6,'Rachis'],[-2.2,'Hanche totale'],[-2.7,'Col fémoral']].map(([n,s],i)=>{
    const x=358+80*n,y=88+i*55,start=x<210?x+16:x-15;
    return [cercle(x,y,9,[vert,or,corail][i],blanc),texte(start,y+5,s+'  '+String(n).replace('-','−').replace('.',','),encre,16,x<210?'start':'end')];
  }),texte(200,282,'Écart-type par rapport à l’adulte jeune',gris,16)),
 'Rachis à −0,6, hanche totale à −2,2, col fémoral à −2,7. Le résultat valide le plus bas est retenu.'));
planche('decision-os','Pourquoi le seuil change après une fracture',
 vue('Après la ménopause','Repères GRIO et SFR de 2018. La longueur de chaque segment montre la zone où un traitement est recommandé à partir du type de fracture et du T-score. Ailleurs, analyser les facteurs associés selon le tableau.',()=>schema(335,
  texte(18,23,'T-score égal ou inférieur au repère',encre,17,'start'),
  [-1,-2,-3].map((n,i)=>{
   const y=77+71*i,c=[corail,or,vert][i],x=358+77*n;
   return [texte(19,y-21,['Fracture sévère','Fracture non sévère','Sans fracture'][i],encre,17,'start'),trait('M50 '+y+'H358','#d6e5ec',8),
    fleche(x,y,50,y,c,4),cercle(x,y,7,c),texte(x+15,y+6,'≤ −'+(-n),c,17,'start')];
  }),
  trait('M50 254H358',gris,2),[-4,-3,-2,-1,0].map(t=>[trait('M'+(358+77*t)+' 248v12',gris,2),texte(358+t*77,281,String(t).replace('-', '−'),encre,16)]),
  texte(195,315,'Densité plus faible à gauche',gris,16)),
 'Seuil de −1 si fracture sévère, −2 si fracture non sévère, −3 en l’absence de fracture. Ces repères concernent la femme ménopausée.'));
planche('relais-os','Anticiper le relais dès la prescription',
 vue('Dénosumab','Exemple de calendrier à adapter par le prescripteur. Un relais par acide zolédronique peut être discuté autour de six mois après la dernière injection si la fonction rénale et le bilan le permettent, avec surveillance spécialisée. Éviter la rupture de traitement.',()=>schema(325,
  rect(14,10,372,72,pale),texte(200,38,'Injection de dénosumab',bleu,18),texte(200,64,'Date et prochain rendez-vous écrits',encre,16),
  fleche(199,83,199,112,gris),texte(200,137,'À l’échéance des six mois',encre,18),
  trait('M200 150V166H104V179M200 166H295V179',gris,2),
  [[12,'Poursuite',vert,'Nouvelle injection','après contrôle','de la tolérance'],[208,'Arrêt prévu',violet,'Antirésorbeur','de relais adapté','et suivi organisé']].map(([x,h,c,...ls])=>[
   rect(x,180,180,132,blanc,10,c,2),texte(x+90,209,h,c,17),ls.map((v,i)=>texte(x+90,240+i*24,v,encre,16))])),
  'La prochaine échéance impose une injection programmée ou la mise en œuvre du relais, sans interruption non planifiée.'),
 vue('Formation osseuse','Après une séquence de tériparatide ou de romosozumab, prévoir un antirésorbeur adapté afin de conserver le bénéfice sur la densité osseuse.',()=>pile([
  ['Choisir en milieu spécialisé','Risque très élevé et bilan préalable.',bleu],
  ['Durée limitée','Fixer la date de fin dès le début.',or],
  ['Prévoir la suite','Antirésorbeur après la séquence.',vert]
 ])));
planche('vertebre-suivi','Une nouvelle douleur deux semaines après une vertébroplastie',
 doc('IRM initiale','fracture-lombaire','Coupe sagittale T2. La flèche jaune désigne une vertèbre lombaire affaissée, de signal plus sombre. La vertèbre immédiatement supérieure a conservé sa hauteur.','Identifier les disques foncés entre les corps vertébraux. La flèche jaune pointe **L2**, dont la hauteur a diminué. Remonter d’un étage et retenir la forme de L1. La suite montre les examens réalisés chez la même personne après le retour de la douleur.'),
 doc('Radiographies','ciment-lombaire','Profil et face. Le ciment très blanc apparaît en L2 sous la flèche jaune. Les flèches rouges désignent le corps de L1 dont la partie antérieure s’est affaissée.','Sur le profil à gauche, partir du ciment blanc en L2 et remonter au-dessus du disque. En L1, le bord antérieur est devenu plus court que le bord postérieur. Cette nouvelle fracture explique une douleur plus haute, même en l’absence de nouvelle chute rapportée.'),
 doc('IRM de contrôle','fracture-adjacente','IRM sagittale de contrôle avec une flèche rouge sur L1, déformée en coin au-dessus de L2 déjà traitée, repérée en jaune.','Comparer L1 à sa forme initiale. La nouvelle fracture est adjacente à la vertèbre traitée. Cette succession ne prouve pas que le geste a provoqué la fracture. Une ostéoporose sévère expose elle-même à une récidive. Réexaminer, traiter la douleur et revoir la prévention secondaire.')
);

{
 function articulation(arthrose){
  const bone=arthrose?'M110 8L107 38C100 58 22 72 43 122Q57 147 115 131L152 136L179 128L206 137L232 144L250 125Q278 136 277 105L259 109Q266 56 191 47L186 8':'M110 8L107 38C100 58 22 72 43 122Q57 145 116 127Q150 103 184 127Q223 143 257 118Q278 58 191 47L186 8';
  return schema(327,
   trait('M49 85Q16 125 35 197Q45 221 95 233L205 231Q267 227 276 195Q302 137 249 71Z','#799aab',2,'#daf1f6'),
   trait(bone,or,2.4,os),
   trait('M111 282L104 220Q37 205 44 179L44 163Q96 173 151 152Q183 156 257 156Q267 206 192 221L190 282',or,2.4,os),
   trait(arthrose?'M39 121Q61 154 116 136L151 139L169 135M194 136L227 146':'M39 121Q61 154 116 131Q149 107 184 131Q223 147 259 122',vert,arthrose?7:10),
   trait(arthrose?'M45 161Q99 170 142 151':'M45 161Q99 170 151 150Q183 154 257 153',vert,arthrose?6:9),
   arthrose?[trait('M168 158Q203 165 255 161',corail,7),cercle(222,108,10,'#fff6dc',or),cercle(197,119,5,'#fff6dc',or),
    repere(269,114,290,58,'Ostéophyte',corail),repere(222,108,293,99,'Géode',or),repere(222,152,290,179,'Pincement',corail),
    repere(202,163,244,238,'Condensation',corail)]:
    [repere(148,39,217,30,'Os',or),repere(210,140,270,90,'Cartilage',vert),repere(230,149,285,163,'Interligne',bleu),repere(254,182,285,226,'Capsule',gris)],
   texte(203,316,arthrose?'Perte focale de cartilage':'Cartilage continu',encre));
 }
 planche('cartilage-os','Passer de la structure au signe radiologique',
  vue('Articulation saine','Le cartilage recouvre les surfaces osseuses. Sur une radiographie, sa présence se traduit indirectement par l’espace entre les contours osseux.',()=>articulation(false),'Deux couches de cartilage continues sont en regard.'),
  vue('Arthrose','La perte de cartilage réduit l’interligne de façon inégale. L’os réagit sous la surface portante et des productions osseuses apparaissent en marge de l’articulation.',()=>articulation(true),'À droite, pincement, condensation sous-chondrale, géodes et ostéophyte marginal.'));
}
planche('coxarthrose-lecture','Lire une coxarthrose du toit vers le col',
 doc('Radiographie','coxarthrose','Hanche gauche avec interligne presque effacé au pôle supérieur, condensation et déformation de la tête fémorale.','Identifier la tête du fémur et suivre le toit du cotyle. L’interligne supérieur a presque disparu. La zone portante est dense et la tête perd sa sphéricité. Chercher aussi des excroissances aux marges.'),
 vue('Quatre signes','En rouge, l’interligne se réduit au pôle porteur. Les géodes sont des lacunes de l’os sous-chondral. Les ostéophytes sont situés en marge. Dessin de principe, à relire avec le cliché.',()=>schema(322,
  trait('M37 178L68 95Q111 31 200 65Q234 77 259 99L257 124Q120 44 74 190Z',or,2.4,os),
  trait('M68 174C85 87 160 60 246 119',corail,7),
  trait('M63 304L62 247L41 207Q62 192 77 201L92 172C123 89 175 78 235 116Q285 157 240 200L242 225L219 214Q194 235 163 226L125 273L125 304',or,3,os),
  trait('M112 140Q164 76 231 115',or,7),
  [cercle(165,125,10,blanc,or,2),cercle(187,121,6,blanc,or,2)],
  repere(184,92,211,27,'Condensation',corail),repere(221,109,270,81,'Pincement',corail),
  repere(166,125,279,154,'Géode',or),repere(240,219,271,255,'Ostéophyte',or)),
  'Coupe illustrant un pincement polaire supérieur et les remaniements de l’os adjacent.'));
{
 function gonaxe(inward){
  const c=inward?bleu:corail;
  function jambe(sign){
   const x=200+sign*64,k=x+sign*(inward?-31:36),a=x+sign*(inward?30:-23),out=inward?1:-1;
   return [
    trait('M'+x+' 57L'+k+' 165M'+k+' 181L'+a+' 280','#99704c',29),
    trait('M'+x+' 57L'+k+' 165M'+k+' 181L'+a+' 280',os,24),
    cercle(x,53,18,os,or),rect(k-25,140,50,27,os,10,or),rect(k-22,176,44,21,os,6,or),
    trait('M'+x+' 41L'+a+' 289',gris,1.9,'none','4 5'),
    rect(k+out*sign*12-9,167,18,9,c,3),fleche(k+out*sign*45,198,k+out*sign*16,177,c,2.6)];
  }
  return schema(348,texte(200,24,'Vue de face',gris,16),jambe(-1),jambe(1),
   texte(200,317,inward?'Valgus · charge latérale':'Varus · charge médiale',c,18),
   texte(200,340,inward?'Genoux rapprochés':'Genoux écartés',gris,16));
 }
 planche('genou-axes','Observer l’axe des jambes en charge',
  vue('Genu varum','Les genoux s’écartent et la ligne hanche-cheville passe en dedans du centre du genou. Les contraintes augmentent sur le compartiment médial. Le schéma accentue l’angle.',()=>gonaxe(false),'Les genoux sont écartés, les chevilles plus proches.'),
  vue('Genu valgum','Les genoux se rapprochent. La ligne mécanique passe en dehors du centre de chaque genou. Le compartiment latéral est davantage sollicité.',()=>gonaxe(true),'Les genoux sont rapprochés et les chevilles écartées.'));
}
planche('main-arthrose','Distinguer nodosités digitales et atteinte du pouce',
 doc('Nodosités','heberden','Photographie rapprochée des doigts avec épaississements osseux près des ongles.','Identifier la dernière articulation avant chaque ongle. Ces renflements des interphalangiennes distales correspondent aux nodosités d’Heberden. Les nodosités de Bouchard siègent une articulation plus haut, vers le poignet.'),
 vue('Topographie','Les interphalangiennes distales et proximales et la base du premier métacarpien sont les sites typiques. Les trois pastilles indiquent une articulation de chaque type, sur une même main.',()=>schema(342,
   trait('M84 316L87 279Q54 256 49 207L40 137Q43 116 58 125L74 177L61 70Q64 48 81 59L106 155L104 32Q107 9 127 21L142 149L151 58Q160 35 174 49Q185 57 170 188L184 198L223 143Q252 120 248 155L202 255L177 278L174 316',or,2.4,'#ffe9d0'),
   ['M55 150L65 194L91 256','M76 88L92 155L114 243','M123 49L133 155L136 240','M165 78L157 159L154 237','M232 154L206 202L174 250'].map(d=>trait(d,'#d7a977',11)),
   [cercle(122,50,12,'#ffc4ac',corail,3),cercle(163,110,12,clair,vert,3),cercle(176,251,13,pale,bleu,3)],
   repere(121,48,204,27,'Interphalangienne',corail),texte(209,55,'distale',corail,16,'start'),
   repere(164,110,204,89,'Interphalangienne',vert),texte(209,119,'proximale',vert,16,'start'),
   repere(176,251,243,263,'Base du pouce',bleu),texte(248,293,'Rhizarthrose',bleu,16,'start')),
   'Sur le majeur, l’interphalangienne distale. Sur l’index, l’interphalangienne proximale. Au pouce, l’articulation avec le trapèze.'),
 doc('Poignet et pouce','pouce','Radiographie du poignet et des bases des métacarpiens avec remaniements du carpe et de la colonne du pouce.','Le premier métacarpien part obliquement vers la gauche du cliché. Suivre sa base jusqu’au trapèze. La flèche de l’auteur est située plus bas, dans le carpe. Plusieurs interlignes sont atteints ici. Rechercher la douleur précise à l’examen avant de l’attribuer à la base du pouce.'));
planche('ponction-chaude','Genou chaud, la priorité dépend de la tolérance',
 vue('État stable','Ponction en urgence avant l’antibiothérapie si l’état le permet. Les résultats microbiologiques, le terrain et l’évolution guident la suite, même en présence de cristaux.',()=>pile([
  ['Évaluer et alerter','Rechercher un sepsis et une prothèse.',corail],
  ['Prélever en urgence','Ponction, hémocultures si indiquées.',bleu],
  ['Traiter si infection suspectée','Antibiotique après les prélèvements.',vert],
  ['Contrôler le foyer','Avis spécialisé, drainage et suivi.',violet]
 ])),
 vue('Sepsis ou choc','La stabilisation et le traitement de l’infection sont prioritaires. Réaliser les prélèvements possibles en parallèle sans attendre une ponction qui retarderait l’antibiothérapie.',()=>schema(282,
  rect(13,10,374,54,corail),texte(200,43,'Alerte médicale immédiate',blanc,18),fleche(103,67,103,91,corail),fleche(297,67,297,91,corail),
  [[12,'Stabiliser','et administrer les','antibiotiques','en urgence',corail],[207,'En parallèle','Prélever sans','retarder les','traitements',bleu]].map(([x,h,l,a,b,c])=>[
   rect(x,96,180,118,blanc,8,c,2),texte(x+90,125,h,c,17),[l,a,b].map((s,i)=>texte(x+90,151+24*i,s,encre,16))]),
  fleche(199,219,199,244,gris),texte(200,270,'Organiser le contrôle du foyer',vert,17)),
  'Alerter immédiatement et traiter le sepsis. Faire les prélèvements en parallèle sans retard. Le contrôle du foyer reste indispensable.'));
planche('cristaux-articulaires','Lire les cristaux au microscope',
 doc('PPC','cristaux','Cristaux rhomboïdes et courts bâtonnets colorés sous lumière polarisée compensée.','Les formes courtes et rhomboïdes orientent vers le pyrophosphate de calcium. La couleur dépend de l’orientation par rapport au compensateur. La morphologie, les propriétés optiques et l’examen bactériologique sont complémentaires.'),
 vue('Comparer les formes','Les cristaux d’urate monosodique sont plutôt longs et pointus. Les cristaux de PPC ont souvent une forme courte, parfois en losange. Dessin simplifié sans échelle et sans simulation des couleurs de biréfringence.',()=>schema(241,
  [[14,'Urate',bleu],[208,'PPC',vert]].map(([x,t,c])=>[rect(x,16,178,171,'#143347'),texte(x+89,217,t,c,18)]),
  ['M48 51L147 148','M123 38L58 89','M80 164L148 69','M99 48L95 140','M29 131L157 112'].map(d=>trait(d,'#e1f4ff',3)),
  [[238,72],[314,56],[279,112],[331,154],[248,152]].map(([x,y])=>groupe(x,y,trait('M-16 0L-2 -10L17 -2L0 10Z',clair,2,'#83dbcd')))),
  'À gauche, de longues aiguilles. À droite, des cristaux en losange.'));
planche('ppc-localisations','Chercher des calcifications dans trois régions',
 doc('Ménisques','calcifications','Radiographies de genou de face et de profil avec des traits calciques fins dans l’interligne.','Sur la face, repérer la fine ligne blanche à l’intérieur de l’interligne fémoro-tibial. Elle est distincte du bord osseux du plateau tibial. Le profil montre aussi une calcification en regard de la surface articulaire.'),
 vue('Poignet','Le fibrocartilage triangulaire se trouve du côté du petit doigt entre la tête de l’ulna et les os du carpe. Le trait orangé localise un dépôt possible de PPC. Schéma de repérage anatomique.',()=>schema(308,
  trait('M102 283Q102 221 74 144Q112 160 193 142L203 190Q163 218 175 283',or,2.6,os),trait('M215 283L215 206Q191 166 248 164L262 148Q263 189 252 207L254 283',or,2.6,os),
  ['M60 116Q74 71 116 68L138 79L112 130Q89 151 60 116Z','M137 98L185 91L200 126Q169 147 133 131Z','M200 94L246 79L257 103L237 133L209 130Z','M89 47L120 24L140 61L102 61Z','M141 63L151 19L186 29L190 81L144 84Z','M195 81L193 34L234 25L250 60Z'].map(d=>trait(d,or,2,os)),
  trait('M202 144L250 140L212 158Z','#6a9ca9',2,pale),trait('M206 146L238 143',corail,5),
  repere(229,146,276,105,'Dépôt',corail),repere(230,197,288,211,'Ulna',or),repere(151,213,94,241,'Radius',or,'start'),
  texte(191,301,'Pouce à gauche du dessin',gris,16)),
  'Dépôt schématique au-dessus de la tête de l’ulna, du côté du petit doigt.'),
 doc('Dent couronnée','odontoide','Scanner axial et coronal de la jonction C1-C2 avec calcifications péri-odontoïdiennes.','La dent de l’axis est la pièce osseuse ronde au centre de l’anneau de C1 sur la coupe axiale. Chercher à sa périphérie les densités calcifiées. Un syndrome de la dent couronnée exige une clinique compatible. Le scanner ne prouve pas à lui seul la nature du cristal.'));
{
 function rotule(dysplasie){
  return schema(292,
    trait(dysplasie?'M55 241Q20 118 81 110Q123 98 170 114Q198 121 233 112Q356 88 346 179L344 241':
    'M55 241Q18 129 82 110Q110 99 150 134L183 165Q196 180 215 167L282 114Q353 74 346 179L344 241',or,3,os),
    trait(dysplasie?'M71 99Q119 90 170 104Q197 111 233 102Q285 89 311 101':'M71 103Q105 82 157 128L187 158Q200 168 209 160L276 107Q301 90 320 96',vert,7),
    dysplasie?[trait('M202 40Q258 6 322 39L336 69L277 95L211 68Z',or,3,os),trait('M212 76L277 104L334 77',vert,7),fleche(285,120,339,119,corail,3)]:
     [trait('M116 71Q195 24 281 70L278 85L201 143L119 86Z',or,3,os),trait('M120 93L201 151L277 92',vert,7)],
    texte(dysplasie?154:197,dysplasie?61:27,'Patella',or,17),texte(200,225,'Fémur',encre,18),texte(200,276,dysplasie?'Trochlée peu creusée et décentrage':'Patella centrée dans la trochlée',dysplasie?corail:vert,17));
 }
 planche('genou-imagerie','Séparer les compartiments du genou',
  doc('Fémoro-tibial','gonarthrose','Cliché de face. La flèche de l’auteur indique le pincement fémoro-tibial du côté du péroné.','La fibula, anciennement appelée péroné, repère le côté latéral. La flèche montre le pincement du compartiment latéral de ce genou gauche. Comparer les deux interlignes, les marges et la densité sous-chondrale.'),
  doc('Fémoro-patellaire','patella','Incidences axiales des deux patellas avec arthrose fémoro-patellaire bilatérale.','La patella se projette au-dessus du fémur. La perte d’interligne sur les facettes externes est importante de chaque côté. Le repère D désigne le genou droit.'),
  vue('Patella centrée','Coupe axiale schématique. La gorge trochléenne constitue un guide pour la patella lorsque le genou fléchit.',()=>rotule(false),'Dessin d’une patella centrée dans une trochlée concave.'),
  vue('Dysplasie','Une trochlée peu profonde facilite un déplacement latéral. Le décentrage peut surcharger une facette. Le diagnostic d’une dysplasie s’appuie sur des incidences et des mesures spécifiques.',()=>rotule(true),'La gorge du fémur est aplatie et la patella est latéralisée à droite dans le dessin.'));
}
planche('canne-appui','S’aider d’une canne pour une hanche douloureuse',
 vue('Vue de face','Exemple d’une hanche droite douloureuse. Si la situation le permet, tenir la canne dans la main gauche et l’avancer en même temps que le membre inférieur droit. Faire vérifier le réglage et la sécurité de la marche.',()=>schema(336,
  ovale(175,46,24,28,'#f1bd86',or),rect(146,80,61,107,bleu,15),
  trait('M148 95L125 153L132 192M202 95L228 149L258 180',or,14),
  trait('M159 179L143 238L141 304M197 180L206 246L201 295',encre,22),
  trait('M141 303H120M202 298H224',encre,15),cercle(156,183,17,corail,blanc,3),
  trait('M244 182H273L294 304H300',vert,8),
  repere(157,181,99,140,'Hanche',corail,'start'),texte(94,166,'droite',corail,16,'end'),
  repere(257,179,264,114,'Main gauche',vert),texte(200,330,'Avancer la canne avec la jambe droite',gris,16)),
 'La canne est à l’opposé de la hanche douloureuse, du côté gauche du patient.'),
 vue('Régler et essayer','L’efficacité se juge sur un trajet réel avec les chaussures habituelles. Si l’appui unilatéral est insuffisant, demander une autre évaluation des aides techniques.',()=>pile([
  ['Debout, bras relâché','Poignée vers le pli du poignet.',vert],
  ['Saisir la poignée','Garder le coude légèrement fléchi.',bleu],
  ['Marcher et tourner','Vérifier stabilité, embout et douleur.',violet]
 ])));
planche('hanche-prothese','Reconnaître les composants d’une prothèse de hanche',
 doc('Bassin de face','prothese','Bassin de face avec une prothèse totale de hanche droite et la hanche native du côté gauche.','À gauche de l’image, repérer la tige fémorale, la tête prothétique et la cupule du bassin droit. De l’autre côté, repérer la tête native et son interligne. Une radiographie isolée ne permet pas de juger du bénéfice fonctionnel.'));

planche('douleur-cercle','Comprendre la persistance du handicap',
 vue('Douleur et évitement','Une poussée douloureuse peut conduire à abandonner des activités puis à perdre de la force. Le contrôle des symptômes et une reprise adaptée aident à interrompre cette évolution.',()=>schema(302,
  [[127,8,'Douleur',corail],[228,102,'Peur du geste',or],[126,222,'Inactivité',violet],[14,103,'Perte de force',bleu]].map(([x,y,a,c])=>[rect(x,y,145,52,blanc,16,c,2),texte(x+72,y+32,a,c,17)]),
  trait('M273 33Q316 32 316 97',corail,3),fleche(316,70,316,99,corail),trait('M318 158Q317 249 275 249',or,3),fleche(295,244,275,250,or),
  trait('M124 249Q87 247 83 159',violet,3),fleche(87,182,83,159,violet),
  trait('M88 102Q85 38 123 37',bleu,3),fleche(103,42,123,37,bleu),
  texte(191,185,'Sommeil et humeur',encre,16)),
 'Le retentissement sur le sommeil et l’humeur peut renforcer le cycle entre douleur, évitement et perte fonctionnelle.'));
planche('dn4-exemple','Le DN4 relie les mots à l’examen sensitif',
 vue('Entretien','Exemple fictif d’une zone douloureuse après zona. Parmi les sept éléments recherchés à l’entretien, la personne rapporte des brûlures, des décharges électriques et des fourmillements. Le DN4 complet comporte aussi trois vérifications cliniques.',()=>schema(254,
  rect(13,16,374,211,blanc,13,'#c7dee5'),
  texte(29,46,'Entretien',bleu,18,'start'),texte(367,46,'3 sur 7',bleu,18,'end'),
  Array.from({length:7},(_,i)=>[cercle(52+49*i,86,17,i<3?bleu:pale),texte(52+49*i,92,i<3?'1':'0',i<3?blanc:gris,16)]),
  trait('M32 126H362',gris,1.4,'none','4 5'),texte(30,159,'Examen sensitif',vert,18,'start'),
  texte(30,197,'Comparer le territoire au côté sain.',encre,16,'start')),
 'Sur sept éléments d’entretien, trois sont positifs. Il reste à examiner la zone.'),
 vue('Examen et total','Le frottement léger provoque une douleur. Les deux autres vérifications sont négatives. Trois éléments à l’entretien et un à l’examen donnent quatre sur dix. Chercher la lésion en cause et sa cohérence avec le territoire douloureux.',()=>schema(255,
  [[27,7,3,bleu,'Entretien'],[97,3,1,vert,'Examen']].map(([y,n,a,c,t])=>[texte(17,y+14,t,c,18,'start'),Array.from({length:n},(_,i)=>cercle(143+i*31,y+8,12,i<a?c:'#d6e0e5')),texte(386,y+14,a+'/'+n,encre,16,'end')]),
  rect(13,152,374,88,clair),texte(200,186,'3 + 1 = 4 sur 10',vert,21),texte(200,218,'Composante neuropathique probable',vert,17)),
  'Avec une vérification clinique positive, le total atteint le seuil de quatre sur dix.'));
planche('choix-douleur','Partir de la capacité à se décrire',
 vue('Choisir l’outil','Essayer de nouveau une autoévaluation après avoir corrigé la vision, l’audition, la douleur ou la confusion si nécessaire. Pour comparer deux scores, garder le même outil et le même contexte.',()=>schema(323,
  rect(12,10,376,54,encre),texte(200,44,'Une autoévaluation est-elle fiable ?',blanc,18),
  [[13,vert,'Oui',['Nombre','Mots','Ligne continue']],[209,bleu,'Non',['Observation','Aiguë · ALGOPLUS','Suivi · DOLOPLUS']]].map(([x,c,t,a])=>[
   fleche(x+89,65,x+89,90,c),rect(x,96,178,132,blanc,12,c,2),texte(x+89,125,t,c,18),
   a.map((s,i)=>texte(x+89,155+i*25,s,encre,16)),fleche(x+89,230,x+89,254,c)]),
  rect(12,259,376,54,clair),texte(200,292,'Agir puis mesurer à nouveau',vert,18)),
  'Si possible, utiliser un nombre, des mots ou une ligne. Sinon choisir une méthode d’observation adaptée au contexte.'));
{
 const evs=['Absente','Faible','Modérée','Intense','Extrêmement intense'];
 planche('echelles-douleur','Comparer les trois façons de déclarer une intensité',
  reglage(vue('Échelle numérique','Le patient choisit un nombre entier entre 0 et 10 pour une situation précisée. Déplacer le curseur pour modifier la réponse fictive. Les extrêmes doivent toujours être expliqués avant la mesure.',n=>schema(171,
   texte(17,26,'Aucune douleur',vert,16,'start'),texte(384,26,'Maximum imaginable',corail,16,'end'),
   trait('M24 74H376',gris,3),
   Array.from({length:11},(_,i)=>[cercle(24+35.2*i,74,i===n?16:6,n===i?bleu:blanc,bleu,2),texte(24+35.2*i,i===n?80:109,i,n===i?blanc:encre,16)]),
   texte(200,150,'Réponse pour le geste décrit',encre,16)),
   'Démonstration de la cotation numérique de zéro à dix.'),'Faire varier la réponse',0,10,6,n=>n+' sur 10'),
  reglage(vue('Échelle visuelle','Sur la face présentée au patient, la personne place la marque entre les extrémités. L’autre face de la réglette permet la mesure en millimètres. La longueur de cette représentation dépend de l’écran. Ce dessin pédagogique ne remplace pas une réglette étalonnée.',n=>schema(240,
    texte(17,25,'Face du patient',bleu,17,'start'),texte(17,60,'Aucune',vert,16,'start'),texte(383,60,'Douleur maximale',corail,16,'end'),
    trait('M28 89H372',encre,4),rect(22+3.44*n,69,12,39,bleu,4),
    texte(16,144,'Lecture au verso',vert,17,'start'),trait('M28 178H372',gris,2),
    Array.from({length:21},(_,i)=>trait('M'+(28+i*17.2)+' 179v'+(i%5===0?17:8),gris,1.8)),
    [0,25,50,75,100].map(i=>texte(28+i*3.44,219,i,gris,15)),rect(24+3.44*n,160,8,36,bleu,2)),
    'Exemple de ligne continue graduée de zéro à cent millimètres au verso.'),'Déplacer la marque',0,100,47,n=>n+' mm sur 100 mm'),
  reglage(vue('Échelle verbale','Exemple d’une version à cinq qualificatifs. Le patient choisit le mot qui correspond le mieux à sa douleur. Les catégories sont ordonnées mais les écarts entre deux mots ne sont pas des intervalles numériques égaux.',n=>schema(276,
    evs.map((s,i)=>[rect(46,8+53*i,308,46,n===i?bleu:blanc,11,n===i?bleu:'#ccdae4'),texte(201,38+i*53,s,n===i?blanc:encre,17)])),
    'Cinq mots ordonnés du niveau absent au niveau extrêmement intense.'),'Parcourir les qualificatifs',0,4,2,n=>evs[n])
 );
}
{
 function observe(avant){
  const found=avant?[true,false,true,true,false]:[false,false,false,true,false];
  return schema(316,texte(15,24,'Comportement observé',encre,17,'start'),
   ['Visage crispé','Regard inhabituel','Gémissements','Protection du bras','Agitation nouvelle'].map((l,i)=>{
    const y=40+41*i;
    return [rect(12,y,376,35,found[i]?'#ffede3':blanc,5),texte(27,y+23,l,encre,16,'start'),texte(367,y+23,found[i]?'Oui · 1':'Non · 0',found[i]?corail:gris,16,'end')];
   }),
   rect(13,254,374,48,avant?corail:vert),texte(200,285,avant?'3 sur 5 · douleur probable':'1 sur 5 · un signe persiste',blanc,18));
 }
 planche('algo-exemple','Retrouver les signes de douleur au même geste',
  vue('Avant soulagement','Exemple de lecture d’ALGOPLUS. Une crispation du visage, une plainte et la protection du bras concernent trois domaines distincts. Rechercher la cause et soulager avant de reprendre le geste.',()=>observe(true),'Trois domaines positifs sur cinq au cours du soin.'),
  vue('Après intervention','Lors d’une mobilisation comparable, le bras est encore protégé. L’amélioration doit être confrontée à la vigilance et au retentissement. Un score faible ne prouve pas une absence de douleur.',()=>observe(false),'Un seul domaine reste positif au contrôle, sans somnolence dans cet exemple.'));
}
planche('avant-soin','Comparer le repos et le geste sans changer d’échelle',
 vue('Exemple avec l’EN','Après adaptation du transfert et traitement, le patient donne encore deux sur dix au repos. La douleur provoquée, elle, est passée de huit à quatre. Le bénéfice serait passé inaperçu si l’on avait seulement interrogé le patient au repos.',()=>schema(259,
  texte(16,25,'Intensité de 0 à 10',encre,17,'start'),
  [['Au repos',2,2],['Au transfert',8,4]].map(([label,a,b],i)=>{
    const y=43+i*81;
    return [texte(14,y+35,label,encre,16,'start'),[a,b].map((n,j)=>[rect(121,y+31*j,234,25,'#dfe9ec',4),rect(121,y+31*j,n*23.4,25,j?vert:bleu,4),texte(131+n*23.4,y+19+31*j,n,encre,16,'start')])];
  }),
  rect(44,211,20,20,bleu,4),texte(75,227,'Avant',bleu,17,'start'),rect(179,211,20,20,vert,4),texte(209,227,'Après adaptation',vert,17,'start')),
 'Douleur au repos stable à 2. Pendant le transfert, la douleur passe de 8 à 4 sur 10.'));
planche('opioides-suivi','Surveiller ensemble soulagement et vigilance',
 vue('Suivi ordinaire','Comparer la situation initiale à la réévaluation. L’absence de plainte sous sédation marquée ne suffit pas à conclure au soulagement.',()=>pile([
  ['Avant la prise','Douleur, éveil et respiration.',bleu],
  ['Après le délai d’action','Même mesure et même geste sûr.',vert],
  ['Chercher les effets indésirables','Transit, mictions, marche, nausées.',violet],
  ['Revoir toutes les prises','Cumuls, rein, sédatifs et patchs.',or]
 ])),
 vue('Alerte respiratoire','Difficulté à réveiller la personne, pauses ou ventilation insuffisante sous opioïde constituent une urgence. En France, alerter le 15 ou le 112. Les actions de secours sont coordonnées sans attendre la fin d’une étape administrative.',()=>schema(286,
   rect(10,9,380,70,corail),texte(200,37,'Somnolence anormale',blanc,18),texte(200,62,'et respiration anormale',blanc,18),
   fleche(199,83,199,99,corail),rect(10,105,380,85,'#ffe5da'),
   texte(200,131,'Suspendre et alerter immédiatement',corail,17),texte(200,155,'Assurer les gestes de secours',encre,16),texte(200,177,'Naloxone selon le protocole',encre,16),
   fleche(199,193,199,209,corail),rect(10,215,380,60,pale),texte(200,240,'Surveillance médicale prolongée',bleu,17),texte(200,262,'Une récidive est possible.',encre,16)),
 'Suspendre l’opioïde, appeler les secours, soutenir la ventilation et administrer l’antagoniste selon le protocole. Surveiller la récidive.'));


planche('marche-cycle','Appuis et oscillation pendant une enjambée',
 reglage(vue('Cycle','Faites avancer le cycle du contact droit au contact droit suivant. Les durées sont schématiques à vitesse confortable. Les bandes pleines indiquent la présence du pied au sol.',n=>{
  const x=64+n*3.1,d=n<60||n===100,g=n<10||n>=50;
  return schema(297,
   texte(14,26,'Déroulement du cycle en %',encre,17,'start'),
   [0,10,50,60,100].map(a=>[texte(64+a*3.1,56,a,gris,15),trait(`M${64+3.1*a} 63V164`,'#b3c5cd',1,'none','4 4')]),
   texte(28,98,'D',bleu,18),texte(28,144,'G',vert,18),
   rect(64,74,310,33,'#dbe6ed',3),rect(64,120,310,33,'#dbe6ed',3),rect(64,74,186,33,bleu,3),rect(64,120,31,33,vert,3),rect(219,120,155,33,vert,3),
   trait(`M${x} 65V164`,blanc,6),trait(`M${x} 62V165`,corail,3),cercle(x,166,5,corail,blanc,1),
   [[d,bleu,'Droit'],[g,vert,'Gauche']].map(([appui,c,nom],i)=>{
    const x=94+i*205,y=appui?226:204;
    return [trait(`M${x-62} 229H${x+62}`,gris,2),
     groupe(x,y,trait('M-42 -8L-35 -29L-11 -29Q-4 -14 14 -14L32 -13Q44 -12 44 -3Q32 1 4 0L-15 -4L-23 0H-42Z',c,2,appui?c:blanc)),texte(x,253,nom,c,16)];
   }),texte(200,280,d&&g?'Double appui':d?'Appui droit seul':'Appui gauche seul',encre,18));
 },'Le double appui correspond ici aux intervalles de 0 à 10 % et de 50 à 60 % de chaque enjambée.'),'Position dans l’enjambée',0,100,55,n=>n+' % · '+(n<10||n>=50&&n<60||n===100?'Double appui':n<50?'Appui droit':'Appui gauche')),
 vue('Ralentissement','Lorsque la marche ralentit, le temps avec les deux pieds au sol peut augmenter. La comparaison illustre la part relative de l’enjambée, sans mesurer la durée en secondes.',()=>schema(241,
  [['Allure habituelle',10],['Allure ralentie',20]].map(([t,d],i)=>{
   const y=12+i*94;
   return [texte(19,y+18,t,bleu,17,'start'),rect(19,y+32,362,41,pale,6),[0,181].map(x=>rect(19+x,y+32,d*3.62,41,vert,4))];
  }),rect(22,206,21,21,vert,3),texte(51,223,'Double appui',vert,16,'start'),rect(212,206,21,21,pale,3,bleu),texte(241,223,'Appui unique',bleu,16,'start')),
 'Les deux phases de double appui s’allongent lors du ralentissement dans cet exemple.'));
planche('chute-sous-dural','Après un choc crânien, chercher une collection périphérique',
 doc('Scanner','sous-dural','Scanner axial du crâne. Les flèches désignent une zone spontanément dense au contact de la voûte, à droite sur l’image.','Suivre le bord interne de l’os. Une collection hyperdense en croissant refoule le cortex à droite de l’image, du côté gauche du patient selon la convention radiologique. Cette image illustre un hématome sous-dural. La densité varie avec le temps.'),
 ...[
  ['Récent','Une collection sous-durale récente est souvent plus dense que le parenchyme. Le contour suit la convexité interne du crâne. Examiner aussi la ligne médiane et la symétrie des ventricules.','#f1f3f6'],
  ['Plus ancien','Avec le temps la collection peut devenir de densité voisine, puis inférieure à celle du cerveau. Le contraste seul ne date pas la lésion. Des zones de densité différente peuvent coexister.','#42556a']
 ].map(([label,cap,teinte])=>vue(label,cap,()=>schema(267,
  ovale(136,129,117,120,'#364354'),ovale(136,129,110,113,'#edf4fa'),ovale(136,129,101,103,'#293849'),
  trait('M122 30C60 28 31 92 42 152C48 204 90 233 123 227Q212 214 205 125Q204 33 122 30Z','#5d6e7c',2,'#90a5b6'),
  trait('M142 32Q187 49 194 117Q202 190 151 225Q239 212 235 125Q235 48 142 32Z','#273c50',1.8,teinte),
  trait('M132 28Q111 114 130 225','#54687a',3),trait('M112 98Q123 104 114 134L102 168M134 98Q124 108 135 137L144 164','#36465a',9),
  ['M55 85Q80 82 96 66','M46 111Q66 104 80 114','M57 170Q78 154 86 177','M98 220Q107 194 94 189','M154 60Q152 83 180 89','M157 191Q156 170 183 164'].map(d=>trait(d,'#6d8190',3)),
  repere(216,112,252,77,'Collection',corail),repere(167,142,252,153,'Cerveau',bleu),repere(199,220,252,221,'Os',gris)),
  'Coupe schématique. Collection sous-durale en croissant, '+(teinte==='#f1f3f6'?'plus claire':'plus sombre')+' que le cerveau.')));
planche('chute-bassin','Lire les deux branches pubiennes sur le bassin de face',
 doc('Bassin de face','bassin','Prothèses des deux hanches et fractures des branches pubiennes supérieure et inférieure droites indiquées par des flèches.','Les prothèses captent le regard. Revenir à la symphyse au milieu, puis suivre les contours des deux trous obturateurs. Les flèches désignent une atteinte des branches supérieure et inférieure du côté droit du patient, à gauche sur le cliché.'),
 vue('Anneau pelvien','Schéma de situation. Les repères montrent les branches du pubis. Examiner également le sacrum et les articulations sacro-iliaques qui ferment l’anneau en arrière.',()=>schema(340,
  [0,1].map(i=>`<g transform="${i?'translate(400 0) scale(-1 1)':''}">`+
   trait('M176 116Q168 61 113 48Q57 37 35 66Q16 98 50 125Q69 139 71 170Q72 193 102 199Q116 244 139 271Q158 287 194 244L194 213Q159 203 147 166Q151 130 176 116Z','#986636',2.2,os)+
   trait('M92 76Q124 80 133 122Q113 146 99 133Q62 121 60 91','#d4a36a',3)+
   ovale(144,230,21,27,'#f2f7fa','#986636',2)+cercle(97,170,23,'#f2f7fa','#986636',5)+
   trait('M153 98Q139 136 153 160L194 171','#986636',3)+
   '</g>'),
  trait('M166 93Q201 84 234 93L234 127L201 183L166 127Z','#986636',2,'#ffcd90'),
  [0,1,2].map(j=>[cercle(185+j*4,111+j*18,3.8,'#a07247'),cercle(215-j*4,111+j*18,3.8,'#a07247')]),
  rect(195,216,10,26,'#d3a674',2),repere(201,105,234,32,'Sacrum',bleu),repere(166,212,73,230,'Sup.',corail,'start'),repere(147,264,76,290,'Inf.',corail,'start'),
  repere(200,224,234,302,'Symphyse',vert),texte(199,329,'Sup. et inf. · branches pubiennes',gris,15)),
 'Les deux branches pubiennes entourent le trou obturateur. La symphyse est médiane. Le sacrum ferme l’anneau en arrière.'));

planche('chute-horaires','Ce que l’on sait du temps passé au sol',
 ...[
 ['Personne seule','Le dernier contact habituel remonte à 18 h et la découverte à 22 h. La chute a pu se produire à tout moment entre les deux. Quatre heures représentent une borne supérieure, pas une durée prouvée.',false],
 ['Avec témoin','Le témoin a vu la chute à 21 h 30 et confirme que la personne n’a pas pu se relever. À la découverte par les secours à 22 h, la durée au sol est d’environ trente minutes.',true]
 ].map(([label,cap,vu])=>vue(label,cap,()=>schema(238,
  texte(16,26,'Dernier contact habituel',bleu,16,'start'),texte(382,26,'Découverte à 22 h',vert,16,'end'),
  trait('M28 34V104',bleu,2),trait('M370 34V104',vert,2),trait('M28 104H370',gris,3),
  rect(vu?327:28,93,vu?43:342,22,vu?corail:'#edd5ad',4),[0,1,2,3,4].map(i=>[cercle(28+85.5*i,104,4,encre),texte(28+85.5*i,139,(18+i)+' h',gris,15)]),
  vu?[repere(327,104,273,66,'Chute à 21 h 30',corail,'start')]:texte(198,70,'Heure de chute inconnue',or,16),
  rect(13,169,374,52,vu?clair:pale),texte(200,201,vu?'30 min au sol avant la découverte':'Au maximum 4 h, durée inconnue',vu?vert:bleu,17)),
  vu?'Chute observée à 21 h 30 et découverte à 22 h.':'Chute à un horaire inconnu entre 18 h et 22 h.')));
planche('chute-bifasciculaire','Deux ECG à une minute d’intervalle',
 doc('Tracés','bifasciculaire','Deux ECG successifs. Le bloc de branche droit persiste, tandis que la polarité des QRS en I et en II s’inverse.','Agrandir et comparer I, II, III et V1 aux mêmes endroits sur les deux enregistrements. En haut, les QRS sont surtout positifs en I, négatifs en II et III. En bas, ils deviennent négatifs en I et positifs dans les dérivations inférieures. Le bloc droit persiste.'),
 ...[
  ['Premier ECG','Bloc droit et hémibloc antérieur gauche. L’activation emprunte le faisceau postérieur gauche. Le schéma spatial simplifie les trois voies de conduction.',1],
  ['Second ECG','Bloc droit et hémibloc postérieur gauche sur le second tracé documenté. L’alternance sur deux ECG est un signal de gravité. Un axe droit isolé peut avoir d’autres causes.',2]
 ].map(([label,cap,b])=>vue(label,cap,()=>{
  const arc=(x,i)=>{
   const stop=i===0||i===b,c=stop?corail:vert,mark=200+(x-200)*.58;
   return [trait(`M200 86L${x} 208`,c,5,'none',stop?'8 7':''),
    stop?[cercle(mark,157,14,blanc,corail),trait(`M${mark-6} 151l12 12m0 -12l-12 12`,corail,3)]:fleche(200,86,x,208,c,3),
    texte(x,235,['Branche','Antérieur','Postérieur'][i],c,16),texte(x,255,['droite','gauche','gauche'][i],c,16)];
  };
  return schema(317,texte(200,28,'Faisceau de His',encre,18),trait('M200 36V86',encre,6),cercle(200,83,8,bleu),
    arc(57,0),arc(200,1),arc(340,2),rect(11,279,378,30,pale),texte(200,300,b===1?'Axe gauche sur le premier ECG':'Axe droit sur le second ECG',bleu,16));
 },'Bloc de branche droit et hémibloc '+(b===1?'antérieur':'postérieur')+' gauche.')));
planche('chute-bloc','Repérer la dissociation auriculoventriculaire',
 doc('Bande de rythme','bloc-complet','Deux dérivations simultanées d’une bande de rythme montrant des ondes P plus fréquentes que les complexes QRS.','Suivre les petites ondes atriales, en particulier sur la ligne haute, puis les grandes déflexions ventriculaires. L’intervalle apparent entre P et QRS change. Des ondes P peuvent se superposer aux autres complexes.'),
 ...[
  ['Conduction 1 pour 1','Schéma illustratif. Chaque dépolarisation atriale est suivie d’une dépolarisation ventriculaire après le même délai. Les marques représentent des instants, pas des amplitudes.',false],
  ['Bloc complet','Les deux rythmes se poursuivent de façon indépendante. Un rapprochement occasionnel entre P et QRS ne démontre pas une conduction. Comparer plusieurs intervalles successifs.',true]
 ].map(([t,cap,k])=>vue(t,cap,()=>schema(258,
  texte(17,26,'Activité atriale · P',bleu,17,'start'),trait('M22 74H380',gris,1.4),
  texte(17,159,'Activité ventriculaire · QRS',vert,17,'start'),trait('M22 211H380',gris,1.4),
  Array.from({length:7},(_,i)=>{
   const x=34+i*52;
   return [trait(`M${x-8} 74q8 -28 16 0`,bleu,3),trait(`M${x} 86V124`,bleu,2,'none','4 4'),k?'':fleche(x,88,x+16,124,gris,2)];
  }),Array.from({length:k?3:7},(_,i)=>{
   const x=k?70+i*134:50+i*52;
   return [trait(`M${x-10} 211l4 4l5 -41l5 51l5 -14`,vert,3),trait(`M${x} 119V133`,vert,4)];
  }),texte(200,247,k?'Rythmes indépendants':'Délai P–QRS constant',k?corail:vert,16)),
  k?'Dans cette fenêtre, sept P et trois QRS sans délai fixe.':'Sept ondes P et sept complexes QRS avec relation constante.')));
planche('chute-sol','Compression musculaire et risque rénal',
 vue('Mécanisme','Au sol, la compression prolongée altère le muscle. Le potassium expose à un risque électrique et la myoglobine contribue au risque rénal, particulièrement en cas d’hypovolémie.',()=>schema(309,
  rect(80,9,240,41,encre),texte(200,36,'Muscle comprimé',blanc,17),[0,1,2].map(j=>rect(43,72+j*12,314,9,'#cd8376',5)),
  [97,200,303].map(x=>fleche(x,50,x,68,corail)),[103,296].map((x,i)=>[fleche(x,108,x,137,i?bleu:corail),rect(x-91,146,182,48,i?pale:'#ffe3dd'),
  texte(x,176,i?'Myoglobine':'Potassium',i?bleu:corail,17),fleche(x,198,x,222,i?bleu:corail),rect(x-91,227,182,68,blanc),
  texte(x,255,i?'Atteinte rénale':'Risque rythmique',encre,16),texte(x,278,i?'Diurèse, créatinine':'Kaliémie, ECG',i?bleu:corail,16)])),
 'Le potassium libéré concerne le cœur et la myoglobine contribue à la souffrance rénale.'),
 vue('Évolution des CK','Exemple de cinétique non chiffrée. Les CK peuvent être encore basses au premier prélèvement et culminer entre 24 et 72 heures. L’évolution clinique, la kaliémie et le rein guident les décisions urgentes.',()=>schema(262,
  graphe('Créatine kinase','Temps depuis la lésion',254),
  rect(143,43,123,166,'#e1ebf7',4),trait('M41 198Q102 196 119 111T224 58Q276 92 302 143T370 191',bleu,4),
  texte(202,141,'Pic possible',bleu,16),texte(202,163,'24 à 72 h',bleu,16),cercle(54,197,6,corail,blanc),repere(54,197,50,91,'Début',corail,'end',15)),
  'Après la lésion, les CK peuvent culminer avec retard avant de diminuer.'));

planche('chute-pression','Comparer la pression debout à la valeur couchée',
 ...[
  ['Systolique',154,20,26,'La diastolique reste à 76 mmHg, contre 82 au repos. Faire varier la baisse systolique maintenue à une et trois minutes. Une baisse d’au moins 20 mmHg atteint le seuil classique.'],
  ['Diastolique',82,10,12,'La systolique est stable à 145 mmHg, contre 154 au repos. Une baisse diastolique persistante d’au moins 10 mmHg atteint à elle seule le seuil classique.']
 ].map(([label,base,seuil,initial,cap],k)=>reglage(vue(label,cap,n=>{
  const y=68+124*n/(seuil*2),c=n>=seuil?corail:vert;
  return schema(303,texte(15,26,label+' en mmHg',encre,17,'start'),
    [63,204,336].map(x=>trait(`M${x} 47V203`,'#cedeeb',1)),rect(22,130,356,74,'#fae4db',4),
    trait('M22 130H378',corail,2,'none','5 6'),
    trait(`M63 68L204 ${y}H336`,c,3.8),
    [63,204,336].map((x,i)=>[cercle(x,i?y:68,6,c,blanc,2),texte(x,i?y+(y>130&&y<169?25:-14):54,i?base-n:base,c,17),texte(x,227,['Couché','1 min','3 min'][i],encre,16)]),
    rect(12,245,376,48,c),texte(200,275,n>=seuil?'Seuil atteint · baisse ≥ '+seuil+' mmHg':'Baisse inférieure à '+seuil+' mmHg',blanc,16));
  },'Faire varier une baisse persistante. Le fond saumon correspond à la zone où le seuil est atteint.'),'Baisse maintenue debout',0,2*seuil,initial,n=>n+' mmHg · '+(base-n)+' debout, '+(n>=seuil?'seuil atteint':'sous le seuil'))));
planche('marche-traces','Ce que montrent les empreintes vues de dessus',
 ...[
  ['Pas réguliers','Parcourir la rangée de gauche à droite. Observer l’alternance, l’écartement latéral et la différence entre un pas et une enjambée.',[36,100,164,228,292,356],[78,137,78,137,78,137],[0,0,0,0,0,0]],
  ['Petits pas','Les deux pieds progressent peu à chaque pas. Compléter par l’observation du ballant des bras, du démarrage, du demi-tour et d’éventuels blocages.',[36,72,108,144,180,216,252,288,324,360],[86,128,86,128,86,128,86,128,86,128],[0,0,0,0,0,0,0,0,0,0]],
  ['Base élargie','Les appuis sont écartés et la longueur des pas varie. L’examen sensitif, la coordination et les conditions visuelles aident à préciser le mécanisme.',[36,107,153,232,272,356],[58,149,47,169,72,156],[3,12,-10,8,-11,3]],
  ['Asymétrie','Lorsqu’un pied douloureux reste peu de temps au sol, le pas opposé est souvent écourté. Les seules empreintes ne permettent pas d’en identifier la cause.',[40,119,150,229,260,339],[78,137,78,137,78,137],[0,0,0,0,0,0]]
 ].map(([t,cap,xs,ys,angle],j)=>vue(t,cap,()=>schema(248,
   fleche(23,22,374,22,gris,2),trait('M18 106H380','#b5c8d3',1.4,'none','6 6'),
   xs.map((x,i)=>{
    const y=ys[i],c=i%2?vert:bleu;
    return `<g transform="translate(${x} ${y}) rotate(${angle[i]}) scale(1 ${i%2?-1:1})">`+
     trait('M-17 8C-29 5 -28 -8 -19 -9C-10 -11 -6 -5 1 -11C18 -24 32 -9 24 6Q18 19 6 13Q-7 6 -17 8Z',c,1.9,c)+cercle(17,-6,3,blanc)+'</g>';
   }),
   j===0?[trait('M36 162V178H164V162',bleu,2),texte(100,198,'Enjambée',bleu,16),trait('M228 162V178H292V162',vert,2),texte(260,198,'Pas',vert,16)]:[],
   cercle(59,228,7,bleu),texte(75,233,'Pied gauche',bleu,15,'start'),cercle(234,228,7,vert),texte(250,233,'Pied droit',vert,15,'start')),
   t+'. Empreintes alternées du pied gauche et du pied droit.')));
planche('marche-tug','Observer les quatre temps du Timed Up and Go',
 vue('Parcours','La personne se lève, parcourt trois mètres, fait demi-tour, revient et se rassoit. Le chronomètre part au signal et s’arrête lorsque la personne est de nouveau assise. Assurer la sécurité tout au long du test.',()=>schema(268,
  trait('M63 56V37H336V56',encre,2.4),texte(201,26,'3 mètres',encre,18),rect(11,95,71,91,'#bfcdd5',14),
  rect(13,96,13,89,gris,6),rect(19,95,67,13,gris,6),rect(19,173,67,13,gris,6),
  fleche(82,121,312,121,bleu,4),trait('M312 121Q374 121 374 148Q374 176 311 176',bleu,4),
  fleche(311,176,98,176,vert,4),cercle(336,149,13,'#fee6c2',or),cercle(336,149,6,or),
  texte(16,79,'1 · Lever',bleu,17,'start'),texte(198,100,'2 · Aller',bleu,17),texte(378,79,'3 · Demi-tour',or,16,'end'),
  texte(202,213,'4 · Retour et assise',vert,17),texte(200,251,'Aide habituelle et allure confortable',gris,16)),
 'Une chaise puis un repère à trois mètres. Aller, demi-tour, retour et assise.'),
 vue('Lecture clinique','Conserver les conditions du test pour comparer les visites. Un même temps peut correspondre à des difficultés très différentes.',()=>pile([
  ['Lever','Plusieurs essais ou appui des bras ?',bleu],
  ['Marche','Pieds dégagés et trajectoire stable ?',vert],
  ['Demi-tour','Blocage ou recherche d’un support ?',or],
  ['Assise','Descente contrôlée ou brusque ?',violet]
 ])));
const vitesseMarche=n=>(4/n).toFixed(2).replace('.',',');
planche('marche-vitesse','Passer d’une durée à une vitesse de marche',
 reglage(vue('Quatre mètres','Pour le même trajet chronométré de quatre mètres à allure habituelle, la vitesse diminue quand le temps augmente. Le repère de 0,8 m/s est une aide à l’évaluation. Décrire le protocole et le contexte.',n=>schema(248,
  texte(17,26,'Distance parcourue en mètres',encre,16,'start'),
  [0,1,2,3,4].map(i=>[trait(`M${32+i*84} 45V82`,bleu,2),texte(32+i*84,103,i,bleu,16)]),
  fleche(32,64,368,64,bleu,3),texte(200,138,'4 m ÷ '+String(n).replace('.',',')+' s = '+vitesseMarche(n)+' m/s',encre,20),
  rect(30,164,340,19,'#d7e6ea',5),rect(30,164,340*2/n,19,n>5?or:vert,5),trait('M166 155V198',corail,2.8),
  texte(166,220,'0,8 m/s',corail,16)), 'La vitesse vaut la distance divisée par le temps. Avec un temps de cinq secondes, la vitesse est de 0,8 mètre par seconde.'),
 'Temps pour parcourir 4 mètres',2,12,5,n=>String(n).replace('.',',')+' s · '+vitesseMarche(n)+' m/s',.5));
planche('chute-projet','Retrouver les sorties et surveiller les récidives',
 ...[
  ['Restriction','Les chutes se raréfient, mais la personne ne sort plus. Rechercher la peur, une douleur résiduelle, un obstacle ou une aide indisponible.',[5,3,1,0]],
  ['Reprise','Les chutes diminuent aussi dans ce second exemple, alors que le nombre de sorties se rétablit. Vérifier également l’assistance nécessaire et le ressenti.',[5,3,4,6]]
 ].map(([t,cap,d])=>vue(t,cap,()=>schema(262,
  texte(16,26,'Nombre par semaine · exemple',gris,16,'start'),trait('M20 183H380',gris,2),
  d.map((v,i)=>{
    const x=42+i*90,c=i===0?2:i===1?1:0;
    return [rect(x,183-v*21,28,v*21,bleu,3),texte(x+14,175-v*21,v,bleu,16),rect(x+34,183-c*21,28,c*21,corail,3),texte(x+48,175-c*21,c,corail,16),texte(x+31,206,'S'+(i+1),encre,16)];
  }),rect(73,228,20,20,bleu,3),texte(105,244,'Sorties',bleu,16,'start'),rect(225,228,20,20,corail,3),texte(257,244,'Chutes',corail,16,'start')),
  'Les chutes passent de deux à zéro. Les sorties évoluent de '+d[0]+' à '+d[3]+' par semaine.')));


})(Planches);
