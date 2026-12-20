// Une seule étiquette interactive par objet, aussi accessible au clavier.
// Les coordonnées projetées incluent déjà l'espace du dossier sur ordinateur.
function align(i,x,y,width,pack,height=0){
 const el=document.querySelector('#pins [data-'+(pack?'pack':'drug')+'="'+i+'"]');
 if(!el)return;
 const key=[x,y,width,height].map(v=>v.toFixed(3)).join('/')+'/'+innerWidth;
 if(el.layout===key)return;
 el.layout=key;
 el.style.left=x+'%';el.style.top=y+'%';el.style.width=width+'%';
 if(pack){
   const w=(el.offsetParent?.clientWidth||innerWidth)*width/100;
   el.style.transform='translate(-50%,-50%)';
   el.style.height=Math.max(44,w*.557)+'px';
   el.style.fontSize=Math.max(12,Math.min(26,w*.165))+'px'
 }else el.style.height=height+'%'
}
export const alignDrawer=(i,x,y,w,h)=>align(i,x,y,w,false,h);
export const alignPack=(...p)=>align(...p,true);
