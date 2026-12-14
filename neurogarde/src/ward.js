import {createActivity} from './bedside-play.js';
import {poseSign} from './signs.js';
let activity,lastTrace=-1,film=null;
import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const pi=Math.PI,sin=Math.sin,cos=Math.cos,vec=(...p)=>new T.Vector3(...p),clamp=T.MathUtils.clamp;
const room=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,65);
const canvas=document.querySelector('#world'), view=document.querySelector('#view');
let rnd=897;function rand(){rnd=(rnd*16807)%2147483647;return rnd/2147483647}
let engine,staticRoom,pt,monitor,screenMap,screenTex,lastDraw=0,current=0,vitals=[94,142,82,97,37.1],mood='agité',drug,drugBase;
const materials=new Map(),geos=new Map(),white=0xf9fcff,ivory=0xfffaf0,gray=0x94b0cb,metal=0xa4bace,aqua=0x1fb8b4,navy=0x203651,teal=0x007e89,wood=0xf2bc83;
function material(c){if(c.isMaterial)return c;if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));return materials.get(c)}
function geo(key,f){if(!geos.has(key))geos.set(key,f());return geos.get(key)}
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,x,y,z)=>add(p,new T.Group(),x,y,z);
function mesh(p,g,c,x,y,z){let o=add(p,new T.Mesh(g,material(c)),x,y,z);o.castShadow=!o.material.transparent&&!o.material.isMeshBasicMaterial;o.receiveShadow=!o.material.transparent;return o}
function box(p,c,x,y,z,w,h,d,r=0){let s=mesh(p,geo('b'+[w,h,d,r],()=>r?new RoundedBoxGeometry(w,h,d,r<.06?1:3,r):new T.BoxGeometry(w,h,d)),c,x,y,z);return s}
function ball(p,c,x,y,z,w,h=w,d=w,seg=20){let s=mesh(p,geo('s'+seg,()=>new T.SphereGeometry(1,seg,Math.round(seg*.7))),c,x,y,z);s.scale.set(w,h,d);return s}
function cyl(p,c,x,y,z,r,h,r2=r){let o=mesh(p,geo('y'+[r,h,r2],()=>new T.CylinderGeometry(r,r2,h,24)),c,x,y,z);return o}
function ring(p,c,x,y,z,r,th){return mesh(p,geo('r'+[r,th],()=>new T.TorusGeometry(r,th,8,36)),c,x,y,z)}
function pipe(p,c,points,r=.025){let curve=new T.CatmullRomCurve3(points.map(v=>vec(...v)));return mesh(p,new T.TubeGeometry(curve,Math.max(8,points.length*4),r,8,false),c,0,0,0)}
function rod(p,c,a,b,r=.04){let A=vec(...a),B=vec(...b),M=A.clone().lerp(B,.5),o=cyl(p,c,...M.toArray(),r,A.distanceTo(B));o.quaternion.setFromUnitVectors(vec(0,1,0),B.sub(A).normalize());return o}
function paint(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;let g=c.getContext('2d',{willReadFrequently:true});draw(g,w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshBasicMaterial({map:t})}
function plane(p,c,x,y,z,w,h){return mesh(p,geo('p'+[w,h],()=>new T.PlaneGeometry(w,h)),c,x,y,z)}
let shadow=paint(96,96,g=>{let grad=g.createRadialGradient(48,48,0,48,48,48);grad.addColorStop(0,'rgba(27,44,74,.85)');grad.addColorStop(.55,'rgba(48,61,97,.37)');grad.addColorStop(1,'rgba(55,74,116,0)');g.fillStyle=grad;g.fillRect(0,0,96,96)});
function shade(p,x,y,z,w,h,alpha=.4,wall=false){let s=shadow.clone();s.transparent=true;s.depthWrite=false;s.opacity=alpha;let o=plane(p,s,x,y,z,w,h);if(!wall)o.rotation.x=-pi/2;return o}
function label(p,txt,c,x,y,z,w,h){return plane(p,paint(512,128,(g,W,H)=>{g.fillStyle=c;g.fillRect(0,0,W,H);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='800 95px Arial';g.fillText(txt,256,68,470)}),x,y,z,w,h)}
function garden(p,x,y,z,s=1){
 const pot=group(p,x,y,z);pot.scale.setScalar(s);
 shade(pot,0,.005,0,.75,.49,.6);cyl(pot,ivory,0,.17,0,.235,.34,.17);cyl(pot,0xe39c69,0,.075,0,.2,.04,.196);cyl(pot,0x684343,0,.343,0,.208,.012);
 for(let i=0;i<15;i++){let a=i*2.39,b=.35+rand()*.84,d=.08+rand()*.12;let l=group(pot,0,.34,0);l.rotation.y=a;
 let stem=group(l,0,0,0);stem.rotation.z=-b;let size=.22+rand()*.18;
 let leaf=ball(stem,[0x57b975,0x188971,0x8bcf6c,0x329e71][i%4],0,size+.09,0,d*.52,size,.045,12);leaf.rotation.y=.6;rod(stem,0x3e9b5b,[0,0,0],[0,size+.1,0],.014)}
}
function surroundings(p){
 room.background=new T.Color(0xc9eeff);room.fog=new T.Fog(0xd9f4ff,10,26);
 box(p,0xc1dbdd,0,-.11,1,34,.2,28);for(let i=-6;i<8;i++){box(p,0xcde3e5,i*1.25,0,2,.009,.006,15);box(p,0xcde3e5,0,0,i*1.25,23,.006,.009)}
 let z=-2.24;
 for(const [a,w,y,h] of [[4.5,12,4,10],[-8.75,6,4,10],[-3.625,4.25,.57,1.14],[-3.625,4.25,6,3]]){
 box(p,0xe8f5f7,a,y,z,w,h,.22)}
 for(let [a,w] of [[4.5,12],[-8.75,6]]){
 box(p,0x92d6d2,a,.8,z+.118,w,1.6,.02);box(p,0x7ababf,a,1.58,z+.16,w,.055,.08);box(p,white,a,1.65,z+.168,w,.085,.1,.02)}
 box(p,0x9bd5d3,-3.625,.565,z+.119,4.25,1.13,.03);box(p,0x6199a7,0,.08,z+.157,25,.16,.12);
 // Window and the trees beyond it
 const window=group(p,-3.625,2.80,z+.15);
 for(let i of [-1,0,1])box(window,white,i*2.12,0,0,.09,3.55,.19,.015);
 for(let i of [-1,1])box(window,white,0,i*1.69,0,4.38,.13,.2,.02);
 box(window,white,0,.64,0,4.3,.07,.07);box(window,ivory,0,-1.69,.09,4.75,.12,.52,.034);
 let sk=paint(32,512,(g,w,h)=>{let l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#52beef');l.addColorStop(.66,'#c7f5ff');l.addColorStop(1,'#fdffff');g.fillStyle=l;g.fillRect(0,0,w,h)});
 plane(p,sk,-6,2,-10,28,12);
 for(let i=0;i<21;i++){let x=-13+i*.65, h=1+rand()*2.2;box(p,[0xadd7eb,0xe9f7fe,0x88cce4][i%3],x,h*.5,-7,.6,h,.6,.025);for(let j=0;j<3;j++)box(p,0x91c5da,x,h-.18-j*.29,-6.69,.35,.1,.02)}
 for(let i=0;i<55;i++){let r=.38+rand()*.6;ball(p,[0x72c886,0x88d984,0x57bc9a,0xbce988][i%4],-9+rand()*8,rand()*1.55,-4-rand()*1.4,r,r*1.2,r,12)}
 for(let i=0;i<2;i++){let c=group(p,i?-1.57:-5.72,0,z+.46);
 for(let j=0;j<6;j++){let obj=box(c,j%2?0x67c9cd:0x84dddc,(j-2.5)*.136,2.66,.08*cos(pi*j),.21,4.23,.19,.094);obj.castShadow=false}
 box(c,0x4caeb7,0,1.98,.02,.94,.18,.39,.07)}
 garden(p,-3.24,1.18,-1.96,.89);
 // Artwork
 let art=group(p,2.05,3.05,z+.19);shade(art,0,-.05,-.072,2.68,1.93,.44,true);
 box(art,0xd19361,0,0,0,1.72,1.27,.1,.028);box(art,ivory,0,0,.054,1.65,1.2,.03);
 plane(art,paint(500,350,(g,w,h)=>{g.fillStyle='#8cdbed';g.fillRect(0,0,w,h);g.fillStyle='#ffdf86';g.beginPath();g.arc(325,110,66,0,2*pi);g.fill();['#72bbcd','#398ea3','#126b79','#50c191'].forEach((a,i)=>{g.fillStyle=a;g.beginPath();g.moveTo(0,h);for(let j=0;j<510;j++)g.lineTo(j,160+i*43+sin(j*.012+i*2.8)*47+15*cos(j*.023+i*1.8));g.lineTo(w,h);g.fill()})}),0,0,.071,1.47,1.025)
 let cl=group(p,.54,3.87,z+.205);shade(cl,0,-.045,-.09,1.14,1.1,.42,true);
 cyl(cl,0x2d687e,0,0,0,.4,.11).rotation.x=pi/2;cyl(cl,white,0,0,.062,.36,.025).rotation.x=pi/2;
 for(let i=0;i<12;i++){let a=pi*i/6;box(cl,navy,.303*sin(a),.303*cos(a),.079,.016,i%3?.035:.057,.01).rotation.z=-a}
 rod(cl,navy,[0,0,.104],[-.186,.099,.104],.022);rod(cl,navy,[0,0,.104],[.16,.205,.104],.015);ball(cl,0xfd845e,0,0,.11,.036);
 // oxygen, call station and service rail
 let cab=group(p,0,2.21,z+.25);
 box(cab,0x9cbacb,0,0,0,2.8,.4,.08,.04);box(cab,white,0,.033,.055,2.82,.38,.105,.04);
 box(cab,0xacc5cf,0,-.094,.12,2.73,.019,.02);
 for(let i=0;i<6;i++){let x=-1.16+i*.455;box(cab,0xe1ecf3,x,.065,.114,.252,.214,.044,.02);cyl(cab,[0xf1ad4f,0x2db5a8,navy,white,white,0xf48276][i],x,.066,.148,.081,.05).rotation.x=pi/2;ball(cab,0x728498,x,.065,.18,.035,.035,.009)}
 box(p,0xc7dce5,0,3.08,-2,2.09,.15,.28,.05);box(p,0xfffcde,0,3.025,-1.935,2.04,.071,.21,.03);
 for(let x of [-1.79,1.81]){
 let table=group(p,x,.03,x<0?-.18:-.52);
 shade(table,0,0,0,2,1.5,.57);
 for(let k of [-1,1])for(let t of [-1,1]){cyl(table,0x395575,.4*k,.125,t*.306,.105,.093).rotation.z=pi/2;box(table,metal,.4*k,.216,t*.306,.07,.1,.1)}
 box(table,0xe4f1f8,0,.755,0,.98,1.06,.806,.077);box(table,wood,0,1.31,0,1.07,.116,.893,.04);
 for(let i=0;i<3;i++){box(table,i===2?0x6ac4ca:white,0,.427+i*.335,.417,.895,.296,.067,.028);box(table,i===2?white:0x9eb7c9,0,.464+i*.335,.476,.32,.045,.055,.019)}
 if(x>0){garden(table,.16,1.373,-.107,1.05);cyl(table,0x50c4c7,-.242,1.49,.126,.112,.23);cyl(table,ivory,-.242,1.608,.126,.11,.013);ring(table,0x50c4c7,-.35,1.51,.126,.069,.021)}
 }
 let iv=group(p,1.38,0,-.56);cyl(iv,metal,0,1.72,0,.028,3.38);cyl(iv,0x638d9a,0,1.18,0,.041,1.86);cyl(iv,teal,0,2.13,0,.054,.14);
 pipe(iv,metal,[[-.27,3.385,0],[-.24,3.33,0],[0,3.406,0],[.24,3.33,0],[.27,3.385,0]],.02);
 ring(iv,0x8cbbcb,.238,3.283,0,.066,.012);box(iv,0xeafcff,.235,2.977,0,.331,.534,.142,.042);
 box(iv,0x9ee4f2,.235,2.90,.013,.334,.325,.146,.039);box(iv,white,.235,2.962,.091,.224,.15,.013,.01);cross(iv,.235,2.962,.104,.104,0x29b7b2);
 cyl(iv,aqua,.23,2.68,0,.049,.12);pipe(iv,0xf0faff,[[.23,2.65,0],[.21,2.35,0],[-.08,1.6,.4],[-.14,1.32,.68],[-.55,1.34,.9]],.012);
}
function cross(p,x,y,z,w,c){box(p,c,x,y,z,w,w*.32,.017,.007);box(p,c,x,y,z+.001,w*.32,w,.017,.007)}
function makeMonitor(p){
 let m=monitor=group(p,-1.812,1.405,-.07);m.rotation.y=.52;
 shade(m,0,0,0,1.25,.65,.56);box(m,0x476581,0,.01,0,.63,.1,.32,.04);box(m,gray,0,.16,0,.173,.33,.2,.03);
 box(m,0x46647a,0,.654,0,1.31,.989,.271,.098);box(m,white,0,.669,.046,1.34,1,.234,.081);box(m,0x25394f,0,.693,.14,1.263,.84,.098,.053);
 screenTex=paint(480,298,(g)=>screenMap=g);plane(m,screenTex,0,.69,.191,1.149,.714);
 for(let i=0;i<4;i++){ball(m,[aqua,0x48a8d1,0xfdaa5b,0xb6cbd7][i],-.47+i*.109,.218,.153,.033,.024,.021)}
 cyl(m,0x89a6b0,.5,.217,.165,.04,.028).rotation.x=pi/2;
 pipe(m,0x597686,[[.63,.536,0],[.77,.385,0],[.807,-.02,.16],[1.019,-.2,.268],[1.28,-.04,.51]],.017);
}
function monitorUpdate(t){
 let g=screenMap;g.fillStyle='#12263a';g.fillRect(0,0,480,298);
 g.lineWidth=1;g.strokeStyle='#193449';g.beginPath();for(let x=0;x<480;x+=20){g.moveTo(x,0);g.lineTo(x,298)}for(let i=0;i<298;i+=20){g.moveTo(0,i);g.lineTo(480,i)}g.stroke();
 for(let i=0;i<3;i++){
 let color=['#66fcae','#5adeff','#ffc86e'][i];g.fillStyle=g.strokeStyle=color;let y=i*96;
 g.font='bold 20px Arial';g.fillText(['ECG','SpO₂','PA'][i],14,y+23);g.font='bold '+(i===2?43:68)+'px Arial';g.fillText([vitals[0],vitals[3],vitals[1]+'/'+vitals[2]][i],321,y+74,150);
 g.beginPath();g.lineWidth=4;g.lineJoin='round';
 for(let j=0;j<298;j++){let k=(j*.024-t*vitals[0]/60+9999)%1;
 let v=i===0?-.12*Math.exp(-((k-.23)**2)*400)+.22*Math.exp(-((k-.35)**2)*1800)-Math.exp(-((k-.414)**2)*1300)+.4*Math.exp(-((k-.47)**2)*1000)-.216*Math.exp(-((k-.75)**2)*110):i===1?.4*sin(k*2*pi)+.2*cos(k*4*pi):.24*sin(k*2*pi);
 g.lineTo(j+11,y+60+v*42)}g.stroke()}
 screenTex.map.needsUpdate=true;
}
function makeBed(p){
 let b=group(p,0,0,0);shade(b,0,.01,1.26,3.95,6,.63);shade(b,0,.013,1.2,2.7,4.2,.36);
 box(b,0x8ca8ba,0,.405,1.35,1.96,.19,3.51,.09);
 for(let i of [-1,1]){for(let j of [-.235,2.91]){let wh=group(b,i*.881,.22,j);cyl(wh,0x283349,0,0,0,.166,.11).rotation.z=pi/2;cyl(wh,gray,0,0,0,.102,.127).rotation.z=pi/2;box(wh,white,0,.11,0,.203,.18,.124,.045);shade(wh,0,-.204,0,.42,.67,.75)}
 box(b,white,0,.622,1.55,1.31,.35,.256,.07).rotation.x=.5}
 box(b,0x4e758b,0,.823,1.43,2.45,.203,4.22,.102);box(b,white,0,.924,1.43,2.49,.193,4.26,.096);
 box(b,0xe6f4ff,0,1.102,1.43,2.347,.284,4.23,.136);
 box(b,0x88b6c4,0,1.55,-.682,2.46,1.61,.153,.08);box(b,white,0,1.55,-.627,2.45,1.61,.168,.08);
 box(b,0x53b5c3,0,1.678,-.527,2.18,1.06,.052,.034);
 for(let i of [-1,1]){
 let pillow=box(b,0xf9fcff,.404*i,1.891,-.265,1.111,1.383,.532,.245);pillow.rotation.x=-.265;pillow.rotation.z=-i*.112;
 shade(b,.312*i,1.947,.127,.991,1.28,.27,true);
 let rail=group(b,i*1.198,0,.584);
 box(rail,0x739ab0,0,1.06,.12,.151,.093,1.979,.04);box(rail,white,0,1.46,.1,.148,.158,1.964,.066);
 for(let j of [-.772,.006,.854])box(rail,white,0,1.245,j,.117,.436,.152,.04).rotation.x=.176;
 box(rail,0x56babe,.001,1.53,.1,.154,.061,1.693,.028);
 }
 // duvet follows the flexed knees
 const bedcloth=group(b,0,1.155,.692);
 function duvet(y,z,l,w,h,c){let g=new RoundedBoxGeometry(w,h,l,6,.188);let attr=g.attributes.position;
 for(let i=0;i<attr.count;i++){let x=attr.getX(i),t=attr.getZ(i)+z;let fall=.15*Math.exp(-((t-.97)**2)*3)+.056*Math.exp(-((t-2.23)**2)*20);attr.setY(i,attr.getY(i)+fall+.03*cos(7*x+t)*cos(t*3)-.146*Math.pow(x,4)-.036*t)}
 g.computeVertexNormals();return mesh(bedcloth,g,c,0,y,z)}
 duvet(.113,1.403,2.84,2.257,.454,0x739eee);duvet(.153,.263,.54,2.284,.479,0x95bdff);duvet(.148,.452,.076,2.299,.521,0xd6e8ff);
 shade(b,0,1.31,.539,1.63,.84,.52);
 box(b,white,0,1.158,3.55,2.48,.823,.151,.075);box(b,0x72b5c8,0,1.18,3.615,2.21,.538,.054,.024);
 let board=group(b,.456,1.19,3.674);box(board,0x315e84,0,0,0,.602,.736,.061,.025);box(board,white,0,-.021,.034,.53,.626,.015,.007);box(board,metal,0,.293,.059,.272,.125,.043,.015);cross(board,0,.137,.05,.135,aqua);for(let j=0;j<4;j++)box(board,0x9bb7c8,0,.011-j*.069,.056,.39,.02,.006)
}
const looks=[
 [1,0xf5b48a,0xe3e1de,0x33b8ae,1],[0,0x935539,0xd4cad0,0x5680d5,0],[1,0xc98253,0x554042,0x997ed9,0],[0,0xf6b589,0xdbdadb,0x3599ba,1],
 [1,0x874c32,0xc9bbba,0xb35c92,1],[0,0xe09b6b,0x655057,0x258b90,0],[1,0xf8c59d,0xc0966e,0x6773ce,0],[0,0xb7704c,0x77747a,0x3996bb,1],
 [1,0xad6d45,0x706264,0x2baba7,1],[0,0xf0b989,0xbab9b6,0x5c82d2,1],[1,0x9b5638,0x433941,0xcf749d,0],[0,0xe39c71,0xeae4df,0x488baf,0],
 [0,0xbd7f59,0xddd4d0,0x6288ba,1],[1,0xf4af81,0xd7d0cd,0x9787e2,0]];
function patient(idx){
 const [woman,skin,hair,gown,specs]=looks[idx%looks.length], rose=new T.Color(skin).lerp(new T.Color(0xe5584e),.39).getHex(),brow=new T.Color(hair).lerp(new T.Color(0x342133),.54).getHex();
 let root=group(room,0,1.24,.375), body=group(root,0,0,0), head=group(body,0,.958,-.045);
 const hair2=new T.Color(hair).multiplyScalar(.86).getHex(),cloth=new T.Color(gown).multiplyScalar(.6).getHex();
 const rim=0x3c3343;
 let arms=[],eyelids=[],brows=[],lips=[],irises=[],spots=[],pupils=[],lights=[],sweat=[];
 ball(body,gown,0,.371,.008,.506,.638,.35,32);cyl(body,skin,0,.901,0,.206,.344);
 ball(body,cloth,0,.851,-.008,.285,.094,.253);
 for(let i of [-1,1]){
 let collar=ball(body,0xf2f9fa,i*.152,.774,.25,.095,.193,.059);collar.rotation.z=i*-.68;collar.rotation.x=-.38;
 let sleeve=ball(body,gown,i*.477,.517,.059,.19,.346,.215);sleeve.rotation.z=i*.205;
 let arm=group(body,i*.519,.32,.115);
 ball(arm,skin,0,.061,.05,.106,.152,.113);
 let wrist=group(arm,0,.056,0);wrist.rotation.y=-i*.4;
 ball(wrist,skin,0,0,.236,.117,.11,.325);
 let hand=group(wrist,0,0,.527);ball(hand,skin,0,0,0,.137,.111,.151);
 for(let j=0;j<4;j++)ball(hand,skin,(j-1.5)*.057,0,.102,.049,.075,.105-.015*Math.abs(j-1.45),12);
 ball(hand,skin,-i*.113,.058,.028,.064,.069,.112).rotation.y=-i*.49;
 if(i===1){cyl(wrist,white,0,0,.35,.12,.077).rotation.x=pi/2;box(wrist,teal,0,.114,.35,.093,.017,.05,.005)}
 arms.push(arm);
 for(let j=0;j<4;j++){let mark=ball(wrist,0xe24946,(j%2-.5)*.091,.103,.155+j*.043,.024,.011,.029,10);spots.push(mark)}
 for(let j=0;j<3;j++)for(let k=0;k<4;k++){let x=i*(.114+.121*j),y=.269+k*.125+.044*(j%2),z=.008+.351*Math.sqrt(1-(x/.506)**2-((y-.371)/.638)**2);
 ball(body,0xbdeaea,x,y,z,.015,.015,.012,10)}
 }
 pipe(body,0xe5f8fc,[[0,.654,.322],[0,.49,.354],[0,.224,.349],[0,.076,.321]],.012);
 for(let i=0;i<3;i++)ball(body,white,.032,.583-i*.139,.35,.02,.02,.016,12);
 // Head, silhouette, hair, ears
 let face=group(head,0,.389,0);face.scale.setScalar(woman?1:.99);
 ball(face,skin,0,0,0,.546,.577,.495,40);
 ball(face,skin,0,-.17,.094,.487,.403,.42,36);
 ball(face,hair2,0,.188,-.102,.584,.528,.508,32);
 if(woman){ball(face,hair2,-.102,.649,-.276,.311,.267,.302,28);
 for(let j=0;j<7;j++){let a=j*2*pi/7;ball(face,hair,-.096+.158*cos(a),.671,-.261+.16*sin(a),.156,.223,.149)}
 for(let j=-4;j<=4;j++){let a=j*.391;let l=ball(face,j%2?hair:hair2,.441*sin(a),.154+.379*cos(a),.119+.174*cos(a),.178,.205,.174);l.rotation.z=-a*.79-.22}
 ball(face,hair,-.137,.452,.353,.35,.175,.137,32).rotation.z=.34;
 ball(face,hair,.251,.434,.333,.258,.139,.129,26).rotation.z=-.49
 }else{
 for(let j=-4;j<=4;j++){let a=j*.356;ball(face,hair,.463*sin(a),.145+.46*cos(a),.08+.05*cos(a),.116,.125,.203,14)}
 if(idx%4===1)ball(face,hair,0,.446,.223,.412,.192,.197,32).rotation.z=.15
 }
 for(let i of [-1,1]){
 ball(face,skin,.522*i,-.063,.017,.095,.146,.094);ball(face,rose,.555*i,-.065,.071,.052,.083,.045);
 if(woman)ball(face,0xfdda83,i*.55,-.176,.068,.045);
 ball(face,hair,i*.48,.163,.144,.101,.213,.141).rotation.z=i*.149;
 let x=i*.215;
 let eye=group(face,x,-.013,.456);eye.rotation.y=i*.344;
 ball(eye,white,0,0,0,.091,.111,.046);
 let iris=group(eye,0,0,.036);
 ball(iris,0x543a32,0,0,0,.066,.088,.023);pupils.push(ball(iris,0x130f20,0,0,.018,.052,.065,.022));
 lights.push(ball(eye,0xfff4b0,-i*.05,.03,.067,.024,.044,.008));
 ball(iris,white,-.016,.031,.034,.018);ball(iris,white,.031,-.018,.034,.008);irises.push(iris);
 pipe(eye,rim,[[-.093,.035,.01],[-.046,.102,.016],[.012,.108,.015],[.09,.053,.01]],.012);
 eyelids.push(eye);let b=group(face,i*.215,.223,.417);b.rotation.y=i*.396;
 let browline=pipe(b,brow,[[-.105,-.012,0],[-.045,.013,.015],[.043,.018,.011],[.1,0,0]],.025);brows.push(b);
 if(specs){
 let gl=group(face,i*.219,-.014,.512);gl.rotation.y=i*.255;ring(gl,rim,0,0,0,.178,.017);
 ball(gl,0xf3b568,i*.186,.051,0,.023);
 pipe(face,rim,[[i*.389,.024,.475],[i*.486,.033,.308],[i*.557,.048,.048]],.014);
 pipe(gl,0x9eb4c9,[[-.136,.069,.012],[-.115,.101,.012],[-.082,.127,.012]],.006);
 }
 let cheek=ball(face,rose,i*.335,-.166,.401,.077,.037,.014,20);cheek.rotation.y=i*.716;
 let mole=ball(face,0xe83e39,i*.291,-.23,.425,.034,.027,.014,12);mole.rotation.y=i*.6;spots.push(mole);
 }
 if(specs)pipe(face,rim,[[-.044,.004,.555],[0,.02,.566],[.044,.004,.555]],.014);
 ball(face,skin,0,-.11,.501,.089,.073,.085);
 if(!woman&&idx%3!==0){for(let i of [-1,1])ball(face,hair2,.074*i,-.22,.488,.102,.047,.049).rotation.z=-i*.21}
 let mouth=group(face,0,-.292,.486);mouth.rotation.x=.33;
 for(let j=0;j<9;j++){let x=(j-4)*.026;lips.push(ball(mouth,0x843d3a,x,0,-(x*x),.021,.016,.018,10))}
 let openLip=ball(mouth,0x6d3437,0,-.007,-.009,.095,.044,.017,16);
 const patches=[-1,1].map(side=>{const p=box(body,0xffdda2,side*.43,.56,-.153,.163,.21,.023,.009);p.rotation.y=-side*.93;p.visible=false;return p});
 const legs=limbs(root,gown),grip=group(arms[1],-.13,.06,.64);
 box(grip,teal,0,0,0,.065,.41,.09,.021);box(grip,metal,.067,-.157,0,.2,.04,.056,.018);
 const jaw=box(grip,navy,.15,0,0,.065,.338,.09,.022);
 cyl(grip,teal,.052,.23,0,.165,.073).rotation.x=pi/2;
 cyl(grip,ivory,.052,.23,.041,.14,.025).rotation.x=pi/2;
 const needle=group(grip,.052,.23,.063);box(needle,0xdb4b3b,0,.041,0,.018,.12,.02);
 ball(grip,navy,.052,.23,.076,.022);
 const red=group(legs[1].knee,0,-.55,.305);ball(red,0xe65d5e,0,0,0,.086,.063,.021);
 grip.visible=red.visible=false;
 for(let j=0;j<6;j++){
  const side=j%2?1:-1;
  const drop=group(face,side*(.35+.042*(j>>1)),.32,.36);
  ball(drop,0x62c8df,0,0,0,.018,.031,.019);
  ball(drop,white,-.007,.009,.014,.006,.009,.006);sweat.push(drop)
 }
 const fever=group(head,.64,.19,.28);
 cyl(fever,ivory,0,0,0,.039,.41);ball(fever,0xe5443e,0,-.17,.022,.064);
 const column=cyl(fever,0xf3494e,0,0,.033,.021,.34);
 const lesion=group(legs[0].knee,0,-.525,.311);
 ball(lesion,0xf18569,0,0,0,.079,.065,.012);ball(lesion,0x9b3440,0,0,.008,.044,.037,.008);
 return {root,body,head,legs,pupils,lights,sweat,fever,column,lesion,patches,grip,needle,jaw,red,arms,eyelids,brows,lips,openLip,irises,spots}
}
// Each episode has a floor or chair pose, a bedside action and an exam target.
let compareView=false,examPart=0;
const seatedCases=['fluid','pe','footDM','sugar','fragileDM','wardfall','strength','fear','stand','frail','home','heel','knee'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let salon,cane,bedSet,props,chair,mat,plate,water,papers,contact,instruments,story='',sceneStart=0,examStart=0,procedure='',examMode='',lastScene='',storyStep=0;
const clamp1=x=>clamp(x,0,1),smooth=x=>{x=clamp1(x);return x*x*(3-2*x)};
function limbs(root,gown){
 const pair=[];
 for(const side of [-1,1]){
  const thigh=group(root,side*.198,0,0),knee=group(thigh,0,-.48,0);
  ball(thigh,navy,0,-.235,0,.187,.38,.201);
  ball(knee,navy,0,-.204,0,.156,.35,.167);
  ball(knee,navy,0,0,0,.169,.175,.174);
  cyl(knee,ivory,0,-.407,0,.135,.138);
  box(knee,gown,0,-.526,.055,.294,.209,.48,.096);
  box(knee,teal,0,-.602,.072,.296,.073,.504,.035);
  box(knee,ivory,0,-.461,.193,.231,.046,.078,.018);
  const ankle=group(knee,0,-.31,0);
  ball(ankle,0xb6c2dd,0,0,0,.196,.163,.208);
  const mark=ball(ankle,0x7087aa,0,0,.19,.058,.044,.023);
  const swelling=ball(knee,0xc17b72,0,.002,.078,.199,.204,.155);swelling.visible=false;
  pair.push({thigh,knee,side,ankle,mark,swelling})
 }
 return pair
}
function decor(){
 props=group(room,0,0,0);contact=shade(props,0,.018,1.08,2,1.57,.65);
 salon=group(props,0,0,-1.23);
 // Salon domestique, assises, coussins et lampadaire.
 box(salon,0xc17b4c,0,.27,0,3.8,.37,1.4,.15);
 box(salon,0xe3aa6a,0,.84,-.51,3.86,1.21,.4,.16);
 for(const side of [-1,1]){
  box(salon,0xf1bc80,side*.88,.55,.09,1.72,.34,1.04,.15);
  box(salon,0xeaa563,side*1.82,.68,0,.35,.87,1.44,.14);
  box(salon,side===1?0x359a98:0xfdebca,side*1.15,1,-.12,.63,.64,.24,.1).rotation.z=side*.19;
 }
 cyl(salon,wood,-2.36,1.02,0,.039,2);cyl(salon,ivory,-2.36,2.1,0,.29,.43,.46);
 cyl(salon,navy,-2.36,.06,0,.32,.1);
 mat=group(props,0,.016,1.13);
 box(mat,0x679ea8,0,0,.03,4.2,.018,2.1,.008);
 box(mat,0xb7e2e0,0,.01,.03,4.05,.012,1.95,.005);
 for(let i of [-1,1])box(mat,0x8bcac9,i*1.93,.017,.03,.046,.01,1.91);
 cane=group(mat,1.48,.065,.51);cane.rotation.y=.72;
 rod(cane,wood,[-.6,0,0],[.6,0,0],.035);
 pipe(cane,navy,[[-.55,0,0],[-.65,0,0],[-.71,0,.08],[-.61,0,.23]],.053);
 ball(cane,navy,.6,0,0,.06,.055,.057);
 chair=group(props,0,0,.56);
 for(const side of [-1,1]){
  for(const z of [-.35,.35]){cyl(chair,wood,side*.5,.34,z,.048,.66);cyl(chair,teal,side*.5,.04,z,.062,.074)}
  box(chair,wood,side*.69,.92,0,.129,.11,1.1,.045);
  box(chair,metal,side*.69,.7,.41,.062,.43,.062,.02)
 }
 box(chair,0x247582,0,.53,0,1.36,.196,1.14,.085);
 box(chair,0x39949a,0,1.14,-.477,1.4,1.36,.246,.112);
 plate=group(props,-.04,1.66,1.8);
 box(plate,wood,0,0,0,1.81,.078,.87,.037);cyl(plate,ivory,-.1,.079,0,.401,.076,.307);
 for(let i=0;i<8;i++)ball(plate,[0xeb8c45,0x5dab66,ivory][i%3],-.14+.186*cos(i*2.35),.148,.163*sin(i*2.35),.089,.066,.087);
 box(plate,gray,.515,.067,0,.056,.028,.54,.014);ball(plate,gray,.515,.067,-.23,.108,.024,.126);
 water=group(props,.68,1.69,1.58);
 cyl(water,0x4695bb,0,.185,0,.176,.36,.15);cyl(water,ivory,0,.365,0,.179,.023);
 cyl(water,0x86e1ec,0,.382,0,.148,.014);ring(water,0x4695bb,.172,.18,0,.11,.029);
 papers=group(props,.46,1.79,1.59);papers.rotation.set(-.4,.29,-.08);
 box(papers,0x335897,0,0,0,.722,.812,.054,.024);
 box(papers,white,0,0,.041,.65,.746,.018);
 box(papers,gray,0,.35,.076,.323,.091,.055,.016);
 cross(papers,-.19,.224,.056,.135,teal);
 for(let i=0;i<4;i++){box(papers,0x87a9ce,.04,.07-.104*i,.054,.382,.025,.014);ball(papers,aqua,-.22,.07-.104*i,.058,.024)}
 instruments=group(props,0,0,0);
 const sensor=group(instruments,0,0,0);
 cyl(sensor,navy,0,0,0,.13,.06).rotation.x=pi/2;
 cyl(sensor,metal,0,0,.036,.106,.028).rotation.x=pi/2;
 ball(sensor,aqua,0,0,.055,.045);
 pipe(sensor,navy,[[0,-.02,.049],[.09,-.324,.16],[.27,-.408,.254],[.69,-.21,.565]],.018);
 const probe=group(instruments,0,0,0);
 box(probe,ivory,0,0,.051,.23,.198,.17,.055);box(probe,aqua,0,.01,.151,.204,.156,.065,.02);
 cyl(probe,navy,0,0,.25,.071,.21).rotation.x=pi/2;
 pipe(probe,white,[[0,0,.34],[.11,-.23,.53],[.47,-.39,.61],[.83,-.31,.545]],.026);
 const cuff=group(instruments,0,0,0);
 cyl(cuff,0x3f638c,0,0,.04,.155,.245).rotation.x=pi/2;
 box(cuff,ivory,.082,.08,.08,.22,.187,.1,.036);
 box(cuff,navy,.082,.08,.14,.17,.121,.023,.009);cross(cuff,.09,.08,.16,.073,aqua);
 pipe(cuff,navy,[[.09,.12,.02],[.2,-.088,.08],[.36,-.21,.21],[.64,-.07,.54]],.018)
}
export function replay(){
 compareView=!compareView;
 aim=compareView?.005:.25;aimY=compareView?1.32:.79;zoom=compareView?1.21:1;focus=0
}
const onFloor=()=>story==='floor'&&storyStep<3||story==='fracture'&&storyStep<2;
const supine=()=>story==='stand'&&storyStep===0&&examPart<3;
export function bedside(id,step,mode,focus,button,n=0,atHome=false,task=null){
 film=task?.player||null;lastShadow=-Infinity;
 salon.visible=atHome;
 const begin=id!==story||step===0&&storyStep>0;
 if(begin){sceneStart=performance.now();compareView=false;story=id;cameraAction('home')}
 story=id;storyStep=step;procedure=focus;examMode=mode;examPart=n;
 if([id,step,mode,n,focus].join('/')!==lastScene){examStart=performance.now();lastScene=[id,step,mode,n,focus].join('/')}
 const lying=onFloor();cane.visible=lying;
 const seat=seatedCases.includes(id)||atHome&&!lying,ambulating=(id==='strength'&&step>=5||id==='frail'&&step===0)&&mode!=='';
 const upright=id==='stand'&&n>=3&&step===0;
 const reclining=supine();
 bedSet.visible=!(lying||seat);mat.visible=lying||ambulating;chair.visible=seat&&!ambulating&&!reclining&&!upright;contact.visible=seat||lying;
 if(reclining){bedSet.visible=true;contact.visible=false}
 pt.patches.forEach(p=>p.visible=id==='patch'&&step<3&&n>1);
 pt.grip.visible=focus==='grip'&&!!mode;
 pt.red.visible=id==='heel'&&step<3;
 for(let leg of pt.legs)leg.thigh.visible=!bedSet.visible;
 plate.visible=['plate','weight','bmi','swallow','p8'].includes(id)&&!drug&&!(id==='swallow'&&step>0);
 water.visible=['sip','heat'].includes(id)||plate.visible;
 papers.visible=!!mode&&focus==='rx';
 instruments.visible=!!mode&&['pulse','sugar','ecg','breath','belly'].includes(focus);
 instruments.children.forEach((g,i)=>g.visible=i===(focus==='belly'?1:focus==='pulse'||focus==='sugar'?2:0));
 if(lying){
  compareView=focus==='foot'||focus==='hip';aim=compareView?.005:.23;aimY=compareView?1.32:.82;zoom=compareView?1.16:1
 }else if(mode==='observed'){
   aim=.035;aimY=focus==='edema'||focus==='foot'?.41:.1;
   zoom=focus==='pupils'?2.35:focus==='edema'||focus==='foot'||focus==='knee'?1.81:focus==='arms'?1.31:1.28;
   if(focus==='talk')actUntil=performance.now()+2400;
 }else if(reclining){aim=.45;aimY=.72;zoom=1.04}else if(mode==='armed'||mode==='done'){
   aim=ambulating?.06:focus==='foot'?.58:.26;aimY=ambulating?.25:seat?.285:.24;zoom=ambulating?.92:seat?1.08:1.21;
   if(focus==='talk')actUntil=performance.now()+3200
 }else if(!begin&&mode==='')cameraAction('home');
 overlay.innerHTML=button||'';pins=[];
 if(film){
   aim=lying?0:focus==='breath'?.66:focus==='walk'?.045:0;
   aimY=lying?1.42:focus==='walk'?.21:.12;
   zoom=lying?1.07:focus==='walk'?.91:focus==='breath'?1.46:1.32;
   angle=aim;tilt=aimY;scale=zoom;
   actUntil=0;instruments.visible=false;
 }
 activity?.enter(film?null:task);
 if(mode==='armed'&&task?.tool)instruments.visible=false;
}
function zone(spot){
 const active=spot||procedure;
 const pos={
  head:[0,1.52,.46],talk:[-.4,1.22,.42],mouth:[0,1.04,.52],skin:[-.49,.55,.18],
  breath:[.17,.617,.355],ecg:[-.19,.636,.33],belly:[0,.16,.381],balance:[.49,.21,.23],
  hip:[-.32,-.035,.162],knee:[.2,-.02,.5],foot:[.205,-.5,.715],pulse:[.485,.387,.374],sugar:[.295,.48,.66]
 };
 if(active==='pupils')return pt.eyelids[1].localToWorld(vec(.09,.04,.05));
 if(active==='arms')return pt.arms[0].localToWorld(vec(.04,0,.48));
 if(active==='edema')return pt.legs[1].ankle.localToWorld(vec(0,0,.17));
 if(active==='grip')return pt.grip.localToWorld(vec(.12,.05,.083));
 if(active==='walk')return pt.root.localToWorld(vec(-.51,.21,0));
 if(onFloor()&&examPart>=2)return pt.legs[0].knee.localToWorld(vec(0,-.55,.27));
 if(active==='rx')return papers.localToWorld(vec(0,0,.1));
 if(active==='water')return water.localToWorld(vec(0,.27,0));
 if(active==='meal')return plate.localToWorld(vec(0,.19,0));
 if(active==='foot'||active==='knee')return pt.legs[onFloor()?0:1].knee.localToWorld(vec(0,active==='foot'?-.49:0,.165));
 return pt.root.localToWorld(vec(...(pos[active]||[0,.62,.3])))
}
function motion(t,ms,frame){
 const elapsed=reduced.matches?100:(ms-examStart)/1000;
 const {root,body,head,arms,legs,openLip}=pt,exam=!!examMode,settle=smooth(elapsed*2.4);
 const lying=onFloor(),seat=(seatedCases.includes(story)||salon.visible)&&!bedSet.visible;
 root.rotation.set(0,0,0);root.position.set(0,1.24,.375);
 contact.position.set(0,.054,1.08);contact.scale.set(1,1,1);
 if(lying){
  // Supine and still. Only the camera moves during inspection.
  root.position.set(0,.445,1.47);root.rotation.set(-pi/2,0,0,'YXZ');
  body.rotation.set(-.118,0,0);head.rotation.set(.03,.055*sin(t),0);
  legs.forEach(({thigh,knee,side},i)=>{
   thigh.rotation.set(.19,i?0:-.92,side*.091,'ZXY');
   knee.rotation.x=i?.124:.23;
   thigh.position.y=i?0:.18;
   arms[i].rotation.set(.64,side*.93,side*.13)
  });
  contact.scale.set(1.05,2.1,1);
 }else if(seat){
  const walk=mat.visible,standing=walk||story==='stand'&&storyStep===0&&examMode==='armed';
  const up=standing?1:0, recoil=story==='fear'&&exam?.5+.5*sin(t*3):0;
  let pct=walk&&film?frame:walk&&examPart>=2?smooth(elapsed/3.125):0,pace=sin(16*pi*pct)*sin(pi*pct)**.4;
  root.position.set(walk?-1.42+2.84*pct:0,.716+.421*up+.019*Math.abs(pace),.705+.48*up);
  if(walk){root.rotation.y=1.28;head.rotation.y=.12;contact.position.x=root.position.x}
  body.rotation.x=walk?.093:-.02-.21*recoil;
  root.rotation.z=story==='stand'&&up>.96?.065*sin(t*3):0;
  legs.forEach(({thigh,knee,side},i)=>{
   thigh.position.y=0;thigh.rotation.set(-1.52*(1-up)+side*.32*pace,0,0);
   knee.rotation.x=1.52*(1-up)+Math.max(0,side*pace)*.32;
   if(i===1&&['heel','knee'].includes(story))knee.rotation.x-=.4;
   arms[i].rotation.set(walk?.93-side*pace*.25:-.11-.35*recoil,side*.14,0)
  });
  if(pt.grip.visible){
   arms[1].rotation.set(-.21,-.19,0);
   const closing=examPart>=2?sin(pi*clamp1(elapsed/.95)):0;
   pt.jaw.position.x=.15-.083*closing;pt.needle.rotation.z=1.28-(examPart<2?0:1.58)*smooth(elapsed*3)
  }
  if(pt.red.visible)pt.red.scale.setScalar(examPart===2?.86:1);

 }else{
  if(supine()){
   root.position.set(0,1.66,1.69);root.rotation.set(-pi/2,0,0,'YXZ');
   body.rotation.x=-.04;head.rotation.x=.04;
   arms.forEach((a,i)=>a.rotation.set(.1,i?.24:-.24,0))
  }
  if(['lung','fluid','pe','sepsis','swallow','p11','pump'].includes(story)){
   const r=story==='pump'?(storyStep===8?6:26):story==='p11'?8:story==='lung'?32:24,h=sin(t*r*pi/30);
   body.scale.z=1+.1*h;body.rotation.x+=.051*h;
   arms[1].rotation.x=-.45+.09*h;openLip.visible=true;openLip.scale.y=.035+.02*h;
   if(story==='swallow'&&storyStep===0)head.rotation.x+=.14*Math.max(0,cos(t*6))**4
  }
  if(['p1','anti','stool','agitation','comfort'].includes(story)&&mood!=='calm'&&mood!=='well'){
   body.rotation.x=.118+.084*sin(t*2);head.rotation.x=.185;arms[0].rotation.x=.13;arms[0].rotation.y=.62
  }
  if(story==='p0'&&storyStep===0&&mood==='agit'){
   let push=Math.max(0,sin(t*3.65));arms[1].rotation.x=-1.18+1.04*push;body.rotation.y=.19*cos(t*3.65);head.rotation.y-=.37*push
  }
  if(story==='stroke'){
   if(examPart>=3||storyStep>=2||examMode==='done'){arms[0].rotation.x=-.58+1.49*smooth(elapsed/1.82);arms[1].rotation.x=-.58}
   if(examPart>=2||storyStep>=2||examMode==='done')pt.lips.forEach((l,j)=>l.position.y+=.101*(j/8)**2-.036)
  }
  if(story==='mixed'&&storyStep<7){head.rotation.y=.48*sin(t*1.1);pt.irises.forEach(a=>a.position.x=.042*sin(t*3.1))}
  if(story==='quiet'&&examPart>1){pt.eyelids.forEach(e=>e.scale.y=examPart===2?.86:.09);head.rotation.x=examPart===2?.025:.31}
  if(story==='p11'&&examPart===2){let ph=cos(4*pi*clamp1(elapsed/3.75));body.scale.z=1.04-.16*ph;body.rotation.x=.084*ph}
  if(story==='p0'&&storyStep>=1&&mood==='agit'){arms[1].rotation.x=-.23;arms[0].rotation.x=-.33;head.rotation.y=.034*sin(t*2.1)}
  if(story==='p1'&&examMode==='done'){body.rotation.x=.14;arms[0].rotation.x=.24}
  if(story==='patch'&&examPart>=2){body.rotation.y=examPart===2?-1.57:1.58;head.rotation.y=0}

  if(story==='sip'||story==='heat'){arms[1].rotation.x=-.18+.16*sin(t*2.4);arms[1].rotation.y=.58;head.rotation.y+=.21}
  else if(plate.visible){head.rotation.x=.15+.11*sin(t*1.9);arms[1].rotation.x=-.61-.37*sin(t*1.9)}
 }
 if(water.visible){water.position.x=story==='sip'&&!storyStep&&examMode!=='done'?(examPart>=3?1.21-.67*settle:1.21):.66;water.position.y=plate.visible?1.716:1.54}
 if(papers.visible)papers.position.y=1.83-(1-settle)*.64+.008*sin(t*3);
 if(instruments.visible){
  instruments.position.copy(zone());instruments.position.z+=(1-settle)*.87;
  instruments.position.x+=(1-settle)*.84;
  if(procedure==='belly')instruments.position.x+=.081*sin(t*3);
 }
}


let angle=.503,tilt=.321,scale=1,aim=.503,aimY=.321,zoom=1,look=0,pdown=null,dragged=false,actUntil=0,listen=null,focus=0,rxVisible=false,zoomNow=1;
function clinicalMotion(t,ms){
 const elapsed=(ms-examStart)/1000,slow=reduced.matches;
 const observed=examMode==='observed',light=observed&&procedure==='pupils';
 const danger=story==='trauma'&&storyStep>=4;
 const temp=Number(vitals[4])||37;
 const sweating=(story==='sugar'&&storyStep<6&&mood!=='well')||story==='low'&&storyStep<4||story==='p12'||story==='resist'&&storyStep===7;
 pt.sweat.forEach((g,j)=>{
  g.visible=sweating;if(!sweating)return;
  const f=slow?.42:((elapsed*.55+j*.27)%1);
  g.position.y=.23-.46*f;g.position.z=.342-(j>>1)*.056-.04*(f-.5)**2;
  g.scale.setScalar(slow?1.2:.26+1.26*sin(pi*f));
 });
 pt.fever.visible=temp>=38.3&&(!observed||procedure!=='pupils');
 pt.column.scale.y=slow?1:.76+.2*smooth(elapsed);
 pt.column.position.y=-(1-pt.column.scale.y)*.17;
 pt.lesion.visible=story==='footDM'&&storyStep<5;
 for(let j=0;j<2;j++){
  const sweep=slow?1:(.5-.5*cos(elapsed*3));
  const poor=danger&&j===0;
  let p=light?(poor?1.12-.06*sweep:.92-.52*sweep):1;
  pt.pupils[j].scale.set(.052*p,.065*p,.022);
  pt.lights[j].visible=light&&(slow||sweep>.3);
  if(light){
   pt.eyelids[j].scale.y=1;pt.irises[j].position.x=0;pt.head.rotation.set(0,0,0)
  }
  if(story==='trauma'&&observed&&procedure==='arms'){
   pt.arms[j].rotation.x=-.23+(danger&&j===1?.99*(slow?1:smooth((elapsed-.36)/1.32)):0);
   pt.eyelids[j].scale.y=.86;
  }
  if(story==='trauma'&&procedure==='head'&&observed)pt.eyelids[j].scale.y=danger?(slow?.42:.08+.69*Math.max(0,sin(elapsed*2))):1;
  const leg=pt.legs[j];
  leg.swelling.visible=story==='knee'&&j===1;
  if(observed&&['sodium','heat','sepsis','mixed','quiet'].includes(story)&&['head','talk'].includes(procedure)){
   const alert=slow?.42:Math.exp(-elapsed*.88);
   pt.eyelids[j].scale.y=.14+.85*alert;
   pt.head.rotation.x=.21-.2*alert;
  }
  if(observed&&['comfort','agitation','anti','stool','knee'].includes(story)){
    const guard=slow?.7:smooth(elapsed*2);
    pt.brows[j].rotation.z=(j?-1:1)*.39*guard;
    pt.head.rotation.x=.18*guard;
    pt.eyelids[j].scale.y=1-.48*guard;
    pt.arms[0].rotation.x=-.2+.65*guard;
    pt.arms[0].rotation.y=.88*guard;
  }
  if(observed&&procedure==='pulse'&&['loss','sepsis'].includes(story)){
    pt.arms[1].rotation.x=-.6;
  }
  leg.ankle.visible=story==='fluid'||story==='pe'&&j===1;
  leg.mark.visible=story==='fluid'&&procedure==='edema';
  if(leg.mark.visible){const pressure=slow?.7:smooth(elapsed*2.7)*(1-.68*smooth((elapsed-1.6)/2));leg.mark.position.z=.214-.02*pressure;leg.mark.scale.x=.032+.034*pressure}
 }
 if(['fluid','pe','lung','sepsis'].includes(story)&&mood!=='well'){
  const r=story==='lung'?32:24,h=slow?.65:sin(t*r*pi/30);
  pt.body.scale.z=1.09+.13*h;pt.body.rotation.x=.066+.049*h;
  pt.openLip.visible=true;pt.openLip.scale.y=.043+.024*h;
  pt.arms[0].rotation.x=-.41+.09*h;
 }
 if(story==='stroke'&&salon.visible){
  if(examPart>=2||storyStep>=2)pt.lips.forEach((l,j)=>l.position.y+=.101*(j/8)**2-.036);
  if(examPart>=3||storyStep>=2){pt.arms[0].rotation.x=-.58+1.49*smooth(elapsed/1.82);pt.arms[1].rotation.x=-.58}
 }
}
function animatePatient(t){
 const {head,arms,eyelids,brows,lips,openLip,body,irises,spots}=pt;
 let agitated=mood==='agit'||mood==='panic',sleep=mood==='sleep',trem=mood==='tremor',dizzy=mood==='dizzy'||mood==='sick',low=mood==='sad',bad=dizzy||trem||agitated||low||mood==='rash',happy=mood==='well',talk=performance.now()<actUntil&&(!sleep||story==='quiet');
 body.rotation.x=-.109+sin(t*(agitated?3.5:2))*.016+(dizzy?.092:0);body.rotation.z=trem?.012*cos(20*t):0;
 head.rotation.y=angle*.68+sin(t*1.6)*.059+(agitated?.245*sin(t*3.4):sleep?-.15:trem?.027*sin(t*17):0);
 head.rotation.z=sin(t*1.7)*.036+(agitated?.068*cos(t*3.1):dizzy?.114:sleep?-.16:0);
 head.rotation.x=(sleep?.13:dizzy?.174:low?.066:-.023)+.027*sin(t*1.85)+(talk?.042*cos(t*8):0);
 arms.forEach((a,i)=>{a.rotation.x=-.175-.029*sin(t*2.7)+(agitated?-(.62+.54*sin(t*3.1+i*3)):trem?-.51+.063*cos(t*23+i*2):talk&&i===1?-.71+.154*sin(t*4.4):0);a.rotation.z=(i?1:-1)*.07+(trem?.09*sin(22*t):0);
 eyelids[i].scale.y=sleep?.058:Math.max(.063,(dizzy?.42:low?.74:1)-Math.pow(Math.max(0,cos(t*1.94)),150));
 irises[i].position.x=.017*sin(.63*t)+(agitated?.009*cos(t*6):0);
 brows[i].rotation.z=(i?1:-1)*(agitated?.356:bad?-.31:-.063);
 brows[i].position.y=.208+(talk?.026*cos(t*6):.01*sin(t*3))+(bad?.019:0)
 });
 lips.forEach((a,j)=>a.position.y=((j-4)/4)**2*(happy?.047:bad?-.036:.017));openLip.visible=talk||agitated||dizzy;openLip.scale.y=talk?.049+.038*sin(t*20):.022;
 spots.forEach(o=>o.visible=mood==='rash');
 body.rotation.y=0;body.scale.z=1;arms.forEach(a=>a.rotation.y=0)
}
function changePatient(i){if(pt){room.remove(pt.root);pt.root.traverse(m=>{if(m.geometry?.type==='TubeGeometry')m.geometry.dispose()})}pt=patient(i);current=i}
let pins=[],overlay=document.querySelector('#pins');
function point(x,y,z){let a=vec(x,y,z).project(camera);return [(a.x+1)*canvas.clientWidth/2,(1-a.y)*canvas.clientHeight/2]}
let cameraSize,drawnFilm,drawnFrame,lastShadow=-Infinity,slowFrames=0;
function resize(){
 let W=view.clientWidth,H=view.clientHeight;if(!W||!H)return;let p=document.querySelector('#drawer'),desk=innerWidth>850;
 if(W<innerWidth-5)desk=false;let width=desk?W-p.offsetWidth-16:W,aspect=width/H;
 const nextSize=[W,H,width].join('/');if(cameraSize===nextSize)return;cameraSize=nextSize;drawnFilm=null;
 let span=Math.max(desk?4.18:3.88,(desk?5.85:5.09)/aspect);
 if(desk&&H<625)span=Math.max(span,4.72);
 if(!desk&&aspect<1.17)span=4.77/aspect;
 camera.aspect=aspect;camera.fov=360/pi*Math.atan(span/(2*7.42));camera.setViewOffset(width,H,0,0,W,H);camera.updateProjectionMatrix();engine.setSize(W,H,false);
}
function tick(tms){
 requestAnimationFrame(tick);
 if(document.hidden||view.parentElement.hidden||document.body.classList.contains('practiceOnly')||document.getElementById('modal').open)return;
 // Stop rasterizing identical frames on the pause screen and while reading corrections.
 if(film&&!film.playing&&film===drawnFilm&&drawnFrame===film.fraction&&!activity?.active)return;
 const direct=pdown||activity?.dragging;
 const active=activity?.active||examMode||tms<actUntil||tms-examStart<1800;
 const interval=direct?15:engine.isWebGLRenderer?(active?25:58):65;
 if(tms-lastDraw<interval)return;
 if(engine.isWebGLRenderer){
   // Keep the controls responsive on devices with a high pixel density and slow GPU.
   const dt=tms-lastDraw;
   slowFrames=dt>88&&dt<500?slowFrames+1:Math.max(0,slowFrames-1);
   if(slowFrames>9&&engine.getPixelRatio()>1){
     engine.setPixelRatio(1);slowFrames=0;
   }
   if(tms-lastShadow>100||lastShadow<examStart||film&&!film.playing){
     engine.shadowMap.needsUpdate=true;lastShadow=tms;
   }
 }
 let t=tms/1000;let mix=1-Math.exp(-Math.min((tms-lastDraw),100)*.009);lastDraw=tms;
 angle+=(aim-angle)*mix;tilt+=(aimY-tilt)*mix;scale+=(zoom-scale)*mix;look+=(focus-look)*mix;
 let target=vec(-.02-look*.57,1.94+.28*(scale-1)+(innerWidth<=850?.13:0),.57);
 if(onFloor())target.set(0,.53,compareView?1.48:.96);
 else if(supine())target.set(0,1.66,1.28);else if(!bedSet.visible)target.set(0,1.49,.96);
 if(film&&!onFloor()){
   if(procedure==='walk')target.set(0,1.3,1.14);
   else target.set(0,bedSet.visible?2.08:1.41,bedSet.visible?.59:.88);
 }else if(examMode==='observed'&&!onFloor()){
   const seated=!bedSet.visible;
   const nearLeg=['edema','foot','knee'].includes(procedure);
   target.set(0,nearLeg?(procedure==='knee'?.96:.34):procedure==='pupils'?(seated?2.08:2.61):procedure==='arms'||procedure==='breath'?(seated?1.41:1.95):(seated?1.58:2.15),nearLeg?1.38:seated?.87:.55)
 }
 let d=7.42/scale;
 camera.position.set(target.x+d*sin(angle)*cos(tilt),target.y+d*sin(tilt),target.z+d*cos(angle)*cos(tilt));camera.lookAt(target);camera.updateMatrixWorld();
 const frame=film?.frame(tms);drawnFilm=film;drawnFrame=frame;
 const poseTime=film?frame*5:reduced.matches?0:t;
 animatePatient(poseTime);motion(poseTime,tms,frame);clinicalMotion(film?poseTime:t,film?examStart+poseTime*1000:tms);
 if(film){
   poseSign(story,pt,frame);
   if(story==='fracture'){
     // Move the camera alone. Do not animate movement of a suspected fracture.
     const k=smooth(frame);
     const d=7.42/(.94+.13*k),a=.39*(1-k),e=.86+.56*k;
     camera.position.set(target.x+d*sin(a)*cos(e),target.y+d*sin(e),target.z+d*cos(a)*cos(e));
     camera.lookAt(target);camera.updateMatrixWorld();
   }
 }
 if(bedSet.visible&&(tms-lastTrace>85||lastTrace<0||film&&!film.playing)){monitorUpdate(poseTime);lastTrace=tms}
 if(drug&&drug.visible){drug.position.y=(innerWidth<=850?2.026:1.88)+.018*sin(2*t);drug.rotation.y=angle+.035*sin(t*1.43);drug.position.x=.17+sin(angle)*.92}
 if(overlay.firstElementChild?.dataset.spot){
  const w=canvas.clientWidth-(innerWidth>850?document.getElementById('drawer').offsetWidth:0);
  const placed=[];
  for(const [j,el] of [...overlay.children].entries()){
   const [x,y]=point(...zone(el.dataset.spot).toArray());
   const dx=(j%2?1:-1)*Math.min(56,w*.16);
   let a=clamp(x+dx,25,w-25),b=clamp(y,54,canvas.clientHeight-25);
   for(const [ox,oy] of [[dx,0],[dx,47],[dx,-47],[-dx,0],[-dx,47],[-dx,-47],[dx,94],[dx,-94]]){
     const u=clamp(x+ox,25,w-25),v=clamp(y+oy,54,canvas.clientHeight-25);
     if(placed.every(([px,py])=>Math.hypot(u-px,v-py)>44)){a=u;b=v;break}
   }
   placed.push([a,b]);
   el.style.transform='translate3d('+Math.round(a)+'px,'+Math.round(b)+'px,0) translate(-50%,-50%)';
   el.style.setProperty('--leader',Math.hypot(x-a,y-b)+'px');el.style.setProperty('--theta',Math.atan2(y-b,x-a)+'rad');
  }
 }
 if(examMode==='armed'&&overlay.firstElementChild){
  let [x,y]=point(...zone().toArray());
  let w=canvas.clientWidth-(innerWidth>850?document.getElementById('drawer').offsetWidth:0);
  overlay.firstElementChild.style.transform='translate3d('+Math.round(clamp(x+(x>w*.5?-45:45),31,w-31))+'px,'+Math.round(clamp(y,58,canvas.clientHeight-42))+'px,0) translate(-50%,-50%)';
 }
 for(let [pin,x,y,z] of pins){let [a,b]=point(x,y,z);if(innerWidth<=850){b=clamp(b,64,canvas.clientHeight-85);a=clamp(a,22,canvas.clientWidth-22)}pin.style.transform='translate3d('+Math.round(a)+'px,'+Math.round(b)+'px,0) translate(-50%,-50%)'}
 activity?.frame(tms,canvas.clientWidth-(innerWidth>850?document.getElementById('drawer').offsetWidth+16:0),canvas.clientHeight);
 engine.render(room,camera);
}
function controls(){
 let az,el;
 canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pdown=[e.clientX,e.clientY];dragged=false;az=aim;el=aimY;focus=0});
 canvas.addEventListener('pointermove',e=>{if(!pdown)return;let x=e.clientX-pdown[0],y=e.clientY-pdown[1];dragged||=Math.abs(x)+Math.abs(y)>6;if(film)return;aim=clamp(az-x*.004,-.85,1.19);aimY=clamp(el+y*.003,.067,onFloor()?1.46:.72)});
 canvas.addEventListener('lostpointercapture',()=>pdown=null);
 canvas.addEventListener('pointerup',e=>{pdown=null;if(dragged||!listen)return;
 let R=canvas.getBoundingClientRect();if(activity?.touch(e.clientX-R.left,e.clientY-R.top))return;let ray=new T.Raycaster();ray.setFromCamera({x:2*(e.clientX-R.left)/R.width-1,y:1-(e.clientY-R.top)*2/R.height},camera);
 const touches=root=>ray.intersectObject(root).some(({object})=>{
   for(let p=object;p;p=p.parent)if(!p.visible)return false;
   return true
 });
 if(film){
   if(story==='stroke'){
     const side=pt.arms.findIndex(touches);
     if(side>=0)listen('arm:'+side);
   }else if((story==='p11'||story==='lung')&&touches(pt.body))listen('breath');
   return;
 }
 let hit=boxes.findIndex(touches);if(hit>=0)listen('pick:'+hit);else if(touches(pt.root))listen('chat');else if(touches(monitor))listen('obs')});
 canvas.addEventListener('wheel',e=>{if(film)return;e.preventDefault();zoom=clamp(zoom-e.deltaY*.001,.84,1.51)},{passive:false});
 new ResizeObserver(resize).observe(view);
 window.addEventListener('resize',resize)
}
export function cameraAction(which){
 if(which.startsWith('apply:')){activity?.apply(+which.split(':')[1]);return}
 if(which==='success'){activity?.burst(null,null);return}
 if(which==='home'){aim=onFloor()?.23:.503;aimY=onFloor()?.82:.321;zoom=1;focus=0}else if(which==='in'||which==='out')zoom=clamp(zoom+(which==='in'?.17:-.17),.84,1.51);else if(which==='chat'){aim=.295;zoom=1.27;aimY=.232;focus=0;actUntil=performance.now()+3400}else if(which==='obs'){aim=.34;zoom=1.12;focus=1;aimY=.256}}
export function setState(i,m,v){if(!pt||i!==current)changePatient(i);mood=m;vitals=v}
export function markers(html){overlay.innerHTML=html;pins=[...overlay.children].map((e,i)=>[e,...[[-1.89,2.836,.09],[1.042,2.974,.36],[.12,1.64,2.098]][i]])}
export function start(onLook){
 listen=onLook;staticRoom=group(room,0,0,0);surroundings(staticRoom);bedSet=group(staticRoom,0,0,0);makeBed(bedSet);makeMonitor(bedSet);decor();changePatient(0);
 if(document.body.classList.contains('sprint'))activity=createActivity({T,props,group,box,ball,cyl,pipe,ring,cross,view,canvas,camera,zone,point,overlay,reduced,fire:onLook});
 let hemi=new T.HemisphereLight(0xfffbfb,0xd7e9ff,1.838);room.add(hemi);
 let sun=new T.DirectionalLight(0xfff0d7,1.98);sun.position.set(-4,7,3);room.add(sun);
 sun.castShadow=true;const shadowSize=innerWidth<=850?768:1024;sun.shadow.mapSize.set(shadowSize,shadowSize);Object.assign(sun.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.5,far:18});sun.shadow.normalBias=.018;sun.shadow.bias=-.00042;sun.shadow.radius=4;
 let edge=new T.DirectionalLight(0xcfe8ff,1.26);edge.position.set(1,4,-4);room.add(edge);
 let fill=new T.DirectionalLight(0xfff4f6,.615);fill.position.set(3,2,4);room.add(fill);
 let gl=canvas.getContext('webgl2',{alpha:false,antialias:true});
 if(gl){
 engine=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false});engine.shadowMap.enabled=true;engine.shadowMap.autoUpdate=false;engine.shadowMap.type=T.PCFSoftShadowMap;engine.setPixelRatio(Math.min(window.devicePixelRatio,innerWidth<=850?1.4:1.55));
 }else{engine=software(canvas)}
 controls();resize();requestAnimationFrame(tick)
}
// CPU rasterizer for browsers with WebGL disabled. Same geometry, depth testing and controls.
function software(canvas){
 const ctx=canvas.getContext('2d',{alpha:false}),clip=new T.Matrix4(),vp=new T.Matrix4(),nm=new T.Matrix3(),frustum=new T.Frustum();
 let W,H,img,pixels,zbuf,cacheZ,cacheRGB,last='',ao,soft,SS;
 let vertices=new Float32Array(150000);
 function setSize(w,h){let ratio=Math.min(1.48,Math.sqrt(970000/(w*h)));W=canvas.width=2*Math.ceil(w*ratio/2);H=canvas.height=2*Math.ceil(h*ratio/2);SS=W/w;
 img=ctx.createImageData(W,H);pixels=new Uint32Array(img.data.buffer);zbuf=new Float32Array(W*H);cacheZ=new Float32Array(W*H);cacheRGB=new Uint32Array(W*H);ao=new Uint8Array(W*H);soft=new Uint8Array(W*H);last=''}
 function draw(o){
 if(!o.isMesh||!frustum.intersectsObject(o))return;
 let mat=o.material,geom=o.geometry,idx=geom.index?.array,attrs=geom.attributes,coords=attrs.position.array,norm=attrs.normal.array,uv=attrs.uv?.array,n=coords.length;
 if(n*3>vertices.length)vertices=new Float32Array(n*3);
 let v=vertices,M=clip.multiplyMatrices(vp,o.matrixWorld).elements,N=nm.getNormalMatrix(o.matrixWorld).elements;
 let base=mat.color.clone().convertLinearToSRGB(),R=base.r*255,G=base.g*255,B=base.b*255;
 let tex=mat.map,arr=null,tw=0,th=0;
 if(tex){let src=tex.image;tw=src.width;th=src.height;arr=tex.userData.bytes;
 if(!arr||mat===screenTex)arr=tex.userData.bytes=src.getContext('2d').getImageData(0,0,tw,th).data}
 for(let i=0,j=0,u=0;i<n;i+=3,j+=8,u+=2){
 let x=coords[i],y=coords[i+1],z=coords[i+2],d=M[3]*x+M[7]*y+M[11]*z+M[15],inv=1/Math.max(.05,d);
 v[j]=(1+inv*(M[0]*x+M[4]*y+M[8]*z+M[12]))*.5*W;v[j+1]=(1-inv*(M[1]*x+M[5]*y+M[9]*z+M[13]))*.5*H;v[j+2]=inv;
 if(tex){v[j+6]=uv[u]*(tw-1)*inv;v[j+7]=(1-uv[u+1])*(th-1)*inv;continue}
 x=norm[i];y=norm[i+1];z=norm[i+2];let a=N[0]*x+N[3]*y+N[6]*z,b=N[1]*x+N[4]*y+N[7]*z,c=N[2]*x+N[5]*y+N[8]*z;let s=1/Math.sqrt(a*a+b*b+c*c);a*=s;b*=s;c*=s;
 let l=Math.max(0,-a*.565+b*.697+c*.439),f=Math.max(0,.84*a+.18*b-.51*c);
 let bright=.805+b*.088+l*.274+f*.092,glow=24*f**4,ff=clamp((d-10)*.056,0,.7),bri=bright*(1-ff);
 v[j+3]=Math.min(255,R*(bri-.053*(1-l))+glow+ff*222+l*12);
 v[j+4]=Math.min(255,G*bri+glow+ff*244+4);
 v[j+5]=Math.min(255,B*(bri+.079*(1-l))+glow+ff*255+7);
 }
 let count=idx?idx.length:n/3;
 for(let h=0;h<count;h+=3){
 let a=(idx?idx[h]:h)*8,b=(idx?idx[h+1]:h+1)*8,c=(idx?idx[h+2]:h+2)*8;
 let x0=v[a],y0=v[a+1],x1=v[b],y1=v[b+1],x2=v[c],y2=v[c+1];
 let ab=x1-x0,ac=x2-x0,bc=y1-y0,ca=y2-y0,A=ab*ca-bc*ac;
 if(A>=-.001)continue;
 let xL=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),xR=Math.min(W-1,Math.floor(Math.max(x0,x1,x2))),yT=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),yB=Math.min(H-1,Math.floor(Math.max(y0,y1,y2)));
 if(yB<yT||xR<xL)continue;
 let dx1=ca/A,dx2=-bc/A,dy1=-ac/A,dy2=ab/A;
 for(let y=yT;y<=yB;y++){
 let u=(xL-x0)*dx1+(y-y0)*dy1,k=(xL-x0)*dx2+(y-y0)*dy2;
 for(let x=xL,p=y*W+xL;x<=xR;x++,p++,u+=dx1,k+=dx2){
 if(u<-.00001||k<-.00001||u+k>1.00001)continue;
 let w=1-u-k,Z=w*v[a+2]+u*v[b+2]+k*v[c+2];if(Z<=zbuf[p])continue;
 if(tex){let j=((Math.round((v[a+7]*w+v[b+7]*u+v[c+7]*k)/Z)*tw)+Math.round((v[a+6]*w+v[b+6]*u+v[c+6]*k)/Z))*4;
 if(mat.transparent){let mix=1-arr[j+3]*mat.opacity*.003;let rgb=pixels[p];pixels[p]=255<<24|((rgb&255)*mix)|((((rgb>>8)&255)*mix)<<8)|((((rgb>>16)&255)*(.16+.84*mix))<<16);continue}
 pixels[p]=255<<24|arr[j]|(arr[j+1]<<8)|(arr[j+2]<<16);
 }else pixels[p]=255<<24|(v[a+3]*w+v[b+3]*u+v[c+3]*k)|((v[a+4]*w+v[b+4]*u+v[c+4]*k)<<8)|((v[a+5]*w+v[b+5]*u+v[c+5]*k)<<16);
 zbuf[p]=Z;
 }}}
 }
 // Ambient occlusion about silhouettes, contacts and folds
 function occlude(x0,y0,x1,y1){
 let taps=[2,W*3,4*W+3,4*W-6,9,-10*W+4,7*W+11,15*W-10,-20*W+1,22*W+16,27*W-18,30];
 for(let y=y0;y<y1;y+=2)for(let x=x0,i=y*W+x0;x<x1;x+=2,i+=2){
 let z=zbuf[i],occ=0;
 for(let t=0;t<12;t++){let d=taps[t],j=zbuf[i+d]-z,k=zbuf[i-d]-z,lim=.002+.00095*t;
 if(j>.00012&&j<lim&&j+k>.00013)occ+=1-j/lim;if(k>.00012&&k<lim&&k+j>.00013)occ+=1-k/lim}
 ao[i]=Math.min(91,occ*7)
 }
 for(let y=y0;y<y1;y+=2)for(let x=x0,i=y*W+x0;x<x1;x+=2,i+=2)soft[i]=((ao[i-4]||0)+(ao[i-2]||0)+ao[i]+(ao[i+2]||0)+(ao[i+4]||0))/5;
 for(let y=y0;y<y1;y+=2)for(let x=x0,i=y*W+x0;x<x1;x+=2,i+=2){let occ=((soft[i-4*W]||0)+(soft[i-2*W]||0)+soft[i]+(soft[i+2*W]||0)+(soft[i+4*W]||0))*.000784;
 if(occ<.003)continue;
 for(let j=0;j<4;j++){let p=i+(j&1)+(j>1?W:0),rgb=pixels[p];pixels[p]=255<<24|((rgb&255)*(1-occ))|((((rgb>>8)&255)*(1-occ*.96))<<8)|((((rgb>>16)&255)*(1-occ*.8))<<16)}
 }}
 function render(scene,cam){
 scene.updateMatrixWorld();vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);frustum.setFromProjectionMatrix(vp);
 let key=[angle,tilt,scale,look,+bedSet.visible,+mat.visible,+chair.visible,+cane.visible,cam.position.y,cam.position.z].map(x=>Math.round(x*1200)).join(',');
 let change=last!==key;if(change){last=key;pixels.fill(0xffffedcc);zbuf.fill(0);let shadows=[];staticRoom.traverseVisible(o=>{if(o.isMesh&&o.material!==screenTex){if(o.material.transparent)shadows.push(o);else draw(o)}});shadows.forEach(draw);cacheZ.set(zbuf);cacheRGB.set(pixels)}
 else{pixels.set(cacheRGB);zbuf.set(cacheZ)}
 props.traverseVisible(draw);if(bedSet.visible)monitor.traverseVisible(o=>{if(o.material===screenTex)draw(o)});pt.root.traverseVisible(draw);if(drug&&drug.visible)drug.traverseVisible(draw);
 occlude(0,0,W-1,H-1);ctx.putImageData(img,0,0)
 }
 return {setSize,render}
}
let boxes=[];
export function tray(items){
 if(drug){room.remove(drug);drug.traverse(m=>{if(m.material?.map&&m.material!==shadow){m.material.map.dispose();m.material.dispose()}});drug=null}
 boxes=[];if(!items)return;
 drug=group(room,0,1.82,2.095);drug.rotation.order='YXZ';drug.rotation.x=-.19;
 box(drug,0x42618b,0,-.224,0,2.56,.082,.66,.041);
 box(drug,0xeaf6ff,0,-.177,0,2.57,.066,.661,.031);
 items.forEach((m,j)=>{
 let b=group(drug,(j-(items.length-1)*.5)*.81,.046,-.024);boxes.push(b);
 box(b,white,0,0,0,.745,.398,.248,.021);
 let mat=paint(430,216,(g,w,h)=>{
 g.fillStyle='#fffeff';g.fillRect(0,0,w,h);g.fillStyle=m.color;g.fillRect(0,153,w,63);g.fillRect(0,0,w,14);
 g.fillStyle='#142847';g.font='800 66px Arial';g.fillText(m.brand,21,111,390);
 g.fillStyle='white';g.font='bold 34px Arial';g.fillText('SIMULATION',20,197);
 g.fillRect(372,178,34,10);g.fillRect(384,166,10,34)
 });plane(b,mat,0,0,.126,.722,.375);
 box(b,new T.Color(m.color).getHex(),0,.201,0,.732,.012,.042);
 });
}
