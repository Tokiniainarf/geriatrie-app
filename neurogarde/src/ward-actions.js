// Les 14 chambres partagent le matériel du jeu. Ces plans décrivent
// uniquement ce qui SUIT une décision juste. Ils ne modifient aucun score.
import {med,fmt} from './armoire.js';
import {prepShot} from './preparation.js';

export function wardShot(c,order,selecting=false){
 const name=c.name.split(' ')[0];
 const base={place:'lit',patient:name,playing:true,answered:true};
 if(selecting){
   const chosen=prepShot(c,{kind:'pick',boxes:c.choices,opts:c.choices});
   const m=med[c.id];
   return {...base,role:chosen.action,medicine:c.id,slot:order.indexOf(0),
    packsPicked:order.map(i=>c.choices[i]),length:chosen.duration,
    label:'Contrôle de la boîte',text:m.brand+' · '+m.dci}
 }
 if(c.dose){
   const m=med[c.id];
   if(c.id==='oxa'){
     // L'exercice d'Oumar demande un total sur 24 h, pas une prise.
     return {...base,role:'doseNote',length:2960,drug:'Oxazépam',mode:'Sur 24 heures',
       quantity:fmt(c.dose[1])+' mg',frequency:'Total à répartir',check:'Calcul seul · aucune prise',
       label:'Calcul au dossier',text:'40 mg ÷ 2 = 20 mg sur la journée. Les prises sont à individualiser.'}
   }
   const n=c.dose[1]/m.strength;
   const prep=prepShot(c,{kind:'pour',n,drug:c.id,goal:c.dose[1]});
   return {...base,role:prep.action,medicine:c.id,n,length:prep.duration,
    label:'Préparation simulée',text:prep.decision+' · '+fmt(c.dose[1])+' '+c.dose[2]}
 }
 // Aucun neuroleptique ne passe dans la main dans les situations à
 // contre-indication. Le temps clinique est écrit à côté de la scène.
 const result={
   1:{role:'diurese',amount:[780,1130],length:3740,label:'Après drainage · H + 1',
      text:'La douleur diminue. La poche passe de 780 à 1 130 mL. Poursuivre la surveillance horaire.'},
   4:{role:'plan',length:3460,subject:'Plan de réduction',at:'Lorazépam · suivi avec Jeanne',
      values:['Décroissance par paliers','Suivi du sommeil et de l’anxiété','Réévaluation à chaque palier'],
      label:'Décision partagée',text:'Jeanne et le prescripteur fixent une première réduction et la prochaine consultation.'},
   5:{role:'tel',length:3110,subject:'Équipe médicale',label:'Alerte médicale immédiate',
      text:'Lithium suspendu. Tremblements et ataxie, déshydratation et hausse de la créatinine.'},
   12:{role:'tel',length:3190,subject:'Réanimation',label:'Appel immédiat en réanimation',
      text:'Neuroleptique arrêté. Hyperthermie, rigidité et instabilité tensionnelle.'},
   13:{role:'tracé',length:3650,qtc:[516,505],label:'ECG de contrôle',
      text:'Halopéridol écarté. Après les premiers soins, le QTc reste très prolongé à 505 ms.'}
 }[c.i];
 if(!result)throw new Error('Décision sans plan de soins · '+c.i);
 return {...base,...result}
}
