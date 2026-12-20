// Une seule action par étape de l'ordonnance. La fiche de la molécule ne
// contient ni marque, ni dosage, ni indice sur le conditionnement suivant.
const records={
 p3:['Hypnotique apparenté','Insomnie sévère','Zolpidem. Recours exceptionnel dans cette insomnie sévère et transitoire, après prise en charge des facteurs déclenchants.'],
 p6:['ISRS','Épisode dépressif','Sertraline, inhibiteur sélectif de la recapture de la sérotonine (ISRS).'],
 p0:['Antipsychotique','Agressivité persistante','Rispéridone. Uniquement dans cette situation d’agressivité persistante avec risque de dommage, après échec des mesures non médicamenteuses, dans une maladie d’Alzheimer modérée à sévère.'],
 p2:['ISRS','Épisode dépressif','Escitalopram, inhibiteur sélectif de la recapture de la sérotonine.'],
 p7:['Antipsychotique','Psychose et Parkinson','Clozapine dans la psychose de la maladie de Parkinson après échec des stratégies habituelles, sous contrôle spécialisé.'],
 p9:['Thymorégulateur','Trouble bipolaire I','Lamotrigine pour prévenir les épisodes dépressifs d’un trouble bipolaire de type I à prédominance dépressive.'],
 p8:['Antidépresseur','Épisode dépressif','Mirtazapine, antidépresseur pouvant favoriser somnolence et augmentation de l’appétit.'],
 adjust:['ISRS','Ordonnance d’Irène','Escitalopram. Inscrire ce nom de substance active pour identifier sans ambiguïté le traitement de l’ordonnance.'],
 pump:['Benzodiazépine','Sédation proportionnée','Midazolam injectable, en première intention pour la sédation proportionnée discutée ici. Titration et surveillance par l’équipe formée, avec poursuite des soins de confort.']
};
// Les horaires ci-dessous concernent cette vignette. Les posologies font
// l'objet d'une décision distincte, après le choix du schéma de prise.
const plans={
 p3:[['Coucher','Une prise','moon'],['Dans la nuit','Aucune reprise','stop'],['Deux nuits au plus','Réévaluation prévue dans ce cas'],
  'Voie orale, une seule prise au coucher, sans reprise dans la nuit. Essai limité à deux nuits dans ce cas, puis réévaluation.'],
 p6:[['Au repas','Gélule par voie orale','meal'],['Chaque jour','Une prise','day'],['Matin ou soir','Prévoir un contrôle précoce'],
  'Sertraline en gélule, voie orale, une prise par jour au cours d’un repas, le matin ou le soir. Prévoir un contrôle précoce.'],
 p0:[['Matin','Une prise','sun'],['Soir','Une prise','moon'],['Six semaines au maximum','Réévaluer souvent et arrêter dès que possible'],
  'Voie orale, deux prises par jour. Réévaluations fréquentes, arrêt dès que possible, sans dépasser six semaines dans cette indication.'],
 p2:[['Chaque jour','Une prise','day'],['Suivi précoce','Tolérance','review'],['Voie orale','Surveiller l’humeur et le risque suicidaire'],
  'Voie orale en une prise quotidienne. Organiser une surveillance précoce de la tolérance et du risque suicidaire.'],
 p7:[['Premier soir','Une prise','moon'],['Puis','Par paliers','steps'],['Suivi spécialisé','Tolérance clinique et suivi des neutrophiles'],
  'Voie orale, première prise le soir, augmentation lente sous surveillance clinique et hématologique spécialisée.'],
 p9:[['Semaine 1','Chaque jour','week'],['Semaine 2','Même dose','week'],['Premier palier de deux semaines','Schéma de monothérapie dans ce cas'],
  'Voie orale en une prise par jour, pendant deux semaines au premier palier dans ce schéma sans valproate ni inducteur.'],
 p8:[['Au coucher','Une prise','moon'],['Au réveil','Vigilance','sun'],['Voie orale · chaque soir','Vérifier somnolence, vertiges et chutes'],
  'Une prise quotidienne par voie orale, de préférence le soir au coucher. Vérifier la vigilance au réveil.']
};
export function prescription(c,s){
 if(s.kind==='select'&&records[c.id]){
   const [family,use,answer]=records[c.id];
   return {place:'lit',location:'Principes actifs',at:'Choix de la molécule',subject:'Principe actif',
     action:'tiroir',voice:'tiroir',label:'Choisir la molécule',cue:s.ask,decision:s.opts[0],
     play:'Molécule retenue',duration:3060,record:{family,use},answer,effect:family+' · '+use}
 }
 if(s.kind==='regimen'&&plans[c.id]){
   const [a,b,legend,answer]=plans[c.id],drug=String(s.context).split(' · ').at(-1);
   return {place:'lit',location:'Plan de prise',at:'Schéma discuté',subject:'Rythme et suivi',
     action:'agendaPrise',decision:s.opts[0],play:'Préparation du plan de prise',duration:3540,
     schedule:{a,b,legend,drug},answer,effect:legend.join(' · ')}
 }
 return null
}

// Ces observations ne citent ni le nom recherché ni le schéma à essayer.
const outcome={
 p3:[
   ['Tu as choisi une benzodiazépine anxiolytique. Vérifie la classe demandée.','C’est un antihistaminique sédatif. Relis la classe recherchée.'],
   ['Le réveil nocturne expose à une nouvelle prise trop proche du lever.','Le renouvellement dans la nuit expose à une baisse de vigilance au réveil.']
 ],
 p6:[
   ['Cette molécule agit également sur la recapture de noradrénaline.','C’est un antidépresseur tricyclique. Vérifie la famille demandée.'],
   ['Cette gélule ne sert pas à interrompre une crise d’anxiété.','Le fractionnement proposé et le contrôle tardif ne conviennent pas à Fatou.']
 ],
 p0:[
   ['Cet antipsychotique n’a pas l’indication particulière recherchée ici.','La sédation peut masquer le comportement et aggraver le risque de chute.'],
   ['Une prise au besoin risque de devenir un traitement systématique avant la toilette.','Le renouvellement prévu dépasse la durée admise pour cette indication.']
 ],
 p2:[
   ['Ce médicament agit aussi sur la recapture de noradrénaline.','Cet antidépresseur n’est pas un inhibiteur sélectif de la recapture de la sérotonine.'],
   ['Une prise selon l’humeur du jour ne permet pas de juger l’effet du traitement.','Une nuit meilleure ne suffit pas à conclure à la rémission de la dépression.']
 ],
 p7:[
   ['L’antagonisme dopaminergique expose à une aggravation du syndrome parkinsonien.','Cette option risque d’aggraver les symptômes moteurs.'],
   ['La progression proposée augmente notamment le risque d’hypotension.','L’absence de suivi programmé expose à méconnaître un effet indésirable grave.']
 ],
 p9:[
   ['L’indication demandée concerne la prévention dans un trouble bipolaire de type I.','Réexamine l’indication précise de prévention des épisodes dépressifs.'],
   ['Une augmentation aussi rapide accroît le risque d’éruption cutanée grave.','Ce traitement de fond ne s’adapte pas aux fluctuations quotidiennes de l’humeur.']
 ],
 p8:[
   ['Le profil recherché associe sédation fréquente et augmentation possible de l’appétit.','Réexamine les effets recherchés en plus de l’action antidépressive.'],
   ['L’appétit du soir ne doit pas décider de la prise de ce traitement de fond.','Une nuit courte ne justifie pas une augmentation de dose.']
 ],
 adjust:[['Deux noms proches peuvent désigner deux substances différentes.','C’est un autre médicament de la même famille. Vérifie la boîte.']],
 pump:[['Un opioïde peut soulager la dyspnée. Il ne faut pas en augmenter la dose dans le but de provoquer une sédation.','Ce médicament ne répond pas à l’indication de sédation proportionnée retenue pour Léon.']]
};
export function prescriptionMiss(c,s,index){
 if((s.kind==='select'||s.kind==='regimen')&&[1,2].includes(index))return outcome[c.id]?.[+(s.kind==='regimen')]?.[index-1];
}
