import {book} from './data.js';
import {cases} from './cases.js';
import {I} from './icons.js';

// One bedside problem, one action, one short written exercise. Indexed by case ID.
export const tracks=[1,4,3,6,0,12,13,2,10,5,7,9,8,11];
export const sessions={2016:'evcp-2016-16',2021:'evcp-2021-32',2024:'evcp-2024-39'};
export const practical=[
 ['Agitation et démence','Les coups persistent pendant les soins. Un soignant a été blessé.',
 'En bloquant certains récepteurs de la dopamine, il peut atténuer l’agressivité mais aussi provoquer de la raideur.',
 'Cherche une cause de détresse. Vérifie le danger et les mesures déjà essayées.',
 'Pourquoi les vertiges au lever changent-ils la décision ?',
 ['Suspecter une baisse de tension au lever, possiblement médicamenteuse.','Sécuriser le lever et mesurer la pression couchée puis debout si possible.','Réévaluer rapidement la tolérance et l’indication. Ici, six semaines au maximum.'],
 'Cherche la solution de rispéridone. Sa marque commence par les mêmes trois lettres que la molécule.','La pression chute quand elle se met debout. Quel accident prévenir ?',2021],
 ['Confusion brutale','L’EHPAD appelle. André, 79 ans, ne reconnaît plus sa chambre depuis ce matin. Il essaie de se lever.',
 'Il bloque des récepteurs de la dopamine. Les mouvements peuvent devenir plus difficiles.',
 'Sécurise le patient et cherche la cause en urgence. Demande ce qui a changé et depuis quand.',
 'Quelle est ta conduite immédiate ? Justifie ton choix concernant l’Haldol.',
 ['Évoquer une confusion aiguë devant le début brutal et l’attention fluctuante.','Sécuriser, rassurer et traiter en urgence la rétention urinaire douloureuse.','Écarter l’halopéridol, contre-indiqué dans la maladie de Parkinson. Poursuivre le bilan et la surveillance.'],
 'Croise la douleur, les dernières urines et la maladie neurologique.','La douleur s’améliore. L’attention est-elle redevenue stable ?',2024],
 ['Humeur inchangée à J5','Lucie ne ressent toujours aucun plaisir après quelques jours de traitement.',
 'La sérotonine reste disponible plus longtemps. L’humeur, elle, évolue sur plusieurs semaines.',
 'Vérifie le risque suicidaire et la tolérance sans attendre le bénéfice.',
 'À J5, comment interpréter l’absence de bénéfice et organiser le suivi ?',
 ['Le délai est trop court pour conclure à un échec.','Rechercher des idées suicidaires et des effets indésirables, vérifier les prises.','Maintenir un suivi rapproché et réévaluer la réponse après deux à quatre semaines.'],
 'Repère la marque qui commence par « Sero ». La sertraline est une autre molécule.','Compare le temps écoulé au délai habituel de réponse.',0],
 ['Insomnie et lever nocturne','Marcel a pris son somnifère. Trois heures plus tard, il réclame un second comprimé.',
 'Il renforce le frein naturel du cerveau. Le sommeil arrive plus facilement, les réflexes ralentissent aussi.',
 'Vérifie la prise déjà faite et le risque de chute au lever.',
 'Que répondre à Marcel et que surveiller cette nuit ?',
 ['Ne pas redonner de zolpidem cette nuit.','Accompagner le lever et surveiller vigilance et équilibre.','Rechercher une cause du réveil et réévaluer le besoin du traitement.'],
 'Associe le zolpidem au début du nom « Stil ». L’autre somnifère proposé contient de la zopiclone.','Son réveil ne signifie pas que le médicament a cessé d’agir.',2016],
 ['Chute sous anxiolytique','Deuxième chute. La patiente somnole le jour et prend un anxiolytique depuis longtemps.',
 'Le frein du cerveau est renforcé. L’anxiété peut diminuer, mais la vigilance et l’équilibre aussi.',
 'Vérifie la durée des prises. Un arrêt brutal après un usage prolongé expose au sevrage.',
 'Comment limiter à la fois le risque de chute et le risque de sevrage ?',
 ['Rechercher la part du lorazépam dans les chutes et les autres causes.','Organiser une réduction progressive individualisée avec le prescripteur.','Surveiller sommeil, anxiété et chutes. Adapter les paliers aux symptômes.'],
 'Le traitement est ancien. Pense au risque d’un changement soudain.','Des symptômes réapparaissent au premier palier. Faut-il maintenir ce rythme ?',2016],
 ['Tremblements et déshydratation','Un patient traité pour trouble bipolaire marche de travers et tremble fortement.',
 'Le rein élimine le lithium. Si le rein fonctionne moins bien, le lithium peut s’accumuler.',
 'Vérifie l’hydratation et les médicaments associés. Une intoxication possible est une urgence.',
 'Quel diagnostic suspectes-tu et que demandes-tu sans délai ?',
 ['Suspecter une intoxication au lithium sur déshydratation et dégradation rénale.','Suspendre le lithium et organiser une évaluation urgente.','Demander sans attendre lithiémie, fonction rénale, ionogramme et ECG. Surveiller la clinique.'],
 'Quel médicament dépend du rein et peut donner tremblements et troubles de la marche ?','La concentration sanguine et le rein ont changé. Quels contrôles poursuivre ?',0],
 ['Confusion après antidépresseur','Une personne âgée prend un diurétique. Un antidépresseur vient d’être instauré.',
 'La sertraline augmente la disponibilité de sérotonine. Elle peut aussi faire baisser le sodium sanguin.',
 'Une confusion récente justifie une évaluation urgente. Pense à contrôler le sodium.',
 'Le sodium est à 124 mmol/L avec confusion. Comment raisonner ?',
 ['Reconnaître une hyponatrémie symptomatique.','Organiser une évaluation urgente et rechercher aussi les autres causes de confusion.','Réévaluer la sertraline et le diurétique, surveiller la natrémie et l’état neurologique.'],
 'Cherche la gélule dont la marque commence par « Zo ». Vérifie ensuite qu’elle contient bien la sertraline.','Relie le changement mental à la valeur de sodium et aux traitements.',2021],
 ['Fièvre sous clozapine','Une angine fébrile survient entre deux contrôles sanguins.',
 'La clozapine agit sur plusieurs récepteurs. Un risque distinct est la baisse des neutrophiles, des cellules de défense.',
 'Sous clozapine, toute fièvre ou angine justifie un contrôle sanguin immédiat.',
 'Quel risque faut-il éliminer et quel bilan demander ?',
 ['Évoquer une neutropénie potentiellement grave sous clozapine.','Faire évaluer immédiatement et demander une numération avec neutrophiles.','Alerter le prescripteur spécialisé sans attendre le contrôle programmé.'],
 'Dans ce Parkinson, cherche la spécialité qui nécessite une surveillance des globules blancs. Son nom commence par « Lepon ».','Le calendrier habituel suffit-il lorsqu’un signe infectieux apparaît ?',0],
 ['Sommeil et appétit','Une patiente déprimée dort mieux mais se sent vaseuse le matin.',
 'Le blocage du récepteur H1 favorise la somnolence. L’amélioration de l’humeur est plus lente.',
 'Distingue effet sur le sommeil et bénéfice sur la dépression. Surveille aussi le poids.',
 'Que signifie le changement du sommeil et que surveiller au lever ?',
 ['Un effet sédatif peut précéder le bénéfice antidépresseur.','Évaluer la vigilance, les vertiges et le risque de chute.','Réévaluer la tolérance, l’humeur, l’appétit et le poids.'],
 'La mirtazapine est ici l’antidépresseur sédatif. Sa marque commence par « Nor ».','Elle dort mieux mais se sent vaseuse. Quel risque immédiat au lever ?',0],
 ['Éruption sous lamotrigine','Une éruption fébrile survient en début de traitement.',
 'La lamotrigine réduit certaines décharges nerveuses. Le risque cutané explique la montée progressive des doses.',
 'Une éruption peut être grave. Vérifie la date de début, les paliers et les autres médicaments.',
 'Comment réagir à cette éruption fébrile sans autre explication ?',
 ['Suspecter une réaction cutanée médicamenteuse grave.','Arrêter immédiatement la lamotrigine et organiser une évaluation urgente dans ce cas.','Préciser la chronologie, les doses et les traitements associés, notamment le valproate.'],
 'Dans lamotrigine et dans sa marque, les trois premières lettres sont identiques.','Associe le nouveau traitement à la fièvre et à l’éruption. Est-il prudent d’attendre ?',0],
 ['Réveil difficile','Denise a dormi plus longtemps. Au réveil elle a un goût amer et manque de tomber.',
 'Ce somnifère renforce un signal qui ralentit l’activité cérébrale. L’effet peut persister au réveil.',
 'Demande à quelle heure le médicament a été pris et observe les premiers pas.',
 'Comment interpréter le réveil difficile de Denise ?',
 ['Évoquer un effet résiduel de la zopiclone et rechercher les autres causes.','Accompagner la marche et évaluer la vigilance.','Réexaminer l’indication et la durée. Pas de prise supplémentaire la même nuit.'],
 'Le goût amer au réveil évoque la zopiclone. Sa marque commence par un I.','Le sommeil s’est amélioré, mais la marche est moins sûre.',2016],
 ['Anxiété et instabilité','Un patient est plus calme mais marche moins bien depuis son anxiolytique.',
 'En renforçant le frein naturel du cerveau, il peut aussi ralentir les réflexes.',
 'Compare anxiété, vigilance et marche avant et après. Cherche les autres sédatifs.',
 'Quels éléments réévaluer malgré l’amélioration de l’anxiété ?',
 ['Évaluer la sédation et la marche, rechercher les autres causes.','Sécuriser les déplacements et éviter le cumul sédatif.','Réexaminer dose, indication, durée et modalités d’arrêt avec le prescripteur.'],
 'Temesta contient du lorazépam. Cherche l’autre anxiolytique, dont le nom commence par « Seres ».','Le patient est plus calme. Quelle fonction s’est dégradée ?',2016],
 ['Fièvre et rigidité','Un patient sous neuroleptique présente fièvre, raideur et altération de la conscience.',
 'Le blocage de la dopamine peut perturber le mouvement. Une forte fièvre avec rigidité fait craindre un syndrome malin.',
 'Reconnais l’urgence et alerte immédiatement. Ne laisse pas le questionnaire retarder les soins réels.',
 'Quel syndrome suspecter et quelles sont les priorités ?',
 ['Suspecter un syndrome malin des neuroleptiques.','Arrêter immédiatement le neuroleptique et appeler la réanimation.','Surveiller les fonctions vitales et rechercher les complications musculaires et rénales.'],
 'Associe la forte fièvre, la rigidité et le traitement récent.','La température reste élevée. Quelles complications faut-il rechercher ?',2024],
 ['Agitation et risque cardiaque','L’ECG est anormal chez une patiente agitée. Son potassium est bas.',
 'L’halopéridol peut allonger le QT, une durée mesurée sur l’ECG. Le risque de trouble du rythme augmente.',
 'Vérifie l’ECG, le potassium et les autres médicaments qui allongent le QT avant toute décision.',
 'Quels éléments imposent d’écarter l’halopéridol ici ?',
 ['Repérer le QTc prolongé et l’hypokaliémie.','Écarter l’halopéridol et réévaluer l’escitalopram, qui peut aussi allonger le QT.','Assurer surveillance, correction des troubles ioniques et contrôle ECG. Traiter la cause de la confusion.'],
 'Lis le QTc, la kaliémie et le nom de l’antidépresseur ensemble.','La situation se calme. Le risque cardiaque est-il pour autant résolu ?',2024]
];

const doseClues={
 0:'On te demande une seule prise au début du traitement. Le total de la journée est réparti en deux prises identiques.',
 2:'Le patient a plus de 65 ans. Cherche la dose de départ de cette tranche d’âge.',
 3:'Le comprimé est sécable. Chez ce patient âgé, la prise correspond à un demi-comprimé.',
 6:'Vérifie l’indication. Ici on demande le repère du RCP adulte pour dépression, avant adaptation au patient.',
 7:'Dans cette indication de Parkinson, le premier soir correspond au maximum à la moitié du comprimé de 25 mg.',
 8:'Le RCP propose deux doses de départ. La question demande la plus faible, équivalente à un comprimé de cette présentation.',
 9:'Vérifie l’absence de valproate et d’inducteur. On demande le premier palier en monothérapie, semaines 1 et 2.',
 10:'Il s’agit de la dose habituelle après 65 ans, pas du double réservé à des situations exceptionnelles.',
 11:'Divise le total de 40 mg par deux. La réponse reste un total journalier, à répartir.'};
export const nextIndex=i=>tracks[(tracks.indexOf(i)+1)%tracks.length];
export function hints(c,step,seen,issue){
 const p=practical[c.i],m=book[c.id];
 if(step==='assess'){
  const gaps=[['chat','Interroger','Repère le début des symptômes et ce qui a changé.'],['obs','Examiner','Vérifie les signes de gravité et les résultats du bilan.'],['rx','Traitements','Repère les médicaments déjà pris, les ajouts et les arrêts récents.']].filter(([key])=>!seen.has(key));
  return gaps.length?[gaps[0][2],'Touche « '+gaps[0][1]+' » dans le dossier. Il reste '+gaps.length+' élément'+(gaps.length>1?'s':'')+' à consulter.']:['Tu as les trois éléments du bilan.',p[6]+' Touche « Choisir la prise en charge ».']
 }
 if(step==='decide')return [p[6],c.dose?m.dci+' correspond à '+m.brand+'. Sélectionne cette boîte.':c.choices[0]+'. '+c.trap];
 if(step==='dose')return [doseClues[c.i],c.dose[3]+' Entre '+String(c.dose[1]).replace('.',',')+' dans le champ en '+c.dose[2]+'.'];
 if(step==='effect')return ['Compare l’état d’arrivée et le dernier temps du suivi. Lis le ressenti du patient et regarde les constantes.',p[7]];
 if(step==='follow')return [p[7],c.follow[0]+'. '+c.why];
 if(step==='wrong')return ['Relis la raison de l’erreur, puis touche « Reprendre la décision ». Tu peux réessayer.',issue];
 return ['Résume le problème, ta décision et la surveillance en trois lignes.',p[4]]
}

export function createPractice({db,button:B,show,save}){
 db.written??={};
 let at=1;
 const top=(tag,txt)=>`<div class="prTag">${tag}</div><h2>${txt}</h2>`;
 const launch=(cmd,txt,icon='play',cls='primary')=>B(cmd,I(icon,19)+txt,cls);
 const track=(i)=>`<span class="prNumber">${String(tracks.indexOf(i)+1).padStart(2,'0')}</span>`;
 const list=()=>launch('courseList','Tous les cas','list','smallLink');
 const archive=i=>sessions[practical[i][8]]?`<a class="prArchive" href="../index.html?evcp=${practical[i][8]}">Annale EVCP ${practical[i][8]} · ${({2016:'Chute et traitements',2021:'Ordonnance',2024:'Question 8'})[practical[i][8]]} ↗</a>`:'';
 function select(){
  const done=tracks.filter(i=>db.written[i]?.done).length;
  show('Cours pratiques',`<div class="prRoute">Mini-cours <b>→</b> Patient 3D <b>→</b> Écrit EVC</div>
  <div class="learnTop"><strong>${done} / 14 écrits revus</strong>${launch('school','Les 20 leçons','book','smallLink')}</div>
  <div class="prGrid">${tracks.map(i=>B('practical:'+i,track(i)+`<span>${practical[i][0]}<small>${book[cases[i].id].dci} · ${book[cases[i].id].brand}</small>${db.written[i]?.done?`<small class="prMark">Écrit · ${db.written[i].n}/3</small>`:''}</span>`+I(db.written[i]?.done?'check':'play',16),'prTile')).join('')}</div>
  ${launch('lablist','Explorer les mécanismes en 3D','target','secondary')}`,'academy practice','courseList')
 }
 function open(i){
  if(!practical[i])i=1;
  at=i;db.lastPractice=i;save();
  const c=cases[i],p=practical[i],m=book[c.id];
  show('Cours pratique',`<div class="learnTop">${list()} <b>${tracks.indexOf(i)+1} / 14</b></div>
   ${top('Appel de garde',p[0])}<p class="prCall">« ${p[1]} »</p>
   <div class="prMove"><span>Ton premier réflexe</span><strong>${p[3]}</strong></div>
   <div class="prMed"><div>${I('pill',21)} <b>${m.brand}</b> · ${m.dci}</div><p>${p[2]}</p>${c.id==='hal'?`<p class="prRisk">${({1:'Dans ce cas, Parkinson contre-indique l’halopéridol.',12:'Ici, fièvre et rigidité imposent un arrêt immédiat et une prise en charge urgente.',13:'Ici, le QT prolongé contre-indique l’halopéridol.'})[i]}</p>`:''}</div>
   ${c.dose?'<p class="prTiming">La simulation reprend avant la première prise.</p>':''}
   ${launch('bedside:'+i,'Jouer le cas en 3D','bed')}
   ${launch('writing:'+i,'M’entraîner à l’écrit','book','textBtn')}
   <details class="lex"><summary>Repères de dose et précautions</summary><p>${m.form} · Voie orale</p>${c.id==='hal'?'<p class="prRisk">Repère général du RCP. Aucune dose à donner dans ce cas.</p>':''}<p>${m.ind}</p><p><strong>${m.dose}</strong>. ${m.detail}</p><p>${m.warn}</p><a target="_blank" rel="noopener noreferrer" href="${m.url}">RCP français · ${m.brand} ↗</a></details>
   <details class="lex"><summary>Une synapse, c’est quoi ?</summary><p>C’est le point de communication entre deux neurones. L’un libère un messager. L’autre le reconnaît grâce à un récepteur.</p>${launch('practiceLab:'+i,'Voir ce mécanisme en 3D','target','secondary')}</details>
   ${launch('lesson:'+c.id,'Approfondir la molécule','book','smallLink')}${archive(i)}`,'academy singleLesson practice','practical')
 }
 function writing(i){
  at=i;db.lastPractice=i;save();const p=practical[i],c=cases[i];
  const answer=db.written[i]?.answer||'';
  show('Écrit type EVC',`<div class="learnTop">${list()}<b>Cas ${tracks.indexOf(i)+1} / 14</b></div>
   ${top('Entraînement original · réponse courte',p[0])}
   <p>${c.name}, ${c.age} ans. ${c.history} ${c.chat} ${c.rx}</p><p>${c.obs} ${[0,2,3,4,6,7,8,9,10,11].includes(i)?c.after[3]:''}</p>
   <h3>${p[4]}</h3>
   ${db.written[i]?.done?`<div class="prResult">Dernier bilan · ${db.written[i].n} / 3 idées repérées</div>`:''}
   <label class="prPrompt" for="prAnswer">Ta réponse en trois lignes</label>
   <textarea rows="4" id="prAnswer" maxlength="1600" placeholder="1. Problème et signes clés&#10;2. Décision immédiate&#10;3. Surveillance et suite"></textarea>
   <p class="caption">Cas fictif. N’inscris aucune donnée réelle de patient.</p>
   ${launch('correctWriting','Comparer au corrigé','check')}
   <div id="prCheck"></div>
   ${launch('practical:'+i,'Revoir le cours','book','smallLink')}${archive(i)}`,'academy singleLesson practice','writing');
  let field=document.getElementById('prAnswer');field.value=answer;
  field.oninput=()=>{document.querySelector('.prResult')?.remove();db.written[i]={answer:field.value,done:false};save();document.getElementById('prCheck').innerHTML=''};
 }
 function correct(){
  const host=document.getElementById('prCheck'),field=document.getElementById('prAnswer');
  if(!field.value.trim()){field.focus();host.innerHTML='<p role="status">Essaie avec quelques mots. Tu pourras ensuite comparer ta réponse.</p>';return}
  host.innerHTML=`<div class="prCorrection"><b>Proposition de corrigé</b><p>Coche les idées présentes dans ta copie. C’est une autoévaluation, sans barème officiel.</p>${practical[at][5].map((s,j)=>`<label><input type="checkbox" value="${j}"><span>${s}</span></label>`).join('')}<b id="prCount" role="status">0 / 3 idées repérées</b></div>${launch('record','Enregistrer mon bilan','check')}`;
  host.onchange=()=>{document.getElementById('prCount').textContent=host.querySelectorAll('input:checked').length+' / 3 idées repérées'};
  host.scrollIntoView({block:'nearest'});
 }
 function record(){
  const host=document.getElementById('prCheck'),n=host.querySelectorAll('input:checked').length;
  db.written[at]={answer:document.getElementById('prAnswer').value,done:true,n};save();document.querySelector('.prResult')?.remove();
  host.innerHTML=`<div class="learnGood"><b>${n} / 3 idées repérées</b><br>${n===3?'Les trois idées sont là. Passe au prochain cas.':'Reprends les idées oubliées, puis reformule ta réponse.'}</div>${launch('practical:'+nextIndex(at),'Cas suivant · '+practical[nextIndex(at)][0])}${launch('writing:'+at,'Réessayer','book','secondary')}`;
  host.scrollIntoView({block:'nearest'})
 }
 return {open,select,writing,correct,record};
}
