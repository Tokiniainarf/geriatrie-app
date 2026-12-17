/* ═══════════════════════════════════════════════════════════════
   Full-text Search — Search across all app content
   ═══════════════════════════════════════════════════════════════ */

const AppSearch = (() => {
  let allContent = [],drugCount=0;

  function normalize(s) {
    return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g,'oe').replace(/[’'–—-]/g,' ');
  }

  function stripHtml(s) {
    return String(s||'').replace(/<\/?[a-z][^>]*>/gi,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
  }

  function closeSearch() {
    document.getElementById('searchBar')?.classList.remove('open');
    const c = document.getElementById('searchResults');
    if (c) c.style.display = 'none';
  }

  function navAnnalesFocus(id) {
    closeSearch();
    sw('annales');
    switchAnnalesMode('annales');
    const card=[...document.querySelectorAll('#annalesContent [data-case]')].find(x=>x.dataset.case===String(id));
    if(!card)return;
    const group=card.closest('.ann-year-group');
    group?.classList.add('open');
    group?.querySelector('button').setAttribute('aria-expanded','true');
    card.open=true;
    card.scrollIntoView({block:'start'});
  }

  function navProtoSearch(id) {
    navView('proto');
    const input=document.getElementById('protoSearch');
    const row=window._protocoles?.find(p=>p.id===id);
    if(!input||!row)return;
    input.value=row.titre;
    window.filterProto();
    const card=document.getElementById('pe-'+id);
    if(!card)return;
    card.open=true;
    card.querySelector('summary')?.focus({preventScroll:true});
    card.scrollIntoView({block:'start'});
  }

  function navEpisode(pod) {
    navView('podcasts');
    window.Podcasts?.reset();
    const card=document.getElementById('pod-card-'+pod.id);
    // Afficher les notes sans interrompre une autre écoute.
    const notes=card?.querySelector('details');
    if(notes)notes.open=true;
    card?.querySelector('button')?.focus({preventScroll:true});
    card?.scrollIntoView({block:'center'});
  }

  function navSlides(id) {
    navView('presentations');
    if(id)window.NotebookUI?.open(id);
  }

  function navDictTerm(term) {
    closeSearch();
    if (typeof sw === 'function') sw('dict');
    setTimeout(() => {
      if (typeof dictFocusTerm === 'function') dictFocusTerm(term);
    }, 200);
  }

  function navChapter(chId) {
    closeSearch();
    if (typeof showCh === 'function') showCh(chId);
  }

  function navView(view) {
    closeSearch();
    if (typeof sw === 'function') sw(view);
  }

  function openDetailModal(item) {
    closeSearch();
    let modal = document.getElementById('appSearchDetailModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'appSearchDetailModal';
      modal.className = 'concept-modal';
      modal.innerHTML = `
        <div class="concept-pan app-search-detail-pan">
          <div class="concept-hdr">
            <h3 id="appSearchDetailTitle"></h3>
            <button type="button" onclick="AppSearch.closeDetail()">Fermer</button>
          </div>
          <div class="concept-body" id="appSearchDetailBody"></div>
        </div>`;
      modal.addEventListener('click', e => {
        if (e.target === modal) AppSearch.closeDetail();
      });
      document.body.appendChild(modal);
    }
    const labels = typeLabels[item.type] || { badge: item.type, view: 'Contenu' };
    document.getElementById('appSearchDetailTitle').textContent = item.title;
    const body = document.getElementById('appSearchDetailBody');
    body.innerHTML = `
      <p class="search-detail-badge">${esc(labels.badge)}</p>
      <p class="search-detail-view">Voir : ${esc(labels.view)}</p>
      <div class="search-detail-text">${esc(item.detailText || item.text || '').replace(/\n/g, '<br>')}</div>`;
    modal.classList.add('open');
    modal.style.display = 'flex';
  }

  function tableauxToText(tc) {
    const parts = [tc.titre, tc.notes || ''];
    (tc.colonnes || []).forEach(c => parts.push(c));
    (tc.lignes || []).forEach(l => parts.push((l.cellules || []).join(' ')));
    return parts.join(' ');
  }

  function makeSnippet(text, qWords, maxLen = 140) {
    const raw = stripHtml(text).replace(/\s+/g, ' ').trim();
    if (!raw) return '';
    const norm = normalize(raw);
    let pos = -1;
    for (const w of qWords) {
      const i = norm.indexOf(w);
      if (i >= 0 && (pos < 0 || i < pos)) pos = i;
    }
    let excerpt;
    if (pos < 0) {
      excerpt = raw.slice(0, maxLen);
    } else {
      const start = Math.max(0, pos - 35);
      excerpt = (start > 0 ? '…' : '') + raw.slice(start, start + maxLen);
    }
    if (excerpt.length < raw.length && !excerpt.endsWith('…')) excerpt += '…';
    return excerpt;
  }

  const typeLabels = {
    chapter: { badge: '📖 Chapitre', view: 'Lecture' },
    flashcard: { badge: 'Carte', view: 'Flashcards' },
    synthesis: { badge: 'Fiche', view: 'Révision EVC' },
    annale: { badge: 'Écrit', view: 'Exercices EVC' },
    mega: { badge: '🏥 Cas clinique', view: 'Annales EVC' },
    protocol: {badge:'Conduite à tenir',view:'Protocoles'},
    podcast: {badge:'Podcast',view:'Épisodes'},
    presentation: {badge:'Présentation',view:'Révision EVC'},
    archive: {badge:'Diaporama original',view:'Non actualisé'},
    route: {badge:'Accès direct',view:'Application'},
    concept: { badge: '🔗 Concept', view: 'Chapitre' },
    question_vive: { badge: '💬 Question vive', view: 'Référence EVC' },
    parole_expert: { badge: '🎓 Expert', view: 'Citations' },
    tableau: { badge: '📊 Tableau', view: 'Synthèse' },
    reference: { badge: '📘 Référence', view: 'Protocoles / référence' },
    score_urgence: { badge: '⚡ Score urgence', view: 'Garde' },
    score_geriatrie: { badge: '📏 Score gériatrie', view: 'Chapitre' },
    formule: { badge: '🔢 Formule', view: 'Calculs' },
    examen: { badge: '🧪 Examen', view: 'Bilan' },
    medicament: { badge: 'Médicament', view: 'Médicaments' },
    item_evc: { badge: '📌 ITEM EVC', view: 'Chapitre ITEM' },
    vocabulaire: { badge: '📖 Vocabulaire', view: 'Dictionnaire' },
    accompagnant: { badge: '🤝 Accompagnant', view: 'Guide entourage' },
    checklist: { badge: '✅ Checklist', view: 'Garde' }
  };

  function ensureSearchStyles() {
    if (document.getElementById('appSearchExtraStyles')) return;
    const s = document.createElement('style');
    s.id = 'appSearchExtraStyles';
    s.textContent = `
.search-result-rich { flex-direction: column; align-items: stretch; gap: 4px; }
.search-result-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.search-type-badge { background: var(--accent-soft, #e0f2fe); color: var(--accent, #0891b2); padding: 2px 8px; border-radius: 6px; font-size: .68rem; }
.search-view-hint { font-size: .65rem; color: var(--text3, #94a3b8); flex-shrink: 0; }
.search-result-rich .search-title { white-space: normal; line-height: 1.25; }
.search-snippet { font-size: .78rem; color: var(--text3, #64748b); line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.search-highlight { outline: 2px solid var(--accent, #0891b2); outline-offset: 2px; }
.search-detail-badge { font-weight: 600; margin-bottom: 8px; }
.search-detail-view { font-size: .85rem; color: var(--text3); margin-bottom: 12px; }
.search-detail-text { font-size: .9rem; line-height: 1.5; white-space: pre-wrap; }
#appSearchDetailModal.open { display: flex !important; align-items: center; justify-content: center; }
`;
    document.head.appendChild(s);
  }

  function buildIndex() {
    ensureSearchStyles();
    allContent = [];

    // Chapters content
    if (typeof APP_DATA !== 'undefined') {
      APP_DATA.chapters.forEach(ch => {
        const pages = APP_DATA.content[ch.id] || [];
        const text = pages.map(p => p[1]).join(' ');
        allContent.push({ type: 'chapter', id: ch.id, title: ch.t, text, view: 'ch', link: () => navChapter(ch.id) });
      });
    }

    // Flashcards
    const allFlash = [];
    if (typeof FLASHCARDS !== 'undefined') allFlash.push(...FLASHCARDS);
    if (typeof FLASHCARDS_A !== 'undefined') allFlash.push(...FLASHCARDS_A);
    if (typeof FLASHCARDS_B !== 'undefined') allFlash.push(...FLASHCARDS_B);
    if (typeof FLASHCARDS_C !== 'undefined') allFlash.push(...FLASHCARDS_C);
    if (typeof FLASHCARDS_MEMOS !== 'undefined') allFlash.push(...FLASHCARDS_MEMOS);
    if (typeof FLASHCARDS_EXPANDED !== 'undefined') allFlash.push(...FLASHCARDS_EXPANDED);
    if (typeof MEGA_FLASHCARDS !== 'undefined') allFlash.push(...MEGA_FLASHCARDS);
    if (typeof MEGA_FLASHCARDS_2 !== 'undefined') allFlash.push(...MEGA_FLASHCARDS_2);
    if (typeof MEGA_FLASHCARDS_3 !== 'undefined') allFlash.push(...MEGA_FLASHCARDS_3);
    if (typeof MEGA_FLASHCARDS_4 !== 'undefined') allFlash.push(...MEGA_FLASHCARDS_4);
    if (typeof MEGA_FLASHCARDS_5 !== 'undefined') allFlash.push(...MEGA_FLASHCARDS_5);
    if (typeof MEGA_FLASHCARDS_6 !== 'undefined') allFlash.push(...MEGA_FLASHCARDS_6);
    if (typeof MEGA_FLASHCARDS_7 !== 'undefined') allFlash.push(...MEGA_FLASHCARDS_7);
    if (typeof MEGA_FLASHCARDS_8 !== 'undefined') allFlash.push(...MEGA_FLASHCARDS_8);
    if (typeof MEGA_FLASHCARDS_9 !== 'undefined') allFlash.push(...MEGA_FLASHCARDS_9);
    if (typeof MEGA_FLASHCARDS_10 !== 'undefined') allFlash.push(...MEGA_FLASHCARDS_10);
    if (typeof EVC_FLASHCARDS !== 'undefined') allFlash.push(...EVC_FLASHCARDS);
    allFlash.forEach(fc => {
      allContent.push({ type: 'flashcard', id: 'fc-' + fc.id, title: fc.question, text: fc.question + ' ' + fc.answer, view: 'flash', link: () => { closeSearch(); openStudyCard(fc) } });
    });

    // Les deux banques de synthèses réutilisent les mêmes fiches.
    const sheets=typeof SYNTHESIS!=='undefined'?SYNTHESIS:[];
    const expanded=typeof SYNTHESIS_EXPANDED!=='undefined'?SYNTHESIS_EXPANDED:[];
    const seen=new Set();
    for(const bank of [sheets,expanded])bank.forEach((syn,i)=>{
      const n=Number(String(syn.id||'').match(/^syn-(\d+)$/)?.[1]||i+1);
      if(seen.has(n)||!window.Fiches?.cards[n-1])return;
      seen.add(n);
      const text=(syn.sections||[]).map(s=>[s.title,...(s.points||[stripHtml(s.content)])].join(' ')).join(' ');
      const tags=n===9?'MCI Mild Cognitive Impairment TNC trouble cognitif léger':'';
      allContent.push({type:'synthesis',id:'syn-'+n,title:syn.title,text,
        tags:'fiche fiches synthèse synthèses chapitre '+n+' '+tags,
        view:'synth',link:()=>{closeSearch();Fiches.choose(n)}});
    });
    const addRoute=(id,title,text,tags,link)=>allContent.push({type:'route',id,title,text,tags,view:id,link});
    addRoute('feed','Feed','Cartes du jour et révision rapide','fil du jour cartes du jour reels',()=>navView('feed'));
    addRoute('presentations','Présentations','Révisions EVC et diaporamas d’origine','diaporamas slides notebooklm',()=>navSlides());
    addRoute('podcasts','Podcasts','Épisodes, favoris et reprise de lecture','audio écouter',()=>navView('podcasts'));
    addRoute('proto','Protocoles','Conduites à tenir par situation ou par médicament','cat devant',()=>navView('proto'));
    addRoute('meds','Médicaments','Recherche par molécule ou nom commercial','dci pharmacologie',()=>navView('meds'));
    if(typeof PODCASTS_DATA!=='undefined')for(const pod of PODCASTS_DATA){
      const n=Number(String(pod.chapter).replace('ch',''));
      allContent.push({type:'podcast',id:pod.id,title:pod.title,
        text:[pod.summary,...(pod.keyPoints||[])].join(' '),
        tags:['podcast podcasts épisode écouter audio chapitre',n,pod.chapterTitle,...(pod.tags||[])].join(' '),
        view:'podcasts',link:()=>navEpisode(pod)});
    }
    const notebook=window.NotebookUI;
    for(const deck of [...(notebook?.revisions?.()||[]),...(notebook?.list?.()||[])]){
      const active=!!deck.slides;
      const section=deck.n?'Chapitre '+deck.n:'Transversal';
      allContent.push({type:active?'presentation':'archive',id:deck.id,title:deck.title,
        text:active?deck.guide?.objectif||section+' · '+deck.pageCount+' diapositives':'Original NotebookLM · '+section,
        tags:['présentations diaporamas slides',section.toLowerCase(),deck.keywords].join(' '),
        view:'presentations',link:()=>navSlides(deck.id)});
    }
    if(window.EvcAnnals){
      for(const row of EvcAnnals.catalogue()){
        allContent.push({type:'annale',id:'written-'+row.id,title:row.title,text:row.text,tags:row.tags,view:'annales',
          link:()=>{closeSearch();EvcAnnals.open(row.session,row.index)}});
      }
    }
    if(typeof availableAnnales==='function')for(const a of availableAnnales()){
      const id=a._src+'-'+a.id, title=a.title||a.titre||a.situation||a.cas||a.case||a.patient||'Cas clinique';
      const text=a.questions.map(q=>(q.q||q.question)+' '+(q.a||q.answer)).join(' ');
      allContent.push({type:'annale',id,title:title.slice(0,75),text:[title,a.situation||a.cas||a.case||a.patient,text].join(' '),view:'annales',link:()=>navAnnalesFocus(id)});
    }
    // Les entrées cliniques doivent ouvrir la conduite elle-même, jamais une
    // ancienne collection de recommandations sans destination.
    const protocols=typeof PROTOCOLES_HAS_OFFICIELS!=='undefined'?[...PROTOCOLES_HAS_OFFICIELS]:[];
    if(typeof PROTOCOLES_URGENCE!=='undefined')protocols.push(...PROTOCOLES_URGENCE.filter(p=>p.sourceUrl?.startsWith('https://')));
    if(typeof FICHES_GARDE!=='undefined')protocols.push(...FICHES_GARDE.filter(p=>['garde-1','garde-2','garde-3'].includes(p.id)));
    const synonyms={'proto-avc':'avc ait déficit neurologique','proto-idm':'idm douleur thoracique','proto-oap':'oap dyspnée','proto-tvp':'tvp phlébite'};
    for(const p of protocols){
      const text=[p.scope,...(p.steps||p.checklist||[])].join(' ');
      const tags=['protocoles CAT devant conduite à tenir',p.kind?'HAS':'',p.category,p.keywords,synonyms[p.id],...(p.drugs||[]),...(p.tags||[])].join(' ');
      allContent.push({type:'protocol',id:p.id,title:p.title,text,tags,view:'proto',link:()=>navProtoSearch(p.id)});
    }

    // Concepts
    if (typeof CONCEPT_MAP !== 'undefined') {
      Object.entries(CONCEPT_MAP).forEach(([term, info]) => {
        allContent.push({ type: 'concept', id: 'c-' + term, title: term, text: term, view: 'ch', link: () => { closeSearch(); navigateToConcept(info.ch, info.search); } });
      });
    }

    // QUESTIONS_VIVES
    if (typeof QUESTIONS_VIVES !== 'undefined') {
      QUESTIONS_VIVES.forEach(qv => {
        const body = [qv.theme, qv.question, qv.reponse, qv.source].join(' ');
        allContent.push({
          type: 'question_vive',
          id: qv.id,
          title: (qv.theme ? qv.theme + ' — ' : '') + (qv.question || ''),
          text: body,
          detailText: qv.reponse || body,
          view: 'reference',
          link: () => openDetailModal(allContent.find(c => c.type === 'question_vive' && c.id === qv.id) || { type: 'question_vive', title: qv.question, text: body, detailText: qv.reponse })
        });
      });
    }

    // PAROLES_EXPERTS
    if (typeof PAROLES_EXPERTS !== 'undefined') {
      PAROLES_EXPERTS.forEach(pe => {
        const body = [pe.auteur, pe.specialite, pe.citation, pe.contexte].join(' ');
        allContent.push({
          type: 'parole_expert',
          id: pe.id,
          title: (pe.auteur || 'Expert') + ' — ' + (pe.citation || '').slice(0, 72),
          text: body,
          detailText: body,
          view: 'feed',
          link: () => openDetailModal({type:'parole_expert',title:pe.auteur||'Citation',detailText:body})
        });
      });
    }

    // TABLEAUX_COMPARATIFS
    if (typeof TABLEAUX_COMPARATIFS !== 'undefined') {
      TABLEAUX_COMPARATIFS.forEach(tc => {
        const body = tableauxToText(tc);
        allContent.push({
          type: 'tableau',
          id: tc.id,
          title: tc.titre || tc.id,
          text: body,
          detailText: body,
          view: 'synth',
          link: () => { navView('synth'); openDetailModal(allContent.find(c => c.type === 'tableau' && c.id === tc.id) || { type: 'tableau', title: tc.titre, text: body }); }
        });
      });
    }

    // Only the validated score cards from the legacy clinical reference are
    // searchable. Its old dose/protocol snippets were generic, not patient-
    // specific, and duplicated the dedicated Calculators/Protocols modules.
    if (typeof CLINICAL_REFERENCE !== 'undefined') {
      CLINICAL_REFERENCE.filter(cr => cr.category === 'Scores').forEach(cr => {
        const body = [cr.category, cr.title, cr.content, (cr.tags || []).join(' ')].join(' ');
        allContent.push({
          type: 'reference',
          id: cr.id,
          title: (cr.category ? cr.category + ' — ' : '') + (cr.title || ''),
          text: body,
          detailText: cr.content || body,
          view: 'reference',
          link: () => openDetailModal(allContent.find(c => c.type === 'reference' && c.id === cr.id) || { type: 'reference', title: cr.title, text: body, detailText: cr.content })
        });
      });
    }

    // SCORES_URGENCE
    if (typeof SCORES_URGENCE !== 'undefined') {
      SCORES_URGENCE.forEach(su => {
        const body = [su.nom, su.items, su.seuils, su.utilisation].join(' ');
        allContent.push({
          type: 'score_urgence',
          id: su.id,
          title: su.nom || su.id,
          text: body,
          detailText: body,
          view: 'garde',
          link: () => openDetailModal(allContent.find(c => c.type === 'score_urgence' && c.id === su.id) || { type: 'score_urgence', title: su.nom, text: body })
        });
      });
    }

    // SCORES_GERIATRIE
    if (typeof SCORES_GERIATRIE !== 'undefined') {
      SCORES_GERIATRIE.forEach(sg => {
        const body = [sg.nom, sg.description, sg.items, sg.seuils, sg.duree, sg.fiabilite].join(' ');
        allContent.push({
          type: 'score_geriatrie',
          id: sg.id,
          title: sg.nom || sg.id,
          text: body,
          detailText: body,
          view: 'ch',
          link: () => (sg.chapitre ? navChapter(sg.chapitre) : openDetailModal(allContent.find(c => c.type === 'score_geriatrie' && c.id === sg.id) || { type: 'score_geriatrie', title: sg.nom, text: body }))
        });
      });
    }

    // FORMULES_GERIATRIE
    if (typeof FORMULES_GERIATRIE !== 'undefined') {
      FORMULES_GERIATRIE.forEach(f => {
        const body = [f.nom, f.formule, f.utilisation, f.unites, f.seuils].join(' ');
        allContent.push({
          type: 'formule',
          id: f.id,
          title: f.nom || f.id,
          text: body,
          detailText: body,
          view: 'reference',
          link: () => openDetailModal(allContent.find(c => c.type === 'formule' && c.id === f.id) || { type: 'formule', title: f.nom, text: body })
        });
      });
    }

    // EXAMENS_GUIDE
    if (typeof EXAMENS_GUIDE !== 'undefined') {
      EXAMENS_GUIDE.forEach(ex => {
        const body = [ex.nom, ex.indication, (ex.parametres || []).join(' '), ex.interpretation].join(' ');
        allContent.push({
          type: 'examen',
          id: ex.id,
          title: ex.nom || ex.id,
          text: body,
          detailText: body,
          view: 'reference',
          link: () => openDetailModal(allContent.find(c => c.type === 'examen' && c.id === ex.id) || { type: 'examen', title: ex.nom, text: body })
        });
      });
    }

    drugCount=window.Medicaments?.records.length||0;
    if(window.Medicaments) for(const m of Medicaments.records){
      allContent.push({type:'medicament',id:m.dci,title:m.dci+' · '+m.brand,text:[m.family,m.use,m.risk].join(' '),tags:'médicaments DCI '+m.names,alias:m.names,
        view:'meds',link:()=>{closeSearch();Medicaments.open(m.dci)}});
    }
    for(const [term,definition] of Object.entries(window.Pocket?.words||{})){
      if(!allContent.some(row=>row.type==='concept'&&row.title===term))
        allContent.push({type:'concept',id:term,title:term,text:definition,view:'dict',link:()=>navDictTerm(term)});
    }

    // ITEMS_EVC
    if (typeof ITEMS_EVC !== 'undefined') {
      ITEMS_EVC.forEach(item => {
        const body = [item.titre, item.rang, item.chapitre, ...(item.objectifs || [])].join(' ');
        allContent.push({
          type: 'item_evc',
          id: item.id,
          title: (item.id || '') + ' — ' + (item.titre || ''),
          text: body,
          detailText: (item.objectifs || []).join('\n• '),
          view: 'ch',
          link: () => (item.chapitre ? navChapter(item.chapitre) : navView('items'))
        });
      });
    }

    // VOCABULAIRE_MEDICAL
    if (typeof VOCABULAIRE_MEDICAL !== 'undefined') {
      VOCABULAIRE_MEDICAL.forEach((v, i) => {
        const term = v.fr || v.en || ('term-' + i);
        const body = [v.fr, v.en, v.definition, v.description].filter(Boolean).join(' ');
        allContent.push({
          type: 'vocabulaire',
          id: 'voc-' + i + '-' + term,
          title: (v.fr || '') + (v.en ? ' (' + v.en + ')' : ''),
          text: body,
          detailText: body,
          view: 'dict',
          link: () => navDictTerm(v.fr || term)
        });
      });
    }

    // GUIDE_ACCOMPAGNANT
    if (typeof GUIDE_ACCOMPAGNANT !== 'undefined') {
      GUIDE_ACCOMPAGNANT.forEach(acc => {
        const body = [acc.titre, ...(acc.conseils || [])].join(' ');
        allContent.push({
          type: 'accompagnant',
          id: acc.id,
          title: acc.titre || acc.id,
          text: body,
          detailText: (acc.conseils || []).map(c => '• ' + c).join('\n'),
          view: 'accompagnant',
          link: () => openDetailModal(allContent.find(c => c.type === 'accompagnant' && c.id === acc.id) || { type: 'accompagnant', title: acc.titre, text: body, detailText: (acc.conseils || []).join('\n') })
        });
      });
    }

    // CHECKLIST_GARDE
    if (typeof CHECKLIST_GARDE !== 'undefined') {
      CHECKLIST_GARDE.forEach(chk => {
        const body = [chk.titre, ...(chk.items || [])].join(' ');
        allContent.push({
          type: 'checklist',
          id: chk.id,
          title: chk.titre || chk.id,
          text: body,
          detailText: (chk.items || []).map(c => '• ' + c).join('\n'),
          view: 'garde',
          link: () => { navView('garde'); openDetailModal(allContent.find(c => c.type === 'checklist' && c.id === chk.id) || { type: 'checklist', title: chk.titre, text: body }); }
        });
      });
    }
  }

  function search(query) {
    if (!allContent.length||drugCount!==(window.Medicaments?.records.length||0)) buildIndex();
    if (!query || query.length < 2) return [];

    const q = normalize(query).trim();
    const qWords = q.split(/\s+/).filter(w => w.length >= 2 || /^\d$/.test(w));
    if (!qWords.length) return [];

    const formats={annales:['annale'],annale:['annale'],blanc:['annale'],fiche:['synthesis'],fiches:['synthesis'],synthese:['synthesis'],syntheses:['synthesis'],
      presentation:['presentation','archive'],presentations:['presentation','archive'],
      diaporama:['presentation','archive'],diaporamas:['presentation','archive'],slides:['presentation','archive'],
      podcast:['podcast'],podcasts:['podcast'],audio:['podcast'],protocole:['protocol'],protocoles:['protocol'],
      cat:['protocol'],has:['protocol'],dci:['medicament'],medicament:['medicament'],medicaments:['medicament']};
    const preferred=formats[qWords[0]];
    const number=q.match(/^(?:fiches?|podcasts?|presentations?|diaporamas?|chapitre)\s+(?:chapitre\s+)?(\d+)$/);
    const results=[];
    for(const item of allContent){
      const title=item.normTitle??=normalize(item.title);
      const haystack=item.normText??=normalize([item.title,item.tags,item.text].join(' '));
      if(!qWords.every(w=>haystack.includes(w)))continue;
      if(qWords.length>1&&Array.isArray(preferred)&&!preferred.includes(item.type)&&qWords[0]!=='has')continue;
      let score=qWords.reduce((s,w)=>s+(title.includes(w)?4:1),0);
      if(title===q)score+=10;
      if(item.type==='route'&&title.startsWith(q))score+=16;
      if(Array.isArray(preferred)&&preferred.includes(item.type))score+=8;
      if(item.type==='medicament'&&(title.includes(q)||normalize(item.alias).includes(q)))score+=9;
      if(item.type==='synthesis'&&(title.includes(q)||/^fiches?\b/.test(q)))score+=6;
      if(item.type==='protocol'&&(title.includes(q)||/^(cat|protocoles?)\b/.test(q)))score+=5;
      if(item.type==='concept'&&title===q)score+=9;
      if(item.type==='podcast'&&/^(podcasts?|audio)\b/.test(q))score+=6;
      if(item.type==='presentation'&&/^(presentations?|diaporamas?|slides?)\b/.test(q))score+=6;
      if(number){
        if(number[0].startsWith('chapitre')&&item.id==='ch'+Number(number[1]))score+=30;
        else if(!item.tags||!(' '+item.tags+' ').includes(' chapitre '+Number(number[1])+' '))continue;
      }
      results.push({item,score});
    }
    results.sort((a,b)=>b.score-a.score);
    return results.slice(0,30).map(({item,score})=>{
      const hit=item.type==='chapter'&&item.normText.includes(q)&&!item.normTitle.includes(q);
      const snippet=makeSnippet(item.text||item.title,qWords);
      return {...item,score,matched:true,snippet,link:hit?()=>{closeSearch();navigateToConcept(item.id,query)}:item.link};
    });
  }

  function renderResults(results, container) {
    if (!container) return;

    if (!results.length) {
      container.innerHTML = '<div class="search-empty"><div class="search-empty-icon">🔍</div><div class="search-empty-text">Aucun résultat</div><div class="search-empty-hint">Essayez un terme plus court ou vérifiez l\'orthographe</div></div>';
      return;
    }

    container.innerHTML = results.map((r, idx) => {
      const meta = typeLabels[r.type] || { badge: r.type, view: 'App' };
      const viewHint = r.view ? meta.view : '';
      return `
      <div class="search-result search-result-rich" role="button" tabindex="0"
        data-idx="${idx}"
        onclick="AppSearch.goFromEl(this)"
        onkeydown="if(event.key==='Enter')AppSearch.goFromEl(this)">
        <div class="search-result-top">
          <span class="search-type search-type-badge">${esc(meta.badge)}</span>
          <span class="search-view-hint">${esc(viewHint)}</span>
        </div>
        <div class="search-title">${esc(r.title)}</div>
        <div class="search-snippet">${esc(r.snippet || '')}</div>
      </div>`;
    }).join('');

    container._lastResults = results;
  }

  function goFromEl(el) {
    const idx = parseInt(el.getAttribute('data-idx'), 10);
    const container = document.getElementById('searchResults');
    const results = (container && container._lastResults) || [];
    const item = results[idx];
    if (item && item.link) item.link();
    else if (item) go(item.type, item.id);
  }

  function go(type, id) {
    if(!allContent.length)buildIndex();
    const item = allContent.find(c => c.type === type && String(c.id) === String(id));
    if (item && item.link) item.link();
  }

  function closeDetail() {
    const modal = document.getElementById('appSearchDetailModal');
    if (modal) {
      modal.classList.remove('open');
      modal.style.display = 'none';
    }
  }

  function esc(s) {
    const d = document.createElement('div');
    d.textContent = s || '';
    return d.innerHTML;
  }

  function destroy() {}

  return { search, renderResults, go, goFromEl, closeDetail, destroy, buildIndex };
})();
