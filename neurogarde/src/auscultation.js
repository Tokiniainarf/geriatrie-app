import ids from './listening.json' with {type:'json'};
import waves from './waves.json' with {type:'json'};
import {sound} from './dialogues.js';
let module3D;
function loadDiagram(){
 if(customElements.get('evc-coupe'))return Promise.resolve();
 return module3D??=new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src='../diffusion/coupes-3d.js';
  s.onload=resolve;s.onerror=()=>{module3D=null;s.remove();reject()};document.head.append(s)
 })
}
const locs=[
 {RC:[123,32,'Cou droit','Trajet carotidien droit. Écouter sans comprimer.'],LC:[177,32,'Cou gauche','Trajet carotidien gauche. Écouter sans comprimer.'],RUSB:[122,91,'Aortique','2ᵉ espace intercostal droit, au bord du sternum.'],LUSB:[178,91,'Pulmonaire','2ᵉ espace intercostal gauche, au bord du sternum.'],LLSB:[163,143,'Tricuspide','Bord inférieur gauche du sternum.'],A:[215,161,'Mitral','Pointe, vers le 5ᵉ espace intercostal gauche sur la ligne médioclaviculaire.']},
 {RUA:[95,75,'Sommet droit'],LUA:[205,75,'Sommet gauche'],RMA:[90,130,'Champ moyen droit'],LMA:[210,130,'Champ moyen gauche'],RLA:[81,185,'Base droite'],LLA:[219,185,'Base gauche']}
];
const desc={
 N:['B1 et B2 normaux','Repère B1 puis B2. La systole va de B1 à B2. La diastole va de B2 au B1 suivant.'],
 ESM:['Souffle protosystolique','Le souffle commence avec B1 et s’atténue avant la fin de la systole.'],
 MSM:['Souffle mésosystolique','Cherche un maximum entre B1 et B2. Précise le foyer et recherche une irradiation sans déduire la gravité du volume sonore.'],
 LSM:['Souffle télésystolique','Le souffle occupe la fin de la systole, juste avant B2.'],
 LDM:['Roulement télédiastolique','Le bruit siège en fin de diastole, avant B1. Un souffle diastolique nécessite une évaluation.'],
 S3:['Troisième bruit · B3','Bruit grave juste après B2, au remplissage rapide. Chez la personne âgée, rechercher notamment une surcharge volumique.'],
 S4:['Quatrième bruit · B4','Bruit grave juste avant B1, lors de la contraction atriale contre un ventricule peu compliant.'],
 AF:['Rythme irrégulier · FA simulée','Intervalles irréguliers sans motif répétitif. Une fibrillation atriale se confirme sur un tracé ECG.'],
 T:['Tachycardie','Les cycles sont rapprochés. Mesurer la fréquence, apprécier la tolérance et identifier le rythme à l’ECG.'],
 AVB:['Bloc AV simulé','L’oreille ne permet ni d’affirmer ni de grader un bloc auriculoventriculaire. Relever le pouls, la tolérance et obtenir un ECG.'],
 NL:['Murmure vésiculaire normal','Murmure vésiculaire doux, surtout inspiratoire. Comparer les deux côtés au même niveau.'],
 W:['Sibilants','Sons musicaux aigus, souvent expiratoires. Ils orientent vers un rétrécissement bronchique, sans en préciser seuls la cause. Un stridor surtout inspiratoire, maximum au cou, évoque une obstruction haute et impose une évaluation urgente.'],
 FC:['Crépitants fins','Petits bruits brefs et discontinus, souvent en fin d’inspiration. Décrire le côté et l’étendue.'],
 CC:['Crépitants grossiers','Bruits discontinus, plus graves et plus longs que les crépitants fins. Comparer avant et après toux si possible.'],
 PR:['Frottement pleural','Bruit superficiel et râpeux lié aux mouvements respiratoires, souvent perceptible aux deux temps.'],
 R:['Ronchus','Bruits graves et continus évoquant un ronflement, parfois modifiés par la toux. Rechercher un encombrement bronchique.']
};
const patterns={
 murmur:{v:{RUSB:'M_MSM_RUSB',RC:'M_MSM_RC'},initial:'RUSB',tip:'Décris le temps du souffle et recherche son irradiation au cou. L’écho-Doppler précise la valvulopathie.'},
 fluid:{v:{RLA:'F_CC_RLA',LLA:'F_CC_LLA'},initial:'RLA',tip:'Crépitants aux deux bases. Les confronter à l’orthopnée, aux signes de congestion et à la tolérance respiratoire.'},
 lung:{v:{RLA:'F_FC_RLA',LLA:'F_N_LLA'},initial:'RLA',tip:'Crépitants localisés à droite. Rechercher des arguments cliniques et radiologiques en faveur d’une pneumonie.'}
};
export function linkVisit(id,idx,n){return id==='murmur'&&idx===0&&(n===1||n===2)||id==='lung'&&idx===1&&n===2||id==='fluid'&&idx===0&&n===0}
const map=(lung)=>`<svg viewBox="0 0 300 221" aria-hidden="true">
<defs><linearGradient id="tSkin" x2="0.9" y2=".6"><stop stop-color="#f0d7c4"/><stop offset="1" stop-color="#c88a70"/></linearGradient><linearGradient id="tLungs" x2=".4" y2="1"><stop stop-color="#d36163"/><stop offset="1" stop-color="#a8475a"/></linearGradient></defs>
<path d="M124 0 C124 42 100 37 58 48 Q18 57 8 103 L0 221 H43 L51 141 L61 221 H239 L249 141 L257 221 H300 L292 103 Q282 57 242 48 C200 37 176 42 176 0" fill="url(#tSkin)"/>
<path d="M62 50Q101 54 136 65M239 50Q199 54 164 65" fill="none" stroke="#fbe8d6" stroke-width="6" stroke-linecap="round"/>
<g opacity="${lung?'.93':'.24'}" fill="url(#tLungs)" stroke="#a95056" stroke-width="1.2"><path d="M142 84Q140 41 110 57Q59 84 60 193Q62 211 93 198L133 185Q146 180 140 144Z"/><path d="M158 83Q159 45 189 56Q242 87 240 193Q235 208 212 198Q148 172 186 149Q199 128 161 115Z"/></g>
<path d="M150 12V98M150 98L112 129M150 98L191 129" fill="none" stroke="#fff4dd" stroke-width="9" stroke-linecap="round" opacity=".58"/>
<g opacity="${lung?'.28':'1'}"><path d="M163 124Q190 82 195 119T213 166Q177 170 148 147Q124 126 145 116Z" fill="#a5374e"/><path d="M172 116 C174 75 143 84 146 108" fill="none" stroke="#ae3e49" stroke-width="11"/><path d="M144 137Q144 99 180 105" fill="none" stroke="#417898" stroke-width="10"/></g>
<g fill="none" stroke="#fff4e2" stroke-width="4" opacity=".42">${[0,1,2,3,4,5].map(i=>`<path d="M150 ${75+i*19}q-77 -27 -91 16M150 ${75+i*19}q77 -27 91 16"/>`).join('')}</g>
<g font-size="15" font-weight="800" fill="#194b58"><text x="12" y="24">D</text><text x="277" y="24">G</text></g></svg>`;
const spots=id=>id.split('_')[2],type=id=>id.split('_')[1],lungKey=(x,l)=>l&&x==='N'?'NL':x;
const at=(point,kind)=>ids.filter(i=>spots(i)===point&&(!kind||type(i)===kind));
const labels=(l,k)=>desc[lungKey(k,l)][0];
const opts=(arr,v,fn)=>arr.map(k=>`<option value="${k}" ${k===v?'selected':''}>${fn(k)}</option>`).join('');
const btn=(a,l,c='')=>`<button type="button" class="${c}" data-ear="${a}">${l}</button>`;
let end=()=>{};
export function closeScope(){end()}
export function openScope({show,modal,patient,caseId,point,auto=false}){
 if(typeof Audio!=='function')return; // La constatation écrite reste dans le dossier.
 end();sound.scope(true);
 const ref=patterns[caseId];
 let linked=!!ref,lung=caseId==='lung'||caseId==='fluid'||caseId==='pe',pos=point||ref?.initial||(lung?'RLA':'A'),track=ref?.v[pos]||at(pos,'N')[0],playing='',blind=false,resolved=false,normal=false;
 const player=new Audio();player.volume=.82;
 show('Auscultation',`<section class="ear"></section>`,null);
 const root=modal.querySelector('.ear'),get=q=>root.querySelector(q);
 let closed=false;
 function off(){if(closed)return;closed=true;root.querySelector("evc-coupe")?.remove();player.pause();player.removeAttribute('src');player.load();sound.scope(false);document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',off);end=()=>{}}
 end=off;
 function hide(){if(document.hidden)player.pause()}
 document.addEventListener('visibilitychange',hide);window.addEventListener('pagehide',off);
 const group=()=>locs[+lung], choices=()=>ids.filter(x=>spots(x) in group());
 function state(message){
  if(closed)return;
  get('[data-ear="play"]').textContent=player.paused?'Écouter':'Pause';
  get('.earStatus').textContent=message||(player.paused?'En pause':'En écoute')+(normal?' · normal':'');
  get('.earMap').classList.toggle('sounds',!player.paused)
 }
 function wave(){
  get('.earWave').innerHTML=`<svg viewBox="0 0 450 72" preserveAspectRatio="none" aria-hidden="true"><path stroke="currentColor" stroke-width="2" d="${waves[playing||track].map((v,i)=>'M'+(1+3*i)+' '+(36-v)+'v'+2*v).join(' ')}"/></svg><i></i>`;
 }
 function listen(compare=false,reset=true){
  normal=compare;
  const normals=at(pos,'N');
  const target=compare?(normals.find(id=>id[0]===track[0])||normals[0]):track;
  if(!target)return;
  if(target!==playing){playing=target;player.src='son/stetho/'+playing+'.mp3';wave()}
  if(reset)player.currentTime=0;
  player.play().catch(e=>{if(e.name!=='AbortError'&&!closed)state('Lecture impossible. Réessaie.')});
 }
 player.ontimeupdate=()=>{if(!closed)get('.earWave i').style.width=(100*(player.currentTime||0)/15)+'%'};
 player.onpause=player.onplaying=()=>state();
 player.onended=()=>state('Extrait terminé');
 function draw(focus,autoplay){
  const pt=group()[pos],kind=type(track),list=choices(),variant=at(pos,kind);
  const known=!linked&&!blind||resolved;
  const n=Object.keys(group()).indexOf(pos)+1;
  const options=[...new Set(list.map(type))].sort((a,b)=>(a==='N'?-1:b==='N'?1:labels(lung,a).localeCompare(labels(lung,b),'fr')));
  root.innerHTML=`
  <div class="earTabs">${ref?btn('patient',patient.split(' ·')[0],linked?'sel':''):''}${btn('heart','Cœur',!linked&&!lung?'sel':'')}${btn('lung','Poumons',!linked&&lung?'sel':'')}</div>
  ${linked?'<p class="earHint">Cas fictif · Écoute les points indiqués puis compare au normal.</p>':blind?'<p class="earHint">Écoute à l’aveugle · Décris le son avant de vérifier.</p>':`<div class="earSelect"><select aria-label="Son à étudier">${opts(options,kind,k=>labels(lung,k))}</select>${variant.length>1?btn('swap','Ex. '+(variant.indexOf(track)+1)+' / '+variant.length):''}</div>`}
  <div class="earMap">${map(lung)}${Object.entries(group()).map(([p,[x,y,name]],i)=>{
   const available=linked?ref.v[p]:at(p,kind).length;
   if(!available||blind&&p!==pos)return '';
   return `<button type="button" data-ear="pos-${p}" style="left:${x/3}%;top:${100*y/221}%" aria-label="${name}" title="${name}" aria-pressed="${p===pos}">${i+1}</button>`
  }).join('')}</div>
  <div class="earSpot"><b>${n}. ${pt[2]}</b><span>Face · côté du patient</span></div>
  <small>${pt[3]||'Auscultation antérieure. Comparer à même hauteur, puis compléter en arrière et sur les côtés.'}</small>
  <div class="earPlayer"><div class="earWave"></div><div class="earMeta"><span class="earStatus" role="status">Prêt</span><span>15 s · Mannequin</span></div>
  <div class="earRow">${btn('play','Écouter','on')}${btn('again','Rejouer')}${!blind||resolved?btn('normal',normal?'Extrait':'Normal'):''}</div></div>
  ${!known?btn('answer',linked?'Voir le constat':'Voir la réponse','earShow'):`<div class="earExplain" role="status"><b>${labels(lung,kind)}</b>${desc[lungKey(kind,lung)][1]}${linked?`<p>${ref.tip}</p>`:''}</div>`}
  ${known?btn('diagram',lung?'Explorer l’alvéole et la bronche en 3D':'Explorer la valve aortique en 3D','earShow'):''}
  ${!linked?btn('blind',blind?'Autre écoute à l’aveugle':'M’entraîner à l’aveugle','earShow'):''}
  <details><summary>Repères et sources</summary>Schéma de face. Seuls les sites enregistrés pour le son choisi sont actifs. Les exemples sont indépendants et ajustés en volume. Ne compare pas leur intensité pour déterminer la gravité. L’onde montre l’amplitude du signal, sans tracé ECG. Un seul son ne suffit pas au diagnostic.<p>Y. Torabi, S. Shirani et J. P. Reilly, 2025 · <a target="_blank" rel="noopener" href="https://archive.ics.uci.edu/dataset/1202/hls-cmds">HLS-CMDS</a> · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Extraits sur mannequin, gain et conversion MP3.</p><a href="https://www.msdmanuals.com/fr/professional/troubles-cardiovasculaires/prise-en-charge-du-patient-cardiaque/auscultation-cardiaque" target="_blank" rel="noopener">Auscultation cardiaque</a> · <a href="https://cep.splf.fr/enseignements/semiologie-respiratoire-referentiel-national-2/" target="_blank" rel="noopener">Sémiologie respiratoire du CEP</a></details>
  ${btn('return','Retour au cas','earShow')}`;
  if(normal&&get('.earExplain'))get('.earExplain').hidden=true;
  if(normal&&get('[data-ear="diagram"]'))get('[data-ear="diagram"]').hidden=true;
  wave();state(player.paused?'Prêt':'En écoute');
  if(focus)(get('[data-ear="'+focus+'"]')||get('[data-ear="play"]')).focus({preventScroll:true});
  if(autoplay)listen()
 }
 function choose(id,focus){track=id;pos=spots(id);normal=false;resolved=false;draw(focus,true)}
 root.onclick=e=>{
  const a=e.target.closest('button')?.dataset.ear;if(!a)return;
  if(a==='return'){off();modal.close();return}
  if(a==='play')return player.paused?listen(normal,false):player.pause();
  if(a==='again')return listen(normal);
  if(a==='normal'){listen(!normal);const view=get('[data-ear="diagram"],evc-coupe');if(view)view.hidden=normal;if(get('.earExplain'))get('.earExplain').hidden=normal;get('[data-ear="normal"]').textContent=normal?'Extrait':'Normal';return}
  if(a==='answer'){if(normal)listen(false);resolved=true;draw('again',false);get('.earExplain').scrollIntoView({block:'nearest'});return}
  if(a==='diagram'){
    const b=get('[data-ear="diagram"]');if(!b||b.disabled)return;
    const k=type(track);b.disabled=true;player.pause();
    loadDiagram().then(()=>{
     if(closed||!b.isConnected)return;
     const el=document.createElement('evc-coupe');
     el.setAttribute('chapitre',lung?'poumon':'coeur');
     el.dataset.initial=lung&&k==='W'?1:0;
     el.dataset.variant=linked?(caseId==='lung'?2:1):lung&&k==='W'?1:0;
     b.replaceWith(el);el.scrollIntoView({block:'start'});el.style.scrollMarginTop='64px';
     requestAnimationFrame(()=>{el.scrollIntoView({block:'start'});el.shadowRoot.querySelector('canvas').focus({preventScroll:true})})
    }).catch(()=>{b.disabled=false;b.textContent='Réessayer la vue 3D'});return
  }
  if(a==='blind'){blind=true;const bank=choices().filter(x=>x!==track);return choose(bank[Math.floor(Math.random()*bank.length)],'play')}
  if(a==='swap'){const bank=at(pos,type(track));return choose(bank[(bank.indexOf(track)+1)%bank.length],a)}
  if(a.startsWith('pos-')){const p=a.slice(4);return choose(linked?ref.v[p]:at(p,type(track))[0],a)}
  blind=false;linked=a==='patient';lung=linked?caseId!=='murmur':a==='lung';
  return choose(linked?ref.v[ref.initial]:at(lung?'RLA':'A','N')[0],a)
 };
 root.onchange=e=>{const bank=choices().filter(id=>type(id)===e.target.value);choose(bank.find(id=>spots(id)===pos)||bank[0]);get('select').focus({preventScroll:true})};
 draw('',auto)
}
