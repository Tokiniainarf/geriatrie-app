/* Même catalogue que l’édition personnelle. Seuls les identifiants des outils
   ouverts ou épinglés sont conservés sur l’appareil, jamais les résultats. */
const CALCULATEURS=(()=>{
 const defs=new Map(CatalogueScores.map(item=>[item.id,{...item}]));
 const seq=(max,min=0)=>Array.from({length:max-min+1},(_,i)=>min+i);
 const fr=x=>x.toLocaleString('fr-FR',{maximumFractionDigits:2});
 const sum=a=>a.reduce((s,n)=>s+n,0);
 const value=(label,min,max,integer=false)=>({label,min,max,integer});
 const choose=(label,choices)=>({label,choices:choices.map(o=>Array.isArray(o)?o:[o,fr(o)])});
 const range=(label,max,min=0)=>choose(label,seq(max,min));
 const yes=(label,w=1)=>choose(label,[[0,'Non'],[w,'Oui']]);
 const steps=(label,...descriptions)=>choose(label,descriptions.map((s,i)=>[i,s]));
 const result=(score,explanation)=>({score,explanation});
 const limited=(score,max)=>fr(score)+' / '+max;
 function add(id,nom,usage,fields,compute,options={}){
   const model=defs.get(id);
   if(!model||model.nom)throw Error('Catalogue des scores · '+id);
   if(typeof fields==='string'){
     const names=fields.split('|');
     if(names.length!==model.points?.length)throw Error('Barème à contrôler · '+id);
     fields=names.map((label,i)=>choose(label,model.points[i]));
     options.grid=true;
   }
   Object.assign(model,{nom,usage,fields,compute,automatic:!!fields.length,...options});
 }
 function points(id,nom,usage,fields,max,interpret,extra={}){
   add(id,nom,usage,fields,v=>{
     const total=sum(v);
     return result(limited(total,max),typeof interpret==='function'?interpret(total,v):interpret);
   },extra);
 }
 const weighted=(id,names)=>names.split('|').map((name,i)=>yes(name,defs.get(id).weights[i]));
 const scoreFields=(names,max)=>names.split('|').map(n=>range(n,max));
 const formLink=(name,url)=>({source:[name,url]});
 const grid={grid:true};
 const mna=formLink('Formulaires MNA officiels','https://www.mna-elderly.com/mna-forms');
 const skin=formLink('AHRQ · Prévention des escarres','https://www.ahrq.gov/patient-safety/settings/hospital/resource/pressureulcer/tool/pu7b.html');
 const sepsis=formLink('SCCM · Définitions du sepsis','https://www.sccm.org/clinical-resources/sepsis-definitions');
 const wells=formLink('NICE · Maladie thromboembolique','https://www.nice.org.uk/guidance/ng158/chapter/Recommendations');
 const stroke=formLink('ESC · Risque thromboembolique','https://esc365.escardio.org/journal/84129');
 const mobility=formLink('CDC · STEADI','https://www.cdc.gov/steadi/hcp/clinical-resources/');
 const delirium=formLink('4AT · Aide à la cotation','https://www.the4at.com/userguide');
 const cognition='Résultat à interpréter selon la langue, le niveau scolaire, les déficits sensoriels et les conditions du test. Une évaluation clinique reste nécessaire.';
 const mood='Un entretien clinique est indispensable. Évaluer directement le risque suicidaire, quel que soit le total.';
 const pain='Comparer avant et après le soin. Rechercher la cause et réévaluer après intervention.';
 const activity='Préciser le niveau habituel et les aides réellement nécessaires. Un total bas traduit une plus grande dépendance.';
 const prevention='Individualiser la décharge, la mobilisation, la surveillance cutanée et les apports. Un score seul ne permet pas de choisir le pansement.';

 // Les résultats déjà établis peuvent être rapprochés sans les additionner.
 const egs=[['ADL',6],['IADL abrégées',4],['GIR',6,1],['MMSE',30],['Mini GDS',4],['Tinetti complet',28],['Fried',5],['CFS',9,1],['MNA-SF',14]];
 add('egs','EGS','Évaluation gériatrique standardisée',[
   ...egs.map(([name,max,min])=>range(name,max,min)),yes('Difficulté visuelle'),yes('Difficulté auditive'),yes('Problème bucco-dentaire')
 ].map(f=>({...f,optional:true})),v=>{
   const info=v.map((n,i)=>n==null?'':i<egs.length?egs[i][0]+' '+limited(n,egs[i][1]):['Vision','Audition','Santé bucco-dentaire'][i-egs.length]+(n?' à explorer':' sans plainte rapportée')).filter(Boolean);
   return result('Synthèse par domaine',info.join(' · ')+'. Compléter par les priorités de la personne, l’environnement, les traitements et le plan de suivi.');
 },{hint:'Saisis les résultats disponibles. Les domaines de l’EGS ne donnent pas de note globale.',action:'Faire la synthèse'});
 points('mms','MMSE · MMS','Fonctions cognitives et orientation',[range('Orientation',10),range('Enregistrement',3),range('Attention',5),range('Rappel',3),range('Langage et construction',9)],30,cognition,{...grid,...formLink('MMSE · Éditeur du test','https://www.parinc.com/')});
 add('moca','MoCA','Dépistage des troubles cognitifs',[
   range('Visuospatial et exécutif',5),range('Dénomination',3),range('Attention',6),range('Langage',3),range('Abstraction',2),range('Rappel',5),range('Orientation',6),yes('Correction scolaire de 1 point applicable à cette version')
 ],v=>result(limited(Math.min(30,sum(v)),30),cognition),{...grid,...formLink('MoCA · Test et formation','https://mocacognition.com/')});
 for(const n of [15,30])points('gds'+n,'GDS-'+n,'Dépression chez la personne âgée · '+(n===15?'forme courte':'forme longue'),[value('Réponses cotées à 1 point',0,n,true)],n,mood,{...grid,...formLink('Stanford · Geriatric Depression Scale','https://web.stanford.edu/~yesavage/GDS.html')});
 add('cam','CAM','Repérage d’un syndrome confusionnel',[
   yes('Début aigu ou fluctuations'),yes('Inattention'),yes('Pensée désorganisée'),yes('Niveau de conscience altéré')
 ],([a,b,c,d])=>result(a&&b&&(c||d)?'CAM positive':'Critères incomplets pour une CAM positive','Les deux premiers critères et au moins un des deux derniers doivent être présents. Une modification aiguë impose une évaluation rapide.'));
 points('adl','ADL · Katz','Autonomie pour les activités de base','Hygiène|Habillage|Toilettes|Transferts|Continence|Alimentation',6,activity,{hint:'Version binaire. Cote 1 si autonome et 0 si dépendant selon la grille.'});
 points('iadl','IADL · Lawton','Activités instrumentales du quotidien','Téléphone|Courses|Préparation des repas|Entretien du logement|Linge|Transports|Médicaments|Budget',8,activity,{hint:'Version à huit domaines. Cote 1 si autonome et 0 si dépendant selon la grille.'});
 add('aggir','AGGIR · GIR','Estimation du groupe iso-ressources','Cohérence|Orientation|Toilette|Habillage|Alimentation|Élimination|Transferts|Mobilité intérieure|Mobilité extérieure|Communication à distance'.split('|').map(label=>choose(label,[[1,'A'],[2,'B'],[3,'C']])),v=>{
   const r=FormulesScores.aggir(0,v);return result(r.total,r.desc);
 },{hint:'Reporte les codes finaux de la grille AGGIR. A pour une activité réalisée seul, spontanément, totalement, habituellement et correctement. C si la personne ne la réalise pas seule. B dans les autres cas.',...formLink('Code de l’action sociale et des familles · Annexe 2-2','https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000019325260/')});
 const six='Apports|Poids|Mobilité|Affection aiguë ou stress|État neuropsychique|IMC';
 points('mna_sf','MNA-SF','Dépistage de la dénutrition',six.replace('|IMC','|IMC ou mollet'),14,s=>['Zone de dénutrition','Risque de dénutrition','Dépistage rassurant'][s<8?0:s<12?1:2]+'. Confronter à la trajectoire pondérale et aux critères diagnostiques de la HAS.',mna);
 points('mna_complet','MNA complet','Évaluation nutritionnelle',six+'|Lieu de vie|Traitements|Peau|Repas|Protéines|Fruits et légumes|Boissons|Aide aux repas|Perception des apports|Santé perçue|Bras|Mollet',30,s=>(s<17?'Zone de dénutrition':s<24?'Risque de dénutrition':'Statut nutritionnel satisfaisant selon la grille')+'. Compléter par les critères diagnostiques de la HAS.',mna);
 points('braden','Braden','Risque d’escarre · 6 domaines','Perception sensorielle|Humidité|Activité|Mobilité|Nutrition|Friction et cisaillement',23,s=>(s<=9?'Risque très élevé. ':s<=12?'Risque élevé. ':s<=14?'Risque modéré. ':s<=18?'Risque présent. ':'Au-dessus du seuil usuel de risque. ')+prevention,skin);
 points('norton','Norton','Risque d’escarre · 5 domaines','État physique|État mental|Activité|Mobilité|Continence',20,'Le risque augmente quand le total diminue. '+prevention,skin);
 points('tinetti','Tinetti · POMA','Équilibre assis et debout · sous-score seul','Assise|Lever|Essais|Stabilité initiale|Station debout|Résistance à la poussée|Yeux fermés|Rotation|Retour assis',16,'Partie équilibre seule. La partie marche est nécessaire pour le score complet sur 28.');
 points('bbs','Berg · BBS','Équilibre fonctionnel',Array.from({length:14},(_,i)=>'Épreuve '+(i+1)).join('|'),56,'Plus le score est bas, plus les difficultés d’équilibre sont importantes. Compléter l’évaluation du risque de chute.');
 points('algoplus','ALGOPLUS','Douleur aiguë en cas de communication difficile',[range('Nombre de domaines positifs',5)],5,s=>(s>=2?'Douleur probable. ':'Une douleur reste possible. ')+pain,{...grid,...formLink('Collectif Doloplus','https://www.doloplus.fr/')});
 points('doloplus','DOLOPLUS-2','Douleur prolongée · observation',[range('Somatique',15),range('Psychomoteur',6),range('Psychosocial',9)],30,s=>(s>=5?'Douleur probable. ':'Un score bas ne permet pas d’écarter la douleur. ')+pain,{...grid,...formLink('Collectif Doloplus','https://www.doloplus.fr/')});
 points('ecpa','ECPA','Douleur avant et pendant les soins',[value('Avant le soin',0,16,true),value('Pendant le soin',0,16,true)],32,pain,grid);
 add('eva_en','EVA · EN','Autoévaluation de la douleur',[steps('Échelle','EN sur 10','EVA en mm sur 100'),value('Mesure',0,100,true)],([eva,v])=>!eva&&v>10?null:result(limited(v,eva?100:10),pain));
 add('cha2ds2vasc','CHA₂DS₂-VASc','Fibrillation atriale · risque thromboembolique',[
   yes('Insuffisance cardiaque'),yes('Hypertension artérielle'),steps('Âge','Moins de 65 ans','65 à 74 ans','75 ans ou plus'),yes('Diabète'),yes('Antécédent d’AVC, AIT ou embolie artérielle',2),yes('Maladie vasculaire'),yes('Sexe féminin')
 ],v=>result(limited(sum(v),9),'CHA₂DS₂-VA sans le critère de sexe (ESC 2024) = '+limited(sum(v.slice(0,-1)),8)+'. Le contexte clinique et les contre-indications guident la décision.'),stroke);
 points('hasbled','HAS-BLED','Fibrillation atriale · risque hémorragique',weighted('hasbled','PAS non contrôlée > 160 mmHg|Atteinte rénale selon la grille|Atteinte hépatique selon la grille|Antécédent d’AVC|Saignement ou prédisposition|INR labile sous AVK|Âge > 65 ans|Antiagrégant ou AINS|Alcool excessif selon la grille'),9,'Corriger les facteurs modifiables et organiser le suivi. Ce total ne justifie pas à lui seul de renoncer à une anticoagulation.');
 add('grace','GRACE','Syndrome coronarien aigu',[],null,formLink('Ouvrir le calculateur GRACE','https://www.mdcalc.com/calc/1099/grace-acs-risk-mortality-calculator'));
 const classes=['I','II','III','IV'];
 function classify(id,title,info,labels){
   add(id,title,info,[steps('Présentation clinique',...labels)],([i])=>result(title+' '+classes[i],labels[i]));
 }
 classify('killip','Killip','Insuffisance cardiaque à la phase aiguë d’un infarctus',['Sans signe clinique d’insuffisance cardiaque','Signes de congestion sans œdème aigu pulmonaire franc','Œdème aigu pulmonaire','Choc cardiogénique']);
 classify('nyha','NYHA','Limitation fonctionnelle cardiaque',['Activité habituelle sans symptôme','Gêne pour les efforts habituels','Gêne pour des efforts légers, pas au repos','Symptômes au repos ou au moindre effort']);
 points('curb65','CURB-65','Pneumonie communautaire à l’hôpital',weighted('curb65','Confusion récente ou AMT ≤ 8|Urée > 7 mmol/L|Fréquence respiratoire ≥ 30/min|PAS < 90 ou PAD ≤ 60 mmHg|Âge ≥ 65 ans'),5,s=>'Risque de mortalité '+(s>=3?'élevé':s===2?'intermédiaire':'faible')+'. Tenir compte de l’oxygénation, des comorbidités et des signes de gravité.',formLink('NICE · Pneumonie','https://www.nice.org.uk/guidance/ng250/chapter/Recommendations'));
 add('psi_port','PSI · PORT','Pneumonie communautaire · score de Fine',[
   value('Âge en années',18,120,true),yes('Sexe féminin',-10),yes('Résidence en institution',10),
   yes('Cancer actif ou récent selon la grille',30),yes('Maladie hépatique',20),yes('Insuffisance cardiaque',10),yes('Maladie cérébrovasculaire',10),yes('Maladie rénale',10),
   yes('Trouble de conscience',20),yes('Fréquence respiratoire ≥ 30/min',20),yes('PAS < 90 mmHg',20),yes('Température < 35 °C ou ≥ 40 °C',15),yes('Fréquence cardiaque ≥ 125/min',10),
   yes('pH artériel < 7,35',30),yes('Urée ≥ 11 mmol/L',20),yes('Natrémie < 130 mmol/L',20),yes('Glycémie ≥ 13,9 mmol/L',10),yes('Hématocrite < 30 %',10),yes('PaO₂ < 60 mmHg ou SpO₂ < 90 %',10),yes('Épanchement pleural',10)
 ],v=>{
   const s=sum(v),first=v[0]<=50&&!v.slice(3,13).some(Boolean);
   return result(first?'Classe I':'Classe '+(s<=70?'II':s<=90?'III':s<=130?'IV':'V')+' · '+s+' points','La classe I relève du tri clinique initial. Les autres classes reposent sur la somme pondérée. Évaluer toute anomalie grave indépendamment de la classe.');
 },formLink('MSD · PSI chez l’adulte','https://www.msdmanuals.com/professional/multimedia/clinical-calculator/community-acquired-pneumonia-severity-index-psi-for-adults'));
 const vte='Suivre la filière diagnostique. Un score de probabilité ne confirme ni n’exclut à lui seul la thrombose.';
 add('wells_ep','Wells · EP','Probabilité clinique d’embolie pulmonaire',weighted('wells_ep','Signes cliniques de TVP|EP plus probable que le diagnostic alternatif|Fréquence cardiaque > 100/min|Immobilisation prolongée ou chirurgie récente selon la grille|Antécédent de TVP ou EP|Hémoptysie|Cancer traité depuis moins de six mois, actif ou palliatif'),v=>result(fr(sum(v))+' points',(sum(v)>4?'EP probable. ':'EP peu probable. ')+vte),wells);
 add('wells_tvp','Wells · TVP','Probabilité clinique de thrombose veineuse profonde',weighted('wells_tvp','Cancer actif selon la grille|Parésie, paralysie ou plâtre récent de jambe|Alitement ≥ 3 jours ou chirurgie majeure sous anesthésie dans les 12 semaines|Douleur sur un trajet veineux profond|Gonflement de toute la jambe|Différence de tour de mollet ≥ 3 cm|Godet limité au côté atteint|Collatérales superficielles non variqueuses|TVP antérieure documentée|Autre cause au moins aussi probable'),v=>result(sum(v)+' points',(sum(v)>=2?'TVP probable. ':'TVP peu probable. ')+vte),wells);
 points('geneva_ep','Genève révisé','Probabilité clinique d’embolie pulmonaire',[
   yes('Âge > 65 ans'),yes('TVP ou EP antérieure',3),yes('Fracture ou chirurgie dans le dernier mois',2),yes('Cancer actif ou en rémission depuis moins d’un an',2),yes('Douleur unilatérale de jambe',3),yes('Hémoptysie',2),choose('Fréquence cardiaque',[[0,'< 75/min'],[3,'75 à 94/min'],[5,'≥ 95/min']]),yes('Douleur veineuse profonde à la palpation avec œdème unilatéral',4)
 ],22,s=>'Probabilité '+(s<=3?'faible':s<=10?'intermédiaire':'élevée')+' à trois niveaux. '+vte);
 points('qsofa','qSOFA','Infection suspectée · risque d’évolution défavorable',weighted('qsofa','Fréquence respiratoire ≥ 22/min|Conscience altérée|Pression systolique ≤ 100 mmHg'),3,s=>(s>=2?'Risque accru. Évaluation urgente. ':'Un score bas n’exclut pas un sepsis. ')+'Ne pas utiliser seul pour le dépistage.',sepsis);
 points('sofa','SOFA classique','Défaillances d’organes · six fonctions','Respiration|Coagulation|Foie|Circulation|Neurologie|Rein',24,'Comparer au niveau basal. Une hausse aiguë d’au moins 2 points en lien avec une infection évoque un sepsis.',sepsis);
 add('news2','NEWS2','Adulte · dégradation aiguë · échelle 1',[
   value('Respirations par minute',0,120,true),value('SpO₂ en %',0,100,true),yes('Oxygène supplémentaire',2),value('PAS en mmHg',0,350,true),value('Pouls par minute',0,300,true),yes('Confusion nouvelle ou vigilance altérée',3),value('Température en °C',20,49)
 ],([r,o,a,p,h,c,t])=>{
   const v=[r<=8||r>=25?3:r<=11?1:r<=20?0:2,o<=91?3:o<=93?2:o<=95?1:0,a,p<=90||p>=220?3:p<=100?2:p<=110?1:0,h<=40||h>=131?3:h<=50?1:h<=90?0:h<=110?1:2,c,t<=35?3:t<=36?1:t<=38?0:t<=39?1:2];
   const {total,max,desc}=FormulesScores.news2(sum(v),v);
   return result(limited(total,max),desc+' Points par paramètre dans l’ordre de saisie — '+v.join(' · ')+'.');
 },{hint:'Échelle 1 uniquement. Si l’échelle 2 est prescrite pour une insuffisance respiratoire hypercapnique confirmée, utiliser la grille correspondante.',...formLink('Royal College of Physicians · NEWS2','https://www.rcp.ac.uk/resources/national-early-warning-score-news-2/')});
 points('glasgow','Glasgow · GCS','Évaluation de la conscience','Ouverture oculaire|Réponse verbale|Réponse motrice',15,(n,[e,v,m])=>'E'+e+' V'+v+' M'+m+'. Préciser les facteurs limitants et surveiller l’évolution.',{hint:'Utilise les meilleures réponses mesurées. Si une composante est non testable, note NT et ne calcule pas le total.',...formLink('Glasgow Coma Scale','https://www.glasgowcomascale.org/')});
 add('charlson','Charlson','Comorbidités · indice ajusté sur l’âge',[
   steps('Âge','< 50 ans','50–59 ans','60–69 ans','70–79 ans','≥ 80 ans'),
   ...'Infarctus|Insuffisance cardiaque|Atteinte artérielle périphérique|Maladie cérébrovasculaire|Démence|Maladie pulmonaire chronique|Connectivite|Ulcère gastroduodénal'.split('|').map(s=>yes(s)),
   choose('Atteinte hépatique',[[0,'Non'],[1,'Légère'],[3,'Modérée à sévère']]),steps('Diabète','Non','Sans complication','Avec atteinte d’organe'),
   yes('Hémiplégie',2),yes('Maladie rénale modérée ou sévère',2),choose('Tumeur solide',[[0,'Non'],[2,'Localisée selon la grille'],[6,'Métastatique']]),yes('Leucémie',2),yes('Lymphome',2),yes('Sida',6)
 ],v=>result(sum(v)+' points','Sans l’âge, '+sum(v.slice(1))+' points. Une charge de comorbidités élevée ne prédit pas à elle seule le devenir individuel.'));
 points('child_pugh','Child-Pugh','Sévérité de la cirrhose','Encéphalopathie|Ascite|Bilirubine|Albumine|Coagulation (TP ou INR)',15,s=>'Classe '+(s<=6?'A':s<=9?'B':'C')+'. Utilise une seule version de la grille pour les cinq domaines.');
 add('meld','MELD-Na','Hépatopathie · formule historique de 2016',[
   value('Bilirubine en mg/dL',0.01,150),value('INR',0.1,50),value('Créatinine en mg/dL',0.01,50),value('Sodium en mmol/L',80,200),yes('Dialyse selon les critères OPTN de cette formule')
 ],([b,i,c,n,d])=>{
   const ln=x=>Math.log(Math.max(x,1));
   const base=Math.min(40,Math.max(6,Math.round(3.78*ln(b)+11.2*ln(i)+9.57*ln(d?4:Math.min(c,4))+6.43)));
   const diff=137-Math.max(125,Math.min(137,n));
   return result('MELD-Na '+(base<=11?base:Math.min(40,Math.round(base+(1.32-.033*base)*diff))),'MELD initial de '+base+'. Pour une décision de transplantation, consulter le centre spécialisé.');
 },{hint:'Ancienne formule de révision, distincte du MELD 3.0. Vérifie les unités avant de calculer.'});
 points('nihss','NIHSS','AVC · sévérité du déficit neurologique','Vigilance|Questions|Ordres|Regard|Champ visuel|Face|Bras gauche|Bras droit|Jambe gauche|Jambe droite|Coordination|Sensibilité|Langage|Articulation|Négligence',42,'Toute suspicion d’AVC justifie l’alerte immédiate de la filière dédiée, même pour un score nul.',{hint:'Reporte les cotations obtenues avec la grille NIHSS. En présence d’un item non testable, se référer au protocole complet.'});

 add('tug','Timed Up and Go · TUG','Marche, équilibre et risque de chute',[value('Durée en secondes',0.1,120)],([t])=>{
   const r=FormulesScores.tug({tug_time:t});return result(fr(t)+' s',r.interp);
 },{...mobility,hint:'Chronomètre le lever, la marche sur 3 m, le demi-tour, le retour et la position assise. Sécurise le parcours et note l’aide habituelle.'});
 points('sppb','SPPB','Performance physique des membres inférieurs','Équilibre|Marche|Levers de chaise',12,'Un résultat ≤ 8 indique une performance basse selon EWGSOP2. Interpréter avec la force et la masse musculaires.');
 points('barthel','Barthel','Indépendance fonctionnelle','Repas|Bain|Soins personnels|Habillage|Selles|Urines|WC|Transferts|Déplacement|Escaliers',100,activity);
 points('fab','FAB · BREF','Fonctions exécutives','Concepts|Fluence|Programmation|Interférences|Inhibition|Autonomie vis-à-vis du milieu',18,cognition);
 const np=Array.from({length:12},(_,i)=>choose('Domaine '+(i+1),[0,1,2,3,4,6,8,9,12]));
 points('npi','NPI','Symptômes neuropsychiatriques',np,144,'Évaluer séparément le retentissement pour l’aidant. Rechercher un facteur déclenchant en cas de changement aigu.',{hint:'Pour chaque domaine de la grille NPI à 12 domaines, reporte le produit fréquence × gravité. Un symptôme absent vaut 0.'});
 add('cdr','CDR','Stade clinique des troubles cognitifs','Cotation globale établie',([s])=>result('CDR '+fr(s),({0:'Aucune atteinte cotée',0.5:'Atteinte incertaine ou très légère',1:'Atteinte légère',2:'Atteinte modérée',3:'Atteinte sévère'})[s]+'. Cette cotation est distincte de la somme des cases.'),{hint:'Utilise le stade global déterminé avec la grille CDR et son algorithme.'});
 points('phq9','PHQ-9','Symptômes dépressifs',scoreFields('Item 1|Item 2|Item 3|Item 4|Item 5|Item 6|Item 7|Item 8|Item 9',3),27,(s,v)=>(v[8]?'Évaluer immédiatement la sécurité et le risque suicidaire. ':'')+'Symptômes '+['minimes','légers','modérés','modérément sévères','sévères'][Math.min(4,Math.floor(s/5))]+'. '+mood,grid);
 points('four_at','4AT','Confusion aiguë et troubles cognitifs','Vigilance|Orientation|Attention|Changement aigu ou fluctuant',12,s=>(s>=4?'Syndrome confusionnel possible. Évaluation clinique rapide.':s?'Trouble cognitif possible.':'Un résultat nul n’exclut pas un syndrome confusionnel.')+' Comparer à l’état habituel avec l’entourage.',delirium);
 add('frax','FRAX®','Risque de fracture à 10 ans',[],null,formLink('Ouvrir FRAX® et choisir le pays','https://fraxplus.org/fr/calculation-tool/'));
 points('nrs2002','NRS-2002','Risque nutritionnel à l’hôpital',[range('Dégradation nutritionnelle',3),range('Sévérité de la maladie',3),yes('Âge ≥ 70 ans')],7,s=>s>=3?'Risque nutritionnel. Établir un plan adapté.':'Réévaluer chaque semaine et en cas de changement clinique.',grid);
 points('dn4','DN4','Composante neuropathique de la douleur',[range('Points à l’entretien',7),range('Points à l’examen',3)],10,s=>(s>=4?'Composante neuropathique probable. ':'Le résultat ne suffit pas à exclure une composante neuropathique. ')+pain,grid);
 points('psqi','PSQI','Qualité du sommeil','Qualité ressentie|Endormissement|Durée|Efficacité|Perturbations|Traitements|Retentissement diurne',21,s=>s>5?'Qualité du sommeil altérée à explorer.':'Un score bas ne permet pas d’écarter un trouble du sommeil.');
 add('ramsay','Ramsay','Profondeur de sédation','Niveau relevé',([s])=>result('Ramsay '+s+' / 6',['Agitation','Éveil calme','Réponse aux consignes','Réaction vive au stimulus','Réaction lente au stimulus','Aucune réaction au stimulus'][s-1]+'. Confronter à l’objectif de sédation et contrôler la respiration.'));
 add('acb','ACB','Charge anticholinergique',[1,2,3].map(n=>value('Nombre de traitements cotés '+n,0,50,true)),([a,b,c])=>result((a+2*b+3*c)+' points','Analyser les effets indésirables, les interactions et les alternatives. Toute modification nécessite une revue clinique.'),{hint:'Utilise la même liste ACB pour toutes les molécules. Compte chaque traitement une seule fois et saisis 0 pour une catégorie vide.',...formLink('ACB Calculator · Vérifier une molécule','https://www.acbcalc.com/')});
 add('sarcopenie','Sarcopénie · EWGSOP2','Force, masse et performance musculaires',[
   steps('Force musculaire','Conservée','Basse','Non mesurée'),steps('Quantité ou qualité musculaire','Conservée','Basse','Non mesurée'),steps('Performance physique','Conservée','Basse','Non mesurée')
 ],([f,m,p])=>result(f===2?'Mesurer la force':!f?'Force conservée':m!==1?'Sarcopénie probable':p===1?'Sarcopénie sévère':'Sarcopénie confirmée','La force basse définit la probabilité. Une masse ou qualité musculaire basse la confirme. Une performance basse indique ensuite une forme sévère.'),{hint:'Force basse si préhension < 27 kg chez l’homme ou < 16 kg chez la femme, ou cinq levers de chaise en plus de 15 s. Une vitesse ≤ 0,8 m/s traduit une performance basse.',...formLink('EWGSOP2 · Consensus européen','https://academic.oup.com/ageing/article/48/1/16/5126243')});
 points('audit','AUDIT','Consommation d’alcool · questionnaire complet',Array.from({length:10},(_,i)=>'Item '+(i+1)).join('|'),40,'Interpréter selon le contexte. Évaluer les interactions, le risque de chute et le risque de sevrage.');
 points('cage','CAGE · DETA','Repérage d’un mésusage d’alcool',[range('Réponses positives',4)],4,s=>(s>=2?'Repérage positif. ':'Un score bas ne suffit pas à écarter un mésusage. ')+'Préciser les consommations et leurs conséquences.',grid);
 points('g8','G8','Dépistage en oncogériatrie','Alimentation|Poids|Mobilité|Neuropsychologie|IMC|Traitements|Santé perçue|Âge',17,s=>s<=14?'Évaluation gériatrique approfondie à proposer.':'Poursuivre l’évaluation si la situation clinique le justifie.');
 points('lequesne','Lequesne','Retentissement de la gonarthrose ou coxarthrose',[range('Douleur et gêne',8),range('Marche et aides',8),choose('Activités quotidiennes',seq(16).map(n=>n/2))],24,'Un score plus élevé indique un retentissement plus important. Garder la même articulation et la même version lors du suivi.',grid);
 add('lee_index','Lee','Indice pronostique à 4 ans · vie à domicile',[
   choose('Âge',[[0,'50–59 ans'],[1,'60–64 ans'],[2,'65–69 ans'],[3,'70–74 ans'],[4,'75–79 ans'],[5,'80–84 ans'],[7,'≥ 85 ans']]),yes('Sexe masculin',2),yes('IMC < 25 kg/m²'),yes('Diabète'),yes('Cancer selon la grille',2),yes('Maladie pulmonaire chronique',2),yes('Insuffisance cardiaque',2),yes('Tabagisme actuel',2),yes('Difficulté de marche selon la grille',2),yes('Difficulté à pousser ou tirer des objets lourds'),yes('Difficulté de gestion financière',2),yes('Difficulté pour le bain ou la douche',2)
 ],v=>result(sum(v)+' points','Indice de population, sans prédiction individuelle certaine. Ne fonde pas à lui seul une limitation de soins.'),{...grid,...formLink('UCSF · ePrognosis','https://eprognosis.ucsf.edu/leeschonberg.php')});
 const extras=[
   ['imc','IMC','Indice de masse corporelle','Poids en kg','Taille en cm',(a,b)=>a/(b/100)**2,'kg/m²','À lui seul, l’IMC ne permet pas de diagnostiquer une dénutrition.',14],
   ['poids','Évolution du poids','Variation pondérale','Poids de référence en kg','Poids actuel en kg',(a,b)=>(a-b)/a*100,'%','Une valeur positive correspond à une perte de poids, une valeur négative à une prise. Toujours préciser la période.',14],
   ['pression','Pression au lever','Variation de pression systolique','Systolique couchée en mmHg','Systolique debout en mmHg',(a,b)=>a-b,'mmHg','Une valeur positive indique une baisse. Relever aussi la diastolique, le pouls, les symptômes et les temps de mesure. Ne pas mettre debout si le lever est dangereux.',12]
 ];
 extras.forEach(([id,name,usage,a,b,calc,unit,info,n],index)=>{
   defs.set(id,{id,domaine:'Mesures rapides',chapters:[n],index});
   add(id,name,usage,[value(a,0.01,999),value(b,0.01,999)],([x,y])=>result(fr(calc(x,y))+' '+unit,info));
 });
 return [...defs.values()];
})();

const Medicalcul=(()=>{
 const map=new Map(CALCULATEURS.map(item=>[item.id,item]));
 const domains=[...new Set(CALCULATEURS.map(item=>item.domaine))];
 const icons=[
  'M12 5v14M5 12h14M4 3h16v18H4z',
  'M12 5a4 4 0 0 0-7 3 5 5 0 0 0 0 9 4 4 0 0 0 7 2 4 4 0 0 0 7-2 5 5 0 0 0 0-9 4 4 0 0 0-7-3v14m-7-2 3-2m11-7-3 2',
  'M3 11 12 3l9 8v10H3zM10 21v-7h4v7',
  'M12 2C10 6 5 11 5 15a7 7 0 0 0 14 0c0-4-5-9-7-13zm-3 13q0 3 3 3',
  'M15 5a1.6 1.6 0 1 1 0-3.2A1.6 1.6 0 0 1 15 5zm-9 6 2-3 5-1-2 7 4 3 1 5m-6-6-2 4-4 1m9-14 3 5h4',
  'M4 12h4l3-7 3 14 3-7h3M3 4v16m18-16v16',
  'M12 21 3 12C-1 6 7 0 12 7c5-7 13-1 9 5zM5 12h4l2-3 2 6 2-3h4',
  'M12 2v8l-3 3m3-3 3 3M9 8c0-6-6 2-7 10-1 5 6 2 7 0zm6 0c0-6 6 2 7 10 1 5-6 2-7 0z',
  'M2 12h5l4-9 3 18 4-9h4',
  'M4 2h16v20H4zM8 6h8m-8 5h1m6 0h1m-8 5h1m6 0h1'
 ];
 const svg=(path,fill='none')=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
 const star='M12 2 15 8.6 22 9.5 17 14.5 18.3 21.5 12 18l-6.3 3.5L7 14.5 2 9.5l7-1z';
 const iconsFor=d=>{
   const i=domains.indexOf(d.domaine);
   return `<span class="scIcon" data-ink="${i%5}">${svg(icons[i])}</span>`;
 };
 const favKey='medicalcul_favorites',recentKey='medicalcul_recent';
 const read=k=>arrayValue(k).filter(x=>typeof x==='string');
 const favButton=d=>{
   const active=read(favKey).includes(d.id);
   return `<button type="button" class="scStar" aria-label="Favori · ${esc(d.nom)}" aria-pressed="${active}" data-pin="${d.id}">${svg(star,active?'currentColor':'none')}</button>`;
 };
 let search='',filter='',group='',last='';
 const compact=s=>String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const aliases={mms:'mini mental état mental',moca:'montreal',adl:'dépendance',iadl:'dépendance',aggir:'autonomie apa',braden:'plaie pression',four_at:'delirium',cam:'delirium',tug:'test chronométré timed',lee_index:'mortalité',mna_complet:'dénutrition',phq9:'dépression',sarcopenie:'sarcopenia ewgsop 2',egs:'bilan fragilité'};
 function list(root){
   root.innerHTML=`<div class="scIntro"><h1>Scores et calculateurs</h1>
   <div class="scTools">
     <input class="scoreSearch" type="search" aria-label="Rechercher un score" placeholder="Braden, MMSE, chute…">
     <select class="scoreFilter" aria-label="Domaine"><option value="">Tous les domaines</option>${domains.map(d=>`<option value="${esc(d)}">${esc(d.split(' (')[0])}</option>`).join('')}</select>
   </div>
   <nav class="scTabs" aria-label="Filtrer les outils">
     <button data-group="">Tous</button><button data-group="pinned">Favoris</button><button data-group="recent">Récents</button>
   </nav></div><div class="scCatalogue"></div>`;
   const box=root.querySelector('.scCatalogue'),q=root.querySelector('.scoreSearch'),sel=root.querySelector('.scoreFilter');
   q.value=search;sel.value=filter;
   function draw(){
     const recent=read(recentKey),favorites=read(favKey);
     const order=group==='pinned'?favorites:group==='recent'?recent:[...favorites,...recent,'braden','mna_sf','four_at','aggir','mms','adl','tug','glasgow','news2'];
     const all=[...new Set(group?order:[...order,...map.keys()])].map(id=>map.get(id)).filter(d=>{
       if(!d||filter&&d.domaine!==filter)return false;
       if(!search)return true;
       const s=compact([d.id,d.nom,d.usage,d.domaine,aliases[d.id]].join(' '));
       return search.split(/\s+/).every(t=>s.includes(compact(t)));
     });
     root.querySelectorAll('[data-group]').forEach(btn=>btn.setAttribute('aria-pressed',String(group===btn.dataset.group)));
     const quick=!group&&!filter&&!search?all.filter(d=>d.index!=null).sort((a,b)=>a.index-b.index):[];
     const others=all.filter(d=>!quick.includes(d));
     box.innerHTML=`${quick.length?`<div class="scQuick">${quick.map(d=>`<button data-score="${d.id}">${esc(d.nom)}</button>`).join('')}</div>`:''}
       <div class="scCount" role="status">${quick.length?'57 outils · 3 mesures rapides':all.length+' résultat'+(all.length===1?'':'s')}</div>
       ${all.length?'':`<p>${!search&&!filter&&group==='pinned'?'Utilise l’étoile pour retrouver ici tes outils favoris.':!search&&!filter&&group==='recent'?'Tes trois derniers outils apparaîtront ici.':'Aucun outil trouvé.'}</p><button class="scBack" data-clear>Afficher tous les outils</button>`}
       <div class="scGrid">${others.map(d=>`<article class="scCard">
       <button class="scOpen" data-score="${d.id}">${iconsFor(d)}<span><strong>${esc(d.nom)}</strong><small>${esc(d.usage)}${d.automatic?'':' · En ligne'}</small></span></button>${favButton(d)}</article>`).join('')}</div>`;
   }
   q.oninput=()=>{search=q.value;draw()};
   sel.onchange=()=>{filter=sel.value;draw()};
   root.onclick=e=>{
     const b=e.target.closest('button');
     if(!b)return;
     if(b.hasAttribute('data-clear')){
       group=search=filter=q.value=sel.value='';draw();q.focus();
     }
     if(b.hasAttribute('data-group')){group=b.dataset.group;draw()}
     if(b.dataset.pin){toggle(b.dataset.pin);draw();(box.querySelector('[data-pin="'+b.dataset.pin+'"]')||q).focus({preventScroll:true})}
     if(b.dataset.score){last=b.dataset.score;sw('scores',{score:last})}
   };
   draw();
   if(last){
     const recent=root.querySelector('[data-score="'+last+'"]');
     recent?.focus({preventScroll:true});
     recent?.scrollIntoView({block:'nearest',behavior:'instant'});
   }
 }
 function toggle(id){
   const f=read(favKey);
   persist(favKey,JSON.stringify(f.includes(id)?f.filter(item=>item!==id):[...f,id]));
 }
 function markup(field,i){
   const {label,choices,optional}=field,req=optional?'':'required';
   const title=`<span class="scField">${esc(label)}</span>`;
   if(!choices)return `<label>${title}<input name="p${i}" type="text" inputmode="${field.integer?'numeric':'decimal'}" autocomplete="off" maxlength="10" ${req} placeholder="${field.min.toLocaleString('fr-FR')} à ${field.max.toLocaleString('fr-FR')}"></label>`;
   if(!optional&&choices.length<=6&&choices.every(([,t])=>t.length<=4)){
     return `<fieldset><legend>${title}</legend><div class="scRadios">${choices.map(([v,t])=>`<label><input type="radio" name="p${i}" value="${v}" required><span>${esc(t)}</span></label>`).join('')}</div></fieldset>`;
   }
   return `<label>${title}<select name="p${i}" ${req}><option value="">${optional?'Non renseigné':'Choisir…'}</option>${choices.map(([v,t])=>`<option value="${v}">${esc(t)}</option>`).join('')}</select></label>`;
 }
 const source=d=>d.source?`<a class="scSource" target="_blank" rel="noopener noreferrer" href="${esc(d.source[1])}">${esc(d.source[0])} ${svg('M5 19 19 5M7 5h12v12')}</a>`:'';
 function detail(root,d,fromPatient){
   persist(recentKey,JSON.stringify([d.id,...read(recentKey).filter(x=>x!==d.id)].slice(0,3)));
   root.innerHTML=`<div class="scDetail"><div class="scBar"><button class="scBack">← Tous les outils</button>${favButton(d)}</div>
   <header>${iconsFor(d)}<div><h1 tabindex="-1">${esc(d.nom)}</h1><p>${esc(d.usage)}</p></div></header>
   ${!d.automatic?`<p>Le calcul se fait sur le site de référence. Aucun résultat n’est envoyé par l’application.</p>${source(d)}`:`
   ${d.hint||d.grid?`<p class="scHint">${esc(d.hint||'Reporte les points de la grille de référence pour chaque rubrique.')} ${source(d)}</p>`:source(d)}
   <form autocomplete="off" data-calc="${d.index??d.id}" novalidate>
     <div class="scFields">${d.fields.map(markup).join('')}</div>
     <div class="scActions"><button type="submit">${esc(d.action||'Calculer')}</button><button type="reset">Effacer</button></div>
     <output tabindex="-1" aria-live="polite"></output>
     ${fromPatient?'<button class="scImport" type="button" hidden>Ajouter à la consultation et revenir</button>':''}
   </form>`}
   <aside><span>Pour réviser</span>${d.chapters.map(n=>`<button data-chap="${n}">Fiche ${n} · ${esc(GuideEVC[n-1][0])} →</button>`).join('')}</aside>
   <small>Exercice pédagogique. Aucune valeur saisie n’est enregistrée.</small></div>`;
   root.onclick=e=>{
     const b=e.target.closest('button');
     if(!b)return;
     if(b.classList.contains('scBack')){if(!group&&!filter&&!search)last=d.id;sw('scores',{replace:true});return}
     if(b.dataset.pin){
       toggle(d.id);b.outerHTML=favButton(d);root.querySelector('[data-pin]').focus({preventScroll:true});
     }
     if(b.dataset.chap)Fiches.choose(+b.dataset.chap);
   };
   root.querySelector('h1').focus({preventScroll:true});
   const form=root.querySelector('form');
   if(!form)return;
   const out=form.querySelector('output'),send=form.querySelector('.scImport');
   function clear(){
     out.textContent='';
     if(send){send.hidden=true;send.onclick=null}
     form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
     form.querySelectorAll('.scWarn').forEach(el=>el.remove());
   }
   form.onreset=clear;
   form.oninput=clear;
   form.onsubmit=e=>{
     e.preventDefault();clear();
     const data=new FormData(form);
     const values=[];
     function error(i,description){
       const el=form.querySelector('[name="p'+i+'"]');
       el.setAttribute('aria-invalid','true');
       const note=document.createElement('span');note.className='scWarn';note.textContent=description;note.setAttribute('role','alert');
       (el.closest('fieldset')||el.closest('label')).append(note);
       el.focus({preventScroll:true});el.scrollIntoView({block:'center',behavior:'instant'});
     }
     for(const [i,f] of d.fields.entries()){
       const v=String(data.get('p'+i)??'').trim().replace(',','.');
       if(!v&&f.optional){values.push(null);continue}
       const n=Number(v);
       if(!v)return error(i,'Complète cette rubrique.');
       if(f.choices?!f.choices.some(([val])=>val===n):!/^\d+(\.\d+)?$/.test(v)||n<f.min||n>f.max||f.integer&&!Number.isInteger(n))
         return error(i,'Vérifie la valeur et l’unité.');
       values.push(n);
     }
     if(values.every(v=>v==null))return error(0,'Renseigne au moins un domaine.');
     const res=d.compute(values);
     if(!res)return error(1,'Valeur incompatible avec l’échelle choisie.');
     out.innerHTML=`<strong>${esc(res.score)}</strong><span>${esc(res.explanation)}</span>`;
     if(send){
       send.hidden=false;
       send.onclick=()=>{
         ClinicalAssistant.importScore(d.id,{score:res.score,interpretation:res.explanation});
         ClinicalAssistant.returnFromScore();
       };
     }
     out.focus({preventScroll:true});out.scrollIntoView({block:'center',behavior:'instant'});
   };
 }
 function render(id,fromPatient=false){
   const root=byId('vScores');
   if(map.has(id))detail(root,map.get(id),fromPatient);
   else list(root);
 }
 return {render,showDetail(id){if(map.has(id))sw('scores',{score:id,replace:true,fromPatient:true})}};
})();
