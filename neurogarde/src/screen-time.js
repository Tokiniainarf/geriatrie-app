// Une horloge commune aux vues du geste et à ses sous-titres.
// Elle compte le temps visible, indépendamment du nombre d'images calculées.
export function screenTime(read=()=>performance.now()){
 let hiddenAt=null,lost=0;
 function pause(hidden){
   const t=read();
   if(hidden){hiddenAt??=t}
   else if(hiddenAt!==null){lost+=Math.max(0,t-hiddenAt);hiddenAt=null}
 }
 function now(t=read()){return (hiddenAt??t)-lost}
 return {pause,now}
}
export const visibleTime=screenTime();
