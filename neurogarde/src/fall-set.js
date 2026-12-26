import {personnage} from './equipe.js';
// Accessoires originaux construits une seule fois, à l'ouverture du premier cas.
// Les boutons sont projetés depuis les mêmes objets que le raycaster.
export function createHomeInterior({props,group,box,ball,garden,batch}){
 const flat=group(props,0,0,0),teal=0x008e90,white=0xf9fcff,oak=0x985937;
 // Salon, parquet, rideaux et baie. Le mur masque les prises de la chambre.
 box(flat,0xd6a578,0,-.05,0,22,.1,22);
 for(let i=-8;i<=10;i++){
  box(flat,[0xe5b37e,0xe0a574,0xeab682][(i+9)%3],0,.004,i*.51,15,.008,.505);
  for(let j=-1;j<=1;j++)box(flat,0xcb9269,j*3.5+(i%3)*.94,.009,i*.51,.013,.004,.51)
 }
 box(flat,0xf2cf9e,0,2.6,-2.16,18,5.2,.16);
 box(flat,0xffedd0,0,.15,-2.03,17,.29,.1);
 const win=group(flat,-1.94,2.45,-2);
 box(win,white,0,0,0,2.94,3.1,.11);box(win,0x93d6f3,0,0,.058,2.72,2.86,.018);
 ball(win,0xffe193,.44,.4,.076,.46,.46,.01);
 for(let i=0;i<6;i++)ball(win,[0x64ad97,0x399086][i%2],-1.12+i*.44,-1.02+.08*Math.cos(i*4),.084,.34,.38,.016,12);
 box(win,white,0,0,.126,.08,3,.07);box(win,white,0,.32,.12,2.81,.08,.09);
 for(const side of [-1,1])for(let j=0;j<3;j++)box(win,[0xc65d4c,0xd7735f][j%2],side*(1.33+j*.13),-.11,.21,.2,3.55,.16,.06);
 box(win,white,0,-1.52,.12,3.02,.1,.32,.04);
 for(const [x,h] of [[.53,2.85],[1.7,3.1]]){
  box(flat,oak,x,h,-2,1,1.27,.09);box(flat,white,x,h,-1.94,.9,1.17,.05);
  ball(flat,0xf8aa57,x,h+.18,-1.9,.26,.26,.02);
  for(let j=0;j<2;j++)ball(flat,j?teal:0x73c7be,x+(j?-.12:.08),h-.22-j*.09,-1.88+j*.03,.32,.17,.03)
 }
 garden(flat,2.72,.01,-1.14,1.63);
 batch(flat);
 return flat
}

export function createFallSet({T,props,group,box,ball,cyl,ring,pipe,rod,cross,label,shade,tunic,portrait,batch,zone,point,overlay,reduced}){
 const root=group(props,0,0,0),booth=group(root,0,0,0);
 const blue=0x275bad,teal=0x008e90,mint=0x21b9a5,white=0xf9fcff,navy=0x17304f,
  gold=0xffbc48,red=0xde493b,iron=0x86aabe,oak=0x985937,rose=0xffb893,pi=Math.PI;
 const {clamp}=T.MathUtils,vec=(...xyz)=>new T.Vector3(...xyz);
 // Rideau d'urgences, signalétique et bandeau lumineux de surveillance.
 for(let i=0;i<9;i++)box(booth,i%2?0x6296ac:0x7bafc2,1.55+i*.25,2,-1.45,.29,3.89,.16,.06);
 const boxLabel=label(booth,'BOX  03','#1c5170',.53,3.5,-1.48,1.22,.34);
 const roomLabel=label(booth,'UNITÉ  3','#20615f',.53,3.5,-1.48,1.22,.34);
 const actors=group(root,0,0,0);
 // The same shoulder line, joint heights and facial proportions as the patient.
 function person(uniform,skin,hair){
  const a=group(actors,0,0,0),torso=group(a,0,1.254,0),head=group(torso,0,1.251,0);
  const scrubs=uniform===teal,arms=[];
  head.scale.setScalar(.545);
  shade(a,0,.018,0,1.36,.98,.62);
  for(const side of [-1,1]){
   const leg=group(a,.18*side,0,0);leg.scale.set(.868,1,.913);leg.rotation.y=side*.09;
   cyl(leg,navy,0,.844,0,.181,.68,.161);
   ball(leg,navy,0,.555,0,.162,.22,.163);
   cyl(leg,navy,0,.396,0,.159,.447,.122);
   cyl(leg,0x354968,0,.217,0,.137,.063);
   box(leg,white,0,.122,.069,.294,.181,.426,.081);
   box(leg,scrubs?0x277882:0x934352,0,.048,.077,.298,.06,.465,.029);
   const sleeve=group(torso,side*.381,.512,.018);sleeve.scale.set(.822,1,.86);
   sleeve.rotation.z=side*.304;
   ball(sleeve,uniform,0,.04,0,.159,.241,.173);
   cyl(sleeve,uniform,0,-.108,0,.154,.242,.134);
   cyl(sleeve,scrubs?0x007174:0x98404e,0,-.211,0,.14,.054);
   const elbow=group(torso,side*.456,.239,.032);elbow.scale.set(.872,.867,1);arms.push(elbow);
   ball(elbow,skin,0,.01,0,.111);
   cyl(elbow,skin,0,0,.231,.083,.46,.107).rotation.x=pi/2;
   ball(elbow,skin,0,.004,.444,.108,.082,.126);
   for(let f=0;f<4;f++){
    ball(elbow,skin,(f-1.5)*.045,-.012,.539,.033,.052,.086-.011*Math.abs(f-1.4),10).rotation.x=.29;
   }
   ball(elbow,skin,-side*.079,.026,.495,.054,.045,.089);
  }
  tunic(torso,uniform,scrubs?1:.96,.94);
  cyl(torso,skin,0,.891,0,.11,.26,.13);
  for(const side of [-1,1]){
   const c=ball(torso,scrubs?0x007779:0xf5c1a8,.109*side,.738,.191,.063,.151,.034);
   c.rotation.z=-side*.76;c.rotation.x=-.59;
   pipe(torso,scrubs?0x128285:0xa74856,[[side*.116,.216,.212],[side*.223,.211,.179],[side*.29,.21,.122]],.013);
  }
  const {openLip:mouth,spots,lights}=portrait(head,{skin,hair,variant:scrubs?2:0,older:!scrubs});
  for(const item of [...spots,...lights])item.removeFromParent();
  if(scrubs){
   box(torso,white,.226,.572,.267,.22,.121,.023,.011).rotation.y=.34;
   box(torso,blue,.225,.599,.282,.168,.026,.022).rotation.y=.34;
   pipe(torso,navy,[[-.149,.846,0],[-.231,.685,.256],[-.144,.448,.303],[.054,.72,.261],[.149,.846,0]],.02);
   ball(torso,iron,-.128,.435,.307,.077,.077,.032);
  }else{
   pipe(torso,gold,[[-.178,.82,.078],[-.114,.716,.254],[0,.616,.298],[.114,.716,.254],[.178,.82,.078]],.012);
   ball(torso,gold,0,.606,.305,.042);
  }
  return {a,head,mouth,arms,torso}
 }
 const nurse=person(teal,0x99573b,0x33223b),neighbor=person(0xc75565,rose,0x5a3a38);
 for(const person of [neighbor,nurse]){
   const {a,head,torso,arms}=person;
   personnage({root:a,head,body:torso,arms,floor:true,role:()=>person===nurse?'Soignante':'Proche',
    telephone:()=>person===neighbor?phone:null,
    talking:()=>person===neighbor&&data?.index===8&&data?.answer?.ok&&person.mouth.scale.y>.012})
 }
 const collection={},model=k=>collection[k]=group(root,0,0,0);
 const kit=model('kit');
 box(kit,red,0,.27,0,.92,.5,.49,.079);box(kit,navy,0,.336,0,.934,.055,.5,.018);
 box(kit,red,0,.246,.247,.51,.385,.097,.045);cross(kit,0,.247,.301,.29,white);
 pipe(kit,navy,[[-.2,.51,0],[-.16,.65,0],[.16,.65,0],[.2,.51,0]],.041);
 const top=group(kit,0,.521,.105);top.rotation.x=-pi/2;cross(top,0,0,0,.22,white);
 const chair=model('chair');
 for(const side of [-1,1])for(const z of [-.34,.34])cyl(chair,oak,side*.37,.34,z,.045,.67);
 box(chair,0x31747b,0,.64,0,.96,.23,.92,.085);box(chair,0x478f8d,0,1.17,-.39,.94,1,.19,.08);
 for(const side of [-1,1])box(chair,oak,side*.47,.91,0,.1,.12,.92,.04);
 const cuff=model('cuff');cuff.scale.setScalar(.876);
 cyl(cuff,blue,0,.21,0,.203,.51).rotation.z=pi/2;
 box(cuff,white,.14,.16,.28,.56,.29,.4,.065);
 box(cuff,navy,.11,.16,.49,.31,.177,.03);ball(cuff,mint,.338,.16,.49,.052);
 pipe(cuff,navy,[[-.24,.21,0],[-.55,.09,.13],[-.51,.075,.51],[-.1,.1,.33]],.032);
 const phone=model('phone');phone.scale.setScalar(.47);
 box(phone,navy,0,.495,0,.55,.99,.113,.065);
 box(phone,0x0a7881,0,.504,.058,.472,.803,.022,.022);
 label(phone,'15','#08636a',0,.62,.08,.441,.23);
 ball(phone,mint,0,.305,.085,.115,.115,.024);ball(phone,white,0,.055,.065,.027);
 // Le téléphone est posé dans la paume. L'autre main reste libre pour
 // accompagner la parole ou interrompre un geste risqué.
 neighbor.arms[0].add(phone);
 phone.position.set(.056,-.083,.535);phone.rotation.set(-.31,-.34,.04);
 const walker=model('walker');
 for(let side of [-1,1]){
  for(let z of [-.29,.31]){
   rod(walker,iron,[side*.42,.064,z],[side*.38,1.27,z*.72],.041);
   ball(walker,navy,side*.42,.073,z,.068)
  }
  rod(walker,navy,[side*.38,1.27,-.22],[side*.38,1.27,.23],.065);
  rod(walker,iron,[side*.39,.65,-.26],[side*.39,.65,.28],.039)
 }
 for(const y of [.68,1.04])rod(walker,teal,[-.395,y,-.25],[.395,y,-.25],.038);
 const board=(k,t,c)=>{
  const o=model(k);box(o,c,0,.49,0,.84,.98,.1,.044);box(o,white,0,.48,.055,.746,.846,.03);
  label(o,t,'#275276',0,.69,.08,.642,.177);
  for(let i=0;i<3;i++)box(o,iron,0,.49-.104*i,.08,.517,.033,.016);
  box(o,iron,0,.944,.066,.39,.111,.061,.025);return o
 };
 board('identity','91 ans',gold);board('calendar','J + 1',red);board('clipboard','Avis',teal);
 const xray=model('xray');
 box(xray,navy,0,.56,0,1,1.11,.11,.061);box(xray,0x31567c,0,.56,.068,.892,.985,.034);
 for(let side of [-1,1]){
  ball(xray,0xc1e7ff,.202*side,.69,.102,.154,.205,.03).rotation.z=-side*.5;
  rod(xray,white,[.28*side,.191,.12],[.28*side,.455,.12],.052);
  rod(xray,white,[.28*side,.435,.12],[.15*side,.525,.12],.046);
  ball(xray,white,.151*side,.525,.149,.069)
 }
 box(xray,white,0,.745,.112,.121,.379,.04,.018);label(xray,'RX','#204262',0,.976,.113,.418,.13);
 const fracture=ring(xray,gold,-.219,.473,.218,.14,.02);
 const bone=model('bone');bone.scale.setScalar(.78);
 cyl(bone,blue,0,.07,0,.39,.14);
 rod(bone,white,[-.206,.236,0],[.205,.935,0],.102);
 for(let i of [-1,1])for(let j of [-1,1])ball(bone,white,.206*i+.105*j,.595+i*.343-j*.061,0,.131);
 const probe=model('probe');
 box(probe,white,0,.151,0,.723,.302,.54,.05);
 box(probe,navy,0,.601,-.155,.81,.66,.132,.043);
 ball(probe,0x7190b8,0,.56,-.08,.235,.221,.014);
 pipe(probe,navy,[[.37,.16,0],[.49,.16,.18],[.32,.053,.386],[.069,.205,.293]],.025);
 box(probe,teal,.045,.243,.296,.206,.374,.148,.047).rotation.z=.45;
 const vial=(p,color,x)=>{
  cyl(p,white,x,.262,0,.094,.432);ball(p,red,x,.081,0,.092);
  cyl(p,red,x,.126,0,.096,.105);cyl(p,color,x,.495,0,.116,.15)
 };
 const samples=model('samples');samples.scale.setScalar(.82);
 for(let i=0;i<3;i++)vial(samples,[blue,gold,red][i],(i-1)*.255);
 box(samples,teal,0,.075,0,.9,.136,.352,.026);box(samples,iron,0,.324,0,.915,.041,.325,.011);
 const glasses=model('glasses');glasses.scale.setScalar(.66);
 for(const side of [-1,1]){
  ring(glasses,navy,.227*side,.243,0,.191,.038);
  rod(glasses,navy,[.41*side,.306,0],[.41*side,.29,-.47],.028)
 }
 box(glasses,navy,0,.26,0,.118,.056,.046);
 const weights=model('weights');weights.scale.setScalar(.85);
 rod(weights,iron,[-.43,.22,0],[.43,.22,0],.062);
 for(const side of [-1,1])cyl(weights,teal,.314*side,.22,0,.22,.209).rotation.z=pi/2;
 const meal=model('meal');
 cyl(meal,white,0,.099,0,.502,.165,.416);
 for(let j=0;j<10;j++)ball(meal,[0xe89738,0x61a64c,0xedcd63][j%3],Math.cos(j*2.4)*.28,.23,Math.sin(j*2.4)*.295,.104);
 const ecg=model('ecg');
 box(ecg,white,0,.45,0,.982,.84,.36,.077);box(ecg,navy,0,.483,.189,.891,.557,.032,.017);
 pipe(ecg,mint,[[-.384,.47,.216],[-.203,.47,.216],[-.141,.59,.216],[-.094,.326,.216],[-.024,.713,.216],[.032,.44,.216],[.22,.49,.216],[.37,.49,.216]],.019);
 for(let j=0;j<4;j++)ball(ecg,j===3?red:teal,-.299+.19*j,.115,.179,.041);
 const drip=model('drip');
 cyl(drip,iron,0,.8,0,.034,1.6);cyl(drip,navy,0,.047,0,.32,.088);
 box(drip,iron,.16,1.6,0,.54,.046,.046);
 box(drip,white,.255,1.213,0,.36,.629,.17,.061);box(drip,0x6bcfea,.255,1.121,.088,.315,.289,.033,.016);
 pipe(drip,white,[[.255,.93,0],[.26,.427,.024],[.064,.227,.112],[-.206,.339,.084]],.017);
 const shoe=model('shoe');shoe.scale.setScalar(.644);
 box(shoe,navy,0,.085,0,.9,.15,.4,.067);box(shoe,red,0,.2,0,.86,.25,.383,.096);box(shoe,red,-.27,.348,0,.314,.259,.38,.055);
 for(let j=0;j<3;j++)box(shoe,white,.029+j*.093,.32,0,.046,.04,.32);
 const pills=model('pills');pills.scale.setScalar(.597);
 for(let j=0;j<3;j++){
  const x=(j-1)*.268;cyl(pills,white,x,.225,0,.129,.45);cyl(pills,[gold,red,blue][j],x,.47,0,.139,.111);
  cyl(pills,teal,x,.2,0,.132,.133)
 }
 const alarm=model('alarm');
 ring(alarm,navy,0,.62,0,.314,.025).scale.y=1.21;
 ball(alarm,white,0,.25,0,.275,.281,.087);ball(alarm,red,0,.25,.086,.191,.195,.059);
 cross(alarm,0,.25,.15,.199,white);
 const tray=group(root,0,1.27,5.75);
 box(tray,0x388f9e,0,0,0,4.36,.19,5.72,.1);box(tray,0xe2f1f3,0,.1,0,4.2,.081,5.55,.04);
 const tubes=Array.from({length:6},(_,j)=>{
  const o=group(tray,j%2?1.025:-1.025,.17,Math.floor(j/2)*1.77-1.85);
  box(o,iron,0,0,0,1.85,.05,1.56,.019);
  const tube=group(o,0,.173,-.319);tube.rotation.z=1.27;tube.scale.setScalar(1.46);tube.position.x=.4;
  vial(tube,blue,0);
  return o
 });
 const stands=Array.from({length:3},()=>{
   const t=group(root,0,0,0);
   box(t,white,0,-.077,0,1.16,.14,.89,.055);
   cyl(t,iron,0,-.62,0,.06,1.13);box(t,iron,0,-1.16,0,.96,.096,.647,.03);
   return t
 });
 const tables=[-1,1].map(side=>{
   const t=group(root,side<0?-1.57:-.32,.947,side<0?.93:3.26);
   cyl(t,0xe6a45e,0,-.061,0,.522,.122);
   for(let j=0;j<3;j++){
    const r=pi*(2*j/3+.21);
    rod(t,oak,[.293*Math.sin(r),-.105,.293*Math.cos(r)],[.407*Math.sin(r),-.947,.407*Math.cos(r)],.045);
   }
   shade(t,0,-.926,0,1.3,1.22,.55);
   return t
 });
 const screen=group(root,0,0,0);
 box(screen,navy,0,0,0,1.82,.75,.095,.046);
 const potassium=label(screen,'K+   6,6','#ad293e',0,0,.06,1.68,.56);
 const cpk=label(screen,'CPK  4800','#166680',0,0,.06,1.68,.56);
 const monitored=label(screen,'ECG  EN  COURS','#006b66',0,0,.06,1.68,.56);
 const call=label(screen,'RÉPONSE  REÇUE','#006b66',0,0,.06,1.68,.56);
 const sign=group(root,0,0,0);
 ball(sign,white,0,0,0,.34,.34,.05);
 const stop=group(sign,0,0,.061),ok=group(sign,0,0,.061);
 for(const k of [-1,1])box(stop,red,0,0,0,.423,.099,.043,.02).rotation.z=k*.785;
 rod(ok,teal,[-.195,0,0],[-.069,-.138,0],.05);rod(ok,teal,[-.07,-.138,0],[.188,.178,0],.05);
 const cover=thermalCover(root,{T,group,box,batch});
 for(const {a,head,mouth,arms,torso} of [neighbor,nurse]){
  batch(a,torso);batch(torso,head,...arms);batch(head,mouth);
  head.traverse(o=>{if(o.isMesh)o.receiveShadow=false});
 }
 batch(booth);
 for(const o of Object.values(collection))if(o!==samples)batch(o,fracture);
 let options=[],data,actor,begin,signature,measures=[],lastSelected=[],buttons=[],lastSize;
 document.fonts?.ready.then(()=>{measures=[]});
 function enter(d){
  data=d;root.visible=!!d;
  if(!d){buttons=[];options=[];return}
  const {index:i,answer,selected,keys,order}=d;
  const key=i+'/'+!!answer+'/'+(d.shot?.spot||'');
  if(signature!==key){signature=key;begin=performance.now()}
  booth.visible=i>2&&i<9;
  boxLabel.visible=i!==8;roomLabel.visible=i===8;
  const lab=i===5;
  tray.visible=lab;
  nurse.a.visible=i>=3&&i<=7&&!lab&&(i>=4||!!answer?.ok);
  neighbor.a.visible=i===1||i===8||i===9||i===0&&!!answer;
  actor=nurse.a.visible?nurse:neighbor.a.visible?neighbor:null;
  if(actor){
   actor.a.position.set(i<3?-1.47:1.701,.015,i<3?.39:i===9?.45:.31);
   actor.a.scale.setScalar(i<3?.91:1);
   actor.a.rotation.y=i<3?.61:-.66;
  }
  screen.visible=i===6||i===7||i===9&&!!answer?.ok;
  screen.position.set(i===9?-1.38:0,i===9?2.36:3.55,.61);
  potassium.visible=i===7&&!answer?.ok;cpk.visible=i===6;
  monitored.visible=i===7&&!!answer?.ok;call.visible=i===9;
  fracture.visible=i===3&&!!answer?.ok;
  tables.forEach(t=>t.visible=i===9);
  cover.visible=i===1&&!!answer?.ok||i===2;
  for(const m of Object.values(collection))m.visible=false;
  for(const m of stands)m.visible=false;
  options=[];
  if(lab){
   for(const [j,n] of order.entries()){
    const o=tubes[j];
    o.children[0].material=selected.includes(n)?samples.children.at(-2).material:stands[0].children[1].material;
    o.children[1].position.y=selected.includes(n)?.384:.173;
    options[n]=o
   }
  }else if(i!==2){
   // Positions en coordonnées du salon ou du box. Chaque accessoire garde son rôle.
   const home=[[ -1.41,0,1.64],[1.51,0,.22],[1.36,0,2.28]];
   const hospital=[[-1.7,1.38,1.55],[1.77,1.35,1.5],[.04,1.23,4.14]];
   const slots=i===0?home:i===1?[null,[1.21,.075,2.14],[1.63,0,.51]]:
    i===9?[tables[0].position.toArray(),[1.13,0,1.66],tables[1].position.toArray()]:hospital;
   const positions=[[0,1,2],[0,1,2],[],[0,2,1],[1,0,2],[],[2,1,0],[0,2,1],[1,2,0],[0,1,2]][i];
   keys.forEach((key,n)=>{
    if(key==='phone'){phone.visible=true;options[n]=phone;return}
    if(key==='neighbor'){options[n]=neighbor.a;return}
    const o=collection[key],j=positions[n],xyz=slots[j];
    o.visible=true;o.position.set(...xyz);o.rotation.set(0,j===0?.29:j===1?-.34:0,0);
    if(i===0||i===1)o.rotation.x=key==='identity'?-1.33:0;
    if(xyz[1]>1&&key!=='drip'){
      const t=stands[j];t.visible=true;t.position.set(...xyz);t.rotation.y=o.rotation.y;
    }
    if(key==='drip')o.position.y=0;
    options[n]=o
   });
   if(i===9&&answer?.ok){
    alarm.position.set(0,1.102,1.02);alarm.rotation.y=0;alarm.scale.setScalar(.48)
   }else alarm.scale.setScalar(.687);
  }
  sign.visible=!!answer&&i!==2;
  stop.visible=answer&&!answer.ok;ok.visible=answer?.ok;
  buttons=Array.from(overlay.querySelectorAll('button[data-object]'));measures=[];
  lastSelected=selected;
 }
 function target(n){
  if(data.index===2)return zone(data.keys[n]);
  const obj=options[n];
  if(!obj)return vec(0,1,1);
  const key=data.keys?.[n];
  if(key==='neighbor')return obj.localToWorld(vec(0,1.69,.303));
  return obj.localToWorld(vec(0,data.index===5?.22:['chair','walker','drip'].includes(key)?.96:key==='phone'?.65:.32,data.index===5?-.29:0));
 }
 function frame(ms,camera){
  if(!data)return;
  const {index:i,answer}=data,lab=i===5;
  const dt=reduced.matches?10:(ms-begin)/1000;
  if(actor){
    actor.head.rotation.y=.074*Math.sin(dt*1.7);
    actor.head.rotation.x=(i<3?.188:.118)+.048*Math.sin(dt*3.1);
    actor.torso.rotation.x=i<3?.131:.045;
    actor.arms[0].rotation.set(i===1?-1.29:i===7&&answer?-.38:.356,i===1?.075:.421,.1);
    actor.arms[1].rotation.set(answer&&!answer.ok?-.98:i===8&&answer?-.47:.197,-.438,-.119);
    actor.mouth.scale.y=dt<3?.026+.013*Math.sin(dt*15):.009;
  }
  if(cover.visible){
    const moved=reduced.matches?1:clamp(dt*2.35,0,1);
    const fold=data.shot?.spot==='pulse'?moved:0,hip=data.shot?.spot==='hip'?moved:0;
    cover.position.y=.662+(i===1?.51*(1-clamp(dt*1.7,0,1))**2:0)+.009*Math.sin(reduced.matches?0:ms*.00172);
    cover.position.z=1.215+.869*fold-.21*hip;
    cover.scale.z=1-.55*fold-.4*hip;
  }
  if(fracture.visible)xray.scale.setScalar(1+.22*clamp(dt*2.7,0,1));else xray.scale.setScalar(1);
  if(sign.visible){
    const n=lab?(lastSelected[0]??0):answer.n??0;
    sign.position.copy(target(n));sign.position.y+=lab?.31:.43;sign.position.z+=.13;
    if(lab&&!answer.ok)sign.position.set(0,2.52,5.46);
    if(answer.ok&&(i===1||i===8||i===9))sign.position.set(i===1?-1.39:1.32,1.21,1.58);
    sign.quaternion.copy(camera.quaternion);
    sign.scale.setScalar(.58+.41*clamp(dt*4,0,1));
  }
 }
 // Projeter les repères après le placement du téléphone dans la paume.
 function align(w,h){
  if(!data||!buttons.length)return;
  const i=data.index,lab=i===5;
  if(lastSize!==w+h*10000){measures=[];lastSize=w+h*10000}
  const occupied=[];
  const targets=buttons.map(b=>point(...target(+b.dataset.object).toArray()));
  const faces=[point(...zone('head').toArray())];
  const chest=i===9?point(...zone('breath').toArray()):null;
  if(actor)faces.push(point(...actor.head.localToWorld(vec(0,0,.37)).toArray()));
  for(let j=0;j<buttons.length;j++){
    const b=buttons[j],n=+b.dataset.object;
    const [x,y]=targets[j];
    const [bw,bh]=measures[j]??=[b.offsetWidth,b.offsetHeight];
    const px=bw/2,py=bh/2;
    const side=i===2?(n%2?1:-1):x<w*.5?-1:1;
    const offset=lab?Math.min(h*.105,70):i===2?0:Math.min(65,h*.156);
    const preferred=lab?x:i===2?x+side*(px+40):x+side*12;
    let a,l;
    if(lab){
     // Un tiroir par case. La largeur d'un libellé ne doit jamais chasser
     // celui d'à côté dans la rangée du dessous.
     a=clamp(x,j%2?w*.5+px+3:px+6,j%2?w-px-6:w*.5-px-3);
     l=clamp(y+offset,py+48,h-py-8);
    }else{
    const candidates=[[preferred,y+offset],[preferred,y-offset],[x+side*(px+35),y],[x-side*(px+35),y],
     [w-px-9,h-py-10],[px+9,h-py-10],[w-px-9,py+50],[px+9,py+50]];
    let best=Infinity,position;
    for(const [u,v] of candidates){
     a=clamp(u,px+8,w-px-8);l=clamp(v,py+48,h-py-9);
     const overlaps=([xx,yy],p,q)=>Math.abs(xx-a)<p+px&&Math.abs(yy-l)<q+py;
     const score=Math.round(Math.hypot(a-x,l-y))+(v<y?5:0)+
       (chest&&overlaps(chest,29,25)?70:0)+(faces.some(t=>overlaps(t,27,30))?500:0)+(targets.some(t=>overlaps(t,12,12))?750:0)+
       (occupied.some(t=>overlaps(t,t[2]+6,t[3]+7))?5000:0);
     if(score<best){best=score;position=[a,l]}
    }
    [a,l]=position;
    }
    occupied.push([a,l,px,py]);
    b.style.transform='translate3d('+Math.round(a-px)+'px,'+Math.round(l-py)+'px,0)';
    b.style.setProperty('--line',Math.hypot(x-a,y-l)+'px');b.style.setProperty('--angle',Math.atan2(y-l,x-a)+'rad');
  }
 }
 function hit(ray,x,y){
  if(!data||!buttons.length)return;
  const near=buttons.filter(b=>!b.disabled).map(b=>{
   const n=+b.dataset.object;
   const [u,v]=point(...target(n).toArray());
   const mesh=options[n]&&ray.intersectObject(options[n])[0];
   return {b,d:Math.hypot(x-u,y-v),distance:mesh?.distance??Infinity}
  }).filter(p=>p.d<24||p.distance<Infinity).sort((a,b)=>a.distance-b.distance||a.d-b.d);
  near[0]?.b.click()
 }
 return {enter,hit,frame,align}
}

export function thermalCover(root,{T,group,box,batch}){
 // The throw follows a soft arch across the chest and down each side.
 const cover=group(root,0,.662,1.215);
 const coral=0xe28769,cream=0xffefcd;
 // La largeur est mesurée sur le tissu, y compris les pans qui retombent
 // au sol. Le rabat et ses liserés suivent exactement les mêmes plis.
 for(const [z,len,color,lift] of [[0,.743,coral,0],[-.298,.162,0xef9f79,.008],[-.27,.018,cream,.014],[-.239,.009,cream,.014],[.306,.011,cream,.007],[.331,.012,cream,.007]]){
  const o=box(cover,color,0,lift,z,1.44,.029,len,.005);
  const g=o.geometry=new T.BoxGeometry(1.44,.026,len,36,1,Math.max(1,Math.ceil(len*16)));
  const a=g.attributes.position;
  for(let n=0;n<a.count;n++){
   const x=a.getX(n),v=a.getZ(n)+z,u=Math.abs(x)/.72;
   const drape=.599*Math.pow(u,5.25);
   const wave=.011*Math.cos(23*x+v*5)+.011*Math.sin(16*x+v*7)+.007*Math.sin(x*6+v*24);
   a.setY(n,a.getY(n)-drape+wave+.012*Math.cos(v*5));
   a.setX(n,x*(1.034+.031*Math.sin(v*4)+.02*Math.sin(9*v+2*x)));
   a.setZ(n,a.getZ(n)+.032*Math.sin(x*5+.62)+.128*x*x+.014*Math.sin(9*x+2*v));
  }
  g.computeVertexNormals();
 }
 batch(cover);return cover
}
