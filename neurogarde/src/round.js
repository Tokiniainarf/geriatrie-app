// Une suite est appendue au cas d'origine. Les indices historiques restent
// stables, y compris les erreurs à réviser et les observations déjà cotées.
export const references={
 falls:['NICE NG249 · Prévenir les chutes, 2025','https://www.nice.org.uk/guidance/ng249/chapter/Recommendations'],
 icope:['OMS · Soins intégrés pour les personnes âgées, 2e édition','https://www.who.int/publications/i/item/9789240103726'],
 hip:['NICE CG124 · Fracture de hanche et mobilisation','https://www.nice.org.uk/guidance/cg124/chapter/Recommendations'],
 oh:['ESC · Syncope et hypotension orthostatique','https://doi.org/10.1093/eurheartj/ehy037'],
 muscle:['EWGSOP2 · Sarcopénie, critères et performance physique','https://pmc.ncbi.nlm.nih.gov/articles/PMC6322506/'],
 cognition:['NICE NG97 · Bilan cognitif et facteurs réversibles','https://www.nice.org.uk/guidance/ng97/chapter/recommendations'],
 cognitive:['HAS · Démarche diagnostique devant des troubles cognitifs','https://www.has-sante.fr/upload/docs/application/pdf/2018-05/fiche_4_demarche_diagnostique_trouble_cognitif_mg.pdf'],
 urine:['IDSA · Bactériurie sans symptôme localisateur','https://www.idsociety.org/practice-guideline/asymptomatic-bacteriuria/'],
 renal:['NICE NG148 · Insuffisance rénale aiguë et suivi','https://www.nice.org.uk/guidance/ng148/chapter/Recommendations'],
 block:['AFU · Urgences urologiques, surveillance du drainage','https://www.urofrance.org/wp-content/uploads/2023/01/Livret-de-linterne-Urgences-en-urologie.pdf#page=9'],
 catheter:['CDC · Indications et entretien des sondes à demeure','https://www.cdc.gov/infection-control/hcp/cauti/summary-of-recommendations.html'],
 stool:['SNFCP · Fécalome et fausses diarrhées','https://www.snfcp.org/wp-content/uploads/2023/11/livret-urgences-proctologiques-06-2023-v2.pdf#page=16'],
 laroxyl:['ANSM · Amitriptyline en solution buvable','https://base-donnees-publique.medicaments.gouv.fr/medicament/68969066/extrait'],
 opioids:['HAS · Opioïdes et prévention de la constipation','https://www.has-sante.fr/upload/docs/application/pdf/2022-03/principes_generaux_dutilisation_des_medicaments_opioides_-_fiche.pdf#page=5'],
 ckd:['HAS · Parcours de soins de la maladie rénale chronique','https://www.has-sante.fr/jcms/p_3289324/fr/guide-du-parcours-de-soins-maladie-renale-chronique-de-l-adulte-mrc'],
 delirium:['NICE CG103 · Confusion aiguë, repérage et prise en charge','https://www.nice.org.uk/guidance/cg103/chapter/Recommendations']
};
export const rooms={cab:'Consultation',lit:'Chambre',dom:'Domicile',kine:'Rééducation'};
export const views={p:'Patient',ide:'Infirmière',fam:'Proche',tel:'Appel',obs:'Observation',doc:'Dossier',
 bilan:'Résultats',plan:'Plan de soins',rx:'Traitements',lever:'Transfert',mesure:'Mesure',lunettes:'Lunettes',auditif:'Appareil auditif',diurese:'Poche graduée',boites:'Traitements'};
export function R(where,at,cue,ask,options,destination,event,evc,why,miss1,miss2,extra={}){
 const [place,voice]=where.split('/');
 const [action,subject]=destination.split('/');
 const opts=options.split('|');
 const round={at,place,voice,cue,action,subject,miss:[null,miss1,miss2],...extra};
 return {kind:'act',extension:true,round,ask,opts,event,evc:[evc],why,hint:extra.hint||'Relis les faits de cette visite et précise le risque immédiat avant de choisir.'}
}
export const episode=(refs,...steps)=>({refs:refs.split(' '),steps});
export function append(c,collection){
 const entry=collection[c.id];
 if(!entry)return c;
 const ref=entry.refs.map(key=>{
  if(!references[key])throw Error('Référence de suivi absente · '+key);
  return references[key]
 });
 return {...c,extraStart:c.steps.length,roundSources:ref,steps:[...c.steps,...entry.steps]}
}
