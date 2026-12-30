// Exemples fixes d'apprentissage du raisonnement EVC, sans données personnelles,
// conversion automatique, simulation de réponse biologique ni ordonnance exportable.
import {med,fmt} from './armoire.js';
import {leafletUrl} from './paliers.js';

const base='https://base-donnees-publique.medicaments.gouv.fr/medicament/';
const ref=(url,name)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${name} ↗</a>`;
const lines={
 ris:['Rispéridone','Solution buvable · 1 mg/mL','0,25 mg','Deux fois par jour','0,5 mg/j',
 'Agressivité persistante avec danger dans la maladie d’Alzheimer modérée à sévère, après échec des mesures non médicamenteuses. Schéma initial hors insuffisance rénale ou hépatique.',
 'La pipette délivre 0,25 mL pour 0,25 mg. Surveiller somnolence, hypotension et signes extrapyramidaux. Réévaluations fréquentes, six semaines au maximum dans cette indication.'],
 esc:['Escitalopram','Comprimé · 5 mg','5 mg','Une fois par jour','5 mg/j',
 'Épisode dépressif majeur après 65 ans. Repère initial du RCP.',
 'Distinguer dose initiale et limite après 65 ans. Surveiller l’humeur, la natrémie si risque, les interactions et le QT.'],
 ser:['Sertraline','Gélule · 50 mg','50 mg','Une fois par jour au repas','50 mg/j',
 'Épisode dépressif majeur de l’adulte. Schéma initial du RCP, à individualiser en gériatrie.',
 'Le schéma de départ du trouble panique est différent. Surveiller la tolérance et le risque d’hyponatrémie, notamment sous diurétique.'],
 zol:['Zolpidem','Comprimé sécable · 10 mg','5 mg','Prise unique au coucher','5 mg cette nuit',
 'Insomnie sévère transitoire, chez le sujet âgé ou fragilisé. Repère si traitement retenu après évaluation.',
 'Un demi-comprimé dans cet exemple. Aucune reprise dans la nuit. Durée la plus brève possible. Rechercher somnolence au réveil, confusion et chutes.'],
 morphine:['Morphine','Gélule à libération immédiate · 5 mg','5 mg','Quatre prises réparties sur 24 h','20 mg en 24 h',
 'Calcul d’un total oral sur une journée, hors interdoses. Les quantités servent uniquement à travailler les unités.',
 'Exemple arithmétique. En pratique, individualiser chaque prise et surveiller vigilance, respiration, douleur, fonction rénale et transit. Aucune équivalence avec une dose injectable.']
};
const columns=['Substance active','Forme et dosage','Dose par prise','Fréquence','Total sur la période'];
const legal='https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000046010123/';
const rules='https://www.ameli.fr/medecin/exercice-liberal/regles-de-prescription-et-formalites/medicaments-et-dispositifs/medicaments';
function checklist(){
 return `<details class="rxReading"><summary>Quoi écrire sur une prescription ?</summary>
 <p>Identifier prescripteur et patient, dater et signer. Préciser le médicament en DCI, sa forme, son dosage, la voie, la dose par prise avec son unité, les horaires, la durée ou la quantité et le renouvellement éventuel.</p>
 <p>Si besoin, préciser le motif, l’intervalle minimal et la limite sur 24 h. Prévoir le contrôle de l’efficacité et de la tolérance, la réévaluation et les conditions d’arrêt.</p>
 <p><b>Stupéfiants en France.</b> Pour une spécialité, écrire en toutes lettres le dosage, le nombre d’unités par prise et le nombre de prises. Vérifier les règles propres au support, à la durée et à la délivrance.</p>
 <div class="rxMore">${ref(legal,'CSP · R. 5132-29')}${ref(rules,'Assurance Maladie')}</div></details>`
}
export function prescriptionGame(root,id,{B,mixup,esc,hub,db,save}){
 const keys=Object.keys(lines);
 let key=Object.hasOwn(lines,id)?id:'ris',cursor=0,attempt=0;
 const marks=db.rxCards??={};
 function render(){
  const m=lines[key];cursor=0;attempt=0;
  const items=m.slice(0,5);
  const candidates=mixup([0,1,2,3,4]);
  if(candidates.every((n,i)=>n===i))candidates.reverse();
  root.innerHTML=`<div class="rxHeading"><h1>Prescription</h1><span>${keys.filter(k=>marks['rx-'+k]==='o').length} / ${keys.length} réussies</span></div>
   <select aria-label="Choisir la ligne à reconstituer">${keys.map(k=>`<option value="${k}">${lines[k][0]}${k==='morphine'?' · orale LI':' · '+med[k].brand}</option>`).join('')}</select>
   <p class="rxNote">${esc(m[5])}</p>
   <div class="rxSheet"><div class="rxEyebrow">Exercice · Voie orale</div>
    <ol class="rxLine">${columns.map((t,i)=>`<li data-slot="${i}"><span>${t}</span><b>…</b></li>`).join('')}</ol>
    <div id="rxHint" role="status"></div>
    <div class="rxPieces">${candidates.map(i=>`<button data-tile="${i}">${esc(items[i])}</button>`).join('')}</div>
    <div id="rxReview"></div>
   </div>${checklist()}<p class="rxNote">Ligne d’entraînement incomplète. Les éléments affichés ne constituent pas une ordonnance.</p>`;
  root.querySelector('select').value=key;
  root.querySelector('select').onchange=e=>{key=e.target.value;render()};
  prompt()
 }
 const hint=()=>root.querySelector('#rxHint');
 function prompt(){
  const li=root.querySelectorAll('.rxLine li');
  li.forEach((item,k)=>item.setAttribute('aria-current',k===cursor?'step':'false'));
  hint().className='rxPrompt';
  if(cursor<5)hint().textContent='Choisis la carte « '+columns[cursor]+' ».';
 }
 root.onclick=e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  if(b.hasAttribute('data-again')){key=keys[(keys.indexOf(key)+1)%keys.length];render();hub.scrollTop=0;return}
  if(!b.hasAttribute('data-tile')||cursor===5)return;
  if(+b.dataset.tile!==cursor){
   attempt++;hint().className='rxPrompt retry';
   hint().textContent='Réessaie. '+['Cherche la DCI.','Le dosage décrit ce que contient une unité ou un mL.','Cherche la quantité pour une seule prise.','Il s’agit du rythme des prises.','Additionne les quantités de la période.'][cursor];return
  }
  b.hidden=true;root.querySelector('[data-slot="'+cursor+'"] b').textContent=lines[key][cursor];cursor++;prompt();
  if(cursor<5){root.querySelector('.rxPieces button:not([hidden])').focus({preventScroll:true});return}
  marks['rx-'+key]=attempt?'r':'o';save();
  root.querySelector('.rxHeading span').textContent=keys.filter(k=>marks['rx-'+k]==='o').length+' / '+keys.length+' réussies';
  hint().textContent=attempt?'Ligne reconstituée après reprise.':'Les cinq éléments sont justes.';
  const op=key==='morphine';
  root.querySelector('#rxReview').innerHTML=`<div class="rxResult">${esc(lines[key][6])}</div>
    <button class="ePrimary" data-again>Autre médicament →</button>
    <div class="rxMore">${B(op?'morphine':'posologie:'+key,op?'Voir la titration':'Retenir les paliers')}${ref(op?base+'62417470/extrait':leafletUrl(med[key]),'RCP')}</div>`;
  root.querySelector('[data-again]').focus({preventScroll:true});hint().scrollIntoView({block:'nearest'});
 };
 render()
}

const oral=base+'62417470/extrait',iv=base+'67553944/extrait';
const series={
 oral:{short:'Orale LI',unit:5,times:['Prise 1','Prise 2','Prise 3','Prise 4'],sum:'Total oral sur 24 h',name:'Morphine orale à libération immédiate',
  start:'Exemple de comptage sur 24 h. Quatre prises de 5 mg sont reportées sur le relevé, sans interdose.',
  recall:'Chez le sujet très âgé, le RCP oral cite un départ de 2,5 à 5 mg par prise, 4 à 6 fois par jour. Adapter la forme à la dose, réduire ou espacer selon la fragilité et le rein. Ne pas fractionner au hasard le contenu d’une gélule.',
  guide:'Réévaluer rapidement la douleur, la vigilance et la respiration. Vérifier le total réellement reçu sur 24 h, y compris les interdoses, les sédatifs associés et le transit.',
  rise:'Si le soulagement reste insuffisant malgré une bonne tolérance, réexaminer la cause et les prises. Pour cette forme LI, le RCP prévoit une hausse possible de la dose unitaire de 25 à 50 % selon l’âge et l’état clinique. Toute modification est individualisée par le prescripteur.',
  source:oral,ref:'ACTISKENAN · RCP 4.2 et 4.4'},
 iv:{short:'IV surveillée',unit:1,times:['Départ','≈ 10 min'],sum:'Cumul IV de l’exercice',name:'Morphine IV fractionnée',
  start:'Douleur aiguë. Deux fractions de 1 mg illustrent le cumul en milieu surveillé. La seconde dépend de la réévaluation. Surveillance continue dès le départ.',
  recall:'Pour la douleur aiguë de l’adulte, le RCP de cette forme décrit des fractions IV de 1 à 3 mg adaptées au terrain, espacées d’environ 10 minutes. Chez la personne âgée, il préconise notamment de réduire de moitié la dose initiale. Vérifier le protocole local et la fonction rénale.',
  guide:'Entre les fractions, réévaluer douleur, niveau de conscience, fréquence et qualité de la respiration. Arrêter dès l’analgésie suffisante ou si un effet indésirable apparaît.',
  rise:'Si la douleur reste insuffisamment soulagée et la tolérance satisfaisante, l’équipe peut envisager une autre fraction selon la prescription et le protocole, sous surveillance continue. Ne jamais programmer une hausse automatique.',
  source:iv,ref:'Morphine Lavoisier · RCP 4.2, 4.4 et 4.9'}
};
// Les entrées chiffrées sont des réponses à des exercices fixes. Aucune
// donnée saisie n'est utilisée pour produire une dose à administrer.
const maths={
 oral:[
  ['Sur un relevé de 24 h, quatre prises orales de 5 mg et une interdose orale de 5 mg sont notées. Quel total a été reçu, en mg ?',25,'N’oublie pas l’interdose réellement prise.','4 × 5 mg + 5 mg = 25 mg reçus. Ce cumul sert à la réévaluation.'],
  ['Exercice de pourcentage. Pour une quantité de 4 mg, combien de mg représente la seule augmentation de 25 % ?',1,'On demande la différence, sans la quantité de départ.','4 × 0,25 = 1 mg de différence. Une majoration ne se décide jamais sur le seul calcul.']
 ],
 iv:[
  ['Le relevé IV indique trois fractions de 1 mg effectivement administrées. Une quatrième, prévue si besoin, ne l’a pas été. Quel est le cumul en mg ?',3,'Compte uniquement les fractions administrées.','1 + 1 + 1 = 3 mg reçus. Une fraction non administrée ne compte pas.'],
  ['Relis un autre relevé IV. Les quantités administrées sont de 1 mg, 2 mg puis 1 mg. Quelle quantité totale en mg faut-il tracer ?',4,'Les fractions n’ont pas toutes la même valeur.','1 mg + 2 mg + 1 mg = 4 mg au total. Le cumul ne préjuge ni du soulagement ni de la tolérance.']
 ]
};
export function morphine(root,{B,hub,db,save}){
 let test=-1;
 function recall(){
  const item=maths[route][test],r=series[route],tag='morphine-'+route+'-'+test;
  const panel=root.querySelector('#rxTask');
  panel.innerHTML=`<div class="rxEyebrow">Calcul de mémoire · ${test+1} / ${maths[route].length}</div>
    <p class="rxPrompt">${item[0]}</p>
    <form id="rxInput"><label>Réponse en mg<input name="number" inputmode="decimal" maxlength="8" required autocomplete="off"></label><button>Vérifier</button></form>
    <div role="status" id="rxTip"></div>
    <div id="rxLink"></div>`;
  const form=panel.querySelector('form'),tip=panel.querySelector('#rxTip');
  let tries=0,done=false;
  form.onsubmit=e=>{
   e.preventDefault();if(done)return;
   const val=form.elements.number.value.trim().replace(',','.');
   tip.className='rxResult retry';
   if(!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(val)){tip.textContent='Entre seulement la valeur en mg.';return}
   const right=Number(val)===item[1];
   if(tries++===0){db.rxCards??={};db.rxCards[tag]=right?'o':'r';save()}
   if(!right){tip.textContent=item[2];form.elements.number.select();return}
   done=true;tip.className='rxResult';tip.textContent=item[3];form.hidden=true;
   panel.querySelector('#rxLink').innerHTML=`<button class="ePrimary" data-act="${test+1<maths[route].length?'another':'graph'}">${test+1<maths[route].length?'Calcul suivant':'Revenir à la titration'}</button> <div class="rxMore">${ref(r.source,r.ref)}</div>`;
   panel.querySelector('[data-act]').focus()
  }
 }
 let route='oral',step=0,phase='read';
 function paint(){
  const r=series[route],n=r.times.length,isIV=route==='iv';
  const axis=r.times.map((time,i)=>`<div class="rxBar ${i<step?'taken':''}" style="--level:${(i+1)*100/n}%"><b>${i<step?fmt(r.unit*(i+1))+' mg':'·'}</b><i></i><small>${time}</small></div>`).join('');
  root.innerHTML=`<div class="rxHeading"><h1>Morphine</h1><span>Titration</span></div>
  <div class="rxTabs" role="group" aria-label="Voie">${Object.entries(series).map(([k,d])=>`<button data-route="${k}" aria-pressed="${route===k}">${d.short}</button>`).join('')}</div>
  <section class="rxSheet">
   <strong class="rxQuestion">${r.name}</strong>
   <div class="rxExample" ${test>=0?'hidden':''}><p class="rxNote">${r.start}</p>
   <div class="rxMeter"><span>${r.sum}</span><strong aria-live="polite">${fmt(step*r.unit)} mg</strong></div>
   <div class="rxGraph" aria-label="Cumul des quantités relevées" role="group">${axis}</div></div>
   <div id="rxTask"></div>
  </section>
  <div class="rxFoot"><button data-act="${test<0?'quiz':'graph'}">${test<0?'Calcul de mémoire':'Retour au graphique'}</button><button data-reset>Recommencer</button></div><div class="rxMore">${B('prescription:morphine','Ligne de prescription')}</div>
  <details class="rxReading"><summary>Repères de dose et surveillance</summary><p>${r.recall}</p><p>${r.guide}</p><p>${r.rise}</p>
  <p>Avant toute titration, vérifier l’exposition antérieure aux opioïdes, le terrain, la fonction rénale et les associations sédatives, notamment les benzodiazépines.</p>${ref(r.source,r.ref)}</details>
  <p class="rxNote">Exemples pédagogiques fixes. Les voies orale et IV sont indépendantes. Les barres indiquent une quantité cumulée, sans prédire l’effet ou la concentration sanguine.</p>`;
  if(test>=0)return recall();
  const task=root.querySelector('#rxTask');
  const msg=(prompt,choices)=>`<p class="rxPrompt">${prompt}</p><div class="rxOptions">${choices.map(([act,label])=>`<button data-act="${act}">${label}</button>`).join('')}</div><div role="status" id="rxTip"></div>`;
  if(phase==='read'){
   task.innerHTML=`<button class="ePrimary" data-act="count">Comptabiliser ${isIV?'la fraction':'la prise'} · +${r.unit} mg</button>`;
  }else if(phase==='check'){
   task.innerHTML=msg('Avant d’envisager la deuxième fraction…',[['repeat','Répéter dès que le délai est écoulé'],['look','Contrôler douleur, vigilance et respiration']])
  }else if(phase==='next'){
   task.innerHTML=`<div class="rxResult">${r.guide}</div><p class="rxNote">Exemple retenu pour le calcul uniquement, douleur persistante avec tolérance satisfaisante et nouvelle fraction autorisée.</p><button class="ePrimary" data-act="count">Compter la deuxième fraction · +1 mg</button>`
  }else if(phase==='sum'){
   task.innerHTML=`<div class="rxResult"><b>${n} × ${r.unit} mg = ${fmt(n*r.unit)} mg</b><p>${r.guide}</p></div>`+msg('Explore chaque critère de décision.',[['enough','Soulagement suffisant'],['pain','Douleur persistante, bonne tolérance'],['sedation','Somnolence inhabituelle, respiration lente']])
  }else if(phase==='stop'){
   task.innerHTML=msg('Somnolence inhabituelle et respiration lente. Quelle priorité ?',[['repeat','Attendre la réévaluation suivante'],['alert','Suspendre la morphine et alerter immédiatement']])
  }else{
   const alert=phase==='alert';
   task.innerHTML=`<div class="rxResult ${alert?'retry':''}" role="status"><b>${alert?'Suspicion de surdosage':'Repère EVC'}</b><p>${alert?'Arrêter la morphine, alerter immédiatement et assurer la ventilation selon le besoin. Naloxone selon protocole médical et surveillance rapprochée du risque de récidive.':phase==='pain'?r.rise:'Ne pas majorer la dose. En IV, arrêter les fractions. Poursuivre la surveillance, tracer le cumul et anticiper la réévaluation.'}</p>${ref(alert?iv:r.source,alert?'RCP · Surdosage':r.ref)}</div><button class="eSecond" data-act="back">Comparer les autres repères</button>`
  }
 }
 root.onclick=e=>{
  const btn=e.target.closest('button:not([data-cmd])');if(!btn||!root.contains(btn))return;
  const d=btn.dataset,act=d.act;
  if('reset' in d||d.route){route=d.route||route;step=0;phase='read';test=-1}
  else if(act==='quiz')test=0;
  else if(act==='another')test++;
  else if(act==='graph')test=-1;
  else if(act==='count'&&['read','next'].includes(phase)){
   step++;phase=step===series[route].times.length?'sum':route==='iv'?'check':'read'
  }else if(act==='repeat'){
   const tip=root.querySelector('#rxTip');tip.className='rxResult retry';
   tip.textContent=phase==='stop'?'La respiration est menacée. Il faut agir sans délai.':'Le temps seul ne permet pas de décider. Reprends les contrôles de sécurité.';return
  }else if(act==='look')phase='next';
  else if(act==='back')phase='sum';
  else if(act==='sedation')phase='stop';
  else if(['enough','pain','alert'].includes(act))phase=act;
  else return;
  const wasOpen=root.querySelector('details').open;
  paint();root.querySelector('details').open=wasOpen;
  if('reset' in d||d.route||test>=0)hub.scrollTop=0;
  const focus=test>=0?root.querySelector('input'):d.route?root.querySelector('[data-route="'+route+'"]'):root.querySelector('#rxTask button');
  focus?.focus({preventScroll:true});focus?.scrollIntoView({block:'nearest'})
 };
 paint()
}
