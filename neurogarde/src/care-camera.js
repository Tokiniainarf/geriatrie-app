/* Mise en scène des soins. Le point visé suit la surface réelle, même pendant
 * le soulèvement. L'angle dépend du geste. L'examen reste jouable sans jamais
 * toucher à la caméra. Les mouvements libres ne sont qu'un complément. */
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function smooth(t,a,b){
 const k=clamp((t-a)/(b-a),0,1);return k*k*(3-2*k)
}
const shot=(yaw=0,pitch=0,magnify=1,dx=0,dy=0,focus=1)=>({yaw,pitch,magnify,dx,dy,focus});
const wide=shot(0,0,1,0,0,0);
function between(a,b,k){
 if(!a||k>=1)return b;
 if(!k)return a;
 const out={};
 for(const name of Object.keys(b))out[name]=a[name]+(b[name]-a[name])*k;
 return out
}
function legShot(w,t){
 const rest=shot(.17,.032,1.08,-.028,.051,.056);
 const support=shot(.375,-.064,1.23,.038,.05,.535);
 // En appui, conserver le visage du talon et sa relation au lit. La vue
 // inférieure n'intervient qu'une fois le pied réellement soulevé.
 if(w.load==='rest')return rest;
 const under=shot(-.51,-.687,2.565,-.053,.066);
 const close=shot(-.56,-.718,3.015,0,.039);
 const foam=shot(-.25,-.46,2.032,-.062,.026);
 const verify=shot(.257,-.077,1.37,.072,.135,.719);
 if(w.action==='blanch'){
    const view=between(under,close,smooth(t,.032,.349));
    return between(view,shot(-.477,-.594,2.722,0,.009),smooth(t,.79,1))
 }
 if(w.action==='adjust'||w.action==='verify'){
    const start=w.action==='adjust'?support:under;
    const pass=shot(.592,-.086,1.462,.107,.196,.961);
    const view=between(start,pass,smooth(t,.024,.435));
    return between(view,verify,smooth(t,.786,1))
 }
 if(w.action==='heelFoam'||w.action==='dryShield'||w.remove){
    const from=w.remove?foam:shot(-.286,-.51,2.078,-.084,.033);
    const work=shot(-.374,-.752,2.39,-.025,.046);
    const view=between(from,work,smooth(t,0,.536));
    // Après le geste, retrouver le dégagement entre la mousse et le lit.
    return between(view,w.remove?under:shot(.142,-.118,1.647,.061,.112,.871),smooth(t,.689,1))
 }
 if(w.key==='lifted')return w.edge?support:verify;
 if(w.lift)return between(between(rest,support,smooth(t,.119,.639)),under,smooth(t,.533,.993));
 if(w.cover||w.base==='dryShield')return foam;
 if(w.aim==='dress'||w.reject)return shot(-.286,-.51,2.078,-.084,.033);
 if(w.key==='resolving'&&!w.before)return verify;
 return w.grade?close:under
}
function tissueShot(w,t){
 if(w.cut)return shot(0,0,1.13,0,.035);
 if(w.aim==='field'||w.action==='prepare')return shot(-.08,.085,1.025,.013,.028);
 if(w.aim==='surround'||w.action==='barrier')return shot(.041,.114,1.112,.004,-.031);
 if(w.action==='measure')return shot(0,0,1.101,0,.103);
 if(w.action==='edge')return shot(.064,.12,1.025,-.03,.024);
 if(w.action==='phone')return shot(-.11,.186,1.016,-.016,0);
 if(w.remove||w.action==='remove'){
   return between(shot(0,.085,1.108),shot(.245,.321,1.298),smooth(t,.517,.991))
 }
 if(w.cover||w.base==='soaked'||w.base==='absorb')return shot(.096,.119,1.116);
 if(['cmc','alginate'].includes(w.action)){
    const contact=shot(.375,-.338,1.434,-.064,-.048);
    const view=between(shot(.073,-.112,1.244),contact,smooth(t,.043,.33));
    return between(view,shot(.085,.163,1.324),smooth(t,.653,.954))
 }
 if(w.action==='rinse'||w.action==='gel'){
   return between(shot(.139,.106,1.32,-.035,-.083),shot(-.19,.259,1.42,.01,0),smooth(t,.116,.813))
 }
 if(w.aim==='dress'||w.action){
   const fine=w.action==='interface'||w.key==='closing';
   const anchor=fine?shot(-.093,.204,1.374,-.062,-.028):shot(-.048,.232,1.098,-.034,-.012);
   return w.action?between(anchor,shot(.145,.076,fine?1.57:1.088),smooth(t,.488,.939)):anchor;
 }
 if(w.key==='closing'||w.key==='pink')return shot(.09,.198,1.54);
 if(w.grade)return shot(-.299,.401,1.284,.016,-.021);
 return shot(-.066,.184,1.19)
}
export function shotFor(data,work,t,foot){
 if(work.comparing&&!work.cut&&!work.cover&&!work.action&&!work.pickup&&!work.aim&&(!work.remove||t>=1)){
   return foot?shot(-.51,-.687,2.565,-.053,.066):shot(.081,.158,1.173);
 }
 if(work.secondary)return between(tissueShot(work,Math.min(1,t/.621)),shot(.063,.1,1.083),smooth(t,.58,.735));
 return foot?legShot(work,t):tissueShot(work,t)
}
export function createOptics({canvas,reduced,invalidate}){
 const view=canvas.closest('#view');
 let state=wide,enabled=false,context='',leg=false,low=false,cfg,initial=null,begin=null;
 let pinch=null,points=new Map(),override=null;
 function exit(){
   enabled=false;points.clear();pinch=null;override=null;
   view.classList.remove('hasOptics','underBed');
   canvas.removeAttribute('aria-keyshortcuts');
 }
 function enter(next,{foot=false,active=true}={}){
   if(!active){context='';return}
   cfg=next;enabled=true;leg=foot;low=leg&&next.work?.load==='rest';
   const key=next.id.split(':').slice(0,2).join(':')+'-'+(leg?'leg':'skin')+'-'+next.avatar;
   // Ne pas rebondir entre deux régions distinctes. Les comparaisons de
   // visites se font avec un cadre fixe, sans altérer la taille des lésions.
   const compare=next.work?.before||next.work?.comparing;
   initial=context===key&&!low&&!compare&&!next.work?.cut&&!reduced.matches?state:null;
   context=key;begin=null;
   view.classList.add('hasOptics');
   canvas.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown + - 0');
 }
 function animate(now,t){
   if(begin===null)begin=now;
   const dest=shotFor(cfg.data,cfg.work,t,leg);
   const transition=smooth(now-begin,0,cfg.work?.animate?311:427);
   state=override||between(initial,dest,transition);
   if(transition===1||override)initial=null;
   view.classList.toggle('underBed',leg&&state.pitch<-.197&&!low);
   return state;
 }
 function set(p){
   if(!enabled)return;
   const s={...state,...p,focus:1};
   s.magnify=clamp(s.magnify,.8,4);
   s.yaw=clamp(s.yaw,leg?-1.65:-1.134,leg?1.009:1.134);
   s.pitch=clamp(s.pitch,low?-.119:leg?-1.174:-1.001,1.124);
   s.dx=clamp(s.dx,-.38,.38);s.dy=clamp(s.dy,-.35,.35);
   override=state=s;invalidate()
 }
 function move(yaw,pitch){set({yaw,pitch})}
 function zoom(factor){set({magnify:state.magnify*factor})}
 function wheel(e){
   if(!enabled)return false;
   e.preventDefault();zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?20:1),-192,192)*.00237));return true
 }
 function reset(){
   initial=state;override=null;begin=null;invalidate()
 }
 function point(type,e){
   if(!enabled)return false;
   const id=e.pointerId;
   if(type==='down'){
     if(e.button>0)return false;
     points.set(id,[e.clientX,e.clientY]);canvas.setPointerCapture(id);
   }else if(type==='move'&&points.has(id))points.set(id,[e.clientX,e.clientY]);
   else if(type==='up'||type==='cancel'){
     const used=!!pinch;points.delete(id);
     if(!points.size)pinch=null;
     return used;
   }
   if(points.size<2)return !!pinch;
   const [[a,b],[c,d]]=[...points.values()];
   const gap=Math.max(9,Math.hypot(a-c,b-d)),x=(a+c)*.5,y=(b+d)*.5;
   if(!pinch)pinch={gap,x,y,...state};
   set({magnify:pinch.magnify*gap/pinch.gap,
     dx:pinch.dx+(x-pinch.x)/canvas.clientWidth,dy:pinch.dy+(y-pinch.y)/canvas.clientHeight});
   return true
 }
 document.addEventListener('keydown',e=>{
   if(!enabled||view.parentElement.hidden||document.getElementById('modal')?.open||e.altKey||e.ctrlKey||e.metaKey||!view.contains(e.target))return;
   if(['+','=','-'].includes(e.key))zoom(e.key==='-'?1/1.26:1.26);
   else if(e.key==='0')reset();
   else if(e.key.startsWith('Arrow')){
     const a=e.key.slice(5),step=e.shiftKey?.396:.16;
     move(state.yaw+(a==='Left'?-step:a==='Right'?step:0),state.pitch+(a==='Up'?step:a==='Down'?-step:0));
   }else return;
   e.preventDefault()
 });
 return {enter,exit,animate,point,move,zoom,wheel,reset,get enabled(){return enabled},get state(){return state},get moving(){return !!initial}};
}
