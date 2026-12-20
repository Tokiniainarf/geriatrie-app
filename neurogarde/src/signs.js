// Courtes séquences rattachées aux dossiers existants. Chaque description permet
// de faire l'exercice au clavier ou sans animation. Le temps est celui de la simulation.
export const signs = [
 {
  id:'p11', label:'Respiration', duration:7.5, seconds:15, focus:'breath',
  context:'Après une intervention, Oumar somnole sous morphine. SpO₂ à 98 % sous oxygène. L’équipe est alertée.',
  question:'Touche le thorax à chaque inspiration. Quelle fréquence par minute sur ces 15 s ?',
  description:'Le thorax se soulève puis redescend deux fois au cours des 15 secondes simulées.',
  options:['8 cycles/min','2 cycles/min','16 cycles/min'],
  why:'Deux cycles en 15 s donnent 2 × 4 = 8/min. La somnolence et la bradypnée imposent une prise en charge urgente. Sous oxygène, la saturation peut rester rassurante malgré une hypoventilation.'
 },
 {
  id:'stroke', label:'Motricité', duration:4, focus:'arms',
  context:'Éloi parle soudain difficilement. Pendant l’appel aux secours, on lui demande de lever les deux bras.',
  question:'Quel bras retombe ? Touche-le ou choisis ta réponse.',
  description:'Face à toi, le patient lève les deux bras. Celui à gauche de l’écran redescend seul.',
  options:['Son bras droit','Son bras gauche','Les deux bras'],
  why:'Face à toi, sa droite est à ta gauche. Le déficit brutal d’un côté et le trouble de la parole font suspecter un AVC. Alerte immédiate et heure du dernier état normal à préciser.'
 },
 {
  id:'p5', label:'Mains', duration:4, focus:'arms',
  context:'Henri prend du lithium. Après des diarrhées et une prise d’ibuprofène, sa marche devient instable. Regarde ses mains.',
  question:'Quel risque faut-il rechercher en urgence ?',
  description:'Les deux mains oscillent nettement quand Henri tend les bras. Ce mouvement est nouveau.',
  options:['Une intoxication au lithium','Un simple effet de l’âge','Une anxiété isolée'],
  why:'Le tremblement marqué et l’instabilité récente sont des signes d’alerte. La déshydratation et l’ibuprofène peuvent favoriser l’accumulation du lithium. Une évaluation urgente est nécessaire.'
 },
 {
  id:'strength', label:'Marche', duration:6.25, seconds:6.25, focus:'walk',
  context:'Simone marche à son allure habituelle sur un trajet sécurisé de 4 m. Lis le temps à l’arrivée.',
  question:'Quelle est sa vitesse moyenne ?',
  description:'Simone franchit la ligne des 4 mètres en 6,25 secondes.',
  options:['0,64 m/s','1,56 m/s','0,40 m/s'],
  why:'Vitesse = distance ÷ temps. Ici, 4 ÷ 6,25 = 0,64 m/s. Cette performance est basse. La marche seule ne suffit pas pour diagnostiquer une sarcopénie.'
 },
 {
  id:'quiet', label:'Vigilance', duration:5, focus:'talk',
  context:'Hier, Odette discutait avec ses proches. Ce matin, elle doit réciter les mois à l’envers.',
  question:'Quelle hypothèse est prioritaire ?',
  description:'Odette ouvre les yeux, dit « décembre… novembre… », perd le fil et se rendort.',
  options:['Une confusion hypoactive','Un déclin chronique isolé','Une attention normale'],
  why:'Une rupture aiguë avec l’état habituel, une attention défaillante et une vigilance fluctuante évoquent une confusion, même sans agitation. Il faut en rechercher rapidement la cause.'
 },
 {
  id:'fracture', label:'Après la chute', duration:4, focus:'hip',
  context:'Berthe est au sol, avec une douleur intense à la hanche. Compare ses deux jambes sans les mobiliser.',
  question:'Que suggère la position du membre ?',
  description:'La jambe droite paraît raccourcie et le pied droit est tourné vers l’extérieur.',
  options:['Une fracture proximale du fémur','Une entorse isolée du genou','Un appui possible sans bilan'],
  why:'Le raccourcissement et la rotation externe après une chute font suspecter une fracture du haut du fémur. Ne pas tester l’appui. Évaluer et soulager la douleur, organiser le bilan urgent.'
 },
 {
  id:'swallow',label:'Au repas',duration:5.2,focus:'talk',
  context:'Aïcha récupère d’un AVC. Après une gorgée d’eau, sa voix devient humide. Elle respire et arrive à parler.',
  question:'Tu assistes à la scène. Quel geste fais-tu en premier ?',
  description:'Elle se penche en avant, tousse à deux reprises et reprend son souffle. Elle peut encore parler.',
  options:['Suspendre la prise et vérifier sa respiration','Lui redonner de l’eau à la cuillère','Faire finir le repas sans les boissons'],
  why:'Une toux liée à la prise et une voix mouillée font craindre une fausse route. Reste auprès d’elle, vérifie la respiration et alerte selon la gravité. Fais évaluer la déglutition avant toute reprise orale, médicaments compris.'
 },
 {
  id:'low',label:'Avant le repas',duration:4.7,focus:'arms',
  context:'André prend de l’insuline. Le déjeuner a du retard. Il vient de faire un malaise et reste conscient.',
  question:'Quel contrôle effectues-tu tout de suite au lit du patient ?',
  description:'Il transpire. Quand il avance les deux mains, elles tremblent.',
  options:['Une glycémie capillaire','Une mesure de la pression debout','Un dosage d’hémoglobine glyquée'],
  why:'Sueurs et tremblements sous insuline font suspecter une hypoglycémie. Vérifie la glycémie immédiatement sans retarder la prise en charge. La voie orale exige une vigilance et une déglutition sûres.'
 },
 {
  id:'comfort',label:'Pendant le soin',duration:5,focus:'talk',
  context:'Jeanne ne peut plus décrire ce qu’elle ressent. Juste avant l’arrêt de la toilette, son visage change.',
  question:'Comment objectiver en priorité ce changement pendant les soins ?',
  description:'Elle serre les paupières, contracte les sourcils, grimace et ramène un bras contre elle.',
  options:['Évaluer la douleur avec une échelle comportementale adaptée','Mesurer uniquement la fréquence cardiaque','Coter la douleur à zéro si elle reste silencieuse'],
  why:'Le visage et une attitude de protection sont des indices. Observer aussi au repos et pendant les soins, sans reproduire une manœuvre douloureuse. Chercher la cause et réévaluer avec la même échelle après intervention.'
 },
 {
  id:'lung',label:'Au bord du lit',duration:15,seconds:15,focus:'breath',
  context:'Margot est fébrile, confuse et essoufflée. La saturation est à 88 % à l’air ambiant. L’alerte est déjà donnée.',
  question:'Compte les inspirations en 15 s. Quelle fréquence transmets-tu ?',
  description:'Huit soulèvements du thorax sont visibles pendant les quinze secondes.',
  options:['32 cycles/min','8 cycles/min','24 cycles/min'],
  why:'8 × 4 = 32 cycles/min sur ce rythme régulier. La respiration rapide, la désaturation et la confusion imposent une prise en charge urgente. En pratique, ne retarde jamais l’alerte pour finir un comptage.'
 },
 {
  id:'agitation',label:'Après l’opération',duration:5.6,focus:'talk',
  context:'Au troisième jour après une chirurgie, Yvette ne reconnaît soudain plus les soignants. Une collègue peut rester avec elle.',
  question:'Quelle est ta priorité pendant que tu organises l’évaluation médicale ?',
  description:'Elle cherche la sortie du regard et tend brusquement les bras devant elle. Elle veut partir.',
  options:['Rester auprès d’elle, la rassurer et vérifier les constantes','Donner systématiquement un sédatif','Reporter l’examen au prochain passage'],
  why:'Le changement aigu fait évoquer une confusion. Sécuriser, rechercher une hypoxie, une hypoglycémie, une douleur, un globe ou un effet médicamenteux. Évaluer rapidement les autres causes selon l’examen.'
 },
 {
  id:'memory',label:'En consultation',duration:7.5,focus:'talk',
  context:'Depuis un an, Aline oublie certaines factures. Sa fille l’accompagne. Elle vient de te poser une question.',
  question:'Quel renseignement aide le plus à apprécier le retentissement au quotidien ?',
  description:'Aline demande le jour du rendez-vous, écoute, puis repose la même question. Sa fille dit l’aider.',
  options:['Ce qu’elle gérait seule avant et ce que sa fille doit faire aujourd’hui','Le nombre de questions posées pendant la consultation','Le seul score d’un test de mémoire'],
  why:'Avec son accord, comparer la gestion des paiements, des médicaments, du téléphone et des transports avant et maintenant. Préciser pourquoi l’aide est devenue nécessaire. La répétition seule ne suffit pas pour classer le trouble.'
 }
];
// La répétition du récit d’Aline est interprétée après correction de l’audition.
export const filmAt={p11:1,stroke:0,p5:1,strength:6,quiet:2,fracture:0,swallow:0,low:0,comfort:1,lung:0,agitation:0,memory:5};
export const signById=Object.fromEntries(signs.map(s=>[s.id,s]));

// A frame-based clock keeps slow devices from skipping the finding during GPU warm-up.
export function makePlayback(sign, reduced, update) {
 const player={fraction:reduced?1:0, playing:!reduced, last:null,
   seek(x){
     player.last=null;
     player.fraction=Math.max(0,Math.min(1,x));
     if(player.fraction===1)player.playing=false;
     update(player);
   },
   toggle(){
     player.playing=!player.playing;
     player.seek(player.fraction===1?0:player.fraction);
   },
   frame(t){
     if(player.playing){
       const dt=player.last==null?0:Math.min(100,Math.max(0,t-player.last));
       player.seek(player.fraction+dt/(1000*sign.duration));
       player.last=t;
     }
     return player.fraction;
   }
 };
 return player;
}

// Pose évaluée à partir d'une seule horloge, dans les deux moteurs de rendu.
export function poseSign(id,pt,u,spontaneous=false){
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const {arms,head,body,eyelids,openLip}=pt;
 if(id==='p11'){
   const volume=(1-Math.cos(4*Math.PI*u))/2;
   body.scale.z=1+.28*volume;
   body.rotation.x=.072-.171*volume;
   arms.forEach(a=>a.rotation.x=-.19-.11*volume);
   openLip.scale.y=.027+.029*volume;
 }else if(id==='stroke'&&spontaneous){
   const reach=ease(u*3.1)*(1-ease((u-.38)*2.57));
   pt.shoulders[0].rotation.set(-.217-.696*reach,.042,-.28);
   pt.shoulders[1].rotation.set(-.24,-.084,.18);
   arms[0].rotation.set(.278+.42*reach,-.119,-.134);
   arms[1].rotation.set(1.05,.121,.442);
   body.rotation.x=.066+.076*ease((u-.44)*2.58);
   head.rotation.set(.022+.241*ease((u-.46)*2.35),-.334*ease(u*2.35),.043);
   openLip.visible=true;openLip.scale.y=.035+.018*Math.sin(u*29);
 }else if(id==='stroke'||id==='p5'){
   const lift=ease(u*5),drift=ease((u-.34)*2.1);
   arms.forEach((arm,j)=>{
     const shake=id==='p5'?Math.sin(24*Math.PI*u+Math.PI*j)*lift:0;
     const drop=id==='stroke'&&!j?drift:0;
     const shoulder=id==='stroke'?1.38*lift*(1-.95*drop):0;
     pt.shoulders[j].rotation.x=-shoulder;
     const elbow=id==='stroke'?shoulder+.31-lift*.45+.41*drop:.48-lift*.91+.145*shake;
     arm.rotation.set(elbow,(j?1:-1)*.19,.06*shake);
   });
 }else if(id==='swallow'){
   const pulse=(t,w)=>Math.exp(-Math.pow((u-t)/w,2));
   const cough=pulse(.27,.055)+pulse(.44,.049);
   const lean=ease((u-.12)*8)*(1-ease((u-.56)*3.3));
   body.rotation.x=-.09+.19*lean+.1*cough;
   head.rotation.x=.02+.17*lean+.31*cough;
   eyelids.forEach(e=>e.scale.y=.74-.66*cough);
   arms[0].rotation.set(-.19-.5*lean,.72*lean,0);
   openLip.visible=true;openLip.scale.y=.022+.082*cough;
 }else if(id==='low'){
   const reach=ease(u*3)*(1-.62*ease((u-.8)*5));
   arms.forEach((arm,j)=>{
     const phase=(j?1.3:0)+u*42*Math.PI;
     arm.rotation.set(-.1-.58*reach+.072*Math.sin(phase)*reach,(j?-.15:.15)*reach,.064*Math.cos(phase)*reach);
   });
   head.rotation.x=.09+.16*reach;
 }else if(id==='comfort'){
   const pain=ease((u-.16)*4)*(1-.66*ease((u-.65)*3));
   head.rotation.y=-.31*pain;head.rotation.x=.062+.17*pain;
   arms[0].rotation.set(-.18-.27*pain,.92*pain,.1*pain);
   eyelids.forEach((e,j)=>{e.scale.y=.91-.85*pain;pt.brows[j].rotation.z=(j?1:-1)*(.04+.51*pain)});
   pt.lips.forEach((lip,j)=>lip.position.y=-.071*pain*((j-4)/4)**2);
   openLip.visible=pain>.2;openLip.scale.y=.042*pain;
 }else if(id==='lung'){
   const air=(1-Math.cos(16*Math.PI*u))/2;
   body.scale.z=1+.22*air;body.rotation.x=.08-.15*air;
   head.rotation.x=.125-.09*air;openLip.visible=true;openLip.scale.y=.03+.03*air;
   arms.forEach(a=>a.rotation.x=-.19-.09*air);
 }else if(id==='agitation'){
   const scan=Math.sin(u*3.5*Math.PI);
   head.rotation.y=.6*scan;head.rotation.x=-.1+.08*scan;
   body.rotation.y=.24*scan;
   arms.forEach((a,i)=>{
     const push=Math.sin(Math.PI*Math.min(1,Math.max(0,(u-(i?.57:.14))*3.8)));
     a.rotation.set(-.22-.78*push,(i?-.16:.16)*push,(i?1:-1)*(.16+.24*push));
   });
   openLip.scale.y=.055+.035*Math.sin(u*89);
 }else if(id==='memory'){
   const listens=ease((u-.24)*9)*(1-ease((u-.61)*8));
   head.rotation.y=.44*listens;head.rotation.x=.12*Math.sin(4*Math.PI*u)*listens;
   const speaks=u<.29||u>.67;
   openLip.visible=speaks;openLip.scale.y=.041+.03*Math.sin(113*u);
   arms[1].rotation.set(-.22-(speaks?.21:0),-.2,.09);

 }else if(id==='quiet'){
   const awake=ease(u*6)*(1-ease((u-.49)*2.7));
   eyelids.forEach(e=>e.scale.y=.065+.9*awake);
   head.rotation.x=.33-.35*awake;
   openLip.visible=u>.17&&u<.55;
   openLip.scale.y=.047+.033*Math.sin(u*77);
 }
}

export function startSigns(db,onlyMissed=false){
 const queue=signs.filter(s=>!onlyMissed||db.signMiss?.[s.id]).map(s=>s.id);
 if(!queue.length)return;
 db.signRun={queue,answers:[],xp:0,retry:onlyMissed};
}
export function scoreSign(db,id,pick,award){
 const run=db.signRun,sign=signById[id];
 if(!sign||!run||run.queue[run.answers.length]!==id||!Number.isInteger(pick)||!sign.options[pick])return;
 const ok=pick===0;
 db.signMiss??={};
 if(ok)delete db.signMiss[id];else db.signMiss[id]=true;
 const xp=ok?award('signe-'+id,5):0;
 run.xp+=xp;
 run.answers.push({id,pick,xp});
 return {ok,xp};
}
