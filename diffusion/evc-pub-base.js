/* Adaptateur de l’édition publique. Les vues Fiches, Écrits et Garde conservent
   les mêmes identifiants et les mêmes clés que l’édition déjà installée. */
window.EvcPublic=true;
const APP_DATA={chapters:GuideEVC.map(([t,h],i)=>({id:'ch'+(i+1),t,part:i<17?1:2,items:[],topic:h}))};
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
  persist('gbm',JSON.stringify(S.bm));WorkspaceUI.renderHome();
  const button=byId('guideBookmark');
  if(button){button.textContent=S.bm.includes(id)?'★ Favori':'☆ Favori';button.setAttribute('aria-pressed',String(S.bm.includes(id)))}
}
function buildFigureBlock(code){
 const n=parseInt(code,10),chapter=GuideEVC[n-1];
 if(!chapter)return '';
 return '<figure class="guideFigure"><h3>'+esc(chapter[10])+'</h3>'+illustration(n)+'<figcaption>'+esc(chapter[11])+'</figcaption><button type="button" class="guideZoom" onclick="zoomGuide('+n+')">Agrandir le schéma ↗</button></figure>';
}
function zoomGuide(n){
 const d=document.createElement('dialog');d.className='guideDialog';
 d.setAttribute('aria-label',GuideEVC[n-1][10]);
 d.innerHTML='<form method="dialog"><button autofocus>Fermer ×</button></form><div tabindex="0">'+illustration(n)+'</div><p>'+esc(GuideEVC[n-1][11])+'</p>';
 document.body.appendChild(d);d.addEventListener('close',()=>d.remove());d.showModal();
}
function illustration(n){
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
 const cards=(strings,icons)=>{
   const colors=[mint,blue,coral];
   return strings.map((s,i)=>{
     const x=58+110*i;
     return rect(x-49,19,98,118,'#fff',14)+dot(x,59,25,['#dcf6ec','#e2edfb','#ffebda'][i])+text(x,66,icons[i],colors[i],20)+
       s.split('|').map((w,j)=>text(x,103+j*17,w,ink,13)).join('')+(i<2?arrow(x+45,58,x+62):'');
   }).join('');
 };
 const pair=(left,right,draw)=>[0,1].map(i=>'<g transform="translate('+(i*165+5)+' 0)">'+rect(0,8,157,117,'#fff',14)+draw(i)+text(79,145,i?right:left,ink,13)+'</g>').join('');
 let svg='';
 switch(n){
  case 1:svg=text(50,42,'Avant')+text(50,100,'Après')+line('M94 37H300M94 94H301','#d2e3e3',9)+line('M94 37H300',mint,9)+line('M94 94H155M173 94H217M235 94H300',blue,9)+[164,226].map(x=>dot(x,94,12,'#ffc471')+line('M'+(x-3)+' 90v8m6-8v8',ink,2.4)).join('')+text(196,133,'Deux pauses sur le même trajet',ink,13);break;
  case 2:svg=cards(['Réserves|réduites','Maladies|chroniques','Facteur|aigu'],['1','2','3']);break;
  case 3:svg=pair('Toilette · ADL','Courses · IADL',i=>i?line('M30 33h14l13 51h58l12-38H50',blue,4,'#d7e9f9')+dot(65,97,6,ink)+dot(105,97,6,ink)+line('M65 47l5 36m16-36v36m20-36-5 36M54 63h66',blue,2):line('M35 105V42Q35 18 62 25Q79 28 79 42',mint,5)+line('M55 54Q79 23 103 54Z',mint,2,'#b5efde')+line('M63 64l-7 32M79 64v35M95 64l8 32',blue,3,'none','4 7'));break;
  case 4:svg=cards(['Information|adaptée','Volonté|exprimée','Décision|tracée'],['?','…','✓']);break;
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
  case 9:svg=pair('Sur des mois','En quelques heures',i=>line('M17 24V103H141','#c4dedf',2)+line(i?'M24 28H76L83 91 103 47 132 83':'M24 28Q93 40 133 89',i?coral:blue,4));break;
  case 10:svg=cards(['Sorties|espacées','Perte|d’intérêt','Paroles|d’alerte'],['1','2','!']);break;
  case 11:svg=series([96,34,105],['8 h','12 h','16 h'],blue)+text(168,20,'Suit la conversation',mint,13)+text(69,83,'Distraite',ink,12)+text(269,89,'Somnolente',ink,12);break;
  case 12:case 18:svg=cards(n===12?['Dernier|contact','Durée|incertaine','Heure du|secours']:['Faits|observés','Nouvelles|données','Transmission|ciblée'],n===12?['1','?','2']:['1','+','✓']);break;
  case 13:svg=pair('Appui direct','Talon déchargé',i=>{
   const dy=i?-24:0;
   return rect(9,99,139,17,'#b7d9de',5)+(i?line('M11 96V73Q51 56 85 77L91 96Z',mint,2,'#86ddc2'):'')+
    '<g transform="translate(0 '+dy+')">'+line('M10 55Q48 53 89 64L108 38Q120 28 124 40L132 75Q139 101 117 98Q105 98 99 92L87 87Q42 95 10 87',ink,2.3,skin)+line('M88 64L102 66 105 53M107 74Q120 65 124 77','#bc7c62',1.8)+'</g>'+
    (i?line('M118 79v15m-4-4 4 4 4-4M114 83l4-4 4 4',mint,2):line('M108 96q11 4 20-1',coral,5)+line('M117 114v-11m-4 4 4-4 4 4',coral,2.5));
  });break;
  case 14:svg=rect(19,22,101,83,'#fff')+text(70,49,'Départ',ink,13)+text(70,82,'60 kg',blue,23)+arrow(137,63,199)+text(168,45,'1 mois',ink,13)+rect(217,22,101,83,'#fff')+text(267,49,'Aujourd’hui',ink,13)+text(267,82,'56 kg',coral,23)+text(168,134,'4 kg perdus sur 60 kg · 6,7 %',ink,16);break;
  case 15:svg=pair('Avant','Résidu après miction',i=>line('M48 22Q43 42 38 47C12 88 64 92 70 97V113H86V97C94 89 140 86 119 47Q111 31 110 22',ink,2.5,'#fff3e4')+line(i?'M49 73H108Q83 99 49 73Z':'M42 54Q72 44 117 54C128 90 41 96 42 54Z',blue,2,'#a4d5fb'));break;
  case 16:svg=cards(['Ordonnance|habituelle','Derniers|changements','Prises|réelles'],['Rx','±','✓']);break;
  case 17:svg=cards(['Symptôme|prioritaire','Souhaits|de vie','Soulagement|réévalué'],['1','2','3']);break;
  case 19:svg=cards(['Urgence|neurologique','Mécanisme|en cause','Contrôles|répétés'],['!','?','↻']);break;
  case 20:svg=text(66,60,'K⁺ 6,8',coral,23)+text(66,84,'mmol/L',ink,14)+arrow(121,69,155)+rect(169,22,146,91,'#fff')+line('M182 72h20l6-9 10 18 9-45 11 54 9-18h11q9-22 18 0h24',mint,3)+text(240,136,'ECG et surveillance',ink,13);break;
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(GuideEVC[n-1][10])}" viewBox="0 0 336 156" font-family="NunitoSans,system-ui,sans-serif">${rect(0,0,336,156,paper,14)}${svg}</svg>`;
}
