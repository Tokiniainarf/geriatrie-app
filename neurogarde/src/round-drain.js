import {createGlove} from './glove.js';
import {smooth} from './round-worktop.js';
const {min,max,sin,cos,PI}=Math;
const mix=(a,b,k)=>a+(b-a)*k;
export const urinary=['collecteur','drainage','diurese'];
function urine({group,box,ball,cyl,pipe,paint,plane,batch,ring},root){
 const holder=group(root);holder.scale.setScalar(.71);
 const ink=0x326982,white=0xf5fbfe;
 // Circuit clos et poche suspendue au cadre, sous la vessie, au-dessus du sol.
 for(const d of [-1,1]){
  pipe(holder,ink,[[d*.334,.312,-.015],[d*.334,.611,-.099],[d*.334,.655,-.151],[d*.334,.556,-.193]],.028);
  ring(holder,ink,d*.332,.303,0,.039,.012)
 }
 cyl(holder,ink,0,.415,0,.056,.104);
 box(holder,white,0,-.076,0,1.026,.849,.126,.06);
 for(let d of [-1,1]){
   box(holder,0x98c0ce,d*.483,-.083,.076,.027,.747,.023,.01);
   box(holder,0xb3d6e0,0,d*.369-.077,.077,.937,.021,.022,.009)
 }
 box(holder,0x448fa2,0,.336,.021,.992,.058,.099,.022);
 cyl(holder,white,-.275,-.557,-.004,.038,.16);
 cyl(holder,ink,-.275,-.636,-.004,.055,.092);box(holder,0x278495,-.236,-.608,.04,.109,.032,.054,.009);
 const skin=paint(740,572,()=>{});
 plane(holder,skin,0,-.077,.088,.92,.715);
 batch(holder);
 const g=skin.map.image.getContext('2d');
 function trace(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function caption(t,x,y,size,color='#123853',width=250){
  g.fillStyle=color;g.font='700 '+size+'px Arial';g.textAlign='left';g.textBaseline='middle';g.fillText(t,x,y,width)
 }
 const y=v=>520-450*v/1500;
 let key='';
 function paintLevel(measure,progress,initial=false,flat=0,showVolume=true){
  const [base,value]=measure;
  const k=[base,value,progress,initial,flat,showVolume].join('/');
  if(k===key)return;
  key=k;
  trace(0,0,740,572,'#dfecf0');
  if(value>0){
   const line=mix(y(value),0,flat);
   g.globalAlpha=1-.71*flat;
   trace(0,line,740,592-line,'#efc260');
   trace(0,line,740,5,'#c28b24');
   trace(34,line+4,16,561-line,'#f8dc91');
   g.globalAlpha=1
  }
  for(let i=0;i<16;i++){
   const h=y(i*100);
   trace(64,h-2,i%5?33:70,i%5?3:6,'#153e59');
   if(!(i%5))caption(String(i*100),150,h,34)
  }
  caption('mL',65,27,34);
  if(initial){
   if(value>0&&showVolume){
    caption('Volume',401,151,47,'#286081');
    caption(value+' mL',383,212,56,'#103b59')
   }
  }else{
    g.setLineDash([12,10]);g.beginPath();g.strokeStyle='#7c3d12';g.lineWidth=5;
    g.moveTo(251,y(base));g.lineTo(720,y(base));g.stroke();g.setLineDash([]);
    caption('Pose   '+base+' mL',321,y(base)+40,39,'#573611',369);
    caption('H + 1    '+value+' mL',294,y(value)-38,39,'#12485c',397);
  }
  if(progress>0){
    const a=y(base),h=(a-y(value))*progress;
    trace(304,a-h,8,h,'#046354');trace(294,a-6,29,6,'#046354');
    if(progress>=.98){
     trace(294,a-h,29,6,'#046354');trace(332,a-h+9,354,h-18,'#087565');
     caption('+ '+(value-base)+' mL',368,a-h*.5,49,'#ffffff',290)
    }
  }
  delete skin.map.userData.bytes;skin.map.needsUpdate=true
 }
 return {holder,paintLevel}
}

// Coordonnées du cadre du lit, en unités de la chambre. Le geste commence
// et finit sur le même collecteur fermé. Aucun soin invasif n'est montré.
const end={x:1.393,y:.639,z:2.435};
export function placement(t){
 const release=smooth((t-.58)/.784);
 const up=smooth((t-1.274)/.805),slide=smooth((t-1.661)/1.119);
 const swing=smooth((t-1.818)/1.044),down=smooth((t-2.668)/1.107);
 const hook=smooth((t-3.393)/.531);
 return {
  x:.604+(end.x-.604)*slide+.253*(slide-hook),
  y:1.601+.468*up-(2.069-end.y-.129)*down-.129*hook,
  z:2.516-.081*slide-.045*sin(PI*slide),
  tilt:-1.492*(1-swing)-.063*sin(PI*down),yaw:PI/2-.224*(1-swing),
  up,release,slide,down,hook
 }
}
export function routeLine(c,body,t,kink){
 const {release:u,slide:f,down:d,up}=placement(t);
 // La partie de la tubulure sous le linge rejoint le côté du lit. En
 // suspendant la poche, le brin libre passe derrière les crochets.
 c[0].set(.838,1.359,1.301);
 c[1].set(1.031,1.317+.114*(1-d),1.676);
 c[2].set(mix(1.224,1.215,d),1.278+.263*(1-d)+.243*(up-d),1.773);
 c[3].set(1.203+.101*d+.037*up,1.262+.381*(1-d)+.233*(up-d),1.807);
 c[4].set(mix(kink?1.026:.971,1.422,f),1.591+.092*u+.358*up-.803*d,1.882-.013*u+.005*f);
 c[5].set(mix(kink?1.048:.862,1.467,f),1.665+.446*up-.904*d,mix(kink?2.009-.08*u:1.946,1.957,f));
 c[6].set(mix(kink?1.083-.325*u:.759,1.479,f),1.676+.454*up-.95*d,mix(kink?1.837+.13*u:1.963,2.085,f));
 const bend=smooth((t-1.397)/1.429),slide=smooth((t-2.773)/1.182);
 const ease=(i,x,y,z,X,Y,Z)=>{
    const a=body.localToWorld(c[i].set(x,y,z));
    a.set(mix(a.x,X,slide),mix(a.y,Y,slide),mix(a.z,Z,slide))
 };
 ease(7,.689-.192*bend,.438+.221*bend,-.022-.153*bend,1.473,1.151,2.214);
 ease(8,.363-.052*bend,.791-.082*bend,-.01-.121*bend,1.462,1.144,2.288);
 ease(9,.126+.027*bend,.817-.125*bend,.016-.069*bend,1.443,1.136,2.351);
 ease(10,0,.646,.025-.036*bend,1.414,1.109,2.435);
 body.localToWorld(c[11].set(0,.427,0))
}
// Tube à deux extrémités fixes. Repère transporté le long de la courbe
// pour éviter les retournements de section en passant le bord du lit.
function flexible({T},deck){
 const N=68,S=9,g=new T.BufferGeometry();
 const xyz=new T.BufferAttribute(new Float32Array(3*(N+1)*S),3);
 const normal=new T.BufferAttribute(new Float32Array(xyz.array.length),3);
 g.setAttribute('position',xyz);g.setAttribute('normal',normal);
 const ii=[];
 for(let i=0;i<N;i++)for(let j=0;j<S;j++){
   const k=i*S+j,l=i*S+(j+1)%S;
   ii.push(k,l,k+S,k+S,l,l+S)
 }
 g.setIndex(ii);
 const surface=new T.Mesh(g,new T.MeshLambertMaterial({color:0x9bd5de}));
 surface.frustumCulled=false;deck.add(surface);
 const path=new T.CatmullRomCurve3(Array.from({length:12},()=>new T.Vector3()));
 const pts=Array.from({length:N+1},()=>new T.Vector3());
 const tangent=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
 let key;
 function update(body,t,kink){
  const k=kink+' '+max(0,min(4,t));
  if(key===k)return;
  key=k;
  routeLine(path.points,body,t,kink);
  for(let i=0;i<=N;i++)path.getPoint(i/N,pts[i]);
  a.set(0,0,1);
  for(let i=0;i<=N;i++){
   const p=pts[i];
   tangent.subVectors(pts[min(N,i+1)],pts[max(0,i-1)]).normalize();
   if(Math.abs(a.dot(tangent))>.97)a.set(0,1,0);
   b.crossVectors(tangent,a).normalize();
   a.crossVectors(b,tangent).normalize();
   for(let j=0;j<S;j++){
    const u=j*2*PI/S,x=cos(u),y=sin(u),k=i*S+j;
    const nx=a.x*x+b.x*y,ny=a.y*x+b.y*y,nz=a.z*x+b.z*y;
    normal.setXYZ(k,nx,ny,nz);
    xyz.setXYZ(k,p.x+.019*nx,p.y+.019*ny,p.z+.019*nz)
   }
  }
  xyz.needsUpdate=normal.needsUpdate=true
 }
 return {path,update}
}
export function drainSet(deps,root,right){
 const {T,group,rod,box,ball,batch}=deps;
 const deck=group(root),rack=group(deck),{holder,paintLevel}=urine(deps,deck);
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 const left=createGlove(deps,deck,false);
 const tube=flexible(deps,deck);
 const band=group(deck),tint=0xb77822;
 const drops=[0,1,2].map(()=>ball(deck,tint,0,0,0,.022));
 // Support sur le côté fixe du cadre, indépendant de la barrière mobile.
 rod(rack,0x598490,[1.301,1.029,1.914],[1.301,1.029,2.957],.03);
 for(const z of [1.907,2.962]){
  box(rack,0x40718e,1.237,.962,z,.102,.136,.096,.018);
  rod(rack,0x517f98,[1.252,.931,z],[1.301,1.031,z],.033)
 }
 batch(rack);
 // Repli du linge au niveau du coude de la tubulure.
 box(band,0x9ec9ff,0,0,0,.287,.078,.164,.037);
 box(band,0xe0f3ff,0,.032,0,.271,.022,.021,.01);
 batch(band);
 function enter(spec){
   deck.visible=urinary.includes(spec?.role);left.hide()
 }
 function frame(camera,t,data,look){
  const measuring=data.role==='diurese',fixing=data.role==='collecteur',initial=data.role==='drainage';
  const elapsed=data.answered?t:0,at=fixing?elapsed:10;
  const {x,y,z,tilt,yaw,release,up,slide,down,hook}=placement(at);
  holder.position.set(x,y,z);
  holder.rotation.set(tilt,yaw,0,'YXZ');
  const kink=fixing&&data.folded;
  tube.update(holder,at,kink);
  band.visible=!!kink;
  band.position.set(1.037-.218*release,1.674+.107*sin(PI*release)-.077*release,1.909-.209*release);
  band.rotation.set(-.054,-.02-.145*release,-.161+.401*release);
  const measure=elapsed<.53?0:smooth((elapsed-.53)/1.339);
  const value=initial?Math.round(78*smooth((elapsed-.575)/2.379))*10:fixing?(data.volume||230)+Math.round(23*smooth((elapsed-4.126)/1.389)):data.amount[1];
  paintLevel(measuring?data.amount:[0,value],measuring?Math.round(20*measure)/20:0,!measuring,fixing?Math.round(18*Math.abs(sin(tilt)))/18:0,!fixing);
  const flowing=initial?elapsed>.18&&elapsed<3.115:fixing&&elapsed>3.867&&elapsed<5.54;
  for(const [j,drop] of drops.entries()){
    drop.visible=flowing;
    if(flowing)tube.path.getPoint((t*.762+j/3)%1,drop.position)
  }
  const local=(...a)=>holder.localToWorld(v(...a));
  if(measuring){
    const focus=data.answered?smooth(t/1.26):1,ctr=local(0,-.077,.018);
    look(ctr,1.493-.482*focus,1.01,1.166+.352*focus,.213-.17*focus);
    const off=1-smooth(elapsed/.571)+smooth((elapsed-1.917)/.701);
    if(data.answered&&off<.98){
     const y=.715*(.5-(520-.3*mix(...data.amount,measure))/572);
     right.place(local(-.117-.026*off,y-.077-.289*off,.094+.292*off),{
      size:.154,point:1,grip:.029,anchor:'index',angle:.817,tilt:-.44,camera:holder.quaternion
     })
    }else right.hide();
    return
  }
  const compare=smooth((elapsed-3.739)/1.027);
  if(initial){
    const focus=smooth((elapsed-.134)/2.092);
    look(v(1.178+.24*focus,1.101-.521*focus,2.172+.275*focus),
     2.934-1.646*focus,2.612-1.354*focus,1.145+.337*focus,.377-.293*focus);
    return
  }
  const pan=smooth((elapsed-1.457)/1.131),lean=smooth((elapsed-2.539)/1.222);
  const take=kink?smooth(elapsed/.455):0;
  const close=take*(1-smooth((elapsed-1.134)/.55));
  look(v(.723+.188*close+.769*pan-.221*compare,1.552+.196*pan-.991*lean+.136*compare,2.19-.191*close+.175*pan-.105*compare),
   1.768-.681*close+.388*pan-.519*compare,2.161-.796*close+.275*pan-.584*compare,
   1.172+.182*pan,1.081-.32*pan-.532*lean+.053*compare);

  const adjust=smooth((elapsed-.112)/.456)*(1-smooth((elapsed-1.369)/.457));
  const takeLeft=smooth((elapsed-.74)/.51),releaseLeft=smooth((elapsed-3.978)/.615);
  const takeRight=smooth((elapsed-(kink?1.363:.762))/(kink?.658:.499)),releaseRight=smooth((elapsed-4.071)/.592);
  const offset=(x,y,z)=>v(x,y,z).applyQuaternion(camera.quaternion);
  if(takeLeft>0&&releaseLeft<1){
    const held=takeLeft*(1-releaseLeft);
    const point=local(-.334,.482,-.067).addScaledVector(offset(-.76,-.8,.416),1-held);
    left.place(point,{size:.253,angle:-.983+.239*down,tilt:-.369-.061*down,grip:.944*held,camera:camera.quaternion})
  }else left.hide();
  if(kink&&adjust>0&&elapsed<1.369){
    const point=band.localToWorld(v(.079,.045,.009));
    point.addScaledVector(offset(.681,-.671,.414),1-adjust);
    right.place(point,{size:.231,angle:.876,tilt:-.377,grip:.642*adjust,camera:camera.quaternion})
  }else if((kink?elapsed>=1.369:takeRight>0)&&releaseRight<1){
   const point=local(.334,.482,-.067);
   if(kink&&takeRight<1){
    const follow=band.localToWorld(v(.079,.045,.009));
    point.lerp(follow,1-takeRight).addScaledVector(offset(.031,-.072,.253),sin(PI*takeRight))
   }else point.addScaledVector(offset(.761,-.788,.386),1-takeRight+releaseRight);
   right.place(point,{size:.231+.022*takeRight,angle:.876-.179*down,tilt:-.377-.053*down,grip:(kink?.642+.302*takeRight-.41*sin(PI*takeRight):.944*takeRight)*(1-releaseRight),camera:camera.quaternion})
  }else right.hide()
 }
 return {enter,frame}
}
