const rec='Le transporteur SERT ramène une partie de la sérotonine dans le neurone émetteur.';
const gaba='Le GABA se fixe sur son récepteur. Le canal laisse passer des ions chlorure, ce qui freine habituellement le neurone adulte.';
const benzo='Le médicament se fixe à côté du GABA et renforce son action. En présence de GABA, le canal s’ouvre plus souvent.';
const d2='La dopamine se fixe au récepteur D2 du neurone qui reçoit le signal.';
export const actions={
 ris:['block','D2 et 5-HT₂A','Récepteurs du neurone récepteur dans plusieurs circuits cérébraux.',d2,'La rispéridone bloque notamment D2 et 5-HT₂A. Le dessin isole la composante D2. Une partie du message dopaminergique ne passe plus.','Une action antipsychotique est possible. Dans les circuits moteurs, le blocage D2 peut provoquer rigidité ou tremblement. Le blocage α1 peut favoriser une baisse de tension au lever.','D2 touche aussi la motricité. α1 touche aussi la tension.'],
 hal:['block','D2','Voies mésolimbique et nigrostriée du cerveau.',d2,'L’halopéridol bloque fortement D2. Le message dopaminergique diminue dans plusieurs voies à la fois.','Dans la voie mésolimbique, certaines hallucinations peuvent diminuer. Dans la voie nigrostriée, le mouvement peut devenir rigide ou lent.','Même récepteur, deux circuits. Psychose et motricité.'],
 clo:['multi','D4, D2 et autres cibles','Plusieurs familles de récepteurs dans le cerveau. La vue isole D4.','La dopamine peut se fixer sur différents récepteurs, dont D4.','La clozapine bloque notamment D4, avec une affinité inhibitrice plus faible pour D2. Elle agit aussi sur des récepteurs de l’histamine, de la sérotonine et de l’acétylcholine.','Moins de symptômes moteurs en général qu’avec l’halopéridol. Somnolence et constipation possibles. La surveillance des neutrophiles reste indispensable et relève d’un autre risque.','Plusieurs cibles, plusieurs surveillances. Penser transit et neutrophiles.'],
 esc:['sert','SERT','Membrane du neurone qui libère la sérotonine.',rec,'L’escitalopram inhibe SERT. La sérotonine reste disponible plus longtemps entre les deux neurones.','Le changement de transmission est précoce. L’humeur met souvent 2 à 4 semaines à s’améliorer. En gériatrie, surveiller notamment le sodium et le QT.','Recapture ralentie, bénéfice différé.'],
 ser:['sert','SERT','Terminaison du neurone sérotoninergique.',rec,'La sertraline ralentit la recapture de la sérotonine. Sa disponibilité dans la fente synaptique augmente.','L’effet antidépresseur prend du temps. Chez un patient sous diurétique qui devient confus, penser à contrôler la natrémie.','SERT pour sérotonine. Sodium si confusion.'],
 mir:['alpha','α2, 5-HT₂, 5-HT₃ et H1','Récepteurs α2 présynaptiques et autres récepteurs centraux.','Quand il est activé, le récepteur α2 présynaptique réduit la libération de neurotransmetteurs.','La mirtazapine bloque ce frein. La transmission de noradrénaline et de sérotonine augmente. Elle bloque aussi 5-HT₂, 5-HT₃ et H1.','Le blocage H1 favorise la somnolence, parfois dès le début. L’amélioration de l’humeur est plus lente. L’appétit et le poids peuvent augmenter.','α2 libère le signal quand on le bloque. H1 explique la somnolence.'],
 oxa:['gaba','GABA-A','Site des benzodiazépines sur le récepteur GABA-A du neurone receveur.',gaba,benzo,'L’anxiété peut s’atténuer. L’attention et l’équilibre aussi, ce qui expose à une chute.','Plus de frein, moins d’anxiété, moins de vigilance.'],
 lor:['gaba','GABA-A','Site des benzodiazépines sur le récepteur GABA-A dans le cerveau.',gaba,benzo,'Anxiolyse, sédation et relâchement musculaire peuvent coexister. La dépendance explique le risque de sevrage en cas d’arrêt brutal après usage prolongé.','Le même frein apaise et ralentit les réflexes.'],
 zol:['gaba','GABA-A, préférence BZ1','Site benzodiazépinique du récepteur GABA-A, avec préférence pour le sous-type BZ1.',gaba,'Le zolpidem favorise l’action du GABA sur le canal chlorure. Les circuits de l’éveil sont freinés.','L’endormissement peut être facilité, avec un risque d’amnésie et de baisse de vigilance au réveil. Pas de nouvelle prise la même nuit.','Une nuit, une seule prise. Un réveil ne remet pas la dose à zéro.'],
 zop:['gaba','GABA-A','Récepteurs GABA-A du système nerveux central.',gaba,'La zopiclone module le canal chlorure et amplifie l’action inhibitrice du GABA.','Le sommeil peut être facilité. Une vigilance diminuée le lendemain expose aux chutes. Un goût amer est aussi possible.','Zopiclone et zolpidem partagent un frein, leurs doses diffèrent.'],
 lit:['lith','Signalisation intracellulaire','À l’intérieur du neurone, plusieurs voies biochimiques sont étudiées.','Les signaux reçus à la membrane sont relayés par des protéines et des seconds messagers dans la cellule.','Le lithium module plusieurs voies. L’inositol et l’enzyme GSK-3 font partie des pistes étudiées. Le mécanisme précis de stabilisation de l’humeur reste incomplet.','Utilisé pour prévenir les rechutes bipolaires. Le rein élimine le lithium. Déshydratation et certains médicaments peuvent augmenter la lithiémie.','Le cerveau est une cible, le rein contrôle l’exposition.'],
 lam:['sodium','Canaux Na⁺ voltage-dépendants','Membrane des neurones, notamment au niveau présynaptique.','Des activations répétées favorisent la transmission électrique et la libération de glutamate.','La lamotrigine freine certains canaux sodiques activés. Les décharges répétitives et la libération de glutamate peuvent diminuer.','Ce modèle explique surtout son action antiépileptique. Son effet préventif dans le trouble bipolaire reste imparfaitement expliqué. Titration lente pour limiter le risque cutané.','Canaux sodium et décharges répétées. Pour la peau, paliers lents.']
};
export function diagram(id,on){
 let [type]=actions[id],blue='#83deff',teal='#5be6c6',yellow='#ffd267',red='#ff9e92';
 const text=(x,y,s,color='white',size=15)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+color+'" font-size="'+size+'" font-weight="650">'+s+'</text>';
 const line=(d,c=blue,w=2)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" fill="none"/>';
 const dot=(x,y,color,r=5)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
 function move(x,y,dx,dy,i,c,d=2.1,r=5){return '<g><animateTransform attributeName="transform" type="translate" values="0 0;'+dx+' '+dy+';'+dx+' '+dy+'" keyTimes="0;.75;1" dur="'+d+'s" begin="-'+(i*.419)+'s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.75;1" dur="'+d+'s" begin="-'+(i*.419)+'s" repeatCount="indefinite"/>'+dot(x,y,c,r)+'</g>'}
 function blocker(x,y){return '<g transform="translate('+x+' '+y+') rotate(-24)"><rect x="-14" y="-6" width="28" height="12" rx="6" fill="'+red+'"/>'+line('M0 -5v10','#fff',1.8)+'</g>'}
 let inner='',subject='',legend='',info='';let sub=type==='gaba'?'Cl⁻':type==='alpha'?'Noradrénaline':type==='sodium'?'Glutamate':type==='sert'?'Sérotonine':'Dopamine';
 const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 let backdrop='<path d="M0 0H420V51Q210 76 0 51Z" fill="#204e6b"/>'+line('M0 51Q210 76 420 51',blue,3)+'<path d="M0 172Q210 153 420 172V228H0Z" fill="#174c58"/>'+line('M0 172Q210 153 420 172',teal,3);
 if(type==='lith'){
 backdrop='<path d="M0 47 Q200 66 420 47 V228H0Z" fill="#204763"/>'+line('M0 47Q200 66 420 47',blue,4);subject='Membrane du neurone';legend='Intérieur de la cellule';
 for(let i=0;i<2;i++){let x=120+180*i;inner+=line('M'+x+' 54v44',blue,3)+move(x,55,0,45,i,yellow)+dot(x,126,i?'#395d99':'#236967',46)+text(x,131,i?'GSK-3':'Inositol');if(on)inner+=blocker(x+33,95)+text(x-34,86,'Li⁺',red,16)}
 info=on?'Deux pistes étudiées':'Relais internes';
 }else if(type==='block'||type==='multi'){
 subject='Neurone émetteur';legend='Neurone récepteur';let rec=type==='multi'?'D4':'D2';
 inner+=range(3,i=>{let x=106+i*106,blocked=on&&i!==2;return line('M'+(x-16)+' 147v12q16 27 32 0v-12',teal,8)+text(x,190,rec,teal,14)+move(x,72,0,blocked?50:84,i,yellow,1.8,7)+(blocked?blocker(x,144):dot(x,158,yellow,6))});
 info=on?'Signal réduit':'Signal transmis'
 }else if(type==='sert'){
 subject='Neurone émetteur';legend='Neurone récepteur';
 inner+=line('M277 43v28M300 43v28',teal,10)+text(338,93,'SERT',teal);
 inner+=range(on?14:5,i=>move(79+i*37%180,72+(i%3)*15,18,40,i,yellow,2.1));
 inner+=range(4,i=>move(288,133,0,on?-32:-96,i,yellow,1.65));
 if(on)inner+=blocker(288,78);
 info=on?'Recapture ralentie':'Recapture active'
 }else if(type==='gaba'){
 subject='Neurone émetteur';legend='Neurone récepteur';
 inner+=line('M187 139v42M229 139v42',teal,20)+text(122,184,'GABA-A',teal,15)+text(132,114,'GABA',yellow,16)+dot(175,133,yellow,9)+line('M157 115l11 9',yellow);
 inner+=range(on?7:2,i=>move(207+3*Math.sin(i),82+(i%2)*18,0,109,i,blue,on?1.38:2.1,5))+text(252,108,'Cl⁻',blue,16);
 if(on)inner+=blocker(247,141);
 info=on?'Frein renforcé':'Frein physiologique'
 }else{
 subject='Neurone émetteur';legend='Neurone récepteur';let alpha=type==='alpha';
 inner+=line('M85 71v-21 M110 71V50',teal,11)+text(97,107,alpha?'α2':'Na⁺',teal,18)+(on?blocker(97,73):dot(97,72,blue,7))+range(on===alpha?14:4,i=>move(155+(i*41)%186,73,4,72,i,yellow,1.9));
 info=alpha?(on?'Frein α2 bloqué':'Frein α2 actif'):(on?'Moins de glutamate':'Décharges répétées')
 }
 return '<div class="syn"><svg role="img" aria-label="'+info+'" width="100%" viewBox="0 0 420 228" xmlns="http://www.w3.org/2000/svg">'+backdrop+text(210,30,subject,blue,17)+text(210,214,legend,teal,17)+inner+'</svg><div class="legend">'+(type==='lith'?'':type==='gaba'?'<span>● GABA</span>':'<span>● '+sub+'</span>')+(on?'<span>▰ Médicament</span>':'')+'<b>'+info+'</b></div></div>';
}
