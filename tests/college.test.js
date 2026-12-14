const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const ctx={window:{}};
for(const name of ['data-bundle.js','practice-data.js','college.js']){
 vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'..',name),'utf8'),ctx);
}
const {byChapter,blocks}=ctx.window.collegeReader;
test('College layout covers all non-blank book pages in order',()=>{
 const pages=Object.values(byChapter).flat();
 assert.equal(pages.length,342);
 assert.equal(new Set(pages).size,pages.length);
 assert(pages.every((n,i)=>n>(pages[i-1]||0)&&blocks(n)?.length));
 assert.equal(byChapter.ch10.at(-1),189);
 assert.equal(byChapter.ch11[0],191);
 assert.equal(byChapter.ch11.at(-1),206);
 assert.match(blocks(191)[0][1],/confusionnel/);
 assert.match(blocks(317)[0][1],/soins palliatifs/);
 assert.equal(blocks(317)[1][0],'s');
});
test('Each answer uses the corresponding structured entry',()=>{
 const {practice}=ctx.window.collegeReader;
 const items=['ch18','ch19','ch20'].flatMap(id=>practice(id));
 assert.equal(items.length,283);
 assert(items.every(q=>q.stem&&q.options&&q.answer));
 const sheet=practice('ch20');
 assert.equal(sheet[18].label,'QRM 19');
 assert.equal(sheet[19].label,'QRU 20');
 assert.equal(sheet[32].label,'QRM 33');
});
test('One reader shows a chapter or a practice item and preserves the original data',()=>{
 vm.runInNewContext(`
   const S={ch:'ch11'};
   const elements={chContent:{classList:{toggle(){},remove(){}},querySelector(){return {}}},colPage:{},collegeControls:{querySelectorAll(){return []}},vCh:{classList:{toggle(){}}}};
   const document={getElementById:k=>elements[k]};
   function updateReaderStatus(){}
   window.renderChapterContent=()=>{elements.chContent.innerHTML='study'};
   window.collegeReader.attach();
   window.renderChapterContent();
 `,ctx);
 assert.match(vm.runInNewContext('elements.chContent.innerHTML',ctx),/PDF 191/);
 vm.runInNewContext("S.ch='ch20';window.renderChapterContent()",ctx);
 assert.match(vm.runInNewContext('elements.chContent.innerHTML',ctx),/QRM 19/);
 vm.runInNewContext("S.ch=null;window.renderChapterContent()",ctx);
 assert.equal(vm.runInNewContext('elements.chContent.innerHTML',ctx),'study');
});

function readerScene(...scripts){
 const scene={};scene.window=scene;
 for(const name of ['data-bundle','college-layout','practice-data','college',...scripts]){
   vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'..',name+'.js'),'utf8'),scene);
 }
 return scene;
}
test('The single reading path includes all figures and tables and keeps the main headings short',()=>{
 const scene=readerScene(),figures=[],tables=[];
 const cc={classList:{toggle(){},remove(){}}};
 scene.document={getElementById:id=>id==='collegeControls'?{}:null};
 scene.updateReaderStatus=()=>{};
 scene.buildFigureBlock=n=>{figures.push(n);return '<figure></figure>'};
 scene.callRenderFaithfulTable=n=>{tables.push(n);return '<table></table>'};
 const {outline,view,practice}=scene.collegeReader;
 for(let i=1;i<=17;i++){
   const id='ch'+i,{parts}=outline(id);
   assert(parts.length>=3&&parts.length<=10,id);
   assert(parts.every((v,k)=>v.rows.length&&(!k||v.n>=parts[k-1].n)),id);
   assert(view(id,cc));
   assert.match(cc.innerHTML,/id="readFold"/);
   assert.doesNotMatch(cc.innerHTML,/Avant de lire|evcGoal|Me tester/);
   if(i===9){
     assert.equal(parts.length,6);
     assert.match(cc.innerHTML,/découvrir un trouble/);
   }
 }
 for(const id of ['ch18','ch19','ch20'])for(const q of practice(id))if(q.figureId)figures.push(q.figureId);
 assert.equal(figures.length,70);
 assert.equal(new Set(figures).size,70);
 assert.equal(new Set(tables).size,46);
});
test('Every chapter has a study sheet, a recall prompt and glossary coverage',()=>{
 const scene=readerScene('pocket','fiches'),{Fiches,Pocket}=scene;
 assert.equal(Fiches.cards.length,20);
 for(const [i,card] of Fiches.cards.entries()){
   assert(card[6]&&card[7]);
   assert.equal(card[0],vm.runInNewContext(`APP_DATA.chapters[${i}].t`,scene));
   assert.match(Fiches.recall(i+1),/<details><summary>Vérifier ma réponse/);
   for(const term of card.flat().join(' ').match(/\b[A-ZÉ]{2,}[0-9]*\b/g)||[])assert(Pocket.words[term],term);
 }
 assert.match(Pocket.words.MCI,/Mild Cognitive Impairment/);
 assert.match(Pocket.words.TNCL,/Trouble neurocognitif léger/);
 assert.doesNotMatch(Fiches.cards[8].flat().join(' '),/dosage médicaments anticholinergiques/i);
});

test('The medication directory keeps general medicine, urgent care and psychotropics searchable together',async()=>{
 const scene=readerScene('pocket');
 const filename=path.resolve(__dirname,'..','medicaments.js');
 const script=new vm.Script(fs.readFileSync(filename,'utf8'),{filename,importModuleDynamically:vm.constants.USE_MAIN_CONTEXT_DEFAULT_LOADER});
 script.runInNewContext(scene);
 await scene.Medicaments.ready;
 const {records}=scene.Medicaments;
 assert(records.length>=128);
 assert.equal(new Set(records.map(m=>m.dci)).size,records.length);
 assert(records.every(m=>m.use&&m.watch&&m.risk&&m.family&&m.url.startsWith('https://base-donnees-publique.medicaments.gouv.fr/')));
 assert(records.some(m=>m.acute)&&records.some(m=>m.f<5)&&records.some(m=>m.family==='Douleur'));
 assert.match(records.find(m=>m.names.includes('sinemet')).dci,/carbidopa/i);
 assert.match(records.find(m=>m.names.includes('modopar')).dci,/bensérazide/i);
 assert.match(records.find(m=>m.names.includes('doliprane')).dci,/paracétamol/i);
});
