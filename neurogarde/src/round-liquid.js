// Solutions buvables. Le compte-gouttes, la pipette en mg et la seringue
// graduée en gouttes sont trois dispositifs différents. Aucun raccord IV.
import {med,fmt,unit} from './armoire.js';
import {smooth,clamp} from './round-worktop.js';
const {sin,PI}=Math;
const ivory=0xfefdfa,teal=0x187d83,dark=0x143948;
function textPanel({paint,plane},root,x,y,z,w,h,bg='#123c50',ink='#e7fffb'){
 const face=paint(660,204,()=>{}),g=face.map.image.getContext('2d');
 const paper=plane(root,face,x,y,z,w,h);
 let old='';
 function set(str){
  if(str===old)return;
  old=str;
  g.fillStyle=bg;g.fillRect(0,0,660,204);
  g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';g.font='bold 131px Arial';g.fillText(str,330,107,599);
  delete face.map.userData.bytes;face.map.needsUpdate=true
 }
 return {paper,set}
}
function bench(set){
 const {deps,deck,counter}=set;
 const {group,box,batch}=deps;
 counter(0xbfd2d8);
 const wall=group(deck,0,0,-1.472);
 box(wall,0xaccbcf,0,2,0,16,5.214,.091);
 box(wall,0xeaf0e9,0,.074,.073,16,.146,.114,.036);
 for(let i=-5;i<6;i++)box(wall,0x9ebbc3,.7+i*1.231,2,.048,.009,5,.004);
 for(let i=0;i<5;i++)box(wall,0x9ebbc3,0,.604+i*.745,.048,16,.009,.004);
 batch(wall)
}
function bottle(set,tube=false){
 const {deck,deps,horizontal,pottery}=set;
 const {group,box,ball,cyl,batch}=deps;
 const base=group(deck);
 const amber=0x915024;
 pottery(base,amber,[[0,0],[.221,0],[.264,.012],[.275,.052],[.275,.562],[.249,.633],[.14,.688],[.093,.692],[.09,.741],[.072,.741],[.072,.672]]);
 horizontal(base,0x733d25,0,.044,0,.268,.011);
 horizontal(base,0xd78f52,0,.576,0,.254,.018);
 cyl(base,ivory,0,.33,0,.286,.399);
 cyl(base,teal,0,.166,0,.291,.043);
 cyl(base,ivory,0,.752,0,.117,.072);
 for(let i=0;i<3;i++)horizontal(base,0xb7d2cb,0,.727+i*.022,0,.114,.006);
 if(tube){
  cyl(base,teal,0,.794,0,.117,.036);
  cyl(base,dark,0,.819,0,.072,.036)
 }else cyl(base,0x8dd3d5,0,.832,0,.047,.099,.088);
 ball(base,0xe6a45f,-.163,.606,.151,.041,.018,.041);
 batch(base);
 const brand=textPanel(deps,base,0,.363,.287,.466,.189,'#fffefa','#153951');
 return {base,brand}
}
function counterPanel(set,width,color){
 const {deck,deps}=set;
 const {group,box}=deps;
 const root=group(deck);
 box(root,color||dark,0,0,0,width+.087,.346,.083,.036);
 const count=textPanel(deps,root,0,0,.044,width,.264);
 return {root,count}
}
export function oralDropper(set){
 const {deck,deps,vec,look,hands,pottery,horizontal}=set;
 const {group,cyl,ball,batch,shade}=deps;
 bench(set);
 const holder=bottle(set);
 const cup=group(deck,.153,.083,.159);
 shade(deck,.138,.007,.145,.925,.81,.39);
 // Coupelle graduée uniquement par le compteur de gouttes. Le dépôt
 // reste très petit, sans suggérer un verre plein pour quelques gouttes.
 pottery(cup,0xebfcf9,[[0,-.076],[.134,-.076],[.235,-.029],[.286,.072],[.281,.089],[.258,.085],[.201,.012],[.139,-.021],[0,-.027]]);
 horizontal(cup,teal,0,.079,0,.272,.014);
 const handle=deps.box(cup,teal,.498,.027,0,.532,.067,.123,.032);
 handle.rotation.z=-.109;
 batch(cup);
 const drop=ball(deck,0x137c91,0,0,0,.036,.068,.036);
 const liquid=ball(cup,0x2d99a5,0,-.022,0,.137,.031,.137);
 const ripple=horizontal(cup,0x69c1ce,0,.005,0,.099,.009);
 const display=counterPanel(set,.87);
 const cap=group(deck,-.627,.093,-.141);
 cyl(cap,0x235c62,0,0,0,.166,.167);
 for(let i=0;i<18;i++)cyl(cap,0x307b83,.163*sin(i*PI/9),0,.163*Math.cos(i*PI/9),.01,.128);
 batch(cap);
 return (camera,t,{medicine,n,answered,duration})=>{
  const m=med[medicine];
  const exitTime=duration/1000-.974;
  const up=answered?smooth((t-.094)/.597)-smooth((t-exitTime-.298)/.62):0;
  const turn=answered?smooth((t-.326)/.537)-smooth((t-exitTime)/.549):0;
  const dt=(exitTime-.89)/n,elapsed=answered?Math.max(0,t-.89):0;
  const count=clamp(elapsed/(dt*n))*n;
  const done=elapsed>=n*dt?n:Math.min(n,Math.floor(count));
  const root=holder.base;
  holder.brand.set(m.brand);
  root.rotation.z=turn*PI;
  const x=.656-.503*turn,y=.382+1.251*up,z=-.255+.414*turn;
  root.position.set(x+.374*sin(turn*PI),y-.374*Math.cos(turn*PI),z);
  drop.visible=elapsed>0&&count<n;
  const one=clamp(count-done);
  drop.position.set(.153,1.106-1.025*one*one,.159);
  drop.scale.y=.043+.043*sin(PI*one);
  const reach=1-smooth(t/.161)+smooth((t-exitTime-.797)/.178);
  liquid.visible=done>0;
  const radius=.051+.027*Math.sqrt(done);
  liquid.scale.set(radius,.029,radius);
  ripple.visible=done>0&&done<n;ripple.scale.setScalar(.241+.859*one);
  display.root.position.set(-.509,.304,.312);display.root.rotation.set(-.269,.093,0);
  display.count.set(done+(done>1?' gouttes':' goutte'));
  display.root.visible=answered;
  look(camera,.019,.518+.461*up,.129,1.624+1.023*up,2.379-.091*up,-.09*(1-up),.607-.309*up);
  if(!answered||reach>.982)hands.right.hide();
  else hands.right.place(deck.localToWorld(vec(x+.206+.398*reach,y+.012+.318*reach,z+.161)),
    {size:.563,angle:1.291,tilt:-.343,grip:.341,anchor:'pinch',roll:.422,camera:camera.quaternion})
 }
}

// Coupe pédagogique de la mesure. La caméra suit le piston et termine
// sur la graduation. Le schéma n'est pas une notice d'utilisation.
export function oralSyringe(set){
 const {deck,deps,vec,look,hands,horizontal}=set;
 const {group,cyl,box,shade,batch}=deps;
 bench(set);
 const holder=bottle(set,true);
 const bottleX=-.123;
 holder.base.position.set(bottleX,.002,0);holder.base.scale.set(1.43,1,1.43);
 shade(deck,bottleX,.002,.023,1.469,.851,.369);
 const body=group(deck,bottleX,.811,0);
 cyl(body,0x8bc4ce,0,.11,0,.054,.21);
 cyl(body,0xb0dee1,0,.228,0,.124,.099,.054);
 cyl(body,0xc3e7ed,0,.772,0,.143,1.068);
 for(const d of [1,-1]){
   box(body,0x91bdc9,d*.142,.754,.033,.019,1.038,.052,.009);
   box(body,ivory,d*.232,1.304,0,.229,.05,.252,.023)
 }
 cyl(body,teal,0,.261,0,.155,.067);
 horizontal(body,0x749eae,0,1.298,0,.152,.025);
 batch(body);
 const zero=.308,space=.224;
 const fluid=box(body,0x288e99,0,zero,.138,.206,1,.034,.014);
 const slider=group(body);
 box(slider,ivory,0,.779,.106,.131,1.516,.085,.029);
 box(slider,dark,0,.041,.145,.226,.069,.043,.018);
 cyl(slider,teal,0,1.545,.025,.215,.076);
 cyl(slider,0xd3eeee,0,1.587,.025,.175,.023);
 batch(slider);
 const marks=[];
 for(let j=0;j<=4;j++){
  const y=zero+j*space;
  box(body,dark,-.113,y,.169,.101,.012,.007);
  marks.push(textPanel(deps,body,-.412,y,.175,.441,.168,'#ecfbfc','#15435c'))
 }
 const target=group(body);
 box(target,0x005965,0,0,0,.241,.017,.007);
 box(target,0x078a86,.149,.032,0,.117,.025,.012,.007).rotation.z=.585;
 box(target,0x078a86,.149,-.032,0,.117,.025,.012,.007).rotation.z=-.585;
 const indicator=counterPanel(set,.92);
 indicator.root.position.set(.651,1.353,.117);
 const chip=textPanel(deps,body,-.438,1.423,.181,.502,.159,'#15546a','#ffffff');
 return (camera,t,{medicine,n,answered})=>{
  const m=med[medicine],u=unit(m,n),steps=n/m.step;
  holder.brand.set(m.brand);
  for(const [j,g] of marks.entries()){
   g.set(fmt(j*m.step))
  }
  chip.set(u);
  const pan=answered?smooth((t-1.971)/.936):0,up=answered?smooth((t-.671)/1.244):0;
  const height=space*steps*up;
  slider.position.y=zero+height;
  fluid.position.y=zero+.5*height;fluid.scale.y=Math.max(.001,height);
  target.position.set(.145,zero+height,.16);
  target.visible=indicator.root.visible=answered&&t>=2.064;
  indicator.count.set(fmt(n)+' '+u);
  indicator.root.position.y=.811+zero+height;
  const centre=.811+zero+.268;
  const upper=1.503+.875*height;
  look(camera,.06*pan,upper+(centre-upper)*pan,0,3.831-2.084*pan,2.947-.497*pan,.158*(1-pan),.021);
  const off=1-smooth(t/.65)+smooth((t-1.908)/.524);
  if(!answered||off>.991)hands.right.hide();
  else hands.right.place(slider.localToWorld(vec(.109+.77*off,1.546+.214*off,.08+.274*off)),
    {size:.417,angle:1.235,tilt:-.421,grip:.716,anchor:'pinch',roll:.448,camera:camera.quaternion})
 }
}
