// Une consultation, une parole ou un résultat dans la chambre existante.
// Cette scène ne lit et n'écrit aucun score. Elle suit la décision déjà prise.
import {pressureView} from './round-pressure.js';
import {bpTransfer} from './pressure-time.js';
import {timedRoom} from './timed-room.js';
import {instrumentsOfVisit,physical} from './round-tools.js';
import {reach} from './drink.js';
import {createGlove} from './glove.js';
import {followRoom} from './round-rooms.js';
import {views} from './round.js';
const {sin,cos,min,max,PI}=Math;
const unit=x=>max(0,min(1,x)),ease=x=>unit(x)**2*(3-2*unit(x));
const dark='#173554',green='#06695d';
const bedsideTools=['tel','bilan','plan','doc','rx','mesure'];
function written(g,text,x,y,w,font,fill=dark,align='left'){
 g.font=font;g.textAlign=align;g.fillStyle=fill;g.textBaseline='middle';g.fillText(text,x,y,w)
}
function wrap(g,text,w,n){
 const out=[];let s='';
 for(const part of text.split(' ')){
   if(g.measureText(s+' '+part).width>w&&s){out.push(s);s=''}
   s+=(s?' ':'')+part;
 }
 out.push(s);
 if(out.length>n){
  out[n-1]+='…';out.length=n
 }
 return out;
}
function drawCall(g,W,H,data,k){
 const {subject}=data;
 const active=k>=13,u=k/20;
 g.fillStyle='#132e49';g.fillRect(0,0,W,H);
 const gradient=g.createLinearGradient(0,0,W,H);
 gradient.addColorStop(0,'#2c607f');gradient.addColorStop(1,'#0d303c');
 g.fillStyle=gradient;g.fillRect(0,0,W,H);
 written(g,'SIMULATION',W*.5,57,W*.81,'700 26px Arial','#c8e3f0','center');
 for(let i=2;i>=0;i--){
  g.fillStyle=i?'rgba(147,243,224,'+(.071+i*.042)+')':'#bdf8ea';
  g.beginPath();g.arc(W/2,223,i?95+i*15+11*sin(u*8):87,0,PI*2);g.fill()
 }
 g.fillStyle=green;
 g.fillRect(W/2-16,170,32,106);g.fillRect(W/2-53,207,106,32);
 written(g,subject||'Équipe de soins',W*.5,389,W*.9,'700 43px Arial','#fff','center');
 written(g,active?'En ligne':'Appel…',W*.5,454,W*.83,'500 33px Arial','#bdf8ea','center');
 if(active){
  for(let i=0;i<19;i++){
   const h=12+56*(.5+.49*sin(.64*i+u*18))*sin(PI*(i+1)/20);
   g.fillStyle='#a5e9d9';g.fillRect(W*.5+(i-9)*14-4,552-h*.5,8,h)
  }
 }
 const y=701;
 g.beginPath();g.fillStyle=active?'#e27170':'#17b592';g.arc(W*.5,y,62,0,2*PI);g.fill();
 g.save();g.translate(W*.5,y);if(!active)g.rotate(-.78);
 g.lineCap='round';g.strokeStyle='white';g.lineWidth=15;
 g.beginPath();g.moveTo(-30,9);g.bezierCurveTo(-31,-14,31,-14,30,9);g.stroke();g.restore()
}
function drawChart(g,W,H,data,k){
 const {role,subject,text,values,patient,at}=data;
 const ready=k>=10;
 g.fillStyle='#f6fafc';g.fillRect(0,0,W,H);
 g.fillStyle=dark;g.fillRect(0,0,W,114);
 written(g,subject||views[role],39,58,W-270,'700 46px Arial','#fff');
 written(g,patient,W-34,57,195,'600 34px Arial','#c3f4ea','right');
 written(g,at,40,164,W-70,'600 32px Arial',green);
 g.fillStyle='#e2eff1';g.fillRect(38,199,W-76,3);
 g.font='600 38px Arial';
 const lines=values||wrap(g,text,765,5);
 const spacing=values?101:53;
 for(const [j,l] of lines.entries()){
  const y=values?277+spacing*j:247+spacing*j;
  if(!ready||j>k-10){
    g.fillStyle='#d2e8eb';g.fillRect(44,y-12,450+(j%3)*91,27);continue;
  }
  if(values){
    const c=j?'#daf5eb':'#e3effb';g.fillStyle=c;
    g.beginPath();g.roundRect(39,y-44,W-78,88,22);g.fill();
    written(g,l,71,y,W-132,'700 49px Arial',j?green:dark)
  }else written(g,l,44,y,W-92,'600 38px Arial')
 }
 g.fillStyle='#deefec';g.fillRect(0,H-97,W,97);
 const progress=unit((k-7)/9);
 g.fillStyle='#128578';g.fillRect(0,H-98,W*progress,7);
 if(k>=16){
   g.lineWidth=8;g.lineCap='round';g.strokeStyle=green;g.beginPath();g.moveTo(46,H-45);g.lineTo(59,H-33);g.lineTo(82,H-60);g.stroke()
 }
 written(g,k>=16&&data.answered?'Dossier actualisé':'Dossier de soins',110,H-46,457,'700 31px Arial',green);
 for(let i=0;i<3;i++){g.fillStyle=green;g.beginPath();g.arc(W-99+i*21,H-47,5,0,2*PI);g.fill()}
}
function material(deps,main){
 const {T,group,box,cyl,paint,plane,batch}=deps;
 const field=group(main),device=group(field);
 const phone=group(device),pad=group(device);
 field.visible=false;
 const surfaces=[pad,phone].map((p,i)=>{
  const w=i?.596:1.415,h=i?1.15:1.049;
  box(p,0x637b85,0,0,0,w,h,.066,.029);
  box(p,0x1f3146,0,0,.026,w-.008,h-.009,.057,.024);
  const texture=paint(i?420:896,i?824:613,()=>{});
  const screen=plane(p,texture,0,0,.056,i?.54:1.325,i?1.04:.922);
  screen.castShadow=false;screen.receiveShadow=false;
  box(p,0x678098,0,h*.5-.031,.055,.089,.009,.005,.002);
  const dot=cyl(p,0x547b91,-.071,h*.5-.031,.053,.008,.009);dot.rotation.x=PI/2;
  for(let j=0;j<2;j++)box(p,0x19304a,-w*.5,.13-j*.114,0,.013,.087,.033,.005);
  box(p,0xadc4d2,0,-h*.5+.026,.056,.125,.007,.002);
  batch(p);return texture.map
 });
 const left=createGlove(deps,device,false,true),right=createGlove(deps,device,true,true);
 // Le matériel au premier plan est attaché à la caméra. Son ombre
 // ne doit pas traverser le patient et les murs de la pièce.
 device.traverse(o=>{if(o.isMesh)o.castShadow=false});
 const v=new T.Vector3(),vec=(...args)=>v.set(...args);
 let stage=-1,view;
 function enter(data){
  field.visible=true;stage=-1;view=data;
  phone.visible=data.role==='tel';pad.visible=!phone.visible
 }
 function frame(camera,t,still){
   const f=phone.visible,linear=unit(t/2.15),lift=ease((t-.05)/.785);
   const shift=1-lift,press=ease((t-.48)/.54)*(1-ease((t-1.11)/.469));
   const span=2*Math.tan(camera.fov*PI/360);
   const aspect=(camera.view?.fullWidth||1)/(camera.view?.fullHeight||1);
   const height=max(f?1.838:1.68,(f?1.24:1.856)/aspect);
   field.position.copy(camera.position);
   field.quaternion.copy(camera.quaternion);
   const drift=still?0:.006*sin(t*2.821);
   const away=view.onFloor?min(.465,.2*aspect*height):0;
   device.position.set(-.04-.105*shift-away,drift-height*.049-height*.727*shift,-height/span);
   device.rotation.set(-.119-.55*shift+drift,.032-.17*shift,.014-.176*shift);
   left.place(vec(f?-.264:-.693,f?-.254:-.179,.045),{size:f?.271:.279,angle:-.56,tilt:-.397,grip:.89});
   const x=f?0:.533,y=f?-.361:-.371;
   const offset=1-press;
   if(press>.001&&!still){
    right.place(vec(x+.331*offset,y-.529*offset,.071+.18*offset),{
     size:.257,anchor:'index',grip:.034,point:1,angle:.834,tilt:-.531
    })
   }else right.hide();
   const k=Math.round(linear*20);if(k===stage)return;
   stage=k;
   const map=surfaces[Number(f)],c=map.image;
   (f?drawCall:drawChart)(c.getContext('2d'),c.width,c.height,view,k);
   delete map.userData.bytes;map.needsUpdate=true
 }
 return {enter,frame,hide(){field.visible=false}}
}
import {transfer,strides} from './gait.js';
export {transfer};
function moveChair(pt,l){
 const {lean,rise,settle,body,hip,knee,ankle,y,z}=l;
 pt.root.position.set(0,y,z);pt.root.rotation.set(0,0,0);
 pt.body.rotation.x=body;
 pt.head.rotation.x=-body*.72+.019;
 pt.legs.forEach((leg,j)=>{
   leg.thigh.position.y=0;leg.thigh.rotation.set(hip,0,0);leg.knee.rotation.set(knee,0,0);
   leg.shoe.position.set(0,.49*(cos(ankle)-1),.49*sin(ankle));leg.shoe.rotation.x=ankle;
   const s=j?1:-1;
   pt.shoulders[j].rotation.set(-.151*lean+.15*rise,0,s*.188*(1-rise));
   pt.arms[j].rotation.set(.27+.319*lean+.73*settle,s*.334*(1-rise),0)
 })
}
export function createRoundScene(deps){
 const {props,actor,shade,group}=deps;
 const contactShoulder=new deps.T.Vector3();
 const recoveredArm=new deps.T.Vector3(-.598,2.073,1.091);
 const grips=[-1,1].map(side=>new deps.T.Vector3(side*.69,1.029,.926));
 const main=group(props),actors={},sets={},shadow=shade(main,0,.026,0,1.34,.88,.57);
 let data,tool,human,manual,walk,pressure,poseOnly=false;
 function enter(spec){
   data=spec;main.visible=!!spec;
   if(walk)walk.main.visible=false;
   if(pressure)pressure.base.visible=false;
   for(const a of Object.values(actors))a.root.visible=false;
   for(const p of Object.values(sets))p.visible=false;
   tool?.hide();manual?.enter(null);human=null;shadow.visible=false;
   if(!data)return;
   poseOnly=data.still;
   if(data.role==='tug'){
     walk??=timedRoom(deps);walk.main.visible=true;return
   }
   if(data.place==='kine'||data.place==='cab'){
    const decor=sets[data.place]??=followRoom(deps,main,data.place==='kine');
    decor.visible=true
   }
   if(data.role==='brassard'||data.cuff){
    pressure??=pressureView(deps,main);pressure.base.visible=true
   }
   const helper=data.role==='brassard'||data.role==='renfort'?'ide':data.role==='fam'?'fam':data.role==='ide'||data.role==='lever'||data.standing||data.sit||data.action==='lever'?'ide':null;
   if(helper){
     human=actors[helper]??=actor(helper==='fam'?0:2,main,helper==='fam');
     human.root.visible=shadow.visible=true;
   }
   if(physical.includes(data.role)){
     manual??=instrumentsOfVisit(deps,main);manual.enter(data)
   }else if(bedsideTools.includes(data.role)){
     tool??=material(deps,main);tool.enter(data)
   }
 }
 function frame(pt,camera,elapsed,slow){
   if(!data)return;
   if(data.role==='tug')return walk.frame(pt,camera,elapsed,slow||poseOnly);
   if(data.onFloor){
    // L'appel ne relève pas la patiente. Le téléphone occupe la gauche
    // du champ et la posture au sol reste visible à sa droite.
    const t=slow||poseOnly?13:elapsed,slide=ease(t/1.211);
    const span=2*Math.tan(camera.fov*PI/360);
    const ratio=(camera.view?.fullWidth||1)/(camera.view?.fullHeight||1);
    const dist=max(3.92,3.456/ratio)/span;
    const x=data.role==='tel'?-min(1.25,max(.86,ratio))*(.36+.64*slide):0;
    camera.position.set(x,.423+dist*cos(.222),1.114+dist*sin(.222));
    camera.lookAt(x,.423,1.114);camera.updateMatrixWorld();
    if(data.role==='tel')tool.frame(camera,t,slow||poseOnly);
    return
   }
   const t=slow||poseOnly?13:elapsed,move=ease(t/1.26),seated=data.role==='brassard'||data.place!=='lit'||data.standing||data.sit||data.action==='lever';
   const {role}=data,focus=role==='ide'||role==='fam',full=role==='brassard'||role==='lever'||data.action==='lever'||data.standing||data.sit;
   const speaking=!data.playing&&t<min(5.5,1.45+data.text.length*.05);
   const p=bpTransfer(data,t)||(data.standing?transfer(5):transfer(data.returnToSeat?3-t:role==='lever'?t:0));
   if(seated)moveChair(pt,p);
   if(full)for(let j=0;j<2;j++)reach(pt,grips[j],1-ease((p.rise-.45)/.45),j,true);
   // Les mouvements pathologiques du début de la garde ne doivent pas
   // réapparaître dans une consultation de contrôle plusieurs semaines après.
   pt.body.rotation.y=0;
   pt.head.rotation.y=focus?.36:.117+.038*sin(1.63*t);
   if(!full&&!data.sleep)pt.head.rotation.x+=.048*sin(3.1*t)*max(0,1-t/2.5);
   if(data.sleep){
    const alert=role==='resp'?ease((t-1.91)/.648):0;
    pt.head.rotation.x=.175-.133*alert;
    pt.eyelids.forEach(e=>e.scale.y=.103+.771*alert)
   }
   if(role==='p'&&speaking&&!data.sleep){
    pt.openLip.visible=true;pt.openLip.scale.y=.027+.019*sin(21*t);
    pt.arms[1].rotation.x-=.33*ease(t/.51)*(1-ease((t-1.09)/1.01))
   }
   const side=seated?1.26:1.886;
   if(human){
     const {root,head,body,shoulders,arms,legs,openLip,eyelids}=human;
     const near=full||data.action==='lever';
     root.position.set(near?1.225:side,1.249,near?1.073:seated?.345:1.27);
     shadow.position.set(root.position.x,.03,root.position.z+.07);
     root.rotation.y=near?-.763:-.409;
     body.rotation.x=near?.049+.121*sin(PI*p.rise):.028*sin(PI*move);
     head.rotation.set(near?.106+.117*(1-p.rise):.118-.085*move,
      near?-.4:focus?.309*move-.174*(1-move):-.32,.024*sin(2*t));
     openLip.visible=focus&&speaking;openLip.scale.y=.031+.023*sin(22*t);
     const gesture=focus?ease((t-.155)/.703)*(1-.83*ease((t-1.68)/1.151)):0;
     for(const [j,l] of legs.entries()){
       l.thigh.rotation.y=l.side*.105;
       eyelids[j].scale.y=slow||poseOnly?1:1-.907*Math.pow(max(0,cos(t*1.65+.95)),136);
       shoulders[j].rotation.set(!j&&near?-.13:-.11,.04*l.side,.037*l.side);
       arms[j].rotation.set(!j&&near?.878+.228*(1-p.rise):1.23-(j?.291:.911)*gesture,
         !j&&near?-.31:-l.side*(.108+.565*gesture),.118*l.side*gesture);
     }
   }
   const span=2*Math.tan(camera.fov*PI/360);
   const aspect=(camera.view?.fullWidth||1)/(camera.view?.fullHeight||1);
   const kit=bedsideTools.includes(role),high=seated?2.036:2.495;
   const bodyMove=full?p.rise:0;
   // Sur tablette, préserver les deux visages. Le téléphone cadre le locuteur.
   const duet=.459*ease((aspect-1.24)/.438);
   const x=full?.491:focus?side-.195*(1-move)-duet:role==='p'?.018:0;
   const y=full?1.45+.131*bodyMove:focus?2.181:kit?high-.312:role==='p'?high-.36:high-.608;
   const z=full?.94:focus?human.root.position.z:seated?.83:.698;
   const spin=full?-.881+.288*bodyMove:focus?-.344+.195*move:.32-.159*move;
   const elevation=full?.146:focus?.141:kit?.295:.196;
   const h=full?4.33:focus?2.497-.537*move:kit?3.949:role==='p'?3.192-.506*move:3.978-.265*move;
   const d=max(h/span,(full?3.64:kit?3.8:focus?1.756:2.59)/(span*aspect));
   camera.position.set(x+d*sin(spin)*cos(elevation),y+d*sin(elevation),z+d*cos(spin)*cos(elevation));
   camera.lookAt(x,y,z);camera.updateMatrixWorld();
   if(role==='renfort'){
    // Le membre de l'équipe arrive depuis le côté libre du lit. Réutiliser
    // les appuis du parcours de marche évite de faire glisser le personnage.
    const arrival=unit(t/1.94),lean=ease((t-1.719)/.776);
    const stride=strides('ide',arrival,2.088,5);
    const {root,head,body,shoulders,arms,legs,openLip}=human;
    root.position.set(1.386+2.088-stride.step,stride.hip+.014,.859);
    root.rotation.set(0,-PI/2,0);
    shadow.position.set(root.position.x,.034,root.position.z);
    body.rotation.set(.019+.268*lean,-.057*lean,.022*stride.wave);
    head.rotation.set(.071+.034*lean,-.079*lean,-.014*stride.wave);
    openLip.visible=t>1.92&&t<3.19;
    openLip.scale.y=.035+.016*sin(t*19);
    for(const [j,l] of legs.entries()){
     const leg=stride.legs[j];
     l.thigh.position.y=0;l.thigh.rotation.set(leg.thigh,0,0);
     l.knee.rotation.set(leg.knee,0,0);l.shoe.rotation.set(leg.ankle,0,0);
     l.shoe.position.set(0,.49*(cos(leg.ankle)-1),.49*sin(leg.ankle));
     shoulders[j].rotation.set(.068+.791*leg.dz,0,l.side*.091);
     arms[j].rotation.set(1.056+.31*min(0,leg.dz),-l.side*.16,0)
    }
    const shoulder=pt.shoulders[1].getWorldPosition(contactShoulder);
    shoulder.x+=.107;shoulder.z+=.108;
    reach(human,shoulder,lean,0);
    const framing=ease((t-.856)/1.356);
    const dist=max(3.21-.613*framing,(3.569-.68*framing)/aspect)/span;
    camera.position.set(.13+.222*framing,2.506+.146*framing,.791+dist);
    camera.lookAt(.326+.214*framing,2.033+.189*framing,.659);camera.updateMatrixWorld()
   }
   if(role==='repriseBras'){
    // Éloi lève spontanément la main alors que les mots lui manquent.
    const lift=ease((t-.186)/1.123);
    reach(pt,recoveredArm,lift,0);
    pt.head.rotation.set(.051-.096*lift,-.257*lift,-.013);
    pt.openLip.visible=true;pt.openLip.scale.y=.035+.018*sin(19*t);
    const dist=max(2.94,2.226/aspect)/span;
    camera.position.set(-.249-.331*lift,1.756+.14*lift,.726+dist);
    camera.lookAt(-.116,1.673,.668);camera.updateMatrixWorld()
   }
   if(pressure?.base.visible)pressure.frame(pt,camera,t,data,human,shadow);
   else if(kit)tool.frame(camera,t,slow||poseOnly);
   else if(physical.includes(role))manual.frame(pt,camera,t)
 }
 return {enter,frame};
}
