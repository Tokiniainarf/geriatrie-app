/* Écrits EVC. La question, sa correction et son dossier partagent la même clé
   dans le lecteur, la recherche et la liste des questions à revoir. */
window.EvcAnnals = (() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[c]);
  const rich = s => esc(s).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\n/g,'<br>');
  const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const names = {F:'Fondamentales',P:'Pratique'};
  const sessions = new Map();
  const training = new Map();
  const documents = [];
  function registerPaper(id,title,parts,file){
    const rows=[],cases=[];
    for(const part of parts){
      cases.push(...part.cases);
      part.cases.forEach((c,d)=>c.items.forEach((item,k)=>rows.push({item,c,d,k,code:part.code})));
    }
    const detail=parts.length===1?'35 questions thématiques':
      parts[0].cases[0].items.length+' fondamentales · '+parts[1].cases.length+' dossiers pratiques';
    const instruction=parts.length===1?'':'Respecte le nombre de réponses demandé. Pour chaque dossier, utilise uniquement les données déjà présentées.';
    const paper={id,title,detail,rows,cases,instruction,href:'assets/annales/'+file+'.pdf'};
    training.set(id,paper);
    documents.push(paper);
  }
  for(const n of [1,2,3]){
    const id='blanc-'+n;
    registerPaper(id,'Examen blanc '+n,EVC_SERIES.blancs.filter(s=>s.num===n),id);
  }
  for(const s of EVC_SERIES.revision)registerPaper(s.id,s.label,[s],'revisions');
  function paperFor(id){
    if(id==='revisions')return 'social';
    const key=String(id).replace(/^(blanc-[123])-[fp]$/,'$1');
    return training.get(key)?.id;
  }
  let pendingPaper;
  function papers(id,index){
    if(pendingPaper?.id===id&&!index)index=pendingPaper?.index;
    pendingPaper=undefined;
    const paper=training.get(paperFor(id)||read('evc.ecrits.paper'))||documents[0];
    if(id?.endsWith('-p')){
      const start=paper.rows.findIndex(r=>r.code==='P');
      if(start>=0)index=start+(index||1);
    }else if(id?.endsWith('-f')&&!index)index=1;
    mount({session:paper.id,index});
  }
  const key = 'evc.ecrits.marks.v1';
  const read = k => { try {return localStorage.getItem(k)||''} catch {return ''} };
  const write = (k,v) => {try {if(v)localStorage.setItem(k,v);else localStorage.removeItem(k)} catch {}};
  let marks = {};
  try {const saved=JSON.parse(read(key));if(saved&&typeof saved==='object'&&!Array.isArray(saved))marks=saved} catch {}
  let current, rank;
  const host = () => document.getElementById(current.href?'paperList':'annalesAuthentiquesContent');
  const draftKey = id => 'evc.ecrits.draft.'+id;

  for(const code of ['F','P']){
    for(const s of ANNALES_TEXTE.collections['EVC'+code].sessions){
      const rows=s.cases.flatMap((c,d)=>c.items.map((item,k)=>({item,c,d,k})));
      sessions.set(s.id,{...s,code,title:names[code]+' '+s.year,rows});
    }
  }
  function resolve(id){
    // Identifiants historiques des deux extraits reclassés à partir des originaux.
    if(id==='evcf-non-date-24')id='evcf-2020';
    if(id==='evcp-2021-32')id='evcp-2020';
    return training.get(id)||sessions.get(String(id).replace(/^(evc[fp]-\d{4})-\d+$/,'$1'));
  }
  function catalogue(bank=sessions){
    return Array.from(bank.values()).flatMap(s=>s.rows.map(({item:t,c},i)=>({
      id:t.id,session:s.id,index:i+1,title:s.title+' · '+rowLabel(s,s.rows[i])+' · '+t.q.slice(0,95),
      text:[t.q,t.before,t.document,c.intro,...(t.options||[]),...t.a,t.synthese,t.note].filter(Boolean).join(' ').replace(/\*\*/g,''),
      tags:[s.href?'sujets probables entraînement':'annales',s.title,s.year===2025?'voie externe':'',s.id].join(' ')
    })));
  }
  function open(id,index,pattern){
    const paper=paperFor(id);
    if(paper){
      // L’ancien contrôleur ne transmet que l’identifiant du sujet.
      pendingPaper={id,index:index||1};
      try{return sw('sujets',{paper:id,index:index||1})}finally{pendingPaper=undefined}
    }
    if(id==='interne-2025')return sw('quiz');
    const s=resolve(id);
    if(!s)return;
    if(!index&&pattern){
      const re=new RegExp(pattern);
      for(const field of [({item})=>item.q,({item})=>[item.before,...item.a].join(' '),({c})=>c.intro]){
        const hit=s.rows.findIndex(row=>re.test(normalize(field(row))));
        if(hit>=0){index=hit+1;break}
      }
    }
    sw('annales',{session:s.id,index:index||1});
  }
  function mount(opts={}){
    current=resolve(opts.session)||sessions.get(read('evc.ecrits.annale'))||sessions.values().next().value;
    write(current.href?'evc.ecrits.paper':'evc.ecrits.annale',current.id);
    const n=opts.index||Number(read('evc.ecrits.position.'+current.id));
    rank=Number.isInteger(n)&&n>=1&&n<=current.rows.length?n:1;
    render();
    globalThis.EvcPublic?.paper?.(current.id,rank);
    if(opts.index)write('evc.ecrits.position.'+current.id,String(rank));
    if(rank>1&&host().querySelector)go(rank);
  }
  function answerHTML(a){
    const parts=(Array.isArray(a)?a:[a]).filter(Boolean);
    if(parts.length===1&&/^1\. .+ 2\. /.test(parts[0])){
      return '<p>'+rich(parts[0]).replace(/ (?=\d+\. )/g,'<br>')+'</p>';
    }
    return parts.length===1?'<p>'+rich(parts[0])+'</p>':'<ul>'+parts.map(v=>'<li>'+rich(v)+'</li>').join('')+'</ul>';
  }
  function source(t){
    if(!t.ref)return '';
    try{
      const url=new URL(t.ref);
      if(url.protocol!=='https:')return '';
      const name=t.label||url.hostname.replace(/^www\./,'');
      return '<a class="wrRef" rel="noopener noreferrer" target="_blank" href="'+esc(url.href)+'">Source · '+esc(name)+'</a>';
    }catch{return ''}
  }
  const lessons={
    'q2025-1-2':[1,'Vieillissement et fragilité'],
    'b1F-1-3':[2,'Raisonnement gériatrique'],
    'b2F-1-6':[11,'Syndrome confusionnel'],
    'b2P-2-4':[14,'Dénutrition à partir de 70 ans'],
    'b3F-1-19':[15,'Incontinence urinaire']
  };
  // Liens dans le corrigé seulement, sans dévoiler l’échelle dans la question.
  const scales={
    'p2018-3-1':[["wells_tvp","Wells · TVP"]],
    'q2011-1-10':[["npi","NPI"]],
    'q2020-2-4':[["lequesne","Lequesne · retentissement"]],
    'q2020-2-3':[["eva_en","Échelle de douleur"]],
    'q2019-1-5':[["pression","Hypotension orthostatique"]],
    'p2019-1-4':[["acb","Charge anticholinergique"]],
    'q2018-3-5':[["acb","Charge anticholinergique"]],
    'q2024-1-8':[["acb","Charge anticholinergique"]],
    'p2025-2-5':[["ddimeres","D-dimères et âge"]],
    'p2014-1-2':[["natremie","Natrémie corrigée"],["tonicite","Osmolarité efficace"]],
    'q2025-1-5':[["natremie","Natrémie corrigée"],["tonicite","Osmolarité efficace"]],
    'p2024-1-4':[["natremie","Natrémie corrigée"],["tonicite","Osmolarité efficace"]],
    'p2018-1-6':[["albumine","Albumine et CRP"],["denutrition","Dénutrition · HAS 2021"]],
    'p2013-1-6':[["albumine","Albumine et CRP"],["denutrition","Dénutrition · HAS 2021"]],
    'p2015-1-4':[["albumine","Albumine et CRP"],["denutrition","Dénutrition · HAS 2021"]],
    'p2009-1-5':[["calcemie","Calcémie corrigée"]],
    'surprises-25':[["four_at","4AT"]],
    'surprises-11':[["g8","G8"]],
    'social-3':[["aggir","AGGIR"]],
    'social-1':[["aggir","AGGIR"]],
    'q2025-1-7':[["eau","Déficit en eau"]],
    'q2025-1-2':[["fried","Fried · 5 critères"]],
    'q2024-1-5':[["algoplus","ALGOPLUS"],["doloplus","DOLOPLUS-2"]],
    'q2024-1-23':[["pression","Pression au lever"]],
    'q2024-1-20':[["sarcopenie","Sarcopénie · EWGSOP2"]],
    'q2024-1-19':[["albumine","Albumine et CRP"],["sarcopenie","Sarcopénie · EWGSOP2"],["denutrition","Dénutrition · HAS 2021"]],
    'q2024-1-18':[["cam","CAM"]],
    'q2023-1-5':[["aggir","AGGIR"]],
    'q2023-1-4':[["iadl4","IADL à quatre items"]],
    'q2023-1-27':[["albumine","Albumine et CRP"],["denutrition","Dénutrition · HAS 2021"]],
    'q2023-1-22':[["pression","Pression au lever"]],
    'q2023-1-2':[["fried","Fried · 5 critères"]],
    'q2023-1-19':[["unipodal","Appui unipodal"],["tug","Timed Up and Go"]],
    'q2021-1-9':[["unipodal","Appui unipodal"],["tug","Timed Up and Go"],["marche4","Marche sur 4 m"],["levers5","Cinq levers de chaise"]],
    'q2021-1-7':[["hasbled","HAS-BLED"],["cha2ds2vasc","CHA₂DS₂-VASc et CHA₂DS₂-VA"]],
    'q2021-1-22':[["fried","Fried · 5 critères"]],
    'q2021-1-19':[["algoplus","ALGOPLUS"],["doloplus","DOLOPLUS-2"],["ecpa","ECPA"]],
    'q2021-1-13':[["npi","NPI"]],
    'q2021-1-12':[["denutrition","Dénutrition · HAS 2021"]],
    'q2021-1-1':[["pression","Pression au lever"]],
    'q2019-2-8':[["albumine","Albumine et CRP"],["denutrition","Dénutrition · HAS 2021"]],
    'q2019-2-7':[["imc","IMC"],["poids","Perte de poids"]],
    'q2019-2-5':[["norton","Norton"],["braden","Braden"]],
    'q2019-1-8':[["unipodal","Appui unipodal"],["tug","Timed Up and Go"]],
    'q2018-4-4':[["cockcroft","Cockcroft-Gault"]],
    'q2018-4-3':[["cha2ds2vasc","CHA₂DS₂-VASc et CHA₂DS₂-VA"]],
    'q2018-4-2':[["cha2ds2vasc","CHA₂DS₂-VASc et CHA₂DS₂-VA"]],
    'q2018-4-1':[["cha2ds2vasc","CHA₂DS₂-VASc et CHA₂DS₂-VA"]],
    'q2013-1-3':[["denutrition","Dénutrition · HAS 2021"]],
    'q2011-1-5':[["iadl4","IADL à quatre items"],["mms","MMSE"],["mots5","Cinq mots"],["horloge","Horloge"]],
    'pharmaco-10':[["cockcroft","Cockcroft-Gault"]],
    'p2025-4-5':[["adl","ADL · Katz"],["iadl","IADL · Lawton"],["mms","MMSE"]],
    'p2025-4-1':[["albumine","Albumine et CRP"],["poids","Perte de poids"],["denutrition","Dénutrition · HAS 2021"]],
    'p2025-3-4':[["cockcroft","Cockcroft-Gault"]],
    'p2025-2-7':[["spesi","sPESI · Pronostic"]],
    'p2025-2-3':[["wells_ep","Wells · EP"],["geneva_ep","Genève révisé"]],
    'p2024-2-5':[["algoplus","ALGOPLUS"]],
    'p2024-2-2':[["poids","Perte de poids"],["denutrition","Dénutrition · HAS 2021"]],
    'p2023-3-6':[["eau","Déficit en eau"]],
    'p2023-1-2':[["pression","Pression au lever"]],
    'p2018-3-3':[["cockcroft","Cockcroft-Gault"]],
    'p2018-1-4':[["poids","Perte de poids"],["denutrition","Dénutrition · HAS 2021"]],
    'p2018-1-3':[["imc","IMC"]],
    'p2017-2-8':[["albumine","Albumine et CRP"],["denutrition","Dénutrition · HAS 2021"]],
    'p2017-1-5':[["cha2ds2vasc","CHA₂DS₂-VASc et CHA₂DS₂-VA"]],
    'p2017-1-2':[["pression","Pression au lever"]],
    'p2015-1-5':[["adl","ADL · Katz"],["iadl","IADL · Lawton"],["mms","MMSE"],["gds15","GDS-15"]],
    'p2015-1-3':[["denutrition","Dénutrition · HAS 2021"]],
    'p2015-1-1':[["denutrition","Dénutrition · HAS 2021"]],
    'p2013-1-9':[["aggir","AGGIR"]],
    'p2013-1-7':[["mms","MMSE"],["mots5","Cinq mots"],["horloge","Horloge"]],
    'p2013-1-5':[["denutrition","Dénutrition · HAS 2021"]],
    'p2012-1-5':[["aggir","AGGIR"]],
    'p2010-1-8':[["aggir","AGGIR"]],
    'p2010-1-7':[["adl","ADL · Katz"],["iadl","IADL · Lawton"]],
    'p2009-1-4':[["fried","Fried · 5 critères"]],
    'p2009-1-3':[["mots5","Cinq mots"],["horloge","Horloge"]],
    'p2009-1-2':[["cockcroft","Cockcroft-Gault"]],
    'b3P-3-5':[["dn4","DN4"]],
    'b3P-3-2':[["adl","ADL · Katz"],["iadl","IADL · Lawton"]],
    'b3P-3-1':[["g8","G8"]],
    'b3P-1-1':[["cst","Saturation de la transferrine"]],
    'b3F-1-24':[["gds15","GDS-15"]],
    'b3F-1-23':[["dn4","DN4"]],
    'b3F-1-2':[["tug","Timed Up and Go"]],
    'b3F-1-18':[["braden","Braden"]],
    'b3F-1-16':[["imc","IMC"],["denutrition","Dénutrition · HAS 2021"]],
    'b3F-1-11':[["horloge","Horloge"]],
    'b2P-2-4':[["imc","IMC"],["poids","Perte de poids"],["denutrition","Dénutrition · HAS 2021"]],
    'b2P-1-8':[["cockcroft","Cockcroft-Gault"]],
    'b2P-1-7':[["cha2ds2vasc","CHA₂DS₂-VASc et CHA₂DS₂-VA"]],
    'b2F-1-8':[["npi","NPI"]],
    'b2F-1-28':[["fried","Fried · 5 critères"]],
    'b2F-1-24':[["unipodal","Appui unipodal"]],
    'b2F-1-18':[["cockcroft","Cockcroft-Gault"]],
    'b2F-1-17':[["cha2ds2vasc","CHA₂DS₂-VASc et CHA₂DS₂-VA"]],
    'b1P-3-1':[["adl","ADL · Katz"],["iadl","IADL · Lawton"]],
    'b1P-2-4':[["sarcopenie","Sarcopénie · EWGSOP2"]],
    'b1P-2-1':[["imc","IMC"],["poids","Perte de poids"],["denutrition","Dénutrition · HAS 2021"]],
    'b1P-1-6':[["cam","CAM"]],
    'b1F-1-24':[["cam","CAM"]],
    'b1F-1-2':[["fried","Fried · 5 critères"]],
    'b1F-1-18':[["denutrition","Dénutrition · HAS 2021"]],
    'b1F-1-17':[["denutrition","Dénutrition · HAS 2021"]],
    'b1F-1-16':[["denutrition","Dénutrition · HAS 2021"]],
    'b1F-1-15':[["sarcopenie","Sarcopénie · EWGSOP2"]],
    'q2025-1-10':[['unipodal','Appui unipodal'],['tug','Timed Up and Go']],
    'q2025-1-11':[['algoplus','ALGOPLUS'],['doloplus','DOLOPLUS-2'],['ecpa','ECPA']],
    'q2025-1-12':[['dn4','DN4']],
    'q2025-1-15':[['sarcopenie','Sarcopénie · EWGSOP2']],
    'q2025-1-19':[['pression','Pression au lever']],
    'q2025-1-21':[['braden','Braden']],
    'q2025-1-22':[['aggir','AGGIR']],
    'b1F-1-6':[['adl','ADL · Katz']]
  };
  // Les intertitres suivent les sous-questions. Les points et les notes restent
  // ceux de la correction et ne constituent pas une grille de notation.
  const captions={
    'q2025-1-2':'Poids|Énergie|Activité|Marche|Préhension',
    'q2023-1-2':'Poids|Énergie|Marche|Préhension',
    'q2021-1-22':'Poids|Énergie|Marche',
    'q2024-1-7':'Bouche|Transit|Vessie|Vision|Vigilance',
    'q2024-1-6':'Prescription de départ|Équivalence|Retrait|Relais|Surveillance',
    'q2025-1-5':'Tolérance|Tonicité|Examen clinique|Biologie|Mécanisme',
    'q2025-1-7':'Eau corporelle|Natrémie',
    'q2025-1-19':'Mesure|Seuils',
    'q2024-1-18':'Chronologie|Attention|Pensée|Vigilance',
    'q2024-1-19':'Trajectoire|Corpulence|Muscle',
    'q2023-1-27':'Perte de poids|IMC|Albumine',
    'p2024-1-4':'Interprétation|Effet du glucose',
    'p2024-2-2':'Phénotype|Cause|Gravité',
    'p2024-2-5':'Sécurité|Douleur|Pression|Suivi',
    'p2025-2-3':'Wells|Genève',
    'p2025-2-5':'Seuil ajusté|Décision',
    'p2025-2-7':'Âge|Fréquence cardiaque|Oxygénation',
    'p2025-2-8':'Phase initiale|Relais',
    'p2025-4-1':'Phénotype|Cause|Conclusion',
    'p2017-2-8':'Diagnostic|Contexte inflammatoire',
    'p2014-1-2':'Diagnostic|Terrain|Mécanisme',
    'p2013-1-6':'Marqueur nutritionnel|Inflammation',
    'p2015-1-4':'Nutrition|Bilan hydrique|Diabète|Fonction rénale',
    'q2019-2-8':'Référentiel de 2019|Gravité'
  };
  const reminders={
    'q2024-1-7':'Cinq effets sont demandés. Réserve le mécanisme pharmacologique pour la question suivante.',
    'q2024-1-8':'Le blocage muscarinique réduit les sécrétions, ralentit le transit et gêne la vidange vésicale. Chez la personne âgée, il peut aussi favoriser une confusion.',
    'q2023-1-2':'Le phénotype complet comporte cinq critères. Ici, la question en demande quatre.',
    'q2021-1-22':'Trois critères à citer dans cette question. Le seuil de fragilité se calcule sur les cinq critères évalués.',
    'q2024-1-19':'L’albuminémie n’est pas un critère phénotypique de la HAS 2021. Elle sert à apprécier la sévérité après le diagnostic.',
    'q2023-1-27':'Un seul de ces critères de gravité suffit une fois la dénutrition diagnostiquée.',
    'p2009-1-5':'Si l’albuminémie est basse, la calcémie totale peut être basse malgré un calcium ionisé normal. Le calcium ionisé mesuré reste la référence en cas de doute.',
    'p2025-2-5':'Vérifier l’unité FEU, le seuil du laboratoire et la probabilité clinique avant d’utiliser la règle d’âge.',
    'p2014-1-2':'Pour la tonicité, employer la natrémie mesurée. Utiliser la natrémie corrigée compterait deux fois l’effet du glucose.'
  };
  function answerPlan(t,lead){
    const row=window.EvcReperes?.item(t.id);
    if(!row)return lead?'<p><strong>'+rich(t.a[0])+'</strong></p>'+answerHTML(t.a.slice(1)):answerHTML(t.a);
    const lines=t.a.slice(lead?1:0),labels=captions[t.id]?.split('|');
    const words=normalize(t.q);
    const kind=labels?'repere':lines.length===1?'direct':
      /dans l.ordre|etapes|chronologi|successi|deroulement|procedure|conduite a tenir|premieres mesures/.test(words)?'ordre':
      /calcul|formule|seuil|chiffr|resultat|analysez le bilan|interpretez/.test(words)?'calcul':
      /enumer|citez|nommez|liste|donnez|identifiez|relevez|decrivez les [0-9]/.test(words)?'liste':'analyse';
    const action=({repere:'Repères',direct:'Réponse',ordre:'Étapes',calcul:'Interprétation',liste:'À citer',analyse:'Raisonnement'})[kind];
    const intro=lead?`<p class="wrLead">${rich(t.a[0])}</p>`:'';
    const numbers=!labels&&['ordre','liste'].includes(kind)&&!lines.some(value=>/^(?:\d+[.)]|[a-z][.)]|Stade \d)/i.test(value));
    function formatted(value){
      // Emphase après échappement, sans remplacer de caractères numériques.
      if(lines.length===1&&/^1\. .+ 2\. /.test(value))return rich(value).replace(/ (?=\d+\. )/g,'<br>');
      const pieces=value.match(/^((?:[^.\n]{2,36}[.] |[a-z]\) |Stade [1-4], |\d\. [^—]+ — ))(.{26,})$/i);
      if(pieces&&!/\*\*|\d\.$/.test(pieces[1].trim()))return '<strong>'+rich(pieces[1])+'</strong>'+rich(pieces[2]);
      return rich(value);
    }
    const items=lines.map((value,i)=>{
      const label=labels?.[i];
      return `<li>${numbers?'<span class="wrNo" aria-hidden="true">'+(i+1)+'</span>':''}<div>${label?'<b class="wrCaption">'+esc(label)+'</b>':''}<span class="wrText">${formatted(value)}</span></div></li>`;
    }).join('');
    return `<div class="wrPlan" data-layout="${kind}" data-field="${row.ch}">
      <div class="wrSubject"><span>${esc(row.title)}</span><small>${action}</small></div>
      ${intro}<ul class="wrLines${numbers?' wrCounted':''}">${items}</ul></div>`;
  }
  function solution(t){
    const lesson=lessons[t.id];
    // Distinguer le nom de l’outil des critères à énumérer.
    const lead=['q2024-1-18','q2021-1-13','p2025-2-7','q2013-1-3'].includes(t.id);
    return `<details class="wrAnswer">
      <summary><span class="wrClosed">Voir le corrigé</span><span class="wrOpen">Corrigé pédagogique</span></summary>
      <div class="wrBody">
        ${answerPlan(t,lead)}
        ${t.tip?'<p class="wrNote"><b>Astuce EVC</b> '+rich(t.tip)+'</p>':''}
        ${t.synthese?'<p class="wrConclusion">'+rich(t.synthese)+'</p>':''}
        ${t.note?'<p class="wrNote"><b>À retenir</b> '+rich(t.note)+'</p>':''}
        ${reminders[t.id]?'<p class="wrNote wrTrap"><b>Piège EVC</b> '+rich(reminders[t.id])+'</p>':''}
        <div class="wrEvidence">${source(t)}
        ${['q2013-1-3','p2013-1-5','p2013-1-6','p2015-1-1','p2017-2-8','p2018-1-3','p2018-1-6','p2020-1-1'].includes(t.id)?source({ref:'https://www.has-sante.fr/jcms/c_546549/fr/strategie-de-prise-en-charge-en-cas-de-denutrition-proteino-energetique-chez-la-personne-agee',label:'HAS · Dénutrition, 2007'}):''}
        ${['q2019-2-8','p2020-1-1'].includes(t.id)?source({ref:'https://www.has-sante.fr/upload/docs/application/pdf/2021-11/reco368_recommandations_denutrition_pa_cd_20211110_v1.pdf',label:'HAS · Diagnostic de dénutrition, 2021'}):''}
        ${t.id==='p2014-1-5'?source({ref:'https://www.has-sante.fr/jcms/p_3587144/fr/prise-en-charge-du-sepsis-du-nouveau-ne-de-l-enfant-et-de-l-adulte-recommandations-pour-un-parcours-de-soins-integre',label:'HAS · Sepsis'}):''}
        ${t.id==='p2024-2-5'?source({ref:'https://www.has-sante.fr/jcms/p_3587832/fr/iqss-2025-liste-des-echelles-acceptees-pour-mesurer-la-douleur-2025#page=5',label:'HAS · Échelles de douleur'}):''}
        ${['p2025-3-4','p2025-3-5'].includes(t.id)?source({ref:'https://www.ema.europa.eu/fr/documents/product-information/tamiflu-epar-product-information_fr.pdf',label:'EMA · Oseltamivir'}):''}
        ${t.id==='q2025-1-4'?source({ref:'https://www.has-sante.fr/jcms/p_4606429/fr/vaccination-contre-les-infections-invasives-a-pneumocoques-place-du-vaccin-capvaxive-recommandation',label:'HAS · Pneumocoque, actualisation 2026'}):''}
        ${t.id==='p2009-1-5'?source({ref:'https://manuel.cuen.fr/hypercalcemie-hypocalcemie/',label:'CUEN · Calcium'}):''}
        </div><div class="wrLinks">
        ${(scales[t.id]||[]).map(([id,name])=>`<a class="wrRef wrLesson" href="?mode=scores&amp;score=${id}" target="_blank" rel="noopener">${esc(name)}</a>`).join('')}
        ${lesson?`<a class="wrRef wrLesson" href="?fiche=${lesson[0]}" target="_blank" rel="noopener">Revoir la fiche · ${esc(lesson[1])}</a>`:''}
        ${window.EvcReperes?.connections(t,lesson)||''}</div>
        <div class="wrMark" role="group" aria-label="Autoévaluation">
          <button data-mark="retry" aria-pressed="${marks[t.id]==='retry'}">À revoir</button>
          <button data-mark="ok" aria-pressed="${marks[t.id]==='ok'}">Acquis</button>
        </div>
      </div>
    </details>`;
  }
  function figure(t){
    if(t.document)return '<div class="wrNew"><strong>Document décrit</strong><br>'+rich(t.document)+'</div>';
    if(!t.img)return '';
    const path=globalThis.EvcPublic?'diffusion/evc-pub-ecg.png':'assets/annales/'+encodeURIComponent(t.img);
    return `<a class="wrFig" href="${path}" target="_blank" rel="noopener"><img src="${path}" alt="${t.img==='ecg-blanc-2.png'?'ECG simulé, dérivation DII, 25 mm/s, 10 mm/mV':'Document de la question'}">Agrandir le document</a>`;
  }
  function rowLabel(s,{code,d,k}){
    const prefix=code==='F'?'Fondamentales · ':code==='P'||s.cases.length>1?'Dossier '+(d+1)+' · ':'';
    return prefix+'Q'+(k+1);
  }
  function caseHistory(c,k,session=current){
    if(!session.adapted||!k||!c.intro)return '';
    const previous=c.items.slice(0,k).map((t,j)=>t.before||t.document?
      '<p><strong>Avant la question '+(j+1)+'</strong><br>'+[t.before,t.document].filter(Boolean).map(rich).join('<br>')+'</p>':'').join('');
    return '<div class="wrSynopsis">'+rich(c.focus)+'</div><details class="wrHistory"><summary>Relire l’énoncé'+
      (previous?' et les données précédentes':'')+'</summary><div class="wrCase">'+rich(c.intro)+previous+'</div></details>';
  }
  function article(row,i){
    const {item:t,c,k,code}=row;
    const label=rowLabel(current,row);
    const context=!k&&c.intro?'<div class="wrCase">'+rich(c.intro)+'</div>':caseHistory(c,k);
    const section=code&&current.rows[i-1]?.code!==code?
      '<h2 class="wrPart">'+names[code]+' · 2 h</h2>':'';
    // Les annales s’ouvrent directement sur leur corrigé replié. Les copies
    // historiques restent sur cet appareil, les entraînements gardent la saisie.
    const draft=current.href?read(draftKey(t.id)):'';
    const input=!current.href?'':
      `<details class="wrDraft" ${draft?'open':''}><summary>Ma réponse</summary><textarea maxlength="5000" aria-label="Ma réponse · ${label}" placeholder="Écris les mots-clés de ta réponse…" rows="4">${esc(draft)}</textarea></details>`;
    return `${section}<article id="written-${t.id}" class="wrArticle" data-rank="${i+1}" tabindex="-1">
      <div class="wrLabel">${current.adapted?label.replace(/Q(\d+)/,'Question $1'):label}
        ${current.adapted&&c.intro&&(!k||rank===i+1)?`<a class="wrStepLink" href="?mode=feed&amp;serie=${esc(current.id)}&amp;question=${i+1}" aria-label="Suivre ce cas pas à pas depuis la question ${k+1}">Cas pas à pas →</a>`:''}</div>
      ${context}${t.before?'<div class="wrNew">'+rich(t.before)+'</div>':''}
      <h2>${rich(t.q)}</h2>${figure(t)}
      ${input}
      ${solution(t)}
    </article>`;
  }
  // Le Feed utilise le même énoncé et les mêmes choix de révision que le lecteur.
  function toggleMark(id,value){
    if(value!=='ok'&&value!=='retry')return;
    if(marks[id]===value)delete marks[id];else marks[id]=value;
    write(key,JSON.stringify(marks));
    window.Agenda?.marked(id,marks[id]);
    return marks[id];
  }
  // Le dossier est partagé par toutes les cartes du cas. Les événements
  // ultérieurs et les corrigés ne font jamais partie des données du dossier.
  function caseParts({c,k}){
    if(!c.intro)return [];
    const parts=[{key:-1,html:rich(c.intro)}];
    for(let j=0;j<=k;j++){
      const t=c.items[j];
      if(t.before||t.document||t.img){
        const body=t.before?'<div>'+rich(t.before)+'</div>':'';
        parts.push({key:j,html:body+figure(t)});
      }
    }
    return parts;
  }


  function reviewPrompt(session,i,questionOnly=false){
    const row=session.rows[i],{c,k,item:t}=row;
    if(questionOnly&&c.intro)return '<h2>'+rich(t.q)+'</h2>';
    const context=k?caseHistory(c,k,session):c.intro?'<div class="wrCase">'+rich(c.intro)+'</div>':'';
    return `${context}${t.before?'<div class="wrNew">'+rich(t.before)+'</div>':''}
      <h2>${rich(t.q)}</h2>${figure(t)}`;
  }
  const feed={
    subjects:()=>[...sessions.values()],
    prompt:reviewPrompt,caseParts,
    correction:t=>solution(t),
    mark:toggleMark,
    label:rowLabel
  };

  function status(id){return marks[id]==='ok'?'Acquis':marks[id]==='retry'?'À revoir':''}
  function select(kind,label,options,chosen){
    return `<select data-select="${kind}" aria-label="${label}">${options.map(([id,text,disabled])=>`<option value="${esc(id)}" ${id===chosen?'selected':''} ${disabled?'disabled':''}>${esc(text)}</option>`).join('')}</select>`;
  }
  function settings(s){
    if(s.href)return select('session','Entraînement',documents.map(p=>[p.id,p.title+' · '+p.rows.length+' questions']),s.id);
    const years=ANNALES_TEXTE.collections.EVCF.sessions.map(y=>{
      const missing=s.code==='P'&&!sessions.has('evcp-'+y.year);
      return [y.year,missing?y.year+' · Pratique indisponible':y.year,missing];
    });
    const choices=['F','P'].map(code=>{
      const id='evc'+code.toLowerCase()+'-'+s.year;
      return [id,names[code]+(sessions.has(id)?'':' indisponible'),!sessions.has(id)];
    });
    return select('year','Année',years,s.year)+select('session','Épreuve',choices,s.id);
  }
  function info(s){
    if(globalThis.EvcPublic||s.adapted)return '';
    if(s.href)return `<footer class="wrInfo"><a href="${s.href}" target="_blank" rel="noopener">PDF d’origine${s.id.startsWith('blanc')?'':' des trois séries'}</a></footer>`;
    const label=s.archive.includes('.pdf')?'Sujet CNG':'Archive CNG'+(s.archive.endsWith('.zip')?' (ZIP)':'');
    return `<footer class="wrInfo"><a target="_blank" rel="noopener noreferrer" href="${esc(s.archive)}">${label}</a>
      <span>Énoncé transcrit · corrigé non officiel</span></footer>`;
  }
  function render(){
    const el=host(),s=current,rows=s.rows,total=rows.length;
    const prompt=[s.warning,s.instruction].filter(Boolean).map(x=>'<p class="wrHint">'+esc(x)+'</p>').join('');
    el.innerHTML=`<h1>${s.href?'Entraînements 2026':s.adapted?(s.code==='F'?'Annales fondamentales · ':'Annales pratiques · ')+s.year:'Annales officielles CNG'}</h1>
      <p class="wrHint">${s.href?'Sujets originaux · Corrigés pédagogiques. Le contenu du concours reste inconnu.':s.adapted?total+' questions · Énoncés reformulés d’après le CNG. Corrigés pédagogiques non officiels.':'Énoncés transcrits · Corrigés pédagogiques non officiels.'}</p>
      <div class="wrSettings">${settings(s)}<button type="button" class="wrAccess" data-do="summary" aria-label="Bilan et accès par numéro" aria-expanded="false">Bilan</button></div>
      <div class="wrReport" hidden></div>
      <progress aria-label="Position dans le sujet" value="${rank}" max="${total}"></progress>
      ${prompt}
      <div class="wrSheet">${rows.map(article).join('')}</div>
      <div class="wrNav"><button data-do="top">Haut du sujet ↑</button><button data-do="summary">Mon bilan</button></div>
      ${info(s)}`;
    el.onclick=handleAction;el.onchange=handleSelect;el.oninput=saveDraft;
  }
  // La numérotation suit le défilement sans déplacer le focus ni écraser le brouillon.
  let pending=false;
  window.addEventListener?.('scroll',()=>{
    if(!current||pending||!host().closest('.active'))return;
    pending=true;
    requestAnimationFrame(()=>{
      pending=false;
      const el=host();
      if(!el.closest('.active'))return;
      const offset=(parseFloat(getComputedStyle(el).scrollMarginTop)||0)+44;
      const cards=el.querySelectorAll('.wrArticle');
      let i=window.scrollY+innerHeight>=document.documentElement.scrollHeight-1?cards.length-1:0;
      while(i+1<cards.length&&cards[i+1].getBoundingClientRect().top<=offset)i++;
      el.querySelector('progress').value=i+1;
    });
  },{passive:true});
  function go(n){
    if(n<1||n>current.rows.length)return;
    remember(n);
    const el=host(),card=el.querySelector('[data-rank="'+n+'"]');
    card.focus({preventScroll:true});
    card.scrollIntoView({block:'start',behavior:'instant'});
  }
  function remember(n){
    host().querySelector('progress').value=n;
    if(rank===n)return;
    rank=n;
    globalThis.EvcPublic?.paper?.(current.id,rank);
    write('evc.ecrits.position.'+current.id,String(n));
  }
  function saveDraft({target}){
    const card=target.closest('[data-rank]');
    if(!card)return;
    remember(Number(card.dataset.rank));
    const id=current.rows[rank-1].item.id;
    if(target.matches('textarea'))write(draftKey(id),target.value);
  }
  function handleSelect({target}){
    const kind=target.dataset.select;
    if(!kind)return;
    if(kind==='year'){
      const id='evc'+current.code.toLowerCase()+'-'+target.value;
      return mount({session:sessions.has(id)?id:'evcf-'+target.value});
    }
    if(kind==='session')mount({session:target.value});
  }
  function showReport(open){
    host().querySelector('.wrReport').hidden=!open;
    host().querySelector('.wrAccess').setAttribute('aria-expanded',String(open));
  }
  function report(){
    const box=host().querySelector('.wrReport'),rows=current.rows;
    const counts=mode=>rows.filter(({item})=>marks[item.id]===mode).length;
    const ok=counts('ok'),retry=counts('retry');
    const active=Number(host().querySelector('progress').value);
    let list='';
    rows.forEach((row,i)=>{
      if(!row.k){
        if(i)list+='</div>';
        const part=row.code==='F'?'Fondamentales':row.code==='P'||current.cases.length>1?'Dossier '+(row.d+1):'';
        list+=(part?'<h4>'+part+'</h4>':'')+'<div class="wrNumbers">';
      }
      const m=status(row.item.id);
      const label=rowLabel(current,row).replace(/Q(\d+)/,'Question $1')+' · '+(m||'À évaluer');
      list+=`<button data-go="${i+1}" aria-label="${esc(label)}" title="${esc(label)}" data-eval="${m}" ${active===i+1?'aria-current="step"':''}>${row.k+1}</button>`;
    });
    box.innerHTML=`<h3>Accès par numéro</h3><p>${ok} acquis · ${retry} à revoir · ${rows.length-ok-retry} sans évaluation</p>${list}</div>`;
    showReport(true);
  }
  function handleAction(event){
    const article=event.target.closest('[data-rank]');
    if(article)remember(Number(article.dataset.rank));
    if(current.adapted&&event.target.closest('.wrAnswer summary')){
      const answer=article.querySelector('.wrAnswer');
      requestAnimationFrame(()=>{
        if(answer.isConnected&&answer.open&&answer.getBoundingClientRect().top>innerHeight*.48)
          article.querySelector('h2').scrollIntoView({block:'start',behavior:'instant'});
      });
    }
    const b=event.target.closest('button');
    if(!b)return;
    const what=b.dataset.do;
    if(b.dataset.mark){
      const card=b.closest('[data-rank]'),n=Number(card.dataset.rank),id=current.rows[n-1].item.id;
      toggleMark(id,b.dataset.mark);
      card.querySelectorAll('[data-mark]').forEach(x=>x.setAttribute('aria-pressed',String(marks[id]===x.dataset.mark)));
      if(!host().querySelector('.wrReport').hidden)report();
    }else if(b.dataset.go){
      showReport(false);
      go(Number(b.dataset.go));
    }else if(what==='summary'){
      const box=host().querySelector('.wrReport');
      if(!box.hidden&&b.classList.contains('wrAccess'))return showReport(false);
      report();
      if(!b.classList.contains('wrAccess')){
        host().querySelector('.wrAccess').focus({preventScroll:true});
        host().querySelector('.wrSettings').scrollIntoView({block:'start',behavior:'instant'});
      }
    }
    else if(what==='top'){remember(1);window.scrollTo({top:0,behavior:'instant'})}
  }
  function journal(){
    const el=document.getElementById('evcReviewQueue');
    if(!el)return;
    const queue=catalogue().concat(catalogue(training)).filter(row=>marks[row.id]==='retry');
    el.innerHTML=queue.length?`<h2>Écrits à revoir · ${queue.length}</h2>`+queue.map(row=>
      `<button data-session="${row.session}" data-n="${row.index}">${esc(row.title)}</button>`).join(''):'';
    el.onclick=e=>{
      const b=e.target.closest('button[data-session]');
      if(b)open(b.dataset.session,Number(b.dataset.n));
    };
  }
  return {mount,open,resolve,answerHTML,scales,feed,catalogue,trainingCatalogue:()=>catalogue(training),journal,papers,paperFor,documents};
})();
