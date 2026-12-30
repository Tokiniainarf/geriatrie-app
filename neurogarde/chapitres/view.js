import {motion} from './mobilite.js';
import * as T from 'three';
import {software} from './software.js';
import {create} from './models.js';
import {books,sources} from './clinical.js';
import css from './view.css';
const clamp=T.MathUtils.clamp;
const icons={
 prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
 play:'M7 4v16l13-8z',pause:'M8 5v14M16 5v14',replay:'M4 10a8 8 0 1 1 1.5 7M4 4v6h6',
 reset:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5M9 12h6m-3-3v6',
 left:'M8 8H2V2M2 8a10 10 0 1 1 2 11',right:'M16 8h6V2m0 6a10 10 0 1 0-2 11',
 add:'M5 12h14M12 5v14',sub:'M5 12h14',shape:'M2 7l10-5 10 5v11l-10 5-10-5zM2 7l10 5 10-5m-10 5v11',
};
const ico=name=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`;
function dispose(root){
 const gs=new Set(),ms=new Set();
 root?.traverse(o=>{if(o.isMesh){gs.add(o.geometry);ms.add(o.material)}});
 for(const g of gs)g.dispose();for(const m of ms){for(const tex of new Set([m.map,m.normalMap,m.roughnessMap,m.metalnessMap,m.aoMap]))tex?.dispose();m.dispose()}
}
class Study extends HTMLElement{
 connectedCallback(){
  if(!this.shadowRoot)this.attachShadow({mode:'open'});
  const host=this,el=this.shadowRoot,$=x=>el.querySelector(x),id=this.getAttribute('chapitre'),book=books[id];
  if(!book)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const drawButton=(name,label)=>`<button data-action="${name}" title="${label}" aria-label="${label}">${ico(name)}</button>`;
  el.innerHTML=`<style>${css}</style><section aria-label="${book.title}">
   <div class="top"><div class="kicker">${ico('shape')} ${book.fiches?'FICHE '+(host.getAttribute('fiche')||book.fiches[0]):book.anchor?'CHAPITRE '+parseInt(id):'AUSCULTATION'} · 3D</div><h2>${book.title}</h2></div>
   <div class="steps" role="group" aria-label="Étapes de la démonstration">${book.steps.map((s,i)=>`<button data-step="${i}" aria-pressed="false"><span>${i+1}</span>${s.title}</button>`).join('')}</div>
   <div class="layout">
    <div class="graphic">
     <div class="screen">
      <canvas tabindex="0" role="img" aria-describedby="hint"></canvas>
      <div class="dots" aria-hidden="true"></div><div class="sceneState" role="status" hidden></div>
      <div class="tools">${[['left','Tourner vers la gauche'],['right','Tourner vers la droite'],['sub','Éloigner'],['add','Rapprocher'],['reset','Recentrer']].map(x=>drawButton(...x)).join('')}</div>
     </div>
     <div class="legend"></div>
     <span id="hint">Fais glisser la vue ou utilise les flèches du clavier. Schéma simplifié, hors échelle.</span>
    </div>
    <div class="narration">
     <h3></h3><div class="variants" role="group" aria-label="Situations"></div>
     <div class="time"><button class="play"></button><div class="frets"><input type="range" min="0" max="100" step="1" value="0" aria-label="Avancer dans le mouvement"><div class="ends"><span></span><span></span></div></div></div>
     <div role="status" aria-atomic="true"><h4></h4><p class="note"></p></div>
     <div class="probe" hidden>
       <label><span></span><output></output><input type="range" min="0" max="100" step="1"></label>
       <div class="ends"><span></span><span></span></div>
     </div>
    </div>
   </div>
   <div class="take"><b>À retenir</b><span></span></div>
   <div class="foot">
     <div class="nav"><button data-go="-1" aria-label="Étape précédente">${ico('prev')}</button><span></span><button data-go="1">Suite ${ico('next')}</button></div>
     <details><summary>Sources et limites</summary><p>Modèle pédagogique original. Les couleurs, les volumes et la vitesse servent à rendre le mécanisme visible. Ils ne permettent aucun diagnostic individuel.</p>
     ${sources[id].map(([label,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`).join('')}</details>
   </div>
  </section>`;
  let scene=new T.Scene(),camera=new T.PerspectiveCamera(26,1,.04,48),canvas=$('canvas'),renderer,ready=false;
  scene.userData.care=true;
  let loading=false,autoAngle=false;
  let live=false,watch,raf,anim,from,chrono,t=0,yaw,pitch,zoom,step,opt,idx,root,model,box,selected=-1,w,h,drag=null,mode,dirty=true;
  const range=$('.time input'),go=$('.play'),stage=$('.screen'),legend=$('.legend');
  const stop=()=>{anim=false;sync()};
  function init(){
    if(ready)return;
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:false,powerPreference:'low-power'});
    if(gl){
      renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
      renderer.setPixelRatio(Math.min(1.85,window.devicePixelRatio||1));mode='webgl';
    }else{
      renderer=software(canvas,camera);mode='cpu'
    }
    const add=(color,i,x,y,z)=>{let l=new T.DirectionalLight(color,i);l.position.set(x,y,z);scene.add(l)};
    scene.add(new T.HemisphereLight(0xfffdf7,0xf5cabb,1.52));add(0xfff2d5,1.89,-4,7,3);add(0xcbeaff,1.02,6,3,-4);add(0xc4e5ff,.63,2,.4,4);
    ready=true;resize()
  }
  function resize(){
    box=stage.getBoundingClientRect();
    const nw=Math.floor(box.width),nh=Math.floor(box.height);
    if(w===nw&&h===nh&&renderer&&host.dataset.render)return;
    w=nw;h=nh;
    if(w<1||h<1||!ready)return;
    renderer.setSize(w,h,false);dirty=true;camera.aspect=w/h;camera.setViewOffset(w,h,0,Math.round(h*.058),w,h);camera.updateProjectionMatrix();invalidate()
  }
  function invalidate(){
    if(!live||!ready||!model||raf)return;
    raf=requestAnimationFrame(frame)
  }
  function frame(now){
    raf=0;if(!live||!ready||!model||!w||!h)return;
    if(anim&&!loading){
       if(!chrono)chrono=now;
       t=clamp(from+(now-chrono)/(model.duration||(step.model==='dress'?3180:2570)),0,1);
       dirty=true;if(t>=1)anim=false
    }
    if(dirty){
      if(autoAngle){
        const part=T.MathUtils.smoothstep(t,.04,.96);
        pitch=1.34+(model.pitch-1.34)*part;
        yaw=model.yaw*part
      }
      model.move(t);sync();dirty=false
    }
    const extent=Math.max(model.h,model.w/camera.aspect);
    const d=extent*.5/Math.tan(camera.fov*Math.PI/360)/zoom;
    camera.position.set(d*Math.sin(yaw)*Math.cos(pitch),model.up+d*Math.sin(pitch),d*Math.cos(yaw)*Math.cos(pitch));
    camera.lookAt(0,model.up,0);camera.updateMatrixWorld(true);
    model.level?.(zoom>1.31);
    renderer.render(scene,camera);
    model.pins.forEach((pin,i)=>{
      const pos=new T.Vector3(...pin.at).project(camera);
      const x=w*(1+pos.x)*.5,y=h*(1-pos.y)*.5;
      const label=$('.dots').children[i],tag=legend.children[i];
      if(!label||!tag)return;
      label.hidden=!!pin.hide||pos.z>1||x<11||x>w-11||y<11||(y>h-47&&Math.abs(x-w/2)<118);
      tag.hidden=!!pin.hide;
      let xx=x,yy=y;
      const offsets=({
       gait:[[-.98,-.38],[.9,-.38]],transfers:[[.91,-.51],[-.92,.1]],relief:[[.38,-.9],[-.45,.84]],
       layers:[[-.65,-.95],[.94,-.66],[-.98,.12],[.96,-.12]],
       aqp:[[-.88,.12],[.72,-.74],[.98,-.28],[-.78,-.5]],muscarinic:[[-.67,-.69],[-1.,.28],[.89,-.38],[.86,.21]],genou:[[-1.,.03],[-.89,.53],[.817,.389],[.731,-.571]],effets:[[.72,-.59],[-1.,.1],[.996,.038]],vision:[[1.,-.26],[-.83,-.55],[.82,.17]]})[step.model];
      if(offsets?.[i]){
       const arm=w<320?25:32,[dx,dy]=offsets[i];
       xx=clamp(x+arm*dx,14,w-14);yy=clamp(y+arm*dy,14,h-57);
       label.style.setProperty('--guide',Math.hypot(xx-x,yy-y)+'px');
       label.style.setProperty('--orientation',Math.atan2(y-yy,x-xx)+'rad')
      }
      label.style.transform=`translate(${xx.toFixed(1)}px,${yy.toFixed(1)}px) translate(-50%,-50%)`;
      if(tag.lastChild.textContent!==pin.caption)tag.lastChild.textContent=pin.caption;
      label.classList.toggle('on',selected===i);
    });
    host.dataset.render=mode;host.dataset.frame=String(1+Number(host.dataset.frame||0));
    if(anim&&!loading)invalidate()
  }
  function sync(){
    const a=anim?'pause':t>=1?'replay':'play',label=anim?'Mettre en pause':t>=1?'Rejouer le mouvement':'Lire le mouvement';
    if(go.dataset.state!==a){go.dataset.state=a;go.setAttribute('aria-label',label);go.title=label;go.innerHTML=ico(a)}
    const val=Math.round(t*100);
    range.value=String(val);range.setAttribute('aria-valuetext',val===0?opt?.[3]||'Début':val===100?opt?.[4]||'Fin':val+' % du mouvement');
  }
  function start(){
    from=t>=1?0:t;t=from;chrono=null;anim=true;sync();invalidate()
  }
  function center(){
    yaw=model.yaw;pitch=model.pitch;zoom=1;invalidate()
  }
  const panel=$('.probe'),scan=$('.probe input');legend.after(panel);
  function inspect(){
    if(!model.probe)return;
    const label=model.probe.read(Number(scan.value)/100);
    $('.probe output').value=label;scan.setAttribute('aria-valuetext',label)
  }
  function select(index,autoplay=true){
    stop();opt=step.variants[index];
    el.querySelectorAll('[data-opt]').forEach((b,j)=>b.setAttribute('aria-pressed',j===index));
    $('h4').textContent=opt[1];$('.note').textContent=opt[2];$('.time').hidden=!opt[3];
    $('.time .ends').children[0].textContent=opt[3]||'';$('.time .ends').children[1].textContent=opt[4]||'';
    if(root){model.dispose?.();scene.remove(root);dispose(root)}
    root=new T.Group();scene.add(root);
    const special=['gait','transfers','relief'].includes(step.model);
    const notice=$('.sceneState');
    loading=false;notice.hidden=true;
    autoAngle=step.model==='layers'||step.model==='dress'&&index===2;
    model=special?motion(root,step.model,index):create(root,step.model,index,idx);
    panel.hidden=!model.probe;
    if(model.probe){
      const {label,min,max,start}=model.probe;
      $('.probe label span').textContent=label;scan.setAttribute('aria-label',label);
      const ends=$('.probe .ends').children;
      ends[0].textContent=min;ends[1].textContent=max;
      scan.value=start;inspect()
    }
    if(special){
      const current=model;
      const unavailable=()=>{
        if(model!==current||!host.isConnected)return;
        loading=false;anim=false;notice.hidden=false;
        notice.textContent='Personnage indisponible. Le mouvement nécessite WebGL et le modèle chargé. Tu peux relire les repères ci-dessous.';
        $('.time').hidden=true;legend.hidden=true;$('.dots').hidden=true;$('.tools').hidden=true;
        root.visible=false;invalidate()
      };
      loading=true;notice.textContent='Préparation du mouvement…';notice.hidden=false;
      if(mode==='webgl')model.load().then(()=>{
        if(current!==model||!host.isConnected)return;
        loading=false;notice.hidden=true;chrono=null;dirty=true;invalidate()
      },unavailable);
      else queueMicrotask(unavailable)
    }
    legend.hidden=false;$('.dots').hidden=false;$('.tools').hidden=false;
    selected=-1;
    $('.dots').innerHTML=model.pins.map((_,j)=>`<span>${j+1}</span>`).join('');
    legend.innerHTML=model.pins.map(({caption},j)=>`<button data-pin="${j}" aria-pressed="false"><b>${j+1}</b><span>${caption}</span></button>`).join('');
    canvas.setAttribute('aria-label',step.name+'. '+opt[1]+'. '+opt[2]);
    t=opt[3]&&(autoplay&&!reduced.matches)?0:1;dirty=true;center();sync();
    if(opt[3]&&autoplay&&!reduced.matches)start();
    host.dataset.opt=String(index)
  }
  function choose(n){
    idx=n;step=book.steps[n];host.dataset.step=String(n);
    el.querySelectorAll('[data-step]').forEach((b,j)=>b.setAttribute('aria-pressed',j===n));
    $('.variants').innerHTML=step.variants.map(([s],i)=>`<button data-opt="${i}">${s}</button>`).join('');
    $('h3').textContent=step.name;
    $('.take span').textContent=step.key;
    $('.nav span').textContent=`${n+1} sur ${book.steps.length}`;
    $('[data-go="-1"]').disabled=!n;
    $('[data-go="1"]').innerHTML=n===book.steps.length-1?'Revoir '+ico('replay'):'Suite '+ico('next');
    select(Math.min(step.variants.length-1,Number(host.dataset.variant)||0));delete host.dataset.variant
  }
  function action(kind){
    autoAngle=false;if(kind==='reset'){
      if(model.probe){scan.value=model.probe.start;inspect()}
      return center()
    }
    yaw+=kind==='left'?-.34:kind==='right'?.34:0;
    pitch=clamp(pitch+(kind==='up'?.144:kind==='down'?-.144:0),-.082,1.305);
    zoom=clamp(zoom+(kind==='add'?.168:kind==='sub'?-.168:0),.7,1.845);
    invalidate()
  }
  const life=new AbortController(),on=(x,k,fn)=>x.addEventListener(k,fn,{signal:life.signal});
  on(el,'click',e=>{
    const b=e.target.closest('button');if(!b)return;
    const d=b.dataset;
    if('step' in d){
      choose(+d.step);
      if(innerWidth<850&&stage.getBoundingClientRect().bottom>innerHeight-99)b.scrollIntoView({block:'start',behavior:'instant'})
    }
    if('opt' in d){select(+d.opt);
      if(innerWidth<850&&($('.variants').getBoundingClientRect().top<116||stage.getBoundingClientRect().bottom>innerHeight-92))stage.scrollIntoView({block:'center',behavior:'instant'});
      else if(stage.getBoundingClientRect().top<0&&innerHeight>stage.offsetHeight+165)stage.scrollIntoView({block:'start',behavior:'instant'})
    }
    if('action' in d)action(d.action);
    if('pin' in d){
      selected=selected===+d.pin?-1:+d.pin;
      el.querySelectorAll('[data-pin]').forEach((o,j)=>o.setAttribute('aria-pressed',selected===j));
      if(selected>=0){autoAngle=false;yaw=model.yaw;pitch=model.pitch;zoom=1}
      invalidate()
    }
    if('go' in d){
      choose((idx+Number(d.go))%book.steps.length);
      const active=$('[data-step][aria-pressed="true"]');
      active.focus({preventScroll:true});if(host.getBoundingClientRect().top<0)active.scrollIntoView({block:'start',behavior:'instant'})
    }
    if(b===go){if(!anim&&(step.model==='layers'||step.model==='dress'&&+host.dataset.opt===2))autoAngle=true;anim?stop():start()}
  });
  on(scan,'input',()=>{
    if(!model.probe)return;
    stop();
    if(step.model==='layers'){autoAngle=false;t=1;dirty=true;yaw=model.yaw;pitch=model.pitch;sync()}
    inspect();invalidate()
  });
  on(range,'input',()=>{let x=Number(range.value);anim=false;t=x/100;dirty=true;sync();invalidate()});
  on(canvas,'keydown',e=>{const a={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'add','-':'sub',Home:'reset'}[e.key];if(a){e.preventDefault();action(a)}});
  on(canvas,'pointerdown',e=>{if(drag||e.button!==0)return;autoAngle=false;drag=[e.pointerId,e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)});
  on(canvas,'pointermove',e=>{
    if(!drag||drag[0]!==e.pointerId)return;
    yaw-=(e.clientX-drag[1])*.009;pitch=clamp(pitch+(e.clientY-drag[2])*.007,-.082,1.305);
    drag=[e.pointerId,e.clientX,e.clientY];invalidate()
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])on(canvas,name,()=>drag=null);
  on(reduced,'change',()=>{if(reduced.matches)stop()});
  on(canvas,'webglcontextrestored',()=>{dirty=true;invalidate()});
  const ro=new ResizeObserver(resize);ro.observe(stage);
  const observe=()=>{
     if(live){init();if(!step)choose(Math.min(book.steps.length-1,Number(host.dataset.initial)||0));chrono=null;from=t;invalidate()}
  };
  if('IntersectionObserver' in window){
    watch=new IntersectionObserver(([entry])=>{live=entry.isIntersecting;observe()},{rootMargin:'64px'});
    watch.observe(this)
  }else{live=true;observe()}
  this.close=()=>{live=false;life.abort();watch?.disconnect();ro.disconnect();cancelAnimationFrame(raf);model?.dispose?.();dispose(root);renderer?.dispose?.();renderer?.forceContextLoss?.()}
 }
 disconnectedCallback(){this.close?.();this.close=null}
}
if(!customElements.get('evc-coupe'))customElements.define('evc-coupe',Study);
if(document.querySelector('[data-preview]')){
 const mount=document.querySelector('[data-preview]');
 const show=n=>{
    mount.innerHTML=`<evc-coupe chapitre="${n}"></evc-coupe>`;
    document.querySelectorAll('[data-chapter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.chapter===n))
 };
 for(const b of document.querySelectorAll('[data-chapter]'))b.onclick=()=>show(b.dataset.chapter);
 show(Object.hasOwn(books,location.hash.slice(1))?location.hash.slice(1):'13');
}

function openDiagram(detail){
 const id=detail.dataset.schema,num=detail.parentElement?.dataset.fiche;
 if(!books[id]?.fiches?.includes(Number(num)))return;
 const old=detail.querySelector('evc-coupe');
 if(!detail.open){old?.remove();return}
 if(old)return;
 const model=document.createElement('evc-coupe');model.setAttribute('chapitre',id);model.setAttribute('fiche',num);
 detail.appendChild(model);
}
document.addEventListener('toggle',e=>{
 const d=e.target;
 if(d?.matches?.('.anatomie-fiche details[data-schema]'))openDiagram(d)
},true);
const requested=new URLSearchParams(location.search),id=requested.get('schema'),num=Number(requested.get('fiche'));
if(Object.hasOwn(books,id)&&books[id]?.fiches?.includes(num)){
 const start=performance.now();
 const tryOnce=()=>{
  const d=document.querySelector('.anatomie-fiche[data-fiche="'+num+'"] details[data-schema="'+id+'"]');
  if(d){
    d.open=true;openDiagram(d);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{if(d.isConnected)d.querySelector('evc-coupe')?.scrollIntoView({block:'start',behavior:'instant'})}))
  }else if(performance.now()-start<2500)setTimeout(tryOnce,120)
 };
 tryOnce()
}
