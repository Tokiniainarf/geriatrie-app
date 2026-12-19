// Un canevas WebGL effacé peut laisser les boutons accessibles sur un écran noir.
// Contrôler les pixels réellement composés par le navigateur, sans activer
// preserveDrawingBuffer ni importer de bibliothèque de traitement d'image.
const assert=require('node:assert/strict'),path=require('node:path');
module.exports=async function checkScene(page,name,save=process.env.SHOTS){
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 const png=await page.screenshot(save?{path:path.join(save,name+'.png')}:{});
 const dark=await page.evaluate(async data=>{
  const image=new Image();image.src='data:image/png;base64,'+data;
  await image.decode();
  const canvas=document.createElement('canvas');
  canvas.width=48;canvas.height=48;
  const g=canvas.getContext('2d');
  const box=document.querySelector('#world').getBoundingClientRect();
  const scale=image.naturalWidth/innerWidth;
  g.drawImage(image,box.left*scale,box.top*scale,box.width*scale,box.height*scale,0,0,48,48);
  const bytes=g.getImageData(0,0,48,48).data;
  let n=0;
  for(let j=0;j<bytes.length;j+=4)if(bytes[j]+bytes[j+1]+bytes[j+2]<36)n++;
  return n/(48*48)
 },png.toString('base64'));
 assert(dark<.34,name+' · écran noir sur '+Math.round(100*dark)+' % du décor');
};
