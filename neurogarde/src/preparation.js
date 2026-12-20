// Une seule décision de préparation. Le calcul libre et la sélection directe
// convergent avant la scène. Les opérations portent sur un cas fictif.
import {fmt,med,unit,shortForm} from './armoire.js';

const fraction=n=>({.25:'¼',.5:'½',.75:'¾'})[n]||fmt(n);
export const quantityName=(m,n)=>(m.type==='cp'?fraction(n):fmt(n))+' '+unit(m,n);
const mass=(m,n)=>fmt(n*m.strength)+' mg'+(m.type==='patch'?'/24 h':'');
export function calibration(m){
 switch(m.type){
  case 'ml':return m.id==='gal'?'Seringue orale en mL · solution à 4 mg/mL':'Seringue orale en mL · solution à 1 mg/mL';
  case 'pip':return 'Pipette orale graduée en mg de 5 en 5';
  case 'ser':return 'Seringue orale graduée en gouttes · 5 gouttes pour 5 mg';
  case 'gt':return 'Flacon compte-gouttes · 1 goutte pour '+fmt(m.strength)+' mg';
  case 'cp':return shortForm(m);
  case 'patch':return 'Dispositif entier · 4,6 mg/24 h';
  default:return m.form
 }
}
export function measures(m,n){
 // Les leurres doivent être réalisables avec CETTE présentation.
 const pair={
  gt:n===10?[5,20]:[2,10],ml:n===1?[.5,2]:[.5,1],
  ser:[5,15],pip:[10,15],patch:[2,3],
 }[m.type];
 if(pair)return [n,...pair];
 if(m.type==='cp'&&m.step===.25)return [n,.5,1];
 if(m.type==='cp'&&m.step===.5)return n===.5?[n,1,1.5]:[n,.5,2];
 return n===2?[n,1,3]:[n,2,3]
}
export function prepShot(c,s,i){
 const base={place:'lit',location:'Contrôle',at:'Calcul sur une prescription fictive'};
 if(s.kind==='pick'){
  const m=med[s.boxes[0]];
  return {...base,action:'lot',voice:'lot',label:'Choisir la boîte',cue:'Touche le nom sur la boîte.',medicine:m.id,subject:'Identification',location:'Pharmacie',
    at:'Contrôle du produit',play:'Vérification de la boîte',duration:2640,
    decision:s.opts[0],effect:m.brand+' · '+m.dci,answer:'La boîte de '+m.brand+' correspond à la molécule recherchée ('+m.dci.toLowerCase()+').'}
 }
 if(s.kind==='pour'){
  const m=med[s.drug],n=s.n;
  const count=quantityName(m,n),dose=mass(m,n),past=['bottle','anti'].includes(c.id);
  const target=past?'Quantité recherchée':'Quantité pour une prise';

  const question=c.id==='bottle'?s.ask:past?'Quelle quantité correspond aux '+dose+' indiqués ?':
    'Quelle quantité pour '+dose+' ?';
  const action=m.type==='gt'?'gouttes':['ml','pip','ser'].includes(m.type)?'pipette':'unites';
  const rate=action==='gouttes'?2980+n*118:action==='pipette'?3460:n===2?4070:3430;
  let answer=(m.type==='pip'?'Lire le repère '+count+' sur la pipette orale.':
    m.type==='patch'?'Un dispositif entier libère '+dose+'.':
    fmt(s.goal)+' mg ÷ '+fmt(m.strength)+' mg par '+unit(m,1)+' = '+count+'.');
  if(m.type==='ml')answer=fmt(s.goal)+' mg ÷ '+fmt(m.strength)+' mg/mL = '+count+' de solution buvable.';
  if(m.type==='ser')answer='Lire la graduation de '+count+' sur la seringue orale, soit '+dose+'.';
  if(m.type==='gt')answer=fmt(s.goal)+' mg ÷ '+fmt(m.strength)+' mg par goutte = '+count+' avec ce compte-gouttes.';
  return {...base,medicine:m.id,n,action,voice:action,duration:rate,
   at:past?'Reconstitution de la prise':'Préparation simulée',location:past?'Bilan':'Préparation',
   play:past?'Reconstitution sans administration':'Exercice sans administration',
   cue:calibration(m),label:target,subject:target,decision:count+' · '+m.brand,
   choices:measures(m,n),question,answer,
   named:count+' · '+dose,effect:s.event||count+' de '+m.brand+' pour '+dose+'.'}
 }
 if(s.kind==='dose'&&s.pump){
  return {...base,action:'pse',pump:'rate',duration:3020,play:'Calcul simulé · dispositif à l’arrêt',
   subject:'Débit calculé',decision:fmt(s.value)+' '+s.unit,effect:s.why,answer:s.why}
 }
 if(c.id==='sugar'&&s.kind==='dose'&&i===3){
  return {...base,action:'unites',medicine:'sucre',n:s.value,at:'Resucrage oral',duration:4420,
   subject:'Sucre rapide',location:'Domicile',play:'Alice peut avaler en sécurité',decision:s.value+' '+s.unit,
   effect:'Alice, consciente et capable d’avaler, prend les 15 g de sucre.',answer:'15 g ÷ 5 g par sachet = 3 sachets.'}
 }
 return null
}
