// Objets fictifs de l'exercice. Les couleurs servent à distinguer les
// familles du jeu. Jamais de copie d'emballage ni d'identification par la couleur.
import {med,fmt} from './armoire.js';
import {smooth,clamp} from './round-worktop.js';
import {oralDropper,oralSyringe} from './round-liquid.js';
const {sin,PI}=Math;
export const pharmacyTools={lot:identifyBox,unites:forms,gouttes:oralDropper,pipette:oralSyringe};

function pack({deck,deps}){
 const {group,box,paint,plane,batch}=deps;
 const base=group(deck),depth=.762,width=1.673;
 box(base,0xfcfaff,0,0,0,width,.307,depth,.028);
 for(const d of [-1,1]){
  box(base,0xaabdd0,d*.836,0,0,.005,.229,.677,.002);
  box(base,0xf2f7fb,d*.84,0,0,.008,.221,.648,.003);
  box(base,0xacc7d7,d*.707,-.019,.381,.016,.144,.007,.002)
 }
 box(base,0xd0e1ec,.015,-.038,.38,1.622,.01,.006);
 batch(base);
 const top=paint(795,353,()=>{});
 plane(base,top,0,.155,0,1.636,.727).rotation.x=-PI/2;
 const g=top.map.image.getContext('2d');
 let last='';
 function print(m,closed=false){
  const key=m.id+'/'+closed;
  if(last===key)return;
  last=key;
  const color=closed?'#2d6589':m.color||'#197674';
  g.fillStyle='#feffff';g.fillRect(0,0,795,353);
  g.fillStyle=color;g.fillRect(0,0,795,34);g.fillRect(0,closed?280:238,795,115);
  if(closed){
    // L'étiquette de marque est le bouton. La face indiquant la substance
    // et la présentation ne devient lisible qu'en soulevant la bonne boîte.
    g.fillStyle='white';g.font='bold 49px Arial';g.fillText('EXERCICE',37,335);
    g.fillRect(683,313,79,10);g.fillRect(718,289,10,57);
    delete top.map.userData.bytes;top.map.needsUpdate=true;return
  }
  g.fillStyle='#1b3d58';g.font='bold 92px Arial';g.fillText(m.brand,32,132,695);
  g.fillStyle='#405a68';g.font='bold 63px Arial';g.fillText(m.dci,35,206,697);
  const title=m.type==='patch'?'4,6 mg / 24 h':m.type==='cp'?fmt(m.strength)+' mg':m.type==='gel'?fmt(m.strength)+' mg':m.form;
  g.fillStyle='white';g.font='bold 70px Arial';g.fillText(title,34,322,447);
  g.font='bold 44px Arial';g.fillText('EXERCICE',519,309,247);
  delete top.map.userData.bytes;top.map.needsUpdate=true
 }
 return {base,print}
}
function identifyBox(set){
 const {deck,deps,hands,counter,vec,look}=set;
 const {group,box,shade,batch,cyl}=deps;
 box(deck,0xacc6d0,0,-.055,0,15,.109,17);
 const shelf=group(deck);
 shade(deck,0,.005,0,3.661,2.117,.25);
 box(shelf,0x34506b,0,.081,0,3.416,.145,1.508,.046);
 box(shelf,0x438489,0,.159,0,3.335,.093,1.362,.037);
 for(const d of [-1,0,1]){
   box(shelf,0x9acfcb,1.077*d,.198,-.003,1.023,.018,.994,.009);
   shade(deck,1.074*d,.212,.025,1.126,.683,.64);
   for(let j=0;j<2;j++)box(shelf,0x3d8789,1.074*d,.209,.285+.091*j,1.01,.006,.02,.003)
 }
 box(shelf,0x2d5872,0,.211,-.696,3.412,.327,.134,.042);
 box(shelf,0x6da4ad,0,.153,.713,3.401,.144,.087,.031);
 // Rebord du chariot et bacs voisins, hors du champ de lecture.
 box(shelf,0x7f9da8,0,.028,-1.417,10.451,.045,.086);
 for(const side of [-1,1]){
  const rack=group(shelf,side*1.445,.121,-1.543);
  box(rack,0xe9f7fe,0,.13,0,2.733,.576,.619,.049);
  box(rack,0xa0bcc9,0,.382,.275,2.707,.097,.123,.028);
  for(let j=0;j<5;j++)cyl(rack,[0xb0cad4,0x6ab5bb,0x9bced1][j%3],(j-2)*.488,.398,0,.147,.147)
 }
 for(const d of [-1,1]){
  box(shelf,0xd3e4eb,.54*d,.263,0,.032,.136,1.363,.009);
  box(shelf,0x416782,1.668*d,.215,0,.072,.296,1.431,.034);

 }
 batch(shelf);
 const parcels=[pack(set),pack(set),pack(set)];
 const rest=.325,tilt=.113;
 return (camera,t,{slot,packsPicked,answered,align})=>{
  const parcel=parcels[slot];
  if(!answered)t=0;
  const turn=smooth((t-.76)/.83);
  for(let i=0;i<3;i++){
   const other=parcels[i];
   other.print(med[packsPicked[i]],!answered||i!==slot||t<.84);
   if(answered&&i===slot)continue;
   other.base.scale.setScalar(.594);
   other.base.position.set((i-1)*1.074,rest,0);
   other.base.rotation.set(tilt,0,0)
  }
  if(!answered){
   look(camera,0,rest,0,2.489,3.628,0,1.036);
   hands.right.hide();
   for(const [i,p] of parcels.entries()){
    const v=p.base.localToWorld(vec(0,.155,-.026)).project(camera),x=v.x,y=v.y;
    const w=p.base.localToWorld(vec(.843,.155,-.026)).project(camera).x-x;
    align?.(i,(x+1)*50,(1-y)*50,w*100)
   }
   return
  }
  const reach=1-smooth(t/.656),lift=smooth((t-.615)/.901),face=smooth((t-.825)/1.046);
  const scale=.59+.41*face;
  parcel.base.scale.setScalar(scale);
  parcel.base.position.set((slot-1)*1.074*(1-turn)-.053*lift,rest+.701*lift,.353*lift);
  parcel.base.rotation.set(tilt*(1-face)+.135*face,.053*(1-face)-.113*sin(PI*lift),.033*lift);
  look(camera,(slot-1)*.92*lift*(1-turn),rest+.703*lift,.328*lift,2.489-.896*face,3.628-1.514*lift,-.059*sin(PI*face),1.036+.271*face);
  hands.right.place(parcel.base.localToWorld(vec(.748+1.93*reach,.05+.491*reach,.252+.771*reach)),
   {size:.4,anchor:'pinch',angle:1.088,tilt:-.36,grip:.518-.257*reach,roll:.463,camera:camera.quaternion})
 }
}

// Deux formes sécables sont construites par morceaux jointifs. La division
// n'est représentée que pour les présentations marquées sécables dans le cas.
function fragment({deps},parent,quarter,i){
 const {T,group}=deps;
 const base=group(parent),white=0xfff8df;
 const shape=new T.Shape();
 if(!quarter)shape.absarc(0,0,.167,-PI/2,PI/2,false);
 else if(i===3||i===0){
  shape.moveTo(-.081,-.114);shape.lineTo(-.015,-.114);
  shape.absarc(-.015,0,.114,-PI/2,PI/2,false);shape.lineTo(-.081,.114)
 }else{
  shape.moveTo(-.081,-.114);shape.lineTo(.081,-.114);shape.lineTo(.081,.114);shape.lineTo(-.081,.114)
 }
 shape.closePath();
 const geo=new T.ExtrudeGeometry(shape,{depth:.052,bevelSegments:2,steps:1,bevelSize:.009,bevelThickness:.018,curveSegments:11});
 const piece=new T.Mesh(geo,new T.MeshLambertMaterial({color:white}));
 piece.rotation.x=-PI/2;piece.position.y=-.026;piece.castShadow=piece.receiveShadow=true;
 base.add(piece);
 if(i===0)base.rotation.y=PI;
 return base
}
export function packet(set,p,sugar){
 const {box,batch}=set.deps;
 const w=sugar?.32:.51,h=sugar?.493:.573;
 box(p,0xf2f5ee,0,0,0,w,.043,h,.022);
 for(const d of [-1,1]){
  box(p,0xc3e1e3,0,0,d*(h*.5-.021),w,.019,.082,.009);
  for(let i=0;i<3;i++)box(p,0xe8f7f5,0,.011,d*(h*.5-.046+.023*i),w*.961,.006,.008,.002)
 }
 set.label(p,0,.026,0,w*.946,sugar?.167:.176,sugar?'5 g':'4,6 mg','#ffffff',sugar?'#177f85':'#734f9e');
 batch(p)
}
function instruments(set){
 const {deps,deck,hands,vec}=set;
 const {group,box,cyl,pipe,batch}=deps;
 // Pince de prise sur le plan de travail propre. Le geste s'arrête à la
 // coupelle. Aucun comprimé ne passe dans la bouche du personnage.
 const tool=group(deck);
 box(tool,0x74a7b3,.645,.352,0,.27,.078,.073,.028).rotation.z=.51;
 const arms=[-1,1].map(d=>{
  const arm=group(tool,.649,.351,0);
  pipe(arm,0x93bacb,[[.089,.049,.016*d],[-.086,-.039,.028*d],[-.548,-.24,d*.084],[-.649,-.351,d*.098]],.019);
  box(arm,0x376586,-.644,-.343,d*.096,.071,.061,.023,.009);
  for(let i=0;i<4;i++)box(arm,0x55749b,-.274+.034*i,-.133+.016*i,.062*d,.012,.048,.048,.006).rotation.z=.488;
  batch(arm);
  return arm
 });
 return (x,y,z,open,width,camera,rest)=>{
  tool.visible=!rest;
  if(rest){hands.pointer.hide();return}
  tool.position.set(x,y+.008,z);
  for(const [i,arm] of arms.entries())arm.scale.z=(width+.083*open)/.093;
  hands.pointer.place(tool.localToWorld(vec(.545,.315,.006)),{size:.421,angle:1.222,tilt:-.58,
    grip:.872,roll:.397,anchor:'pinch',camera:camera.quaternion})
 }
}

function forms(set){
 const {deck,deps,hands,counter,mat,label,look,vec,pottery,horizontal}=set;
 const {group,cyl,ball,shade,batch,box}=deps;
 counter(0xb1c3cf);mat(0xa6c8c7,0x4b8b93);
 const packageBox=pack(set);
 packageBox.base.position.set(0,.176,-.455);packageBox.base.scale.setScalar(.752);
 const left=group(deck,-.571,.054,.276);
 box(left,0x5c97a1,0,.013,0,1.029,.025,.857,.015);
 box(left,0x507990,0,.037,0,.993,.031,.819,.015);
 for(const d of [-1,1])box(left,0x8cadba,.469*d,.05,0,.024,.021,.742,.009);
 batch(left);
 const dish=group(deck,.556,.071,.29);
 shade(deck,.565,.052,.307,1.263,1.246,.33);
 pottery(dish,0x71a1ad,[[0,0],[.293,0],[.366,.018],[.432,.141],[.436,.161],[.419,.172],[.4,.155],[.335,.048],[.296,.035],[0,.034]]);
 horizontal(dish,0x169693,0,.161,0,.426,.018);
 batch(dish);
 const line=group(deck,0,.064,.272);
 box(line,0x245d65,-.004,.001,0,.09,.008,.019);
 for(let d of [-1,1])box(line,0x245d65,.018,.003,d*.024,.071,.009,.017).rotation.y=d*.75;
 const pill=kind=>{
  const p=group(deck);
  if(kind==='cp'){
   cyl(p,0xfef1cc,0,0,0,.139,.075);
   ball(p,0xfffaeb,0,.031,0,.139,.029,.139);
   ball(p,0xd9c699,0,-.031,0,.139,.027,.139)
  }else if(kind==='gel'){
   for(let d of [-1,1]){
    const color=d<0?0x338780:0xffe6c6;
    cyl(p,color,.078*d,0,0,d<0?.075:.072,.16).rotation.z=PI/2;
    ball(p,color,.154*d,0,0,.067,.071,.071)
   }
   cyl(p,0x176469,0,0,0,.077,.023).rotation.z=PI/2
  }else packet(set,p,kind==='sucre');
  batch(p);return p
 };
 const bits=['cp','gel','patch','sucre'].map((k,i)=>Array.from({length:[2,2,1,3][i]},()=>pill(k)));
 const two=[0,1].map(i=>fragment(set,deck,false,i)),four=[0,1,2,3].map(i=>fragment(set,deck,true,i));
 const instrumentsAt=instruments(set);
 const water=group(deck,-.717,.063,-.401);
 pottery(water,0x82bdcc,[[0,0],[.204,0],[.238,.372],[.225,.38],[.19,.347],[.172,.06],[0,.06]]);
 horizontal(water,0xe3fbff,0,.371,0,.232,.013);
 cyl(water,0x64becd,0,.256,0,.21,.019);batch(water);
 const bag=group(deck,.268,.108,-.424);
 box(bag,0xeaf0ed,0,.051,0,1.04,.126,.399,.061);
 label(bag,0,.118,0,.878,.24,'Sucre  ·  5 g','#faffff','#087381');batch(bag);
 const moves=[group(deck),group(deck),group(deck)];
 const shadows=moves.map(p=>shade(p,0,0,0,.572,.424,.375));
 return (camera,t,data)=>{
  const {medicine,n,answered}=data;
  const food=medicine==='sucre',m=food?{type:'sucre'}:med[medicine];
  const split=n<1&&m.type==='cp',quarter=split&&m.step===.25,pouch=food||m.type==='patch';
  const capsules=m.type==='gel';
  const kind=food?3:pouch?2:capsules?1:0;
  if(!food)packageBox.print(m);
  packageBox.base.visible=!food;water.visible=bag.visible=food;
  const chosen=split?(quarter?four:two):bits[kind];
  const number=Math.ceil(n);
  for(const a of [two,four,...bits])for(const [i,p] of a.entries()){
   // Avant la décision, aucun nombre de comprimés ni fragment n'est visible.
   p.visible=answered&&chosen===a&&(split||i<n)
  }
  for(const p of moves)p.visible=false;
  hands.right.hide();
  if(!answered){
    instrumentsAt(0,0,0,0,0,camera,true);
    look(camera,0,.134,-.067,1.935,2.563,-.064,1.316);return
  }
  const time=number===3?1.157:number===2?1.566:2.536;
  const xStart=quarter?-.297:-.571,dest=.556;
  const index=Math.max(0,Math.min(number-1,Math.floor((t-.22)/time)));
  const initial=smooth(t/.729),end=smooth((t-.22-time*number+.136)/.817);
  const moved=smooth((t-.284)/(time*number));
  const focus=-.223*(1-moved)+.318*moved;
  look(camera,focus*initial,.159+.066*initial,-.093+.306*initial-.19*end,2.19-.449*initial+.361*end,
    2.752-.715*initial+.388*end,-.115*(1-initial),1.104+.122*initial+.107*end);
  if(split){
   const full=quarter?4:2;
   for(let j=0;j<full-1;j++){
    const x=quarter?-.571+(j-1.5)*.184:-.582;
    chosen[j].position.set(x,.159,.28)
   }
  }
  const coords=[];
  for(let i=0;i<number;i++){
   const k=clamp((t-.22)/time-i);
   const shift=smooth((k-.274)/.416),lift=smooth((k-.196)/.184)-smooth((k-.598)/.161);
   const x0=xStart+(food?(i-1)*.221:0),z0=.285+(food?(i-1)*.074:number===2?(i-.5)*.367:0);
   const x1=dest+(food?(i-1)*.165:quarter?0:split?-.076:0),z1=.29+(food?(i-1)*.049:number===2?(i-.5)*.317:0);
   const height=pouch?.029:capsules?.075:split?.053:.061;
   const body=chosen[split?chosen.length-1:i];
   const x=x0+(x1-x0)*shift,y=.109+height+.304*lift+(food?.049*((2-i)*(1-shift)+i*shift):0),z=z0+(z1-z0)*shift-.046*sin(PI*shift);
   body.position.set(x,y,z);
   body.rotation.y=split?-.311*shift:food?-.182*(i-1):.114*(1-2*i)*shift;
   body.rotation.z=.136*lift;
   moves[i].visible=true;moves[i].position.set(x,.11,z);
   shadows[i].material.opacity=.423-.21*lift;
   coords.push({x,y,z,k})
  }
  const {x,y,z,k}=coords[index],last=index===number-1;
  const open=1-smooth((k-.094)/.109)+smooth((k-.713)/.085);
  const arrival=index===0?1-smooth((t-.066)/(.154+.153*time)):0;
  const departure=last?smooth((t-.22-time*(number-.2))/.642):0;
  const next=coords[index+1]||coords[index];
  const reset=last?0:smooth((k-.736)/.264);
  const xx=x+arrival*.862+departure*1.14+(next.x-x)*reset+(split&&!quarter?.039:0);
  const yy=y+.17*arrival+.22*departure+(next.y-y)*reset+.251*sin(reset*PI);
  const zz=z+.071*arrival+.21*departure+(next.z-z)*reset;
  if(pouch){
    instrumentsAt(0,0,0,0,0,camera,true);
    if(departure<.992)hands.right.place(deck.localToWorld(vec(xx+.09,yy+.023,zz+.086)),
     {size:.363,angle:1.205,tilt:-.519,anchor:'pinch',grip:.76-.316*open,roll:.439,camera:camera.quaternion});
  }else instrumentsAt(xx,yy,zz,open,quarter?.115:split?.168:capsules?.076:.142,camera,departure>=.992)
 }
}
