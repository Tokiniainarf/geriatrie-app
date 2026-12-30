// Mesurer des trames en mouvement uniquement. Une longue lecture, un passage
// en arrière-plan ou une rotation repartent d'une nouvelle paire de trames.
export function renderBudget(){
 let previous=null,slow=0,quick=0,level=0,verySlow=0,overload=0;
 function ratio(now,moving,area,normal,restart=false){
   const dt=previous===null?0:now-previous;
   previous=moving?now:null;
   if(moving&&!restart&&dt>0&&dt<=650){
     overload=Math.min(12,Math.max(0,overload+(dt>115?1:dt<69?-2:0)))
   }
   if(!moving||restart||dt<=0||dt>2600){
     slow=quick=verySlow=0;
   }else if(dt>43){
     quick=0;
     verySlow=dt>91?verySlow+1:0;
     if(verySlow>=3||++slow>=6){
       level=verySlow>=3?2:Math.min(2,level+1);
       slow=verySlow=0;
     }
   }else{
     slow=Math.max(0,slow-1);verySlow=0;
     if(dt>27)quick=0;
     else if(++quick>=100){level=Math.max(0,level-1);quick=0}
   }
   if(!moving||!level)return normal;
   // Ne jamais sous-échantillonner un petit écran de téléphone. Pendant un
   // déplacement sur tablette, viser 80 % de la largeur CSS.
   // En dessous de 9 i/s sur une série de trames successives, la
   // vignette en mouvement conserve au moins le détail d'un téléphone.
   if(level===2&&overload>=8&&area>232000)
     return Math.min(normal,Math.max(.63,Math.sqrt(161000/area)));
   const pixels=level===1?364000:232000;
   return Math.min(normal,Math.max(.8,Math.sqrt(pixels/area)))
 }
 ratio.niveau=()=>level;
 return ratio
}
