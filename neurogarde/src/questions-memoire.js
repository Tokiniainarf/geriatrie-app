import {book,drills} from './data.js';
import {actions} from './targets.js';
const all=Object.values(book);
export function memoryQuestion(k,id,shuffle){
 let m=book[id],others=shuffle(all.filter(o=>o.id!==id)),a,desc,kind='',why='';
 if(k==='number'){
 let [desc,num,unit,why]=drills[id];return {id,k,desc,kind:'Doses de mémoire',why,unit,correct:num,choices:[],key:k+'_'+id}
 }
 if(k==='names'||k==='brand'){
 let b=k==='brand';desc=b?'Quelle spécialité contient la molécule « '+m.dci+' » ?':'Quelle est la DCI de '+m.brand+' ?';
 a=[m,...others.slice(0,3)].map(x=>b?x.brand:x.dci);kind='Marques et DCI';why=m.brand+' correspond à la DCI '+m.dci.toLowerCase()+'. '+m.family+' · '+m.form+'.'
 }else if(k==='targets'){
 let groups={block:'Antagonisme D2',multi:'Profil multiple dont D4',alpha:'Antagonisme α2 présynaptique',sert:'Inhibition de SERT',gaba:'Renforcement du GABA-A',lith:'Plusieurs voies intracellulaires',sodium:'Canaux sodiques activés'};
 let target=groups[actions[id][0]];a=[target,...shuffle(Object.values(groups).filter(v=>v!==target)).slice(0,3)];desc='Quel mécanisme est illustré pour '+m.dci.toLowerCase()+' ?';kind='Cibles et mécanismes';why=actions[id][4];
 }else{
 desc=m.brand+' · '+m.ind+' '+m.q;a=m.answers;why=m.dose+'. '+(id==='ris'||id==='lit'||id==='lam'||id==='esc'||id==='oxa'||id==='zol'||id==='lor'?m.detail:m.warn);kind='Posologies et pièges'
 }
 return {id,k,desc,kind,why,choices:shuffle(a),correct:a[0],key:k+'_'+id}
}
