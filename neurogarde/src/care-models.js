import {createWound,isWound} from './wound-model.js';
import {anatomicalFoot,addFinding,plantarPoint,heelDressing,blanching} from './foot-model.js';
/* Objets de soins originaux. Les maquettes partagent les mêmes matériaux et
 * primitives que les personnages. Tous les libellés lisibles existent aussi
 * dans les boutons HTML. L’axe Z est dirigé vers l’observateur. */
export function careModels({T,actor,group,box,ball,cyl,pipe,ring,rod,mesh,label,plane,paint,batch,shade}){
 const white=0xfffdf5,ink=0x203955,teal=0x007e89,mint=0x7ee0c6,blue=0x367dbd,
   ice=0xdbf0ff,gold=0xf6b754,peach=0xef9367,coral=0xe05b54,pink=0xffc7ba,
   sand=0xf6deaa,red=0xbe3642,apricot=0xffbb7b,plastic=0x87a5bf,skin=0xc58460;
 const pi=Math.PI;
 let hands;
 function disc(p,c,x,y,z,r,h=.038){
   const o=cyl(p,c,x,y,z,r,h);o.rotation.x=pi/2;return o
 }
 function line(p,c,x,y,z,w,h=.024,r=.012){return box(p,c,x,y,z,w,h,.018,r)}
 function text(p,word,bg,x,y,z,w,h,fg='#fff'){
  const mat=paint(320,92,(g,W,H)=>{
    g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
    g.font='800 68px Arial,sans-serif';g.fillText(word,W/2,H/2+3,W-6);
  });
  return plane(p,mat,x,y,z,w,h)
 }
 function cross(p,x,y,z,r,color=white){
  box(p,color,x,y,z,r*.32,r,.029,.015);box(p,color,x,y,z+.003,r,r*.32,.029,.015);
 }
 function tick(p,x,y,z,size=.1,c=teal){
  const k=group(p,x,y,z);
  rod(k,c,[-size*.7,0,0],[-size*.21,-size*.52,0],size*.15);
  rod(k,c,[-size*.21,-size*.52,0],[size*.83,size*.61,0],size*.15);
  return k
 }
 function pillow(p,x,y,z,w,h,color=0x7ac6dc){
  const object=group(p,x,y,z);
  box(object,color,0,0,0,w,h,h*.91,h*.36);
  box(object,0xbce8ef,0,0,0,w+.022,h*.089,h*.95,h*.045);
  for(const a of [-1,1])line(object,0x68afc7,a*(w*.5-.092),0,h*.4,.031,h*.45);
  return object
 }
 function textile(p,model,width=.71){
  const soft=model==='foam',sticky=model==='colloid',fibre=model==='alginate',foil=model==='film';
  const base=sticky?0xedbb72:soft?0xf9a8b3:foil?0x84b9dd:fibre?0xfaf0d3:ice;
  const height=width*.81;
  box(p,base,0,0,0,width,height,soft?.128:.049,width*.079);
  const z=soft?.092:.046;
  box(p,foil?0xb5e0f9:sticky?0xffdd94:soft?0xfff0e2:white,0,0,z,width*.81,height*.77,.036,.034);
  if(sticky||foil){
   for(let i=0;i<2;i++)rod(p,white,[width*(-.24+i*.15),-height*.19,z+.025],[width*(-.09+i*.15),height*.22,z+.025],.013);
  }else if(soft){
   for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)disc(p,0xfabea7,i*width*.142,j*height*.218,z+.024,.022,.011);
  }else if(fibre){
    for(let i=-3;i<=3;i++)pipe(p,i%2?0xdfcb9d:0xf2daac,Array.from({length:6},(_,j)=>[width*(-.34+j*.136),height*(i*.099+.028*Math.sin(i+j*3)),z+.023]),.009);
  }else for(let j=-2;j<=2;j++){
    line(p,0xb9cfd9,0,j*.06,z+.02,width*.69,.011);
    line(p,0xb9cfd9,j*.08,0,z+.022,.011,height*.58);
  }
  if(soft||sticky)box(p,white,width*.377,-height*.346,z+.04,width*.19,height*.23,.013,.012).rotation.z=.22
 }
 function patch(p,n){
  disc(p,apricot,0,0,0,.187,.043);
  disc(p,sand,0,0,.023,.166,.029);
  ring(p,0xb08043,0,0,.042,.101,.01);
  if(n)text(p,n,'#ffdea4',0,0,.048,.12,.12,'#603c24');
 }
 function telephone(p){
  box(p,ink,0,0,0,.392,.692,.095,.082);
  box(p,0xa0e6f4,0,.006,.052,.341,.571,.02,.031);
  disc(p,teal,0,.045,.072,.126);
  cross(p,0,.044,.112,.166);
  line(p,blue,0,-.153,.076,.212,.031);
  line(p,plastic,0,.309,.062,.105,.018);
  line(p,white,0,-.309,.065,.09,.015)
 }
 function watch(p){
  disc(p,blue,0,-.023,0,.3,.134);
  ring(p,ink,0,-.023,.072,.269,.024);
  disc(p,white,0,-.023,.078,.254);
  for(let i=0;i<12;i++){
   const a=i*pi/6;
   line(p,ink,.205*Math.sin(a),-.023+.205*Math.cos(a),.106,.013,i%3?.025:.049).rotation.z=-a
  }
  rod(p,ink,[0,-.02,.12],[0,.145,.12],.015);rod(p,coral,[0,-.02,.12],[.12,.033,.12],.016);
  disc(p,ink,0,-.02,.132,.029);
  box(p,ink,0,.303,0,.121,.052,.069,.021)
 }
 function form(p,kind){
  const calendar=kind==='calendar';
  box(p,calendar?coral:blue,0,0,0,.556,.67,.075,.039);
  box(p,white,0,-.023,.048,.48,.54,.026,.014);
  if(calendar){
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)box(p,!i&&!j?coral:0x9db9d3,j*.135,i*.135-.047,.071,.091,.085,.014,.006);
   for(const side of [-1,1])box(p,ink,side*.14,.292,.041,.045,.142,.077,.022);
  }else{
   box(p,ink,0,.286,.068,.246,.109,.04,.025);
   for(let i=0;i<3;i++){
    line(p,plastic,.05,.105-i*.138,.068,.254);
    tick(p,-.148,.105-i*.138,.069,.056)
   }
   if(kind==='chart'){
    const pen=group(p,.215,-.045,.108);
    box(pen,gold,0,0,0,.065,.498,.062,.022);pen.rotation.z=-.29;
    cyl(pen,ink,0,-.279,0,.029,.07,.002);
   }
  }
 }
 function drink(p,kind){
  const jug=kind==='jug',volume=kind==='volume',straw=kind==='straw';
  const r=jug?.216:.171,h=jug?.614:.473;
  const glass=group(p,jug?-.044:0,-.032,0);
  glass.rotation.x=.22;
  if(jug||kind==='cup')ring(glass,teal,r,.018,0,.132,.034).scale.y=1.25;
  cyl(glass,0xd3f3ff,0,0,0,r,h,r*.88);
  cyl(glass,volume?gold:0x4abde5,0,-h*.13,0,r*.98,h*.74,r*.89);
  cyl(glass,0x77deed,0,h*.5+.002,0,r*.89,.016);
  ring(glass,teal,0,h*.5,0,r,.013).rotation.x=pi/2;
  for(let i=0;i<4;i++)line(glass,ink,-.02,i*.073-.151,r*.974,i%2?.054:.104,.015);
  if(straw)pipe(glass,coral,[[0,h*.44,0],[.09,.39,0],[.2,.419,0]],.019);
  if(jug)box(glass,teal,-.024,h*.54,0,r*2+.05,.047,r*1.95,.021)
 }
 function plate(p,x,y,z,r,full){
  const dish=group(p,x,y,z);
  dish.scale.setScalar(r);
  disc(dish,white,0,0,0,1,.112);
  ring(dish,0x9ec9d9,0,0,.061,.858,.038);
  if(!full)return dish;
  ball(dish,sand,.17,.27,.15,.525,.341,.156);
  ball(dish,peach,-.299,-.161,.17,.334,.423,.157).rotation.z=.38;
  for(const [x,y] of [[.421,-.22],[.255,-.46],[.482,-.433],[-.41,.379],[-.564,.159]])ball(dish,0x60b869,x,y,.176,.141,.143,.111);
  return dish
 }
 function shoe(p,boot){
   box(p,ink,0,-.19,0,.734,.124,.373,.065);
   box(p,boot?blue:peach,.097,-.085,.011,.526,.179,.344,.072);
   box(p,boot?ink:coral,-.196,boot?.045:-.066,0,.302,boot?.5:.23,.347,.062);
   for(let i=0;i<(boot?3:2);i++)box(p,ice,boot?-.17:i*.089-.029,boot?.158-i*.126:-.021,.18,boot?.34:.045,boot?.058:.139,.034,.016).rotation.z=boot?0:.19
 }
 function vial(p){
  cyl(p,ice,0,.012,0,.111,.561);
  ball(p,ice,0,-.253,0,.111,.106,.111);
  cyl(p,red,0,-.122,0,.114,.262);
  ball(p,red,0,-.251,0,.112,.105,.111);
  box(p,white,0,.099,.085,.189,.211,.039,.014);cross(p,0,.099,.114,.137,red);
  cyl(p,0xa0458b,0,.307,0,.134,.119)
 }
 function oralPack(p){
  cyl(p,white,0,0,0,.181,.529);
  cyl(p,0xe3f6ff,0,.303,0,.129,.076,.181);
  cyl(p,teal,0,.391,0,.101,.102);
  cyl(p,peach,0,-.064,0,.187,.246);
  text(p,'CNO','#d57136',0,-.052,.193,.28,.112)
 }
 function monitor(p,value){
  box(p,ink,0,0,0,.83,1.093,.218,.14);
  box(p,ice,0,.142,.119,.695,.556,.05,.044);
  text(p,value,'#ddf5f8',0,.197,.159,.64,.218,'#173c52');
  text(p,'g/L','#ddf5f8',0,-.015,.159,.235,.103,'#17576c');
  for(const x of [-.182,.182])disc(p,plastic,x,-.311,.123,.068,.024);
  disc(p,mint,0,-.311,.121,.083,.027);
  box(p,white,0,-.599,0,.18,.202,.066,.029);
  line(p,red,0,-.667,.046,.16,.054)
 }
 function instrument(p,model){
   const q=group(p,0,0,0);
   q.rotation.x=.1;q.rotation.z=-.055;
   if(model==='cmc'){
     for(let j=0;j<3;j++){
       pipe(q,j===1?0x9ac7e2:0xe9f9ff,[[-.33,.19,j*.026],[.267,.183,j*.026],[.344,.042,j*.026],[-.273,-.048,j*.026],[-.274,-.201,j*.026],[.314,-.21,j*.026]],.079);
     }
   }else if(model==='barrier'){
     q.rotation.z=-.49;
     cyl(q,white,0,.044,0,.186,.493,.103);
     cyl(q,teal,0,-.27,0,.098,.132);
     cyl(q,0x82c9a9,0,.056,0,.161,.192,.128);
     box(q,teal,0,.296,0,.38,.037,.106,.017);
     text(q,'PEAU','#227659',0,.052,.164,.247,.098)
   }else if(model==='interface'){
     for(let j=-4;j<=4;j++){
       line(q,0xffe6ba,0,j*.074,0,.712,.032);
       line(q,white,j*.085,0,.011,.029,.632);
     }
   }else if(model==='absorb'){
     textile(q,'gauze',.815);
   }else if(['alginate','gauze','foam','film','colloid'].includes(model)){
     textile(q,model);q.rotation.z=model==='alginate'?.167:-.151
   }else if(model==='dryShield'){
    textile(q,'gauze',.584);const m=group(q,.202,-.081,.167);m.scale.setScalar(.683);telephone(m)
   }else if(model==='gel'){
    q.rotation.z=-.62;
    cyl(q,white,0,.044,0,.186,.493,.103);
    cyl(q,teal,0,-.27,0,.098,.132);
    cyl(q,0x69cfee,0,.056,0,.157,.171,.128);
    box(q,teal,0,.296,0,.38,.037,.106,.017);
    text(q,'GEL','#187687',0,.056,.159,.243,.095)
   }else if(model==='powder'){
    cyl(q,white,0,-.049,0,.212,.43);cyl(q,0xe7d2ab,0,.2,0,.217,.071);
    for(const a of [-1,0,1])disc(q,ink,.094*a,.222,.12,.018);
    cyl(q,gold,0,-.01,0,.22,.176);q.rotation.x=.32
   }else if(model==='scissors'){
    for(const s of [-1,1]){
     ring(q,teal,.117*s,-.202,0,.086,.031);
     rod(q,plastic,[.117*s,-.128,0],[-.092*s,.306,0],.035);
    }
    disc(q,ink,0,.064,.036,.029);q.rotation.z=-.76
   }else if(['calf','shortPad','cloth','wedge'].includes(model)){
    if(model==='cloth'){
     for(let i=0;i<3;i++)box(q,i%2?ice:white,0,-.136+i*.136,0,.58,.143,.303,.054)
    }else if(model==='wedge'){
     pillow(q,0,-.111,0,.747,.196);
     pillow(q,.016,.051,0,.667,.223,0x6bb2cd).rotation.z=-.243
    }else pillow(q,0,0,0,model==='calf'?.771:.48,model==='calf'?.299:.373);
    q.rotation.x=.36;q.rotation.z=.137
   }else if(model==='rub'){
     box(q,0x89dcda,0,-.074,.015,.339,.316,.16,.087);
     for(let i=0;i<4;i++)ball(q,0x89dcda,i*.087-.128,.115-(i===3?.055:0),0,.05,.179-i*.009,.061);
     ball(q,0x79cecd,-.183,-.016,0,.079,.159,.061).rotation.z=.52;
     box(q,teal,0,-.241,.013,.309,.09,.16,.029);
     for(const i of [0,1])line(q,blue,.242+i*.053,.157-i*.11,0,.131,.026)
   }else if(model==='donut'){
    ring(q,peach,0,0,0,.245,.119).scale.y=.79;q.rotation.x=.36
   }else if(model==='phone')telephone(q);
   else if(['folder','calendar','chart'].includes(model))form(q,model);
   else if(model==='mono'||model==='monoWound'){
     const s=model==='mono'?teal:0xb24758;
     box(q,s,-.136,.064,0,.45,.115,.109,.042);
     box(q,ice,.07,.058,0,.082,.128,.108,.031);
     rod(q,ink,[.07,.062,0],[.07,-.231,0],.011);
     disc(q,model==='mono'?0xe3a076:red,.073,-.25,0,.116,.045);
     if(model==='monoWound')disc(q,red,.075,-.25,.04,.054);
     q.rotation.z=.325
   }else if(model==='timer')watch(q);
   else if(model==='offload'||model==='shoe')shoe(q,model==='offload');
   else if(['bowls','bigMeal','empty'].includes(model)){
    if(model==='bowls'){
     plate(q,-.171,.12,0,.19,true);plate(q,.173,.107,0,.165,true);plate(q,.025,-.127,.075,.183,true)
    }else plate(q,0,0,0,.34,model!=='empty')
   }else if(model==='supplement')oralPack(q);
   else if(model==='pause'){
    disc(q,coral,0,0,0,.291,.09);
    for(const j of [-1,1])box(q,white,j*.081,0,.058,.081,.304,.056,.025)
   }else if(['straw','cup','jug','volume'].includes(model))drink(q,model);
   else if(model==='vial'){vial(q);q.rotation.z=-.334}
   else if(model.startsWith('measure')){
    form(q,'chart');text(q,model.slice(7),'#234c74',0,0,.18,.506,.207)
   }else if(model==='glucose'){
    // Le nombre et la masse des sachets sont demandés plus tard chez Alice.
    box(q,white,0,0,0,.496,.477,.133,.071);
    for(const i of [-1,1]){
     box(q,0x55afd3,0,.22*i,0,.549,.081,.087,.013);
     for(let j=-3;j<=3;j++)line(q,ice,j*.069,.22*i,.052,.007,.071)
    }
    text(q,'SUCRE','#087f91',0,0,.082,.406,.129);
    q.rotation.z=-.194
   }else if(model==='biscuit'){
    disc(q,0xc17e44,0,0,0,.292,.093);
    for(let j=0;j<7;j++)ball(q,0x704132,.191*Math.cos(j*2.39),.204*Math.sin(j*2.39),.052,.036,.031,.023)
   }else if(model==='bread'){
    box(q,0xb9773d,0,-.031,0,.466,.429,.106,.06);
    ball(q,0xb9773d,0,.14,0,.294,.165,.075);
    box(q,sand,0,-.032,.041,.373,.329,.096,.041);ball(q,sand,0,.118,.049,.245,.132,.048)
   }else if(model==='pen'){
    q.rotation.z=-.98;
    cyl(q,white,0,-.039,0,.086,.461);
    cyl(q,blue,0,.188,0,.092,.224);cyl(q,ink,0,.346,0,.054,.084);
    cyl(q,plastic,0,-.313,0,.052,.085);cyl(q,ink,0,-.38,0,.009,.05)
   }else if(model==='door'){
    box(q,ink,0,0,0,.494,.687,.064,.024);
    box(q,apricot,0,-.027,.049,.404,.601,.038,.024);disc(q,ink,.129,-.03,.095,.03)
   }else if(model==='mortar'){
    rod(q,plastic,[-.021,0,0],[.247,.271,0],.076);
    cyl(q,white,0,-.068,0,.317,.3,.16);cyl(q,ice,0,-.24,0,.184,.073)
   }else if(model==='openPill'){
    for(const side of [-1,1]){
     const m=group(q,side*.141,side*.126,0);m.rotation.z=-.681;
     cyl(m,side===1?coral:white,0,0,0,.1,.167);
     ball(m,side===1?coral:white,0,side*.083,0,.1,.093,.1)
    }
    for(let i=0;i<4;i++)ball(q,gold,.04-i*.037,-.031-i*.042,.031,.024)
   }else if(model==='patchOne'||model==='patchTwo'){
    patch(q,model==='patchTwo'?'2':'1');
    if(model==='patchTwo'){q.position.set(.131,.04,.08);patch(group(p,-.148,-.07,0),'1')}
   }else if(model==='scan'){
    q.scale.setScalar(.572);monitor(q,'mL');ball(q,ice,.457,.172,.12,.153,.213,.107);
    pipe(q,ink,[[.411,-.093,0],[.464,-.55,0],[.264,-.61,0]],.032)
   }else throw Error('Objet de soin inconnu '+model);
   return q
 }

 // Volume lissé le long de l’axe X. Les sections [abscisse, hauteur,
 // demi-hauteur, profondeur] décrivent un mollet, un pied ou une plante.
 function profile(p,c,rows){
   const pts=[],faces=[],divisions=24,N=(rows.length-1)*3;
   const curves=[0,1,2,3].map(d=>new T.CatmullRomCurve3(rows.map((r,i)=>new T.Vector3(i,r[d],0)),false,'catmullrom',.36));
   for(let j=0;j<=N;j++){
    const [x,y,a,b]=curves.map(k=>k.getPoint(j/N).y);
    for(let i=0;i<divisions;i++){
     const v=i*2*pi/divisions;
     pts.push(x,y+Math.max(.001,a)*Math.cos(v),Math.max(.001,b)*Math.sin(v));
     if(j){
      const k=j*divisions+i,n=j*divisions+(i+1)%divisions;
      faces.push(k-divisions,n-divisions,k,k,n-divisions,n)
     }
    }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(faces);geo.computeVertexNormals();
   mesh(p,geo,c,0,0,0)
 }
 function sacral(p,skin){
   const layer=group(p);
   const show=createWound({T,group,mesh,ball,pipe,box,batch,telephone,textile,pillow},layer,'partial',skin);
   layer.scale.setScalar(.78);
   const turn=group(p,0,-.662,-.34);
   pillow(turn,0,0,0,2.452,.391);
   return f=>{
    show(0,'');
    layer.rotation.z=.195*f;layer.position.y=.03+.161*f;
    turn.visible=f>0;turn.position.x=-3.02*(1-f);
   }
 }
 function heel(p,subject,skin){
   const leg=group(p,.498,-.27,.062);
   leg.rotation.y=.775;
   const rightSide=subject==='eschar';
   const limb=anatomicalFoot(leg,skin,true,rightSide);
   limb.rotation.x=-pi/2;limb.scale.multiplyScalar(.674);
   const injury=addFinding(limb,subject);injury.name='contact';
   // Bas de pyjama et revers, à distance du talon.
   const cuff=group(limb,.063,3.556,.174);
   const cloth=group(cuff,0,-.409,.049);cloth.rotation.z=pi/2;
   profile(cloth,0x254872,[[0,0,.593,.596],[.2,0,.622,.64],[.36,-.006,.662,.668],[.426,-.008,.637,.649],[.488,-.017,.639,.648],[.76,-.028,.718,.71],[1.028,-.033,.74,.721],[1.214,-.036,.716,.68],[1.49,-.047,.798,.767],[2.5,-.086,.86,.862],[3.67,-.108,.88,.904],[5.3,-.129,.89,.906],[16,-.116,.864,.92]]);
   cyl(cuff,0x3e72a0,0,-.483,0,.644,.246,.639);
   cyl(cuff,0x8db7d0,0,-.55,0,.651,.036,.651);
   cyl(cuff,0x315e8b,0,-.379,0,.651,.033,.651);
   batch(cuff);
   const cover=group(limb,0,0,0);
   let cup;
   if(subject==='eschar'){
     const gauze=group(cover,...injury.position.toArray());gauze.rotation.x=2.31;
     textile(gauze,'gauze',.493)
   }else if(subject==='heelBlister'||subject==='heelBetter')cup=heelDressing(cover);
   const bed=group(p,-1.03,-.61,-2.085);
   box(bed,0x78a9c5,0,-.159,0,5.68,.256,5.34,.091);
   box(bed,0xfcfbf4,0,-.061,0,5.68,.132,5.38,.054);
   box(bed,0xc0e2e8,0,-.127,0,5.694,.023,5.388,.009);
   const frame=group(bed,0,-.418,0);
   box(frame,0x437699,0,.112,0,5.66,.081,5.32,.031);
   box(frame,0x6190af,1.96,-.49,1.5,.159,1.31,.27,.055);
   box(frame,0xd7e9ef,-1.719,.291,-.87,6.73,.125,6.42,.041);
   // Une barrière distante ancre la vue du soin dans le lit.
   for(const x of [-3.67,1.7])box(frame,0xc0dce4,x,.98,-1.321,.115,1.84,.22,.047);
   for(const y of [.89,1.86]){
     box(frame,0xd3e8ec,-1.031,y,-1.323,5.562,.148,.209,.061);
     box(frame,0xe3f4f4,-1.031,y+.039,-1.214,5.466,.039,.037,.016)
   }
   batch(bed);
   const calfShadow=shade(p,.035,-.599,-.69,2.52,1.24,.43);
   const pillowBase=group(p,.498,-.61,.062);pillowBase.rotation.y=.775;
   const pad=pillow(pillowBase,.055,.147,-1.522,1.529,.317);
   pad.rotation.y=-pi/2;pad.scale.z=3.08;
   const gap=group(p,.752,-.458,.52);
   line(gap,teal,0,0,0,.023,.228);
   for(const a of [-1,1])line(gap,teal,0,a*.113,0,.116,.018);
   const disk=group(limb,...injury.position.toArray());
   disk.rotation.x=2.31;
   ring(disk,0x467c98,0,0,0,.34,.018);
   ring(disk,0xd4faff,0,0,.005,.318,.01);
   line(disk,0x538da3,.619,0,0,.58,.087);
   line(disk,0xebfcff,.622,.008,.015,.529,.022);
   for(const a of [-1,1])line(disk,0xffffff,0,a*.313,.012,.094,.022);
   const change=subject==='heelRed'?blanching(limb):null;
   const liftShadow=shade(p,.623,-.598,.272,1.12,.8,.55);
   const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
   return (t,action='',work)=>{
     const installing=!work&&action==='calf';
     const held=work?work.load==='held':subject==='heelRed';
     const lifting=work?.lift&&action!=='blanch'&&t<1;
     const raised=lifting?smooth(t,.23,.84):work?.load==='rest'?0:1;
     const supported=work?held||!raised?0:1:installing?smooth(t,.06,.75):0;
     const helping=held?(1-supported)*(lifting?smooth(t,.02,.275):1):0;
     const shift=action==='adjust'?1-smooth(t,.015,.391):Number(!!work?.edge||installing);
     // Keep the entire heel above the mattress throughout placement.
     leg.position.y=-.27+.301*raised+.052*helping;
     bed.visible=liftShadow.visible=calfShadow.visible=!work?.cutaway;
     if(liftShadow.material)liftShadow.material.opacity=.6-.38*raised;
     hands?.support(helping,raised);
     pad.visible=supported>.006;
     pad.position.set(.055-1.96*(1-supported),.148,-1.522-.424*shift);
     pad.scale.y=1;
     gap.visible=raised>.94&&action!=='blanch'&&!work?.cutaway;
     gap.position.y=-.458+.024*helping;
     gap.scale.y=1+.168*helping;
     const checking=action==='adjust'||action==='verify';
     const slide=checking?smooth(t,action==='adjust'?.366:.015,.656)*(1-smooth(t,.773,1)):0;
     hands?.underHeel(slide);
     if(slide>.01)gap.visible=false;
     if(installing)hands?.pillow(pad,t);
     const press=action==='blanch'?smooth(t,.019,.34)*(1-smooth(t,.697,.948)):0;
     disk.visible=press>.008;
     disk.position.copy(injury.position);
     disk.position.x+=1.46*(1-press);
     disk.position.z-=.073+.568*(1-press);
     change?.(smooth(press,.829,1));
     if(press>.009)hands?.disc(disk,press);
     const removing=!!work?.remove,covered=!!(work?.cover||work?.base==='dryShield');
     const moving=removing||action==='heelFoam'||action==='dryShield';
     const progress=removing?1-t:t;
     cover.visible=covered||moving&&(!removing||t<.96);
     if(!cover.visible)return;
     // Orienter les deux ailettes autour du relief au lieu de poser un bloc rigide.
     const approach=covered?1:smooth(progress,.012,.581);
     const apply=covered?1:smooth(progress,.18,.694);
     if(cup){
       const anchors=cup.fold(p,approach,apply);
       if(moving&&t<1)hands?.cup(cover,t,removing,anchors);
     }else{
       // La plaque noire reste sèche. La protection est déposée sans pression.
       const n=1-approach;
       cover.position.set(-n*.619,-n*1.17,n*.158);
       if(moving&&t<1)hands?.cup(cover,t,removing,null,injury.position);
     }
     if(moving&&t<.87)gap.visible=false;
   }
 }
 function sole(p,cold,skin){
   const foot=group(p,0,.024,0);
   const color=cold?new T.Color(skin).lerp(new T.Color(0xe9cebb),.73).getHex():skin;
   const sole=anatomicalFoot(foot,color,false,true);
   // Le gros orteil est médial. Le même pied droit est examiné dans la chambre.
   sole.rotation.set(-pi/2,0,pi/2,'ZXY');
   sole.scale.set(-1.28,1.28,1.28);
   sole.position.set(.901,0,-.581);
   const sore=addFinding(sole,'sole');sore.name='contact';
   const point=v=>v.clone().applyMatrix4(sole.matrix);
   sole.updateMatrix();
   const wound=point(sore.position),site=point(plantarPoint(.342,1.048));
   const wrap=group(foot,wound.x,wound.y,wound.z+.073);wrap.name='protectionPlantaire';
   textile(wrap,'foam',.635);
   const pen=group(foot,site.x,site.y,site.z);
   pen.rotation.z=.318;
   const grip=group(pen);
   box(grip,teal,.29,0,0,.643,.119,.124,.039);
   box(grip,white,.551,0,0,.056,.127,.132,.016);
   text(grip,'10 g','#007e89',.127,.001,.067,.219,.078);
   const penWire=Array.from({length:10},()=>cyl(pen,ink,0,0,0,.014,1));
   const origin=new T.Vector3(),tip=new T.Vector3(),axis=new T.Vector3(0,1,0),aim=new T.Vector3();
   function wire(f){
     // La tige arrive perpendiculairement à la peau. Sa longueur reste
     // constante pendant la flexion, puis elle se redresse avant le retrait.
     const a=T.MathUtils.smoothstep(f,.316,.48)*(1-T.MathUtils.smoothstep(f,.602,.729));
     const separation=1-T.MathUtils.smoothstep(f,.015,.296)+T.MathUtils.smoothstep(f,.743,.984);
     pen.position.set(site.x+.613*separation,site.y-.17*separation,site.z+.01+.689*separation);
     origin.set(0,0,0);
     for(const [j,obj] of penWire.entries()){
       const angle=a*Math.sin(2*pi*(j+.5)/penWire.length)*1.246;
       tip.copy(origin).add(aim.set(0,.05*Math.sin(angle),.05*Math.cos(angle)));
       obj.position.lerpVectors(origin,tip,.5);obj.scale.y=.053;
       obj.quaternion.setFromUnitVectors(axis,aim.normalize());
       origin.copy(tip)
     }
     grip.position.copy(tip);
     if(hands)hands.hold(grip,.389,0,.059,{angle:.94,size:.693,grip:.954,tilt:-.413});
   }
   const target=ring(foot,ice,site.x,site.y,site.z+.022,.087,.014);
   const alert=group(foot,.811,.02,.39);alert.name='appelDuPied';
   telephone(alert);
   // Un contact représentatif est montré. Le résultat du bilan complet
   // est transmis dans le dossier, aucune stimulation de la plaie.
   return (f,model)=>{
     const mono=model==='mono',off=model==='offload',t=T.MathUtils.smoothstep;
     alert.visible=(cold||off)&&f>(off?.574:.015);
     if(alert.visible){
       const pass=t(f,off?.568:.007,off?.756:.389);
       alert.position.set(.901+1.183*(1-pass),.035-.672*(1-pass),.391+.352*(1-pass));
       alert.scale.setScalar(1.376);
       if(hands&&f<.969){
        const away=t(f,.789,.964);
        const a=hands.local(alert,.153,-.144,.063);
        hands.right(a.x+.762*away,a.y-1.159*away,a.z+.561*away,{size:.738,angle:.683,grip:.874,tilt:-.34})
       }
     }
     foot.position.y=.024+.092*f;
     target.visible=mono&&f>0;
     pen.visible=mono&&f>.002&&f<.993;
     if(pen.visible)wire(f);
     // Le pansement posé lors de l’orientation reste en place le soir.
     // Le pied pâlit, le produit n’arrive pas une seconde fois dans la main.
     wrap.visible=cold||off&&f>.003;
     if(wrap.visible){
       const place=cold?1:t(f,.023,.383),leave=cold?1:t(f,.364,.594);
       wrap.position.set(wound.x-.973*(1-place),wound.y+.632*(1-place),wound.z+.073+.624*(1-place));
       if(hands&&leave<1){
        const a=hands.local(wrap,-.191,-.102,.044);
        hands.left(a.x-1.626*leave,a.y-.73*leave,a.z+.486*leave,{size:.718,angle:-.735,grip:.831,tilt:-.569})
       }
     }
   }
 }

 function clinic(p,subject,patientTint=skin,avatar=0){
   const rise=(t,a,b)=>T.MathUtils.smoothstep(t,a,b);
   // La main tient l'objet pendant son trajet puis le lâche, sans repasser
   // devant le résultat. Les doigts et l'objet sont liés au même pivot.
   function handAt(o,x,y,z,f,{side=1,size=.751,grip=.862,start=.021,release=.696,end=.95,angle=.673}={}){
    if(!hands||f<=0||f>=end)return;
    const a=hands.local(o,x,y,z),d=1-rise(f,start,start+.155)+rise(f,release,end);
    const show=side<0?hands.left:hands.right;
    show(a.x+side*d*1.333,a.y-d*1.282,a.z+d*.757,{size,angle:side*angle,grip:grip*(1-.63*d),tilt:-.549})
   }
   // La scène change après validation, sans inventer une nouvelle valeur
   // biologique ni l’administrer réellement. Chaque étape reste rejouable.
   const before=group(p,0,0,0),after=group(p,0,0,0);
   const shift=(o,x,y,z=0,s=1)=>{o.position.set(x,y,z);o.scale.setScalar(s);return o};
   const item=(obj,kind,x,y,s=1,z=0)=>{const a=shift(group(obj),x,y,z,s);instrument(a,kind);return a};
   let animate=()=>{};
   if(subject==='meal'){
    const tray=group(p,0,-.021,-.251);
    box(tray,0xc17a45,0,0,0,3.126,1.441,.102,.127);
    box(tray,0xf1be83,0,0,.053,3.001,1.337,.065,.09);
    for(const side of [-1,1]){
     const fork=group(p,side*1.268,.012,-.083);
     line(fork,ink,0,-.102,0,.061,.699);
     if(side===1)ball(fork,plastic,0,.293,0,.097,.171,.035);
     else{
      for(const q of [-1,0,1])line(fork,plastic,.061*q,.37,.036,.027,.257);
      line(fork,plastic,0,.266,.035,.157,.068)
     }
    }
    const meal=plate(before,0,0,0,.581,true);
    if(subject==='meal')ball(meal,white,.471,-.399,.282,.312,.299,.051);
    const plateOne=plate(after,.062,-.035,.051,.392,true);
    plate(after,-.674,.179,.048,.282,true);
    item(after,'cup',-.647,-.337,.63,.066);
    const cno=item(after,'supplement',.739,.065,.992,.064);
    const extra=plate(after,.748,.149,.085,.272,true);
    const pot=item(after,'cup',.748,-.337,.63,.071);
    animate=(f,model)=>{
      const supply=model==='supplement';
      cno.visible=supply;extra.visible=pot.visible=!supply;
      // Le complément arrive entre les repas. À l'étape de fractionnement,
      // la grande assiette est remplacée par les portions proposées.
      const off=rise(f,.064,.427),arrive=rise(f,.389,.79);
      before.visible=supply||f<.448;
      before.position.set(supply?-.393:-1.934*off,0,.384*off);
      after.visible=f>.361;after.scale.setScalar(1);
      after.children.forEach(o=>{if(o!==cno)o.visible=!supply});
      after.position.set(1.74*(1-arrive),0,.38*(1-arrive));
      if(!supply&&f<.45)handAt(meal,-.741,-.36,.134,f,{side:-1,start:0,release:.274,end:.45});
      if(f>.36)handAt(supply?cno:plateOne,supply?.17:.659,-.135,.121,f,{start:.356,release:.765,end:.983})
    }
   }else if(['volume','access','drinking'].includes(subject)){
    const card=group(p,0,0,-.21);
    box(card,white,0,0,0,3.026,1.425,.106,.123);
    box(card,0xb7e6ea,0,0,.074,2.891,1.3,.111,.094);
    if(subject==='volume'){
     for(const [x,level,num] of [[-.731,1,150],[.726,70/150,70]]){
      const glass=group(p,x,.121,.032);
      box(glass,ice,0,.021,0,.647,.882,.132,.064);
      box(glass,0x33b8de,0,-.371+level*.383,.079,.55,level*.766,.047,.027);
      for(let j=0;j<=15;j++)line(glass,ink,-.183,-.369+.051*j,.126,j%5?.101:.177,.012);
      text(glass,num+' mL','#175e84',0,-.53,.022,.78,.208);
     }
     rod(p,ink,[-.175,.07,.155],[.175,.07,.155],.022);
     for(const sign of [-1,1])rod(p,ink,[.065,.07+sign*.083,.155],[.175,.07,.155],.022);
     const result=item(after,'measure80',0,-.019,1.297,.472);
     animate=f=>{
      after.visible=f>.153;after.scale.setScalar(1);
      result.position.y=-.018-1.071*(1-rise(f,.159,.581));
      handAt(result,.208,-.156,.136,f,{start:.143})
     }
    }else if(subject==='access'){
     item(p,'jug',-.917,.012,1.403,.101);
     const glass=item(p,'cup',-.122,-.099,1.252,.062);
     box(p,0x527494,1.211,-.183,.033,.706,.481,.167,.089);
     ball(p,patientTint,.893,-.157,.183,.263,.224,.103);
     for(let i=0;i<4;i++)ball(p,patientTint,.697-.033*Math.sin(i),-.296+.093*i,.191,.159,.059,.058);
     ball(p,patientTint,.744,.023,.228,.151,.078,.073).rotation.z=.514;
     animate=f=>{
       const slide=rise(f,.161,.697);
       glass.position.x=-.122+.51*slide;
       glass.position.z=.062+.201*Math.sin(pi*slide);
       handAt(glass,-.128,-.053,.168,f,{side:-1,release:.715})
     }
    }else{
     const glass=item(p,'cup',.08,0,1.747,.077);
     item(after,'pause',.722,.013,1.337,.085);
     animate=f=>{
       const slide=rise(f,.199,.739);
       glass.position.x=.08-.63*slide;glass.rotation.z=(1-slide)*.524;
       handAt(glass,-.131,-.034,.137,f,{side:-1,release:.738});
     }
    }
   }else if(subject.startsWith('gly')){
    const repeat=subject==='gly62';
    const meter=group(p,-.391,.079,.028);
    monitor(meter,'0,'+subject.slice(3));meter.scale.setScalar(1.116);meter.rotation.z=.082;
    let control;
    if(repeat){
     control=group(after,-.391,.079,.028);
     monitor(control,'0,91');control.scale.setScalar(1.116);control.rotation.z=.082;
    }
    const strip=group(p,-1.167,-.079,-.112);
    cyl(strip,ice,0,0,0,.159,.681);cyl(strip,blue,0,.317,0,.165,.119);cyl(strip,teal,0,-.031,0,.161,.215);
    item(before,'timer',.693,.034,1.33);
    const meal=repeat?plate(after,.714,.013,0,.524,true):null;
    const glucose=item(p,'glucose',.735,.164,1.167);
    const clock=item(p,'timer',.721,-.317,.72);
    animate=f=>{
     const done=repeat&&f>.716;
     before.visible=f<.055;meter.visible=!done;after.visible=done;
     after.scale.setScalar(1);
     if(control)control.visible=done;
     if(meal)meal.visible=done;
     const pass=rise(f,.013,.371);
     glucose.visible=f>0&&!done;clock.visible=subject!=='gly54'&&f>.415&&!done;
     glucose.position.set(.735+1.106*(1-pass),.164-.549*(1-pass),.365-.357*pass);
     handAt(glucose,.161,-.123,.111,f,{start:0,end:.615,release:.388})
    }
   }else if(subject==='longRelease'){
    box(p,white,-.467,.003,0,1.443,.932,.215,.058);
    box(p,teal,-.47,-.218,.111,1.437,.409,.048,.033);
    text(p,'LP','#297aa8',-.741,.228,.133,.532,.314);
    for(let i=0;i<2;i++)line(p,plastic,-.104,.258-.115*i,.141,.466,.044);
    const pill=group(p,.301,-.417,.207);
    pill.rotation.z=-.49;box(pill,white,0,-.134,0,.195,.305,.217,.092);
    box(pill,peach,0,.105,0,.199,.298,.218,.088);
    const phone=item(after,'phone',.907,.1,1.418);
    animate=f=>{after.visible=f>.118;after.scale.setScalar(1);phone.position.y=.1-1.46*(1-rise(f,.09,.551));handAt(phone,.137,-.127,.063,f,{start:.086,end:.973,release:.777})}
   }else if(subject==='patches'){
    // Les deux sites et leurs dates correspondent au gros plan précédent.
    // Les bras sont vus de face, le côté gauche du patient est à droite.
    const pt=actor(avatar);
    pt.root.name='controle-patchs';pt.root.dossierPatient=pt;
    p.add(pt.root);pt.root.position.set(.001,-.669,.053);pt.root.scale.setScalar(.858);
    pt.head.rotation.x=.114;
    pt.sleeves.forEach(s=>{s.scale.y=.35;s.position.y=.019});
    pt.arms[0].rotation.set(.327,.23,0);
    pt.arms[1].rotation.set(.327,-.23,0);
    pt.legs.forEach(l=>{l.thigh.visible=false});
    pt.lips.forEach((l,i)=>l.position.y=-.021*((i-4)/4)**2);
    pt.express();
    for(const o of [...pt.sweat,...pt.lights,...pt.spots,pt.fever,pt.openLip])o.visible=false;
    const cushion=group(p,0,-.196,-.28);
    box(cushion,0xf5fbfe,0,0,0,1.971,1.448,.338,.233);
    box(cushion,0xb7d7e9,0,-.535,.598,1.952,.35,1.132,.107);
    box(cushion,0x719fcd,0,-.623,.663,1.957,.239,1.148,.112);
    const phone=item(p,'phone',1.331,.012,1.044,.108);
    const dark=group(p,-1.301,-.065,.044);
    box(dark,0x234364,0,0,0,.584,.756,.073,.052);
    for(let i=0;i<2;i++){
      text(dark,i?'Bras G':'Bras D','#234364',0,.246-.383*i,.046,.452,.128);
      text(dark,i?'Jour J':'J − 1','#d2eef7',0,.093-.383*i,.052,.427,.126,'#163e49')
    }
    const ok=pt.patches.map((pad,j)=>{
      const verify=group(pt.shoulders[j],...pad.position.toArray());
      verify.rotation.copy(pad.rotation);tick(verify,0,0,.018,.041);
      return verify
    });
    const sites=pt.patches.map(o=>o.position.clone());
    animate=f=>{
      phone.visible=f>.017;phone.scale.setScalar(1.069*rise(f,.017,.127));
      pt.head.rotation.y=-.135*Math.sin(f*2*pi);
      pt.patches.forEach((pad,i)=>{
        const advance=i?(f-.372)/.366:f/.372;
        const side=i?1:-1,start=rise(advance,.054,.283),peel=rise(advance,.322,.571);
        const leave=rise(advance,.553,.847);
        pad.position.copy(sites[i]);
        pad.position.x+=side*(peel*.061+leave*.367);
        pad.position.y+=.048*peel-.263*leave;
        pad.position.z+=.099*peel+.391*leave;
        pad.rotation.set(peel*.794,side*.591*(1-peel),side*-.487*leave);
        pad.visible=advance<.847;ok[i].visible=advance>=.847;
        if(advance>0&&advance<.847&&hands){
          const a=hands.local(pad,side*.044,-.047,.015),withdraw=1-start;
          const grip=i?hands.right:hands.left;
          grip(a.x+side*.658*withdraw,a.y-.468*withdraw,a.z+.334*withdraw,
            {size:.226,grip:.94-.475*withdraw,angle:side*.713,tilt:-.643})
        }
      });
      dark.visible=f<.027||f>.731;
      if(f>=.025&&f<.731)phone.visible=false;
    }
   }else if(subject==='patchRecord'){
    box(p,0x297493,0,0,-.099,2.35,1.467,.159,.104);
    box(p,white,0,-.023,.018,2.216,1.288,.081,.049);
    box(p,ink,0,.612,.046,.948,.144,.144,.043);
    const marks=[];
    for(const [j,txt] of ['Retrait','Date et heure','Site'].entries()){
      const y=.3-.341*j;text(p,txt,'#fffdf5',-.202,y,.08,1.371,.236,'#203955');
      box(p,ice,.757,y,.081,.222,.223,.053,.024);
      const mark=group(after,.757,y,.165);marks.push(mark);tick(mark,0,0,0,.101)
    }
    animate=f=>{
      after.visible=f>0;after.scale.setScalar(1);
      marks.forEach((o,j)=>o.visible=f>.21+.303*j);
      if(f>0&&f<1&&hands){
        const away=1-rise(f,0,.191)+rise(f,.841,1);
        const y=.3-.341*(rise(f,.28,.482)+rise(f,.581,.796));
        hands.right(.781+.987*away,y-.731*away,.195+.362*away,{size:.685,grip:.021,point:1,angle:1.04,anchor:'index',tilt:-.415})
      }
    }
   }else if(subject==='bladder'){
    const belly=group(p,-.28,0,0);
    box(belly,0xd39872,0,0,0,1.946,1.471,.441,.224);
    box(belly,ice,0,.579,.081,2.083,.372,.507,.141);
    box(belly,0x5279a9,0,-.618,.081,2.058,.282,.511,.123);
    ball(belly,0xb67758,0,.269,.226,.059,.043,.018);
    ball(belly,0xe2a282,0,-.209,.181,.423,.216,.12);
    ring(belly,white,0,-.215,.326,.21,.019);item(after,'scan',.907,.036,1.582,.15)
   }else if(subject==='bag'){
    const bag=group(p,-.54,-.061,0);
    pipe(bag,plastic,[[-1.091,.592,0],[-.892,.33,-.03],[-.348,.706,0],[.095,.69,0],[.119,.462,0]],.041);
    box(bag,white,0,0,0,1.115,1.028,.137,.103);
    box(bag,0xe1e5d7,0,0,.078,.994,.897,.054,.084);
    box(bag,0xe5b652,0,-.132,.119,.958,.58,.094,.069);
    box(bag,blue,.002,.491,.007,1.065,.09,.171,.021);
    for(let i=0;i<8;i++)line(bag,ink,-.278,-.32+.094*i,.179,i%2?.127:.264,.018);
    item(before,'timer',.701,.021,1.252);
    const chart=item(after,'chart',.701,.021,1.566);
    animate=f=>{after.visible=f>.25;after.scale.setScalar(1);chart.position.x=.701+1.103*(1-rise(f,.243,.568));handAt(chart,.218,-.148,.082,f,{start:.271})}
   }else throw Error('Maquette de soin inconnue '+subject);
   return (f,model)=>{
    before.visible=f<.48;after.visible=f>.47;after.scale.setScalar(Math.max(.01,Math.min(1,(f-.47)/.48)));
    animate(f,model)
   }
 }
 function patient(p,subject,skin,avatar){
   if(isWound(subject))return createWound({T,group,mesh,ball,pipe,box,batch,telephone,textile,pillow,hands,text},p,subject,skin);
   if(['heelRed','heelBlister','heelBetter','eschar'].includes(subject))return heel(p,subject,skin);
   if(subject==='sacral')return sacral(p,skin);
   if(['sole','coldFoot'].includes(subject))return sole(p,subject==='coldFoot',skin);
   return clinic(p,subject,skin,avatar)
 }
 return {patient,instrument,tick,cross,setHands:h=>hands=h}
}
