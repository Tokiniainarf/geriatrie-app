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
test('Switch between book and activity without copying the original content',()=>{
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
