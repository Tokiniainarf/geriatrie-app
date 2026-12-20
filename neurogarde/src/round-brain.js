// Écran de synthèse du cas fictif. Schémas originaux et non coupes de
// patient. Dans ces deux vues, la droite du patient est à gauche à l'écran.
import {smooth} from './round-worktop.js';
const {PI}=Math;
const blood='#f6fbfb',tissue='#59718d',sulcus='#3c526f',danger='#ffa764',aqua='#8be4d7';
const outline='M0,-195 C34,-222 90,-211 111,-178 C165,-181 187,-150 184,-109 C229,-91 233,-42 212,-12 Q247,26 210,70 C215,116 189,136 164,142 C151,183 115,192 87,181 C62,214 23,209 0,187';
function shape(g,d,stroke,w=4,fill=''){
 const p=new Path2D(d);
 if(fill){g.fillStyle=fill;g.fill(p)}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
}
function brain(g,axial){
 g.save();g.scale(axial?.91:1.298,axial?1.041:.808);
 const relief=['M81,-192 Q53,-167 96,-130 T78,-63','M3,-127 Q42,-151 61,-109 T87,-101','M14,-60 C42,-94 63,-55 44,-31','M165,-138 C113,-137 154,-96 117,-79','M191,-65 C158,-36 111,-73 92,-2','M210,-12 C156,6 136,-41 136,42','M166,142 Q180,87 142,91 Q101,90 136,150','M191,76 C125,41 76,78 86,118','M112,185 C104,146 74,157 53,116','M9,79 Q54,82 26,130 T41,175'];
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  shape(g,outline+'Z','#263e5a',6,tissue);
  for(const p of relief)shape(g,p,sulcus,7);
  g.restore()
 }
 g.restore()
}
function artery(g,k){
 g.save();g.translate(480,327);
 brain(g,false);
 for(const side of [-1,1]){
   const left=side>0;
   g.save();g.scale(side,1);
   // Carotide interne, bifurcation vers l'artère cérébrale antérieure
   // (médiale) et segment M1 de l'artère cérébrale moyenne (latéral).
   shape(g,'M76 177 C76 122 42 129 54 88 Q77 67 68 46',blood,23);
   shape(g,'M68 46 Q38 65 15 32 L9 -109',blood,12);
   shape(g,'M9 -76 Q22 -129 59 -139 M14 29 L0 29',blood,6);
   const branches=left?'#8f9eb1':blood;
   if(left)g.setLineDash([9,13]);
   shape(g,'M68 46 Q117 28 171 31',branches,16);
   shape(g,'M171 31 Q226 -24 242 -52 M171 31 Q218 42 249 83',branches,12);
   shape(g,'M187 15 Q185 -20 156 -62 T149 -116 M204 -4 Q252 -12 274 -46 M225 58 Q215 113 184 125 M226 60 Q223 41 269 24',branches,7);
   g.setLineDash([]);
   if(left){
     shape(g,'M68 46 Q91 37 114 34',blood,17);
     shape(g,'M123 33 L141 32','#9a372f',19);
     g.fillStyle=danger;g.beginPath();g.arc(122,33,10,0,PI*2);g.fill()
   }
   g.restore()
 }
 if(k>0){
   g.strokeStyle=danger;g.lineWidth=7;
   g.beginPath();g.arc(129,33,37,0,2*PI*k);g.stroke();
   if(k>.813)shape(g,'M158 9 L235 -119 H303',danger,6)
 }
 g.restore()
}
function subdural(g,k){
 g.save();g.translate(480,323);
 g.beginPath();g.ellipse(0,0,227,233,0,0,PI*2);
 g.fillStyle='#192e43';g.fill();g.strokeStyle='#d3e2ea';g.lineWidth=19;g.stroke();
 brain(g,true);
 // Croissant extra-axial à la convexité droite, sous la boîte crânienne.
 shape(g,'M-84 -197 C-257 -133 -258 119 -87 193 C-177 116 -156 36 -158 5 C-154 -71 -193 -110 -84 -197 Z',null,0,blood);
 if(k>0){
   g.globalAlpha=k;
   shape(g,'M-196 -37 L-286 -127 H-349',danger,7);
   g.beginPath();g.arc(-196,-37,13,0,PI*2);g.fillStyle=danger;g.fill()
 }
 g.restore()
}
function chart(g,hematoma,k){
 const caption=(s,x,y,sz,c='#f7fcff',w=922)=>{
  g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font='bold '+sz+'px Arial';g.fillText(s,x,y,w)
 };
 g.fillStyle='#102a40';g.fillRect(0,0,960,721);g.lineCap=g.lineJoin='round';
 caption(hematoma?'Schéma   ·   Coupe axiale':'Schéma   ·   Vue de face',480,51,48,aqua);
 for(const x of [70,890]){
   g.fillStyle='#244864';g.beginPath();g.arc(x,338,45,0,PI*2);g.fill();
   caption(x<400?'D':'G',x,340,49)
 }
 if(hematoma)subdural(g,k);
 else artery(g,k);
 if(k>.8){
   caption(hematoma?'Hématome sous-dural droit':'Occlusion de M1 à gauche',480,617,56,danger);
   caption(hematoma?'Scanner sans injection':'Angioscanner cérébral',480,676,42)
 }
}
export function brainMonitor({deck,deps}){
 const {box,group,plane,paint,batch,shade}=deps;
 const base=group(deck,3.713,2.159,1.357);
 box(base,0x498097,0,-1.038,.081,2.563,.108,.97,.034);
 box(base,0xb7d2d7,0,-1.594,-.017,2.496,1.034,.857,.065);
 box(base,0x576a78,0,-.583,-.128,.162,.814,.123,.039);
 box(base,0x143147,0,0,0,2.211,1.69,.105,.038);
 box(base,0x88e6cb,.943,-.819,.054,.096,.018,.009,.006);
 const material=paint(960,721,()=>{});
 const screen=plane(base,material,0,0,.056,2.108,1.583);
 screen.castShadow=screen.receiveShadow=false;
 batch(base);shade(deck,3.713,.007,1.357,3.645,1.419,.577);
 const g=material.map.image.getContext('2d');
 let last='';
 return (t,mode)=>{
   const review=smooth((t-3.184)/1.194);
   const k=Math.round(12*smooth((t-4.211)/.839));
   const key=mode+'-'+k;
   if(key!==last){
    chart(g,mode==='subdural',k/12);
    delete material.map.userData.bytes;
    material.map.needsUpdate=true;
    last=key
   }
   return review
 }
}
