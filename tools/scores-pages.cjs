/* Réutiliser les identifiants, les liens, les barèmes numériques et les fonctions
   de l’app. N’exporter ni les questionnaires, ni le texte de leurs grilles. */
'use strict';
const {CALCULATEURS,SCORE_REFS}=require('../calculateurs.js');
module.exports=function build(){
 const ids=new Set();
 const list=CALCULATEURS.map(c=>{
   if(ids.has(c.id)||!/^[a-z0-9_]+$/.test(c.id))throw Error(c.id);
   ids.add(c.id);
   const item={id:c.id,domaine:c.domaine,chapters:(SCORE_REFS[c.id]?.chapters||['ch2']).map(x=>Number(x.slice(2)))};
   if(c.groups || c.fields?.every(f=>f.options)){
     item.points=(c.groups||c.fields).map(g=>[...new Set(g.options.map(o=>typeof o==='string'?parseFloat(o):o.value))].sort((a,b)=>a-b));
     if(!item.points.flat().every(Number.isFinite))throw Error(c.id);
   }
   if(c.items)item.weights=c.items.map(v=>v.points);
   return item;
 });
 const formulas=['aggir','news2','tug'].map(id=>{
   const c=CALCULATEURS.find(d=>d.id===id);
   return id+': '+String(c.calculer||c.calculate).replace(/\r/g,'').replace(/[ \t]+$/gm,'');
 });
 if(list.length!==57)throw Error('Vérifier la correspondance des outils');
 return '/* Produit par tools/scores-pages.cjs */\nconst CatalogueScores=[\n'+list.map(d=>JSON.stringify(d)).join(',\n')+'\n];\nconst FormulesScores={\n'+formulas.join(',\n')+'\n};\n';
};
