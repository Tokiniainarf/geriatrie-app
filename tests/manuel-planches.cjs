/* Tests en lecture seule du site public et de ses documents cliniques.
   Profils temporaires. Aucun accès aux révisions personnelles. */
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4181/geriatrie-app/');
assert(['localhost','127.0.0.1','tokiniainarf.github.io'].includes(root.hostname));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-webgl']});
 try{
 const context=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:360,height:740},locale:'fr-FR'});
 const p=await context.newPage(),l=s=>p.locator(s),errors=[],failed=[],dir=process.env.QA_DIR;
 p.on('pageerror',err=>{errors.push(err.message);console.error(err.message.slice(0,200))});
 p.on('response',r=>{if(r.status()>=400)failed.push(r.url())});
 const nav=async query=>{await p.goto(new URL(query,root).href);await p.waitForFunction(()=>window.__geriBooted)};
 p.setDefaultTimeout(13000);
 // Le lien de mise à jour doit également fonctionner depuis un profil vide.
 await p.goto(new URL('actualiser.html?chapitre=ch13&figure=escarre-mousses&vue=2',root).href);
 await p.waitForURL(u=>u.pathname.endsWith('/index.html')&&u.search==='?chapitre=ch13&figure=escarre-mousses&vue=2',{timeout:85000});
 await p.waitForFunction(()=>window.__geriBooted&&navigator.serviceWorker.controller);
 assert.equal(await l('#figure-escarre-mousses').getAttribute('data-view'),'1');
 await nav('?mode=library');
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:85000});
 await context.setOffline(true);
 await l('[data-chapter=ch1] .ws-chapter-open').tap();
 await l('.guideToVisual').press('Enter');
 assert(await l('#coursePictures').isVisible());
 if(dir)await p.screenshot({path:dir+'/sommaire.png'});
 await l('[data-picture=mitral]').tap();
 const target=l('#figure-mitral');
 assert(await target.locator('.guideZoom').evaluate(e=>e===document.activeElement));
 if(dir)await p.screenshot({path:dir+'/doppler.png'});
 await target.locator('[data-side="1"]').press('Enter');
 await target.locator('.guideZoom').press('Enter');
 const dialog=l('dialog.plateDialog');
 await dialog.locator('[data-side="2"]').press('Enter');
 for(let i=0;i<5;i++)await p.keyboard.press('=');
 assert.equal(await dialog.locator('output').innerText(),'350 %');
 assert(await dialog.locator('.guideCanvas').evaluate(el=>el.scrollWidth/el.clientWidth>3.4));
 await p.keyboard.press('Escape');
 await dialog.waitFor({state:'detached'});
 assert.equal(await target.getAttribute('data-view'),'2');
 assert.equal(new URL(p.url()).search,'?chapitre=ch1&figure=mitral&vue=3');
 await target.locator('[data-plates]').tap();
 assert(await l('[data-picture=mitral]').evaluate(e=>e===document.activeElement));
 await p.keyboard.press('Escape');
 await l('.goToKeys').press('Enter');
 assert(await l('.chapterKeys').evaluate(e=>e===document.activeElement));
 assert.equal(new URL(p.url()).search,'?chapitre=ch1&cles=1');
 await nav('?chapitre=ch1&figure=mitral&vue=3');
 assert.equal(await target.getAttribute('data-view'),'2');
 assert(await target.locator('.guideZoom').evaluate(e=>e===document.activeElement));
 await nav('?chapitre=ch8&figure=echelles-douleur&vue=2');
 const demo=l('#figure-echelles-douleur'),range=demo.locator('[data-platevalue]'),dr=dialog.locator('[data-platevalue]');
 assert.equal(await range.inputValue(),'47');
 assert.equal(await range.getAttribute('aria-valuetext'),'47 mm sur 100 mm');
 if(dir)await demo.screenshot({path:dir+'/reglette.png'});
 await range.press('Home');assert.equal(await range.inputValue(),'0');
 await range.press('End');await range.press('ArrowLeft');
 assert.equal(await range.getAttribute('aria-valuetext'),'99 mm sur 100 mm');
 await demo.locator('.guideZoom').tap();
 assert.equal(await dr.inputValue(),'99');
 await dr.press('ArrowLeft');
 await dialog.locator('[data-side="0"]').tap();
 assert.equal(await dr.inputValue(),'6');
 await dr.press('ArrowRight');
 await dialog.locator('[data-side="1"]').press('Enter');
 assert.equal(await dr.inputValue(),'98');
 await dialog.locator('[data-side="0"]').tap();
 await p.keyboard.press('Escape');
 await dialog.waitFor({state:'detached'});
 assert(await demo.locator('.guideZoom').evaluate(e=>e===document.activeElement));
 assert.equal(await range.inputValue(),'7');
 await demo.locator('[data-side="1"]').press('Enter');
 assert.equal(await range.inputValue(),'98');
 await nav('?mode=library');
 const search=l('#librarySearch');
 await search.fill('hydrocellulaire');
 const row=l('[data-chapter=ch13] .ws-chapter-open');
 assert.match(await row.innerText(),/Reconnaître un hydrocellulaire/);
 if(dir)await p.screenshot({path:dir+'/chercher-mousse.png'});
 await row.tap();
 await p.waitForFunction(()=>document.activeElement?.closest('#figure-escarre-mousses'));
 assert.equal(new URL(p.url()).searchParams.get('figure'),'escarre-mousses');
 const mousse=l('#figure-escarre-mousses');
 await mousse.locator('[data-side="1"]').tap();
 await mousse.locator('img').evaluate(el=>el.decode());
 assert.match(await mousse.locator('img').getAttribute('src'),/mousse-talon/);
 await p.waitForFunction(()=>JSON.parse(localStorage['evc.guide.ch13.point']||'{}').vue===2);
 if(dir)await p.screenshot({path:dir+'/pansement.png'});
 assert.equal(new URL(p.url()).search,'?chapitre=ch13&figure=escarre-mousses&vue=2');
 await p.reload();
 await p.waitForFunction(()=>document.activeElement?.closest('#figure-escarre-mousses'));
 assert.equal(await mousse.getAttribute('data-view'),'1');
 await l('#bnav [data-v=home]').tap();
 await l('#resumeStudy').tap();
 assert.equal(await mousse.getAttribute('data-view'),'1');
 assert(await mousse.locator('.guideZoom').evaluate(e=>e===document.activeElement));
 await l('#chapterPosition').tap();
 await l('button[data-drill="1"]').press('Enter');
 assert(await l('[data-sub="1-6"]').isVisible());
 if(dir)await p.screenshot({path:dir+'/plan-detail.png'});
 await l('[data-sub="1-6"]').press('Enter');
 const colon=l('#etape-1-6');
 assert.match(await colon.innerText(),/Pseudo-obstruction/);
 assert.equal(new URL(p.url()).search,'?chapitre=ch13&partie=1&sous=6');
 assert(await colon.evaluate(e=>e===document.activeElement&&e.getBoundingClientRect().top>=68&&e.getBoundingClientRect().top<140));
 await nav('?chapitre=ch13');
 assert.match(await l('.continueReading').innerText(),/Pseudo-obstruction/);
 await l('.continueReading').tap();
 assert(await colon.evaluate(e=>e===document.activeElement));
 await nav('?chapitre=ch13&figure=figure&vue=1');
 const heel=l('figure[data-heel]');
 assert.equal(await heel.getAttribute('data-heel'),'0');
 await heel.locator('.guideCompare button').last().tap();
 assert.equal(new URL(p.url()).search,'?chapitre=ch13&figure=figure&vue=2');
 await p.reload();
 await heel.locator('.guideZoom').waitFor();
 assert.equal(await heel.getAttribute('data-heel'),'1');
 await nav('?chapitre=ch6&figure=vertebre-suivi&vue=1');
 const spine=l('#figure-vertebre-suivi');
 for(const [i,src] of ['fracture-lombaire','ciment-lombaire','fracture-adjacente'].entries()){
   await spine.locator('[data-side]').nth(i).tap();
   await spine.locator('img').evaluate(img=>img.decode());
   assert((await spine.locator('img').getAttribute('src')).endsWith(src+'.jpg'));
   assert.equal(new URL(p.url()).searchParams.get('vue'),String(i+1));
 }
 await nav('?chapitre=ch9&figure=tnc-hpn&vue=2');
 assert.match(await l('#figure-tnc-hpn .plateRead').innerText(),/0,36.*86°/);
 if(dir)await p.screenshot({path:dir+'/angle.png'});
 await nav('?chapitre=ch16&partie=9&sous=3');
 assert(await l('#etape-9-3').evaluate(e=>e===document.activeElement&&e.innerText.includes('saignement')));
 await l('#etape-9 .guideTerm').filter({hasText:/INR/}).first().press('Enter');
 assert.match(await l('#etape-9 .guideDefinition:visible').first().innerText(),/normalisé/);
 await nav('?chapitre=ch16&partie=9&sous=999');
 assert(await l('#etape-9').evaluate(e=>e===document.activeElement));
 await p.keyboard.press('/');
 await l('#searchInput').fill('hématome de l’ilio-psoas');
 await l('#searchResults button').filter({hasText:/Ch. 16 /}).first().press('Enter');
 const scanner=l('#figure-saignement-psoas');
 assert(await scanner.locator('.guideZoom').evaluate(e=>e===document.activeElement));
 await scanner.locator('[data-side="2"]').press('Enter');
 await scanner.locator('img').evaluate(img=>img.decode());
 if(dir)await p.screenshot({path:dir+'/suivi-psoas.png'});
 await nav('?chapitre=ch17&cles=1');
 assert(await l('.chapterKeys').evaluate(e=>e===document.activeElement));
 await nav('?chapitre=ch16&figure=anemie-transport');
 const o2=l('#figure-anemie-transport [data-platevalue]');
 await o2.press('Home');assert.match(await o2.getAttribute('aria-valuetext'),/5 g\/dL · 6,6/);
 await o2.press('End');assert.match(await o2.getAttribute('aria-valuetext'),/18 g\/dL · 23,6/);
 await nav('?chapitre=ch13&partie=7');
 assert(await l('#etape-7').evaluate(e=>e===document.activeElement));
 const summary=await p.evaluate(async()=>{
    await document.fonts.ready;
    const docs=[],plates=[],overlap=[],outside=[],missing=[],linked={},stats=[];
    let controllable=0,positions=0;
    const visit=async(n)=>{
      showCh(n);
      const lesson=CoursGeriatrie[n-1],track=listeningSegments(n).map(a=>a[1]).join(' ');
      for(const [i,part] of lesson.parts.entries()){
        if(!part.body.length||!part.heading)missing.push([n,i,'partie vide']);
        for(const [j,block] of part.body.entries()){
          if(block.sub&&(!part.body[j+1]||part.body[j+1].sub))missing.push([n,i,j,'intertitre vide']);
          if(block.table&&block.table.some(r=>r.length!==block.table[0].length||r.some(cell=>!cell.trim())))missing.push([n,i,j,'tableau']);
        }
      }
      const frames=[...document.querySelectorAll('#vCh .atlasFrame')];
      const links=[...document.querySelectorAll('#vCh [data-picture]')];
      const captions=frames.map(el=>el.querySelector('figcaption').textContent);
      const num=new Set(frames.map(x=>x.id)).size;
      if(num!==frames.length||frames.length!==links.filter(l=>l.dataset.picture!=='figure').length)missing.push([n,'index']);
      if(lesson&&frames.length&&(!lesson.keys.length||!track.includes('Points clés')||captions.some(c=>!c)))missing.push([n,'points clés']);
      stats.push({n,words:lesson?.text.trim().split(/\s+/).length,plates:frames.length,sections:lesson?.parts.length,keys:lesson?.keys.length});
      if(lesson?.parts.some(p=>p.body.some(b=>b.media&&!Planches.get(b.media)&&!['figure','stages','supplies','weights','weight'].includes(b.media))))missing.push([n,'media']);
      for(const el of frames){
       const key=el.dataset.plate,def=Planches.get(key);
       plates.push(key);
       for(const [i,v] of def.views.entries()){
        const id=key+'/'+(i+1);
        if(def.views.length>1)el.querySelector('[data-side="'+i+'"]').click();
        const img=el.querySelector('.guideDrawing>img');
        if(+el.dataset.view!==i||el.querySelector('.plateRead').textContent!==v.caption.replaceAll('**',''))missing.push([id,'légende']);
        if(img){
          await img.decode();docs.push(v.source);linked[v.source]=['?chapitre=ch'+n+'&figure='+key+'&vue='+(i+1),img.naturalWidth];
          const rec=Iconographie[v.source];
          if(img.naturalWidth!==rec.width||img.naturalHeight!==rec.height||!img.alt||el.querySelectorAll('.plateCredit a').length!==2)missing.push([id,'document']);
        }else{
          const inspect=(id)=>{
          const svg=el.querySelector('.guideDrawing>svg'),r=svg.getBoundingClientRect();
          if(/NaN|Infinity|undefined/.test(svg.outerHTML))missing.push([id,'nombre invalide']);
          if(!svg.getAttribute('aria-label')||r.width<180||r.height<60)missing.push([id,'taille']);
          const boxes=[];
          for(const text of svg.querySelectorAll('text')){
            const b=text.getBoundingClientRect(),value=text.textContent;
            if(b.left<r.left-.5||b.right>r.right+.5||b.top<r.top-.5||b.bottom>r.bottom+.5)outside.push([id,value]);
            for(const [t,value2] of boxes){
              const y=Math.min(t.bottom,b.bottom)-Math.max(t.top,b.top),x=Math.min(t.right,b.right)-Math.max(t.left,b.left);
              if(y>4&&x>1.3)overlap.push([id,value,value2,Math.round(y)]);
            }
            boxes.push([b,value]);
          }
          };
          inspect(id);
          if(v.control){
            ++controllable;
            const input=el.querySelector('[data-platevalue]'),c=v.control;
            if(!input||input.valueAsNumber!==c.start||!input.labels.length)missing.push([id,'réglage initial']);
            for(const position of new Set([c.min,c.max,c.min+c.step,c.max-c.step,c.start])){
              input.valueAsNumber=position;
              input.dispatchEvent(new Event('input',{bubbles:true}));
              ++positions;
              const spoken=input.getAttribute('aria-valuetext');
              if(!spoken||spoken!==c.format(input.valueAsNumber)||input.nextElementSibling.textContent!==spoken)missing.push([id,'valeur accessible']);
              inspect(id+' à '+position);
            }
          }
        }
        if(document.body.scrollWidth>innerWidth+1)missing.push([id,'débordement']);
       }
      }
    };
    for(let n=1;n<=17;n++)await visit(n);
    return {linked,stats,controllable,positions,plates:plates.length,views:Planches.items().reduce((s,p)=>s+p.views.length,0),docs:docs.length,overlap,outside,missing,
      orphans:Planches.items().map(p=>p.id).filter(k=>!plates.includes(k)),unused:Object.keys(Iconographie).filter(k=>!docs.includes(k))};
 });
 const {stats,linked,unused,...checks}=summary;
 console.log(JSON.stringify({stats,unused,...checks}));
 if(linked.kerley){
   await nav(linked.kerley[0]);const box=l('.atlasFrame:has(.guideDrawing img[src*="kerley"])');
   if(dir)await p.screenshot({path:dir+'/kerley.png'});
   await box.locator('.guideZoom').tap();
   await dialog.locator('.guideDrawing img').evaluate(img=>img.decode());
   await p.keyboard.press('Escape');
 }
 for(const width of [320,768,1280]){
  await p.setViewportSize({width,height:780});
  const widths=await p.evaluate(async()=>{
   if(!window.__darkOnce){toggleTheme();window.__darkOnce=true}
   for(let j=0;j<7;j++)textSize(2);
   await document.fonts.ready;
   const bad=[];
   for(let n=1;n<=20;n++){
    showCh(n);
    document.querySelector('.guideToVisual').click();
    if(document.body.scrollWidth>innerWidth+1)bad.push([n,document.body.scrollWidth-innerWidth]);
   }
   return bad;
  });
  assert.deepEqual(widths,[],'Débordement à '+width+' px, taille de police maximale '+JSON.stringify(widths));
 }
 assert.equal(stats.length,17);
 assert(stats.every(x=>x.words>2500&&x.plates>=6&&x.keys>=4&&x.sections>=6),'Cours incomplet');
 assert(checks.plates>=170&&checks.views>=388&&checks.docs>=56&&checks.controllable>=19&&checks.positions>=90,'Vue ou contrôle manquant');
 assert.deepEqual(unused,[],'Document intégré au cache sans légende dans le Manuel');
 assert.deepEqual(checks.missing,[]);
 assert.deepEqual(checks.outside,[]);
 assert.deepEqual(checks.overlap,[]);
 assert.deepEqual(checks.orphans,[]);
 assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
 console.log('Manuel et contrôles hors ligne ·',checks.plates,'figures,',checks.views,'vues,',checks.docs,'documents et',stats.reduce((m,x)=>m+x.words,0),'mots');
 }finally{await browser.close()}
})().catch(err=>{console.error(err.stack?.slice(0,1000));process.exitCode=1});
