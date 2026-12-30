// All locations are in the local, pre-deformation coordinates of the CC0 head.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import man from './marcel.json' with {type:'json'};
const {sin,cos,PI,max,min,abs,exp}=Math,gauss=(x,w)=>exp(-((x/w)**2)),V=(...a)=>new T.Vector3(...a);
const mix=(a,b,u)=>new T.Color(a).lerp(new T.Color(b),u);
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
function attach(root,g,m){
 const o=new T.Mesh(g,m);root.add(o);o.castShadow=true;o.receiveShadow=true;return o
}
function path(points,width,segments=32,closed=false){
 return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p)),closed),segments,width,6,closed)
}
function wire(root,paths,color){
 const g=mergeGeometries(paths);paths.forEach(p=>p.dispose());
 return attach(root,g,new T.MeshStandardMaterial({color,roughness:.79}))
}
function lines(mat,body){
 mat.onBeforeCompile=s=>{
  const vary='varying vec3 vp;\n';
  s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvp=position;');
  s.fragmentShader=vary+'float bell(float x){return exp(-x*x);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+body)
 };
 mat.customProgramCacheKey=()=>body.slice(0,64);
}
function scalp(root,color,index,wideShot){
 const {n,m,center,radius}=man.scalp,raw=new Uint16Array(Uint8Array.from(atob(radius),s=>s.charCodeAt(0)).buffer);
 const theta=2*PI;
 const get=(i,j)=>raw[min(m-1,j)*n+(i+n)%n]/10000;
 const read=(x,y)=>{
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
  return (1-v)*((1-u)*get(i,j)+u*get(i+1,j))+v*((1-u)*get(i,j+1)+u*get(i+1,j+1))
 };
 const wide=wideShot?72:176,high=wideShot?23:46,p=[],col=[],f=[];
 const tone=mix(color,0x8a8380,.42);
 for(let j=0;j<=high;j++){
  let h=j/high;
  for(let i=0;i<wide;i++){
   let a=theta*i/wide,aa=Math.acos(cos(a));
   const short=index===17||index===5||index===9;const edge=1.024-(short?.654*gauss(aa,.712)+.12*gauss(aa-.75,.25):0)+(.169+.014*(index%5))*gauss(aa-.603,.294)+.167*smooth(.54,1.03,aa)+.534*smooth(.85,1.27,aa)+.175*gauss(aa-1.165,.097)+.568*smooth(1.68,2.58,aa)+.057*sin(3*a+.32)+.023*sin(7*a)+.012*cos(a*23);
   let b=h*edge,r=read(i*n/wide,b*(m-1)/2.79);
   let x=sin(b)*sin(a),y=cos(b),z=sin(b)*cos(a);
   const pomade=gauss(x+.22,.577)*gauss(z-.42,.627)*smooth(.06,.51,y);
   const part=gauss(x-.37+.082*cos(z*4),.044)*smooth(-.12,.21,z);
   let flow=(.516*sin(z*3.+x)+2.78*x-1.076*z+.224*sin(x*8.-z*4.))*5.619;
   const locks=.61*sin(2.17*flow)+.47*cos(1.02*flow)+.26*sin(3.6*flow);
   let lift=.057+.13*pomade-.022*part+.059*smooth(.1,.86,y)+(.016+pomade*.024)*locks;
   const edgeMix=smooth(.847,.985,h);
   if(short)lift*=.49;r+=lift*(1.-edgeMix*.71)-.13*smooth(.966,1,h);
   const strand=1.+.124*locks+.034*sin(9.313*flow);
   const light=(.783-.179*edgeMix+.21*pomade-.353*part+.078*cos(a*5)*h-.22*(1.-smooth(-.61,.51,y)))*strand;
   p.push(center[0]+r*x-.053*pomade,center[1]+r*y,center[2]+r*z+.042*pomade);
   col.push(tone.r*light,tone.g*light,tone.b*light);
   if(j){
    const A=(j-1)*wide+i,B=(j-1)*wide+(i+1)%wide;
    f.push(A,A+wide,B,B,A+wide,B+wide)
   }
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(f);g.computeVertexNormals();
 const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.73});
 lines(material,`float h=vp.y-8.21;
 float f=vp.x*.86+sin(vp.z*2.73+.3)*.27-.537*h+.046*sin(8.*vp.x+2.53*h);
 float fibre=.7*sin(f*219.+sin(h*23.))+.21*sin(673.*f+3.*vp.z)+.6*sin(f*88.55);
 float fade=1.-smoothstep(.003,.024,fwidth(f));
 diffuseColor.rgb*=1.+.126*fibre*fade+.046*sin(f*28.);`);
 return attach(root,g,material)
}
function glassesFrame(face){
 const all=[];
 for(const sign of [-1,1]){
  const ring=Array.from({length:44},(_,n)=>{
   const a=n*2*PI/44,u=Math.sign(cos(a))*Math.pow(abs(cos(a)),.696),v=Math.sign(sin(a))*Math.pow(abs(sin(a)),.786);
   return [sign*(.438+.315*u),7.877+.207*v,1.611-.085*u-.037*u*u]
  });
  all.push(path(ring,.017,52,true));
  all.push(path([[sign*.754,7.947,1.501],[sign*.829,7.954,1.347],[sign*.91,7.946,.868],[sign*.957,7.95,.591],[sign*.949,7.823,.361]],.015))
 }
 all.push(path([[-.13,7.944,1.654],[0,7.991,1.702],[.13,7.944,1.654]],.018));
 return wire(face,all,0x52403c)
}
function eye(face,s,index,wideShot){
 const iris=new T.MeshBasicMaterial();
 const gaze=new T.Vector2(),light=new T.Vector2(1,0);
 iris.onBeforeCompile=shader=>{
  shader.uniforms.gaze={value:gaze};shader.uniforms.clinical={value:light};
  shader.vertexShader='varying vec3 orbit;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\norbit=position;');
  shader.fragmentShader='varying vec3 orbit;\nuniform vec2 gaze;uniform vec2 clinical;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 v=orbit.xy-gaze;
    float d=length(v);
    float a=atan(v.y,v.x);
    float ray=.5+.32*cos(a*21.+sin(2.*a)+d*5.)+.14*sin(a*33.-d*4.);
    vec3 sclera=mix(vec3(.725,.674,.599),vec3(.42,.225,.217),smoothstep(.41,1.03,length(orbit.xy)));
    vec3 iris=mix(vec3(.036,.012,.009),vec3(.22,.094,.029),ray*smoothstep(.23,.34,d));
    iris=mix(iris,vec3(.009,.004,.006),smoothstep(.336,.399,d));
    iris=mix(vec3(.005,.004,.007),iris,smoothstep(.21,.249,d/clinical.x));
    vec3 eye=mix(iris,sclera,smoothstep(.392,.442,d));
    eye*=1.-smoothstep(-.16,.26,orbit.y)*.47;
    eye+=vec3(.787,.838,.892)*(1.-smoothstep(.046,.097,length(v-vec2(-.123,.082))));
    eye+=vec3(.46,.55,.63)*(1.-smoothstep(.014,.041,length(v-vec2(.159,-.122))));
    float bellSpot=1.-smoothstep(.013,.084,length(v-vec2(.23,.087)));
    float torch=clinical.y*(1.-smoothstep(.18,.99,d));
    eye+=vec3(.75,.62,.355)*torch*(.003+.086*smoothstep(.24*clinical.x,.3*clinical.x,d)+.94*bellSpot);
    diffuseColor.rgb=eye;
  `)
 };
 const eye=attach(face,new T.SphereGeometry(1,wideShot?14:32,wideShot?10:22),iris);
 eye.scale.set(.217,.221,.205);eye.position.set(s*.388,7.927,1.271);eye.castShadow=false;
 return (blink,dx,dy,pt)=>{
  const j=s<0?0:1;
  const factor=pt?.pupils[j].scale.x/.052;
  light.set(factor?factor>1?1.425*factor:factor:1,pt?.lights[j].visible?1:0);
  gaze.set(dx-.043*s,dy);eye.position.z=1.271-.019*blink;eye.visible=blink<.984
 }
}
function brows(face,s,hair,wideShot){
 const all=[];
 for(let j=0;j<16;j+=wideShot?3:1){
  const t=j/15,q=[];
  for(let k=0;k<=16;k++){
   const u=k/16;let x=.155+.541*u+.026*t+.008*sin(j*1.9);
   let y=8.108+.084*sin((u+.027)*PI)-.053*u+.074*t*(1.-.62*u)+.012*cos(t*13+u*5.);
   let z=1.639-.077*x-.45*x*x+.017*sin(1.2*u*PI)+.008*cos(j*3+u);
   q.push([s*x,y,z])
  }
  all.push(path(q,(wideShot?.016:.009)+.009*sin(t*PI),wideShot?9:18))
 }
 const m=wire(face,all,mix(hair,0x413336,.69));return m
}
// Les deux embouts reposent aux narines, le tube est solidaire de la tête.
function oxygenLines(face){
 const lines=[path([[-.188,7.306,1.642],[0,7.298,1.662],[.188,7.306,1.642]],.04)];
 for(const s of [-1,1]){
  lines.push(path([[s*.113,7.304,1.657],[s*.115,7.363,1.647],[s*.111,7.389,1.621]],.026,12));
  lines.push(path([[s*.174,7.321,1.646],[s*.417,7.399,1.514],[s*.649,7.607,1.391],[s*.814,7.767,1.193],[s*.913,7.898,.813],[s*.968,7.918,.431],[s*.977,7.72,.319],[s*.933,7.147,.359],[s*.581,6.596,.916],[s*.189,6.191,1.267],[0,6.097,1.286]],.024,68));
 }
 lines.push(path([[0,6.097,1.286],[-.163,5.791,1.323],[-.684,5.383,1.462],[-1.621,4.84,1.61],[-2.137,4.3,1.267],[-2.783,3.512,1.159],[-3.135,2.674,1.332],[-3.544,1.336,1.252],[-3.885,-.19,.873],[-4.167,-1.343,.216]],.033,52));
 return wire(face,lines,0x89e1dc)
}
export function portrait(face,{skin,hair,glasses,index,bare,material,map,wideShot=false}){
 const hairdo=scalp(face,hair,index,wideShot);
 const eyes=[eye(face,-1,index,wideShot),eye(face,1,index,wideShot)],brow=[brows(face,-1,hair,wideShot),brows(face,1,hair,wideShot)];
 const oxygen=index===11?oxygenLines(face):null;if(oxygen)oxygen.visible=false;
 const specs=glasses?glassesFrame(face):null;
 // Pore and crease modulation is stable in the rest mesh when the face animates.
 lines(material,`float cheekX=abs(vp.x),yy=vp.y;
 float faceFront=smoothstep(1.067,1.37,vp.z)*smoothstep(6.63,7.02,yy);
 float slope=yy+.128*cheekX*cheekX+.007*cos(vp.x*12.);
 float wrinkles=.23*bell((slope-8.31)/.009)+.17*bell((slope-8.423)/.008)+.136*bell((slope-8.537)/.009);
 wrinkles*=bell(cheekX/.553);
 float d=cheekX-.494;
 wrinkles+=.122*(bell((yy-7.872+.33*d)/.009)+bell((yy-7.91+.002*d)/.009)+bell((yy-7.84+.582*d)/.007))*bell((d-.159)/.118);
 wrinkles+=.16*bell((yy-7.758-(cheekX-.382)*(cheekX-.382)*1.89)/.012)*bell((cheekX-.377)/.17);
 wrinkles+=.18*bell((cheekX-.223-.214*smoothstep(7.38,7.02,yy))/.019)*bell((yy-7.244)/.202);
 float detail=1.-smoothstep(.007,.038,fwidth(vp.x)+fwidth(vp.y));
 diffuseColor.rgb*=1.-wrinkles*faceFront*(.34+.66*detail);
 float grain=(sin(vp.x*192.+cos(yy*63.))*sin(yy*153.+sin(vp.z*89.)))*.026;
 diffuseColor.rgb*=1.+grain*detail;
 `.replace('smoothstep(7.38,7.02,yy)','(1.-smoothstep(7.02,7.38,yy))'));
 const target=bare.morphTargetInfluences;
 function animate(blink,dx,dy,express,speak,pt){
  eyes.forEach(f=>f(blink,dx,dy,pt));
  target[0]=blink;target[1]=speak;target[2]=express;
  brow.forEach((b,i)=>{b.position.y=.044*express+.003*dx*(i?1:-1)});
  map.jaw.rotation.x=.058*speak
 }
 function react({blink,smile,spoken,t,dg,cue}){
  animate(min(1,blink),dg*7,0,smile,spoken?.46+.37*sin(16*t):0)
 }
 function articulate({spoken,still,lying,age,t,pt,mood,examine,air}){
  const close=1.-T.MathUtils.clamp(pt.eyelids[0].scale.y,0,1);
  const syllable=spoken?.18+.514*abs(sin(t*11.74))+.283*sin(22.2*t):0;
  const q=still?0:Math.max(0,syllable)*(1.-smooth(4.03,4.6,age));
  animate(close,examine?0:-.008+.038*cos(.73*t),examine?0:.044,lying||mood?-.43:spoken?.48:.2,air?Math.max(q,.18+.12*sin(2*t)):q,pt)
 }
 return {react,articulate,specs,oxygen}
}
