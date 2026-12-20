// Le nom choisi ouvre le tiroir correspondant. La marque, la présentation
// et la dose restent cachées jusqu'aux décisions qui les concernent.
import {smooth,clamp} from './round-worktop.js';
import {instrument,stylus} from './round-toxicity-tools.js';
const {sin,cos,PI}=Math;
export const prescriptionTools={tiroir:drawers,agendaPrise:schedule};
function drawers({deck,deps,hands,counter,look,ink,vec,metal,teal}){
 const {box,group,shade,batch,plane,paint}=deps;
 const white=0xf5fbfe,wood=0xf5c584,navy=0x203f57;
 counter(0xdfb57b);
 const frame=group(deck);
 // Le haut de l'armoire reste au-dessus de la première étiquette.
 box(frame,0x68a2b1,0,1.61,-.698,3.151,3.15,.095,.03);
 for(const d of [-1,1]){
   box(frame,0x286d76,d*1.562,1.591,-.047,.118,3.142,1.272,.047);
   box(frame,teal,d*1.568,1.597,.501,.116,3.154,.128,.02);
   box(frame,0xdee8ea,4.92*d,1.629,-.846,6.419,4.357,.153,.037);
   for(let j=0;j<4;j++)box(frame,0x90b9be,3.158*d,.54+j*.759,-.755,3.107,.023,.02)
 }
 box(frame,0x134355,0,.146,-.004,3.113,.26,1.121,.04);
 box(frame,wood,0,3.104,.017,3.357,.153,1.412,.053);
 box(frame,0x248077,0,2.911,.412,3.104,.276,.23,.04);
 shade(deck,0,.011,.1,4.39,2.41,.4);
 const rows=[];
 for(let i=0;i<3;i++){
   const y=2.352-.824*i;
   const box3=group(deck,0,y,0);
   box(frame,0x316370,0,y-.405,-.015,3.057,.042,1.163);
   box(box3,0xe0ebee,0,-.31,-.036,2.932,.091,1.091,.033);
   for(const d of [-1,1])box(box3,0xb6d0dc,1.43*d,-.113,-.051,.109,.438,1.086,.034);
   box(box3,0xbcd8d7,0,0,.478,2.98,.783,.093,.047);
   box(box3,white,0,.009,.526,2.954,.748,.064,.032);
   box(box3,0x447589,-.188,.024,.569,2.332,.562,.026,.015);
   box(box3,0xf5fbff,-.188,.024,.586,2.257,.489,.012,.008);
   for(const d of [-1,1])box(box3,metal,1.224,.156*d,.676,.069,.076,.241,.027);
   box(box3,navy,1.223,0,.793,.129,.451,.122,.059);
   // Les dos des intercalaires apparaissent quand le tiroir avance.
   for(let j=0;j<4;j++){
     box(box3,[0xb0c3d6,0xffd787,0xe4cdb0,0xb1deda][j],.05*(j%2),-.23+j*.037,-.064,2.47,.042,.875,.016);
   }
   batch(box3);
   const name=paint(703,150,()=>{});
   const plate=plane(box3,name,-.188,.024,.596,2.237,.471);
   rows.push({box3,y,plate,name})
 }
 batch(frame);
 const card=group(deck);
 box(card,0xe7bf79,0,0,0,1.799,1.018,.039,.019);
 box(card,0x218687,-.356,.497,0,.781,.125,.036,.014);
 box(card,white,0,0,.018,1.748,.963,.017,.007);
 const face=paint(832,454,()=>{});plane(card,face,0,0,.028,1.725,.947);
 let cache='';
 function refresh(d){
   const key=d.drugSlots.join('/');
   if(key===cache)return;
   cache=key;
   rows.forEach(({name},j)=>{
     const g=name.map.image.getContext('2d');
     g.fillStyle='#f9ffff';g.fillRect(0,0,703,150);
     g.fillStyle='#1b3c58';g.font='bold 80px Arial';g.textAlign='center';g.textBaseline='middle';
     g.fillText(d.drugSlots[j],351,77,669);
     delete name.map.userData.bytes;name.map.needsUpdate=true
   });
   const g=face.map.image.getContext('2d');
   g.fillStyle='#fffcf4';g.fillRect(0,0,832,454);g.fillStyle='#147675';g.fillRect(0,0,832,101);
   const line=(s,y,n,c,x=34,w=726)=>{
     g.font='bold '+n+'px Arial';g.fillStyle=c;g.textAlign='left';g.textBaseline='middle';g.fillText(s,x,y,w)
   };
   line('DCI',56,60,'#fbfff7');line(d.decision,184,81,'#143851');
   g.fillStyle='#c4d5d5';g.fillRect(32,252,720,5);
   line(d.record.family,309,57,'#006663');line(d.record.use,399,54,'#21445e');
   delete face.map.userData.bytes;face.map.needsUpdate=true
 }
 return (camera,t,d)=>{
   const {slot,answered}=d;
   const selected=rows[slot];
   const u=answered?t:0;
   const opening=smooth((u-.41)/.864),approach=1-smooth(u/.471);
   const pull=1.153*opening,raise=smooth((u-1.236)/.486),turn=smooth((u-1.55)/.631);
   const hold=smooth((u-1.766)/.591),grip=smooth((u-.847)/.45);
   const sway=sin(PI*turn);
   const dy=selected.y;
   for(const [i,row] of rows.entries()){
     row.box3.position.z=i===slot?pull:0;
     row.plate.visible=answered
   }
   card.visible=answered;
   const push=smooth((u-.221)/.775);
   const focus=push*(1-hold);
   const end=dy+.538-.358*(slot===0);
   const y=1.589+focus*(dy+.3-1.589)+hold*(end-1.589);
   const z=.573+.931*opening+.765*hold;
   const angle=-.116*focus+.032*hold,h=.53*focus+.103*hold;
   look(camera,0,y,z,3.501-.657*focus-1.799*hold,3.452-.344*focus-1.247*hold,angle,h);
   if(!answered){
     hands.left.hide();hands.right.hide();
     // Même cible au clavier et au toucher. Le projeté Three.js suit la
     // rotation du téléphone et la position réelle du panneau de droite.
     if(d.align)for(const [i,row] of rows.entries()){
       const v=row.box3.localToWorld(vec(0,.01,.597)).project(camera);
       const x=v.x,y=v.y;
       const w=row.box3.localToWorld(vec(1.47,.01,.597)).project(camera).x-x;
       const h=row.box3.localToWorld(vec(0,.382,.597)).project(camera).y-y;
       d.align(i,(x+1)*50,(1-y)*50,w*100,h*100)
     }
     return
   }
   refresh(d);
   const front=selected.box3;
   const release=smooth((u-1.156)/.584);
   if(release<.994){
    const shift=approach+release;
    hands.right.place(front.localToWorld(vec(1.235+.795*shift,.022-.668*shift,.819+shift*.725)),{
      size:.363,grip:.894-.353*shift,angle:.401,roll:.528,tilt:-.471,anchor:'pinch',camera:camera.quaternion
    })
   }else hands.right.hide();
   card.position.set(-.182*turn+.13*hold,dy-.071+.718*raise+hold*(end-dy-.647),-.029+pull+.258*raise+.893*turn);
   card.rotation.set(-PI/2*(1-turn)+.08*hold,.175*sway-.039*turn,-.05*sway);
   if(grip>.001){
     const left=1-grip;
     hands.left.place(card.localToWorld(vec(-.867-left*1.43,-.152-left*.727,.033+left*.923)),{
        size:.327,grip:.847-.412*left,angle:-.898,tilt:-.332,roll:-.383,anchor:'pinch',camera:camera.quaternion
     })
   }else hands.left.hide()
 }
}

// Écrire le rythme retenu. Le second repère peut être une surveillance
// au réveil ou une interdiction de reprendre, et non une deuxième dose.
function schedule(set){
 const pad=instrument(set,false),pen=stylus(set,0x126e7a);
 const {device,begin,finish,txt,pill,line,dot,g}=pad;
 const ink='#143b55',mint='#0b746b',quiet='#e7efef',paper='#fbfcf6';
 const cream='#fff5cb',gold='#ffb82f';
 function sign(code,x,y,bg){
   const stroke=(x1,y1,x2,y2,c,w)=>line(x+x1,y+y1,x+x2,y+y2,c,w);
   g.lineCap='round';
   if(code==='sun'){
    dot(x,y,28,gold);
    for(let i=0;i<8;i++){
      const c=cos(i*PI/4),s=sin(i*PI/4);stroke(41*c,41*s,52*c,52*s,'#d78412',8)
    }
   }else if(code==='moon'){
    dot(x-3,y+1,43,ink);dot(x+17,y-18,38,bg);dot(x+29,y-27,7,'#ed9611');dot(x+21,y-8,5,'#ed9611')
   }else if(code==='meal'){
    dot(x,y,36,ink);dot(x,y,29,paper);dot(x,y,21,'#a9d8db');
    stroke(47,-36,47,37,ink,6);
    for(let dx of [-5,5])stroke(-47+dx,-37,-47+dx,-11,ink,6);
    stroke(-47,-11,-47,37,ink,7)
   }else if(code==='stop'){
    dot(x,y,43,'#bb533c');dot(x,y,33,bg);stroke(-26,-26,26,26,'#bb533c',10)
   }else if(code==='review'){
    dot(x-6,y-9,35,ink);dot(x-6,y-9,26,paper);stroke(18,16,42,42,ink,13)
   }else if(code==='steps'){
    for(let j=0;j<3;j++)pill(x-52+j*35,y+9-j*29,28,34+j*29,mint)
   }else{
    pill(x-48,y-41,96,86,mint);pill(x-41,y-16,82,54,paper);
    for(const d of [-1,1])stroke(d*26,-49,d*26,-34,ink,9);
    if(code==='week'){
      for(let j=0;j<7;j++)dot(x-28+(j%4)*19,y-2+Math.floor(j/4)*24,6,mint)
    }else txt('1',x,y+12,49,ink,'center')
   }
 }
 const check=(x,y,n)=>{
   pill(x-36,y-36,72,72,n>0?mint:'#aac2cb');pill(x-30,y-30,60,60,paper);
   if(n<=0)return;
   const a=clamp(n/.37),b=clamp((n-.37)/.63);
   line(x-19,y,x-19+15*a,y+16*a,mint,10);
   if(b)line(x-4,y+16,x-4+32*b,y+16-39*b,mint,10);
 };
 return (camera,t,d)=>{
   const {drug,a,b,legend}=d.schedule;
   const first=clamp((t-.495)/.391),second=clamp((t-1.472)/.391);
   const shift=smooth((t-.886)/.586),finishNote=smooth((t-1.981)/.538);
   const ready=smooth(t/1.717),away=1-smooth(t/.495)+smooth((t-1.869)/.507);
   set.look(camera,.019*(1-ready),.226,.009,2.127-.414*ready,2.551-.28*ready,.095*(1-ready),1.197+.288*ready);
   if(begin([d.patient,drug,Math.round(first*16),Math.round(second*16),Math.round(finishNote*9)].join('/'),paper)){
     g.fillStyle=ink;g.fillRect(0,0,960,106);
     txt(drug,34,59,61,'#fff','left',610);
     txt('Voie orale',925,59,44,cream,'right',254);
     for(const [j,row] of [a,b].entries()){
       const n=j?second:first;
       const y=197+j*155,bg=n>0?'#d9f4e9':quiet;
       pill(21,y-70,918,140,bg);
       sign(row[2],100,y,bg);
       txt(row[0],185,y+4,53,ink,'left',333);
       txt(row[1],539,y+4,48,mint,'left',304);
       check(882,y,n)
     }
     if(finishNote>0){
       g.save();g.globalAlpha=finishNote;
       txt(legend[0],480,489,53,mint,'center',894);
       txt(legend[1],480,555,43,ink,'center',899);
       g.restore()
     }
     finish()
   }
   const n=t>=1.472?second:first*(1-shift);
   const l=clamp(n/.37),r=clamp((n-.37)/.63);
   const u=882-19+15*l+32*r;
   const y=197+16*l-39*r+shift*155+sin(PI*shift)*6;
   pen(device,u,y,away+.045*sin(PI*shift),camera)
 }
}
