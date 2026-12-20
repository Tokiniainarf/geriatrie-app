/* Main et objet partagent le même point de contact dans la scène.
 * Les mains disparaissent dès que l'examen change ou que le personnage parle. */
import * as T from 'three';
import {createGlove} from './glove.js';
export function bedsideHands(deps,props){
 let left,right;
 const p=new T.Vector3(),v=(x,y,z)=>p.set(x,y,z);
 const step=T.MathUtils.smoothstep;
 function show(patient,{id,spot,mode,n,elapsed,scan,probe,meter,papers,water,slow}){
   left?.hide();right?.hide();
   if(!spot)return;
   const {body,root}=patient;
   const l=(target,options)=>{left??=createGlove(deps,props,false);left.place(target,options)};
   const r=(target,options)=>{right??=createGlove(deps,props,true);right.place(target,options)};
   const t=slow?12:elapsed;
   const shift=1-step(t,.13,.89);
   const armed=mode==='armed',protocol=armed||mode==='done';
   if(spot==='chart'&&papers.visible){
      // La pince porte la planchette par le bord, en dehors du texte.
      l(papers.localToWorld(v(-.353,-.254,.023)),{size:.242,angle:-.347,tilt:-.36,grip:.94,camera:papers.quaternion});
   }else if(spot==='sugar'&&meter.visible){
      meter.position.set(.535,1.786-shift*.232,1.653+shift*.106);
      meter.rotation.set(-.37-.127*shift,-.29+.23*shift,-.105-.104*shift);
      r(meter.localToWorld(v(.181,-.164,.013)),{size:.241,angle:.565,tilt:-.253,grip:.86,camera:meter.quaternion});
   }else if(spot==='scan'||spot==='belly'&&protocol&&(id==='p0'||id==='p1')){
      // Patient allongé et couvert. Déplacement de l'avant-bras dans le
      // repère du corps pour que les doigts restent au contact du vêtement.
      if(spot==='belly'){
        const press=step(t,.91,1.23)*(1-step(t,1.54,2.1));
        const dx=.042*step(t,.891,1.858);
        r(body.localToWorld(v(-.109+.51*shift+dx,.199-.234*shift,.288+.215*shift-.021*press)),{
          anchor:'index',size:.237,tilt:-.284-.051*press,angle:.907,roll:.121,grip:.033+.161*press,camera:root.quaternion
        })
      }else{
        const sweep=slow?0:Math.sin(4.31*Math.max(0,t-.86))*.031*(1-step(t,1.66,2.1));
        probe.position.copy(body.localToWorld(v(-.008+.237*shift+sweep,.169-.149*shift,.294+.304*shift)));
        probe.quaternion.copy(root.quaternion);probe.rotateY(sweep*2.7);
        scan.position.copy(root.localToWorld(v(-.483,.412,.631)));
        scan.quaternion.copy(root.quaternion);scan.rotateY(.133);scan.rotateX(.046);
        l(scan.localToWorld(v(-.247,-.241,.013)),{size:.242,angle:-.565,tilt:-.39,grip:.91,camera:scan.quaternion});
        r(probe.localToWorld(v(.047,.012,.222)),{size:.238,angle:1.027,tilt:-.405,grip:.963,camera:probe.quaternion})
      }
   }else if(spot==='assisted'&&id==='stand'&&armed){
      // Maintien du côté opposé au brassard pour le lever accompagné.
      l(patient.arms[0].localToWorld(v(-.041-.052*shift,-.022,.239)),{
       size:.272,angle:-.42,tilt:-1.118,grip:.843
      })
   }else if(id==='sip'&&spot==='water'&&n===3&&armed&&t<1.78){
      const release=step(t,.976,1.78);
      r(water.localToWorld(v(.098+.408*release,.214-.054*release,.129+.726*release)),{
        angle:1.027,tilt:-.927,size:.259,grip:.921-.52*release
      })
   }
 }
 return {show}
}
