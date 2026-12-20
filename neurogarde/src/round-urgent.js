// Gestes au domicile, à l'échelle des objets (pas de menu sur la table).
import {smooth} from './round-worktop.js';
import {stylus} from './round-toxicity-tools.js';
const {sin,PI}=Math;
export const urgentViews={chronologie:notes,ecarter:setAside};
function notes(set){
 const {deps,deck,look,counter,ink,metal,teal}=set;
 const {group,box,plane,paint,batch,ring,shade}=deps;
 counter();
 const pad=group(deck);
 const cover=group(pad);
 shade(pad,0,.005,.073,3.346,2.351,.47);
 box(cover,teal,0,.038,0,2.196,.073,1.477,.051);
 box(cover,0xf5ebda,0,.093,.003,2.089,.066,1.387,.028);
 box(cover,0xfffcf4,0,.138,.005,2.089,.018,1.388,.009);
 for(let i=0;i<13;i++)ring(cover,metal,-.97+i*.1616,.126,-.639,.077,.012).rotation.y=PI/2;
 batch(cover);
 const paper=paint(960,608,()=>{}),surface=plane(pad,paper,0,.149,.046,1.92,1.216);
 surface.rotation.x=-PI/2;
 const g=paper.map.image.getContext('2d'),pen=stylus(set,ink,.562);
 const ref=group(pad,0,-.045,.046);
 const line=(y,c)=>{g.fillStyle=c;g.fillRect(18,y,924,3)};
 const text=(v,x,y,w,font,c)=>{
   g.fillStyle=c;g.font=font+' Arial';g.textAlign='left';g.textBaseline='middle';g.fillText(v,x,y,w)
 };
 let last='';
 function draw(k,l,ok){
  const key=[k,l,ok].join('/');
  if(key===last)return;
  last=key;
  g.fillStyle='#fffcf4';g.fillRect(0,0,960,608);
  text('Éloi   ·   Repères du témoin',21,67,874,'bold 57px','#113a50');line(126,'#6eb6ad');
  for(const [j,label] of ['Dernier état normal','Découverte des signes'].entries()){
    const y=215+j*158;
    text(label,20,y,556,'bold 47px','#315165');
    line(y+72,'#b8d6cf');
    g.save();g.beginPath();g.rect(607,y-72,(j?l:k)*342,140);g.clip();
    text(j?'9 h 00':'7 h 45',626,y-1,311,'italic bold 75px','#18568e');
    g.restore()
  }
  if(ok)text('Début exact inconnu',20,525,891,'bold 60px','#08786d');
  delete paper.map.userData.bytes;paper.map.needsUpdate=true
 }
 return (camera,t)=>{
  const at=(a,b)=>smooth((t-a)/(b-a));
  const first=at(.368,1.311),second=at(1.709,2.61),next=at(1.322,1.695),back=at(2.638,3.2);
  const close=at(0,.554)-back;
  pad.rotation.y=-.065*(1-at(0,1.555));
  look(camera,.02+.073*close,.115,.03+next*.16*close,2.002-.528*close,2.576-.153*close,.123-.117*at(0,.75),1.167+.226*at(0,.962));
  draw(Math.round(first*38)/38,Math.round(second*38)/38,t>=2.829);
  const k=first*(1-next)+second;
  pen(ref,619+k*282,215+next*158+11*sin(41*k),1-at(0,.367)+back+.135*sin(PI*next),camera)
 }
}
function setAside(set){
 const {deps,deck,counter,look,teal,cream,pottery,horizontal,hands,vec}=set;
 const {T,box,group,shade,cyl,pipe,batch,ball}=deps;
 counter();
 // Au lieu de proposer une simulation de gorgée pour un AVC, on éloigne
 // l'ensemble du plateau. Les deux mains se posent sur les poignées.
 const tray=group(deck),solid=group(tray);
 const dark=0x48677c,light=0xe0f3f1;
 box(solid,dark,0,.037,0,2.275,.076,1.316,.064);
 box(solid,light,0,.072,0,2.211,.045,1.245,.022);
 for(const side of [-1,1]){
  box(solid,teal,0,.102,side*.639,2.245,.107,.041,.016);
  box(solid,teal,1.109*side,.102,0,.047,.107,1.228,.015);
  pipe(solid,dark,[[1.105*side,.093,-.375],[1.281*side,.157,-.288],[1.294*side,.164,0],[1.281*side,.157,.288],[1.105*side,.093,.375]],.031);
  box(solid,0x82c4bd,1.292*side,.159,0,.081,.072,.428,.035)
 }
 // Verre à fond épais. La surface de l'eau reste horizontale.
 const cup=group(solid,-.552,.094,-.054);
 const glass=new T.MeshLambertMaterial({color:0xcaeeff,transparent:true,opacity:.37,side:T.DoubleSide,depthWrite:false});
 horizontal(cup,0xa6d7ed,0,.713,0,.283,.012);
 const transparent=pottery(cup,0xffffff,[[.212,.017],[.23,.024],[.269,.436],[.285,.714],[.271,.714],[.22,.109]]);
 transparent.material.dispose();transparent.material=glass;transparent.castShadow=false;
 cyl(cup,0xc0e2e8,0,.048,0,.225,.086,.222);
 cyl(cup,0x59adce,0,.288,0,.249,.411,.22);
 cyl(cup,0x98e7f7,0,.492,0,.249,.01,.247);
 for(let j=0;j<4;j++)ball(cup,0xbce7eb,-.123+j*.052,.33+.091*sin(j*4),.187,.018,.024,.016);
 const bowl=group(solid,.341,.096,-.059);
 pottery(bowl,cream,[[0,.003],[.256,.005],[.289,.025],[.375,.121],[.423,.302],[.414,.341],[.381,.341],[.336,.142],[0,.068]]);
 horizontal(bowl,0xf8a258,0,.286,0,.419,.016);
 ball(bowl,0xffb349,0,.198,0,.362,.086,.362);
 for(let j=0;j<8;j++){
   const k=j*.78;
   ball(bowl,0xffca72,.184*sin(k),.261,.135*sin(k+1.6),.065,.017,.089)
 }
 shade(tray,-.552,.099,-.059,1.054,.973,.532);
 shade(tray,.341,.099,-.059,1.384,1.296,.423);
 const fold=group(solid,.234,.111,.432);
 box(fold,0xf8f8ef,0,0,0,1.217,.026,.287,.012);
 box(fold,0x82ccd7,.501,.014,0,.042,.005,.276);
 batch(solid,transparent);
 const shadow=shade(deck,0,.007,0,3.625,2.44,.534);
 const offset=new T.Vector3();
 return (camera,t)=>{
   const at=(a,b)=>smooth((t-a)/(b-a));
   const a=at(.37,.944),l=at(1.018,1.475)-at(2.55,3.058);
   const shift=at(1.368,2.836),away=at(3.017,3.639);
   tray.position.set(1.74*shift,l*.27,.722*shift);
   tray.rotation.y=-.153*shift;
   shadow.position.x=tray.position.x;shadow.position.z=tray.position.z+.024;
   shadow.rotation.z=tray.rotation.y;shadow.material.opacity=.56-.334*l;
   const near=a-away;
   const pan=at(1.321,3.083);
   look(camera,1.633*shift-.616*away,.172+.243*l,.123+.55*shift,2.616+pan*.391,3.286+.475*near+.688*pan+.489*away,-.122+.317*pan,.778+.239*pan);
   for(const side of [-1,1]){
    const hand=side<0?hands.left:hands.right;
    if(near<.001){hand.hide();continue}
    const contact=tray.localToWorld(vec(1.298*side,.164,.063));
    contact.add(offset.set(.437*side,.174,.652).multiplyScalar(1-near));
    hand.place(contact,{angle:side*.62,roll:side*.288,tilt:-.644,grip:.517+.427*near,size:.579,camera:camera.quaternion})
   }
 }
}
