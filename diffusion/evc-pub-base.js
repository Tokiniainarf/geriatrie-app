/* Adaptateur de l’édition publique. Les vues Fiches, Écrits et Garde conservent
   les mêmes identifiants et les mêmes clés que l’édition déjà installée. */
window.EvcPublic=true;
const APP_DATA={chapters:GuideEVC.map(([t,h],i)=>({id:'ch'+(i+1),t,part:i<17?1:2,items:[],topic:CoursGeriatrie[i]?.subject||h}))};
const SYNTHESIS=[],SYNTHESIS_EXPANDED=[],collegeReader={sources:{}};
const byId=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const getValue=k=>{try{return localStorage.getItem(k)}catch{return null}};
function persist(k,v){
  try{localStorage.setItem(k,v);return true}
  catch{const el=byId('updateStatus');if(el){el.hidden=false;el.textContent='Stockage local indisponible. Les derniers changements risquent de ne pas être conservés.'}return false}
}
function jsonValue(k,otherwise){try{return JSON.parse(getValue(k))??otherwise}catch{return otherwise}}
const arrayValue=k=>{const a=jsonValue(k,[]);return Array.isArray(a)?a:[]};
const S={view:'home',ch:null,read:arrayValue('grd'),bm:arrayValue('gbm'),th:getValue('gth')==='dark'?'dark':'light'};
const terms={
  ADL:'Activités de base de la vie quotidienne, par exemple la toilette ou les transferts.',
  IADL:'Activités instrumentales de la vie quotidienne, par exemple les courses et la gestion du budget.',
  AGGIR:'Grille française d’évaluation de la perte d’autonomie. Elle contribue au classement en groupe iso-ressources.',
  APA:'Allocation personnalisée d’autonomie.',
  AINS:'Anti-inflammatoire non stéroïdien.',
  AOD:'Anticoagulant oral direct.',
  AVK:'Antivitamine K.',
  AVC:'Accident vasculaire cérébral.',
  CAM:'Méthode structurée de repérage de la confusion aiguë.',
  CNO:'Complément nutritionnel oral.',
  DFG:'Débit de filtration glomérulaire.',
  DMLA:'Dégénérescence maculaire liée à l’âge.',
  DXA:'Absorptiométrie biphotonique à rayons X, utilisée pour mesurer la densité minérale osseuse.',
  ECG:'Électrocardiogramme.',
  GIR:'Groupe iso-ressources.',
  ABO:'Système de groupes sanguins défini par les antigènes A et B des globules rouges.',
  ADC:'Coefficient apparent de diffusion, utilisé pour lire une IRM de diffusion.',
  BNP:'Peptide natriurétique de type B. Son dosage peut étayer la recherche d’une insuffisance cardiaque.',
  CCP:'Concentré de complexe prothrombinique, apport de facteurs de coagulation.',
  CGR:'Concentré de globules rouges.',
  CK:'Créatine kinase. Cette enzyme peut augmenter lors d’une lésion musculaire.',
  'CKD-EPI':'Famille d’équations permettant d’estimer le débit de filtration glomérulaire.',
  CRP:'Protéine C réactive, marqueur sanguin d’inflammation.',
  ECBU:'Examen cytobactériologique des urines.',
  ECPA:'Échelle comportementale d’évaluation de la douleur chez la personne âgée.',
  EEG:'Électroencéphalogramme, enregistrement de l’activité électrique cérébrale.',
  EHPAD:'Établissement d’hébergement pour personnes âgées dépendantes.',
  ESPEN:'Société européenne de nutrition clinique et de métabolisme.',
  FANV:'Fibrillation atriale non valvulaire.',
  FLAIR:'Séquence d’IRM qui atténue le signal du liquide cérébrospinal.',
  FRAX:'Outil d’estimation de la probabilité de fracture dans les dix ans.',
  HAD:'Hospitalisation à domicile.',
  INR:'Rapport international normalisé, utilisé pour surveiller les antivitamines K.',
  IEC:'Inhibiteur de l’enzyme de conversion de l’angiotensine.',
  IRM:'Imagerie par résonance magnétique.',
  ISRS:'Inhibiteur sélectif de la recapture de la sérotonine.',
  MMSE:'Test de repérage et de suivi de certaines fonctions cognitives, coté sur 30.',
  MNA:'Outil d’évaluation de l’état nutritionnel de la personne âgée.',
  OCT:'Tomographie par cohérence optique. Cet examen donne notamment des coupes de la rétine.',
  PPC:'Pyrophosphate de calcium dans le chapitre sur les arthropathies microcristallines.',
  PTH:'Parathormone, hormone qui régule notamment la concentration de calcium dans le sang.',
  PUSH:'Outil de suivi de la cicatrisation d’une plaie de pression.',
  QRS:'Complexe de l’électrocardiogramme correspondant à la dépolarisation des ventricules.',
  QT:'Intervalle de l’électrocardiogramme entre le début du complexe QRS et la fin de l’onde T.',
  RAI:'Recherche d’anticorps anti-érythrocytaires, en dehors des anticorps habituels du système ABO.',
  SMR:'Soins médicaux et de réadaptation.',
  SPPB:'Batterie de tests de performance physique associant équilibre, marche et levers de chaise.',
  START:'Critères de repérage d’un traitement potentiellement utile qui aurait été omis.',
  STOPP:'Critères de repérage des prescriptions potentiellement inappropriées chez la personne âgée.',
  TACO:'Surcharge circulatoire associée à une transfusion.',
  TCA:'Temps de céphaline activée, test de coagulation.',
  TEP:'Tomographie par émission de positons.',
  TP:'Taux de prothrombine, test de coagulation.',
  TRALI:'Atteinte pulmonaire aiguë liée à la transfusion.',
  TSH:'Hormone produite par l’hypophyse et stimulant la thyroïde.',
  USLD:'Unité de soins de longue durée.',
  VRS:'Virus respiratoire syncytial.',
  HAS:'Haute Autorité de santé.',
  IMC:'Indice de masse corporelle. Poids en kg divisé par la taille en mètres au carré.',
  IRA:'Insuffisance rénale aiguë dans les chapitres consacrés au rein. Vérifier le contexte du sigle.',
  MCI:'Trouble cognitif léger, pour Mild Cognitive Impairment.',
  PA:'Pression artérielle.',
  RCP:'Résumé des caractéristiques du produit, pour un médicament.',
  TC:'Traumatisme crânien.',
  TNC:'Trouble neurocognitif.',
  TUG:'Timed Up and Go, épreuve fonctionnelle chronométrée du lever, de la marche et du retour au siège.'
};
const keys=new RegExp('\\b('+Object.keys(terms).join('|')+')\\b','g');
const Pocket=window.Pocket={esc,guide:flows.map(t=>['',t]),normal:s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),get:k=>getValue('gPocket.'+k),save:(k,v)=>persist('gPocket.'+k,v),
  gloss:s=>esc(s).replace(keys,word=>'<abbr title="'+esc(terms[word])+'">'+word+'</abbr>')};
function getSynthMastered(){return arrayValue('gsynth_mastered')}
function isSynthMastered(id){return getSynthMastered().includes(id)}
function toggleSynthMastered(id){
  const all=new Set(getSynthMastered());if(all.has(id))all.delete(id);else all.add(id);
  if(persist('gsynth_mastered',JSON.stringify([...all]))){
    const button=byId('noteKnow');
    button.setAttribute('aria-pressed',String(all.has(id)));
    button.textContent=all.has(id)?'✓ Maîtrisée':'Marquer comme maîtrisée';
  }
}
function synthPrint(){window.print()}
function toggleTheme(){S.th=S.th==='dark'?'light':'dark';persist('gth',S.th);document.documentElement.dataset.theme=S.th}
document.documentElement.dataset.theme=S.th;
function quickBm(id){
  S.bm=S.bm.includes(id)?S.bm.filter(t=>t!==id):[...S.bm,id];
  persist('gbm',JSON.stringify(S.bm));
  // Le rendu du sommaire réinitialise le titre et supprimerait le bouton Plan.
  // Les listes sont déjà rafraîchies quand on quitte le cours.
  if(S.view==='home'||S.view==='library')return renderHome();
  const button=byId('guideBookmark');
  if(button&&S.view==='ch'&&S.ch===id){
    button.textContent=S.bm.includes(id)?'★ Favori':'☆ Favori';
    button.setAttribute('aria-pressed',String(S.bm.includes(id)));
  }
}
const heelLegends=[
 'Le talon rouge touche encore le matelas. La pression se concentre sur une petite surface.',
 'Le coussin soutient le mollet. Vérifie que le talon reste libre et que le tendon d’Achille ne subit pas de pression.'
];
const expansion='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2"><path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/><path d="m3 3 6 6m6 6 6 6"/></svg>';
function heelButtons(position){
 return '<div class="guideCompare" role="group" aria-label="Comparer la position du talon">'+
    ['En appui','Talon libre'].map((label,i)=>`<button type="button" aria-pressed="${i===position}" onclick="setHeelView(this,${i})">${label}</button>`).join('')+'</div>';
}
function setHeelView(b,position){
 const host=b.closest('[data-heel]');
 if(!host)return;
 host.dataset.heel=position;
 host.querySelectorAll('.guideCompare button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===position)));
 host.querySelector('.guideDrawing').innerHTML=illustration(13,position);
 host.querySelector('.guideLegend').textContent=heelLegends[position];
 host.onView?.();
}
function buildFigureBlock(code){
 const n=parseInt(code,10),chapter=GuideEVC[n-1];
 if(!chapter)return '';
 const heel=n===13;
 return `<figure class="guideFigure" ${heel?'data-heel="1"':''}>
 <h3>${esc(chapter[10])}</h3>
 ${heel?heelButtons(1):''}
 <button type="button" class="guideZoom" aria-label="Agrandir le schéma · ${esc(chapter[10])}" aria-haspopup="dialog" onclick="zoomGuide(${n},this)">
   <span class="guideDrawing">${illustration(n)}</span><span class="guideExpand" aria-hidden="true">${expansion}</span>
 </button>
 <figcaption class="guideLegend" ${heel?'aria-live="polite"':''}>${esc(heel?heelLegends[1]:chapter[11])}</figcaption>
 </figure>`;
}
function zoomGuide(n,trigger){
 const d=document.createElement('dialog');d.className='guideDialog';
 const title=GuideEVC[n-1][10],position=Number(trigger?.closest('[data-heel]')?.dataset.heel||0);
 d.setAttribute('aria-label',title);
 if(n===13)d.dataset.heel=position;
 d.innerHTML=`<form method="dialog">
  <button type="button" aria-label="Réduire le schéma">−</button>
  <output aria-live="polite">100 %</output>
  <button type="button" aria-label="Agrandir le schéma">+</button>
  <button type="submit" autofocus>Fermer ×</button>
 </form><h3>${esc(title)}</h3>${n===13?heelButtons(position):''}
 <div class="guideCanvas" role="region" aria-label="Image agrandie, défilement dans les deux sens" tabindex="0">
  <div class="guideDrawing">${illustration(n,position)}</div>
 </div><p class="guideLegend" aria-live="polite">${esc(n===13?heelLegends[position]:GuideEVC[n-1][11])}</p>`;
 const img=d.querySelector('.guideDrawing'),wrap=img.parentElement,[minus,plus]=d.querySelectorAll('form button');
 let factor=100;
 const size=delta=>{
   const prev=factor;factor=Math.max(100,Math.min(300,factor+delta));
   minus.disabled=factor===100;plus.disabled=factor===300;
   d.querySelector('output').value=factor+' %';
   const cx=(wrap.scrollLeft+wrap.clientWidth/2)/prev;
   const cy=(wrap.scrollTop+wrap.clientHeight/2)/prev;
   img.style.width=factor+'%';
   wrap.scrollLeft=cx*factor-wrap.clientWidth/2;
   wrap.scrollTop=cy*factor-wrap.clientHeight/2;
 };
 minus.onclick=()=>size(-50);plus.onclick=()=>size(50);
 document.body.appendChild(d);
 d.addEventListener('close',()=>{
   if(n===13&&trigger?.isConnected)setHeelView(trigger,Number(d.dataset.heel));
   d.remove();trigger?.focus({preventScroll:true});
 });
 d.showModal();size(innerWidth<540?50:0);
}
function illustration(n,position=1){
 if(n===13){
   const label=position?'Mollet soutenu':'Talon en appui';
   return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(heelLegends[position])}" viewBox="0 0 864 600" font-family="system-ui,sans-serif">
     <rect width="864" height="600" fill="#e1f4f2" rx="26"/>
     <image href="diffusion/evc-pub-talon-${position}.webp" width="864" height="600"/>
     <rect x="37" y="33" width="318" height="68" rx="34" fill="${position?'#085f5b':'#883e34'}"/>
     <text x="196" y="80" text-anchor="middle" fill="#fff" font-weight="680" font-size="38">${label}</text>
   </svg>`;
 }
 const mint='#0a827b', coral='#c45237',blue='#25629c',ink='#153b4d',paper='#eef8f7',skin='#ffcfad';
 const text=(x,y,t,c=ink,z=14)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${z}" font-weight="750">${esc(t)}</text>`;
 const rect=(x,y,w,h,c,r=9)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const line=(d,c=ink,w=3,fill='none',dash='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash||'none'}"/>`;
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const arrow=(x,y,x2,c=mint)=>line('M'+x+' '+y+'H'+x2+'m-6 -5l6 5-6 5',c);
 const series=(data,labels,color)=>{
   const step=264/(data.length-1);
   return line('M24 23V119H311','#aac7c9',1.8)+line(data.map((y,i)=>(i?'L':'M')+(36+i*step)+' '+y).join(' '),color,4)+
     data.map((y,i)=>dot(36+i*step,y,5,color)+text(36+i*step,143,labels[i]||'',ink,12)).join('');
 };
 const cards=strings=>{
   const motifs={
     2:[1,2,26],4:[27,4,18],10:[3,10,26],12:[28,29,30],16:[18,11,16],17:[8,4,17],18:[5,27,18],19:[9,2,19]
   };
   return strings.map((s,i)=>{
     const x=58+110*i;
     return rect(x-49,19,98,118,'#fff',14)+dot(x,59,25,['#dcf6ec','#e2edfb','#ffebda'][i])+chapterEmblem(motifs[n][i],x-22,37,44)+
       s.split('|').map((w,j)=>text(x,103+j*17,w,ink,13)).join('')+(i<2?arrow(x+45,58,x+62):'');
   }).join('');
 };
 const pair=(left,right,draw)=>[0,1].map(i=>'<g transform="translate('+(i*165+5)+' 0)">'+rect(0,8,157,117,'#fff',14)+draw(i)+text(79,145,i?right:left,ink,13)+'</g>').join('');
 let svg='';
 switch(n){
  case 1:svg=text(50,42,'Avant')+text(50,100,'Après')+line('M94 37H300M94 94H301','#d2e3e3',9)+line('M94 37H300',mint,9)+line('M94 94H155M173 94H217M235 94H300',blue,9)+[164,226].map(x=>dot(x,94,12,'#ffc471')+line('M'+(x-3)+' 90v8m6-8v8',ink,2.4)).join('')+text(196,133,'Deux pauses sur le même trajet',ink,13);break;
  case 2:svg=cards(['Réserves|réduites','Maladies|chroniques','Facteur|aigu']);break;
  case 3:svg=pair('Toilette · ADL','Courses · IADL',i=>i?line('M30 33h14l13 51h58l12-38H50',blue,4,'#d7e9f9')+dot(65,97,6,ink)+dot(105,97,6,ink)+line('M65 47l5 36m16-36v36m20-36-5 36M54 63h66',blue,2):line('M35 105V42Q35 18 62 25Q79 28 79 42',mint,5)+line('M55 54Q79 23 103 54Z',mint,2,'#b5efde')+line('M63 64l-7 32M79 64v35M95 64l8 32',blue,3,'none','4 7'));break;
  case 4:svg=cards(['Information|adaptée','Volonté|exprimée','Décision|tracée']);break;
  case 5:svg=pair('Lignes droites','Déformation',i=>Array.from({length:9},(_,j)=>{
   const p=24+j*11;
   return line('M30 '+p+(i?' Q61 '+(p-16)+' 77 '+(p+3)+' T128 '+p:'H128'),mint,1.4)+line('M'+(p+6)+' 24'+(i?' Q'+(p+16)+' 53 '+(p+2)+' 69 T'+(p+6)+' 112':'V112'),mint,1.4);
  }).join('')+dot(79,68,4,ink));break;
  case 6:svg=pair('Travées épaisses','Travées raréfiées',i=>{
   const d=i?37:23;let r=rect(18,20,121,94,'#ffe9c9');
   for(let j=25;j<=132;j+=d)r+=line('M'+j+' 25l9 23-11 24 11 34',i?'#cb8864':'#ba7348',i?3:6);
   for(let j=30;j<=108;j+=d)r+=line('M25 '+j+'l24 -6 21 9 23 -10 32 8',i?'#cb8864':'#ba7348',i?3:6);return r;
  });break;
  case 7:svg=pair('Genou habituel','Genou gonflé',i=>(i?dot(81,69,44,'#ffd9cd')+dot(81,69,36,'#ffb8a7'):'')+line('M63 16v22Q41 58 61 63L83 57L100 61Q117 48 94 35V16',ink,2.5,'#fff2dc')+line('M62 115V89Q37 72 60 69L102 70Q121 74 94 92V115',ink,2.5,'#fff2dc')+line('M57 66h47',mint,4)+(i?line('M127 38l7-10M132 50l11-3M128 30v-7',coral,3):''));break;
  case 8:svg=pair('Premier transfert','Après adaptation',i=>rect(15,62,126,17,'#e1ecec')+rect(15,62,i?38:88,17,i?mint:coral)+text(77,47,i?'3 / 10':'7 / 10',ink,20)+text(17,99,'0',ink,12)+text(138,99,'10',ink,12));break;
  case 9:svg=pair('Sur des mois','En quelques heures',i=>line('M17 32V103H141','#c4dedf',2)+text(78,26,'Cognition',ink,12)+line(i?'M24 37H76L83 91 103 47 132 83':'M24 37Q93 46 133 89',i?coral:blue,4));break;
  case 10:svg=cards(['Sorties|espacées','Perte|d’intérêt','Paroles|d’alerte']);break;
  case 11:svg=series([96,34,105],['8 h','12 h','16 h'],blue)+text(168,20,'Suit la conversation',mint,13)+text(62,59,'Distraite',ink,13)+text(271,62,'Somnolente',ink,13);break;
  case 12:case 18:svg=cards(n===12?['Dernier|contact','Durée|incertaine','Heure du|secours']:['Faits|observés','Nouvelles|données','Transmission|ciblée']);break;
  case 14:svg=rect(19,22,101,83,'#fff')+text(70,49,'Départ',ink,13)+text(70,82,'60 kg',blue,23)+arrow(137,63,199)+text(168,45,'1 mois',ink,13)+rect(217,22,101,83,'#fff')+text(267,49,'Aujourd’hui',ink,13)+text(267,82,'56 kg',coral,23)+text(168,134,'4 kg perdus sur 60 kg · 6,7 %',ink,16);break;
  case 15:svg=pair('Avant','Résidu après miction',i=>line('M48 22Q43 42 38 47C12 88 64 92 70 97V113H86V97C94 89 140 86 119 47Q111 31 110 22',ink,2.5,'#fff3e4')+line(i?'M49 73H108Q83 99 49 73Z':'M42 54Q72 44 117 54C128 90 41 96 42 54Z',blue,2,'#a4d5fb'));break;
  case 16:svg=cards(['Ordonnance|habituelle','Derniers|changements','Prises|réelles']);break;
  case 17:svg=cards(['Symptôme|prioritaire','Souhaits|de vie','Soulagement|réévalué']);break;
  case 19:svg=cards(['Urgence|neurologique','Mécanisme|en cause','Contrôles|répétés']);break;
  case 20:svg=text(66,60,'K⁺ 6,8',coral,23)+text(66,84,'mmol/L',ink,14)+arrow(121,69,155)+rect(169,22,146,91,'#fff')+line('M182 72h20l6-9 10 18 9-45 11 54 9-18h11q9-22 18 0h24',mint,3)+text(240,136,'ECG et surveillance',ink,13);break;
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(GuideEVC[n-1][10])}" viewBox="0 0 336 156" font-family="NunitoSans,system-ui,sans-serif">${rect(0,0,336,156,paper,14)}${svg}</svg>`;
}

// Illustrations vectorielles originales partagées par le sommaire et le lecteur.
// Le titre reste du vrai texte et le dessin reste décoratif dans la liste.
function chapterEmblem(n,x=0,y=0,w=0){
 const ink='#194260',green='#229480',water='#86d6c6',sun='#ffc769',
  coral='#e5755d',pale='#fff5e0',lilac='#9d9bdb',sky='#a9d8f6',white='#fff';
 const path=(d,c='none',s=ink,w=2.3)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
 const circle=(x,y,r,c,s=ink,w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
 const line=d=>path(d);
 const box=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${ink}" stroke-width="2.2"/>`;
 const dot=(x,y,r=1.5,c=ink)=>circle(x,y,r,c,'none');
 const heart=path('M32 51C26 45 9 36 9 22C9 9 25 7 32 19C40 7 55 10 55 22C55 36 38 45 32 51Z',coral);
 const bag=path('M16 24h32l5 29H11Z',sun)+line('M23 27v-7a9 9 0 0 1 18 0v7');
 const tablet=box(15,9,34,46,5,white)+box(24,7,16,7,2,sky);
 const clock=circle(31,32,21,white)+circle(31,32,17,sky,'none')+line('M31 19v14l9 5')+dot(31,33,2);
 const bubble=path('M13 13h31a7 7 0 0 1 7 7v12a7 7 0 0 1-7 7H31l-10 9 1-9h-9a7 7 0 0 1-7-7V20a7 7 0 0 1 7-7Z',white);
 const hand=path('M8 45l13-8c4-3 10 5 15 3l15-5c6-1 7 5 1 8L34 54l-14-2-9 4Z','#f4bd97');
 let svg='';
 switch(n){
  case 1:svg=path('M9 43l6-20 9 5c2 5 6 6 9 2l4-4c5 7 7 11 15 14 4 2 5 7 3 10H12Z',water)+line('M10 44l45 2M35 32l-4 4M39 36l-4 4M16 16l5-7M25 19l8-5');break;
  case 2:svg=path('M12 12v15c0 11 18 11 18 0V12M21 36c0 24 24 22 24 6v-8','none',ink,3.8)+circle(45,28,8,sun)+dot(45,28,3)+circle(12,13,3,green)+circle(30,13,3,green);break;
  case 3:svg=path('M12 30L32 10l21 20v22H12Z',white)+path('M6 30L32 6l26 24','none',coral,6)+box(19,31,11,21,2,sky)+'<g transform="translate(22 19) scale(.7)">'+bag+'</g>';break;
  case 4:svg=bubble+circle(45,43,12,water)+line('M39 43l5 5 8-10')+dot(19,26,2)+dot(28,26,2)+dot(37,26,2);break;
  case 5:svg=path('M6 32Q32 1 58 32Q32 63 6 32Z',white)+circle(32,32,12,water)+dot(32,32,6)+dot(35,28,2.4,white)+line('M31 9V5M17 13l-3-4M46 13l4-4');break;
  case 6:svg=path('M15 35l19-19c-2-9 10-13 13-4 11-2 12 13 3 14L29 47c2 10-11 13-14 3C4 51 3 36 15 35Z',white)+path('M24 24l9 2-4 9 9 2','none',coral,3.2);break;
  case 7:svg=path('M32 8L19 20C8 32 24 40 29 30l15-15',white)+path('M23 55l2-13c-5-8 9-11 18-7 8 4 3 10-5 10l-2 11',white)+path('M11 22Q4 36 15 43M45 24l8-6M48 30h9','none',coral,3.6);break;
  case 8:svg=box(9,10,46,43,9,white)+path('M15 41a17 17 0 0 1 34 0','none',water,7)+path('M42 27Q49 32 49 41','none',coral,7)+line('M32 41l9-10')+dot(32,41,4);break;
  case 9:svg=path('M16 53V40C0 20 24 3 38 11c12 6 8 13 17 21l-7 3-1 10-11 1v7',white)+path('M18 29c-9-6-2-14 4-11 2-8 11-5 11 0 13-3 12 12 5 12-1 8-10 6-11 2-4 5-11 3-9-3Z',lilac)+line('M22 18l3 5M34 22l-5 4 4 5');break;
  case 10:svg='<g transform="translate(8 2) scale(.79)">'+heart+'</g>'+hand;break;
  case 11:svg=clock+path('M41 9a12 12 0 0 0 14 15A11 11 0 1 1 41 9Z',sun);break;
  case 12:svg=path('M15 13a8 8 0 0 1 16 1L21 53','none',ink,5)+line('M16 54h9M34 17l-3 11')+path('M30 50l13-23 13 23Z',sun)+line('M43 35v7')+dot(43,46);break;
  case 13:svg=box(9,13,46,38,10,white)+box(15,19,34,26,6,'#ffd7bc')+[20,26,32,38,44].map(x=>[25,32,39].map(y=>dot(x,y,1.9,coral)).join('')).join('')+path('M39 50q11 1 15-11Z',water);break;
  case 14:svg=box(9,9,46,46,11,water)+path('M17 19Q32 12 47 19l-5 12H22Z',white)+line('M32 30l6-9')+box(18,37,9,11,4,white)+box(37,37,9,11,4,white);break;
  case 15:svg=path('M18 8v10C6 27 9 46 28 45v10h8V45c19 1 22-18 10-27V8','#ffcbac')+path('M16 29c10-4 20 4 32 0 0 16-32 16-32 0Z',sky);break;
  case 16:svg=box(12,19,27,34,5,white)+box(14,11,23,10,3,water)+path('M12 28h27v15H12Z',sun)+circle(44,40,12,coral)+line('M36 48l16-16');break;
  case 17:svg=hand+path('M31 36C12 33 12 14 13 13c14 2 21 9 18 23Z',water)+path('M31 36C29 20 42 13 52 13c1 10-5 21-21 23Z',sun)+line('M32 41l-2-10M31 36l11-12M28 31l-7-8');break;
  case 18:svg=tablet+path('M22 22h19M22 29h15M22 36h11','none',green,2.3)+circle(44,44,11,water)+line('M39 44l4 4 7-8');break;
  case 19:svg=path('M10 50V15m0 35h46M16 40l12-15 13 13 10-20','none',ink,3)+circle(16,40,4,water)+circle(28,25,4,coral)+circle(41,38,4,sky)+circle(51,18,4,sun);break;
  case 21:svg=box(9,24,46,30,7,white)+path('M33 5C29 16 22 17 22 25a11 11 0 0 0 22 0C44 17 36 16 33 5Z',sky)+line('M16 40h32m-32 6h32');break;
  case 22:svg=path('M7 29L29 14l28 12v13L33 54 7 42Z',water)+path('M7 29L29 14l28 12-24 15Z',white)+line('M33 41v13M17 29l13-8 17 6-14 9Z');break;
  case 23:svg=path('M15 8h34l-8 32H23Z',sky)+box(13,6,38,5,2,white)+box(26,39,12,8,2,white)+path('M31 49q-8 8 1 9 8-1-1-9Z',water)+line('M26 23h12m-6-6v12');break;
  case 24:svg=box(11,10,42,44,7,sun)+box(17,16,30,32,5,pale)+path('M53 28V12L37 10Z',white);break;
  case 25:svg=path('M7 53L32 9 57 53Z',sun)+line('M32 23v14')+dot(32,44,2.4);break;
  case 26:svg=bubble+line('M29 19v10')+dot(29,35,2.1,coral)+circle(47,44,11,coral)+line('M41 44h12m-6-6v12');break;
  case 27:svg=tablet+path('M23 23h17m-17 7h17m-17 7h11m-11 7h6','none',green,2.6);break;
  case 28:svg=box(12,6,32,52,6,white)+box(16,12,24,36,3,sky)+dot(28,53,2)+path('M20 20q0 12 13 16l3-4-5-3-3 2-4-5 2-3-4-5Z',green);break;
  case 29:svg=clock+circle(48,45,11,sun)+line('M45 42a3 3 0 1 1 5 2l-2 2')+dot(48,50);break;
  case 30:svg=box(5,15,34,32,4,white)+path('M39 26h11l8 13v8H39Z',sky)+circle(18,48,6,lilac)+circle(47,48,6,lilac)+path('M14 30h16m-8-8v16','none',coral,5)+box(16,8,11,7,3,coral);break;
  case 20:svg=heart+path('M5 31h13l5-7 6 18 6-20 5 9h19','none',ink,3);break;
 }
 return `<svg aria-hidden="true" focusable="false" ${w?'x="'+x+'" y="'+y+'" width="'+w+'" height="'+w+'"':''} viewBox="0 0 64 64" stroke-linecap="round" stroke-linejoin="round">${svg}</svg>`;
}
