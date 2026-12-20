/* Soins successifs de trois personnes fictives. Chaque visite est une observation
   du scénario, jamais une prévision de cicatrisation en fonction du délai.
   L'état de l'appui pendant l'examen peut différer de l'installation au repos. */
import './pansements.js';
import {emma,gisele} from './skin-plan.js';
const {products}=globalThis.Pansements;
export const materialNames=products;
const visits={
 arrival:['Talon gauche','Au réveil','heelRed','Au lit','Douleur au contact','Le talon gauche porte sur le matelas. Emma est d’accord pour l’examen. Sa jambe gauche peut être soulevée avec aide.','rest'],
 red:['Talon gauche','Premier examen','heelRed','2 × 1,5 cm','Peau intacte','Une collègue soutient la jambe gauche pour l’examen. Le talon ne repose plus sur le drap.','held'],
 lifted:['Talon gauche','Installation','heelRed','2 × 1,5 cm','Peau intacte','Le coussin a pris le relais de la main. Le talon est libre, mais le bord du support arrive près du genou.'],
 bubble:['Talon gauche','Le lendemain','heelBlister','1,6 × 1 cm','Liquide clair','Le lendemain, le support est en place. Le talon ne touche pas le drap. La lésion a changé d’aspect.'],
 protected:['Talon gauche','Soin local','heelBlister','1,6 × 1 cm','Cloque intacte','L’appui est réparti sous le mollet, à distance du tendon et du creux du genou.'],
 resolving:['Talon gauche','Contrôle ultérieur','heelBetter','0,9 × 0,7 cm','Cloque affaissée','L’espace sous le talon est conservé. La peau est vérifiée à chaque soin.'],
 ulcer:['Sacrum','Premier soin','partial','3 × 2 cm','Fond rose humide','La personne est soutenue sur le côté le temps de l’examen. Une installation durable reste à organiser.','held'],
 clean:['Sacrum','Après installation','partial','3 × 2 cm','Exsudat modéré','Le coussin de positionnement stabilise la position sans pression directe sur la plaie.'],
 damp:['Sacrum','Soin suivant','moisture','2,8 × 2 cm','Peau périphérique irritée','Le sacrum est libre. Les selles ont souillé la peau malgré le changement de position.'],
 infection:['Sacrum','Nouvelle alerte','spreading','3 × 2,1 cm','Rougeur en extension','L’installation reste adaptée. La fièvre est nouvelle.'],
 pink:['Sacrum','Après traitement','healing','1,8 × 1,2 cm','Peu d’exsudat','La peau est nettoyée et séchée sans friction. Le sacrum reste déchargé.'],
 wet:['Trochanter','Premier soin','cavity','4 × 3 × 1,2 cm','Exsudat abondant','Gisèle ne repose pas sur la hanche lésée. La perfusion est satisfaisante et la douleur contrôlée.'],
 leak:['Trochanter','Contrôle','leaking','4 × 3 × 1,2 cm','Fuite au bord','La hanche est toujours libre, sans friction lors des transferts.'],
 dry:['Trochanter','Soin ultérieur','slough','3,6 × 2,5 × 0,8 cm','Fibrine sèche','Le support et la position restent adaptés. La perfusion a été contrôlée.'],
 bud:['Trochanter','Après détersion','granular','2,8 × 2 × 0,5 cm','Exsudat modéré','La hanche est toujours déchargée. Le fond se comble progressivement.'],
 closing:['Trochanter','Plus tard','closing','1,2 × 0,7 cm','Exsudat minime','Le nouvel épiderme reste protégé de la pression et du frottement.'],
 bone:['Ischion','Autre site','deepBone','5 × 4 × 2,5 cm','Os visible','Cette deuxième plaie préexistait à l’admission. L’appui assis sur l’ischion est suspendu.'],
 deep:['Ischion','Soin spécialisé','deepClean','4,8 × 3,8 × 2,3 cm','Exsudat abondant','Le positionnement reste adapté aux deux sites. La profondeur et les limites sont évaluées.'],
 filled:['Ischion','Contrôle ultérieur','deepFill','4 × 3 × 1,4 cm','Exsudat modéré','La position et les supports sont revus avec Gisèle. Aucun appui direct sur l’ischion.'],
 black:['Talon droit','Autre site','eschar','2 × 2 cm','Plaque noire sèche','L’équipe a aussitôt supprimé la pression sous le talon. Le pied est froid et les pouls absents.']
};
export function visitInfo(key){
 const [site,when,subject,size,flow,position,load='free']=visits[key];
 return {key,site,when,subject,size,flow,position,load};
}
const decide=(key,ask,context,options,answer,event,why,extra={})=>{
 const w={...visitInfo(key),context,answer,...extra};
 return {kind:'act',ask,opts:options,event,why,hint:'Appuie-toi sur les éléments observés lors du soin.',treatment:w}
};
const dress=(key,ask,context,options,answer,event,why,extra={})=>{
 const ids=Object.keys(options);
 return decide(key,ask,context,ids.map(id=>products[id][0]),answer,event,why,
  {equipment:ids,errors:Object.values(options),...extra})
};
const grade=(key,context,stage,why,extra={})=>{
 const label=n=>n===5?'Non classable':'Stade '+n;
 const nums=[stage,...[1,2,3,4,5].filter(n=>n!==stage)];
 return decide(key,'Comment classes-tu cette lésion ?',context,nums.map(label),
  (stage===5?'Escarre non classable.':'Escarre de stade '+stage+'.')+' '+why,
  label(stage)+' consigné dans le dossier.', 'La profondeur dépend des tissus atteints. La taille et la quantité de liquide servent au suivi.',{grade:stage,...extra});
};
const dryFibre='Ces fibres risquent d’adhérer faute de liquide à absorber.';
const wetGel='L’apport d’eau est inadapté à ce fond déjà très humide. Les bords risquent de macérer.';
const film='Le liquide ne peut pas être absorbé par ce film seul. Une fuite est probable.';
const protect='La crème protège la peau voisine. Elle ne sert pas à remplir la perte de substance.';
const cap='Cette protection fine ne peut pas gérer seule ce volume de liquide.';
const pad='Ce coussin est un pansement secondaire. Il ne répond pas à la demande de soin au contact de la plaie.';
const budReason='Choisis une fixation adaptée aux berges fragiles et règle la fréquence des soins sur la saturation, les fuites et la tolérance.';
const repeatStage='Une plaie qui se comble garde son stade initial dans le suivi. Précise ses nouvelles dimensions, son fond et son exsudat.';
const secondary=(key,layer,extra={})=>dress(key,'Que poses-tu par-dessus ?',
 'Le premier pansement est en place. Beaucoup de liquide reste à recueillir. La peau autour est protégée.',
 {absorb:'',gel:wetGel,film,interface:'Le maillage laisse passer le liquide mais l’absorbe très peu.',barrier:protect,colloid:cap},
 'Ajouter un pansement secondaire absorbant compatible avec la mèche et adapté à l’exsudat abondant. Fixer sans tension sur les berges et sans pression sur la plaie. Contrôler l’étanchéité et la saturation.',
 'Le pansement est protégé. Le soin et les éléments à retirer sont tracés.',
 'Réévaluer en cas de fuite, de douleur ou de saturation. Vérifier la compatibilité des deux couches et la notice du produit.',
 {base:layer,...extra});
function dressing(c){
 return {...c,title:'Pansements · plaies profondes',
  brief:'Gisèle est immobilisée. L’équipe a déchargé les zones à risque et traité la douleur. Commence par le trochanter. Un autre soin concernera une plaie distincte de l’ischion.',
  trap:'La profondeur décrit le stade. Le choix du pansement dépend aussi du fond, du liquide, des berges, de la perfusion et de l’infection.',
  memo:['Trochanter, stade 3. Décharger et absorber l’exsudat avec un alginate de calcium en cas de petits saignements, puis couvrir.','Ischion, stade 4. Décharger, rechercher une infection profonde et protéger l’os avec l’équipe spécialisée. Adapter le comblement et la couverture.','Talon froid à nécrose sèche stable. Avis vasculaire urgent, décharge et protection sèche sans détersion immédiate.'],
  question:'Pour le trochanter puis pour l’ischion, précisez le stade initial et la mesure locale adaptée. Indiquez ensuite la priorité pour le talon.',
  steps:[
   c.steps[0],
   grade('wet','Toute l’épaisseur de la peau est perdue. On voit la graisse, sans fascia, muscle, tendon ni os visible ou palpable.',3,
    'Perte cutanée de pleine épaisseur au trochanter avec graisse sous-cutanée visible, sans exposition ni palpation du fascia, du muscle, du tendon ou de l’os.'),
   dress('wet','Quel pansement pour absorber et aider à arrêter le petit saignement ?',
    'La cavité a été examinée et nettoyée. Elle suinte beaucoup, avec un petit saignement. Pas de trajet inconnu ni d’infection. Les berges sont protégées.',
    {alginate:'',gel:wetGel,film,cmc:'Ces fibres gélifiantes absorbent bien. Le modèle disponible n’a pas la propriété hémostatique recherchée.',foam:'Cette mousse recueille le liquide mais n’a pas d’action hémostatique propre.',interface:'L’interface seule laisse passer le liquide sans agir sur les petits saignements.',colloid:cap,absorb:pad,barrier:protect},
    'Mèche d’alginate de calcium indiquée pour cette cavité très exsudative avec saignement mineur. Elle absorbe l’exsudat et contribue à l’hémostase locale. Un saignement abondant ou persistant impose une évaluation urgente.',
    'Le petit saignement cesse. Une extrémité de la mèche reste visible.',
    'Un saignement abondant ou persistant exige une évaluation urgente. Un pansement hémostatique ne suffit pas.'),
   decide('wet','Quel contrôle avant de recouvrir la cavité ?', 'La mèche est en place. Gisèle est confortable. L’équipe de nuit prendra le relais pour le prochain soin.',
    ['Contrôler l’absence de tassement et tracer le nombre de mèches à retirer','Enfouir le bout de la mèche pour qu’il ne dépasse pas','Ajouter des fragments au fond pour bloquer la mèche'],
    'Vérifier le comblement souple de la cavité sans tassement ni surpression. Laisser une extrémité de mèche accessible au retrait. Tracer le type et le nombre d’éléments posés pour pouvoir vérifier leur retrait complet.',
    'Le dossier de soin indique une mèche à retirer au prochain soin.',
    'Un bourrage serré crée une pression locale. Respecter la notice et ne pas sonder un trajet à l’aveugle.',
    {base:'alginate',errors:['','L’extrémité enfouie complique le retrait complet.','Les fragments peuvent comprimer les tissus et rester dans la cavité.']}),
   secondary('wet','alginate'),
   decide('leak','Le liquide traverse le bord. Que fais-tu ?','Gisèle sent que le linge est humide. La couverture est tachée avant la visite prévue.',
    ['Reprendre le soin et réévaluer la cause de la fuite','Sceller la fuite avec un film en attendant','Ajouter un drap absorbant sous la hanche'],
    'Renouveler le pansement qui fuit. Vérifier le retrait complet de la mèche, examiner le fond, les berges et la peau périphérique, rechercher une complication. Protéger les berges de la macération et adapter la capacité d’absorption et l’intervalle entre les soins.',
    'Au retrait, les berges sont blanchâtres. Il n’y a ni chaleur anormale, ni rougeur en extension, ni fièvre.',
    'La saturation et les fuites exposent à la macération. Les dimensions, la douleur et le liquide sont comparés à chaque visite.',
    {base:'soaked',apply:'remove',before:'wet'}),
   dress('dry','Que mets-tu sur la fibrine sèche ?', 'Après plusieurs soins, le suintement a presque cessé. Une zone de fibrine adhère au fond. La détersion autolytique est indiquée. Perfusion correcte, sans infection.',
    {gel:'',alginate:dryFibre,cmc:dryFibre,foam:'La mousse disponible absorbe le liquide au lieu d’en apporter.',absorb:pad,barrier:protect},
    'Hydrogel localisé sur la fibrine sèche de cette plaie trochantérienne peu exsudative, après contrôle de la perfusion et validation de la détersion. Favoriser l’autolyse, protéger les berges et recouvrir d’un pansement secondaire adapté.',
    'Le gel humidifie la fibrine. Elle est encore présente à la fin de ce soin.',
    'La détersion prend du temps. Vérifie la perfusion et la tolérance avant de poursuivre.',{before:'leak',remove:'absorb'}),
   dress('bud','Quel pansement absorbe et ménage le bourgeon ?', 'Après détersion, le fond rouge se comble. Il suinte modérément. Les berges sont fragiles. Ici, une seule couche absorbante à contact doux est demandée.',
    {foam:'',gel:wetGel,film,interface:'Le maillage protège mais il faut lui associer une couverture absorbante.',absorb:pad,barrier:protect,colloid:'La forme mince adhésive disponible risque de traumatiser les berges fragiles.',cmc:'La mèche de ce chariot nécessite une couverture secondaire.',alginate:'Ce modèle nécessite une couverture secondaire. La plaie ne saigne plus.'},
    'Hydrocellulaire à contact doux, par exemple siliconé, pour absorber l’exsudat modéré sans traumatiser le tissu de granulation. Protéger les berges fragiles et adapter le renouvellement à la saturation.',
    'La mousse couvre la zone bourgeonnante sans tension sur les berges.',budReason,{before:'dry',remove:'absorb'}),
   dress('closing','Quelle protection fine choisir maintenant ?', 'La surface est presque refermée, propre et très peu humide. La peau périphérique tolère les adhésifs. Plusieurs solutions sont possibles.',
    {colloid:'',alginate:dryFibre,gel:'Le nouvel épiderme est fragile. Il n’y a pas de fibrine à réhydrater.',cmc:dryFibre,absorb:pad,interface:''},
    'Hydrocolloïde mince pour protéger la surface en cours d’épidermisation, très peu exsudative et sans signe d’infection. Vérifier la tolérance de l’adhésif et l’absence de macération.',
    'Le nouvel épiderme est protégé. Le suivi se poursuit.',
    'Une interface atraumatique avec couverture adaptée et un hydrocolloïde mince sont deux options ici. Le choix dépend de la tolérance de la peau, du siège et de l’exsudat.',
    {before:'bud',remove:'foam',also:{interface:'Interface siliconée atraumatique associée à une couverture secondaire adaptée au très faible exsudat. Protéger le nouvel épiderme et éviter de l’arracher lors du retrait.'}}),
   decide('closing','Que notes-tu dans la transmission ?', 'La graisse n’est plus visible. La plaie initialement profonde a nettement diminué de taille.',
    ['Stade 3 en voie de cicatrisation','Reclassement au stade 2','Reclassement au stade 1'],
    'Escarre trochantérienne de stade 3 en voie de cicatrisation, mesurant 1,2 × 0,7 cm, en cours d’épidermisation et très peu exsudative. Conserver le stade initial dans le suivi.',
    'La nouvelle mesure est ajoutée au suivi de la même plaie.',repeatStage,{before:'wet',appliedAt:8}),
   grade('bone','Deuxième plaie, déjà présente à l’admission. Au niveau de l’ischion, la perte de substance atteint l’os, directement visible au fond.',4,
    'Perte tissulaire de pleine épaisseur à l’ischion avec os directement exposé au fond de la cavité.',{remove:'absorb',newSite:true}),
   decide('bone','La douleur augmente. Quelle priorité avant de refaire le pansement ?', 'Le fond est plus douloureux et l’écoulement a augmenté. L’os est visible. Gisèle est stable.',
    ['Avis spécialisé et recherche d’infection profonde','Conclure à une ostéite sur la vue de l’os','Prévoir uniquement un pansement plus épais'],
    'Maintenir la décharge, évaluer et soulager la douleur. Rechercher une infection profonde ou un sepsis devant l’augmentation de la douleur et de l’écoulement. Avis spécialisé rapide pour suspicion d’ostéite. L’os visible seul ne suffit pas au diagnostic.',
    'L’équipe plaies et cicatrisation examine Gisèle et organise le bilan.',
    'Un os visible ne prouve pas une ostéite. Selon le projet de soins, l’équipe discute une biopsie osseuse pour culture et histologie en cas de suspicion. Tout signe de sepsis impose une prise en charge urgente.',{apply:'phone'}),
   dress('deep','Quelle couche protège la structure exposée ?', 'Après bilan et soins spécialisés, pas d’infection active retenue. L’équipe prescrit une couche de contact non adhérente, perméable à l’exsudat, avant le comblement.',
    {interface:'',film:'Ce film est imperméable au liquide. Il gênerait son passage vers la couche absorbante.',colloid:'Ce modèle adhésif mince n’est pas destiné au contact de cette structure profonde.',gel:'Le gel ajoute de l’eau mais ne forme pas le maillage de protection prescrit.',barrier:protect,absorb:pad},
    'Dans le protocole spécialisé de Gisèle, interposer sur l’os exposé une interface siliconée non adhérente, perméable à l’exsudat et compatible avec le comblement. Protéger la structure profonde du contact direct avec la mèche.',
    'Le maillage évite le contact direct entre le matériau de comblement et la structure fragile.',
    'Le choix de l’interface et la compatibilité des couches relèvent du plan spécialisé. Il n’existe pas de pansement unique de stade 4.',{before:'bone'}),
   dress('deep','Comment gères-tu le liquide dans la cavité ?', 'L’os est protégé. L’équipe a évalué la cavité, sans trajet inconnu. Il reste beaucoup de liquide à absorber, sans saignement. Les deux mèches disponibles sont compatibles.',
    {cmc:'',film,gel:wetGel,colloid:cap,barrier:protect,absorb:pad,alginate:'',interface:'Une seconde interface ne comblerait pas la cavité et ne retiendrait pas l’exsudat.',foam:'La mousse en plaque de ce chariot est prévue pour recouvrir la surface. Elle ne s’adapte pas au fond de la cavité.'},
    'Mèche de fibres de carboxyméthylcellulose (CMC) pour absorber l’exsudat abondant de la cavité ischiatique. Poser au-dessus de l’interface, sans tasser, en prévoyant la gélification. Maintenir une extrémité accessible et tracer la pose.',
    'La mèche absorbe le liquide au-dessus de la protection, sans pression supplémentaire.',
    'Les deux mèches proposées, en CMC ou en alginate, sont compatibles avec la protection posée ici. Vérifier la notice, l’expansion du matériau et les conditions de retrait.',{base:'interface',also:{alginate:'Mèche d’alginate compatible avec l’interface pour absorber l’exsudat abondant. Combler souplement la cavité ischiatique, sans tassement ni contact direct avec l’os. Maintenir une extrémité accessible et tracer la pose.'}}),
   secondary('deep','cmc',{appliedAt:13}),
   decide('filled','L’os est maintenant recouvert. Comment poursuis-tu le soin ?', 'Le bourgeon recouvre l’os. Une cavité persiste, moins profonde. La mèche retirée est moins humide. Ni fièvre ni rougeur en extension.',
    ['Réajuster le comblement à la cavité résiduelle','Remettre la même quantité de mèche en la tassant','Arrêter la décharge puisque l’os est recouvert'],
    'Escarre ischiatique de stade 4 en voie de cicatrisation. L’os est recouvert mais la cavité persiste à 1,4 cm de profondeur. Adapter le volume de comblement et l’absorption à l’exsudat modéré. Maintenir la décharge et le suivi spécialisé.',
    'La profondeur est passée de 2,5 à 1,4 cm. Le plan de soin est révisé avec Gisèle.',
    repeatStage,{before:'bone',remove:'absorb',apply:'cmc'}),
   grade('black','À un autre point d’appui, une plaque noire sèche, stable et adhérente cache tout le fond. Le pied est froid et sans pouls perçu. L’alerte vasculaire est lancée.',5,
    'Au talon droit, la nécrose sèche adhérente masque le fond et empêche de déterminer la profondeur réelle de la perte tissulaire.',{newSite:true}),
   decide('black','Dans l’attente de l’avis vasculaire urgent, que mets-tu sur ce talon ?', 'La plaque est sèche, sans écoulement, inflammation ni fluctuation. Le talon reste libre.',
    ['Protection sèche, sans retirer la plaque','Hydrogel pour ramollir la plaque','Détersion immédiate aux ciseaux'],
    'Décharge complète du talon droit et protection sèche sans compression. Laisser en place la nécrose sèche, stable et adhérente, sans humidification ni détersion. Surveiller la peau et maintenir la demande d’évaluation vasculaire urgente.',
    'La plaque reste intacte, protégée de tout frottement.',
    'Le risque ischémique modifie le soin. Réévalue sans délai devant écoulement, décollement, rougeur, fièvre ou aggravation clinique.',{apply:'dryShield'}),
   {...c.steps[7],ask:'Prépare la relève. Quel est le score de risque de Braden de Gisèle ?'},
   decide('filled','Avec ce risque, quel plan transmets-tu pour les trois zones ?', 'L’équipe spécialisée poursuit les soins de l’ischion et le suivi vasculaire. Gisèle a beaucoup de mal à changer de position seule.',
    ['Planifier des positions aidées individualisées et contrôler chaque appui','Privilégier la position assise pour libérer la hanche','Garder la position actuelle sous surveillance des pansements'],
    'Maintenir la décharge du trochanter, de l’ischion et du talon droit au lit et au fauteuil. Tracer les positions tolérées, les mobilisations aidées et les supports. Surveiller peau, douleur et apports, poursuivre le suivi spécialisé de l’ischion et le suivi vasculaire du talon.',
    'L’équipe consigne les positions tolérées et les points à contrôler au prochain soin.',
    'Un score de risque ne classe pas la profondeur. Contrôle les appuis réels lors des changements de position et adapte les supports avec l’équipe.',{before:'bone',base:'absorb'})
  ]};
}

function heel(c){
 return {...c,title:'Talon · de la rougeur au soin',
  brief:'Emma, 82 ans, vient d’être opérée de la hanche droite. Elle bouge peu et se plaint du talon gauche depuis le réveil. Sa jambe gauche est libre. L’équipe l’aide à se mobiliser.',
  intro:'Au réveil, Emma signale une brûlure au talon gauche. Suis la même lésion du premier examen au contrôle du pansement.',
  question:'Décrivez et classez les deux aspects successifs du talon gauche. Précisez l’installation, la protection de la phlyctène puis la surveillance.',
  memo:['Peau intacte avec érythème non blanchissable sur un point d’appui, stade 1. Puis phlyctène séreuse liée à la pression, stade 2.','Répartir l’appui sur le mollet. Vérifier que le talon est libre, sans pression sur le tendon d’Achille ni dans le creux du genou.','Préserver le toit de cette petite bulle non tendue. Protéger du frottement et surveiller la peau, la douleur, la perfusion, la mobilité et l’installation.'],
  steps:[
   decide('red','Comment examiner cette rougeur ?', 'La peau est fermée, plus chaude qu’à droite. Le pied est chaud, les pouls sont perçus. La rougeur est localisée au point d’appui.',
    ['Exercer une pression douce et relâcher','Frotter la zone pour voir si elle rosit','Chercher la profondeur avec une sonde'],
    'Examiner le talon gauche déchargé. Exercer une pression digitale douce pendant environ trois secondes sur la peau intacte et observer le blanchiment éventuel. Comparer aux zones voisines et au côté opposé, en précisant chaleur, consistance et douleur.',
    'La peau voisine pâlit sous le disque transparent, puis reprend sa couleur. Le centre reste rouge pendant la pression et au relâchement.',
    'La couleur peut être difficile à apprécier sur une peau foncée. Une douleur localisée, une différence de chaleur ou de consistance et leur évolution sont des indices importants.',
    {arrival:'arrival',apply:'blanch',errors:['','Un frottement risquerait de léser la peau fragilisée. Le geste est interrompu.','La peau est fermée. Il n’y a pas d’ouverture à explorer.']}),
   grade('red','Sur le talon déchargé, la peau est intacte. La rougeur au point d’appui ne blanchit pas à la pression douce.',1,
    'Érythème localisé du talon gauche, persistant à la pression douce, sur peau intacte au point d’appui.'),
   {...c.steps[2],opts:['Soutenir le mollet','Mousse seule','Coussin sous le talon'],ask:'Quelle installation prend le relais de la main ?',event:'Le coussin soutient la jambe. Un espace apparaît sous le talon. Emma signale une gêne derrière le genou.'},
   decide('lifted','Comment corriger l’installation ?', 'Le bord du coussin arrive dans le creux du genou. Le talon reste libre.',
    ['Décaler le support le long du mollet et vérifier le dégagement','Ajouter une épaisseur dans le creux du genou','Reporter tout le poids sur le tendon d’Achille'],
    'Repositionner le coussin sous le mollet, à distance du creux poplité et du tendon d’Achille. Vérifier en passant la main sous le talon que la décharge est complète et contrôler les nouveaux points d’appui.',
    'La main passe librement sous le talon. Emma ne ressent plus la gêne derrière le genou.',
    'Contrôler le confort, la peau et les points d’appui après les mobilisations. Adapter le positionnement et le support à la personne.',
    {apply:'adjust',speech:'Ça tire ici, derrière le genou.'}),
   {...grade('bubble','Au contrôle du lendemain, une cloque à liquide clair est apparue sur l’ancienne rougeur. Pas de sang ni de tissu sombre. Brûlure, adhésif et frottement isolé ont été écartés.',2,
    'Phlyctène séreuse du talon gauche sur une zone de pression. Le liquide est clair. Une phlyctène hémorragique ferait rechercher une lésion tissulaire profonde.',
    {before:'red'}),ask:'Quel est le stade de la lésion aujourd’hui ?',
    why:'Une lésion déjà constituée peut se révéler secondairement. Cette évolution fictive n’est ni systématique ni la conséquence attendue de la décharge. Vérifier les appuis, la perfusion et l’ensemble des mesures de prévention.'},
   decide('bubble','Que faire de cette petite phlyctène ?', 'La bulle est intacte, souple et non douloureuse. Il n’y a ni chaleur anormale ni rougeur autour. Le pied est bien perfusé.',
    ['Préserver le toit et le surveiller','Retirer la peau pour exposer le fond','Inciser systématiquement toute bulle'],
    'Préserver le toit de cette petite phlyctène séreuse intacte, non tendue et non douloureuse. Éviter la ponction systématique, protéger des frottements, maintenir la décharge et surveiller l’apparition d’une rupture ou de signes infectieux.',
    'La bulle est intacte. Le drap frotte sur le côté du talon lors des mobilisations.',
    'La conduite dépend de la tension, de la taille, de la douleur, de la perfusion et du risque de rupture. Une bulle tendue, douloureuse, hémorragique ou suspecte d’infection nécessite une nouvelle évaluation et un avis adapté.',
    {speech:'Vous allez la percer ?',errors:['','L’ablation traumatiserait une peau qui couvre encore la bulle.','Une incision expose le fond sans bénéfice établi dans cette situation.']}),
   dress('protected','Quelle protection mettre sur le talon ?', 'La cloque est fermée. Pour limiter le frottement du drap sur cette peau fragile, il faut une protection rembourrée, souple et atraumatique.',
    {foam:'',gel:'Le toit est intact. Aucun tissu sec n’est à réhydrater.',alginate:'Il n’y a pas d’exsudat libre pour gélifier ces fibres.',film:'Un film fin ne fournit pas le rembourrage demandé.',cmc:'La peau est fermée. Il n’y a aucune cavité à combler.',barrier:'La crème seule ne fournit pas la protection mécanique demandée.'},
    'Hydrocellulaire anatomique pour talon à contact atraumatique, adapté à une protection contre les frottements. Fixer sans serrer ni traumatiser le toit de la phlyctène. Maintenir la suspension du talon et contrôler la peau sous le dispositif.',
    'La protection épouse le talon. Le coussin soutient toujours le mollet.',
    'Le pansement protège du frottement. La décharge reste indispensable. Vérifier la peau, le confort et la tolérance de la fixation.',{apply:'heelFoam'}),
   decide('resolving','Peut-on arrêter la décharge ?', 'Lors d’un soin ultérieur, la bulle est plus petite et moins tendue. Emma ne peut toujours pas changer seule de position.',
    ['Maintenir une décharge tolérée et surveiller la peau','Laisser le talon en appui sur la mousse','Enlever le toit de la bulle pour mesurer le fond'],
    'Non. Maintenir la décharge tant que le risque persiste malgré l’amélioration. Contrôler la peau, la perfusion, la douleur, la mobilité, le support et les appuis réels après chaque transfert.',
    'Emma est réinstallée, talon libre. L’équipe reçoit les deux mesures et le plan de surveillance.',
    'La diminution de taille est un signe favorable chez Emma. Poursuivre les mobilisations aidées, le suivi des apports alimentaires et le contrôle de tous les points d’appui.',
    {speech:'Comme ça va mieux, je peux enlever le coussin ?',before:'bubble',remove:'heelFoam',apply:'verify'})
  ]};
}
function sacrum(c){
 return {...c,title:'Sacrum · peau humide et infection',brief:'Charles, 89 ans, a peu bougé depuis son hospitalisation. Une plaie du sacrum est découverte lors de la toilette. La zone est déchargée pour l’examen.',
  question:'Justifiez le soin choisi au sacrum, la protection de la peau voisine et la conduite à tenir devant une rougeur chaude qui s’étend avec fièvre.',
  memo:['Décharge et changement de position aidé sans glissement.','Protéger la perte cutanée partielle et traiter à part la peau exposée aux selles.','Une rougeur en extension avec fièvre impose une évaluation médicale urgente.'],
  steps:[
   c.steps[0],
   grade('ulcer','Sur la saillie osseuse, le derme est exposé. Le fond est rose et humide, sans graisse, fibrine ni nécrose.',2,
    'Perte cutanée partielle au sacrum avec derme exposé, rose et humide, sans graisse visible, fibrine ni nécrose.'),
   c.steps[2],
   dress('clean','Quel pansement absorbant en une pièce ?', 'Le sacrum est dégagé. La plaie suinte modérément, le fond est propre et les bords se déchirent facilement.',
    {foam:'',gel:wetGel,film,interface:'Une interface peut convenir avec une couverture. Seule, elle absorbe très peu.',barrier:protect,colloid:'La forme mince adhésive disponible n’est pas adaptée aux berges fragiles et à ce volume d’exsudat.'},
    'Pansement hydrocellulaire à contact doux, par exemple siliconé. La mousse absorbe l’exsudat modéré et le contact atraumatique protège les berges fragiles du sacrum. Adapter la fixation et surveiller la saturation et la macération.',
    'La mousse épouse le sacrum. Charles reste installé sans pression sur la zone.',budReason),
   decide('damp','Cette peau rouge autour de la plaie correspond-elle à son extension ?', 'Après plusieurs selles liquides, des rougeurs superficielles et irrégulières apparaissent des deux côtés du pli. Elles brûlent, sans chaleur anormale ni fièvre.',
    ['Évoquer aussi une dermatite liée à l’incontinence','Reclasser la plaie au stade 3 sur sa largeur','Conclure à une cellulite bactérienne sur la seule couleur'],
    'Dermatite associée à l’incontinence probable devant la brûlure et les rougeurs diffuses et irrégulières après des selles liquides. Elle coexiste ici avec l’escarre sacrée localisée sur une saillie osseuse.',
    'La plaie est légèrement plus petite. La rougeur diffuse est notée séparément.',
    'La localisation, la forme, la profondeur et l’exposition à l’humidité orientent le diagnostic. Recherche aussi une complication si le tableau change.',
    {before:'clean',remove:'foam'}),
   dress('damp','Que mets-tu sur la peau exposée aux selles ?', 'Après toilette douce et séchage sans friction, la plaie du sacrum reçoit sa protection. Occupe-toi de la peau voisine.',
    {barrier:'',cmc:'Il n’y a aucune cavité à combler sur la peau voisine.',gel:'Cette peau est déjà humide et macérée.',alginate:'Il ne s’agit pas d’un lit de plaie qui saigne.',interface:'L’interface seule laisse passer les liquides et ne protège pas la peau des selles.',absorb:'Ce coussin peut absorber des sécrétions. Il ne constitue pas le soin protecteur demandé pour la peau exposée aux selles.'},
    'Après toilette douce et séchage sans friction, appliquer une fine couche de protecteur cutané barrière sur la peau exposée aux selles. Épargner le lit de la plaie et les zones d’adhésion incompatibles. Réévaluer la protection après chaque souillure.',
    'La protection reste sur la peau périphérique, distincte du pansement central.',
    'Prends aussi en charge la diarrhée et l’incontinence. Renouvelle le soin de peau si nécessaire après les souillures.',{base:'foam'}),
   decide('infection','Quelle décision prend le dessus sur le pansement ?', 'Charles a 38,7 °C. La rougeur est chaude, douloureuse et dépasse la limite tracée lors du dernier contrôle.',
    ['Faire évaluer en urgence et rechercher un sepsis','Mettre une nouvelle mousse et attendre demain','Traiter uniquement l’irritation par une crème'],
    'Suspicion d’infection des tissus voisins devant une rougeur chaude, douloureuse, en extension et une fièvre à 38,7 °C. Évaluation médicale urgente. Contrôler les constantes, la vigilance et la perfusion, à la recherche d’un sepsis.',
    'L’équipe médicale reçoit les constantes et les signes locaux. La décharge est maintenue.',
    'Un pansement local ne suffit pas en cas de cellulite qui s’étend, de sepsis ou d’infection osseuse.',
    {before:'damp',remove:'foam',apply:'phone',v:[104,112,65,96,38.7]}),
   decide('infection','Quelle est l’indication d’un antibiotique général ici ?', 'L’examen médical confirme une dermohypodermite bactérienne en extension au-delà de la plaie.',
    ['L’infection extensive confirmée cliniquement','La seule présence d’une escarre ouverte','Un écouvillon positif même en l’absence de signes'],
    'Antibiothérapie systémique indiquée devant une dermohypodermite bactérienne en extension au-delà de l’escarre. Adapter à la gravité, au terrain, aux allergies, à la fonction rénale et au protocole local. Une simple colonisation ne suffit pas à la justifier.',
    'Le traitement de l’infection et la surveillance clinique démarrent. Les soins locaux continuent.',
    'La colonisation d’une plaie est fréquente. Un prélèvement positif isolé ne suffit pas à prescrire une antibiothérapie.',{v:[104,112,65,96,38.7]}),
   dress('pink','Quelle couche de contact au retrait peu traumatique ?', 'Après traitement, Charles est apyrétique et la rougeur ne s’étend plus. Le fond propre suinte peu. Peau très fragile. Une couverture absorbante est déjà prévue.',
    {interface:'',cmc:dryFibre,alginate:dryFibre,gel:'Il n’y a pas de tissu sec à ramollir.',barrier:protect,colloid:'L’adhésif de cette plaque mince peut léser les berges très fragiles.'},
    'Interface siliconée atraumatique au contact du nouvel épiderme, associée à une couverture secondaire adaptée au faible exsudat. Préserver la peau périphérique lors de la fixation et du retrait.',
    'Le maillage protège le nouvel épiderme. La couverture est fixée sans traction.',
    'La plaie reste une escarre de stade 2 en cicatrisation. Le contrôle de la pression et de l’humidité reste indispensable.',
    {before:'infection',remove:'foam',v:[82,134,74,97,36.8]})
  ]};
}
export function skinCases(c,index,registry){
 if(c.group!=='skin')return c;
 const plan=c.id==='dressing'?gisele(dressing(c),decide):
   c.id==='heel'?emma(heel(c),sacrum(registry.find(v=>v.id==='sacrum')),decide):sacrum(c);
 // Le contrôle des dimensions de Charles reste disponible à sa place dans les anciennes sauvegardes.
 if(c.id==='sacrum')plan.steps.splice(3,0,c.steps[3]);
 return {...plan,steps:plan.steps.map(s=>s.treatment?.v?{...s,repeat:s.treatment.v}:s)};
}

// Les clés de score utilisées jusque-là restent celles des décisions correspondantes.
// Une décision insérée n'est jamais créditée dans une ancienne partie déjà avancée.
const previous={heel:[0,1,2,6,12,21],sacrum:[0,1,2,3,5,7],dressing:[0,1,2,18,17,19,11,13,23]};
// Anciennes correspondances du chariot. Le libellé complet (« Hydrogel
// hydratant ») a changé. Réutiliser la nature du produit réellement essayé.
const traysBefore={
  2:['alginate','gel','film'],3:['foam','gel','gauze'],
  4:['gel','alginate','powder'],5:['colloid','alginate','gel']
};
export function scoreKey(id,n){
 const row=previous[id];
 if(!row)return id+'_'+n;
 const old=row.indexOf(n);
 return id+'_'+(old<0?'soin'+n:old);
}
export function upgradeSkin(db,ids){
 if(db.skinEdition)return db;
 for(const [id,index] of Object.entries(previous)){
   const c=ids[id],run=db.runs[id];
   const move=n=>index[n]??n;
   if(db.done[id]){
     db.previousSkinResults??={};
     db.previousSkinResults[id]={...db.done[id]};
     db.done[id].missed=(db.done[id].missed||[]).map(move);
     db.done[id].legacySkin=true;
   }
   for(const err of Object.values(db.miss))if(err.id===id){
     err.i=move(err.i);err.txt=c.steps[err.i]?.ask||err.txt;
   }
   if(!run)continue;
   const old=run.i,now=move(old),s=c.steps[now];
   if(!s)continue;
   run.i=now;run.missed=(run.missed||[]).map(move);
   const completed=index.slice(0,old);
   // L'ordre de deux soins a changé. Conserver également les choix déjà
   // acquis plus loin dans la nouvelle chronologie pour ne pas les rejouer.
   run.previousCare=completed;run.previousStart=now;
   run.legacySkin=true;
   // Une ancienne visite pouvait proposer une autre sélection d'objets.
   // Le même résultat validé reste enregistré, le prochain essai conserve le droit à la reprise.
   if(s.treatment){
     const result=run.answer;
     if(s.treatment.arrival&&(result||run.attempt||run.gesture?.i===0))run.heelRaised=true;
     if(s.treatment.arrival)delete run.gesture;
     if(result?.ok){
       result.n=0;
       run.careNotes={...run.careNotes,[now]:{n:0,legacy:true}};
     }
     const translate=k=>{
       if(id==='dressing'&&traysBefore[old]&&s.treatment.equipment){
         return s.treatment.equipment.indexOf(traysBefore[old][k])
       }
       if(id==='dressing'&&old===6&&k>0)return k;
       return -1
     };
     const failed=new Set((run.attempt?.failed||[]).map(translate).filter(k=>k>0));
     if(result&&!result.ok){
       const match=translate(result.n);
       const label=s.treatment.grade?(result.choice?.match(/Stade [1-4]/)?.[0]||result.choice):result.choice;
       const wrong=match>0?match:s.opts.indexOf(label);
       if(wrong>0){result.n=wrong;failed.add(wrong)}else{delete result.n;result.legacy=true}
     }
     if(run.attempt)run.attempt={step:now,order:[],labOrder:[],failed:[...failed],legacy:true};
     delete run.tray;
     if(s.treatment.remove&&(result||run.attempt||old!==now))run.openedCare={...run.openedCare,[now]:true};
   }
   if(run.attempt)run.attempt.step=now;
   if(run.tray)run.tray.step=now;
 }
 db.skinEdition=1;
 return db;
}
export function accepted(s,n){
 const t=s.treatment;
 return n===0||!!t?.also?.[t.equipment?.[n]];
}
export function writtenCare(s,n=0){
 const t=s.treatment;
 return t?.also?.[t.equipment?.[n]]||t?.answer;
}
