import {scanRoom} from './round-scanner.js';
import {smooth,clamp} from './round-worktop.js';
const {sin,cos,PI}=Math;
export const acuteTools={scanner:scanRoom,lame:slide,echo:imaging,voie:imaging,reins:imaging};

// Illustrations originales. Les écrans annoncent explicitement qu’il s’agit
// de schémas et n’ont ni identité de patient ni image issue d’un examen.
function caption(g,text,x,y,size,color='#e7f6fc',align='left',maxWidth=890){
 g.textAlign=align;g.fillStyle=color;g.textBaseline='middle';g.font='bold '+size+'px Arial';g.fillText(text,x,y,maxWidth)
}
function path(g,points,width,color){
 g.lineWidth=width;g.strokeStyle=color;g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.stroke()
}
function oval(g,x,y,w,h,angle,color){
 g.beginPath();g.ellipse(x,y,w,h,angle,0,2*PI);g.fillStyle=color;g.fill()
}
function echoCurve(g,u){
 g.fillStyle='#061d31';g.fillRect(0,0,960,630);
 caption(g,'Doppler aortique',38,48,46);
 caption(g,'Schéma',927,47,32,'#89dce9','right');
 g.fillStyle='#17364a';
 for(let j=0;j<=5;j++){
   g.fillRect(91,124+j*64,832,2);caption(g,String(j),57,124+j*64,32,'#a8c8dd','center');
 }
 for(let i=0;i<17;i++)g.fillRect(91+52*i,124,1,321);
 g.fillStyle='#97bdd1';g.fillRect(89,122,836,3);
 caption(g,'m/s',862,96,24,'#c7dcf7');
 const x0=109,w=799,peak=4.4;
 const y=x=>124+64*peak*Math.pow(Math.sin(PI*x),1.71);
 const signal=[];
 for(let i=0;i<401;i++){
  const t=i/400;
  if(t>u)break;
  const x=x0+w*t,v=(t*2.351)%1,z=clamp((v-.054)/.832),h=y(z);
  signal.push([x,h]);
  g.fillStyle='#61bbd0';g.globalAlpha=.43+.19*sin(i*1.735);
  g.fillRect(x,124,2,h-124);g.globalAlpha=1;
  for(let n=0;n<6;n++){
   g.fillStyle='#c2eaff';
   g.fillRect(x,h-(h-124)*((i*3+n*53)%73)/74,1.35,2.1)
  }
 }
 if(signal.length)path(g,signal,4,'#a1ebfd');
 if(u>.694){
  const x=x0+w*1.47/2.351;
  const y=124+peak*64;
  path(g,[[x,y-6],[x,204],[x+49,156]],4,'#ffe19f');
  oval(g,x,y,10,10,0,'#ffb74c');
  caption(g,'4,4 m/s',x+61,158,51,'#ffe19f');
 }
 g.fillStyle='#14394a';g.fillRect(0,488,960,142);
 const amber='#ffdd84';
 if(u>=.9){
  caption(g,'Gradient moyen',41,527,34);caption(g,'46 mmHg',41,585,53,amber);
  caption(g,'Surface',593,527,34);caption(g,'0,74 cm²',593,585,53,amber)
 }else caption(g,'Mesure en cours',43,554,44)
}
function renalPair(g){
 g.fillStyle='#11233b';g.fillRect(0,0,960,630);
 caption(g,'Échographie',39,46,51);caption(g,'Schéma',916,46,35,'#93dae6','right');
 for(const d of [1,-1]){
   const x=d===1?238:722;
   caption(g,d===1?'Droit':'Gauche',x,122,42,'#e1f3fc','center');
   g.save();g.translate(x,331);g.scale(.615*d,.615);g.translate(-290,-341);
   kidneyOutline(g);renalCavities(g,-1.57);g.restore()
 }
 g.fillStyle='#095b65';g.fillRect(0,532,960,98);
 caption(g,'Cavités non dilatées',480,581,51,'white','center')
}
function renalImage(g,u){
 g.fillStyle='#11233b';g.fillRect(0,0,960,630);
 caption(g,'Rein droit',39,48,50);
 caption(g,'Schéma',925,48,36,'#91dbe3','right');
 kidneyOutline(g);renalCavities(g,u);
 if(u>=.42){
  path(g,[[321,326],[565,181],[597,181]],4,'#71ceea');oval(g,321,326,10,10,0,'#71ceea');
  caption(g,'Cavités',614,155,47);caption(g,'dilatées',614,208,47)
 }
 if(u>=.84){
  oval(g,505,492,17,21,-.37,'#723b29');
  path(g,[[513,491],[561,425],[597,425]],4,'#ffcd61');
  caption(g,'Calcul',614,383,51,'#ffdb85');caption(g,'confirmé',614,441,43);
  caption(g,'au scanner',614,497,41)
 }
}
function kidneyOutline(g){
 // Couronne périphérique continue autour des cavités reliées au bassinet.
 g.save();
 g.beginPath();g.moveTo(469,124);
 g.bezierCurveTo(304,-9,73,137,69,348);
 g.bezierCurveTo(62,642,379,679,452,518);
 g.bezierCurveTo(483,458,439,393,386,365);
 g.bezierCurveTo(332,316,486,299,503,210);
 g.bezierCurveTo(512,174,496,149,469,124);
 g.closePath();
 g.fillStyle='#bc594e';g.fill();g.lineWidth=11;g.strokeStyle='#e98770';g.stroke();
 g.clip();
 for(let i=0;i<9;i++){
  const a=1.27+.513*i;
  const x=313+161*cos(a),y=349+171*sin(a);
  oval(g,x,y,54,39,a,'#f3ac80')
 }
 g.restore();
}
function renalCavities(g,u){
 const lumen='#fff3c4',edge='#eeaf50';
 const branches=[[[355,329],[265,224],[293,173]],[[345,331],[232,269],[182,254]],[[334,351],[219,348],[147,351]],
   [[344,361],[253,424],[184,458]],[[361,361],[298,482],[293,527]]];
 g.lineJoin=g.lineCap='round';
 for(let pass=0;pass<2;pass++){
  const c=pass?lumen:edge;
  for(const [a,b,d] of branches){
   path(g,[a,b,d],35+14*u+(pass?0:12),c);oval(g,...d,26+7*u+(pass?0:6),24+7*u+(pass?0:6),0,c)
  }
  path(g,[[341,340],[418,338],[494,380],[501,455],[526,600]],u<0?(pass?12:19):pass?22:34,c);
  oval(g,336,342,58+27*u+(pass?0:6),71+31*u+(pass?0:6),-.141,c)
 }

}
// Écran, chariot et sonde rangée. La lecture se fait après le choix de l’examen.
function imaging({deck,deps,counter,vec,look,ink,hands}){
 const {group,cyl,pipe,box,shade,batch,ring,plane,paint}=deps;
 counter(0xb9cdd4);
 box(deck,0x95c6d3,0,2.417,-2.083,19,6,.201);
 box(deck,0xd1eaed,0,1.044,-1.959,19,2,.093);
 for(let i=-5;i<6;i++)box(deck,0xccdfe3,i*.995,1.56,-1.908,.011,4,.013);
 const base=group(deck,0,.087,.033);
 box(base,ink,0,0,0,1.583,.165,.67,.078);
 box(base,0xb7d2dc,0,.153,-.086,.561,.315,.171,.059);
 const screen=group(deck,0,.987,.017);
 box(screen,ink,0,0,0,2.043,1.389,.143,.067);
 box(screen,0x68828c,0,.007,.063,1.971,1.314,.057,.027);
 const face=paint(960,630,()=>{});
 plane(screen,face,0,.01,.095,1.883,1.235);
 const g=face.map.image.getContext('2d');
 for(let s of [-1,1]){
  const knob=group(deck,.821*s,.247,.626);
  cyl(knob,0xe0edf2,0,0,0,.088,.097);cyl(knob,ink,0,.046,0,.071,.031);
  box(knob,0x8ddcd7,0,.059,-.042,.014,.006,.047,.003)
 }
 const panel=group(deck,0,.167,.705);
 box(panel,0xa7bfca,0,0,0,1.957,.157,.821,.078);
 for(let j=0;j<3;j++)for(let i=-4;i<=4;i++){
  const color=i===3&&j===1?0x159889:i===-4&&j===0?0xffbe56:0xf4f8e9;
  box(panel,color,i*.143,.088,j*.147,.115,.049,.12,.021)
 }
 box(panel,ink,0,.088,.427,.596,.027,.039,.013);
 const probe=group(deck,1.239,.554,.277);
 probe.rotation.z=-.233;
 cyl(probe,0xf6f5f2,0,.231,0,.145,.517,.077);
 cyl(probe,0x2d8195,0,.458,0,.146,.094);
 box(probe,0xf5f2ed,0,.561,0,.377,.18,.186,.067);
 box(probe,0x377c8d,0,.639,0,.344,.068,.142,.028);
 ring(probe,0x6da9b6,0,.179,0,.176,.04).rotation.x=PI/2;
 pipe(deck,0x4c838d,[[1.239,.527,.277],[1.339,.272,.256],[1.17,.085,.579],[1.024,.083,.614],[.995,.132,.52]],.026);
 batch(deck);shade(deck,0,.008,.631,3.187,2.394,.521);
 let last='';
 return function(camera,t,data){
  if(data.role==='reins')t=3;
  const a=smooth((t-.623)/1.392);
  const u=Math.round(clamp((t-.366)/2.224)*35)/35;
  const k=data.role+u;
  if(k!==last){
   last=k;g.save();(data.role==='reins'?renalPair:data.role==='voie'?renalImage:echoCurve)(g,u);g.restore();
   delete face.map.userData.bytes;face.map.needsUpdate=true
  }
  look(camera,.097-.097*a,.707+.254*a,.296-.124*a,2.643-.921*a,3.031-.872*a,-.261+.284*a,.389-.322*a);
  const pull=1-smooth(t/.468)+smooth((t-.679)/.776);
  if(pull<.994){
   hands.right.place(panel.localToWorld(vec(.429+.785*pull,.119+.252*pull,.143+.424*pull)),
    {size:.394,grip:.019,point:1,anchor:'index',angle:.842,tilt:-.58,camera:camera.quaternion})
  }else hands.right.hide();
 }
}

function slide({deck,deps,counter,vec,look,ink,hands}){
 const {group,cyl,pipe,box,ball,shade,batch,plane,paint}=deps;
 counter(0xbfdadb);
 box(deck,0x97bfc3,0,1.377,-1.69,18,4,.09);
 for(let i=0;i<6;i++)box(deck,0xdae4dc,0,.118+i*.433,-1.616,18,.007,.014);
 const scope=group(deck,-.35,0,0);
 const alloy=0xb3cad1,white=0xf5f2e7;
 box(scope,0x546c7e,0,.089,0,.919,.17,1.127,.084);
 box(scope,white,0,.171,-.013,.893,.118,1.086,.059);
 pipe(scope,white,[[0,.211,-.33],[0,.94,-.44],[0,1.18,-.413],[0,1.349,-.163],[0,1.379,.067]],.156);
 cyl(scope,alloy,0,.311,.079,.226,.221);cyl(scope,0xc0fbf9,0,.428,.079,.189,.035);
 cyl(scope,ink,0,.519,.097,.123,.123);
 box(scope,ink,0,.623,.059,1.092,.106,.723,.049);
 box(scope,0xbbe8de,0,.683,.064,.369,.022,.298,.009);
 cyl(scope,0xaecbd1,0,1.362,.045,.244,.243);
 cyl(scope,ink,0,1.185,.045,.212,.12);
 const eyes=group(scope,0,1.464,.038);
 eyes.rotation.x=.737;
 for(let s of [-1,1]){
  const tube=group(eyes,.125*s,0,0);
  tube.rotation.z=-s*.136;
  cyl(tube,white,0,.102,0,.1,.264);cyl(tube,ink,0,.343,0,.078,.251);
  cyl(tube,0x283740,0,.453,0,.102,.069);cyl(tube,0x88dde4,0,.493,0,.053,.014);
  cyl(scope,ink,s*.267,.396,-.314,.111,.135).rotation.z=PI/2;
  cyl(scope,alloy,s*.342,.396,-.314,.062,.047).rotation.z=PI/2
 }
 for(let j of [-1,0,1]){
  const obj=group(scope,.084*j,1.154,.071-.037*Math.abs(j));obj.rotation.z=.536*j;
  cyl(obj,alloy,0,-.116,0,.088,.248,.067);
  cyl(obj,j===0?0x2a88b7:0xd9a858,0,-.193,0,.077,.037);
  cyl(obj,ink,0,-.284,0,.057,.086)
 }
 const sample=group(scope,0,.719,.068);
 box(sample,0xaee2e2,0,0,0,.748,.023,.276,.009);
 box(sample,white,.264,.017,0,.179,.01,.242);
 box(sample,0x69c7d4,-.052,.017,0,.233,.011,.233);
 ball(sample,0xe3bd79,-.052,.031,0,.091,.012,.077);
 for(let i=0;i<4;i++)box(sample,ink,.224+i*.021,.024,0,.008,.003,.121);
 batch(sample);batch(scope,sample);
 const reader=group(deck,.977,1.078,-.396);
 reader.rotation.y=-.171;
 box(reader,ink,0,0,0,1.376,1.311,.123,.057);
 const film=paint(740,700,()=>{});
 plane(reader,film,0,0,.065,1.294,1.224);
 cyl(reader,0x768ca7,0,-.821,0,.128,.455);
 box(reader,alloy,0,-1.015,0,1.072,.106,.689,.048);
 batch(reader);
 shade(deck,-.364,.002,0,1.682,1.744,.57);shade(deck,.995,.002,-.312,1.661,1.165,.51);
 const g=film.map.image.getContext('2d');
 function show(u){
  g.fillStyle='#061d31';g.fillRect(0,0,740,700);
  caption(g,'Liquide articulaire',34,55,49);
  caption(g,'Schéma',705,55,32,'#87d9d3','right');
  g.save();
  g.beginPath();g.arc(367,354,235,0,PI*2);g.clip();
  const color=g.createRadialGradient(368,354,0,368,354,273);
  color.addColorStop(0,'#386181');color.addColorStop(1,'#0e1b30');g.fillStyle=color;g.fillRect(0,0,740,700);
  if(u>0){
   g.globalAlpha=smooth(u/.43);
   g.translate(169*(1-u),0);
   for(let i=0;i<15;i++){
    const a=PI*.377*i+u*.104,x=364+191*cos(a)*sin(i*.513),y=371+194*sin(a);
    oval(g,x,y,32,31,a,'#537591');
    for(let j=0;j<3;j++)oval(g,x+14*cos(j*2.15+i),y+12*sin(j*2.15+i),11,9,a+j*.25,'#36516f')
   }
   for(let [x,y,a,l] of [[292,219,-.841,52],[455,409,.627,74],[311,384,.504,31],[481,248,1.145,48],[293,503,-.724,53],[363,315,-.492,66]]){
    g.save();g.translate(x,y);g.rotate(a);
    g.strokeStyle=a>0?'#99ece9':'#ffe582';g.lineWidth=7;
    g.beginPath();g.moveTo(-l/2,4);g.lineTo(l/2,-5);g.stroke();g.restore()
   }
  }
  g.restore();
  if(u>=.9)caption(g,'Cristaux présents',369,638,48,'#ffe8a6','center');
  else caption(g,'Lecture de la lame',369,638,44,'#edfaff','center');
  delete film.map.userData.bytes;film.map.needsUpdate=true
 }
 let last=-1;
 return function(camera,t){
  const u=smooth((t-.184)/.982);
  const a=smooth((t-1.189)/1.192);
  const k=Math.round(smooth((t-1.119)/1.304)*24);
  if(k!==last){last=k;show(k/24)}
  sample.position.x=.853-.802*u;
  const clear=smooth((t-.965)/.514);
  look(camera,-.105+1.079*a,.913+.142*a,.057-.389*a,2.733-1.16*a,2.673-1.138*a,.164-.32*a,.381-.365*a);
  if(clear>=.989)hands.pointer.hide();
  else hands.pointer.place(sample.localToWorld(vec(.321+.706*clear,.043+.016*clear,.096+.302*clear)),
   {angle:1.074,size:.33,tilt:-.468,grip:.96-.498*clear,point:.335,roll:.641,camera:camera.quaternion})
 }
}
