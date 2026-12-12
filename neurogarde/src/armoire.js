import {book} from './data.js';
export const labels=['Neuroleptiques','Antidépresseurs','Anxiété','Sommeil','Humeur','Autres traitements neurologiques'];
export const fmt=n=>Number(n.toFixed(5)).toString().replace('.',',');
const bd=cis=>'https://base-donnees-publique.medicaments.gouv.fr/medicament/'+cis+'/extrait';
const primary={
 ris:['Freine le signal de dopamine. Peut diminuer certaines agressions persistantes.','Raideur, chute, AVC','ml',1,.25,.25],
 hal:['Freine la dopamine. Peut réduire des symptômes psychotiques et gêner les mouvements.','Parkinson, rythme cardiaque','gt',.1,.5,1,'Compte-gouttes à 2 mg/mL'],
 clo:['Modifie plusieurs signaux dont la dopamine. Peut réduire les hallucinations.','Fièvre ou angine, bilan urgent','cp',25,12.5,.5],
 esc:['Laisse davantage de sérotonine disponible. Le bénéfice sur l’humeur prend du temps.','Sodium bas, rythme cardiaque','cp',5,5],
 ser:['Ralentit la récupération de la sérotonine entre deux cellules.','Sodium bas, saignement','gel',50,50],
 mir:['Augmente certains signaux de l’humeur et favorise aussi le sommeil.','Somnolence, prise de poids','cp',15,15],
 oxa:['Renforce le frein naturel du cerveau. Apaise mais peut ralentir la marche.','Chute, dépendance','cp',10,10],
 lor:['Renforce le frein naturel du cerveau et diminue l’anxiété.','Chute, sevrage si arrêt brutal','cp',1,.5,.5],
 zol:['Renforce le frein du cerveau pour faciliter l’endormissement.','Chute, aucune deuxième prise la nuit','cp',10,5,.5],
 zop:['Facilite le sommeil mais peut encore ralentir les réflexes au réveil.','Somnolence, goût amer','cp',3.75,3.75],
 lit:['Stabilise l’humeur. Le rein élimine le lithium, qui peut s’accumuler en cas de déshydratation.','Tremblement, marche instable','cp',250,250],
 lam:['Réduit certaines décharges nerveuses. Aide à prévenir les rechutes dépressives du trouble bipolaire.','Éruption, surtout avec fièvre','cp',25,25]
};
export const units={cp:'comprimé',gel:'gélule',gt:'goutte',ser:'goutte',ml:'mL',pip:'mg',patch:'patch'};
export function unit(m,n){return units[m.type]+(n>=2&&!['pip','ml'].includes(m.type)?'s':'')}
export const med={};
for(const m of Object.values(book)){
 let [effect,risk,type,strength,goal,step=1,form=m.form]=primary[m.id];
 med[m.id]={...m,effect,risk,type,strength,goal,step,form}
}
const bzd='Renforce le frein naturel du cerveau. L’anxiété peut baisser en même temps que la vigilance.';
const bzdGuard='Réduire la dose chez la personne âgée selon le RCP. Durée courte, réévaluation et arrêt progressif si prise prolongée. Danger avec les opioïdes.';
const anti='Diminue le signal de la dopamine. Les symptômes psychotiques peuvent diminuer, les mouvements aussi.';
const ad='Laisse davantage de sérotonine disponible. L’effet sur l’humeur est retardé.';
const related='Soulage certaines douleurs nerveuses en réduisant la transmission des signaux.';
const sz='Schizophrénie. Choix et adaptation spécialisés.';
const anx='Anxiété sévère ou invalidante.';
const dep='Épisode dépressif majeur.';
const alt='Maladie d’Alzheimer. Réévaluer avec le spécialiste le bénéfice réel et la tolérance.';
const rows=[
// ID, DCI, spécialité, famille, CIS, type, mg par unité, exemple de calcul, fraction, indication, effet, alerte, repère.
['alp','Alprazolam','Xanax',2,69847791,'cp',.25,.25,.5,anx,bzd,'Chute, dépendance','Le comprimé de 0,25 mg facilite la réduction de dose. '+bzdGuard],
['bro','Bromazépam','Lexomil',2,66796142,'cp',6,1.5,.25,anx,bzd,'Somnolence, confusion','Comprimé quadrisécable. Un quart contient 1,5 mg. '+bzdGuard],
['dia','Diazépam','Diazépam Teva',2,66106869,'cp',2,2,1,anx,bzd+' Effet prolongé.','Accumulation, chute','Nom repère de la molécule aussi rencontré sur des ordonnances anciennes • Valium. Exercice sur la forme Teva. '+bzdGuard],
['pra','Prazépam','Lysanxia',2,62949690,'cp',10,10,1,anx,bzd,'Accumulation, chute',bzdGuard],
['clor','Clorazépate dipotassique','Tranxène',2,67956742,'gel',10,10,1,anx,bzd,'Accumulation, confusion',bzdGuard],
['cloB','Clobazam','Urbanyl',2,62905911,'cp',10,5,.5,anx+' Également utilisé dans certaines épilepsies.',bzd,'Sédation, dépendance',bzdGuard],
['eth','Loflazépate d’éthyle','Victan',2,68104411,'cp',2,1,.5,anx,bzd,'Accumulation, chute',bzdGuard],
['hyd','Hydroxyzine','Atarax',2,61519586,'cp',25,12.5,.5,'Manifestations mineures de l’anxiété chez l’adulte.','Bloque un signal d’éveil, l’histamine. Peut aussi gêner la vidange de la vessie.','À éviter chez le sujet âgé, QT long','Non recommandé chez la personne âgée. Si utilisation indispensable, 50 mg/j au maximum chez elle. Vérifier les contre-indications cardiaques.'],
['bus','Buspirone','Buspirone Viatris',2,61964472,'cp',10,5,.5,'Certaines formes d’anxiété.','Module la sérotonine. L’effet anxiolytique se construit progressivement.','Vertiges, interactions','Ne remplace pas brutalement une benzodiazépine. Dose progressive et fractionnée.'],
['dox','Doxylamine','Donormyl',3,62382724,'cp',15,7.5,.5,'Insomnie occasionnelle de l’adulte.','Bloque l’histamine et favorise la somnolence. Peut bloquer la vidange vésicale.','Confusion, rétention, chute','À éviter en gériatrie. Durée prévue par le RCP de 2 à 5 jours. Penser à l’automédication.'],
['mel','Mélatonine','Circadin',3,68578854,'cp',2,2,1,'Insomnie primaire avec sommeil de mauvaise qualité à partir de 55 ans.','Aide à régler le rythme veille-sommeil.','Somnolence le lendemain','Forme à libération prolongée. 2 mg après le repas, 1 à 2 h avant le coucher. Avaler entier. Jusqu’à 13 semaines.'],
['ali','Alimémazine','Théralène',3,67410412,'pip',1,5,5,'Certaines insomnies de courte durée.','Bloque un signal d’éveil et peut ralentir le transit et la vessie.','Confusion, chute, globe','À éviter chez la personne âgée. La pipette de la solution à 4 % porte des graduations en mg de 5 en 5. Ne pas compter de gouttes.','Solution à 4 % · pipette en mg'],
['lop','Loprazolam','Havlane',3,69071035,'cp',1,.5,.5,'Insomnie sévère transitoire ou occasionnelle.','Renforce le frein du cerveau pour faciliter le sommeil.','Chute au réveil, dépendance','Diminution de moitié à envisager chez le sujet âgé. Durée la plus courte possible. Ne pas associer à un autre sédatif.'],
['par','Paroxétine','Deroxat',1,60160707,'cp',20,10,.5,dep,ad,'Sevrage, interactions, confusion','Adulte, 20 mg/j dans la dépression. Prudence en gériatrie et arrêt progressif.'],
['flu','Fluoxétine','Prozac',1,61885224,'gel',20,20,1,dep,ad+' Persiste longtemps dans l’organisme.','Interactions prolongées, sodium bas','Repère initial de 20 mg/j dans la dépression. Rechercher un traitement récemment arrêté avant tout relais.'],
['cit','Citalopram','Seropram',1,69388669,'cp',20,10,.5,dep,ad,'QT long, sodium bas','Après 65 ans, 10 à 20 mg/j, maximum 20 mg/j. Vérifier le rythme cardiaque et les autres traitements. À distinguer de Seroplex.'],
['ven','Venlafaxine','Effexor LP',1,66430942,'gel',37.5,75,1,dep,'Augmente les signaux sérotonine et noradrénaline.','Tension élevée, sevrage','Adulte, 75 mg/j en une prise dans la dépression. Adapter à la fonction rénale et au terrain. Forme à libération prolongée.'],
['dul','Duloxétine','Cymbalta',1,66852477,'gel',30,30,1,'Dépression, anxiété généralisée ou douleur neuropathique diabétique selon le contexte.','Augmente la disponibilité de sérotonine et de noradrénaline.','Rein, foie, tension','La gélule de 30 mg est une présentation. La dose dépend de l’indication. Contre-indiquée en insuffisance rénale sévère.'],
['vor','Vortioxétine','Brintellix',1,62792157,'cp',5,5,1,dep,'Module plusieurs signaux de la sérotonine.','Nausées, sodium bas','À partir de 65 ans, commencer à 5 mg/j. Prudence au-delà de 10 mg/j.'],
['ami','Amitriptyline','Laroxyl',1,68969066,'gt',1,10,1,'Dépression ou certaines douleurs neuropathiques.','Augmente deux signaux nerveux et peut ralentir le transit et la vessie.','Globe, constipation, confusion','Forte charge anticholinergique. À éviter si possible en gériatrie. Uniquement pour cette solution, 1 goutte contient 1 mg.','Solution à 40 mg/mL · compte-gouttes'],
['clom','Clomipramine','Anafranil',1,69273510,'cp',10,10,1,dep,'Augmente plusieurs signaux dont la sérotonine. Peut empêcher la vessie de se vider.','Rétention, constipation, hypotension','Souvent défavorable chez une personne fragile. Prudence en cas de risque de chute ou de trouble du rythme.'],
['mia','Miansérine','Miansérine Teva',1,67788604,'cp',10,10,1,dep,'Renforce certains signaux de l’humeur et favorise la somnolence.','Chute, fièvre ou angine','Le RCP propose une réduction de dose chez le sujet âgé. Une insomnie isolée ne justifie pas cet antidépresseur.'],
['ago','Agomélatine','Valdoxan',1,67218369,'cp',25,25,1,dep,'Agit notamment sur les signaux de l’horloge biologique.','Atteinte du foie','Bilan hépatique avant et pendant le traitement. Ne pas utiliser à partir de 75 ans.'],
['tia','Tianeptine','Stablon',1,65411280,'cp',12.5,12.5,1,dep,'Antidépresseur qui agit sur plusieurs voies cérébrales.','Abus, dépendance','Prescription encadrée. Dose à adapter notamment chez le sujet fragile de faible poids. Ne pas arrêter brutalement.'],
['que','Quétiapine','Xeroquel LP',0,61489673,'cp',50,50,1,'Schizophrénie et certains troubles de l’humeur.','Module la dopamine et la sérotonine. Peut aussi endormir.','Hypotension au lever, chute','Montée progressive selon l’indication. Forme prolongée à avaler entière, sans écraser ni couper.'],
['ola','Olanzapine','Zyprexa',0,60456154,'cp',5,5,1,'Schizophrénie, certains épisodes maniaques.','Freine notamment la dopamine et module la sérotonine.','Poids, glycémie, somnolence','Surveiller poids, glycémie et lipides. Usage déconseillé dans les troubles du comportement liés à une démence.'],
['ari','Aripiprazole','Abilify',0,65198099,'cp',10,10,1,sz,'Module la dopamine et peut donner une envie irrépressible de bouger.','Impatience motrice','Devant une agitation après introduction, rechercher cette impatience appelée akathisie avant toute augmentation.'],
['tip','Tiapride','Tiapridal',0,67890598,'cp',100,100,1,'Certains états d’agitation ou d’agressivité pour une durée courte.',anti,'Rein, rythme cardiaque, raideur','Vérifier la fonction rénale et les associations. La quantité dans le comprimé entier ne fixe pas une dose de départ.'],
['ams','Amisulpride','Solian',0,60019927,'cp',100,50,.5,sz,anti,'Rein, QT long, raideur','Élimination rénale. Adapter selon la clairance et surveiller les mouvements.'],
['lox','Loxapine','Loxapac',0,64162292,'cp',25,25,1,'Troubles psychotiques de l’adulte.',anti,'Somnolence, hypotension','Le RCP prévoit de réduire de moitié les doses chez la personne âgée. Vérifier la forme avant le calcul.'],
['cya','Cyamémazine','Tercian',0,66615713,'ser',1,10,5,'Certains troubles psychotiques.',anti+' Peut être très sédatif.','Globe, constipation, chute','La seringue de cette solution est graduée en gouttes de 5 en 5. Cinq gouttes correspondent à 5 mg.','40 mg/mL · seringue graduée en gouttes'],
['lev','Lévomépromazine','Nozinan',0,67477165,'gt',1,5,1,'Certains troubles psychotiques.',anti+' Favorise la sédation.','Hypotension, confusion','Seul le flacon de 30 mL avec compte-gouttes est utilisé ici. Une goutte apporte 1 mg.','40 mg/mL · flacon compte-gouttes de 30 mL'],
['chl','Chlorpromazine','Largactil',0,65676987,'cp',25,25,1,'Certains troubles psychotiques.',anti,'Somnolence, hypotension, rétention','Le comprimé de 25 mg est entier dans cet exercice. La barre de confort ne garantit pas deux doses égales.'],
['val','Divalproate de sodium','Dépakote',4,60797287,'cp',500,500,1,'Épisode maniaque du trouble bipolaire lorsque le lithium est contre-indiqué ou mal toléré.','Stabilise l’activité cérébrale par plusieurs voies.','Foie, plaquettes, confusion','Initiation spécialisée et précautions de prescription liées aux risques reproductifs. Ne pas intervertir les présentations de valproate.'],
['vpm','Valpromide','Dépamide',4,63737879,'cp',300,300,1,'Certains épisodes maniaques lorsque le lithium est contre-indiqué ou mal toléré.','Se transforme en valproate dans le corps.','Foie, interactions, somnolence','Suivi spécialisé et précautions liées aux risques reproductifs. Ne pas remplacer un autre dérivé mg pour mg.'],
['car','Carbamazépine','Tégrétol LP',4,63045724,'cp',200,200,1,'Certaines épilepsies et certains troubles bipolaires.','Atténue les décharges électriques répétitives.','Sodium bas, peau, interactions','Réévaluer les associations, notamment avec les anticoagulants. Forme prolongée.'],
['prg','Prégabaline','Lyrica',2,67928173,'gel',25,25,1,'Anxiété généralisée de l’adulte, douleurs neuropathiques et certaines épilepsies.',related,'Rein, chute, sédation','Adapter à la fonction rénale. Danger respiratoire, surtout si un opioïde est associé.'],
['gab','Gabapentine','Neurontin',5,62678755,'gel',100,100,1,'Certaines douleurs neuropathiques et épilepsies.',related,'Rein, somnolence, chute','Adapter à la fonction rénale. Prudence avec les opioïdes et devant une baisse de vigilance.'],
['cln','Clonazépam','Rivotril',5,61496251,'gt',.1,.5,1,'Épilepsie. Prescription encadrée.','Renforce le frein naturel du cerveau et diminue les crises.','Sédation, dépendance','Une goutte contient 0,1 mg avec ce compte-gouttes. Ce produit ne sert pas au traitement courant de l’insomnie.','2,5 mg/mL · compte-gouttes'],
['don','Donépézil','Aricept',5,69972923,'cp',5,5,1,alt,'Prolonge un signal lié à la mémoire.','Pouls lent, malaise','RCP, départ à 5 mg/j pendant au moins un mois. Surveiller pouls, poids et tolérance digestive.'],
['riv','Rivastigmine','Exelon',5,67885398,'patch',4.6,4.6,1,alt,'Prolonge des signaux liés à la mémoire.','Double patch, pouls lent','Début à 4,6 mg/24 h pour cette forme. Toujours retirer le patch précédent avant de poser le suivant.','Dispositif transdermique 4,6 mg/24 h'],
['mem','Mémantine','Ebixa',5,64898084,'cp',10,10,1,'Maladie d’Alzheimer modérée à sévère.','Module un signal du glutamate.','Vertiges, rein','Adaptation progressive selon la fonction rénale. Le dosage du comprimé ne donne pas la dose initiale.'],
['gal','Galantamine','Reminyl',5,61601453,'ml',4,4,.5,alt,'Prolonge un signal lié à la mémoire.','Pouls lent, perte de poids','Solution à 4 mg/mL. Départ RCP à 4 mg deux fois par jour pendant 4 semaines. Vérifier la graduation du dispositif fourni.','Solution buvable 4 mg/mL']
];
for(const [id,dci,brand,f,cis,type,strength,goal,step,ind,effect,risk,detail,custom] of rows){
 const form=custom||({cp:'Comprimé',gel:'Gélule'}[type]+' de '+fmt(strength)+' mg');
 med[id]={id,dci,brand,f,family:labels[f],url:bd(cis),type,strength,goal,step,ind,effect,risk,detail,form,color:['#765ac9','#087f79','#ae5d21','#366acc','#b14b66','#335c7f'][f]}
}
export const cabinet=Object.values(med);
export const shortForm=m=>m.type==='pip'?'Pipette graduée en mg, de 5 en 5.':m.type==='patch'?'Un patch libère 4,6 mg en 24 h.':m.type==='ser'?'5 gouttes = 5 mg. Seringue graduée de 5 en 5.':`1 ${unit(m,1)} = ${fmt(m.strength)} mg${m.step<1&&m.type==='cp'?' · '+(m.step===.25?'quadrisécable':'sécable'):''}`;
export const quantity=m=>Math.round(m.goal/m.strength*1000)/1000;
