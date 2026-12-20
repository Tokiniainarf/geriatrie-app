// Orthèse de marche illustrée en consultation. Le repère, les dimensions
// du pied droit et les orteils sont ceux de l’examen au monofilament.
import {anatomicalFoot} from './foot-model.js';
import {smooth} from './round-worktop.js';
const {sin,cos,abs,PI}=Math;
const dark=0x203a52,rubber=0x30475d,webbing=0x284965,teal=0x1e908e,aqua=0x8cdfcf;
const chalk=0xeaf0ed,foam=0xd2deda,liner=0x4b6579,leather=0x537a85;
const curve=x=>Math.sign(x)*abs(x)**.51;
const sole=-1.108,shoe=-.866,step=shoe-sole;
const width=[[-.675,.055,.094],[-.624,.353,.068],[-.506,.463,.041],[-.17,.567,.005],[.289,.572,0],[.644,.596,0],[1.108,.677,0],[1.51,.654,.012],[1.775,.591,.049],[1.949,.466,.103],[2.033,.257,.16],[2.067,.051,.172]];
function profiles(set){
 const {T,mesh}=set.deps;
 // Sections de l'arrière vers la pointe, ou de la cheville vers le genou.
 function shape(base,color,sections,vertical=false,power=curve){
  const n=28,pts=[],tris=[];
  sections.forEach(([z,r,y0,y1,shift=0],j)=>{
   for(let i=0;i<n;i++){
    const a=2*PI*i/n,x=power(cos(a))*r+shift;
    const y=y0+(y1-y0)*(.5+.5*power(sin(a)));
    if(vertical)pts.push(x,z,-y);
    else pts.push(x,y,z);
    if(j){
     const u=(j-1)*n+i,v=(j-1)*n+(i+1)%n;
     tris.push(u,v,v+n,u,v+n,u+n)
    }
   }
  });
  const last=n*(sections.length-1);
  for(let i=2;i<n;i++)tris.push(0,i,i-1,last,last+i-1,last+i);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  g.setIndex(tris);g.computeVertexNormals();
  return mesh(base,g,color,0,0,0)
 }
 function slab(p,color,bottom,thickness,scale=1,raise=1){
  return shape(p,color,width.map(([z,r,h])=>[z,r*scale,bottom+h*raise,bottom+thickness+h*raise]))
 }
 return {shape,slab}
}
function furniture({deps,deck}){
 const {group,cyl,box,batch,shade}=deps;
 const base=group(deck);
 box(base,0xeed4b0,0,-.08,0,35,.157,29);
 box(base,0xb5dcdf,0,5,-6.32,31,14,.125);
 box(base,0xf5f6e8,0,.243,-6.12,31,.484,.086);
 for(let i=-6;i<6;i++)box(base,0xd7b994,0,.001,i*1.54,33,.003,.012);
 for(let i of [-1,1]){
  cyl(base,0x93abb8,i*2.087,2.095,-.852,.103,4.2);
  cyl(base,0x395878,i*2.087,.125,-.852,.128,.249);
  cyl(base,0xaec3c7,i*2.087,2.095,-4.589,.103,4.2)
 }
 box(base,0x2a8589,0,4.114,-2.62,4.708,.63,4.027,.29);
 box(base,0x275873,0,3.719,-2.65,4.47,.202,3.752,.068);
 batch(base);
 shade(deck,0,.006,-2.62,7.211,5.917,.337);
 shade(deck,-.975,.01,.675,2.69,4.461,.588);
 shade(deck,.979,.01,.674,2.534,4.071,.568)
}
function trousers(set,p,profile){
 const {box,group,pipe,batch}=set.deps;
 const fabric=group(p);
 const dark=0x334d68,fold=0x456783;
 profile.shape(fabric,dark,[
   [2.67,.708,-.913,.596,-.074],[2.824,.737,-.948,.589,-.075],
   [3.042,.668,-.934,.577,-.061],[3.3,.677,-.851,.565,-.021],
   [3.66,.645,-.849,.574],[3.92,.723,-.831,.639],[4.09,.685,-.719,.63],[4.255,.543,-.489,.48],[4.33,.293,-.171,.285]
 ],true,x=>x);
 profile.shape(fabric,fold,[[2.645,.747,-.963,.616,-.074],[2.739,.762,-.99,.64,-.074],[2.843,.754,-.978,.613,-.074]],true,x=>x);
 box(fabric,dark,0,3.738,-1.836,1.435,1.277,3.779,.563);
 pipe(fabric,fold,[[-.651,2.764,.575],[-.549,3.266,.453],[-.552,3.82,.448],[-.623,4.142,-.381]],.018);
 batch(fabric)
}
function sneaker(set,p,{shape,slab}){
 const {group,box,pipe,batch}=set.deps;
 const upper=group(p);
 // Pied gauche chaussé. Son plan d'appui est plus bas que dans la botte.
 slab(upper,dark,shoe,.077,.868,.58);
 slab(upper,0xfcf3d9,shoe+.066,.136,.89,.655);
 shape(upper,leather,[
  [-.606,.099,-.616,.128],[-.529,.317,-.666,.237],[-.324,.447,-.729,.278],
  [.028,.481,-.746,.251],[.235,.476,-.742,.258],[.483,.49,-.725,.203],
  [.742,.5,-.724,.103],[1,.57,-.72,.002],[1.287,.59,-.709,-.106],
  [1.525,.566,-.677,-.175],[1.752,.486,-.642,-.23],[1.945,.332,-.611,-.319],[2,.078,-.54,-.414]
 ]);
 shape(upper,0xabc4cd,[[.061,.406,-.442,.424],[.361,.359,-.403,.401],[.891,.331,-.405,.398],[1.337,.373,-.437,.402],[2.068,.502,-.55,.485],[2.832,.578,-.689,.547]],true,x=>x);
 shape(upper,0x82a8b8,[[1.92,.516,-.578,.497],[2.041,.537,-.606,.504],[2.218,.547,-.626,.514]],true,x=>x);
 for(let k=0;k<2;k++)shape(upper,0xeff4e9,[[1.976+.108*k,.544,-.613,.523],[2.005+.108*k,.547,-.619,.527]],true,x=>x);
 pipe(upper,0x446574,[[-.408,.174,.349],[-.03,.282,.346],[.413,.182,.352]],.034);
 for(let i of [0,1]){
  const strap=group(upper,0,.147-.173*i,.63+.435*i);
  strap.rotation.x=.409;
  box(strap,dark,0,0,0,1.009,.111,.254,.067);
  box(strap,0x839fa1,.045,.054,0,.887,.031,.206,.014);
  box(strap,0xdee8e7,.338,.075,0,.117,.013,.207,.007)
 }
 pipe(upper,0xb0cbcd,[[-.543,-.392,1.34],[-.388,-.216,1.566],[0,-.182,1.61],[.395,-.21,1.563],[.551,-.402,1.339]],.012);
 batch(upper)
}
function padding(set,p,profile,skin){
 const {group,box,cyl,batch}=set.deps;
 // Aucun soin de plaie n'est simulé dans la botte. Les tissus sous le
 // capitonnage et le pansement sont déjà contrôlés par l'équipe spécialisée.
 anatomicalFoot(p,skin,true,true);
 const shell=group(p);
 profile.slab(shell,dark,sole,.087,1,.913);
 profile.slab(shell,0x779497,sole+.072,.133,1,1);
 profile.slab(shell,0x25445d,sole+.192,.086,1.018,.805);
 profile.slab(shell,0xc0e6dd,sole+.272,.124,.976,.55);
 profile.shape(shell,liner,[
  [-.597,.142,-.684,.074],[-.529,.397,-.722,.186],[-.206,.476,-.753,.271],
  [.271,.479,-.766,.393],[.564,.461,-.767,.232],[.866,.553,-.76,.062],
  [1.184,.607,-.761,-.115],[1.349,.586,-.753,-.202]
 ]);
 profile.shape(shell,0x709199,[
  [-.2,.475,-.692,.47,-.034],[.31,.482,-.571,.452,-.044],[1.06,.448,-.554,.442,-.047],
  [1.632,.513,-.578,.491,-.057],[2.11,.61,-.665,.579,-.063],[2.501,.664,-.786,.613,-.083],[2.597,.665,-.822,.604,-.088]
 ],true,x=>x);
 for(const side of [-1,1]){
   const stand=group(shell,side*.569-.071,.94,.037);
   stand.rotation.z=-side*.072;
   box(stand,chalk,0,0,0,.119,3.144,.457,.053);
   box(stand,0x97b7be,side*.059,-.186,0,.025,2.411,.228,.011);
   for(let n=0;n<3;n++)box(stand,liner,side*.078,.136+n*.254,0,.016,.143,.097,.012);
   for(const h of [-.983,-.752,1.019]){
    const rivet=cyl(stand,0x628784,side*.053,h,0,.084,.085);
    rivet.rotation.z=PI/2
   }
   const back=box(shell,chalk,.502*side-.05,-.444,.249,.149,.691,1.677,.063);
   back.rotation.x=.294;
   box(shell,teal,.558*side-.048,-.428,.443,.026,.186,1.107,.018).rotation.x=.294;
   const cuff=box(shell,liner,-.07+side*.626,2.316,.012,.22,.511,.837,.109);
   cuff.rotation.x=-.089
 }
 const toe=box(shell,webbing,-.016,-.161,1.075,1.206,.241,.287,.089);
 toe.rotation.x=.506;
 box(shell,aqua,-.129,-.062,1.075,.416,.079,.176,.04).rotation.x=.519;
 batch(shell)
}
// Une patte suit l'arc du plastron, puis la main la presse sur sa fixation.
// Le point de contact et l'embout sont pilotés par la même transformation.
function fastener(set,p,y,z,r,dy){
 const {deps}=set,{group,box,batch}=deps;
 const base=group(p,-.062,y,z);
 const parts=[];
 for(let i=0;i<19;i++){
   const loop=group(base);
   box(loop,webbing,0,0,0,.15,.296,.071,.011);
   box(loop,0x59748b,0,.102,.037,.144,.01,.007);
   box(loop,0x59748b,0,-.102,.037,.144,.01,.007);
   batch(loop);parts.push(loop)
 }
 const tag=group(base);
 box(tag,teal,0,0,0,.28,.287,.112,.049);
 box(tag,aqua,.051,0,.058,.081,.211,.024,.013);
 batch(tag);
 function move(group,t,f){
   const a=-1.227+2.44*t;
   const lift=(1-f)*t*t;
   group.position.set(sin(a)*r-.745*lift,-dy*(1-t*t)-.469*lift,cos(a)*r+.832*lift);
   group.rotation.y=a-1.947*lift;
   group.rotation.z=-.307*lift
 }
 return {tag,frame(f){
  for(const [j,g] of parts.entries())move(g,j/19,f);
  move(tag,1,f)
 }}
}
function fit(set,p,profile){
 const {deps}=set,{group,box,batch}=deps;
 const plate=group(p);
 profile.shape(plate,chalk,[
 [-.198,.455,-.942,-.584,-.012],[.147,.517,-.84,-.191,-.033],
 [.478,.461,-.665,-.106,-.044],[1.252,.452,-.616,-.138,-.047],
 [1.894,.504,-.708,-.107,-.059],[2.358,.574,-.817,-.168,-.067]
 ],true,x=>x);
 box(plate,foam,-.047,1.304,.589,.43,.715,.036,.018);
 for(let i of [-1,0,1])box(plate,0x5b8588,i*.125-.046,1.267,.618,.052,.311,.043,.024);
 batch(plate);
 const lower=fastener(set,p,.674,.055,.656,.077);
 const upper=fastener(set,p,2.079,.115,.748,.073);
 // La version fixée reçoit une fermeture professionnelle. La seconde
 // conserve ses attaches accessibles pour le retrait selon le plan de soins.
 const seal=group(p,-.062,1.346,.786);
 box(seal,0xd99038,0,0,0,.109,1.561,.077,.029).rotation.x=.099;
 for(const i of [-1,1]){
  box(seal,0xf5bd6d,0,.713*i,.085*i,.372,.172,.143,.047);
  box(seal,0xfffcdd,0,.716*i,.079*i+.074,.107,.079,.023,.012)
 }
 batch(seal);
 return {lower,upper,plate,seal}
}
function assembly(set,skin){
 const {deps,deck}=set,{group,batch,box}=deps;
 const profile=profiles(set);
 furniture(set);
 const patient=group(deck),right=group(patient,-.961,-sole,0),left=group(patient,.961,-shoe,-.014);
 right.rotation.y=-.078;left.rotation.y=.076;
 for(let leg of [right,left])trousers(set,leg,profile);
 sneaker(set,left,profile);
 const spacer=group(left);
 profile.slab(spacer,0x168783,sole,step*.82,.887,.19);
 profile.slab(spacer,0x52c0ad,sole+step*.784,step*.25,.887,.54);
 // L'exemple représente la compensation extérieure ajustée par le professionnel.
 for(let i=0;i<4;i++)box(spacer,0xa4eee0,.549,sole+.115,.827+i*.146,.053,.138,.047,.012);
 batch(spacer);
 padding(set,right,profile,skin);
 const pieces=fit(set,right,profile);
 return {left,spacer,...pieces}
}
export function walker(set){
 const {deps,look,vec,hands}=set,{T}=deps;
 const delta=new T.Vector3();
 let gear;
 return (camera,t,d,pt)=>{
  gear??=assembly(set,pt.skin);
  const {left,spacer,lower,upper,plate,seal}=gear;
  const balance=d.role==='appuis',raised=d.answered&&balance;
  const at=(a,b)=>smooth((t-a)/(b-a));
  function hold(hand,model,x,y,z,from,until,parameters={}){
   const near=at(from,from+.416)-at(until,until+.466);
   if(near<.005)return hand.hide();
   const side=hand===hands.right?1:-1;
   const dest=model.localToWorld(vec(x,y,z));
   dest.add(delta.set(side*1.52,-.432,1.435).multiplyScalar(1-near));
   hand.place(dest,{angle:side*1.124,grip:.896,tilt:-.531,roll:side*.396,size:.861,camera:camera.quaternion,...parameters})
  }
  hands.left.hide();hands.right.hide();
  const fitted=balance?1:at(.179,1.347);
  const raise=1-fitted;
  plate.position.set(-1.224*raise,.489*raise,1.093*raise);
  plate.rotation.set(-.227*raise,-.43*raise,-.124*raise);
  upper.frame(balance?1:at(1.569,2.405));
  lower.frame(balance?1:at(2.891,3.664));
  const sealFit=balance?1:at(4.053,5.064);
  seal.visible=!d.removable&&sealFit>.004;
  seal.position.set(-.062+1.316*(1-sealFit),1.346+.143*(1-sealFit),.786+1.2*(1-sealFit));
  seal.rotation.set(0,.27*(1-sealFit),-.514*(1-sealFit));
  const added=raised?at(.838,1.882):0;
  spacer.visible=raised&&t>.158;
  const lift=raised?at(.084,.853)-at(2.279,3.039):0;
  left.position.y=-shoe+.545*lift+step*added*(1-lift);
  spacer.position.set(1.829*(1-added),-sole-left.position.y+.01+.119*lift*(1-added),.912*(1-added));
  spacer.rotation.y=.238*(1-added);
  if(balance){
   const view=raised?at(.079,.776)-at(2.432,3.553):0;
   look(camera,.06+.917*view,.968-.49*view,.668+.206*view,3.52-1.62*view,4.19-1.519*view,.11+.329*view,.116+.134*view);
   if(raised)hold(hands.right,spacer,.429,sole+.129,1.829,.105,1.866,{angle:1.319,tilt:-.4,roll:.549});
   return
  }
  const away=at(d.removable?3.878:4.942,d.removable?4.738:5.866);
  const near=at(.49,1.731)-away;
  const up=at(.87,1.522)-at(2.473,3.072);
  const shift=at(2.484,3.334);
  const sealFocus=d.removable?0:at(3.606,4.465)-at(5.016,5.804);
  look(camera,-1.082-.061*near+.248*sealFocus,2.012+.896*up-.334*shift*near+.82*sealFocus,.427+.274*near,4.726-1.898*near+sealFocus*.859,3.376-.846*near+sealFocus*.683,-.906+.704*at(.128,2.063)-.185*shift,.315-.161*up+.046*shift-.135*sealFocus);
  if(t<1.891)hold(hands.left,plate,-.327,1.43,.501,-.188,1.296,{angle:-1.162});
  if(t<2.99)hold(hands.right,upper.tag,.041,-.028,.072,1.156,2.421);
  if(t>=2.466&&t<4.181)hold(hands.right,lower.tag,.041,-.028,.072,2.493,3.714);
  if(!d.removable&&t>=3.999)hold(hands.right,seal,.067,.381,.097,3.981,5.071)
 }
}
