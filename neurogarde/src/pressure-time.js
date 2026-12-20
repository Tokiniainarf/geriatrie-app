// Horloge de la vignette clinique, sans dépendance au rendu 3D.
import {transfer} from './gait.js';
export const change=2.68,stand=4.83,third=6.57,sit=7.94;
export function readingAt(data,t){
 const [first,second,last]=data.series;
 if(t<change)return ['Au lit · après 5 min',t<1.09?null:first];
 if(t<stand)return ['Lever accompagné',null];
 if(t<third||!last)return ['Debout · 1 min',second,t>5.33?data.symptom:null];
 if(t<sit)return ['Debout · 3 min',last];
 return ['Retour au fauteuil',null]
}
export function bpTransfer(data,t){
 if(data.role!=='brassard')return null;
 const seated=data.series.length===3&&t>=sit;
 return transfer(seated?3-(t-sit)*2:(t-change)*1.46)
}
