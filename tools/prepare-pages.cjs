/* GitHub Pages processes the repository root with Jekyll. This is a second build
   target for Gériatrie App. Never glob data, media, or the private static build. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createHash}=require('node:crypto'),{execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..');
process.chdir(root);
const check=process.argv.includes('--check');
const read=f=>fs.readFileSync(f,'utf8');
const write=(f,data)=>{
  if(check){
    if(!fs.existsSync(f)||!Buffer.from(data).equals(fs.readFileSync(f)))throw Error('Régénérer avec node tools/prepare-pages.cjs · '+f);
  }else if(!fs.existsSync(f)||!Buffer.from(data).equals(fs.readFileSync(f)))fs.writeFileSync(f,data);
};
const dir='diffusion/evc-pub-';
const routes={accueil:'index.html',jeu:'neurogarde/index.html',cache:'sw.js',maj:'actualiser.html'};
function page(name,html){
  if(/\{\{|\{%/.test(html))throw Error('Le gabarit doit rester statique · '+name);
  const target=routes[name];
  write(dir+name+path.extname(target),'---\nlayout: null\npermalink: /'+target+'\n---\n'+html.trim()+'\n');
}
const css=['style.css','podcasts.css','workspace.css','pulse.css','mobile.css','revision.css','essentiels.css','protocoles-evc.css','presentations.css','manuel-evc.css','evc-annales.css',dir+'lecture.css','clinical-entretien.css',dir+'supports.css',dir+'studio.css',dir+'memos.css'];
const scripts=['neurogarde/src/parcours.js','neurogarde/src/pansements.js',dir+'reperes.js',dir+'manuel.js',dir+'cours.js',dir+'base.js',
  dir+'images.js',dir+'references.js',dir+'planches.js',dir+'fonctions.js',dir+'mouvement.js',dir+'cognition.js',dir+'soins.js',
  'essentiels-a.js','essentiels-b.js','essentiels-c.js',dir+'memos.js','fiches.js',dir+'annales.js','evc-series.js',dir+'blancs-chatgpt.js',dir+'reperes-blancs.js',dir+'priorite.js','evc-annales.js','evc-reperes.js',
  'protocoles-has-officiels.js','clinical-pathways.js','clinical-entretien.js','clinical-assistant.js',dir+'pharmacie.js','workspace.js',
  dir+'supports.js',dir+'cartes.js','podcasts-app.js','notebook-interactive.js','brainfeed.js',dir+'liaison.js',dir+'export.js',dir+'outils.js',dir+'scores.js','diffusion/coupes-3d.js',dir+'application.js'];
// Liste fermée de clichés sous licence. N'autoriser que les fichiers contrôlés, sans scanner de dossier.
const pictureCredits=vm.runInNewContext(read(dir+'images.js')+';Iconographie',Object.create(null),{timeout:1000});
const clinicalPictures=Object.values(pictureCredits).map(({file,author,source,license,terms,sha256})=>{
  if(!/^diffusion\/evc-med-[a-z-]+\.(?:png|jpg|webp)$/.test(file)||
    !(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(source)||
      /^https:\/\/pmc\.ncbi\.nlm\.nih\.gov\/articles\/(?:PMC7213680\/figure\/FIG[123]|PMC9187729\/figure\/Fig1|PMC13050467\/figure\/FIG[123]|PMC10937807\/figure\/Fig[47]|PMC13755702\/figure\/f2|PMC12548762\/figure\/FIG[12])\/$/.test(source))||!author||
    !/^(?:CC0|Domaine public|CC BY(?:-SA)? [234]\.\d)$/.test(license)||
    !terms.startsWith('https://creativecommons.org/')||
    createHash('sha256').update(fs.readFileSync(file)).digest('hex')!==sha256)throw Error('Document de cours ou licence à contrôler · '+file);
  return file;
});
// Seuls les cinq sujets originaux peuvent être téléchargés en PDF sur le site.
const mocks=[1,2,3,4,5].map(n=>'diffusion/EVC-Geriatrie-ChatGPT-0'+n+'.pdf');
const media=[...mocks,dir+'memos.png',dir+'rythme-04.svg',dir+'rythme-05.svg',...clinicalPictures,dir+'pptxgen.js',dir+'edition.js',dir+'ecg.png',dir+'talon-0.webp',dir+'talon-1.webp',dir+'icone.svg',dir+'app.webmanifest'];
const shared=['style.css','game.js','scene.jpg','outfit.woff2','nunito.woff2','outfit-LICENSE.txt','nunito-LICENSE.txt','three-LICENSE.txt'].map(f=>'neurogarde/'+f);
// Inventaire fermé des fichiers audio et maillages. Aucun fichier de travail,
// aucune ressource d'une autre édition ne peut entrer par découverte automatique.
const pack3D=Object.entries(require('./ressources-3d.json')).map(([name,digest])=>{
 if(!/^neurogarde\/(?:marcel\.bin|patiente\.glb|tripo\/(?:patient|soignante|medecin|elise|aidante|chariot|lit|chevet|moniteur|paravent|fenetre|porte|deambulateur|fauteuil|tablette|tete)\.glb|son\/(?:repliques\.json|(?:r\d{3}|beep|click|drawer|fabric|packet|place|service|shut|battant|pas-a|pas-b|poignee|rail|roule|tissu|verrou)\.mp3|stetho\/(?:NOTICE\.txt|sources\.json|[A-Z0-9_]+\.mp3)))$/.test(name)||
    createHash('sha256').update(fs.readFileSync(name)).digest('hex')!==digest)throw Error('Ressource 3D à contrôler · '+name);
 return name;
});
const staticFiles=[...css,...scripts,...media,...shared,...pack3D,'neurogarde/credits-3d.txt'].sort();
const templates=Object.keys(routes).map(k=>dir+k+path.extname(routes[k]));
const allow=[...staticFiles,...templates];
const hash=data=>createHash('sha256').update(data).digest('hex');
const fingerprint=f=>hash(fs.readFileSync(f)).slice(0,12);
function annales(){
  // Keep the original identifiers for drafts. The public cases have their
  // own wording and document descriptions, separate from the source scans.
  const papers={
    EVCF:JSON.parse(read('tools/annales-fondamentales.json')),
    EVCP:JSON.parse(read('tools/annales-pratiques.json'))
  };
  const source=vm.runInNewContext(read('annales-texte.js')+';ANNALES_TEXTE.collections',Object.create(null),{timeout:1000});
  // Ces deux questions donnent dans le même paragraphe des résultats
  // nécessaires à la question suivante. On les conserve dans le dossier.
  const embedded=new Set(['q2019-2-7','q2011-1-7']);
  const collections={};
  for(const [key,paper] of Object.entries(papers)){
    collections[key]={sessions:source[key].sessions.map(({id,year,archive,cases,instruction,warning})=>{
      if(!/^https:\/\/www\.cng\.sante\.fr\//.test(archive)||!/^evc[fp]-\d{4}$/.test(id))throw Error(id);
      const dossiers=cases.map(({intro,items},d)=>{
        const caseId=(key==='EVCF'?'q':'p')+year+'-'+(d+1);
        const c=paper[caseId];
        if(!c||!!intro!==!!c.intro?.trim()||!!intro!==!!c.focus?.trim()||c.items.length!==items.length)
          throw Error('Dossier incomplet · '+caseId);
        delete paper[caseId];
        const questions=items.map(({id,a,tip,synthese,note,ref,label,img,before},i)=>{
          if(!Array.isArray(a)||!ref?.startsWith('https://')||!/^[a-z0-9-]+$/.test(id))throw Error(id);
          const item=c.items[i];
          if(item.id!==id||!item.q?.trim()||/^Question [0-9]+$/.test(item.q)||!!item.before!==(!!before||embedded.has(id))||!!item.document!==!!img)throw Error('Vérifier la question · '+id);
          return {id,q:item.q,before:item.before,document:item.document,a,tip,synthese,note,ref,label};
        });
        return {intro:c.intro,focus:c.focus,items:questions};
      });
      const session={id,year,archive,adapted:true,cases:dossiers};
      if(instruction){
        if(!['evcf-2025','evcf-2023'].includes(id))throw Error('Consigne à vérifier · '+id);
        session.instruction=year===2023
          ?'Donnez exactement le nombre de réponses demandé. Une réponse en trop entraîne un zéro à la question.'
          :'Donnez exactement le nombre de réponses demandé. Une réponse en trop peut entraîner un zéro à la question.';
      }
      if(warning){
        if(id!=='evcf-2020')throw Error('Numérotation à vérifier · '+id);
        session.warning='Le dossier 1 comporte deux questions numérotées 4 dans le sujet initial. La numérotation suit ici l’ordre de lecture, de 1 à 6.';
      }
      return session;
    })};
    if(Object.keys(paper).length)throw Error('Dossier sans correspondance · '+Object.keys(paper).join(', '));
  }
  write(dir+'annales.js','/* Dossiers reformulés et corrigés pédagogiques non officiels. */\nconst ANNALES_TEXTE='+JSON.stringify({collections}).replaceAll('{"id":"', '\n{"id":"')+';\n');
}
function pharmacy(){
  const {buildSync}=require('../neurogarde/node_modules/esbuild');
  const output=buildSync({entryPoints:['medicaments.js'],bundle:true,format:'iife',minify:true,write:false,metafile:true});
  for(const f of Object.keys(output.metafile.inputs)){
    if(f!=='medicaments.js'&&!/^neurogarde\/src\/[a-z-]+\.js$/.test(f))throw Error('Unexpected dependency '+f);
  }
  write(dir+'pharmacie.js',output.outputFiles[0].contents);
}
function accueil(){
  const source=read('index.html');
  function between(a,b){
    const from=source.indexOf(a),to=source.indexOf(b,from+1);
    if(from<0||to<0)throw Error(a+' → '+b);
    return source.slice(from,to);
  }
  const main=between('<body>','  <!-- PARCOURS LIES -->')
    .replace('neurogarde/cover.webp','neurogarde/scene.jpg')
    .replace('MANUEL CNEG · 5ᵉ ÉDITION','MANUEL ILLUSTRÉ · EVC')
    .replace('CNEG · 5e édition · 2021','Édition publique · EVC')
    .replace('Les 20 chapitres','Cours et entraînement')
    .replace('Un thème, un item…','Un thème, une figure, une notion…')
    .replace('Filtrer la bibliothèque','Chercher dans les cours et les figures')
    .replace('class="ws-library-tools"','id="publicTools" class="ws-library-tools"')
    .replace('<div class="ws-welcome">','<div id="updateStatus" role="status" hidden></div><div class="ws-welcome">');
  const bottom=source.match(/<nav class="bottom-nav".*?<\/nav>/)[0];
  const players=between('  <div class="view" id="vPresentations">','  <!-- FLASHCARDS -->').replace(/^ +$/gm,'')+
    between('  <!-- BRAINFEED -->','  <!-- DICTIONNAIRE MÉDICAL -->')
      .replace('<div class="bf-header">',`<button type="button" class="bfExitVideos" onclick="goBack()" aria-label="Quitter le Feed">×</button>
        <span id="bfVideoPosition"></span><div class="bf-header">`)
      .replace(/(?=<button [^>]+data-session="visual")/, `<button type="button" class="bf-session-tab" data-session="fiches" onclick="BrainFeed.selectSession('fiches')" role="tab" aria-selected="false">Fiches</button>\n      `)
      .replace('id="bfPlaylistSheet"','id="bfPlaylistSheet" inert')
      .replace('<div class="bf-sheet-tabs"',`<div class="bfFind"><input type="search" id="bfSearchVideos" placeholder="Rechercher une vidéo…" aria-label="Chercher dans les vidéos du thème">
        <span role="status" id="bfSearchCount"></span></div><div class="bf-sheet-tabs"`);
  const audio=between('  <!-- Spotify Docked Mini Player','<nav class="bottom-nav"');
  const extras=['Quiz','Erreurs','Ch','Scores','Dash','Dict','Set','Fav','Graph','Flash'].map(v=>
    '<div class="view" id="v'+v+'">'+(v==='Erreurs'?'<h1>À revoir</h1><div id="evcReviewQueue"></div>':'')+'</div>');
  const head=between('<!DOCTYPE html>','<meta name="description"')+
    '<title>Gériatrie · Révisions EVC</title>\n<meta name="description" content="Réviser la gériatrie avec des chapitres illustrés, des dossiers EVC et des cas cliniques interactifs.">\n'+
    '<link rel="icon" href="'+dir+'icone.svg"><link rel="manifest" href="'+dir+'app.webmanifest">\n'+
    between('<link rel="preload" href="neurogarde/outfit','<link rel="preload" href="data-')+
    between('<style>','</style>')+'</style>\n'+css.map(f=>'<link rel="stylesheet" href="'+f+'?v='+fingerprint(f)+'">').join('\n')+'\n</head>\n';
  page('accueil',head+main+
    '<div class="view" id="vSynth"><div class="page-hd"><h1>Fiches par chapitre</h1></div><div id="synthGrid" class="synth-grid"></div></div>\n'+
    between('  <!-- Lecteur commun','  <!-- SETTINGS -->')+players+extras.join('\n')+'\n</main>\n'+audio+bottom+
    '\n<noscript>Active JavaScript pour ouvrir les outils de révision.</noscript>\n'+
    scripts.map(f=>'<script src="'+f+'?v='+fingerprint(f)+'"></script>').join('\n')+'\n</body></html>');
}
function compile(){
  const {catalog,bank}=require('./supports-pages.cjs')();
  write(dir+'supports.js',catalog);
  write(dir+'cartes.js',bank);
  write(dir+'outils.js',require('./scores-pages.cjs')());
  annales();pharmacy();accueil();
  page('jeu',read('neurogarde/index.html').replace(/(game\.js|style\.css)\?v=\d+/g,(_,f)=>f+'?v='+fingerprint('neurogarde/'+f)));
  page('maj',read('tools/maj-public.html').replace('READER_DIGEST',
    [dir+'annales.js','evc-annales.js',dir+'scores.js'].map(fingerprint).join(':')));
  const files=Object.fromEntries(staticFiles.map(f=>[f,hash(fs.readFileSync(f))]));
  for(const [key,file] of Object.entries(routes)){
    if(key!=='cache')files[file]=hash(read(dir+key+'.html').split('\n').slice(4).join('\n'));
  }
  const worker=read('tools/cache-public.js');
  const version=hash(JSON.stringify(files)+worker).slice(0,16);
  page('cache',worker.replace("'VERSION_PUBLIC'",JSON.stringify(version)).replace('/* ASSETS */{}',JSON.stringify(files,null,2)));
  // Jekyll 3.10 matches 'include' by entry basename even for nested files.
  // Never opt into a generic index.html or data.js name anywhere in the tree.
  const included=[...new Set(allow.flatMap(f=>f.split('/')))].sort();
  const alwaysExclude=['*','**/*','images','assets','icons','audio','dist','data.js','data-bundle.js','sw.js','app.js','index.html','annales-texte.js','notebook-decks-data.js','podcasts-data.js','tests','tools','node_modules'];
  write('_config.yml','# Generated by tools/prepare-pages.cjs. Default deny. No private edition assets.\n'+
    'title: Gériatrie · Révisions EVC\ntheme: null\nexclude: '+JSON.stringify(alwaysExclude)+'\ninclude: '+JSON.stringify(included)+'\n');
  const listed=execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{maxBuffer:24e6}).toString().split('\0').filter(Boolean);
  if(listed.some(f=>/(^|\/)\.nojekyll$/.test(f)))throw Error('Jekyll must be enabled');
  for(const f of listed){
    if(f.split('/').every(part=>included.some(name=>part.startsWith(name)))&&!allow.includes(f))throw Error('Ambiguous public filename · '+f);
  }
  for(const f of allow){
    if(!listed.includes(f)||!fs.lstatSync(f).isFile())throw Error('Missing public file · '+f);
    if(/\.(?:js|html|css)$/.test(f)&&/(drive\.google\.com|docs\.google\.com|[a-z0-9.-]+\.preview\.chatgpt\.site|(?:src|href)=["'](?:images|assets|audio)\/)/i.test(read(f)))throw Error('Unexpected media or private destination · '+f);
  }
  console.log('Pages '+version+' · '+Object.keys(files).length+' fichiers hors ligne');
}
if(require.main===module)compile();
module.exports={staticFiles,templates,routes,allow};
