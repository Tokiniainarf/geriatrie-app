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
 }
];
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
export function poseSign(id,pt,u){
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const {arms,head,body,eyelids,openLip}=pt;
 if(id==='p11'){
   const volume=(1-Math.cos(4*Math.PI*u))/2;
   body.scale.z=1+.28*volume;
   body.rotation.x=.072-.171*volume;
   arms.forEach(a=>a.rotation.x=-.19-.11*volume);
   openLip.scale.y=.027+.029*volume;
 }else if(id==='stroke'||id==='p5'){
   const lift=ease(u*5),drift=ease((u-.34)*2.1);
   arms.forEach((arm,j)=>{
     const shake=id==='p5'?Math.sin(24*Math.PI*u+Math.PI*j)*lift:0;
     const drop=id==='stroke'&&!j?drift:0;
     arm.rotation.set(.48-lift*.91+1.24*drop+.145*shake,(j?1:-1)*.19,.06*shake);
   });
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
 db.signRun={queue,answers:[],xp:0};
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
