/* Écrits EVC. La question, sa correction et son dossier partagent la même clé
   dans le lecteur, la recherche et la liste des questions à revoir. */
window.EvcAnnals = (() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[c]);
  const rich = s => esc(s).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\n/g,'<br>');
  const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const letter = i => String.fromCharCode(i+65);
  const names = {F:'Fondamentales',P:'Pratique',I:'Interne · QCM'};
  const archive = ANNALES_AUTHENTIQUES;
  const sessions = new Map(), last = new Map(), positions = new Map();
  const key = 'evc.ecrits.marks.v1';
  const read = k => { try {return localStorage.getItem(k)||''} catch {return ''} };
  const write = (k,v) => {try {if(v)localStorage.setItem(k,v);else localStorage.removeItem(k)} catch {}};
  let marks = {};
  try {const saved=JSON.parse(read(key));if(saved&&typeof saved==='object'&&!Array.isArray(saved))marks=saved} catch {}
  let current, rank, full, show;
  const host = () => document.getElementById('annalesAuthentiquesContent');
  const draftKey = id => 'evc.ecrits.draft.'+id;

  function register(s,mode,code,title){
    const rows=s.cases.flatMap((c,d)=>c.items.map((item,k)=>({item,c,d,k})));
    sessions.set(s.id,{...s,code,mode,title,rows});
  }
  for(const code of ['F','P']){
    for(const s of ANNALES_TEXTE.collections['EVC'+code].sessions)
      register(s,'authentiques',code,names[code]+' '+s.year);
  }
  const internal = archive.session2025.internal;
  const items = internal.questions.map((q,i)=>{
    const a=ANNALES_CORRECTIONS.qcm2025[i];
    return {...q,id:'interne-'+(i+1),a:a.answer,correct:a.correct,note:a.note,ref:a.ref};
  });
  register({id:'interne-2025',year:2025,cases:[{intro:'',items}]},'authentiques','I','Interne 2025 · extrait');
  for(const s of EVC_SERIES.blancs)register(s,'blancs',s.code,'Blanc '+s.num+' · '+names[s.code]);
  for(const s of EVC_SERIES.revision)register(s,'revision','R',s.label);
  function resolve(id){
    if(id==='evcf-non-date-24')id='evcf-2020';
    id=String(id).replace(/^(evc[fp]-\d{4})-\d+$/,'$1');
    return sessions.get(id==='evcp-2021'?'evcp-2020':id);
  }
  function catalogue(){
    return Array.from(sessions.values()).flatMap(s=>s.rows.map(({item:t,c},i)=>({
      id:t.id,session:s.id,index:i+1,title:s.title+' · Q'+(i+1)+' · '+t.q.slice(0,95),
      text:[t.q,t.before,c.intro,...(t.options||[]),...t.a,t.synthese,t.note].filter(Boolean).join(' ').replace(/\*\*/g,''),
      tags:[s.title,s.mode==='authentiques'?'annales '+(s.year===2025&&s.code!=='I'?'voie externe':''):s.mode==='blancs'?'examen blanc':'révision',s.id].join(' ')
    })));
  }
  function open(id,index,pattern){
    const s=resolve(id);
    if(!s)return;
    if(!index&&pattern){
      const re=new RegExp(pattern);
      const hit=s.rows.findIndex(({item:t})=>re.test(normalize([t.q,t.before,...t.a].join(' '))));
      index=hit>=0?hit+1:s.rows.findIndex(({c})=>re.test(normalize(c.intro)))+1;
    }
    sw('annales',{section:s.mode,session:s.id,index:index||1});
  }
  function mount(mode,opts={}){
    const wanted=resolve(opts.session||last.get(mode));
    current=wanted?.mode===mode?wanted:[...sessions.values()].find(s=>s.mode===mode);
    if(!current)return;
    last.set(mode,current.id);
    const n=opts.index||positions.get(current.id)||1;
    rank=Number.isInteger(n)&&n>=1&&n<=current.rows.length?n:1;
    if(opts.index)positions.delete(current.id);
    full=false;
    show=mode==='revision';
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
    return `<details class="wrAnswer" ${show?'open':''}>
      <summary><span class="wrClosed">Voir le corrigé</span><span class="wrOpen">Corrigé proposé</span></summary>
      <div class="wrBody">
        ${t.correct?'<strong>Choix à retenir · '+t.correct.map(letter).join(', ')+'</strong>':''}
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
    const input=t.options?`<fieldset class="wrChoices"><legend>Une ou plusieurs réponses</legend>${t.options.map((o,j)=>
      `<label><input type="checkbox" value="${j}" ${draft.split(',').includes(String(j))?'checked':''}><b>${letter(j)}</b> ${esc(o)}</label>`).join('')}</fieldset>`:
      `<details class="wrDraft" ${draft?'open':''}><summary>Ma réponse · sur cet appareil</summary><textarea maxlength="5000" aria-label="Ma réponse à la question ${i+1}" placeholder="Écris les mots-clés de ta réponse…" rows="4">${esc(draft)}</textarea></details>`;
    return `<article id="written-${t.id}" class="wrArticle" data-rank="${i+1}" tabindex="-1">
      <div class="wrLabel">${label}<span class="wrStatus">${status(t.id)}</span></div>
      ${context}${t.before?'<div class="wrNew">'+rich(t.before)+'</div>':''}
      <h2>${rich(t.q)}</h2>${figure(t)}
      ${current.mode==='revision'&&show?'':input}
      ${solution(t)}
    </article>`;
  }
  function status(id){return marks[id]==='ok'?'Acquis':marks[id]==='retry'?'À revoir':''}
  function select(kind,label,options,chosen){
    return `<select data-select="${kind}" aria-label="${label}">${options.map(([id,text])=>`<option value="${esc(id)}" ${id===chosen?'selected':''}>${esc(text)}</option>`).join('')}</select>`;
  }
  function settings(s){
    const block=select('code','Épreuve',(s.mode==='authentiques'?['F','P','I']:['F','P']).map(c=>[c,names[c]]),s.code);
    if(s.mode==='revision')return select('session','Série thématique',EVC_SERIES.revision.map(v=>[v.id,v.label]),s.id);
    if(s.mode==='blancs')return block+select('session','Examen blanc',[1,2,3].map(n=>['blanc-'+n+'-'+s.code.toLowerCase(),'Blanc '+n]),s.id);
    if(s.code==='I')return block+'<span>2025 · extrait</span>';
    return block+select('session','Session',ANNALES_TEXTE.collections['EVC'+s.code].sessions.map(y=>[y.id,y.year===2025?'2025 · ext.':y.year]),s.id);
  }
  function info(s){
    let label='',url='',about='';
    if(s.mode==='blancs'){
      about='Sujet d’entraînement original. Durée indicative de chaque épreuve écrite, 2 h.';
      if(s.num===2){label='Blanc 2 en PDF';url='assets/annales/blanc-2.pdf'}
    }else if(s.mode==='revision'){
      about='Série thématique de 35 questions. Tu peux masquer les réponses pour te tester.';
      label='Les trois séries en PDF';url='assets/annales/revisions.pdf';
    }else if(s.code==='I'){
      about='Extrait de la voie interne 2025. Les 10 questions sont adaptées pour la révision.';
      label='Énoncés sur PrepEVC';url=internal.sourceUrl;
    }else{
      about=(s.year===2025?'Voie externe 2025. ':'')+'Sujets retranscrits et dossiers condensés. La session 2022 manque dans la collection.'+(s.code==='P'?' Le sujet classé 2021 dans le recueil figure sous 2020.':'');
      label='Recueil 2009–2024 en PDF';url=archive.archives[s.code==='F'?0:1].file;
    }
    return `<footer class="wrInfo"><p>Corrigés pédagogiques sans barème officiel. ${about}</p>
      ${url?`<a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${label} ↗</a>`:''}</footer>`;
  }
  function jumpOptions(){
    const total=current.rows.length;
    return current.rows.map(({item:t,d,k},i)=>{
      const part=current.cases.length>1?' · D'+(d+1)+' Q'+(k+1):'';
      return [i+1,(i+1)+' / '+total+part+(status(t.id)?' · '+status(t.id):'')];
    });
  }
  function render(){
    const el=host(),s=current,rows=s.rows,total=rows.length;
    const prompt=[s.warning,rank===1||full?s.instruction:''].filter(Boolean).map(x=>'<p class="wrHint">'+esc(x)+'</p>').join('');
    el.innerHTML=`<div class="wrSettings">${settings(s)}</div>
      <div class="wrTools">
        ${select('jump','Aller à la question',jumpOptions(),rank)}
        <button data-do="full" aria-pressed="${full}">${full?'Une question':'Tout lire'}</button>
        <button data-do="show" title="Afficher ou masquer les réponses pour toute la série" aria-pressed="${show}">${show?'Masquer':'Réponses'}</button>
      </div>
      <progress aria-label="Position dans le sujet" value="${rank}" max="${total}"></progress>
      ${prompt}
      <div class="wrSheet">${full?rows.map(article).join(''):article(rows[rank-1],rank-1)}</div>
      <div class="wrNav">
        ${full?'<button data-do="top">Haut du sujet ↑</button>':`
          <button data-do="prev" ${rank===1?'disabled':''}>← Précédente</button>
          <span aria-live="polite">${rank} / ${total}</span>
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
    if(target.matches('input[type=checkbox]'))write(draftKey(id),Array.from(card.querySelectorAll('input:checked'),x=>x.value).join(','));
  }
  function handleSelect({target}){
    const kind=target.dataset.select;
    if(!kind)return;
    if(kind==='jump')return go(Number(target.value));
    const s=current;
    let id=target.value;
    if(kind==='code'){
      const choices=[...sessions.values()].filter(x=>x.mode===s.mode&&x.code===id);
      id=(choices.find(x=>s.num?x.num===s.num:x.year===s.year)||choices[0]).id;
    }
    mount(s.mode,{session:id});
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
      card.querySelector('.wrStatus').textContent=status(id);
      host().querySelector('[data-select="jump"]').options[n-1].textContent=jumpOptions()[n-1][1];
      if(!host().querySelector('.wrReport').hidden)report();
    }else if(b.dataset.go)go(Number(b.dataset.go));
    else if(what==='prev'||what==='next')go(rank+(what==='next'?1:-1));
    else if(what==='summary'){report();host().querySelector('.wrReport').scrollIntoView({block:'nearest'})}
    else if(what==='top')host().scrollIntoView({block:'start'});
    else if(what==='full'){full=!full;render();if(full&&rank>1)go(rank)}
    else if(what==='show'){
      show=!show;
      host().querySelectorAll('.wrAnswer').forEach(x=>{x.open=show});
      b.setAttribute('aria-pressed',String(show));b.textContent=show?'Masquer':'Réponses';
      if(current.mode==='revision')render();
    }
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
  return {mount,open,resolve,answerHTML,catalogue,journal};
})();
