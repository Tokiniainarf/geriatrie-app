/* Même catalogue que l’édition personnelle. Seuls les identifiants des outils
   ouverts ou épinglés sont conservés sur l’appareil, jamais les résultats. */
function shownScoreField(f,values){
 if(!f.when)return true;
 const [dependency,...allowed]=f.when;
 return allowed.includes(values[dependency]);
}
const CALCULATEURS=(()=>{
 const defs=new Map(CatalogueScores.map(item=>[item.id,{...item}]));
 const seq=(max,min=0)=>Array.from({length:max-min+1},(_,i)=>min+i);
 const fr=x=>x.toLocaleString('fr-FR',{maximumFractionDigits:2});
 const sum=a=>a.reduce((s,n)=>s+n,0);
 const value=(label,min,max,integer=false)=>({label,min,max,integer});
 const choose=(label,choices)=>({label,choices:choices.map(o=>Array.isArray(o)?o:[o,fr(o)])});
 const yes=(label,w=1)=>choose(label.endsWith('?')?label:label+' ?',[[0,'Non'],[w,'Oui']]);
 const steps=(label,...descriptions)=>choose(label,descriptions.map((s,i)=>[i,s]));
 const result=(score,explanation)=>({score,explanation});
 const limited=(score,max)=>fr(score)+' / '+max;
 function add(id,nom,usage,fields,compute,options={}){
   const model=defs.get(id);
   if(!model||model.nom)throw Error('Catalogue des scores · '+id);
   const calculate=compute&&((values)=>{
     const active=fields.map((f,i)=>shownScoreField(f,values)?values[i]:null);
     return compute(options.convert?options.convert(active):active);
   });
   Object.assign(model,{nom,usage,fields,compute:calculate,automatic:!!fields.length,...options});
 }
 function points(id,nom,usage,fields,max,interpret,extra={}){
   add(id,nom,usage,fields,v=>{
     const total=sum(v);
     return result(limited(total,max),typeof interpret==='function'?interpret(total,v):interpret);
   },{breakdown:!extra.convert,...extra});
 }
 const weighted=(id,names)=>names.split('|').map((name,i)=>yes(name,defs.get(id).weights[i]));
 const formLink=(name,url)=>({source:[name,url]});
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

 // Le choix décrit une observation. Seule sa valeur interne est pondérée.
 const pick=(question,answers,weights)=>{
   const labels=answers.split('|');
   if(weights&&labels.length!==weights.length)throw Error(question);
   return choose(question,labels.map((text,i)=>[weights?weights[i]:i,text]));
 };
 const observed=(spec,weights)=>spec.map((row,i)=>{
   const [q,...answers]=row.split('|');
   return pick(q,answers.join('|'),weights?.[i]);
 });
 const marked=(id,spec)=>observed(spec,defs.get(id).points);
 const checks=str=>str.split('|').map(question=>yes(question));
 const successes=(label,n)=>choose(label,seq(n).map(i=>[i,i===0?'Aucune réussite':i===1?'1 réussite':i+' réussites']));
 const official='Après passation sur le support autorisé, indique les réussites observées. Cette aide de calcul ne remplace pas le test.';
 const focus=(domains,values,ceilings)=>{
   const weak=domains.filter((_,i)=>values[i]<ceilings[i]);
   return (weak.length?'Difficultés observées en '+weak.join(', ')+'. ':'Toutes les épreuves ont été réussies. ')+cognition;
 };
 const egs=[
   ['Soins personnels','A-t-elle besoin d’aide pour sa toilette, ses repas ou ses transferts ?','adl'],
   ['Vie quotidienne','A-t-elle du mal à gérer les courses, l’argent ou les médicaments ?','iadl'],
   ['Mémoire','La personne ou ses proches signalent-ils des oublis inhabituels ?','mms'],
   ['Humeur','Observe-t-on une perte d’intérêt ou une tristesse persistante ?','gds15'],
   ['Chutes','A-t-elle chuté récemment ou peur de marcher ?','tug'],
   ['Nutrition','A-t-elle perdu du poids ou réduit ses repas ?','mna_sf'],
   ['Douleur','Rapporte-t-elle une douleur ou présente-t-elle un comportement douloureux ?','eva_en'],
   ['Traitements','Des effets indésirables ou des erreurs de prise sont-ils possibles ?','acb'],
   ['Vision','A-t-elle du mal à voir malgré ses lunettes ?'],
   ['Audition','A-t-elle du mal à suivre les conversations ?'],
   ['Bouche','Mâcher ou avaler est-il difficile ?'],
   ['Entourage','Une aide manque-t-elle au domicile ou un proche est-il épuisé ?']
 ];
 add('egs','EGS','Évaluation gériatrique standardisée',egs.map(([,q])=>steps(q,'Non','Oui','Non évalué')),v=>{
   const domains=x=>egs.filter((_,i)=>v[i]===x).map(([name])=>name);
   const priorities=domains(1),unknown=domains(2);
   return {...result('Synthèse par domaine',(priorities.length?'À approfondir · '+priorities.join(', '):'Aucune difficulté signalée dans les domaines renseignés')+'. '+(unknown.length?'À compléter · '+unknown.join(', ')+'. ':'')+'Préciser les priorités de la personne et organiser le suivi.'),tools:egs.flatMap(([, ,key],i)=>key&&v[i]===1?[key]:[])};
 },{hint:'Premier repérage avant une évaluation multidisciplinaire. Il n’existe pas de note globale pour l’EGS.'});
 const mocaCalcul=[0,1,2,2,3,3];
 const mnaImc=[0,1,2,3,0,3];
 const mmse=[['Repères dans le temps',5],['Repères dans l’espace',5],['Mots répétés immédiatement',3],['Attention et calcul',5],['Mots retrouvés après délai',3],['Dénomination',2],['Répétition',1],['Étapes de la consigne réalisées',3],['Lecture et exécution',1],['Expression écrite',1],['Construction',1]];
 const moca=[['Alternance',1],['Copie',1],['Horloge',3],['Dénomination',3],['Empan',2],['Vigilance',1],['Calcul',5],['Répétition',2],['Fluence attendue',1],['Abstraction',2],['Rappel libre',5],['Orientation',6]];
 const tasks=parts=>parts.map(([label,n])=>n===1?yes(label+' · épreuve réussie ?'):successes(label+' · combien de réussites ?',n));
 function cognitive(parts,answers,bonus=0){
   const total=Math.min(30,sum(answers)+bonus);
   return result(limited(total,30),focus(parts.map(([n])=>n.toLowerCase()),answers,parts.map(([,n])=>n)));
 }
 add('mms','MMSE · MMS','Fonctions cognitives et orientation',tasks(mmse),v=>cognitive(mmse,v),{hint:official,...formLink('MMSE · Éditeur du test','https://www.parinc.com/')});
 add('moca','MoCA','Dépistage des troubles cognitifs',[...tasks(moca),yes('Scolarité formelle de 12 ans ou moins ?')],v=>{
   const items=v.slice(0,-1);
   items[6]=mocaCalcul[items[6]];
   const parts=moca.slice();parts[6]=['Calcul',3];
   return cognitive(parts,items,v.at(-1));
 },{hint:'Version complète standard. '+official,...formLink('MoCA · Test et formation','https://mocacognition.com/')});
 const emotions=[
   'Sa vie lui convient-elle dans l’ensemble ?','A-t-elle délaissé de nombreuses activités ?','Ressent-elle un vide dans sa vie ?','S’ennuie-t-elle souvent ?',
   'Envisage-t-elle son avenir avec espoir ?','Reste-t-elle préoccupée par des pensées dont elle ne peut se défaire ?','Est-elle de bonne humeur la plupart du temps ?','Craint-elle un événement grave ?',
   'Se sent-elle heureuse la plupart du temps ?','Se sent-elle démunie ?','Se sent-elle souvent agitée ?','Préfère-t-elle rester chez elle et éviter les nouveautés ?',
   'S’inquiète-t-elle souvent de l’avenir ?','Se plaint-elle davantage de sa mémoire que son entourage du même âge ?','Se réjouit-elle d’être en vie ?','Se sent-elle souvent découragée ou triste ?',
   'A-t-elle l’impression de ne rien valoir ?','Repense-t-elle fréquemment au passé avec inquiétude ?','La vie lui paraît-elle passionnante ?','Lui est-il pénible de démarrer un projet ?',
   'Se sent-elle pleine d’énergie ?','Sa situation lui semble-t-elle sans issue ?','Pense-t-elle que les autres sont mieux lotis ?','Des détails la bouleversent-ils souvent ?',
   'Lui arrive-t-il souvent de vouloir pleurer ?','A-t-elle du mal à se concentrer ?','Est-elle contente de se lever le matin ?','Évite-t-elle les réunions et les rencontres ?',
   'Prend-elle facilement des décisions ?','A-t-elle les idées aussi claires qu’avant ?'
 ];
 for(const n of [15,30]){
   const ids=n===15?[1,2,3,4,7,8,9,10,12,14,15,17,21,22,23]:seq(30,1);
   const fields=ids.map(i=>pick(emotions[i-1],'Non|Oui',[1,5,7,9,15,19,21,27,29,30].includes(i)?[1,0]:[0,1]));
   points('gds'+n,'GDS-'+n,'Dépression chez la personne âgée · '+(n===15?'forme courte':'forme longue'),fields,n,s=>(s>(n===15?5:9)?'Des symptômes dépressifs sont à explorer. ':'Peu de symptômes rapportés, sans exclure une dépression. ')+mood,{hint:'Comment la personne décrit-elle sa dernière semaine ? Les formulations sont adaptées pour la révision.',...formLink('Stanford · Geriatric Depression Scale','https://web.stanford.edu/~yesavage/GDS.html')});
 }
 add('cam','CAM','Repérage d’un syndrome confusionnel',checks('Y a-t-il un changement brutal ou une fluctuation de l’état mental ?|La personne perd-elle le fil de la conversation ?|Les réponses sont-elles incohérentes ou le raisonnement désorganisé ?|La vigilance est-elle anormale ?'),([a,b,c,d])=>result(a&&b&&(c||d)?'CAM positive':'Critères incomplets pour une CAM positive','Les deux premiers critères et au moins un des deux derniers doivent être présents. Une modification aiguë impose une évaluation rapide.'));
 const dependency=(s,max)=> (s===max?'Autonomie pour l’ensemble des activités évaluées. ':s?'Aide nécessaire pour '+(max-s)+' activité'+(max-s>1?'s':'')+'. ':'Aide nécessaire dans tous les domaines. ')+activity;
 points('adl','ADL · Katz','Autonomie pour les activités de base',checks('Peut-elle se laver seule, avec au plus une aide limitée à une zone du corps ?|S’habille-t-elle seule, hors laçage éventuel ?|Utilise-t-elle les toilettes et assure-t-elle son hygiène sans aide ?|Peut-elle passer du lit au fauteuil sans aide humaine ?|Contrôle-t-elle urines et selles ?|Porte-t-elle les aliments à sa bouche sans aide ?'),6,s=>dependency(s,6),{hint:'Version binaire. Réponds selon ce que la personne réalise habituellement.'});
 points('iadl','IADL · Lawton','Activités instrumentales du quotidien',checks('Sait-elle au moins répondre au téléphone ?|Réalise-t-elle ses achats courants sans accompagnement ?|Organise-t-elle et prépare-t-elle seule des repas adaptés ?|Participe-t-elle à l’entretien du logement ?|Entretient-elle au moins ses petits articles de linge ?|Se déplace-t-elle seule ou prend-elle les transports collectifs accompagnée ?|Prend-elle seule ses traitements aux doses et horaires prescrits ?|Gère-t-elle au moins les dépenses courantes ?'),8,s=>dependency(s,8),{hint:'Version en huit domaines. Vérifie les habitudes de vie avant d’interpréter une activité jamais pratiquée.'});
 const acts='communiquer et agir de façon cohérente|se repérer dans le temps et l’espace|faire sa toilette|s’habiller et se déshabiller|se servir et manger|gérer l’hygiène de l’élimination|se lever, se coucher et s’asseoir|se déplacer dans son logement|se déplacer dehors|alerter quelqu’un à distance'.split('|');
 add('aggir','AGGIR · GIR','Estimation du groupe iso-ressources',acts.map(a=>pick('Comment parvient-elle à '+a+' ?','Seule, spontanément, entièrement, habituellement et correctement|En partie, sur incitation ou de façon irrégulière ou inadéquate|Jamais seule',[1,2,3])),v=>{
   const r=FormulesScores.aggir(0,v);return result(r.total,r.desc);
 },{hint:'Estimation pédagogique. La cotation administrative nécessite une évaluation complète des activités et sous-activités.',...formLink('Code de l’action sociale et des familles · Annexe 2-2','https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000019325260/')});

 const meals=pick('Depuis trois mois, comment les quantités mangées évoluent-elles ?','Forte diminution|Diminution modérée|Pas de diminution');
 const loss=pick('Quel poids a été perdu en trois mois ?','Plus de 3 kg|Perte inconnue|De 1 à 3 kg|Pas de perte notable');
 const moves=pick('Jusqu’où la personne peut-elle se déplacer ?','Lit ou fauteuil uniquement|Se lève, reste chez elle|Sort du domicile');
 const mental=pick('Quels troubles sont connus ?','Démence sévère ou dépression grave|Démence légère|Pas de problème de ce type');
 const bmi='Moins de 19|De 19 à moins de 21|De 21 à moins de 23|Au moins 23';
 const baseMna=[meals,loss,moves,pick('Maladie aiguë ou stress psychologique dans les trois derniers mois ?','Oui|Non',[0,2]),mental];
 const nutritionHint='Aide de calcul pour un exercice. Utilise le formulaire de référence pour une évaluation standardisée.';
 points('mna_sf','MNA-SF','Dépistage de la dénutrition',[...baseMna,pick('Quel est l’IMC en kg/m² ? À défaut, quel est le tour de mollet ?',bmi+'|IMC indisponible, mollet < 31 cm|IMC indisponible, mollet ≥ 31 cm',[0,1,2,3,4,5])],14,s=>['Zone de dénutrition','Risque de dénutrition','Dépistage rassurant'][s<8?0:s<12?1:2]+'. Confronter à la trajectoire pondérale et aux critères diagnostiques de la HAS.',{...mna,hint:nutritionHint,convert:v=>[...v.slice(0,5),mnaImc[v[5]]]});
 const perceived=pick('Comment juge-t-elle sa santé par rapport aux personnes de son âge ?','Moins bonne|Ne sait pas|Comparable|Meilleure',[0,.5,1,2]);
 points('mna_complet','MNA complet','Évaluation nutritionnelle',[
   ...baseMna,pick('Quel est l’IMC en kg/m² ?',bmi),yes('Vit-elle hors institution et hors hôpital ?'),
   pick('Combien de médicaments prescrits prend-elle chaque jour ?','Plus de trois|Trois au maximum'),
   pick('Présente-t-elle une plaie cutanée ou une escarre ?','Oui|Non'),
   steps('Combien de repas complets prend-elle par jour ?','Un ou moins','Deux','Trois ou plus'),
   ...checks('Consomme-t-elle un produit laitier chaque jour ?|Mange-t-elle des œufs ou des légumineuses au moins deux fois par semaine ?|Mange-t-elle chaque jour de la viande, du poisson ou de la volaille ?'),
   yes('Consomme-t-elle au moins deux portions de fruits ou de légumes par jour ?'),
   pick('Combien de verres ou tasses boit-elle chaque jour ?','Moins de 3|De 3 à 5|Plus de 5',[0,.5,1]),
   steps('Comment mange-t-elle ?','Avec aide humaine','Seule, difficilement','Seule, sans difficulté'),
   steps('Pense-t-elle avoir un problème nutritionnel ?','Oui, important','Ne sait pas ou évoque un problème modéré','Non'),perceived,
   pick('Quel est le tour de bras ?','Moins de 21 cm|De 21 à 22 cm|Plus de 22 cm',[0,.5,1]),yes('Le tour de mollet atteint-il 31 cm ?')
 ],30,s=>(s<17?'Zone de dénutrition':s<24?'Risque de dénutrition':'Statut nutritionnel satisfaisant selon la grille')+'. Compléter par les critères diagnostiques de la HAS.',{...mna,hint:nutritionHint,convert:v=>[...v.slice(0,10),[0,0,.5,1][sum(v.slice(10,13))],...v.slice(13)]});
 points('braden','Braden','Risque d’escarre · 6 domaines',marked('braden',[
   'Comment signale-t-elle une gêne liée à un appui ?|Aucune réaction ou sensibilité très altérée|Réagit surtout à la douleur, communique très peu|Exprime parfois mal la gêne ou sent moins bien une zone|Perçoit et signale normalement la gêne',
   'À quelle fréquence sa peau est-elle humide ?|Presque en permanence|Souvent, linge changé à chaque poste|Parfois, environ un change supplémentaire par jour|Rarement, au rythme des changes habituels',
   'Comment se déplace-t-elle ?|Reste au lit|Se déplace en fauteuil, marche impossible ou très limitée|Marche parfois sur de courtes distances|Marche régulièrement dans et hors de sa chambre',
   'Peut-elle changer de position au lit ou au fauteuil ?|Aucun changement sans aide|Quelques petits mouvements isolés|De petits changements fréquents sans aide|Change souvent et largement de position seule',
   'Quels sont ses apports alimentaires habituels ?|Très faibles, rarement plus du tiers du repas|Souvent insuffisants, environ la moitié|Généralement suffisants, plus de la moitié|Repas variés presque toujours terminés',
   'Que se passe-t-il pendant les transferts ?|Glisse souvent, nécessite une aide importante|Frotte parfois le support ou a besoin d’un peu d’aide|Se soulève sans frotter et reste bien installée'
 ]),23,(s,v)=>(s<=9?'Risque très élevé. ':s<=12?'Risque élevé. ':s<=14?'Risque modéré. ':s<=18?'Risque présent. ':'Au-dessus du seuil usuel de risque. ')+
   (v[2]<=2||v[3]<=2?'Prévoir les changements de position et supprimer les appuis prolongés sur les talons. ':'')+
   (v[1]<=2?'Protéger la peau de l’humidité. ':'')+(v[4]<=2?'Évaluer les apports et la perte de poids. ':'')+
   (v[5]<3?'Éviter les glissements lors des transferts. ':'')+'Inspecter la peau et adapter la prévention. Le choix du pansement dépend de la plaie.',{...skin,hint:'Choisis la situation la plus proche des observations du cas. Une escarre déjà présente nécessite une prise en charge même si le total est rassurant.'});
 points('norton','Norton','Risque d’escarre · 5 domaines',marked('norton',[
   'Comment est l’état physique général ?|Très dégradé|Mauvais|Moyen|Bon',
   'Comment réagit-elle à son environnement ?|Stupeur|Confusion|Apathie|Éveil normal',
   'Quels déplacements réalise-t-elle ?|Reste au lit|Fauteuil uniquement|Marche avec aide|Marche seule',
   'Comment modifie-t-elle ses appuis ?|Ne bouge pas|Mouvements très limités|Légère limitation|Aucune difficulté',
   'Quels épisodes d’incontinence observe-t-on ?|Urinaire et fécale|Urinaire habituelle|Occasionnels|Aucun'
 ]),20,s=>(s<=14?'Risque à prendre en compte, au seuil usuel de 14. ':'Au-dessus du seuil usuel de risque. ')+prevention,skin);

 const safeTest='À partir d’une épreuve déjà observée et sécurisée. Ne pas faire réaliser un geste dangereux pour compléter le calcul.';
 const balance=observed([
   'Assise, reste-t-elle stable ?|Glisse ou penche|Stable',
   'Comment se lève-t-elle ?|Aide humaine|Avec les bras|Sans les bras',
   'Combien de tentatives de lever ?|N’y arrive pas seule|Plusieurs|Une seule',
   'Pendant les cinq premières secondes debout ?|Instable|Stable avec appui|Stable sans appui',
   'Comment tient-elle ensuite debout ?|Instable|Pieds écartés ou appui|Pieds rapprochés, sans appui',
   'Comment récupère-t-elle lors du test de déséquilibre ?|Doit être retenue|Se rattrape|Reste stable',
   'Reste-t-elle stable les yeux fermés ?|Non|Oui',
   'Le tour complet est-il réalisé sans interrompre les pas ?|Non|Oui',
   'Reste-t-elle stable pendant le tour ?|Non|Oui',
   'Comment se rassoit-elle ?|Mal centrée ou chute sur le siège|S’aide des bras ou mouvement brusque|Mouvement contrôlé sans les bras'
 ]);
 const gait=[...checks('Le premier pas est-il immédiat ?|Le pied droit dépasse-t-il le gauche ?|Le pied droit se soulève-t-il complètement ?|Le pied gauche dépasse-t-il le droit ?|Le pied gauche se soulève-t-il complètement ?|Les deux pas ont-ils la même longueur ?|Les pas se suivent-ils sans arrêt ?'),
   steps('Quelle trajectoire suit-elle ?','Déviation marquée','Légère déviation ou aide de marche','Droite, sans aide'),
   steps('Comment se tient le tronc ?','Oscillations importantes ou aide de marche','Flexion ou bras utilisés pour s’équilibrer','Stable et droit, sans aide'),yes('Les talons restent-ils près l’un de l’autre pendant la marche ?')];
 add('tinetti','Tinetti · POMA','Équilibre et marche',[
   ...balance,yes('La marche a-t-elle aussi été évaluée ?'),...gait.map(f=>({...f,when:[balance.length,1]}))
 ],v=>{
   const b=sum(v.slice(0,balance.length)),g=sum(v.slice(balance.length+1)),s=b+g;
   if(!v[balance.length])return result(limited(b,16),'Équilibre seul. Un résultat plus bas indique plus de difficultés. Évaluer aussi la marche pour interpréter le risque de chute.');
   return result(limited(s,28),'Équilibre '+limited(b,16)+' · Marche '+limited(g,12)+'. Risque de chute '+(s<19?'élevé':s<25?'intermédiaire':'plus faible')+' selon les seuils usuels. Compléter par l’histoire des chutes et les facteurs modifiables.');
 },{hint:safeTest,...formLink('Tinetti · protocole POMA','https://www.leadingagemn.org/assets/docs/Tinetti-Balance-Gait--POMA.pdf')});
 points('bbs','Berg · BBS','Équilibre fonctionnel',observed([
   'Quel appui pour le lever ?|Aide importante|Petite aide|Plusieurs essais avec les mains|Mains nécessaires dès le premier essai réussi|Sans les mains, stable',
   'Combien de temps debout sans appui ?|Moins de 30 s|30 s après plusieurs tentatives|30 s seule|2 min sous surveillance|2 min en sécurité',
   'Combien de temps assise sans dossier ?|Moins de 10 s|10 à 29 s|30 s à moins de 2 min|2 min sous surveillance|2 min en sécurité',
   'Comment s’assoit-elle ?|Aide indispensable|Descente non contrôlée|Jambes appuyées sur le siège|Mains utilisées|Contrôle avec peu ou pas d’appui des mains',
   'Pour le transfert entre deux sièges ?|Deux aidants|Un aidant|Supervision ou consignes|Mains indispensables|Appui des mains minime',
   'Debout, yeux fermés ?|Aide pour éviter la chute|Moins de 3 s, stabilité conservée|3 à 9 s|10 s sous surveillance|10 s seule',
   'Debout, pieds joints ?|Aide puis moins de 15 s|Aide puis au moins 15 s|Se place seule, moins de 30 s|Se place seule, 1 min supervisée|Seule, 1 min en sécurité',
   'Quelle avancée du bras sans bouger les pieds ?|Perte d’équilibre|Surveillance requise|Environ 5 à 12 cm|Environ 13 à 25 cm|Plus de 25 cm',
   'Peut-elle ramasser l’objet au sol ?|Aide pour rester debout|Échec sous surveillance|Approche à quelques centimètres, stable|Réussite supervisée|Réussite aisée en sécurité',
   'Peut-elle regarder derrière elle des deux côtés ?|Aide physique|Surveillance|Rotation partielle, stable|Réussite d’un seul côté|Réussite des deux côtés avec transfert du poids',
   'Comment se passe le tour complet dans chaque sens ?|Aide physique|Guidage ou surveillance rapprochée|En sécurité mais lent|En 4 s au plus dans un sens|En 4 s au plus dans chaque sens',
   'Combien d’appuis alternés sur la marche ?|Besoin de soutien important ou échec|Plus de deux, aide légère|Quatre sans aide physique|Huit en plus de 20 s seule|Huit en 20 s au plus seule',
   'Quelle position décalée des pieds tient-elle ?|Perd l’équilibre|Placée avec aide, 15 s|Petit décalage seule, 30 s|Un pied devant l’autre, 30 s|Talon contre pointe, 30 s',
   'Combien de temps sur un pied ?|Doit être retenue|Moins de 3 s seule|3 à moins de 5 s|5 à 10 s|Plus de 10 s'
 ]),56,s=>(s<45?'Équilibre fragile au seuil usuel de 45. ':'Résultat à confronter à la marche et aux antécédents. ')+'Le score seul ne prédit pas la chute individuelle.',{hint:safeTest,...formLink('Berg · mesures de rééducation','https://www.sralab.org/rehabilitation-measures/berg-balance-scale')});

 const painLink=formLink('SFETD · Échelles d’observation','https://www.sfetd-douleur.org/outils-dhetero-evaluation/');
 points('algoplus','ALGOPLUS','Douleur aiguë en cas de communication difficile',checks('Le visage se crispe-t-il ou grimace-t-il ?|Le regard exprime-t-il une détresse inhabituelle ?|Entend-on des plaintes, des gémissements ou des cris ?|La personne protège-t-elle une zone ou se raidit-elle ?|Observe-t-on une agitation, une opposition ou un agrippement ?'),5,s=>(s>=2?'Douleur probable. ':'Une douleur reste possible. ')+pain,{...painLink,hint:'Observe le comportement au moment de l’évaluation. Retenir la présence du signe indépendamment de la cause supposée.'});
 points('doloplus','DOLOPLUS-2','Douleur prolongée · observation',observed([
   'Quelles plaintes corporelles entend-on ?|Aucune|Seulement si on interroge|Par moments, spontanément|Très souvent, spontanément',
   'Cherche-t-elle une posture de soulagement au repos ?|Non|Parfois|En permanence, avec soulagement|En permanence, sans soulagement',
   'Protège-t-elle une région du corps ?|Non|À la mobilisation, soin possible|Au point d’empêcher le soin|Même sans mobilisation',
   'Qu’exprime le visage ?|Aspect habituel|Grimace au mouvement|Grimace au repos|Expression figée inhabituelle',
   'Comment dort-elle ?|Comme d’habitude|Endormissement difficile|Réveils répétés|Sommeil durablement perturbé',
   'La toilette ou l’habillage ont-ils changé ?|Non|Légère gêne|Gêne importante|Soins devenus impossibles',
   'Comment bouge-t-elle par rapport à avant ?|Comme d’habitude|Moins de certains mouvements|Diminution globale|Mouvement impossible ou refusé',
   'Comment échange-t-elle ?|Comme d’habitude|Sollicite davantage|Se replie|N’échange plus',
   'Participe-t-elle aux activités ?|Comme d’habitude|Avec incitation|De façon ponctuelle ou partielle|Plus du tout',
   'Observe-t-on un changement de comportement ?|Non|Intermittent lors des sollicitations|Systématique dès qu’on la sollicite|Persistant, même au repos'
 ]),30,s=>(s>=5?'Douleur probable. ':'Un score bas ne permet pas d’écarter la douleur. ')+pain,{hint:'Compare avec le comportement habituel et confronte les observations de l’équipe. Utilise la grille de référence si une rubrique ne peut être évaluée.',...formLink('Collectif Doloplus','https://www.doloplus.fr/lechelle-doloplus/')});
 points('ecpa','ECPA','Douleur avant et pendant les soins',observed([
   'Avant · quelle expression au repos ?|Sereine|Inquiète|Grimaces intermittentes|Tension ou peur manifeste|Visage immobile, figé',
   'Avant · quelle position spontanée ?|Habituelle|Évite une position|Posture qui soulage|Ne trouve pas de position confortable|Immobilité malgré l’inconfort',
   'Avant · comment bouge-t-elle ?|Comme d’habitude|Évite certains gestes|Bouge moins souvent et plus lentement|Immobilité nouvelle|Prostration ou agitation intense',
   'Avant · quel contact avec l’entourage ?|Habituel|Contact plus difficile à établir|Évite les échanges|Ne répond plus aux sollicitations|Indifférence complète',
   'Pendant · comment réagit-elle à l’annonce du geste ?|Calme|Peur visible|Agitation|Agressivité|Cris ou gémissements',
   'Pendant · que fait-elle au changement de position ?|Se laisse aider|Surveille avec appréhension|Guide ou retient les mains|Se place pour se soulager|S’oppose au soin',
   'Pendant · à quel moment réagit-elle au soin local ?|Pas de réaction|Au cours du soin|Au contact de la zone|Au moindre effleurement|Dès l’approche, soin impossible',
   'Pendant · comment exprime-t-elle sa plainte ?|Pas de plainte|Sur question|Spontanément à l’arrivée du soignant|Gémit ou pleure discrètement|Crie ou se plaint vivement'
 ]),32,(_,v)=>'Avant '+limited(sum(v.slice(0,4)),16)+' · Pendant '+limited(sum(v.slice(4)),16)+'. Plus le total augmente, plus les manifestations douloureuses sont importantes. '+pain,{...painLink,hint:'Observe les quatre premiers signes avant de commencer le soin. Complète les quatre suivants pendant le soin.'});

 add('eva_en','EVA · EN','Autoévaluation de la douleur',[steps('Échelle','EN sur 10','EVA en mm sur 100'),value('Mesure',0,100,true)],([eva,v])=>!eva&&v>10?null:result(limited(v,eva?100:10),pain));
 add('cha2ds2vasc','CHA₂DS₂-VASc','Fibrillation atriale · risque thromboembolique',[
   yes('Insuffisance cardiaque'),yes('Hypertension artérielle'),steps('Âge','Moins de 65 ans','65 à 74 ans','75 ans ou plus'),yes('Diabète'),yes('Antécédent d’AVC, AIT ou embolie artérielle',2),yes('Maladie vasculaire'),yes('Sexe féminin')
 ],v=>result(limited(sum(v),9),'CHA₂DS₂-VA sans le critère de sexe (ESC 2024) = '+limited(sum(v.slice(0,-1)),8)+'. Le contexte clinique et les contre-indications guident la décision.'),stroke);
 points('hasbled','HAS-BLED','Fibrillation atriale · risque hémorragique',weighted('hasbled','PAS non contrôlée > 160 mmHg|Dialyse, greffe rénale ou créatinine ≥ 200 µmol/L|Cirrhose ou bilirubine > 2 fois la normale avec ASAT, ALAT ou PAL > 3 fois la normale|Antécédent d’AVC|Saignement ou prédisposition|INR instable sous AVK, par exemple moins de 60 % du temps dans la cible|Âge > 65 ans|Antiagrégant ou AINS|Au moins huit consommations alcoolisées par semaine'),9,s=>(s>=3?'Risque hémorragique élevé. ':'Risque hémorragique à réévaluer. ')+'Corriger les facteurs modifiables et organiser le suivi. Ce total ne justifie pas à lui seul de renoncer à une anticoagulation.');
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
   yes('Cancer actif ou diagnostiqué dans l’année, hors carcinome cutané basocellulaire ou épidermoïde',30),yes('Maladie hépatique',20),yes('Insuffisance cardiaque',10),yes('Maladie cérébrovasculaire',10),yes('Maladie rénale',10),
   yes('Trouble de conscience',20),yes('Fréquence respiratoire ≥ 30/min',20),yes('PAS < 90 mmHg',20),yes('Température < 35 °C ou ≥ 40 °C',15),yes('Fréquence cardiaque ≥ 125/min',10),
   yes('pH artériel < 7,35',30),yes('Urée ≥ 11 mmol/L',20),yes('Natrémie < 130 mmol/L',20),yes('Glycémie ≥ 13,9 mmol/L',10),yes('Hématocrite < 30 %',10),yes('PaO₂ < 60 mmHg ou SpO₂ < 90 %',10),yes('Épanchement pleural',10)
 ],v=>{
   const s=sum(v),first=v[0]<=50&&!v.slice(3,13).some(Boolean);
   return result(first?'Classe I':'Classe '+(s<=70?'II':s<=90?'III':s<=130?'IV':'V')+' · '+s+' points','La classe I relève du tri clinique initial. Les autres classes reposent sur la somme pondérée. Évaluer toute anomalie grave indépendamment de la classe.');
 },formLink('MSD · PSI chez l’adulte','https://www.msdmanuals.com/professional/multimedia/clinical-calculator/community-acquired-pneumonia-severity-index-psi-for-adults'));
 const vte='Suivre la filière diagnostique. Un score de probabilité ne confirme ni n’exclut à lui seul la thrombose.';
 add('wells_ep','Wells · EP','Probabilité clinique d’embolie pulmonaire',weighted('wells_ep','Signes cliniques de TVP|EP plus probable que le diagnostic alternatif|Fréquence cardiaque > 100/min|Immobilisation de plus de trois jours ou chirurgie dans les quatre dernières semaines|Antécédent de TVP ou EP|Hémoptysie|Cancer traité depuis moins de six mois, actif ou palliatif'),v=>result(fr(sum(v))+' points',(sum(v)>4?'EP probable. ':'EP peu probable. ')+vte),wells);
 add('wells_tvp','Wells · TVP','Probabilité clinique de thrombose veineuse profonde',weighted('wells_tvp','Cancer traité en cours, dans les six derniers mois ou en soins palliatifs|Parésie, paralysie ou plâtre récent de jambe|Alitement ≥ 3 jours ou chirurgie majeure sous anesthésie dans les 12 semaines|Douleur sur un trajet veineux profond|Gonflement de toute la jambe|Différence de tour de mollet ≥ 3 cm|Godet limité au côté atteint|Collatérales superficielles non variqueuses|TVP antérieure documentée|Autre cause au moins aussi probable'),v=>result(sum(v)+' points',(sum(v)>=2?'TVP probable. ':'TVP peu probable. ')+vte),wells);
 points('geneva_ep','Genève révisé','Probabilité clinique d’embolie pulmonaire',[
   yes('Âge > 65 ans'),yes('TVP ou EP antérieure',3),yes('Fracture ou chirurgie dans le dernier mois',2),yes('Cancer actif ou en rémission depuis moins d’un an',2),yes('Douleur unilatérale de jambe',3),yes('Hémoptysie',2),choose('Fréquence cardiaque',[[0,'< 75/min'],[3,'75 à 94/min'],[5,'≥ 95/min']]),yes('Douleur veineuse profonde à la palpation avec œdème unilatéral',4)
 ],22,s=>'Probabilité '+(s<=3?'faible':s<=10?'intermédiaire':'élevée')+' à trois niveaux. '+vte);
 points('qsofa','qSOFA','Infection suspectée · risque d’évolution défavorable',weighted('qsofa','Fréquence respiratoire ≥ 22/min|Conscience altérée|Pression systolique ≤ 100 mmHg'),3,s=>(s>=2?'Risque accru. Évaluation urgente. ':'Un score bas n’exclut pas un sepsis. ')+'Ne pas utiliser seul pour le dépistage.',sepsis);
 add('news2','NEWS2','Adulte · dégradation aiguë · échelle 1',[
   value('Respirations par minute',0,120,true),value('SpO₂ en %',0,100,true),yes('Oxygène supplémentaire',2),value('PAS en mmHg',0,350,true),value('Pouls par minute',0,300,true),yes('Confusion nouvelle ou vigilance altérée',3),value('Température en °C',20,49)
 ],([r,o,a,p,h,c,t])=>{
   const v=[r<=8||r>=25?3:r<=11?1:r<=20?0:2,o<=91?3:o<=93?2:o<=95?1:0,a,p<=90||p>=220?3:p<=100?2:p<=110?1:0,h<=40||h>=131?3:h<=50?1:h<=90?0:h<=110?1:2,c,t<=35?3:t<=36?1:t<=38?0:t<=39?1:2];
   const {total,max,desc}=FormulesScores.news2(sum(v),v);
   return result(limited(total,max),desc+' Points par paramètre dans l’ordre de saisie — '+v.join(' · ')+'.');
 },{hint:'Échelle 1 uniquement. Si l’échelle 2 est prescrite pour une insuffisance respiratoire hypercapnique confirmée, utiliser la grille correspondante.',...formLink('Royal College of Physicians · NEWS2','https://www.rcp.ac.uk/resources/national-early-warning-score-news-2/')});
 const gcs=marked('glasgow',[
   'Quand ouvre-t-elle les yeux ?|Jamais|À la pression|À la voix|Spontanément',
   'Quelle est la meilleure réponse verbale ?|Aucune|Sons sans mots|Mots isolés|Conversation confuse|Réponses orientées',
   'Quelle est la meilleure réponse motrice ?|Aucune|Extension|Flexion anormale|Retrait par flexion normale|Localise le stimulus|Exécute une consigne'
 ]);
 for(const f of gcs)f.choices.push([0,'Non testable']);
 add('glasgow','Glasgow · GCS','Évaluation de la conscience',gcs,([e,v,m])=>{
   const details='E'+(e||'NT')+' V'+(v||'NT')+' M'+(m||'NT')+'. ';
   return e&&v&&m?result(limited(e+v+m,15),details+(e+v+m===15?'Réponses maximales. ':'Vigilance ou réponses altérées. ')+'Préciser les facteurs limitants et surveiller l’évolution.'):result('Total non calculable',details+'Une composante non testable ne vaut pas une absence de réponse.');
 },{hint:'Décris les meilleures réponses observées par un examinateur formé. Tiens compte de la sédation, de l’intubation et des obstacles à la communication.',...formLink('Glasgow Coma Scale','https://www.glasgowcomascale.org/')});


 const organFailure=observed([
   'Quel est le rapport PaO₂/FiO₂ en mmHg ?|Au moins 400|300 à moins de 400|Moins de 300 sans assistance ou 200 à moins de 300 avec assistance|100 à moins de 200 avec assistance|Moins de 100 avec assistance respiratoire',
   'Combien de plaquettes en G/L ?|Au moins 150|100 à moins de 150|50 à moins de 100|20 à moins de 50|Moins de 20',
   'Quelle bilirubine en mg/dL ?|Moins de 1,2|1,2 à 1,9|2 à 5,9|6 à 11,9|Au moins 12',
   'Quel soutien circulatoire en µg/kg/min pendant au moins une heure ?|Aucun, PAM ≥ 70 mmHg|Aucun, PAM < 70 mmHg|Dopamine ≤ 5 ou dobutamine|Dopamine > 5 à 15, adrénaline ou noradrénaline ≤ 0,1|Dopamine > 15, adrénaline ou noradrénaline > 0,1',
   'Quelle créatinine en mg/dL ou diurèse sur 24 h ?|Moins de 1,2|1,2 à 1,9|2 à 3,4|3,5 à 4,9 ou moins de 500 mL|Au moins 5 ou moins de 200 mL'
 ]);
 add('sofa','SOFA classique','Défaillances d’organes · six fonctions',[...organFailure,...gcs],v=>{
   const neuro=v.slice(5);
   if(neuro.includes(0))return result('Total non calculable','Le Glasgow est incomplet. Vérifier la sédation, les composantes non testables et les données de référence.');
   const score=sum(neuro),points=score===15?0:score>=13?1:score>=10?2:score>=6?3:4;
   return result(limited(sum(v.slice(0,5))+points,24),'Glasgow '+limited(score,15)+'. Comparer le SOFA au niveau basal. Une hausse aiguë d’au moins 2 points en lien avec une infection évoque un sepsis.');
 },{...sepsis,hint:'Version historique. Pour chaque fonction, retiens la situation la plus défavorable sur 24 h. Les trois dernières questions calculent le Glasgow. Prends en compte les facteurs qui gênent son évaluation.'});
 add('charlson','Charlson','Comorbidités · indice ajusté sur l’âge',[
   steps('Âge','< 50 ans','50–59 ans','60–69 ans','70–79 ans','≥ 80 ans'),
   ...'Infarctus|Insuffisance cardiaque|Atteinte artérielle périphérique|Maladie cérébrovasculaire|Démence|Maladie pulmonaire chronique|Connectivite|Ulcère gastroduodénal'.split('|').map(s=>yes(s)),
   choose('Atteinte hépatique',[[0,'Non'],[1,'Légère'],[3,'Modérée à sévère']]),steps('Diabète','Non','Sans complication','Avec atteinte d’organe'),
   yes('Hémiplégie',2),yes('Maladie rénale modérée ou sévère',2),choose('Tumeur solide',[[0,'Non'],[2,'Non métastatique, active ou diagnostiquée depuis moins de cinq ans'],[6,'Métastatique']]),yes('Leucémie',2),yes('Lymphome',2),yes('Sida',6)
 ],v=>result(sum(v)+' points','Sans l’âge, '+sum(v.slice(1))+' points. Une charge de comorbidités élevée ne prédit pas à elle seule le devenir individuel.'));
 points('child_pugh','Child-Pugh','Sévérité de la cirrhose',marked('child_pugh',[
   'Quel tableau neurologique ?|Pas d’encéphalopathie|Troubles légers ou modérés, grades I ou II|Somnolence profonde à coma, grades III ou IV',
   'L’ascite est-elle contrôlée ?|Aucune ascite|Faible et contrôlée par le traitement|Importante ou réfractaire',
   'Quelle bilirubine totale en mg/dL ?|Moins de 2|De 2 à 3|Plus de 3',
   'Quelle albuminémie en g/L ?|Plus de 35|De 28 à 35|Moins de 28',
   'Quel INR ?|Moins de 1,7|De 1,7 à 2,3|Plus de 2,3'
 ]),15,s=>'Classe '+(s<=6?'A, atteinte la moins sévère':s<=9?'B, atteinte intermédiaire':'C, atteinte sévère')+'. Interpréter avec le bilan hépatologique.',{hint:'Version usuelle avec INR, hors adaptation pour maladie cholestatique. Un anticoagulant peut fausser l’interprétation.'});

 add('meld','MELD-Na','Hépatopathie · formule historique de 2016',[
   value('Bilirubine en mg/dL',0.01,150),value('INR',0.1,50),value('Créatinine en mg/dL',0.01,50),value('Sodium en mmol/L',80,200),yes('Au moins deux dialyses ou 24 h d’épuration continue dans les sept derniers jours ?')
 ],([b,i,c,n,d])=>{
   const ln=x=>Math.log(Math.max(x,1));
   const base=Math.min(40,Math.max(6,Math.round(3.78*ln(b)+11.2*ln(i)+9.57*ln(d?4:Math.min(c,4))+6.43)));
   const diff=137-Math.max(125,Math.min(137,n));
   return result('MELD-Na '+(base<=11?base:Math.min(40,Math.round(base+(1.32-.033*base)*diff))),'MELD initial de '+base+'. Pour une décision de transplantation, consulter le centre spécialisé.');
 },{hint:'Ancienne formule de révision, distincte du MELD 3.0. Vérifie les unités avant de calculer.'});
 const limb=(side,time)=>side+' · maintien pendant '+time+' s ?|Maintenu|Descend sans toucher le support|Lutte contre la pesanteur puis retombe|Bouge sans vaincre la pesanteur|Aucun mouvement';
 const nih=observed([
   'Comment réagit-elle à l’examinateur ?|Éveillée|Réveillée par stimulation légère|Stimulation répétée nécessaire|Réponses réflexes seules ou aucune réaction',
   'Les deux réponses d’orientation sont-elles justes ?|Les deux|Une seule|Aucune',
   'Les deux consignes sont-elles exécutées ?|Les deux|Une seule|Aucune',
   'Comment est le regard horizontal ?|Normal|Limitation partielle|Déviation ou paralysie complète',
   'Quel est le déficit du champ visuel ?|Aucun|Partiel|Hémianopsie complète|Déficit bilatéral',
   'Quelle est l’atteinte du visage ?|Aucune asymétrie|Asymétrie discrète|Paralysie partielle surtout inférieure|Paralysie complète',
   limb('Bras gauche',10),limb('Bras droit',10),limb('Jambe gauche',5),limb('Jambe droite',5),
   'Ataxie clairement distincte de la faiblesse ?|Absente|Un membre|Deux membres',
   'Quelle est la perte de sensibilité ?|Aucune|Légère ou modérée|Sévère ou complète',
   'Comment est le langage ?|Normal|Aphasie légère ou modérée|Aphasie sévère|Aphasie globale ou mutisme',
   'Comment articule-t-elle ?|Clairement|Dysarthrie compréhensible|Parole inintelligible ou anarthrie',
   'Observe-t-on une extinction ou une négligence ?|Aucune|Une modalité|Plusieurs modalités ou négligence profonde'
 ]);
 for(const i of [6,7,8,9,10,13])nih[i].choices.push([-1,'Non testable selon le protocole']);
 add('nihss','NIHSS','AVC · sévérité du déficit neurologique',nih,v=>{
   const n=sum(v);
   const problem=v.includes(-1);
   return result(problem?'Total non calculable':limited(n,42),(problem?'Préciser les obstacles à l’examen. ':n?'Déficit coté. Suivre son évolution. ':'Aucun déficit coté. ')+'Toute suspicion d’AVC justifie l’alerte immédiate de la filière dédiée, même pour un score nul.');
 },{hint:'Exercice après examen standardisé par une personne formée. Utiliser le support officiel, notamment en cas de coma, d’aphasie ou de limitation motrice préexistante.',...formLink('NIH · Échelle AVC','https://www.ninds.nih.gov/health-information/stroke/assess-and-treat/nih-stroke-scale')});

 add('tug','Timed Up and Go · TUG','Marche, équilibre et risque de chute',[value('Durée en secondes',0.1,120)],([t])=>{
   const r=FormulesScores.tug({tug_time:t});return result(fr(t)+' s',r.interp);
 },{...mobility,hint:'Chronomètre le lever, la marche sur 3 m, le demi-tour, le retour et la position assise. Sécurise le parcours et note l’aide habituelle.'});
 points('sppb','SPPB','Performance physique des membres inférieurs',observed([
   'Quelles positions tient-elle en sécurité ?|Pieds joints moins de 10 s|Pieds joints 10 s, semi-tandem moins de 10 s|Semi-tandem 10 s, tandem moins de 3 s|Tandem de 3 à moins de 10 s|Tandem 10 s',
   'Meilleur temps de marche sur 4 m ?|Impossible|Plus de 8,70 s|De 6,21 à 8,70 s|De 4,82 à 6,20 s|Moins de 4,82 s',
   'Temps pour cinq levers de chaise sans les bras ?|Impossible ou plus de 60 s|De 16,70 à 60 s|De 13,70 à 16,69 s|De 11,20 à 13,69 s|11,19 s ou moins'
 ]),12,s=>(s<=8?'Performance physique basse selon EWGSOP2. ':'Au-dessus du seuil de performance basse d’EWGSOP2. ')+'Interpréter avec la force et la masse musculaires.',{hint:safeTest,...formLink('SPPB · protocole et mesures','https://www.sralab.org/rehabilitation-measures/short-physical-performance-battery')});
 points('barthel','Barthel','Indépendance fonctionnelle',marked('barthel',[
   'Comment prend-elle ses repas ?|Doit être nourrie|Aide pour couper ou préparer les bouchées|Mange seule',
   'Prend-elle un bain ou une douche seule ?|Aide nécessaire|Seule',
   'Peut-elle assurer ses soins de présentation ?|Aide nécessaire|Seule, matériel disponible',
   'Comment s’habille-t-elle ?|Dépendante|Réalise au moins la moitié|Entièrement seule',
   'Contrôle des selles ?|Incontinence ou lavements réalisés par un tiers|Accident occasionnel|Continence',
   'Contrôle des urines ?|Incontinence ou sonde gérée par un tiers|Fuite occasionnelle|Continence ou sonde gérée seule',
   'Comment utilise-t-elle les toilettes ?|Dépendante|Fait une partie seule|Entièrement seule',
   'Comment passe-t-elle du lit au fauteuil ?|Ne tient pas assise|Aide physique importante|Aide légère ou surveillance|Seule',
   'Comment parcourt-elle environ 50 m ?|N’y arrive pas|En fauteuil de façon autonome|À pied avec une personne|À pied sans aide humaine',
   'Comment franchit-elle un escalier ?|Impossible|Aide ou surveillance|Seule, aide technique possible'
 ]),100,s=>(s===100?'Autonomie pour ces activités. ':s<=20?'Dépendance majeure pour les activités observées. ':'Une aide reste nécessaire pour certaines activités. ')+activity);
 points('fab','FAB · BREF','Fonctions exécutives',[
   successes('Combien de rapprochements conceptuels corrects ?',3),
   steps('Combien de mots recevables en une minute ?','0 à 2','3 à 5','6 à 9','10 ou plus'),
   steps('Comment reproduit-elle la séquence motrice ?','Échec même accompagnée','Trois séries avec le modèle uniquement','Trois à cinq séries seule','Au moins six séries seule'),
   ...['consignes contradictoires','inhibition'].map(t=>steps('Quelle performance en '+t+' ?','Imite au moins quatre fois de suite','Plus de deux erreurs sans imitation persistante','Une ou deux erreurs','Aucune erreur')),
   steps('Que fait-elle lors de l’épreuve de préhension ?','Saisit malgré la consigne de ne pas le faire','Saisit spontanément, corrige sur consigne','Hésite, demande quoi faire','Ne saisit pas')
 ],18,(s,v)=>'Domaines à approfondir · '+(['conceptualisation','fluence','séquences','interférences','inhibition','préhension'].filter((_,i)=>v[i]<3).join(', ')||'aucun écart observé')+'. '+cognition,{hint:official});
 const np='Convictions délirantes|Hallucinations|Agitation ou agressivité|Humeur dépressive|Anxiété|Euphorie|Apathie|Désinhibition|Irritabilité|Gestes répétitifs inhabituels|Sommeil|Appétit'.split('|');
 const npiFields=np.flatMap((name,i)=>[
   steps(name+' · à quelle fréquence ?','Jamais','Moins d’une fois par semaine','Environ une fois par semaine','Plusieurs fois par semaine','Chaque jour ou davantage'),
   {...pick(name+' · quelle intensité ?','Légère|Modérée|Sévère',[1,2,3]),when:[2*i,1,2,3,4]}
 ]);
 points('npi','NPI','Symptômes neuropsychiatriques',npiFields,144,(s,v)=>{
   const main=np.filter((_,i)=>v[i]&&v[i]===Math.max(...v));
   return (s?'Manifestations les plus marquées · '+main.join(', ')+'. ':'Aucun signe rapporté. ')+'Évaluer séparément le retentissement pour l’aidant. Rechercher un facteur déclenchant en cas de changement aigu.';
 },{hint:'À partir de l’entretien de référence avec l’aidant. L’intensité se renseigne seulement si le symptôme est présent.',convert:v=>np.map((_,i)=>v[2*i]*(v[2*i+1]||0))});
 const cdrFields=observed([
   'Quelle est la difficulté de mémorisation ?|Pas de retentissement|Oublis légers répétés|Oublis récents gênant le quotidien|Nouvelles informations vite perdues|Souvenirs très fragmentaires',
   'Comment se repère-t-elle ?|Bien orientée|Légère imprécision dans les dates|Erreurs nettes dans le temps|Difficultés aussi dans les lieux|Se reconnaît seulement elle-même',
   'Comment résout-elle les problèmes du quotidien ?|Comme avant|Difficulté discrète|Difficulté notable pour les tâches complexes|Jugement très altéré|Ne peut plus décider',
   'Quelles activités extérieures garde-t-elle ?|Habituelles|Très légère difficulté|Participation possible avec aide|Accompagnement indispensable|Plus d’activité extérieure possible',
   'À la maison et pour ses loisirs ?|Comme avant|Légère baisse|Abandon des tâches difficiles|Seulement des occupations simples|Plus d’activité significative',
   'Quelle aide pour les soins personnels ?|Autonome|Rappels nécessaires|Assistance physique|Dépendance importante'
 ],[...Array(5).fill([0,.5,1,2,3]),[0,1,2,3]]);
 function globalCdr([m,...rest]){
   const above=rest.filter(x=>x>m),below=rest.filter(x=>x<m);
   if(m===0)return above.length>=2 ? .5 : 0;
   if(m===.5)return above.length>=3?1:.5;
   if(Math.max(above.length,below.length)<3||Math.min(above.length,below.length)===2)return m;
   const side=above.length>=3?above:below;
   const count=x=>side.filter(k=>k===x).length;
   return Math.max(.5,side.slice().sort((x,y)=>count(y)-count(x)||Math.abs(m-x)-Math.abs(m-y))[0]);
 }
 add('cdr','CDR','Stade clinique des troubles cognitifs',cdrFields,v=>{
   const s=globalCdr(v);
   return result('CDR '+fr(s),({0:'Aucune atteinte cotée',0.5:'Atteinte incertaine ou très légère',1:'Atteinte légère',2:'Atteinte modérée',3:'Atteinte sévère'})[s]+'. Somme des domaines '+limited(sum(v),18)+'. La mémoire a un rôle central dans le stade global.');
 },{hint:'Estimation pédagogique après entretien standardisé. Retiens les limitations dues aux troubles cognitifs, indépendamment des limitations physiques.',...formLink('Washington University · Règles du stade global','https://knightadrc.wustl.edu/professionals-clinicians/cdr-dementia-staging-instrument/cdr-scoring-rules/')});
 const phq='Manque d’intérêt ou de plaisir|Tristesse ou sentiment de désespoir|Sommeil perturbé ou excessif|Fatigue, manque d’énergie|Perte d’appétit ou excès alimentaires|Dévalorisation ou sentiment d’échec|Difficulté à se concentrer|Ralentissement ou agitation perceptible par les autres|Pensées de mort ou envie de se faire du mal'.split('|');
 points('phq9','PHQ-9','Symptômes dépressifs',phq.map(t=>steps(t+' · à quelle fréquence ?','Jamais','Quelques jours','Plus de la moitié des jours','Presque chaque jour')),27,(s,v)=>(v[8]?'Évaluer immédiatement la sécurité et le risque suicidaire. ':'')+'Symptômes '+['minimes','légers','modérés','modérément sévères','sévères'][Math.min(4,Math.floor(s/5))]+'. '+mood,{hint:'Prends en compte les deux dernières semaines. En présence d’idées suicidaires, évaluer la sécurité sans attendre le total.'});
 points('four_at','4AT','Confusion aiguë et troubles cognitifs',marked('four_at',[
   'Quel est le niveau d’éveil ?|Normal ou légère somnolence dissipée en moins de 10 s|Vigilance nettement anormale',
   'Combien d’erreurs aux quatre questions d’orientation AMT4 ?|Aucune|Une seule|Deux ou plus, ou épreuve impossible',
   'Combien de mois à rebours depuis décembre ?|Au moins sept corrects|Moins de sept ou refus|Impossible du fait de l’état clinique',
   'Changement mental aigu ou fluctuant apparu en deux semaines et encore présent dans les dernières 24 h ?|Non|Oui'
 ]),12,s=>(s>=4?'Syndrome confusionnel possible. Évaluation clinique rapide.':s?'Trouble cognitif possible.':'Un résultat nul n’exclut pas un syndrome confusionnel.')+' Comparer à l’état habituel avec l’entourage.',{...delirium,hint:'Pour l’orientation, on vérifie l’âge, la date de naissance, le lieu et l’année en cours.'});

 add('frax','FRAX®','Risque de fracture à 10 ans',[],null,formLink('Ouvrir FRAX® et choisir le pays','https://fraxplus.org/fr/calculation-tool/'));
 points('nrs2002','NRS-2002','Risque nutritionnel à l’hôpital',[
   steps('Quel profil nutritionnel s’applique ?','Pas de dégradation rapportée','Perte > 5 % en 3 mois ou apports autour de 50 à 75 % des besoins','Perte > 5 % en 2 mois, IMC de 18,5 à 20,5 avec altération générale ou apports autour de 25 à 50 %','Perte > 5 % en 1 mois ou > 15 % en 3 mois, IMC < 18,5 avec altération générale ou apports ≤ 25 %'),
   steps('Quel est le retentissement métabolique de la maladie ?','Besoins habituels','Modeste, par exemple fracture de hanche ou maladie chronique compliquée','Important, par exemple AVC, pneumonie sévère ou chirurgie abdominale majeure','Majeur, par exemple traumatisme crânien sévère ou soins intensifs avec APACHE II > 10'),
   yes('La personne a-t-elle 70 ans ou plus ?')
 ],7,s=>s>=3?'Risque nutritionnel. Établir un plan adapté.':'Réévaluer chaque semaine et en cas de changement clinique.',{hint:'Étape finale du dépistage. Pour les apports, considère la semaine écoulée. Retiens le profil le plus sévère applicable.',...formLink('ESPEN · Dépistage nutritionnel','https://espen.org/documents/Screening.pdf')});
 points('dn4','DN4','Composante neuropathique de la douleur',checks('La douleur brûle-t-elle ?|Y a-t-il une sensation douloureuse de froid ?|Ressent-elle des décharges électriques ?|Des fourmillements dans cette zone ?|Des picotements ?|Une impression d’engourdissement ?|Des démangeaisons associées ?|À l’examen, le toucher est-il moins perçu ?|La piqûre est-elle moins perçue ?|Le frottement léger provoque-t-il ou accentue-t-il la douleur ?'),10,s=>(s>=4?'Composante neuropathique probable. ':'Le résultat ne suffit pas à exclure une composante neuropathique. ')+pain,{hint:'Décris une même zone douloureuse pour les sept signes rapportés et les trois constatations à l’examen.'});
 const sleeps=q=>steps(q,'Jamais','Moins d’une fois par semaine','Une ou deux fois par semaine','Au moins trois fois par semaine');
 const nights='Réveil nocturne ou trop précoce|Lever pour uriner|Difficulté à respirer|Toux ou ronflements marqués|Froid|Chaleur|Cauchemars|Douleurs|Autre gêne nocturne'.split('|');
 const pairScore=n=>n===0?0:n<=2?1:n<=4?2:3;
 add('psqi','PSQI','Qualité du sommeil',[
   steps('Comment juge-t-elle ses nuits ?','Très bonnes','Plutôt bonnes','Plutôt mauvaises','Très mauvaises'),
   value('Délai habituel avant le sommeil, en minutes',0,1440,true),
   sleeps('À quelle fréquence met-elle plus de 30 minutes à dormir ?'),
   value('Durée habituelle du sommeil en heures, par exemple 6,5',0,24),value('Temps total passé au lit en heures, par exemple 8',.1,24),
   ...nights.map(n=>sleeps(n+' · à quelle fréquence le sommeil est-il gêné ?')),
   sleeps('À quelle fréquence utilise-t-elle un traitement pour dormir ?'),
   sleeps('À quelle fréquence peine-t-elle à rester éveillée en journée ?'),
   steps('Quel est le retentissement sur son entrain ?','Aucun','Faible','Assez marqué','Très important')
 ],v=>{
   const [,delay,late,h,bed]=v;
   if(h>bed)return {invalid:4,message:'Le temps passé au lit doit couvrir la durée du sommeil.'};
   const efficiency=100*h/bed;
   const components=[v[0],pairScore((delay<=15?0:delay<=30?1:delay<=60?2:3)+late),h>7?0:h>=6?1:h>=5?2:3,
     efficiency>=85?0:efficiency>=75?1:efficiency>=65?2:3,Math.ceil(sum(v.slice(5,14))/9),v[14],pairScore(v[15]+v[16])];
   const s=sum(components);
   return result(limited(s,21),(s>5?'Qualité du sommeil altérée à explorer. ':'Un score bas ne permet pas d’écarter un trouble. ')+'Efficacité du sommeil estimée à '+fr(efficiency)+' %.');
 },{hint:'Exercice de calcul sur le dernier mois. Renseigne les durées moyennes par nuit et la fréquence des troubles à partir du recueil standardisé.',...formLink('Université de Pittsburgh · Sommeil','https://www.sleep.pitt.edu/psqi')});
 const sedation=['Agitée, anxieuse ou opposante','Calme et coopérante','Répond seulement aux consignes','Endormie, réaction rapide au stimulus','Endormie, réaction lente au stimulus','Pas de réaction au stimulus'];
 add('ramsay','Ramsay','Profondeur de sédation',[choose('Quelle est la meilleure réaction observée ?',sedation.map((t,i)=>[i+1,t]))],([s])=>result('Ramsay '+s+' / 6',sedation[s-1]+'. Confronter à l’objectif de sédation et contrôler la respiration.'));
 // Exemples selon la même liste ACB 2012. Ne pas traiter une molécule absente comme un zéro.
 const medicines=[
   'Alprazolam|Aténolol|Captopril|Cimétidine|Codéine|Colchicine|Diazépam|Digoxine|Fentanyl|Furosémide|Halopéridol|Lopéramide|Métoprolol|Morphine|Nifédipine|Prednisone|Rispéridone|Warfarine',
   'Amantadine|Carbamazépine|Cyproheptadine|Loxapine|Oxcarbazépine|Pimozide',
   'Amitriptyline|Atropine|Chlorpromazine|Clomipramine|Clozapine|Diphénhydramine|Hydroxyzine|Imipramine|Olanzapine|Oxybutynine|Paroxétine|Prométhazine|Quétiapine|Scopolamine|Toltérodine|Trimipramine'
 ].flatMap((list,i)=>list.split('|').map(name=>[name,i+1])).sort(([a],[b])=>a.localeCompare(b,'fr'));
 add('acb','ACB','Charge anticholinergique',[
   {label:'Quels médicaments figurent sur l’ordonnance fictive ?',multi:medicines,min:0,max:sum(medicines.map(([,n])=>n))},
   yes('Y a-t-il un autre traitement absent de cette liste ?')
 ],([s,other])=>result((other?'Sous-total · ':'')+s+' point'+(s===1?'':'s'),(other?'Liste incomplète. Vérifier les autres molécules dans la même référence avant toute interprétation. ':s>=3?'Charge notable au seuil usuel de 3. ':'Charge en dessous du seuil de 3. ')+'Rechercher les effets indésirables et revoir les indications avec le prescripteur.'),{hint:'Sélection pédagogique de molécules de la liste ACB 2012. Coche une seule fois chaque substance présente. Une autre version peut attribuer une valeur différente.',...formLink('ACB · Liste de référence 2012','https://www.derbyshiremedicinesmanagement.org.uk/assets/Clinical_Guidelines/Formulary_by_BNF_chapter_prescribing_guidelines/BNF_chapter_4/Drugs_on_the_acb_scale.pdf')});

 add('sarcopenie','Sarcopénie · EWGSOP2','Force, masse et performance musculaires',[
   steps('Force musculaire','Conservée','Basse','Non mesurée'),steps('Quantité ou qualité musculaire','Conservée','Basse','Non mesurée'),steps('Performance physique','Conservée','Basse','Non mesurée')
 ],([f,m,p])=>result(f===2?'Mesurer la force':!f?'Force conservée':m!==1?'Sarcopénie probable':p===1?'Sarcopénie sévère':'Sarcopénie confirmée','La force basse définit la probabilité. Une masse ou qualité musculaire basse la confirme. Une performance basse indique ensuite une forme sévère.'),{hint:'Force basse si préhension < 27 kg chez l’homme ou < 16 kg chez la femme, ou cinq levers de chaise en plus de 15 s. Une vitesse ≤ 0,8 m/s traduit une performance basse.',...formLink('EWGSOP2 · Consensus européen','https://academic.oup.com/ageing/article/48/1/16/5126243')});
 const drank=q=>steps(q,'Jamais','Moins d’une fois par mois','Chaque mois','Chaque semaine','Presque tous les jours');
 const past=q=>pick(q,'Non|Oui, il y a plus d’un an|Oui, cette année',[0,2,4]);
 points('audit','AUDIT','Consommation d’alcool · questionnaire complet',[
   steps('À quelle fréquence boit-elle de l’alcool ?','Jamais','Au plus une fois par mois','Deux à quatre fois par mois','Deux ou trois fois par semaine','Au moins quatre fois par semaine'),
   ...[steps('Combien de verres standard les jours où elle boit ?','Un ou deux','Trois ou quatre','Cinq ou six','Sept à neuf','Au moins dix'),
   drank('À quelle fréquence arrive-t-elle à six verres ou davantage en une occasion ?'),
   drank('Lui arrive-t-il de ne pas réussir à s’arrêter de boire ?'),drank('L’alcool l’empêche-t-il de remplir ses obligations ?'),
   drank('Boit-elle dès le matin pour se remettre après avoir bu ?'),drank('Éprouve-t-elle des remords après avoir bu ?'),drank('Oublie-t-elle une partie de la soirée après avoir bu ?')].map(f=>({...f,when:[0,1,2,3,4]})),
   past('Sa consommation a-t-elle déjà provoqué une blessure chez elle ou chez un tiers ?'),
   past('Un proche ou un professionnel a-t-il exprimé une inquiétude ou conseillé de réduire ?')
 ],40,s=>(s>=20?'Dépendance possible, évaluation spécialisée à proposer. ':s>=16?'Risque élevé, évaluer les conséquences et organiser le suivi. ':s>=8?'Consommation à risque, discuter une réduction. ':'Sous le seuil usuel de 8. ')+'Tenir compte de la vulnérabilité liée à l’âge, des traitements, des chutes et du risque de sevrage.',{hint:'Période de douze mois sauf indication contraire. En France, un verre standard représente environ 10 g d’alcool pur.',...formLink('OMS · AUDIT','https://www.who.int/publications/i/item/WHO-MSD-MSB-01.6a')});
 points('cage','CAGE · DETA','Repérage d’un mésusage d’alcool',checks('A-t-elle déjà souhaité diminuer sa consommation ?|Les remarques sur sa façon de boire l’ont-elles déjà agacée ?|S’est-elle déjà sentie coupable de boire ?|A-t-elle déjà eu besoin d’alcool au réveil pour se sentir mieux ?'),4,s=>(s>=2?'Repérage positif. ':'Un score bas ne suffit pas à écarter un mésusage. ')+'Préciser les consommations et leurs conséquences.');
 points('g8','G8','Dépistage en oncogériatrie',[meals,loss,moves,
   steps('Quel est le retentissement de la démence ou de la dépression ?','Sévère','Modéré','Aucun trouble de ce type'),
   pick('Quel est l’IMC en kg/m² ?',bmi),pick('Plus de trois médicaments quotidiens ?','Oui|Non'),perceived,
   steps('Quel âge a-t-elle ?','Plus de 85 ans','De 80 à 85 ans','Moins de 80 ans')
 ],17,s=>s<=14?'Évaluation gériatrique approfondie à proposer.':'Poursuivre l’évaluation si la situation clinique le justifie.',formLink('G8 · Oncologik','https://oncologik.fr/uploads/files/Questionnaire-G8.pdf'));
 const jointTasks=[
   ['Se relever d’un siège sans les bras est-il douloureux ?','Monter un étage','Descendre un étage','S’accroupir','Marcher sur un sol irrégulier'],
   ['La douleur apparaît-elle après deux heures assise ?','Mettre ses chaussettes par devant','Ramasser un objet par terre','Sortir d’une voiture ou d’un fauteuil profond','Franchir un étage']
 ];
 const jointField=(which,f)=>({...f,when:[0,which]});
 add('lequesne','Lequesne','Retentissement de la gonarthrose ou coxarthrose',[
   steps('Quelle articulation est évaluée ?','Genou','Hanche'),
   steps('Quand survient la douleur nocturne ?','Pas de douleur','Au changement de position','Même immobile'),
   steps('Combien de temps dure la gêne au réveil ?','Moins d’une minute','De 1 à 15 minutes','Plus de 15 minutes'),
   yes('Une demi-heure debout augmente-t-elle la douleur ?'),steps('À quel moment la marche devient-elle douloureuse ?','Jamais','Après une certaine distance','Très tôt, avec aggravation'),
   ...jointTasks.map(([q],i)=>jointField(i,yes(q))),
   steps('Quelle distance peut-elle parcourir ?','Illimitée','Limitée mais plus de 1 km','Environ 1 km','500 à 900 m','300 à moins de 500 m','100 à moins de 300 m','Moins de 100 m'),
   steps('Quelle aide pour marcher ?','Aucune','Une canne ou béquille','Deux cannes ou béquilles'),
   ...jointTasks.flatMap(([, ...tasks],i)=>tasks.map(t=>jointField(i,pick(t+' · quelle difficulté ?','Aucune|Légère|Moyenne|Grande|Impossible',[0,.5,1,1.5,2]))))
 ],v=>{
   const n=sum(v.slice(1));
   return result(limited(n,24),(v[0]?'Hanche':'Genou')+' · '+(n===0?'Pas de gêne rapportée':n<5?'Retentissement modeste':n<8?'Retentissement moyen':n<11?'Retentissement important':n<14?'Retentissement très important':'Retentissement extrême')+'. Suivre la même articulation au fil du temps.');
 },{hint:'Choisis l’articulation pour adapter les activités proposées.'});

 add('lee_index','Lee','Indice pronostique à 4 ans · vie à domicile',[
   choose('Âge',[[0,'50–59 ans'],[1,'60–64 ans'],[2,'65–69 ans'],[3,'70–74 ans'],[4,'75–79 ans'],[5,'80–84 ans'],[7,'≥ 85 ans']]),yes('Sexe masculin',2),yes('IMC < 25 kg/m²'),yes('Diabète'),yes('Cancer hors cancer cutané mineur',2),yes('Maladie pulmonaire chronique',2),yes('Insuffisance cardiaque',2),yes('Tabagisme actuel',2),yes('Difficulté à marcher environ 400 mètres',2),yes('Difficulté à pousser ou tirer des objets lourds'),yes('Difficulté de gestion financière',2),yes('Difficulté pour le bain ou la douche',2)
 ],v=>result(sum(v)+' points','Indice de population, sans prédiction individuelle certaine. Ne fonde pas à lui seul une limitation de soins.'),{...formLink('UCSF · ePrognosis','https://eprognosis.ucsf.edu/leeschonberg.php')});
 const nutritionRef=formLink('HAS · Dénutrition à partir de 70 ans','https://www.has-sante.fr/jcms/p_3165944/fr/diagnostic-de-la-denutrition-chez-la-personne-de-70-ans-et-plus');
 const extras=[
   ['imc','IMC','Indice de masse corporelle','Poids en kg','Taille en cm',(a,b)=>a/(b/100)**2,'kg/m²',
     n=>n<22?'À partir de 70 ans, cet IMC est un critère phénotypique de dénutrition. Le diagnostic exige aussi un critère étiologique.':'À partir de 70 ans, le critère d’IMC inférieur à 22 n’est pas retrouvé. Rechercher une perte de poids ou une sarcopénie confirmée, même en cas d’obésité.',14,nutritionRef],
   ['poids','Évolution du poids','Variation pondérale','Poids de référence en kg','Poids actuel en kg',(a,b)=>(a-b)/a*100,'%',
     n=>n>0?'Perte de poids. '+(n>=10?'Le seuil de 10 % est atteint. Préciser s’il s’agit des six derniers mois ou du poids habituel avant la maladie.':n>=5?'Le seuil de 5 % est atteint. Vérifier si la perte est survenue en un mois.':'Perte inférieure à 5 %. Poursuivre la surveillance.')+' Le diagnostic de dénutrition nécessite aussi un critère étiologique.':(n<0?'Prise de poids. Rechercher notamment des œdèmes si elle est rapide.':'Poids stable sur la période.'),14,nutritionRef]
 ];
 extras.forEach(([id,name,usage,a,b,calc,unit,info,n,ref],index)=>{
   defs.set(id,{id,domaine:'Mesures rapides',chapters:[n],index});
   add(id,name,usage,[value(a,0.01,999),value(b,0.01,999)],([x,y])=>{
     const measured=calc(x,y);
     return result(fr(measured)+' '+unit,info(measured));
   },{...ref});
 });
 // Outils demandés dans les épreuves. Un identifiant stable par instrument,
 // y compris quand une cotation par somme n’aurait pas de sens clinique.
 function register(id,peer,chapters){
   defs.set(id,{id,domaine:defs.get(peer).domaine,chapters});
 }
 register('pression','imc',[12]);
 defs.get('pression').index=2;
 add('pression','Pression au lever','Hypotension orthostatique · PAS et PAD',[
   value('Systolique couchée en mmHg',40,300),value('Systolique debout en mmHg',40,300),
   {...value('Diastolique couchée en mmHg',15,200),optionalPair:[2,3]},
   {...value('Diastolique debout en mmHg',15,200),optionalPair:[2,3]}
 ],([a,b,c,d])=>{
   const full=c!=null&&d!=null,sys=a-b,dia=c-d;
   if(full&&(c>=a||d>=b))return {invalid:c>=a?2:3,message:'La diastolique doit être inférieure à la systolique de la même mesure.'};
   const desc=sys>=20?'Une telle baisse remplit le critère systolique.':'Pas de baisse systolique de 20 mmHg.';
   return result('PAS '+fr(sys)+' mmHg'+(full?' · PAD '+fr(dia)+' mmHg':''),desc+(full?(dia>=10?' Le critère diastolique est atteint.':' Le critère diastolique n’est pas atteint.'):' Sans les deux diastoliques, le critère de PAD reste inconnu.')+' Vérifier que la chute de pression est soutenue dans les trois premières minutes et noter le pouls et les symptômes.');
 },{hint:'Mesures après cinq minutes couché puis à une et trois minutes debout si le lever est sûr. Comparer un même temps debout à la fois. Les deux diastoliques sont facultatives.',...formLink('SFHTA · Hypotension orthostatique','https://www.sfhta.eu/wp-content/uploads/2012/07/Consensus_d_experts_decembre_2014_SFHTA.pdf#page=2')});
 register('fried','egs',[1,12,14]);
 points('fried','Fried','Phénotype de fragilité physique',checks(
   'Perte involontaire en un an de plus de 4,5 kg ou d’au moins 5 % du poids|Efforts inhabituels ou manque d’élan au moins trois jours sur les sept derniers|Dépense liée à l’activité physique inférieure au seuil du protocole|Marche lente selon le sexe et la taille|Force de préhension basse au dynamomètre selon le sexe et l’IMC'
 ),5,(s,v)=>{
   const items=['perte de poids','épuisement','activité réduite','marche lente','faible préhension'].filter((_,i)=>v[i]);
   return (s>=3?'Fragile':s?'Préfragile':'Robuste')+'. '+(s?'Critères présents — '+items.join(', ')+'. ':'Aucun critère retrouvé. ')+(s?'Préciser les causes et les possibilités d’intervention par une évaluation gériatrique.':'Tenir aussi compte des difficultés cognitives et sociales.');
 },formLink('Fried et coll. · Cardiovascular Health Study','https://pubmed.ncbi.nlm.nih.gov/11253156/'));
 register('spesi','wells_ep',[16,2]);
 points('spesi','sPESI','Embolie pulmonaire confirmée · pronostic à 30 jours',checks(
   'Âge > 80 ans|Cancer|Insuffisance cardiaque ou maladie pulmonaire chronique|Fréquence cardiaque ≥ 110/min|Pression systolique < 100 mmHg|Saturation en oxygène < 90 %'
 ),6,n=>n?'Risque non faible. Évaluer notamment la fonction ventriculaire droite et la troponine.':'Risque faible sur ce score seul. Vérifier la stabilité, le ventricule droit et les conditions de prise en charge.',
 {hint:'Une instabilité hémodynamique impose une prise en charge urgente, indépendamment du score.',...formLink('ESC · Pronostic de l’embolie pulmonaire, tableau 7','https://academic.oup.com/eurheartj/article/41/4/543/5556136')});
 const muscleRef=formLink('EWGSOP2 · Force et performance physique','https://academic.oup.com/ageing/article/48/1/16/5126243');
 const secure='Renseigner une épreuve déjà observée en sécurité. Une épreuve non réalisée ne vaut pas zéro.';
 register('unipodal','tug',[12]);
 add('unipodal','Appui unipodal','Équilibre statique · risque de chute',[value('Durée sur un pied en secondes',0,600)],([s])=>result(fr(s)+' s',
   (s<5?'Maintien inférieur à 5 s. Risque accru de chute.':'Maintien d’au moins 5 s. Le seuil de risque de cette épreuve n’est pas franchi.')+' Compléter par l’histoire des chutes et l’observation de la marche.'),
 {hint:secure,...formLink('HAS · Équilibre statique et chute','https://www.has-sante.fr/upload/docs/application/pdf/2020-12/pied_de_la_personne_agee_-_fiche_outil_n12_medecin_premier_recours_evaluations_traitements_podologiques_risques_chutes.pdf#page=2')});
 register('marche4','tug',[12,14]);
 add('marche4','Vitesse de marche','Performance physique sur 4 mètres',[value('Temps pour 4 mètres en secondes',1,600)],([t])=>result(fr(4/t)+' m/s',
   (t>=5?'Performance basse selon EWGSOP2.':'Vitesse supérieure au seuil de performance basse de l’EWGSOP2.')+' Interpréter avec la force et la masse musculaires.'),
 {hint:secure,...muscleRef});
 register('levers5','tug',[12,14]);
 add('levers5','Cinq levers de chaise','Force des membres inférieurs',[value('Durée des cinq levers en secondes',1,600)],([s])=>result(fr(s)+' s',
   (s>15?'Force basse selon EWGSOP2. Rechercher une sarcopénie.':'Le seuil de plus de 15 s n’est pas dépassé.')+' Tenir compte de la douleur et de l’équilibre.'),
 {hint:secure,...muscleRef});
 register('iadl4','iadl',[3,9]);
 add('iadl4','IADL à 4 items','Autonomie instrumentale · repérage cognitif',checks(
   'A-t-elle besoin d’aide pour utiliser le téléphone|A-t-elle besoin d’aide pour prendre les transports|Faut-il l’aider à prendre ses médicaments|Faut-il l’aider à gérer son budget'
 ),v=>{
   const n=sum(v);
   return result(n+' activité'+(n>1?'s':'')+' avec aide sur 4',(n?'Comparer au niveau antérieur. Préciser les raisons des difficultés et leur retentissement.':'Autonomie rapportée pour ces quatre activités.')+' Le nombre d’aides ne suffit pas à diagnostiquer un trouble neurocognitif.');
 },{hint:'Rechercher une perte d’autonomie récente. Une activité jamais pratiquée doit être explorée avant de conclure.',...formLink('Barberger-Gateau et coll. · IADL à quatre items','https://pubmed.ncbi.nlm.nih.gov/8310892/')});
 register('denutrition','mna_sf',[14]);
 add('denutrition','Dénutrition · HAS','Diagnostic et sévérité à partir de 70 ans',[
   steps('Quel seuil de perte de poids est atteint ?','Aucun des seuils ci-dessous','Au moins 5 % en un mois, ou 10 % en six mois ou depuis le poids habituel avant maladie','Au moins 10 % en un mois, ou 15 % en six mois ou depuis le poids habituel avant maladie'),
   steps('Quel est l’IMC en kg/m² ?','22 ou plus','De 20 à moins de 22','Moins de 20'),
   yes('Sarcopénie confirmée'),yes('Apports réduits de moitié ou plus pendant plus d’une semaine, ou toute réduction pendant plus de deux semaines'),
   yes('Malabsorption ou maldigestion'),yes('Agression aiguë, maladie chronique évolutive ou maladie maligne évolutive'),
   steps('Albuminémie en g/L','Non disponible','Supérieure à 30','Inférieure ou égale à 30')
 ],([loss,bmi,sarc,intake,absorption,stress,alb])=>{
   const phenotype=loss||bmi||sarc,cause=intake||absorption||stress;
   if(!phenotype||!cause)return result('Diagnostic non établi',(!phenotype&&!cause?'Aucun des deux groupes de critères n’est renseigné comme positif.':!phenotype?'Il manque un critère phénotypique.':'Il manque un critère étiologique.')+' L’albuminémie seule ne pose pas le diagnostic.');
   const signs=['perte de poids','IMC < 20 kg/m²','albuminémie ≤ 30 g/L'].filter((_,i)=>[loss,bmi,alb][i]===2);
   return result(signs.length?'Dénutrition sévère':alb?'Dénutrition modérée':'Dénutrition établie','Phénotype et cause réunis. '+(signs.length?'Sévérité établie par '+signs.join(', ')+'.':alb?'Aucun critère de sévérité retrouvé.':'Sans albuminémie, un critère de sévérité reste à vérifier.'));
 },{hint:'Si plusieurs seuils sont franchis, retenir le plus sévère. Une donnée inconnue ne vaut pas une réponse négative.',...nutritionRef});
 register('cockcroft','imc',[16]);
 add('cockcroft','Cockcroft-Gault','Clairance estimée de la créatinine',[
   choose('Sexe utilisé dans la formule',[[1.04,'Femme'],[1.23,'Homme']]),value('Âge en années',18,120,true),value('Poids en kg',10,350),value('Créatininémie en µmol/L',10,2500)
 ],([k,age,kg,cr])=>result(fr((140-age)*kg*k/cr)+' mL/min','Clairance estimée en valeur absolue. Pour un médicament, vérifier la méthode demandée par son RCP. Éviter cette estimation si la créatinine varie rapidement.'),
 {hint:'Réservé aux exercices chez l’adulte avec fonction rénale stable. Prudence en cas de sarcopénie, obésité ou œdèmes.',...formLink('HAS · Formule de Cockcroft-Gault','https://www.has-sante.fr/jcms/c_1065020/creatinine-document-de-cadrage#page=13')});
 register('cst','imc',[2]);
 add('cst','Saturation de la transferrine','CST · exploration du bilan martial',[
   value('Fer sérique en µmol/L',0,300),value('Capacité totale de fixation en µmol/L',1,300)
 ],([iron,capacity])=>iron>capacity?{invalid:1,message:'Le fer dépasse la capacité de fixation. Vérifie les unités et les valeurs.'}:result(fr(100*iron/capacity)+' %',(iron/capacity<.2?'CST inférieur au repère de 20 %. Disponibilité du fer réduite, à interpréter selon la maladie associée.':'CST au moins égal à 20 %.')+' Confronter à la ferritine et au contexte inflammatoire.'),
 formLink('HAS · Bilan martial en contexte inflammatoire','https://www.has-sante.fr/upload/docs/application/pdf/2026-06/rapport_coeff_sat_transferrine_inflammation_me.pdf#page=15'));
 register('eau','imc',[14,16]);
 add('eau','Déficit en eau libre','Hypernatrémie · estimation chez la personne âgée',[
   choose('Estimation de l’eau corporelle',[[.45,'Femme âgée · 45 % du poids'],[.5,'Homme âgé · 50 % du poids']]),
   value('Poids en kg',10,350),value('Natrémie en mmol/L',146,220)
 ],([k,kg,na])=>result('≈ '+fr(k*kg*(na/140-1))+' L','Estimation théorique du déficit total pour une natrémie de référence à 140 mmol/L. Elle ne donne ni un débit de perfusion ni un volume à administrer en une journée.'),
 {hint:'Exercice de calcul hors hyperglycémie. Les coefficients sont approximatifs et varient avec la corpulence et l’hydratation.',...formLink('Revue clinique · Hypernatrémie','https://pmc.ncbi.nlm.nih.gov/articles/PMC10175862/')});
 const testsMemoire=formLink('HAS · Repérage des troubles cognitifs','https://www.has-sante.fr/jcms/c_2850966/fr/5-tests-de-reperage-d-un-trouble-cognitif-en-medecine-generale');
 register('mots5','mms',[9]);
 add('mots5','Test des cinq mots','Mémoire épisodique · rappel simple sur 10',[
   successes('Rappel immédiat, mots retrouvés librement ou avec indice',5),
   successes('Rappel différé, mots retrouvés librement ou avec indice',5)
 ],([a,b])=>result(limited(a+b,10),(a<5?'Vérifier l’encodage avant d’interpréter le rappel différé.':b<5?'Rappel incomplet malgré l’indiçage. À explorer dans un bilan cognitif.':'Rappel complet. Un résultat normal n’exclut pas un trouble cognitif.')+' Préciser séparément le bénéfice des indices.'),
 {hint:'Cotation simple après passation standardisée. Chaque mot compte une seule fois par rappel. Ne pas utiliser ici la cotation pondérée sur 20.',...testsMemoire});
 register('horloge','mms',[9]);
 add('horloge','Test de l’horloge','Repérage visuospatial et exécutif · observation',checks(
   'Les chiffres attendus sont-ils tous présents et dans le bon ordre|Leur disposition sur le cadran est-elle cohérente|Les aiguilles correspondent-elles à l’heure demandée'
 ),v=>{
   const errors=['suite des chiffres','répartition spatiale','aiguilles et heure'].filter((_,i)=>!v[i]);
   return result(errors.length?'Dessin à analyser':'Trois repères respectés',errors.length?'À préciser lors du bilan — '+errors.join(', ')+'. Vérifier vision, motricité et compréhension.':'Ces observations ne suffisent pas à exclure un trouble cognitif.');
 },{hint:'Lecture qualitative d’une épreuve déjà réalisée. Les consignes et les cotations dépendent du protocole.',...testsMemoire});

 // Les repères se consultent sans répondre. Le libellé de chaque choix et son
 // poids proviennent des mêmes champs que le calcul, sauf conversion explicite.
 // Les paramètres correspondent à un seul bilan fictif. La mesure initiale
 // reste visible et aucun débit de traitement n’est déduit d'un calcul.
 const lab=(id,chapters)=>defs.set(id,{id,domaine:'Biologie et corrections',chapters});
 const alb=()=>value('Albuminémie en g/L',1,70);
 const sodium=()=>value('Natrémie mesurée en mmol/L',80,220);
 const glucose=()=>value('Glycémie en mmol/L',0.1,120);
 const precision=(value,places)=>value.toLocaleString('fr-FR',{minimumFractionDigits:places,maximumFractionDigits:places});
 const sodiumRef=formLink('Katz et tonicité · revue clinique','https://pmc.ncbi.nlm.nih.gov/articles/PMC7479837/');
 lab('calcemie',[6,14]);
 add('calcemie','Calcémie corrigée','Calcium total et hypoalbuminémie',[
   value('Calcémie totale en mmol/L',0.1,6),alb(),
   choose('Convention de l’exercice',[[0.025,'CUEN · 0,025'],[0.02,'Payne simplifiée · 0,020']])
 ],([ca,a,k])=>{
   if(a>=40)return result('Pas de correction','Albuminémie ≥ 40 g/L. Conserver la calcémie totale mesurée de '+fr(ca)+' mmol/L dans cette convention. Interpréter avec les valeurs du laboratoire.');
   return result('≈ '+precision(ca+k*(40-a),2)+' mmol/L',fr(ca)+' + '+precision(k,3)+' × (40 − '+fr(a)+'). '+(a<30?'Albuminémie < 30 g/L, estimation particulièrement incertaine. ':'')+'Le calcium ionisé est la fraction active. Le mesurer directement si le résultat modifie la décision ou si le contexte est discordant.');
 },{hint:'Si albumine < 40 g/L, Ca total + coefficient × (40 − albumine). Respecter la formule du sujet. En France, le CUEN utilise 0,025.',...formLink('CUEN · Hypercalcémie et hypocalcémie','https://manuel.cuen.fr/hypercalcemie-hypocalcemie/'),
 second:['Fiabilité des formules · JAMA Network Open','https://pubmed.ncbi.nlm.nih.gov/39836424/']});
 lab('albumine',[14]);
 add('albumine','Albuminémie','Dénutrition à partir de 70 ans · sévérité',[
   alb(),steps('Le diagnostic de dénutrition est-il déjà établi ?','Non ou inconnu','Oui'),
   steps('Existe-t-il un contexte inflammatoire ?','Pas de signe connu','Inflammation présente','Non renseigné')
 ],([a,known,infl])=>{
   const msg=infl===1?'L’inflammation peut abaisser l’albuminémie. ':infl===2?'Vérifier le contexte inflammatoire. ':'';
   return {...result(!known?'Diagnostic à établir':a<=30?'Dénutrition sévère':'Seuil non atteint',msg+(!known?'L’albumine seule ne suffit pas. Rechercher au moins un critère phénotypique et un critère étiologique.':a<=30?'Une albuminémie ≤ 30 g/L est un critère de sévérité, même en cas d’inflammation.':'Une valeur > 30 g/L n’exclut pas une forme sévère. Vérifier la perte de poids et l’IMC.')),tools:['denutrition']};
 },{hint:'Commencer par le diagnostic. La HAS utilise ensuite le seuil de 30 g/L pour la gravité. Ne pas ajouter de correctif chiffré selon la CRP.',...nutritionRef});
 lab('natremie',[2,16,19]);
 add('natremie','Natrémie corrigée','Hyperglycémie · effet de dilution',[
   sodium(),glucose(),choose('Coefficient retenu',[[1.6,'Katz · 1,6'],[2.4,'Hillier · 2,4']])
 ],([na,g,k])=>{
   if(g<=5.6)return result('Pas de correction','La glycémie ne dépasse pas le repère de 5,6 mmol/L. Conserver la natrémie mesurée de '+fr(na)+' mmol/L.');
   return result('≈ '+precision(na+k*(g-5.6)/5.6,1)+' mmol/L',fr(na)+' + '+fr(k)+' × ('+fr(g)+' − 5,6) ÷ 5,6. '+(na>145?'La natrémie était déjà élevée avant correction. ':'')+'L’hyperglycémie attire l’eau vers le secteur extracellulaire et abaisse la natrémie mesurée. Estimation à glycémie normalisée, hors autres entrées et pertes.');
 },{hint:'Na mesuré + coefficient × (glycémie − 5,6) ÷ 5,6. Les deux valeurs sont en mmol/L. Pour la glycémie, 1 g/L ≈ 5,55 mmol/L.',...sodiumRef,
 second:['Hillier et coll. · variation du coefficient','https://pubmed.ncbi.nlm.nih.gov/10225241/']});
 lab('tonicite',[2,16]);
 add('tonicite','Osmolarité efficace','Tonicité plasmatique estimée',[sodium(),glucose()],([na,g])=>result(fr(2*na+g)+' mOsm/L','2 × '+fr(na)+' + '+fr(g)+'. La glycémie est déjà prise en compte. Employer le sodium mesuré pour ne pas compter deux fois son effet.'),{hint:'2 × Na mesuré + glucose, en mmol/L. L’urée est exclue de cette estimation de la tonicité.',...sodiumRef});
 lab('trou_anionique',[2,16]);
 add('trou_anionique','Trou anionique corrigé','Acidose métabolique · sans potassium',[
   sodium(),value('Chlorémie en mmol/L',30,180),value('Bicarbonates en mmol/L',1,70),alb()
 ],([na,cl,h,a])=>{
   const gap=na-cl-h;
   return result(fr(gap+.25*(40-a))+' mmol/L','Trou brut = '+fr(na)+' − ('+fr(cl)+' + '+fr(h)+') = '+fr(gap)+' mmol/L. Correction = '+fr(gap)+' + 0,25 × (40 − '+fr(a)+'). '+(gap<0?'Trou brut négatif, vérifier en priorité les mesures et les unités. ':'')+'Comparer à la norme locale calculée sans potassium.');
 },{hint:'TA = Na − (Cl + HCO₃). TA corrigé = TA + 0,25 × (40 − albumine en g/L).',...formLink('SRLF et SFMU · Acidose métabolique','https://afmu.revuesonline.com/articles/lvafmu/pdf/2019/06/lvafmu_2019_sprurge001018.pdf#page=7')});
 lab('ddimeres',[2,16]);
 add('ddimeres','D-dimères ajustés à l’âge','Suspicion d’embolie pulmonaire · seuil en FEU',[
   value('Âge révolu en années',18,120,true),value('D-dimères en ng/mL FEU',0,200000),
   steps('Patient stable avec probabilité clinique non forte et test très sensible ?','Non ou incertain','Oui')
 ],([age,dd,ok])=>{
   if(!ok)return result('Règle non applicable','Ne pas utiliser ce seuil pour exclure une embolie pulmonaire. En cas d’instabilité ou de forte probabilité, la stratégie diagnostique est différente.');
   const limit=Math.max(500,10*age);
   return result('Seuil '+fr(limit)+' ng/mL FEU',(age>50?age+' × 10 = '+fr(limit)+'. ':'Seuil fixe jusqu’à 50 ans inclus. ')+fr(dd)+(dd<limit?' est inférieur au seuil. Dans les conditions indiquées, ce résultat permet d’écarter l’embolie pulmonaire.':' atteint ou dépasse le seuil. Ce résultat ne confirme pas une embolie pulmonaire. Poursuivre la démarche diagnostique.'));
 },{hint:'À partir de 50 ans, âge × 10 pour un dosage dont le seuil usuel est 500 ng/mL FEU. Ne pas saisir de valeur en DDU. 1 µg/L = 1 ng/mL.',...formLink('Étude ADJUST-PE','https://pubmed.ncbi.nlm.nih.gov/24643601/')});


 const names={
   fried:'Perte de poids involontaire|Épuisement|Faible activité physique|Lenteur de marche|Faible force de préhension',
   spesi:'Âge > 80 ans|Cancer|Maladie cardiopulmonaire chronique|Fréquence cardiaque ≥ 110/min|Pression systolique < 100 mmHg|Saturation en oxygène < 90 %',
   iadl4:'Téléphone|Transports|Médicaments|Budget',horloge:'Chiffres|Répartition|Heure',
   denutrition:'Perte de poids|Corpulence|Sarcopénie confirmée|Réduction des apports|Malabsorption ou maldigestion|Situation d’agression|Albuminémie en g/L',

   egs:egs.map(([n])=>n),mms:mmse.map(([n])=>n),moca:[...moca.map(([n])=>n),'Scolarité ≤ 12 ans'],
   gds30:'Satisfaction de vie|Abandon d’activités|Sentiment de vide|Ennui fréquent|Espoir en l’avenir|Préoccupations persistantes|Bonne humeur|Crainte d’un événement grave|Sentiment de bonheur|Sentiment d’impuissance|Agitation|Repli au domicile|Inquiétude pour l’avenir|Plainte mnésique comparative|Joie de vivre|Découragement ou tristesse|Dévalorisation|Rumination du passé|Intérêt pour la vie|Difficulté à entreprendre|Énergie|Absence de perspective|Comparaison défavorable aux autres|Sensibilité aux contrariétés|Envie de pleurer|Troubles de concentration|Plaisir de se lever|Évitement des rencontres|Décisions faciles|Clarté des idées préservée',
   cam:'Début aigu ou fluctuations|Inattention|Pensée désorganisée|Altération de la vigilance',
   adl:'Toilette corporelle|Habillage|Usage des toilettes|Transferts|Continence|Alimentation',
   iadl:'Téléphone|Courses|Préparation des repas|Entretien du logement|Lessive|Transports|Prise des médicaments|Gestion du budget',
   aggir:'Cohérence|Orientation|Toilette|Habillage|Alimentation|Élimination|Transferts|Déplacements intérieurs|Déplacements extérieurs|Communication à distance',
   mna_sf:'Baisse des apports sur 3 mois|Perte de poids sur 3 mois|Mobilité|Maladie aiguë ou stress dans les 3 mois|Troubles neuropsychologiques|IMC en kg/m² ou, à défaut, tour de mollet',
   mna_complet:'Baisse des apports sur 3 mois|Perte de poids sur 3 mois|Mobilité|Maladie aiguë ou stress dans les 3 mois|Troubles neuropsychologiques|IMC en kg/m²|Vie à domicile|Médicaments quotidiens|Plaie cutanée ou escarre|Repas quotidiens|Laitage quotidien|Œufs ou légumineuses au moins 2 fois par semaine|Viande, poisson ou volaille chaque jour|Au moins 2 portions de fruits ou légumes par jour|Boissons par jour|Capacité à manger|Perception de son état nutritionnel|Santé perçue par rapport aux pairs|Tour de bras|Tour de mollet ≥ 31 cm',
   braden:'Perception sensorielle|Humidité de la peau|Activité physique|Mobilité et changements de position|Nutrition|Friction et cisaillement',
   norton:'État physique|État mental|Activité|Mobilité|Incontinence',
   tinetti:'Équilibre assis|Lever du siège|Tentatives de lever|Stabilité pendant les 5 premières secondes|Équilibre debout|Réponse à une poussée légère|Yeux fermés|Continuité du tour complet|Stabilité pendant le tour|Retour en position assise|Possibilité d’évaluer la marche|Initiation du pas|Longueur du pas droit|Hauteur du pas droit|Longueur du pas gauche|Hauteur du pas gauche|Symétrie des pas|Continuité du pas|Trajectoire|Stabilité du tronc|Largeur de la base de marche',
   bbs:'Lever du siège|Station debout sans appui|Station assise sans soutien|Retour assis|Transferts|Yeux fermés|Pieds joints|Portée du bras en avant|Ramassage au sol|Regard vers l’arrière|Tour complet|Pieds alternés sur une marche|Pieds en tandem|Appui unipodal',
   algoplus:'Visage|Regard|Plaintes et cris|Position et protection du corps|Comportements inhabituels',
   doloplus:'Plaintes somatiques|Position antalgique au repos|Protection d’une zone|Mimique|Sommeil|Toilette et habillage|Mouvements|Communication|Vie sociale|Troubles du comportement',
   ecpa:'Avant le soin · visage|Avant · posture|Avant · mouvements|Avant · échanges|Pendant le soin · anticipation|Pendant · mobilisation|Pendant · zones sensibles|Pendant · plaintes et cris',
   eva_en:'Type d’échelle|Intensité rapportée',
   killip:'Signes de gravité après infarctus',nyha:'Effort déclenchant les symptômes',
   sofa:'Respiration · PaO₂/FiO₂ en mmHg|Coagulation · plaquettes en G/L|Foie · bilirubine en mg/dL|Circulation · amines en µg/kg/min pendant au moins 1 h|Rein · créatinine en mg/dL ou diurèse sur 24 h|Glasgow · yeux|Glasgow · parole|Glasgow · motricité',
   glasgow:'Ouverture des yeux · E|Réponse verbale · V|Réponse motrice · M',
   child_pugh:'Encéphalopathie|Ascite|Bilirubine totale en mg/dL|Albumine en g/L|INR',
   nihss:'Vigilance|Réponses aux questions|Exécution des consignes|Regard|Champ visuel|Motricité faciale|Bras gauche|Bras droit|Jambe gauche|Jambe droite|Ataxie|Sensibilité|Langage|Dysarthrie|Extinction ou négligence',
   tug:'Parcours chronométré de 3 mètres',
   sppb:'Équilibre statique|Marche sur 4 m|Cinq levers de chaise sans les bras',
   barthel:'Alimentation|Bain|Soins personnels|Habillage|Continence fécale|Continence urinaire|Utilisation des toilettes|Transfert lit–fauteuil|Déplacements|Escaliers',
   fab:'Conceptualisation|Fluence verbale|Séquences motrices|Sensibilité aux interférences|Contrôle inhibiteur|Autonomie vis-à-vis de l’environnement',
   npi:np.flatMap(n=>[n+' · fréquence',n+' · intensité si présent']),
   cdr:'Mémoire|Orientation|Jugement et résolution de problèmes|Vie sociale|Activités au domicile et loisirs|Soins personnels',
   phq9:'Perte d’intérêt|Humeur dépressive|Sommeil|Fatigue|Appétit|Dévalorisation|Concentration|Ralentissement ou agitation|Idées de mort ou d’automutilation',
   four_at:'Vigilance|Orientation · âge, naissance, lieu et année|Attention · mois à rebours depuis décembre|Changement aigu ou fluctuant sur 2 semaines, encore présent dans les 24 h',
   nrs2002:'État nutritionnel|Sévérité de la maladie|Âge ≥ 70 ans',
   dn4:'Brûlure|Froid douloureux|Décharges électriques|Fourmillements|Picotements|Engourdissement|Démangeaisons|Examen · hypoesthésie tactile|Examen · hypoesthésie à la piqûre|Examen · douleur au frottement',
   psqi:['Qualité subjective','Délai d’endormissement','Endormissement au-delà de 30 min','Durée réelle de sommeil','Temps au lit',...nights,'Prise de somnifères','Somnolence diurne','Manque d’entrain'],
   ramsay:'Réactivité',acb:'Médicaments par charge anticholinergique|Autres médicaments à rechercher',
   audit:'Fréquence de consommation|Verres par jour de consommation|Six verres ou plus par occasion|Perte de contrôle|Obligations négligées|Alcool au réveil|Remords|Amnésie|Blessure liée à l’alcool|Inquiétude de l’entourage ou conseil de réduction',
   cage:'Besoin de réduire|Agacement face aux remarques|Culpabilité|Besoin de boire dès le matin',
   g8:'Apports sur 3 mois|Perte de poids sur 3 mois|Mobilité|Troubles neuropsychiques|IMC en kg/m²|Plus de 3 médicaments par jour|Santé perçue par rapport aux pairs|Âge',
   lequesne:'Articulation étudiée|Douleur nocturne|Raideur matinale|Douleur après 30 min debout|Douleur à la marche|Genou · douleur au lever sans les bras|Hanche · douleur après 2 h assis|Périmètre de marche|Aide technique|Genou · montée des escaliers|Genou · descente|Genou · accroupissement|Genou · terrain irrégulier|Hanche · enfiler les chaussettes|Hanche · ramassage au sol|Hanche · sortie de voiture|Hanche · franchir un étage'
 };
 names.gds15=[1,2,3,4,7,8,9,10,12,14,15,17,21,22,23].map(i=>names.gds30.split('|')[i-1]);
 const readings={
   calcemie:'La fraction liée à l’albumine varie avec la concentration de cette protéine. Une calcémie totale basse peut coexister avec un calcium ionisé normal. La formule est approximative, notamment en cas d’hypoalbuminémie marquée, d’insuffisance rénale ou de trouble du pH.',
   albumine:'Une inflammation, une dilution ou des pertes peuvent abaisser l’albumine. Lire la cinétique et la CRP, puis confronter au poids, à l’IMC, aux apports et à la maladie en cours. Les questions anciennes peuvent se référer à la HAS 2007.',
   natremie:'Katz utilise 1,6 et Hillier propose une moyenne de 2,4. L’écart augmente avec la glycémie. Préciser le coefficient utilisé et s’en tenir à la convention de l’énoncé. Le résultat ne fixe ni le débit ni la cible quotidienne de correction.',
   tonicite:'L’osmolarité efficace estime la force osmotique des solutés qui déplacent l’eau entre les compartiments. La distinguer de l’osmolalité totale mesurée au laboratoire.',
   trou_anionique:'L’albumine est un anion non mesuré. Un taux bas peut masquer un trou augmenté. Le facteur est ici 0,25 et non celui de la calcémie. Interpréter avec le pH, les bicarbonates, le lactate et les cétones selon le contexte.',
   ddimeres:'Cette stratégie est validée chez des patients ambulatoires stables avec suspicion d’embolie et probabilité clinique non forte. En cas de probabilité forte, ne pas s’appuyer sur un dosage négatif pour exclure une embolie.',
   fried:'Un point par critère. Aucun pour le profil robuste, 1 à 2 pour la préfragilité et 3 à 5 pour la fragilité. Une observation manquante ne vaut pas une absence.',
   spesi:'Un point par élément. À 0, faible risque sur le sPESI. Dès 1, approfondir l’évaluation de la gravité. Les antécédents cardiaques et pulmonaires ne comptent ensemble qu’une fois.',
   unipodal:'Yeux ouverts, sans se tenir, sur la jambe de son choix. Chronométrer le maintien en sécurisant la personne. Un temps inférieur à 5 secondes signale une difficulté d’équilibre.',
   marche4:'Chronométrer les 4 mètres à allure habituelle. Vitesse = 4 / durée en secondes. Une vitesse ≤ 0,8 m/s signale une performance basse selon EWGSOP2.',
   levers5:'Depuis la position assise, sans appui des bras, chronométrer jusqu’au cinquième lever complet. Un temps > 15 secondes indique une force basse selon EWGSOP2.',
   iadl4:'Ces quatre activités sont sensibles au déclin cognitif. Décrire les aides et leur chronologie. Ici on compte les difficultés, contrairement à la grille complète de l’application qui compte les activités autonomes.',
   denutrition:'Associer au moins un critère phénotypique et un critère étiologique. Après diagnostic, un seul critère de sévérité suffit, perte de poids sévère, IMC < 20 ou albuminémie ≤ 30 g/L.',
   cockcroft:'(140 − âge) × poids en kg × coefficient / créatininémie en µmol/L. Coefficient de 1,04 chez la femme ou 1,23 chez l’homme. Distinguer la clairance en mL/min du DFG indexé en mL/min/1,73 m².',
   cst:'CST (%) = 100 × fer sérique / capacité totale de fixation, dans la même unité. Interpréter le seuil selon le contexte clinique et les recommandations propres à la pathologie.',
   eau:'Déficit en litres ≈ poids en kg × fraction d’eau corporelle × (natrémie / 140 − 1). Tenir compte de la volémie, du délai d’installation, des pertes et des apports en cours.',
   mots5:'Vérifier l’encodage puis distinguer les rappels libres et aidés, immédiats et après une tâche interférente. Un score simple inférieur à 10 mérite d’être exploré.',
   horloge:'Examiner la planification, l’organisation spatiale et le placement des aiguilles. Utiliser la grille de la version effectivement administrée pour une cotation chiffrée.',

   egs:'Repérer les domaines à approfondir avec la personne et ses proches. Chaque difficulté appelle une évaluation ciblée, sans score global.',
   mms:'Sur 30. Interpréter le profil et son évolution selon l’âge, la scolarité, la langue et les conditions de passation. Utiliser le test standardisé.',
   moca:'Sur 30, bonus scolaire inclus. Le calcul mental rapporte au maximum 3 points. Un résultat bas justifie un bilan adapté au contexte et au niveau scolaire.',
   gds15:'Sur 15. Au-delà de 5, explorer des symptômes dépressifs en entretien. Le sens de la cotation varie selon l’item.',
   gds30:'Sur 30. À partir de 10, rechercher un épisode dépressif par un entretien clinique. Le sens de la cotation varie selon l’item.',
   cam:'CAM positive si les critères 1 et 2 sont présents avec le 3 ou le 4. Comparer à l’état habituel. Rechercher rapidement les causes.',
   adl:'Sur 6. Dans cette version binaire, compter 1 par activité autonome. Détailler les aides nécessaires et comparer au niveau habituel.',
   iadl:'Sur 8. Un point par activité autonome selon les critères du questionnaire. Vérifier si l’activité était pratiquée auparavant.',
   aggir:'GIR 1 à 6, de la plus forte à la plus faible perte d’autonomie. Les dix variables se décrivent en A, B ou C. Le classement repose sur un algorithme, sans addition des lettres.',
   mna_sf:'Sur 14. De 0 à 7, zone de dénutrition. De 8 à 11, risque. De 12 à 14, dépistage rassurant. Appliquer ensuite les critères diagnostiques de la HAS.',
   mna_complet:'Sur 30. Sous 17, zone de dénutrition. De 17 à 23,5, risque. À partir de 24, état satisfaisant selon la grille. Les trois critères protéiques forment un seul item.',
   braden:'De 6 à 23. Le risque augmente quand le score diminue. Jusqu’à 9, risque très élevé. De 10 à 12, élevé. De 13 à 14, modéré. De 15 à 18, risque présent. Au-delà, poursuivre la surveillance clinique.',
   norton:'De 5 à 20. Une valeur ≤ 14 signale un risque d’escarre au seuil utilisé ici. Examiner la peau et adapter la prévention aux facteurs repérés.',
   tinetti:'Équilibre sur 16 et marche sur 12. Sur les 28 points, moins de 19 indique un risque élevé, 19 à 24 intermédiaire, 25 à 28 plus faible. Ne pas extrapoler à partir du seul équilibre.',
   bbs:'14 tâches de 0 à 4, total sur 56. Sous 45, explorer les difficultés d’équilibre. Sécuriser les épreuves et tenir compte des chutes antérieures.',
   algoplus:'Douleur aiguë probable dès 2 sur 5. Un signe dans un domaine suffit pour le coter. Réévaluer après intervention.',
   doloplus:'Douleur prolongée probable dès 5 sur 30. Observer les manifestations somatiques, psychomotrices et psychosociales avec les soignants.',
   ecpa:'Avant le soin sur 16 et pendant sur 16. Plus le total sur 32 est élevé, plus les manifestations sont marquées. Suivre leur évolution sans seuil diagnostique unique.',
   eva_en:'Choisir une seule autoévaluation et la conserver pour le suivi. Zéro correspond à l’absence de douleur, le maximum à la pire douleur imaginable.',
   cha2ds2vasc:'Sur 9. En fibrillation atriale, l’ESC 2024 utilise le CHA₂DS₂-VA sur 8, sans le critère de sexe. Évaluer le risque embolique avec le contexte clinique.',
   hasbled:'Sur 9. À partir de 3, vigilance accrue et correction des facteurs modifiables. Ce seul résultat ne justifie pas de refuser une anticoagulation.',
   grace:'En syndrome coronarien aigu, estimer le risque selon l’horizon retenu avec la formule de référence. Le score classique supérieur à 140 est un repère de haut risque.',
   killip:'De I à IV. Un stade plus élevé traduit une atteinte hémodynamique plus grave au cours de l’infarctus.',
   nyha:'De I à IV. Préciser le niveau d’effort qui provoque les symptômes et leur présence éventuelle au repos.',
   curb65:'Sur 5. De 0 à 1, risque faible. À 2, intermédiaire. Dès 3, élevé. Rechercher les signes de gravité indépendamment du score.',
   psi_port:'Après le tri clinique de classe I, classes II jusqu’à 70 points, III de 71 à 90, IV de 91 à 130, V au-delà. Plus la classe est haute, plus le risque augmente.',
   wells_ep:'Version à deux niveaux. EP probable au-delà de 4 points, peu probable à 4 ou moins. Poursuivre la démarche diagnostique.',
   wells_tvp:'Version à deux niveaux. TVP probable dès 2 points, peu probable en dessous. Un autre diagnostic au moins aussi probable retire 2 points.',
   geneva_ep:'Sur 22. Probabilité faible de 0 à 3, intermédiaire de 4 à 10, élevée à partir de 11. Intégrer le résultat à la stratégie diagnostique.',
   qsofa:'Sur 3. Dès 2 points, risque accru en contexte infectieux. Une valeur basse ne suffit pas pour écarter un sepsis.',
   sofa:'Six fonctions de 0 à 4, total sur 24. En contexte infectieux, rechercher une hausse aiguë d’au moins 2 points. Convertir le Glasgow une seule fois pour le domaine neurologique.',
   news2:'Échelle 1. Un paramètre à 3 ou un total dès 5 justifie une évaluation urgente. Dès 7, alerte d’urgence. Surveiller la tendance.',
   glasgow:'De 3 à 15. Rapporter séparément E, V et M. Si une composante est non testable, préciser l’obstacle et ne pas donner de total.',
   charlson:'Comorbidités pondérées avec ou sans ajustement sur l’âge. Plus la somme est élevée, plus la charge de comorbidités est importante.',
   child_pugh:'De 5 à 6 points, classe A. De 7 à 9, B. De 10 à 15, C. La sévérité de l’atteinte hépatique augmente de A à C.',
   meld:'MELD-Na historique de 6 à 40. Une valeur élevée traduit un pronostic plus défavorable. La formule applique des bornes et une correction selon la natrémie.',
   nihss:'De 0 à 42. Suivre le détail du déficit et son évolution. Une composante non testable empêche ici le total. Même à zéro, toute suspicion d’AVC exige une alerte immédiate.',
   tug:'Au-delà de 15 secondes, rechercher un trouble de l’équilibre ou de la marche. Le protocole STEADI retient déjà 12 secondes comme seuil de vigilance. Observer aussi le demi-tour et les appuis.',
   sppb:'Sur 12. Un résultat ≤ 8 indique une performance physique basse selon EWGSOP2. Le diagnostic de sarcopénie requiert aussi l’évaluation de la force et de la masse musculaire.',
   barthel:'Sur 100. Une valeur élevée correspond à davantage d’autonomie. Décrire les activités qui nécessitent aide ou surveillance.',
   fab:'Six épreuves de 0 à 3. Un total bas sur 18 oriente vers une difficulté exécutive. Interpréter le profil selon le contexte et la passation standardisée.',
   npi:'Pour chaque domaine, fréquence × intensité, de 0 à 12. Additionner les douze produits pour un maximum de 144. Évaluer le retentissement sur l’aidant séparément.',
   cdr:'De 0 à 3 pour le stade global. La mémoire a un poids central. La somme des six domaines sur 18 constitue un autre indicateur.',
   phq9:'Sur 27. Seuils de sévérité croissante à 5, 10, 15 et 20. Évaluer immédiatement la sécurité en présence d’idées suicidaires, quel que soit le total.',
   four_at:'Sur 12. Dès 4, confusion possible à évaluer rapidement. De 1 à 3, trouble cognitif possible. Zéro ne suffit pas pour exclure une confusion.',
   frax:'Deux probabilités à 10 ans, fracture ostéoporotique majeure et fracture de hanche. Choisir le modèle national et les seuils adaptés au contexte.',
   nrs2002:'Sur 7. À partir de 3, risque nutritionnel justifiant un plan adapté. En dessous, répéter le dépistage en hospitalisation.',
   dn4:'Sept signes à l’interrogatoire et trois à l’examen. Dès 4 sur 10, une composante neuropathique est probable.',
   psqi:'Sept composantes de 0 à 3 sur le dernier mois. Au-delà de 5 sur 21, explorer un sommeil de mauvaise qualité. Regrouper les réponses par composante avant addition.',
   ramsay:'Niveaux 1 à 6, de l’agitation à l’absence de réponse. Confronter à l’objectif de sédation et vérifier la respiration.',
   acb:'Sommer une fois la charge de chaque molécule de la liste ACB 2012. Dès 3, revoir les traitements et leurs effets. Toute molécule hors liste nécessite une vérification complémentaire.',
   sarcopenie:'EWGSOP2. Une force basse rend la sarcopénie probable. Une masse ou qualité musculaire basse la confirme. Une mauvaise performance physique indique alors une forme sévère.',
   audit:'Sur 40. Dès 8, consommation à risque au seuil usuel. Dès 16, risque élevé. Dès 20, dépendance possible. Adapter au terrain et au risque de sevrage.',
   cage:'Sur 4. Deux réponses positives ou plus invitent à explorer la consommation. Une seule peut déjà justifier un entretien.',
   g8:'Sur 17. Un résultat ≤ 14 oriente vers une évaluation gériatrique approfondie en oncologie.',
   lequesne:'Sur 24 pour une seule articulation. De 1 à 4, retentissement modeste. Dès 5, moyen. Dès 8, important. Dès 11, très important. Dès 14, extrême.',
   lee_index:'Une somme élevée est associée à un risque accru de mortalité à quatre ans dans la population étudiée. Ne jamais en déduire seul une limitation de soins.',
   imc:'Poids en kg divisé par la taille en mètres au carré. À partir de 70 ans, un IMC < 22 kg/m² est un critère phénotypique de dénutrition. Rechercher un critère étiologique associé.',
   poids:'Perte en % = 100 × (poids de référence − poids actuel) / poids de référence. Rechercher notamment ≥ 5 % en un mois ou ≥ 10 % en six mois.',
   pression:'Pression couchée moins pression debout. Dans les 3 minutes, une baisse persistante ≥ 20 mmHg de systolique ou ≥ 10 mmHg de diastolique définit une hypotension orthostatique. Un écart négatif correspond à une hausse de pression.'
 };
 const sourcesExternes={
   grace:'Âge|Fréquence cardiaque|Pression artérielle systolique|Créatinine|Classe de Killip|Arrêt cardiaque à l’admission|Déviation du segment ST|Marqueurs de nécrose myocardique élevés',
   frax:'Pays du modèle|Âge et sexe|Poids et taille|Fracture antérieure|Fracture de hanche chez un parent|Tabagisme actuel|Glucocorticoïdes|Polyarthrite rhumatoïde|Ostéoporose secondaire|Alcool ≥ 3 unités par jour|Densité minérale du col fémoral, facultative'
 };
 const measures={
   fried:[null,null,'Dans le protocole CHS, moins de 383 kcal/semaine chez l’homme ou de 270 chez la femme, estimées par le questionnaire d’activité.','Sur 4,57 m, seuil de 7 s ou plus pour une femme ≤ 159 cm ou un homme ≤ 173 cm. Au-delà de ces tailles, 6 s ou plus.','Seuils CHS en kg, par IMC croissant. Femme, ≤ 17 si IMC ≤ 23, puis ≤ 17,3 jusqu’à 26, ≤ 18 jusqu’à 29 et ≤ 21 au-delà. Homme, ≤ 29 si IMC ≤ 24, ≤ 30 jusqu’à 28 et ≤ 32 au-delà.'],
   unipodal:['Yeux ouverts, sans se tenir, jambe au choix.'],marche4:['Allure habituelle, avec l’aide habituelle si nécessaire.'],levers5:['Du départ assis jusqu’à la cinquième station debout, sans les bras.'],
   denutrition:['Comparer le poids actuel au poids à un mois, à six mois et au poids habituel avant la maladie.',null,'Force basse associée à une masse ou qualité musculaire basse.',null,null,'Exemples dans un dossier de gériatrie, pneumonie aiguë ou fracture opérée.','Intervient uniquement pour apprécier la sévérité après le diagnostic.'],

   adl:['Se laver avec au plus une aide limitée à une zone du corps.','S’habiller seul, hors laçage éventuel.','Accéder aux toilettes et assurer seul son hygiène.','Passer seul du lit au fauteuil et inversement.','Contrôler urines et selles.','Porter seul les aliments à la bouche.'],
   iadl:['Au moins répondre au téléphone.','Effectuer les achats courants sans accompagnement.','Organiser et préparer seul des repas adaptés.','Participer au moins aux tâches domestiques.','Laver au moins le petit linge.','Se déplacer seul ou utiliser les transports collectifs accompagné.','Respecter seul les doses et les horaires prescrits.','Gérer au moins les dépenses courantes.'],
   news2:['≤ 8 ou ≥ 25 → 3 · 9–11 → 1 · 12–20 → 0 · 21–24 → 2','≤ 91 → 3 · 92–93 → 2 · 94–95 → 1 · ≥ 96 → 0',null,'≤ 90 ou ≥ 220 → 3 · 91–100 → 2 · 101–110 → 1 · 111–219 → 0','≤ 40 ou ≥ 131 → 3 · 41–50 → 1 · 51–90 → 0 · 91–110 → 1 · 111–130 → 2',null,'≤ 35 → 3 · 35,1–36 → 1 · 36,1–38 → 0 · 38,1–39 → 1 · > 39 → 2'],
   psqi:[null,'≤ 15 min → 0 · 16–30 → 1 · 31–60 → 2 · > 60 → 3. Combiner avec la fréquence du retard.','Pour les paires délai et fréquence, puis somnolence et entrain, convertir chaque somme. 0 → 0 · 1–2 → 1 · 3–4 → 2 · 5–6 → 3.','> 7 h → 0 · 6 à 7 h → 1 · 5 à moins de 6 h → 2 · < 5 h → 3.','Sommeil / temps au lit × 100. Dès 85 % → 0 · 75 à moins de 85 % → 1 · 65 à moins de 75 % → 2 · < 65 % → 3.','Regrouper les neuf gênes nocturnes. Somme 0 → 0 · 1–9 → 1 · 10–18 → 2 · 19–27 → 3.'],
   sofa:{5:'Glasgow 15 → 0 · 13–14 → 1 · 10–12 → 2 · 6–9 → 3 · < 6 → 4. Les trois rubriques suivantes constituent ensemble le Glasgow.'},
   mna_complet:{10:'Sur les trois critères protéiques, 0 ou 1 oui → 0 point, 2 oui → 0,5 point, 3 oui → 1 point.'},
   psi_port:['Un point par année d’âge, avant les autres pondérations.'],
   eva_en:[null,'EN de 0 à 10 ou EVA de 0 à 100 mm.'],
   tug:['Se lever du fauteuil, marcher 3 m, faire demi-tour, revenir et se rasseoir. Mesurer en secondes avec l’aide habituelle, en sécurité.'],
   sarcopenie:['Préhension < 27 kg chez l’homme ou < 16 kg chez la femme, ou cinq levers de chaise en plus de 15 s.','Exemple de mesure par DXA, masse musculaire appendiculaire / taille² < 7 kg/m² chez l’homme ou < 5,5 chez la femme.','Par exemple, vitesse de marche ≤ 0,8 m/s ou SPPB ≤ 8/12.'],
   imc:['Pesée actuelle, en tenant compte des œdèmes.','Le calcul convertit les centimètres en mètres.'],
   poids:['Poids antérieur daté ou poids habituel avant la maladie.','Peser dans des conditions comparables.'],

   meld:['Valeur plancher de 1.','Valeur plancher de 1.','Bornée de 1 à 4 mg/dL.','Natrémie bornée de 125 à 137 mmol/L pour la correction.','Dans ce cas, créatinine retenue à 4 mg/dL.']
 };
 function guide(d){
   const id=d.id;
   const items=typeof names[id]==='string'?names[id].split('|'):names[id];
   if(!d.automatic)return sourcesExternes[id].split('|').map(title=>({title}));
   return d.fields.map((f,i)=>{
     const title=items?items[i]:f.label.replace(/\s*\?$/,'');
     const note=measures[id]?.[i];
     if(f.multi)return {title,grades:[1,2,3].map(n=>[n,f.multi.filter(([,score])=>score===n).map(([m])=>m).join(', ')])};
     if(!f.choices||['calcemie','natremie','ddimeres','albumine','horloge','cockcroft','eau','denutrition','iadl4'].includes(id)||id==='sarcopenie'||id==='meld'||id==='mna_complet'&&i>=10&&i<=12)return {title,note};
     if(id==='egs')return {title,note:['Aide pour la toilette, les repas, les transferts.','Courses, budget et gestion des médicaments.','Changement par rapport aux capacités habituelles, signalé par la personne ou son entourage.','Perte d’intérêt, tristesse persistante.','Chutes récentes, peur de marcher et équilibre.','Poids, évolution des apports, difficultés au repas.','Autoévaluation si possible, observation du comportement à défaut.','Indications, effets indésirables, erreurs de prise.','Gêne malgré la correction.','Compréhension des conversations.','État buccodentaire, mastication, déglutition.','Aide disponible au domicile et charge des proches.'][i]};
     if(id==='acb'&&i===1)return {title,note:'Si la liste est incomplète, ne retenir qu’un sous-total.'};
     if(id==='tinetti'&&i===10)return {title,note:'Si elle ne peut pas être testée, s’arrêter à l’équilibre sur 16.'};
     if(id==='cam')return {title,note:['Début brutal ou variation des signes au fil de la journée.','Difficulté à suivre une conversation ou à maintenir son attention.','Discours décousu ou raisonnement incohérent.','Hypervigilance ou baisse de l’éveil.'][i]};
     if(id==='eva_en'||id==='lequesne'&&i===0)return {title,note:f.choices.map(([,text])=>text).join(' ou ')};
     const grades=f.choices.map(([v,text])=>{
       if(id==='aggir')return ['ABC'[v-1],text];
       if(id==='killip'||id==='nyha')return [classes[v],text];
       if((id==='glasgow'||id==='sofa'&&i>=5)&&v===0||id==='nihss'&&v<0)return ['NT',text];
       if(id==='mna_sf'&&i===5)v=mnaImc[v];
       if(id==='moca'&&i===6)v=mocaCalcul[v];
       return [fr(v),text];
     });
     return {title,note,grades};
   });
 }
 for(const d of defs.values()){
   d.reading=readings[d.id];
   d.elements=()=>guide(d);
 }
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
   return `<span class="scIcon" data-ink="${i%5}">${sign(d)}</span>`;
 };
 const favKey='medicalcul_favorites',recentKey='medicalcul_recent';
 const read=k=>arrayValue(k).filter(x=>typeof x==='string');
 const favButton=d=>{
   const active=read(favKey).includes(d.id);
   return `<button type="button" class="scStar" aria-label="Favori · ${esc(d.nom)}" aria-pressed="${active}" data-pin="${d.id}">${svg(star,active?'currentColor':'none')}</button>`;
 };
 let search='',filter='',group='',last='';
 const compact=s=>String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const aliases={calcemie:'albumine hypoalbuminémie calcium total corrigé Payne CUEN',albumine:'albumine nutrition CRP inflammation sévérité',natremie:'sodium glycémie Katz Hillier hyponatrémie',tonicite:'osmolalité sodium glycémie hyperosmolaire',ddimeres:'seuil ajusté âge D-dimères embolie pulmonaire',trou_anionique:'albumine trou anionique TA acidose',pression:'hypotension orthostatique PAS PAD',fried:'critères de Fried phénotype de fragilité préfragile',spesi:'score de gravité embolie pulmonaire simplifié PESI',iadl4:'IADL 4 Lawton abrégé',marche4:'vitesse de marche 4 mètres',levers5:'test des 5 levers de chaise',mots5:'5 mots de Dubois',eau:'déficit hydrique déshydratation',cockcroft:'clairance rénale',cha2ds2vasc:'CHA2DS2 VASc CHA2DS2 VA',mms:'mini mental état mental',moca:'montreal',adl:'dépendance',iadl:'dépendance',aggir:'autonomie apa',braden:'plaie pression',four_at:'delirium',cam:'delirium',tug:'test chronométré timed',lee_index:'mortalité',mna_complet:'dénutrition',phq9:'dépression',sarcopenie:'sarcopenia ewgsop 2',egs:'bilan fragilité'};
 function list(root){
   root.innerHTML=`<div class="scIntro"><h1>Scores et calculateurs</h1>
   <div class="scTools">
     <input class="scoreSearch" type="search" aria-label="Rechercher un score" placeholder="Fried, Braden, chute…">
     <select class="scoreFilter" aria-label="Domaine"><option value="">Tous les domaines</option>${domains.map(d=>`<option value="${esc(d)}">${esc(d.split(' (')[0])}</option>`).join('')}</select>
   </div>
   <nav class="scTabs" aria-label="Filtrer les outils">
     <button data-group="">Tous</button><button data-group="pinned">Favoris</button><button data-group="recent">Récents</button>
   </nav></div><div class="scCatalogue"></div>`;
   const box=root.querySelector('.scCatalogue'),q=root.querySelector('.scoreSearch'),sel=root.querySelector('.scoreFilter');
   q.value=search;sel.value=filter;
   function draw(){
     const recent=read(recentKey),favorites=read(favKey);
     const order=group==='pinned'?favorites:group==='recent'?recent:[...favorites,...recent,'fried','calcemie','natremie','albumine','ddimeres','braden','mna_sf','four_at','aggir','mms','adl','tug','glasgow','news2'];
     const all=[...new Set(group?order:[...order,...map.keys()])].map(id=>map.get(id)).filter(d=>{
       if(!d||filter&&d.domaine!==filter)return false;
       if(!search)return true;
       const s=compact([d.id,d.nom,d.usage,d.domaine,aliases[d.id],window.EvcReperes?.keywords('score:'+d.id)].join(' '));
       return search.split(/\s+/).every(t=>s.includes(compact(t)));
     });
     root.querySelectorAll('[data-group]').forEach(btn=>btn.setAttribute('aria-pressed',String(group===btn.dataset.group)));
     const quick=!group&&!filter&&!search?all.filter(d=>d.index!=null).sort((a,b)=>a.index-b.index):[];
     const others=all.filter(d=>!quick.includes(d));
     box.innerHTML=`${quick.length?`<div class="scQuick">${quick.map(d=>`<button data-score="${d.id}">${esc(d.nom)}</button>`).join('')}</div>`:''}
       <div class="scCount" role="status">${quick.length?others.length+' outils · '+quick.length+' mesures rapides':all.length+' résultat'+(all.length===1?'':'s')}</div>
       ${all.length?'':`<p>${!search&&!filter&&group==='pinned'?'Utilise l’étoile pour retrouver ici tes outils favoris.':!search&&!filter&&group==='recent'?'Tes trois derniers outils apparaîtront ici.':'Aucun outil trouvé.'}</p><button class="scBack" data-clear>Afficher tous les outils</button>`}
       <div class="scGrid">${others.map(d=>`<article class="scCard">
       <button class="scOpen" data-score="${d.id}">${iconsFor(d)}<span><strong>${esc(d.nom)}</strong><small>${esc(d.usage)}${d.automatic?'':' · En ligne'}</small>${window.EvcReperes?.stamp('score:'+d.id)||''}</span></button>${favButton(d)}</article>`).join('')}</div>`;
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
 // Repères courts par outil. Le calcul et les points affichés gardent une seule source.
 const identity={
   calcemie:['bone','mmol/L'],natremie:['drop','mmol/L'],albumine:['meal','g/L'],ddimeres:['vessel','ng/mL FEU'],
   tonicite:['drop','mOsm/L'],trou_anionique:['drop','mmol/L'],
   fried:['walk','0–5 pts'],spesi:['lungs','0–6 pts'],denutrition:['meal','≥ 70 ans'],iadl4:['house','4 activités'],
   unipodal:['watch','Seuil < 5 s'],marche4:['walk','m/s'],levers5:['watch','5 levers'],
   cockcroft:['drop','mL/min'],cst:['drop','%'],eau:['drop','Litres'],mots5:['brain','0–10 pts'],horloge:['watch','Observation'],
   egs:['chart','12 domaines'],mms:['brain','0–30 pts'],moca:['brain','0–30 pts'],
   gds15:['mood','15 items'],gds30:['mood','30 items'],cam:['brain','1 + 2 + (3 ou 4)'],
   adl:['house','6 activités'],iadl:['house','8 activités'],aggir:['house','A · B · C'],
   mna_sf:['meal','0–14 pts'],mna_complet:['meal','0–30 pts'],braden:['layers','6–23 pts'],norton:['layers','5–20 pts'],
   tinetti:['walk','16 + 12 pts'],bbs:['walk','0–56 pts'],algoplus:['pain','Seuil ≥ 2 / 5'],
   doloplus:['pain','Seuil ≥ 5 / 30'],ecpa:['pain','16 + 16 pts'],eva_en:['ruler','EN ou EVA'],
   cha2ds2vasc:['heart','0–9 pts'],hasbled:['drop','0–9 pts'],grace:['heart','8 variables'],
   killip:['heart','Stade I à IV'],nyha:['heart','Classe I à IV'],curb65:['lungs','0–5 pts'],psi_port:['lungs','Classe I à V'],
   wells_ep:['lungs','Seuil > 4'],wells_tvp:['vessel','Seuil ≥ 2'],geneva_ep:['lungs','0–22 pts'],
   qsofa:['pulse','Seuil ≥ 2 / 3'],sofa:['pulse','0–24 pts'],news2:['pulse','0–20 pts'],
   glasgow:['eye','E + V + M'],charlson:['chart','Indice pondéré'],child_pugh:['liver','A · B · C'],meld:['liver','6–40 pts'],
   nihss:['brain','0–42 pts'],tug:['watch','3 mètres'],sppb:['walk','0–12 pts'],barthel:['house','0–100 pts'],
   fab:['brain','0–18 pts'],npi:['mood','Fréq. × intensité'],cdr:['brain','Stade 0 à 3'],phq9:['mood','0–27 pts'],
   four_at:['brain','Seuil ≥ 4 / 12'],frax:['bone','10 ans'],nrs2002:['meal','Seuil ≥ 3 / 7'],
   dn4:['pain','Seuil ≥ 4 / 10'],psqi:['moon','0–21 pts'],ramsay:['moon','Niveau 1 à 6'],
   acb:['pill','Charge totale'],sarcopenie:['walk','3 étapes'],audit:['glass','0–40 pts'],cage:['glass','0–4 pts'],
   g8:['chart','Seuil ≤ 14 / 17'],lequesne:['bone','0–24 pts'],lee_index:['chart','4 ans'],
   imc:['scale','kg/m²'],poids:['scale','Perte en %'],pression:['pulse','Écart en mmHg']
 };
 const signs={
   house:icons[2],brain:icons[1],walk:icons[4],lungs:icons[7],heart:icons[6],pulse:icons[8],drop:icons[3],
   chart:'M8 5H5v16h14V5h-3M9 3h6v4H9zM8 12h8m-8 4h5',
   mood:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9v1m6-1v1m-7 4q4 5 8 0',
   meal:'M3 3v5q0 3 3 3t3-3V3M6 3v18m13 0V3q-5 2-5 10h5',
   layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
   pain:'M13 2 4 14h7l-1 8 10-13h-7z',ruler:'M3 16 16 3l5 5L8 21zM7 12l3 3m1-7 2 2m2-6 3 3',
   vessel:'M4 3c0 8 8 6 8 18M10 3c0 6 8 6 8 18M16 3l-2 5m8-5-4 9',
   eye:'M2 12q10-16 20 0-10 16-20 0zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
   liver:'M3 18V9q1-6 10-4l8 1q2 5-5 7l-9 6q-4 2-4-1zm11-12v8',
   watch:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M10 2h4m-2 0v4m0 8 3-4m3-2 2-2',
   bone:'M7 19a3 3 0 1 1-2-3l11-11a3 3 0 1 1 6 0 3 3 0 0 1-3 3L8 19z',
   moon:'M20 14A9 9 0 0 1 10 3 9 9 0 1 0 20 14zM17 3v5m-2.5-2.5h5',
   pill:'M4 13 13 4a5 5 0 0 1 7 7l-9 9a5 5 0 0 1-7-7zm5-5 7 7',
   glass:'M7 3h10v5a5 5 0 0 1-10 0zm0 4h10m-5 6v8m-4 0h8',
   scale:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3zM7 9q5-4 10 0m-5 3 3-4',
   speech:'M3 5h18v13H10l-6 4v-4H3zM8 10h8m-8 4h5'
 };
 const sign=(d,i)=>svg(signs[({qsofa:['lungs','brain','pulse'],glasgow:['eye','speech','walk']})[d.id]?.[i]||identity[d.id][0]]);
 const outline={
   fried:'Perte de poids|Épuisement|Activité réduite|Marche lente|Faible préhension',
   iadl4:'Téléphone|Transports|Médicaments|Budget',spesi:'Âge|Cancer|Cœur ou poumons|Pouls|Pression|Saturation',
   braden:'Sensibilité|Humidité|Activité|Mobilité|Nutrition|Friction et cisaillement',
   norton:'État physique|État mental|Activité|Mobilité|Incontinence',
   four_at:'Vigilance|Orientation|Attention|Changement aigu',
   mna_sf:'Apports|Poids|Mobilité|Stress ou maladie|Neuropsychisme|IMC ou mollet',
   g8:'Apports|Poids|Mobilité|Neuropsychisme|IMC|Traitements|Santé perçue|Âge',
   adl:'Toilette|Habillage|Toilettes|Transferts|Continence|Alimentation',
   iadl:'Téléphone|Courses|Repas|Ménage|Lessive|Transports|Traitements|Budget',
   aggir:'Cohérence|Orientation|Toilette|Habillage|Alimentation|Élimination|Transferts|À l’intérieur|À l’extérieur|Alerte',
   barthel:'Repas|Bain|Soins|Habillage|Selles|Urines|Toilettes|Transferts|Marche|Escaliers',
   algoplus:'Visage|Regard|Plaintes|Posture|Comportement',
   nrs2002:'État nutritionnel|Maladie|Âge',glasgow:'Yeux · 4|Verbal · 5|Moteur · 6',
   sarcopenie:'Force|Masse ou qualité|Performance',sppb:'Équilibre|Marche|Levers de chaise',
   sofa:'Respiration|Plaquettes|Foie|Circulation|Rein|Glasgow',
   news2:'Respiration|SpO₂|Oxygène|Pression|Pouls|Conscience|Température',
   egs:'ADL|IADL|Cognition|Humeur|Chutes|Nutrition|Douleur|Médicaments|Vue|Audition|Bouche|Entourage',
   fab:'Concepts|Fluence|Gestes|Interférences|Inhibition|Autonomie',
   cdr:'Mémoire|Orientation|Jugement|Vie sociale|Loisirs|Soins',
   phq9:'Intérêt|Humeur|Sommeil|Énergie|Appétit|Estime|Attention|Motricité|Idées de mort',
   child_pugh:'Encéphalopathie|Ascite|Bilirubine|Albumine|INR',
   meld:'Bilirubine|INR|Créatinine|Sodium|Dialyse',
   cha2ds2vasc:'Cœur|HTA|Âge|Diabète|AVC ou embolie|Vaisseaux|Sexe',
   hasbled:'Pression|Rein|Foie|AVC|Saignement|INR|Âge|Traitements|Alcool',
   wells_ep:'TVP|Autre diagnostic|Pouls|Immobilisation ou chirurgie|Antécédent|Hémoptysie|Cancer',
   wells_tvp:'Cancer|Paralysie ou plâtre|Alitement ou chirurgie|Douleur|Gonflement|Mollet|Godet|Collatérales|Antécédent|Autre cause',
   geneva_ep:'Âge|Antécédent|Fracture ou chirurgie|Cancer|Jambe|Hémoptysie|Pouls|Palpation',
   cam:'Début aigu ou fluctuations|Inattention|Pensée désorganisée|Vigilance'
 };
 const sections={
   denutrition:[[0,'Phénotype'],[3,'Étiologie'],[6,'Albumine et sévérité']],
   lee_index:[[0,'Âge et sexe'],[2,'Santé'],[8,'Capacités fonctionnelles']],
   ecpa:[[0,'Avant le soin · 4 signes'],[4,'Pendant le soin · 4 signes']],
   doloplus:[[0,'Somatique'],[5,'Psychomoteur'],[7,'Psychosocial']],
   tinetti:[[0,'Équilibre · 16 pts'],[10,'Marche · 12 pts']],bbs:[[0,'Transferts et appuis'],[5,'Stabilité'],[9,'Pivots et pas']],
   dn4:[[0,'Interrogatoire · 7 signes'],[7,'Examen · 3 signes']],
   mna_complet:[[0,'Dépistage'],[6,'Mode de vie'],[9,'Alimentation'],[16,'Santé perçue'],[18,'Mensurations']],
   audit:[[0,'Consommation'],[3,'Dépendance'],[6,'Conséquences']],
   mms:[[0,'Orientation'],[2,'Apprentissage'],[3,'Calcul'],[4,'Rappel'],[5,'Langage'],[10,'Praxies']],
   moca:[[0,'Visuospatial'],[3,'Dénomination'],[4,'Attention'],[7,'Langage'],[9,'Abstraction'],[10,'Rappel'],[11,'Orientation'],[12,'Scolarité']],
   psi_port:[[0,'Profil'],[3,'Antécédents'],[8,'Examen'],[13,'Biologie et imagerie']],
   charlson:[[0,'Âge'],[1,'Vaisseaux et cœur'],[5,'Autres atteintes'],[13,'Tumeurs et VIH']],
   nihss:[[0,'Conscience'],[3,'Vision et face'],[6,'Membres'],[10,'Coordination'],[11,'Sensibilité'],[12,'Langage et attention']],
   psqi:[[0,'Qualité'],[1,'Endormissement'],[3,'Durée et efficacité'],[5,'Gênes'],[14,'Hypnotiques'],[15,'Journée']],
   lequesne:[[0,'Articulation'],[1,'Douleur'],[7,'Marche'],[8,'Aide technique']]
 };
 function landmarks(d,items){
   let links=sections[d.id]||outline[d.id]?.split('|').map((name,i)=>[i,name]);
   if(d.id==='npi')links=items.flatMap((e,i)=>i%2?[]:[[i,e.title.split(' · ')[0]]]);
   if(!links&&d.automatic&&items.length>=6){
     // Les longs libellés restent lisibles dans les lignes du questionnaire.
     links=items.map((e,i)=>[i,e.title]);
     if(links.map(([,t])=>t).join('').length>180)return '';
   }
   if(!links)return '';
   return `<nav class="scMap" aria-label="Éléments du score">${links.map(([i,name])=>`<button type="button" data-item="${i}" aria-controls="sc-item-${i}">${esc(name)}</button>`).join('')}</nav>`;
 }

 const letters={
   cha2ds2vasc:['C','H','A','D','S₂','V','Sc'],hasbled:['H','A','A','S','B','L','E','D','D'],
   curb65:['C','U','R','B','65'],glasgow:['E','V','M'],cage:['C','A','G','E']
 };
 function markup(d,field,i,item){
   const {label,choices,multi}=field;
   const short=choices?.length===2&&choices.every(([,t])=>t==='Non'||t==='Oui');
   const concise=item.title===label.replace(/\s*\?$/,'');
   const pict=d.id==='qsofa';
   const index=pict?sign(d,i):esc(letters[d.id]?.[i]||'');
   const head=pict?esc(item.title).replace(/(≥|≤) .+$/,m=>`<strong>${m}</strong>`):esc(item.title);
   const desc=concise||d.id==='cam'?'':label;
   const note=['adl','iadl','eva_en','egs','lequesne'].includes(d.id)&&desc?null:item.note;
   const title=`<span class="scField"><span aria-hidden="true" class="scNumber">${index}</span><span class="scPrompt">${head}${desc?`<span>${esc(desc)}</span>`:''}${note?`<span class="scRule">${esc(note)}</span>`:''}</span></span>`;
   const id=`id="sc-item-${i}"`;
   if(!choices&&!multi)return `<label ${id} class="scNumberField">${title}<input name="p${i}" type="text" inputmode="${field.integer?'numeric':'decimal'}" autocomplete="off" maxlength="10" ${field.optionalPair?'':'required'} placeholder="${field.min.toLocaleString('fr-FR')} à ${field.max.toLocaleString('fr-FR')}"></label>`;
   const options=multi?[[0,'Aucune de ces molécules'],...multi.map(([drug],j)=>[j+1,drug])]:choices;
   const layout=multi?'scMany':short?'scShort':options.every(([,t])=>t.length<=10)?'scTiles':'scLong';
   const choice=([v,t],j)=>{
     const grade=multi?(j?multi[j-1][1]:null):item.grades?.[j]?.[0];
     const badge=grade==null?'':`<b>${esc(String(grade))}</b>`;
     return `<label><input type="${multi?'checkbox':'radio'}" name="p${i}" value="${v}" ${multi?'':'required'}><span>${esc(t)}${badge}</span></label>`;
   };
   return `<fieldset ${id} class="${short?'scPair':''}"${field.when?' hidden disabled':''}><legend>${title}</legend><div class="scRadios ${layout}">${options.map(choice).join('')}</div></fieldset>`;
 }
 const source=d=>d.source?`<a class="scSource" target="_blank" rel="noopener noreferrer" href="${esc(d.source[1])}">${esc(d.source[0])} ${svg('M5 19 19 5M7 5h12v12')}</a>`:'';
 function detail(root,d,fromPatient){
   persist(recentKey,JSON.stringify([d.id,...read(recentKey).filter(x=>x!==d.id)].slice(0,3)));
   const items=d.elements(),[symbol,unit]=identity[d.id];
   const before=d.hint&&!['braden','sarcopenie','four_at','tug'].includes(d.id);
   root.innerHTML=`<div class="scDetail" data-tool="${d.id}" data-sign="${symbol}">
   <div class="scBar"><button class="scBack">← Tous les outils</button>${favButton(d)}</div>
   <header><span class="scSign">${sign(d)}</span><div><h1 tabindex="-1">${esc(d.nom)}</h1><p>${esc(d.usage)}</p></div><b class="scUnit">${esc(unit)}</b></header>
   ${window.EvcReperes?.group('score:'+d.id)||''}
   ${landmarks(d,items)}
   ${d.id==='fried'?'<div class="scBands"><span><b>0</b> Robuste</span><span><b>1–2</b> Préfragile</span><span><b>3–5</b> Fragile</span></div>':''}
   ${before?`<p class="scHint">${esc(d.hint)}</p>`:''}
   ${!d.automatic?`<ol class="scItems" aria-label="Éléments du score">${items.map(({title})=>`<li>${esc(title)}</li>`).join('')}</ol>
     <p>Le calcul se fait sur le site de référence. Aucune saisie n’est transmise par l’application.</p>`:`
   <form id="scPractice" aria-label="Éléments et cotation" autocomplete="off" data-calc="${d.index??d.id}" novalidate>
     <div class="scMeter"><span class="scCountNow"></span><progress aria-label="Éléments renseignés" max="1" value="0"></progress><button class="scJump" type="button" hidden></button></div>
     <div class="scFields">${d.fields.map((f,i)=>markup(d,f,i,items[i])).join('')}</div>
     <output tabindex="-1" aria-live="polite"></output>
     ${fromPatient?'<button class="scImport" type="button" hidden>Ajouter à la consultation et revenir</button>':''}
     <div class="scActions"><button type="submit" aria-controls="scReview">Vérifier mes réponses</button><button type="reset">Effacer</button></div>
     <div class="scReview" id="scReview" hidden></div>
   </form>`}
   <section class="scReading"><h2>Interprétation</h2><p>${esc(d.reading)}${d.id==='braden'?' Une escarre présente nécessite des soins quel que soit le total.':''}</p>${source(d)}${d.second?source({source:d.second}):''}</section>

   <aside><span>Pour réviser</span>${window.EvcReperes?.tools('score:'+d.id)||''}${d.chapters.map(n=>`<button data-chap="${n}">Fiche ${n} · ${esc(GuideEVC[n-1][0])} →</button>`).join('')}</aside>
   <small>Exercice pédagogique. Aucune valeur saisie n’est enregistrée.</small></div>`;
   root.onclick=e=>{
     const b=e.target.closest('button');
     if(!b)return;
     if(b.hasAttribute('data-item')){
       const g=groups[Number(b.dataset.item)];
       if(g&&!g.hidden){
         (g.querySelector('input:checked')||g.querySelector('input')).focus({preventScroll:true});
         g.scrollIntoView({block:'start',behavior:'instant'});
       }
       return;
     }
     if(b.classList.contains('scBack')){if(!group&&!filter&&!search)last=d.id;sw('scores',{replace:true});return}
     if(b.dataset.pin){
       toggle(d.id);b.outerHTML=favButton(d);root.querySelector('[data-pin]').focus({preventScroll:true});
     }
     if(b.dataset.chap)Fiches.choose(+b.dataset.chap);
     if(b.dataset.related)sw('scores',{score:b.dataset.related});
   };
   root.querySelector('h1').focus({preventScroll:true});
   const form=root.querySelector('form');
   if(!form)return;
   const out=form.querySelector('output'),send=form.querySelector('.scImport');
   const count=form.querySelector('.scCountNow'),track=form.querySelector('progress'),jump=form.querySelector('.scJump');
   const groups=Array.from(form.querySelector('.scFields').children);
   const detailButton=form.querySelector('button[type=submit]'),review=form.querySelector('.scReview');
   review.onclick=e=>{
     const row=e.target.closest('button[data-edit]');
     if(row){
       const g=groups[+row.dataset.edit];
       reveal(g.querySelector('input:checked')||g.querySelector('input'));
     }
   };
   function reveal(el){
     el.focus({preventScroll:true});el.scrollIntoView({block:'center',behavior:'instant'});
   }
   function refresh(submit=false){
     const data=new FormData(form),values=[],problems=[];
     const expand=submit&&review.hidden;
     review.hidden=true;review.replaceChildren();
     detailButton.removeAttribute('aria-expanded');
     let total=0;
     form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
     form.querySelectorAll('.scWarn').forEach(el=>el.remove());
     for(const [i,f] of d.fields.entries()){
       const group=groups[i],name='p'+i;
       const shown=shownScoreField(f,values);
       if(f.when){
         group.hidden=group.disabled=!shown;
         if(!shown){
           group.querySelectorAll('input:checked').forEach(el=>el.checked=false);
           values.push(null);continue;
         }
       }
       if(f.optionalPair&&f.optionalPair.every(j=>!String(data.get('p'+j)||'').trim())){
         group.classList.remove('scDone');values.push(null);continue;
       }
       total++;
       let raw=String(data.get(name)??'').trim().replace(',','.');
       if(f.multi&&raw)raw=String(data.getAll(name).reduce((s,key)=>s+(f.multi[+key-1]?.[1]||0),0));
       const n=Number(raw);
       const valid=raw&&(f.choices?f.choices.some(([val])=>val===n):/^\d+(\.\d+)?$/.test(raw)&&n>=f.min&&n<=f.max&&(!f.integer||Number.isInteger(n)));
       if(!valid)problems.push([i,raw?'Vérifie la valeur et l’unité.':'Choisis une réponse ou renseigne la mesure.']);
       values.push(valid?n:null);
       group.classList.toggle('scDone',!!valid);
     }
     let res;
     if(!problems.length){
       res=d.compute(values);
       if(!res||res.message)problems.push([res?.invalid??1,res?.message||'Valeur incompatible avec l’échelle choisie.']);
     }
     const complete=total-problems.length;
     count.textContent=complete+' sur '+total+(complete===1?' renseigné':' renseignés');
     const marks=Array.from(root.querySelectorAll('[data-item]'));
     marks.forEach((button,j)=>{
       const first=+button.dataset.item,after=Number(marks[j+1]?.dataset.item??groups.length);
       const active=groups.slice(first,after).filter(g=>!g.hidden);
       button.hidden=groups[first].hidden;
       const done=active.length>0&&active.every(g=>g.classList.contains('scDone'));
       button.classList.toggle('scChecked',done);
       button.setAttribute('aria-label',button.textContent+(done?', renseigné':''));
     });
     track.max=total;track.value=complete;
     jump.hidden=!!problems.length;
     if(problems.length){
       detailButton.textContent='Vérifier mes réponses';
       out.replaceChildren();
       if(send){send.hidden=true;send.onclick=null}
       if(submit){
         const [i,description]=problems[0],el=groups[i].querySelector('input');
         el.setAttribute('aria-invalid','true');
         const note=document.createElement('span');note.className='scWarn';note.textContent=description;note.setAttribute('role','alert');
         groups[i].append(note);reveal(el);
       }
       return;
     }
     jump.textContent=res.score+' ↓';
     const actions=(res.tools||[]).map(id=>`<button type="button" data-related="${id}">${esc(map.get(id).nom)} →</button>`).join('');
     const markup=`<strong>${esc(res.score)}</strong><span>${esc(res.explanation)}</span>${actions}`;
     if(out.innerHTML!==markup)out.innerHTML=markup;
     if(send){
       send.hidden=false;
       send.onclick=()=>{
         ClinicalAssistant.importScore(d.id,{score:res.score,interpretation:res.explanation});
         ClinicalAssistant.returnFromScore();
       };
     }
     detailButton.setAttribute('aria-expanded',String(expand));
     detailButton.textContent=expand?'Fermer le détail':d.breakdown?'Détail du calcul':'Revoir mes choix';
     if(expand){
       review.innerHTML=d.fields.map((f,i)=>{
         if(values[i]===null)return '';
         const answer=f.multi?data.getAll('p'+i).map(k=>+k?f.multi[+k-1][0]:'Aucune de ces molécules').join(', '):
           f.choices?f.choices.find(([k])=>k===values[i])[1]:data.get('p'+i);
         const n=values[i];
         return `<button type="button" data-edit="${i}"><strong>${esc(f.label)}</strong><span>${esc(answer)}</span>${d.breakdown?`<b>${n.toLocaleString('fr-FR')} pt${Math.abs(n)>1?'s':''}</b>`:''}<small>Modifier</small></button>`;
       }).join('');
       review.hidden=false;
     }
     if(submit)reveal(out);
   }
   form.onreset=()=>setTimeout(()=>refresh(),0);
   form.oninput=e=>{
     const target=e.target;
     if(target.type==='checkbox'&&target.checked){
       for(const el of target.closest('fieldset').querySelectorAll('input')){
         if(el!==target&&(el.value==='0'||target.value==='0'))el.checked=false;
       }
     }
     refresh();
   };
   form.onsubmit=e=>{e.preventDefault();refresh(true)};
   jump.onclick=()=>reveal(out);
   refresh();
 }
 function render(id,fromPatient=false){
   const root=byId('vScores');
   if(map.has(id))detail(root,map.get(id),fromPatient);
   else list(root);
 }
 return {render,showDetail(id){if(map.has(id))sw('scores',{score:id,replace:true,fromPatient:true})}};
})();
