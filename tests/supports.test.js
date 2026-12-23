/* Lecture locale des deux catalogues. Les données de l’édition complète ne sont
   jamais ajoutées à l’artefact Pages. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict'),{test}=require('node:test');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');

function load(files,publicEdition){
 const s=vm.createContext({window:{},document:{getElementById(){return null},addEventListener(){}},
  console,localStorage:{getItem:key=>key==='bf_srs'?'{"9502":{"nextReview":123},"case-1-q1":{"nextReview":456}}':null,setItem(){}}});
 for(const f of [...files,'brainfeed.js'])vm.runInContext(read(f),s,{filename:f});
 const data=JSON.parse(vm.runInContext('JSON.stringify({pools:BrainFeed.audit().pools,podcasts:PODCASTS_DATA,decks:INTERACTIVE_NOTEBOOKS})',s));
 for(const q of data.pools.quizFlash)q.options.sort((a,b)=>a.text.localeCompare(b.text));
 if(publicEdition){
   const root=vm.runInContext('mediaOrigin',s);
   assert.match(root,/^https:\/\/raw\.githubusercontent\.com\/Tokiniainarf\/geriatrie-app\/[0-9a-f]{40}\/$/);
   const relative=url=>{assert(url.startsWith(root));return url.slice(root.length)};
   for(const p of data.podcasts)p.audioUrl=relative(p.audioUrl);
   for(const d of data.decks)d.dir=relative(d.dir);
   assert.equal(vm.runInContext("feedSource('images/chapters/figure.jpg')",s),'');
   for(const v of data.pools.visualExplanations.filter(x=>x.isVideo)){
     assert.equal(relative(vm.runInContext('feedSource('+JSON.stringify(v.media)+')',s)),v.media);
   }
 }
 return data;
}
const old=load(['data-bundle.js','editorial.js','podcasts-data.js','notebook-decks-data.js']);
const current=load(['diffusion/evc-pub-supports.js','diffusion/evc-pub-cartes.js'],true);

test('Feed · mêmes cartes, cas, choix, corrigés, identifiants et rappels',()=>{
 for(const key of ['quizFlash','flashRecall','casChoc','memoJour','piegeExam','chiffreCle','visualExplanations']){
   const expected=old.pools[key],actual=current.pools[key];
   assert.equal(actual.length,expected.length,key);
   actual.forEach((card,i)=>assert.deepEqual(card,expected[i],key+' '+card.id));
 }
 assert.equal(current.pools.flashRecall.find(x=>x.srsKey===9502).srs.nextReview,123);
 assert.equal(current.pools.casChoc.find(x=>x.srsKey==='case-1-q1').srs.nextReview,456);
});
test('Les 27 pistes et les 27 diaporamas sont identiques aux catalogues historiques',()=>{
 assert.deepEqual(current.podcasts,old.podcasts);
 assert.deepEqual(current.decks,old.decks);
 assert.equal(current.decks.reduce((n,d)=>n+d.pageCount,0),387);
});
