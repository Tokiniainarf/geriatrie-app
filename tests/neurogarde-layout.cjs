// Vérifie la géométrie des étiquettes, y compris après rotation de l'écran.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path');
const root=new URL(process.env.APP_URL||'http://127.0.0.1:4174/');
assert(['localhost','127.0.0.1','[::1]'].includes(root.hostname));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:[process.env.GL?'--enable-unsafe-swiftshader':'--disable-webgl']});
 try{
 const context=await browser.newContext({viewport:{width:360,height:740},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce'});
 const page=await context.newPage(),errors=[];
 page.setDefaultTimeout(11000);
 page.on('pageerror',e=>{errors.push(e.message);console.log('Error',e.stack)});page.on('console',m=>{if(m.type()==='error')console.log('Console',m.text().slice(0,170))});
 await page.goto(new URL('neurogarde/index.html#play:floor',root).href);
 await page.locator('#gTask').waitFor();
 let n=0,fails=0;
 for(const i of [0,1,2,3,4,5,6,7,8,9]){
  if(i){
   await page.evaluate(i=>{const k='evc.garde30.1',s=JSON.parse(localStorage[k]);s.runs.floor.i=i;localStorage[k]=JSON.stringify(s)},i);
   await page.reload();await page.locator('#gTask').waitFor();
  }
  assert.equal(await page.locator('#pins button').count(),i===2?4:i===5?6:3);
  for(const [width,height] of [[320,568],[360,640],[390,844],[430,932],[740,360],[640,320],[768,1024],[1024,768],[900,620],[1366,768]]){
   await page.setViewportSize({width,height});
   await page.evaluate(async()=>{await document.fonts.ready;for(let j=0;j<4;j++)await new Promise(r=>requestAnimationFrame(r))});
   await page.waitForTimeout(88);
   const report=await page.evaluate(()=>{
    let issues=[];
    const canvas=document.querySelector('#world').getBoundingClientRect();
    const arr=[...document.querySelectorAll('#pins button')];
    const rects=arr.map(a=>a.getBoundingClientRect());
    for(const [j,rect] of rects.entries()){
     const btn=arr[j],c=btn.textContent;
     const a=parseFloat(btn.style.getPropertyValue('--angle')),d=parseFloat(btn.style.getPropertyValue('--line'));
     const x=rect.x+rect.width/2,y=rect.y+rect.height/2;
     const under=document.elementFromPoint(x,y),dest=document.elementFromPoint(x+d*Math.cos(a),y+d*Math.sin(a));
     if(!Number.isFinite(a+d))issues.push([c,'Repère absent']);
     if(rect.width<43.99||rect.height<43.99)issues.push([c,'Taille de la cible',rect.width,rect.height]);
     if(under?.closest('button')!==btn)issues.push([c,'Masqué',under?.id||under?.outerHTML?.slice(0,40)]);
     if(dest?.id!=='world')issues.push([c,'Destination',dest?.id||dest?.tagName]);
     if(rect.left<canvas.left-1||rect.right>canvas.right+1||rect.top<canvas.top-1||rect.bottom>canvas.bottom+1)issues.push([c,'limites']);
     for(const b of rects.slice(j+1))if(rect.left<b.right-1&&rect.right>b.left+1&&rect.top<b.bottom-1&&rect.bottom>b.top+1)issues.push([c,'collision']);
    }
    const p=document.querySelector('#drawer');
    if(p.scrollWidth>p.clientWidth+1)issues.push(['panneau',p.scrollWidth,p.clientWidth]);
    return {issues,canvas:[canvas.width,canvas.height]}
   });
   n++;
   if(report.issues.length||i===5&&[320,740,1024].includes(width)||i===9&&[320,900].includes(width)){
    if(report.issues.length){fails++;console.log(i,width,height,JSON.stringify(report))}
    if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,width+'-'+i+'.png')})
   }
  }
  console.log('étape',i,'contrôlée');
 }
 assert.deepEqual(errors,[]);assert.equal(fails,0);assert.equal(n,100);
 console.log(n,'combinaisons sans recouvrement, débordement ou cible masquée')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
