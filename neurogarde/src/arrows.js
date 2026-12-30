import {cabinet,med} from './armoire.js';
export const pool=cabinet.filter(m=>m.f<5);
const classes={
 esc:'Antidépresseur ISRS',ser:'Antidépresseur ISRS',par:'Antidépresseur ISRS',flu:'Antidépresseur ISRS',cit:'Antidépresseur ISRS',
 ven:'Antidépresseur IRSNa',dul:'Antidépresseur IRSNa',ami:'Antidépresseur tricyclique',clom:'Antidépresseur tricyclique',
 prg:'Gabapentinoïde',bus:'Anxiolytique non benzodiazépinique',hyd:'Antihistaminique anxiolytique',
 mel:'Mélatonine à libération prolongée',dox:'Antihistaminique sédatif',ali:'Antihistaminique sédatif',lop:'Benzodiazépine hypnotique',
 lam:'Antiépileptique et régulateur de l’humeur',car:'Antiépileptique et régulateur de l’humeur'
};
export const familyOf=m=>classes[m.id]||['Antipsychotique','Antidépresseur','Benzodiazépine anxiolytique','Hypnotique apparenté aux benzodiazépines','Régulateur de l’humeur'][m.f];
const targets={
 ris:'Alzheimer avec agressions persistantes et danger malgré les soins adaptés',
 hal:'Confusion aiguë grave, mesures non médicamenteuses en échec, hors Parkinson',
 clo:'Psychose de Parkinson après échec des mesures habituelles, suivi spécialisé',
 esc:'Dépression majeure après 65 ans, surveiller le rythme cardiaque',
 ser:'Dépression majeure, surveiller le sodium sous diurétique',
 mir:'Dépression majeure, surveiller l’appétit et la somnolence',
 lit:'Prévenir les rechutes bipolaires avec suivi du taux sanguin',
 lam:'Prévention des épisodes dépressifs bipolaires I, progression lente',
 prg:'Anxiété généralisée ou certaines douleurs neuropathiques',
 dul:'Dépression ou douleur neuropathique diabétique',
 ami:'Dépression ou douleur neuropathique, risque de globe',
 hyd:'Anxiété mineure chez l’adulte, à éviter chez le sujet âgé',
 bus:'Certaines anxiétés, effet non immédiat',
 mel:'Sommeil de mauvaise qualité, insomnie primaire à partir de 55 ans',
 zol:'Insomnie sévère transitoire, jamais de reprise la même nuit',
 zop:'Insomnie sévère transitoire, possible goût amer au réveil',
 val:'Manie si lithium contre-indiqué ou mal toléré',
 vpm:'Certains épisodes maniaques si lithium contre-indiqué ou mal toléré',
 car:'Certaines épilepsies et certains troubles bipolaires',
 tip:'Certains états d’agitation, traitement de courte durée'
};
export const targetOf=m=>targets[m.id]||['Trouble psychotique, avis spécialisé','Épisode dépressif majeur','Anxiété sévère ou invalidante, traitement bref','Certaines insomnies, risque de chute au lever'][m.f];
export function deck(memory,shuffle){
 const score=m=>{const r=memory[m.id];return r?(r.retry?-1:1)+r.seen*.02:0};
 const picked=[];
 // Repeated indications could give two valid answers. Use different domains
 // and keep overlapping mood/neuropathy indications out of the same deal.
 const compatible=(m,n)=>m.f!==n.f&&!(m.f===4&&['que','ola'].includes(n.id))&&!(m.id==='prg'&&['ami','dul'].includes(n.id));
 for(const m of shuffle(pool).sort((a,b)=>score(a)-score(b))){
  if(picked.every(n=>compatible(m,n)&&compatible(n,m)))picked.push(m);
  if(picked.length===4)break;
 }
 return picked
}
const rounds=[
 ['Marque','Substance active',m=>m.brand,m=>m.dci],
 ['Substance active','Classe',m=>m.dci,familyOf],
 ['Situation ou repère','Médicament',targetOf,m=>m.brand]
];
const palette=['#087e71','#7051bf','#b45914','#1d69b3'];
export function arrows({db,save,B,glyph,mixup,page,all,tag,mainBtn,secondary}){
 const memory=db.pairs??={};
 let hand=deck(memory,mixup),level=0,errors=new Set(),first=0,left,right,locked,selected,missed;
 const $=s=>document.querySelector(s);
 const caseFor=m=>all.find(c=>c.drug===m.id&&c.rx)||all.find(c=>c.drug===m.id&&c.group==='psy');
 function render(){
  const [lhs,rhs,a,b]=rounds[level];
  selected=null;locked=new Set();missed=new Set();
  left=mixup(hand);right=mixup(hand);
  if(left.every((m,i)=>m===right[i]))right.push(right.shift());
  const tile=(m,i,side,fn)=>`<button type="button" class="pair" data-side="${side}" data-index="${i}" aria-pressed="false">${fn(m)}</button>`;
  page('Psychotropes',`<section class="arrows">
   <div class="arrowTop">${tag('Jeu des flèches  ·  '+(level+1)+' / 3')}<span id="pairCount">0 / 4</span></div>
   <h1>${['Retrouve la molécule','Classe les molécules','Reconnais l’indication'][level]}</h1>
   <p class="arrowHelp" id="pairHelp" role="status">Choisis une carte à gauche, puis sa correspondance à droite.</p>
   <div class="linkBoard"><b>${lhs}</b><b>${rhs}</b>
   ${left.map((m,i)=>tile(m,i,'L',a)+tile(right[i],i,'R',b)).join('')}
   <svg class="pairLines" aria-hidden="true"></svg></div>
   <div id="pairNext"></div>
   <p class="eInfo">${level===2?'Repères de révision. Une indication ne suffit pas pour prescrire.':level===1?'ISRS et IRSNa sont deux familles d’antidépresseurs.':'Quatre cartes par série. Les erreurs reviendront en priorité.'}</p>
   </section>`,'topic:psy',B('shelf',glyph('pill',17)+' Fiches','linkish'));
  const board=$('.linkBoard'),help=$('#pairHelp');
  const get=(side,i)=>board.querySelector(`[data-side="${side}"][data-index="${i}"]`);
  function paint(){
   const rect=board.getBoundingClientRect();
   let paths='';
   for(const i of locked){
    let A=get('L',i).getBoundingClientRect(),D=get('R',right.indexOf(left[i])).getBoundingClientRect();
    let x=A.right-rect.left,y=A.top-rect.top+A.height/2,u=D.left-rect.left-1,v=D.top-rect.top+D.height/2;
    let c=(u+x)/2;
    paths+=`<g stroke="${palette[i]}" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path class="ink" d="M ${x} ${y} C ${c} ${y},${c} ${v},${u-3} ${v}"/><path d="M${u-8} ${v-4} l6 4 -6 4"/></g>`
   }
   board.querySelector('svg').innerHTML=paths;
  }
  const obs=new ResizeObserver(()=>{if(board.isConnected)paint();else obs.disconnect()});
  obs.observe(board);
  board.onclick=e=>{
   let el=e.target.closest('.pair');if(!el||el.disabled)return;
   let j=+el.dataset.index;
   if(el.dataset.side==='L'){
    if(selected!==null)get('L',selected).setAttribute('aria-pressed','false');
    selected=j;el.setAttribute('aria-pressed','true');help.textContent='Choisis maintenant la carte correspondante à droite.';return
   }
   if(selected===null){help.textContent='Sélectionne d’abord une carte dans la colonne de gauche.';return}
   const m=left[selected],chosen=get('L',selected);
   if(m!==right[j]){
    missed.add(m.id);errors.add(m.id);memory[m.id]={retry:true,seen:memory[m.id]?.seen||0};save();
    el.classList.remove('oops');void el.offsetWidth;el.classList.add('oops');
    help.textContent='À revoir. '+b(right[j])+' correspond à une autre carte. Essaie encore.';return
   }
   if(!missed.has(m.id))first++;
   locked.add(selected);
   for(const item of [chosen,el]){
    item.style.setProperty('--pair',palette[selected]);item.setAttribute('aria-pressed','false');item.classList.remove('oops');item.disabled=true
   }
   selected=null;paint();$('#pairCount').textContent=locked.size+' / 4';
   help.textContent='Bien vu ! '+m.brand+' · '+m.dci+' · '+m.risk+'.';
   if(locked.size===4){
    const next=$('#pairNext');next.innerHTML=mainBtn('nextArrows',level===2?'Voir mon résultat':'Manche suivante','check');
    const btn=next.querySelector('button');btn.onclick=e=>{e.stopPropagation();obs.disconnect();if(++level<3)render();else recap()};
    btn.scrollIntoView({block:'nearest'});
   }
  }
 }
 function recap(){
  for(const m of hand)memory[m.id]={seen:(memory[m.id]?.seen||0)+1,retry:errors.has(m.id)};
  save();
  const trained=pool.filter(m=>memory[m.id]?.seen&&!memory[m.id].retry).length;
  const clinical=hand.find(m=>caseFor(m)?.rx)||hand.find(m=>caseFor(m));
  page('Psychotropes',`<section class="arrows">
   ${tag('Jeu des flèches · '+trained+' / 49 sans erreur sur la dernière série')}
   <h1>${first} / 12 du premier coup</h1>
   <p>${errors.size?errors.size+' carte(s) à reprendre en priorité.':'Toutes les associations sont justes.'} Retourne une carte pour revoir ses repères.</p>
   ${mainBtn('match','Nouvelle série','target')}
   ${hand.map(m=>`<details class="eFold"><summary>${errors.has(m.id)?'↻ ':''}${m.brand} · ${m.dci}</summary><b>${familyOf(m)}</b>
    <p>${m.ind}</p><p>${m.effect}</p><p class="trap"><b>Surveille</b> ${m.risk}.</p>
    <b>${m.form}</b><p>${m.dose||''} ${m.detail}</p>${m.warn?`<p>${m.warn}</p>`:''}
    ${secondary('posologie:'+m.id,'Retenir la posologie','target')}${secondary('drug:'+m.id,'Fiche et notice officielle','book')}${secondary('calc:'+m.id,'Préparer une dose fictive','rx')}
    ${caseFor(m)?secondary('play:'+caseFor(m).id,'Décider en situation','play'):''}
   </details>`).join('')}
   ${clinical?secondary('play:'+caseFor(clinical).id,'Décider en situation · '+caseFor(clinical).title):''}${secondary('topic:psy','Retour aux psychotropes','pill')}
   </section>`,'topic:psy')
 }
 render()
}
