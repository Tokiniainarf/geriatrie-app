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
  function exercises(ch,questions,cc){
    const menu=questions.map((q,i)=>`<option value="${i}">${escape(q.label)}</option>`).join('');
    cc.innerHTML=`<div class="col-guide"><b>CNEG · 5ᵉ édition · Entraînement</b><label>Choisir une question<select id="colPage">${menu}</select></label><small>La réponse reste masquée jusqu’à ton clic. Pour répondre avec les boutons, choisis « Figures et activités ».</small></div>`+
      questions.map((q,i)=>`<article class="col-sheet" id="col-ex-${i}"><div class="col-page"><b>${escape(q.label)}</b><span>${escape(q.selection||q.type)}</span></div>${q.vignette?'<p>'+escape(q.vignette)+'</p>':''}${q.figureId?'<p class="col-f">Illustration à consulter dans « Figures et activités ».</p>':''}<h3>${escape(q.stem)}</h3>${q.options.map(o=>'<p class="col-b">'+escape(o.letter)+'. '+escape(o.text)+'</p>').join('')}<details class="col-answer"><summary>Voir le corrigé du manuel</summary><p>${escape(q.answer)}</p></details></article>`).join('')+'<button type="button" class="col-top">↑ Choisir une autre question</button>';
    $('colPage').onchange=e=>$('col-ex-'+e.target.value)?.scrollIntoView({block:'start'});
    cc.querySelector('.col-top').onclick=()=>$('collegeControls').scrollIntoView({block:'start'});
    updateReaderStatus(cc,true);
    const label=$('readerStatus')?.querySelector('strong');
    if(label)label.textContent='Collège · '+questions.length+' questions';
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
  let mode='college';
  try{if(localStorage.getItem('g_manual_view')==='study')mode='study'}catch{}
  const $=id=>document.getElementById(id);
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function article(n,items){
    let out='';
    for(const [kind,text] of items){
      const t=escape(text);
      if(kind==='h'||kind==='s')out+='<h3>'+t+'</h3>';
      else if(kind==='a')out+='<details class="col-answer"><summary>Voir la réponse du Collège</summary><p>'+t+'</p></details>';
      else{
        const rank=kind!=='b'&&/^[ABC] /.test(t)?'<i class="col-rank" title="Rang du Collège">'+t[0]+'</i> ':'';
        out+='<p class="col-'+kind+'">'+rank+(rank?t.slice(2):t)+'</p>';
      }
    }
    return `<article id="col-${n}" class="col-sheet"><div class="col-page"><b>p. ${n-26}</b><span>PDF ${n}</span></div>${out}</article>`;
  }
  function view(ch,cc){
    const controls=$('collegeControls'),ns=byChapter[ch];
    if(!controls||!ns)return false;
    const questions=practice(ch);
    const series=questions?[]:ns.map(n=>blocks(n));
    const ok=series.every(rows=>rows&&rows.length);
    const reading=mode==='college'&&ok;
    controls.innerHTML=`<div class="col-tabs"><button type="button" aria-pressed="${reading}" data-reading="college" ${ok?'':'disabled'}>Lecture du Collège</button><button type="button" data-reading="study" aria-pressed="${!reading}">Figures et activités</button></div>${ok?'':'<p>La mise en page ne correspond pas à cette version du texte. Vue interactive conservée.</p>'}`;
    controls.querySelectorAll('button[data-reading]').forEach(button=>button.onclick=()=>{
      mode=button.dataset.reading;
      try{localStorage.setItem('g_manual_view',mode)}catch{}
      renderChapterContent();
      controls.scrollIntoView({block:'start'});
    });
    const holder=$('vCh');
    holder?.classList.toggle('is-college',reading);
    cc.classList.toggle('college-flow',reading);
    window.Pocket?.resetReader();
    if(!reading)return false;
    cc.classList.remove('study-reader','practice-reader','dense-mode');
    if(questions){exercises(ch,questions,cc);window.Pocket?.reader(cc,ch,questions);return true}
    const ref=sources[ch];
    const source=ref?`<aside class="col-practice"><details><summary>Repère clinique · ${ref[0]}</summary><p>${ref[2]}</p><a href="${ref[1]}" target="_blank" rel="noopener noreferrer">Consulter la source ↗</a></details><a class="col-play" href="neurogarde/index.html#${ref[3]}">M’entraîner en 3D →</a></aside>`:'';
    const options=ns.map((n,j)=>{
      const h=series[j].find(([k])=>k==='s'||k==='h')?.[1]||'';
      return `<option value="${n}">p. ${n-26} · PDF ${n}${h?' — '+escape(h.slice(0,66)):''}</option>`;
    }).join('');
    cc.innerHTML=`<div class="col-guide"><b>CNEG · 5ᵉ édition · 2021</b><label>Aller à la page<select id="colPage">${options}</select></label><small>Texte de l’application remis en page. Pour un tableau complexe ou une figure, vérifie aussi la page indiquée dans ton PDF.</small></div>${source}${series.map((rows,i)=>article(ns[i],rows)).join('')}<button type="button" class="col-top">↑ Choisir une autre page</button>`;
    const scroll=n=>$('col-'+n)?.scrollIntoView({block:'start'});
    $('colPage').onchange=e=>scroll(e.target.value);
    cc.querySelector('.col-top').onclick=()=>controls.scrollIntoView({block:'start'});
    updateReaderStatus(cc,false);
    const label=$('readerStatus')?.querySelector('strong');
    if(label)label.textContent='Collège · p. '+(ns[0]-26)+' à '+(ns.at(-1)-26);
    window.Pocket?.reader(cc,ch,null,ref);
    return true;
  }
  // Install after the main reader has loaded. Keep its rendering for the activity tab.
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
  window.collegeReader={view,blocks,byChapter,practice,attach};
})();
