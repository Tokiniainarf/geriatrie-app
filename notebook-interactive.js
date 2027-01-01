/* Les présentations EVC utilisent les textes des fiches, y compris les corrections.
   Les exports NotebookLM restent accessibles séparément, sans modifier leurs images. */
(function () {
  'use strict';
  const byId = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // Un seuil et son unité restent ensemble, y compris sur un écran étroit.
  function gloss(text){
    return String(text).split(/((?:[<>≤≥] ?)?\d+(?:[,.]\d+)? (?:kg\/m²|mmol\/L|mmHg|g\/L|m\/s|kg|%|jours?|semaines?|mois|heures?|minutes?|ans?|kcal|mL|mg|s)(?!\p{L})|→)/gu)
      .map((t,i)=>i%2?(t==='→'?'<span class="nbArrow">→</span>':'<mark>'+esc(t.replaceAll(' ','\u00a0'))+'</mark>'):window.Pocket?.gloss(t)||esc(t)).join('');
  }
  const pad = n => String(n).padStart(2, '0');
  const pageURL = (deck,i) => deck.dir + '/p' + pad(i+1) + '.jpg';
  const normalize = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const date = '14 décembre 2026';
  const pdfLabels = {
    'ch01-biology':'Interpréter les bilans biologiques',
    'ch02-architecture':'Décompensation et fragilité · Bouchon et Fried',
    'ch02-clinical':'Examen clinique et présentations atypiques',
    'ch02-complexity':'Polypathologie et complexité gériatrique',
    'ch03-assessment':'Évaluation gériatrique standardisée (EGS)',
    'ch03-autonomie':'Évaluer l’autonomie et préparer les aides',
    'ch04-bientraitance':'Bientraitance et signaux de maltraitance',
    'ch04-ethique':'Éthique, protection et fin de vie',
    'ch05-sensory':'Vision et audition · synthèse ciblée',
    'ch05-sensory-evc':'Vision et audition · sémiologie et autonomie',
    'ch06-osteo':'Ostéoporose · parcours décisionnel',
    'ch08-douleur':'Évaluation et prise en charge de la douleur',
    'ch09-bpsd':'Troubles du comportement et détresse · 2024',
    'ch10-mood':'Raisonner devant une plainte thymique',
    'ch11-delirium':'Syndrome confusionnel',
    'ch12-chutes':'Raisonner devant une chute',
    'ch14-hydration':'Hydratation et solutés',
    'ch14-nutrition':'Évaluation nutritionnelle',
    'ch15-urinary':'Troubles vésico-sphinctériens',
    'ch16-antibiotiques':'Antibiothérapie chez l’adulte',
    'ch16-prescribing':'Déprescription et risque iatrogène',
    'ch17-palliatif':'Accompagnement en soins palliatifs',
    'chx-bpco':'Bronchopneumopathie chronique obstructive (BPCO)',
    'chx-dashboard':'Biologie, hydratation et antibiothérapie'
  };
  // D’après la couverture des supports. Les deux derniers sont hors chapitre,
  // l’EGS complète le raisonnement gériatrique et le bilan biologique est transversal.
  function originalDecks() {
    const data = typeof INTERACTIVE_NOTEBOOKS === 'undefined' ? [] : INTERACTIVE_NOTEBOOKS;
    return data.map(d => {
      const n = d.slug==='ch01-biology'||d.chapter==='transversal' ? 0 :
        d.slug==='ch03-assessment' ? 2 : Number(d.chapter.slice(2));
      return {...d,n,chapter:n?'ch'+n:'transversal',chapterOrder:n||99,
        title:pdfLabels[d.slug] || d.title,keywords:[d.title,d.pdf,d.slug,n?'':'transversal'].join(' ')};
    }).sort((a,b)=>(a.n||99)-(b.n||99));
  }

  // Sur la dernière diapositive, une nouvelle situation à rapprocher de l’un
  // des deux repères de la fiche. La correction reprend ce repère mot pour mot.
  const checks = [
    ['Elle gère encore ses courses. Un incident mineur suffit pourtant à compromettre son indépendance. Quel concept illustre cette vulnérabilité ?',1],
    ['Dans le modèle de Bouchon, où places-tu une maladie chronique déjà présente avant l’épisode aigu ?',0],
    ['Il faut maintenant aider le patient à se transférer du lit au fauteuil. Quelle dimension explorer ?',0],
    ['La patiente reformule la proposition, en comprend les conséquences et exprime son refus. Quelle situation reconnais-tu ?',0],
    ['Il fait répéter chaque phrase dès que plusieurs proches parlent. Quel sens explorer en premier ?',1],
    ['Après les soins initiaux, tu recherches des fractures anciennes et une corticothérapie. Qu’évalues-tu ?',1],
    ['Un genou gonflé et chaud empêche soudain tout appui. Dans quelle colonne ranger ces signes ?',1],
    ['La patiente situe sa douleur sur une échelle verbale. Quelle méthode utilises-tu ?',0],
    ['Le déclin cognitif est confirmé. Des oublis répétés rendent indispensable une aide pour les prises. Quel profil correspond au retentissement décrit ?',1],
    ['Tu demandes au patient s’il envisage de se faire du mal aujourd’hui. Quelle priorité explores-tu ?',1],
    ['Depuis ce matin, la patiente est inhabituellement lente, somnolente et délaisse son repas. Quelle forme de confusion dois-tu évoquer ?',1],
    ['Tu recherches une déformation et un traumatisme crânien. À quel temps de l’évaluation rattacher cette recherche ?',0],
    ['Une rougeur persiste à la pression sur le talon. Il n’y a aucune perte de substance. Quel aspect décris-tu ?',0],
    ['À 78 ans, la personne ne prend plus que la moitié de ses repas depuis dix jours. À quelle famille appartient cet indice ?',1],
    ['Les fuites surviennent en toussant, sans besoin pressant. Quel mécanisme évoquer ?',0],
    ['Tu vérifies la fonction rénale et les interactions entre deux médicaments. Que cherches-tu à apprécier ?',1],
    ['Le patient souhaite pouvoir parler à ses proches en fin de journée. À quel volet relier cette priorité ?',1],
    ['Après une nuit au sol, quel dosage cible les lésions musculaires liées à la compression ?',0],
    ['La patiente hyponatrémique devient difficile à réveiller. Quelle priorité doit guider ta décision immédiate ?',0],
    ['Quel examen demandes-tu immédiatement pour évaluer le retentissement cardiaque de l’hyperkaliémie ?',1]
  ];

  // Le manuel consacre les chapitres 18 à 20 à la méthode. La fiche et la
  // présentation appliquent chacune cette méthode au même cas clinique.
  const cases = {
    18: ['Après une chute avec station prolongée au sol, distinguer deux dosages.',
      ['CPK','Rechercher une atteinte musculaire par compression, notamment une rhabdomyolyse.'],
      ['Créatinine','Comparer à la valeur antérieure pour rechercher une atteinte rénale aiguë.'],
      'Le bilan comprend aussi un ionogramme avec kaliémie si une atteinte musculaire ou rénale est suspectée.'],
    19: ['Hyponatrémie et confusion aiguë · deux questions à distinguer',
      ['Gravité neurologique','Une somnolence profonde ou des convulsions imposent une alerte et une prise en charge médicale immédiates.'],
      ['Recherche de la cause','Vérifier glycémie et osmolalité plasmatique. Revoir les traitements et les natrémies antérieures.'],
      'La présence d’un diurétique ne suffit pas à lui attribuer l’hyponatrémie.'],
    20: ['Quel examen répond à quelle question devant une hyperkaliémie ?',
      ['Créatinine','Comparer à la valeur habituelle et vérifier la diurèse pour explorer une cause rénale.'],
      ['ECG','Rechercher sans délai un trouble du rythme ou de la conduction.'],
      'Un ECG normal ne permet pas d’exclure une hyperkaliémie menaçante.']
  };

  // Pictogrammes par thème. Un tracé suffit, aucune image distante dans le parcours EVC.
  const icons = [
    'M12 21V10M12 15C4 15 3 10 3 6C9 6 12 9 12 15ZM12 11C12 5 15 3 21 3C21 9 18 11 12 11ZM7 21H17',
    'M3 19V5M3 19H21M6 6L10 9H14L20 17M6 15H20M12 3V6',
    'M2 11L12 3L22 11M5 10V21H10V14H14V21H19V10',
    'M12 3V21M6 21H18M3 6H21M6 6L2 15H10L6 6ZM18 6L14 15H22L18 6Z',
    'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12Z',
    'M7 17C7 22 1 21 3 17C0 13 4 11 7 13L13 7C11 4 15 0 17 3C22 1 23 7 18 7L17 8L10 15C13 20 8 21 7 17Z',
    'M9 3V9Q9 12 13 12H20M14 21V18Q14 15 17 15H21M5 4V10Q5 16 11 16V21M17 7L20 4',
    'M2 12H7L10 3L14 21L17 12H22',
    'M7 21V18Q3 16 3 10A8 8 0 0 1 19 10L22 14H19V18H15V21M8 10A3 3 0 1 1 14 10A3 3 0 1 1 8 10Z',
    'M21 11Q21 19 12 19H9L4 22L5 17Q2 15 2 11Q2 3 12 3Q21 3 21 11ZM8 10H8.5M15 10H15.5M9 15Q12 12 15 15',
    'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12ZM12 6V12L16 15',
    'M14 6A2 2 0 1 1 14 2A2 2 0 1 1 14 6ZM5 11L10 8L15 10L20 8M12 9L10 14L5 21M10 14L16 16L18 21',
    'M2 4V21M22 21V14Q22 9 17 9H11V15M2 15H22M8 10A2 2 0 1 1 4 10A2 2 0 1 1 8 10Z',
    'M5 3V21M2 3V8Q2 11 5 11T8 8V3M20 21V3Q15 6 15 13H20M11 7Q14 7 15 8M10 17Q12 18 14 17',
    'M12 2C10 6 4 10 5 15A7 7 0 0 0 19 15C20 10 14 6 12 2ZM9 15Q9 17 12 18',
    'M4 13L13 4A5 5 0 0 1 20 11L11 20A5 5 0 0 1 4 13ZM9 8L16 15',
    'M12 21L4 13C-2 7 6 -1 12 6C18 -1 26 7 20 13L12 21Z',
    'M8 5H4V21H20V5H16M8 3H16V7H8ZM8 11H16M8 15H13',
    'M12 21V13L5 6M4 11V5H10M12 13L19 6M14 5H20V11',
    'M3 5L5 7L9 3M12 5H21M3 12L5 14L9 10M12 12H21M3 19L5 21L9 17M12 19H21'
  ];
  function icon(n){
    return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[n-1]}"/></svg>`;
  }

  function buildDeck(card,i){
    const n=i+1;
    const [baseTitle,baseKey,a,b,steps,baseTrap,question,answer]=card;
    const fiche=typeof SYNTHESIS_EXPANDED!=='undefined' && SYNTHESIS_EXPANDED[i];
    const title=fiche?.id==='syn-'+n ? fiche.title : baseTitle;
    const [key,left,right,trap]=cases[n] || [baseKey,a,b,baseTrap];
    const guide=window.Essentiels?.[n];
    const slides=[
      {type:'ask',name:guide?.situation?'Mise en situation':'Question de départ',
       vignette:guide?.situation,question:guide?.consigne || question,correction:guide?.correction || [answer]},
      {type:'pair',name:n===14?'Deux familles de critères':'Deux repères',key,left,right}
    ];
    if(guide?.lignes?.length){
      guide.lignes.forEach(([name,...items])=>slides.push({type:'list',name,items}));
    }else{
      slides.push({type:'list',name:steps[0],items:steps.slice(1)});
    }
    slides.push({type:'check',name:'À toi de trancher',test:checks[i],options:[left,right],trap});
    const keywords = [
      typeof APP_DATA!=='undefined' && APP_DATA.chapters?.find(c=>c.id==='ch'+n)?.t,
      n===9?'MCI trouble cognitif léger mild cognitive impairment mémoire':'',
      n===11?'delirium':'',n===14?'nutrition poids':'',n===16?'prescription iatrogénie':'',
      ...card.flat(),...(cases[n]?.flat()||[]),guide?.objectif,guide?.situation,guide?.consigne,...slides.flatMap(s=>[s.name,...(s.items||[])])
    ].join(' ');
    return {id:'evc-ch'+n,chapter:'ch'+n,n,title,keywords,slides,guide,pageCount:slides.length};
  }

  function revisionDecks(){ return (window.Fiches?.cards||[]).map(buildDeck); }
  function position(deck){
    try{
      const i = Number(localStorage.getItem('gDeck.'+deck.id));
      return Number.isInteger(i) && i>0 && i<deck.pageCount ? i : 0;
    } catch {return 0}
  }
  function status(deck) {
    const i=position(deck);
    return i ? `Reprendre · ${i+1}/${deck.pageCount}` : `${deck.pageCount} diapos`;
  }

  function cover(deck){
    const {id,n,title,slides}=deck;
    const image=slides ? `<span class="nbMark">${icon(n)}</span>` :
      `<img src="${esc(pageURL(deck,0))}" alt="" loading="lazy" decoding="async">`;
    if(!slides&&window.EvcPptx)return `<article class="nbBook">
      <button type="button" class="nbTile" data-deck="${esc(id)}">
        <span class="nbCover">${image}</span>
        <strong>${esc(title)} <span class="nbRead" aria-hidden="true">→</span></strong>
      </button>
      <footer><span><small>${n?'Chapitre '+pad(n):'Transversal'}</small><span data-resume>${status(deck)}</span></span>
      ${EvcPptx.control(deck)}</footer>
      ${window.EvcReperes?.support(id,n)||''}
    </article>`;
    return `<button type="button" class="nbTile" data-deck="${esc(id)}" data-hue="${n%4}">
      ${image}<span><small>${n?'Ch. '+pad(n):'Transversal'} · <span data-resume>${status(deck)}</span></small>
      <strong>${esc(title)}</strong></span><i aria-hidden="true">›</i></button>`;
  }


  function bulletList(items){
    return `<ul>${items.map(item => `<li>${gloss(item)}</li>`).join('')}</ul>`;
  }
  function nextSteps(deck){
    return `<div class="nbFurther">${window.EvcReperes?.support(deck.id,deck.n)||''}
      <button type="button" data-do="sheet">Fiche et sources →</button>
      <button type="button" data-do="read">${deck.n>=18?'Questions du manuel':'Lire le chapitre'} →</button>
      </div>`;
  }
  function content(deck,s){
    if(s.type==='ask'){
      return `${s.vignette?`<p class="nbStory">${gloss(s.vignette)}</p>`:''}
         <h2>${gloss(s.question)}</h2>
         <details class="nbAnswer"><summary><span>Voir la réponse</span><span>Revoir la question</span></summary>
           ${bulletList(s.correction)}
         </details>`;
    }
    if(s.type==='pair'){
      // Les seuils de la dénutrition sont détaillés juste après cette vue d’ensemble.
      const formula=deck.n===14 && !!deck.guide;
      const pair=formula ? [
        ['Au moins 1 critère phénotypique','Perte de poids','IMC bas','Sarcopénie confirmée'],
        ['Au moins 1 critère étiologique','Diminution des apports','Absorption réduite','Agression liée à une maladie']
      ] : [s.left,s.right];
      return `<h2>${gloss(s.key)}</h2>
        <div class="nbPair">${pair.map(([label,...details],index)=>
        (deck.n===14 && index?'<b aria-label="et">+</b>':'')+
        `<section><h3>${gloss(label)}</h3>${bulletList(details)}</section>`).join('')}</div>
        ${formula?'<p class="nbCriteria">Diagnostic posé → classer la sévérité</p>':''}`;
    }
    if(s.type==='list'){
      return `<h2>${gloss(s.name)}</h2>${bulletList(s.items)}`;
    }
    const [prompt,correct] = s.test;
    // Le second exemple du repère correspond à la question de ces trois chapitres.
    const fact=[2,3,4].includes(deck.n)?2:1;
    return `<h2>${esc(prompt)}</h2>
      <div class="nbChoice">${s.options.map(([name],i)=>`<button type="button" data-choice="${i}">${esc(name)}</button>`).join('')}</div>
      <div role="status" class="nbResult" hidden>
        <strong></strong><p>${gloss(s.options[correct][fact])}</p>
        <p class="nbTrap"><b>Piège à éviter</b> ${gloss(s.trap)}</p>
        <button type="button" data-do="retryChoice">Réessayer</button>
      </div>${nextSteps(deck)}`;
  }

  function archiveImage(deck,i){
    return `<button type="button" class="nbZoom" data-do="zoom" aria-label="Agrandir l’image" aria-pressed="false">
      <img id="nbSlideImg" src="${esc(pageURL(deck,i))}" alt="${esc(deck.title)} · diapositive ${i+1}" draggable="false">
      </button>
      <div class="nbMissing" hidden>Cette image est indisponible. Vérifie ta connexion.
      <button type="button" data-do="retry">Réessayer</button></div>`;
  }
  const NotebookUI = {
    currentId:null,
    pageIdx:0,
    list:originalDecks,
    revisions:revisionDecks,
    nb(){return this.deck || null},
    renderHub(originalsFirst=false){
      const hub=byId('notebookHub');
      if(!hub)return;
      const decks=revisionDecks();
      const originals=originalDecks();
      hub.innerHTML=`<div class="nbFind">
        <input type="search" placeholder="Rechercher un thème ou un chapitre" aria-label="Rechercher une présentation">
        <button type="button" data-library aria-controls="nbArchives" aria-expanded="false">Originaux · ${originals.length}</button>
      </div>
      <section id="nbArchives" hidden>
        <h2>Mes diaporamas d’origine</h2>
        <p>Exports NotebookLM conservés tels quels. Certains chiffres ou conseils peuvent dater. Vérifie-les dans les sources des fiches avant toute utilisation clinique.</p>
        <div class="nbTiles">${originals.map(cover).join('')}</div>
      </section>
      <section id="nbActive">
        <select id="nbChapter" aria-label="Aller directement à un chapitre">
          <option value="">Aller au chapitre…</option>
          ${decks.map(d=>`<option value="${d.id}">${pad(d.n)} · ${esc(d.title)}</option>`).join('')}
        </select>
        <div class="nbTiles">${decks.map(cover).join('')}</div>
        <small>Édition pédagogique du ${date} · Cas d’entraînement</small>
      </section>
      <p class="nbNoMatch" role="status" hidden>Aucune présentation trouvée.</p>`;
      const input=hub.querySelector('input');
      const toggle=hub.querySelector('[data-library]');
      const cards=[...hub.querySelectorAll('[data-deck]')];
      const index=[...originals,...decks].map(d=>({n:d.n,terms:normalize(d.title+' '+d.keywords)}));
      let archives=originalsFirst||!decks.length;
      hub.classList.toggle('nbOriginalsFirst',originalsFirst);
      if(originalsFirst){
        toggle.setAttribute('aria-controls','nbActive');
        if(window.EvcPptx){
          const group=document.createElement('div');
          group.className='nbSwitch';
          group.innerHTML=`<button type="button" data-original>PowerPoint <span>${originals.length}</span></button>`;
          toggle.before(group);group.append(toggle);
        }
        byId('nbArchives').querySelector('p').textContent=window.EvcPptx?'Visuels d’origine · Une image par diapositive. Vérifie les recommandations dans les fiches.':'Supports NotebookLM d’origine. Pour les recommandations à jour, consulte les sources des fiches.';
      }
      const filter=()=>{
        const q=normalize(input.value).replace(/^ch(?:apitre)?(?=[0-9])/,'');
        const terms=q.split(' ').filter(t=>t!=='ch'&&t!=='chapitre');
        cards.forEach((card,i)=>{
          const d=index[i];
          card.hidden=!terms.every(t=>/^\d{1,2}$/.test(t)?+t===d.n:d.terms.includes(t));
        });
        hub.querySelectorAll('.nbBook').forEach(el=>el.hidden=el.querySelector('[data-deck]').hidden);
        const count=el=>el.querySelectorAll('[data-deck]:not([hidden])').length;
        const matching=count(byId('nbArchives'));
        if(originalsFirst){
          byId('nbArchives').querySelector('h2').textContent=matching+(matching===1?' diaporama':' diaporamas');
          input.placeholder=archives?'Rechercher un diaporama…':'Rechercher une révision…';
        }
        const original=hub.querySelector('[data-original]');
        const visible=!!matching&&(archives||(!original&&!!q));
        byId('nbArchives').hidden=!visible;
        const active=byId('nbActive');
        active.hidden=!count(active)||(originalsFirst&&archives&&(original||!q));
        toggle.setAttribute('aria-expanded',String(originalsFirst?!active.hidden:visible));
        toggle.hidden=!!q||!matching||(originalsFirst&&!decks.length);
        toggle.textContent=originalsFirst?(visible?'Révisions EVC':'Mes diaporamas'):
          visible?'Masquer les originaux':'Originaux · '+originals.length;
        if(original){
          toggle.hidden=!decks.length;
          toggle.textContent='Révisions EVC · '+count(active);
          toggle.setAttribute('aria-pressed',String(!archives));
          original.setAttribute('aria-pressed',String(archives));
          original.querySelector('span').textContent=matching;
        }
        hub.querySelector('.nbNoMatch').hidden=visible||!byId('nbActive').hidden;
        hub.classList.toggle('nbSearching',!!q);
      };
      hub.onclick=e=>{
        const tile=e.target.closest('[data-deck]');
        if(tile)this.open(tile.dataset.deck);
        if(e.target.closest('[data-library]')){archives=hub.querySelector('[data-original]')?false:!archives;filter()}
        if(e.target.closest('[data-original]')){archives=true;filter()}
      };
      byId('nbChapter').onchange=e=>{
        const id=e.target.value;
        e.target.value='';
        if(id)this.open(id);
      };
      input.oninput=filter;
      filter();
    },

    open(id){
      const deck=[...revisionDecks(),...originalDecks()].find(d=>d.id===id);
      if(!deck)return;
      if(this.deck)this.close();
      this.currentId=id;
      this.deck=deck;
      this.pageIdx=position(deck);
      this.selection=null;
      this.fullscreenRequested=false;
      this.revealed=false;
      this.trigger=document.activeElement;
      const view=document.createElement('dialog');
      view.id='nbFullscreen';
      view.setAttribute('aria-label',deck.title);
      const isArchive=!deck.slides;
      view.classList.toggle('nbArchive',isArchive);
      view.innerHTML=`<div class="nbViewer">
        <header class="nbTop">
          <button type="button" data-do="close" aria-label="Fermer">×</button>
          <div><small>${isArchive?'Original · Non actualisé':`Révision EVC · Chapitre ${pad(deck.n)}`}</small>
          <strong>${esc(deck.title)}</strong></div>
          ${isArchive&&window.EvcPptx?EvcPptx.control(deck):''}
          ${document.fullscreenEnabled?'<button type="button" data-do="full" aria-label="Plein écran" title="Plein écran (F)">⛶</button>':''}
        </header>
        <div id="nbStage" role="region" aria-live="polite" aria-label="Diapositive" tabindex="0"></div>
        ${isArchive&&window.EvcPptx?'<div class="nbRibbon" aria-label="Accès rapide aux diapositives"></div>':''}
        <footer class="nbControls">
          <div class="nbMeter"><span></span></div>
          <button type="button" data-do="prev" aria-label="Diapositive précédente">←<span> Précédente</span></button>
          ${isArchive?`<button type="button" id="nbCount" aria-label="Afficher les vignettes" aria-expanded="false" aria-controls="nbThumbs" data-do="thumbs" title="Aperçu des diapositives"></button>
            <div id="nbThumbs" hidden></div>` : `<label><span id="nbCount"></span><select aria-label="Aller à la diapositive">
            ${deck.slides.map((s,i)=>`<option value="${i}">${i+1} · ${esc(s.name)}</option>`).join('')}
          </select></label>`}
          <button type="button" data-do="next"></button>
        </footer>
      </div>`;
      document.body.append(view);
      this.view=view;
      const ribbon=view.querySelector('.nbRibbon');
      if(ribbon)ribbon.innerHTML=Array.from({length:deck.pageCount},(_,i)=>
        `<button type="button" aria-label="Diapositive ${i+1}" data-jump="${i}"><img alt="" loading="lazy" src="${esc(pageURL(deck,i))}"><span>${i+1}</span></button>`).join('');
      if(!isArchive)view.querySelector('select').onchange=e=>{
        this.goTo(+e.target.value);
        byId('nbStage').focus({preventScroll:true});
      };
      view.oncancel=e=>{e.preventDefault();this.close()};
      view.onclick=e=>{
        const button=e.target.closest('button');
        const opened=isArchive && !byId('nbThumbs').hidden;
        if(opened){
          this.thumbnails(false);
          if(!button || button.classList.contains('nbZoom') || button.dataset.do==='thumbs')return;
          if(button.hasAttribute('data-slide')){
            this.goTo(+button.dataset.slide);
            byId('nbCount').focus({preventScroll:true});
            return;
          }
        }
        if(!button)return;
        if(button.hasAttribute('data-jump'))return this.goTo(+button.dataset.jump);
        switch(button.dataset.do){
          case 'thumbs':this.thumbnails(true);break;
          case 'prev':this.go(-1);break;
          case 'next':
            if(this.pageIdx===deck.pageCount-1&&this.sliceIdx+1===this.slices.length){
              this.save(0);
              this.close();
            }else this.go(1);
            break;
          case 'close':this.close();break;
          case 'full':this.toggleBrowserFullscreen();break;
          case 'sheet':this.close();Fiches.choose(deck.n);break;
          case 'read':this.close();showCh(deck.chapter);break;
          case 'retryChoice':this.selection=null;this.renderDeck();byId('nbStage').focus({preventScroll:true});break;
          case 'retry':this.renderDeck();break;
          case 'zoom':{
            const zoomed=button.classList.toggle('isZoomed');
            button.setAttribute('aria-pressed',String(zoomed));
            button.setAttribute('aria-label',zoomed?'Réduire l’image':'Agrandir l’image');
            break;
          }
        }
        if(button.hasAttribute('data-choice'))this.grade(+button.dataset.choice);
      };
      const stage=byId('nbStage');
      stage.ontouchstart=e=>{
        this.start=e.touches.length===1 ? e.touches[0] : null;
      };
      stage.ontouchend=e=>{
        const p=this.start;
        this.start=null;
        if(!p||e.touches.length||stage.querySelector('.isZoomed')||window.visualViewport?.scale>1)return;
        const end=e.changedTouches[0], dx=end.clientX-p.clientX;
        if(Math.abs(dx)>50 && Math.abs(dx)>1.5*Math.abs(end.clientY-p.clientY))this.go(dx<0?1:-1);
      };
      view.showModal();
      document.documentElement.classList.add('nbReading');
      this.renderDeck();
      if(deck.slides&&typeof ResizeObserver==='function'){
        this.measureObserver=new ResizeObserver(()=>{if(this.view===view)this.fitSlide()});
        this.measureObserver.observe(stage);
        document.fonts?.ready.then(()=>{if(this.view===view)this.fitSlide()});
      }
      this.bindKeys(true);
    },

    save(index){
      try{localStorage.setItem('gDeck.'+this.currentId,String(index))}catch{}
    },
    close(){
      if(!this.deck)return;
      this.measureObserver?.disconnect();
      this.bindKeys(false);
      if(this.fullscreenRequested&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
      this.view.close();
      this.view.remove();
      document.documentElement.classList.remove('nbReading');
      const card=byId('notebookHub')?.querySelector(`[data-deck="${this.currentId}"]`);
      const tile=(card?.closest('.nbBook')||card)?.querySelector('[data-resume]');
      if(tile)tile.textContent=status(this.deck);
      this.trigger?.focus?.({preventScroll:true});
      this.deck=this.currentId=this.view=this.trigger=this.start=null;
    },
    bindKeys(on){
      if(!on){window.removeEventListener('keydown',this.keyHandler,true);return}
      this.keyHandler=e=>{
        if(!this.deck||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||!this.view.contains(e.target))return;
        if(e.target.matches('select'))return;
        switch(e.key){
          case 'ArrowRight':case 'PageDown':this.go(1);break;
          case 'ArrowLeft':case 'PageUp':this.go(-1);break;
          case ' ':if(e.target.closest('button,summary,a'))return;this.go(1);break;
          case 'Home':this.goTo(0);break;
          case 'End':this.goTo(this.deck.pageCount-1);break;
          case 'f':case 'F':this.toggleBrowserFullscreen();break;
          case 'Escape':
            if(byId('nbThumbs') && !byId('nbThumbs').hidden){
              this.thumbnails(false);byId('nbCount').focus();
            }else this.close();
            break;
          case '/':break;
          default:return;
        }
        e.preventDefault();e.stopPropagation();
      };
      window.addEventListener('keydown',this.keyHandler,true);
    },
    toggleBrowserFullscreen(){
      // Un élément dialog ne peut pas lui-même passer en plein écran.
      if(!document.fullscreenElement){
        this.fullscreenRequested=true;
        document.documentElement.requestFullscreen?.().catch(()=>{this.fullscreenRequested=false});
      }else document.exitFullscreen().catch(()=>{});
    },
    go(delta){
      const step=this.sliceIdx+delta;
      if(step>=0&&step<this.slices.length){this.paintSlice(step);return}
      const i=this.pageIdx;
      this.goTo(i+delta);
      if(delta<0&&i!==this.pageIdx&&this.slices.length>1)this.paintSlice(this.slices.length-1);
    },
    goTo(i){
      if(!this.deck || !Number.isInteger(i))return;
      const to=Math.max(0,Math.min(this.deck.pageCount-1,i));
      if(this.pageIdx===to){this.paintSlice(0);return}
      this.pageIdx=to;
      this.save(to);
      this.renderDeck();
    },
    thumbnails(open){
      const strip=byId('nbThumbs');
      if(!strip)return;
      strip.hidden=!open;
      byId('nbCount').setAttribute('aria-expanded',String(open));
      byId('nbCount').setAttribute('aria-label',(open?'Masquer':'Afficher')+' les vignettes, diapositive '+(this.pageIdx+1)+' sur '+this.deck.pageCount);
      if(!open)return;
      if(!strip.childElementCount){
        strip.innerHTML=Array.from({length:this.deck.pageCount},(_,i)=>
          `<button type="button" data-slide="${i}" aria-label="Diapositive ${i+1}">
          <img loading="lazy" decoding="async" alt="" src="${esc(pageURL(this.deck,i))}"><span>${i+1}</span></button>`
        ).join('');
      }
      strip.querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-current',String(i===this.pageIdx)));
      const current=strip.children[this.pageIdx];
      current.focus({preventScroll:true});
      current.scrollIntoView({block:'nearest',inline:'center'});
    },
    preloadAround(){
      const d=this.deck;
      if(!d||d.slides)return;
      [this.pageIdx+1,this.pageIdx-1].forEach(i=>{
        if(i>=0&&i<d.pageCount)new Image().src=pageURL(d,i);
      });
    },
    grade(choice,restore=false){
      const s=this.deck.slides[this.pageIdx], correct=s.test[1];
      this.selection=choice;
      const stage=byId('nbStage');
      stage.querySelectorAll('[data-choice]').forEach((el,i)=>{
        el.classList.toggle('nbRight',i===correct);
        el.classList.toggle('nbWrong',i===choice&&choice!==correct);
        el.disabled=true;
      });
      const result=stage.querySelector('.nbResult');
      result.querySelector('strong').textContent=(choice===correct?'Bien vu · ':'À retenir · ')+s.options[correct][0];
      result.querySelector('[data-do=retryChoice]').hidden=choice===correct;
      result.hidden=false;
      if(!restore){
        this.fitSlide(true);
        result.tabIndex=-1;
        result.focus({preventScroll:true});
      }
    },
    // Mesurer le texte une fois la police chargée. Les flèches parcourent
    // les groupes de lignes qui ne tiennent pas ensemble, sans couper les phrases.
    fitSlide(reset=false){
      const stage=byId('nbStage'),article=stage?.querySelector('.nbSlide');
      if(!article||!stage.clientHeight)return;
      const previous=reset?0:this.sliceIdx;
      article.querySelectorAll('[data-away]').forEach(row=>row.removeAttribute('data-away'));
      delete article.dataset.split;
      delete article.dataset.density;
      this.slices=[[]];this.sliceRows=[];
      const fits=()=>stage.scrollHeight<=stage.clientHeight+1;
      for(const size of [1,2]){
        if(fits())break;
        article.dataset.density=size;
      }
      if(!fits()){
        const rows=[...article.querySelectorAll('.nbPair section, .nb-list>ul>li, .nbAnswer[open]>ul>li, .nbResult:not([hidden])>p')];
        if(rows.length>1){
          this.sliceRows=rows;
          article.dataset.split='';
          rows.forEach((row,k)=>{row.dataset.away='';row.dataset.point=k+1});
          let part=this.slices[0];
          for(const row of rows){
            delete row.dataset.away;
            if(part.length&&!fits()){
              part.forEach(el=>el.dataset.away='');
              part=[];this.slices.push(part);
            }
            part.push(row);
          }
        }
      }
      this.paintSlice(Math.min(previous,this.slices.length-1));
    },
    paintSlice(step){
      this.sliceIdx=step;
      const bar=this.view.querySelector('footer'),i=this.pageIdx,total=this.deck.pageCount;
      const group=this.slices[step];
      this.sliceRows.forEach(row=>row.toggleAttribute('data-away',!group.includes(row)));
      const stage=byId('nbStage');
      stage.scrollTop=stage.scrollLeft=0;
      const end=step+1===this.slices.length;
      bar.querySelector('[data-do="prev"]').disabled=i===0&&step===0;
      bar.querySelector('[data-do="next"]').textContent=!end?'Suite →':i===total-1?'Terminer ✓':'Suivante →';
      const count=byId('nbCount');
      if(this.deck.slides){
        count.textContent=`${i+1} / ${total} ▾`;
        const tag=stage.querySelector('.nbTag span');
        tag.textContent=this.slices.length>1?`${tag.dataset.label} · ${step+1}/${this.slices.length}`:tag.dataset.label;
      }
      bar.querySelector('.nbMeter span').style.width=((i+(step+1)/this.slices.length)*100/total)+'%';
    },
    renderDeck(){
      const d=this.deck;
      if(!d)return;
      const i=this.pageIdx,stage=byId('nbStage'),s=d.slides?.[i];
      this.sliceIdx=0;this.slices=[[]];this.sliceRows=[];
      stage.setAttribute('aria-label','Diapositive '+(i+1)+' sur '+d.pageCount);
      if(s){
        const label=s.type==='list'?'Point clé '+(i-1)+' sur '+(d.pageCount-3):s.name;
        stage.innerHTML=`<article class="nbSlide nb-${s.type}">
          <div class="nbTag">${icon(d.n)}<span data-label="${esc(label)}">${esc(label)}</span></div>
          ${content(d,s)}
        </article>`;
        const reveal=stage.querySelector('.nbAnswer');
        if(reveal){
          reveal.open=this.revealed;
          reveal.ontoggle=()=>{
            if(!reveal.isConnected)return;
            this.revealed=reveal.open;
            this.fitSlide(true);
          };
        }
        if(s.type==='check'&&this.selection!==null)this.grade(this.selection,true);
      }else{
        stage.innerHTML=archiveImage(d,i);
        const image=byId('nbSlideImg');
        image.onerror=()=>{
          image.parentElement.hidden=true;
          stage.querySelector('.nbMissing').hidden=false;
        };
        for(const btn of this.view.querySelectorAll('[data-jump]')){
          const here=+btn.dataset.jump===i;
          btn.setAttribute('aria-current',String(here));
          if(here)btn.scrollIntoView({block:'nearest',inline:'center'});
        }
        this.preloadAround();
      }
      stage.scrollTop=stage.scrollLeft=0;
      const bar=this.view.querySelector('footer');
      if(s){
        bar.querySelector('select').value=String(i);
        this.fitSlide(true);
      }else{
        this.thumbnails(false);
        byId('nbCount').textContent=`${i+1} / ${d.pageCount}  ▾`;
        this.paintSlice(0);
      }
      if(!this.view.contains(document.activeElement)||document.activeElement===this.view.querySelector('[data-do="close"]')){
        stage.focus({preventScroll:true});
      }
    }
  };
  window.NotebookUI=NotebookUI;
})();
