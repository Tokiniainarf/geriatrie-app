/* Conversion locale des pages du diaporama. Aucun téléversement. */
window.EvcPptx=(()=>{
  let library;
  function load(){
    return library ||= new Promise((ok,fail)=>{
      const tag=document.createElement('script');
      tag.src='diffusion/evc-pub-pptxgen.js';
      tag.onload=()=>ok(PptxGenJS);
      tag.onerror=()=>{library=null;tag.remove();fail(Error('Bibliothèque indisponible'))};
      document.head.append(tag);
    });
  }
  const glyph=`<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><circle cx="18" cy="16" r="13" fill="#c63f1c"/><path fill="#ff9157" d="M18 3a13 13 0 0 1 13 13H18z"/><path fill="#ef6333" d="M18 3A13 13 0 0 0 5 16h13z"/><rect x="1" y="8" width="16" height="17" rx="3" fill="#af3118"/><path d="M7 21V12h3a2.8 2.8 0 1 1 0 5.6H7" fill="none" stroke="white" stroke-width="2"/></svg>`;
  const control=d=>`<button type="button" class="nbPpt" data-pptx="${d.id}" aria-label="Télécharger le PowerPoint de cette présentation" title="Télécharger le fichier .pptx · Une image par diapositive">${glyph}<span>PowerPoint</span><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg></button><span class="nbProgress" role="status"></span>`;
  async function picture(src,signal){
    const res=await fetch(src,{credentials:'omit',signal});
    if(!res.ok)throw Error('Page indisponible');
    const blob=await res.blob();
    const data=await new Promise((ok,fail)=>{
      const reader=new FileReader();
      reader.onload=()=>ok(reader.result);reader.onerror=fail;
      reader.readAsDataURL(blob);
    });
    const img=new Image();
    img.src=data;
    await img.decode();
    return {data,ratio:img.naturalWidth/img.naturalHeight};
  }
  const tasks=new Set();
  async function download(button,deck){
    const {id,pageCount}=deck;
    if(tasks.has(id))return;
    const buttons=()=>[...document.querySelectorAll('[data-pptx]')].filter(el=>el.dataset.pptx===id);
    function status(label,msg=''){
      for(const b of buttons()){
        b.querySelector('span').textContent=label;
        b.nextElementSibling.textContent=msg;
        b.disabled=tasks.has(id);
      }
    }
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),90000);
    tasks.add(id);
    let error='';
    try{
      if(!navigator.onLine)throw Error('offline');
      status('0 / '+pageCount,'Préparation du PowerPoint…');
      const Presentation=await load(),file=new Presentation(),pages=[];
      file.title=deck.title;file.author='Gériatrie · EVC';file.layout='LAYOUT_WIDE';
      let cursor=0,count=0;
      const worker=async()=>{
        while(cursor<pageCount && !controller.signal.aborted){
          const n=cursor++;
          pages[n]=await picture(deck.dir+'/p'+String(n+1).padStart(2,'0')+'.jpg',controller.signal);
          status(++count+' / '+pageCount,'Préparation du PowerPoint…');
        }
      };
      await Promise.all([worker(),worker(),worker()]);
      if(count!==pageCount)throw Error('Incomplet');
      const width=40/3,height=7.5;
      for(const [i,{ratio,data}] of pages.entries()){
        const w=Math.min(width,height*ratio),h=w/ratio;
        file.addSlide().addImage({data,x:(width-w)/2,y:(height-h)/2,w,h,altText:deck.title+' – '+(i+1)});
      }
      const blob=await file.write({outputType:'blob',compression:false});
      const a=document.createElement('a');
      a.href=URL.createObjectURL(blob);
      a.download=deck.title.replace(/[\\/:*?"<>|]/g,'-')+'.pptx';
      (button.closest('dialog')||document.body).append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    }catch{
      controller.abort();
      error=navigator.onLine?'Téléchargement incomplet. Réessaie dans un instant.':'Reconnecte-toi pour télécharger le PowerPoint.';
    }finally{
      clearTimeout(timer);
      tasks.delete(id);
      status('PowerPoint',error);
    }
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('button[data-pptx]');
    if(!button)return;
    const deck=NotebookUI.list().find(d=>d.id===button.dataset.pptx);
    if(deck)download(button,deck);
  });
  return {control};
})();
