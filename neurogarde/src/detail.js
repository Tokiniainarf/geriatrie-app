import * as T from 'three';
import model from './topologie.json' with {type:'json'};
let simplified;
export function levels(geometry,sculpted=false){
 const pos=geometry.attributes.position;
 if(pos.count!==model.count)return ()=>{};
 if(!simplified)simplified=new T.BufferAttribute(new Uint16Array(Uint8Array.from(atob(model.index),c=>c.charCodeAt(0)).buffer),1);
 function filter(attr){
   if(!sculpted)return attr;
   const a=attr.array,out=[];
   // Raccord sous la mandibule du nouveau portrait, au-dessus du col.
   for(let i=0;i<a.length;i+=3)if((pos.getY(a[i])+pos.getY(a[i+1])+pos.getY(a[i+2]))/3<.98)out.push(a[i],a[i+1],a[i+2]);
   return new T.BufferAttribute(Uint16Array.from(out),1)
 }
 const near=filter(geometry.index),far=filter(simplified);
 return close=>{
   const attr=close?near:far;
   if(geometry.index!==attr)geometry.setIndex(attr);
   return attr.count/3
 }
}
