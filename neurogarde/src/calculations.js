// Les repères de dose se rapportent aux RCP des spécialités du cas.
// Les calculs conservent leurs indices de sauvegarde et leurs unités.
import {med,fmt} from './armoire.js';
const medicines={
 'p3:5':['Au coucher','Une seule prise','Essai de deux nuits',
  'Zolpidem 5 mg en une prise au coucher, uniquement dans le cadre de l’essai court décidé ici.',
  'Chez une personne âgée, réévaluer d’abord le recours à un hypnotique. Pas de seconde prise dans la nuit. Rechercher une somnolence résiduelle et un risque de chute au lever.'],
 'p6:6':['Repère adulte','Une prise par jour','Surveiller la natrémie',
  'Pour la dépression, le RCP de la sertraline indique 50 mg par jour comme dose initiale chez l’adulte.',
  'Ce repère ne fixe pas à lui seul la dose individuelle de Fatou. Tenir compte de la fragilité et du risque d’hyponatrémie, majoré par l’âge et le diurétique. Prévoir un contrôle précoce et réévaluer sans attendre en cas de confusion.'],
 'p0:7':['Par prise','Deux fois par jour','Réévaluer fréquemment',
  'Rispéridone 0,25 mg par prise, deux fois par jour au départ, soit 0,5 mg par jour dans cette indication.',
  'La question porte sur une prise. Réserver ce traitement de courte durée à une agressivité persistante avec risque de dommage, après échec des mesures non médicamenteuses, en cas de maladie d’Alzheimer modérée à sévère. Réévaluer souvent, sans dépasser six semaines.'],
 'p2:6':['Dose initiale','Une fois par jour','Après 65 ans',
  'Escitalopram 5 mg par jour en une prise pour débuter chez Lucie, 73 ans.',
  'Après 65 ans, la dose initiale recommandée est réduite. Vérifier les autres médicaments, le risque de QT long et d’hyponatrémie, puis la réponse et la tolérance.'],
 'p2:10':['Limite du RCP','Après 65 ans','Selon la réponse',
  'Après 65 ans, ne pas dépasser 10 mg d’escitalopram par jour.',
  'Il s’agit d’un plafond. L’augmentation dépend du bénéfice attendu, de la tolérance, des interactions et du risque cardiaque.'],
 'p7:6':['Premier soir','Maladie de Parkinson','Suivi spécialisé',
  'Psychose de la maladie de Parkinson après échec de la stratégie habituelle. Clozapine, au maximum 12,5 mg le premier soir.',
  'Cette limite concerne cette indication. Documenter la numération des neutrophiles avant la première prise et organiser sa surveillance. Augmenter avec prudence, en surveillant notamment la tension, la vigilance et le transit.'],
 'p9:6':['Premier palier','Semaines 1 et 2','Schéma sans interaction',
  'Lamotrigine 25 mg par jour durant les deux premières semaines, dans le schéma retenu pour Bernard.',
  'Ce schéma ne s’applique pas en cas de traitement par valproate ou par inducteur de la glucuronidation. Ne pas accélérer la progression. Une éruption impose une évaluation médicale immédiate.'],
 'p8:5':['Dose de départ','Le soir dans ce cas','Surveiller la vigilance',
  'Mirtazapine 15 mg par jour, la plus faible des deux doses initiales du RCP.',
  'Le RCP indique 15 ou 30 mg par jour au début. Chez Nadia, tenir compte de la vigilance au réveil, des chutes et des fonctions rénale et hépatique.'],
 'p8:9':['Palier convenu','Le soir dans ce cas','15 mg × 2',
  '15 mg × 2 = 30 mg de mirtazapine par jour dans ce cas.',
  'Ce doublement est la décision discutée avec Nadia. Il n’est pas systématique. Réévaluer le bénéfice clinique et la tolérance avant toute modification.'],
 'p8:11':['Limite du RCP','Dose quotidienne','Avis spécialisé si échec',
  'Ne pas dépasser 45 mg de mirtazapine par jour.',
  'Une réponse insuffisante ne justifie pas une augmentation systématique. Réévaluer le traitement, sa durée, l’observance, la tolérance et l’indication d’un avis spécialisé.'],
 'adjust:5':['Palier convenu','Après 65 ans','Une seule prise',
  'Escitalopram 10 mg par jour au total dans le schéma discuté avec Irène.',
  'Il s’agit de la dose totale et du plafond après 65 ans. Remplacer la dose antérieure sans l’ajouter. Surveiller la natrémie, le risque cardiaque et la réponse clinique.']
};
const references={
 trauma:['Glasgow Coma Scale · Cotation des trois composantes','https://www.glasgowcomascale.org/downloads/GCS-Assessment-Aid-English.pdf'],
 wardfall:['CDC STEADI · Pression artérielle et pouls couché puis debout','https://www.cdc.gov/steadi/media/pdfs/steadi-assessment-measuringbp-508.pdf']
};
export function measured(c){
 if(!c.steps.some(s=>s.kind==='dose'))return c;
 const ref=references[c.id];
 const steps=c.steps.map((s,i)=>{
  if(s.kind!=='dose')return s;
  const key=c.id+':'+i,rx=medicines[key];
  const base={place:'lit',location:'Contrôle',decision:fmt(s.value)+' '+s.unit,subject:'Calcul',answer:s.why};
  let work,why=s.why,event=s.event,context=s.context,ask=s.ask;
  if(rx){
    const [mode,frequency,check,answer,rationale]=rx;
    const drug=med[s.drug||c.drug].dci;
    const unit=key==='p2:6'?'mg/j':s.unit;
    const quantity=fmt(s.value)+' '+unit;
    const dose=key==='p0:7'?quantity+' par prise':quantity;
    why=rationale;
    if(key==='p6:6')ask='Selon le RCP, quelle est la dose initiale quotidienne de sertraline chez l’adulte dépressif, avant adaptation individuelle ?';
    if(key==='p9:6')context='Bernard ne prend ni valproate ni inducteur de la glucuronidation.';
    work={action:'doseNote',voice:'doseNote',label:'Vérification',cue:drug+' · '+mode+' · '+c.patient,location:'Traitement',duration:2890,play:'Vérification de la dose · simulation',
      subject:mode,mode,drug,quantity,frequency,check,answer,decision:drug+' · '+dose}
  }else if(s.scale){
    const isNorton=c.id==='heel';
    const conclusion=isNorton?'Risque élevé. Prévenir les nouveaux appuis et vérifier la décharge après chaque changement de position.':
      'Risque élevé. Limiter le cisaillement lors des transferts et réévaluer l’humidité, les apports et les points d’appui.';
    const title=s.scale.name,score=s.value+'/'+s.unit.slice(2);
    work={action:'riskChart',duration:3810,location:'Prévention',play:'Report des cotations dans le dossier',
     decision:title+' · '+score,subject:title,title,points:s.scale.rows.map(([label,n])=>[label.split(' ')[0],n]),
     total:score,answer:s.why};
    event=conclusion
  }else if(c.id==='trauma'){
    const first=i===1;
    const signs=first?[4,5,6]:[3,4,6],gcs=signs.join(' + ')+' = '+s.value+'/15';
    const answer=first?'Glasgow 15/15. Ouverture spontanée des yeux (E4), réponse verbale orientée (V5), ordres exécutés (M6).':
     'Glasgow 13/15. Ouverture des yeux à la voix (E3), propos confus (V4), ordres exécutés (M6).';
    why=first?'Un Glasgow à 15 ne suffit pas à exclure une hémorragie intracrânienne. Suivre séparément la taille et la réactivité des pupilles.':
     'Coter la meilleure réponse motrice. La baisse de vigilance, l’anisocorie et le déficit du bras gauche imposent une alerte immédiate, quel que soit le total.';
    work={action:'gcsNote',voice:'gcsNote',label:'Examen neurologique',cue:first?'Yeux ouverts spontanément, patient orienté, obéit aux ordres.':'Yeux ouverts à la voix, propos confus, obéit aux ordres.',duration:3380,subject:'Glasgow',location:'Surveillance',decision:gcs,play:'Examen neurologique · '+(first?'8 h 10':'8 h 30'),
      signs,time:first?'8 h 10':'8 h 30',answer,initial:first};
  }else if(c.id==='wardfall'){
    work={action:'bpDiff',voice:'bpDiff',label:'Mesures',cue:'142/80 mmHg au repos, 118/68 mmHg à 1 minute et 116/68 mmHg à 3 minutes.',play:'Comparaison des pressions systoliques',decision:'Baisse de 26 mmHg',
      duration:3440,location:'Orthostatisme',subject:'Pression artérielle',
      answer:'142 − 116 = 26 mmHg de baisse de la pression systolique entre le repos couché et la 3ᵉ minute debout.'};
    why='Cette baisse dépasse le seuil usuel de 20 mmHg systoliques dans les trois minutes. La pression diastolique baisse aussi de 12 mmHg, au-delà du seuil de 10 mmHg. Évaluer les symptômes et les causes, sécuriser le lever.';
  }else if(c.id==='plate'){
    work={action:'portion',voice:'portion',label:'Information nutritionnelle',cue:'Un pot apporte 200 kcal et 15 g de protéines.',location:'Nutrition',play:'Préparation des compléments du jour',decision:'Deux unités sur la journée',duration:3570,
     subject:'Objectifs du jour',answer:'Deux unités complètes apportent 400 kcal et 30 g de protéines sur la journée.'};
    why='Pour les deux objectifs retenus ici, 400 ÷ 200 = 2 et 30 ÷ 15 = 2. Vérifier la composition du produit, les quantités réellement prises, la texture et la tolérance.';
  }else if(c.id==='sugar'&&i===2){
    work={action:'sugarBag',location:'Domicile',place:'dom',play:'Lecture du sachet disponible',decision:'Objectif de resucrage · 15 g',
     duration:2450,answer:'15 g de sucre rapide par voie orale chez cette adulte consciente qui avale sans danger.',subject:'Sucre rapide'};
    why='Rester auprès d’Alice et la surveiller. Ne rien donner par la bouche si la conscience ou la déglutition se dégrade. Alerter en urgence.';
    event='Chaque sachet disponible contient 5 g de sucre.'
  }else if(c.id==='sugar'&&i===4){
    work={action:'glucose',location:'Domicile',place:'dom',duration:3190,play:'Après quinze minutes de surveillance',decision:'Contrôle de la glycémie',
      subject:'Glycémie',value:'0,62',answer:'Recontrôler la glycémie 15 minutes après le resucrage, tout en surveillant la vigilance.'};
    why='Ne pas attendre ce contrôle pour appeler les secours en cas d’aggravation. La diminution des tremblements ne suffit pas à affirmer que la glycémie est remontée.';
    event='Au premier contrôle, la glycémie d’Alice reste basse à 0,62 g/L. Elle est consciente et peut toujours avaler.'
  }
  if(!work)return s;
  return {...s,ask,why,context,event,unit:key==='p2:6'?'mg/j':s.unit,calculation:{...base,...work,effect:event||work.answer}}
 });
 return {...c,steps,calculationSource:ref}
}
