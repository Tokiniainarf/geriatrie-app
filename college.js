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
    const rows=typeof PRACTICE_DATA!=='undefined'&&Array.isArray(PRACTICE_DATA[ch])?PRACTICE_DATA[ch]:null;
    return rows&&typeof Training!=='undefined'?Training.review(ch,rows):rows;
  }
  const sources={
    ch6:['HAS 2017 · Fracture de la hanche','https://www.has-sante.fr/jcms/c_2801173/fr/orthogeriatrie-et-fracture-de-la-hanche','Associer le bilan de la chute, la prévention secondaire de fracture et la récupération fonctionnelle.','play:fracture'],
    ch9:['HAS 2018 · Parcours cognitif','https://www.has-sante.fr/upload/docs/application/pdf/2018-05/parcours_de_soins_alzheimer.pdf#page=11','Comparer aux capacités antérieures avec un proche. Préciser le retentissement sur les activités complexes et rechercher les causes accessibles au traitement.','play:memory'],
    ch10:['HAS 2017 · Épisode dépressif','https://www.has-sante.fr/jcms/c_2800526/fr/depression-adulte-recommandations#page=16','Réévaluer rapidement la sécurité puis mesurer l’efficacité après plusieurs semaines à dose adaptée. Une intolérance précoce ne démontre pas une résistance.','play:resist'],
    ch11:['HAS 2009 · Confusion aiguë','https://www.has-sante.fr/jcms/c_819557/fr/','Un changement brutal et fluctuant de l’attention impose un bilan urgent, y compris si un trouble neurocognitif est déjà connu.','play:mixed'],
    ch12:['HAS 2024 · Risque de chute','https://www.has-sante.fr/upload/docs/application/pdf/2024-04/synthese_aps_personnes_agees_a_risque_de_chute.pdf#page=4','Dans le repérage du risque de chute de la HAS en 2024, un Timed Up and Go de plus de 15 secondes est un signal. Ce repère s’utilise après sécurisation, avec les autres critères du parcours.','play:wardfall'],
    ch13:['Assurance Maladie · Plaies chroniques','https://www.ameli.fr/medecin/exercice-liberal/memos/pathologies-rhumatismales/prise-charge-suivi/suivi/suivi-ville-plaies-chroniques','Évaluer la profondeur, les tissus, la vascularisation et les exsudats. Adapter la décharge, la prévention et le pansement.','play:dressing'],
    ch14:['HAS 2021 · Dénutrition dès 70 ans','https://www.has-sante.fr/upload/docs/application/pdf/2021-11/reco368_recommandations_denutrition_pa_cd_20211110_v1.pdf#page=14','Dès 70 ans, il faut au moins un critère phénotypique et un critère étiologique. Le seuil diagnostique d’IMC est inférieur à 22 kg/m². Une fois le diagnostic établi, une albuminémie ≤ 30 g/L est un critère de sévérité.','play:weight'],
    ch15:['Association française d’urologie · Rétention','https://www.urofrance.org/lafu-academie/formation-du-college/referentiel-du-college-durologie-6eme-edition/chapitre-20-item-347-retention-aigue-durine/','Devant des mictions par petites quantités, penser aussi au regorgement et examiner la région sus-pubienne.','play:p1'],
    ch16:['HAS 2015 · Arrêt des benzodiazépines','https://www.has-sante.fr/jcms/c_2038262/fr/modalites-d-arret-des-benzodiazepines','Reconstituer les prises réelles, l’indication et la durée. Prévoir une réduction progressive individualisée avec suivi pour une prise chronique.','topic:psy'],
    ch17:['HAS 2024 · Midazolam en soins palliatifs','https://www.has-sante.fr/jcms/p_3527471','Distinguer le traitement de la douleur de la sédation. Préciser l’objectif avec le patient et l’équipe, tracer la décision et surveiller la tolérance.','play:pump']
  };
  const $=id=>document.getElementById(id);
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const rich=t=>(window.Pocket?.gloss(t)||escape(t)).replace(/( ?\[\d+(?:, ?\d+)*\])/g,'<span class="bookRef">$1</span>');
  const fold=(title,body)=>`<details class="readDetail"><summary>${escape(title)}</summary>${body}</details>`;
  const scrollToEl=el=>el?.scrollIntoView?.({block:'start',behavior:'instant'});
  function reveal(el){
    const chain=[];
    for(let p=el;p;p=p.parentElement)if(p.tagName==='DETAILS')chain.unshift(p);
    for(const node of chain)node.open=true;
  }
  // Restrict repairs to known OCR breaks so real hyphens and column breaks survive.
  const splices=new Set(('personnes myocardique représentent hospitalisation ototoxiques traitement arthroscanner conventionnelles recommandations découvrir plusieurs diagnostic neurofibrillaires cholinestérase abdominales négation scientifiques Parkinson lipothymies produits délétère nutritionnelle hypogastrique principalement systématique potassium vieillissement importantes bienveillance').split(' '));
  // Limites inclusives des cellules et des étiquettes d'illustrations dans le PDF.
  // Les corps des tableaux restent associés à leur titre, y compris entre deux pages.
  const mediaRanges={
    31:[4,12],35:[9,14],47:[0,41],49:[0,9,12,12],50:[12,26],51:[1,8],
    53:[0,5,11,15],54:[19,32],55:[4,13],61:[9,32],64:[1,18],65:[2,33],66:[13,31],67:[0,16],79:[6,17],
    91:[1,7,19,33],94:[1,6],102:[1,25],107:[2,35],111:[0,18],112:[14,21],114:[13,31],
    121:[16,22],122:[1,7],124:[1,36],126:[11,28],131:[8,41],145:[3,9],146:[13,22],147:[15,19],
    148:[0,0,11,31],149:[5,31],150:[0,11],164:[14,32],182:[2,11,18,28],183:[21,25],
    195:[9,26],198:[4,10],200:[16,30],204:[1,18],212:[1,17],213:[3,24],219:[1,18,21,28],
    227:[5,24],229:[1,14],232:[0,6,11,18],233:[0,9],237:[0,3,6,27],238:[16,32],
    239:[1,10,13,21],240:[0,1,3,4],241:[0,1,4,4],250:[5,8],254:[8,9],255:[1,19],256:[4,10],
    257:[20,24],258:[0,8],261:[1,16],262:[1,11],271:[14,24],273:[2,9],274:[0,21],275:[1,20],
    285:[11,25],290:[1,20],291:[2,22],292:[5,11],308:[8,30],315:[18,24],316:[12,17]
  };
  const continuations=new Set(['107.37','111.20','167.14','216.19','217.1','233.11','273.1','274.23','285.10','291.1','292.4','315.17']);
  const pageText=new Map();
  function originalTable(id,n,t){
    const data=window.COLLEGE_LAYOUT?.tables?.[id];
    if(!data)return '';
    if(!pageText.has(n))pageText.set(n,clean(rawPages.get(n).normalize('NFC')));
    const text=pageText.get(n);
    if(window.COLLEGE_LAYOUT.pages?.[n]?.[0]!==text.length)return '';
    const [cells,head]=data;
    const values=cells.map(row=>row.map(cell=>cell?.map(a=>{
      if(typeof a==='string')return a;
      const at=Math.floor(a/10000);
      return text.slice(at,at+a%10000);
    }).join('')));
    const group=(row,i)=>'<tr>'+row.map((value,j)=>{
      if(value==null)return '';
      let width=1,height=1;
      while(j+width<row.length&&row[j+width]==null)width++;
      while(width===1&&i+height<values.length&&values[i+height].slice(0,j+1).every(v=>v==null))height++;
      const h=i===0&&head||j===0&&row.length>1;
      const content=value.split(/\s+(?=[•–] )/).map(x=>'<span>'+rich(x)+'</span>').join('');
      return '<'+(h?'th scope="'+(i===0&&head?'col':'row')+'"':'td')+(width>1?' colspan="'+width+'"':'')+
        (height>1?' rowspan="'+height+'"':'')+'>'+content+'</'+(h?'th':'td')+'>';
    }).join('')+'</tr>';
    const caption=t.replace(/^(Tableau [\d.]+) [ABC] /,'$1 ');
    return '<div class="manualCaption">'+escape(caption)+'</div><div class="manualGrid" tabindex="0" role="region" aria-label="'+escape(caption)+'"><table aria-label="'+escape(caption)+'">'+
      (head?'<thead>'+group(values[0],0)+'</thead>':'')+'<tbody>'+values.map((row,i)=>head&&!i?'':group(row,i)).join('')+'</tbody></table></div>';
  }
  function readingRows(n){
    const data=blocks(n),out=[],skip=mediaRanges[n]||[];
    const mapped=window.COLLEGE_LAYOUT?.tables && window.COLLEGE_LAYOUT.pages?.[n]?.[0]===clean(rawPages.get(n).normalize('NFC')).length;
    for(let i=0;i<data.length;i++){
      let [k,t]=data[i];
      if(mapped&&skip.some((a,j)=>!(j%2)&&i>=a&&i<=skip[j+1]))continue;
      if(mapped&&continuations.has(n+'.'+i)&&out.length){out.at(-1)[1]+=' '+t;continue}
      if(k==='s'&&/^(?:[a-zà-ÿ]|2018\))/.test(t)&&out.at(-1)?.[0]==='s'){out.at(-1)[1]+=' '+t;continue}
      if(/^[•▪■–\s]+$/.test(t))continue;
      if(n===83&&i===9){out.push([k,t.replace(/ Ce qu'il faut anticiper$/,''),i],['sub',"Ce qu'il faut anticiper",i]);continue}
      if(n===35&&i===15)k='sub';
      if(n===241&&i===6){k='p';t=t.replace(/^C /,'')}
      if(k==='b')t=t.replace(/^([•–])\s*·?\s*/, '$1 ');
      if(k==='p'&&/^(?:Autonomie|Dépendance|Démarche|But|Description|Remarques|Important|Quand \?|Pourquoi \?|Comment \?|Trouble neurocognitif (?:léger|majeur)|Station unipodale|Timed up and go test|Stop walking while talking test|Five times sit-to-stand test|Stade [1-4]|Soins de nursing|Installation au fauteuil|Poids|Indice de masse corporelle|Albuminémie|Sarcopénie|Déshydratation|Catalogue mictionnel)$/.test(t))k='sub';
      if((k==='t'||k==='p')&&t.startsWith('❯')){
        for(const str of t.split(/❯+\s*(?:·\s*)?/).filter(Boolean))out.push(['b','– '+str.trim(),i]);
        continue;
      }
      if(k==='p'&&out.at(-1)?.[0]==='b'&&out.at(-1)[1].startsWith('– ')&&/^[a-zà-ÿ(]/.test(t)&&!/[.;:!?]$/.test(out.at(-1)[1])){
        out.at(-1)[1]+=' '+t;continue;
      }
      out.push([k,t,i]);
    }
    return out;
  }
  // Repères de lecture éditoriaux, distincts des intertitres du livre.
  const openings={
    ch1:['Âge et vieillissement','Enjeux économiques','Vulnérabilité liée à l’âge','Mécanismes du vieillissement','Réserves fonctionnelles','Pistes de recherche'],
    ch2:['Présentation clinique','Reconnaître la fragilité'],
    ch3:['Autonomie et dépendance','Aides et dépendance à l’hôpital',,,, 'Prévenir la perte d’autonomie','Organiser les aides'],
    ch4:['La démarche éthique','Choisir une protection','Cadre légal présenté dans le manuel'],
    ch5:['Repérer les difficultés au quotidien','Fréquence et caractéristiques','Acuité visuelle et cécité','Situation de départ'],
    ch6:['Os et fractures','Remodelage de l’os','Risques et antécédents','Poids des fractures','Démarche en schéma',,'Préserver le capital osseux'],
    ch7:[,'Fréquence et terrain',,'Localisation et fréquence','Diagnostic différentiel'],
    ch8:['Comprendre la douleur',,'Étapes de l’évaluation','Principes du traitement'],
    ch9:['De la plainte au diagnostic','Étapes de l’entretien','Rechercher une cause',,'Situation de départ'],
    ch10:[,'Entretien clinique','Évaluer la sévérité',,'Situation de départ'],
    ch11:['Définir la confusion',,,,'Situation de départ'],
    ch12:['Définition et circonstances','Le cycle du pas','Observer la marche','Motif de consultation',,'Suites de la chute','Situation de départ'],
    ch13:['Identifier une immobilisation',,'Conséquences de l’alitement',,'Situation de départ'],
    ch14:['Équilibre nutritionnel',,,'Comprendre les habitudes alimentaires','Situation de départ'],
    ch15:[,'Structurer le bilan',,'Situation de départ'],
    ch16:['Risque médicamenteux','Thérapeutique','Psychotropes et vieillissement','Comprendre l’anémie'],
    ch17:['Définitions','Étapes du raisonnement','Choix du patient et de l’équipe']
  };
  const labels={
    '35.16':'Instabilité génomique','35.17':'Raccourcissement des télomères','36.1':'Altérations épigénétiques',
    '36.2':'Perte de protéostasie','36.3':'Détection des nutriments','36.4':'Dysfonction mitochondriale',
    '36.5':'Sénescence cellulaire','36.6':'Épuisement des cellules souches','36.7':'Communication entre les cellules',
    '47.44':'Exemples cliniques','48.0':'Deuxième situation clinique','59.19':'Quand et comment évaluer l’autonomie ?',
    '88.7':'Objectifs de la consultation gériatrique','96.8':'Analyse du cas','130.6':'Synthèse de la situation',
    '155.8':'Vieillissement cognitif','156.0':'Quand et comment évaluer les fonctions cognitives ?',
    '157.10':'Trouble neurocognitif majeur','174.3':'Analyse des priorités','188.18':'Analyse du cas',
    '201.13':'Analyse du cas','205.4':'Analyse du cas','222.15':'Analyse du cas','236.11':'Physiopathologie',
    '242.17':'Dispositifs de prévention','244.4':'Analyse du cas','265.8':'Analyse du cas',
    '278.15':'Analyse du cas','296.1':'Analyse du cas','297.4':'Informer et décider ensemble'
  };
  const proseBreaks=new Set(['161.15','289.0','32.16','52.11','81.13','127.23','137.8','167.3','299.22','309.15','309.21']);
  // Une figure ou un encadré intercalé à une césure de page peut interrompre une phrase.
  const interrupted={'34.0':7,'49.15':5,'53.7':2,'94.7':2,'233.13':4,'234.1':2};
  function outline(ch){
    const rows=[];
    for(const n of byChapter[ch])for(const [k,t,pos] of readingRows(n)){
      const pointer=n+'.'+pos,prev=rows.at(-1),left=prev?.t.match(/(\p{L}+)-$/u),right=t.match(/^(?:• )?(\p{L}+)/u);
      if(interrupted[pointer]&&window.COLLEGE_LAYOUT?.tables){
        const start=rows.at(-interrupted[pointer]);
        if(start&&/^[pb]$/.test(start.k)){
          start.t+=' '+t;continue;
        }
      }
      if(left&&right&&splices.has(left[1]+right[1])){
        prev.t=prev.t.slice(0,-1)+t.replace(/^• /,'');continue;
      }
      if(proseBreaks.has(pointer)&&prev){prev.t+=' '+t.replace(/^•\s*/, '');continue}
      const lead=labels[pointer];
      if(!lead&&k==='p'&&prev&&/^[pb]$/.test(prev.k)&&/^[a-zà-ÿ]/.test(t)&&!/[.:;!?…-]$/.test(prev.t)){
        prev.t+=' '+t;continue;
      }
      rows.push({k,t,n,lead});
    }
    if(ch==='ch17'){
      // La fin du chapitre précède l'encadré de cas sur le feuillet 326.
      const here=rows.findIndex(r=>r.n===326&&/^Mises en situation/.test(r.t));
      const end=rows.findIndex(r=>r.n===326&&/^D\. Organiser/.test(r.t));
      if(here>=0&&end>here)rows.splice(here,0,...rows.splice(end,rows.findIndex(r=>r.n>326)-end));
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
    if(ch==='ch3'||ch==='ch4'){
      const intro=meta.findLastIndex(r=>r.k==='t')+1;
      if(intro&&intro<meta.length)parts[0].rows.unshift(...meta.splice(intro));
    }
    if(ch==='ch16')for(const section of parts.filter(p=>p.topic)){
      const body=section.rows.findIndex(r=>r.k==='s'&&/^I\.\s/.test(r.t));
      if(body>0)meta.push({k:'h',t:section.title,n:section.n},...section.rows.splice(0,body));
    }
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
  function dateNote(text,title,url){
    return `<aside class="sourceYear">${escape(text)} <a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(title)}</a></aside>`;
  }
  function tableBlock(id,table){
    if(id==='14.4'){
      const [,url,criteria]=sources.ch14;
      return dateNote('Le tableau du livre reprend les critères de 2007. '+criteria,'HAS 2021 · Voir tous les critères',url)+fold('Consulter le tableau historique de 2007',table);
    }
    if(id==='16.2')return dateNote('Le calendrier vaccinal évolue chaque année.','Ministère de la Santé · Calendrier en vigueur','https://sante.gouv.fr/prevention-en-sante/preserver-sa-sante/calendrier-vaccinal')+fold('Consulter le tableau du manuel de 2021',table);
    return table;
  }
  function layout(rows){
    let out='',list=false,last=0;
    for(let i=0;i<rows.length;i++){
      const {k,t,n}=rows[i];
      if(list&&k!=='b'){out+='</ul>';list=false}
      if(last!==n&&!list){out+=`<small class="pageMark">Livre p. ${n-26} · PDF ${n}</small>`;last=n}
      if(t==='Timed up and go test')out+=dateNote(sources.ch12[2],sources.ch12[0],sources.ch12[1]);
      if(t==='Encadré 16.1')out+=dateNote('Ce passage décrit les recommandations de 2008. Pour une situation réelle, vérifier le protocole en vigueur.','HAS · Document de 2008','https://www.has-sante.fr/upload/docs/application/pdf/2008-09/surdosage_en_avk_situations_a_risque_et_accidents_hemorragiques_-_synthese_des_recommandations_v2.pdf');
      const fig=t.match(/^Fig\. (\d+\.\d+)(?!\d)/),tab=t.match(/^Tableau (\d+\.\d+)(?!\d)/);
      if(fig&&typeof buildFigureBlock==='function'){
        const media=buildFigureBlock(fig[1],'');
        if(media){
          out+=`<div class="readMedia" data-figure="${fig[1]}">${media}${fold('Lire la légende du Collège',paragraphs(t))}</div>`;
          continue;
        }
      }
      if(tab){
        const fallback=typeof callRenderFaithfulTable==='function'?callRenderFaithfulTable(tab[1]):'';
        let table=originalTable(tab[1],n,t)||fallback;
        if(table&&tab[1]==='14.4'&&rows[i+1]?.t.startsWith('IMC :'))table+=paragraphs(rows[++i].t);
        if(table){
          out+='<div class="readMedia" data-table="'+tab[1]+'">'+tableBlock(tab[1],table)+'</div>';
          continue;
        }
      }
      if(k==='b'){
        if(!list)out+='<ul>';
        const line=t.replace(/^[•▪■–]\s*/,'').replace(/^[ABC] (?=[A-ZÀ-Ü])/,'').replace(/^([A-Z]\.) [ABC] (?=[A-ZÀ-Ü])/,'$1 ');
        const numbered=/^(?:\d+[.)]|[A-Z]\.) /.test(line);
        list=true;out+=`<li${numbered?' class="readNumber"':t.startsWith('–')?' class="readIndent"':''}>${line.length>440?paragraphs(line):rich(line)}</li>`;
      }else if(k==='a')out+=fold('Vérifier ma réponse',paragraphs(t));
      else if(k==='h'||k==='s'||k==='sub')out+=`<h3>${rich(t)}</h3>`;
      else if(k==='f')out+=`<p class="readingCaption">${rich(t)}</p>`;
      else if(k==='t')out+=`<div class="readingRow">${t.split(' · ').map(x=>'<span>'+rich(x)+'</span>').join('')}</div>`;
      else if(/^[ABC] /.test(t))out+=paragraphs(t.slice(2)).replace('<p>',`<p><i class="col-rank" title="Rang du Collège">${t[0]}</i> `);
      else out+=paragraphs(t);
    }
    return out+(list?'</ul>':'');
  }
  function segments(rows,part,ch){
    const groups=[];
    let size=0;
    for(const [idx,row] of rows.entries()){
      const heading=row.k==='s'||row.k==='h';
      const last=rows[idx-1];
      // Garder ensemble une légende et son contenu, les étapes d’une liste et les titres sur deux lignes.
      const canBreak=last&&!/^[sh]$/.test(last.k)&&!/^Encadré /.test(last.t);
      const split=canBreak&&(row.lead&&size>280||heading&&(size>610||size>100&&/^(?:[IVX]+\. |[A-Z]\. |Mises? en situation|Points clés)/.test(row.t)));
      if(!groups.length||split){groups.push([]);size=0}
      groups.at(-1).push(row);size+=row.t.length;
    }
    if(groups.length===1)return layout(rows);
    return groups.map((group,i)=>{
      const first=group[0],h=/^[hs]$/.test(first.k);
      const heading=h?first.t:first.lead||openings[ch]?.[part]||'Notions de départ';
      return `<details class="readSegment" name="passage-${part}" ${i?'':'open'}><summary>${escape(heading)}</summary>${layout(h||first.t===heading?group.slice(1):group)}</details>`;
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
      if(!item||!btn||typeof QuizMode==='undefined')return;
      const body=cc.querySelector('.pqcm-answer-body');
      if(body)body.innerHTML=QuizMode.correctionHTML(item);
      if(q.revised)cc.querySelector('.pqcm-type')?.append(' · Adapté');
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
  function restoreProgress(pk,ch,items){
    // Une ancienne coupure pouvait se trouver au milieu d’un tableau. Conserver la
    // position relative dans la même partie et la sauvegarde de ses anciens repères.
    if(pk.get('manualEdition.'+ch)==='book')return;
    const before=[null,[8,2,3,5,6,7,1],[18,3,2],[2,3,3,1,9,3,6,5,2],[4,10,6,1],[5,10,13,2,1],
      [2,3,2,8,9,9,2,1],[7,19,7,8,2,1],[4,5,13,7,2,1],[4,11,20,11,3,2],[5,6,7,6,2,1],
      [6,4,10,7,3,1],[4,3,4,15,1,2,2,1],[5,1,24,1,2,1],[3,9,14,19,2,2],[6,10,5,2,1],
      [16,28,16,17,1],[9,8,5,1]][Number(ch.slice(2))];
    if(before&&before.reduce((a,b)=>a+b,0)===Number(pk.get('total.'+ch))){
      let done;
      try{done=JSON.parse(pk.get('done.'+ch)||'[]')}catch{}
      if(!Array.isArray(done))done=[];
      const positions=items.map((_,i)=>Number(pk.get('segment.'+ch+'.'+i))||0);
      pk.save('manualPrevious.'+ch,JSON.stringify({done,positions}));
      const migrated=[];
      items.forEach((item,i)=>{
        const count=Math.max(1,item.querySelectorAll('.readSegment').length);
        const ratio=count/before[i];
        const locate=j=>Math.min(count-1,Math.max(0,Math.floor(j*ratio)));
        pk.save('segment.'+ch+'.'+i,locate(positions[i]));
        const read=done.filter(uid=>typeof uid==='string'&&uid.startsWith(i+'.'));
        if(read.length>=before[i]){
          for(let j=0;j<count;j++)migrated.push(i+'.'+j);
        }else for(const id of read)migrated.push(i+'.'+locate(Number(id.split('.')[1])||0));
      });
      const ids=[...new Set(migrated)];
      pk.save('done.'+ch,JSON.stringify(ids));pk.save('count.'+ch,ids.length);
    }
    pk.save('manualEdition.'+ch,'book');
  }
  let gridObserver;
  function view(ch,cc){
    const controls=$('collegeControls'),ns=byChapter[ch];
    if(!controls||!ns)return false;
    const pk=window.Pocket,questions=practice(ch),n=Number(ch.slice(2));
    $('vCh')?.classList.toggle('is-college',true);
    cc.classList.toggle('college-flow',true);
    cc.classList.remove('study-reader','practice-reader','dense-mode');
    cc.classList.toggle('pPages',pk?.get('pages')==='1');
    cc.classList.toggle('pCream',pk?.get('cream')==='1');
    controls.innerHTML='';
    gridObserver?.disconnect();
    if(questions){exercises(ch,questions,cc);return true}
    const {parts,meta}=outline(ch),key='part.'+ch;
    const old=Number(pk?.get('cursor.'+ch))||0;
    let part=Math.max(0,Math.min(parts.length-1,Number(pk?.get(key)??parts.findLastIndex(p=>p.head<=old))||0));
    const ref=sources[ch];
    cc.innerHTML=`<div class="readPlan"><button type="button" id="readIndex">Plan · ${part+1} / ${parts.length}</button><span id="passageProgress" role="status"></span><button type="button" id="readFold">Tout replier</button><button type="button" id="readLook" aria-label="Confort de lecture">Aa</button></div>`+
      parts.map(({title,rows},i)=>{
        const mins=Math.max(1,Math.round(rows.reduce((w,r)=>w+r.t.split(/\s+/).length,0)/200));
        return `<details class="readPart" data-part="${i}" name="chapter-${ch}" ${i===part?'open':''}><summary><span>${escape(title)}</span><small>${mins} min</small></summary><section class="readBody">${segments(rows,i,ch)}
          ${i<parts.length-1?`<button class="nextRead" data-jump="${i+1}">Lu · partie suivante →</button>`:`<button class="nextRead" onclick="Fiches.choose(${n})">Lu · réviser avec la fiche →</button>`}</section></details>`;
      }).join('')+
      (ref&&!['ch12','ch14'].includes(ch)?`<aside class="readSource"><b>${escape(ref[0])}</b>${paragraphs(ref[2])}<a href="${escape(ref[1])}" target="_blank" rel="noopener noreferrer">Consulter la source ↗</a></aside>`:'')+
      (meta.length?fold('Objectifs et plan du Collège',layout(meta)):'')+
      (pk?`<nav class="pageActions"><a href="neurogarde/index.html#play:${pk.guide[n-1][3]}">Cas clinique 3D →</a></nav>`:'');
    updateReaderStatus(cc,false);
    if(!pk)return true;
    const items=[...cc.querySelectorAll('.readPart')],close=$('readFold'),index=$('readIndex');
    restoreProgress(pk,ch,items);
    if(typeof ResizeObserver==='function'){
      gridObserver=new ResizeObserver(entries=>{
        for(const {target} of entries){
          if(!target.clientWidth)continue;
          target.previousElementSibling.classList.toggle('slideTable',target.scrollWidth>target.clientWidth+1);
        }
      });
      cc.querySelectorAll('.manualGrid').forEach(el=>gridObserver.observe(el));
    }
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
    // L’index pointe sur les figures du texte, même au sein d’une partie repliée.
    const figures=[...cc.querySelectorAll('.readMedia[data-figure]')];
    if(figures.length){
      const thumb=(media,k)=>{
        const id=media.dataset.figure;
        const caption=media.querySelector('h4')?.textContent||getManualFigureMeta()[id]?.title||media.closest('.readSegment')?.querySelector('summary')?.textContent||'Voir dans le chapitre';
        const label='Figure '+id+' · '+caption;
        const img=media.querySelector('img'),svg=media.querySelector('.fig-svg-wrap svg');
        const src=img?.getAttribute('src')||(svg?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg)):'');
        return `<button type="button" data-illustration="${k}" title="${escape(label)}" aria-label="${escape(label)}">
          ${src?`<img alt="" src="${escape(src)}">`:'<svg aria-hidden="true" width="30" height="28" viewBox="0 0 32 28" stroke="currentColor" fill="none" stroke-width="1.7"><rect x="10" y="2" width="12" height="7" rx="2"/><path d="M16 9v5M7 18v-4h18v4"/><rect x="2" y="18" width="10" height="7" rx="2"/><rect x="20" y="18" width="10" height="7" rx="2"/></svg>'}<span>${id}</span>${figures.length===1?`<b>${escape(caption)}</b>`:''}</button>`;
      };
      index.parentElement.insertAdjacentHTML('afterend',
        `<nav class="courseArt" aria-label="Figures du chapitre">
         <div>${figures.length===1?'Figure du chapitre':'Figures du chapitre'}<small>Collège · 5ᵉ éd. · 2021</small></div>
         <div class="courseThumbs" style="--figcols:${figures.length===7?7:Math.min(6,figures.length)}">${figures.map(thumb).join('')}</div></nav>`);
      for(const button of cc.querySelectorAll('[data-illustration]')){
        const media=figures[+button.dataset.illustration],item=media.closest('.readPart');
        if(!item)continue;
        const segment=media.closest('.readSegment');
        const i=items.indexOf(item),j=[...item.querySelectorAll('.readSegment')].indexOf(segment);
        button.onclick=()=>{
          jump(i,j);
          media.tabIndex=-1;
          media.focus({preventScroll:true});
          scrollToEl(media);
          requestAnimationFrame(()=>{if(document.activeElement===media)scrollToEl(media)});
        };
      }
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
      const d=pk.show('Confort de lecture',`<p>Taille des caractères</p><div class="pSet"><button data-size="-1">A−</button><button data-size="1">A+</button></div><div class="pSet"><button data-paper>Fond crème</button><button data-pages>${cc.classList.contains('pPages')?'Masquer':'Afficher'} les pages et renvois</button></div>`);
      d.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{adjustReaderText(+b.dataset.size);d.close()});
      d.querySelector('[data-paper]').onclick=()=>{pk.save('cream',cc.classList.toggle('pCream')?'1':'0');d.close()};
      d.querySelector('[data-pages]').onclick=()=>{pk.save('pages',cc.classList.toggle('pPages')?'1':'0');d.close()};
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
