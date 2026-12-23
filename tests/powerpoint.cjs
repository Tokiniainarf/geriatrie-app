/* Exporter réellement dans Chromium puis vérifier chaque image avec python-pptx.
   Par défaut, les requêtes vers les images publiques utilisent leur copie du dépôt.
   PPT_LIVE=1 teste le premier diaporama depuis le réseau. */
'use strict';
const {chromium}=require('playwright');
const {join,resolve,basename}=require('node:path');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4319/geriatrie-app/');
assert(['localhost','127.0.0.1','tokiniainarf.github.io'].includes(root.hostname));
const live=process.env.PPT_LIVE==='1';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
  const page=await browser.newPage({viewport:{width:360,height:780},locale:'fr-FR',isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  let partial=false;
  if(!live)await page.route('https://raw.githubusercontent.com/**/images/notebooks/**',route=>{
    const f=route.request().url().split('/images/notebooks/').pop();
    assert.match(f,/^[a-zA-Z0-9_-]+\/p\d{2}\.jpg$/);
    if(partial&&f.endsWith('p05.jpg'))return route.abort();
    return route.fulfill({path:resolve('images/notebooks',f),headers:{'Access-Control-Allow-Origin':'*'}});
  });
  await page.goto(new URL('?mode=presentations',root).href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__geriBooted);
  const items=await page.evaluate(()=>NotebookUI.list().map(({id,dir,pageCount})=>({id,dir,pageCount})));
  assert.equal(items.length,27);
  const l=s=>page.locator(s);
  assert.equal(await l('.nbBook [data-pptx]').count(),items.length);
  assert.equal(await l('script[src*="pptxgen"]').count(),0);
  const files=fs.mkdtempSync(join(require('os').tmpdir(),'evc-ppt-'));
  let n=0,downloaded=0;
  page.on('download',()=>downloaded++);
  for(const [index,d] of items.entries()){
    if(live&&index>0)break;
    const slug=basename(d.dir);
    const src=join('images/notebooks',slug);
    const trigger=index?l('[data-pptx="'+d.id+'"]'):l('#nbFullscreen .nbPpt');
    if(!index){
      await l('[data-deck="'+d.id+'"]').tap();
      await l('.nbRibbon [data-jump="2"]').tap();
      await page.waitForFunction(()=>document.querySelector('#nbSlideImg').src.endsWith('p03.jpg'));
    }
    const wait=page.waitForEvent('download',{timeout:35000});
    await trigger.tap();
    const file=await wait;
    assert.match(file.suggestedFilename(),/\.pptx$/);
    const out=join(files,slug+'.pptx');
    await file.saveAs(out);
    execFileSync('python3',['-c',`
from pptx import Presentation
from pathlib import Path
import sys
doc=Presentation(sys.argv[1])
assert len(doc.slides)==int(sys.argv[3])
for i, slide in enumerate(doc.slides,1):
    assert len(slide.shapes)==1
    s=slide.shapes[0]
    assert s.image.blob==(Path(sys.argv[2])/('p%02d.jpg'%i)).read_bytes()
    assert abs(s.width/s.height-s.image.size[0]/s.image.size[1]) < 0.0001
    assert min(s.top,s.left)>=-1 and s.width+s.left<=doc.slide_width+1 and s.height+s.top<=doc.slide_height+1
`,out,src,String(d.pageCount)]);
    n+=d.pageCount;
    if(!index){
      await page.keyboard.press('Escape');
      assert.equal(await page.evaluate(id=>localStorage.getItem('gDeck.'+id),d.id),'2');
      console.log('Fichier vérifié',out);
    }
    if(!process.env.PPT_KEEP)fs.unlinkSync(out);
  }
  if(!live){
    assert.equal(n,387);
    partial=true;
    await l('.nbFind input').fill('architecture');
    await l('.nbBook [data-pptx]').first().press('Enter');
    await l('.nbBook .nbProgress').first().filter({hasText:'incomplet'}).waitFor();
    assert.equal(downloaded,27);
    assert(await l('.nbBook [data-pptx]').first().isEnabled());
  }
  if(!process.env.PPT_KEEP)fs.rmdirSync(files);
  assert.deepEqual(errors,[]);
  console.log(downloaded,'PowerPoint,',n,'diapositives identiques aux originaux.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
