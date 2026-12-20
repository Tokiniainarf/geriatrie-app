// Vue subjective cadrée sur un objet du soin. Le plan de travail et les
// mains partagent le même repère. Aucun geste de caméra n’est demandé.
const {PI,max,min,sin,cos}=Math;
export const clamp=x=>max(0,min(1,x));
export const smooth=x=>clamp(x)**2*(3-2*clamp(x));
function worktop(deps,root,hands){
 const {T,box,ball,pipe,group,shade,batch,ring,cyl,paint,plane}=deps;
 const deck=group(root,22,0,0);
 const point=new T.Vector3(),vec=(...args)=>point.set(...args);
 const centre=new T.Vector3();
 const ink=0x143c57,teal=0x188886,cream=0xfff8ec;
 const metal=0x95afb9;
 function look(camera,x,y,z,height,width,yaw,elevation){
  const aspect=(camera.view?.fullWidth||1)/(camera.view?.fullHeight||1);
  const span=2*Math.tan(camera.fov*PI/360);
  const distance=max(height,width/aspect)/span;
  deck.localToWorld(centre.set(x,y,z));
  camera.position.set(centre.x+distance*sin(yaw)*cos(elevation),
     centre.y+distance*sin(elevation),centre.z+distance*cos(yaw)*cos(elevation));
  camera.lookAt(centre);camera.updateMatrixWorld()
 }
 function pottery(base,color,path,n=38){
  const g=new T.LatheGeometry(path.map(([x,y])=>new T.Vector2(x,y)),n);
  const m=new T.Mesh(g,new T.MeshLambertMaterial({color}));
  m.receiveShadow=m.castShadow=true;base.add(m);
  return m
 }
 function horizontal(p,c,x,y,z,r,th){
  const a=ring(p,c,x,y,z,r,th);a.rotation.x=-PI/2;return a
 }
 function counter(color=0xf5c684){
  box(deck,color,0,-.055,0,15,.109,17);
  for(let i=-5;i<=5;i++){
   box(deck,0xdeac79,0,0,.607+i*.727,9,.002,.006);
   if(i%2)box(deck,0xdca870,i*.722,.0001,.24+i*.727,.005,.002,.724)
  }
  batch(deck)
 }
 function mat(color=0xc4e4dc,rim=0x318d90){
  const tray=group(deck,0,.002,0);
  box(tray,rim,0,.017,0,2.483,.042,1.714,.019);
  box(tray,color,0,.037,0,2.398,.024,1.634,.012);
  for(let s of [-1,1]){
   box(tray,0xffffff,0,.05,.721*s,2.29,.003,.009);
   box(tray,0xffffff,0,.05,.741*s,2.29,.003,.005);
   box(tray,rim,s*1.17,.067,0,.063,.084,1.652,.031)
  }
  batch(tray)
 }
 function fabric(x,z,color=0x6689b1){
  const fold=group(deck,x,.052,z);
  box(fold,color,0,.015,0,.56,.029,.935,.015);
  box(fold,color,-.073,.033,-.006,.442,.019,.914,.013);
  for(let i of [0,1])box(fold,cream,-.205+i*.024,.043,0,.012,.002,.908);
  fold.rotation.y=-.095;
  shade(deck,x,.055,z,.93,1.448,.28);
  batch(fold)
 }
 function spoon(p){
  const utensil=group(p);
  const bowl=pottery(utensil,metal,[[0,-.057],[.081,-.051],[.137,-.031],[.158,-.011],[.16,0],[.151,.005],[.138,-.017],[.075,-.042],[0,-.044]]);
  bowl.scale.set(1.33,1,.975);
  const lip=horizontal(utensil,0xeeeef1,0,.003,0,.157,.005);
  lip.scale.set(1.33,.975,1);
  pipe(utensil,metal,[[.185,0,0],[.262,.013,0],[.372,.031,0],[.555,.041,0]],.022);
  const handle=ball(utensil,metal,.699,.044,0,.388,.019,.069);
  handle.rotation.z=.026;
  const edge=ball(utensil,0xd9e6ea,.727,.059,0,.325,.008,.047);
  edge.rotation.z=.027;batch(utensil);return utensil
 }
 function label(base,x,y,z,w,h,text,color='#17536b',bg='#ffffff',tilt=-PI/2){
  const face=paint(450,144,(g,W,H)=>{
    g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=color;
    g.font='bold 85px Arial';g.textAlign='center';g.textBaseline='middle';
    g.fillText(text,W/2,H*.515,W-24)
  });
  const a=plane(base,face,x,y,z,w,h);a.rotation.x=tilt;return a
 }
 return {deps,deck,look,vec,ink,teal,cream,metal,hands,pottery,horizontal,counter,mat,fabric,spoon,label}
}
export function createWorktops(deps,parent,hands,views){
 const tools={};
 let active;
 function enter(data){
  if(active)active.deck.visible=false;
  active=null;
  if(!data||!views[data.role])return;
  if(!tools[data.role]){
   const setup=worktop(deps,parent,hands);
   tools[data.role]={deck:setup.deck,frame:views[data.role](setup)}
  }
  active=tools[data.role];active.deck.visible=true
 }
 return {enter,frame:(camera,t,data,pt)=>active?.frame(camera,t,data,pt)}
}
