// Le manuel et la garde partagent le même calendrier, même quand les deux onglets restent ouverts.
globalThis.RevisionPath=(()=>{
 const days=[
 ['Confusion','p1','quiet'],['Chute','floor','stand'],['Dénutrition','weight','plate'],['Déshydratation','heat','loss'],['Psychotropes','p4','haldrop'],['Escarres','heel','dressing'],['Troubles ioniques','sodium','potassium'],
 ['Confusion après chirurgie','agitation','stool'],['Après la chute','fear','trauma'],['Nutrition et autonomie','bmi','home'],['Rein et médicaments','kidney','p5'],['Psychotropes et sommeil','p3','p10'],['Urgences infectieuses','lung','sepsis'],['Mémoire et fragilité','memory','frail'],
 ['Malaise','low','murmur'],['Cœur et poumon','fluid','pe'],['Psychotropes et vigilance','p11','bottle'],['Douleur et os','fracture','knee'],['AVC et repas','stroke','swallow'],['Humeur et sodium','p2','p6'],['Souhaits et confort','will','comfort'],
 ['Neuroleptiques','p0','p7'],['Alertes vitales','p12','p13'],['Humeur et peau','p8','p9'],['Erreurs de traitement','anti','patch'],['Rupture de traitement','withdraw','mood'],['Prévention','sip','strength'],['Adapter le traitement','adjust','resist'],['Garde en service','wardfall','footDM'],['Vigilance et confort','mixed','pump']
];
 const chapters=[11,12,14,14,16,13,19,11,12,14,16,16,11,9,16,2,16,6,14,10,17,16,16,10,16,16,1,16,13,17];
 const slot='evc.parcours.1';
 const date=(d=new Date())=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
 // Temps civil local, insensible aux changements d’heure.
 function parseExam(value,now=date()){
   if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
   const stamp=Date.parse(value+'T00:00:00Z');
   if(!Number.isFinite(stamp)||new Date(stamp).toISOString().slice(0,10)!==value)return null;
   const day=stamp/864e5;
   return day>now?day:null;
 }
 // Conserver le crédit d'une séance de l'ancien calendrier sans attribuer
 // le cas qui la remplace ni modifier les réponses enregistrées.
 function sessionDone(db,day,id){
   const old=day===5&&id==='dressing'?'sacrum':day===28&&id==='footDM'?'dressing':'';
   return !!(db.sessions?.[day+'-'+id]||old&&db.sessions?.[day+'-'+old]);
 }
 function calendar(db,now=date()){
   const remaining=Number.isInteger(db.exam)?db.exam-now:null;
   const j=Math.min(days.length-1,Math.max(0,remaining===null?now-(db.start??now):days.length-remaining));
   const previous=days.slice(0,j).flatMap(([,a,b],day)=>[a,b].filter(id=>!sessionDone(db,day,id)).map(id=>({day,id})));
   const countdown=remaining===0?'Jour J':remaining>0?'J−'+remaining:'';
   return {j,remaining,countdown,previous};
 }
 let fallback;
 function read(){
   try{
     const current=JSON.parse(localStorage.getItem(slot));
     if(current&&typeof current==='object')return current;
     if(fallback)return fallback;
     const legacy=JSON.parse(localStorage.getItem('bf_stats'))||{};
     const counts={};
     for(const [stamp,n] of Object.entries(legacy.activityByDay||{})){
       const d=/^\d{4}-\d{2}-\d{2}$/.test(stamp)?Date.parse(stamp)/86400000:date(new Date(stamp));
       if(Number.isInteger(d)&&n>0)counts[d]=Number(n);
     }
     return {total:Number(legacy.points)||0,counts,active:Object.keys(counts).map(Number)}
   }catch{return fallback||{}}
 }
 function write(x){
   fallback=x;try{localStorage.setItem(slot,JSON.stringify(x))}catch{}
 }
 // Une même décision ne rapporte des points qu’une fois par journée locale.
 function award(id,points){
   const now=date(),data=read();
   if(now!==data.day){data.day=now;data.keys={}}
   data.keys??={};
   if(Object.hasOwn(data.keys,id))return 0;
   data.keys[id]=points;
   data.total=(data.total||0)+points;
   data.active=[...new Set([...(data.active||[]),now])].sort((a,b)=>a-b).slice(-366);
   data.counts??={};
   data.counts[now]=(data.counts[now]||0)+1;
   for(const k of Object.keys(data.counts))if(Number(k)<now-365)delete data.counts[k];
   write(data);
   return points
 }
 function stats(){
   const data=read(),now=date(),active=data.active||[];
   let j=active.includes(now)?now:now-1,streak=0;
   while(active.includes(j--))streak++;
   return {total:data.total||0,points:data.day===now?Object.values(data.keys||{}).reduce((a,b)=>a+b,0):0,streak,active,counts:data.counts||{}}
 }
 function recalled(day,data=read()){
   return data.recalls?.[day]===chapters[day] && Number.isInteger(chapters[day]);
 }
 function rate(n,ok,prompt=0,day){
   let db={};
   try{db=JSON.parse(localStorage.getItem('evc.garde30.1'))||{}}catch{}
   const data=read(),today=date(),notes=data.notes??={},prev=notes[n];
   const early=ok&&prev?.ok&&prev.due>today;
   const level=early?prev.level:ok?Math.min(4,(prev?.level??-1)+1):-1;
   const due=early?prev.due:today+(ok?[1,3,7,14,30][level]:1);
   const j=Number.isInteger(day)&&chapters[day]===n?day:calendar(db,today).j;
   if(chapters[j]===n){
     data.recalls??={};
     data.recalls[j]=n;
   }
   notes[n]={day:today,ok,level,due,nextPrompt:early?prev.nextPrompt:ok?1-prompt:prompt};write(data);
   return {delay:due-today,points:award('rappel-'+n,ok?3:1)}
 }
 function due(){
   return Object.entries(read().notes||{}).filter(([,r])=>r.due<=date()).sort((a,b)=>a[1].due-b[1].due).map(([k])=>+k);
 }
 function chapter(id){
   const day=days.findIndex(d=>d.slice(1).includes(id));
   return ({frail:1,stand:12,home:3,will:4,fear:12,swallow:14,strength:1,knee:7,comfort:8,sodium:19,potassium:20,floor:18,low:16,mood:10,fluid:2,pump:17,agitation:11,weight:14,stroke:2,wardfall:12,sacrum:13,dressing:13,footDM:13,quiet:11,metformin:16,fragileDM:3,sugar:16,p9:16})[id]||chapters[day]||2;
 }
 return {days,chapters,chapter,rate,recalled,due,stats,award,date,read,slot,calendar,sessionDone,parseExam}
})();
