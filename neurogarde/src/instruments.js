// Measurements are synthetic, local to the vignette and independent of user input.
// Every finding also has a textual alternative for keyboard and reduced motion.
const hip=[
 ['Comparer les deux chevilles','Allongée, bassin de face. Compare sans tirer sur les jambes.'],
 ['Observer l’orientation des pieds','Les talons ne sont pas au même niveau. Le membre droit paraît plus court.'],
 ['Noter les signes','Le pied droit est tourné vers l’extérieur. Douleur de l’aine du même côté. Aucun test d’appui.']
];
const postural=[
 ['Mesurer après repos couché','Repos couché depuis 5 minutes. Traumatisme et urgence écartés.'],
 ['Mesurer à 1 minute avec aide','Couché · 148/82 mmHg, pouls 76/min. Le patient peut se lever accompagné.'],
 ['Sécuriser et noter les valeurs','Debout à 1 min · 120/70 mmHg, pouls 88/min. Il signale un vertige. On interrompt le test.']
];
const tests={
 grip:[['Essai 1 · serrer','Assise, coude fléchi, poignet neutre. Un repos est prévu entre les essais.'],['Essai 2 · serrer','1er essai · 13 kg à droite, 11 kg à gauche.'],['Essai 3 · serrer','2e essai · 14 kg à droite, 12 kg à gauche.'],['Consigner les six valeurs','3e essai · 12 kg à droite, 12 kg à gauche.']],
 walk:[['Lancer le chronomètre','Couloir dégagé, accompagnement de sécurité. Allure habituelle.'],['Noter le temps','Quatre mètres en 6,25 secondes à son allure habituelle.']],
 floor:hip,fracture:hip,stand:postural,
 stroke:[['Demander un sourire','Le témoin est en ligne avec les secours.'],['Faire tendre les deux bras','Au sourire, le coin droit de la bouche reste abaissé.'],['Faire répéter une phrase','Le bras droit du patient retombe.'],['Demander l’heure au témoin','Les mots sont incompréhensibles.']],
 heel:[['Presser doucement','Le talon est déchargé. La peau est intacte et rouge au centre.'],['Relâcher','La peau autour pâlit sous la pression. Le centre reste rouge.'],['Noter l’aspect','Après relâchement, la rougeur centrale persiste sur peau intacte.']],
 sacrum:[['Inspecter les tissus','Le sacrum est déchargé. La plaie est découverte.'],['Noter les tissus visibles','Fond rose humide, sans graisse visible, ni fibrine ni nécrose.']],
 p1:[['Palper prudemment','Il désigne le bas du ventre. Pas de miction depuis hier.'],['Mesurer le volume vésical','Bombement douloureux au-dessus du pubis.'],['Consigner le volume','Échographie vésicale simulée · 780 mL.']],
 p0:[['Évaluer la douleur et le transit','Soins interrompus. L’équipe reste auprès de Madeleine.'],['Contrôler la vessie','Pas de grimace douloureuse au repos, transit habituel.'],['Interroger la soignante','Pas de distension vésicale. L’attention reste habituelle.']],
 low:[['Mesurer au doigt','Le lecteur est prêt. André présente un malaise.'],['Questionner sur la déglutition','Glycémie 0,52 g/L. Il répond aux questions.']],
 sip:[['Observer la prise du verre','Un verre de 150 mL est à côté de la carafe, hors de portée.'],['Rapprocher le verre','La carafe est trop lourde. Léonie saisit le verre contenant 150 mL.'],['Relever ce qui reste','Il reste 70 mL dans le verre. Aucune fausse route observée.']],
 weight:[['Retrouver la pesée précédente','Le service utilise la même balance à chaque pesée.'],['Peser aujourd’hui','Il y a un mois · 70 kg, sur la balance du service.'],['Consigner les poids','Aujourd’hui · 63 kg. Pas d’œdèmes.']],
 p13:[['Lire le QT corrigé','Le compte rendu de l’électrocardiogramme est disponible.'],['Vérifier les ions et les traitements','QT corrigé · 516 ms.'],['Consigner les risques','Potassium · 3,0 mmol/L. Escitalopram en cours.']],
 patch:[['Inspecter le premier site','L’équipe recherche les dispositifs encore en place.'],['Vérifier l’autre côté','Un patch daté de ce matin. La veille, le site était différent.'],['Compter les dispositifs','Le patch d’hier est encore en place, en plus de celui du jour.']],
 p11:[['Observer le thorax','Observation accélérée de 15 secondes simulées pendant l’alerte. Un cycle comprend inspiration et expiration.'],['Vérifier réponse et traitements','Deux cycles respiratoires sur 15 secondes. Il répond difficilement à la voix.']],
 lung:[['Comparer les deux bases','L’équipe assure les soins respiratoires.'],['Consulter l’imagerie','Des crépitants sont localisés à la base droite.']],
 quiet:[['Appeler par son prénom','La saturation et la tension sont affichées.'],['Tester l’attention','« Oui… je vous écoute. » Elle ouvre les yeux. Glycémie 1,04 g/L.'],['Comparer avec hier','Elle commence les mois à l’envers « décembre… novembre… » puis s’interrompt et s’assoupit.']],
 p5:[['Lire l’ordonnance','Le bilan est en cours.'],['Chercher une automédication','Téralithe au long cours.'],['Interroger sur les pertes digestives','Ibuprofène ajouté pour le dos.']],
 p10:[['Lire la ligne prescrite','La prescription du soir de Denise est disponible.'],['Lire la feuille d’administration','Imovane 3,75 mg au coucher.'],['Vérifier auprès de l’équipe','Ligne signée à 22 h.']],
 withdrawal:[['Lire le traitement de ville','Les ordonnances de ville et du service sont disponibles.'],['Lire le traitement du service','Xanax chaque jour depuis deux ans.'],['Appeler la pharmacie','Le traitement a disparu de la feuille à l’admission.']],
 fear:[['Observer le tronc','Le kiné est présent, le bilan lésionnel est rassurant.'],['Interroger sur la peur','Le centre du corps recule au lieu d’avancer pendant le transfert. Elle s’agrippe.']],
 frail:[['Chronométrer la marche','Mesure à allure habituelle, avec un parcours sécurisé.'],['Vérifier les autres critères','Quatre mètres en 8 secondes à petits pas, soit 0,50 m/s. La marche est lente.']],
 trauma:[['Tester la réponse aux consignes','Recherche de lésions et surveillance médicale en cours.'],['Examiner les pupilles','Le patient est orienté et suit les consignes.'],['Comparer les deux côtés','Pupilles symétriques et réactives. Pas de déficit moteur évident.']],
 swallow:[['Observer la respiration','Le repas est interrompu, aucune nouvelle gorgée.'],['Écouter la voix','Elle respire, peut parler et tousse efficacement.'],['Transmettre l’observation','Sa voix reste humide, comme gargouillante.']]
};
tests.withdraw=tests.withdrawal;
tests.potassium=[['Monitorage cardiaque et tracé','L’équipe d’urgence est présente.'],['Vérifier la kaliémie et le prélèvement','Le tracé ne montre pas de modification évidente. La surveillance reste en place.']];
export function protocol(c,s){return tests[s.focus]||tests[c.id]}
// Le plan rapproche le geste et la constatation qui lui correspond.
// La marche et le lever restent en plan large pour garder les appuis visibles.
const cameras={
 stroke:['head','head','arms','head'],quiet:['head','head','head'],low:['sugar','sugar'],
 heel:['heel','heel','heel'],sacrum:['surface','section'],sip:['water','water','water'],
 p1:['belly','belly','scan'],p0:['balance','head','belly'],
 stand:['cuff','cuff','assisted'],fear:['balance','transfer'],grip:['grip','grip','grip','grip'],
 swallow:['breath','talk','talk'],p11:['breath','breath'],
 patch:['balance','shoulder','shoulder'],
 weight:['chart','chart','chart'],p13:['chart','chart','chart'],potassium:['chart','chart'],
 rx:['chart','chart','chart']
};
export function examShot(c,s,stage){
 const spot=(cameras[s.focus]||cameras[c.id])?.[stage-1];
 return spot?{spot,role:'patient',protocol:true}:null;
}
// Répliques déclenchées par le dernier geste de l'examen.
// L'échange n'est jamais un deuxième choix, il fait partie du même geste.
export function testimony(c,s){
 if(s.kind!=='exam')return null;
 const [name,question,line,role='patient']=({
  p0:['Soignante','Comment se passent les toilettes malgré les adaptations ?','Depuis trois semaines, on a adapté le soin. Elle donne encore des coups. Un collègue a été blessé.','équipe'],
  p10:['Soignante','L’avez-vous vue prendre le comprimé ?','Oui, je le lui ai donné à 22 h et j’ai signé la feuille.','équipe'],
  p5:[c.patient.split(' ')[0],'Avez-vous eu des vomissements ou de la diarrhée ?','J’ai la diarrhée depuis plusieurs jours. Je bois très peu.'],
  stroke:['Témoin','Quand l’avez-vous vu pour la dernière fois sans ces troubles ?','À 7 h 45, on parlait normalement. C’est à 9 h que je l’ai trouvé comme ça.','proche'],
  fear:[c.patient.split(' ')[0],'Qu’est-ce qui vous retient quand vous vous levez ?','J’ai peur… Je vais retomber.'],
  withdraw:['Pharmacie','Depuis quand prenait-elle ce traitement ? Quand a eu lieu la dernière prise ?','Chaque jour depuis deux ans. D’après le relevé, sa dernière prise remonte à deux jours.','équipe'],
  low:[c.patient.split(' ')[0],'Avez-vous des difficultés pour avaler ?','Non, j’avale normalement. Je me sens très faible.']
 })[c.id]||[];
 return line?{name,question,line,role,spot:'talk',protocol:true,interview:true,k:1,n:0}:null;
}
function picture(c,s,step){
 const id=c.id,a=step-1;
 const box=(label,val,small='')=>`<div class="scopeValue"><span>${label}</span><b>${val}</b><small>${small}</small></div>`;
 if(s.focus==='grip'){
  return `<div class="meterPair">${['Droite','Gauche'].map((side,i)=>`<div><b>${side}</b>${[0,1,2].map(j=>{const kg=[[13,14,12],[11,12,12]][i][j];return `<span><i style="--pct:${a>j?kg*4.5:0}%"></i>${a>j?kg+' kg':'—'}</span>`}).join('')}</div>`).join('')}</div>`
 }
 if(s.focus==='walk'||id==='frail')return a?`<div class="stride"><span></span><i></i><b>4 m</b><time aria-label="Chronomètre">0,00 s</time></div>`:'';
 if(id==='heel')return `<div class="dermis p${a} ${id}"><i></i></div>`;

 if(id==='floor'||id==='fracture')return `<div class="ankles step${a}">
 <svg viewBox="0 0 310 96" role="img" aria-label="Vue depuis les pieds. Jambe droite raccourcie, pied tourné vers le dehors."><g stroke="#86a4c6" stroke-dasharray="4 3"><path d="M22 8h264"/>${a?'<path d="M22 68h264M22 86h264"/>':''}</g>
 <g fill="#91b9d1" stroke="#48769d" stroke-width="2"><rect x="98" y="6" width="31" height="57" rx="12"/><rect x="174" y="6" width="31" height="75" rx="12"/></g>
 <g fill="#ffcfaa" stroke="#ae6b48" stroke-width="2"><path d="M104 56l-19 -9q-13 -2 -12 7q1 7 28 13q20 4 20 -10Z"/><rect x="179" y="54" width="21" height="32" rx="10"/></g>
 <g font-size="12" font-weight="bold" fill="#26465d"><text x="20" y="32">Droite</text><text x="233" y="32">Gauche</text></g>
 ${a===2?'<path d="M97 36Q77 24 65 43l-1 -11m1 11 11 -1" stroke="#ba5018" stroke-width="3" fill="none"/>':''}</svg></div>`;
 if(id==='p11'&&a)return `<div class="breathLine"><svg viewBox="0 0 290 68" aria-hidden="true"><path d="M5 46 Q22 46 37 16 T80 28 T124 46 L146 46 Q163 46 178 16 T221 28 T265 46 L285 46"/><text x="5" y="65">0 s</text><text x="255" y="65">15 s</text></svg></div>`;
 if(id==='sip')return `<div class="cupTest"><i style="--level:${a<2?88:41}%"></i>${a<2?'150':'70'} mL</div>`;
 if(id==='stand'&&a)return box('mmHg',a===1?'148 / 82':'120 / 70',a===1?'Couché':'Debout');

 if(id==='patch'&&a)return `<div class="patchTest"><i>Jour J</i>${a===2?'<i>J − 1</i>':''}</div>`;
 return ''
}
export function equipment(c,s,stage){
 const lines=protocol(c,s);if(!lines)return;
 const [action,detail]=lines[stage-1];
 return {action,detail,image:picture(c,s,stage),count:lines.length}
}

// Les choix sont courts pour rester lisibles sur le téléphone. À la validation,
// restituer le verbe et les éléments attendus sans résoudre la question suivante.
export const bladderExam='Rechercher un globe vésical par une palpation sus-pubienne prudente. Mesurer le volume vésical par échographie au lit si elle est disponible sans retarder la prise en charge d’une rétention aiguë évidente.';
const answers={
 p1:bladderExam,
 p0:'Évaluer une douleur provoquée par les soins. Rechercher une constipation, un fécalome ou une rétention aiguë d’urine.',
 p13:'Lire le QT corrigé sur l’ECG. Contrôler la kaliémie et rechercher les médicaments associés qui allongent le QT.',
 p10:'Vérifier sur la feuille d’administration le médicament, la dose, l’heure et la signature. Confirmer la prise auprès de la soignante.',
 p5:'Reconstituer les prises de lithium et l’automédication, en particulier les anti-inflammatoires. Rechercher des pertes digestives et une baisse des apports hydriques.',
 p11:'Évaluer immédiatement la vigilance et la respiration, notamment la fréquence respiratoire. Vérifier les prises effectives d’opioïdes et des autres sédatifs.',
 quiet:'Contrôler la vigilance, la respiration, la saturation en oxygène, la pression artérielle et la glycémie capillaire.',
 stand:'Mesurer pression artérielle et pouls après 5 minutes de repos couché, puis debout avec aide à 1 et 3 minutes si toléré. Interrompre le test et remettre le patient en sécurité dès le malaise.',
 fear:'Observer le transfert assis-debout avec aide. Rechercher une rétropulsion, un agrippement et la peur de retomber.',
 weight:'Comparer le poids actuel au poids habituel et au poids mesuré un mois plus tôt dans les mêmes conditions. Rechercher des œdèmes.',
 sip:'Observer l’accès au verre, sa préhension et la capacité à le porter à la bouche. Comparer les volumes servi et restant.',
 heel:'Décrire une peau intacte et rechercher un blanchiment de la rougeur par pression douce sur le talon déchargé.',
 sacrum:'Décrire la profondeur, les tissus exposés et le fond de la plaie. Ici, perte cutanée partielle, fond rose humide, sans graisse visible, fibrine ni nécrose.',
 potassium:'Réaliser immédiatement un ECG à 12 dérivations et maintenir une surveillance continue du rythme pendant les soins urgents.',
 low:'Mesurer immédiatement la glycémie capillaire et vérifier la vigilance et la sécurité de la déglutition.',
 stroke:'Pendant l’alerte, faire sourire, lever les deux bras et répéter une phrase. Dater le début des signes ou, si l’heure est inconnue, le dernier moment sans symptôme et la découverte.',
 swallow:'Après interruption du repas, évaluer la respiration, l’efficacité de la toux, la voix et la gestion des sécrétions sans redonner à boire.',
 frail:'Chronométrer la marche à allure habituelle sur un trajet standardisé et sécurisé. Comparer la vitesse à la référence adaptée.',
 withdraw:'Comparer les traitements de ville aux administrations depuis l’entrée. Confirmer les prises habituelles et la date de la dernière prise auprès de la pharmacie.',
 patch:'Inspecter la peau, compter les dispositifs en place et vérifier leurs dates de pose et de retrait.',
 grip:'Mesurer la force de préhension au dynamomètre, dans des conditions standardisées. Répéter les essais des deux côtés avec repos et noter les valeurs en kilogrammes.',
 walk:'Mesurer la vitesse de marche habituelle sur un trajet sécurisé de 4 mètres en chronométrant le parcours.'
};
export function examAnswer(c,s){return s.kind==='exam'?(answers[s.focus]||answers[c.id]):''}
