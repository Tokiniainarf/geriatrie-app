// On mesure seulement les images qui se suivent pendant un mouvement.
// Le temps de lecture et les pauses ne sont pas un indice de lenteur.
export function renderBudget(){
 let previous=null,slow=0,quick=0,level=0;
 return function ratio(now,moving,area,normal,restart=false){
   const dt=previous===null?0:now-previous;
   previous=moving?now:null;
   if(!moving||restart||dt<=0||dt>575){
     slow=quick=0;
   }else if(dt>79){
     quick=0;
     if(++slow>=4){level=Math.min(2,level+1);slow=0}
   }else{
     slow=Math.max(0,slow-1);
     if(dt>46)quick=0;
     else if(++quick>=98){level=Math.max(0,level-1);quick=0}
   }
   if(!moving||!level)return normal;
   // Une petite vue de téléphone garde au moins un pixel par point. La
   // vue finale et les supports de lecture retrouvent toute leur netteté.
   const pixels=level===1?492000:321000;
   return Math.min(normal,Math.max(.625,Math.sqrt(pixels/area)))
 }
}
