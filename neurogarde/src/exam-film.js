// Une seule décision, suivie d'un plan par observation. L'horloge ne sert
// qu'à la mise en scène. Elle n'intervient ni dans le score ni dans le soin.
import {gaitSeconds} from './gait.js';
import {visibleTime} from './screen-time.js';
import {equipment,examShot,protocol} from './instruments.js';
const scenes={
  p1:['Palpation sus-pubienne','Échographie vésicale'],
  p0:['Douleur et transit','Recherche d’un globe'],
  p13:['Lecture de l’ECG','Potassium et traitements'],
  p10:['Prescription du soir','Feuille d’administration'],
  p5:['Traitement habituel','Automédication'],
  p11:['Respiration et vigilance'],
  quiet:['Réponse à la voix','Épreuve d’attention'],
  stand:['Après 5 minutes au repos','Lever accompagné'],
  fear:['Transfert avec le kiné'],
  weight:['Pesée précédente','Pesée du jour'],
  sip:['Accès à la carafe','Verre à portée de main'],
  potassium:['ECG sous surveillance'],
  low:['Glycémie capillaire'],
  stroke:['Sourire','Maintien des deux bras','Répétition d’une phrase'],
  swallow:['Respiration et toux','Écoute de la voix'],
  frail:['Marche accompagnée'],
  withdraw:['Traitement de ville','Prescription à l’entrée'],
  patch:['Premier site','Deuxième site'],
  grip:['Préhension · 1er essai','Préhension · 2e essai','Préhension · 3e essai'],
  walk:['Marche sur 4 mètres']
};

export function sequence(c,s){
 if(s.kind!=='exam')return [];
 const id=scenes[s.focus]?s.focus:c.id;
 const lines=protocol(c,s)||[],titles=scenes[id];
 // La première ligne est l'état initial. La suivante porte le constat
 // du premier geste. « Consigner » n'est jamais un geste à faire répéter.
 return lines.slice(1).map((_,i)=>{
   const n=i+2,observation=equipment(c,s,n),shot=examShot(c,s,n);
   const time=id==='walk'||id==='frail'?gaitSeconds[c.id]:null;
   const length=shot?.spot==='scan'?3720:id==='sip'&&i===1?6130:id==='p11'?4770:time?(time+1.86)*1000:
     id==='stroke'?(i===1?4240:3430):id==='grip'?1940:Math.min(3900,Math.max(2230,observation.detail.length*38));
   const delay=shot?.spot==='scan'?1.85:id==='sip'&&i===1?5.07:time||(id==='p11'?3.77:id==='stroke'?(i===1?2.16:1.04):.62);
   return {n,delay,time,title:titles?.[i]||'Examen clinique',image:observation.image,detail:observation.detail,shot,length};
 })
}

// Le lecteur ne détient aucune référence à la base de progression. Une
// relecture, une interruption ou le retour au menu n'accordent aucun point.
export function examPlayer(frames,{show,blocked,done,reveal,progress,rendered},clock=visibleTime){
 let index=0,held=false,timer,stopped=false,previous,remaining,began,seen;
 function run(){
   if(stopped)return;
   if(index===frames.length){finish();return}
   remaining=frames[index].length;show(frames[index],index,frames.length);
   began=previous=clock.now();seen=!reveal;timer=setTimeout(tick,60)
 }
 function tick(){
   if(stopped)return;
   const now=clock.now();
   const waiting=blocked(),frame=frames[index];
   if(!held&&!waiting)remaining-=Math.max(0,now-previous);
   previous=now;
   if(!held&&!waiting)progress?.(Math.min(1,1-remaining/frame.length));
   // Même si le navigateur n'a calculé que quelques images, il faut
   // avoir vu le geste avant d'annoncer le constat. La commande « Garder
   // cette vue » maintient ce plan et laisse le geste aller à son terme.
   // Attendre le plan effectivement dessiné si l'appareil est lent. Ne
   // jamais bloquer la version accessible sans rendu ni le bouton Passer.
   const painted=!rendered||rendered(frame)||now-began>=frame.length+2200;
   if(!seen&&!waiting&&painted&&now-began>=frame.delay*1000){
     seen=true;reveal(frame,index);
     remaining=Math.max(remaining,Math.min(2200,Math.max(1000,frame.detail.length*24)))
   }
   if(!seen||waiting||held||remaining>0){timer=setTimeout(tick,60);return}
   index++;run()
 }
 function cancel(){stopped=true;clearTimeout(timer)}
 function finish(){if(!stopped){cancel();done()}}
 return {start:run,cancel,finish,hold(){previous=clock.now();held=!held;return held}}
}
