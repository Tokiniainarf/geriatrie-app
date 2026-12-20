/* Gestes en vue subjective. Les mêmes objets et articulations sont utilisés
 * pendant la sélection, la pose, le retrait et la relecture. Aucun score ici. */
import {createGlove} from './glove.js';

export function firstPerson(deps,library,scene){
 const {T,group,box,cyl,pipe,ball,batch}=deps;
 const v=(...p)=>new T.Vector3(...p);
 const lerp=T.MathUtils.lerp,step=T.MathUtils.smoothstep;
 const clamp=x=>Math.min(1,Math.max(0,x));
 let l,r,tools=new Map(),active,frame;
 const rig=group(scene,0,0,0),camera=new T.Quaternion();
 function begin(p){
   if(rig.parent!==p)p.add(rig);
   if(active)active.visible=false;
   l?.hide();r?.hide();
   frame=p;camera.copy(p.quaternion).invert();
 }
 function left(x,y,z,opts){
   l??=createGlove(deps,rig,false);
   l.place(v(x,y,z),{camera,...opts})
 }
 function right(x,y,z,opts){
   r??=createGlove(deps,rig,true);
   r.place(v(x,y,z),{camera,...opts})
 }
 function item(k){
   if(!tools.has(k)){
     const q=group(rig,0,0,0);
     if(k==='rinse'){
       cyl(q,0xeaf7ff,0,0,0,.139,.545);
       cyl(q,0x60b1d5,0,-.061,0,.141,.32);
       cyl(q,0x277dae,0,.247,0,.16,.061);
       cyl(q,0xc0e5f3,0,-.343,0,.129,.15,.058);
       cyl(q,0xdafbff,0,-.458,0,.041,.108);
       for(let j=0;j<4;j++)box(q,0x377a94,.061,j*.061-.1,.139,j%2?.115:.068,.013,.008);
     }else if(k==='forceps'){
       for(const side of [-1,1]){
         pipe(q,0x92adbc,[[side*.018,.492,0],[side*.071,.112,0],[side*.039,-.304,0],[side*.02,-.527,0]],.018);
         for(let j=0;j<7;j++)box(q,0x4d7185,side*.074,.027+j*.027,0,.032,.009,.048)
       }
     }else library.instrument(q,k);
     batch(q);tools.set(k,q)
   }
   if(active)active.visible=false;
   active=tools.get(k);active.visible=true;
   return active
 }
 function local(obj,x=0,y=0,z=0){
   return frame.worldToLocal(obj.localToWorld(v(x,y,z)));
 }
 function hold(obj,x,y,z,opts){
   const a=local(obj,x,y,z);right(a.x,a.y,a.z,opts)
 }
 // A selected product follows the fingers, even when the pointer leaves the drawer.
 function ready(k,site,point,t,fromPocket=false){
   const isFoot=site.startsWith('heel');
   const a=point||v(1.143,-.068,1.14);
   const p=item(k),phase=point&&!fromPocket?1:step(t,0,.825);
   p.position.set(a.x+(1-phase)*.51,a.y-(1-phase)*1.955,a.z);
   p.rotation.set(-.07,.08,-.234+.17*(1-phase));
   const size=isFoot?.74:1.04;p.scale.setScalar(size);
   if(point)p.quaternion.premultiply(frame.quaternion.clone().invert());
   const tube=['gel','barrier'].includes(k);
   hold(p,tube?.035:.238,tube?.049:-.174,tube?.155:.064,{size:isFoot?.67:.817,grip:tube?.631:.97,angle:.89,tilt:-.39,roll:-.1})
 }
 function support(helping,raised){
   if(helping<=.009)return;
   left(-.35-(1-helping)*2.56,-.44+.146*raised,-.516,{grip:0,size:.633,camera:null,anchor:'palm',roll:1.571,angle:-1.64,tilt:.067})
 }
 function underHeel(slide){
   if(slide<.01)return;
   right(.778+(1-slide)*2.135,-.449,.331,{size:.51,grip:0,camera:null,anchor:'palm',angle:1.578,tilt:.03,roll:-1.57})
 }
 function disc(o,t){
   if(t>.006)hold(o,.673,0,.064,{size:.659,grip:.963,angle:.945,tilt:-.481,roll:.13});
 }
 function pillow(o,t){
   if(t<=0||t>=.99)return;
   const d=step(t,.647,.974);
   const a=local(o,.53,.019,.426);
   left(a.x-1.6*d,a.y+.07+.112*d,a.z+.079+.47*d,{size:.677,grip:.665-.6*d,angle:-1.077,tilt:-.19});
 }
 function cup(mark,t,removing,anchors,eschar){
   if(t>=.983)return;
   const locked=removing?step(t,.042,.261):1-step(t,.706,.986);
   const sweep=1-locked;
   const tip=anchors?anchors[0]:eschar;
   const pos=local(mark,tip.x,tip.y,tip.z);
   right(pos.x+.015+sweep*1.78,pos.y+.007-.69*sweep,pos.z+.043+.548*sweep,
     {size:.664,angle:.89+.214*locked,grip:.959-.62*sweep,tilt:-.39+.083*locked,roll:-.1+.36*locked});
   const press=removing?step(t,.044,.276)*(1-step(t,.523,.832)):step(t,.162,.544)*(1-step(t,.792,.991));
   if(press>.004){
     const wing=anchors?anchors[1]:eschar;
     const target=local(mark,wing.x,wing.y,wing.z);
     const d=1-press;
     left(target.x-.031-1.94*d,target.y-.018-.684*d,target.z+.064+.33*d,
       {size:.573,grip:.15,point:.694,angle:-1.067,anchor:'index',tilt:-.294,roll:.149});
   }
 }
 // Fluid is a small stream of 3D droplets attached to the nozzle.
 const water=group(rig,0,0,0),droplets=[];
 for(let i=0;i<20;i++)droplets.push(ball(water,i%2?0xdefaff:0x9fe5f6,0,0,0,.025,.048,.027));
 water.visible=false;
 function pour(t,gel=false){
   const f=step(t,.007,.257)*(1-step(t,.724,.995));
   if(f<.007)return;
   const sweep=step(t,.263,.737);
   const q=item(gel?'gel':'rinse');
   q.rotation.set(.72,.138,gel?-.254:-.538);q.quaternion.premultiply(camera);
   q.position.set(.995-sweep*1.132+1.57*(1-f),.475-(1-f)*1.409,.983+.767*(1-f));
   q.scale.setScalar(gel?1.202:1.006);
   hold(q,.093,.042,.084,{size:.901,angle:1.123,grip:.67,tilt:-.517});
   if(!gel&&t>.176&&t<.862){
     const origin=local(q,0,-.508,0);
     water.visible=true;
     for(const [j,obj] of droplets.entries()){
       const v=((t*5.2+j/20)%1);
       obj.position.set(origin.x-v*.411+.022*Math.sin(j),origin.y-.248*v-.102*v*v+.024*Math.cos(j*2.7),lerp(origin.z,.118,v));
       obj.visible=v<step(t,.176,.264)&&v>step(t,.715,.862)
     }
   }
 }
 function wound(o,k,t,off,w=1,tip){
   if(t>=.995)return;
   const press=step(t,.251,.504),d=off?1-step(t,0,.184):step(t,.695,.979);
   const slip=off?step(t,.437,.835):0;
   if(k==='measure'){
     const m=step(t,.438,.743);
     hold(o,1.336,-.01,.058,{grip:.876,angle:.947,size:.793,tilt:-.394});
     if(m>.01)left(-1.266-1.776*(1-m),-.715-.6*(1-m),.291+.199*(1-m),{size:.713,angle:-.883,point:.815,anchor:'index',tilt:-.217});
     return
   }
   if(k==='edge'){hold(o,.796,-.336,.068,{grip:.769,angle:1.034,size:.724,tilt:-.146});return}
   if(k==='gel'&&!off){pour(t,true);return}
   if(k==='barrier'&&!off){
     const u=clamp((t-.086)/.816),y=lerp(-.34,.414,u);
     const withdraw=1-step(t,.01,.198)+step(t,.746,.997);
     for(const sign of [-1,1]){
       const place=sign>0?right:left;
       place(sign*(1.189+withdraw),y-withdraw*.49,.304+.27*withdraw,
         {size:.896,angle:sign*.773,grip:.015,point:.81,anchor:'index',tilt:-.39});
     }
     return
   }
   if((k==='alginate'||k==='cmc')&&!off){
     const descend=step(t,.002,.185),exit=step(t,.767,.986);
     const q=item('forceps');
     q.rotation.set(.836,.035,-.848);q.quaternion.premultiply(camera);
     q.scale.setScalar(1.173);
     const lift=1-descend+exit,held=tip||v(.118,.076,.183);
     q.position.copy(held).addScaledVector(v(0,-.527,0).applyQuaternion(q.quaternion),-q.scale.x);
     q.position.add(v(1.482*lift,-.851*lift,.063+1.184*lift).applyQuaternion(camera));
     hold(q,.047,.165,.053,{size:.853,angle:1.145,grip:.892,tilt:-.283});
     return
   }
   if(k==='phone'){hold(o,.078,-.07,.125,{grip:.6,angle:.386,size:.785,tilt:-.138});return}
   const size=k==='prepare'?.431:k==='interface'?.509*w:clamp(w*1.13);
   const edge=k==='interface'?.153:.149;
   const pos=local(o,size*.835,-size*.512,edge);
   const toward=off?.62:1;
   right(pos.x+1.86*d+toward*.039,pos.y-1.82*d,pos.z+.66*d+.059,
     {size:.918,angle:.814,grip:.93-.31*d,tilt:-.385,roll:-.023});
   if(w>.45&&k!=='prepare'){
     const side=local(o,-size*.86,off?-.18:.049,edge);
     const away=off?1-step(t,.05,.239)+slip:1-press+step(t,.793,.996);
     left(side.x-1.788*away,side.y-.617*away,side.z+.049+.438*away,
       {size:.813,angle:-1.061,grip:.26-.19*away,point:.583,anchor:'index',tilt:-.383})
   }
 }
 return {begin(p){begin(p);water.visible=false},left,right,support,underHeel,disc,pillow,cup,wound,pour,ready,rig,local,hold}
}
