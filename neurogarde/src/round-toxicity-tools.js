import {smooth,clamp} from './round-worktop.js';
const {sin,cos,PI}=Math;
export const toxicityTools={tracé:compareQT,horaire:planning,patchUse:fold,posePatch:applyPatch};

// Panneau de mesures. Les deux valeurs sont des intervalles corrigés,
// jamais des durées lues sur une bande ECG fictive à fréquence imposée.
export function instrument({deck,deps,counter,mat,ink},dark){
 const {group,cyl,box,plane,paint,batch,shade}=deps;
 counter(dark?0xc0d4db:0xdcb98a);mat(dark?0x9dbabd:0x9acaea,dark?0x568691:0x346080);
 const device=group(deck,0,.051,0);
 shade(deck,0,.05,.024,2.573,1.971,.46);
 box(device,ink,0,.068,0,2.137,.134,1.493,.061);
 box(device,dark?0x335365:0xf0f6f7,0,.127,0,2.092,.082,1.445,.042);
 box(device,dark?0x132833:0x90b0c1,0,.167,0,1.947,.021,1.253,.011);
 const display=paint(960,608,()=>{});
 plane(device,display,0,.18,0,1.92,1.216).rotation.x=-PI/2;
 cyl(device,0x56dac8,-.893,.171,-.669,.018,.014);
 for(let i=0;i<5;i++)box(device,ink,(i-2)*.048,.17,-.666,.018,.008,.031,.004);
 box(device,dark?0x91b6be:0x638dad,0,.17,.669,.329,.011,.04,.008);
 batch(device);
 const g=display.map.image.getContext('2d');
 let last='';
 function begin(key,color){
  if(key===last)return false;
  last=key;g.fillStyle=color;g.fillRect(0,0,960,608);
  return true
 }
 function finish(){delete display.map.userData.bytes;display.map.needsUpdate=true}
 function txt(line,x,y,size,color,align='left',maxW=901){
  g.font='bold '+size+'px Arial';g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';g.fillText(line,x,y,maxW)
 }
 function line(x1,y1,x2,y2,c,w=5){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()
 }
 function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()}
 function pill(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,h*.22);g.fill()}
 return {device,g,begin,finish,txt,line,dot,pill}
}
export function stylus({deps,deck,hands,vec},color,size=.363){
 const {group,cyl,ring,batch}=deps;
 const pen=group(deck);
 if(size>.363)pen.scale.setScalar(1.38);
 cyl(pen,0x293f4f,0,.027,0,.019,.054,.006);
 cyl(pen,0xe9f3f5,0,.083,0,.036,.058,.019);
 cyl(pen,color,0,.421,0,.036,.637);
 cyl(pen,0xf3ebdb,0,.733,0,.031,.027);
 const band=ring(pen,0x63cfd3,0,.127,0,.037,.005);
 band.rotation.x=PI/2;
 batch(pen);
 return (cell,u,v,away,camera)=>{
  pen.visible=away<.985;
  if(!pen.visible){hands.right.hide();return}
  pen.position.copy(deck.worldToLocal(cell.localToWorld(vec((u-480)*.002+.883*away,.203+.353*away,(v-304)*.002+.361*away))));
  pen.rotation.set(.41,0,-.839,'ZXY');
  hands.right.place(pen.localToWorld(vec(.022,.172,.028)),{size,angle:1.021,tilt:-.573,grip:.929,roll:.61,camera:camera.quaternion})
 }
}
function compareQT(set){
 const {device,g,txt,begin,finish,line,dot,pill}=instrument(set,true);
 const point=stylus(set,0x56839c);
 const sky='#dff6ff',gold='#ffd17e',mint='#70e2cc';
 const pos=q=>64+4.16*(q-350);
 function draw([before,after],k){
  if(!begin([before,after,k].join('/'),'#09293a'))return;
  txt('ECG   ·   QTc en ms',43,62,54,sky);
  txt('Repère   500',912,62,42,gold,'right',303);
  line(0,124,960,124,'#34586a',4);
  for(let i=0;i<=20;i++){
   const x=pos(350+i*10),big=i%5===0;
   line(x,516,x,big?156:495,big?'#345163':'#6a8a99',3);
   if(big)txt(String(350+i*10),x,561,39,i===15?gold:sky,'center')
  }
  g.setLineDash([14,11]);line(pos(500),136,pos(500),515,gold,5);g.setLineDash([]);
  const pct=smooth(k/32);
  for(let j=0;j<=1;j++){
   const center=209+j*190,value=j?after:before;
   const c=value>=500?gold:mint;
   const width=(pos(value)-64)*(j?pct:1);
   txt(j?'Contrôle':'Précédent',63,center,47,sky);
   line(64,center+62,895,center+62,'#426474',12);
   if(j&&!k)continue;
   line(64,center+62,64+width,center+62,c,13);
   dot(64+width,center+62,21,c);
   if(!j||k===32){
    pill(361,center-38,237,76,c);txt(value+' ms',479,center+3,52,'#0e3043','center',217)
   }
  }
  finish()
 }
 return (camera,t,{qtc})=>{
  const pan=smooth(t/1.697);
  const a=1-smooth(t/.723),b=smooth((t-1.621)/1.01);
  const progress=clamp((t-.725)/.996);
  set.look(camera,0,.228,.003,1.895-.208*pan,2.488-.33*pan,-.194*(1-pan),1.109+.294*pan);
  draw(qtc,Math.round(progress*32));
  point(device,64+(pos(qtc[1])-64)*smooth(progress),475,a+b,camera)
 }
}

// La feuille ne concerne que l’ordonnance fictive d’Yves. Pour le dosage de
// lithium, le même matériel repère deux événements, sans changer l’horaire.
function planning(set){
 const {device,txt,begin,finish,line,dot,pill}=instrument(set,false);
 const {hands,vec,look}=set;
 const blue='#163954',teal='#006b65',brown='#955013',white='#ffffff';
 function draw(schedule,sampling,t){
  const k=Math.round(clamp((t-.431)/2.057)*60);
  if(!begin([schedule,sampling,k].join('~'),'#f7fafb'))return;
  pill(-72,-80,1103,194,'#284f70');
  txt(sampling?'Lithium   ·   Chronologie':'Lévodopa   ·   Yves',48,62,53,white);
  if(sampling){
   const [a,b]=sampling;
   const p=smooth(k/60);
   line(158,333,803,333,'#bbd4dc',16);
   line(158,333,158+645*p,333,teal,16);
   for(const [j,l] of ['Prise','Prélèvement'].entries()){
    const x=j?803:158;
    if(j&&p<1)continue;
    dot(x,333,32,teal);dot(x,333,13,white);
    txt((j?b:a)+' h',x,244,76,blue,'center');
    txt(l,x,424,45,blue,'center',298)
   }
   if(k===60){
    pill(344,276,272,119,'#076c65');txt('+ '+(b-a)+' h',481,338,72,white,'center');
    txt('Dosage précoce',480,537,49,brown,'center')
   }else txt('Téralithe 250 mg',77,534,42,blue)
  }else{
   txt('Ordonnance individuelle',50,169,44,blue);
   txt('Rappels de l’équipe',50,384,44,blue);
   for(let j=0;j<4;j++){
    const x=142+225*j,progress=smooth((k-j*13)/16);
    const ok=progress>=.97,shift=sin(progress*PI);
    pill(x-92,211,183,103,'#dcedf3');
    txt(schedule[1][j]+' h',x,267,59,blue,'center',156);
    pill(x-92,430,183,103,ok?teal:'#fce7c9');
    txt((progress>.5?schedule[1]:schedule[0])[j]+' h',x,486-19*shift,59,ok?white:brown,'center',158);
    if(ok){
     line(x-19,565,x-4,580,teal,8);line(x-6,581,x+19,554,teal,8)
    }
   }
  }
  finish()
 }
 return function(camera,t,{schedule,sampling}){
  const open=smooth(t/1.473),end=smooth((t-2.252)/.515);
  const move=smooth((t-.43)/2.057);
  look(camera,0,.218,0,1.932-.209*open,2.511-.347*open,.119*(1-open),1.132+.268*open);
  draw(schedule,sampling,t);
  const off=1-smooth(t/.56)+end;
  if(off>.982)hands.right.hide();
  else{
   const i=(t-.43)/2.057*60;
   const column=[8,21,34].reduce((r,n)=>r+smooth((i-n)/13),0);
   const x=sampling?158+645*move:142+225*column;
   const z=sampling?353:511-21*sin(PI*clamp((i-13*Math.round(column))/16));
   hands.right.place(device.localToWorld(vec((x-480)*.002+.81*off,.214+.321*off,(z-304)*.002+.416*off)),
     {size:.383,grip:.19,point:1,anchor:'index',angle:.654,roll:.358,tilt:-.448,camera:camera.quaternion})
  }
 }
}

// Démonstrateur neutre, face adhésive tournée vers le haut. Les deux
// demi-disques partagent une charnière et passent ensemble sous le sachet.
function fold({deck,deps,counter,mat,hands,look,vec,label,ink}){
 const {T,group,box,ball,batch,shade}=deps;
 counter();mat(0xc9e7dd,0x33797d);
 const pad=group(deck,-.278,.081,0),pouch=group(deck,.682,.053,0);
 const left=group(pad,0,-.014,0),right=group(pad,0,-.014,0);
 function circle(parent,r,h,side,c){
  const g=new T.CircleGeometry(r,36,side>0?-PI/2:PI/2,PI);
  const a=new T.Mesh(g,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));
  a.rotation.x=-PI/2;a.position.y=h;a.castShadow=a.receiveShadow=true;parent.add(a)
 }
 for(const [part,s] of [[left,-1],[right,1]]){
  circle(part,.376,-.008,s,0xcf8e43);
  circle(part,.365,-.009,s,0xffddb1);
  circle(part,.33,-.011,s,0xffe6c6);
  circle(part,.376,.004,s,0xf6c086);
  circle(part,.331,.006,s,0xffdd94);
  for(let n=0;n<21;n++){
   const a=PI*(n+.5)/21;
   ball(part,0xb88b57,s*sin(a)*.354,-.009,-cos(a)*.354,.0064,.002,.0064)
  }
  for(let i=0;i<5;i++){
   const z=.128*(i-2);
   box(part,0xedc185,s*.136,.008,z,.208-Math.abs(z)*.386,.002,.013)
  }
  // Imprimé sur le dos du dispositif factice.
  if(s>0)for(let i=0;i<3;i++)box(part,0xb26d38,.145,-.013,(i-1)*.056,.207-i*.022,.006,.02);
  batch(part)
 }
 const shadePad=shade(deck,0,.053,0,1.171,1.103,.309);
 box(pouch,0xe6e1d6,0,.009,0,.82,.018,.997,.008);
 box(pouch,0xfdfbf1,.069,.101,0,.679,.02,.997,.01);
 for(let d of [-1,1]){
  box(pouch,0xc0c9cd,.067,.058,.482*d,.662,.079,.031,.009);
  for(let j=0;j<20;j++)box(pouch,0xc2c9c6,-.239+j*.032,.112,.47*d,.012,.003,.036)
 }
 box(pouch,0x1e7887,.067,.113,-.303,.664,.006,.099);
 box(pouch,0x82c4c0,.067,.114,-.22,.664,.005,.028);
 box(pouch,0x318090,.062,.113,.311,.531,.004,.014);
 label(pouch,.06,.113,-.01,.561,.139,'Sachet','#1d4860','#fffbec');
 for(let i=0;i<12;i++)box(pouch,ink,-.094+i*.026,.115,.203,i%3?.012:.02,.005,i%2?.089:.073);
 batch(pouch);
 return (camera,t)=>{
  const arrive=1-smooth(t/.608),bend=smooth((t-.668)/.962),slide=smooth((t-1.987)/1.013);
  const leave=smooth((t-2.827)/.626),release=smooth((t-1.405)/.604);
  const rotation=bend*PI;
  pad.position.x=-.265+1.172*slide;
  right.position.y=-.014+.021*bend;
  right.rotation.z=rotation;
  shadePad.position.x=pad.position.x-bend*.163;
  shadePad.scale.x=1-bend*.5;
  look(camera,-.201+.491*slide,.106,-.006,
    1.862-.21*smooth(t/1.49)+.124*slide,2.127-.336*smooth(t/1.275)+.168*slide,
    -.162+.341*slide,1.204-.145*sin(bend*PI)+.121*slide);
  const showLeft=arrive+release;
  if(showLeft>=.991)hands.left.hide();
  else hands.left.place(pad.localToWorld(vec(-.222-.724*showLeft,.02+.214*showLeft,.201+.416*showLeft)),
     {size:.371,angle:-.912,anchor:'index',point:.93,tilt:-.478,roll:-.249,grip:.126,camera:camera.quaternion});
  const off=arrive+leave;
  if(off>.989)hands.right.hide();
  else{
   const edge=.29*(1-release)+.223*release;
   const d=release*.056;
   hands.right.place(pad.localToWorld(vec(edge*cos(rotation)+.93*off,.024+.289*off+edge*sin(rotation)+d,.083+.166*release+.478*off)),
     {size:.372,angle:1.101-.444*release,tilt:-.682+.207*release,roll:.473-.44*release,grip:.82-.718*release,
      point:.1+.899*release,openTo:'index',opening:release,camera:camera.quaternion})
  }
 }
}

// On réutilise le bras de Violette. Les anciens patchs sont retirés depuis
// l’urgence. Seul le dispositif nouvellement prescrit est appliqué ici.
function applyPatch({deps,deck,hands,vec}){
 const {T,group,cyl,ring,box,batch}=deps;
 const site=group(deck);
 cyl(site,0xe5a25c,0,0,.003,.059,.006).rotation.x=PI/2;
 cyl(site,0xffe9bd,0,0,.008,.055,.005).rotation.x=PI/2;
 ring(site,0xd2a46d,0,0,.011,.043,.0018);
 for(let j=-1;j<2;j++)box(site,0xbe9054,0,j*.011,.012,.039+.011*(j%2),.004,.003);
 batch(site);
 const axis=new T.Quaternion(),offset=new T.Quaternion(),aim=new T.Vector3(),euler=new T.Euler();
 return function(camera,t,data,pt){
  const s=pt.shoulders[1],sleeve=pt.sleeves[1];
  sleeve.position.y=.024;sleeve.scale.y=.35;
  pt.head.rotation.y=.186+.151*smooth(t/1.455);
  pt.head.rotation.x=.114;
  s.rotation.set(-.076,.023,.076);
  pt.arms[1].rotation.set(.435,-.116,-.148);
  const move=smooth(t/1.278),near=smooth((t-.508)/.986);
  const flatten=smooth((t-1.505)/.628),away=smooth((t-2.648)/.82);
  const enter=1-smooth((t-.203)/.649);
  const free=1-near;
  aim.copy(s.localToWorld(vec(.095,-.205,.083)));
  const aspect=(camera.view?.fullWidth||1)/(camera.view?.fullHeight||1),span=2*Math.tan(camera.fov*PI/360);
  const dist=Math.max(1.973-1.425*move,.041*away+.03+(1.824-1.314*move)/aspect)/span;
  const yaw=.506+.304*move-.134*away,el=.157+.049*move;
  const x=aim.x-.374*(1-move),y=aim.y+.292*(1-move),z=aim.z-.068*(1-move);
  camera.position.set(x+dist*sin(yaw)*cos(el),y+dist*sin(el),z+dist*cos(yaw)*cos(el));
  camera.lookAt(x,y,z);camera.updateMatrixWorld();
  site.position.copy(deck.worldToLocal(s.localToWorld(vec(.095+.317*free+.996*enter,-.205-.126*free-.329*enter,.083+.224*free+.291*enter))));
  s.getWorldQuaternion(axis);offset.setFromEuler(euler.set(-.144*free,.591+.262*free,-.125*free));
  site.quaternion.copy(axis).multiply(offset);
  site.visible=enter<.999;
  if(away>.998||!site.visible){hands.right.hide();return}
  const hold=1-flatten;
  hands.right.place(site.localToWorld(vec(.046*hold+.42*away,.009*hold-.092*away,.017+.024*sin(PI*flatten)+.171*away)),{
   size:.183,angle:1.16-.148*flatten+.22*away,tilt:-.373+.192*flatten-.207*away,roll:.488-.564*flatten,
   grip:.94-.91*flatten,point:.024,openTo:'palm',opening:flatten,camera:camera.quaternion
  })
 }
}
