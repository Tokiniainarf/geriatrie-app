/* Objets de soins originaux. Les maquettes partagent les mêmes matériaux et
 * primitives que les personnages. Tous les libellés lisibles existent aussi
 * dans les boutons HTML. L’axe Z est dirigé vers l’observateur. */
export function careModels({T,group,box,ball,cyl,pipe,ring,rod,mesh,label,plane,paint,batch,shade}){
 const white=0xfffdf5,ink=0x203955,teal=0x007e89,mint=0x7ee0c6,blue=0x367dbd,
   ice=0xdbf0ff,gold=0xf6b754,peach=0xef9367,coral=0xe05b54,pink=0xffc7ba,
   sand=0xf6deaa,red=0xbe3642,apricot=0xffbb7b,plastic=0x87a5bf,skin=0xc58460;
 const pi=Math.PI;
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
  box(p,apricot,0,0,0,.365,.36,.043,.046);
  box(p,sand,0,0,.023,.324,.315,.029,.029);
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
   if(['alginate','gauze','foam','film','colloid'].includes(model)){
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
 function relief(p,subject){
   const damp=subject==='exudate',fresh=subject==='granulation',dry=subject==='fibrin',
    flat=subject==='epithelium',hot=subject==='infection';
   // Forme irrégulière des berges et du tissu, sans texture photographique.
   const layer=group(p,0,.03,0);
   layer.rotation.x=.195;
   box(layer,0xbb6158,0,0,-.179,3.04,1.391,.334,.13);
   box(layer,0xe6a24c,0,0,-.106,3.068,1.408,.23,.102);
   box(layer,0xdf946e,0,0,-.011,3.096,1.435,.128,.077);
   if(hot){
    ball(layer,0xcc5953,0,0,.044,1.16,.62,.034);
    for(let j=0;j<20;j++){
     let a=j*pi/10;
     line(layer,0x71477d,.88*Math.cos(a),.476*Math.sin(a),.103,.122,.023).rotation.z=a+pi/2;
    }
   }
   const front=hot?.098:.055;
   const levels=[[1.14,front,hot?0xcf5354:0xe79878],[1,front+.041,flat?0xffbaa1:0xdd7966],[.909,front+.052,flat?0xffc7ba:0xed9881],
    [.841,front+.038,flat?0xed817b:dry?0xc47843:0xbb4748],[.756,front+.02,dry?0xe3aa54:flat?0xfd9993:0xbc4347],
    [0,front+.024,dry?0xe3aa54:flat?0xeb9588:damp?0x9e3b46:0xcb5052]];
   function contour(a,r,z){
    const R=r*(1+.064*Math.cos(a*3)+.024*Math.sin(a*7));
    return [.734*R*Math.cos(a),.425*R*Math.sin(a)+.045*Math.cos(a)*r,z+.008*Math.cos(a*5)*r]
   }
   for(let j=1;j<levels.length;j++){
    const array=[],faces=[],div=48;
    for(let i=0;i<=div;i++){
      const a=i*2*pi/div,n=i*2;
      for(let k=j-1;k<=j;k++)array.push(...contour(a,levels[k][0],levels[k][1]));
      if(i)faces.push(n-2,n,n-1,n-1,n,n+1);
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(array,3));geo.setIndex(faces);geo.computeVertexNormals();
    mesh(layer,geo,levels[j][2],0,0,0)
   }
   for(let j=0;j<(flat?0:fresh?76:24);j++){
    const angle=j*2.39,r=Math.sqrt((j+.4)/(fresh?76:24)),x=.493*r*Math.cos(angle),y=.286*r*Math.sin(angle);
    const color=dry?(j%2?0xffde90:0xf7be63):hot?(j%2?0xf9cb79:0xc85050):fresh?(j%3?0xdd5054:0xe96464):j%2?0xcf4844:0xb0434a;
    const o=ball(layer,color,x,y,front+.025,dry?.113:fresh?.062:.086,dry?.042:.06,.035);
    o.rotation.z=angle;
   }
   if(damp)for(const [x,y,r] of [[-.238,.054,.096],[.12,.15,.082],[.282,-.106,.108],[-.537,-.156,.069],[-.062,-.191,.062],[.428,.127,.043]]){
     ball(layer,0xffbc62,x,y,.148,r,r*.79,r*.55);
     ball(layer,white,x-r*.21,y+r*.24,.15+r*.48,r*.32,r*.15,.006);
   }
   if(damp)for(const x of [-.369,.028,.29])ball(layer,0x9c1231,x,(x<0?.149:-.041),.14,.058,.043,.039);
   for(let i=0;i<6;i++)ball(layer,0xd78f6c,Math.sign(i-2.5)*(1.006+i*.061),Math.sin(i*9)*.362,.053,.026,.014,.006);
   const dressing=group(p,0,0,.26),wet=group(p,0,0,.177);
   const alert=group(p,1.051,.004,.314);
   if(hot)telephone(alert);
   if(dry){
    for(let i=-1;i<=1;i++)ball(wet,0x67d9e3,.251*i,.04*i,0,.297,.271,.05);
   }
   const model=flat?'colloid':fresh?'foam':'gauze';
   textile(dressing,model,1.67);
   if(damp)textile(group(dressing,0,0,-.115),'alginate',1.23);
   dressing.rotation.z=.105;
   const turn=group(p,0,-.662,-.34);
   if(subject==='sacral')pillow(turn,0,0,0,2.452,.391);
   return f=>{
    const support=subject==='sacral';
    alert.visible=hot&&f>.5;
    alert.scale.setScalar(Math.max(.02,Math.min(1.38,(f-.5)*2.76)));
    layer.rotation.z=support?.195*f:0;
    layer.position.y=.03+(support?.161*f:0);
    wet.visible=dry&&f>.12;wet.scale.setScalar(Math.min(1,f*2.5));
    dressing.visible=!hot&&!support&&f>.35;dressing.scale.setScalar(Math.max(.01,Math.min(1,(f-.35)*1.6)));
    turn.visible=support&&f>0;turn.position.x=-3.02*(1-f);
   }
 }
 function heel(p,subject){
   const leg=group(p,0,0,0);
   const c=subject==='eschar'?0xcf926d:0xcc8055;
   profile(leg,c,[[-1.71,.017,.007,.003],[-1.63,.011,.295,.25],[-1.5,.008,.336,.28],[-1.25,0,.36,.33],[-.89,-.029,.365,.36],[-.49,-.091,.324,.311],[-.151,-.141,.267,.264],[.19,-.19,.219,.209],[.429,-.192,.207,.211],[.616,-.179,.241,.247],[.757,-.223,.299,.273],[.895,-.289,.305,.278],[1.009,-.332,.245,.242],[1.108,-.315,.166,.163],[1.147,-.299,.01,.01]]);
   // La plante monte depuis l’arrière du calcanéum vers les orteils.
   const foot=group(leg,.839,-.196,0);foot.rotation.z=1.232;
   profile(foot,c,[[-.282,-.064,.009,.006],[-.201,-.047,.149,.158],[-.144,-.027,.223,.223],[0,-.012,.26,.248],[.202,.037,.234,.236],[.448,.032,.18,.268],[.622,-.011,.172,.315],[.722,-.038,.171,.312],[.788,-.041,.124,.255],[.836,-.041,0,0]]);
   for(let j=0;j<5;j++){
     const tip=group(foot,.887-j*.038,-.014-j*.021,.221-j*.128);
     ball(tip,c,0,0,0,.151-.009*j,.094-.006*j,.089-.007*j);
     ball(tip,0xf6c29d,.046,.069-.007*j,.036,.059,.022,.042);
   }
   ball(leg,c,.661,-.199,.22,.102,.107,.038);
   const mark=group(leg,.961,-.491,.182);
   mark.rotation.z=.205;mark.rotation.x=.417;
   ball(mark,0xb65643,0,0,0,.168,.104,.04);
   if(subject==='eschar')ball(mark,0x482d2a,0,0,.021,.157,.091,.04);
   if(subject==='heelBlister'){
    ball(mark,0xffb56b,0,0,.027,.161,.102,.056);
    ball(mark,white,-.044,.029,.086,.049,.015,.006)
   }
   const pad=pillow(p,-.823,-.388,0,1.645,.447);
   box(p,0x7db6cb,0,-.741,-.143,3.595,.224,.707,.079);
   box(p,white,0,-.659,-.143,3.595,.116,.758,.052);
   const cover=group(leg,.969,-.432,.263);
   textile(cover,'gauze',.456);cover.rotation.z=.146;
   const gap=group(p,.952,-.458,.284);
   line(gap,teal,0,0,0,.029,.189);
   for(const a of [-1,1])line(gap,teal,0,a*.092,0,.122,.021);
   return f=>{
    pad.visible=f>.01;pad.position.x=-.826-2.033*(1-f);
    leg.position.y=.218*f;
    leg.rotation.z=.044*f;
    cover.visible=f>.72&&subject==='eschar';gap.visible=f>.93;
   }
 }
 function sole(p,cold){
   const foot=group(p,0,-.01,0);
   const color=cold?0xe4c6b6:0xbc7850;
   profile(foot,color,[[-1.523,-.11,0,0],[-1.391,-.111,.324,.155],[-1.161,-.107,.436,.222],[-.902,-.086,.452,.26],[-.58,-.113,.409,.245],[-.121,-.055,.384,.189],[.278,.065,.445,.203],[.596,.084,.548,.224],[.837,.077,.592,.266],[1.059,.035,.465,.212],[1.182,-.049,0,0]]);
   for(let i=0;i<5;i++){
    const a=group(foot,1.056+Math.cos(i*.75)*.119,.476-i*.248,.059);
    const r=.172-.016*i;
    ball(a,color,.059,0,0,.258-.022*i,r,r*.78)
   }
   ball(foot,0xecaf74,.601,.226,.217,.253,.205,.048);
   ball(foot,0xbd5047,.601,.226,.246,.16,.139,.04);
   ball(foot,0xd76852,.601,.226,.269,.111,.094,.035);
   const wrap=group(foot,.621,.211,.326);
   textile(wrap,'foam',.635);
   const pen=group(foot,.806,-.261,.453);
   box(pen,teal,-.297,-.016,.031,.515,.105,.109,.039);
   pipe(pen,ink,[[-.046,0,0],[.056,.035,-.054],[.057,.015,-.151],[0,0,-.209]],.011);
   const target=ring(foot,ice,.801,-.251,.259,.087,.014);
   const alert=group(foot,-.877,.035,.28);
   if(cold)telephone(alert);
   const support=group(foot,.31,-.436,-.311);
   pillow(support,0,0,0,1.934,.356,0x3c96c6);
   return (f,model)=>{
     alert.visible=cold&&f>.5;
     alert.scale.setScalar(Math.max(.02,Math.min(1.36,(f-.5)*2.72)));
     foot.position.y=.119*f;pen.visible=target.visible=f>0&&model==='mono';
     pen.position.z=.453+(1-f)*.5;pen.position.x=.806+(1-f)*.45;
     wrap.visible=support.visible=f>.501&&model==='offload'
   }
 }

 function clinic(p,subject){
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
    plate(after,.062,-.035,.051,.392,true);
    plate(after,-.674,.179,.048,.282,true);
    item(after,'cup',-.647,-.337,.63,.066);
    const cno=item(after,'supplement',.739,.065,.992,.064);
    const extra=plate(after,.748,.149,.085,.272,true);
    const pot=item(after,'cup',.748,-.337,.63,.071);
    animate=(f,model)=>{cno.visible=model==='supplement';extra.visible=pot.visible=!cno.visible}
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
     item(after,'measure80',0,-.019,1.297,.472);
    }else if(subject==='access'){
     item(p,'jug',-.917,.012,1.403,.101);
     const glass=item(p,'cup',-.122,-.099,1.252,.062);
     box(p,0x527494,1.211,-.183,.033,.706,.481,.167,.089);
     ball(p,skin,.893,-.157,.183,.263,.224,.103);
     for(let i=0;i<4;i++)ball(p,skin,.697-.033*Math.sin(i),-.296+.093*i,.191,.159,.059,.058);
     ball(p,skin,.744,.023,.228,.151,.078,.073).rotation.z=.514;
     animate=f=>{glass.position.x=-.231+.691*f}
    }else{
     const glass=item(p,'cup',.08,0,1.747,.077);
     item(after,'pause',.722,.013,1.337,.085);
     animate=f=>{glass.position.x=.08-.63*f;glass.rotation.z=(1-f)*.524}
    }
   }else if(subject.startsWith('gly')){
    const repeat=subject==='gly62';
    const meter=group(repeat?before:p,-.391,.079,.028);
    monitor(meter,'0,'+subject.slice(3));meter.scale.setScalar(1.116);meter.rotation.z=.082;
    if(repeat){
     const control=group(after,-.391,.079,.028);
     monitor(control,'0,91');control.scale.setScalar(1.116);control.rotation.z=.082;
    }
    const strip=group(p,-1.167,-.079,-.112);
    cyl(strip,ice,0,0,0,.159,.681);cyl(strip,blue,0,.317,0,.165,.119);cyl(strip,teal,0,-.031,0,.161,.215);
    item(before,'timer',.693,.034,1.33);
    if(repeat)plate(after,.714,.013,0,.524,true);
    else{
     item(after,'glucose',.735,.164,1.167);
     item(after,'timer',.721,-.317,.72)
    }
   }else if(subject==='longRelease'){
    box(p,white,-.467,.003,0,1.443,.932,.215,.058);
    box(p,teal,-.47,-.218,.111,1.437,.409,.048,.033);
    text(p,'LP','#297aa8',-.741,.228,.133,.532,.314);
    for(let i=0;i<2;i++)line(p,plastic,-.104,.258-.115*i,.141,.466,.044);
    const pill=group(p,.301,-.417,.207);
    pill.rotation.z=-.49;box(pill,white,0,-.134,0,.195,.305,.217,.092);
    box(pill,peach,0,.105,0,.199,.298,.218,.088);
    item(after,'phone',.907,.1,1.418)
   }else if(subject==='patches'){
    const arm=group(p,-.089,0,0);
    profile(arm,0x9d6446,[[-1.475,-.084,.005,.005],[-1.328,-.084,.413,.382],[-.918,-.066,.512,.434],[-.43,-.044,.582,.493],[.051,-.01,.613,.504],[.582,.016,.603,.471],[.948,.033,.512,.44],[1.274,.025,.338,.336],[1.428,.016,.005,.005]]);
    box(arm,0x5b80c2,-1.311,.005,.042,.493,1.176,.844,.194);
    const stickers=[0,1].map((j)=>{
      const o=group(arm,j*.637-.364,.022,.521);patch(o,''+(j+1));o.scale.setScalar(1.341);o.rotation.z=j?-.139:.151;return o
    });
    item(after,'phone',1.084,.204,1.238,.495);
    animate=f=>stickers.forEach((s,j)=>{
     const q=Math.min(1,Math.max(0,1.52*f-.5*j));
     s.rotation.x=q*1.256;s.position.y=.022+.537*q;s.position.z=.521+q*.261;
     s.scale.setScalar(1.341*(1-q*q));s.visible=q<.995
    })
   }else if(subject==='patchRecord'){
    box(p,0x297493,0,0,-.099,2.35,1.467,.159,.104);
    box(p,white,0,-.023,.018,2.216,1.288,.081,.049);
    box(p,ink,0,.612,.046,.948,.144,.144,.043);
    for(const [j,txt] of ['Retrait','Date et heure','Site'].entries()){
      const y=.3-.341*j;text(p,txt,'#fffdf5',-.202,y,.08,1.371,.236,'#203955');
      box(p,ice,.757,y,.081,.222,.223,.053,.024);tick(after,.757,y,.165,.101)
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
    item(after,'chart',.701,.021,1.566)
   }else throw Error('Maquette de soin inconnue '+subject);
   return (f,model)=>{
    before.visible=f<.48;after.visible=f>.47;after.scale.setScalar(Math.max(.01,Math.min(1,(f-.47)/.48)));
    animate(f,model)
   }
 }
 function patient(p,subject){
   if(['heelRed','heelBlister','eschar'].includes(subject))return heel(p,subject);
   if(['sacral','infection','exudate','granulation','fibrin','epithelium'].includes(subject))return relief(p,subject);
   if(['sole','coldFoot'].includes(subject))return sole(p,subject==='coldFoot');
   return clinic(p,subject)
 }
 return {patient,instrument,tick,cross}
}
