// Accessoires originaux. Les lectures reprennent les données du même dossier,
// jamais une valeur aléatoire ni la réponse à la question suivante.
export function makeExamProps({props,group,box,ball,cyl,pipe,plane,paint,batch,shape,plate,food,papers}){
 const navy=0x203651,teal=0x087d82,ivory=0xfffaf0,blue=0x3989b9;
 const meter=group(props,0,0,0),glucose={sugar:'0,54',heat:'1,06',low:'0,52'};
 const scan=group(props,0,0,0);
 const chart=group(papers,0,0,.088);
 function display(root,w,h,x,y,z,draw){
  const area=paint(512,Math.round(h/w*512),(g,W,H)=>{
    g.textBaseline='middle';g.textAlign='center';draw(g,W,H);
  });
  const canvas=area.map.image,g=canvas.getContext('2d');
  const screen=plane(root,area,x,y,z,w,h);screen.castShadow=screen.receiveShadow=false;
  let last;
  return (key,fn)=>{
   if(key===last)return;
   last=key;
   fn(g,canvas.width,canvas.height);delete area.map.userData.bytes;area.map.needsUpdate=true;
  };
 }
 const drawLabel=(g,text,y,size,color)=>{
   g.fillStyle=color;g.font='800 '+size+'px Arial';g.fillText(text,256,y,466);
 };
 box(meter,navy,0,0,0,.393,.566,.104,.052);
 box(meter,ivory,0,0,.028,.369,.536,.091,.045);
 box(meter,navy,0,.053,.077,.32,.294,.022,.011);
 const number=display(meter,.30,.275,0,.053,.089,()=>{});
 box(meter,teal,0,-.181,.073,.131,.069,.04,.019);
 for(let side of [-1,1])box(meter,blue,side*.112,-.181,.072,.052,.059,.034,.016);
 box(meter,0x263344,0,.272,.001,.114,.028,.042,.011);
 box(meter,ivory,0,.333,.002,.078,.126,.018,.008);
 box(meter,0xe89c43,0,.348,.003,.08,.019,.019,.004);
 ball(meter,0xc44a4f,0,.385,.012,.02,.018,.012);
 batch(meter);
 box(scan,navy,0,0,0,.653,.516,.094,.046);
 box(scan,teal,0,-.192,.048,.33,.041,.018,.009);
 const drawScan=display(scan,.599,.361,0,.04,.049,()=>{});
 batch(scan);
 // Une seule étiquette sur le document. Ne révèle que les lignes consultées.
 const drawChart=display(chart,.63,.574,0,-.06,.002,()=>{});
 const documents={
   kidney:[['Relevé de diurèse','Urines rares','Recueil contrôlé']],
   loss:[['Relevé de diurèse','Très peu d’urines','ces dernières heures']],
   p5:[['Ordonnance','Traitement de ville'],['Ordonnance','Téralithe','Traitement en cours'],['Automédication','Ibuprofène','Douleur du dos']],
   p10:[['Prescription','Traitement du soir'],['Prescription','Imovane 3,75 mg','Au coucher'],['Administration','22 h','Prise signée']],
   withdraw:[['Ordonnance','Traitement de ville'],['Ville','Xanax','Chaque jour','depuis deux ans'],['Admission','Xanax absent','de la prescription']],
   p13:[['Compte rendu','ECG au repos'],['Compte rendu','QTc 516 ms'],['Bilan','QTc 516 ms','K⁺ 3,0 mmol/L','Escitalopram']],
   potassium:[['Surveillance','ECG 12 dérivations'],['ECG initial','Aucune anomalie','évidente']],
   weight:[['Suivi du poids','Pesées datées'],['Il y a un mois','70 kg'],['Aujourd’hui','63 kg','Il y a un mois','70 kg']]
 };
 const rest=group(plate,0,0,0);
 // La viande est du côté droit de l’assiette, traces de purée à gauche.
 for(let i=0;i<3;i++){
  const slice=group(rest,.039,.151,(i-1)*.134);
  slice.rotation.y=-.12+.053*i;
  box(slice,0x9a4930,0,0,0,.279-i*.028,.064,.128,.031);
  box(slice,0xc87b52,0,.02,0,.255-i*.026,.047,.115,.023);
  for(const x of [-.064,.014,.071])box(slice,0x95472e,x,.044,-.009,.013,.005,.093,.002).rotation.y=.38;
 }
 for(let i=0;i<6;i++)ball(rest,0xf5d194,-.29+.046*Math.cos(i*3),.12,(i-2.5)*.064,.058+.035*Math.sin(i),.006,.021,8);
 batch(rest);
 // Verre et carafe ont une poignée et un niveau distincts pour le test d'accès.
 const pitcher=group(props,0,0,0);
 cyl(pitcher,0x55aac3,0,.32,0,.214,.55,.259);
 cyl(pitcher,0x92e4e9,0,.586,0,.201,.019);
 cyl(pitcher,ivory,0,.626,0,.222,.045,.217);
 box(pitcher,teal,0,.668,0,.137,.049,.097,.024);
 pipe(pitcher,teal,[[.15,.539,0],[.345,.452,0],[.34,.235,0],[.224,.156,0]],.04);
 const surface=group(props,0,0,0);
 box(surface,0xe5b883,0,0,0,1.63,.092,.872,.044);
 box(surface,0xb98062,0,-.061,0,1.579,.089,.815,.035);
 cyl(surface,0x7293ab,.61,-.77,0,.057,1.45);
 batch(pitcher);batch(surface);
 const used=group(props,0,0,0);
 // L’intérieur et le relief de la semelle sont observés hors du pied de Léon.
 for(const side of [-1,1]){
  const shoe=group(used,side*.157,0,0);
  shoe.rotation.set(side>0?-.24:.15,side*.18,side>0?-2.84:.14);
  ball(shoe,0x40485e,0,.032,0,.144,.059,.319);
  ball(shoe,0x935944,0,.069,0,.137,.087,.313);
  ball(shoe,0x523c3e,0,.117,-.094,.114,.063,.193);
  box(shoe,0xb57954,0,.138,.093,.24,.065,.123,.032);
  if(side>0){
   for(let j=0;j<7;j++)box(shoe,0x747483,0,-.019+.013*Math.abs(j-3),.068*(j-3),.194-.014*Math.abs(j-3),.012,.03,.006);
   ball(shoe,0xc9a584,-.032,-.019,.156,.061,.022,.072);
  }
 }
 batch(used);
 // Main d'examen. Le point d'origine correspond à la pulpe de l'index.
 // Le pouce reste à distance du pouls radial.
 function examHand(pair){
  const hand=group(props,0,0,0),glove=0x8dd5eb,cuff=0x298698;
  const finger=(j,length,off,roll)=>{
    const part=group(hand,off,.024+(pair?0:j*.035),j*.042);
    part.rotation.x=roll;
    const digit=shape(part,'exam-digit',glove,[[0,.003,.003],[.005,.014,.014],[.017,.02,.02],[.052,.021,.019],[.081,.022,.021],[.129,.024,.021],[.158,.02,.02],[.18,.003,.003]],12,(x,y,z)=>[x-.31*y*y/.18,y,z]);
    digit.rotation.z=-Math.PI*.5;digit.scale.y=length;
  };
  finger(0,1,0,0);
  if(pair)finger(1,1.05,-.005,0);
  for(let j=pair?2:1;j<4;j++){
    const bent=ball(hand,glove,.145,.096,(j-.16)*.041,.062,.025,.025);
    bent.rotation.z=.611;
    ball(hand,glove,.113,.054,(j-.16)*.041,.027,.049,.022);
  }
  const palm=ball(hand,glove,.223,.126,.06,.113,.063,.099);
  palm.rotation.z=.353;
  const thumb=ball(hand,glove,.179,.116,-.032,.082,.039,.037);
  thumb.rotation.y=-.408;
  const arm=group(hand,.297,.166,.064);arm.rotation.z=-Math.PI*.5+.32;
  cyl(arm,glove,0,.042,0,.078,.152,.069);
  cyl(arm,cuff,0,.109,0,.087,.032,.084);
  cyl(arm,0x327585,0,.824,0,.137,1.422,.089);
  batch(hand);hand.visible=false;
  return hand;
 }
 const palpate=examHand(true),press=examHand(false);
 function touch(pt,radial,refill,elapsed,reduced,smooth){
  palpate.visible=radial;
  press.visible=refill&&!reduced&&elapsed<1.995;
  if(radial){
   const wrist=pt.hands[1];
   const p=reduced?1:smooth((elapsed-.56)/.795);
   // Avant-bras en supination. Prise du pouls du côté du pouce.
   wrist.localToWorld(palpate.position.set(-.028-.38*(1-p),-.056-.27*(1-p),-.149));
   wrist.getWorldQuaternion(palpate.quaternion);palpate.rotateZ(Math.PI);
  }
  if(press.visible){
   const hand=pt.hands[1];
   const phase=1-smooth((elapsed-.27)/.39)*(1-smooth((elapsed-1.487)/.508));
   hand.localToWorld(press.position.set(-.06+.207*phase,.003+.28*phase,.149));
   hand.getWorldQuaternion(press.quaternion);press.rotateX(-.11);
  }
 }
 function enter(id,shot,n){
  palpate.visible=press.visible=false;
  const spot=shot?.spot;
  const value=glucose[id];
  meter.visible=!!value&&spot==='sugar';
  if(meter.visible){
   meter.position.set(.535,1.786,1.653);
   meter.rotation.set(-.37,-.29,-.105);
   const reading=id==='low'&&n===1?'—':value;
   number(reading,(g,w,h)=>{
    g.fillStyle='#caefeb';g.fillRect(0,0,w,h);
    drawLabel(g,'GLYCÉMIE',86,53,'#265968');drawLabel(g,reading,239,188,'#112e43');drawLabel(g,'g/L',381,65,'#143148');
   });
  }
  scan.visible=spot==='scan'&&!shot?.spoken;
  chart.visible=spot==='chart';
  if(chart.visible){
   const lines=documents[id][Math.max(0,n-1)];
   drawChart(id+n,(g,W,H)=>{
    g.fillStyle='#f9fcff';g.fillRect(0,0,W,H);
    g.fillStyle='#e3f3f8';g.fillRect(0,0,W,100);
    drawLabel(g,lines[0],52,49,'#00645f');
    for(let i=1;i<lines.length;i++)drawLabel(g,lines[i],68+101*i,i===1?61:52,'#1b3857');
   });
  }
  rest.visible=id==='plate';food.visible=!rest.visible;
  pitcher.visible=id==='sip';
  surface.visible=pitcher.visible||spot==='sips'&&!shot.spoken;
  surface.position.set(1.013,1.497,1.46);pitcher.position.set(1.523,1.537,1.45);
  used.visible=id==='footDM'&&spot==='shoe';
  used.position.set(-.537,.139,1.995);used.rotation.y=.18;
 }
 // Le volume n’apparaît qu’après le contact et le balayage de la sonde.
 function readScan(id,t){
   const ready=t>=1.831,pass=t<.846?0:ready?15:1+Math.floor((t-.846)*14);
   const amount={anti:'820 mL',kidney:'Peu remplie',mixed:'Peu remplie',p1:'780 mL',agitation:'64 mL'}[id];
   drawScan(id+'/'+pass,(g,W,H)=>{
    g.fillStyle='#15233b';g.fillRect(0,0,W,H);
    if(pass){
     for(let i=0;i<26;i++){
      g.beginPath();g.ellipse(255,97,163+3*i,59+1.6*i,0,0,2*Math.PI);
      g.strokeStyle=i%2?'#516575':'#8197a9';g.stroke()
     }
     const empty=['kidney','mixed','agitation'].includes(id);
     const fill=Math.min(1,.136*pass),sweep=ready?0:Math.round(34*Math.sin(pass*.55));
     g.beginPath();g.ellipse(256+sweep,105,fill*(empty?76:168),fill*(empty?23:71),0,0,2*Math.PI);
     g.fillStyle='#071729';g.fill();g.strokeStyle='#d3ecf2';g.lineWidth=5;g.stroke()
    }
    drawLabel(g,'VESSIE   ·   SCHÉMA',216,35,'#9ccde2');
    drawLabel(g,ready?amount:pass?'Mesure en cours':'Prêt',267,ready?59:48,'#ffffff')
   });
   return ready
 }
 return {enter,meter,scan,readScan,used,touch};
}
