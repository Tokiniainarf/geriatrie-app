// Les signes sont liés aux observations du scénario. Aucun seuil diagnostique
// n'est déduit du visage, des sueurs ou d'une animation.
import {Vector3,MathUtils} from 'three';
import {appuiMain} from './appuis.js';
const H=MathUtils.smoothstep,V=(...a)=>new Vector3(...a),{sin,cos}=Math;
export function comparaison(id,step,spot){
 return id==='comfort'&&step===0&&['head','arms','talk'].includes(spot)||
        id==='agitation'&&step===1&&['head','hip','talk'].includes(spot)
}
export function signes(o){
 const soins=o.story==='comfort',avantRepas=o.story==='low';
 const observe=o.examMode==='observed'&&comparaison(o.story,o.storyStep,o.procedure);
 const rappel=!o.round?.answered&&o.round?.indice;
 const film=o.signalFrame!=null;
 const u=o.still?.54:o.signalFrame??0;
 const sueur=o.round?rappel==='sueur':o.pt.sweat.some(s=>s.visible);
 const temps=o.still?0:film?u*4.7:o.age;
 const a=o.still?1.87:o.age;
 const contraction=H(a,.63,1.51)*(1-H(a,2.49,3.713));
 let crispation=0,protection=0;
 if(soins&&film){
  crispation=H(u,.096,.374)*(1-H(u,.597,.971));
  protection=H(u,.208,.549)*(1-H(u,.646,1))
 }
 else if(observe||rappel==='soin')protection=crispation=contraction;
 else if(rappel==='visage')crispation=.89*contraction;
 const agitee=o.story==='agitation';
 const cherche=agitee&&film;
 const mains=sueur&&(avantRepas||o.story==='sugar')&&(!o.shot||film||o.shot.spot==='skin')
    ?film?H(u,.13,.551)*(1-.61*H(u,.727,1)):o.still?.66:.51:0;
 const hanche=agitee&&observe;
 return {temps,crispation,sueur,mains,protection,hanche,cherche,u,film,
   observe:observe||rappel==='soin'||film&&(soins||avantRepas),consultation:rappel}
}
export function reaction(b,h,signal,still,alite){
 const {protection:p,mains:m,temps:t}=signal;
 if(signal.cherche){
   const f=signal.u,regard=sin(3.5*Math.PI*f);
   b.Head.rotation.set(-.017+.093*regard,.531*regard,-.04*regard);
   b.Spine.rotation.y=.118*regard;
   b.Chest.rotation.y=.081*regard;
   for(let j=0;j<2;j++){
    const s=j?1:-1,k=(f-(j?.57:.14))*3.8;
    const push=still?.84:sin(Math.PI*MathUtils.clamp(k,0,1))**2;
    b['Clavicle'+(j?'L':'R')].rotation.y=-s*.18*push;
    appuiMain(b,j,h,V(s*(.381+.066*push),.28+.552*push,.45+.25*push),V(-s*.55+.08,.015+.42*push,.87),V(-s*.21,-1+.56*push,.56*push),.18-.091*push,.21,.65)
   }
   return
 }
 if(!p&&!m&&!signal.observe)return;
 // Le regard devance la main. Le tronc accompagne la protection puis
 // se redresse. Une pause fige toutes les composantes, respiration incluse.
 const f=signal.u,actif=!still&&signal.film;
 const c0=signal.crispation;
 const air=still?0:sin(t*1.78-.9),penche=actif?sin(Math.PI*f):0;
 const attention=actif?sin(Math.PI*2.23*f-.86):0;
 b.Pelvis.rotation.y+=.032*attention-.035*p;
 b.Spine.rotation.x+=.056*p+.067*c0+.029*penche+.018*air-.044*m;
 b.Spine2.rotation.y-=.088*p+.023*attention;
 b.Chest.rotation.z-=.067*p+.017*attention;
 b.Chest.rotation.x+=.023*air+.02*penche;
 b.Neck.rotation.z+=.103*p-.017*air;
 b.Neck.rotation.x+=.042*attention+.022*air;
 const regarde=actif?(signal.sueur?-.15+.25*H(f,.058,.347)-.093*H(f,.54,.91):.137-.285*H(f,0,.273)+.242*H(f,.615,1)):0;
 b.Head.rotation.set(.078+.129*c0+.083*m+.044*attention-.029*air,-.135*p+regarde,.038*p+.051*attention);
 for(let j=0;j<2;j++){
   const L=j?'L':'R',s=j?1:-1;
   const c=j?p:p*.155;
   // Les bras ne démarrent pas en miroir. Un fin tremblement postural,
   // irrégulier et de faible amplitude, n'apparaît qu'à l'extension.
   const reach=actif&&signal.sueur?H(f,.118+.077*j,.514+.092*j)*(1-(j?.435:.724)*H(f,.715+.068*j,1)):m;
   const phase=2*Math.PI*(5.72+.369*j)*t+1.26*j+.3*sin(6.23*t+j);
   const tremble=still?0:reach*(.821+.176*sin(t*4.15+1.2*j));
   const wobble=tremble*(sin(phase)+.28*cos(1.34*phase));
   const elevation=sin(Math.PI*reach);
   const grip=.11+.415*c-.075*reach;
   b['Clavicle'+L].rotation.set(-.04*c-.022*air,-s*(.214*c+.115*reach),s*(.167*c+.062*reach+.029*air));
   const start=alite?.296:.224;
   const hip=signal.hanche?c:0;
   const goal=V(s*(.384-.323*c-(j?.082:.118)*reach+.007*wobble+.228*hip+.036*elevation),
    start+.277*c+(.407-.059*j)*reach+.0111*wobble-.244*hip+.129*sin(Math.PI*hip)+.05*elevation+.018*c*air,
    .462-.066*c+.309*reach+.006*cos(phase)*tremble-.134*hip+.029*elevation);
   const dir=V(-s*(.63+.29*c-.438*reach),.022+.244*c-.034*reach-.48*hip+.081*elevation,.865-.737*c+.345*hip+.066*reach);
   const palm=V(-s*(.22+.19*reach+.087*air),-1+.91*c-.92*hip,-.025-.98*c+.72*hip+.142*elevation);
   appuiMain(b,j,h,goal,dir,palm,grip-.29*hip,.11+.46*c,.61+.14*elevation);
   b['Wrist'+L].rotation.x+=.061*wobble-.042*elevation;
   b['Wrist'+L].rotation.z+=.034*tremble*cos(phase)+s*.049*penche;
   for(const [k,d] of ['Index','Middle','Ring','Little'].entries()){
    const relache=actif?sin(t*2.74-.311*k+.46*j):0;
    const fin=(.015+.009*k)*tremble*sin(phase+.391*k);
    b[d+'1'+L].rotation.y+=s*(k-1.42)*(.041*reach+.021*c);
    b[d+'1'+L].rotation.z-=s*(.031*relache+fin+.035*k*c);
    b[d+'2'+L].rotation.z-=s*(fin+.064*relache+.04*c)
   }
   b['Thumb1'+L].rotation.y-=s*(.27*reach+.135*c+.039*air)
 }
}
// Repères en millièmes de stature dans la peau au repos. Les reflets restent
// attachés au front et aux tempes quelles que soient la pose et la caméra.
export function peau(shader,key,sueur,temps,crispation,veste,fermeture){
 const woman=key==='elise';
 Object.assign(shader.uniforms,{sueur,tempsSigne:temps,crispation,veste,fermeture});
 shader.vertexShader='varying vec3 peauRepos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npeauRepos=position*1000.;');
 shader.fragmentShader=(
   'varying vec3 peauRepos; uniform float sueur, tempsSigne, crispation, fermeture;uniform vec3 veste;\n'+
   'vec2 goutte(vec2 q,float r){vec2 d=q/vec2(r,r*1.42);float a=1.-smoothstep(.72,1.08,length(d));float gl=1.-smoothstep(.008,.225,dot(d-vec2(-.26,.32),d-vec2(-.26,.32)));return vec2(a,gl+.18*a*(1.-smoothstep(.08,.38,abs(d.y+.56))));}\n'+shader.fragmentShader
 ).replace('#include <color_fragment>','#include <color_fragment>\n'+
  'if(veste.x>0. && peauRepos.y>442. && peauRepos.y<831.){vec3 c=diffuseColor.rgb;float masque=smoothstep(.08,.255,c.r-c.g)*smoothstep(.032,.119,c.r-c.b)*(1.-smoothstep(789.,831.,peauRepos.y))*smoothstep(443.,461.,peauRepos.y);diffuseColor.rgb=mix(c,veste*dot(c,vec3(.385,.41,.205)),masque);}\n'+
  'if(peauRepos.y>846. && peauRepos.z>6.){\n'+
  'vec2 f=peauRepos.xy-vec2('+(woman?'-1.,917.':'2.,914.')+');\n'+
  'if(fermeture>.025 && abs(f.y)<11. && peauRepos.z>32.){float q=abs(f.x)-20.;float bord=0.022*q*q-1.6;float d=length(vec2(q*.079,(f.y+.5)*.136));float m=(1.-smoothstep(.76,1.1,d))*smoothstep(.16,.88,fermeture);vec3 paupiere=vec3(.46,.22,.134)*(.90+.08*cos(f.y*.38));float ligne=1.-smoothstep(.37,1.13,abs(f.y-bord));diffuseColor.rgb=mix(diffuseColor.rgb,paupiere*(1.-.86*ligne),m);}' +
  'if(sueur>1.5 && f.y< -43. && f.y> -67.){vec2 n=goutte(f-vec2(-13.,-52.-4.*sin(tempsSigne)),2.)+goutte(f-vec2(11.,-57.),1.92);diffuseColor.rgb+=vec3(.74,.82,.86)*n.y*.327;}\n'+
  'if(sueur>0. && f.y> -38.){\n'+
  'float a=smoothstep(.04,1.,tempsSigne*.196),b=smoothstep(.11,.97,tempsSigne*.211);\n'+
  'vec2 e=goutte(f-vec2(-9.4,32.-6.*a),1.27)+goutte(f-vec2(16.8,29.-7.*b),1.21)+goutte(f-vec2(5.,24.),.78)+goutte(f-vec2(-25.,21.),1.08);\n'+
  'e+=goutte(f-vec2(-38.-3.2*a,21.-47.*a),1.9)+goutte(f-vec2(37.+2.*b,24.-36.*b),1.72)+goutte(f-vec2(32.,-9.-9.*b),1.12);\n'+
  'float piste=(1.-smoothstep(.08,1.24,abs(f.x+38.+3.2*clamp((21.-f.y)/47.,0.,1.))))*smoothstep(19.-47.*a,21.-47.*a,f.y)*(1.-smoothstep(13.,23.,f.y));\n'+
  'piste+=(1.-smoothstep(.08,.98,abs(f.x-37.-2.*clamp((24.-f.y)/36.,0.,1.))))*smoothstep(22.-36.*b,24.-36.*b,f.y)*(1.-smoothstep(16.,26.,f.y));\n'+
  'float grain=fract(sin(dot(floor(f*.91),vec2(15.17,13.43)))*472.5);\n'+
  'float humide=exp(-pow(abs(f.y-25.)*.069,2.))*exp(-pow(abs(f.x)*.032,2.));\n'+
  'float lueur=humide*(.54+.34*cos(f.x*.21+.08*f.y)+.93*pow(grain,6.));\n'+
  'diffuseColor.rgb=diffuseColor.rgb*(1.-.16*e.x-.06*humide)+vec3(1.,.945,.851)*(e.y*.385+piste*.059+lueur*.117);\n'+
  '}\n'+
  'if(crispation>0.){float q=abs(f.x)-20.;float front=exp(-pow(abs(f.y-21.-.18*abs(q))*.68,2.)-pow(abs(q)*.062,2.));float ride=exp(-pow(abs(abs(f.x)-4.-.113*(f.y-13.))*.61,2.)-pow(abs(f.y-15.)*.12,2.));\n'+
  'diffuseColor.rgb*=1.-crispation*(.23*front+.32*ride);}\n'+
  '}').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+
  'if(sueur>0. && peauRepos.z>16. && peauRepos.y>876.){float q0=(peauRepos.y-940.)/16.;float q1=(abs(peauRepos.x)-37.)/9.;float filmEau=max(exp(-q0*q0),.78*exp(-q1*q1));roughnessFactor=mix(roughnessFactor,.24,filmEau*.79);}')
}
