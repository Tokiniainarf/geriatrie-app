/* Matériel du même chariot dans le chapitre 13 et dans les cas de peau.
 * Les dessins et les situations sont produits pour Gériatrie App.
 * Les caractéristiques d’un produit et sa notice priment sur la famille. */
globalThis.Pansements=(()=>{
 const products={
  alginate:['Alginate de calcium','Les fibres absorbent l’exsudat et peuvent aider à contrôler de petits saignements. Sur un fond sec, elles risquent d’adhérer. Prévoir un pansement secondaire.'],
  cmc:['Fibres de CMC','Ces fibres de carboxyméthylcellulose, dites hydrofibres, forment un gel en captant l’exsudat. Il existe des mèches pour les cavités humides. Prévoir une couverture adaptée.'],
  foam:['Hydrocellulaire','Cette mousse absorbe l’exsudat. En cas de peau fragile, choisir un contact doux et une fixation peu traumatique. La capacité d’absorption varie selon le modèle.'],
  gel:['Hydrogel','Apporte de l’eau sur un fond sec pour faciliter la détersion autolytique, si la perfusion est suffisante et que ce soin est indiqué. Protéger les bords et recouvrir.'],
  colloid:['Hydrocolloïde mince','Protection adhésive pour certaines plaies superficielles, propres et peu exsudatives en cours de fermeture. Vérifier la tolérance de la peau.'],
  interface:['Interface silicone','Le maillage souple limite l’adhérence au retrait. Il laisse passer l’exsudat et absorbe peu. Associer une couverture adaptée.'],
  absorb:['Coussin absorbant','Couverture secondaire pour recueillir le liquide qui traverse le premier pansement. Choisir la capacité adaptée et surveiller les fuites.'],
  film:['Film transparent','Protection fine permettant de voir la peau. Absorbe très peu. Un film seul ne draine ni une cavité ni une plaie suintante.'],
  barrier:['Crème barrière','Protège la peau périphérique exposée à l’humidité ou aux selles. Appliquer sur la peau concernée selon le protocole, en évitant le lit de la plaie.']
 };
 const stages=[
  ['Peau intacte','Sur un point d’appui, la rougeur localisée ne blanchit pas à la pression douce. Sur peau foncée, compare aussi la chaleur, la fermeté et la sensibilité.',
   'Supprime l’appui. Évite massage et friction. Contrôle la peau, même sous une protection préventive.'],
  ['Derme exposé','Perte cutanée partielle, fond rose ou rouge, humide, sans graisse, fibrine ni nécrose. Une phlyctène séreuse liée à la pression est possible.',
   'Protège sans arracher la peau. Si la plaie suinte et les bords sont fragiles, une mousse à contact doux peut convenir. Si elle est presque fermée et peu humide, discute une interface ou un hydrocolloïde mince.'],
  ['Graisse visible','Perte de peau de pleine épaisseur, sans exposition ni palpation directe d’une structure profonde. Recherche un décollement ou une cavité.',
   'Si la plaie coule beaucoup avec de petits saignements, un alginate de calcium peut convenir. En cavité évaluée, utilise la forme adaptée sans tasser, avec une couverture absorbante. Réajuste au bourgeonnement.'],
  ['Structure profonde exposée','Fascia, muscle, tendon, cartilage ou os visible ou directement palpable. Évalue les décollements, la perfusion et une éventuelle infection profonde avec une équipe spécialisée.',
   'Protège les structures exposées selon le plan spécialisé. Si une cavité humide reste à combler, une mèche de fibres gélifiantes compatible peut être posée sans tasser, avec couverture absorbante. L’os visible seul ne prouve pas une ostéite.'],
  ['Profondeur masquée','La fibrine ou la nécrose cache le fond. La perte tissulaire est non classable tant que sa profondeur réelle ne peut pas être déterminée.',
   'Évalue d’abord la perfusion et les signes d’infection. Sur un talon ischémique, garde une plaque sèche stable intacte et au sec, décharge le talon et demande rapidement un avis vasculaire.']
 ];
 const svg=(draw,box='0 0 80 64')=>`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" viewBox="${box}" stroke-linecap="round" stroke-linejoin="round">${draw}</svg>`;
 const path=(d,c='none',s='#234765',w=1.65)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const ribbon=(fill,stroke,offset=0)=>path(`M8 ${32+offset}l19 -21 44 14 -16 26Z`,fill,stroke);
 const drop=(x,y,r=1)=>`<g transform="translate(${x} ${y}) scale(${r})">`+path('M0 -10C0 -10 -6 -3 -6 1A6 6 0 0 0 6 1Q6 -4 0 -10Z','#79d6ef','#1e6688')+path('M-3 1q0 2 2 2','none','white')+'</g>';
 function art(id){
  const navy='#264766',milk='#fffefa';
  let v='<ellipse cx="39" cy="50" rx="33" ry="7" fill="#204866" opacity=".11"/>';
  switch(id){
   case 'gel':case 'barrier':{
    const c=id==='gel'?'#65cde7':'#98c9a8';
    v+=path('M14 4L46 8L39 42Q37 47 28 46L18 45Q8 43 10 38Z',milk)+path('M13 18L43 22L40 37L10 34Z',c,navy)+path('M18 45L33 47 32 54Q31 56 26 55L18 54Q15 54 16 51Z',c)+path('M14 9L46 13M21 27l11 1m-5-6l-1 11');
    v+=id==='gel'?drop(58,38,1.55):path('M45 47C46 39 61 39 59 26C62 29 62 35 68 39Q79 50 61 50Q47 51 45 47Z',milk)+path('M51 45Q60 44 61 39','none','#71ab83');
    break;
   }
   case 'alginate':
    v+=ribbon('#ecdca8',navy,4)+ribbon('#fff6d8',navy);
    v+=repeat(6,i=>path(`M${13+3*i} ${31-3*i}q4 -3 10 2t10 2t10 2t10 2`,'none',i%2?'#caa96b':'#dac597',1.8));
    v+=path('M12 32q-10 4-5 8M18 38q-8 7-5 10M50 46q5 9 10 8','none','#bb9559');break;
   case 'cmc':
    v+=path('M12 24Q4 47 22 51L55 52Q64 52 68 43L68 16L26 12Z','#ddedf9');
    v+=path('M11 27C8 14 15 9 26 9L56 9Q73 8 68 27Q65 38 55 38H24L25 25H55Q59 21 55 20H26Q22 21 22 28L22 44L51 44V56H20Q9 56 11 44Z',milk);
    v+=path('M15 22Q14 13 27 13L55 13M26 31L53 31M16 40Q15 49 23 49H47','none','#8ab7cf',1.9)+drop(63,43,1);break;
   case 'foam':case 'absorb':{
    const c=id==='foam'?'#efa4a2':'#9ccde9';
    v+=path('M8 32v8l47 18 16-25v-8',c)+ribbon(c,navy)+path('M16 30l13-14 34 11-11 17Z',milk,'#6d7172',1.2);
    v+=repeat(4,i=>path(`M${25+8*i} ${32+3*i}l8 -10`,'none',c,2));
    v+=path('M54 50L55 58M51 49L48 39L63 43Z',milk,'#67768b',1.2);break;
   }
   case 'interface':
    v+=ribbon('#fffbdd',navy)+repeat(7,i=>path(`M${14+5.9*i} ${34+2.35*i}l17 -21`,'none','#99886a',1.1))+repeat(5,i=>path(`M${11+i*3.1} ${29-i*3.6}l46 17`,'none','#99886a',1.1))+path('M39 44L53 30L64 36L55 51Z',milk);break;
   case 'colloid':case 'film':
    v+=ribbon(id==='film'?'#bbeefe':'#f5c46e',navy)+path('M24 28l7 -8 19 6M29 36l7 3','none',milk,3)+path('M41 45Q49 40 48 32L59 44L55 51Z',milk);break;
   default:v+=ribbon(milk,navy);
  }
  return svg(v);
 }
 function slice(i){
  // La coupe est un schéma anatomique, sans échelle de profondeur.
  const blocks=[['#d39b72',6,10],['#f5b194',16,16],['#ffe09b',32,33],['#bd5753',65,24],['#fbeedc',89,17]];
  const labels=['Épiderme','Derme','Graisse','Muscle','Os'];
  let draw=blocks.map(([c,y,h],k)=>`<rect x="4" y="${y}" width="204" height="${h}" fill="${c}"/>`+
    path(`M204 ${y+h/2}h14`,'none','#765649',1.2)+`<text x="223" y="${y+h/2+4}" font-size="12" fill="#25425b" font-weight="680">${labels[k]}</text>`).join('');
  draw+=repeat(16,k=>path(`M${8+12*k} 34q12 11 0 28`,'none','#f8c766',3))+repeat(9,k=>path(`M${10+21*k} 85l18-16`,'none','#e88b7c',2));
  draw+=[
   path('M60 6Q90 4 139 6Q121 24 96 23Q73 19 60 6','#c14c4c','#b64245'),
   path('M54 5C70 7 66 25 99 24C143 24 137 9 154 5','#f8f6f2','#ce655d',4),
   path('M44 5C70 12 51 55 90 52Q137 55 142 44Q148 7 161 5','#fffbf6','#b85647',4)+path('M77 46Q88 32 97 48Q103 35 116 48Q124 32 136 44Q128 55 100 52Q78 52 77 46Z','#ffd275','#e3a34b',1),
   path('M36 5C63 12 52 77 83 92Q114 101 134 88Q153 70 147 16 175 5','#fffaf6','#b95149',4)+path('M78 93Q108 78 136 91Q130 100 104 99Q85 100 78 93Z','#fff7e2','#be9063',1.4),
   path('M38 5Q64 14 68 42Q92 56 132 46Q144 23 166 6Q130 0 97 6Q57 3 38 5','#644834','#725437')+'<text x="102" y="38" font-weight="800" text-anchor="middle" fill="#fff" font-size="31">?</text>'
  ][i];
  return svg(draw,'0 0 288 112')
 }
 return {products,stages,art,slice,terms:[...Object.values(products).flat(),...stages.flat()].join(' ')};
})();
