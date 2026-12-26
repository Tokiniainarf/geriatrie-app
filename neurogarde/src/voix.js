// Les mêmes identifiants sont utilisés par la scène et la distribution vocale.
// Les proches interprétées dans les enregistrements de ces scénarios sont des femmes.
const femmes=new Set([0,2,4,6,8,10,13]);
export function acteur(role,avatar){
 if(role==='proche'||role==='fam')return 'Proche';
 if(role==='équipe'||role==='ide')return 'Soignante';
 if((role==='p'||role==='patient')&&Number.isInteger(avatar)&&avatar>=0&&avatar<14)
  return femmes.has(avatar)?'Patiente':'Patient';
 return null;
}
export function indexVoix(phrases){
 const normalise=s=>String(s||'').normalize('NFC').toLowerCase().replace(/[^a-zà-ÿ0-9]/g,'');
 const clips=new Map(),key=(id,label,t)=>id+'/'+label+'/'+normalise(t);
 for(const r of phrases){
   if(!r.case||!/^son\/r\d{3}\.mp3$/.test(r.file))continue;
   for(const line of [r.t,r.orig])if(line)clips.set(key(r.case,r.label,line),r.file);
 }
 return (id,who,text)=>{
   const file=clips.get(key(id,who,text));
   // Berthe et Élise répondent de façon identique à deux questions du bilan.
   if(!file&&id==='fracture'&&who==='Patiente'&&['icidansleplidelacuissedroitemêmesansbouger','ouidesdeuxcôtés'].includes(normalise(text)))return clips.get(key('floor',who,text));
   return file;
 }
}
// Web Speech ne fournit aucun attribut de genre fiable. Refuser les voix
// génériques, réseau et inconnues au lieu de choisir la première voix française.
const distribution={
 Soignante:['audrey','hortense','amelie','julie','virginie','aurelie','denise','chloe','sylvie','siri female'],
 Proche:['aurelie','chloe','julie','amelie','virginie','audrey','hortense','denise','sylvie','siri female'],
 Patiente:['hortense','virginie','amelie','sylvie','audrey','denise','julie','aurelie','chloe','siri female'],
 Patient:['thomas','paul','henri','nicolas','pierre','daniel','felix','jacques','jean','siri male']
};
export function voixLocale(voices,who){
 const names=distribution[who];if(!names)return;
 const candidates=voices.filter(v=>v.localService&&/^fr(?:[_-]|$)/i.test(v.lang)).map(v=>({
   voice:v,name:' '+v.name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z]+/g,' ')+' '
 }));
 for(const n of names){
   const f=candidates.find(v=>v.name.includes(' '+n+' ')&&
    !(who==='Patient'?distribution.Patiente:distribution.Patient).some(w=>v.name.includes(' '+w+' ')));
   if(f)return f.voice;
 }
}
