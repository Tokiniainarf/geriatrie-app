// Les séances et la consultation ont leurs propres repères visuels. Les
// objets restent en retrait du fauteuil et des deux zones d'appui des pieds.
export function followRoom({group,box,ball,cyl,pipe,shade,ring,rod,paint,plane,batch,garden},owner,rehab){
 const set=group(owner),ivory=0xfffaf2,aqua=0x218890,wood=0xe5ae76,navy=0x285065;
 box(set,rehab?0xe1b891:0xd9e1e3,0,-.074,0,35,.144,29);
 for(let i=-5;i<9;i++){
   const palette=rehab?[0xeec9a6,0xeabf9a]:[0xe0eaed,0xe3ebec],m=rehab?.587:1.55;
   box(set,palette[Math.abs(i%2)],0,-.019,m*i,28,.039,m-.006);
   if(rehab)for(let k=-2;k<3;k++)box(set,0xd7b190,3.8*k+i%4,0,m*i,.015,.006,m)
 }
 box(set,rehab?0xd4e8df:0xe6e1d8,0,2.77,-2.36,30,5.55,.27);
 box(set,ivory,0,.129,-2.177,30,.251,.091);
 const x=rehab?-1.57:-2.36;
 // Baie ouverte sur la cour. Le reflet reste derrière le personnage.
 box(set,ivory,x,2.78,-2.166,3.915,2.866,.163,.052);
 box(set,0x98d8e6,x,2.78,-2.049,3.7,2.68,.125);
 ball(set,0xffdf8d,x+.456,3.411,-1.978,.396,.396,.023);
 for(let j=0;j<7;j++)ball(set,[0x7bb49c,0x459e91,0x529885][j%3],x-1.482+j*.472,1.764,-1.961+j*.006,.432,.499+.15*Math.sin(j),.029);
 for(const sign of [-1,1])box(set,ivory,x+sign*.575,2.803,-1.90,.117,2.697,.136);
 for(let i=0;i<5;i++){
  const strip=box(set,i%2?0xa9d0c7:0x9ac4b9,x,4.104-i*.093,-1.856,3.719,.044,.135);
  strip.rotation.x=.279
 }
 box(set,ivory,x,1.471,-1.952,4.049,.135,.535,.037);
 garden(set,rehab?-2.33:-2.989,.003,-1.33,1.41);
 if(rehab){
  // Espaliers, barres parallèles d'apprentissage et ballons stabilisés.
  for(const a of [.844,2.749]){
   box(set,0xb47c55,a,2.049,-1.79,.154,4.091,.173,.033);
   for(const y of [.435,3.685])box(set,navy,a,y,-2,.092,.147,.45,.026)
  }
  for(let i=0;i<11;i++)rod(set,wood,[.868,.43+i*.334,-1.78],[2.67,.43+i*.334,-1.78],.051);
  for(const [x,r,c] of [[2.97,.577,0xf5a559],[3.91,.384,0x78a4ca]]){
   shade(set,x,.025,-.881,1.67,.833,.43);
   ball(set,c,x,r+.031,-.881,r,r,r,24);
   for(let j=-2;j<3;j++){
    const dy=.212*j*r;
    ring(set,c,x,r+.031+dy,-.881,Math.sqrt(r*r-dy*dy),.012).rotation.x=Math.PI/2
   }
   ring(set,navy,x,.063,-.881,r*.462,.046).rotation.x=Math.PI/2
  }
  for(const a of [4.65,5.84]){
   for(const z of [-1.6,2.61]){
    cyl(set,0x99aeb0,a,.616,z,.049,1.211);
    cyl(set,aqua,a,.046,z,.174,.084)
   }
   rod(set,wood,[a,1.239,-1.88],[a,1.239,2.886],.073)
  }
  box(set,0x85beb9,-4.47,.012,.72,2.07,.021,3.473,.01);
  cyl(set,0x42948e,-4.47,.279,-1.221,.275,2.066).rotation.z=Math.PI/2;
 }else{
   // Rangements de consultation, dossiers sans nom et lampe orientée.
   box(set,0xae7854,2.16,1.748,-1.818,2.144,3.496,.793,.045);
   for(let j=0;j<3;j++){
    box(set,ivory,2.16,.524+j*1.014,-1.387,1.965,.977,.099,.034);
    box(set,navy,2.16,.835+j*1.014,-1.257,.345,.056,.158,.024)
   }
   for(let j=0;j<6;j++){
    const x=1.365+j*.238,h=.634+.132*Math.cos(j*2.7);
    box(set,[0x338793,0x305b83,0xdda867][j%3],x,3.031+h*.5,-1.284,.218,h,.475,.015);
    box(set,ivory,x,3.276,-1.041,.121,.309,.021)
   }
   box(set,ivory,2.16,3.041,-1.372,2.107,.145,.69,.031);
   garden(set,2.807,3.121,-1.327,.756);
   box(set,ivory,-1.567,.571,-1.536,2.065,1.131,.881,.034);
   box(set,wood,-1.567,1.17,-1.535,2.172,.119,.992,.036);
   for(let j=0;j<3;j++)box(set,[0x99b5cf,ivory,aqua][j],-1.175,1.26+j*.056,-1.539,.62,.056,.476,.016).rotation.y=(j-1)*.067;
   cyl(set,navy,-2.214,1.271,-1.321,.192,.086);
   pipe(set,navy,[[-2.214,1.313,-1.321],[-2.385,1.98,-1.323],[-2.291,2.084,-1.31],[-1.88,2.134,-1.32]],.032);
   cyl(set,aqua,-1.793,2.084,-1.301,.084,.257,.206).rotation.z=.528;
   cyl(set,aqua,.313,3.199,-2.14,.381,.13).rotation.x=Math.PI/2;
   for(const a of [0,1])box(set,ivory,.313,3.198,-2.069,.138,.484,.038,.016).rotation.z=a*Math.PI/2;
 }
 batch(set);
 return set;
}
