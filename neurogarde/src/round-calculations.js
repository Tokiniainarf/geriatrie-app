// Le joueur vient de calculer la valeur. Le geste rend visible son effet
// dans le dossier du cas ou sur la table. Aucune commande supplémentaire.
import {smooth,clamp} from './round-worktop.js';
import {instrument,stylus} from './round-toxicity-tools.js';
import {packet} from './round-pharmacy.js';
const {sin,PI}=Math;
const navy='#173e54',sea='#08796e',light='#fbfdfc',mint='#bdeee2';
export const calculationTools={doseNote:review,riskChart:risk,gcsNote:neuro,bpDiff:pressure,portion:portions,sugarBag:sachet};
const focus=(set,camera,t,sign=1)=>{
 const pan=smooth((t-.072)/1.52);
 set.look(camera,.031*(1-pan),.226,.009,2.174-.524*pan,2.579-.372*pan,.082*sign*(1-pan),1.256+.15*pan)
};
function review(set){
 const pad=instrument(set,false),pen=stylus(set,0x106784);
 const {begin,device,g,txt,pill,finish,line}=pad;
 return (camera,t,d)=>{
  if(!d.answered)t=0;
  const progress=smooth((t-.384)/.696),mark=smooth((t-1.153)/.382),stage=(t>.578?1:0)+(t>1.536?1:0);
  const y=326;
  if(begin([d.patient,d.quantity,d.mode,d.answered,stage,Math.floor(progress*14),Math.floor(mark*12)].join(),light)){
    g.fillStyle=navy;g.fillRect(0,0,960,103);
    txt('Simulation   /   '+d.patient,46,56,52,light);
    txt(d.drug,47,181,70,navy,'left',870);
    pill(42,245,874,167,'#e1f3eb');
    txt(d.mode,71,327,45,sea,'left',355);
    txt(stage?d.quantity:'…',864,318,80,navy,'right',398);
    line(491,381,491+355*progress,381,sea,5);
    txt(d.answered?d.frequency:'Voie orale',52,467,52,navy);
    const color=stage===2?sea:'#4c6a7c';
    if(mark>0){
     line(53,548,68,561,sea,10);line(68,561,68+21*mark,561-38*mark,sea,10)
    }
    if(d.answered)txt(d.check,111,547,45,color,'left',796);
    finish()
  }
  const away=1-smooth(t/.35)+smooth((t-1.54)/.535);
  const slide=smooth((t-1.032)/.342);
  device.rotation.y=.055*(1-smooth(t/.583));
  focus(set,camera,t,-1);
  pen(device,(1-slide)*(491+355*progress)+slide*(56+36*mark),
   (1-slide)*(y+55)+slide*(548+13*sin(PI*mark)-22*mark),away,camera)
 }
}
function risk(set){
 const {device,begin,finish,txt,g,pill}=instrument(set,false),pen=stylus(set,0x287a68);
 return (camera,t,d)=>{
  const n=d.points.length,stamp=clamp((t-.22)/2.074)*n,index=Math.min(n-1,Math.floor(stamp));
  const cell=i=>[239+455*(i%2),171+110*Math.floor(i/2)];
  const step=Math.floor(stamp),complete=t>2.495;
  if(begin([d.patient,d.title,step,complete].join(),light)){
    g.fillStyle=navy;g.fillRect(0,0,960,98);
    txt(d.title+'   /   '+d.patient,42,52,54,light);
    for(const [i,[what,value]] of d.points.entries()){
      const [x,y]=cell(i),inked=i<step;
      pill(x-202,y-46,426,93,inked?'#ddf2eb':'#eff3f5');
      txt(what,x-177,y,45,navy,'left',288);
      if(inked)txt(value,x+198,y,58,sea,'right',67);
    }
    if(complete){
     pill(37,476,877,111,sea);
     txt('Total',68,536,51,light);
     txt(d.total,876,536,74,light,'right');
    }
    finish()
  }
  const from=cell(index),to=cell(index===n-1?index:index+1);
  const s=smooth((stamp-index-.566)/.434);
  focus(set,camera,t,1);
  pen(device,from[0]+177+s*(to[0]-from[0]),from[1]+13+s*(to[1]-from[1]),1-smooth(t/.22)+smooth((t-2.268)/.48),camera);
 }
}
function neuro(set){
 const {device,begin,finish,txt,g,pill,line}=instrument(set,true),pen=stylus(set,0x138672);
 return (camera,t,d)=>{
   if(!d.answered)t=0;
   const count=+(t>.463)+ +(t>1.009)+ +(t>1.555),record=t>2.036;
   const dark='#123145';
   if(begin([d.initial,count,record,d.answered].join(),dark)){
    txt('Glasgow',49,69,69,light);
    txt(d.time,913,69,51,mint,'right');
    line(46,125,914,125,'#3b5d71');
    for(let i=0;i<3;i++){
     const x=183+296*i;
     txt(['Ouverture','Parole','Motricité'][i],x,201,49,light,'center',255);
     pill(x-126,256,252,131,i<count?'#135d65':'#24455b');
     if(i<count)txt(['E','V','M'][i]+d.signs[i],x,325,79,mint,'center');
     else if(!d.answered)txt((d.initial?['Spontanée','Orientée','Obéit']:['À la voix','Confuse','Obéit'])[i],x,325,46,mint,'center',230);
    }
    if(record){
      line(46,431,914,431,'#3b5d71');
      const total=d.signs.reduce((sum,n)=>sum+n,0);
      txt(d.initial?'Initial':'Précédent   15',53,514,51,light);
      txt(total+' / 15',905,515,88,d.initial?mint:'#ffcea1','right')
    }
    finish()
   }
   const off=1-smooth(t/.46)+smooth((t-1.676)/.542);
   focus(set,camera,t,1);
   pen(device,199+296*(smooth((t-.5)/.52)+smooth((t-1.019)/.51)),366,off,camera)
 }
}
function pressure(set){
 const {device,begin,finish,txt,pill,line}=instrument(set,true),pen=stylus(set,0x127464);
 return (camera,t,d)=>{
   if(!d.answered)t=0;
   const mark=smooth((t-.406)/1.23),stage=+(t>.431)+ +(t>1.542)+ +(t>2.071);
   const steel='#365969';
   if(begin(stage,'#122f45')){
    txt('Pression   ·   mmHg',51,71,60,light);
    line(45,130,916,130,steel);
    for(const [i,[when,sys,dia]] of [['Couché',142,80],['1 min',118,68],['3 min',116,68]].entries()){
     const x=185+i*298,marked=i===0&&stage||i===2&&stage>=2;
     txt(when,x,198,49,light,'center');
     if(marked)pill(x-133,268,140,96,'#086b68');
     txt(sys,x+2,322,69,marked?mint:light,'right',122);
     txt('/'+dia,x+5,322,59,light,'left',118)
    }
    line(45,415,916,415,steel);
    if(stage===3){
     txt('142 − 116',58,512,66,light);
     txt('26 mmHg',904,512,78,mint,'right')
    }
    finish()
   }
   focus(set,camera,t,-1);
   pen(device,122+mark*599,344-86*sin(PI*mark),1-smooth(t/.441)+smooth((t-1.655)/.561),camera);
 }
}
function portions(set){
 const {deck,deps,counter,mat,hands,pottery,horizontal,vec,look,fabric,spoon}=set;
 const {T,group,cyl,shade,paint,batch,box}=deps;
 counter();mat();fabric(-1.074,.159);
 const spoon2=spoon(deck);spoon2.rotation.y=-PI/2-.117;spoon2.scale.setScalar(.626);
 spoon2.position.set(.997,.141,-.116);
 const setOut=[-1,1].map((s,i)=>{
   const cup=group(deck),color=i?0x344c89:0x14776b;
   pottery(cup,0xfffcf0,[[0,0],[.184,0],[.208,.024],[.252,.34],[.263,.345],[.258,.358],[.231,.347],[.193,.036],[0,.032]]);
   horizontal(cup,color,0,.354,0,.249,.011);
   horizontal(cup,color,0,.075,0,.216,.009);
   cyl(cup,0xf5ebca,0,.349,0,.244,.017);
   box(cup,0xfdfbf5,.179,.347,.19,.102,.008,.102,.004).rotation.y=-.634;
   const top=paint(360,360,(g,w,h)=>{
    g.clearRect(0,0,w,h);g.fillStyle=i?'#314986':'#157260';
    g.beginPath();g.arc(w/2,h/2,179,0,2*PI);g.fill();
    g.fillStyle='#fffbec';g.textAlign='center';g.textBaseline='middle';
    g.font='bold 54px Arial';g.fillText('200 kcal',180,132);
    g.font='bold 63px Arial';g.fillText('15 g',180,203);
    g.font='bold 42px Arial';g.fillText('protéines',180,258)
   });
   const face=new T.Mesh(new T.CircleGeometry(.243,48),top);
   cup.add(face);face.position.y=.36;face.rotation.x=-PI/2;
   batch(cup);
   const shadow=shade(deck,.368*s,.054,.03,.87,.85,.58);
   return {cup,shadow,s}
 });
 return (camera,t,data)=>{
   if(!data.answered){
    const [one,next]=setOut;
    next.cup.visible=next.shadow.visible=false;
    one.cup.position.set(0,.056,0);one.cup.rotation.set(0,0,0);one.shadow.position.x=0;one.shadow.material.opacity=.58;
    hands.left.hide();hands.right.hide();
    look(camera,0,.389,.036,1.091,1.149,.018,1.327);return
   }
   const settle=smooth((t-1.712)/1.062);
   look(camera,0,.209,.022,2.17-.764*settle,2.432-.889*settle,-.158*(1-settle),.657+.649*settle);
   for(const [i,{cup,shadow,s}] of setOut.entries()){
     cup.visible=shadow.visible=true;shadow.position.x=.368*s;
     const hand=i?hands.right:hands.left;
     const start=t-.822*i,slide=1-smooth(start/1.115);
     const away=smooth((start-1.074)/.75);
     cup.position.set((.362+.89*slide)*s,.056+.412*slide,-.024+.62*slide);
     cup.rotation.set(.201*slide,.034*slide*s,-.092*slide*s);
     shadow.material.opacity=.58-.58*slide;
     if(away>.98){hand.hide();continue}
     hand.place(cup.localToWorld(vec((.235+.794*away)*s,.246-.207*away,.062+.546*away)),
      {size:.33,angle:1.05*s,grip:.847-.411*away,tilt:-.424,camera:camera.quaternion})
   }
 }
}
function sachet(set){
 const {deck,deps,hands,counter,look,vec,fabric,mat}=set;
 counter();mat(0xe9f3f1,0x388676);fabric(-1.071,.102);
 const bag=deps.group(deck);
 packet(set,bag,true);bag.scale.setScalar(1.38);
 const shadow=deps.shade(deck,0,.059,.011,.653,.898,.51);
 return (camera,t)=>{
   const lift=smooth((t-.461)/.975),approach=1-smooth(t/.491),turn=smooth((t-.278)/1.144);
   bag.position.set(.107,.078+.437*lift,.009);
   bag.rotation.set(.332*turn,.232*(1-turn),.062*lift);
   shadow.material.opacity=.51-.404*lift;
   look(camera,.08,.113+.39*lift,.003,1.903-.686*lift,1.64-.546*lift,-.285+.337*lift,.802+.192*lift);
   hands.right.place(bag.localToWorld(vec(.149+.631*approach,.062+.128*approach,.162+.526*approach)),{size:.306,tilt:-.828,grip:.75-.573*approach,angle:.991,camera:camera.quaternion})
 }
}
