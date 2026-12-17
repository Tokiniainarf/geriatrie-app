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
  const sessions = new Map(), positions = new Map();
  const documents = [
    ...[3,2,4].map((n,i)=>({
      id:'blanc-'+(i+1),title:'Examen blanc '+(i+1),
      detail:'35 questions fondamentales · '+n+' dossiers pratiques',
      tags:'sujets probables blanc gériatrie 2026 fondamentales pratiques corrigé',
      href:'assets/annales/blanc-'+(i+1)+'.pdf'
    })),
    {id:'revisions',title:'Social, pharmacologie et surprises',
      detail:'3 séries de 35 questions · réponse sous chaque question',
      tags:'sujets probables révisions sociales pharmacologie pharmaco surprises 2026 corrigé',
      href:'assets/annales/revisions.pdf'}
  ];
  function paperFor(id){
    const legacy=/^(blanc-[123])-[fp]$/.exec(id);
    if(legacy)return legacy[1];
    if(['social','pharmaco','surprises'].includes(id))return 'revisions';
    return documents.find(doc=>doc.id===id)?.id;
  }
  function papers(paper){
    const list=document.getElementById('paperList');
    const chosen=paperFor(paper);
    list.innerHTML=documents.map(doc=>
      `<a href="${esc(doc.href)}" target="_blank" rel="noopener" class="paperLink${doc.id===chosen?' selected':''}">
        <span class="paperIcon">PDF</span>
        <span><strong>${esc(doc.title)}</strong><small>${esc(doc.detail)}</small></span>
        <span aria-hidden="true">↗</span>
      </a>`).join('');
    if(chosen)list.querySelector('.selected')?.focus({preventScroll:false});
  }
  const key = 'evc.ecrits.marks.v1';
  const read = k => { try {return localStorage.getItem(k)||''} catch {return ''} };
  const write = (k,v) => {try {if(v)localStorage.setItem(k,v);else localStorage.removeItem(k)} catch {}};
  let marks = {};
  try {const saved=JSON.parse(read(key));if(saved&&typeof saved==='object'&&!Array.isArray(saved))marks=saved} catch {}
  let current, rank, full;
  const host = () => document.getElementById('annalesAuthentiquesContent');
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
    return sessions.get(String(id).replace(/^(evc[fp]-\d{4})-\d+$/,'$1'));
  }
  function catalogue(){
    return Array.from(sessions.values()).flatMap(s=>s.rows.map(({item:t,c},i)=>({
      id:t.id,session:s.id,index:i+1,title:s.title+' · Q'+(i+1)+' · '+t.q.slice(0,95),
      text:[t.q,t.before,c.intro,...(t.options||[]),...t.a,t.synthese,t.note].filter(Boolean).join(' ').replace(/\*\*/g,''),
      tags:['annales',s.title,s.year===2025?'voie externe':'',s.id].join(' ')
    })));
  }
  function open(id,index,pattern){
    const paper=paperFor(id);
    if(paper)return sw('sujets',{paper});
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
    current=resolve(opts.session)||current||sessions.values().next().value;
    if(!current)return;
    const n=opts.index||positions.get(current.id)||1;
    rank=Number.isInteger(n)&&n>=1&&n<=current.rows.length?n:1;
    if(opts.index)positions.delete(current.id);
    full=false;
    render();
  }
  function answerHTML(a){
    const parts=(Array.isArray(a)?a:[a]).filter(Boolean);
    return parts.length===1?'<p>'+rich(parts[0])+'</p>':'<ul>'+parts.map(v=>'<li>'+rich(v)+'</li>').join('')+'</ul>';
  }
  function source(t){
    if(!t.ref)return '';
    try{
      const url=new URL(t.ref);
      if(url.protocol!=='https:')return '';
      const name=t.label||url.hostname.replace(/^www\./,'');
      return '<a class="wrRef" rel="noopener noreferrer" target="_blank" href="'+esc(url.href)+'">Source · '+esc(name)+' ↗</a>';
    }catch{return ''}
  }
  function solution(t){
    return `<details class="wrAnswer">
      <summary><span class="wrClosed">Voir le corrigé</span><span class="wrOpen">Corrigé pédagogique</span></summary>
      <div class="wrBody">
        ${answerHTML(t.a)}
        ${t.synthese?'<p class="wrConclusion">'+rich(t.synthese)+'</p>':''}
        ${t.note?'<p class="wrNote"><b>À retenir</b> '+rich(t.note)+'</p>':''}
        ${source(t)}
        <div class="wrMark" role="group" aria-label="Autoévaluation">
          <button data-mark="retry" aria-pressed="${marks[t.id]==='retry'}">À revoir</button>
          <button data-mark="ok" aria-pressed="${marks[t.id]==='ok'}">Acquis</button>
        </div>
      </div>
    </details>`;
  }
  function figure(t){
    if(!t.img)return '';
    const path='assets/annales/'+encodeURIComponent(t.img);
    return `<a class="wrFig" href="${path}" target="_blank" rel="noopener"><img src="${path}" alt="Document de la question" loading="lazy">Agrandir le document ↗</a>`;
  }
  function article({item:t,c,d,k},i){
    const clinical=c.intro||current.cases.length>1;
    const label=(clinical?'Dossier '+(d+1)+' · ':'')+'Question '+(k+1);
    let context='';
    if(!k&&c.intro)context='<div class="wrCase">'+rich(c.intro)+'</div>';
    if(k&&!full){
      const previous=c.items.slice(0,k).map(prev=>(prev.before?'<p>'+rich(prev.before)+'</p>':'')+figure(prev)).join('');
      if(c.intro||previous)context=`<details class="wrCase" ${!positions.has(current.id)||c.intro.length<350?'open':''}><summary>Rappel du dossier</summary>${rich(c.intro)}${previous}</details>`;
    }
    const draft=read(draftKey(t.id));
    const input=
      `<details class="wrDraft" ${draft?'open':''}><summary>Ma réponse</summary><textarea maxlength="5000" aria-label="Ma réponse à la question ${i+1}" placeholder="Écris les mots-clés de ta réponse…" rows="4">${esc(draft)}</textarea></details>`;
    return `<article id="written-${t.id}" class="wrArticle" data-rank="${i+1}" tabindex="-1">
      ${full?'<div class="wrLabel">'+label+'</div>':''}
      ${context}${t.before?'<div class="wrNew">'+rich(t.before)+'</div>':''}
      <h2>${rich(t.q)}</h2>${figure(t)}
      ${input}
      ${solution(t)}
    </article>`;
  }
  function status(id){return marks[id]==='ok'?'Acquis':marks[id]==='retry'?'À revoir':''}
  function select(kind,label,options,chosen){
    return `<select data-select="${kind}" aria-label="${label}">${options.map(([id,text,disabled])=>`<option value="${esc(id)}" ${id===chosen?'selected':''} ${disabled?'disabled':''}>${esc(text)}</option>`).join('')}</select>`;
  }
  function settings(s){
    const years=ANNALES_TEXTE.collections.EVCF.sessions.map(y=>[y.year,y.year]);
    const choices=['F','P'].map(code=>{
      const id='evc'+code.toLowerCase()+'-'+s.year;
      return [id,names[code]+(sessions.has(id)?'':' indisponible'),!sessions.has(id)];
    });
    return select('year','Année',years,s.year)+select('session','Épreuve',choices,s.id);
  }
  function info(s){
    const label=s.archive.includes('.pdf')?'Sujet CNG':'Archive CNG'+(s.archive.endsWith('.zip')?' (ZIP)':'');
    return `<footer class="wrInfo"><a target="_blank" rel="noopener noreferrer" href="${esc(s.archive)}">${label} ↗</a>
      <span>Énoncé transcrit · corrigé non officiel</span></footer>`;
  }
  function jumpOptions(){
    const total=current.rows.length;
    return current.rows.map(({item:t,c,d,k},i)=>{
      const part=current.cases.length>1?'Dossier '+(d+1)+' · Q'+(k+1)+' / '+c.items.length:'Question '+(i+1)+' / '+total;
      return [i+1,part+(status(t.id)?' · '+status(t.id):'')];
    });
  }
  function render(){
    const el=host(),s=current,rows=s.rows,total=rows.length;
    const prompt=[s.warning,rank===1||full?s.instruction:''].filter(Boolean).map(x=>'<p class="wrHint">'+esc(x)+'</p>').join('');
    el.innerHTML=`<div class="wrSettings">${settings(s)}</div>
      <div class="wrTools">
        ${select('jump','Aller à la question',jumpOptions(),rank)}
        <button data-do="full" aria-pressed="${full}">${full?'Une question':'Tout lire'}</button>
      </div>
      <progress aria-label="Position dans le sujet" value="${rank}" max="${total}"></progress>
      ${prompt}
      <div class="wrSheet">${full?rows.map(article).join(''):article(rows[rank-1],rank-1)}</div>
      <div class="wrNav">
        ${full?'<button data-do="top">Haut du sujet ↑</button>':`
          <button data-do="prev" ${rank===1?'disabled':''}>← Précédente</button>
          ${rank<total?'<button data-do="next">Suivante →</button>':'<button data-do="summary">Bilan</button>'}`}
      </div>
      <div class="wrReport" hidden></div>${info(s)}`;
    el.onclick=handleAction;el.onchange=handleSelect;el.oninput=saveDraft;
  }
  function go(n){
    if(n<1||n>current.rows.length)return;
    rank=n;positions.set(current.id,n);
    if(!full)render();
    const el=host(),card=el.querySelector('[data-rank="'+n+'"]');
    el.querySelector('[data-select="jump"]').value=n;
    el.querySelector('progress').value=n;
    card.focus({preventScroll:true});
    const top=full?card:el.querySelector('.wrTools');
    if(full||top.getBoundingClientRect().top<60)top.scrollIntoView({block:'start'});
  }
  function saveDraft({target}){
    const card=target.closest('[data-rank]');
    if(!card)return;
    const id=current.rows[Number(card.dataset.rank)-1].item.id;
    if(target.matches('textarea'))write(draftKey(id),target.value);
  }
  function handleSelect({target}){
    const kind=target.dataset.select;
    if(!kind)return;
    if(kind==='jump')return go(Number(target.value));
    if(kind==='year'){
      const id='evc'+current.code.toLowerCase()+'-'+target.value;
      return mount({session:sessions.has(id)?id:'evcf-'+target.value});
    }
    if(kind==='session')mount({session:target.value});
  }
  function report(){
    const box=host().querySelector('.wrReport'),rows=current.rows;
    const counts=mode=>rows.filter(({item})=>marks[item.id]===mode).length;
    const ok=counts('ok'),retry=counts('retry');
    box.hidden=false;
    box.innerHTML=`<h3>Mon bilan</h3><p>${ok} acquis · ${retry} à revoir · ${rows.length-ok-retry} sans évaluation</p>`+
      rows.map(({item},i)=>marks[item.id]==='ok'?'':`<button data-go="${i+1}">Q${i+1} · ${status(item.id)||'À évaluer'}</button>`).join('');
  }
  function handleAction(event){
    const b=event.target.closest('button');
    if(!b)return;
    const what=b.dataset.do;
    if(b.dataset.mark){
      const card=b.closest('[data-rank]'),n=Number(card.dataset.rank),id=current.rows[n-1].item.id;
      if(marks[id]===b.dataset.mark)delete marks[id];else marks[id]=b.dataset.mark;
      write(key,JSON.stringify(marks));
      card.querySelectorAll('[data-mark]').forEach(x=>x.setAttribute('aria-pressed',String(marks[id]===x.dataset.mark)));
      host().querySelector('[data-select="jump"]').options[n-1].textContent=jumpOptions()[n-1][1];
      if(!host().querySelector('.wrReport').hidden)report();
    }else if(b.dataset.go)go(Number(b.dataset.go));
    else if(what==='prev'||what==='next')go(rank+(what==='next'?1:-1));
    else if(what==='summary'){report();host().querySelector('.wrReport').scrollIntoView({block:'nearest'})}
    else if(what==='top')host().scrollIntoView({block:'start'});
    else if(what==='full'){full=!full;render();if(full&&rank>1)go(rank)}
  }
  function journal(){
    const el=document.getElementById('evcReviewQueue');
    if(!el)return;
    const queue=catalogue().filter(row=>marks[row.id]==='retry');
    el.innerHTML=queue.length?`<h2>Écrits à revoir · ${queue.length}</h2>`+queue.map(row=>
      `<button data-session="${row.session}" data-n="${row.index}">${esc(row.title)}</button>`).join(''):'';
    el.onclick=e=>{
      const b=e.target.closest('button[data-session]');
      if(b)open(b.dataset.session,Number(b.dataset.n));
    };
  }
  return {mount,open,resolve,answerHTML,catalogue,journal,papers,paperFor,documents};
})();
