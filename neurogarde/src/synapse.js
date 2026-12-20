// Moving 3D particle model. Geometry expressed in arbitrary teaching units.
// A perspective camera and a depth-sorted sprite renderer keep the lab usable on phones without WebGL.
import {actions} from './targets.js';
import {book} from './data.js';
import {outcomes} from './lessons.js';
const {sin,cos,PI,abs,min,max}=Math;
const clamp=(v,l,h)=>max(l,min(v,h));
const models={
 intro:['Sérotonine','Récepteur','SERT','recapture','Le transporteur SERT ramène de la sérotonine dans le neurone émetteur.','Recapture active'],
 block:['Dopamine','D2','Recapture','blocage','La dopamine rencontre un récepteur D2 occupé. Elle peut encore se fixer à d’autres récepteurs disponibles.','Signal D2 réduit'],
 multi:['Dopamine','D4','Recapture','blocage','Le récepteur D4 est occupé dans ce modèle. La clozapine agit aussi sur plusieurs autres cibles.','D4 occupé'],
 sert:['Sérotonine','Récepteur','SERT','recapture','SERT est freiné. La sérotonine reste disponible plus longtemps entre les deux cellules.','Recapture ralentie'],
 gaba:['GABA','GABA-A','Recapture','modulation','Le médicament se fixe sur le côté du récepteur. En présence de GABA, le canal laisse passer plus souvent les ions chlorure, en bleu.','Inhibition renforcée'],
 alpha:['Noradrénaline','Récepteur','Frein α2','libération','Le blocage du récepteur α2 présynaptique lève un frein. Davantage de messagers sortent de la terminaison.','Libération accrue'],
 sodium:['Glutamate','Récepteur','Canal Na⁺','canal','En modulant certains canaux sodium, la lamotrigine peut réduire les décharges répétées et la libération de glutamate.','Moins de décharges'],
 lith:['Messager','Récepteur','Relais internes','hypothèse','Ici on explore les relais internes, dont GSK-3 et la voie de l’inositol. Ces pistes ne suffisent pas à expliquer tout l’effet clinique.','Voies étudiées']
};
export function model(id){
 const type=id==='syn'?'intro':actions[id][0];
 const [signal,receptor,extra,mode,explain,result]=models[type];
 const target=['block','multi','gaba'].includes(type)?1:2;
 const sites=['Vésicule',receptor,extra];
 const q=id==='syn'?['Que se passe-t-il si la recapture est ralentie ?','Le messager reste plus longtemps dans la fente','Le neurone disparaît','La libération devient impossible']:outcomes[id];
 const notes=[
 ['Libère le messager','Touche la vésicule du neurone du haut. Elle contient les billes jaunes. Un signal électrique déclenche leur libération dans la fente.'],
 ['Fais passer le message','Les billes représentent le messager. Touche '+(receptor==='Récepteur'?'le récepteur':'la cible '+receptor)+' sur le neurone du bas pour simuler sa fixation.'],
 id==='syn'?['Récupère le messager','Le signal a été reçu. Touche SERT, le transporteur du neurone émetteur qui récupère de la sérotonine.']:
 ['Où agit '+book[id].brand+' ?',({block:'Bloque D2 sur le neurone qui reçoit le signal.',multi:'Bloque D4 sur le neurone qui reçoit le signal. Une seule des nombreuses cibles est illustrée.',sert:'Freine le transporteur qui ramène la sérotonine vers le haut.',alpha:'Bloque le frein α2, situé sur la cellule qui libère le messager.',gaba:'Renforce le frein du GABA en te fixant à côté de son site sur GABA-A.',lith:'Explore les voies à l’intérieur de la cellule. La zone représente des pistes, sans site de fixation unique établi.',sodium:'Freine les décharges répétées en ciblant le canal à sodium.'})[type]],
 ['Observe le changement',explain]
 ];
 return {type,signal,sites,target,mode,explain,result,notes,q};
}

const palette={
 blue:['#f3ffff','#8cfbff','#22adcf','#073479'],purple:['#f7fdff','#b9acff','#7156cc','#292370'],
 ice:['#ffffff','#b0d7ff','#548add','#17386e'],deep:['#6ecdf4','#2b83b9','#164e8a','#05204b'],
 teal:['#f9ffff','#78ffe9','#1bc9a9','#006983'],pink:['#fff4fa','#ff98d5','#fc428c','#8b135a'],
 gold:['#ffffeb','#fff58b','#ffb22b','#d45b11'],iris:['#fff5ff','#e3aded','#af68ea','#673299'],
 chloride:['#ffffff','#c3fafc','#56eeff','#4fa1fa']
};
let atlas;
function textures(){
 if(atlas)return atlas;
 atlas={};
 for(const [key,colors] of Object.entries(palette)){
   const tile=document.createElement('canvas');tile.width=tile.height=96;
   const a=tile.getContext('2d'),g=a.createRadialGradient(34,26,2,47,45,50);
   colors.forEach((v,i)=>g.addColorStop([0,.27,.68,1][i],v));
   a.fillStyle=g;a.beginPath();a.arc(48,48,46,0,2*PI);a.fill();
   a.strokeStyle=colors[1]+'97';a.lineWidth=2;a.stroke();
   atlas[key]=tile;
 }
 return atlas;
}
const anchors=[[-1.85,1.58,.26],[0,-1.13,.34],[1.84,1.26,.32]];
export function mountSynapse(host,id,move,playback){
 const {type,target}=model(id),lith=type==='lith';
 const canvas=host.querySelector('canvas'),g=canvas.getContext('2d'),tiles=textures();
 const buttons=[...host.querySelectorAll('.synPin')], chip=host.querySelector('.synDrug');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let reduced=motion.matches,revealed=false;
 const positions=anchors.map(p=>p.slice());if(lith)positions[2]=[1.9,2.1,.2];
 const label=host.querySelector('.tripLabel');
 let trip=null,panX=0,panY=0,dolly=1;
 let W,H,zoom=1,aimZoom=1,dx=0,dy=.04,rx=0,ry=.04,frame,last=0,elapsed=.65,baseTime=0;
 let level=0,on=false,pause=reduced,down=null,drag=null,coords=[],dust=[],geom=[],anim=[],bg,seed=795;
 let random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 function resize(){
  let rect=canvas.getBoundingClientRect();W=rect.width;H=rect.height;
  if(!W||!H)return;
  let p=min(2,window.devicePixelRatio||1);canvas.width=W*p;canvas.height=H*p;g.setTransform(p,0,0,p,0,0);
  bg=g.createRadialGradient(W*.45,H*.35,0,W*.5,H*.5,max(W,H)*.8);
  bg.addColorStop(0,'#145067');bg.addColorStop(.51,'#0c294d');bg.addColorStop(1,'#080e2a')
 }
 const ro=new ResizeObserver(()=>{resize();if(pause)draw(elapsed)});ro.observe(host);resize();
 function ball(x,y,z,r,c,k=''){geom.push({x,y,z,r,c,k})}
 for(let i=0;i<130;i++)dust.push([(random()-.5)*16,(random()-.5)*12,random()*7-7,.006+random()*.024]);
 for(let side of [-1,1]){
  const hue=side>0?'blue':'purple',under=side>0?'deep':'iris';
  for(let i=-23;i<=23;i++)for(let j=-5;j<=4;j++){
    const x=i*.28+(j%2)*.14,z=j*.31-.89;
    const curve=1.64+.052*x*x+.06*z*z+.054*cos(x*2+z)+random()*.045;
    ball(x,side*curve,z,.159+random()*.03,hue,'skin');
    if(j>=2)ball(x,side*(curve+.35),z,.154,under,'inner');
  }
  for(let i=0;i<88;i++){
   let x=(random()-.5)*11;ball(x,side*(2.25+random()*1.7+.065*x*x),random()*2-2.7,.1+random()*.3,under,'inside');
  }
 }
 // Receptor bundles span the membrane. A central pore is shown for GABA-A.
 function protein(x,y,n,colour,kind){
  const dir=y>0?-1:1;
  for(let j=0;j<n;j++){
   let theta=j*PI*2/n;
   for(let i=0;i<7;i++){
    let a=theta+.38*i,rad=.195+abs(i-3)*.035;
    ball(x+cos(a)*rad,y+dir*(i-2.95)*.16,.33+sin(a)*rad,.176+abs(i-3)*.016,colour,kind);
   }
  }
 }
 protein(0,-1.56,5,'teal','post');
 if(lith){
   for(let j=0;j<16;j++)ball(1.89+.44*cos(j*PI/8),2.02+.25*sin(j*PI/8),.54+.15*sin(j*1.5),.126,'iris','relay')
 }else protein(1.84,1.65,5,'iris','pre');
 // Translucent storage vesicle and cargo.
 for(let i=0;i<24;i++){
   let theta=i*PI/12;ball(-1.85+.53*cos(theta),2.06+.51*sin(theta),.59,.092,'blue','ves')
 }
 for(let i=0;i<13;i++)ball(-1.85+cos(i*2.4)*.33*Math.sqrt(i/13),2.07+sin(i*2.4)*.33*Math.sqrt(i/13),.65,.083,'gold','store');
 function item(x,y,z,r,c,k=''){anim.push({x,y,z,r,c,k})}
 function animate(t){
  let dt=t-baseTime,applied=on&&level===3,bind=applied?min(1,dt*1.45):0;
  let elevated=applied&&type==='alpha',quiet=applied&&type==='sodium',blocked=applied&&['multi','block'].includes(type);
  if(level>0){
    const count=quiet?3:elevated?19:10;
    for(let i=0;i<count;i++){
      let u=((t*.35+i/count)%1),p=min(1,u*2.3),j=i%3-1;
      let x=-1.84+(1.84+j*.55)*p+sin(u*6+i)*.3,y=1.45-p*1.34+.3*cos(i*12+u*5),z=.28+sin(i*6.6)*.52;
      if(u>.42&&level>=2){
        let s=(u-.42)/.58,back=level===3&&((type==='intro'&&applied)||(type==='sert'&&!applied)||(!['alpha','sodium','lith','sert','intro'].includes(type)&&i%4===0));
        if(back){
          x=x*(1-s)+1.85*s;y+=s*s*1.84
        }else if(type==='sert'&&applied&&i%2){
          x+=1.36*s;y+=sin(s*PI)*.5
        }else{
          x=x*(1-s)+j*.16*s;y=y*(1-s)-s*.965;
          if(blocked&&s>.51){y+=1.3*(s-.51);x+=(1.2+j)*(s-.51)*2.1}
        }
      }
      item(x,y,z,.099+sin(i)*.012,'gold','glow');
    }
    if(applied&&type==='sert')for(let j=0;j<8;j++)item(1+cos(j*3.1+t*.9)*.95,sin(j*2.16+t)*.55,-.1,.093,'gold','glow');
  }
  if(level>=2&&type==='gaba'){
    const n=applied?9:3;
    for(let i=0;i<n;i++)item(.074*sin(i*3),-.42-((t*.84+i/n)%1)*2.26,.92,.069,'chloride','glow')
  }
  if(type==='sodium'){
    const n=applied?1:6;
    for(let i=0;i<n;i++)item(1.85+.07*sin(i),.48+((t*.67+i/n)%1)*2.16,.94,.06,'chloride','glow')
  }
  if(applied&&type!=='intro'){
    let x=target===1?(type==='gaba'?.48:0):1.84,y=target===1?(type==='gaba'?-1.31:-.86):(lith?2.12:.98);
    x=x*bind+(1-bind)*-.55;y=y*bind+(1-bind)*-.38;
    for(let j=0;j<(lith?3:6);j++){
     let a=j*PI/3+t*.3,rad=lith?.24:.138;item(x+cos(a)*rad,y+sin(a)*rad,.67+sin(j)*.08,.143,'pink','glow')
    }
  }
 }
 const project=(x,y,z)=>{x-=panX;y-=panY;let xx=x*cos(dx)+z*sin(dx),zz=z*cos(dx)-x*sin(dx),yy=y*cos(dy)-zz*sin(dy),z2=zz*cos(dy)+y*sin(dy);
  let s=min(W/6.65,H/5.19)*zoom*dolly*10/(10-z2);return [W*.5+xx*s,H*.5-yy*s,s,z2]};
 function finishTrip(){
  trip=null;panX=0;panY=0;dolly=1;label.hidden=true;host.classList.remove('inTrip');
  const ctl=host.closest('.labShell').querySelector('.flightBtn');
  if(ctl)ctl.lastChild.textContent='Revoir le trajet';
 }
 function track(t){
  if(trip==null)return;
  const f=(t-trip)/6.25;
  if(f>=1)return finishTrip();
  const ease=a=>{a=clamp(a,0,1);return a*a*(3-2*a)};
  const mix=ease(f*6)*ease((1-f)*7),p=ease((f-.13)/.44),u=ease((f-.58)/.27);
  const rec=type==='sert'||type==='intro',stop=type==='intro'?!on:on;
  const block=on&&(type==='block'||type==='multi');
  let x=-1.85+1.85*p,y=1.86-2.85*p,z=.69+.13*sin(f*PI*3);
  let caption=f<.18?'1 · Libération':f<.47?'2 · Traversée de la fente':'3 · Fixation au récepteur';
  if(block){
    y+=.7*p+.46*u;x+=.95*u;
    if(f>.47)caption='3 · Le site est occupé';
  }else if(rec&&f>.58){
    x+=1.84*u;y+=u*(stop?1.39:2.86);z+=.17*sin(PI*u);
    caption=stop?'4 · Le messager reste disponible':'4 · Retour par SERT';
  }else if(f>.61&&type==='gaba')caption=on?'4 · Canal modulé en présence de GABA':'4 · Action du GABA';
  else if(f>.61&&type==='sodium')caption=on?'4 · Moins de glutamate libéré':'4 · Transmission du signal';
  else if(f>.61&&type==='alpha')caption=on?'4 · Frein α2 levé':'4 · Frein α2 préservé';
  else if(f>.61&&type==='lith')caption='4 · Des relais encore étudiés';
  // Donner à voir le trajet. L’interprétation du mécanisme n’est fournie
  // qu’après la prédiction, même en cas de comparaison ou de nouvel essai.
  if(!revealed)caption=f<.18?'1 · Libération':f<.47?'2 · Fente synaptique':f<.61?'3 · Côté récepteur':'4 · Fin du trajet';
  if(label.textContent!==caption)label.textContent=caption;
  item(x,y,z,.176,'gold','tracked');
  panX=x*mix;panY=y*mix;dolly=1+mix*(reduced?.34:1.04);
  dx=mix*.24*sin(PI*2*f);dy=mix*.12*cos(PI*2*f)
 }
 function draw(t){
  if(!W||!H)return;
  g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle='#92faff';g.globalAlpha=.35;
  for(let [x,y,z,r] of dust){let [X,Y,s]=project(x+.14*sin(y+t*.5),y+.26*sin(t*.4+x),z);g.beginPath();g.arc(X,Y,r*s,0,7);g.fill()}
  g.globalAlpha=1;
  let objs=[];anim.length=0;animate(t);track(t);
  // Souligner le trajet que l'étudiant vient de déclencher. Les autres
  // repères restent utilisables. Aucune cible suivante n'est indiquée.
  const part=(t-baseTime)/1.17;
  if((level===1||level===2)&&part>=0&&part<1){
    const u=part*part*(3-2*part);
    const x=level===1?-1.85+1.014*u:-.836+.836*u;
    const y=level===1?1.935-1.42*u:.515-1.478*u;
    item(x,y,.779,.137,'gold','tracked')
  }
  const object=o=>{
    let {x,y,z,r,c,k}=o;
    if(k==='ves'||k==='store'){y+=level===0?.04*sin(3*t):-.17+.06*sin(3*t)}
    if(k==='post'&&level>1&&type==='gaba')x*=1+.19*sin(t*(on?13:5));
    if(k==='relay'&&on)y+=.09*sin(t*4+x*6);
    let [X,Y,s,z2]=project(x,y,z),R=s*r;
    if(X+R<0||Y+R<0||X-R>W||Y-R>H)return;
    const alpha=k==='inside'?.4:k==='inner'?.7:k==='skin'?clamp(.65+z2*.21,.22,.95):1;
    objs.push([X,Y,R,z2,c,alpha,k]);
  };
  geom.forEach(object);anim.forEach(object);objs.sort((a,b)=>a[3]-b[3]);
  for(let [x,y,r,d,c,a,k] of objs){
    if(k==='tracked'){g.strokeStyle='#fff4a8';g.lineWidth=2;g.beginPath();g.arc(x,y,r*1.35,0,2*PI);g.stroke()}
    if(k==='glow'){g.globalAlpha=.14;g.fillStyle=palette[c][1];g.beginPath();g.arc(x,y,r*1.85,0,7);g.fill()}
    g.globalAlpha=a;g.drawImage(tiles[c],x-r,y-r,2*r,2*r);
  }
  g.globalAlpha=1;
  if(level>=2&&!(on&&['block','multi'].includes(type))){
    for(let j=0;j<3;j++){
      const p=project(0,-2.16,.66),u=(t*.85+j/3)%1;
      g.strokeStyle='rgba(95,255,234,'+((1-u)*.74)+')';g.lineWidth=2;g.beginPath();g.ellipse(p[0],p[1]+u*p[2]*.74,p[2]*(.29+u*.88),p[2]*.15,0,0,7);g.stroke();
    }
  }
  if(trip!==null)return;
  coords=positions.map(p=>project(...p));
  coords.forEach(([x,y,r],j)=>{
    const b=buttons[j],rect=b.offsetWidth,direction=j===2?1:-1;
    // Laisser le récepteur, la vésicule et le jeton rose à découvert.
    // Les boutons sont stables à proximité des objets même à 320 px.
    const xc=clamp(x+direction*(rect*.5+Math.max(28,.74*r)),rect/2+5,W-rect/2-5);
    const yc=clamp(y+(j===1?.19:.46)*r,j===1?H*.57:26,j===1?H-27:H*.44);
    b.style.left=xc+'px';b.style.top=yc+'px';
    g.strokeStyle='#c3f4ffae';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.lineTo(xc,yc);g.stroke();
    if(level<3||j===target){g.beginPath();g.strokeStyle=(level===3&&on&&j===target?'#fed071':'#b0e8fbaf');g.lineWidth=2;g.arc(x,y,max(15,r*(.47+.034*sin(3*t))),0,2*PI);g.stroke()}
  });
  if(drag){
   g.strokeStyle='#ffc1dd';g.lineWidth=2;g.setLineDash([5,6]);g.beginPath();g.moveTo(W/2,H-25);g.lineTo(...drag);g.stroke();g.setLineDash([]);
   g.drawImage(tiles.pink,drag[0]-19,drag[1]-19,38,38)
  }
 }
 function tick(now){
   if(!host.isConnected)return;
   frame=requestAnimationFrame(tick);
   if(document.hidden||now-last<(down?16:33))return;
   const dt=min(.08,(now-last)*.001);last=now;
   if(!pause)elapsed+=dt;
   dx+=(rx-dx)*.21;dy+=(ry-dy)*.21;zoom+=(aimZoom-zoom)*.19;
   if(!pause||down||abs(rx-dx)+abs(ry-dy)+abs(aimZoom-zoom)>.0005)draw(elapsed)
 }
 function locate(e){let r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 function pick(x,y){
  let r=host.getBoundingClientRect();
  let distances=coords.map(([X,Y,s],j)=>{
   let rect=buttons[j].getBoundingClientRect(),D=Math.hypot(X-x,Y-y)/max(29,s*.76);
   if(x>=rect.left-r.left-6&&x<rect.right-r.left+6&&y>=rect.top-r.top-6&&y<rect.bottom-r.top+6)return 0;
   return D
  });
  return min(...distances)<1?distances.indexOf(min(...distances)):-1;
 }
 host.addEventListener('pointerdown',e=>{
   if(trip!==null||down||e.target!==canvas&&!chip.contains(e.target))return;
   let [x,y]=locate(e);down={x,y,rx,ry,drug:chip.contains(e.target),id:e.pointerId};
   e.target.setPointerCapture(e.pointerId);
 });
 host.addEventListener('pointermove',e=>{
  if(!down||e.pointerId!==down.id)return;
  let [x,y]=locate(e);
  if(down.drug){drag=[x,y];buttons.forEach((b,j)=>b.classList.toggle('aim',pick(x,y)===j))}
  else{rx=clamp(down.rx+(x-down.x)*.006,-.59,.59);ry=clamp(down.ry+(y-down.y)*.004,-.33,.33)}
  if(pause)draw(elapsed)
 });
 function release(e){
  if(!down||e.pointerId!==down.id)return;
  let [x,y]=locate(e),tap=Math.hypot(down.x-x,down.y-y)<8,drug=down.drug;
  down=null;drag=null;buttons.forEach(b=>b.classList.remove('aim'));
  if(e.type==='pointerup'&&(tap||drug)){let n=pick(x,y);if(n>=0)move(n);else if(drug)move(-1)}
  if(pause)draw(elapsed)
 }
 host.addEventListener('pointerup',release);host.addEventListener('pointercancel',release);
 function preference(){
  reduced=motion.matches;
  if(reduced){
    if(trip!==null)finishTrip();
    pause=true;elapsed=baseTime+1.3;draw(elapsed);
    playback?.(pause)
  }
 }
 motion.addEventListener?.('change',preference);
 frame=requestAnimationFrame(tick);
 return {
  set(stage,active,won=false){
    const change=stage!==level||active!==on;
    revealed=won;
    if(trip!==null)finishTrip();
    if(change)baseTime=elapsed;
    level=stage;on=active;
    if(pause)elapsed=baseTime+1.3;
    if(stage===3&&change&&!pause&&!reduced&&!won)return this.camera('travel');
    draw(elapsed);return pause
  },
  camera(cmd){
   if(cmd!=='pause'&&cmd!=='travel'&&trip!==null)finishTrip();
   if(cmd==='travel'){
    if(trip!==null)finishTrip();
    else{
     trip=elapsed;label.hidden=false;host.classList.add('inTrip');pause=false;
     dx=rx=0;dy=ry=.04;zoom=aimZoom=1;
     host.closest('.labShell').querySelector('.flightBtn').lastChild.textContent='Vue d’ensemble'
    }
   }
   if(cmd==='reset'){rx=0;ry=.04;aimZoom=1}
   if(cmd==='near')aimZoom=min(1.32,aimZoom+.14);
   if(cmd==='far')aimZoom=max(.75,aimZoom-.14);
   if(cmd==='rotate')rx=rx>.25?-.38:rx+.38;
   if(cmd==='pause')pause=!pause;
   draw(elapsed);return pause
  },
  dispose(){cancelAnimationFrame(frame);ro.disconnect();motion.removeEventListener?.('change',preference)}
 }
}
