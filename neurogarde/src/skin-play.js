import {materialNames,visitInfo} from './skin-cases.js';
import {scaleTerms} from './skin-plan.js';
import {isWound} from './wound-model.js';
const {art}=globalThis.Pansements;
export const scalesBook=()=>'<p>Suivre séparément le risque, le stade initial et la cicatrisation. Les seuils de risque varient selon le protocole et la population.</p>'+scaleTerms.map(([name,goal,text])=>'<h3>'+name+' · '+goal+'</h3><p>'+text+'</p>').join('');
export function trayBook(){
 return '<p>Les capacités et les formes varient selon le produit. Respecte la notice et le protocole local.</p><div class="wBook">'+
 Object.entries(materialNames).map(([k,[name,text]])=>`<article>${art(k)}<div><h3>${name}</h3><p>${text}</p></div></article>`).join('')+'</div>';
}
export function pressureLabel(subject,ok){
 if(!['heelRed','heelBlister','sacral'].includes(subject))return '';
 return `<span class="wContact ${ok?'':' held'}">${ok?'Déchargé':subject==='heelRed'?'Soutenu à la main':'Sur le côté'}</span>`
}
const loadLabel=w=>w.load==='rest'?'En appui':w.load==='held'?w.site==='Sacrum'?'Sur le côté':'Soutenu à la main':'Déchargé';
function gestureFor(w,n){return w.apply||w.equipment?.[n]||''}
export function careLog(c,entry,count){
 const list=[];
 for(let i=0;i<count;i++){
  const t=c.steps[i],w=t.treatment;
  if(!w||!entry.careNotes?.[i])continue;
  const n=entry.careNotes[i].n,caption=t.opts[n]||t.opts[0];
  const last=list.at(-1);
  if(!last||last.key!==w.key)list.push({key:w.key,head:w.site+' · '+w.when,metrics:w.size+' · '+w.flow,actions:[]});
  list.at(-1).actions.push(caption);
 }
 return list.length?'<h3>Suivi des plaies</h3>'+list.map(row=>`<div class="wRecord"><b>${row.head}</b><small>${row.metrics}</small><ul>${row.actions.map(a=>'<li>'+a+'</li>').join('')}</ul></div>`).join(''):'';
}
export function careError(s,n){
 const w=s.treatment;
 if(w.errors?.[n])return w.errors[n];
 if(w.grade)return 'Ce stade ne correspond pas aux tissus observés. Regarde le fond et les bords avant de réessayer.';
 if(w.packing)return n===1?'Le bourrage comprime le fond. Le geste est interrompu.':'Une cavité reste vide. Les sécrétions peuvent s’y accumuler.';
 if(w.key==='black')return 'Ce geste peut transformer une plaque stable en plaie ouverte sur un pied mal perfusé. Le soin est interrompu.';
 if(w.key==='leak')return 'Le liquide reste en contact avec les berges et la peau risque de macérer.';
 if(w.key==='bone')return n===1?'La vue de l’os ne confirme pas à elle seule une infection osseuse.':'La cause de la douleur croissante reste inexplorée.';
 if(w.key==='infection')return 'Ce choix ne tient pas compte des signes cliniques de propagation de l’infection.';
 if(w.key==='closing')return 'Cette formulation fait disparaître la gravité initiale du dossier.';
 if(w.key==='resolving'||w.key==='lifted')return 'La position ou le geste risquerait de créer une nouvelle lésion. Le soin est interrompu.';
 if(w.key==='filled')return 'La plaie est encore ouverte. Cette stratégie recréerait une pression locale.';
 return 'Ce choix ne tient pas compte de la localisation et de l’évolution. Compare les deux visites.'
}
export function careView({c,i,run,reply,buttons:B,icon,esc,order,blocked,mode,blind,animate}){
 const s=c.steps[i],w=s.treatment,id='wound:'+c.id+':'+i;
 const op=(cmd,label,cls='',attrs='')=>B(id+':'+cmd,label,cls,attrs);
 const initial=!!w.arrival&&!run.heelRaised&&!reply;
 const covered=!!w.remove&&!run.openedCare?.[i]&&!reply;
 const then=!!(w.before&&mode.before&&!covered);
 const edge=w.key==='lifted'&&w.edge!==false&&!(reply?.ok&&!then);
 const shown=initial?visitInfo(w.arrival):then?visitInfo(w.before):w.key==='lifted'&&!edge?
   {...w,position:'Le coussin répartit l’appui sous la jambe. Le talon est libre. Les bords restent à distance du creux du genou et du tendon d’Achille.'}:w;
 const active=!then&&!covered&&!initial;
 const withSection=isWound(shown.subject)&&!covered;
 const cut=!!(withSection&&mode.cut);
 const gesture=reply?.ok&&active?gestureFor(w,reply.n):'';
 const pickup=active&&!reply?.legacy&&reply&&w.equipment?.[reply.n]||'';
 const prev=w.appliedAt;
 const prior=Number.isInteger(prev)?c.steps[prev]?.treatment:null;
 const priorChoice=prior?.equipment?.[run.careNotes?.[prev]?.n??0];
 const base=then||covered?'':(priorChoice==='interface'&&w.key==='closing'?'absorb':priorChoice||w.base);
 const secondary=gesture==='gel'||gesture==='interface'&&['pink','closing'].includes(w.key)||gesture==='cmc'&&w.key==='filled';
 const layer=covered?w.remove:'';
 const aim=initial?'lift':covered?'open':active&&!reply&&!blind&&w.equipment?w.key==='damp'?'surround':'dress':'';
 const work={key:shown.key,grade:w.grade,before:then,comparing:!!w.before,aim,action:gesture,secondary,pickup,reject:!!pickup&&!reply?.ok,base,cover:layer,remove:!covered&&!then?w.remove&&!reply?w.remove:'':'',load:shown.load,edge,lift:!!w.arrival&&!initial,cut,animate:!!animate};
 const room=`<span class="roomtag">${shown.site} <small>${then?'Avant':shown.when}</small></span>`+
   op('load',loadLabel(shown),'wContact'+(shown.load==='rest'?' pressure':shown.load==='held'?' held':''),'aria-label="Appui · '+loadLabel(shown)+'. Détails"');
 const infoButton=w.equipment?op('kit',icon('book',15)+' Matériel','wGuide','aria-label="Comparer les produits du chariot"'):op('scales',icon('book',15)+' Échelles','wGuide','aria-label="Consulter les échelles de risque et de suivi"');
 const toggle=(cmd,text,on)=>op(cmd,text,'wControl','aria-pressed="'+!!on+'"');
 let tools='';
 if(!covered&&!initial){
  if(w.before)tools+=toggle('before',then?'Revenir au soin':'Voir avant',then);
  if(withSection)tools+=toggle('cut',cut?'Surface':'Coupe',cut);
  if(active&&!cut&&(gesture||!reply&&(w.arrival||w.remove)))tools+=op('replay',icon('play',14)+' Revoir','wControl','aria-label="Revoir le geste sans le recompter"');
 }
 const markers=aim?'<span class="wAim '+(initial||covered?'on':'')+'" aria-hidden="true"></span>'+(aim==='surround'?'<span class="wAim" aria-hidden="true"></span>':''):'';
 const pins=markers+(initial?op('lift',icon('in',17)+' Soulever la jambe','wUnwrap','aria-label="Soulever la jambe gauche avec aide pour examiner le talon"'):covered?op('open',icon('in',16)+' Retirer le pansement','wUnwrap','aria-label="Retirer le pansement pour examiner la plaie"'):'')+
   (tools?'<div class="wTools">'+tools+'</div>':'');
 const metrics=covered||initial?'':`<div class="wMetrics${then?' wEarlier':''}" aria-live="polite">
   <strong>${then?shown.when+' · ':''}${shown.size}</strong><span>${shown.flow}</span></div>`;
 const guide=cut?'<p class="wDetail">Coupe schématique, sans échelle. Sous la peau, la graisse est jaune, le muscle rouge et l’os ivoire.</p>':'';
 let q='';
 const speech=initial?'Ça me brûle derrière le talon gauche, surtout quand je reste couchée.':!then&&!covered&&w.speech;
 const talk=speech?'<blockquote class="wVoice"><b>'+esc(c.patient.split(' ·')[0])+'</b> « '+esc(speech)+' »</blockquote>':'';
 if(initial)q='<section class="wCase"><h1>Au chevet d’Emma</h1>'+talk+'<p>Opérée de la hanche droite, Emma bouge peu. Son talon gauche porte sur le matelas. Elle accepte l’examen. Une collègue peut soutenir la jambe gauche.</p></section>';
 else if(covered)q=`<section class="wCase"><h1>${w.newSite?'Autre plaie · '+w.site:'Nouveau soin · '+w.site}</h1>
   <p>${w.intro?w.intro:w.newSite?'Cette deuxième plaie est distincte de celle du trochanter. Elle existait déjà à l’admission.':'Avec son accord, examine la plaie au changement de pansement.'}</p><p class="wDetail">Touche le pansement pour le retirer après préparation du soin et prise en charge de la douleur.</p></section>`;
 else if(!reply){
   const choices=order.map((n,j)=>{
    const material=w.equipment?.[n],label=esc(s.opts[n]),no=blocked.includes(n);
    const attr=(no?'disabled ':'')+(material?'data-material="'+material+'" ':'')+'aria-label="'+label+(no?' · déjà essayé':'')+'"';
    return op('use:'+j,(material?art(material):'')+'<span>'+label+'</span>',material?'wProduct':w.grade?'wStage':'wAction',attr)
   }).join('');
   q=`<section class="wCase">${metrics}${guide}${talk}${then?'<p class="wDetail">Tu regardes le soin précédent. Reviens au soin actuel pour décider.</p>':''}
   <p class="wContext">${esc(then?shown.position:w.context)}</p>
   ${then?'':'<h1>'+esc(s.ask)+'</h1>'+(blind?'<p>Formule ta réponse avant de regarder les choix.</p>'+B('unmask','Afficher les choix','ePrimary'):
   (w.equipment?'<div class="wHint">Choisis un produit sur le chariot.</div>':'')+'<div class="'+(w.equipment?'wProducts':w.grade?'wStages':'wActions')+'" role="group" aria-label="'+(w.equipment?'Matériel disponible':'Décision')+'">'+choices+'</div>')}
   </section>`;
 }else if(then||cut)q='<section class="wCase">'+metrics+guide+'</section>';
 return {room,pins,q,infoButton:initial||w.grade||reply&&!reply.ok?'':infoButton,id,subject:shown.subject,work,covered,initial,then,shown,caption:shown.site+' · '+shown.when+' · '+loadLabel(shown)+'. '+(initial?shown.position:covered?'Pansement en place.':shown.size+'. '+shown.flow+'. '+(then?shown.position:w.context))};
}

// Ces légendes décrivent le geste visible. L'interprétation et la décision
// suivante ne sont montrées qu'après la séquence, ou immédiatement en mode réduit.
export function careSequence(work){
 const wrap=work.remove;
 const k=work.reject?'reject':work.action||(wrap?'open':work.lift?'lift':'');
 const cues={
   reject:['Vérification du produit','Geste interrompu avant le contact'],
   open:['Décollement délicat du pansement','Inspection de la peau et du fond'],
   lift:['Soutien sous le mollet','Le talon quitte le matelas','Examen de la peau'],
   blanch:['Approche du disque transparent','Pression douce','Relâchement'],
   adjust:['Ajustement du coussin','Vérification sous le talon'],
   verify:['Contrôle de la décharge','Passage de la main sous le talon'],
   heelFoam:['Prise de la mousse','Mise en place des ailettes','Contrôle de l’espace sous le talon'],
   dryShield:['Protection de la zone sèche','Contrôle de l’appui'],
   rinse:['Rinçage doux de la plaie','Contrôle des berges'],
   barrier:['Protection de la peau exposée','Répartition autour du pansement'],
   cmc:['Prise de la mèche','Comblement souple','Contrôle de l’extrémité accessible'],
   alginate:['Prise de la mèche','Comblement sans pression','Contrôle de l’extrémité accessible'],
   gel:['Hydratation de la fibrine','Répartition du gel'],
   interface:['Approche de l’interface','Mise en place sans traction'],
   foam:['Approche de la mousse','Pose sans tension'],
   absorb:['Prise du pansement secondaire','Couverture de la zone traitée'],
   colloid:['Prise de la plaque mince','Adaptation aux berges'],
   remove:['Retrait du pansement saturé','Inspection de la peau voisine'],
   phone:['Appel à l’équipe médicale','Transmission de la situation']
 }[k];
 return cues&&work.secondary?[...cues,'Pose de la couverture secondaire']:cues||[];
}
