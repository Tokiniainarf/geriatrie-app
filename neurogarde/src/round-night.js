import {smooth} from './round-worktop.js';
const {sin,cos,PI}=Math;
// Trajet du pied du lit jusqu’au seuil. Les coordonnées restent fixes
// entre l’observation des obstacles et l’aménagement réellement choisi.
export function nightPath({deck,deps,hands,look,vec}){
 const {group,cyl,pipe,box,ball,batch,ring,plane,paint,shade,rod}=deps;
 const room=group(deck),light=group(deck);
 const wood=0x80594e,oak=0xb98362,shadow=0x1d344c,blue=0x375979;
 const wall=0x4a6179,pale=0x9caec0;
 box(room,0x513f48,0,-.054,0,20,.103,24);
 for(let i=-5;i<13;i++){
  box(room,[0x78615d,0x6a565a,0x705a55][(i+6)%3],0,-.016,i*.514,14,.034,.51);
  box(room,0x594946,(i%3)*1.383-1.071,.002,i*.514,.009,.002,.495)
 }
 box(room,wall,2.351,2.15,.42,.134,4.33,9.79);
 box(room,wall,-2.899,2.15,.42,.136,4.33,9.79);
 for(const d of [-1,1]){
  const x=.067+d*2.176;
  box(room,wall,x,2.151,-2.485,2.86,4.317,.147);
  box(room,pale,x,.095,-2.383,2.862,.188,.064);
  box(room,blue,x,2.15,-2.407,2.862,.016,.018);
  box(room,pale,.067+d*.734,1.405,-2.403,.077,2.822,.151,.023)
 }
 box(room,wall,.067,3.588,-2.485,1.59,1.622,.147);
 box(room,pale,.067,2.807,-2.392,1.572,.099,.156,.016);
 box(room,pale,2.253,.104,.495,.061,.2,9.56);
 // Porte ouverte sur un second espace. Pas de marche sur le trajet.
 box(room,0x1e344e,0,2.026,-4.273,6,4.345,.24);
 box(room,0x2a4662,.804,1.634,-3.381,.099,3.479,1.8);
 box(room,0x2d4d69,-.671,1.634,-3.381,.099,3.479,1.8);
 const window=group(room,-1.67,1.812,-2.384);
 box(window,0xb4c9d1,0,0,0,1.435,1.386,.052);
 box(window,0x173452,0,0,.035,1.318,1.26,.04);
 ball(window,0xffdb8a,.239,.278,.061,.151,.151,.018);
 ball(window,0x173452,.181,.319,.082,.135,.135,.017);
 for(let i=0;i<17;i++)ball(window,0xb6d6ef,.598*cos(i*3.939),.535*sin(i*.671),.063,.01);
 for(let i=0;i<10;i++){
  const h=.163+.13*sin(i*2.67)+.144;
  box(window,0x29496a,-.547+i*.122,-.624+h*.5,.087,.114,h,.016);
  if(i%3)box(window,0xfed48a,-.559+i*.122,-.659+h,.097,.03,.044,.008)
 }
 box(window,pale,0,0,.112,.049,1.35,.034);
 box(window,pale,0,-.135,.112,1.345,.037,.034);
 for(let s of [-1,1])for(let i=0;i<3;i++)cyl(window,0x27747d,s*(.659+i*.109),-.229,.111+i%2*.049,.084,2.195,.101);
 const bed=group(room,-1.59,0,-.073);
 for(let s of [-1,1])for(let k of [-1,1])box(bed,wood,s*.687,.234,1.342*k,.114,.464,.122,.027);
 box(bed,wood,0,.393,0,1.71,.31,3.102,.088);
 box(bed,0xbc9981,0,.511,-1.581,1.747,1.01,.115,.066);
 box(bed,0x9eb7c9,0,.613,0,1.631,.315,3.034,.112);
 box(bed,0xbdbfce,0,.846,-1.12,1.343,.256,.564,.113).rotation.x=.089;
 box(bed,0x326e86,0,.777,.414,1.699,.174,2.287,.081);
 box(bed,0x5da2ab,0,.868,-.543,1.706,.065,.431,.031);
 for(let i=0;i<3;i++)box(bed,0x81babe,0,.865,1.1+i*.074,1.662,.017,.024);
 const night=group(room,-1.123,0,-2.021);
 box(night,wood,0,.368,0,.728,.729,.582,.046);
 box(night,oak,0,.731,0,.755,.073,.624,.029);
 cyl(night,0xb58549,.083,.792,.016,.169,.049);
 cyl(night,0xbd9861,.083,1.016,.016,.037,.457);
 cyl(night,0xc0ad95,.083,1.295,.016,.142,.31,.248);
 cyl(light,0xffdc87,-1.04,1.298,-2.005,.148,.314,.255);
 ball(light,0xffecb1,-1.04,1.137,-2.005,.134,.038,.134);
 box(night,0x253550,-.154,.867,.126,.315,.199,.073,.021);
 const timer=paint(210,119,(g,w,h)=>{
  g.fillStyle='#192e44';g.fillRect(0,0,w,h);g.fillStyle='#a1ebe2';g.font='bold 68px Arial';g.fillText('02:15',19,83)
 });
 plane(night,timer,-.154,.867,.166,.291,.158);
 const pic=group(room,1.506,1.863,-2.384);
 box(pic,oak,0,0,0,.997,1.138,.061,.015);
 box(pic,0xc0c6c1,0,0,.034,.936,1.051,.023);
 box(pic,0x689fa8,0,0,.05,.815,.929,.012);
 ball(pic,0xf2bc73,.128,.187,.062,.157,.157,.021);
 ball(pic,0x267481,.035,-.215,.06,.36,.175,.038).rotation.z=.15;
 ball(pic,0x296776,-.074,-.298,.091,.276,.145,.041);
 batch(room);batch(light);
 shade(deck,-1.61,.011,0,3.386,5.044,.57);
 const glow=paint(100,100,g=>{
  const r=g.createRadialGradient(50,50,0,50,50,50);
  r.addColorStop(0,'rgba(255,221,137,.85)');r.addColorStop(.59,'rgba(255,211,113,.39)');r.addColorStop(1,'rgba(255,216,119,0)');
  g.fillStyle=r;g.fillRect(0,0,100,100)
 });
 glow.transparent=true;glow.depthWrite=false;
 const blocks=[];
 for(let i=0;i<5;i++){
  const holder=group(deck,0,0,1.227-.805*i);
  const x=i===4?-.5:-.656;
  box(holder,0xffe6a3,x,.03,0,.092,.043,.38,.018);
  plane(holder,glow,x+.216,.031,.004,1.63,1.62).rotation.x=-PI/2;
  blocks.push(holder)
 }
 for(let x of [-.512,.653]){
  box(light,0xfce6b6,x,1.123,-2.563,.036,2.241,.059,.012)
 }
 plane(light,glow,.062,.014,-2.915,2.55,3.451).rotation.x=-PI/2;
 plane(light,glow,.017,.653,-3.996,2.166,2.101);
 plane(light,glow,-1.033,1.368,-2.383,2.614,2.613);
 const chair=group(deck);
 for(let s of [-1,1])for(let k of [-1,1]){
  rod(chair,oak,[.406*s,0,.331*k],[.322*s,.657,.29*k],.048)
 }
 for(let s of [-1,1])rod(chair,oak,[.335*s,.571,-.272],[.335*s,1.45,-.344],.048);
 box(chair,wood,0,.629,0,.826,.091,.751,.045);
 box(chair,0xcd6a51,0,.724,0,.834,.135,.773,.065);
 box(chair,0xc35e44,0,1.213,-.327,.721,.328,.087,.049).rotation.x=-.088;
 box(chair,oak,0,1.462,-.347,.848,.104,.107,.041);
 batch(chair);
 const shadowChair=shade(deck,0,.014,0,1.793,1.348,.54);
 const carpet=group(deck,-.022,.028,.739),area=group(carpet,.66,0,0),design=[];
 const motif=(color,x,z,w,d)=>{const a=box(carpet,color,x,.028,z,w,.009,d);design.push(a);return a};
 box(area,0xfb915a,-.66,0,0,1.324,.032,1.003,.014);
 box(area,0x984344,-.66,.018,0,1.245,.011,.926);
 for(let d of [-1,1]){
  box(area,0xd18c66,-.66,.026,d*.379,1.231,.007,.034);
  for(let i=-4;i<=4;i++)motif(0xecceb0,.113*i,d*.468,.047,.083)
 }
 for(let i=-2;i<3;i++)motif(0xf3b27e,i*.231,0,.149,.149).rotation.y=.785;
 const roll=group(carpet);
 const spool=cyl(roll,0x913941,0,0,0,.148,1.025);spool.rotation.x=PI/2;
 for(let d of [-1,1]){
  ring(roll,0xffba70,0,0,d*.511,.119,.021);
  ring(roll,0xd66e54,0,0,d*.511,.061,.018)
 }
 box(roll,0xe79e62,0,.142,0,.042,.016,.993);
 batch(area);batch(roll);
 return function(camera,t,data){
  if(!data.answered)t=0;
  const reach=1-smooth(t/.424),slide=smooth((t-.411)/.792),letGo=smooth((t-1.115)/.302);
  const pan=smooth((t-.913)/.731),returning=smooth((t-2.352)/.881);
  const grab=1-smooth((t-1.347)/.435),wind=smooth((t-1.741)/.874),remove=smooth((t-2.482)/.556);
  const mark=smooth((t-2.42)/.76);
  const wide=1-pan+returning;
  const x=.071+.168*slide-.173*pan-.054*returning;
  look(camera,x,.113+.587*wide,.763-1.238*wide-.249*returning,
   2.105+1.836*wide,2.497+1.729*wide,-.128*(1-pan)+.056*returning,.584+.557*(1-wide)-.103*returning);
  chair.position.set(.352+1.256*slide,.031*sin(PI*slide),-.484-.553*slide);
  chair.rotation.y=-.217-.674*slide;
  shadowChair.position.x=chair.position.x;shadowChair.position.z=chair.position.z;
  roll.position.set(-.66+1.32*wind,.037+.128*wind,0);
  roll.rotation.z=-wind*PI*3.81;
  roll.visible=wind>.001;roll.scale.set(.292+.708*wind,.292+.708*wind,1);
  area.scale.x=1-wind;area.visible=wind<.998;
  for(const patch of design)patch.visible=patch.position.x>=roll.position.x-.01;
  carpet.position.set(-.022+1.753*remove,.028+remove*.611,.739+remove*1.277);
  carpet.visible=remove<.996;
  light.visible=mark>.13;
  blocks.forEach((v,j)=>v.visible=mark>(j+.43)/5);
  if(t<1.354&&reach+letGo<.99){
   hands.right.place(chair.localToWorld(vec(.128+.806*reach+.71*letGo,1.456+.203*(reach+letGo),.113+.955*(reach+letGo)-.369)),
    {angle:1.021,tilt:-.497,grip:.829-.676*reach-.56*letGo,roll:.622,size:.284,camera:camera.quaternion})
  }else if(t>1.349&&grab+remove<.992){
   hands.right.place(carpet.localToWorld(vec(-.66+1.32*wind+.681*grab,.042+.253*wind+.016*sin(PI*wind)+.552*grab,.116+.488*grab)),
    {angle:.972-.332*wind,tilt:-.498,grip:.71-.335*wind+.423*remove,roll:.31,size:.358,camera:camera.quaternion})
  }else hands.right.hide()
 }
}
