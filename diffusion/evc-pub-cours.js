/* Cours originaux de Gériatrie App. Le cas clinique, la question et les
   corrigés ont leur propre lecteur. Aucune page de manuel n'est embarquée. */
const CoursGeriatrie=(()=>{
 const lessons=[];
 // Le texte et les valeurs des tableaux sont échappés par le lecteur.
 function chapitre(n,title,subject,lead,contents){
   const parts=[];
   for(const line of contents.trim().split('\n').map(l=>l.trim()).filter(Boolean)){
     const token=line[0],value=line.slice(1).trim();
     if(token==='#'){parts.push({heading:value,body:[]});continue}
     const body=parts.at(-1).body,last=body.at(-1);
     if(token==='|'||token==='-'){
       const block=token==='|'?'table':'list';
       const row=token==='|'?value.split('|').map(v=>v.trim()):value;
       if(last?.[block])last[block].push(row);else body.push({[block]:[row]});
     }else if(token==='!')body.push({note:value});
     else if(token==='@')body.push({media:value});
     else body.push({p:line});
   }
   const text=contents.replace(/@\w+/g,'').replace(/[#|!]/g,' ').replaceAll('**','');
   lessons[n-1]={title,subject,lead,parts,text,time:Math.ceil(text.trim().split(/\s+/).length/175)};
 }
 chapitre(13,'Alitement et escarres','Complications de l’immobilité, stades, décharge et pansements',
 'Une escarre est une lésion localisée de la peau ou des tissus sous-jacents provoquée par une pression prolongée ou intense, parfois associée au cisaillement. Elle siège souvent sur un relief osseux. Elle peut aussi épouser la forme d’un dispositif médical.',`
# Effets de l’immobilisation
Le repos au lit peut être nécessaire au début d’une maladie aiguë. Sa prolongation entraîne une baisse rapide des capacités fonctionnelles. L’absence de travail musculaire diminue la force des membres inférieurs. La réduction des stimulations liées à la verticalisation favorise l’intolérance orthostatique. Le premier lever devient plus difficile, ce qui entretient l’inactivité.
L’immobilité ralentit le retour veineux et le transit. La toux devient moins efficace, les sécrétions stagnent et la ventilation des bases pulmonaires diminue. À ces complications s’ajoutent le risque de rétention urinaire, la réduction des apports, la désorientation et la perte d’initiative. Une personne qui marchait avant l’hospitalisation peut avoir besoin d’aide pour les transferts à la sortie.
|Domaine|Prévention pendant l’alitement
|Mobilité|Réexaminer chaque jour l’indication du lit. Organiser les transferts, la station assise et la marche dès que l’état clinique le permet.
|Circulation|Évaluer les risques thromboembolique et hémorragique. Adapter la prophylaxie à la maladie et à la fonction rénale.
|Respiration et déglutition|Installer correctement pour les repas, rechercher une fausse route et favoriser les mobilisations.
|Élimination|Maintenir l’accès aux toilettes, suivre le transit et rechercher un globe. Réévaluer toute sonde.
|Cognition et nutrition|Remettre lunettes et aides auditives, préserver le sommeil, mesurer les prises et accompagner les repas.
Il est utile de comparer les activités de base avant la maladie, à l’entrée et à la sortie. Une aide apportée trop systématiquement peut priver le patient d’une occasion de récupérer un geste. L’objectif se définit avec lui et avec les professionnels de rééducation.
# De la pression à la lésion
La compression des tissus entre un plan dur et une saillie osseuse déforme les cellules et gêne la circulation locale. Une atteinte profonde peut précéder les signes visibles en surface. Le cisaillement apparaît particulièrement lors d’un glissement dans un lit dont le dossier est relevé. La peau adhère au drap tandis que les tissus profonds se déplacent.
L’humidité liée aux urines, aux selles ou à la transpiration fragilise la barrière cutanée. Une dermatite associée à l’incontinence est souvent diffuse, superficielle et irrégulière sur les zones exposées. Elle peut coexister avec une lésion de pression, plus localisée en regard d’un appui. Le mécanisme et la distribution des lésions orientent le diagnostic.
En décubitus dorsal, inspecter notamment l’occiput, le sacrum et les talons. En position latérale, contrôler le trochanter, les genoux et les malléoles. En position assise, examiner les ischions. Inspecter aussi les zones en contact avec masque, tubulures, attelle ou chaussure.
# Évaluer le risque et suivre une plaie
Le risque augmente en cas d’immobilité, de perception diminuée de la douleur, de dénutrition ou de mauvaise perfusion. Évaluer le risque à l’arrivée et à chaque changement significatif de l’état clinique. Un examen de la peau reste nécessaire quelle que soit la cotation.
|Outil|Ce que l’on évalue|Sens de lecture
|Norton|État physique, état mental, activité, mobilité et continence. Cinq domaines cotés de 1 à 4.|De 5 à 20, le risque augmente quand le total baisse. Le repère de la version utilisée dans le cas d’Emma est inférieur à 14.
|Braden|Perception sensorielle, humidité, activité, mobilité et nutrition de 1 à 4. Friction et cisaillement de 1 à 3.|De 6 à 23, un total faible est défavorable. Dans la grille citée, un score de 10 à 12 indique un risque élevé.
|Waterlow|État cutané, mobilité, continence, corpulence, alimentation et risques particuliers selon la version.|Le risque augmente avec le total. La grille adulte citée utilise les repères 10, 15 et 20 pour un risque croissant.
|PUSH|Pour une même plaie, classes du produit longueur × largeur, quantité d’exsudat et type de tissu.|Une diminution du total au fil des soins va dans le sens d’une amélioration. Relever en parallèle profondeur, berges et décollements.
Les seuils dépendent de la version utilisée et de la population. Examiner le détail des domaines pour choisir les interventions. Deux personnes ayant le même total peuvent avoir besoin d’aides différentes, l’une pour se tourner et l’autre pour manger ou gérer l’humidité. Le stade décrit la profondeur de l’atteinte constatée à l’examen.
# Décharge et surveillance des appuis
**Décharger** signifie supprimer la pression sur le site atteint. Programmer les changements de position selon la mobilité, la tolérance, le support et l’état cutané. Utiliser une aide au transfert pour soulever la personne sans la faire glisser. Un matelas de redistribution des pressions complète ces soins.
Au talon, répartir le poids de la jambe sur le mollet, laisser le genou en légère flexion si la situation le permet et éviter un point de compression sous le tendon d’Achille ou dans le creux poplité. Contrôler qu’un espace persiste sous le talon après chaque mobilisation. Une mousse posée sur le talon en appui ne réalise pas une décharge.
@figure
# Description et classification
Sur peau intacte, rechercher une rougeur non blanchissable par pression douce. Sur une peau foncée, la modification de couleur peut être discrète. Comparer les deux côtés, la chaleur, l’induration, la souplesse et la douleur. Une teinte pourpre persistante ou une bulle hématique fait envisager une lésion profonde des tissus.
Après nettoyage adapté, décrire le siège, la longueur, la largeur, la profondeur accessible, le fond, les bords, l’exsudat et la peau périphérique. Préciser s’il existe des décollements ou des trajets et faire évaluer les cavités sans exploration forcée. Noter la douleur au repos et pendant les soins. Mesurer de la même façon lors des visites suivantes.
@stages
# Choix du pansement
Trois fonctions doivent être distinguées. **La couche de contact** protège le fond ou agit sur le tissu à déterger. **Le matériau de comblement** accompagne la forme d’une cavité évaluée et absorbe le liquide en profondeur. **La couverture secondaire** retient l’exsudat transmis et maintient l’ensemble. Certains dispositifs remplissent plusieurs fonctions. La notice détermine les indications et les associations possibles.
Le soin commence par l’information de la personne, son installation et une analgésie anticipée si nécessaire. Retirer le matériel sans arracher les bourgeons et vérifier que toutes les mèches sont revenues. Un nettoyage doux au sérum physiologique convient souvent. L’emploi systématique d’antiseptiques ou d’antibiotiques locaux n’est pas indiqué.
@supplies
# Plaies profondes des stades 3 et 4
**Au stade 3**, la graisse peut être visible. Une cavité très exsudative avec quelques saignements ponctuels peut justifier une mèche d’alginate de calcium et une couverture absorbante. Une mèche de fibres gélifiantes est aussi une option dans certaines cavités exsudatives. Combler sans tasser, garder la possibilité de retirer l’ensemble et tracer le matériel posé. Un saignement important ou persistant nécessite une évaluation urgente.
Quand le bourgeon remplit progressivement la cavité, diminuer le comblement pour ne pas recréer de pression. Si l’exsudat devient modéré et les berges fragiles, un hydrocellulaire à contact doux peut prendre le relais. Une surface presque fermée demande une protection peu traumatique.
**Au stade 4**, une structure profonde est exposée ou directement palpable. La décharge, l’évaluation de la vascularisation, la recherche d’un foyer infectieux et l’avis d’une équipe spécialisée guident le traitement. Protéger les structures vulnérables suivant le protocole retenu. Une couche de contact non adhérente peut être prescrite avant un comblement compatible. L’indication d’une détersion ou d’une reconstruction dépend aussi de l’état général et des objectifs de la personne.
!Une nécrose sèche stable du talon sur un pied froid ou mal perfusé doit rester protégée, au sec et sans pression dans l’attente d’un avis vasculaire urgent. Une douleur brutale, une pâleur ou un refroidissement récent font rechercher une ischémie aiguë.
# Infection et réévaluation
Les plaies chroniques sont souvent colonisées. Une culture positive isolée ne suffit pas à prescrire une antibiothérapie. Une aggravation de la douleur, un fond friable, une augmentation des sécrétions ou une stagnation inexpliquée de la cicatrisation conduisent à réexaminer la plaie et les facteurs généraux.
Une rougeur chaude qui s’étend, une fièvre ou une altération générale exigent une évaluation médicale rapide et la recherche d’un sepsis. Une infection extensive des tissus mous, un sepsis ou une ostéomyélite relèvent d’un traitement systémique adapté. La vue de l’os ne prouve pas l’infection osseuse. En cas de suspicion, l’équipe spécialisée discute le prélèvement osseux pour culture et histologie.
Le suivi compare les dimensions, le tissu de granulation, l’exsudat, la peau voisine et la douleur. Devant un échec, vérifier d’abord les appuis réels sur vingt-quatre heures, les transferts, la perfusion, l’infection et les apports nutritionnels. Les soins peuvent aussi avoir pour objectif prioritaire le confort, avec diminution de la douleur, des fuites et des odeurs.
`);
 chapitre(1,'Vieillissement, fragilité et sarcopénie','Réserves physiologiques, fonctions, force et prévention',
 'Le vieillissement modifie progressivement les capacités d’adaptation de l’organisme. Deux personnes du même âge peuvent disposer de réserves très différentes. Pour estimer la vulnérabilité, l’examen part de ce que la personne pouvait faire dans son milieu habituel et de ce qu’elle a perdu récemment.',`
# Réserve fonctionnelle et adaptation
La réserve d’un organe est la marge entre les capacités nécessaires au repos et celles qu’il peut mobiliser pendant un effort ou une maladie. Au repos, une personne peut conserver une pression artérielle, une ventilation et une filtration rénale suffisantes. Une fièvre, une baisse des apports ou une opération peuvent faire apparaître des limites jusque-là compensées.
Le vieillissement physiologique est hétérogène. Les maladies accumulées, la sédentarité, les conditions de logement et les traitements modifient sa trajectoire. Une baisse récente de la marche ou un état confusionnel font toujours chercher une cause. Attribuer d’emblée le changement à l’âge ferait perdre une possibilité de récupération.
@figure
# Modifications des grandes fonctions
La diminution de la masse maigre et de l’eau corporelle réduit la tolérance aux pertes hydriques. Une moindre perception de la soif et une capacité de concentration urinaire parfois réduite augmentent le risque pendant la chaleur. Les besoins doivent être appréciés en tenant compte des pertes et des éventuelles restrictions liées à une maladie.
|Fonction|Conséquence pour les soins
|Rein|La créatinine peut paraître rassurante si la masse musculaire est faible. Estimer la fonction rénale et suivre son évolution avant une prescription à élimination rénale.
|Appareil cardiovasculaire|La rigidité artérielle et l’adaptation moins rapide de la pression au lever favorisent malaise et chute. Mesurer la pression debout si le contexte le justifie.
|Muscle et os|L’inactivité accélère la perte de force. Après une maladie aiguë, reprendre progressivement les transferts, l’équilibre et les activités contre résistance.
|Système nerveux|Les perturbations du sommeil, les médicaments sédatifs et une privation sensorielle rendent la confusion plus probable en situation aiguë.
|Vision et audition|Une baisse sensorielle modifie la mobilité, la compréhension des consignes et les relations sociales. Vérifier l’équipement avant une évaluation cognitive.
L’adaptation des soins tient compte du cumul de ces modifications. Une faible consommation de boissons, un diurétique et une hypotension au lever peuvent ainsi expliquer ensemble une partie de la difficulté à marcher.
# Fragilité, maladies et dépendance
La **fragilité** désigne une vulnérabilité accrue à un événement stressant en raison de réserves réduites. La **polypathologie** décrit la coexistence de maladies. La **dépendance** se constate lorsqu’une aide devient nécessaire pour accomplir des activités. Ces situations se recouvrent en partie mais aucune ne permet, à elle seule, de déduire les deux autres.
Le phénotype physique de Fried associe cinq domaines. Il faut apprécier une perte de poids involontaire, un épuisement, une faible activité physique, une lenteur de marche et une faiblesse de préhension. Dans la définition originale, trois critères ou plus caractérisent la fragilité et un ou deux la préfragilité. Les mesures obéissent à un protocole, avec des seuils qui dépendent du critère étudié.
Une autre approche consiste à considérer l’accumulation de déficits médicaux, cognitifs et fonctionnels. Les outils ne sont donc pas interchangeables. Pendant une maladie aiguë, distinguer la vulnérabilité préalable du retentissement temporaire de l’épisode.
# Repérage et évaluation gériatrique
Le programme ICOPE de l’OMS organise le repérage autour de six domaines de capacité intrinsèque. Il explore la locomotion, la vitalité et la nutrition, les capacités cognitives, la santé psychologique, la vision et l’audition. La détection d’un déclin ouvre une évaluation plus complète, avec la personne et les professionnels concernés.
- Documenter le poids antérieur, les sorties, la marche, les chutes et les gestes qui demandent désormais une aide.
- Rechercher douleur, dyspnée, troubles de l’humeur, trouble cognitif, malnutrition ou effet indésirable d’un traitement.
- Examiner l’environnement, l’accès aux repas et aux soins, la disponibilité des aidants et les priorités de la personne.
L’évaluation gériatrique standardisée réunit ces observations dans un plan coordonné. Le résultat utile est un ensemble d’actions réalisables, attribuées à des intervenants avec des critères de suivi.
# Sarcopénie et épreuves musculaires
La sarcopénie est une maladie du muscle squelettique. L’approche européenne EWGSOP2 donne un rôle central à la force. Une force basse rend la sarcopénie probable. La mise en évidence d’une quantité ou d’une qualité musculaire réduite la confirme. Si les performances physiques sont également diminuées, elle est qualifiée de sévère.
|Épreuve|Repère EWGSOP2
|Force de préhension|Moins de 27 kg chez l’homme ou de 16 kg chez la femme avec une dynamométrie standardisée.
|Cinq levers de chaise|Plus de 15 secondes sans utiliser les bras, si l’épreuve peut être réalisée en sécurité.
|Quantité musculaire|La DXA ou une impédancemétrie validée permettent d’estimer la masse musculaire. Les seuils dépendent de la méthode retenue.
|Vitesse de marche|Une vitesse habituelle inférieure ou égale à 0,8 m/s est un repère de faible performance physique.
Une arthrose douloureuse des mains peut limiter la préhension. Un trouble de l’équilibre peut empêcher les levers de chaise. Décrire ce qui a limité l’épreuve évite d’attribuer tous les résultats à une atteinte musculaire. La sarcopénie peut coexister avec une obésité.
# Prévention et suivi
La prise en charge associe renforcement musculaire progressif, travail de l’équilibre et activité aérobie adaptée. Le programme est ajusté aux maladies, aux capacités et aux préférences. Une douleur non traitée ou une peur de tomber peut empêcher toute participation. Ces obstacles demandent une intervention propre.
Le bilan nutritionnel recherche une perte de poids et une réduction des prises. Il oriente l’enrichissement des repas ou l’aide nécessaire à leur préparation. Une révision des traitements, la correction des troubles sensoriels et le maintien des relations sociales soutiennent les efforts de réadaptation.
!Pour juger d’un bénéfice, répéter le même test dans des conditions comparables et vérifier une activité qui compte pour la personne. Le retour aux courses de proximité ou la capacité à se relever seul peut être plus informatif qu’une variation isolée du poids.
`);
 chapitre(2,'Raisonnement clinique en gériatrie','Polypathologie, présentation atypique et évaluation globale',
 'Une maladie aiguë peut se manifester par la perte brutale d’une fonction jusque-là préservée. La chute, le refus de s’alimenter ou la confusion sont parfois les premiers signes d’une atteinte respiratoire, métabolique ou médicamenteuse. L’enquête reconstitue la rupture et ses causes tout en traitant les urgences.',`
# Comprendre une décompensation
Le modèle de Bouchon décompose le raisonnement en trois contributions. La première correspond à la diminution des réserves avec l’avancée en âge. La deuxième regroupe les maladies chroniques qui rapprochent une fonction de son seuil d’insuffisance. La troisième est un ou plusieurs événements récents qui font franchir ce seuil.
Une maladie rénale chronique réduit la marge disponible pour faire face à des pertes digestives. Une diarrhée, la baisse des prises et un traitement qui modifie l’hémodynamique rénale peuvent alors s’associer pour provoquer une insuffisance rénale aiguë. L’ancienneté de la maladie renseigne sur la vulnérabilité. La chronologie du changement oriente vers les facteurs encore accessibles à un traitement.
@figure
Une **cascade de décompensations** se produit quand une première atteinte en déclenche une autre. La douleur empêche de marcher, l’immobilité favorise la constipation, celle-ci réduit les prises et peut aggraver une confusion. Corriger le facteur initial ne suffit plus lorsque des complications se sont installées.
# Reconnaître les présentations atypiques
L’expression des maladies peut être modifiée par les troubles cognitifs, les traitements ou une difficulté à communiquer. Une infection peut survenir sans température élevée. Une atteinte myocardique peut se manifester par une dyspnée, des nausées ou un malaise. L’absence de plainte douloureuse spontanée n’élimine pas une fracture.
|Changement observé|Hypothèses à examiner rapidement
|Chute ou perte de la marche|Traumatisme, hypotension, hypoglycémie, déficit focal, douleur ou médicament récent.
|Somnolence ou agitation|Hypoxie, trouble de glycémie, infection, rétention urinaire, douleur, médicament ou sevrage.
|Diminution des prises|Dysphagie, problème buccodentaire, nausées, dépression, confusion, absence d’aide ou fatigue respiratoire.
|Aggravation de l’incontinence|Difficulté à se déplacer, impaction fécale, globe avec regorgement, polyurie ou affection urinaire symptomatique.
Ces associations guident l’examen. Une hypothèse séduisante doit encore être confrontée aux données. Une bactériurie isolée chez une personne confuse, par exemple, n’établit pas à elle seule l’existence d’une infection urinaire responsable.
# Triage et chronologie
Évaluer d’abord la liberté des voies aériennes, la respiration, la circulation et l’état neurologique. Mesurer la fréquence respiratoire, la saturation, le pouls, la pression, la température et, en cas de malaise ou de trouble de vigilance, la glycémie. Toute menace immédiate justifie l’alerte et les soins adaptés avant la poursuite du bilan.
Préciser l’heure ou le jour du dernier état habituel. Le récit du patient reste central. En cas d’incertitude, demander les observations d’un proche, d’un soignant à domicile ou de l’établissement. Distinguer une fluctuation dans la journée, une dégradation sur quelques jours et une évolution lente sur plusieurs mois. Une modification aiguë peut se surajouter à un déclin ancien.
Comparer les traitements prescrits et ceux qui ont vraiment été pris. Rechercher une nouvelle boîte, un changement de dose, un arrêt brutal, une erreur de pilulier ou une automédication. Relever les modifications des boissons, du transit et des urines dans le même intervalle.
# Examen et bilan orienté
L’examen recherche les signes cardiopulmonaires et neurologiques, une douleur provoquée, une lésion cutanée, un trouble de l’hydratation, un globe et une distension abdominale. Examiner la bouche et les aides sensorielles évite des erreurs d’interprétation du refus alimentaire ou des réponses incohérentes.
Les examens complémentaires répondent à une hypothèse et à une conséquence thérapeutique. Un ionogramme et une créatininémie renseignent sur un trouble métabolique ou une dégradation rénale. Un ECG documente un rythme, un trouble de conduction ou le retentissement d’une dyskaliémie. L’imagerie, les prélèvements et les autres analyses dépendent des signes et du niveau d’urgence.
!Comparer chaque résultat aux valeurs antérieures. Une pression encore dans les normes peut traduire une chute importante par rapport à la pression usuelle. Une créatinine qui augmente rapidement peut être inquiétante avant même de dépasser la limite du laboratoire.
# Évaluation gériatrique multidimensionnelle
Après stabilisation, l’évaluation relie les problèmes médicaux au fonctionnement quotidien. Les échelles ADL et IADL précisent les aides déjà nécessaires et celles apparues avec la maladie. Le bilan explore la marche, la cognition, l’humeur, les apports, la douleur, les déficits sensoriels et le soutien disponible.
Le retentissement sur l’aidant mérite une évaluation spécifique. Une présence permanente annoncée dans un dossier peut correspondre à un conjoint lui-même malade. La capacité à assurer un transfert, préparer le traitement ou appeler en cas d’urgence conditionne le retour à domicile.
# Hiérarchisation et continuité des soins
Une prescription adaptée à une maladie peut en aggraver une autre. Pour chaque objectif, préciser le bénéfice espéré, le délai pour l’obtenir et les contraintes de surveillance. Confronter les décisions aux préférences de la personne, en distinguant les actions urgentes, la récupération fonctionnelle et la prévention à long terme.
La transmission de sortie distingue l’état habituel, les changements observés, leurs causes probables ou confirmées et ce qui reste à vérifier. Elle détaille la liste médicamenteuse retenue, les traitements suspendus et les conditions de leur réévaluation. Les intervenants et les signes qui justifient un nouvel avis sont précisés à la personne et, avec son accord, à ses proches.
`);
 chapitre(3,'Autonomie, dépendance et vie quotidienne','Activités de base, tâches complexes, aides et maintien à domicile',
 'Évaluer l’autonomie commence par un récit de la journée ordinaire. Les échelles permettent ensuite de suivre les changements, d’orienter la réadaptation et d’organiser les aides.',`
# Ce que recouvrent les mots
L’**autonomie décisionnelle** est la possibilité de déterminer ses choix en accord avec ses valeurs. L’**indépendance fonctionnelle** est la capacité à réaliser une activité sans l’aide d’une autre personne. Une femme qui a besoin d’aide pour sa toilette peut décider elle-même de son lieu de vie et du moment où elle souhaite cette aide.
La déficience concerne une fonction du corps, par exemple la baisse de force après un accident vasculaire cérébral. Elle peut limiter une activité comme monter un escalier. La présence d’un ascenseur, d’une main courante ou d’une aide humaine transforme les conséquences de cette limitation sur les sorties et la vie sociale. Le handicap résulte de l’interaction entre l’état de santé et l’environnement.
@figure
# Reconstruire la trajectoire avant de coter
Décrire séparément le niveau habituel avant l’épisode aigu, le niveau observé aujourd’hui et celui visé à la sortie. À l’hôpital, la situation environ quinze jours avant l’admission est un repère souvent utile. Si la maladie a débuté depuis plusieurs semaines, remonter jusqu’à la dernière période stable.
Faire raconter le déroulement du lever, du petit déjeuner et de la sortie du domicile. Préciser qui a préparé les vêtements, qui a rappelé l’heure des médicaments et qui est resté à proximité pendant la douche. Ces détails révèlent une dépendance longtemps compensée par l’entourage.
Avec l’accord de la personne, confronter le récit à celui des proches ou des professionnels. L’écart entre les versions peut traduire des fluctuations, des difficultés de mémoire, une inquiétude de l’aidant ou un contexte inhabituel à l’hôpital. Observer un geste réel en situation de sécurité permet souvent de comprendre l’écart.
# Les activités de base
L’échelle **ADL de Katz** étudie six fonctions. Dans une version binaire, chaque activité indépendante vaut un point, soit un total maximal de six. D’autres versions distinguent une aide partielle. Pour suivre un patient, garder la même version et préciser les items modifiés.
|Fonction|Observation à rechercher
|Toilette|Accès à la douche, lavage et sécurité des transferts
|Habillage|Choix des vêtements, enfilage, fermeture et chaussage
|Utilisation des toilettes|Accès, installation, hygiène et rhabillage
|Transferts|Passage du lit au fauteuil et retour
|Continence|Contrôle des urines et des selles, gestion des accidents
|Alimentation|Port des aliments à la bouche une fois le repas disponible
Préparer le repas et manger seul mobilisent des capacités différentes. Une personne peut se nourrir seule à table et maigrir parce qu’elle ne peut plus faire ses courses. Deux patients ayant le même total ADL peuvent nécessiter des aides très différentes si l’un dépend d’un tiers pour les transferts et l’autre pour l’habillage.
# Les activités instrumentales
Les **IADL de Lawton** portent sur les tâches plus complexes nécessaires à la vie dans la communauté. Elles explorent en particulier les communications, les déplacements, les achats, les repas, l’entretien du logement, le linge, la prise des médicaments et la gestion du budget.
Distinguer ce que la personne n’a jamais eu à faire, ce qu’elle a choisi de déléguer et ce qu’elle a cessé de pouvoir faire. Un conjoint qui gère les comptes depuis toujours renseigne peu sur un éventuel déclin cognitif. Des factures inhabituellement impayées ou des prises médicamenteuses répétées ont une autre portée.
Une difficulté nouvelle peut être liée à la vision, à la motricité fine, à une humeur dépressive ou à une atteinte des fonctions exécutives. L’analyse fonctionnelle oriente les explorations sans établir à elle seule une étiologie.
# Comprendre et traiter une perte récente
Une rupture rapide de l’indépendance appelle une évaluation médicale. Rechercher une affection aiguë, une confusion, une douleur méconnue, une chute, une déshydratation, une hypotension orthostatique ou un effet médicamenteux. Vérifier le sommeil, les repas, le transit, les mictions et les aides sensorielles. Une fracture peut se manifester par l’impossibilité nouvelle de prendre appui.
L’hospitalisation expose à un déconditionnement supplémentaire. Limiter les périodes inutiles au lit, réexaminer les sondes et perfusions, maintenir les repères, sécuriser les déplacements et laisser réaliser les gestes encore possibles. L’ergothérapeute analyse l’activité et les possibilités d’adaptation. Le kinésithérapeute travaille notamment les transferts, l’équilibre, la force et la marche.
!Un objectif fonctionnel se formule avec une activité observée, le niveau d’aide nécessaire et une échéance de réévaluation. « Aller aux toilettes avec le déambulateur et une personne à proximité » guide l’équipe bien mieux qu’un objectif général de récupération.
# Aides humaines et dispositifs français
En France, la grille **AGGIR** contribue à classer la perte d’autonomie en six groupes iso-ressources. Les besoins d’aide les plus importants relèvent du GIR 1. Le GIR 6 correspond au niveau le plus indépendant de la grille. Un total ADL ne se convertit pas directement en GIR.
À partir de 60 ans, les personnes relevant des GIR 1 à 4 peuvent bénéficier de l’allocation personnalisée d’autonomie, sous les autres conditions applicables, notamment de résidence. À domicile, l’évaluation débouche sur une proposition de plan d’aide. La participation financière dépend en particulier des ressources. Pour les GIR 5 et 6, rechercher d’autres aides, par exemple auprès de la caisse de retraite et des services locaux.
# Préparer une sortie réellement réalisable
Vérifier l’accès au logement, les escaliers, le lit, la hauteur du siège, la salle de bains, l’éclairage, les moyens d’alerte et l’accès à l’alimentation. Préciser les horaires des aides, leur date de démarrage et le relais prévu en cas d’absence. Une visite le matin ne résout pas une difficulté de transfert systématique la nuit.
Recueillir les souhaits de la personne, les possibilités et les limites de l’aidant. Rechercher fatigue, isolement, renoncement aux soins et besoin de répit. Si les conditions du retour restent insuffisantes, discuter une réadaptation, un accueil temporaire ou une autre solution adaptée au projet de vie.
Transmettre au médecin traitant les changements survenus, les causes traitées, les gestes encore difficiles et les objectifs. Organiser une réévaluation après retour au milieu habituel, car les performances observées dans le service ne préjugent pas de toutes les situations du domicile.
`);

 chapitre(4,'Consentement, éthique et protection de la personne','Décision partagée, refus de soins, volonté antérieure et protection juridique',
 'Une décision de soin engage à la fois un bénéfice médical attendu et la façon de vivre de la personne. Le cadre juridique présenté ici est celui de la France.',`
# Construire une décision avec la personne
L’entretien commence par le motif de la décision, les priorités de la personne et ce qu’elle sait déjà. Expliquer le but du soin, le bénéfice probable et son délai, les risques fréquents ou graves normalement prévisibles, les alternatives et les conséquences prévisibles d’une abstention. L’information doit être loyale, claire et adaptée à la personne.
Mettre en balance la possibilité de gagner en confort, en durée de vie ou en indépendance avec les contraintes du traitement. Une hospitalisation, une surveillance lourde ou des transports répétés ont un coût fonctionnel. La personne peut privilégier une priorité différente de celle de l’équipe. Les options raisonnables et les incertitudes doivent être explicites.
Le consentement est **libre, éclairé et révocable**. Il se recherche avant le soin et se vérifie au fil de son déroulement. Pour les soins courants, l’échange oral et l’attitude de la personne comptent. Certains actes relèvent de règles particulières. La signature d’un formulaire ne dispense jamais de l’entretien.
@figure
# Évaluer l’aptitude à cette décision
Une surdité, une aphasie ou un trouble neurocognitif ne suffisent pas à conclure qu’une personne ne peut participer à son soin. Installer dans le calme, remettre lunettes et appareils auditifs, recourir si besoin à un interprète ou à une aide de communication. Fractionner les informations. Lorsque le soin peut attendre, traiter la douleur ou la confusion et choisir une période de meilleure vigilance.
|Domaine à explorer|Ce que permet de vérifier la reformulation
|Compréhension|La personne peut expliquer l’objectif et les principales options.
|Appréciation|Elle comprend dans quelle mesure le problème la concerne et ce qui peut arriver.
|Raisonnement|Elle compare les conséquences à partir de ses propres priorités.
|Expression|Elle fait connaître un choix par un moyen de communication fiable.
Un score cognitif peut documenter une difficulté. Il ne définit aucun seuil universel d’aptitude à consentir. La capacité peut varier dans le temps et avec la complexité de la décision. Distinguer une difficulté à comprendre d’un désaccord avec l’avis médical.
# Conduite devant un refus
Rechercher d’abord ce qui est refusé. Un refus de toilette peut porter sur la douleur à la mobilisation, l’horaire, l’absence d’intimité ou l’identité de l’intervenant. Un refus de traitement peut traduire la crainte d’une complication déjà vécue. Une discussion sans l’entourage peut aider à repérer une pression extérieure.
- Évaluer l’urgence, le discernement et les obstacles à la communication. Soulager les symptômes accessibles à un traitement.
- Donner une information proportionnée sur les conséquences du refus, proposer une alternative et laisser un temps de réflexion compatible avec la situation.
- Si le refus ou l’arrêt du traitement met la vie en danger, la personne doit réitérer sa décision dans un délai raisonnable. Elle peut faire appel à un autre médecin. Tracer la procédure au dossier.
- Respecter la décision exprimée dans ces conditions. Maintenir le suivi, les soins acceptés et l’accompagnement, y compris palliatif lorsque cela est indiqué.
!Une urgence chez une personne incapable de répondre et un refus éclairé exprimé par une personne apte sont deux situations différentes. Vérifier la volonté connue, les conditions légales du soin et ses limites.
# Lorsque la personne ne peut exprimer sa volonté
Rechercher les volontés antérieures et les documents disponibles. En dehors de l’urgence ou de l’impossibilité de consulter, solliciter la personne de confiance ou, à défaut, la famille ou un proche. L’échange vise à restituer les souhaits de la personne soignée. La décision médicale reste soumise à ses règles propres et aux éventuelles dispositions de protection juridique.
La **personne de confiance** est désignée par écrit, avec sa cosignature. La désignation peut être revue ou révoquée. À la demande du patient, elle l’accompagne et l’aide à comprendre les informations. Lorsqu’il ne peut plus s’exprimer, elle témoigne de sa volonté. Son témoignage a une place prioritaire par rapport aux autres témoignages. La simple inscription d’une personne à prévenir en cas d’urgence ne vaut pas désignation.
Les **directives anticipées** portent sur les volontés de fin de vie pour le cas où la personne ne pourrait plus les exprimer. Elles peuvent être révisées ou révoquées. Elles s’imposent dans leur champ d’application, sous les exceptions légales, dont l’urgence vitale le temps d’une évaluation complète et le caractère manifestement inapproprié ou non conforme à la situation médicale. Une décision de non-application pour ce dernier motif relève de la procédure collégiale prévue et doit être tracée.
# Reconnaître la portée d’une protection juridique
Une mesure est envisagée lorsque l’altération médicalement constatée des facultés empêche la personne de pourvoir seule à ses intérêts dans les conditions définies par le droit. La protection doit être nécessaire, subsidiaire, individualisée et proportionnée. Des difficultés sociales ou la prise d’un risque librement choisi ne suffisent pas.
|Dispositif|Repère pratique
|Sauvegarde de justice|Protection temporaire. La personne conserve en principe l’exercice de ses droits, sauf actes confiés à un mandataire spécial.
|Curatelle|Assistance dans les actes prévus par la mesure. L’étendue de l’assistance varie.
|Tutelle|Représentation dans les domaines prévus par le jugement. Vérifier les actes laissés à la personne.
|Habilitation familiale|Un proche peut être habilité à assister ou représenter la personne dans les limites fixées par le juge.
Vérifier le jugement, son actualité et son champ. La gestion des biens ne confère pas d’emblée un pouvoir en matière de santé. En cas de représentation relative à la personne, rechercher son propre consentement si elle peut exprimer sa volonté, avec assistance si nécessaire. Si elle ne le peut pas, la personne chargée de la mesure donne l’autorisation requise en tenant compte de son avis. En cas de désaccord, suivre les dispositions légales relatives à l’intervention du juge et à l’urgence.
# Protéger sans isoler
Préciser avec le patient les informations qu’il accepte de partager et leurs destinataires. Respecter le secret professionnel et les conditions du partage des informations nécessaires à la coordination. En présence de signes de maltraitance, proposer un entretien confidentiel, évaluer la sécurité immédiate, soigner les lésions et consigner des faits objectivables avec les propos recueillis.
Organiser la protection avec les professionnels compétents et appliquer les règles de signalement adaptées à la gravité et à la capacité de la personne à se protéger. La transmission de fin d’entretien précise le choix, les personnes consultées, les alternatives proposées et les circonstances qui feront réouvrir la discussion.
`);

 chapitre(5,'Vision, audition et maintien de l’autonomie','Acuité, champ visuel, presbyacousie et urgences sensorielles',
 'La vision et l’audition permettent de reconnaître un danger, d’échanger et de maintenir des activités complexes. Leur altération peut passer pour un trouble de l’attention, un manque d’intérêt ou une perte de mémoire. Une baisse récente ou asymétrique demande d’abord d’en préciser le mécanisme et l’urgence.',`
# Comment une déficience devient un handicap
Lire une ordonnance suppose de distinguer les lettres, de balayer la ligne du regard et de comprendre les mots. Traverser une rue demande aussi de détecter un mouvement en périphérie, d’apprécier les distances et de localiser un bruit. Une mesure d’acuité de loin, même correcte, ne résume donc pas les capacités nécessaires au quotidien.
L’interrogatoire recherche les activités abandonnées et les circonstances dans lesquelles surviennent les difficultés. L’éblouissement nocturne, la pénombre et le bruit de fond révèlent souvent un déficit compensé dans un bureau bien éclairé et silencieux. Lorsque les deux sens sont atteints, la personne ne peut plus s’aider autant des mouvements du visage pour comprendre la parole.
Chez une personne hospitalisée, le retrait des lunettes et des appareils auditifs ajoute une privation de repères au changement de lieu. Le risque d’erreur de traitement, de chute, de retrait social et de confusion justifie de rétablir les aides dès l’accueil.
# Caractériser une baisse de vision
Préciser le début, la vitesse d’installation, la douleur, la rougeur et la présence de phénomènes lumineux. Faire décrire la zone atteinte en cachant un œil puis l’autre. Distinguer une baisse de netteté, une déformation, une tache fixe, une perte d’une moitié du champ visuel et une vision double. Une atteinte d’un seul œil peut rester longtemps méconnue si l’autre voit bien.
L’examen commence avec les lunettes adaptées, nettoyées et correctement positionnées. Tester séparément la vision de loin et la lecture de près, puis la fonction binoculaire. Examiner les pupilles, les mouvements oculaires et le champ visuel par confrontation. Un dépistage normal au lit laisse persister certaines atteintes rétiniennes et glaucomateuses.
|Atteinte|Mécanisme et retentissement typiques
|Presbytie|La perte d’accommodation gêne la lecture de près. Une correction adaptée à la distance de travail améliore la netteté.
|Cataracte|L’opacification du cristallin entraîne une baisse progressive et indolore, un éblouissement et une diminution des contrastes.
|DMLA|La macula assure la vision centrale fine. Son atteinte déforme les lignes et gêne la reconnaissance des visages ou la lecture.
|Glaucome chronique|La neuropathie optique peut longtemps évoluer à bas bruit. Les déficits du champ visuel précèdent parfois la baisse d’acuité centrale.
@figure
# Des symptômes au délai d’intervention
Une baisse brutale de vision, même transitoire et indolore, peut traduire une ischémie rétinienne ou cérébrale. Dater le dernier moment où la vision était normale, rechercher les signes neurologiques associés et organiser immédiatement l’évaluation urgente. Un déficit brutal évocateur d’un accident vasculaire impose l’appel au 15 ou au 112 en France.
- Un voile noir avec perte d’une partie du champ visuel impose un examen ophtalmologique dans la journée pour éliminer un décollement de rétine. Éclairs et corps flottants récents nécessitent également un avis rapide.
- Un œil rouge très douloureux avec baisse de vision, halos, céphalées ou vomissements fait notamment craindre une fermeture aiguë de l’angle. L’évaluation est immédiate.
- Après 50 ans, l’association de symptômes visuels, de céphalées récentes, d’une douleur à la mastication ou d’une sensibilité du cuir chevelu fait suspecter une artérite à cellules géantes. L’urgence thérapeutique vise à préserver la vision restante.
En dehors de ces urgences, la perception récente de lignes ondulées, appelée **métamorphopsie**, ou une nouvelle tache centrale justifie un examen ophtalmologique en moins d’une semaine en cas de suspicion de DMLA. Le fond d’œil et la tomographie en cohérence optique caractérisent la lésion. Le dépistage à domicile sur une grille, œil par œil, ne doit pas retarder la consultation.
# Audition et intelligibilité de la parole
Le son traverse le conduit, le tympan et la chaîne des osselets avant d’être converti en message nerveux par la cochlée. Une surdité de transmission peut être due à un bouchon de cérumen ou à une atteinte de l’oreille moyenne. Une atteinte de perception concerne la cochlée ou les voies auditives.
La **presbyacousie** est une surdité de perception habituellement bilatérale, progressive, plus marquée sur les fréquences aiguës. Les consonnes deviennent difficiles à différencier. Le patient entend qu’on lui parle et peut pourtant confondre deux mots, particulièrement quand plusieurs personnes parlent à la fois.
Préciser la latéralité, l’ancienneté, les acouphènes, vertiges ou douleurs, les expositions sonores et les médicaments potentiellement ototoxiques. L’otoscopie recherche un obstacle ou une anomalie tympanique. L’audiométrie tonale mesure les seuils en conduction aérienne et osseuse. L’audiométrie vocale apprécie la compréhension des mots et contribue au choix de l’appareillage.
!Une surdité soudaine, notamment unilatérale, relève d’une consultation ORL en urgence ou des urgences hospitalières si l’accès direct est impossible. La sensation d’oreille bouchée ne permet pas de conclure à un bouchon.
# Adapter les soins et l’environnement
Se placer face à la personne, à hauteur du regard, avec le visage bien éclairé. Réduire les bruits de fond, articuler à un rythme naturel et reformuler le message si un mot reste incompris. Pour une consigne importante, demander à la personne de décrire ce qu’elle fera une fois rentrée.
Améliorer l’éclairage sans créer de reflets, contraster les marches, dégager les passages et proposer des caractères agrandis. Pour les médicaments, employer une organisation stable qui reste utilisable même si la couleur ou la présentation change. Tester l’ouverture des emballages et la lecture des doses.
# Évaluer le bénéfice réel
Traiter les causes accessibles, adresser à l’ophtalmologiste ou à l’ORL, et associer au besoin une réadaptation basse vision, une aide auditive ou des aides techniques. Contrôler le confort et la capacité à mettre, nettoyer et recharger l’appareil. Prévoir qui assure cet entretien si la dextérité diminue.
À distance, vérifier une activité choisie avec la personne, telle que suivre une conversation de groupe, lire un courrier ou reconnaître les marches de l’escalier. Si les difficultés persistent après correction sensorielle, reprendre l’évaluation cognitive et thymique dans des conditions adaptées.
`);
 chapitre(6,'Ostéoporose et fractures de fragilité','Densité osseuse, fracture de hanche, bilan et prévention secondaire',
 'L’ostéoporose réduit la résistance de l’os. Une chute de sa hauteur, parfois un effort banal sur une vertèbre fragile, peut suffire à provoquer une fracture. Le traitement d’une première fracture associe la réparation de la lésion, la récupération de la mobilité et la prévention de la suivante.',`
# Remodelage osseux et résistance
L’os se renouvelle en permanence. Les ostéoclastes résorbent localement le tissu ancien, puis les ostéoblastes élaborent une matrice qui se minéralise. Si la quantité formée reste inférieure à la quantité résorbée au fil des cycles, les travées s’amincissent, certaines connexions disparaissent et la corticale devient plus poreuse. La carence estrogénique accélère ce déséquilibre après la ménopause.
@figure
La résistance dépend à la fois de la quantité de tissu et de son organisation. Une densité modérément abaissée peut ainsi s’accompagner d’un risque élevé à un âge avancé, surtout après une première fracture. La perte de force musculaire majore en parallèle la probabilité de chute et diminue la capacité à en amortir le choc.
# Découverte clinique
L’ostéoporose peut rester silencieuse jusqu’à la fracture. Une douleur dorsale brutale après un mouvement ordinaire, une diminution de taille documentée ou une cyphose nouvelle font rechercher une fracture vertébrale. Plusieurs fractures passent inaperçues si l’on attribue la douleur à des troubles dégénératifs préexistants.
Préciser l’énergie du traumatisme, les fractures antérieures, les chutes et les antécédents familiaux de fracture de hanche. Rechercher un faible poids, une perte pondérale, une immobilisation, un tabagisme, une consommation excessive d’alcool et une corticothérapie générale prolongée. Chez l’homme, explorer également un hypogonadisme selon le contexte.
!Une douleur de repos persistante, une altération générale, une hypercalcémie ou une anomalie osseuse focale nécessitent d’écarter une lésion tumorale ou une autre cause de fragilité. Des signes neurologiques associés à une douleur rachidienne imposent une évaluation urgente.
# Fracture de l’extrémité supérieure du fémur
Une douleur inguinale après une chute et une incapacité à prendre appui sont évocatrices. Le raccourcissement et la rotation externe du membre sont fréquents dans les formes déplacées. Une fracture engrenée peut permettre quelques pas. Éviter la remise en charge pour tester la marche.
Évaluer l’état général et les lésions associées, soulager la douleur sans attendre les radiographies, documenter la circulation et la sensibilité distales. Relever les antithrombotiques, leur dernière prise et la fonction rénale. Recueillir l’autonomie et la cognition habituelles pour préparer les soins.
Les clichés du bassin et de la hanche sont la première étape. Si le doute persiste malgré des clichés normaux de qualité, demander une IRM. Un scanner est une alternative lorsque l’IRM est contre-indiquée ou indisponible dans les 24 heures. Une discordance persistante requiert un nouvel avis.
Le type de fracture et son déplacement, l’état antérieur et le projet du patient guident le choix entre ostéosynthèse et arthroplastie. Une organisation orthogériatrique vise une chirurgie précoce, si possible dans les **24 à 48 heures** chez une personne stable. Corriger rapidement les problèmes réversibles qui compromettent l’anesthésie.
# Ostéodensitométrie et risque individuel
L’absorptiométrie biphotonique à rayons X, ou DXA, mesure la densité minérale osseuse au rachis lombaire et au fémur proximal. Le T-score exprime l’écart, en écarts-types, par rapport à la moyenne d’adultes jeunes. Les catégories ci-dessous s’appliquent à la femme ménopausée et à l’homme à partir de 50 ans, sur des sites interprétables.
|T-score|Interprétation densitométrique
|Supérieur ou égal à −1|Densité dans la zone normale
|Entre −1 et −2,5, bornes exclues|Densité abaissée ou ostéopénie
|Inférieur ou égal à −2,5|Ostéoporose
L’arthrose lombaire et certains tassements peuvent surestimer la densité mesurée. Confronter les valeurs aux images, vérifier les vertèbres exclues et examiner les résultats fémoraux. Une fracture récente de hanche ou d’une vertèbre signale déjà un haut risque de nouvelle fracture.
L’outil FRAX estime à dix ans les probabilités de fracture majeure et de hanche. Il peut préciser une décision incertaine. Tenir compte séparément de la répétition des chutes et de la date des fractures, que le calcul standard restitue imparfaitement.
# Recherche d’une cause et préparation du traitement
Examiner les apports alimentaires, les signes de malabsorption, les comorbidités endocriniennes et les médicaments. Le bilan s’oriente notamment sur la numération, la calcémie interprétée avec l’albuminémie, la phosphatémie, les phosphatases alcalines, la fonction rénale et la vitamine D. Poursuivre selon les anomalies par une exploration parathyroïdienne, thyroïdienne ou la recherche d’un composant monoclonal.
Un défaut de minéralisation, comme une ostéomalacie carentielle, relève d’une correction spécifique. En cas d’insuffisance rénale avancée, discuter le trouble minéral et osseux avec le néphrologue avant de choisir un antirésorbeur.
# Prévention des récidives
Apporter suffisamment de protéines et de calcium, en privilégiant l’alimentation. Corriger les carences en vitamine D et toute hypocalcémie avant un traitement antirésorbeur. Organiser renforcement musculaire, travail de l’équilibre, examen visuel et sécurisation du logement.
- **Bisphosphonates.** Vérifier les limites rénales propres au produit et l’état buccodentaire. Une forme orale courante se prend à jeun avec de l’eau plate, en restant redressé pendant le délai indiqué. Des troubles de déglutition ou l’impossibilité de rester assis orientent vers une autre solution.
- **Dénosumab.** En seconde intention dans les indications retenues en France, programmer chaque injection et surveiller la calcémie selon le risque. Prévoir un relais par bisphosphonate à l’interruption avec le prescripteur, en raison du rebond de résorption et du risque de fractures vertébrales multiples.
- **Traitement ostéoformateur.** Un risque très élevé, notamment plusieurs fractures vertébrales, justifie de discuter une séquence spécialisée suivie d’un traitement qui maintient le gain osseux.
# Retour à la mobilité
Après la chirurgie, réévaluer douleur, vigilance, nutrition, transit, risque thromboembolique et points d’appui. Engager rapidement les transferts et la marche selon les consignes d’appui. Comparer les possibilités de lever, de toilette et de déplacement à l’état antérieur.
La lettre de sortie précise qui organise le bilan osseux, qui prescrit et surveille le traitement, les aides nécessaires et la date du contrôle. Une fracture sous traitement conduit à revoir sa prise effective, sa durée, le risque de chute et les causes secondaires.
`);
 chapitre(7,'Arthrose et douleur articulaire','Diagnostic clinique, articulation chaude, activité et traitement antalgique',
 'L’arthrose atteint l’ensemble de l’articulation. La dégradation du cartilage, le remodelage de l’os sous-chondral, les épisodes de synovite et les modifications des muscles voisins participent à la perte de fonction. L’intensité de la douleur varie beaucoup à lésions radiologiques comparables.',`
# Douleur mécanique et inflammation
Le cartilage normal amortit les contraintes et facilite le glissement des surfaces articulaires. Sa dégradation modifie la transmission des charges. L’os sous-chondral, la capsule et la membrane synoviale sont innervés et peuvent devenir douloureux. Un déficit de force ou un trouble de l’axe du membre augmente certaines contraintes. La diminution des déplacements entretient le déficit musculaire.
Une douleur dite **mécanique** apparaît ou s’accentue à la marche, dans les escaliers ou après une longue activité. Elle s’améliore souvent au repos. La raideur après une immobilité est généralement brève. Un épanchement lors d’une poussée peut perturber le sommeil et prolonger le dérouillage. Toujours décrire ce qui a changé par rapport au rythme habituel.
# Sièges et retentissement
|Localisation|Signes qui orientent|Fonctions à explorer
|Hanche|Douleur de l’aine, irradiant parfois jusqu’au genou, limitation douloureuse de la rotation interne|Enfiler une chaussette, monter dans une voiture, se lever d’un siège
|Genou|Douleur de l’interligne ou en avant de la rotule, crépitations, limitation de flexion ou défaut d’extension|Se relever, descendre un escalier, marcher dehors
|Base du pouce|Douleur à la pince, déformation progressive possible|Tourner une clé, ouvrir un conditionnement, utiliser les couverts
|Doigts|Nodosités osseuses des articulations interphalangiennes, limitation parfois peu douloureuse|Fermer les boutons, manipuler les comprimés, écrire
Observer la marche et les transferts si la mise en charge est sûre. Comparer les côtés, l’axe et le volume des articulations. Rechercher une chaleur, un épanchement et une douleur à la mobilisation passive. Une douleur surtout reproduite contre résistance peut provenir d’un tendon. Examiner la hanche devant une gonalgie insuffisamment expliquée par l’examen du genou.
# Quand une articulation change brutalement
@figure
Une monoarthrite aiguë douloureuse, chaude, gonflée ou très limitée impose d’évoquer une **arthrite septique**, y compris sur une arthrose déjà connue. Fièvre et syndrome inflammatoire peuvent manquer au début. Rechercher une porte d’entrée, une chirurgie ou une infiltration récente, un diabète et une immunodépression. Une prothèse nécessite une filière spécialisée.
Évaluer immédiatement la tolérance générale. S’il existe un sepsis, organiser la prise en charge urgente et l’antibiothérapie sans retard évitable. Lorsque l’état est stable, effectuer rapidement les prélèvements avant l’antibiothérapie. La ponction articulaire, en asepsie, permet l’analyse bactériologique, la numération avec formule et la recherche de cristaux. Des hémocultures sont indiquées notamment en cas de fièvre ou de suspicion de bactériémie.
Les cristaux d’urate ou de pyrophosphate de calcium peuvent expliquer une crise aiguë. **La présence de cristaux n’exclut pas une infection associée.** Un examen direct négatif ne l’élimine pas non plus. Interpréter le liquide, les cultures et l’évolution avec l’équipe spécialisée. Une infection confirmée relève d’un drainage adapté et d’une antibiothérapie ciblée.
!Différer une infiltration de corticoïde tant que l’infection reste plausible. Après une chute avec impotence, rechercher en priorité une fracture, notamment une fracture de hanche se manifestant au genou.
# Place de l’imagerie
Une présentation évocatrice se reconnaît à l’interrogatoire et à l’examen. En cas de gonalgie nécessitant une imagerie, commencer habituellement par des radiographies standard, en charge si c’est possible et indiqué. Le pincement de l’interligne traduit indirectement la perte de cartilage. Ostéophytes, condensation sous-chondrale et géodes complètent le tableau.
Si l’arthrose radiologique correspond à la clinique, l’IRM n’apporte généralement rien au choix du traitement initial. Réserver les examens supplémentaires aux discordances, aux complications et aux diagnostics alternatifs. Une douleur intense d’apparition récente avec radiographies peu contributives peut notamment correspondre à une fracture sous-chondrale par insuffisance.
# Réadaptation et autonomie
Construire le programme à partir d’une activité limitée que la personne souhaite récupérer. Le renforcement, l’entretien des amplitudes et l’endurance contribuent ensemble au résultat. Pour un genou douloureux, travailler le quadriceps et les muscles de la hanche, puis les transferts et la marche. Augmenter progressivement la charge et la durée. Prévenir qu’une gêne initiale est possible et adapter l’exercice si elle persiste.
- Fractionner les déplacements difficiles en gardant une activité régulière. Lors d’une poussée, réduire provisoirement la charge et maintenir les mouvements tolérés.
- Ajuster la canne en hauteur et enseigner son utilisation, habituellement du côté opposé au membre douloureux. Évaluer les chaussures, les escaliers et les sièges trop bas.
- Discuter une aide technique pour les tâches manuelles et une orthèse selon la localisation. En cas de surcharge pondérale, individualiser les objectifs en protégeant les apports et la masse musculaire.
# Médicaments et gestes locaux
Le soulagement doit faciliter la mobilisation. Pour le genou, un anti-inflammatoire non stéroïdien local peut être proposé après vérification des contre-indications, sur peau saine. Si une voie générale est envisagée, apprécier les risques rénal, digestif et cardiovasculaire ainsi que les interactions. Prudence particulière sous anticoagulant, diurétique ou traitement du système rénine-angiotensine.
Un essai court de paracétamol peut se discuter selon le terrain, avec contrôle du cumul des spécialités et du bénéfice. Les opioïdes forts exposent à une somnolence, à des chutes et à une dépendance pour un bénéfice chronique souvent limité dans cette indication. Une infiltration intra-articulaire de corticoïde peut apporter un soulagement temporaire dans certaines poussées évaluées.
# Indication chirurgicale et suivi
Si la douleur et le handicap restent importants malgré une prise en charge adaptée ou mal tolérée, discuter un avis chirurgical. L’âge seul ne suffit pas à écarter une arthroplastie. Évaluer la fragilité, les préférences, le risque opératoire, les possibilités de rééducation et l’organisation du retour.
Mesurer l’évolution par un indicateur simple choisi avec la personne, comme la distance parcourue, l’autonomie à la toilette ou la fréquence des réveils. Une aggravation rapide modifie à la fois le diagnostic à envisager et le programme de soins.
`);
 chapitre(8,'Évaluer et traiter la douleur','Mécanismes, échelles adaptées à la communication et sécurité des antalgiques',
 'La douleur est une expérience personnelle. Le changement de comportement pendant les soins peut être sa première manifestation. Le traitement vise un soulagement que la personne juge utile dans sa vie quotidienne, avec le meilleur niveau d’éveil et de mobilité possible.',`
# Reconnaître la douleur
Demander d’abord à la personne ce qu’elle ressent, y compris si elle présente un trouble neurocognitif. S’installer face à elle, vérifier les aides auditives et les lunettes, employer son vocabulaire et lui laisser le temps de répondre. Présenter une seule question à la fois. Une personne incapable de situer une intensité sur une réglette peut parfois choisir entre « faible », « moyenne » et « forte ».
Rechercher les douleurs au repos, à la marche, à l’habillage, à la toilette, au changement de pansement et pendant la nuit. Un refus de lever, un agrippement, un repli ou une agitation apparus récemment doivent faire rechercher une douleur. L’entourage et les soignants permettent de dater un changement d’expression, de posture ou de sommeil.
# Décrire et rechercher la cause
Préciser le début, le siège, les irradiations, le rythme et les facteurs qui déclenchent ou calment la douleur. Noter les médicaments déjà essayés, l’heure des dernières prises, leur efficacité et les effets indésirables. Rechercher un retentissement sur l’alimentation, le moral, la concentration et la participation aux soins.
|Mécanisme dominant|Indices à recueillir
|Nociceptif somatique|Douleur localisée, reproduite par l’appui, la palpation ou un mouvement. Rechercher une fracture, une arthrite, une lésion cutanée.
|Nociceptif viscéral|Douleur parfois mal localisée, crampes ou pesanteur. Examiner notamment l’abdomen, la vessie et le transit.
|Neuropathique|Décharges électriques, brûlures, fourmillements ou douleur au simple effleurement dans un territoire cohérent avec une atteinte nerveuse.
|Mixte|Plusieurs mécanismes coexistent. Une même zone peut associer douleur mécanique et atteinte neurologique.
Pour une douleur neuropathique suspectée, réaliser un examen sensitif et comparer les côtés. Une hypoesthésie peut coexister avec une allodynie, c’est-à-dire une douleur déclenchée par un stimulus habituellement indolore. Le **DN4** complet associe interrogatoire et examen. Un score d’au moins **4 sur 10** soutient cette hypothèse. Il reste à identifier la lésion en cause.
Une douleur brutale ou inhabituelle, notamment thoracique, abdominale ou associée à un déficit neurologique, doit être évaluée en urgence. Mener l’enquête diagnostique et le soulagement en parallèle.
# Choisir et interpréter une échelle
|Capacité et contexte|Méthode|Lecture
|Autoévaluation possible|Échelle numérique de 0 à 10, verbale simple ou visuelle analogique si comprise|Faire préciser ce que représentent les extrêmes, puis conserver la méthode comprise.
|Douleur aiguë, autoévaluation impossible|ALGOPLUS, observation de cinq groupes de comportements|À partir de 2 sur 5, prendre en charge une douleur probable et la réévaluer.
|Douleur persistante, communication très limitée|DOLOPLUS, dix items cotés de 0 à 3 avec une équipe qui connaît la personne|À partir de 5 sur 30, la douleur est probable. Confronter l’évolution au contexte.
L’hétéroévaluation nécessite une observation attentive. Examiner les mimiques et le regard, écouter les plaintes, observer les mouvements de protection et les modifications de comportement. Une absence de plainte audible sous sédatif peut coexister avec une douleur importante. Devant un score faible discordant avec la clinique, renouveler l’examen et envisager un essai antalgique surveillé.
@figure
# Prévenir la douleur provoquée par les soins
Distinguer la douleur présente toute la journée et les pics prévisibles. Une mobilisation d’un membre blessé, une réfection de pansement ou un transfert mal préparé peuvent provoquer des accès brefs mais intenses. Planifier le geste au moment de l’effet antalgique attendu pour la voie utilisée. Convenir d’un signal de pause si la communication le permet.
Installer confortablement, soutenir le membre, anticiper le matériel, travailler à deux si nécessaire et respecter le rythme de la personne. Traiter un globe, soulager un point d’appui, corriger une orthèse ou aménager un transfert peut avoir plus d’effet sur la douleur qu’une augmentation répétée de dose.
# Adapter les traitements
- **Paracétamol.** Additionner les quantités de toutes les spécialités, y compris les associations. Adapter la limite quotidienne au poids, à l’état nutritionnel, à l’alcool, aux fonctions hépatique et rénale et au produit utilisé. Documenter le bénéfice obtenu.
- **Anti-inflammatoires.** Préciser le bénéfice attendu, vérifier les contre-indications, les anticoagulants et le risque de déshydratation. L’association à un diurétique et à un inhibiteur du système rénine-angiotensine peut précipiter une insuffisance rénale aiguë.
- **Douleur neuropathique.** Selon la localisation, envisager une approche locale ou un traitement spécifique. Introduire progressivement, ajuster à la fonction rénale et surveiller vertiges, confusion, œdèmes et chutes. Tenir compte de la charge anticholinergique et des associations sédatives.
- **Opioïdes.** Une douleur intense peut justifier une titration adaptée à l’exposition antérieure. Individualiser voie, molécule et intervalles. La morphine a des métabolites actifs qui s’accumulent en cas d’insuffisance rénale. Un patch de fentanyl ne convient pas à la titration d’une douleur aiguë chez un patient naïf d’opioïdes.
# Surveiller les opioïdes
Évaluer l’éveil, la fréquence et la qualité de la respiration avant et après une modification. Rechercher nausées, rétention urinaire, confusion et instabilité. Prévenir la constipation dès l’introduction d’un traitement régulier, généralement par un laxatif adapté, et surveiller le transit. Limiter les autres dépresseurs du système nerveux central.
!Une somnolence anormale avec difficulté à réveiller la personne et une respiration ralentie ou superficielle évoquent un surdosage. Suspendre l’administration, appeler immédiatement les secours, soutenir la ventilation et administrer de la naloxone selon le protocole. Une récidive est possible après l’amélioration initiale.
# Réévaluer et transmettre
Inscrire l’échelle, le score, les circonstances de mesure, l’action, l’heure et le prochain contrôle. Reprendre la même activité dans des conditions comparables si elle est sûre. Une intensité plus faible au repos ne renseigne pas sur la tolérance d’un transfert.
Si la douleur persiste, revoir la cause, le mécanisme, le délai d’action et les prises réelles. Comparer le gain fonctionnel aux effets indésirables. Anticiper la diminution du traitement quand l’épisode se résout et organiser, en cas d’exposition prolongée, une décroissance concertée.
`);
 chapitre(9,'Troubles neurocognitifs','Déclin cognitif, retentissement fonctionnel, orientation étiologique et accompagnement',
 'Un trouble neurocognitif correspond à un déclin acquis touchant un ou plusieurs domaines de la cognition. Sa qualification repose sur le changement par rapport au fonctionnement antérieur et sur ses conséquences concrètes dans la vie de la personne.',`
# Du symptôme à la perte d’indépendance
Les capacités concernées incluent l’attention, la mémoire et l’apprentissage, le langage, la planification, les gestes, les fonctions visuospatiales et l’adaptation sociale. Une difficulté à trouver un mot n’a pas la même signification qu’un oubli répété d’événements récents ou une désorientation dans un quartier familier.
Une plainte subjective mérite d’être entendue même si le premier examen est rassurant. Une atteinte objectivée avec maintien de l’indépendance, au prix d’efforts ou de stratégies nouvelles, oriente vers un **trouble neurocognitif léger**. Lorsque l’atteinte cognitive impose une aide pour des tâches auparavant maîtrisées, le trouble peut être **majeur**. La toilette et l’alimentation peuvent encore rester autonomes.
Reconstituer qui préparait les repas, réglait les factures et gérait les médicaments avant le déclin. Distinguer une tâche jamais apprise d’une compétence perdue. Identifier le motif de l’aide. Une personne peut avoir cessé de remplir son pilulier à cause d’une mauvaise vision ou d’une arthrose des doigts.
# Chronologie et signes d’urgence
@figure
Une inattention récente, une fluctuation sur la journée ou un changement de vigilance imposent la recherche d’un syndrome confusionnel, fréquent sur un trouble préexistant. Une modification brutale avec aphasie ou déficit moteur oriente en urgence vers la filière neurovasculaire. Une évolution sur quelques semaines, des crises épileptiques ou des anomalies neurologiques nouvelles nécessitent un avis spécialisé rapide.
Une apparition progressive sur des mois ou des années est plus compatible avec une affection neurodégénérative. Des paliers après des événements vasculaires, un ralentissement et un trouble de la marche peuvent orienter vers une participation vasculaire. Les causes mixtes deviennent fréquentes avec l’âge.
# Consultation initiale
S’adresser directement à la personne. Demander son accord pour compléter le récit avec un proche. Recueillir des exemples datés, la fréquence des erreurs, les compensations et le point de vue de chacun. Une anosognosie peut limiter la perception des troubles par le patient. Un proche épuisé peut aussi avoir besoin d’un temps d’échange propre.
- Préciser langue, scolarité, activités antérieures et mode de vie. Vérifier la perception visuelle et auditive avant un examen cognitif.
- Rechercher dépression, trouble du sommeil, alcool, douleur, pertes de poids, traumatisme et maladies vasculaires. Examiner les médicaments, y compris les sédatifs et anticholinergiques achetés sans ordonnance.
- Examiner vigilance, langage, motricité, tonus, coordination, marche et signes focaux. Évaluer les activités instrumentales, comme les courses, les transports, les finances et la préparation des prises.
# Épreuves cognitives
Un test global comme le MMSE ou le MoCA, utilisé dans les conditions prévues pour sa version, décrit un niveau de performance et aide au suivi. Le score doit être interprété en fonction du contexte. Une forte réserve cognitive peut masquer un déclin débutant. Une fatigue aiguë, une langue mal maîtrisée ou un déficit sensoriel peuvent abaisser artificiellement la performance.
Analyser les erreurs. Une information qui n’a pas été correctement enregistrée ne permet pas de juger sa conservation. Après un encodage contrôlé, comparer le rappel spontané à l’aide apportée par des indices. Explorer également orientation, flexibilité mentale, réalisation de gestes appris et organisation spatiale. En cas de discordance ou de présentation atypique, demander un bilan neuropsychologique adapté.
!Un score isolé ne détermine ni la cause du trouble, ni la capacité à consentir, ni la possibilité de rester à domicile. Ces décisions demandent des évaluations spécifiques.
# Profils cliniques
|Profil évocateur|Éléments d’orientation
|Maladie d’Alzheimer dans sa forme amnésique|Apprentissage de faits nouveaux difficile, rappel différé perturbé malgré les indices, extension progressive à d’autres domaines.
|Atteinte vasculaire|Ralentissement, difficultés exécutives, troubles de la marche, lien temporel ou anatomique avec des lésions vasculaires.
|Maladie à corps de Lewy|Fluctuations cognitives, hallucinations visuelles élaborées, trouble du comportement en sommeil paradoxal, signes parkinsoniens spontanés. Sensibilité possible aux neuroleptiques.
|Dégénérescence frontotemporale|Modification précoce des conduites sociales, apathie ou désinhibition, perte d’empathie ou atteinte prédominante du langage selon la forme.
Ces regroupements orientent le bilan. Une hallucination nouvelle peut aussi relever d’une confusion, d’une iatrogénie ou d’un trouble visuel. Une dépression peut altérer les performances et coexister avec une maladie neurologique.
# Explorations et diagnostic
Orienter le bilan biologique vers les causes générales associées ou accessibles à un traitement. Il comprend habituellement numération, ionogramme, glycémie, calcémie, fonction rénale et TSH. Compléter selon le contexte par exemple par la vitamine B12, les folates et un bilan hépatique. Corriger les anomalies puis réexaminer l’évolution.
Une imagerie cérébrale structurelle, préférentiellement une IRM quand elle est réalisable, recherche des lésions vasculaires, une collection sous-durale, une tumeur, une hydrocéphalie et la distribution d’une éventuelle atrophie. L’interprétation doit rester clinique. La consultation mémoire précise le diagnostic et discute la place de biomarqueurs si leur résultat peut modifier la prise en charge.
# Annonce et projet de vie
Adapter l’information au souhait et à la compréhension de la personne. Prévoir un second rendez-vous avec un résumé écrit et les coordonnées utiles. Discuter tôt des priorités, de la personne de confiance et des souhaits pour l’avenir. Préserver les capacités de choix et les activités valorisantes.
Sécuriser médicaments, cuisine, déplacements, conduite et gestion administrative par des mesures adaptées au risque réel. Traiter les facteurs vasculaires, soutenir l’activité physique et sociale et corriger les déficits sensoriels. En cas de trouble du comportement, rechercher d’abord douleur, besoin non satisfait, infection, médicament ou changement du milieu.
Réévaluer régulièrement autonomie, poids, chutes, humeur, traitements, sécurité et charge de l’aidant. Proposer des temps de répit et un relais de proximité. Un changement soudain entre deux consultations fait reprendre le raisonnement aigu.
`);
 chapitre(10,'Dépression chez la personne âgée','Repérage, risque suicidaire, diagnostic différentiel et suivi du traitement',
 'Un épisode dépressif associe des symptômes affectifs, cognitifs et physiques qui rompent avec le fonctionnement habituel. La tristesse peut rester au second plan derrière des douleurs, une fatigue, une perte d’appétit ou l’abandon d’activités auparavant appréciées.',`
# Présentations fréquentes
Au cours d’un entretien, préciser ce que la personne a cessé de faire et ce qu’elle ressent encore lorsqu’elle participe à une activité. Une limitation motrice, un manque d’initiative et une disparition du plaisir appellent des réponses différentes. L’**anhédonie** désigne la réduction du plaisir ou de l’intérêt. Le patient peut la décrire plus facilement qu’une humeur triste.
Rechercher irritabilité, anxiété, sentiment d’inutilité, culpabilité, ralentissement, troubles du sommeil, baisse de libido et difficultés de concentration. La personne peut consulter pour sa mémoire, redouter une maladie grave ou multiplier les appels somatiques. Évaluer toute plainte physique sans la disqualifier du fait de l’humeur.
@figure
# Reconnaître un épisode dépressif
Recueillir la date des premiers signes et leur présence au cours de la journée. Les manifestations s’installent classiquement pendant **au moins deux semaines**, presque tous les jours, avec une souffrance ou un retentissement significatif. Dater l’arrêt des sorties, la réduction des repas et les difficultés de toilette ou de prise des traitements.
Dans les critères du DSM-5, au moins cinq symptômes parmi neuf doivent être présents pendant le même épisode, avec au moins une humeur dépressive ou une diminution marquée d’intérêt ou de plaisir. Les autres domaines sont les variations d’appétit ou de poids, le sommeil, le comportement psychomoteur, l’énergie, la dévalorisation ou culpabilité, la concentration ou décision et les pensées de mort ou de suicide.
Préciser l’intensité, la récurrence, les antécédents familiaux et les traitements déjà efficaces. Rechercher une période antérieure d’exaltation ou d’irritabilité inhabituelle, de besoin de sommeil diminué, d’accélération de la pensée et d’activités excessives. Une suspicion de bipolarité modifie la stratégie thérapeutique.
!La durée de deux semaines sert au diagnostic de l’épisode constitué. Une mise en danger, des idées suicidaires ou un refus de boire nécessitent d’intervenir dès leur découverte.
# Exploration du risque suicidaire
Poser des questions directes avec calme et sans jugement. Partir d’un souhait de ne plus se réveiller et préciser s’il existe des pensées de se donner la mort. Évaluer leur fréquence, le caractère envahissant, l’intention actuelle, les préparatifs, l’accès à un moyen et l’échéance envisagée. Rechercher un geste récent ou un antécédent de tentative.
|Domaine|Éléments qui influencent la décision
|Danger actuel|Intention déterminée, préparation récente, accès à un moyen, perte de contrôle, épisode délirant ou intoxication.
|Vulnérabilité|Antécédents, douleur persistante, maladie grave, deuil, isolement, alcool, sentiment d’être une charge.
|Appuis disponibles|Proche présent et fiable, lien thérapeutique, capacité à demander de l’aide, projet qui compte pour la personne.
Un élément protecteur isolé ne neutralise pas une intention immédiate. En cas de danger imminent, rester avec la personne ou organiser une présence continue, réduire l’accès aux moyens dangereux sans se mettre en danger, appeler le **15 ou le 112** en France et assurer un relais médical effectif. Un geste déjà réalisé impose une évaluation somatique urgente.
Le **3114**, numéro national de prévention du suicide, est gratuit en France, accessible jour et nuit aux personnes concernées, aux proches et aux professionnels. En l’absence de péril immédiat, établir un plan de sécurité comprenant signes d’alerte, appuis mobilisables, contacts et prochain rendez-vous. Réévaluer le risque à chaque changement.
# Diagnostic différentiel
Un deuil comporte souvent des vagues de tristesse liées aux souvenirs, avec des moments de répit. Un épisode dépressif peut s’y ajouter. La dévalorisation persistante, le désespoir et l’atteinte diffuse du fonctionnement justifient une exploration particulière. L’apathie désigne une baisse de motivation qui peut survenir sans tristesse dans une maladie neurologique.
Une fluctuation de l’attention et une modification aiguë de vigilance évoquent une confusion, y compris devant un patient silencieux. Un trouble neurocognitif peut précéder, accompagner ou suivre la dépression. Recueillir l’avis d’un proche avec accord et réexaminer les capacités après amélioration thymique.
Rechercher douleur, anémie, dysthyroïdie, dénutrition, troubles du sommeil, infection et effets médicamenteux selon l’examen. Une échelle gériatrique de dépression, si elle est comprise, facilite le repérage. Le diagnostic et la décision de sécurité reposent sur l’entretien et l’évaluation clinique.
# Gravité et orientation
Une conviction inébranlable de ruine ou de culpabilité, des idées de négation d’organe, une immobilité extrême ou un arrêt des apports peuvent traduire une forme grave. Mesurer l’hydratation, le poids, les prises et la capacité à assurer les gestes essentiels. Une forme psychotique, catatonique, une complication somatique grave ou un risque suicidaire élevé justifient un avis psychiatrique urgent et souvent une hospitalisation.
# Traitement et sécurité
S’accorder sur un premier objectif atteignable. Restaurer les rythmes de sommeil et de repas, traiter la douleur, organiser des contacts choisis et proposer une activité progressive. Une psychothérapie adaptée peut notamment porter sur la reprise d’activités, la résolution de problèmes ou les pertes récentes.
Selon la sévérité et les préférences, associer un antidépresseur. Choisir la molécule après revue des effets anticholinergiques, du risque de chute, des interactions, du QT et des fonctions rénale et hépatique. Introduire avec prudence puis ajuster jusqu’à une dose efficace tolérée. Sous antidépresseur sérotoninergique, surveiller en particulier la natrémie chez une personne à risque et les saignements en cas de traitement antithrombotique.
Une forme sévère nécessitant une réponse rapide ou résistante peut conduire l’équipe spécialisée à discuter une électroconvulsivothérapie. Prévoir l’évaluation somatique et cognitive, l’information sur les bénéfices et effets indésirables et les modalités de consentement.
# Évolution et prévention des rechutes
Organiser un contact précoce pour contrôler tolérance, agitation éventuelle, idées suicidaires et prise effective. Le bénéfice thymique se juge sur plusieurs semaines, en parallèle de la reprise du sommeil, de l’appétit et des activités. Si l’amélioration reste insuffisante, vérifier le diagnostic, la durée de traitement, la dose reçue et les obstacles sociaux ou somatiques.
Après rémission, poursuivre la prise en charge pendant une phase de consolidation individualisée, plus longue en cas de récidives. Préparer avec le patient le repérage des premiers signes de rechute et toute diminution progressive du traitement.
`);
 chapitre(11,'Syndrome confusionnel','Changement aigu de l’attention, facteurs déclenchants, soins et prévention',
 'Le syndrome confusionnel, aussi appelé delirium, associe une perturbation aiguë de l’attention et de la conscience de l’environnement à d’autres modifications cognitives. Il fluctue au cours de la journée. Il impose de rechercher rapidement une maladie aiguë, une complication ou un effet médicamenteux.',`
# Une rupture avec l’état antérieur
Le renseignement le plus utile est souvent la dernière période où le patient échangeait, mangeait ou se déplaçait comme d’habitude. Interroger les proches et les professionnels qui le connaissent. Lire les observations des différentes équipes. Dater une somnolence, des propos incohérents, des erreurs inhabituelles ou une désorientation nouvelle.
Dans la forme hyperactive, une agitation, des hallucinations ou des gestes de défense attirent l’attention. Dans la forme hypoactive, la personne reste silencieuse, ouvre peu les yeux, ne termine plus ses phrases et délaisse son plateau. Les deux présentations peuvent alterner. Une accalmie lors de la visite ne suffit pas à exclure le diagnostic.
@figure
Une altération cognitive préalable augmente fortement le risque. Devant une aggravation rapide chez une personne atteinte d’une maladie d’Alzheimer, traiter en premier l’éventuelle confusion surajoutée. La sévérité du trouble cognitif chronique sera réévaluée après stabilisation.
# Vulnérabilité et précipitants
Le cerveau vieillissant avec des réserves réduites tolère moins bien une interruption du sommeil, une déshydratation ou un changement brutal d’environnement. Déficits sensoriels, fragilité, antécédent de confusion, polypathologie et dépendance augmentent la vulnérabilité. Plusieurs événements modérés peuvent ensemble déclencher le trouble.
|Famille de causes|Recherche clinique orientée
|Oxygénation et circulation|Hypoxie, hypercapnie, hypotension, arythmie, saignement, infarctus parfois peu douloureux.
|Métabolisme|Hypoglycémie, déshydratation, dysnatrémie, hypercalcémie, défaillance rénale ou hépatique.
|Agression aiguë|Infection, douleur, fracture, intervention, rétention aiguë d’urine, constipation sévère ou fécalome.
|Neurologie|Accident vasculaire, crise épileptique, hématome sous-dural, méningoencéphalite selon les signes.
|Substances|Introduction, augmentation, cumul ou interruption brutale d’un traitement. Rechercher aussi une intoxication ou un sevrage alcoolique.
# Priorités à l’arrivée
Vérifier la liberté des voies aériennes, la respiration, la saturation, le pouls, la pression, la perfusion, l’éveil, la température et la glycémie capillaire. Corriger immédiatement les détresses et prévenir la chute ou la fausse route. Rechercher un déficit focal et des signes de traumatisme, notamment sous anticoagulant.
Après la sécurisation, écouter la conversation, apprécier la capacité à soutenir l’attention et à suivre une consigne simple. Vérifier l’audition et la langue de communication. Rechercher une douleur par autoévaluation ou observation du comportement. Examiner le thorax, l’abdomen, la peau, la bouche et les membres. Une voussure sus-pubienne et des mictions par petites quantités peuvent coexister avec un globe.
# Repérage structuré
Le **4AT** explore le niveau d’éveil, quelques repères cognitifs, l’attention et la notion de changement aigu ou fluctuant. Respecter les consignes de cotation de l’outil, notamment lorsque la personne ne peut participer à certaines épreuves. L’histoire récente est indispensable à l’interprétation.
|Total du 4AT|Interprétation clinique
|0|Confusion moins probable. Elle reste possible si les renseignements manquent ou si les signes fluctuent.
|1 à 3|Trouble cognitif possible. Comparer à l’état habituel et programmer une évaluation adaptée.
|4 ou plus|Confusion possible, avec ou sans trouble cognitif préexistant. Poursuivre immédiatement l’évaluation clinique et étiologique.
Un outil positif alerte l’équipe. Le diagnostic reste clinique. Des outils adaptés comme la CAM-ICU sont préférés en réanimation. Répéter l’observation si l’état varie.
# Bilan et médicaments
Comparer l’ordonnance de ville aux administrations réelles. Repérer opioïdes, benzodiazépines, hypnotiques, médicaments anticholinergiques et toute modification de dose après dégradation rénale. Un traitement ancien peut être devenu toxique. Un arrêt involontaire d’une benzodiazépine prise quotidiennement peut aussi provoquer un sevrage.
Le bilan initial s’appuie sur l’examen et comprend souvent numération, ionogramme, créatinine, glycémie, calcémie, marqueurs inflammatoires et ECG. Compléter selon les signes par des gaz du sang, une imagerie, des cultures, une recherche de rétention ou un dosage médicamenteux. Un traumatisme crânien, des signes neurologiques ou un trouble de conscience inexpliqué orientent vers une imagerie cérébrale urgente.
!Une bactériurie isolée est fréquente chez la personne âgée. Sans signe urinaire ou systémique en faveur d’une infection, poursuivre la recherche d’autres causes de confusion et éviter une antibiothérapie réflexe.
# Soins immédiats et prévention
Expliquer chaque geste avec des phrases simples, limiter les changements d’interlocuteur, annoncer le lieu et l’heure. Favoriser lumière naturelle le jour, calme la nuit et présence rassurante d’un proche selon le souhait du patient. Remettre lunettes, appareil auditif et prothèses utiles. Regrouper les interventions nocturnes compatibles avec la sécurité.
Assurer eau et nourriture selon la vigilance et la déglutition, accompagner aux toilettes, traiter douleur et constipation, mobiliser précocement. Retirer les dispositifs devenus inutiles. Une contention peut aggraver peur, immobilité et agitation. Rechercher une solution de présence et d’aménagement avant toute mesure restrictive exceptionnelle.
# Agitation et danger immédiat
Réduire les stimulations, interrompre un soin non urgent, garder une distance sécurisante et écarter un facteur douloureux. Chercher avec la personne ce qui l’effraie. La priorité est de supprimer le déclencheur et d’éviter un dommage.
Si une détresse majeure ou un danger persiste malgré ces mesures, une prescription symptomatique brève peut se discuter après évaluation médicale. Vérifier contre-indications, QT, électrolytes, risque de fausse route et effets extrapyramidaux. Éviter notamment l’halopéridol en cas de maladie de Parkinson ou à corps de Lewy. Les benzodiazépines peuvent aggraver la confusion. Certains sevrages justifient un protocole spécifique.
# Suivi après l’épisode
Tracer l’état antérieur, les moments de fluctuation, le ou les déclencheurs, les interventions et leur effet sur l’attention, la mobilité, les apports et le sommeil. Réexaminer quotidiennement l’indication d’un traitement symptomatique. Expliquer aux proches que la récupération peut être progressive.
Si les signes persistent, reprendre l’enquête et rechercher une complication acquise depuis l’admission. À la sortie, transmettre l’épisode, le traitement effectivement poursuivi et les mesures de prévention. Organiser la réévaluation cognitive et fonctionnelle à distance.
`);
 chapitre(12,'Chutes et troubles de la marche','Urgences après une chute, station au sol, marche et prévention des récidives',
 'Une chute est un événement involontaire au cours duquel la personne se retrouve au sol ou à un niveau inférieur. Deux chutes ou plus en douze mois définissent des chutes répétées. Dès le premier épisode, une blessure, un malaise ou une incapacité à se relever justifient une enquête approfondie.',`
# Comment l’équilibre se maintient
Se lever demande une projection du tronc vers l’avant et une extension coordonnée des genoux et des hanches. Pendant la marche, le centre du corps passe d’un appui à l’autre. Vision, vestibule et proprioception informent le système nerveux de l’orientation du corps et des irrégularités du sol. Les muscles produisent les réactions nécessaires à la stabilité.
Les troubles se cumulent. Une neuropathie gêne le repérage de la position des pieds. La personne compense en les regardant, compensation moins efficace dans un couloir sombre. Une faiblesse des extenseurs et un sédatif peuvent alors limiter la réaction de rattrapage.
# Secours et recherche de lésions
Sécuriser le lieu, évaluer la réponse, les voies aériennes, la respiration, la circulation et les signes de détresse. Appeler les secours en cas d’urgence. Si une personne ne répond pas et ne respire pas normalement, alerter, débuter la réanimation et utiliser le défibrillateur disponible selon les consignes de secours.
Lorsque la personne respire, évaluer la douleur, rechercher un saignement, une déformation, un déficit neurologique et une atteinte du rachis. Adapter les premiers soins au besoin vital. En cas de fracture possible, éviter les manipulations et la remise debout, maintenir au chaud et soulager la douleur.
- **Tête.** Examiner les zones accessibles et interroger séparément sur le choc, la perte de connaissance, l’amnésie et les symptômes apparus depuis. Relever les antithrombotiques et leur dernière prise. Une peau intacte et un dialogue possible n’éliminent pas une lésion intracrânienne.
- **Bassin et membres.** Une douleur de l’aine, une rotation externe ou un raccourcissement évoquent une fracture de hanche. Vérifier la perfusion, la sensibilité et la motricité distales sans imposer de mouvement douloureux.
- **Thorax et abdomen.** Rechercher douleur, gêne respiratoire, défense ou signe d’hémorragie. L’absence de tachycardie est moins rassurante sous traitement bradycardisant.
Après un traumatisme crânien, organiser une évaluation urgente si l’état de conscience se modifie, en cas de déficit, de convulsion ou d’autres signes d’alarme. L’âge, l’amnésie, la perte de connaissance et les traitements qui modifient l’hémostase participent à l’indication d’un scanner selon le protocole.
# Reconstitution de l’épisode
@figure
Séparer le dernier contact normal, l’heure probable de la chute, la découverte et le début des secours. Distinguer une information rapportée par le patient, un fait observé par un témoin et une durée inconnue. Une personne peut ne pas se souvenir d’une syncope brève.
Chercher changement de position, prodrome, palpitations, douleur thoracique, déficit transitoire, besoin urgent d’uriner ou obstacle. Rechercher une nouvelle prescription, une automédication, des erreurs de prise et une maladie aiguë. L’examen guide la mesure de glycémie, l’ECG et les autres explorations. Une syncope d’effort, en position couchée ou associée à une cardiopathie appelle une évaluation rapide.
# Conséquences du séjour au sol
Une compression musculaire prolongée peut provoquer une rhabdomyolyse. La libération de potassium et de myoglobine expose à une hyperkaliémie et à une atteinte rénale, aggravée par le manque d’eau. Les urines foncées sont inconstantes. Contrôler température, hydratation, diurèse, douleur musculaire et points d’appui.
En cas de station prolongée ou de suspicion clinique, rechercher notamment une élévation de la créatine kinase, mesurer la créatinine et l’ionogramme avec potassium, réaliser un ECG selon la situation. Organiser la surveillance et la correction des troubles hydroélectrolytiques en tenant compte des réserves cardiaques et rénales. Rechercher hypothermie, escarres et inhalation.
# Hypotension orthostatique
Au lever, du sang s’accumule transitoirement dans les membres inférieurs. La réponse habituelle combine vasoconstriction et adaptation de la fréquence cardiaque. Une déplétion hydrosodée, une dysautonomie ou des médicaments peuvent rendre cette compensation insuffisante.
|Temps du test|Mesures et sécurité
|Après environ cinq minutes couché|Mesurer pression artérielle et fréquence cardiaque au repos. Vérifier que le lever est possible sans risque traumatique.
|Au lever avec aide|Sécuriser l’appui. Demander vertiges, flou visuel et sensation de faiblesse. Mesurer précocement si possible.
|À une et trois minutes debout|Reprendre pression et pouls, noter les symptômes et le moment précis. Arrêter dès qu’une mauvaise tolérance impose de rasseoir ou recoucher.
La définition classique retient une baisse soutenue d’au moins **20 mmHg de pression systolique ou 10 mmHg de diastolique** dans les trois minutes suivant le lever. Comparer à la mesure couchée. Une pression encore dans les valeurs usuelles peut s’accompagner d’une baisse significative. Si l’histoire est évocatrice malgré un premier test négatif, discuter un contrôle dans les conditions où surviennent les symptômes.
# Marche et syndromes post-chute
Une fois les urgences et contre-indications écartées, observer le lever, le démarrage, la largeur du pas, le dégagement des pieds, la symétrie, les demi-tours et l’assise. Décrire l’aide technique et humaine. Rechercher douleur, limitation articulaire, pieds déformés, troubles sensitifs, syndrome parkinsonien et déficit visuel.
Le **Timed Up and Go** chronomètre le lever d’une chaise, la marche sur trois mètres, le demi-tour, le retour et l’assise. Dans les recommandations françaises sur les chutes répétées, un temps d’au moins 20 secondes est un repère de difficulté. Les hésitations et les déséquilibres observés comptent même en deçà de ce seuil. Un test de marche sur quatre mètres mesure une autre performance, la vitesse, obtenue en divisant quatre par le temps en secondes.
Une rétropulsion, un agrippement, une peur intense du passage debout et des pas très prudents après la chute peuvent traduire une désadaptation psychomotrice. Écarter une lésion méconnue et une cause neurologique. Restaurer tôt la confiance par des transferts accompagnés et des objectifs accessibles.
# Plan personnalisé de prévention
Associer exercices progressifs de force et d’équilibre, révision des traitements, correction des déficits sensoriels et prise en charge nutritionnelle. Évaluer les pieds, le chaussage, le logement et les trajets nocturnes. Rechercher une fragilité osseuse et organiser la prévention des fractures.
Prévoir un moyen d’alerte accessible. Lorsque l’état de santé le permet, enseigner avec un professionnel comment se relever après une chute sans blessure. Organiser la réévaluation des chutes et quasi-chutes, de l’appréhension et des sorties réelles. Une personne qui ne chute plus parce qu’elle ne marche plus a perdu de l’autonomie.
`);
 chapitre(14,'Nutrition et dénutrition à partir de 70 ans','Critères de la HAS, sévérité, besoins, renutrition et hydratation',
 'La dénutrition apparaît quand les apports et l’utilisation des nutriments ne couvrent plus les besoins de l’organisme. Une perte de muscle peut survenir avant qu’une maigreur devienne visible. L’enquête associe toujours la trajectoire du poids, l’alimentation réelle, la maladie en cours et les capacités fonctionnelles.',`
# Pourquoi la dénutrition s’installe
La sensation de faim peut diminuer et la satiété apparaître plus tôt. Une gêne buccodentaire, une perte d’odorat, une dépression, un trouble de déglutition ou l’incapacité à faire les courses réduisent les apports. Une maladie inflammatoire aiguë augmente simultanément la dégradation des protéines. L’alitement limite la stimulation musculaire.
La fonte musculaire gêne les transferts, la toux, la mastication et parfois la déglutition. La personne se fatigue avant la fin des repas. Les conséquences incluent perte d’autonomie, chutes, infections et cicatrisation plus lente. Une obésité peut masquer la perte de tissu musculaire.
# Mesurer la trajectoire pondérale
Relever le poids actuel avec une balance adaptée et rechercher les pesées antérieures datées. Comparer les conditions de mesure, l’habillement et le moment de la journée. Des œdèmes ou une ascite masquent une perte de tissu. Une déshydratation ou une déplétion sous diurétique modifient rapidement le poids sans indiquer à elles seules la quantité de muscle perdue.
**Perte de poids en pourcentage** = (poids de référence − poids actuel) ÷ poids de référence × 100. Nommer à la fois la période et le dénominateur. Pour une perte sur six mois, choisir le poids d’il y a six mois. Pour une perte depuis le début de la maladie, préciser le poids habituel antérieur.
@figure
@weight
L’indice de masse corporelle, ou IMC, est égal au poids en kilogrammes divisé par la taille en mètres au carré. Une cyphose importante peut fausser la taille mesurée debout et conduire à surestimer l’IMC. Vérifier la mesure et documenter la méthode utilisée si une estimation est nécessaire.
# Diagnostic selon la HAS
Chez une personne de **70 ans ou plus**, retenir au moins **un critère phénotypique et un critère étiologique**. Le premier décrit une conséquence observée. Le second identifie une situation qui explique le déséquilibre. Deux critères du même groupe ne satisfont pas à eux seuls cette règle.
|Critères phénotypiques|Repères
|Perte de poids involontaire|Au moins 5 % en un mois, ou 10 % en six mois, ou 10 % par rapport au poids habituel avant le début de la maladie.
|IMC bas|Strictement inférieur à 22 kg/m².
|Sarcopénie confirmée|Force musculaire réduite et quantité ou qualité musculaire diminuée, avec des méthodes adaptées.
Examiner ensuite les causes susceptibles de réduire les apports, l’absorption ou l’utilisation des nutriments.
|Critères étiologiques|Repères
|Apports réduits|Diminution d’au moins 50 % pendant plus d’une semaine ou toute réduction pendant plus de deux semaines, par rapport aux apports habituels ou aux besoins.
|Absorption réduite|Malabsorption ou maldigestion documentée.
|Situation d’agression|Pathologie aiguë, pathologie chronique évolutive ou maladie maligne évolutive, avec ou sans syndrome inflammatoire.
Un test de repérage nutritionnel peut déclencher l’enquête. Pour conclure, inscrire le critère de chaque groupe effectivement retrouvé. Une force de préhension basse isolée fait suspecter une sarcopénie et demande une mesure complémentaire pour la confirmer.
# Sévérité après le diagnostic
Un seul critère de sévérité suffit à classer la dénutrition comme sévère, même si d’autres mesures se situent dans une zone modérée.
- Perte d’au moins **10 % en un mois**, **15 % en six mois** ou **15 % par rapport au poids habituel** avant la maladie.
- **IMC inférieur à 20 kg/m²**.
- **Albuminémie inférieure ou égale à 30 g/L**, mesurée par immunonéphélémétrie ou immunoturbidimétrie selon les recommandations de la HAS.
L’albuminémie dépend notamment de l’inflammation, de l’hydratation et de pertes protéiques. Elle intervient dans la classification de sévérité une fois la dénutrition diagnostiquée. Un syndrome inflammatoire n’annule pas le seuil retenu par la HAS. Une albuminémie basse isolée ne suffit pas au diagnostic.
!Chez une personne qui a perdu 10 % en un mois, un IMC encore supérieur à 22 ne rassure pas. Si un critère étiologique est présent, la perte de poids établit à elle seule le critère phénotypique et le niveau sévère.
# Comprendre ce qui empêche de manger
Observer un repas complet. Relever les quantités consommées, les boissons et les collations. Vérifier la position, la force des mains, l’ouverture des emballages et l’accès au verre. Examiner bouche, dentier, douleur, constipation, nausées, troubles de déglutition et effets indésirables des traitements. Interroger sur l’approvisionnement et l’isolement.
Une toux, une voix mouillée ou un encombrement pendant un repas imposent d’interrompre la prise en cours, d’évaluer la respiration et d’organiser un bilan de déglutition. Adapter textures et aide après évaluation. Surveiller les volumes bus quand une modification de texture est proposée.
# Construire un programme nutritionnel
L’ESPEN propose environ **30 kcal/kg/j** comme point de départ pour estimer les besoins énergétiques et au moins **1 g de protéines/kg/j** chez la personne âgée, à individualiser. Une maladie ou une dénutrition peut nécessiter plus de protéines, souvent 1,2 à 1,5 g/kg/j selon l’objectif, les fonctions rénales et la tolérance. Distinguer les besoins à terme de la quantité à apporter le premier jour.
Si la voie orale est sûre, enrichir les aliments acceptés sans augmenter exagérément le volume. Fractionner les prises, offrir une aide humaine, limiter les restrictions inutiles et proposer si nécessaire des compléments nutritionnels oraux en plus des repas. Associer une mobilisation adaptée dès que possible.
Si les apports restent insuffisants ou dangereux, discuter en équipe une nutrition entérale quand le tube digestif est fonctionnel et que le bénéfice attendu est cohérent avec le projet du patient. La nutrition parentérale relève de situations où la voie digestive est impossible ou insuffisante. Préciser le but, le délai de réévaluation et les conditions d’arrêt.
# Prévenir les complications et suivre
Après une privation prolongée, une reprise trop rapide peut provoquer une chute de la phosphatémie, de la kaliémie et de la magnésémie, avec rétention hydrosodée et complications cardiorespiratoires. Repérer le risque avant de commencer. Prévoir thiamine, correction des troubles, progression encadrée des apports et surveillance biologique rapprochée selon le protocole.
Organiser des boissons accessibles et proposées régulièrement, adaptées à la déglutition et aux éventuelles restrictions médicales. Comparer les ingesta aux objectifs, puis suivre poids, œdèmes, tolérance digestive, force et activité. Un plateau livré ou un complément prescrit ne prouve pas qu’il a été consommé.
`);
 chapitre(15,'Incontinence urinaire et rétention','Mécanismes des fuites, résidu post-mictionnel, causes réversibles et traitement',
 'L’incontinence urinaire désigne toute fuite involontaire d’urine. La continence dépend du stockage vésical, du contrôle du sphincter et de la capacité à percevoir le besoin, à se déplacer et à enlever ses vêtements. Une fuite peut même survenir alors que la vessie se vide mal.',`
# Remplissage et vidange
Pendant le remplissage, le détrusor se laisse distendre à basse pression tandis que l’urètre reste fermé. La perception progressive du besoin et le contrôle central permettent de différer la miction. La vidange exige ensuite une contraction vésicale coordonnée avec le relâchement du système sphinctérien.
Une contraction involontaire pendant le remplissage peut provoquer un besoin brutal. Une diminution du soutien urétral favorise la fuite lors d’une hausse de pression abdominale. Un obstacle à l’écoulement ou un détrusor trop faible laisse un volume résiduel. Ces mécanismes peuvent coexister, en particulier après une maladie neurologique ou une chirurgie pelvienne.
# Identifier la situation dominante
|Présentation|Ce que rapporte souvent la personne|Orientation
|Fuite à l’effort|Fuite à la toux, au rire, au port d’une charge ou au redressement, sans besoin urgent préalable.|Évaluer le soutien pelvien et le fonctionnement sphinctérien.
|Urgenturie avec fuite|Besoin soudain difficile à différer, parfois associé à des mictions fréquentes ou nocturnes.|Rechercher cause irritative, médicament, obstacle et trouble neurologique.
|Fuite mixte|Les deux circonstances sont présentes.|Préciser le mécanisme le plus gênant pour choisir la première intervention.
|Regorgement|Petites émissions répétées, jet faible, sensation de vidange incomplète ou globe parfois indolore.|Mesurer le résidu et rechercher une rétention.
|Difficulté fonctionnelle|Besoin reconnu mais trajet trop long, vêtements difficiles à enlever ou toilettes mal repérées.|Observer les transferts, l’environnement et le délai d’aide.
La pollakiurie correspond à des mictions fréquentes. La polyurie désigne un volume urinaire total augmenté. Un calendrier avec horaires et volumes aide à les distinguer et à reconnaître une production nocturne importante.
# Causes récentes et réversibles
Dater les fuites et préciser le fonctionnement habituel avant une hospitalisation. Rechercher une confusion, une infection symptomatique, un fécalome, une douleur à la mobilisation, une poussée de diabète ou un changement d’organisation. Une diurèse nocturne peut augmenter quand les œdèmes des membres inférieurs se résorbent en position couchée.
Un diurétique modifie le débit d’urine dans les heures suivant sa prise. Un hypnotique retarde le réveil et peut rendre le trajet dangereux. Des opioïdes et des médicaments anticholinergiques peuvent gêner la vidange. Vérifier également l’automédication et une modification récente de dose.
!Une rétention associée à des douleurs rachidiennes, une anesthésie du périnée ou un déficit moteur fait craindre une compression neurologique urgente. Une hématurie visible, une infection fébrile mal tolérée ou une altération rénale demandent aussi une évaluation médicale rapide.
# Examen et résidu post-mictionnel
Poser les questions dans le respect de l’intimité. Noter le degré de gêne, les protections, les réveils, les chutes nocturnes et la réduction volontaire des boissons. Faire tenir si possible un calendrier sur au moins trois jours représentatifs, avec apports, heures, volumes urinés, urgences et circonstances des fuites.
Examiner l’abdomen et rechercher un globe. Selon les symptômes et avec accord, examiner périnée, peau, prolapsus éventuel, prostate, rectum et sensibilité sacrée. Observer les capacités à se lever et à se rendre aux toilettes. Vérifier l’état d’hydratation et les œdèmes.
@figure
Le **résidu post-mictionnel** est le volume restant dans la vessie après avoir uriné. Le mesurer rapidement après une miction réelle, de préférence par échographie portable si possible, notamment en cas de difficulté de vidange ou d’infections répétées. Noter le volume émis et le délai depuis la miction. Un examen de vessie pleine chez une personne qui n’a pas pu uriner mesure le contenu vésical au moment de l’examen.
Un résidu anormal doit être interprété en fonction des symptômes, de la répétition de la mesure et du retentissement rénal. Si la rétention aiguë est avérée, organiser le drainage par une équipe formée après recherche des contre-indications au geste choisi. Surveiller la diurèse et les électrolytes si une diurèse de levée d’obstacle est possible.
# Bilan urinaire raisonné
Rechercher brûlures récentes, douleur sus-pubienne, symptômes nouveaux, fièvre ou douleur lombaire. Orienter analyse urinaire et culture selon les signes et le terrain. Des urines odorantes ou une bactériurie chez une personne sans symptôme urinaire ni signe infectieux général ne suffisent pas à diagnostiquer une infection. Chez la personne âgée, une confusion isolée conduit à rechercher d’autres déclencheurs avant d’attribuer les signes à la vessie.
Une suspicion d’obstacle, une rétention persistante, une douleur inexpliquée ou des infections récidivantes peuvent nécessiter un avis spécialisé. Le bilan urodynamique est réservé aux situations où il peut modifier la stratégie.
# Traitement selon le mécanisme
- Faciliter l’accès par un éclairage suffisant, un trajet dégagé, des vêtements simples et une aide aux transferts. Proposer des passages aux toilettes adaptés aux habitudes, y compris si un trouble cognitif gêne l’expression du besoin.
- Répartir les boissons dans la journée, réévaluer les excès de caféine et traiter la constipation. Éviter la restriction hydrique systématique. Discuter l’horaire du diurétique avec le prescripteur.
- Chez la femme avec fuite d’effort ou mixte, proposer une rééducation périnéale supervisée pendant au moins trois mois. En cas d’urgenturie ou de forme mixte, un entraînement vésical d’au moins six semaines est un traitement initial de référence.
- Avant un traitement de l’hyperactivité vésicale, vérifier la qualité de vidange. Peser les risques cognitifs, digestifs et de rétention des antimuscariniques. Une autre classe peut nécessiter un contrôle tensionnel.
# Soins et suivi
Choisir avec la personne les protections utiles, assurer une toilette douce et protéger la peau de l’humidité. Éviter une sonde à demeure pour la seule gestion des fuites. Lorsqu’un drainage est nécessaire, en tracer le motif et réévaluer chaque jour la possibilité de retrait ou d’une alternative.
Comparer ensuite le nombre de fuites, les épisodes nocturnes, la facilité de vidange, la peau et la gêne. Un objectif pertinent peut être de reprendre une sortie sans peur d’un accident ou de retrouver un trajet nocturne sûr.
`);
 chapitre(16,'Prescrire chez le patient âgé','Exposition réelle, adaptation rénale, interactions et déprescription',
 'Une ordonnance n’est qu’une étape du traitement. Le patient doit pouvoir identifier le produit, obtenir la bonne dose, l’administrer et reconnaître un effet indésirable. L’appréciation du bénéfice et du risque s’appuie sur les prises réelles, les priorités de vie et la situation clinique du moment.',`
# Effets du vieillissement sur les médicaments
La diminution de l’eau corporelle peut augmenter la concentration initiale de certaines molécules hydrosolubles. La proportion plus importante de tissu adipeux peut prolonger la distribution et l’élimination de molécules liposolubles. Une albuminémie basse peut modifier la fraction libre d’un médicament fortement lié aux protéines. Une concentration totale doit alors être interprétée avec les signes cliniques.
Les capacités de métabolisme hépatique et d’élimination rénale varient fortement entre personnes du même âge. Une déshydratation ou une infection peut entraîner une accumulation rapide. Les effets pharmacodynamiques changent aussi. Une dose auparavant tolérée peut provoquer une sédation marquée, une hypotension au lever ou une chute.
Une prescription prudente associe **dose initiale adaptée, augmentation progressive et contrôle de l’effet**. Le risque de sous-traitement concerne aussi la personne fragile, notamment pour la douleur. L’ajustement dépend de la molécule, de l’indication et de l’urgence.
# Conciliation des traitements
@figure
Recouper l’entretien avec le patient et les aidants autorisés, les boîtes ou le pilulier, les ordonnances, l’historique de délivrance et les feuilles d’administration. Inclure les prises ponctuelles, collyres, produits inhalés, injections, patchs, plantes et achats sans ordonnance. Relever les allergies avec la réaction observée.
Pour chaque produit, inscrire dénomination commune, forme, concentration, dose unitaire, horaires, indication, date d’introduction et prise la plus récente. Demander comment la personne s’y prend réellement. Une ancienne boîte portant un autre nom peut contenir le même principe actif. Un dispositif transdermique peut rester collé quand le suivant est posé.
Confronter cette liste à la prescription envisagée. Distinguer une modification intentionnelle expliquée d’une omission ou d’un doublon. Résoudre chaque écart avec les professionnels concernés. Le traitement interrompu temporairement doit avoir une condition de reprise explicite.
# Revue clinique par indication
|Point à contrôler|Application
|Indication actuelle|Relier la ligne à un diagnostic ou à un symptôme. Vérifier si l’indication initiale persiste.
|Bénéfice attendu|Distinguer un bénéfice immédiat d’un bénéfice préventif à distance. Le mettre en regard du projet de vie.
|Exposition et tolérance|Évaluer dose, durée, clairance, cumul, interactions et événement survenu depuis le dernier changement.
|Faisabilité|Vérifier déglutition, lecture de l’étiquette, ouverture du dispositif, coordination, horaires et aide disponible.
|Traitement omis|Identifier une intervention potentiellement utile, puis discuter ses contre-indications et les préférences.
Les critères **STOPP** attirent l’attention sur des prescriptions potentiellement inappropriées. Les critères **START** signalent des omissions possibles. Ils structurent la discussion. L’examen de la personne et la balance bénéfice-risque individuelle guident la décision finale.
# Fonction rénale et unités
Une créatinine peu élevée peut coexister avec une filtration réduite chez une personne sarcopénique. Examiner la tendance, la diurèse, l’état d’hydratation et le poids. Les équations usuelles sont peu fiables quand la créatinine change rapidement. Une insuffisance rénale aiguë impose une réévaluation rapprochée du traitement.
Lire le résumé des caractéristiques du produit, ou RCP. Certains médicaments ont des seuils établis avec une clairance de créatinine estimée selon Cockcroft et Gault en mL/min. D’autres utilisent un débit de filtration glomérulaire estimé, parfois rapporté à une surface corporelle de 1,73 m². Identifier la méthode et les unités demandées avant de choisir la dose.
Si la recommandation repose sur un débit absolu, la désindexation d’un débit exprimé en mL/min/1,73 m² se calcule en multipliant ce débit par la surface corporelle en m² puis en divisant par 1,73. Cette opération ne transforme pas le résultat en clairance de Cockcroft. En cas de discordance ou de marge thérapeutique étroite, demander un avis spécialisé ou pharmaceutique.
# Reconnaître une origine médicamenteuse
|Problème nouveau|Expositions à vérifier en priorité
|Chute ou malaise|Hypnotiques, anxiolytiques, médicaments hypotenseurs, déplétion sous diurétique et traitements hypoglycémiants.
|Confusion ou somnolence|Opioïdes, psychotropes, médicaments anticholinergiques, accumulation rénale, sevrage brutal.
|Rétention ou constipation|Antimuscariniques, autres anticholinergiques et opioïdes.
|Saignement|Anticoagulant, antiagrégant, anti-inflammatoire, erreur de dose ou aggravation rénale.
|Atteinte rénale et troubles ioniques|Diurétiques, bloqueurs du système rénine-angiotensine, anti-inflammatoires et suppléments de potassium selon l’anomalie.
Avant d’ajouter un traitement symptomatique, vérifier si le trouble est un effet indésirable d’une ligne existante. Traiter un œdème médicamenteux par un diurétique peut entraîner une déplétion, puis une hypotension au lever. Revenir à la chronologie permet d’interrompre cette cascade.
# Sécuriser la préparation
Écrire les doses en unités non ambiguës. Pour un liquide, le volume en mL est la dose prescrite en mg divisée par la concentration en mg/mL. Utiliser uniquement le dispositif adapté à la spécialité. Le nombre de gouttes par millilitre dépend du flacon. Pour une perfusion, distinguer dose par unité de temps et débit volumique.
Ne pas écraser un comprimé ou ouvrir une gélule sans vérifier la forme exacte. L’altération d’une libération prolongée ou d’un enrobage gastro-résistant peut modifier la sécurité du traitement. Rechercher une forme compatible avec la déglutition et les conditions d’administration avec le pharmacien.
# Déprescrire et organiser le relais
Hiérarchiser les changements. Une toxicité aiguë exige des mesures immédiates. Pour un traitement chronique devenu peu utile, préciser la raison de l’arrêt, le rythme et les signes qui justifieraient un nouvel avis. Une benzodiazépine prise quotidiennement au long cours nécessite habituellement une réduction progressive individualisée, avec accompagnement et surveillance du sevrage.
Remettre une liste unique et lisible des traitements poursuivis, introduits, modifiés et arrêtés. Faire reformuler les prises et montrer les gestes utiles. Fixer la prochaine évaluation avec un responsable identifié, les paramètres cliniques et biologiques à contrôler et les signes qui imposent d’appeler avant le rendez-vous.
`);
 chapitre(17,'Accompagnement et soins palliatifs','Objectifs de soins, symptômes, volonté du patient et cadre de la sédation',
 'Les soins palliatifs associent traitement des symptômes, écoute, soutien des proches et coordination. Ils peuvent être proposés tôt dans l’évolution d’une maladie grave, en parallèle de traitements dirigés contre celle-ci. Le projet évolue avec les besoins et les souhaits de la personne.',`
# Identifier les besoins
Des hospitalisations répétées, une perte rapide d’autonomie, des symptômes difficiles à équilibrer ou l’épuisement des proches doivent faire réexaminer les objectifs. Préciser ce que le patient a compris, ce qu’il souhaite savoir et les activités ou relations qu’il veut préserver. Évaluer les dimensions physique, psychique, sociale et spirituelle de la souffrance selon ce qu’il souhaite aborder.
Chez une personne âgée polypathologique, l’évolution peut associer déclins progressifs et épisodes aigus partiellement réversibles. Présenter l’incertitude avec honnêteté. Définir les traitements utiles maintenant et les circonstances qui conduiraient à les modifier. Un essai limité dans le temps peut être pertinent si son bénéfice, ses contraintes et la date de réévaluation sont définis.
# Volonté de la personne
Tant que le patient peut se prononcer, recueillir sa décision après une information adaptée sur les bénéfices, les risques et les possibilités de refus. Corriger ce qui entrave l’échange, comme une douleur mal contrôlée, un déficit sensoriel ou une confusion. Vérifier la compréhension sans exiger une restitution technique.
Si la personne ne peut plus s’exprimer, rechercher ses **directives anticipées** et la version la plus récente. Elles s’imposent au médecin dans leur champ, sous les exceptions prévues par la loi, notamment le temps nécessaire à l’évaluation complète en urgence vitale ou après procédure collégiale en cas de directives manifestement inappropriées ou non conformes à la situation médicale.
À défaut de directives applicables, recueillir le témoignage de la **personne de confiance**, puis à défaut celui de la famille ou des proches. L’objectif est de connaître ce que le patient aurait voulu. L’équipe médicale assume la responsabilité des décisions qui lui incombent. Accompagner les proches sans leur transférer le poids de la décision.
# Proportionnalité et limitation de traitement
Apprécier pour chaque intervention l’amélioration espérée et les contraintes qu’elle impose. Les actes inutiles, disproportionnés ou n’ayant d’autre effet que le seul maintien artificiel de la vie relèvent de l’obstination déraisonnable. Les décisions de limitation ou d’arrêt chez une personne incapable de s’exprimer respectent la procédure collégiale prévue et sa volonté connue. Documenter les motifs, avis et échanges.
La nutrition et l’hydratation artificielles sont des traitements au sens du Code de la santé publique. Revoir séparément leur bénéfice, par exemple face à des œdèmes, un encombrement ou un inconfort. Maintenir les soins de bouche, la présence, l’installation et les boissons ou aliments de plaisir souhaités lorsque les conditions le permettent. Une limitation de réanimation ne règle pas à elle seule la conduite devant une douleur, une infection ou une détresse respiratoire.
# Soulager les symptômes
|Symptôme|Premières mesures et surveillance
|Douleur|Rechercher cause et mécanisme. Adapter l’antalgie de fond et les accès douloureux. Réévaluer le confort au repos et au soin, l’éveil, le transit et la respiration.
|Dyspnée|Installer en position confortable, aérer le visage si apprécié, limiter les efforts et rassurer. Traiter les causes accessibles selon le projet. Adapter l’oxygène à l’hypoxémie et au bénéfice observé.
|Agitation|Chercher douleur, globe, fécalome, médicament, hypoxie et anxiété. Réduire les stimulations et privilégier une voix familière.
|Nausées ou vomissements|Rechercher constipation, obstruction, cause métabolique ou iatrogène. Choisir la voie et la molécule selon le mécanisme et le terrain.
|Sécheresse buccale|Soins doux et répétés des muqueuses et lèvres, petites prises si elles sont désirées et sûres, révision des traitements asséchants.
Une dyspnée réfractaire peut justifier un opioïde prescrit et surveillé par une équipe compétente. Distinguer une titration visant le confort d’une somnolence excessive apparue sous traitement. Une difficulté inhabituelle à réveiller la personne avec ralentissement respiratoire exige une évaluation immédiate et des mesures cohérentes avec le projet de soins.
# Analgésie et sédation
@figure
L’analgésie vise à traiter la douleur. Une sédation vise à diminuer la vigilance pour soulager une souffrance qui le nécessite. La profondeur d’une **sédation proportionnée** est ajustée au besoin de soulagement. Elle peut être transitoire et réversible. Informer sur les conséquences pour la communication et vérifier ce que souhaite la personne.
Une souffrance est dite réfractaire si les traitements adaptés ne permettent pas un soulagement acceptable, dans un délai compatible avec la situation et sans effets que le patient juge intolérables. Évaluer sa nature avec l’équipe et solliciter les compétences palliatives. La seule expression du désir de dormir appelle d’abord une clarification.
# Sédation profonde et continue maintenue jusqu’au décès
En France, l’article L. 1110-5-2 prévoit, à la demande du patient atteint d’une affection grave et incurable, deux situations distinctes. La HAS décrit le court terme comme les quelques heures ou quelques jours à venir.
- Le pronostic vital est engagé à court terme et la personne présente une souffrance réfractaire aux traitements.
- La décision du patient d’arrêter un traitement engage son pronostic vital à court terme et risque d’entraîner une souffrance insupportable.
Ce cadre associe une altération profonde de la conscience maintenue jusqu’au décès, une analgésie et l’arrêt de l’ensemble des traitements de maintien en vie. La loi prévoit également la sédation profonde et continue associée à une analgésie lorsque le patient ne peut exprimer sa volonté et que le médecin arrête un traitement de maintien en vie au titre du refus de l’obstination déraisonnable. Vérifier la volonté exprimée antérieurement, notamment une éventuelle opposition.
!La procédure collégiale permet de vérifier les conditions légales avant la mise en œuvre. Inscrire la procédure et la décision motivée au dossier. Organiser la présence soignante, la prescription, les moyens de surveillance et le recours disponible en cas d’inconfort.
# Continuité de l’accompagnement
Anticiper les difficultés nocturnes, une perte de la voie orale et les symptômes prévisibles. Les prescriptions anticipées personnalisées précisent indication, voie, conditions d’utilisation, surveillance et personne à contacter. Vérifier que le matériel, les médicaments et les professionnels sont réellement disponibles sur le lieu choisi.
Poursuivre les soins de confort et observer régulièrement le visage, la respiration, la posture et les signes de souffrance. Informer les proches, avec l’accord du patient quand il peut le donner, des changements attendus et des moyens de rester présents. Identifier leurs besoins de relais et proposer un soutien après le décès.
`);
 return lessons;
})();
