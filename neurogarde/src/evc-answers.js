import {psychotropes} from './evc-psy.js';
import {autonomie} from './evc-autonomie.js';
import {alimentation} from './evc-alimentation.js';
import {urgences} from './evc-urgences.js';
import {traitements} from './evc-traitements.js';

// Les identifiants et les positions sont ceux de la partie enregistrée.
// Ne jamais injecter le corrigé dans opts, le dialogue ou le message d’erreur.
export const writtenByCase={...psychotropes,...autonomie,...alimentation,...urgences,...traitements};
export function writtenAnswers(c){
 const answers=writtenByCase[c.id];
 if(!answers)return c;
 const steps=c.steps.map((s,i)=>{
  const answer=answers[i];
  if(!answer)return s;
  return {...s,evc:Array.isArray(answer)?answer:[answer],written:true};
 });
 return {...c,steps};
}
