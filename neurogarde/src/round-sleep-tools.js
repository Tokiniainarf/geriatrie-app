import {smooth,clamp} from './round-worktop.js';
import {nightPath} from './round-night.js';
const {sin,cos,PI}=Math;
export const sleepTools={journal:diary,semainier:pillbox,trajet:nightPath};

// L'agenda distingue les éveils décrits, les heures de sommeil estimées
// et une sieste de jour. Aucune courbe n'est censée provenir d'un capteur.
function diary({deck,deps,counter,vec,look,ink,hands}){
 const {group,cyl,pipe,box,ball,batch,ring,plane,paint,shade}=deps;
 counter();
 const book=group(deck,0,.01,0);
 shade(deck,0,.004,.03,2.994,2.281,.44);
 box(book,0x236779,0,.023,0,2.268,.042,1.743,.03);
 for(let i=0;i<4;i++)box(book,i%2?0xfffbef:0xede7dc,.005,.053+.015*i,.005,2.217,.019,1.649,.009);
 box(book,0xfffcf0,.026,.123,.007,2.179,.037,1.638,.01);
 for(let i=0;i<9;i++){
  const z=(i-4)*.174;
  ring(book,0x82959c,-1.042,.123,z,.104,.017);
  box(book,ink,-.944,.14,z,.045,.009,.05,.004)
 }
 // Le marque-page et les onglets restent hors de la zone annotée.
 for(let i=0;i<3;i++)box(book,[0x39ae9a,0xf3bd59,0xd66d58][i],1.107,.097,-.578+.297*i,.209,.029,.251,.014);
 const screen=paint(983,759,()=>{});
 plane(book,screen,.083,.144,.009,1.963,1.518).rotation.x=-PI/2;
 batch(book);
 const g=screen.map.image.getContext('2d');
 function say(txt,x,y,b,color='#143653',where='left',maxW=901){
  g.fillStyle=color;g.textAlign=where;g.font='bold '+b+'px Arial';g.textBaseline='middle';g.fillText(txt,x,y,maxW)
 }
 function fill(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 const nightColor='#234b7d',wake='#ffcb73';
 let last='';
 function mark([hours,nap],stage){
  const key=hours.join(',')+nap.join(',')+':'+stage;
  if(last===key)return;
  last=key;
  fill(0,0,983,759,'#fffdf5');
  for(let i=0;i<15;i++)fill(29,42+i*52,913,2,'#dbe6ea');
  const [bed,asleep,up,returned,end]=hours;
  const x=h=>40+895*(h-bed)/(end-bed),label=h=>String(h%24)+' h';
  say('Ma nuit',35,73,71);
  say('Sieste  '+label(nap[0])+' – '+label(nap[1]),927,74,43,'#70400b','right',456);
  for(let i=0;i<4;i++){
   const h=hours[i],h2=hours[i+1];
   fill(x(h),235,x(h2)-x(h)-5,116,i%2?nightColor:wake);
   say(h2-h+' h',.5*(x(h)+x(h2))-2,295,47,i%2?'#ffffff':'#73440a','center',x(h2)-x(h)-13);
  }
  for(const h of hours)say(label(h),x(h),190,39,'#143653','center',84);
  for(const [x0,color,name] of [[48,wake,'Éveil'],[450,nightColor,'Sommeil']]){
    fill(x0,397,55,50,color);say(name,x0+73,425,48)
  }
  if(stage){
   const q=smooth(stage/21);
   for(const [a,b] of [[asleep,up],[returned,end]]){
    const u=a===asleep?Math.min(1,q*2):Math.max(0,q*2-1);
    fill(x(a),358,(x(b)-x(a)-4)*u,13,'#0e8c70')
   }
   if(stage>=10)say('Au lit     '+(end-bed)+' h',37,550,55);
   if(stage>=21){
    fill(35,605,905,125,'#deefe6');
    say('Sommeil   '+(up-asleep)+' h + '+(end-returned)+' h = '+(end-returned+up-asleep)+' h',489,670,55,'#006d60','center',879)
   }
  }
  delete screen.map.userData.bytes;screen.map.needsUpdate=true
 }
 return function(camera,t,data){
  const v=clamp((t-.421)/1.791),a=1-smooth(t/.461),b=smooth((t-2.147)/.668);
  const c=smooth(t/1.056);
  look(camera,.06*c,.162,.003,2.169-.335*c,2.751-.546*c,-.188*(1-c),1.123+.313*c);
  mark(data.night,Math.round(v*21));
  if(a+b>.987)hands.right.hide();
  else{
   const [start,asleep,up,returned,end]=data.night[0];
   const p=smooth(v),k=clamp((p-.441)/.118);
   const hours=p<=.5?asleep+(up-asleep)*p*2:up+(end-returned)*(p-.5)*2;
   const x=(hours+(returned-up)*smooth(k)-start)/(end-start);
   hands.right.place(book.localToWorld(vec(-.818+1.79*x+.418*(a+b),.18+.218*(a+b)+.05*sin(k*PI),.156+.83*(a+b))),
     {size:.326,point:.993,angle:.669,grip:.126,tilt:-.394,roll:.274,anchor:'index',camera:camera.quaternion})
  }
 }
}

// Reconstitution sur le pilulier de Martin. Le second fragment est isolé
// dans une coupelle de retour. Aucun geste d'administration n'est simulé.
function pillbox({deps,deck,counter,mat,vec,look,hands,label,ink}){
 const {T,box,cyl,group,batch,ring,shade,pipe}=deps;
 counter();mat(0xc9dce8,0x2a608b);
 const tray=group(deck,-.051,.053,-.13);
 box(tray,ink,0,.052,-.059,2.047,.098,.809,.048);
 const width=.279,active=3,names=['LU','MA','ME','JE','VE','SA','DI'];
 let hinge;
 for(let j=0;j<7;j++){
  const x=(j-active)*width;
  const cell=group(tray,x,.099,0),selected=j===active;
  box(cell,selected?0xffecb2:0xbce9dd,0,.006,.062,.27,.014,.512,.006);
  for(let k of [-1,1]){
    box(cell,0x385979,.132*k,.047,.048,.014,.103,.559,.005);
    box(cell,0x385979,0,.048,k*.26+.045,.265,.103,.016,.005)
  }
  label(cell,0,.004,-.333,.233,.158,names[j],'#ffffff','#163b58');
  const lid=group(cell,0,.101,-.213);
  const cover=group(lid,0,0,.266);
  box(cover,selected?0xf9aa41:0x379786,0,.019,0,.25,.034,.515,.014);
  box(cover,selected?0xffcd6c:0x82cabb,0,.041,-.015,.221,.016,.436,.009);
  for(let k=-1;k<=1;k++)box(cover,0xfffaf0,0,.051,.157+.032*k,.128,.004,.009);
  const axle=cyl(lid,0xd8dddf,0,.027,0,.018,.235);
  axle.rotation.z=PI/2;
  if(selected)hinge=lid;
 }
 label(tray,0,.037,.624,.732,.189,'SOIR','#eafaff','#173f59');
 const cup=group(deck,.646,.054,.472);
 cyl(cup,0xfdfefd,0,.025,0,.244,.04);
 const lip=ring(cup,0xe58755,0,.075,0,.23,.023);lip.rotation.x=PI/2;
 cyl(cup,0xf7baa0,0,.049,0,.211,.009);
 label(cup,0,.008,.307,.426,.11,'À écarter','#993d20','#fff3e9');
 shade(deck,.631,.051,.467,.811,.784,.433);
 batch(cup);batch(tray,hinge);
 const make=(z,angle)=>{
  const pill=group(tray,0,.155,z);
  box(pill,0xcacdd2,0,-.011,0,.108,.042,.113,.016);
  box(pill,0xfffef9,0,.01,0,.109,.037,.115,.019);
  box(pill,0xebe6d9,-.046,.018,0,.009,.012,.09,.004);
  pill.rotation.y=angle;batch(pill);return pill
 };
 make(-.071,-.147);const loose=make(.157,.165);
 return function(camera,t){
  const a=1-smooth(t/.385),unseal=smooth((t-.305)/.678),grasp=smooth((t-1.11)/.469);
  const lift=smooth((t-1.523)/.372),slide=smooth((t-1.764)/.722),land=smooth((t-2.355)/.373),leave=smooth((t-2.668)/.642);
  const near=smooth((t-.325)/1.076),end=smooth((t-2.346)/1.037);
  const rot=-PI*.717*unseal;
  const ttl=1.986-.67*near+.401*slide;
  look(camera,.048+.233*slide,.188,-.047+.209*slide,ttl,2.455-1.293*near+.577*slide+.156*end,-.123*(1-near)+.057*slide,1.312-.152*near+.234*slide);
  hinge.rotation.x=rot;
  loose.position.set(slide*.687,.155+.238*lift-.307*land,.157+.443*slide);
  loose.rotation.y=.165+.33*slide;
  if(a+leave>.982){hands.right.hide();return}
  const latch=hinge.localToWorld(vec(.036,.054,.48)).clone();
  const tip=loose.localToWorld(vec(.031+.725*leave,.032+.202*leave,.011+.479*leave));
  latch.lerp(tip,grasp);latch.y+=.196*sin(grasp*PI);latch.x+=.61*a;latch.z+=.628*a;
  hands.right.place(latch,{size:.292,angle:.791+.186*grasp,roll:.653,tilt:-.531,
   grip:.719+.241*grasp-.66*leave,point:.012,camera:camera.quaternion})
 }
}
