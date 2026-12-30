// Les pivots sont identiques aux trois niveaux de détail.
// Les matériaux, attributs et UV sont partagés entre les objets mobiles.
// Repère local normalisé, x et z centrés, y depuis le sol.
export function segment(n,x,y,z){
 const a=Math.abs(x);
 if(n==='lit'){
   if(a>.409&&y>.314&&y<.525&&z>-.438&&z<.45)return 'barriere'+(x<0?'G':'D')+(z>0?'2':'1');
   if(y>.491&&y<.636&&a<.45&&Math.abs(z)<.44)return 'matelas'
 }
 if(n==='chevet'&&y>.718&&y<.947&&z>.393&&a<.427)return 'tiroir';
 if(n==='chariot'&&y>.241&&y<.842&&z>.384&&x>-.381&&x<.258)return 'bac'+Math.min(3,Math.floor((y-.241)/.1505));
 if(n==='porte'&&a<.445&&y<.965)return 'battant';
 // Centres déterminés sur les quatre bandes de roulement et le plan de sol.
 // La fourche reste fixe. Seule la roue tourne autour de l'axe du moyeu.
 if(n==='deambulateur'&&a>.339&&Math.abs(a-(z>0?.408:.427))<.038&&Math.hypot((y-.121)*1.52,(z-(z>0?.344:-.339))*1.18)<.197)return 'roue'+(x>0?'D':'G')+(z>0?'Av':'Ar');
 return 'fixe'
}
export function repartition(n,index,p,dim){
 const sets=new Map();
 if(!['lit','chevet','chariot','porte','deambulateur'].includes(n))return new Map([['fixe',index]]);
 for(let k=0;k<index.length;k+=3){
  const i=index[k],j=index[k+1],l=index[k+2];
  const x=(p[3*i]+p[3*j]+p[3*l])/(3*dim.x);
  const y=(p[3*i+1]+p[3*j+1]+p[3*l+1])/(3*dim.y);
  const z=(p[3*i+2]+p[3*j+2]+p[3*l+2])/(3*dim.z);
  const name=segment(n,x,y,z);
  if(!sets.has(name))sets.set(name,[]);
  sets.get(name).push(i,j,l)
 }
 return sets
}
export function articulation(T,owner,item,scale){
 const nodes={},stages=[];
 const carrier=new T.Group();
 owner.pivot.add(carrier);carrier.scale.copy(scale);carrier.name='Tripo · '+owner.name;
 for(const geo of item.motion?[item.lite,item.full,item.motion]:[item.lite,item.full]){
   const stage=new Map();
   const sets=repartition(owner.name,geo.index.array,geo.attributes.position.array,item.dimensions);
   for(const [part,idx] of sets){
    let target=geo;
    if(sets.size>1){
     target=new T.BufferGeometry();
     for(const [key,a] of Object.entries(geo.attributes))target.setAttribute(key,a);
     target.setIndex(idx);target.computeBoundingBox();
    }
    if(!nodes[part]){
     const joint=new T.Group(),view=new T.Mesh(target,item.m);
     const origin=new T.Vector3();
     if(part==='battant')origin.x=-.438*item.dimensions.x;
     else if(part.startsWith('roue')){
       const avant=part.endsWith('Av');
       origin.set((part[4]==='D'?1:-1)*(avant?.408:.427),.121,avant?.344:-.339).multiply(item.dimensions)
     }
     joint.name=part;view.name=owner.name+' · '+part;
     joint.position.copy(origin);view.position.copy(origin).negate();
     view.receiveShadow=view.castShadow=true;
     joint.add(view);carrier.add(joint);
     nodes[part]=joint;view.userData.part=part
    }
    stage.set(part,target)
   }
   stages.push(stage)
 }
 owner.nodes=nodes;owner.mesh=carrier;let level=-1;
 owner.detail=(close,light=false)=>{
  const target=close?1:light&&item.motion?2:0;
  if(target!==level){
   level=target;
   for(const [key,node] of Object.entries(nodes)){
    const geo=stages[level].get(key);
    node.visible=!!geo;if(geo)node.children[0].geometry=geo
   }
  }
  return (level===1?item.full:level===2?item.motion:item.lite).index.count/3
 };
}
