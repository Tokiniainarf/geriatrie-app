// L’unique commande d’un objet est un bouton projeté. Le raycaster et le clavier
// activent ce même bouton. La trace contient des indices, jamais le texte du joueur.
import {story,sourcesFloor} from './floor-story.js';
import {speech} from './encounter.js';

const next=['Parler au 15','Examiner au sol','Arriver aux urgences','Poursuivre le bilan',
 'Préparer le chariot','Lire les résultats','Écouter le laboratoire','Après stabilisation',
 'Accompagner le retour','Voir mon débrief'];
const phases=['Découverte','Transmission','Examen','Imagerie','Risques','Bilan','Interprétation','Urgence','Entretien','Prévention'];
// Conséquences immédiates, sans dévoiler le bon objet ou le prochain résultat.
const rejected=[
 ['Élise gémit au moindre mouvement. La voisine interrompt le geste.','Élise ne peut pas se mettre debout. La mesure est interrompue.'],
 ['Le régulateur demande des informations supplémentaires.','Élise signale une douleur vive. L’essai est interrompu.'],
 [],
 ['La demande ne répond pas à la question urgente.','La lésion suspectée reste à documenter.'],
 ['L’état actuel reste insuffisamment évalué.','Cette évaluation ne peut pas être réalisée en sécurité maintenant.'],
 [],
 ['Le résultat du laboratoire reste inexpliqué.','Les données actuelles ne permettent pas cette conclusion.'],
 ['Le laboratoire maintient l’alerte. Le report est refusé.','L’alerte persiste. L’équipe interrompt cette proposition.'],
 ['La voisine ne sait toujours pas quoi vous raconter.','La voisine hésite. « Je ne sais pas ce qui lui est arrivé. »'],
 ['Élise hésite à se déplacer sans son aide habituelle.','Élise demande comment joindre quelqu’un si elle tombe.']
];
export function immediateRisk(i,answer){
 return i===5?'Le bon ne répond pas à la demande. Modifie ta sélection sur le chariot.':rejected[i]?.[answer.n-1]||'Cette proposition ne convient pas à la situation.';
}
export function consequence(index,entry){
 entry=entry?.error||entry;
 if(!entry||entry.ok)return '';
 const spec=story[index];
 if(index===5){
  const missing=[0,1,2].filter(n=>!entry.selected?.includes(n)).map(n=>spec.labels[n]);
  return 'Le premier bon ne couvrait pas tous les éléments du bilan de compression'+(missing.length?' ('+missing.join(', ')+')':'')+'.';
 }
 return spec.risks?.[entry.n-1]||'L’équipe reprend cette décision avec toi.';
}

export function timeline(log,steps,limit){
 return story.slice(0,limit).map(({place,cue},i)=>{
  const entry=log?.[i]?.error||log?.[i];
  const risk=consequence(i,entry);
  const choice=entry?.selected?.map(n=>steps[i].items?.[n]).filter(Boolean).join(', ')||steps[i].opts?.[entry?.n];
  return '<li><b>'+place+'</b>'+(risk?'<div class="gRisk">'+(choice?'Ton choix · '+choice+'<br>':'')+risk+'</div>':'')+
    (steps[i].entries?'<p>'+steps[i].entries.map(x=>x[2]).join(' ')+'</p>':'')+'<p>'+cue+'</p></li>';
 }).join('');
}
export function floorView({index,step,answer,selected,order,labOrder,review,blind,btn,glyph,link,progress,excluded=[],retrying=false}){
 const spec=story[index],lab=!!step.items,exam=!!step.entries,masked=blind&&step.opts&&!answer;
 const keys=spec.objects;
 const list=lab?labOrder:exam?step.entries.map((_,n)=>n):order;
 const pins=answer||masked?'':list.map(n=>{
  const picked=selected.includes(n),text=spec.labels[n];
  const label=step.opts?.[n]||step.entries?.[n]?.[1]||step.items[n];
  const rejected=excluded.includes(n);
  const flags=lab?' aria-pressed="'+picked+'"':exam&&picked||rejected?' disabled':'';
  return btn('object:'+index+':'+n,'<i class="gLeader" aria-hidden="true"></i><span>'+(picked?'✓ ':rejected?'× ':'')+text+'</span>',
   'gAction'+(rejected?' rejected':''),'data-object="'+n+'" aria-label="'+text+' · '+label+'" aria-describedby="gTask gContext"'+flags);
 }).join('');
 const task={index,keys,selected,order:labOrder,answer};
 const tag='<div class="roomtag">'+glyph(index===5?'drop':index===7?'heart':'fall',18)+spec.place+'</div>';
 const phase='<div class="ePhase"><b>'+(review?'Révision':(index+1)+' / '+story.length)+' · '+phases[index]+'</b>'+
   (!answer&&!exam&&!retrying?btn('clue',glyph('help',17)+' Rappel','eHint'):'<small>Cas fictif</small>')+
   '</div>'+progress(index+Number(!!answer?.ok),story.length);
 let body,feedback='';
 if(answer&&!answer.ok){
  feedback='<div class="storyStatus alert">'+glyph('alert',19)+'Choix écarté</div>';
  body='<section class="gResult error" id="verdict" tabindex="-1" role="status">'+
   '<h2>'+(lab?'Bilan à revoir':'Choix incorrect')+'</h2><p class="gRisk">'+immediateRisk(index,answer)+'</p></section>'+
   btn('retry',glyph('play',18)+(lab?'Modifier mon bilan':'Réessayer'),'ePrimary');
 }else if(answer){
  const refs=spec.refs.map(k=>link(sourcesFloor[k][1],sourcesFloor[k][0])).join('');
  const talk=index===8;
  feedback=talk?speech('La voisine',step.event):'<div class="storyStatus">'+glyph('check',19)+(exam?'4 zones examinées':'Décision validée')+'</div>';
  body='<section class="gResult" id="verdict" tabindex="-1" role="status">'+
    (talk?'':'<p class="evolution"><b>'+(lab?'Laboratoire':'Évolution')+'</b> '+step.event+'</p>')+
    '<h2>Réponse type EVC</h2><ol class="evcLines">'+step.evc.map(t=>'<li>'+t+'</li>').join('')+'</ol></section>'+
    btn('continue',glyph('play',18)+(review?'Retour au bilan':next[index]),'ePrimary')+
    (lab?btn('roundReplay',glyph('play',18)+' Revoir les résultats','eSecond'):'')+
    '<details class="eFold"><summary>Pourquoi et sources</summary><p>'+step.why+'</p>'+refs+'</details>';
 }else{
  const caption=masked?btn('unmask','Afficher les gestes','eSecond'):
   exam&&selected.length===step.entries.length?btn('collected','Consigner les observations','ePrimary'):
   lab?'<p class="gCaption" aria-live="polite">'+selected.length+' / '+step.count+' groupes'+(selected.length===step.count?' · Retire un choix pour le remplacer.':'')+'</p>':
   '<p class="gCaption">'+(exam?selected.length+' / '+step.entries.length+' zones examinées':'Touche un objet ou son étiquette.')+'</p>';
  body='<section class="eStep"><h1 id="gTask" tabindex="-1">'+step.ask+'</h1>'+
    '<div id="gContext"><p>'+(exam&&selected.length?'Constats et réponses sont dans le dossier. Sélectionne une autre zone.':step.context)+'</p></div>'+caption+'</section>';
 }
 return {pins,tag,task,feedback,html:phase+body};
}
