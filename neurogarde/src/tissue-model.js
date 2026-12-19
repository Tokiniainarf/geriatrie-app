// Maquettes didactiques originales, présentées hors du corps de la patiente.
// La surface de la coupe suit le relief de la lésion. Le stade n'est jamais
// affiché sur la maquette et reste une décision distincte du joueur.
export function tissueModel({T,props,group,box,ball,pipe,mesh,label,paint,plane,batch}){
 const root=group(props,.029,1.966,1.874);
 const models=new Map();
 const white=0xfafdfb,teal=0x106973,blue=0x83ceca;
 const clamp=x=>Math.min(1,Math.max(x,0));
 function surface(parent,colour,cols,rows,point){
  const pos=[],faces=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   pos.push(...point(i/cols,j/rows));
   if(i*j){
    const c=j*(cols+1)+i,a=c-cols-2;
    faces.push(a,a+1,c,a,c,c-1);
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setIndex(faces);geo.computeVertexNormals();
  mesh(parent,geo,colour,0,0,0);
 }
 function layerLabel(parent,txt,y,bg,fg){
  const material=paint(320,86,(g,w,h)=>{
   g.fillStyle=bg;g.fillRect(0,0,w,h);
   g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
   g.font='bold 59px Arial';g.fillText(txt,w/2,h/2+3,w-12);
  });
  const tile=plane(parent,material,-.439,y,.168,.321,.086);
  tile.receiveShadow=tile.castShadow=false;
 }
 function section(parent,deep){
  const x0=-.617,x1=.617,z0=.163,z1=-.387;
  const front=x=>x0+(x1-x0)*x;
  const depth=y=>z0+y*(z1-z0);
  // Même épaisseur des couches dans les deux cas. À gauche, les libellés
  // indiquent la nature des tissus. Au centre, la coupe passe par le fond.
  function skin(x,z){
   const distance=Math.hypot((x-.063)/.337,(z-z0)/.431);
   const p=clamp((1-distance)*1.57);
   return .218-(deep?.315:.095)*p*p*(3-2*p);
  }
  // Pour chaque couche, tronquer le toit et la face antérieure au niveau
  // de la surface. Les zones de hauteur nulle ne révèlent pas le tissu caché.
  const bands=[
   [-.314,-.177,0xab4c51],
   [-.177,.041,0xe9a64a],
   [.041,.183,0xd97579],
   [.183,.218,0xb35e47]
  ];
  for(const [low,high,tint] of bands){
   const h=(x,t)=>Math.min(skin(x,z0),low+(high-low)*t);
   surface(parent,tint,48,1,(i,j)=>[front(i),h(front(i),j),z0]);
   for(const [x,sign] of [[x0,-1],[x1,1]]){
    surface(parent,tint,1,1,(i,j)=>[x,low+j*(high-low),depth(sign>0?i:1-i)]);
   }
  }
  // Des anneaux concentriques suivent les interfaces tissulaires exactes,
  // quelle que soit la profondeur, sans créneler les bords de la coupe.
  const xmax=.337,zmax=.431,cx=.063;
  const radius=h=>{
   const f=clamp((.218-h)/(deep?.315:.095));
   return 1-(.5-Math.sin(Math.asin(1-2*f)/3))/1.57;
  };
  const theta1=Math.atan2((z0-z1)/zmax,(x1-cx)/xmax);
  const theta2=Math.PI-Math.atan2((z0-z1)/zmax,(cx-x0)/xmax);
  const polar=(t,r)=>{
   const x=cx+Math.cos(t)*r*xmax,z=z0-Math.sin(t)*r*zmax;
   return [x,skin(x,z),z]
  };
  for(const [a,b] of [[0,theta1],[theta1,theta2],[theta2,Math.PI]]){
   const stops=[[1,0xeba383],[radius(.183),0xce655b],[deep?radius(.041):0,0xf08b94]];
   if(deep)stops.push([0,0xf9c562]);
   let prior;
   for(const [r,tint] of stops){
    const from=prior;
    surface(parent,tint,16,from===undefined?1:6,(u,v)=>{
     const t=a+(b-a)*u;
     const edge=Math.cos(t)>0?x1-cx:cx-x0;
     const outside=from??Math.min(edge/(xmax*Math.abs(Math.cos(t))),(z0-z1)/(zmax*Math.max(0,Math.sin(t))));
     return polar(t,outside+(r-outside)*v);
    });
    prior=r;
   }
  }
  // Lobules de graisse et fibres musculaires de la coupe.
  for(let j=0;j<2;j++)for(let i=0;i<14;i++){
   const x=-.566+i*.086+j*.019,y=-.118+j*.097;
   if(x<-.256||skin(x,z0)<y+.049)continue;
   ball(parent,(i+j)%3?0xffcc66:0xfac25d,x,y,z0,.042,.044,.014,9)
  }
  for(const y of [-.271,-.223])pipe(parent,0xd76b62,[[-.247,y,z0],[.142,y+.007,z0],[.571,y-.003,z0]],.009);
  layerLabel(parent,'Peau',.121,'#ffc8b1','#592f2b');
  layerLabel(parent,'Graisse',-.063,'#ffde8c','#623719');
  layerLabel(parent,'Muscle',-.246,'#913d4a','#ffffff');
  box(parent,teal,0,-.344,-.093,1.324,.071,.641,.034);
  const title=label(parent,'Coupe 3D','#0c5966',0,-.378,.231,.428,.103);
  title.castShadow=false;
 }
 function overview(parent){
  box(parent,blue,0,0,0,1.38,.083,1.06,.04);
  box(parent,0xba7559,0,.079,0,1.157,.101,.871,.05);
  box(parent,0xe59977,0,.122,0,1.138,.061,.849,.03);
  ball(parent,0xbd605c,.028,.147,0,.352,.023,.278);
  ball(parent,0xf28d99,.028,.159,.004,.322,.016,.25);
  ball(parent,0xffccd0,-.124,.174,-.086,.072,.005,.022).rotation.y=-.55;
 }
 function compress(parent){
  box(parent,teal,0,-.078,0,1.319,.148,1.171,.071);
  box(parent,blue,0,-.031,0,1.259,.109,1.114,.053);
  for(const l of [-1,1])box(parent,teal,l*.601,.039,0,.048,.048,1.017,.021);
  const pad=group(parent,.028,.064,.017);
  pad.rotation.y=.201;
  for(let j=0;j<3;j++)box(pad,j===2?white:0xe8e5d7,0,j*.023,0,.905,.047,.801,.022).rotation.y=(2-j)*.046;
  box(pad,0xf7eed4,0,.074,0,.746,.019,.665,.008);
  for(let i=-6;i<=6;i++){
   box(pad,0xd9d5bd,i*.056,.084,.005,.004,.002,.652);
   box(pad,0xd9d5bd,0,.084,i*.05,.724,.002,.004);
  }
  // Halo de liquide, centre imbibé et ponctuations rouge sombre.
  function wet(colour,x,z,rx,rz,y,phase){
   surface(pad,colour,48,1,(u,v)=>{
    const a=2*Math.PI*u;
    const r=(1-v)*(1+.064*Math.sin(5*a+phase)+.087*Math.sin(4*a)+.038*Math.cos(11*a-phase));
    return [x+rx*r*Math.cos(a),y,z-rz*r*Math.sin(a)];
   });
  }
  wet(0xe9c687,-.012,.003,.34,.294,.086,.36);
  wet(0xd39562,.013,-.009,.279,.248,.087,1.04);
  wet(0xcc8660,-.013,.071,.202,.152,.088,1.4);
  for(const [x,z,r] of [[-.108,-.038,.033],[.202,.047,.021],[.129,-.113,.028],[-.027,.149,.019],[.228,.087,.011]])
   wet(0x9e4043,x,z,r,r*.79,.09,18*x);
  for(let i=-6;i<=6;i++){
   const k=i*.042;
   box(pad,0xe3b48e,k,.0917,.012,.002,.001,.43-.93*Math.abs(k));
   box(pad,0xe2bb90,0,.091,k,.53-1.11*Math.abs(k),.001,.002);
  }
 }
 function enter(id,spot){
  root.visible=['surface','section','gauze'].includes(spot);
  if(!root.visible)return;
  const key=spot==='section'&&id==='dressing'?'deep':spot;
  if(!models.has(key)){
   const part=group(root,0,0,0);
   if(spot==='section')section(part,key==='deep');
   if(spot==='surface')overview(part);
   if(spot==='gauze')compress(part);
   batch(part);models.set(key,part);
  }
  for(const [name,part] of models)part.visible=key===name;
 }
 return {root,enter};
}
