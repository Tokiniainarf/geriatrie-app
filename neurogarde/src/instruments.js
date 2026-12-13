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
 grip:[['Essai 1 · serrer','Assise, coude fléchi, poignet neutre. Compare les meilleures prises, avec repos entre les essais.'],['Essai 2 · serrer','1er essai · 13 kg à droite, 11 kg à gauche.'],['Essai 3 · serrer','2e essai · 14 kg à droite, 12 kg à gauche.'],['Consigner les six valeurs','3e essai · 12 kg à droite, 12 kg à gauche.']],
 walk:[['Lancer le chronomètre','Couloir dégagé, accompagnement de sécurité. Allure habituelle.'],['Noter le temps','Trajet de 4 m en 6,25 s. Reconstitution accélérée deux fois.']],
 floor:hip,fracture:hip,stand:postural,
 stroke:[['Demander un sourire','Le témoin est en ligne avec les secours.'],['Faire tendre les deux bras','Le coin droit de la bouche s’abaisse.'],['Faire répéter une phrase','Le bras droit retombe. Repère le côté du patient.'],['Préciser l’heure avec le témoin','Les mots sont incompréhensibles. Le témoin a vu le patient normal à 7 h 45.']],
 heel:[['Presser doucement','Peau intacte, talon déchargé. Observe la zone rouge au centre.'],['Relâcher','La peau autour pâlit sous la pression. Observe le centre.'],['Noter l’aspect','La zone centrale est restée rouge à la pression. La peau est toujours fermée.']],
 sacrum:[['Inspecter les tissus','Observe la profondeur de la perte de substance.'],['Noter les tissus visibles','Fond rose humide, sans graisse visible, ni fibrine ni nécrose.']],
 p1:[['Palper prudemment','Il désigne le bas du ventre. Pas de miction depuis hier.'],['Mesurer le volume vésical','Bombement douloureux au-dessus du pubis.'],['Consigner le volume','Échographie vésicale simulée · 780 mL.']],
 p0:[['Évaluer la douleur et le transit','Soins interrompus. L’équipe reste auprès de Madeleine.'],['Contrôler la vessie','Pas de grimace douloureuse au repos, transit habituel.'],['Interroger la soignante','Pas de distension vésicale. L’attention reste habituelle.']],
 low:[['Mesurer au doigt','Lecture de la glycémie actuelle pendant le malaise.'],['Vérifier la déglutition','Glycémie 0,52 g/L. Il répond aux questions.']],
 sip:[['Observer la prise du verre','Un verre de 150 mL est à côté de la carafe, hors de portée.'],['Rapprocher le verre','Elle ne peut pas soulever la carafe, mais peut prendre le verre.'],['Relever ce qui reste','Il reste 70 mL dans le verre. Aucune fausse route observée.']],
 weight:[['Retrouver la pesée précédente','Utilise des pesées comparables.'],['Peser aujourd’hui','Il y a un mois · 70 kg, sur la balance du service.'],['Consigner les poids','Aujourd’hui · 63 kg. Pas d’œdèmes.']],
 p13:[['Lire le QT corrigé','Lis la mesure reportée sur le compte rendu.'],['Vérifier les ions et les traitements','QT corrigé · 516 ms.'],['Consigner les risques','Potassium · 3,0 mmol/L. Escitalopram en cours.']],
 patch:[['Inspecter le premier site','L’équipe recherche les dispositifs encore en place.'],['Vérifier l’autre côté','Un patch daté de ce matin. La veille, le site était différent.'],['Compter les dispositifs','Le patch d’hier est encore en place, en plus de celui du jour.']],
 p11:[['Observer le thorax','Observation accélérée de 15 secondes simulées pendant l’alerte. Un cycle comprend inspiration et expiration.'],['Vérifier réponse et traitements','Deux cycles respiratoires sur 15 secondes. Il répond difficilement à la voix.']],
 lung:[['Comparer les deux bases','L’équipe assure les soins respiratoires.'],['Consulter l’imagerie','Des crépitants sont localisés à la base droite.']],
 quiet:[['Appeler par son prénom','La saturation et la tension sont affichées.'],['Tester l’attention','« Oui… je vous écoute. » Elle ouvre les yeux. Glycémie 1,04 g/L.'],['Comparer avec hier','Elle commence les mois à l’envers « décembre… novembre… » puis s’interrompt et s’assoupit.']],
 p5:[['Lire l’ordonnance','Le bilan est en cours.'],['Chercher une automédication','Téralithe au long cours.'],['Vérifier les pertes récentes','Ibuprofène ajouté pour le dos, plusieurs jours de diarrhée.']],
 p10:[['Lire la ligne prescrite','Le patient peut confondre une prescription avec une prise réelle.'],['Lire la feuille d’administration','Imovane 3,75 mg au coucher.'],['Vérifier auprès de l’équipe','Ligne signée à 22 h. La soignante confirme la prise.']],
 withdrawal:[['Lire le traitement de ville','Compare les deux ordonnances.'],['Lire le traitement du service','Xanax chaque jour depuis deux ans.'],['Appeler la pharmacie','Le traitement a disparu de la feuille à l’admission.']],
 fear:[['Observer le tronc','Le kiné est présent, le bilan lésionnel est rassurant.'],['Interroger sur la peur','Le centre du corps recule au lieu d’avancer pendant le transfert. Elle s’agrippe.']],
 frail:[['Chronométrer la marche','Mesure à allure habituelle, avec un parcours sécurisé.'],['Vérifier les autres critères','Progression lente à pas courts. Le résultat est inférieur aux références adaptées pour sa vitesse.']],
 trauma:[['Tester la réponse aux consignes','Recherche de lésions et surveillance médicale en cours.'],['Examiner les pupilles','Le patient est orienté et suit les consignes.'],['Comparer les deux côtés','Pupilles symétriques et réactives. Pas de déficit moteur évident.']],
 swallow:[['Observer la respiration','Le repas est interrompu, aucune nouvelle gorgée.'],['Écouter la voix','Elle respire, peut parler et tousse efficacement.'],['Transmettre l’observation','Sa voix reste humide, comme gargouillante.']]
};
tests.withdraw=tests.withdrawal;
tests.potassium=[['Monitorage cardiaque et tracé','L’équipe d’urgence est présente.'],['Vérifier la kaliémie et le prélèvement','Le tracé ne montre pas de modification évidente. La surveillance reste en place.']];
export function protocol(c,s){return tests[s.focus]||tests[c.id]}
function picture(c,s,step){
 const id=c.id,a=step-1;
 const box=(label,val,small='')=>`<div class="scopeValue"><span>${label}</span><b>${val}</b><small>${small}</small></div>`;
 if(s.focus==='grip'){
  return `<div class="meterPair">${['Droite','Gauche'].map((side,i)=>`<div><b>${side}</b>${[0,1,2].map(j=>{const kg=[[13,14,12],[11,12,12]][i][j];return `<span><i style="--pct:${a>j?kg*4.5:0}%"></i>${a>j?kg+' kg':'—'}</span>`}).join('')}</div>`).join('')}</div>`
 }
 if(s.focus==='walk'||id==='frail')return a?`<div class="stride"><span></span><i></i><b>${s.focus==='walk'?'4 m':'Arrivée'}</b></div>`:'';
 if(id==='heel'||id==='sacrum')return `<div class="dermis p${a} ${id}"><i></i></div>`;
 if(id==='p1'&&a===2)return `<div class="scanView"><i></i><strong>780 mL</strong></div>`;
 if(id==='floor'||id==='fracture')return `<div class="ankles step${a}">
 <svg viewBox="0 0 310 96" role="img" aria-label="Vue depuis les pieds. Jambe droite raccourcie, pied tourné vers le dehors."><g stroke="#86a4c6" stroke-dasharray="4 3"><path d="M22 8h264"/>${a?'<path d="M22 68h264M22 86h264"/>':''}</g>
 <g fill="#91b9d1" stroke="#48769d" stroke-width="2"><rect x="98" y="6" width="31" height="57" rx="12"/><rect x="174" y="6" width="31" height="75" rx="12"/></g>
 <g fill="#ffcfaa" stroke="#ae6b48" stroke-width="2"><path d="M104 56l-19 -9q-13 -2 -12 7q1 7 28 13q20 4 20 -10Z"/><rect x="179" y="54" width="21" height="32" rx="10"/></g>
 <g font-size="12" font-weight="bold" fill="#26465d"><text x="20" y="32">Droite</text><text x="233" y="32">Gauche</text></g>
 ${a===2?'<path d="M97 36Q77 24 65 43l-1 -11m1 11 11 -1" stroke="#ba5018" stroke-width="3" fill="none"/>':''}</svg></div>`;
 if(id==='p11'&&a)return `<div class="breathLine"><svg viewBox="0 0 290 68" role="img" aria-label="Deux cycles en quinze secondes"><path d="M5 46 Q22 46 37 16 T80 28 T124 46 L146 46 Q163 46 178 16 T221 28 T265 46 L285 46"/><text x="5" y="65">0 s</text><text x="255" y="65">15 s</text></svg></div>`;
 if(id==='sip')return `<div class="cupTest"><i style="--level:${a<2?88:41}%"></i>${a<2?'150':'70'} mL</div>`;
 if(id==='stand'&&a)return box('mmHg',a===1?'148 / 82':'120 / 70',a===1?'Couché':'Debout');
 if(id==='low'&&a)return box('Glycémie','0,52','g/L');
 if(id==='weight'&&a)return box('Balance',a===1?'70,0':'63,0','kg');
 if(id==='p13'&&a)return box('QT corrigé','516','ms');
 if(id==='patch'&&a)return `<div class="patchTest"><i>Jour J</i>${a===2?'<i>J − 1</i>':''}</div>`;
 return ''
}
export function equipment(c,s,stage){
 const lines=protocol(c,s);if(!lines)return;
 const [action,detail]=lines[stage-1];
 return {action,detail,image:picture(c,s,stage),count:lines.length}
}
