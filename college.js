/* Lecture continue à partir des fragments de texte déjà présents dans APP_DATA.
 * Le PDF d’utilisateur n’est ni chargé par le navigateur ni publié. */
(function(){
  'use strict';
  if(typeof APP_DATA==='undefined'||!APP_DATA.content)return;
  // Regroup the existing sources without changing the user’s notes or exercise identifiers.
  const content=APP_DATA.content,byChapter={};
  if(content.ch10?.some(([n])=>n===191)){
    const both=[...content.ch10,...content.ch11].sort((a,b)=>a[0]-b[0]);
    content.ch10=both.filter(([n])=>n<191);
    content.ch11=both.filter(([n])=>n>=191);
  }
  const rawPages=new Map(Object.values(content).flat());
  const clean=t=>t.replace(/\u00ad/g,'').replace(/ﬁ/g,'fi').replace(/ﬂ/g,'fl').replace(/\s+/g,' ').trim();
  const running=new Map(),initial=new Set();
  for(const [id,list] of Object.entries(content)){
    byChapter[id]=list.map(([n])=>n);initial.add(list[0][0]);
    for(const [,raw] of list){
      const h=clean(raw.split('\n')[0]);running.set(h,1+(running.get(h)||0));
    }
  }
  function blocks(n){
    const raw=clean((rawPages.get(n)||'').normalize('NFC'));
    const [length,recipe]=window.COLLEGE_LAYOUT?.pages?.[n]||[];
    if(raw.length===length&&recipe)return recipe.map(([kind,...bits])=>[kind,bits.map(a=>{
      if(typeof a==='string')return a;
      const at=Math.floor(a/10000);
      return raw.slice(at,at+a%10000)
    }).join('')]);
    const out=[],lines=(rawPages.get(n)||'').split('\n').map(clean).filter(Boolean);
    if(initial.has(n)&&lines[0]==='CHAPITRE'){
      while(lines.length&&/^(?:CHAPITRE|Connaissances|Gériatrie|\d+)$/.test(lines[0]))lines.shift();
    }
    let lastSize=0;
    for(let i=0;i<lines.length;i++){
      let t=lines[i];
      if(!i&&!initial.has(n)&&(running.get(t)>1||t==='Connaissances'))continue;
      if(/^(?:[▲▼►]|stnioP|Connaissances|CHAPITRE)$/.test(t))continue;
      if(t==='clés')t='Points clés';
      if(/^(?:[IVX]+|[A-Z]|\d+)\.$/.test(t)&&lines[i+1])t+=' '+lines[++i];
      const prev=out.at(-1),first=initial.has(n)&&!out.length;
      let kind=first?'h':/^(?:[IVX]+\. |[A-Z]\. [A-ZÀ-Ü]|ITEM |Points clés|Généralités$|Situations de départ|Items, objectifs|Rang Rubrique|Pour en savoir plus|Références|En pratique$)/.test(t)?'s':
        /^(?:•|▪|■|– |[0-9]{1,3}[.)] |[0-9]{2,3} [A-ZÀ-Ü])/.test(t)?'b':
        /^(?:Encadré|Tableau|Fig\.|Figure) \d/.test(t)?'f':
        /^[ABC] [A-ZÀ-Ü]/.test(t)?'t':'p';
      if(prev&&kind==='p'){
        const moreTitle=prev[0]==='h'&&out.length===1&&i<4&&(!/^[A-ZÀ-Ü]/.test(t)||!/[a-zà-ÿ]$/.test(prev[1]));
        const carry=prev[0]!=='s'&&prev[0]!=='h'&&!/[.!?…:;]$/.test(prev[1])&&
          (lastSize>=58||/^[a-zà-ÿ(,]/.test(t)||prev[1].endsWith('-'));
        if(moreTitle||carry){
          prev[1]+=(prev[1].endsWith('-')?'':' ')+t;
          lastSize=t.length;
          continue;
        }
      }
      out.push([kind,t]);lastSize=t.length;
    }
    return out;
  }
  // Existing practice records preserve the association between each question,
  // vignette and answer, even when the extracted page combined two columns.
  function practice(ch){
    return typeof PRACTICE_DATA!=='undefined'&&Array.isArray(PRACTICE_DATA[ch])?PRACTICE_DATA[ch]:null;
  }
  const sources={
    ch6:['HAS · Fracture de la hanche','https://www.has-sante.fr/jcms/c_2801173/fr/orthogeriatrie-et-fracture-de-la-hanche','Associer le bilan de la chute, la prévention secondaire de fracture et la récupération fonctionnelle.','play:fracture'],
    ch9:['HAS · Parcours cognitif','https://www.has-sante.fr/upload/docs/application/pdf/2018-05/parcours_de_soins_alzheimer.pdf#page=11','Comparer aux capacités antérieures avec un proche. Préciser le retentissement sur les activités complexes et rechercher les causes accessibles au traitement.','play:memory'],
    ch10:['HAS · Épisode dépressif','https://www.has-sante.fr/jcms/c_2800526/fr/depression-adulte-recommandations#page=16','Réévaluer rapidement la sécurité puis mesurer l’efficacité après plusieurs semaines à dose adaptée. Une intolérance précoce ne démontre pas une résistance.','play:resist'],
    ch11:['HAS · Confusion aiguë','https://www.has-sante.fr/jcms/c_819557/fr/','Un changement brutal et fluctuant de l’attention impose un bilan urgent, y compris si un trouble neurocognitif est déjà connu.','play:mixed'],
    ch12:['HAS 2024 · Risque de chute','https://www.has-sante.fr/upload/docs/application/pdf/2024-04/synthese_aps_personnes_agees_a_risque_de_chute.pdf#page=4','Dans le repérage du risque de chute de la HAS en 2024, un Timed Up and Go de plus de 15 secondes est un signal. Ce repère s’utilise après sécurisation, avec les autres critères du parcours.','play:wardfall'],
    ch13:['Assurance Maladie · Plaies chroniques','https://www.ameli.fr/medecin/exercice-liberal/memos/pathologies-rhumatismales/prise-charge-suivi/suivi/suivi-ville-plaies-chroniques','Évaluer la profondeur, les tissus, la vascularisation et les exsudats. Adapter la décharge, la prévention et le pansement.','play:dressing'],
    ch14:['HAS 2021 · Dénutrition après 70 ans','https://www.has-sante.fr/jcms/p_3165944/fr/diagnostic-de-la-denutrition-chez-la-personne-agee','Dès 70 ans, il faut au moins un critère phénotypique et un critère étiologique. Le seuil diagnostique d’IMC est inférieur à 22 kg/m². Une fois le diagnostic établi, une albuminémie ≤ 30 g/L est un critère de sévérité.','play:weight'],
    ch15:['Association française d’urologie · Rétention','https://www.urofrance.org/lafu-academie/formation-du-college/referentiel-du-college-durologie-6eme-edition/chapitre-20-item-347-retention-aigue-durine/','Devant des mictions par petites quantités, penser aussi au regorgement et examiner la région sus-pubienne.','play:p1'],
    ch16:['HAS · Arrêt des benzodiazépines','https://www.has-sante.fr/jcms/c_2038262/fr/arret-des-benzodiazepines-et-autres-agonistes-des-recepteurs-aux-benzodiazepines','Reconstituer les prises réelles, l’indication et la durée. Prévoir une réduction progressive individualisée avec suivi pour une prise chronique.','topic:psy'],
    ch17:['HAS 2024 · Midazolam en soins palliatifs','https://www.has-sante.fr/jcms/p_3527471','Distinguer le traitement de la douleur de la sédation. Préciser l’objectif avec le patient et l’équipe, tracer la décision et surveiller la tolérance.','play:pump']
  };
  const $=id=>document.getElementById(id);
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const rich=t=>window.Pocket?.gloss(t)||escape(t);
  const fold=(title,body)=>`<details class="readDetail"><summary>${escape(title)}</summary>${body}</details>`;
  const scrollToEl=el=>el?.scrollIntoView?.({block:'start',behavior:'instant'});
  function reveal(el){
    const chain=[];
    for(let p=el;p;p=p.parentElement)if(p.tagName==='DETAILS')chain.unshift(p);
    for(const node of chain)node.open=true;
  }
  // Restrict repairs to known OCR breaks so real hyphens and column breaks survive.
  const splices=new Set(('personnes myocardique représentent hospitalisation ototoxiques traitement arthroscanner conventionnelles recommandations découvrir plusieurs diagnostic neurofibrillaires cholinestérase abdominales négation scientifiques Parkinson lipothymies produits délétère nutritionnelle hypogastrique principalement systématique potassium vieillissement importantes bienveillance').split(' '));
  function outline(ch){
    const rows=[];
    for(const n of byChapter[ch])for(const [k,t] of blocks(n)){
      const prev=rows.at(-1),left=prev?.t.match(/(\p{L}+)-$/u),right=t.match(/^(?:• )?(\p{L}+)/u);
      if(left&&right&&splices.has(left[1]+right[1])){
        prev.t=prev.t.slice(0,-1)+t.replace(/^• /,'');continue;
      }
      if(k==='p'&&prev?.k==='p'&&prev.n!==n&&/^[a-zà-ÿ]/.test(t)&&!/[.:;!?-]$/.test(prev.t)){
        prev.t+=' '+t;continue;
      }
      rows.push({k,t,n});
    }
    const meta=[],parts=[];
    let head=-1;
    for(const row of rows){
      const {k,t,n}=row,heading=k==='s'||k==='h';
      if(!parts.length&&!(heading&&/^(I\.\s|Généralités\b)/.test(t))){meta.push(row);continue}
      if(heading)head++;
      // Les cas et encadrés intermédiaires restent dans leur partie.
      // Les chapitres à plusieurs cours recommencent la numérotation romaine.
      const unit=ch==='ch7'||ch==='ch16'&&parts.some(p=>p.topic);
      const topic=heading&&(ch==='ch7'&&(k==='h'&&/^(Coxarthrose|Gonarthrose|Arthrose digitale)/i.test(t)||/^Arthropathies micro/i.test(t))
        ||ch==='ch16'&&/^(Bon usage des psychotr|Savoir quand et comment transf)/i.test(t));
      const keyPoints=/^Points clés/.test(t)&&n>=byChapter[ch].at(-1)-1;
      const example=/^Mises? en situation/.test(t)&&n>=byChapter[ch].at(-1)-2;
      if(!parts.length||heading&&(topic||keyPoints||example||!unit&&/^[IVX]+\.\s/.test(t)&&!(ch==='ch9'&&/^I\. Troubl/.test(t)))){
        parts.push({title:t,n,head,topic,rows:[]});
      }else parts.at(-1).rows.push(row);
    }
    if(!parts.length)parts.push({title:'Lecture',n:byChapter[ch][0],head:0,rows:meta.splice(0)});
    return {parts,meta};
  }
  function paragraphs(t){
    const para=[];
    for(const sentence of t.split(/(?<=[.!?])\s+(?=[A-ZÉÀÈÇÎ])/u)){
      if(!para.length||para.at(-1).length>260)para.push(sentence);
      else para[para.length-1]+=' '+sentence;
    }
    return para.map(p=>`<p>${rich(p)}</p>`).join('');
  }
  function layout(rows){
    let out='',list=false,last=0;
    for(let i=0;i<rows.length;i++){
      const {k,t,n}=rows[i];
      if(list&&k!=='b'){out+='</ul>';list=false}
      if(last!==n&&!list){out+=`<small class="pageMark">p. ${n-26} · PDF ${n}</small>`;last=n}
      const fig=t.match(/^Fig\. (\d+\.\d+)(?!\d)/),tab=t.match(/^Tableau (\d+\.\d+)(?!\d)/);
      if(fig&&typeof buildFigureBlock==='function'){
        const media=buildFigureBlock(fig[1],'');
        if(media){
          out+=`<div class="readMedia" data-figure="${fig[1]}">${media}${fold('Lire la légende du Collège',paragraphs(t))}</div>`;
          continue;
        }
      }
      if(tab&&typeof callRenderFaithfulTable==='function'){
        const html=callRenderFaithfulTable(tab[1]);
        if(html){
          const original=[];
          while(rows[i+1]?.k==='t')original.push(rows[++i].t);
          out+=`<div class="readMedia" data-table="${tab[1]}">${html}${original.length?fold('Transcription du tableau',original.map(x=>`<p>${rich(x)}</p>`).join('')):''}</div>`;
          continue;
        }
      }
      if(k==='b'){
        if(!list)out+='<ul>';
        const line=t.replace(/^[•▪■–]\s*/,'').replace(/^([A-Z]\.) [ABC] (?=[A-ZÀ-Ü])/,'$1 ');
        const numbered=/^(?:\d+[.)]|[A-Z]\.) /.test(line);
        list=true;out+=`<li${numbered?' class="readNumber"':t.startsWith('–')?' class="readIndent"':''}>${line.length>440?paragraphs(line):rich(line)}</li>`;
      }else if(k==='a')out+=fold('Vérifier ma réponse',paragraphs(t));
      else if(k==='h'||k==='s')out+=`<h3>${rich(t)}</h3>`;
      else if(k==='f')out+=`<p class="readingCaption">${rich(t)}</p>`;
      else if(k==='t')out+=`<div class="readingRow">${t.split(' · ').map(x=>'<span>'+rich(x)+'</span>').join('')}</div>`;
      else if(/^[ABC] /.test(t))out+=paragraphs(t.slice(2)).replace('<p>',`<p><i class="col-rank" title="Rang du Collège">${t[0]}</i> `);
      else out+=paragraphs(t);
    }
    return out+(list?'</ul>':'');
  }
  function segments(rows,part){
    const groups=[];
    let size=0;
    for(const row of rows){
      const heading=row.k==='s'||row.k==='h';
      if(!groups.length||heading&&(size>430||size>80&&/^(?:[IVX]+\. |[A-Z]\. |Mises? en situation|Points clés)/.test(row.t))||size>1550&&/^[pfb]$/.test(row.k)){
        groups.push([]);size=0;
      }
      groups.at(-1).push(row);size+=row.t.length;
    }
    return groups.map((group,i)=>{
      const first=group[0],h=/^[hs]$/.test(first.k);
      if(!i&&!h&&groups.length===1)return layout(group);
      const heading=h?first.t:(i?'Suite · p. '+(first.n-26):'L’essentiel');
      return `<details class="readSegment" name="passage-${part}" ${i?'':'open'}><summary>${escape(heading)}</summary>${layout(h?group.slice(1):group)}</details>`;
    }).join('');
  }
  function exercises(ch,questions,cc){
    const key='cursor.'+ch;
    let current=Math.min(questions.length-1,Math.max(0,Number(window.Pocket?.get(key))||0));
    const bank=typeof Training==='undefined'?[]:Training.bank().filter(q=>q.chapter===ch);
    function draw(j){
      const q=questions[j];if(!q)return;
      current=j;window.Pocket?.save(key,j);
      let context=q.vignette;
      for(let k=j-1;!context&&k>=0&&questions[k].label.split(' · ')[0]===q.label.split(' · ')[0];k--)context=questions[k].vignette;
      const card=typeof renderQcmInteractiveCard==='function'?renderQcmInteractiveCard({...q,vignette:context},j):escape(q.stem);
      cc.innerHTML=`<div class="readPractice"><label>Question ${j+1} sur ${questions.length}<select id="colPage">${questions.map((r,i)=>`<option value="${i}" ${i===j?'selected':''}>${escape(r.label)}</option>`).join('')}</select></label>
        ${card}<nav class="pageActions"><button data-move="-1" ${j?'':'disabled'}>‹ Précédente</button>${j+1<questions.length?'<button data-move="1">Suivante →</button>':`<button onclick="Fiches.choose(${+ch.slice(2)})">Fiche méthode →</button>`}</nav></div>`;
      $('colPage').onchange=e=>draw(+e.target.value);
      cc.querySelectorAll?.('[data-move]').forEach(b=>b.onclick=()=>{draw(current+Number(b.dataset.move));scrollToEl(cc)});
      const item=bank.find(x=>x.id===ch+'-'+j),btn=cc.querySelector('.pqcm-reveal');
      if(!item||!btn)return;
      const choices=[...cc.querySelectorAll('.pqcm-check')];
      const picked=()=>choices.flatMap((c,n)=>c.checked?[n]:[]);
      choices.forEach(c=>c.onchange=()=>btn.textContent=picked().length?'Vérifier ma réponse':'Voir la correction');
      btn.onclick=()=>{
        btn.onclick=()=>togglePracticeAnswer('pqcm-'+j);
        const ids=picked(),ok=QuizMode.match(item.right,ids);
        const ans=$('pqcm-'+j+'-ans');
        if(ids.length){
          ans.querySelector('.pqcm-answer-label').textContent=ok?'Bonne réponse':'À revoir';
          if(ok)globalThis.RevisionPath?.award('qcm-'+item.id,5);
          if(!ok&&typeof ErrorJournal!=='undefined')ErrorJournal.addEntry({source:'qcm-304',qid:item.id,category:'Collège',chapter:ch,type:'qcm',question:(context?context+'\n':'')+item.question,userAnswer:ids.map(i=>item.options[i]).join(' • '),correctAnswer:item.right.map(i=>item.options[i]).join(' • '),reasonNote:item.why});
        }
        choices.forEach((c,n)=>{
          c.disabled=true;
          if(item.right.includes(n)||c.checked)c.closest('label').classList.add(item.right.includes(n)?'correctPick':'wrongPick');
        });
        btn.onclick();
      };
    }
    draw(current);updateReaderStatus(cc,true);
  }
  function view(ch,cc){
    const controls=$('collegeControls'),ns=byChapter[ch];
    if(!controls||!ns)return false;
    const pk=window.Pocket,questions=practice(ch),n=Number(ch.slice(2));
    $('vCh')?.classList.toggle('is-college',true);
    cc.classList.toggle('college-flow',true);
    cc.classList.remove('study-reader','practice-reader','dense-mode');
    cc.classList.toggle('pCream',pk?.get('cream')==='1');
    controls.innerHTML='';
    if(questions){exercises(ch,questions,cc);return true}
    const {parts,meta}=outline(ch),key='part.'+ch;
    const old=Number(pk?.get('cursor.'+ch))||0;
    let part=Math.max(0,Math.min(parts.length-1,Number(pk?.get(key)??parts.findLastIndex(p=>p.head<=old))||0));
    const ref=sources[ch],card=window.Fiches?.cards[n-1];
    const head=card?`<section class="readLead">${Fiches.recall(n,'Avant de lire')}</section>`:'';
    cc.innerHTML=head+`<div class="readPlan"><button type="button" id="readIndex">Plan · ${part+1} / ${parts.length}</button><span id="passageProgress" role="status"></span><button type="button" id="readFold">Tout replier</button><button type="button" id="readLook" aria-label="Confort de lecture">Aa</button></div>`+
      parts.map(({n:page,title,rows},i)=>{
        const mins=Math.max(1,Math.round(rows.reduce((w,r)=>w+r.t.split(/\s+/).length,0)/200));
        return `<details class="readPart" data-part="${i}" name="chapter-${ch}" ${i===part?'open':''}><summary><span>${escape(title)}</span><small>p. ${page-26} · ${mins} min</small></summary><section class="readBody">${segments(rows,i)}
          ${i<parts.length-1?`<button class="nextRead" data-jump="${i+1}">Lu · partie suivante →</button>`:`<button class="nextRead" onclick="Fiches.choose(${n})">Lu · réviser avec la fiche →</button>`}</section></details>`;
      }).join('')+
      (ref?`<aside class="readSource"><b>${escape(ref[0])}</b>${paragraphs(ref[2])}<a href="${escape(ref[1])}" target="_blank" rel="noopener noreferrer">Consulter la source ↗</a></aside>`:'')+
      (meta.length?fold('Objectifs et plan du Collège',layout(meta)):'')+
      (pk?`<nav class="pageActions"><button onclick="Fiches.choose(${n})">Fiche ${n}</button><a href="neurogarde/index.html#play:${pk.guide[n-1][3]}">Cas clinique 3D →</a></nav>`:'');
    updateReaderStatus(cc,false);
    if(!pk)return true;
    const items=[...cc.querySelectorAll('.readPart')],close=$('readFold'),index=$('readIndex');
    const total=items.reduce((sum,item)=>sum+Math.max(1,item.querySelectorAll('.readSegment').length),0);
    function countRead(){
      const count=items.reduce((n,p)=>n+(p.classList.contains('partRead')?1:0)+p.querySelectorAll('.readDone').length,0);
      const info=$('passageProgress');
      info.textContent=count+' / '+total;
      info.setAttribute('aria-label',count+' passages lus sur '+total);
      info.title='Passages lus';
      cc.style.setProperty('--passage-pct',count/total*100+'%');
      pk.save('total.'+ch,total);
    }
    function refresh(){
      const i=items.findIndex(p=>p.open);
      if(i>=0){part=i;pk.save(key,i)}
      close.textContent=i<0?'Reprendre':'Tout replier';
      index.textContent='Plan · '+(part+1)+' / '+items.length;
    }
    function focusPart(i,subIndex){
      const segment=items[i]?.querySelectorAll('.readSegment')[subIndex];
      if(segment){segment.open=true;pk.save('segment.'+ch+'.'+i,subIndex);scrollToEl(segment)}
      else scrollToEl(items[i]);
    }
    function jump(i,subIndex){
      if(!items[i])return;
      items.forEach((el,j)=>el.open=i===j);
      const segments=items[i].querySelectorAll('.readSegment');
      if(segments.length){
        const saved=Number(pk.get('segment.'+ch+'.'+i));
        const active=Number.isInteger(subIndex)&&segments[subIndex]?subIndex:segments[saved]?saved:0;
        segments.forEach((el,k)=>el.open=k===active);
      }
      refresh();focusPart(i,subIndex);
    }
    for(const [i,p] of items.entries()){
      const segs=[...p.querySelectorAll('.readSegment')],posKey='segment.'+ch+'.'+i;
      const saved=Number(pk.get(posKey));
      if(i===part&&saved>0&&segs[saved]){
        segs[0].open=false;segs[saved].open=true;
      }
      function mark(j){
        let completed;
        try{completed=new Set(JSON.parse(pk.get('done.'+ch)||'[]'))}catch{completed=new Set()}
        const uid=i+'.'+j;
        if(!completed.has(uid)){
          completed.add(uid);
          pk.save('done.'+ch,JSON.stringify([...completed]));
          pk.save('count.'+ch,completed.size);
          globalThis.RevisionPath?.award('lecture-'+ch+'-'+uid,1);
        }
        if(segs[j])segs[j].classList.add('readDone');
        else p.classList.add('partRead');
        countRead();
      }
      let prior=[];
      try{prior=JSON.parse(pk.get('done.'+ch)||'[]')}catch{}
      if(!segs.length&&Array.isArray(prior)&&prior.includes(i+'.0'))p.classList.add('partRead');
      segs.forEach((segment,j)=>{
        if(Array.isArray(prior)&&prior.includes(i+'.'+j))segment.classList.add('readDone');
        segment.ontoggle=()=>{if(segment.open&&p.open){
          pk.save(posKey,j);
          segs.forEach((other,k)=>{if(j!==k)other.open=false});
        }};
        segment.querySelector('summary').onclick=ev=>{
          if(!segment.open){ev.preventDefault();jump(i,j)}
        };
        if(j===segs.length-1)return;
        const next=document.createElement('button');next.type='button';next.className='readAhead';
        next.innerHTML=`<span>${j+1} / ${segs.length}</span> Lu · passage suivant →`;
        next.onclick=()=>{
          mark(j);segment.open=false;
          focusPart(i,j+1);pk.save(posKey,j+1);
          segs[j+1].querySelector('summary').focus({preventScroll:true});
        };
        segment.append(next);
      });
      const end=p.querySelector('.nextRead');
      if(segs.length)segs.at(-1).append(end);
      end?.addEventListener('click',()=>mark(Math.max(0,segs.length-1)));
      p.ontoggle=refresh;
      p.firstElementChild.onclick=ev=>{ev.preventDefault();if(p.open){p.open=false;refresh()}else jump(i)};
    }
    countRead();
    cc.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>jump(+b.dataset.jump));
    close.onclick=()=>{
      if(!items.some(x=>x.open)){jump(part,Number(pk.get('segment.'+ch+'.'+part))||0);return}
      for(const x of cc.querySelectorAll('details:not(.readSegment)'))x.open=false;
      refresh();scrollToEl(cc);
    };
    index.onclick=()=>{
      const d=pk.show('Plan du chapitre',`<input type="search" aria-label="Rechercher une partie" placeholder="Chercher dans le chapitre…"><div class="pList">${items.map((item,i)=>`<button data-go="${i}" aria-current="${i===part}"><span>${i+1}</span>${escape(parts[i].title)}</button>`+Array.from(item.querySelectorAll('.readSegment>summary'),(h,j)=>`<button class="subJump" data-go="${i}" data-sub="${j}">${escape(h.textContent)}</button>`).join('')).join('')}</div>`);
      const entries=[...d.querySelectorAll('[data-go]')].map(button=>{
        const item=items[+button.dataset.go];
        const node=button.classList.contains('subJump')?item.querySelectorAll('.readSegment')[+button.dataset.sub]:item;
        const searchable=node===item&&node.querySelector('.readSegment')?button.textContent:node.textContent;
        return [button,pk.normal(searchable)];
      });
      d.querySelector('input').oninput=e=>{
        const terms=pk.normal(e.target.value.trim()).split(/\s+/);
        for(const [button,body] of entries)button.hidden=!terms.every(term=>body.includes(term));
      };
      d.querySelector('.pList').onclick=e=>{
        const b=e.target.closest('button');if(!b)return;
        d.close();jump(+b.dataset.go,b.dataset.sub==null?undefined:+b.dataset.sub);
      };
    };
    if(part>0||Number(pk.get('segment.'+ch+'.'+part))>0){
      const resume=Number(pk.get('segment.'+ch+'.'+part))||undefined;
      requestAnimationFrame(()=>{if(items[part]?.isConnected&&items[part].open&&S.view==='ch')focusPart(part,resume)});
    }
    $('readLook').onclick=()=>{
      const d=pk.show('Confort de lecture','<p>Taille des caractères</p><div class="pSet"><button data-size="-1">A−</button><button data-size="1">A+</button></div><div class="pSet"><button data-paper>Fond crème</button><button data-pages>Pages du livre</button></div>');
      d.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{adjustReaderText(+b.dataset.size);d.close()});
      d.querySelector('[data-paper]').onclick=()=>{pk.save('cream',cc.classList.toggle('pCream')?'1':'0');d.close()};
      d.querySelector('[data-pages]').onclick=()=>{cc.classList.toggle('pPages');d.close()};
    };
    return true;
  }
  function attach(){
    const guided=window.renderChapterContent;
    if(typeof guided!=='function'||guided.college)return;
    const dispatch=function(){
      const cc=$('chContent');
      if(cc&&S.ch&&view(S.ch,cc))return;
      return guided();
    };
    dispatch.college=true;
    window.renderChapterContent=dispatch;
  }
  window.collegeReader={view,blocks,byChapter,practice,attach,outline,reveal,sources};
})();
