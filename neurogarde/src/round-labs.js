// Bon d'examens et retours du dossier fictif. Le code sur le prélèvement
// est un identifiant graphique factice. La lecture rattache un résultat
// disponible au dossier, elle ne réalise pas elle-même une analyse.
import {instrument,stylus} from './round-toxicity-tools.js';
import {smooth} from './round-worktop.js';
const {sin,PI}=Math;
export const labTools={bonExamen:request,tendance:trend,papier:printout,surveillance:track,paillasse:sample};
const ink='#163b52',aqua='#08756d';
function request({deck,deps,counter,look}){
 const {group,cyl,box,shade,batch}=deps;
 counter(0xd7b389);
 const pad=group(deck);
 shade(pad,0,.002,.081,2.973,2.852,.394);
 box(pad,0x214663,0,.05,0,2.448,.098,2.447,.045);
 box(pad,0x38727e,0,.086,0,2.41,.054,2.408,.027);
 box(pad,0xe1e1dc,0,.118,0,2.289,.026,2.294,.014);
 box(pad,0xfcfbf4,0,.137,0,2.282,.016,2.281,.007);
 box(pad,0x436476,0,.151,-1.11,.606,.03,.106,.014);
 box(pad,0xb7c9cb,0,.169,-1.111,.525,.023,.091,.012);
 for(let d of [-1,1])cyl(pad,0x426981,d*.195,.18,-1.11,.02,.006);
 batch(pad);
 const lamps=Array.from({length:3},()=>cyl(pad,0x68e4c3,0,.131,1.173,.019,.016));
 return (camera,t,{n,count})=>{
   const ratio=camera.view?.fullWidth/camera.view?.fullHeight||camera.aspect;
   pad.scale.z=1/ratio;
   for(const [j,lamp] of lamps.entries()){
    lamp.position.x=(j-.5*(count-1))*.109;
    lamp.visible=j<n
   }
   look(camera,0,.134,0,2.632/ratio,2.632,0,PI/2-.0001)
 }
}

function trend(set){
 const {device,begin,finish,txt,line,pill}=instrument(set,true);
 const point=stylus(set,0x295880);
 const text='#eff9fc',mint='#84e7d3',bg='#122e41',edge='#36596e';
 return (camera,t,{values})=>{
  const [[name,old,now,unit],first,second]=values;
  const stage=+(t>.579)+ +(t>1.441)+ +(t>2.077);
  if(begin([name,old,now,stage].join('/'),bg)){
    txt(name+'   ·   '+unit,54,67,54,text);
    line(0,122,960,122,edge,5);
    for(let i=0;i<2;i++){
      const x=223+i*514;
      if(i&&stage<2)continue;
      txt(i?'Actuel':'Précédent',x,185,46,i?mint:text,'center');
      pill(x-161,236,322,118,i?'#105f65':'#284e67');
      txt(i?now:old,x,304,87,i?mint:text,'center')
    }
    if(stage>=1){
      line(405,296,554,296,text,8);line(514,262,554,296,text,8);line(514,330,554,296,text,8)
    }
    if(stage===3){
      for(const [i,[what,n]] of [first,second].entries()){
        const y=463+i*94;
        line(42,y-52,918,y-52,edge,3);
        txt(what,55,y,49,text,'left',390);
        txt(n,905,y,53,mint,'right',451)
      }
    }
    finish()
  }
  const drift=smooth((t-.495)/.989),out=1-smooth(t/.531)+smooth((t-1.602)/.876);
  const pan=smooth((t-.231)/1.866);
  set.look(camera,.019,.205,.002,1.904-.165*pan,2.589-.391*pan,-.158*(1-pan),1.186+.254*pan);
  point(device,268+513*drift,343,out,camera)
 }
}

// Une page déjà disponible est sortie de l'imprimante et prise par le bord.
function page(set,base,x,y,z,w,h,dark=false){
 const {plane,paint}=set.deps;
 const face=paint(888,586,()=>{});
 plane(base,face,x,y,z,w,h).rotation.x=-PI/2;
 const g=face.map.image.getContext('2d');
 let last='';
 return (data,stage=3)=>{
  const key=data.patient+'/'+data.values+'/'+stage;
  if(key===last)return;
  last=key;
  const color=dark?'#effdff':ink,result=dark?'#87f3de':aqua;
  g.fillStyle=dark?'#153447':'#fffefa';g.fillRect(0,0,888,586);
  g.textBaseline='middle';g.fillStyle=dark?'#26596a':'#d5efea';g.fillRect(0,0,888,116);
  g.textAlign='left';g.fillStyle=color;g.font='bold 61px Arial';
  g.fillText('Bilan   ·   '+data.patient,41,62,807);
  const n=data.values.length;
  for(let i=0;i<Math.min(n,stage);i++){
   const [title,reading]=data.values[i],cy=119+(i+.5)*(451/n);
   g.fillStyle=color;g.textAlign='left';g.font='bold 52px Arial';
   g.fillText(title,36,cy,360);
   g.fillStyle=result;g.textAlign='right';g.font='bold 62px Arial';
   g.fillText(reading,851,cy,447);
   g.fillStyle=dark?'#346073':'#cfe4e0';g.fillRect(25,cy+218/n,837,4)
  }
  delete face.map.userData.bytes;face.map.needsUpdate=true
 }
}
function printout(set){
 const {deps,deck,counter,vec,look,hands}=set;
 const {group,box,cyl,shade,batch}=deps;
 counter(0xdab883);
 const machine=group(deck,0,0,-1.266);
 shade(machine,0,.003,0,3.719,2.132,.52);
 box(machine,0x385569,0,.068,.011,2.414,.131,1.399,.047);
 box(machine,0x87a5b3,0,.154,-.089,2.2,.051,1.294,.025);
 box(machine,0x234556,0,.322,-.033,2.324,.224,1.233,.072);
 box(machine,0xf5f9fa,0,.509,-.023,2.408,.213,1.405,.098);
 box(machine,0xe4eff1,0,.424,.582,2.326,.238,.275,.058);
 for(let i=0;i<12;i++)box(machine,0x91acb3,-.874+.057*i,.61,.173,.018,.019,.441,.009);
 cyl(machine,0x60889d,.893,.608,.278,.154,.03);
 cyl(machine,0x42c8a9,.893,.633,.278,.101,.027);
 batch(machine);
 const shelf=group(deck,0,.054,.024);
 box(shelf,0x738a98,0,0,.004,2.222,.088,1.81,.041);
 box(shelf,0x355666,0,.052,.065,2.037,.04,1.669,.019);
 batch(shelf);
 const sheet=group(deck);
 box(sheet,0xfefdfa,0,0,0,1.925,.013,1.451,.006);
 const draw=page(set,sheet,0,.009,0,1.839,1.224);
 return (camera,t,data)=>{
  draw(data);
  const feed=smooth((t-.13)/1.06),grasp=smooth((t-.755)/.608),take=smooth((t-1.295)/1.084),free=smooth((t-2.241)/.78);
  const up=sin(take*PI);
  const pan=smooth((t-.617)/1.685);
  sheet.position.set(0,.179+.145*up,-1.419+1.336*feed+.357*take);
  sheet.rotation.set(.075*up,-.045*up,0);
  look(camera,0,.147,-.363+.599*pan,2.491-.713*pan,2.651-.476*pan,-.107*(1-pan),1.131+.313*pan);
  if(free>.98||grasp<.031)hands.right.hide();
  else hands.right.place(sheet.localToWorld(vec(.78+.594*(1-grasp+free),.046+.222*free,.679+.291*(1-grasp+free))),
   {size:.394,angle:.911,tilt:-.397,roll:.681,grip:.866-.394*free,anchor:'pinch',camera:camera.quaternion})
 }
}

// Suivi au lit : repérer les valeurs utiles dans la feuille de surveillance.
function track(set){
 const {device,begin,finish,txt,line,pill}=instrument(set,false);
 const point=stylus(set,0x056d6d);
 return (camera,t,{values,patient})=>{
  const pan=smooth((t-.21)/1.894),k=smooth((t-.681)/1.259);
  const stage=t<.733?0:t<1.401?1:t<2.109?2:3;
  if(begin([patient,values,stage].join('/'),'#f7faf9')){
    pill(23,18,914,114,'#195b69');txt('Suivi   ·   '+patient,54,81,56,'white');
    for(let i=0;i<3;i++){
     const [a,b]=values[i],y=214+i*146;
     line(41,y+71,917,y+71,'#cedfe2',5);
     txt(a,49,y,51,ink,'left',350);
     if(stage>i)txt(b,792,y,62,aqua,'right',394);
     else txt('…',747,y,55,'#8da1aa','right');
     pill(839,y-37,76,76,stage>i?'#107873':'#d5e0e5');
     if(stage>i){
      line(853,y,872,y+18,'#fff',8);line(872,y+18,896,y-17,'#fff',8)
     }
    }
    finish()
  }
  set.look(camera,.021,.224,0,1.975-.23*pan,2.559-.357*pan,.151*(1-pan),1.1+.312*pan);
  point(device,875,214+k*292,1-smooth(t/.721)+smooth((t-2.186)/.824),camera)
 }
}

function sample(set){
 const {deps,deck,counter,vec,look,hands}=set;
 const {group,cyl,box,ball,shade,batch}=deps;
 counter(0xb9d5d9);
 const unit=group(deck);
 shade(deck,0,.005,.056,3.319,2.073,.443);
 box(unit,0x346378,0,.111,0,2.535,.218,1.58,.087);
 box(unit,0xf5f9fa,0,.22,0,2.487,.133,1.576,.063);
 box(unit,0x183e54,-.891,.284,0,.482,.065,1.409,.031);
 box(unit,0x2d6875,-.891,.323,0,.391,.015,1.277,.007);
 for(const d of [-1,1]){
  box(unit,0xa0bac7,-.891+d*.169,.344,0,.042,.063,1.216,.018);
  box(unit,0x2a6676,-.891,.359,.582*d,.233,.097,.083,.037)
 }
 const screen=group(unit,.278,.292,0);
 box(screen,0x466072,0,.008,0,1.828,.063,1.383,.031);
 box(screen,0x0b2430,0,.053,0,1.755,.036,1.234,.015);
 const draw=page(set,screen,0,.076,0,1.684,1.125,true);
 batch(unit);
 const vial=group(deck),body=group(vial);
 body.rotation.x=PI/2;
 cyl(body,0xb7dcea,0,-.023,0,.115,.921);
 ball(body,0x98c9d2,0,-.48,0,.113,.122,.113);
 cyl(body,0x933d45,0,-.388,0,.12,.17);
 cyl(body,0xf8fbfb,0,-.017,0,.128,.576);
 for(let i=0;i<26;i++){
  const y=-.203+i*.016;
  box(body,0x24384b,0,y,-.126,.156,(i%7===1||i%5===0)?.013:.006,.009)
 }
 cyl(body,0x654956,0,.411,0,.135,.066);
 cyl(body,0x927fa3,0,.476,0,.153,.143);
 for(let j=0;j<20;j++){
  const a=j*PI/10;
  cyl(body,0xb9abcd,.151*Math.cos(a),.482,.151*sin(a),.009,.122)
 }
 batch(vial);
 const scanner=group(deck,-.891,.622,0);
 box(scanner,0xf58a6a,0,0,0,.277,.012,.02,.005);
 const led=cyl(deck,0x33d999,-1.137,.297,-.633,.04,.019);
 return (camera,t,data)=>{
  const arrive=smooth(t/1.003),lift=sin(PI*arrive);
  const rest=smooth((t-.993)/.57),read=smooth((t-1.42)/.652),pan=smooth((t-1.84)/1.247);
  const k=t<2.061?0:t<2.346?1:t<2.636?2:3;
  draw(data,k);
  vial.position.set(-.891+1.452*(1-arrive),.473+.257*(1-arrive)+.118*lift,.519*(1-arrive));
  vial.rotation.y=-.381*(1-arrive);
  led.visible=k>0;
  scanner.visible=read>0&&read<1;
  scanner.position.z=.246-.492*read;
  look(camera,-.084+.352*pan,.415,0,2.131-.632*pan,2.975-1.031*pan,.114*(1-pan),1.077+.403*pan);
  if(rest>.984)hands.pointer.hide();
  else hands.pointer.place(vial.localToWorld(vec(.038+1.61*rest,.023+.488*rest,.483+.532*rest)),{
    size:.387,anchor:'pinch',angle:1.04,tilt:-.357,grip:.633-.277*rest,roll:.37,camera:camera.quaternion})
 }
}
