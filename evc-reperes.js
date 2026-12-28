/* Correspondances relues par dossier. Une entrée par question dans l’ordre du sujet.
   Le numéro du lien est global, le numéro de lecture reste local au dossier.
   Les examens blancs ne servent jamais de preuve qu’un sujet est tombé. */
window.EvcReperes=(()=>{
 'use strict';
 const topics={
   reserve:[1,1,'Réserves fonctionnelles'],age:[1,2,'Vieillissement cardiovasculaire'],fried:[1,3,'Fragilité physique'],sarc:[1,5,'Sarcopénie'],
   synd:[2,1,'Syndromes gériatriques'],ic:[2,1,'Insuffisance cardiaque'],hta:[2,1,'Hypertension artérielle'],cor:[2,2,'Ischémie myocardique'],emb:[2,3,'Embolie pulmonaire'],pac:[2,2,'Pneumonie'],avc:[2,3,'Accident vasculaire cérébral'],tri:[2,3,'Priorités en urgence'],sepsis:[2,3,'Infection et défaillance d’organe'],diab:[2,3,'Déséquilibre glycémique'],eau:[2,4,'Eau et sodium'],anemie:[2,4,'Anémie et hémogramme'],ecg:[2,4,'ECG et troubles du rythme'],valve:[2,4,'Rétrécissement aortique'],prurit:[2,4,'Prurit'],infection:[2,4,'Infection et antibiotiques'],egs:[2,5,'Évaluation gériatrique'],
   adl:[3,3,'Autonomie de base'],iadl:[3,4,'Activités instrumentales'],dep:[3,5,'Dépendance iatrogène'],apa:[3,6,'APA et AGGIR'],aide:[3,6,'Aides et coordination'],sortie:[3,7,'Retour à domicile'],
   choix:[4,4,'Volonté de la personne'],loi:[4,5,'Droits des patients'],justice:[4,6,'Protection juridique'],
   vue:[5,2,'Vision et macula'],bonnet:[5,3,'Syndrome de Charles Bonnet'],
   op:[6,2,'Fractures de fragilité'],dxa:[6,4,'Densitométrie osseuse'],bilanOs:[6,5,'Bilan de l’ostéoporose'],traitOs:[6,6,'Prévention fracturaire'],
   hanche:[7,1,'Douleur de hanche'],cox:[7,2,'Coxarthrose'],cristal:[7,3,'Arthrite microcristalline'],radio:[7,4,'Radiographie de hanche'],reeduc:[7,5,'Réadaptation'],antalg:[7,6,'Traitement de l’arthrose'],prothese:[7,7,'Indication chirurgicale'],
   dn:[8,2,'Douleur neuropathique'],douleur:[8,3,'Mesurer la douleur'],opio:[8,6,'Opioïdes'],
   tnc:[9,1,'Troubles neurocognitifs'],recit:[9,2,'Anamnèse cognitive'],examen:[9,3,'Consultation mémoire'],test:[9,4,'Tests cognitifs'],lewy:[9,5,'Maladie à corps de Lewy'],park:[9,5,'Syndrome parkinsonien'],alzh:[9,5,'Maladie d’Alzheimer'],hpn:[9,5,'Hydrocéphalie à pression normale'],bio:[9,6,'Biomarqueurs d’Alzheimer'],explore:[9,6,'Explorations cognitives'],troubles:[9,7,'Symptômes comportementaux'],soinTnc:[9,7,'Accompagnement cognitif'],
   humeur:[10,2,'Épisode dépressif'],antiD:[10,6,'Antidépresseurs'],
   delirium:[11,1,'Confusion aiguë'],fact:[11,2,'Facteurs de confusion'],neuro:[11,3,'Urgences neurologiques'],cam:[11,4,'Repérage de la confusion'],conf:[11,5,'Bilan de confusion'],soinConf:[11,6,'Traitement de la confusion'],agitation:[11,7,'Agitation et sécurité'],suivi:[11,8,'Après la confusion'],
   chute:[12,1,'Chutes répétées'],trauma:[12,2,'Gravité de la chute'],cause:[12,3,'Causes de chute'],sol:[12,4,'Station au sol prolongée'],ortho:[12,5,'Hypotension orthostatique'],marche:[12,6,'Marche et équilibre'],post:[12,6,'Syndrome post-chute'],vertige:[12,6,'Vertige positionnel'],prevention:[12,7,'Prévenir la récidive'],
   lit:[13,1,'Immobilisation'],tvp:[13,1,'Thrombose veineuse'],pression:[13,2,'Pression et cisaillement'],risque:[13,3,'Risque d’escarre'],decharge:[13,4,'Prévention des escarres'],escarre:[13,5,'Stades des escarres'],
   poids:[14,2,'Poids et IMC'],denut:[14,3,'Diagnostic de dénutrition'],albumine:[14,4,'Sévérité de la dénutrition'],apports:[14,5,'Facteurs de dénutrition'],nutri:[14,6,'Prise en charge nutritionnelle'],surv:[14,7,'Suivi nutritionnel'],
   fuite:[15,2,'Incontinence urinaire'],globe:[15,3,'Rétention urinaire'],iu:[15,5,'Infection urinaire'],soinUr:[15,6,'Traitement des fuites'],retent:[15,7,'Retentissement des fuites'],
   rx:[16,3,'Revue de l’ordonnance'],rein:[16,4,'Fonction rénale'],iatro:[16,5,'Iatrogénie'],gly:[16,5,'Hypoglycémie et traitements'],depres:[16,7,'Déprescription'],psy:[16,8,'Psychotropes'],amitrip:[16,8,'Amitriptyline · Laroxyl'],avk:[16,9,'Antivitamines K'],aco:[16,9,'Anticoagulation'],vaccin:[16,10,'Vaccination'],transfu:[16,11,'Transfusion'],
   pall:[17,1,'Soins palliatifs'],volonte:[17,2,'Décisions en fin de vie'],limite:[17,3,'Limitation des traitements']
 };
 const dossiers={
   'q2025-1':'synd fried limite vaccin eau dep eau iu lewy marche douleur dn opio antiD sarc lewy bonnet vue ortho post risque apa aide justice op bio sol age anemie fuite fuite retent soinUr prurit vertige',
   'q2024-1':'synd volonte pall choix douleur opio amitrip amitrip dep dep lit tnc alzh tnc tnc bio lewy cam denut sarc surv escarre ortho',
   'q2023-1':'age fried dep iadl apa aide justice op dxa opio tnc alzh lewy bio delirium delirium conf neuro marche sol cause ortho post risque escarre decharge albumine nutri surv transfu eau eau eau eau anemie',
   'q2021-1':'ortho humeur delirium trauma chute antiD aco lewy marche neuro hta denut troubles ic escarre risque conf cor douleur dn lewy fried aco',
   'q2020-1':'op op bilanOs dxa traitOs traitOs',
   'q2020-2':'hanche cox douleur cox radio hanche reeduc antalg prothese',
   'q2019-1':'chute sol post cause ortho cause cause marche prevention',
   'q2019-2':'eau eau eau pression risque decharge poids denut',
   'q2018-1':'eau eau eau iatro iatro iatro eau eau',
   'q2018-2':'anemie anemie anemie anemie anemie anemie',
   'q2018-3':'delirium conf neuro conf globe globe suivi',
   'q2018-4':'aco aco aco rein loi volonte choix',
   'q2017-1':'ic ic ic ic ic ic ic ic ic',
   'q2017-2':'tnc park park lewy lewy lewy soinTnc',
   'q2016-1':'ic ic ic ic ic ic',
   'q2015-1':'pac pac pac pac pac pac pac pac pac pac',
   'q2014-1':'delirium delirium delirium neuro fact conf fact delirium conf soinConf',
   'q2013-1':'op anemie denut lit lit opio',
   'q2012-1':'trauma cause cause chute post',
   'q2011-1':'tnc recit recit examen test explore soinTnc soinTnc soinTnc troubles',
   'q2010-1':'delirium fact fact conf neuro conf soinConf agitation',
   'q2009-1':'avc avc avc avc',
   'p2025-1':'cristal cristal cristal rx cristal',
   'p2025-2':'rx emb emb emb emb emb emb aco dep',
   'p2025-3':'pac pac iu pac pac sortie',
   'p2025-4':'denut iatro chute delirium examen',
   'p2024-1':'rein depres rein eau infection pac pac delirium fact fact soinConf lewy',
   'p2024-2':'alzh denut apports limite agitation pall',
   'p2023-1':'cause ortho lewy explore soinTnc lewy ecg trauma',
   'p2023-2':'gly gly gly rein diab ortho',
   'p2023-3':'chute iatro sol anemie rx eau',
   'p2020-1':'delirium infection tri rx limite',
   'p2020-2':'agitation psy pac infection',
   'p2019-1':'delirium delirium delirium fact conf ecg cor cor agitation tnc',
   'p2018-1':'anemie anemie poids denut denut albumine apports apports iatro nutri',
   'p2018-2':'delirium recit fact conf iu rx',
   'p2018-3':'tvp tvp aco aco aco',
   'p2018-4':'chute trauma trauma sol iatro post',
   'p2017-1':'valve ortho ecg tri aco valve anemie anemie transfu',
   'p2017-2':'hpn examen explore hpn infection eau eau albumine nutri',
   'p2016-1':'chute sol trauma cause tri fact sortie',
   'p2015-1':'denut apports denut albumine egs rx aide',
   'p2014-1':'tri eau sepsis sepsis sepsis tri limite anemie rx',
   'p2013-1':'cause trauma eau rx denut albumine test test apa',
   'p2012-1':'delirium sepsis infection post aide',
   'p2011-1':'avk avk avk avk avk trauma avk anemie anemie avk',
   'p2010-1':'tri tri tri eau chute dep adl aide',
   'p2009-1':'cause anemie test fried bilanOs'
 };
 const meds={
   "Acide acétylsalicylique":["", "q2018-3-1 p2024-1-1 p2020-1-1 p2012-1-1 p2010-1-3", "q2018-3-3 p2024-1-2 p2020-1-4"],
   "Acide zolédronique":["", "p2025-2-1", "q2020-1-6"],
   "Alprazolam":["", "p2020-1-1 p2016-1-1 p2014-1-1", "p2016-1-7 p2014-1-9"],
   "Altéplase":["", "", "q2009-1-4"],
   "Amiodarone":["", "p2023-1-1", "p2023-1-2"],
   "Amitriptyline":["q2024-1-7 q2024-1-8", "", ""],
   "Amlodipine":["", "q2018-3-1 p2025-1-1 p2025-4-1 p2024-1-1 p2023-1-1 p2020-1-1 p2020-2-1 p2018-3-1 p2017-1-1 p2016-1-1 p2015-1-1 p2013-1-1 p2009-1-1", "p2025-1-4 p2025-4-2 p2020-1-3 p2020-1-4 p2016-1-7 p2015-1-6 p2013-1-4"],
   "Amoxicilline":["", "p2020-1-1 p2017-2-5", "q2025-1-8 q2015-1-6 p2020-2-3"],
   "Amoxicilline + acide clavulanique":["", "", "q2015-1-6 p2025-3-4 p2020-2-3 p2010-1-3"],
   "Apixaban":["p2025-2-8", "q2018-4-4", ""],
   "Atorvastatine":["", "p2024-1-1 p2018-4-1 p2009-1-1", "p2018-4-5"],
   "Bisoprolol":["", "p2018-2-1 p2018-4-1 p2016-1-1 p2015-1-1 p2010-1-3", "p2018-2-6 p2018-4-5 p2016-1-7 p2015-1-6 p2010-1-5"],
   "Bromazépam":["", "p2018-2-1", "p2018-2-3 p2018-2-6"],
   "Ceftriaxone":["", "", "p2024-1-7"],
   "Citalopram":["", "q2018-1-4", "q2018-1-7"],
   "Clopidogrel":["", "p2023-2-1", ""],
   "Clozapine":["", "", "q2025-1-16"],
   "Colchicine":["", "q2018-1-4", "q2018-1-5"],
   "Diazépam":["", "q2018-1-4", ""],
   "Donépézil":["", "", "q2011-1-7"],
   "Escitalopram":["", "p2025-1-1 p2024-1-1 p2020-2-1", "p2025-1-4 p2024-1-11"],
   "Fluoxétine":["", "q2018-3-1", "q2018-3-2"],
   "Furosémide":["q2025-1-5", "p2025-2-1 p2020-1-1 p2012-1-1 p2009-1-1", "q2017-1-6 q2016-1-5 p2020-1-3 p2020-1-4"],
   "Galantamine":["", "p2014-1-1", "p2014-1-9"],
   "Gliclazide":["", "p2023-2-1 p2019-1-4 p2015-1-1", "p2023-2-2 p2023-2-3 p2019-1-5 p2015-1-6"],
   "Halopéridol":["", "p2024-1-8", "q2021-1-21 q2017-2-7 q2010-1-8 p2024-1-11 p2024-1-12"],
   "Hydrochlorothiazide":["", "q2018-1-4 p2023-2-1 p2023-3-1 p2019-1-4 p2017-2-1 p2015-1-1 p2014-1-1 p2013-1-1 p2011-1-1", "q2018-1-5 p2023-3-2 p2023-3-5 p2017-2-6 p2017-2-7 p2015-1-6 p2014-1-9 p2013-1-4"],
   "Hydroxyzine":["", "p2019-1-4 p2016-1-1 p2014-1-1 p2009-1-1", "p2016-1-7 p2014-1-5 p2014-1-9"],
   "Lévothyroxine":["", "p2025-1-1", "p2025-1-4"],
   "Lorazépam":["", "p2010-1-3", "p2010-1-5"],
   "Macrogol 4000":["", "p2020-1-1", ""],
   "Mémantine":["", "p2014-1-1", "p2014-1-9"],
   "Metformine":["p2024-1-1", "p2025-1-1 p2025-2-1 p2025-3-1 p2025-4-1 p2023-3-1 p2018-2-1 p2018-4-1 p2017-1-1 p2017-2-1 p2014-1-1", "p2025-1-4 p2025-3-4 p2025-4-2 p2024-1-7 p2023-3-5 p2018-2-6 p2018-4-5 p2014-1-5 p2014-1-9"],
   "Mirtazapine":["", "p2017-1-1", ""],
   "Morphine":["q2024-1-6", "p2016-1-6", "q2013-1-6 p2016-1-5"],
   "Noradrénaline":["", "", "p2014-1-5"],
   "Oméprazole":["", "q2018-1-4 p2020-1-1 p2019-1-4", "q2018-1-5"],
   "Oxazépam":["", "p2025-3-1 p2017-1-1 p2013-1-1", "p2025-3-4 p2019-1-9 p2013-1-4"],
   "Pantoprazole":["", "p2017-2-1", ""],
   "Paracétamol":["", "q2020-2-1 p2025-1-1 p2025-2-1 p2018-1-1 p2018-2-1 p2009-1-1", "q2020-2-8 q2015-1-7 p2025-1-4 p2016-1-5"],
   "Paroxétine":["", "p2020-1-1 p2019-1-4 p2017-2-5 p2016-1-1 p2014-1-1 p2010-1-3", "p2020-1-4 p2017-2-6 p2017-2-7 p2016-1-7 p2014-1-9 p2010-1-4"],
   "Prednisone":["", "q2020-1-1", "q2020-1-6"],
   "Ramipril":["", "p2025-2-1 p2023-3-1 p2018-1-1 p2017-1-1", "p2023-3-2 p2023-3-5"],
   "Rispéridone":["", "p2020-1-1", "p2020-1-4"],
   "Rivaroxaban":["", "p2023-1-1 p2023-3-1", "p2023-1-8 p2023-3-5"],
   "Spironolactone":["", "p2010-1-3", ""],
   "Tiotropium":["", "p2025-2-1", ""],
   "Tramadol":["", "q2018-3-1 p2025-1-1 p2025-4-1 p2023-3-1 p2018-1-1 p2010-1-3", "q2018-3-2 q2018-3-5 p2025-1-4 p2025-4-2 p2023-3-2 p2023-3-5 p2018-1-8 p2010-1-5"],
   "Vancomycine":["", "", "p2017-2-5"],
   "Warfarine":["", "p2013-1-1", ""],
   "Zolpidem":["", "p2025-4-1 p2020-1-1 p2016-1-1 p2009-1-1", "p2025-4-2 p2016-1-7"],
   "Zopiclone":["", "q2020-1-1 p2023-3-1 p2018-4-1", "q2020-1-2 p2023-3-2 p2023-3-5 p2018-4-5"],
   "Fentanyl":["q2024-1-6", "", ""],
   "Ibuprofène":["", "p2025-4-1", "p2025-4-2"],
   "Diclofénac":["", "p2023-2-1", "p2023-2-2 p2023-2-4"],
   "Kétoprofène":["", "p2018-1-1", "p2018-1-8"],
   "Ésoméprazole":["p2024-1-2", "p2024-1-1 p2015-1-1 p2014-1-1", ""],
   "Répaglinide":["", "p2025-2-1 p2023-3-1 p2018-4-1", "p2023-3-2 p2023-3-5 p2018-4-5"],
   "Insuline NPH":["", "p2013-1-1", ""],
   "Fluindione":["p2011-1-10", "p2018-2-1 p2011-1-1", "p2018-2-4 p2018-2-6 p2011-1-2 p2011-1-3"],
   "Roxithromycine":["", "p2011-1-1", "p2011-1-2"],
   "Ofloxacine":["", "p2012-1-1", "p2012-1-2"],
   "Oseltamivir":["", "", "p2025-3-4 p2025-3-5"],
   "Simvastatine":["", "p2018-1-1", "p2018-1-9"],
   "Pravastatine":["", "q2018-3-1", ""],
   "Cartéolol":["", "p2010-1-3", "p2010-1-5"],
   "Rilménidine":["", "p2018-4-1 p2014-1-1", "p2014-1-9"],
   "Altizide + spironolactone":["", "p2010-1-3", "p2010-1-4"],
   "Lisinopril":["", "q2020-1-1 p2014-1-1", ""],
   "Énalapril":["", "p2025-3-1", "p2025-3-4"],
   "Périndopril":["", "p2013-1-1 p2012-1-1", "p2013-1-4 p2012-1-2"],
   "Losartan":["", "p2023-2-1", "p2023-2-4"],
   "Valsartan":["", "p2019-1-4 p2017-2-1", "q2021-1-14 q2017-1-7 q2016-1-6"],
   "Irbésartan":["", "q2018-1-4 p2014-1-1 p2011-1-1", "q2018-1-6"],
   "Lercanidipine":["", "p2025-3-1", ""],
   "Nicardipine":["", "p2018-4-1 p2014-1-1", ""],
   "Aténolol":["", "p2018-1-1", ""],
   "Propranolol":["", "p2009-1-1", ""],
 };
 const protocols={
   chutes:'chute trauma sol cause prevention marche post ortho',confusion:'delirium conf soinConf cam fact neuro agitation',
   'denutrition-diagnostic':'denut albumine poids','denutrition-prise-en-charge':'apports nutri surv',
   prescription:'rx iatro depres rein','dependance-iatrogene':'dep',escarres:'decharge escarre pression risque',
   'douleur-communication':'douleur','atb-principes':'infection pac iu','atb-pac-adulte':'pac','atb-pyelo':'p2018-2-5',
   psychotropes:'psy antiD agitation amitrip','bzd-arret':'p2020-2-2','alzheimer-tcp':'troubles soinTnc',
   'psychotropes-confusion-alzheimer':'agitation troubles',osteoporose:'op dxa bilanOs traitOs','ald-alzheimer':'alzh bio tnc',
   diabete:'diab gly p2024-1-1',rein:'rein',anticoagulant:'aco avk',opioide:'opio'
 };
 const related={
   18:'sol',19:'q2018-1-1 q2018-1-7 q2018-1-8 q2023-1-31 p2010-1-4',20:'p2024-1-3 p2012-1-2 q2018-1-6'
 };
 // Les numéros des anciens supports ne suivent pas tous le plan du manuel.
 // Sélection par sujet de l'épisode ou du diaporama, sans attribuer son titre au CNG.
 const media={
   'pod-01':'delirium conf fact synd','pod-02':'reserve age fried sarc','pod-03':'synd egs iatro',
   'pod-04':'synd egs','pod-05':'sortie aide adl iadl dep','pod-06':'egs synd rx',
   'pod-07':'adl iadl apa','pod-08':'choix justice','pod-09':'q2024-1-11 choix',
   'pod-10':'vue bonnet','pod-11':'op dxa bilanOs traitOs','pod-12':'hanche cox reeduc prothese',
   'pod-13':'douleur dn','pod-14':'tnc recit test iadl','pod-15':'humeur antiD',
   'pod-16':'delirium fact cam conf soinConf','pod-17':'chute trauma sol','pod-18':'marche post ortho',
   'pod-19':'lit pression tvp','pod-20':'escarre risque decharge','pod-21':'dep',
   'pod-22':'poids denut albumine','pod-23':'fuite retent soinUr','pod-24':'ic',
   'pod-25':'depres iatro rx','pod-26':'volonte choix','pod-27':'pall limite',
   'nb-ch01-biology':'albumine eau gly rein anemie','nb-ch02-architecture':'fried q2025-1-31 reserve',
   'nb-ch02-clinical':'synd delirium cor','nb-ch02-complexity':'egs synd rx',
   'nb-ch03-assessment':'egs adl iadl','nb-ch03-autonomie':'adl iadl apa aide sortie',
   'nb-ch04-bientraitance':'choix q2024-1-11','nb-ch04-ethique':'volonte choix justice limite',
   'nb-ch09-bpsd':'troubles soinTnc agitation','nb-ch09-neuro':'tnc recit test lewy alzh',
   'nb-ch14-hydration':'eau','nb-ch14-nutrition':'poids denut albumine apports nutri surv',
   'nb-ch16-antibiotiques':'q2025-1-8 q2019-2-3 q2015-1-6 p2025-3-5 p2018-2-5',
   'nb-ch16-prescribing':'rx depres iatro rein psy','nb-chx-bpco':'q2016-1-2 p2025-2-4',
   'nb-chx-dashboard':'eau rein q2015-1-6 q2025-1-8 p2018-2-5'
 };
 function support(id,n){
   return group(media[id]?'media:'+id:'ch:'+n);
 }
 const grouping=new Map();
 function collect(source,prefix){
   for(const [key,sets] of Object.entries(source))for(const tag of sets.split(' ')){
     if(!grouping.has(tag))grouping.set(tag,[]);
     grouping.get(tag).push(prefix+key);
   }
 }
 collect(protocols,'proto:has-off-');
 collect(related,'ch:');
 collect(media,'media:');
 const chapterTitles=['','Vieillissement et fragilité','Raisonnement gériatrique','Autonomie','Consentement et protection','Vision et audition','Ostéoporose','Arthrose et douleurs articulaires','Douleur','Troubles neurocognitifs','Dépression','Confusion aiguë','Chutes et marche','Alitement et escarres','Dénutrition','Troubles urinaires','Prescription','Soins palliatifs'];
 const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';');
 const fold=s=>' '+s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ';
 const icon='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4m0 1C10 0 14 9 20 4v10c-6 5-10-4-15 1"/></svg>';
 const root=()=>window.RevisionV2?'/':'';
 const bank=new Map(),index=new Map(),drugs=new Map();
 function add(key,row,level=3){
   if(!row)return;
   if(!index.has(key))index.set(key,new Map());
   const bucket=index.get(key);
   if(!bucket.has(row.id)||bucket.get(row.id).level>level)bucket.set(row.id,{...row,level});
 }
 // Le rang de navigation ne coïncide pas toujours avec le numéro local.
 function init(){
   if(bank.size||typeof ANNALES_TEXTE==='undefined')return;
   for(const [code,track] of Object.entries(ANNALES_TEXTE.collections)){
     for(const s of track.sessions){
       let rank=0;
       for(const [d,c] of s.cases.entries()){
         for(const [i,t] of c.items.entries()){
           rank++;
           const topic=dossiers[t.id.slice(0,t.id.lastIndexOf('-'))]?.split(' ')[i];
           if(!topics[topic])continue;
           const [ch,section,title]=topics[topic],kind=code==='EVCF'?'Fondamentales':'Pratiques';
           const label=(s.cases.length>1?'D'+(d+1)+' · ':'')+'Q'+(i+1);
           const row={id:t.id,year:s.year,session:s.id,rank,kind,label,topic,title,ch,section,q:t.q.replaceAll('**','')};
           bank.set(t.id,row);
           add('ch:'+ch,row);
           add('part:'+ch+'-'+section,row);
           for(const tag of [topic,t.id])for(const key of grouping.get(tag)||[])add(key,row);
           // La présence d'un outil dans une correction ne prouve pas qu'il était nommé au concours.
           const text=fold(row.q),context=fold([!i&&c.intro,t.before,t.document].filter(Boolean).join(' '));
           const explanation=fold([...t.a,t.synthese,t.note].filter(Boolean).join(' '));
           for(const [key,words] of Object.entries({
             ADL:'adl',IADL:'iadl',APA:'apa',AGGIR:'aggir',GIR:'gir',AVC:'avc|accident vasculaire cerebral',AVK:'avk|antivitamine k',AOD:'aod|anticoagulant oral direct',ECG:'ecg|electrocardiogramme',CAM:'cam',CNO:'cno',CRP:'crp',DFG:'dfg',DMLA:'dmla',DXA:'dxa|osteodensitometrie',ECBU:'ecbu',ECPA:'ecpa',INR:'inr',MMSE:'mmse',IMC:'imc|indice de masse corporelle',CGR:'cgr',CK:'ck|cpk',ISRS:'isrs',MCI:'mci',TNC:'tnc|trouble neurocognitif',SMR:'smr',IEC:'iec',AINS:'ains',EEG:'eeg',EHPAD:'ehpad',TSH:'tsh',TC:'traumatisme cranien',IRA:'insuffisance renale aigue',QT:'qt',IRM:'irm',FRAX:'frax',MNA:'mna',PTH:'pth|parathormone',
             'Albuminémie':'albumine|albuminemie','Calcémie':'calcemie|calcemie corrigee','Natrémie':'natremie|hyponatremie|hypernatremie','D-dimères':'d dimeres','SIADH':'siadh','Fried':'fried','Braden':'braden'
           })){
             const level=[text,context,explanation].findIndex(x=>words.split('|').some(w=>x.includes(' '+w+' ')));
             if(level>=0)add('term:'+key,row,level);
           }
           for(const [key] of window.EvcAnnals?.scales?.[t.id]||[]){
             const specific={fried:'fried',denutrition:'denutrition|denutri',marche4:'4 metres',levers5:'cinq levers',unipodal:'unipodal',tug:'timed up and go',pression:'hypotension orthostatique',ddimeres:'d dimeres',natremie:'natremie corrigee',calcemie:'calcemie corrigee',tonicite:'osmolarite efficace|tonicite',albumine:'albuminemie|albumine',eau:'deficit hydrique|deficit en eau',cha2ds2vasc:'cha2ds2 vasc|cha ds vasc',sarcopenie:'sarcopenie',wells_ep:'wells',geneva_ep:'geneve',mms:'mmse',poids:'perte de poids',iadl4:'iadl',mots5:'cinq mots|5 mots',horloge:'horloge',eva_en:'eva|echelle numerique'}[key]||key;
             const level=[text,context,explanation].findIndex(x=>specific.split('|').some(w=>x.includes(' '+w+' ')));
             add('score:'+key,row,level<0?3:level);
           }
         }
       }
     }
   }
   for(const [name,mentions] of Object.entries(meds)){
     mentions.forEach((ids,level)=>ids.split(' ').filter(Boolean).forEach(id=>{
       const row=bank.get(id);if(!row)return;
       add('med:'+name,row,level);
       if(level!==1){
         if(!drugs.has(id))drugs.set(id,[]);
         drugs.get(id).push({name,level});
       }
     }));
   }
   for(const rows of index.values()){
     const sorted=[...rows.values()].sort((a,b)=>a.level-b.level||b.year-a.year||a.rank-b.rank);
     rows.clear();for(const t of sorted)rows.set(t.id,t);
   }
 }
 function get(key){init();return [...(index.get(key)?.values()||[])]}
 function item(id){init();return bank.get(id)}
 const origins=['Question','Dossier','Corrigé','Même thème'];
 function badge(first){
   const lead=['EVC','Dossier EVC','Corrigé EVC','Thème EVC'][first.level];
   return `<span class="evcFlag">${icon}${lead} ${first.year}</span>`;
 }
 function stamp(key){
   const row=get(key)[0];return row?badge(row):'';
 }
 function group(key){
   const rows=get(key);
   if(!rows.length)return '';
   const first=rows[0],same=rows.every(r=>r.session===first.session&&r.level===first.level);
   const years=new Set(rows.map(r=>r.year)),mixed=years.size>1;
   const detail=same&&rows.length<=3?rows.map(r=>r.label).join(' · '):rows.length+' questions'+(mixed?' · '+years.size+' années':'');
   return `<details class="evcTrail" data-evc="${esc(key)}"><summary>${badge(first)}<span>${detail}</span></summary><div class="evcMatches"></div></details>`;
 }
 function fill(el){
   const box=el.querySelector('.evcMatches');
   if(!box||box.childElementCount)return;
   const rows=get(el.dataset.evc);
   box.innerHTML=rows.map(t=>`<a data-evc-id="${t.id}" href="${root()}?sujet=${t.session}&amp;question=${t.rank}" target="_blank" rel="noopener"><small>${t.kind} ${t.year} · ${t.label}<em>${origins[t.level]}</em></small><strong>${esc(t.title)}</strong><span>${esc(t.q)}</span></a>`).join('');
   if(rows.length>8){
     const search=document.createElement('input'),status=document.createElement('span');
     search.type='search';search.placeholder='Filtrer par année ou mot-clé';search.autocomplete='off';
     search.setAttribute('aria-label','Filtrer ces annales par année ou mot-clé');search.className='evcFind';
     status.setAttribute('role','status');status.className='evcFound';
     const links=[...box.children],texts=links.map(a=>fold([...a.children].map(c=>c.textContent).join(' ')));
     search.addEventListener('input',()=>{
       const words=fold(search.value).trim().split(' ');let count=0;
       links.forEach((a,i)=>{a.hidden=!words.every(w=>texts[i].includes(w));if(!a.hidden)count++});
       box.scrollTop=0;status.textContent=!search.value?'':!count?'Aucune question trouvée':count+(count>1?' questions':' question');
     });
     box.before(search,status);
   }
 }
 document.addEventListener('toggle',e=>{if(e.target.open&&e.target.matches?.('details.evcTrail'))fill(e.target)},true);
 function connections(t,lesson){
   const row=item(t.id);
   if(!row)return '';
   const names=(drugs.get(t.id)||[]).sort((a,b)=>a.level-b.level);
   const links=names.slice(0,3).map(({name})=>`<a class="wrRef evcTool" href="?mode=meds&amp;med=${encodeURIComponent(name)}">${esc(name==='Amitriptyline'?'Laroxyl · amitriptyline':name)}</a>`).join('');
   return links+`<a class="wrRef evcCourse" target="_blank" rel="noopener" href="?chapitre=ch${row.ch}&amp;partie=${row.section}">Cours · ${esc(chapterTitles[row.ch])}</a>`+(lesson?'':`<a class="wrRef evcSheet" href="?fiche=${row.ch}" target="_blank" rel="noopener">Fiche ${row.ch}</a>`);
 }
 const definitions={
   'Albuminémie':'Concentration d’albumine dans le sang. La valeur intervient dans l’appréciation de la gravité d’une dénutrition déjà diagnostiquée.',
   'Calcémie':'Concentration sanguine de calcium. Distinguer calcium total, calcium total ajusté à l’albumine et calcium ionisé mesuré.',
   'Natrémie':'Concentration plasmatique de sodium. Vérifier la glycémie et la tonicité avant de conclure.',
   'D-dimères':'Produits de dégradation de la fibrine. Interpréter le dosage avec la probabilité clinique et les unités du laboratoire.',
   'SIADH':'Syndrome de sécrétion inappropriée d’hormone antidiurétique. La rétention d’eau dilue le sodium.',
   'Fried':'Phénotype de fragilité physique associant cinq critères. Un ou deux critères indiquent une préfragilité, trois ou plus une fragilité.',
   'Braden':'Échelle d’estimation du risque d’escarre. Plus le score est bas, plus le risque est élevé.'
 };
 const labels={albumine:'Albumine et CRP',calcemie:'Calcémie corrigée',natremie:'Natrémie corrigée',tonicite:'Osmolarité efficace',
   ddimeres:'D-dimères et âge',trou_anionique:'Trou anionique corrigé',denutrition:'Dénutrition · HAS',fried:'Fried',braden:'Braden',acb:'Charge anticholinergique',eau:'Déficit en eau',cockcroft:'Cockcroft-Gault'};
 const shortcuts={
   'ch:2':'natremie tonicite ddimeres','ch:6':'calcemie','ch:14':'albumine calcemie','ch:16':'natremie cockcroft','ch:19':'natremie tonicite',
   'part:6-5':'calcemie','part:14-4':'albumine','part:16-8':'acb','part:16-4':'cockcroft trou_anionique','part:2-4':'natremie tonicite ddimeres','part:1-3':'fried',
   'term:Albuminémie':'albumine calcemie','term:Calcémie':'calcemie','term:Natrémie':'natremie tonicite','term:SIADH':'tonicite',
   'term:D-dimères':'ddimeres','term:Braden':'braden','term:Fried':'fried','term:CRP':'albumine',
   'score:albumine':'calcemie trou_anionique','score:calcemie':'albumine trou_anionique','score:trou_anionique':'calcemie',
   'score:denutrition':'albumine','score:eau':'natremie tonicite','score:natremie':'tonicite eau','score:tonicite':'natremie','score:wells_ep':'ddimeres','score:geneva_ep':'ddimeres'
 };
 function tools(key){
   const targets=shortcuts[key];
   if(!targets)return '';
   return '<div class="evcShortcuts">'+targets.split(' ').map(id=>`<a href="?mode=scores&amp;score=${id}" target="_blank" rel="noopener">${labels[id]}<span aria-hidden="true" class="evcOut"></span></a>`).join('')+'</div>';
 }
 // Dans la pharmacopée, réserver le drapeau aux molécules citées dans la question.
 // Une ligne d'ordonnance du dossier ou du corrigé ne suffit pas.
 function medFlag(dci){
   return get('med:'+dci).some(t=>t.level===0)
     ?'<span class="evcMedIcon" role="img" aria-label="Cité dans une question EVC" title="Cité dans une question EVC">'+icon+'</span>':'';
 }
 function medLinks(dci){
   const sessions=new Map();
   for(const t of get('med:'+dci)){
     if(t.level!==0)continue;
     if(!sessions.has(t.session))sessions.set(t.session,[]);
     sessions.get(t.session).push(t);
   }
   return [...sessions.values()].map(rows=>{
     const title=rows[0].kind+' '+rows[0].year;
     return `<div class="evcMedLinks"><span>${title}</span>${rows.map(t=>
       `<a data-evc-id="${t.id}" href="${root()}?sujet=${t.session}&amp;question=${t.rank}" aria-label="${title} · ${t.label}">${t.label}</a>`).join('')}</div>`;
   }).join('');
 }
 document.addEventListener('click',e=>{
   const a=e.target.closest?.('.evcMedLinks a[data-evc-id]');
   if(!a||e.defaultPrevented||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||window.RevisionV2)return;
   const t=item(a.dataset.evcId);
   if(t&&window.EvcAnnals){e.preventDefault();window.EvcAnnals.open(t.session,t.rank)}
 });
 function keywords(key){
   const records=get(key);
   const synonyms={'score:albumine':'hypoalbuminémie gravité CRP','score:calcemie':'calcium total hypoalbuminémie albumine','score:natremie':'sodium Katz Hillier glycémie','score:trou_anionique':'trou anionique albumine','score:tonicite':'glucose osmolarité efficace','med:Amitriptyline':'larocxyl laroxil'};
   if(key.startsWith('med:'))return synonyms[key]||'';
   return [synonyms[key],records.length?'evc annales':'',...new Set(records.map(r=>r.year))].join(' ');
 }
 return {get,item,stamp,group,support,medFlag,medLinks,connections,keywords,definitions,tools};
})();
