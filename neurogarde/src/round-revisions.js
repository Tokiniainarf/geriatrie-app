// Conserver la question réellement jouée sur une sauvegarde antérieure.
// Une visite non commencée ouvre la nouvelle décision au même rang.
import {renalUpdates} from './round-acts-renal.js';

export function reviseVisits(c){
 const changes=renalUpdates[c.id];
 if(!changes)return c;
 const steps=c.steps.map((previous,i)=>{
  if(!changes[i])return previous;
  const s={...previous,...changes[i],extension:previous.extension,previous};
  // Le contrôle des ions qui précède cette visite décrit déjà trois heures.
  if(c.id==='p1'&&i===8){
   delete s.before;
   s.frame=['Après trois heures de surveillance','calm',previous.frame[2],
    'La vessie a été drainée. La douleur a disparu. Le débit urinaire, la volémie et la kaliémie restent surveillés.']
  }
  return s
 });
 return {...c,steps,revisedVisits:true}
}
export function keepVisits(c,limit){
 if(!c.revisedVisits||!limit)return c;
 return {...c,steps:c.steps.map((s,i)=>i<limit&&s.previous?s.previous:s)}
}
export function carried(c,run,review){
 if(!c.revisedVisits)return 0;
 if(review){
  const was=c.steps[review.i]?.previous;
  return was&&was.ask===review.txt?review.i+1:0
 }
 if(!run)return 0;
 if(Number.isInteger(run.oldVisits))return run.oldVisits;
 const active=!!(run.answer||run.attempt||run.inFlight===run.i||run.helped);
 return run.i+Number(active)
}
