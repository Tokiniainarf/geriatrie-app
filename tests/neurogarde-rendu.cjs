// Une sollicitation du GPU pendant la lecture peut retarder la sélection
// suivante. Mesurer les dessins du vrai canevas, puis tester le réveil.
const test=require('./neurogarde-harness.cjs');
const assert=require('node:assert/strict');
test(async({p,l,ids,next,activate,start,finish,width,height,gl,still})=>{
 const {renderBudget}=await import('../neurogarde/src/render-budget.js');
 const ratio=renderBudget();
 for(let i=0;i<9;i++)assert.equal(ratio(i*120,false,980000,1.4),1.4);
 for(let i=0;i<9;i++)assert.equal(ratio(i*2000,true,980000,1.4),1.4);
 for(let i=0;i<130;i++)assert.equal(ratio(16100+i*34,true,980000,1.4),1.4);
 for(let i=0;i<14;i++)ratio(21000+i*115,true,980000,1.4);
 assert(ratio(22610,true,980000,1.4)<.8);
 assert.equal(ratio(22710,true,158000,1),1);
 assert.equal(ratio(22815,false,980000,1.4),1.4);
 await p.addInitScript(gl=>{
   const impl=gl?WebGL2RenderingContext.prototype:CanvasRenderingContext2D.prototype;
   const methods=gl?['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']:['putImageData','drawImage'];
   window.paints=0;
   for(const name of methods){
    const original=impl[name];
    impl[name]=function(...args){
     if(this.canvas.id==='world')window.paints++;
     return original.apply(this,args)
    }
   }
 },gl);
 const paints=()=>p.evaluate(()=>window.paints);
 const size=()=>l('#world').evaluate(c=>[c.width,Math.floor(c.clientWidth*devicePixelRatio)]);
 async function rest(label){
   await next(1710);await next(4590);
   const count=await paints();assert(count>0,label);
   if(gl){const [w,limit]=await size();assert.equal(w,limit,label+' · netteté')}
   await next(401);await next(1118);
   assert.equal(await paints(),count,label+' · immobile');
   return count
 }
 async function resize(w,h){
   // ResizeObserver suit l'horloge réelle du navigateur. Recevoir
   // l'événement natif avant de relancer les RAF à horloge contrôlée.
   await p.evaluate(()=>{window.resized=new Promise(resolve=>window.addEventListener('resize',()=>resolve(true),{once:true}))});
   await p.setViewportSize({width:w,height:h});
   await p.evaluate(()=>window.resized);
 }
 const api=await start('p0',7);
 const before=await rest('calcul de dose');
 await resize(width+50,height+30);
 await next(340);await next(233);
 assert((await paints())>before,'redimensionnement');
 await resize(width,height);await next(514);
 await rest('retour à la taille initiale');
 await l('#doseInput').fill(String(ids.p0.steps[7].value).replace('.',','));
 await p.keyboard.press('Enter');await next(119);
 const beginning=await paints();
 if(!still){
   await next(355);assert((await paints())>beginning,'geste déclenché par Entrée');
   await finish()
 }
 assert((await api()).answer.ok);
 await rest('correction · dose');
 await start('floor',2);
 const settled=await rest('salon');
 await activate(l('[data-object="0"]').first());await next(214);
 assert((await paints())>settled,'nouvel examen');
 await start('heel',14);
 await rest('matériel');
 await activate(l('[data-material="foam"]').first());await next(127);
 const opened=await paints();
 if(!still){
   await next(315);assert((await paints())>opened,'la pose suit la sélection sans nouvelle validation')
 }
 await next(4900);await next(415);await rest('hydrocellulaire en place');
 console.log('Repos, reprise et netteté · dose, salon, talon')
}).catch(e=>{console.error(e);process.exitCode=1})
