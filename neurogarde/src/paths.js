import {q} from './circuit.js';
import {med,fmt} from './armoire.js';
import {probes,initial,titles} from './rounds.js';

// The assignment never contains the answer. Indication, choice, regimen,
// dose recall and conversion are deliberately different decisions.
const plans={
 p0:[
 ['À ce stade, que peut-on proposer ?','Discuter un essai court et poursuivre les soins adaptés','Réserver un sédatif avant chaque toilette','Continuer les mêmes mesures sans revoir le danger','Le risque de blessure persiste malgré les adaptations. Discuter bénéfices et risques, dont AVC et surmortalité, avec la patiente et ses proches. Définir les critères d’arrêt.'],
 ['Alzheimer modéré à sévère, agressivité persistante avec danger malgré les soins adaptés. Quelle molécule a cette indication ?','ris','que','lor','La rispéridone peut être envisagée dans cette situation précise d’agressivité persistante avec danger. Un sédatif systématique avant la toilette n’est pas l’objectif.'],
 ['Quelle ordonnance initiale respecte le rythme et la durée maximale dans cette indication ?','Voie orale, 2 prises par jour, réévaluer, 6 semaines maximum','Voie orale, 1 prise au besoin, pendant 6 semaines','Voie orale, 2 prises par jour, reconduction à 3 mois','Revoir régulièrement bénéfice et tolérance, arrêter dès que possible. Six semaines est une limite, pas une durée à atteindre.'],
 'Quelle dose initiale en mg par prise pour Madeleine ?','0,25 mg (0,25 mL) matin et soir par voie orale. Réévaluer fréquemment, arrêter dès que possible, au plus tard à 6 semaines. Surveiller vigilance, marche et tension.','Fonctions rénale et hépatique conservées. ECG et bilan des risques revus. Aucun psychotrope en cours.','ola','ari'],
 p2:[
 ['Quelle stratégie proposer pour cet épisode sévère ?','Associer psychothérapie, antidépresseur et suivi rapproché','Privilégier un anxiolytique en attendant une rémission','Reporter la prise en charge jusqu’à une nouvelle perte de poids','Après bilan et décision partagée, organiser un suivi rapproché et réévaluer le risque suicidaire.'],
 ['Quel antidépresseur agit principalement en freinant la recapture de sérotonine ?','esc','ven','mir','L’escitalopram appartient aux inhibiteurs sélectifs de la recapture de la sérotonine (ISRS). La venlafaxine agit aussi sur la noradrénaline. Ici, on cible la classe choisie avec la patiente.'],
 ['Quel rythme retenir ?','Voie orale quotidienne, une prise, suivi précoce','Voie orale les jours de tristesse, au réveil','Voie orale quotidienne avec arrêt dès la première bonne nuit','La prise est régulière. L’amélioration se juge sur plusieurs semaines, avec une surveillance précoce du risque suicidaire.'],
 'Quelle dose initiale quotidienne à 73 ans ?','5 mg par voie orale une fois par jour. Contrôler tolérance, risque suicidaire, interactions et sodium selon le terrain. Réévaluer l’efficacité à 2–4 semaines.','Pas de traitement allongeant le QT. Elle souhaite un ISRS en association à la psychothérapie.','cit','par'],
 p3:[
 ['Que proposer devant cette insomnie occasionnelle sévère ?','Discuter un essai exceptionnel très bref, sans autre sédatif','Débuter un traitement quotidien jusqu’à la fin du séjour','Associer deux demi-doses d’hypnotiques à l’endormissement','Un essai se discute après échec des mesures de sommeil. Ici le patient accepte, avec un point dès le lendemain.'],
 ['Insomnie sévère transitoire. Quel hypnotique apparenté aux benzodiazépines figure parmi ces options ?','zol','lor','hyd','Le zolpidem est un hypnotique apparenté. Anxiolytiques et antihistaminiques exposent aussi à la confusion et aux chutes.'],
 ['Marcel accepte un essai de deux nuits. Quel schéma écrire ?','Voie orale au coucher, 2 nuits au plus, sans reprise','Voie orale, une moitié au coucher et le reste au réveil nocturne','Voie orale au dîner, renouvelable une fois si besoin','Prévoir une période de sommeil suffisante et une seule prise au coucher. Ici deux nuits ont été convenues, avec réévaluation.'],
 'Quelle dose en mg au coucher chez ce patient âgé ?','5 mg par voie orale au coucher, soit ½ comprimé à 10 mg. Deux nuits au plus ici, aucune seconde prise. Lever accompagné.','Il préfère un essai bref avec arrêt programmé. Aucun autre sédatif ni alcool.','zop','lop'],
 p6:[
 ['Comment intégrer le risque lié au diurétique ?','Discuter un antidépresseur avec revue des traitements et contrôle du sodium','Choisir un anxiolytique seul pour éviter une interaction','Attendre la disparition de l’anorexie avant de traiter la dépression','Réévaluer le diurétique et le risque individuel. Si un traitement est retenu, prévoir surveillance clinique et contrôle du sodium.'],
 ['Pour la dépression de Fatou, quel ISRS en gélule figure parmi ces choix ?','ser','dul','ami','La sertraline est un ISRS. Le choix du cas est un exemple parmi les traitements possibles. Vérifier le terrain avant de transposer une dose adulte.'],
 ['Comment rédiger la ligne pour cette présentation ?','Gélule par voie orale une fois par jour au repas, contrôle précoce','Gélule à jeun à chaque réveil anxieux','Gélule deux fois par jour, bilan au renouvellement','Cette gélule se prend au repas, en une prise quotidienne. Le diurétique augmente le risque d’hyponatrémie.'],
 'Pour la dépression, quel départ donne la notice professionnelle adulte avant adaptation individuelle ?','Repère adulte du cas, 50 mg par voie orale une fois par jour au repas. Adapter au terrain, revoir le diurétique, surveiller humeur et natrémie.','Choix partagé d’un inhibiteur sélectif de la recapture de sérotonine (ISRS). Le bilan hépatique est normal.','flu','esc'],
 p7:[
 ['Quelle stratégie est justifiée ici ?','Avis spécialisé pour un antipsychotique adapté au Parkinson','Arrêter d’emblée toute la lévodopa','Traiter par hypnotique avant l’apparition des visions','Après échec de la stratégie habituelle, la psychose invalidante justifie un avis spécialisé. Éviter une modification brutale du traitement moteur.'],
 ['Psychose de la maladie de Parkinson. Quelle molécule est indiquée après échec de la stratégie habituelle ?','clo','hal','ris','La clozapine a cette indication précise. L’halopéridol est contre-indiqué dans la maladie de Parkinson.'],
 ['Le bilan spécialisé est favorable. Quelle première ordonnance ?','Voie orale le soir, progression lente sous surveillance','Deux prises dès le premier jour puis doublement quotidien','Une prise si hallucinations, sans calendrier de contrôle','Une seule prise le premier soir ici. Surveiller pression artérielle, transit, tolérance et neutrophiles selon le protocole.'],
 'Quelle dose maximale au tout premier soir dans cette indication ?','Au plus 12,5 mg le premier soir par voie orale (½ comprimé de 25 mg). Initiation spécialisée et progression prudente avec contrôle des neutrophiles.','Symptômes invalidants persistants. Prise en charge spécialisée et suivi disponibles.','ola','que'],
 p8:[
 ['Quelle prise en charge de fond retenir ?','Traiter la dépression et maintenir le soutien nutritionnel','Choisir un hypnotique jusqu’au retour de l’appétit','Attendre la reprise du poids avant la prise en charge de l’humeur','Un médicament peut compléter l’accompagnement psychothérapique et nutritionnel de cet épisode sévère.'],
 ['Quel antidépresseur a un profil souvent sédatif avec augmentation possible de l’appétit ?','mir','esc','ven','La mirtazapine a ce profil. L’indication est la dépression. La sédation peut accroître le risque de chute.'],
 ['Une prise quotidienne a été retenue. Quelle consigne privilégier ?','Voie orale régulière le soir, vérifier la vigilance au réveil','Le soir à la demande en fonction de l’appétit','Le matin avant le lever, doubler si la nuit a été courte','La prise unique se fait de préférence au coucher. Évaluer les vertiges et la somnolence dès les premiers jours.'],
 'Quelle est la plus faible des deux doses initiales du RCP en mg par jour ?','15 mg par voie orale une fois le soir dans ce cas. Surveiller vigilance, marche, appétit, poids et humeur.','Fonctions rénale et hépatique conservées. Pas d’autre sédatif.','mia','ser'],
 p9:[
 ['Que vise la prescription discutée aujourd’hui ?','Prévenir de nouveaux épisodes dépressifs bipolaires','Traiter en urgence une manie en cours','Prescrire un antidépresseur seul à chaque baisse d’humeur','Le choix concerne le maintien de la stabilité et dépend des épisodes antérieurs.'],
 ['Quelle option a une indication de prévention des épisodes dépressifs du trouble bipolaire I à prédominance dépressive ?','lam','ser','vpm','La lamotrigine a cette indication de prévention. Elle ne sert pas à interrompre une crise maniaque.'],
 ['Quelle progression si elle est prescrite seule dans ce cas ?','Voie orale quotidienne, premier palier de 2 semaines','Voie orale quotidienne, doubler après 2 jours','Voie orale intermittente selon les fluctuations de l’humeur','Une progression lente limite le risque d’éruption grave. Ce calendrier change notamment avec le valproate.'],
 'Combien de mg par jour pendant les deux premières semaines ?','25 mg par voie orale une fois par jour pendant 2 semaines, puis 50 mg/j les 2 semaines suivantes dans ce schéma sans interaction. Alerter en cas d’éruption.','Première introduction, pas de maladie hépatique ni rénale.','lit','car']
};
const leads={
 p0:['En premier, pendant cette toilette ?','Interrompre le geste, mettre à distance et apaiser','Finir le soin à deux avant de chercher la cause','Prévoir immédiatement une prémédication pour les soins','La sécurité de chacun passe en premier. Interrompre, parler calmement, puis rechercher une cause traitable.'],
 p10:['Comment répondre à la demande ?','Ne pas redonner de dose et accompagner le lever','Donner la moitié de la première dose','Remplacer la seconde prise par du zolpidem','Une nouvelle prise au cours de la même nuit majorerait la sédation et le risque de chute lors du lever.'],
 p11:['Quelle décision immédiate ?','Alerte urgente, soutien respiratoire et aucun sédatif supplémentaire','Essayer un anxiolytique à demi-dose sous contrôle de la saturation','Différer l’anxiolytique et repasser au prochain tour','Une dépression respiratoire sous opioïde est possible. Alerter, soutenir les fonctions vitales et appliquer le protocole d’urgence sans attendre.'],
 haldrop:['Qu’est-ce qui conditionne l’utilisation du flacon ?','Indication, terrain, interactions et dispositif','Concentration et concordance de la dose prescrite','Durée de conservation et dernière dose reçue','Vérifie d’abord si la prise est justifiée et possible chez ce patient.']
};
const safety={
 p7:['Avant la première prise, quel contrôle sanguin conditionne le suivi ?','Numération des neutrophiles','Numération des plaquettes isolée','Taux résiduel de lévodopa','Les neutrophiles défendent contre les infections. Bilan favorable ici avec 3 400/mm³ et surveillance spécialisée organisée.'],
 p9:['Que vérifier avant de choisir le calendrier ?','Valproate et inducteurs tels que la carbamazépine','Heure du dernier repas et prise de calcium','Date de la dernière injection de vitamine B12','Ni valproate ni inducteur dans ce cas. Une autre association pourrait imposer un autre palier.']
};
const simple=(args,hint,extra)=>q(...args,hint,extra);
function writeRx(c,exam,old){
 const [indication,drug,regimen,dose,summary,context,b,c2]=plans[c.id];
 const [ask,id,a,d,why]=drug,m=med[id],boxes=[id,b,c2];
 const steps=[];
 if(c.id==='p0')steps.push(simple(leads.p0,'Que peux-tu faire tout de suite sans exposer la patiente ou la soignante ?',{old:0}));
 steps.push(exam,simple(indication,'Distingue le symptôme, le risque et ce qui a déjà été tenté.',{kind:'decide'}),
 q(ask,...[id,a,d].map(k=>med[k].dci),why,'Compare l’indication précise et la classe de chaque option.',{kind:'select',context,feedback:[id,a,d].map(k=>med[k].dci+' · '+med[k].ind)}));
 if(safety[c.id])steps.push(simple(safety[c.id],'Le traitement choisi impose un contrôle avant le départ.',{context:m.dci+' · Bilan préalable'}));
 steps.push(q('Quelle boîte correspond à ton choix ?',...boxes.map(k=>med[k].brand),m.brand+' contient '+m.dci.toLowerCase()+'.','Retrouve la marque de la substance choisie.',{kind:'pick',context:'Choix validé · '+m.dci,old:1,boxes,feedback:boxes.map(k=>med[k].brand+' contient '+med[k].dci.toLowerCase()+'.')}),
 simple(regimen,'Pense à l’objectif, à la durée et au prochain contrôle.',{kind:'regimen',context:m.brand+' · '+m.dci}),
 {...old[2],ask:dose,hint:'Distingue la dose par prise du total journalier. Le dosage de la boîte peut être différent.'},
 {...old[3],label:'Une seule prise fictive · '+m.form,event:summary},
 {...old[4],hint:'Compare les nouveaux signes au bénéfice recherché. Quel risque ne peut pas attendre ?'});
 c.rx=summary;c.steps=steps;
}

// Two competing actions, indexed by the original decision, so changes to
// the examination sequence never shift distractors onto another question.
const alternatives={
 p0:{4:['Déplacer la dose du matin au soir et maintenir le total','Traiter le vertige sans modifier la surveillance']},
 p1:{0:['Début d’un épisode maniaque','Évolution habituelle de troubles cognitifs'],2:['Obtenir la culture d’urines et l’antibiogramme','Attendre la mesure du débit urinaire spontané'],3:['Essayer un alpha-bloquant avant de décider du drainage','Corriger les apports et recontrôler le volume à distance'],4:['Aspect des urines et contrôle bactériologique quotidien','Volume initial et date du prochain changement de sonde'],5:['Programmer un dépistage de démence pendant la crise','Suspendre le bilan étiologique dès que la douleur cède']},
 p2:{4:['Changer d’antidépresseur à J5 pour non-réponse','Doubler la dose sur le seul critère de l’humeur à J5']},
 p3:{4:['Compléter le demi-comprimé avant le lever','Donner un autre hypnotique à durée plus courte']},
 p4:{2:['Substituer chaque prise par un hypnotique du soir','Réserver la dose habituelle à une nuit sur trois'],3:['Maintenir le calendrier malgré les symptômes','Remplacer le palier par un arrêt complet']},
 p5:{0:['Rechute maniaque sans lien avec le traitement','Syndrome extrapyramidal sous antipsychotique'],2:['Bilan thyroïdien et calcémie en consultation','Lithiémie au prochain horaire habituel avant toute évaluation']},
 p6:{4:['Limiter les boissons à domicile avant de contrôler le bilan','Imputer les signes à la dépression et attendre 48 h']},
 p7:{4:['Surveiller la fièvre jusqu’au prochain contrôle prévu','Demander un test d’angine avant de décider du bilan sanguin']},
 p8:{4:['Conclure à une rémission sur la qualité du sommeil','Ajouter un stimulant dès le matin pour compenser']},
 p9:{4:['Prescrire un antihistaminique en poursuivant la même dose','Revenir au palier précédent et attendre la visite prévue']},
 p12:{0:['Syndrome sérotoninergique','Décompensation parkinsonienne isolée'],2:['Attendre le taux sanguin du neuroleptique avant les soins','Surveiller la température sans bilan des complications']},
 p13:{0:['Un risque de bloc auriculo-ventriculaire déjà démontré','Une ischémie aiguë confirmée par le seul QT'],2:['Contrôle de la tension après le traitement du soir','Reporter l’ECG à la fin du traitement anti-infectieux']},
 quiet:{1:['Syndrome dépressif du sujet âgé','Évolution lente d’un trouble neurocognitif'],2:['Organiser d’abord le bilan mémoire à distance','Privilégier l’étude du sommeil en première intention']},
 agitation:{0:['Donner le sédatif au besoin puis reprendre les constantes','Temporiser jusqu’à la visite avec un maintien au fauteuil'],1:['Renouveler la prémédication anxiolytique avant chaque soin','Faire un test de mémoire avant de reprendre les antalgiques'],2:['Poursuivre un neuroleptique jusqu’à la fin du séjour','Limiter les contacts familiers pour réduire la stimulation']},
 stool:{0:['Diarrhée infectieuse aiguë','Intolérance digestive à un aliment'],2:['Donner un ralentisseur de transit avant le traitement local','Augmenter les fibres et contrôler le transit à distance']},
 floor:{0:['Installer au fauteuil à deux puis rechercher les lésions','Mesurer la tension debout avant le bilan traumatique'],1:['Densitométrie et bilan phosphocalcique en première intention','Échographie veineuse et recherche d’une thrombose en premier'],2:['Sarcopénie, ostéoporose et risque de récidive à un an','Vision, équilibre statique et adaptation des chaussures']},
 stand:{1:['Test négatif puisque la systolique reste au-dessus de 100','Malaise vagal par ralentissement du pouls'],2:['Réduire les boissons pour limiter les levers nocturnes','Renforcer le traitement selon la tension couchée']},
 fear:{0:['Vertige positionnel isolé','Claudication intermittente'],1:['Différer le lever jusqu’à disparition de la peur','Limiter la rééducation aux exercices couchés'],2:['Réserver les déplacements à la présence de la famille','Remplacer systématiquement la marche par le fauteuil']},
 trauma:{1:['Surveillance clinique et scanner si déficit focal','Radiographie du crâne et surveillance de l’INR'],2:['Conserver l’ordre de passage initial au scanner','Attribuer cette fatigue à une mauvaise nuit']},
 plate:{0:['Proposer une nutrition par sonde avant le bilan buccal','Passer au mixé sans évaluer la prothèse'],1:['Reporter les calories sur un grand repas le soir','Retirer les collations pour stimuler la faim'],2:['Albumine hebdomadaire et quantités proposées','Apports théoriques du menu et conformité des textures']},
 bmi:{0:['Risque isolé puisque l’indice est supérieur à 22','Diagnostic suspendu au dosage de l’albumine'],2:['Suivi de l’albumine sans enquête alimentaire','Bilan de composition corporelle avant toute adaptation']},
 heat:{1:['Surcharge en eau avec hyponatrémie de dilution','Hyperglycémie avec baisse du sodium mesuré'],2:['Fractionner l’eau à la cuillère avant le bilan de déglutition','Normaliser la natrémie dans l’heure sans connaître la durée']},
 loss:{0:['Confirmer par une mesure debout avant d’alerter','Essayer une réhydratation orale avant de réévaluer'],1:['Privilégier une perfusion sous-cutanée lente en phase de choc','Apporter en premier de l’eau libre par soluté glucosé'],2:['Transit et apports alimentaires du lendemain','Poids à 24 heures et reprise des boissons']},
 sip:{0:['Fixer un objectif verbal à atteindre avant le dîner','Augmenter la taille de la carafe au chevet'],1:['Nombre de tournées et verres déposés','Volume livré et fréquence de changement des carafes'],2:['Essayer une boisson épaissie avant l’alerte','Réévaluer au passage du prochain repas']},
 heel:{1:['Protéger par un pansement en maintenant le même appui','Masser pour réactiver la circulation locale'],2:['Changer le pansement en fonction de la couleur','Surveiller la douleur et inspecter si elle augmente']},
 sacrum:{0:['Stade 1','Stade 3'],1:['Coussin en anneau et durée assise inchangée','Friction des berges et maintien en position dorsale'],2:['Score de risque initial et fréquence des pansements','Quantité de matériel et fréquence des changes']},
 sodium:{0:['Arrêter le diurétique et revoir à 48 h','Perfusion d’entretien avec contrôle le lendemain'],1:['Natrémie et dépistage nutritionnel en priorité','Potassium et bilan phosphocalcique isolés'],2:['La surveillance rapprochée du débit urinaire','La répétition des ionogrammes pendant le traitement']},
 potassium:{1:['Écarter le risque cardiaque puisque le tracé est normal','Recontrôler le lendemain sans monitorage'],2:['Restriction sodée et perte de poids récente','Carence en fer et hypoglycémie nocturne']},
 fluid:{0:['Pneumopathie localisée','Insuffisance veineuse périphérique isolée'],1:['Doppler veineux et mesure du périmètre des jambes','Exploration du sommeil et test de marche'],2:['Périmètre des chevilles et apports en sel','Évolution du poids et distance de marche à la sortie']},
 murmur:{0:['Insuffisance mitrale isolée','Hypotension orthostatique isolée'],1:['ECG de repos et enregistrement prolongé','Radiographie thoracique et peptides natriurétiques'],2:['Proposer une reprise du sport avant l’avis spécialisé','Prévoir une surveillance échographique annuelle isolée']},
 pe:{0:['Pleurésie virale','Bronchite aiguë non compliquée'],1:['Le siège exact de la douleur thoracique','Le nombre de jours depuis l’immobilisation'],2:['Choisir une dose réduite d’emblée du fait de l’âge','Prendre la dose standard sans revoir la fonction rénale']},
 lung:{0:['Attendre l’identification du virus avant l’oxygène','Traiter la fièvre puis réévaluer la saturation à distance'],1:['Considérer la fréquence respiratoire comme un signe de gravité','Réévaluer l’oxygénation après les premiers soins'],2:['Décider de la sortie sur la seule disparition de la fièvre','Différer la mobilisation jusqu’à la fin de la convalescence']},
 sepsis:{0:['Infection locale sans retentissement général','Confusion liée à un changement de lieu'],1:['Attendre le résultat des cultures avant le traitement initial','Commencer par un antipyrétique et revoir après défervescence'],2:['Courbe de température et réponse à l’antipyrétique','Évolution des marqueurs inflammatoires à 24 heures']},
 memory:{1:['Interpréter tel quel le score obtenu sans appareil','Faire répondre sa fille aux questions de mémoire'],2:['Retenir une maladie d’Alzheimer sur le test de dépistage','Différer le bilan fonctionnel jusqu’à une nouvelle chute']},
 kidney:{0:['Maladie rénale chronique stable','Variation physiologique liée à l’âge'],1:['Calcium, albumine et protéinurie des 24 heures','Contrôle de la créatinine après la fin des diarrhées'],2:['Remplacer l’anti-inflammatoire par un autre de la même classe','Attendre l’estimation rénale à distance pour revoir les doses']},
 knee:{0:['Crise microcristalline sans infection associée','Poussée congestive d’arthrose'],1:['Radiographie et dosage de l’acide urique','Échographie et bilan inflammatoire sanguin'],2:['Les cristaux permettent d’écarter une infection','Le résultat suffit à interrompre la culture']},
 fracture:{0:['Sciatique lombaire','Contusion du grand trochanter'],1:['Retester l’appui après antalgie avant de demander une imagerie','Commencer par un bilan osseux en ville'],2:['La récidive par suppression durable des déplacements','La douleur par maintien prolongé au lit']},
 low:{1:['Un sucre lent en attendant le repas','Du glucagon en première intention malgré une voie orale sûre'],2:['Après 45 minutes','Avant le repas suivant']},
 stroke:{0:['Contacter le médecin traitant avant de décider du transport','Donner de l’aspirine dès la suspicion avant l’imagerie'],1:['9 h comme début certain des signes','8 h 20, milieu de la période d’incertitude'],2:['Tester sa déglutition avec une petite gorgée','Lui faire prendre ses comprimés habituels']},
 swallow:{0:['Poursuivre à la cuillère en petites quantités','Retenter avec une boisson épaissie avant le bilan'],1:['Reprendre dès que la voix est redevenue claire','Tester progressivement les liquides pendant le repas'],2:['Écraser tous les traitements avec les aliments','Reprendre d’abord les médicaments liquides sans bilan']},
 frail:{0:['Préfragile','Dépendante pour les actes essentiels'],1:['Chutes et ralentissement cognitif','Baisse de vision et difficulté de transfert'],2:['Limiter les déplacements pour économiser les réserves','Réévaluer dès la première perte d’autonomie']},
 home:{1:['Ancienneté de la retraite et antécédents familiaux','Durée du transport et nombre de visites reçues'],2:['Reporter l’évaluation des aides après le retour','Proposer d’emblée un hébergement permanent']},
 will:{1:['L’aîné des enfants même si une personne de confiance existe','Le proche qui assure habituellement les démarches bancaires'],2:['Recueillir la signature de la personne de confiance comme décision','Confier la décision à la majorité familiale']},
 comfort:{1:['Terminer le transfert plus rapidement puis évaluer','Proposer un anxiolytique pour faciliter les mobilisations'],2:['Se fier à l’absence de plainte verbale au repos','Reconduire le traitement sans nouvel examen pendant les soins']},
 haldrop:{3:['Valider après réduction de moitié','Espacer les prises de lévodopa et d’Haldol']},
 anti:{1:['Deux effets diurétiques responsables de la douleur','Deux traitements augmentant la contraction vésicale'],3:['Conseiller un décalage d’horaire sans revoir l’association','Changer la forme galénique sans revoir les molécules']},
 withdraw:{1:['Surdosage aigu en alprazolam','Trouble anxieux ancien sans lien avec les prises'],2:['Substituer un hypnotique sans bilan du sevrage','Attendre la prochaine consultation programmée']},
 patch:{0:['Sevrage de rivastigmine','Effet attendu d’une dose d’entretien'],1:['Retirer le plus ancien puis réévaluer au prochain change','Conserver les deux jusqu’à l’avis du lendemain'],2:['Alterner chaque jour les épaules sans noter le retrait','Noter l’heure de pose sans contrôler la peau']},
 mood:{1:['Prévoir un entretien ambulatoire le lendemain matin','Confier le retour à un proche avec une ordonnance'],2:['Limiter le suivi à un renouvellement mensuel','Reporter la consultation jusqu’au retour des troubles du sommeil']}
};
export function revise(source){
 const c={...source,brief:initial[source.id]||source.brief,title:titles[source.id]||source.title};
 const id=c.id,[pos,focus,ask,yes,no,other,event,trap]=probes[id];
 const old=c.steps.map((s,i)=>{
  const pair=alternatives[id]?.[i];
  return pair?{...s,old:i,opts:[s.opts[0],...pair],feedback:undefined}:{...s,old:i}
 });
 const exam=q(ask,yes,no,other,'Le résultat est consigné dans le dossier.','Quelle donnée modifierait ta prochaine décision ?',{
  kind:'exam',focus,event,old:pos<0?-pos-1:undefined,feedback:['','Cette démarche ne répond pas à la priorité recherchée ici. Reprends les données du cas.','Cette démarche ne permet pas de trancher la question immédiate. Relis le motif.']
 });
 c.trap=trap;
 c.notes=[]; // The chart is populated from discoveries, never from the solved legacy case.
 c.steps=[...old];c.steps.splice(pos<0?-pos-1:pos,pos<0?1:0,exam);
 if(plans[id])writeRx(c,exam,old);
 if(id==='p10'){
  c.steps=[exam,simple(leads.p10,'Regarde ce qui a déjà été administré.',{kind:'decide'}),
   q('Quelle substance a-t-elle déjà reçue ?','Zopiclone','Zolpidem','Loprazolam','Imovane contient de la zopiclone. La prise de 3,75 mg a déjà eu lieu.','Reprends la feuille d’administration.',{context:'Imovane 3,75 mg donné à 22 h.'}),
   {...old[4],before:null,frame:['Le matin','dizzy',[73,123,71,97,36.8],'Aucune nouvelle dose cette nuit. Un goût amer et des vertiges persistent au lever.']}];
 }
 if(id==='p11'){
  c.mood='sleep';c.steps=[exam,simple(leads.p11,'La saturation suffit-elle sous oxygène ?',{kind:'decide'}),
   q('Une fois l’urgence prise en charge, quelle association signaler si Seresta était envisagé ?','Oxazépam et morphine, dépression respiratoire accrue','Sertraline et morphine, baisse du sodium','Zopiclone et morphine, risque de sevrage','Seresta contient de l’oxazépam. Cette benzodiazépine peut aggraver la sédation et la dépression respiratoire d’un opioïde.','Identifie la famille de Seresta avant de raisonner sur le risque.',{context:'L’équipe a pris le relais. Aucun anxiolytique donné.'})];
  c.question='Quels signes imposent une alerte et pourquoi éviter le sédatif ?';
  c.memo=['Somnolence et respiration lente sous morphine, même si la saturation semble rassurante.','Alerte urgente et soutien des fonctions vitales.','Ne pas ajouter d’oxazépam. Réviser avec l’équipe les prises et la surveillance.'];
 }
 if(id==='haldrop'){
  c.steps=[simple(leads.haldrop,'La prescription est-elle compatible avec le terrain ?',{old:0}),exam,{...old[3],ask:'Quelle décision pour cette ligne ?',kind:'decide'}];
  c.memo=['Rechercher la cause et sécuriser le patient.','Repérer la maladie de Parkinson.','Écarter l’halopéridol, alerter et faire revoir la prescription.'];
 }
 if(id==='p1'){old[3].repeat=[92,144,79,98,37.1];old[3].mood='calm';old[3].event='Drainage effectué. Il se détend et la douleur recule.'}
 if(id==='p4')Object.assign(old[1],{ask:'Quel plan proposer pour le Temesta ?',context:'Lorazépam quotidien depuis neuf mois. Elle souhaite réduire.'});
 if(id==='p12')old[0].why='Cette association de signes fait suspecter une complication grave du neuroleptique. Agir immédiatement.';
 if(id==='stand'){exam.repeat=[88,120,70,97,36.7];exam.mood='dizzy';old[1].ask='Comment interpréter cette variation ?'}
 if(id==='stroke'){old[1].opts[0]='7 h 45, dernière heure normale, et découverte à 9 h';old[1].ask='Quelles heures transmettre ?'}
 if(id==='anti'){exam.mood='calm';old[2].label='Reconstitue la prise antérieure pour le bilan. Aucune administration.'}
 if(id==='bottle'){old[2].label='Reconstitue la dose retrouvée dans le pilulier, sans la donner.'}
 if(id==='low')old[1].ask='Quelle action ici ?';
 if(id==='mood')old[1].ask='Quelle décision immédiate ?';
 if(id==='floor'){old[1].ask='Quel examen demander maintenant ?';old[2].ask='Quelles complications aiguës rechercher après plusieurs heures au sol ?'}
 if(id==='stool')old[2].ask='Comment traiter après cet examen rassurant sur la gravité ?';
 if(id==='p13')old[0].ask='Quelle complication du tracé redouter ?';
 if(id==='p5')old[1].ask='Que faire de la prochaine prise ?';
 if(id==='quiet')old[1].ask='Quel syndrome est le plus probable ?';
 if(id==='potassium')old[1].ask='Que faire malgré ce tracé ?';
 if(id==='withdraw')old[1].ask='Que suspecter à partir de cette chronologie ?';
 if(id==='agitation')old[1].ask='Quelle prise en charge privilégier ?';
 if(id==='trauma')old[1].ask='Quel bilan malgré l’examen initial ?';
 if(id==='comfort')old[1].ask='Comment adapter le soin ?';
 if(id==='frail')old[0].ask='Selon les critères de Fried, quel est son statut ?';
 const pivot=c.steps.find(s=>s.kind==='decide')||c.steps.find((s,i)=>i>c.steps.indexOf(exam)&&s.kind==='act')||c.steps.at(-1);
 (c.rx?c.steps.at(-1):pivot).trap=trap;
 return c
}
