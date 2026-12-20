/* Planches originales du lecteur. Les documents cliniques sont toujours
   affichés sans retouche et reliés à leur auteur et à leur licence. */
const Planches=(()=>{
 const banque=new Map();
 const bleu='#235998',vert='#006e67',encre='#16354b',corail='#b4432d',or='#965408',violet='#62488d';
 const clair='#d9f3ea',gris='#526c7c',pale='#e2edfb',blanc='#fff',os='#fee4bc';
 const fixe=v=>Number.isFinite(v)?+v.toFixed(2):v;
 const groupe=(x,y,s,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
 const texte=(x,y,value,color=encre,z=17,align='middle',w=690)=>`<text x="${fixe(x)}" y="${fixe(y)}" fill="${color}" font-size="${z}" text-anchor="${align}" font-weight="${w}">${esc(value)}</text>`;
 const trait=(d,c=encre,w=2,fill='none',dash='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="${fill}"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
 const rect=(x,y,w,h,c,r=9,stroke='none',size=1.5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="${size}"/>`;
 const cercle=(x,y,r,c,stroke='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
 const ovale=(x,y,rx,ry,c,stroke='none',w=2)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
 function fleche(x,y,u,v,c=vert,w=2.8){
   const a=Math.atan2(v-y,u-x);
   const p=r=>fixe(u-9*Math.cos(a+r))+' '+fixe(v-9*Math.sin(a+r));
   return trait(`M${x} ${y}L${u} ${v}M${p(-.52)}L${u} ${v} ${p(.52)}`,c,w);
 }
 function etiquette(x,y,t,c=vert,z=16,width){
   const w=width||Math.max(33,t.length*z*.59+17);
   return rect(x-w/2,y-z*.8-5,w,z+12,c,8)+texte(x,y,t,blanc,z);
 }
 function repere(x,y,u,v,label,c=corail,side='end',size=16){
   const s=side==='end'?1:-1;
   return trait(`M${x} ${y}L${u-s*10} ${v}H${u}`,c,2)+cercle(x,y,4.7,c,blanc,1.8)+texte(u+s*5,v+5,label,c,size,s===1?'start':'end');
 }
 const schema=(h,...items)=>({h,html:items.flat(Infinity).join('')});
 // Panneau de conduite à tenir. Les phrases restent lisibles à 320 px.
 function pile(rows){
   const h=rows.length*83+6;
   return schema(h,rows.map(([t,l,color=vert],i)=>{
    const y=8+83*i;
    return rect(12,y,376,65,blanc,12,'#d7e5e9')+cercle(39,y+32,17,color)+texte(39,y+38,i+1,blanc,17)+
      texte(66,y+26,t,color,18,'start',760)+texte(66,y+49,l,encre,16,'start',580)+(i<rows.length-1?fleche(39,y+65,39,y+80,color,2.4):'');
   }));
 }
 function graphe(yLabel,xLabel,h=260,grid=4){
   return Array.from({length:grid},(_,i)=>trait('M36 '+fixe(50+i*(h-93)/grid)+'H380','#dae5eb',1)).join('')+
    fleche(36,h-43,36,36,gris,2)+fleche(36,h-43,383,h-43,gris,2)+texte(16,25,yLabel,gris,16,'start')+texte(382,h-13,xLabel,gris,16,'end');
 }
 function definition(t,label){
   return '<span class="visuallyHiddenPlate">'+esc(t)+' '+esc(label)+'</span>'
 }
 function planche(id,title,...views){
   if(banque.has(id)||!views.length||!/^[a-z][a-z0-9-]*$/.test(id))throw Error('Planche invalide '+id);
   banque.set(id,{id,title,views});
 }
 const vue=(name,caption,draw,alt='')=>({name,caption,draw,alt});
 function doc(name,source,alt,caption){
   if(!Object.hasOwn(Iconographie,source))throw Error('Crédit manquant '+source);
   return {name,source,alt,caption};
 }
 function get(id){return banque.get(id)}
 function description(key){
   const v=get(key);
   return v?[v.title,...v.views.flatMap(i=>[i.name,i.caption,i.alt])].join(' '):'';
 }
 function lab(id,i){
   const plate=get(id),item=plate.views[i];
   return plate.title+(plate.views.length>1?' · '+item.name:'');
 }
 // Manipulation d’un exemple fictif, limitée à cette figure et jamais enregistrée.
 function reglage(view,label,min,max,start,format,step=1){
   if(!view.draw||min>start||max<start||!Number.isFinite(step)||step<=0)throw Error('Exemple interactif incorrect');
   return {...view,control:{label,min,max,start,format,step}};
 }
 function commande(view,number){
   const r=view.control;
   if(!r)return '';
   const value=number??r.start,name=r.format(value);
   return `<label class="plateSlider"><span>${esc(r.label)}</span>
    <input type="range" min="${r.min}" max="${r.max}" value="${value}" step="${r.step}" data-platevalue aria-valuetext="${esc(name)}">
    <strong aria-hidden="true">${esc(name)}</strong></label>`;
 }
 const current=el=>el.querySelector('[data-platevalue]')?.valueAsNumber;
 const category=v=>v.control?'Exemple interactif':v.source?'Document clinique':'Schéma';
 function art(id,i=0,number){
   const item=get(id).views[i],desc=esc(item.alt||lab(id,i));
   if(item.source){
     const f=Iconographie[item.source];
     return `<img src="${esc(f.file)}" width="${f.width}" height="${f.height}" alt="${desc}" decoding="async">`;
   }
   const {h,html}=item.draw(number??item.control?.start);
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 ${h}" role="img" aria-label="${desc}" font-family="NunitoSans,system-ui,sans-serif">${rect(0,0,400,h,'#f2f7fa',0)}${html}</svg>`;
 }
 function credit(view){
   const f=Iconographie[view.source];
   if(!f)return '';
   const link=(url,txt)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(txt)}</a>`;
   return `<div class="plateCredit">${link(f.source,f.author)} · ${link(f.terms,f.license)} · ${f.thumbnail?'Format réduit de Wikimedia':'Image originale non modifiée'}</div>`;
 }
 function preview(id,i){
   const v=get(id).views[i];
   return `<div class="guideDrawing">${art(id,i)}</div>${credit(v)}`;
 }
 function switches(id,i){
   const {views,title}=get(id);
   if(views.length<2)return '';
   return `<div class="plateTabs" role="group" aria-label="Comparer les vues de la figure · ${esc(title)}">${views.map((v,k)=>
     `<button type="button" aria-pressed="${i===k}" data-side="${k}">${esc(v.name)}</button>`).join('')}</div>`;
 }
 function frame(id,i=0){
   const p=get(id),v=p.views[i];
   return `<figure id="figure-${id}" class="guideFigure atlasFrame" data-plate="${id}" data-view="${i}">
    <div class="plateLine"><span class="plateKind">${category(v)}</span><button type="button" data-plates>Figures ↑</button></div>
    <h3>${esc(p.title)}</h3>${switches(id,i)}
    <button class="guideZoom" type="button" aria-haspopup="dialog" aria-label="Agrandir · ${esc(lab(id,i))}" aria-describedby="caption-${id}">
     <span class="guideDrawing" data-clinical="${!!v.source}">${art(id,i)}</span><span class="guideExpand" aria-hidden="true">${expansion}</span>
    </button>
    <div class="plateControl">${commande(v)}</div>
    <figcaption class="guideLegend" id="caption-${id}" aria-live="polite">${caption(v)}</figcaption>
   </figure>`;
 }
 const caption=v=>(v.alt?definition(v.alt,''):'')+`<span class="plateRead">${esc(v.caption).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')}</span>`+credit(v);
 function show(el,n,number){
   const key=el.dataset.plate,p=get(key),v=p.views[n];
   if(!v)return;
   const memory=el.plateExamples??={};
   if(current(el)!==undefined)memory[el.dataset.view]=current(el);
   const value=number??memory[n];
   el.dataset.view=n;
   el.querySelectorAll('[data-side]').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===n)));
   const target=el.querySelector('.guideDrawing');
   target.dataset.clinical=String(!!v.source);
   target.innerHTML=art(key,n,value);
   el.querySelector('.plateControl').innerHTML=commande(v,value);
   el.querySelector('.plateKind').textContent=category(v);
   el.querySelector('.guideLegend').innerHTML=caption(v);
   el.querySelector('.guideZoom')?.setAttribute('aria-label','Agrandir · '+lab(key,n));
 }
 function watch(root,onView){
   root.oninput=e=>{
     const input=e.target.closest('[data-platevalue]');
     if(!input)return;
     const {plate:key,view}=root.dataset,v=get(key).views[+view];
     if(!v.control)return;
     const value=input.valueAsNumber,label=v.control.format(value);
     input.setAttribute('aria-valuetext',label);
     input.nextElementSibling.textContent=label;
     root.querySelector('.guideDrawing').innerHTML=art(key,+view,value);
   };
   root.onclick=e=>{
     const el=e.target.closest('[data-plate]');
     if(!el)return;
     const b=e.target.closest('[data-side]');
     if(b){show(el,Number(b.dataset.side));if(e.isTrusted)onView?.();return}
     if(e.target.closest('.guideZoom'))zoom(el,onView);
   };
 }
 function zoom(source,onView){
   const id=source.dataset.plate,p=get(id),i=+source.dataset.view,v=p.views[i];
   const box=document.createElement('dialog');
   box.className='guideDialog plateDialog';
   box.dataset.plate=id;
   box.plateExamples={...source.plateExamples};
   box.dataset.view=i;
   box.setAttribute('aria-label',p.title);
   box.innerHTML=`<form method="dialog">
    <button type="button" aria-label="Réduire la figure">−</button>
    <output aria-live="polite">100 %</output>
    <button type="button" aria-label="Agrandir la figure">+</button>
    <button type="submit" autofocus>Fermer ×</button>
   </form><span class="plateKind visuallyHiddenPlate">${category(v)}</span>
   <h3>${esc(p.title)}</h3>${switches(id,i)}
   <div class="guideCanvas" role="region" aria-label="Vue agrandie, défilement dans les deux sens" tabindex="0">
     <div class="guideDrawing" data-clinical="${!!v.source}">${art(id,i,current(source))}</div>
   </div><div class="plateControl">${commande(v,current(source))}</div><div class="guideLegend" aria-live="polite">${caption(v)}</div>`;
   const drawing=box.querySelector('.guideDrawing'),wrap=drawing.parentElement;
   const [minus,plus]=box.querySelectorAll('form button');
   let factor=100;
   function size(d){
     const prev=factor;factor=Math.max(100,Math.min(350,factor+d));
     const w=wrap.clientWidth,h=wrap.clientHeight;
     const x=(wrap.scrollLeft+w/2)/prev,y=(wrap.scrollTop+h/2)/prev;
     drawing.style.width=factor+'%';
     wrap.scrollLeft=x*factor-w/2;
     wrap.scrollTop=y*factor-h/2;
     box.querySelector('output').value=factor+' %';
     minus.disabled=factor===100;plus.disabled=factor===350;
   }
   minus.onclick=()=>size(-50);plus.onclick=()=>size(50);
   box.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='+'||e.key==='='||e.key==='-'){e.preventDefault();size(e.key==='-'?-50:50)}
   });
   box.addEventListener('close',()=>{
    if(source.isConnected){
      // show mémorise la valeur de l’ancien curseur avant de changer de vue.
      // Seul le dialogue connaît les dernières valeurs des vues déjà parcourues.
      if(source.dataset.view!==box.dataset.view||current(source)!==current(box))show(source,+box.dataset.view,current(box));
      source.plateExamples=box.plateExamples;
      onView?.();
      source.querySelector('.guideZoom').focus({preventScroll:true});
    }
    box.remove();
   });
   document.body.appendChild(box);watch(box);box.showModal();
   size(0);
 }
 return {get,description,frame,watch,art,preview,items:()=>Array.from(banque.values()),
  planche,vue,doc,reglage,schema,pile,graphe,fleche,trait,texte,rect,cercle,ovale,repere,etiquette,groupe,definition,os,bleu,vert,encre,corail,or,violet,clair,gris,pale,blanc};
})();
