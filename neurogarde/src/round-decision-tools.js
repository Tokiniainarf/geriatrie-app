// Documents et comparaisons de mesures dans le dossier du cas.
import {smooth} from './round-worktop.js';
import {instrument,stylus} from './round-toxicity-tools.js';
import {syringePump} from './round-pump.js';
const {sin,PI}=Math;
export const decisionTools={feuillets:documents,courbe:observations,pse:syringePump};

function observations(set){
 const {device,begin,finish,txt,line,pill}=instrument(set,true);
 const point=stylus(set,0x597c9a);
 const text='#e9f8ff',mint='#75ecd6',amber='#ffca76',grid='#395c6e',bg='#09293a';
 function draw(pain,values,stage){
  if(!begin([pain,values,stage].join('/'),bg))return;
  txt(pain?'Algoplus   ·   Jeanne':'Natrémie   ·   mmol/L',44,63,54,text);
  line(0,123,960,123,grid,4);
  if(pain){
   const names=['Au repos','Au soin','Soin suivant'];
   // Trois mesures distinctes. Pas de moyenne entre repos et soin.
   for(let j=0;j<3;j++){
    const y=206+j*128;
    if(j>stage)break;
    const c=values[j]>=2?amber:mint;
    txt(names[j],42,y,48,text);
    for(let i=0;i<5;i++)pill(374+i*74,y-31,62,65,i<values[j]?c:grid);
    txt(values[j]+' / 5',832,y,53,c,'center')
   }
   if(stage>=3)txt('Seuil d’alerte   ≥ 2 / 5',483,558,47,amber,'center')
  }else{
   const [first,end]=values;
   // Deux prélèvements du cas, sans inventer de valeur intermédiaire.
   for(let j=0;j<2;j++){
    const x=243+j*469;
    if(j>stage)break;
    line(x-132,381,x+132,381,grid,6);
    txt(j?'H6':'H0',x,204,53,text,'center');
    txt(String(values[j]),x,309,99,j?amber:mint,'center')
   }
   if(stage>0){
    line(381,289,568,289,text,8);
    line(523,254,569,289,text,8);line(523,324,569,289,text,8)
   }
   if(stage>=2){
    pill(71,425,818,135,'#194153');
    txt('+'+(end-first)+' mmol/L en 6 h',480,492,60,amber,'center')
   }
  }
  finish()
 }
 return (camera,t,{pain,trend})=>{
  const pan=smooth(t/1.683),track=smooth((t-.725)/.914);
  const a=1-smooth(t/.713),b=smooth((t-1.719)/.919);
  const stage=pain?1+(t>1.61)+(t>2.19):0+(t>1.09)+(t>1.758);
  set.look(camera,0,.228,.003,1.922-.226*pan,2.486-.334*pan,-.17*(1-pan),1.118+.323*pan);
  draw(!!pain,pain||trend,stage);
  point(device,pain?811:231+475*track,pain?335+128*track:358,a+b,camera)
 }
}

function documents({deck,deps,hands,counter,vec,look,ink}){
 const {group,cyl,pipe,box,shade,batch,plane,paint}=deps;
 counter();
 const file=group(deck,0,.007,0);
 shade(deck,0,.004,.046,3.126,2.342,.43);
 box(file,0x346774,0,.022,0,2.605,.042,1.846,.02);
 box(file,0x448290,.59,.049,-.918,.937,.039,.128,.018);
 box(file,0xf6f1db,0,.075,0,2.492,.071,1.728,.016);
 box(file,0xfbfafa,0,.116,0,2.486,.019,1.714,.008);
 box(file,0x74babc,-1.203,.134,0,.079,.011,1.747,.006);
 box(file,0xbed0da,0,.131,0,.011,.007,1.628);
 for(const d of [-1,1]){
  const y=.141,z=d*.489;
  cyl(file,ink,-1.202,y,z,.043,.018);
  pipe(file,0xe3e9ee,[[-1.325,.034,z],[-1.33,.171,z],[-1.26,.205,z],[-1.201,.186,z],[-1.201,.149,z]],.013)
 }
 batch(file);
 const newPage=group(file);
 box(newPage,0xa9bbc0,0,.003,0,1.153,.014,1.643,.006);
 box(newPage,0xffffff,0,.014,0,1.145,.01,1.632);
 const clip=group(newPage,0,.034,-.805);
 box(clip,ink,0,0,0,.298,.05,.101,.017);
 for(const d of [-1,1]){
   const y=.035*d;
   pipe(clip,0x9eafb8,[[-.079,y,-.021],[-.103,y,.132],[-.071,y,.146],[.07,y,.146],[.103,y,.132],[.079,y,-.021]],.011)
 }
 const card=(holder,x,y)=>{
  const page=paint(590,840,()=>{});
  plane(holder,page,x,y,0,1.118,1.59).rotation.x=-PI/2;
  const g=page.map.image.getContext('2d');
  return (title,rows,n,tag)=>{
   const blue='#163d53',green='#00776f';
   g.fillStyle='#fffcf8';g.fillRect(0,0,590,840);
   g.textAlign='left';g.textBaseline='middle';
   g.fillStyle=blue;g.font='bold 64px Arial';g.fillText(title,30,131,522);
   g.fillStyle=green;g.fillRect(34,202,520,8);
   rows.forEach(([q,a],i)=>{
    const y=282+i*198;
    g.fillStyle=blue;g.font='bold 57px Arial';g.fillText(q,30,y,526);
    g.font='50px Arial';g.fillStyle=green;g.fillText(a,31,y+72,519);
    g.fillStyle='#ccdbe0';g.fillRect(32,y+127,509,4)
   });
   if(n){
    g.fillStyle='#def1e9';g.fillRect(19,645,546,129);
    g.beginPath();g.moveTo(46,702);g.lineTo(73,733);g.lineTo(121,675);
    g.lineWidth=14;g.strokeStyle=green;g.stroke();g.font='bold 56px Arial';
    g.fillStyle=green;g.fillText(tag,145,711,379)
   }
   delete page.map.userData.bytes;page.map.needsUpdate=true
  }
 };
 const left=card(file,-.574,.133),right=card(newPage,0,.021);
 let last='';
 return (camera,t,{document})=>{
  const witness=document==='witness',arrive=smooth((t-.233)/1.52),lift=sin(PI*arrive);
  const out=smooth((t-1.8)/.953),clipped=smooth((t-1.611)/.41);
  const stage=+(t>.435)+ +(t>2.193);
  const key=document+stage;
  if(key!==last){
   last=key;
   left('Directives',witness?[['Luc','Texte relu'],['Accord','Exprimé']]:[['Luc','Identité vérifiée'],['Écrit','Daté et signé']],stage,'Vérifié');
   right(witness?'Attestation':'Examen',witness?[['Témoin 1','Sœur désignée'],['Témoin 2','Ami de Luc']]:[['Situation','Prévue'],['Volontés','Applicables']],stage>1,witness?'Jointe':'Au dossier')
  }
  newPage.position.set(.602+1.527*(1-arrive),.144+.182*lift,.276*(1-arrive)+.161*lift);
  newPage.rotation.set(.061*lift,-.21*(1-arrive),.145*lift);
  clip.position.z=-.797-.102*(1-clipped);
  clip.position.y=.039+.1*(1-clipped);clip.visible=t>1.61;
  const pan=smooth((t-1.1)/1.628);
  look(camera,-.305*(1-arrive),.187,0,1.908+.116*pan,2.097+.58*pan,-.189*(1-pan),1.291+.194*pan);
  if(out>.997)hands.right.hide();
  else hands.right.place(newPage.localToWorld(vec(-.183+.52*out,.036+.36*out,.743+.747*out)),
   {size:.373,anchor:'pinch',angle:.47,tilt:-.394,grip:.836-.447*out,roll:.37,camera:camera.quaternion})
 }
}
