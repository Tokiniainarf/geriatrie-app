/* Catalogue des supports déjà publiés dans le dépôt. Le panier Pages ne reçoit
   aucun fichier audio, vidéo, PDF ou export d'image. Aucun accès au manuel. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8');
const revision='9c290e118d7eaee9fde3b968a5fc8e82bdd70fab';
const base='https://raw.githubusercontent.com/Tokiniainarf/geriatrie-app/'+revision+'/';
const files=[
  'flashcards-expanded.js','mega-flashcards.js','flashcards-evc.js',
  ...Array.from({length:9},(_,i)=>'mega-flashcards-'+(i+2)+'.js'),
  // Les deux anciens fichiers « annales » sont des entraînements fictifs numérotés.
  'annales.js','annales-expanded.js','cas-evc-2024.js','cas-evc-2023.js','cas-evc-2020-2022.js','cas-evc-2018-2019.js',
  'cas-evc-2015-2017.js','cas-evc-2010-2014.js','cas-interactifs.js','situations-evc.js'
];
function supports(){
  // Mêmes corrections et filtres que l'app complète. Ni OCR, ni énoncés des annales.
  const sandbox={window:{},document:{getElementById:()=>null,addEventListener(){}},
    localStorage:{getItem:()=>null,setItem(){}},console};
  const source=[
    'const FLASHCARDS=[],FLASHCARDS_A=[],FLASHCARDS_B=[],FLASHCARDS_C=[],FLASHCARDS_MEMOS=[];',
    'const ANNALES_V2=[],SYNTHESIS=[],PROTOCOLES_URGENCE=[];',
    ...files.map(read),
    "if([...ANNALES,...ANNALES_EXPANDED].some(c=>c.official||c.year||c.annee||!Number.isInteger(c.id)))throw Error('Document hors des séries fictives');",
    ...['editorial.js','brainfeed.js','podcasts-data.js','notebook-decks-data.js'].map(read),
    '({pools:BrainFeed.audit().pools,podcasts:PODCASTS_DATA,decks:INTERACTIVE_NOTEBOOKS})'
  ].join('\n;\n');
  const {pools,podcasts,decks}=vm.runInNewContext(source,sandbox,{timeout:5000});
  const videos=pools.visualExplanations.filter(v=>v.isVideo).map(v=>v.media);
  const pages=decks.flatMap(d=>Array.from({length:d.pageCount},(_,i)=>d.dir+'/p'+String(i+1).padStart(2,'0')+'.jpg'));
  const episodes=podcasts.map(p=>p.audioUrl);
  const checked=(paths,n,regex)=>{
    assert.equal(new Set(paths).size,n);assert.equal(paths.length,n);
    for(const f of paths)assert(regex.test(f)&&fs.lstatSync(f).isFile(),f);
  };
  checked(videos,106,/^images\/feed\/videos\/[a-zA-Z0-9_-]+\.mp4$/);
  checked(episodes,27,/^audio\/podcasts\/[a-zA-Z0-9_-]+\.m4a$/);
  checked(pages,387,/^images\/notebooks\/ch[\dx]{1,2}-[a-z0-9-]+\/p\d\d\.jpg$/);
  assert.equal(decks.length,27);
  const posters=[...new Set([...pools.piegeExam,...pools.chiffreCle].map(c=>c.image)
    .filter(f=>f?.startsWith('images/feed/')))];
  checked(posters,posters.length,/^images\/feed\/(?:(?:illustrative|educatif)\/)?[a-z0-9-]+\.(?:jpg|webp)$/);
  const emit=(key,data)=>'const '+key+'=[\n'+data.map(x=>JSON.stringify(x)).join(',\n')+'\n];\n';
  const catalog='/* Produit par tools/supports-pages.cjs · identifiants historiques, lecture à la demande. */\n'+
    emit('PODCASTS_DATA',podcasts)+emit('INTERACTIVE_NOTEBOOKS',decks)+
    'const mediaOrigin='+JSON.stringify(base)+';\n'+
    'const feedPaths=new Set('+JSON.stringify([...videos,...posters])+');\n'+
    'function feedSource(path){return feedPaths.has(path)?mediaOrigin+path:""}\n'+
    'for(const p of PODCASTS_DATA)p.audioUrl=mediaOrigin+p.audioUrl;\n'+
    'for(const d of INTERACTIVE_NOTEBOOKS)d.dir=mediaOrigin+d.dir;\n';
  // Les identifiants de répétition espacée et les textes proviennent du même moteur.
  assert.equal(pools.flashRecall.length,164);
  assert.equal(pools.casChoc.length,293);
  assert.equal(pools.quizFlash.length,24);
  const pick=({srs, ...c})=>c;
  const bank='/* Cartes éditoriales et cas fictifs du Feed après les filtres de l’application. */\n'+
    emit('feedRecall',pools.flashRecall.map(pick))+emit('feedCases',pools.casChoc.map(pick));
  assert(!/https?:\/\/|<(?:img|script)|images\/|\.pdf\b/i.test(bank),'Vérifier la banque du Feed');
  return {catalog,bank};
}
module.exports=supports;
