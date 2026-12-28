// Bibliothèque audio. Les repères EVC sont distincts des pistes NotebookLM.
const Podcasts = (function() {
  let activeCategory = 'all';
  let searchQuery = '';
  let currentPodcast = null;
  let isPlaying = false;
  let playbackSpeed = 1.0;
  let audioElement = null;

  const byId = id => document.getElementById(id);
  const numberOf = episode => Number(episode.chapter.slice(2));
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (_) { return fallback; }
  };
  const write = (key, val) => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  };
  const saved = read('pod_positions', {});
  const favorites = new Set([].concat(read('pod_favs', [])));
  let ready = false, focusOrigin;
  const time = sec => [Math.floor(sec / 60), Math.floor(sec % 60)].map(n => String(n).padStart(2, '0')).join(':');
  function bookmark(force = false) {
    if (!audioElement || !currentPodcast || !audioElement.readyState) return;
    const id = currentPodcast.id, sec = Math.floor(audioElement.currentTime);
    if (force || (sec > 0 && sec % 5 === 0 && sec !== saved[id])) {
      if (sec < 3 || audioElement.ended || sec >= currentPodcast.durationSec - 1) delete saved[id];
      else saved[id] = sec;
      write('pod_positions', saved);
    }
  }

  function init() {
    if (ready) { renderList(); return; }
    ready = true;
    initAudioElement();
    setupSwipeGestures();
    window.addEventListener('pagehide', () => bookmark(true));
    const categories = new Map(PODCASTS_DATA.map(p => [p.category, p.categoryLabel]));
    document.querySelector('#vPodcasts .page-hd').innerHTML = `
      <span class="pod-library-eyebrow">AUDIO · NOTEBOOKLM</span>
      <h1>Podcasts</h1>
      <p>Les questions et les repères de révision accompagnent chaque épisode.</p>`;
    const search = byId('podSearch');
    search.placeholder = 'Sujet, chapitre, mot-clé…';
    const chips = byId('podCategoryChips');
    chips.innerHTML = `<select id="podTopic" aria-label="Filtrer les épisodes" onchange="Podcasts.setCategory(this.value)">
      <option value="all">Tous les thèmes</option>
      <option value="resume">À reprendre</option><option value="favs">Mes favoris</option>
      ${[...categories].map(([key,title]) => `<option value="${key}">${esc(title)}</option>`).join('')}
    </select>`;
    document.querySelector('#vPodcasts .pod-filter-section').insertAdjacentHTML('afterend',
      '<p id="podCount" role="status"></p>');
    const player = byId('podcastFullPlayer');
    player.setAttribute('role','dialog');
    player.setAttribute('aria-modal','true');
    player.setAttribute('aria-labelledby','podFullTitle');
    player.inert = true;
    player.querySelector('.pod-full-notes-header').textContent = 'Question de révision';
    player.querySelector('.pod-full-header-eyebrow').textContent = 'PODCAST · NOTEBOOKLM';
    byId('podFullScrubber').insertAdjacentHTML('afterend',
      '<input type="range" id="podSeek" aria-label="Position dans l’épisode" min="0" max="100" step="0.1" value="0" oninput="Podcasts.seek(this.value)">');
    player.querySelector('.pod-full-controls').insertAdjacentHTML('afterend','<p id="podError" role="status"></p>');
    const mini = document.querySelector('#podcastPlayerCard .pod-mini-meta');
    mini.tabIndex=0;
    mini.setAttribute('role','button');
    mini.setAttribute('aria-label','Agrandir le lecteur');
    mini.onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){e.preventDefault();openFullPlayer();} };
    player.onkeydown = e => {
      if (e.key === 'Escape') { e.stopPropagation(); closeFullPlayer(); }
      if (e.key !== 'Tab') return;
      const controls = [...player.querySelectorAll('button:not(:disabled), input, a[href]')].filter(el=>el.offsetWidth);
      if (e.shiftKey && document.activeElement===controls[0]) { e.preventDefault(); controls.at(-1)?.focus(); }
      else if (!e.shiftKey && document.activeElement===controls.at(-1)) { e.preventDefault(); controls[0]?.focus(); }
    };
    filter();
  }

  function audioError() {
    if (!currentPodcast) return;
    const msg = byId('podError');
    if (msg) msg.innerHTML = `Lecture indisponible sur cet appareil. <a href="${esc(currentPodcast.audioUrl)}" target="_blank" rel="noopener">Ouvrir le fichier audio</a>`;
    if (byId('podPlayerSub')) byId('podPlayerSub').textContent = 'Audio indisponible · Ouvrir les repères';
    isPlaying = false;
    updatePlayButtons();
  }

  function initAudioElement() {
    if (typeof document === 'undefined') return;
    if (!audioElement) {
      audioElement = document.createElement('audio');
      audioElement.id = 'podAudioElement';
      audioElement.preload = 'metadata';
      document.body.appendChild(audioElement);

      audioElement.addEventListener('timeupdate', () => {
        bookmark();
        updateProgress();
      });

      audioElement.addEventListener('loadedmetadata', () => {
        const pos = saved[currentPodcast?.id];
        if (pos > 0 && pos < audioElement.duration - 1) audioElement.currentTime = pos;
      });
      audioElement.addEventListener('durationchange' , () => {
        updateDuration();
      });

      audioElement.addEventListener('play', () => {
        isPlaying = true;
        updatePlayButtons();
      });

      audioElement.addEventListener('pause', () => {
        isPlaying = false;
        bookmark(true);
        updatePlayButtons();
      });

      audioElement.addEventListener('ended', () => {
        isPlaying = false;
        updatePlayButtons();
        bookmark(true);
        const queue=getFilteredPodcasts();
        const i=queue.findIndex(p=>p.id===currentPodcast?.id);
        if (i>=0 && i+1<queue.length) nextPodcast();
      });

      audioElement.addEventListener('error', audioError);
    }
  }

  function prepareAudioSource(pod) {
    initAudioElement();
    if (!pod) return;
    const url = pod.audioUrl || ('audio/podcasts/' + pod.slug);
    if (audioElement.error || !audioElement.src.endsWith(url)) {
      audioElement.src = url;
      audioElement.load();
    }
    audioElement.playbackRate = playbackSpeed;
  }

  const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  function getFilteredPodcasts() {
    const words = normalize(searchQuery).split(/\s+/);
    return PODCASTS_DATA.filter(p => {
      if (activeCategory==='resume' && !saved[p.id]) return false;
      if (activeCategory==='favs' && !favorites.has(p.id)) return false;
      if (!['all','resume','favs',p.category].includes(activeCategory)) return false;
      const haystack=normalize([p.title,p.summary,p.categoryLabel,p.chapterTitle,p.chapter,...p.tags,...p.keyPoints].join(' '));
      return words.every(w=> /^\d+$/.test(w) ? +w===numberOf(p) : w==='chapitre'||haystack.includes(w));
    });
  }

  function setCategory(cat) {
    activeCategory = cat;
    byId('podTopic').value=cat;
    renderList();
  }

  function filter() {
    searchQuery = byId('podSearch').value;
    renderList();
  }

  function reset() {
    byId('podSearch').value = searchQuery = '';
    setCategory('all');
  }

  function notes(p) {
    const ch = numberOf(p);
    return `<ol class="podSteps">${p.keyPoints.map(text=>`<li>${esc(text)}</li>`).join('')}</ol>
      <div class="podStudy">
        <button type="button" onclick="Podcasts.openRelatedChapter('${p.chapter}')">Cours ${ch}</button>
        <button type="button" onclick="Podcasts.closeFullPlayer(); Fiches.choose(${ch})">Fiche ${ch}</button>
      </div>
      <a class="podSource" href="${esc(p.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(p.sourceTitle)} ↗</a>
      <small class="podNote">${esc(p.reviewNote)}</small>`;
  }

  function playGlyph(playing) {
    return `<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="currentColor"><path d="${playing?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3.5v17l15-8.5z'}"/></svg>`;
  }

  function soundCover(p){
    // Relief imprimé en fonction du numéro et de la durée, indépendant du flux audio.
    const n=numberOf(p);
    const lines=Array.from({length:19},(_,i)=>{
      const h=4+Math.pow(Math.cos(i*.38+p.durationSec),2)*28*Math.sin(i*Math.PI/18)+8*Math.sin(i*12+n)**2;
      return `<path d="M${14+4*i} ${44-h/2}v${h}"/>`;
    });
    return `<svg class="soundCover" aria-hidden="true" viewBox="0 0 100 100" data-tint="${(+p.id.slice(-2)-1)%5}">
      <circle cx="89" cy="5" r="44" opacity=".14" fill="currentColor"/><circle cx="9" cy="108" r="48" opacity=".2" fill="currentColor"/>
      <g stroke="currentColor" stroke-width="2.5" stroke-linecap="round">${lines.join('')}</g>
      <text x="12" y="87" fill="currentColor" font-size="16" letter-spacing="2" font-weight="800">${p.id.slice(-2)}</text>
    </svg>`;
  }

  function renderList() {
    const grid = byId('podcastsGrid');
    if (!grid) return;
    const focused = document.activeElement;
    const opened = new Set([...grid.querySelectorAll('details[open]')].map(d=>d.id));
    const list=getFilteredPodcasts();
    const mins=Math.round(list.reduce((t,p)=>t+p.durationSec,0)/60);
    const duration=[mins>=60?Math.floor(mins/60)+' h':'',mins%60?mins%60+' min':''].filter(Boolean).join(' ');
    byId('podCount').textContent = `${list.length} épisode${list.length===1?'':'s'}`+(duration?' · '+duration:'');
    if (!list.length) {
      grid.innerHTML = '<div class="podNoMatch">Aucun épisode dans cette sélection. <button onclick="Podcasts.reset()">Tout afficher</button></div>';
      return;
    }
    grid.innerHTML=list.map(p=>{
      const playing=currentPodcast?.id===p.id && isPlaying;
      const label=playing?'Mettre en pause':saved[p.id]?'Reprendre':'Écouter';
      return `<article class="podEntry" id="pod-card-${p.id}">
        ${window.EvcPublic?soundCover(p):''}
        <div class="podStamp">Chapitre ${numberOf(p)} <span>·</span> ${p.durationSec<120?'Capsule · ':''}${p.duration}${saved[p.id]?` · Reprise à ${time(saved[p.id])}`:''}</div>
        <h2>${favorites.has(p.id)?'<span class="podLoved" aria-label="Favori" role="img">♥ </span>':''}${esc(p.title)}</h2>
        ${saved[p.id]?`<progress class="podBookmark" aria-label="Position de reprise" value="${Number(saved[p.id])}" max="${p.durationSec}"></progress>`:''}
        <button type="button" id="listen-${p.id}" class="podListen" aria-label="${label} · ${esc(p.title)}" onclick="${playing?'Podcasts.togglePlay()':`Podcasts.openFullPlayer('${p.id}')`}">${playGlyph(playing)}</button>
        <p>${esc(p.summary)}</p>
        <details id="key-${p.id}" ${opened.has('key-'+p.id)?'open':''}>
          <summary id="expand-${p.id}">Repères EVC</summary>
          ${window.EvcReperes?.support(p.id,numberOf(p))||''}
          ${notes(p)}
        </details>
      </article>`;
    }).join('');
    if (focused?.id && !focused.isConnected) byId(focused.id)?.focus({preventScroll:true});
  }

  function selectPodcast(id, autoPlay = false) {
    const pod = (typeof PODCASTS_DATA !== 'undefined') ? PODCASTS_DATA.find(p => p.id === id) : null;
    if (!pod) return;
    bookmark(true);
    currentPodcast = pod;
    byId('podError').textContent = '';
    byId('podFullTotalDuration').textContent=pod.duration;
    document.querySelector('#podcastFullPlayer .pod-full-container').scrollTop=0;
    prepareAudioSource(currentPodcast);
    updatePlayerUI();
    renderList();
    const card = document.getElementById('podcastPlayerCard');
    if (autoPlay) {
      if (card) {
        card.classList.remove('is-hidden');
        card.classList.add('is-playing-now');
      }
      startPlay();
    }
  }

  function playPodcast(id) {
    const card = document.getElementById('podcastPlayerCard');
    if (card) {
      card.classList.remove('is-hidden');
      card.classList.add('is-playing-now');
    }
    if (!currentPodcast || currentPodcast.id !== id) {
      selectPodcast(id, true);
    } else {
      togglePlay();
    }
  }

  function togglePlay() {
    initAudioElement();
    const card = document.getElementById('podcastPlayerCard');
    if (card) {
      card.classList.remove('is-hidden');
      card.classList.add('is-playing-now');
    }
    if (!currentPodcast) {
      if (typeof PODCASTS_DATA !== 'undefined' && PODCASTS_DATA.length > 0) {
        selectPodcast(PODCASTS_DATA[0].id, true);
      }
      return;
    }

    if (isPlaying) {
      audioElement.pause();
    } else {
      startPlay();
    }
  }

  function startPlay() {
    initAudioElement();
    byId('podError').textContent = '';
    if (audioElement.error || !audioElement.src || audioElement.src === '' || audioElement.src === window.location.href) {
      prepareAudioSource(currentPodcast);
    }
    audioElement.playbackRate = playbackSpeed;
    const p = audioElement.play();
    if (p && typeof p.catch === 'function') {
      p.catch(err => {
        if (err.name!=='AbortError') audioError();
      });
    }
  }

  function replay(seconds) {
    if (!audioElement) return;
    audioElement.currentTime = Math.max(0, audioElement.currentTime - seconds);
  }

  function forward(seconds) {
    if (!audioElement) return;
    audioElement.currentTime = Math.min(audioElement.duration || 9999, audioElement.currentTime + seconds);
  }

  function seek(pct) {
    if (!audioElement || !audioElement.duration) return;
    audioElement.currentTime = (pct / 100) * audioElement.duration;
  }

  function seekTrack(e, track) {
    if (!audioElement || !audioElement.duration || !track) return;
    const rect = track.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, clickX / rect.width));
    audioElement.currentTime = pct * audioElement.duration;
  }

  function setSpeed(spd, btn) {
    playbackSpeed = parseFloat(spd) || 1.0;
    const cycleBtn = document.getElementById('podSpeedCycleBtn');
    if (cycleBtn) {
      cycleBtn.textContent = playbackSpeed + 'x';
    }
    document.querySelectorAll('.pod-speed-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    if (audioElement) {
      audioElement.playbackRate = playbackSpeed;
    }
  }

  function cycleSpeed() {
    const speeds = [1.0, 1.25, 1.5, 2.0];
    let curIdx = speeds.indexOf(playbackSpeed);
    if (curIdx === -1) curIdx = 0;
    const nextIdx = (curIdx + 1) % speeds.length;
    playbackSpeed = speeds[nextIdx];
    if (audioElement) {
      audioElement.playbackRate = playbackSpeed;
    }
    const cycleBtn = document.getElementById('podSpeedCycleBtn');
    if (cycleBtn) {
      cycleBtn.textContent = playbackSpeed + 'x';
    }
    const fullSpeedBtn = document.getElementById('podFullSpeedBtn');
    if (fullSpeedBtn) {
      fullSpeedBtn.textContent = playbackSpeed + 'x';
    }
    document.querySelectorAll('.pod-speed-btn').forEach(b => {
      b.classList.toggle('active', parseFloat(b.dataset.spd) === playbackSpeed);
    });
  }

  function openFullPlayer(id) {
    if (!ready) init();
    focusOrigin = document.activeElement?.id || (id && 'listen-'+id);
    const card = document.getElementById('podcastPlayerCard');
    if (card) {
      card.classList.remove('is-hidden');
      card.classList.add('is-playing-now');
    }
    if (id) {
      if (!currentPodcast || currentPodcast.id !== id) {
        selectPodcast(id, true);
      } else if (!isPlaying) {
        startPlay();
      }
    }
    const fullModal = document.getElementById('podcastFullPlayer');
    if (fullModal) {
      fullModal.classList.add('is-open');
      fullModal.setAttribute('aria-hidden', 'false');
      fullModal.inert = false;
      fullModal.querySelector('.pod-full-chevron').focus({preventScroll:true});
    }
    updateFullPlayerUI();
  }

  function closeFullPlayer() {
    const fullModal = document.getElementById('podcastFullPlayer');
    if (fullModal) {
      if (!fullModal.classList.contains('is-open')) return;
      fullModal.classList.remove('is-open');
      fullModal.inert = true;
      (byId(focusOrigin) || byId('podMainPlayBtn'))?.focus({preventScroll:true});
      fullModal.setAttribute('aria-hidden', 'true');
    }
  }

  function stepPodcast(delta) {
    const list = getFilteredPodcasts();
    if (!list.length) return;
    const idx=list.findIndex(p=>p.id===currentPodcast?.id);
    const next=idx<0 ? 0 : (idx+delta+list.length)%list.length;
    animateTrackChange(delta>0?'left':'right');
    selectPodcast(list[next].id,true);
  }

  function nextPodcast() { stepPodcast(1); }
  function prevPodcast() {
    if (audioElement?.currentTime>3) { audioElement.currentTime=0; bookmark(true); }
    else stepPodcast(-1);
  }

  function animateTrackChange(direction) {
    const artwork = document.getElementById('podFullArtwork');
    if (!artwork) return;
    artwork.classList.add(direction === 'left' ? 'swipe-left' : 'swipe-right');
    setTimeout(() => {
      artwork.classList.remove('swipe-left', 'swipe-right');
    }, 240);
  }

  function openRelatedChapter(chId) {
    if (!chId) return;
    closeFullPlayer();
    if (typeof showCh === 'function') {
      showCh(chId);
    } else if (typeof sw === 'function') {
      sw('ch');
    }
  }

  function updateFullPlayerUI() {
    if (!currentPodcast) return;
    const title = document.getElementById('podFullTitle');
    const chap = document.getElementById('podFullChapter');
    const headerSub = document.getElementById('podFullHeaderSub');
    const chBadge = document.getElementById('podFullChBadge');
    const coverIcon = document.getElementById('podFullCoverIcon');
    const catPill = document.getElementById('podFullCatPill');
    const notesBody = document.getElementById('podFullNotesBody');
    const speedBtn = document.getElementById('podFullSpeedBtn');
    const favBtn = document.getElementById('podFullFavBtn');

    if (title) title.textContent = currentPodcast.title;
    if (chap) chap.textContent = currentPodcast.chapterTitle || 'Gériatrie EVC';
    if (headerSub) headerSub.textContent = currentPodcast.categoryLabel;
    if (chBadge) chBadge.textContent = 'Chapitre '+numberOf(currentPodcast);
    if (coverIcon) coverIcon.textContent = currentPodcast.duration;
    if(window.EvcPublic){
      const cover=byId('podFullArtwork');
      cover.querySelector('.soundCover')?.remove();
      cover.insertAdjacentHTML('afterbegin',soundCover(currentPodcast));
      cover.dataset.tint=cover.querySelector('.soundCover').dataset.tint;
      document.querySelector('#podcastFullPlayer .pod-full-header-eyebrow').textContent='Épisode '+currentPodcast.id.slice(-2)+' sur '+PODCASTS_DATA.length;
    }
    if (catPill) catPill.textContent = 'Épisode '+currentPodcast.id.slice(-2);
    if (speedBtn) speedBtn.textContent = playbackSpeed + 'x';
    if (favBtn) {
      const fav=favorites.has(currentPodcast.id);
      favBtn.classList.toggle('active', fav);
      favBtn.setAttribute('aria-pressed',String(fav));
      favBtn.title = fav?'Retirer des favoris':'Mettre en favori';
    }
    if (notesBody) {
      notesBody.innerHTML=`<strong>${esc(currentPodcast.summary)}</strong>${notes(currentPodcast)}`;
    }
    updateFullPlayerTimes();
    updatePlayButtons();
  }

  function updateFullPlayerTimes() {
    if (!audioElement) return;
    const curSec = audioElement.currentTime || 0;
    const dur = audioElement.duration || 0;
    const pct = dur > 0 ? (curSec / dur) * 100 : 0;

    if(byId('podSeek')) byId('podSeek').value=pct;
    const fill = document.getElementById('podFullScrubberFill');
    if (fill) fill.style.width = pct + '%';

    const curTimeEl = document.getElementById('podFullCurrentTime');
    const durTimeEl = document.getElementById('podFullTotalDuration');

    if (curTimeEl) {
      const m = Math.floor(curSec / 60);
      const s = Math.floor(curSec % 60);
      curTimeEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    if (durTimeEl && dur > 0) {
      const m = Math.floor(dur / 60);
      const s = Math.floor(dur % 60);
      durTimeEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
  }

  function toggleFav() {
    if (!currentPodcast) return;
    const id=currentPodcast.id;
    if (favorites.has(id)) favorites.delete(id); else favorites.add(id);
    write('pod_favs',[...favorites]);
    renderList();
    updateFullPlayerUI();
  }

  function updatePlayerUI() {
    if (!currentPodcast) return;
    const titleEl = document.getElementById('podPlayerTitle');
    const subEl = document.getElementById('podPlayerSub');
    const coverIcon = document.getElementById('podPlayerIcon');
    const badgeEl = document.getElementById('podPlayerBadge');

    if (titleEl) titleEl.textContent = currentPodcast.title;
    if (subEl) subEl.textContent = `Chapitre ${numberOf(currentPodcast)} · ${currentPodcast.duration}`;
    if (coverIcon) coverIcon.textContent = currentPodcast.chapter ? currentPodcast.chapter.toUpperCase() : '';
    if (badgeEl) badgeEl.textContent = 'MASTERCLASS NOTEBOOKLM';
    updateDuration();
    updateFullPlayerUI();
  }

  function updateDuration() {
    const durEl = document.getElementById('podTotalDuration');
    if (durEl && audioElement && audioElement.duration && !isNaN(audioElement.duration)) {
      const m = Math.floor(audioElement.duration / 60);
      const s = Math.floor(audioElement.duration % 60);
      durEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    updateFullPlayerTimes();
  }

  function updatePlayButtons() {
    const mainBtn = document.getElementById('podMainPlayBtn');
    if (mainBtn) {
      const icon = mainBtn.querySelector('.pod-play-icon') || mainBtn;
      icon.innerHTML = playGlyph(isPlaying);
      mainBtn.classList.toggle('playing', isPlaying);
      mainBtn.title = isPlaying ? 'Mettre en pause' : 'Écouter';
    }
    const fullPlayBtn = document.getElementById('podFullPlayBtn');
    const fullPlayIcon = document.getElementById('podFullPlayIcon');
    const fullArtwork = document.getElementById('podFullArtwork');
    if (fullPlayIcon) fullPlayIcon.innerHTML = playGlyph(isPlaying);
    if (fullPlayBtn) fullPlayBtn.classList.toggle('playing', isPlaying);
    for (const button of [mainBtn,fullPlayBtn]) {
      button?.setAttribute('aria-label',isPlaying?'Mettre en pause':'Écouter');
    }
    if (fullArtwork) fullArtwork.classList.toggle('is-playing', isPlaying);
    renderList();
  }

  function updateProgress() {
    if (!audioElement) return;
    const curSec = audioElement.currentTime || 0;
    const dur = audioElement.duration || 0;
    const pct = dur > 0 ? (curSec / dur) * 100 : 0;

    const miniFill = document.getElementById('podProgressMiniFill');
    if (miniFill) {
      miniFill.style.width = pct + '%';
    }

    const curTimeEl = document.getElementById('podCurrentTime');
    const slider = document.getElementById('podProgress');

    if (curTimeEl) {
      const m = Math.floor(curSec / 60);
      const s = Math.floor(curSec % 60);
      curTimeEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    if (slider && dur > 0) {
      slider.value = pct;
    }

    updateFullPlayerTimes();
  }

  function closeMiniPlayer() {
    if (audioElement) {
      bookmark(true);
      try { audioElement.pause(); } catch (_) {}
      isPlaying = false;
    }
    const card = document.getElementById('podcastPlayerCard');
    if (card) {
      card.classList.remove('is-playing-now');
      card.classList.add('is-hidden');
    }
    closeFullPlayer();
    updatePlayButtons();
  }

  function esc(s) {
    if (!s) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  let touchStartX = 0;
  let touchStartY = 0;
  let touchDeltaX = 0;

  function setupSwipeGestures() {
    if (typeof document === 'undefined') return;
    const player = document.getElementById('podFullArtwork');
    if (!player) return;
    player.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchDeltaX = 0;
    }, { passive: true });

    player.addEventListener('touchmove', (e) => {
      touchDeltaX = e.touches[0].clientX - touchStartX;
    }, { passive: true });

    player.addEventListener('touchend', (e) => {
      const touchDeltaY = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(touchDeltaX) > 50 && Math.abs(touchDeltaX) > Math.abs(touchDeltaY) * 1.3) {
        if (touchDeltaX < -50) {
          nextPodcast();
        } else if (touchDeltaX > 50) {
          prevPodcast();
        }
      } else if (touchDeltaY > 80 && Math.abs(touchDeltaX) < 50) {
        closeFullPlayer();
      }
    }, { passive: true });
  }

  return {
    init,
    setCategory,
    reset,
    filter,
    selectPodcast,
    playPodcast,
    togglePlay,
    openFullPlayer,
    closeFullPlayer,
    nextPodcast,
    prevPodcast,
    openRelatedChapter,
    toggleFav,
    closeMiniPlayer,
    replay,
    forward,
    seek,
    seekTrack,
    setSpeed,
    cycleSpeed
  };
})();

if (typeof window !== 'undefined') {
  window.Podcasts = Podcasts;
}
