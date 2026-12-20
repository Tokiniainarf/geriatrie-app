import {smooth} from "./round-worktop.js";
const {sin,PI}=Math;
// Modèle pédagogique sans interface de programmation. Le dispositif reste
// hors circuit. L’étape de calcul est distincte du contrôle de la seringue.
export function syringePump({deck,deps,hands,counter,vec,look,label,ink,teal}){
 const {group,cyl,box,shade,batch,plane,paint}=deps;
 counter(0xbdd4d8);
 const white=0xf2f9fa,chrome=0x9ab3bf;
 const pump=group(deck,0,0,-.418);
 shade(pump,0,.005,.079,2.994,1.763,.38);
 box(pump,ink,0,.118,0,2.291,.22,1.183,.098);
 box(pump,white,0,.239,0,2.268,.228,1.131,.089);
 box(pump,0x345367,0,.337,-.005,2.161,.076,.997,.038);
 box(pump,0x1d3c4b,-.226,.376,.009,1.588,.043,.907,.02);
 for(const d of [-1,1]){
  box(pump,chrome,d*1.03,.115,-.543,.103,.08,.28,.036);
  box(pump,chrome,d*.746,.135,-.696,.69,.07,.092,.03);
  box(pump,0x467483,d*.15,.135,-.696,.698,.101,.122,.035)
 }
 for(let i=0;i<4;i++){
  const x=.701+.215*(i%2),z=-.285+.172*Math.floor(i/2);
  box(pump,chrome,x,.385,z,.149,.052,.11,.025);
  box(pump,white,x,.408,z,.056,.025,.02,.004)
 }
 cyl(pump,ink,.802,.408,.206,.198,.085);
 cyl(pump,0x9cbac3,.802,.448,.206,.133,.067);
 cyl(pump,0xe4eeed,.802,.483,.206,.105,.008);
 box(pump,teal,.727,.487,.21,.057,.006,.02,.003);
 batch(pump);
 const display=paint(726,408,()=>{});
 plane(pump,display,-.226,.401,.009,1.51,.849).rotation.x=-PI/2;
 const g=display.map.image.getContext('2d');
 function screen(header,top,mid,bottom,warning){
  const c=warning?'#ffd172':'#7aebcf';
  g.fillStyle='#102939';g.fillRect(0,0,726,408);
  function txt(line,y,size,color){
   g.font='bold '+size+'px Arial';g.fillStyle=color;g.textAlign='left';g.textBaseline='middle';
   g.fillText(line,29,y,669)
  }
  g.fillStyle='#25475c';g.fillRect(0,0,726,91);
  txt(header,50,53,'#d7eff8');txt(top,156,62,'#ffffff');
  txt(mid,251,68,'#ffffff');txt(bottom,352,60,c);
  delete display.map.userData.bytes;display.map.needsUpdate=true
 }
 const needle=group(deck),packet=group(needle);
 function barrel(color,x,r,w,to=r){
  const a=cyl(packet,color,x,0,0,r,w,to);
  a.rotation.z=-PI/2
 }
 barrel(0x34968c,-.897,.062,.141);
 barrel(0x74c9bf,-.846,.074,.054);
 barrel(white,-.784,.051,.081,.099);
 barrel(0xc0e2e7,-.193,.124,1.087);
 barrel(0x8ab2bd,-.744,.128,.018);
 barrel(chrome,.319,.121,.046);
 barrel(white,.383,.183,.041);
 box(packet,white,.607,0,0,.441,.047,.159,.012);
 box(packet,white,.607,0,0,.44,.159,.045,.009);
 barrel(0x57879e,.842,.156,.051);
 for(let i=0;i<18;i++){
  const w=i%4?.032:.059;
  box(packet,0x25445d,-.673+i*.055,.099,-.078,.009,.006,w,.001).rotation.x=-.658
 }
 box(packet,white,-.193,.122,.011,.907,.034,.225,.015);
 batch(packet);
 const one=label(needle,-.193,.141,.009,.883,.214,'1 mg/mL');
 const two=label(needle,-.193,.141,.009,.883,.214,'2 mg/mL','#86371c','#ffddaa');
 const tray=group(deck,0,0,.483);
 shade(tray,0,.005,.042,2.871,1.244,.34);
 box(tray,chrome,0,.047,0,2.279,.085,.885,.035);
 box(tray,0xf5faf5,0,.085,0,2.229,.042,.861,.019);
 for(let d of [-1,1]){
  box(tray,0x94b6bf,.479*d,.126,0,.086,.061,.365,.027);
  box(tray,white,0,.098,d*.417,2.241,.106,.064,.03)
 }
 batch(tray);
 const discard=group(deck,0,.003,1.677);
 shade(discard,0,.005,.03,2.813,1.655,.38);
 box(discard,0xd66a35,0,.055,0,2.32,.106,1.217,.049);
 box(discard,0xffe6c6,0,.1,0,2.267,.034,1.143,.016);
 for(const d of [-1,1]){
  box(discard,0xf98c48,1.14*d,.133,0,.059,.139,1.168,.021);
  box(discard,0xf98c48,0,.129,d*.559,2.289,.147,.069,.032)
 }
 label(discard,0,.122,.32,1.523,.291,'Mise à l’écart','#77341d','#ffdbb0');
 batch(discard);
 let last='';
 return (camera,t,{pump:action})=>{
  const reject=action==='reject',review=action==='review',result=action==='rate';
  const step=+(t>.932)+ +(t>1.92);
  const key=action+step;
  if(key!==last){
   last=key;
   if(review)screen('PSE   ·   Historique','Produit et dilution',step?'Débit et durée':'',step>1?'Bolus et arrêts':'',false);
   else if(result)screen('Calcul   ·   Exercice','0,5 mg/h   ÷',step?'1 mg/mL':'',step>1?'=  0,5 mL/h':'',false);
   else screen('Exercice   ·   Arrêt',reject?'Attendu':'Léon   ·   IV',reject?'1 mg/mL':'Midazolam',reject?'Non raccordé':'0,5 mg/h',reject)
  }
  tray.visible=needle.visible=!review&&!result;one.visible=!reject;two.visible=reject;
  discard.visible=reject;
  if(review||result){
   const pan=smooth((t-.496)/1.527),away=1-smooth(t/.758)+smooth((t-1.742)/.903);
   look(camera,-.201*pan,.415,-.41,1.873-.53*pan,2.55-.725*pan,.093*(1-pan),1.125+.343*pan);
   if(away>.998)hands.right.hide();
   else hands.right.place(pump.localToWorld(vec(.48+.782*away,.417+.235*away,-.163+.457*smooth((t-.766)/1.15)+.215*away)),
    {size:.371,anchor:'index',point:1,angle:1.04,tilt:-.474,grip:.467,roll:.39,camera:camera.quaternion});
   return
  }
  const reach=1-smooth(t/.898),gone=smooth((t-2.161)/.965),move=smooth((t-.901)/1.221);
  const lift=sin(PI*move),forward=reject?move:0,turn=smooth((t-.5)/1.526);
  needle.position.set(-.053*lift,.306+.305*lift-.021*forward,.483+1.073*forward+.025*lift);
  needle.rotation.set(.126*lift,-.086*lift,.045*lift);
  const follow=reject?smooth((t-.683)/1.742):0;
  look(camera,-.024,.279+.107*lift,-.12+1.797*follow+.026*turn*(1-follow),
    2.538-.741*follow,2.737-.182*turn+.073*(1-reject)*turn,.099*(1-turn),1.053+.329*turn);
  if(gone>.997)hands.right.hide();
  else hands.right.place(needle.localToWorld(vec(.451+.91*(reach+gone),.033+.255*(reach+gone),.035+.285*(reach+gone))),
    {size:.474,anchor:'pinch',angle:1.4,tilt:-.47,grip:.765-.433*(reach+gone),roll:.47,camera:camera.quaternion})
 }
}
