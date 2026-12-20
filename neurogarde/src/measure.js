import {fmt,unit,shortForm} from './armoire.js';
export function visual(m,x){
 const drops=m.type==='gt',syringe=['ml','ser','pip'].includes(m.type);
 const fill=Math.min(1,x/(m.type==='pip'?20:m.type==='ser'?50:m.type==='ml'?2:12));
 const pill=m.type==='cp',g=m.type==='gel';
 let dose='';
 if(drops||syringe){
  dose=`<div class="vBottle ${drops?'pouring':''}"><span></span><i></i><b>${m.brand}<small>${m.type==='pip'?'mg':m.type==='ml'?'mL':'gouttes'}</small></b></div>`;
  dose+=drops?`<div class="vCup"><i style="height:${fill*80}%"></i>${x?'<span></span>':''}</div>`:`<div class="vMeter"><i style="width:${fill*100}%"></i><b>${fmt(x)} ${unit(m,x)}</b></div>`
 }else{
  dose=`<div class="vBox"><b>${m.brand}</b><small>${fmt(m.strength)} mg${m.type==='patch'?'/24 h':''}</small><i>Exercice</i></div><div class="vTray">${x?Array.from({length:Math.min(8,Math.ceil(x))},(_,j)=>`<i class="${pill?'vTablet':g?'vCaps':'vPatch'}" style="--pct:${Math.min(1,x-j)*100}%"></i>`).join(''):'<small>Vide</small>'}</div>`
 }
 return `<div class="measureScene" style="--paint:${m.color}" aria-hidden="true">${dose}</div>`
}
export function mixer(m,x,B,challenge=false){
 const step=fmt(m.step),label=m.type==='gt'?'goutte':m.type==='cp'?'comprimé':unit(m,m.step);
 return `${challenge?'':`<div class="vForm"><strong>${m.dci}</strong> · ${m.form}</div>${visual(m,x)}`}
 <div class="vCounter">${B('less','−','vCtrl',`aria-label="Retirer ${step} ${label}" ${!x?'disabled':''}`)}
 <div aria-live="polite"><b>${fmt(x)} ${unit(m,x)}</b><small>${challenge?'Quantité choisie':fmt(x*m.strength)+' mg'+(m.type==='patch'?'/24 h':'')+' au total'}</small></div>
 ${B('more','+ '+step,'vCtrl plus',`aria-label="Ajouter ${step} ${label}"`)}</div>
 <div class="vExtras">${B('empty','Vider','linkish')+((m.type==='gt'||m.type==='cp'&&m.step<1||m.type==='ml')?B('big','+ '+(m.type==='gt'?5:1)+' '+unit(m,m.type==='gt'?5:1),'linkish'):'')}</div>`
}
export const noteUnit=m=>shortForm(m);
