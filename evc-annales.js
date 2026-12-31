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
  function registerPaper(id,title,parts,file,creator,number){
    const rows=[],cases=[];
    for(const part of parts){
      cases.push(...part.cases);
      part.cases.forEach((c,d)=>c.items.forEach((item,k)=>rows.push({item,c,d,k,code:part.code})));
    }
    const detail=parts.length===1?'35 questions thématiques':
      parts[0].cases[0].items.length+' fondamentales · '+parts[1].cases.length+' dossiers pratiques';
    const instruction=parts.length===1?'':'Respecte le nombre de réponses demandé. Pour chaque dossier, utilise uniquement les données déjà présentées.';
    const href=creator==='ChatGPT'?file:'assets/annales/'+file+'.pdf';
    const paper={id,title,detail,rows,cases,instruction,href,creator,number};
    // Conserver les identifiants historiques, les réponses et le barème de chaque auteur.
    if(creator){
      paper.split=!!globalThis.EvcBlancs;
      paper.dossiers=parts.find(p=>p.code==='P').cases.length;
      for(const row of rows){
        const t=row.item,forecast=t.forecast||globalThis.EvcBlancs?.gemini?.[t.id];
        if(forecast)row.item={...t,creator,forecast,track:row.code};
      }
    }
    if(paper.split)paper.priority=mockPriority(rows);
    training.set(id,paper);
    documents.push(paper);
  }
  for(const n of [1,2,3]){
    const id='blanc-'+n;
    registerPaper(id,'Gemini · Blanc 0'+n,EVC_SERIES.blancs.filter(s=>s.num===n),id,'Gemini',n);
  }
  for(const s of globalThis.EvcBlancs?.blancs||[])registerPaper(s.id,s.title,s.parts,s.pdf,'ChatGPT',s.num);
  for(const s of EVC_SERIES.revision)registerPaper(s.id,s.label,[s],'revisions');
  // Un parcours de la banque existante. Ne pas recopier les notes ou les
  // brouillons, ni créer de deuxième entrée dans le journal ou la recherche.
  function addPriority(plan){
    const originals=new Map();
    for(const s of documents.filter(s=>s.split)){
      for(const row of s.rows)originals.set(row.item.id,{s,row});
    }
    const group=(id,track,context)=>{
      const {s,row}=originals.get(id);
      const source=s.creator+' '+String(s.number).padStart(2,'0');
      const reference=source+' · '+rowLabel(s,row);
      // L'observation regroupe déjà les éléments disponibles à ce stade.
      // Les questions et corrections restent celles de la source.
      const item={...row.item,before:'',source,reference};
      return {intro:context?.intro??row.c.intro,scene:context?.scene,item,code:track};
    };
    const f=plan.F.map(id=>group(id,'F'));
    const p=plan.P.map(spec=>group(spec.id,'P',spec));
    const fundamentals={intro:'',items:f.map(v=>v.item)};
    const cases=p.map(v=>({intro:v.intro,scene:v.scene,items:[v.item]}));
    const rows=f.map((v,k)=>({item:v.item,c:fundamentals,k,d:0,code:v.code}))
      .concat(p.map((v,d)=>({item:v.item,c:cases[d],k:0,d,code:v.code})));
    const paper={id:'priorite',title:'Blanc prioritaire',creator:'Sélection',number:6,
      detail:'Sélection des huit blancs',split:true,selection:true,href:'?sujet=priorite',
      dossiers:p.length,cases:[fundamentals,...cases],rows,priority:mockPriority(rows)};
    training.set(paper.id,paper);
    documents.push(paper);
  }
  if(globalThis.EvcBlancs&&globalThis.EvcPriorite)addPriority(globalThis.EvcPriorite);

  // Les révisions thématiques restent après les blancs. L'ordre des questions ne change pas.
  if(globalThis.EvcBlancs)documents.sort((a,b)=>(b.priority?.all??-1)-(a.priority?.all??-1));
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
  // Un seul catalogue et un seul lecteur animé, même depuis l'accueil.
  const pathToFeed=(s,index,from)=>'index.html?mode=feed&serie='+s.id+'&question='+absolute(s,index)+'&depuis='+from;
  const play='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.7"/><path d="M10 7.5 17 12l-7 4.5Z" fill="currentColor"/></svg>';
  function animatedHome(){
    const el=document.getElementById('evcAnimatedHome');
    if(!el)return;
    const all=[...sessions.values()],last=read('evc.reprise.sujet')||read('evc.feed.subject');
    const card=code=>{
      const s=[last,read('evc.feed.recent.'+code),read('evc.ecrits.annale')].map(id=>sessions.get(id))
        .find(v=>v?.code===code)||all.filter(v=>v.code===code).sort((a,b)=>b.year-a.year)[0];
      if(!s)return '';
      const pos=position(s);
      const n=Number.isInteger(pos)&&pos>0&&pos<=s.rows.length?pos:1;
      const title=code==='F'?'Fondamentales':'Pratiques';
      return '<a data-animate="'+code+'" href="'+pathToFeed(s,n,'accueil')+'">'+
        '<b>'+title+'</b><span>'+s.year+' · '+(n>1?'Q'+n+' / '+s.rows.length:s.rows.length+' questions')+'</span>'+play+
        '<i aria-hidden="true" style="--pct:'+100*(n-1)/s.rows.length+'%"></i></a>';
    };
    el.innerHTML='<section class="evMotion" aria-label="Annales animées"><div><strong>Annales animées</strong>'+
     '<span>'+all.reduce((total,s)=>total+s.rows.length,0)+' questions · Corrigés au clic</span></div>'+
     card('F')+card('P')+'</section>';
  }
  window.addEventListener?.('pageshow',animatedHome);
  function resolve(id){
    // Identifiants historiques des deux extraits reclassés à partir des originaux.
    if(id==='evcf-non-date-24')id='evcf-2020';
    if(id==='evcp-2021-32')id='evcp-2020';
    return training.get(id)||sessions.get(String(id).replace(/^(evc[fp]-\d{4})-\d+$/,'$1'));
  }
  function catalogue(bank=sessions){
    return Array.from(bank.values()).filter(s=>!s.selection).flatMap(s=>s.rows.map(({item:t,c},i)=>({
      id:t.id,session:s.id,index:i+1,title:s.title+(s.priority?' · Moy. '+s.priority.score:'')+' · '+rowLabel(s,s.rows[i])+' · '+t.q.slice(0,95),
      text:[t.q,t.before,t.document,c.intro,...(t.options||[]),...t.a,t.synthese,t.note].filter(Boolean).join(' ').replace(/\*\*/g,''),
      tags:[s.href?'sujets probables entraînement':'annales',s.title,s.year===2025?'voie externe':'',s.id].join(' ')
    })));
  }
  function open(id,index,pattern){
    const paper=paperFor(id);
    if(paper){
      // L’ancien contrôleur ne transmet que l’identifiant du sujet.
      const target=index||(training.get(paper)?.split?undefined:1);
      pendingPaper={id,index:target};
      try{return sw('sujets',{paper:id,index:target})}finally{pendingPaper=undefined}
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
  // Réunir les signets sans écraser une ancienne position de lecture.
  function position(s){
    const fromFeed=read('evc.feed.position.'+s.id),fromPaper=read('evc.ecrits.position.'+s.id);
    for(const v of [read('evc.reprise.position.'+s.id),fromFeed,fromPaper]){
      const n=Number(v);
      if(Number.isInteger(n)&&n>=1&&n<=s.rows.length)return n;
    }
    return 1;
  }
  // Liens, PDF et files de révision conservent le rang du sujet complet.
  // Chaque lecteur utilise ensuite le rang dans la seule épreuve sélectionnée.
  const absolute=(s,n)=>n+(s.offset||0);
  const positionKey=(id,track)=>'evc.blanc.position.'+id+'.'+track;
  function splitPaper(paper,requested,choice){
    const from=Number(requested);
    const valid=Number.isInteger(from)&&from>=1&&from<=paper.rows.length;
    const globalRank=valid?from:position(paper);
    if(!paper.split)return {paper,rank:globalRank};
    const track=['F','P'].includes(choice)?choice:paper.rows[globalRank-1].code;
    const rows=paper.rows.filter(r=>r.code===track);
    const offset=paper.rows.indexOf(rows[0]);
    const counts={F:paper.rows.filter(r=>r.code==='F').length,P:paper.rows.filter(r=>r.code==='P').length};
    const saved=Number(read(positionKey(paper.id,track)));
    let local=globalRank-offset;
    if(!valid&&Number.isInteger(saved)&&saved>0&&saved<=rows.length)local=saved;
    if(local<1||local>rows.length)local=1;
    const instruction=paper.selection?
      (track==='F'?'Questions des huit blancs, classées par score décroissant.':'Cas indépendants, classés par score décroissant.'):
      track==='F'?'Respecte le nombre de réponses demandé.':'Pour chaque dossier, utilise uniquement les données déjà présentées.';
    return {paper:{...paper,rows,track,offset,counts,instruction,cases:[...new Set(rows.map(r=>r.c))]},rank:local};
  }
  function rememberMock(s,n){
    if(s.track)write(positionKey(s.id,s.track),String(n));
    write('evc.reprise.position.'+s.id,String(absolute(s,n)));
  }
  // Même unité que le détail d'une question. Faire la moyenne AVANT
  // l'arrondi d'affichage, une voix par question quel que soit le barème.
  function mockPriority(rows){
    if(!rows.length||rows.some(r=>!r.item.forecast))return null;
    const mean=list=>list.reduce((sum,{item,code})=>{
      const f=item.forecast,isF=code==='F',base=isF?0.06616961789375582:0.07219251336898395;
      return sum+100*(f.y.length+f.r+4*base)/((isF?16:15)+8);
    },0)/list.length;
    const all=mean(rows),format=n=>n.toFixed(1).replace('.',',')+' %';
    return {all,score:format(all),F:format(mean(rows.filter(r=>r.code==='F'))),P:format(mean(rows.filter(r=>r.code==='P')))};
  }
  function mockName(s){
    if(s.selection)return 'Priorité · '+s.priority.score;
    return s.priority?`${s.creator} ${String(s.number).padStart(2,'0')} · ${s.priority.score}`:s.title;
  }
  function mockTabs(s){
    if(!s.track)return '';
    return '<div class="wrTracks" role="group" aria-label="Épreuve du blanc et estimation moyenne par question">'+
      ['F','P'].map(code=>{
        const title=code==='F'?'Fondamentales':'Pratiques';
        const stats=s.counts[code]+' Q'+(s.priority?' · '+s.priority[code]:'');
        return `<button type="button" title="${title} · moyenne des estimations par question" data-track="${code}" aria-pressed="${s.track===code}">${title}<span>${stats}</span></button>`;
      }).join('')+'</div>';
  }
  function bookmark(){
    if(current.creator)rememberMock(current,rank);
    if(current.href)return;
    write('evc.reprise.sujet',current.id);
    write('evc.reprise.position.'+current.id,String(rank));
    write('evc.feed.recent.'+current.code,current.id);
  }
  function mount(opts={}){
    const original=resolve(opts.session)||sessions.get(read('evc.reprise.sujet'))||sessions.get(read('evc.feed.subject'))||sessions.get(read('evc.ecrits.annale'))||sessions.values().next().value;
    const view=splitPaper(original,opts.index,opts.track);
    current=view.paper;rank=view.rank;
    write(current.href?'evc.ecrits.paper':'evc.ecrits.annale',current.id);
    bookmark();render();
    globalThis.EvcPublic?.paper?.(current.id,absolute(current,rank));
    if(opts.index)write('evc.ecrits.position.'+current.id,String(absolute(current,rank)));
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
    if(!row&&t.forecast){
      const items=t.a.map(value=>'<li><div><span class="wrText">'+rich(value)+'</span></div></li>').join('');
      return '<div class="wrPlan wrMockPlan" data-layout="liste"><div class="wrSubject"><span>Réponse type</span><small>'+
        (t.points?'Barème indicatif · '+t.points+' pts':esc(t.creator))+'</small></div><ul class="wrLines">'+items+'</ul></div>';
    }
    if(!row)return lead?'<p><strong>'+rich(t.a[0])+'</strong></p>'+answerHTML(t.a.slice(1)):answerHTML(t.a);
    const lines=t.a.slice(lead?1:0),labels=captions[t.id]?.split('|');
    const words=normalize(t.q);
    // Garder les trois couples mécanisme / conséquence sur la même ligne de réponse.
    const pairs=t.id==='q2023-1-1'&&lines.length===3&&lines.every(v=>v.includes(' favorisant '));
    const kind=pairs?'liste':labels?'repere':lines.length===1?'direct':
      /dans l.ordre|etapes|chronologi|successi|deroulement|procedure|conduite a tenir|premieres mesures/.test(words)?'ordre':
      /calcul|formule|seuil|chiffr|resultat|analysez le bilan|interpretez/.test(words)?'calcul':
      /enumer|citez|nommez|liste|donnez|identifiez|relevez|decrivez (?:les )?[0-9]/.test(words)?'liste':'analyse';
    const action=pairs?'3 associations':({repere:'Repères',direct:'Réponse',ordre:'Étapes',calcul:'Interprétation',liste:'À citer',analyse:'Raisonnement'})[kind];
    const intro=lead?`<p class="wrLead">${rich(t.a[0])}</p>`:'';
    const numbers=!labels&&['ordre','liste'].includes(kind)&&!lines.some(value=>/^(?:\d+[.)]|[a-z][.)]|Stade \d)/i.test(value));
    function formatted(value){
      if(pairs){
        const k=value.indexOf(' favorisant ');
        return '<strong>'+rich(value.slice(0,k))+'</strong> '+rich(value.slice(k+1));
      }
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
  // Variante à substituer à un élément de la liste, jamais à compter en plus.
  const lecturesAutres={
    "cog": "https://pubmed.ncbi.nlm.nih.gov/11113982/",
    "apa": "https://www.pour-les-personnes-agees.gouv.fr/vivre-a-domicile/aides-financieres/l-apa-a-domicile",
    "pac": "https://recospilf.infectiologie.com/pathologie/respiratoires-basses/pneumonies-aigues-communautaires-de-ladulte/",
    "ic": "https://www.ameli.fr/assure/sante/themes/insuffisance-cardiaque/symptomes-diagnotic-evolution",
    "op": "https://pubmed.ncbi.nlm.nih.gov/32016284/",
    "cox": "https://www.lecofer.org/item-cours-1-21-0.php",
    "lewy": "https://pubmed.ncbi.nlm.nih.gov/28592453/",
    "npi": "https://www.has-sante.fr/upload/docs/application/pdf/2014-09/apathie_npi-es.pdf",
    "denut": "https://www.has-sante.fr/jcms/p_3165944/fr/diagnostic-de-la-denutrition-de-la-personne-de-70-ans-et-plus",
    "en": "https://www.sfetd-douleur.org/outils-auto-evaluation/",
    "morphine": "https://base-donnees-publique.medicaments.gouv.fr/medicament/60762795/extrait",
    "syndromes": "https://pubmed.ncbi.nlm.nih.gov/17493201/",
    "pes": "https://academic.oup.com/eurheartj/article/41/4/543/5556136",
    "mtev": "https://www.ameli.fr/assure/sante/urgence/pathologies/embolie-pulmonaire",
    "gly": "https://www.msdmanuals.com/fr/professional/troubles-endocriniens-et-m%C3%A9taboliques/diab%C3%A8te-sucr%C3%A9-et-hypoglyc%C3%A9mie/complications-aigu%C3%ABs-du-diab%C3%A8te-sucr%C3%A9",
    "chrono": "https://pubmed.ncbi.nlm.nih.gov/18483165/",
    "fried": "https://pubmed.ncbi.nlm.nih.gov/11253156/",
    "iatro": "https://has-sante.fr/jcms/c_2801190/fr/prevenir-la-dependance-iatrogene-liee-a-l-hospitalisation-chez-les-personnes-agees",
    "grio": "https://www.grio.org/fiches-du-grio-details.php?id=18",
    "chute": "https://www.has-sante.fr/jcms/c_793371/fr/prevention-des-chutes-accidentelles-chez-la-personne-agee",
    "delirium": "https://has-sante.fr/jcms/c_819557/fr/confusion-aigue-chez-la-personne-agee-prise-en-charge-initiale-de-l-agitation",
    "douleur": "https://www.sfetd-douleur.org/outils-dhetero-evaluation/",
    "laroxyl": "https://m.base-donnees-publique.medicaments.gouv.fr/rcp-68969066-9%23%21rcp-69847791-4",
    "nutrition": "https://www.has-sante.fr/jcms/c_546549/fr/strategie-de-prise-en-charge-en-cas-de-denutrition-proteino-energetique-chez-la-personne-agee",
    "dn4": "https://www.sfetd-douleur.org/wp-content/uploads/2019/08/dn4ok.pdf",
    "tnc": "https://www.who.int/fr/news-room/fact-sheets/detail/dementia",
    "depression": "https://www.ameli.fr/medecin/sante-prevention/pathologies/episode-depressif-caracterise-adulte"
  };
  const autres={
    'p2009-1-3':["Mini-Cog, rappel de trois mots et dessin de l’horloge.", "cog"],
    'q2010-1-3':["Contention physique récente.", "delirium"],
    'p2010-1-8':["Aide à l’habillage si besoin, selon le plan d’aide.", "apa"],
    'q2011-1-5':["Mini-Cog.", "cog"],
    'q2012-1-4':["Syndrome dépressif.", "chute"],
    'p2012-1-5':["Téléassistance au domicile, finançable dans le plan d’APA.", "apa"],
    'q2013-1-4':["Incontinence fonctionnelle par difficulté d’accès aux toilettes.", "iatro"],
    'q2014-1-7':["Intoxication au monoxyde de carbone si exposition possible.", "delirium"],
    'q2015-1-9':["Insuffisance rénale chronique sévère.", "pac"],
    'p2015-1-7':["Téléassistance si elle le souhaite et peut l’utiliser.", "apa"],
    'q2016-1-1':["Toux nocturne en position allongée.", "ic"],
    'p2016-1-7':["Portage des repas si la préparation devient difficile.", "apa"],
    'q2017-1-1':["Toux en décubitus, surtout la nuit.", "ic"],
    'q2018-3-4':["Hyperglycémie sévère avec hyperosmolarité.", "gly"],
    'p2018-2-2':["Changement récent de médicament ou de dose.", "delirium"],
    'q2019-1-4':["Antalgiques, notamment opioïdes.", "op"],
    'q2020-2-6':["Ostéonécrose de la tête fémorale. Une IRM peut révéler la lésion avant les signes radiographiques.", "cox"],
    'p2020-2-1':["Remettre lunettes et aides auditives si elle en porte.", "delirium"],
    'q2021-1-8':["Syndrome parkinsonien spontané.", "lewy"],
    'q2021-1-12':["Pour remplacer un critère phénotypique de 2021, sarcopénie confirmée par une force et une masse musculaires réduites.", "denut"],
    'q2021-1-13':["Anxiété.", "npi"],
    'q2021-1-19':["Échelle numérique de 0 à 10 si l’autoévaluation est possible.", "en"],
    'q2023-1-5':["Résider en France de façon stable et régulière.", "apa"],
    'q2023-1-6':["Portage des repas, selon le plan d’APA.", "apa"],
    'q2023-1-10':["Prurit sous morphine.", "morphine"],
    'p2023-1-5':["Proposer une téléassistance adaptée à ses capacités.", "apa"],
    'q2024-1-1':["Escarres.", "syndromes"],
    'p2024-1-10':["Douleur aiguë non soulagée.", "delirium"],
    'q2025-1-27':["Thrombose veineuse profonde si l’immobilisation se prolonge.", "mtev"],
    'p2025-2-7':["Pour le score, PESI original au lieu du sPESI.", "pes"],

    'q2023-1-1':['Baisse de la fréquence cardiaque maximale à l’effort → capacité d’effort réduite.','chrono'],
    'q2023-1-2':['Faible activité physique.','fried'],
    'q2021-1-22':['Faible force de préhension.','fried'],
    'q2023-1-3':['Effets indésirables des médicaments.','iatro'],
    'q2023-1-8':['Extrémité distale du fémur.','grio'],
    'q2025-1-25':['Extrémité proximale du tibia.','grio'],
    'q2023-1-20':['Pneumopathie d’inhalation.','chute'],
    'q2021-1-5':['Arthrose des membres inférieurs.','chute'],
    'q2023-1-18':['Suspicion d’hémorragie méningée.','delirium'],
    'q2024-1-5':['ECPA, avant et pendant les soins.','douleur'],
    'q2024-1-7':['Hypotension orthostatique.','laroxyl'],
    'p2018-1-7':['Régime alimentaire restrictif.','nutrition'],
    'p2018-1-10':['Réévaluer les régimes et lever les restrictions inutiles.','nutrition'],
    'q2021-1-20':['Fourmillements dans le territoire douloureux.','dn4'],
    'q2024-1-14':['Obésité, notamment à l’âge moyen.','tnc'],
    'q2021-1-2':['Difficultés de concentration.','depression']
  };
  function alternative(t){
    if(!Object.hasOwn(autres,t.id))return '';
    const [text,ref]=autres[t.id],hint='Autre réponse possible, en remplacement d’un élément de la liste';
    return '<details class="wrOther" open><summary aria-label="'+hint+'" title="'+hint+'">Autre</summary>'+
      '<span>'+esc(text)+' <a href="'+esc(lecturesAutres[ref])+'" target="_blank" rel="noopener noreferrer" aria-label="Source de cette autre réponse" title="Source de cette autre réponse"><svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M3 13 13 3M5 3h8v8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></a></span></details>';
  }
  // Unité du score : une présence de la compétence dans une session de la même épreuve.
  // N'afficher les mots-clés et les précédents qu'après la réponse.
  function mockPDF(s){
    if(s.creator!=='ChatGPT')return '';
    return '<a class="wrMockPDF" href="'+esc(s.href)+'" download aria-label="Télécharger le sujet corrigé '+esc(s.title)+' en PDF">PDF ↓</a>';
  }
  function mockScore(t,s,feed=false){
    const f=t.forecast;
    if(!f)return '';
    const star=f.y.length?'':'*';
    const label=f.y.length?'Retour estimé':'Extrapolation';
    return '<div class="wrMockScore" data-author="'+esc(t.creator)+'"><b>'+esc(t.source||t.creator)+'</b>'+
      '<span>'+label+' <strong>'+esc(f.p)+star+'</strong></span>'+
      (t.points?'<span>'+t.points+' pts</span>':'')+(t.surprise&&!t.reference?'<span>Surprise</span>':'')+
      (feed?mockPDF(s):'')+'</div>';
  }
  function rationale(t){
    const f=t.forecast;if(!f)return '';
    const isF=t.track==='F',n=isF?16:15;
    const obs=f.y.length?
      '<p><b>'+esc(f.skill)+'</b></p><p>'+f.y.length+' sessions sur '+n+' dont '+f.r+' sur les 4 dernières. Références dans le recueil · '+esc(f.ids.join(' · '))+'.</p>':
      '<p><b>* Extrapolation très incertaine.</b> Aucun précédent direct identifié parmi les '+n+' sessions de cette épreuve. La valeur provient uniquement du lissage.</p>';
    return '<details class="wrWhy"><summary>Pourquoi '+esc(f.p)+(f.y.length?'':'*')+' ?</summary>'+
      (t.reference?'<p>Question d’origine · '+esc(t.reference)+'. Une seule question par compétence dans ce blanc.</p>':'')+obs+
      '<p>Estimation de la présence de la compétence principale au moins une fois en '+(isF?'fondamentales':'pratique')+
      '. La formulation exacte et les autres éléments de la question peuvent changer.</p>'+
      '<p>Modèle exploratoire sur 438 questions de 2009 à 2025, hors voie interne. Pas de session 2022 dans le recueil, pratique de 2021 manquante. Les quatre dernières sessions comptent double.</p>'+
      '<p>Calcul arrondi · ('+f.y.length+' + '+f.r+' + 4 × '+(isF?'0,06617':'0,07219')+') / ('+n+' + 8). Ce score non officiel sert à organiser tes révisions.</p>'+
      '<p>Le pourcentage à côté du nom du blanc est la moyenne des estimations avant arrondi, à poids égal par question. Chaque onglet donne la moyenne de son épreuve. Ces moyennes servent à prioriser tes révisions et ne prédisent ni le sujet complet ni ta note.</p></details>';
  }
  function solution(t){
    const lesson=lessons[t.id];
    // Distinguer le nom de l’outil des critères à énumérer.
    const lead=['q2024-1-18','q2021-1-13','p2025-2-7','q2013-1-3'].includes(t.id);
    return `<details class="wrAnswer">
      <summary><span class="wrClosed">Voir le corrigé</span><span class="wrOpen">Corrigé pédagogique</span></summary>
      <div class="wrBody">
        ${answerPlan(t,lead)}
        ${alternative(t)}
        ${t.tip?'<p class="wrNote"><b>Astuce EVC</b> '+rich(t.tip)+'</p>':''}
        ${t.synthese?'<p class="wrConclusion">'+rich(t.synthese)+'</p>':''}
        ${t.note?'<p class="wrNote"><b>À retenir</b> '+rich(t.note)+'</p>':''}
        ${reminders[t.id]?'<p class="wrNote wrTrap"><b>Piège EVC</b> '+rich(reminders[t.id])+'</p>':''}
        ${rationale(t)}
        <div class="wrEvidence">${source(t)}${t.college?'<span class="wrCollege">Collège de gériatrie, 5e éd. · PDF p. '+esc(t.college)+'</span>':''}${(t.moreRefs||[]).map(source).join('')}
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
    if(/^evc-pub-rythme-0[45]\.svg$/.test(t.img)){
      const path='diffusion/'+t.img;
      return '<a class="wrFig" href="'+path+'" target="_blank" rel="noopener"><img src="'+path+'" alt="Bande ECG simulée">Agrandir · DII · 6 s · 25 mm/s · 10 mm/mV</a>';
    }
    const path=globalThis.EvcPublic?'diffusion/evc-pub-ecg.png':'assets/annales/'+encodeURIComponent(t.img);
    return `<a class="wrFig" href="${path}" target="_blank" rel="noopener"><img src="${path}" alt="${t.img==='ecg-blanc-2.png'?'ECG simulé, dérivation DII, 25 mm/s, 10 mm/mV':'Document de la question'}">Agrandir le document</a>`;
  }
  function rowLabel(s,{code,d,k}){
    if(s.selection&&code==='P')return 'Pratiques · Q'+(d+1);
    const prefix=code==='F'?'Fondamentales · ':code==='P'||s.cases.length>1?'Dossier '+(d+1)+' · ':'';
    return prefix+'Q'+(k+1);
  }
  function caseHistory(c,k,session=current){
    if((!session.adapted&&!session.creator)||!k||!c.intro)return '';
    const previous=c.items.slice(0,k).map((t,j)=>t.before||t.document||t.img?
      '<p><strong>Avant la question '+(j+1)+'</strong><br>'+[t.before,t.document].filter(Boolean).map(rich).join('<br>')+(t.img?figure(t):'')+'</p>':'').join('');
    return (c.focus?'<div class="wrSynopsis">'+rich(c.focus)+'</div>':'')+'<details class="wrHistory"><summary>Relire l’énoncé'+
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
        ${!current.href&&i>0?`<a class="wrStepLink" href="${pathToFeed(current,i+1,'annales')}" aria-label="Réviser cette question en mode animé · ${esc(label)}">${play} Mode animé</a>`:''}</div>
      ${current.track==='P'&&!current.selection&&!k?`<h3 class="wrCaseHead">Dossier ${row.d+1} sur ${current.dossiers}${c.focus?' · '+esc(c.focus):''}</h3>`:''}
      ${context}${t.before?'<div class="wrNew">'+rich(t.before)+'</div>':''}
      ${mockScore(t,current)}<h2>${rich(t.q)}</h2>${figure(t)}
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
    const ask='<h2>'+rich(t.q)+'</h2>'+mockScore(t,session,true);
    if(questionOnly&&c.intro)return ask;
    const context=k?caseHistory(c,k,session):c.intro?'<div class="wrCase">'+rich(c.intro)+'</div>':'';
    return `${context}${t.before?'<div class="wrNew">'+rich(t.before)+'</div>':''}
      ${ask}${figure(t)}`;
  }
  const feed={
    subjects:()=>[...sessions.values()],
    mocks:()=>documents.filter(d=>d.creator),mockName,status,
    prompt:reviewPrompt,caseParts,splitPaper,rememberMock,absolute,mockTabs,
    correction:t=>solution(t),
    mark:toggleMark,
    label:rowLabel
  };

  function status(id){return marks[id]==='ok'?'Acquis':marks[id]==='retry'?'À revoir':''}
  function select(kind,label,options,chosen){
    return `<select data-select="${kind}" aria-label="${label}">${options.map(([id,text,disabled])=>`<option value="${esc(id)}" ${id===chosen?'selected':''} ${disabled?'disabled':''}>${esc(text)}</option>`).join('')}</select>`;
  }
  function settings(s){
    if(s.href)return select('session',globalThis.EvcBlancs?'Blancs par moyenne estimée décroissante et entraînements':'Entraînement',documents.map(p=>[p.id,p.split?mockName(p):p.title+' · '+p.rows.length+(p.creator?' Q':' questions')]),s.id);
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
    if(s.creator==='ChatGPT')return '<footer class="wrInfo">'+mockPDF(s)+'</footer>';
    if(s.adapted&&!s.href&&/^https:\/\/(?:www\.)?cng\.sante\.fr\//.test(s.archive))return `<footer class="wrInfo"><a href="${esc(s.archive)}" target="_blank" rel="noopener noreferrer">Source du sujet · CNG ${s.year} ↗</a></footer>`;
    if(globalThis.EvcPublic||s.adapted)return '';
    if(s.href)return `<footer class="wrInfo"><a href="${s.href}" target="_blank" rel="noopener">PDF d’origine${s.id.startsWith('blanc')?'':' des trois séries'}</a></footer>`;
    const label=s.archive.includes('.pdf')?'Sujet CNG':'Archive CNG'+(s.archive.endsWith('.zip')?' (ZIP)':'');
    return `<footer class="wrInfo"><a target="_blank" rel="noopener noreferrer" href="${esc(s.archive)}">${label}</a>
      <span>Énoncé transcrit · corrigé non officiel</span></footer>`;
  }
  function render(){
    const el=host(),s=current,rows=s.rows,total=rows.length;
    const prompt=[s.warning,s.instruction].filter(Boolean).map(x=>'<p class="wrHint">'+esc(x)+'</p>').join('');
    el.innerHTML=`<h1>${s.creator?'Examens blancs':s.href?'Entraînements 2026':s.adapted?(s.code==='F'?'Annales fondamentales · ':'Annales pratiques · ')+s.year:'Annales officielles CNG'}</h1>
      <p class="wrHint">${s.selection?'Blanc prioritaire · ChatGPT et Gemini · Corrigés non officiels.':s.creator?'Créé par '+esc(s.creator)+' · Corrigés pédagogiques non officiels.':s.href?'Sujets originaux · Corrigés pédagogiques. Le contenu du concours reste inconnu.':s.adapted?total+' questions · Énoncés reformulés d’après le CNG. Corrigés pédagogiques non officiels.':'Énoncés transcrits · Corrigés pédagogiques non officiels.'}</p>
      <div class="wrSettings">${settings(s)}<button type="button" class="wrAccess" data-do="summary" aria-label="Bilan et accès par numéro" aria-expanded="false">Bilan</button></div>
      ${mockTabs(s)}
      ${s.creator?`<div class="wrMockActions"><a class="evMotionGo" href="${pathToFeed(s,rank,'sujets')}">${play}<b>Ouvrir dans le Feed</b><span>Q${rank}/${total} →</span></a>${mockPDF(s)}</div>
       <p class="wrHint">Les blancs sont classés par moyenne des scores de leurs questions. Chaque épreuve affiche sa propre moyenne. * Extrapolation sans précédent direct.</p>`:s.href?'':`<a class="evMotionGo" href="${pathToFeed(s,rank,'annales')}">${play} <b>Annales animées</b><span>${s.year} · Q${rank}/${total} →</span></a>`}
      <div class="wrReport" hidden></div>
      <progress aria-label="Position dans le sujet" value="${rank}" max="${total}"></progress>
      ${prompt}
      <div class="wrSheet">${rows.map(article).join('')}</div>
      <div class="wrNav"><button data-do="top">Haut du sujet ↑</button><button data-do="summary">Mon bilan</button></div>
      ${info(s)}`;
    el.onclick=handleAction;el.onchange=handleSelect;el.oninput=saveDraft;
    el.removeEventListener?.('toggle',illustrateWritten,true);
    if(s.track)el.addEventListener?.('toggle',illustrateWritten,true);
  }
  function illustrateWritten(event){
    const d=event.target;
    if(!d.open||!d.classList.contains('wrAnswer'))return;
    const item=current.rows[Number(d.closest('[data-rank]').dataset.rank)-1]?.item;
    if(item?.forecast)window.BrainFeed?.illustrateWritten?.(d,item);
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
    rank=n;bookmark();
    const entry=host().querySelector('.evMotionGo');
    if(entry){
      entry.href=pathToFeed(current,n,current.creator?'sujets':'annales');
      entry.querySelector('span').textContent=(current.creator?'Q':current.year+' · Q')+n+'/'+current.rows.length+' →';
    }
    globalThis.EvcPublic?.paper?.(current.id,absolute(current,rank));
    write('evc.ecrits.position.'+current.id,String(absolute(current,n)));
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
    if(kind==='session')mount({session:target.value,track:current.track});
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
      if(!row.k&&(!current.selection||!i)){
        if(i)list+='</div>';
        const part=current.selection?names[row.code]:row.code==='F'?'Fondamentales':row.code==='P'||current.cases.length>1?'Dossier '+(row.d+1):'';
        list+=(part?'<h4>'+part+'</h4>':'')+'<div class="wrNumbers">';
      }
      const m=status(row.item.id);
      const f=row.item.forecast;
      const score=f?f.p+(f.y.length?'':'*'):'';
      const label=rowLabel(current,row).replace(/Q(\d+)/,'Question $1')+' · '+(m||'À évaluer')+(score?' · '+score:'');
      list+=`<button data-go="${i+1}" aria-label="${esc(label)}" title="${esc(label)}" data-eval="${m}" ${active===i+1?'aria-current="step"':''}>${current.selection?i+1:row.k+1}${score?'<small>'+score+'</small>':''}</button>`;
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
    if(b.dataset.track&&current.track){
      if(b.dataset.track!==current.track){
        mount({session:current.id,track:b.dataset.track});
        if(rank===1)host().querySelector('.wrTracks [aria-pressed=true]')?.focus({preventScroll:true});
      }
      return;
    }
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
  return {mount,open,animatedHome,resolve,answerHTML,scales,feed,catalogue,trainingCatalogue:()=>catalogue(training),journal,papers,paperFor,documents};
})();
