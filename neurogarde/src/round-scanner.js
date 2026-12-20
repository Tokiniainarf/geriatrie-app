import {brainMonitor} from './round-brain.js';
import {smooth} from './round-worktop.js';
const {sin,cos,PI}=Math;
// Acquisition illustrée. Le scanner ne rend aucun examen médical réel.
// L’anneau est fixe. La table et la personne parcourent le même rail.
export function scanRoom({deck,deps,ink,look,vec}){
 const {T,box,pipe,group,ball,shade,batch}=deps;
 const white=0xf5fbfe,pearl=0xd4e3e7,aqua=0x2d99a1,blue=0x35608e;
 const report=brainMonitor({deck,deps});
 const center=1.942;
 const a=group(deck,0,center,0);
 const hospital=group(deck);
 box(hospital,0xd3e3e5,0,-.061,0,27,.119,23);
 box(hospital,0xace0de,0,2.61,-2.16,28,5.22,.164);
 box(hospital,0xe8f5f5,0,3.966,-2.093,28,4.039,.078);
 box(hospital,white,0,.129,-2.046,28,.241,.052);
 for(let i=-5;i<6;i++){
  box(hospital,0xb3cad4,i*1.651,0,1.034,.012,.003,8);
  box(hospital,0xb3cad4,0,0,i*1.651,26,.003,.012);
  box(hospital,0xd5e6e9,i*1.96,3.93,-2.049,.011,4.042,.009)
 }
 for(let s of [-1,1]){
  const panel=group(hospital,3.07*s,2.61,-1.958);
  box(panel,0x3f6478,0,0,0,1.914,1.825,.077,.034);
  box(panel,0x638d9a,0,0,.042,1.789,1.677,.026);
  for(let i=0;i<4;i++)box(panel,0x709aa3,-.742+.359*i,.035,.063,.133,1.4,.008).rotation.z=-.194;
  box(panel,white,0,-.936,.057,2.014,.092,.294,.037);
  box(panel,white,0,1.315,.023,1.347,.063,.05,.024);
  box(hospital,0xacc6cf,s*1.407,.182,0,.761,.371,1.734,.139);
  box(hospital,white,s*1.385,1.097,0,.594,1.875,1.367,.179);
  box(hospital,0x7197a0,s*1.387,.454,.696,.396,.205,.029,.012);
  for(let i=0;i<6;i++)box(hospital,0x416578,s*1.387,.376+i*.031,.716,.295,.009,.012)
 }
 batch(hospital);
 for(let s of [-1,1])shade(deck,s*1.314,.01,0,1.755,2.893,.477);
 function ringBody(color,outline){
  const g=new T.LatheGeometry(outline.map(p=>new T.Vector2(...p)),64);
  const m=new T.Mesh(g,new T.MeshLambertMaterial({color,side:T.DoubleSide}));
  m.rotation.x=PI/2;m.castShadow=m.receiveShadow=true;a.add(m);return m
 }
 ringBody(white,[[1.026,-.695],[1.488,-.695],[1.648,-.579],[1.709,-.435],[1.709,.41],[1.659,.559],[1.559,.67],[1.382,.71],[1.082,.711],[1.019,.661]]);
 ringBody(0xaccbd4,[[1.058,-.696],[1.001,-.644],[.983,-.564],[.983,.556],[1.004,.643],[1.054,.705]]);
 ringBody(0x367787,[[1.034,.673],[1.088,.734],[1.18,.74],[1.217,.717],[1.23,.705]]);
 ringBody(0x7ad4d3,[[1.045,.697],[1.071,.74],[1.091,.741],[1.102,.736]]);
 ringBody(0xbde5e7,[[.982,-.18],[.978,-.114],[.978,.114],[.982,.181]]);
 box(a,ink,0,1.428,.714,.578,.244,.056,.028);
 const led=box(a,0x8be4c6,0,1.472,.745,.297,.049,.015,.007);
 for(let i=0;i<6;i++)box(a,[white,white,aqua,white,white,aqua][i],-.174+.069*i,1.368,.749,.041,.016,.009);
 for(let s of [-1,1]){
  const p=group(a,s*1.416,.052,.701);
  box(p,0x315e6c,0,0,0,.318,.505,.074,.037);
  box(p,0x6bb2b4,0,.093,.048,.224,.128,.029,.013);
  for(let i=0;i<4;i++)ball(p,i===0?0xf9bd62:white,i%2?.062:-.062,-.037-.098*(i>1),.061,.031,.031,.013);
  box(a,aqua,s*1.368,-.561,.667,.227,.023,.05,.011)
 }
 const fixed=group(deck,0,0,2.853);
 box(fixed,0x7793a9,0,.146,0,1.446,.266,2.682,.118);
 box(fixed,pearl,0,.441,0,1.279,.565,2.551,.145);
 box(fixed,0x6494a0,0,.843,0,.976,.543,2.384,.08);
 box(fixed,white,0,1.061,0,1.282,.218,3.418,.102);
 for(let s of [-1,1])box(fixed,blue,.531*s,1.18,.011,.078,.073,3.458,.032);
 shade(deck,0,.009,2.922,2.821,5.091,.514);
 batch(fixed);
 const board=group(deck,0,1.278,0);
 box(board,0xf6f8f6,0,-.014,.01,1.306,.152,3.995,.073);
 box(board,0x48677f,0,.065,-.142,1.191,.062,3.506,.029);
 box(board,0x9cdbdf,0,.121,-.158,1.192,.093,3.47,.046);
 box(board,white,0,.19,-1.235,.798,.054,.772,.026);
 for(let s of [-1,1]){
  box(board,pearl,s*.392,.315,-1.293,.134,.324,.578,.062);
  box(board,0xaec3ce,s*.62,.004,.52,.064,.082,1.678,.03);
  pipe(board,0x889aad,[[s*.589,.08,.71],[s*.612,.17,.821],[s*.611,.172,1.318],[s*.565,.08,1.38]],.021)
 }
 box(board,blue,0,.019,2.012,.761,.059,.022,.012);
 batch(board);
 // Le coussin postérieur soutient les cuisses, les jambes et les talons.
 const padding=group(board);
 box(padding,0xace2e2,0,.197,.025,1.127,.106,1.741,.047);
 box(padding,0xbbe8e8,0,.245,.901,.91,.142,.835,.068);
 batch(padding);
 shade(board,0,.251,-.181,1.417,1.611,.59);shade(board,0,.319,.926,1.294,1.324,.597);
 // La sangle épouse les cuisses au-dessus des genoux et rejoint ses
 // attaches latérales sans passer à travers les vêtements.
 const band=group(board);
 const path=new T.CatmullRomCurve3([
   [-.52,.224],[-.447,.421],[-.364,.566],[-.281,.616],[-.168,.632],
   [0,.634],[.168,.632],[.281,.616],[.364,.566],[.447,.421],[.52,.224]
 ].map(([x,y])=>new T.Vector3(x,y,.397)));
 const points=path.getPoints(35),vertices=[],indices=[];
 for(const [j,p] of points.entries()){
   for(const z of [-.082,.082])vertices.push(p.x,p.y,p.z+z);
   if(j===0)continue;
   const i=j*2;indices.push(i-2,i-1,i+1,i-2,i+1,i)
 }
 const sheet=new T.BufferGeometry();
 sheet.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 sheet.setIndex(indices);sheet.computeVertexNormals();
 const fastened=deps.mesh(band,sheet,new T.MeshLambertMaterial({color:0x65b0b6,side:T.DoubleSide}),0,0,0);
 fastened.castShadow=false;
 for(const s of [-1,1]){
  pipe(band,0x4e8c99,points.map(p=>[p.x,p.y,p.z+s*.077]),.007);
  box(band,0x2f8095,s*.521,.23,.397,.105,.043,.198,.013)
 }
 batch(band,fastened);
 return function(camera,t,data,pt){
  const move=smooth((t-.531)/2.295),intro=smooth(t/1.704),end=smooth((t-1.841)/1.226);
  const z=2.897-1.643*move;
  board.position.z=z;
  led.scale.x=1+.419*move;
  const {root,head,body,shoulders,arms,legs,glasses}=pt;
  root.position.copy(board.localToWorld(vec(0,.439,0)));
  root.rotation.set(-PI/2,0,0);
  if(glasses)glasses.visible=false;
  head.rotation.set(.048,0,0);body.rotation.set(-.018,0,0);
  body.scale.z=1+.014*sin(t*1.583);
  for(let j=0;j<2;j++){
   const {thigh,knee,side,shoe}=legs[j];
   thigh.visible=true;thigh.rotation.set(-.027,0,side*.039);
   knee.rotation.set(.058,0,0);shoe.rotation.x=-.028;
   shoulders[j].rotation.set(-.045,-side*.024,side*.085);
   arms[j].rotation.set(1.547,side*.078,-side*.081)
  }
  const q=report(t,data.reading),height=3.585-.871*intro-.601*end;
  look(camera,3.713*q,1.84+.134*move+.197*q,1.914-.814*move-.983*end+1.302*q,
    height+.071*q,4.036-1.054*intro-.756*end+.168*q,1.036-.628*intro+.061*end-.506*q,.364+.119*intro-.102*end-.355*q)
 }
}
