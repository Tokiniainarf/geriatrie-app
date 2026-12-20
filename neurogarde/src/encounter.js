// Les dialogues appartiennent aux cas fictifs. L'état conserve uniquement le nombre
// de questions réellement posées par zone, séparément des observations physiques.
const head=[
 ['Votre tête a-t-elle heurté le sol ?', 'Je ne crois pas… J’étais seule et je ne me rappelle pas tout.'],
 ['Avez-vous perdu connaissance ?', 'J’étais debout, puis je me revois au sol. Entre les deux, je ne sais pas.'],
 ['Prenez-vous un anticoagulant ou un antiagrégant ?', 'Je ne connais pas les noms. Mon ordonnance est dans la cuisine.']
];
const berthe=[
 ['Avez-vous reçu un choc à la tête ?', 'Je suis tombée sur le côté. Je n’ai pas senti de choc à la tête.'],
 ['Avez-vous perdu connaissance ?', 'Non, je m’en souviens. J’ai appelé ma fille tout de suite.'],
 ['Prenez-vous un anticoagulant ou un antiagrégant ?', 'Je ne sais pas. Ma fille a la liste de mes médicaments.']
];
const hip=[['Où avez-vous le plus mal ?', 'Ici, dans le pli de la cuisse droite. Même sans bouger.']];
const foot=[['Sentez-vous quand je touche vos pieds ?', 'Oui, des deux côtés.']];
const interviews={
 floor:{head,hip,foot},fracture:{head:berthe,hip,foot},
 // Poser les questions courtes au patient. En cas de trouble de la vigilance
 // ou de parole limitée, recueillir le contexte auprès de l’équipe.
 p12:{head:[['Comment était le contact avant la fièvre ?', 'Ce matin il discutait avec nous. Maintenant, il répond à peine.', 'équipe']]},
 agitation:{talk:[['Qu’est-ce qui vous fait mal ?', 'Ma hanche… quand vous me tournez.']]},
 loss:{belly:[['Les pertes digestives se poursuivent-elles ?', 'Oui. Il a encore eu plusieurs selles liquides ce matin.', 'équipe']]},
 sodium:{arms:[['Avez-vous vu des convulsions avant mon arrivée ?', 'Je n’en ai pas observé depuis le début de la surveillance.', 'équipe']]},
 lung:{
  talk:[['Qu’est-ce qui vous gêne ?', 'Le souffle… Je… manque d’air…']],
  ecg:[['Que montre l’imagerie thoracique ?', 'Le compte rendu décrit une opacité à la base du poumon droit.', 'équipe']]
 },
 kidney:{pulse:[['Le recueil des urines est-il complet ?', 'Oui, on a vérifié le relevé. Aucune miction n’a été oubliée.', 'équipe']]},
 comfort:{talk:[['Comment réagit-elle d’habitude pendant les soins ?', 'Ce matin, elle a gémi dès le premier mouvement. Hier elle acceptait ces soins.', 'équipe']]},
 dressing:{talk:[['Avez-vous mal en ce moment ?', 'Là, ça va. Prévenez-moi avant de reprendre le soin.']]},
 mixed:{mouth:[['Qu’a-t-elle bu depuis ce matin ?', 'Quelques gorgées seulement. C’est toujours le même verre.', 'équipe']]},
 footDM:{foot:[['Qu’est-ce qui vous a fait remarquer la plaie ?', 'J’ai vu la tache sur ma chaussette. Je n’avais pas mal.']]},
 wardfall:{
  head:[['Vous êtes-vous cogné la tête ?', 'Non, je me suis retrouvé assis par terre.']],
  pulse:[['Avez-vous mal à la poitrine ?', 'Non, je respire comme d’habitude.']],
  hip:[['Avez-vous mal au bassin ou aux hanches, même au repos ?', 'Non, je n’ai pas mal.']]
 },
 fluid:{talk:[['Dans quelle position respirez-vous le mieux ?', 'Assise… surtout pas à plat. J’étouffe.']]},
 pe:{breath:[['Quand avez-vous le plus mal ?', 'Quand j’inspire… ça me lance dans la poitrine.']]},
 heat:{mouth:[['Comment se passaient les dernières boissons ?', 'Elle a fait plusieurs fausses routes. On a suspendu les prises par la bouche.', 'équipe']]},
 stool:{talk:[['Quand êtes-vous allé à la selle pour la dernière fois ?', 'Il y a plusieurs jours. J’ai encore des gaz.']]},
 murmur:{talk:[['Que s’est-il passé dans l’escalier ?', 'Je n’avais plus de souffle et j’ai failli perdre connaissance.']]},
 knee:{talk:[['Qu’est-ce qui augmente la douleur ?', 'Le moindre mouvement me fait très mal.']]},
 anti:{talk:[['Quand avez-vous uriné pour la dernière fois ?', 'Depuis hier soir, presque rien ne sort. Pourtant j’ai très envie.']]},
 plate:{talk:[['Qu’est-ce qui vous gêne pendant les repas ?', 'Mâcher me fait mal. Avec la purée, ça va.']]},
 sepsis:{talk:[['Savez-vous où vous êtes ?', 'Je dois prendre le train…']]},
 sugar:{talk:[['Vous sentez-vous capable d’avaler ?', 'Oui, sans problème. J’ai très faim.']]}
};
export function questions(id,step,n){
 if(step?.kind!=='inspect')return [];
 const spot=step.entries[n]?.[0];
 return step.followup?.[spot]||interviews[id]?.[spot]||[];
}
export function historyHtml(c,state,limit,from=0){
 const list=[];
 for(const [i,s] of c.steps.entries()){
  if(i>=limit)break;
  if(i<from||s.kind!=='inspect')continue;
  for(let n=0;n<s.entries.length;n++){
   const asked=state.asked?.[i]?.[n]||0;
   for(const [q,a,role] of questions(c.id,s,n).slice(0,asked)){
    const when=c.id==='trauma'?(i===0?'8 h 10 · ':'8 h 30 · '):'';
    list.push('<p><b>'+when+q+'</b><br>'+(role==='équipe'?'Équipe soignante · ':'')+'« '+a+' »</p>');
   }
  }
 }
 return list.length?'<h3>Questions posées</h3>'+list.join(''):'';
}
// Les réponses ne sont jamais préremplies dans le DOM. Un geste débouche sur
// une observation, une question sur une parole, l'interprétation vient au bilan.
export function currentVisit(c,s,idx,state,n){
 if(!s?.entries?.[n])return null;
 const [spot,title,observation]=s.entries[n],interview=s.kind==='interview';
 const lines=questions(c.id,s,n),k=state.asked?.[idx]?.[n]||0;
 const [question,line,respondent]=interview?[title,observation]:lines[k-1]||[];
 const scan=spot==='hip'&&(c.id==='kidney'||c.id==='anti')||spot==='belly'&&c.id==='mixed';
 return {n,spot:interview?'talk':spot,scan,role:interview?spot:respondent||'patient',interview,nextRole:lines[k]?.[2],
   title,observation,question,line,next:lines[k]?.[0],k};
}
export function speech(who,line){
 return '<div class="speech" role="status"><b>'+who+'</b><span>'+line+'</span></div>';
}
export function visitView(v,ctx){
 const {btn,glyph,person,seen,total,phase,idx}=ctx;
 const {n,k,title,observation,interview,role,spot,next,line,question}=v;
 const spoken=!!line,done=seen===total;
 const name=v.name||(role==='patient'?person.split(' ')[0]:role==='proche'?'Proche':'Équipe soignante');
 const code=idx+':'+n+':'+k;
 const readable=q=>q.replace(/ ([?!])$/,' $1');
 const heading=spoken?'Question posée':'Constat à l’examen';
 const task={speaker:role,shot:{spot:v.scan&&!spoken?'scan':spot,role,spoken,interview}};
 const feedback=spoken?speech(name,line):'';
 const action=v.protocol?'':next?btn('ask:'+code,glyph('chat',19)+'<span>'+readable(next)+'</span>','ePrimary askLine'):
   btn('overview:'+code,glyph(done?'check':'play',19)+(done?(interview?'Terminer l’entretien':'Terminer l’examen'):interview?'Question suivante':'Voir les autres zones'),'ePrimary');
 const panel=phase+'<div class="visitCard"><div class="visitLabel"><b>'+heading+'</b><span>'+seen+' / '+total+(v.protocol?' échange':interview?' questions':' zones')+'</span></div>'+
   (spoken?'<h1>'+readable(question)+'</h1>':'<h1>'+title+'</h1><p role="status">'+observation+'</p>')+
   (next?'<small>À demander à '+(v.nextRole==='équipe'?'l’équipe soignante':name)+'</small>':'')+action+'</div>';
 const tag='<div class="roomtag">'+glyph(spoken?'chat':'scope',17)+(spoken?'Entretien':'Examen')+' · '+(spoken?name:person.split(' ')[0])+'</div>';
 return {feedback,panel,task,tag,label:spoken?question+' '+name+' répond. '+line:title+'. '+observation};
}
