// Quatre mètres à allure habituelle. Les temps proviennent du scénario,
// jamais de la vitesse de l'appareil ni du temps de réponse de l'étudiant.
export const gaitSeconds={strength:6.25,frail:8};
export const meter=1.8;
const {sin,cos,sqrt,acos,atan2,PI,min,max}=Math;
const unit=v=>max(0,min(1,v));
const ease=t=>unit(t)**2*(3-2*unit(t));
const upper=.578,lower=.49,sole=.179,shoeFront=.294;
// Un pied reste posé pendant le transfert du poids. Le suivant rejoint le
// premier à l'arrivée. L'écartement des jambes diminue sur les deux petits
// pas de départ et d'arrêt. Le trajet mesuré va de la pointe au même repère.
export function strides(id,time,distance=4*meter,count=id==='frail'?16:13){
 const origin=-distance/2;
 const phase=unit(time)*count,k=min(count-1,Math.floor(phase)),t=phase-k;
 const delta=distance/(count-1);
 const lead=origin-shoeFront;
 const phaseX=k===0?.5*t*t:k===count-1?k-.5+t-.5*t*t:k-.5+t;
 const swing=unit((t-.072)/.856),s=sin(PI*swing);
 const step=delta*phaseX;
 const legs=[0,1].map(i=>{
   const moving=k%2===i;
   const rear=max(0,k-1),front=min(k+1,count-1);
   const x=delta*(moving?rear+(front-rear)*ease(swing):k);
   const pitch=moving?.214*s*sin(2*PI*swing):0;
   const lift=moving?(id==='frail'?.079:.102)*s*s+max(shoeFront*sin(pitch),-.16*sin(pitch)):0;
   return {x:x+lead,dz:x-step,pitch,lift,moving}
 });
 // Cinématique inverse à deux segments. La hanche s'abaisse légèrement
 // à chaque double appui. Les semelles pivotent autour de la cheville.
 const strideHeight=1.239-.03*cos(t*PI)**2*ease(min(phase,count-phase));
 const hip=min(strideHeight,...legs.map(({lift,dz})=>sole+lift+sqrt((upper+lower-.005)**2-dz*dz)));
 for(const l of legs){
   const fall=hip-sole-l.lift;
   const c=(l.dz*l.dz+fall*fall-upper*upper-lower*lower)/(2*upper*lower);
   l.knee=acos(min(1,max(-1,c)));
   l.thigh=-atan2(l.dz,fall)-atan2(lower*sin(l.knee),upper+lower*cos(l.knee));
   l.ankle=l.pitch-l.thigh-l.knee;
 }
 return {step,x:lead+step,hip,legs,wave:(k%2?1:-1)*sin(PI*t)**2,t:phase};
}
function pose(actor,state,guide){
 const {root,body,head,legs,arms,shoulders}=actor;
 const {x,hip,legs:targets,wave,t}=state;
 const sway=targets[0].dz-targets[1].dz;
 root.rotation.set(0,PI/2,0,'YXZ');
 root.position.set(x-(guide?.974:0),hip+.017,1.12-(guide?1.12:0));
 body.rotation.set(guide?.024:.071+.011*cos(2*t*PI),.099*sway,.026*wave);
 head.rotation.set(guide?.14:.067,guide?-.55:-.136-.029*wave,-.016*wave);
 legs.forEach(({thigh,knee,shoe,side},i)=>{
   const l=targets[guide?1-i:i];
   thigh.position.y=0;thigh.rotation.set(l.thigh,0,0);
   knee.rotation.set(l.knee,0,0);
   shoe.position.set(0,lower*(cos(l.ankle)-1),lower*sin(l.ankle));
   shoe.rotation.x=l.ankle;
   const swing=l.dz*.86;
   shoulders[i].rotation.set(swing+.034,0,side*.046);
   arms[i].rotation.set(1.224+min(0,swing)*.36,-side*.074,0);
   if(guide&&i===0){
    // L'accompagnante est à côté, à portée de bras, sans tirer la patiente.
    shoulders[i].rotation.set(-.312,0,-.076);
    arms[i].rotation.set(.285,-.39,0);
   }
 });
}
export function gaitSpace({props,group,box,ball,cyl,pipe,label,shade,batch,actor,garden},metres=4){
 const distance=metres*meter,origin=-distance/2;
 const main=group(props),hall=group(main);
 const teal=0x087d82,ivory=0xfffaf3,blue=0x3c7888;
 box(hall,0xcbd6da,0,-.055,0,38,.103,19);
 for(let n=-8;n<=8;n++){
  box(hall,n%2?0xd4e1e4:0xd9e5e6,n*1.82,-.021,1,1.806,.043,12);
 }
 box(hall,0xe9f3f5,0,2.4,-2.16,38,5.1,.19);
 box(hall,0xbcd8da,0,.794,-2.036,38,1.59,.05);
 box(hall,0x709aab,0,.082,-2,38,.162,.09);
 box(hall,ivory,0,1.592,-2.003,38,.077,.098);
 for(let n=-3;n<=3;n++){
   const x=n*3.35+.44;
   box(hall,ivory,x,3.01,-2,3.24,2.37,.158,.057);
   box(hall,0xa2d9ed,x,3.01,-1.92,3.03,2.17,.064);
   ball(hall,0xf8fdff,x-.41,3.54,-1.874,.46,.135,.023);
   ball(hall,0xf8fdff,x-.25,3.608,-1.875,.193,.165,.025);
   for(let j=0;j<4;j++)ball(hall,[0x81bfae,0x64b09e,0x91c3ad,0x83b788][j],
     x-1.11+j*.726,2.063,-1.864+(j%2)*.018,.397,j%2?.425:.308,.036);
   box(hall,ivory,x+.443,3.01,-1.812,.066,2.24,.088);
   box(hall,ivory,x,1.929,-1.812,3.243,.149,.369,.026);
   for(let s of [-1,1])box(hall,0x7d99a4,x+s*1.12,1.19,-1.854,.063,.193,.31,.016)
 }
 box(hall,0xeab579,0,1.268,-1.67,25,.134,.137,.052);
 box(hall,0xf7cb97,0,1.315,-1.65,25,.062,.131,.03);
 for(const side of [-1,1]){
  const x=side*6.86;
  box(hall,blue,x,1.849,-1.49,2.25,3.696,.127,.059);
  box(hall,ivory,x,1.78,-1.391,2.04,3.566,.107,.041);
  box(hall,0x9ac4d3,x,2.52,-1.326,1.64,.886,.044,.04);
  box(hall,teal,x,1.162,-1.326,2.04,.343,.05);
  box(hall,0x456479,x+.73,1.565,-1.268,.294,.071,.14,.033);
  garden(hall,x-side*1.45,0,-1.225,1.31);
 }
 // Bandes d'adhésif au sol, sans obstacle à franchir.
 box(hall,0x91cdd0,0,.006,1.122,12.76,.009,1.57);
 for(const z of [.376,1.876]){
  box(hall,ivory,0,.012,z,12.76,.003,.051);
  for(let n=0;n<metres*4;n++)box(hall,0x5cabb1,origin+(n+.5)*meter/4,.012,z,.223,.003,.049)
 }
 for(let n=0;n<=metres;n++){
  const x=origin+n*meter;
  const edge=n===0||n===metres;
  box(hall,edge?teal:0x72b2b6,x,.014,1.125,edge?.13:.041,.004,1.59);
  box(hall,edge?teal:0x67a8ab,x,.673,-1.981,edge?.151:.061,1.21,.059);
  const c=n===4?'#067361':n===0?'#145674':'#457184';
  label(hall,n+' m',c,x,.733,-1.918,1.21,.397);
  const tape=label(hall,n+' m',c,x,.013,2.248,1.06,.525);
  tape.rotation.x=-PI/2;
 }
 batch(hall);
 const escort=actor(2,main);
 const shadows=[0,1].map(()=>[shade(main,0,.022,0,.72,.404,.85),shade(main,0,.022,0,.72,.404,.85)]);
 const shadeBody=[shade(main,0,.021,0,1.84,.93,.35),shade(main,0,.021,0,1.86,.94,.33)];
 function frame(pt,camera,id,progress){
  const u=unit(progress);
  const state=strides(id,u);
  for(const [a,model] of [pt,escort].entries()){
   const run=state;
   pose(model,run,!!a);
   const {x,z}=model.root.position;
   shadeBody[a].position.set(x,.021,z);
   shadows[a].forEach((q,i)=>{
    const target=run.legs[a?1-i:i];
    q.position.set(x+target.dz+.063,.022,z-model.legs[i].thigh.position.x);
    q.material.opacity=.8-2.8*target.lift;
   })
  }
  // Travelling latéral. L'angle garde le départ et l'arrivée dans le champ,
  // même quand le panneau de réponse réduit la zone visible.
  const span=2*Math.tan(camera.fov*PI/360);
  const width=camera.view?.fullWidth||1,height=camera.view?.fullHeight||1;
  const d=max(4.17/span,4.23/(span*width/height));
  const yaw=.176-.364*ease(u),elevation=.197+.11*(1-cos(u*2*PI))/2;
  const x=state.x+.01,z=.87,y=1.41;
  camera.position.set(x+d*sin(yaw)*cos(elevation),y+d*sin(elevation),z+d*cos(yaw)*cos(elevation));
  camera.lookAt(x,y,z);camera.updateMatrixWorld();
  return state
 }
 return {main,frame,escort,shadows,shadeBody}
}

// Assis, en transfert puis debout, la plante conserve le même point au sol.
// Les deux articulations sont résolues dans le plan sagittal à chaque image.
export function transfer(t){
 const lean=ease(t/.93),rise=ease((t-.67)/1.84),settle=ease((t-1.7)/1.28);
 const z=.668+.109*lean+.379*rise;
 const y=.753+.48*rise-.006*lean*(1-rise);
 const dz=1.156-z,dy=y-.179;
 const a=.578,b=.49,k=acos(max(-1,min(1,(dy*dy+dz*dz-a*a-b*b)/(2*a*b))));
 const h=-atan2(dz,dy)-atan2(b*sin(k),a+b*cos(k));
 return {y,z,lean,rise,settle,body:.57*(lean-settle)+.018,hip:h,knee:k,ankle:-k-h}
}
