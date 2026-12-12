import {q} from './circuit.js';
const grip=q('Elle a du mal à porter les courses. Comment objectiver une faiblesse musculaire ?','Mesurer la force de préhension au dynamomètre','Mesurer la circonférence du mollet','Demander un dosage des enzymes musculaires','La force est une mesure fonctionnelle.','Quel examen mesure directement un effort musculaire ?',{
 kind:'exam',focus:'grip',event:'Dynamomètre, essais standardisés en kg. Main droite 13, 14, 12. Main gauche 11, 12, 12. Douleur absente, consignes comprises.'
});
const walk=q('Sarcopénie confirmée. Quelle mesure fonctionnelle aide à apprécier la sévérité ?','Chronométrer la marche habituelle sécurisée sur 4 m','Refaire l’indice de masse corporelle après le repas','Comparer la pression couchée et debout','La performance physique intervient dans la gravité.','Choisis une mesure standardisée de performance physique.',{
 kind:'exam',focus:'walk',event:'Après sécurisation du trajet et essai de familiarisation, elle parcourt 4 mètres à son allure habituelle en 6,25 secondes.'
});
export const strength={
 id:'strength',group:'fall',title:'Des chutes et des sacs trop lourds',patient:'Simone · 79 ans',avatar:4,mood:'calm',v:[76,132,74,98,36.7],
 brief:'Deux chutes en six mois. Elle a perdu de la force et marche moins. Consultation à distance, pas de douleur, de malaise ni de traumatisme actuel. Elle peut marcher en sécurité, accompagnée.',
 notes:[],source:'sarc',exams:[],
 trap:'Une silhouette mince ou une marche lente ne suffit pas au diagnostic. Force basse, puis masse basse, puis performance réduite.',
 steps:[
 grip,
 q('Quelle valeur retenir sur ces essais valides ?','14 kg','12 kg','La somme des deux mains','On retient ici la meilleure mesure valide, toutes mains confondues.','Identifie la meilleure force obtenue dans ce protocole.'),
 q('Avec ce maximum chez une femme, où en est le diagnostic selon le consensus européen EWGSOP2 ?','Sarcopénie probable','Sarcopénie confirmée','Sarcopénie sévère','La force de préhension est basse en dessous de 16 kg chez la femme et de 27 kg chez l’homme. Cela rend la sarcopénie probable.','Distingue mesure de la force et mesure de la quantité de muscle.',{context:'Meilleure préhension 14 kg. Pas de mesure de la masse musculaire.'}),
 q('Quel examen manque pour confirmer ?','Quantifier la masse musculaire par absorptiométrie (DXA)','Mesurer la vitesse de marche habituelle','Doser l’albumine sanguine','On peut quantifier le muscle des bras et des jambes par DXA. Cette donnée complète la force.','Quel examen mesure la quantité de muscle ?', {event:'DXA de composition corporelle. Indice de masse musculaire des membres rapportée à la taille au carré, 5,2 kg/m².'}),
 q('Quelle conclusion avec la préhension à 14 kg ?','Sarcopénie confirmée, sévérité à évaluer','Sarcopénie exclue car elle reste autonome','Sarcopénie sévère prouvée avant tout test de performance','Chez la femme le seuil de cet indice est inférieur à 5,5 kg/m². Chez l’homme il est inférieur à 7 kg/m². Masse et force sont basses.','La force et la masse sont-elles toutes deux basses ?'),
 walk,
 q('Calcule la vitesse et conclus.','0,64 m/s, sarcopénie sévère','1,56 m/s, performance préservée','0,64 m/s, sarcopénie seulement probable','4 ÷ 6,25 = 0,64 m/s. Une vitesse ≤ 0,8 m/s traduit une performance diminuée. Avec force et masse basses, la sarcopénie est sévère.','Divise la distance parcourue par le temps en secondes.'),
 q('Quelle intervention associer au bilan des autres facteurs de chute ?','Renforcement progressif adapté, équilibre et bilan nutritionnel','Compléments nutritionnels sans projet de réadaptation','Limiter durablement les déplacements pour prévenir les chutes','Cherche aussi maladie, inactivité et diminution des apports. Adapte les exercices et l’alimentation avec les professionnels concernés.','Cherche à préserver la capacité à se déplacer et à porter des objets.'),
 q('À distance, que comparer pour savoir si elle récupère ?','Force, vitesse et activités réelles dans des conditions comparables','Poids et albumine comme mesure directe du gain de force','Taille du mollet comme mesure unique du risque de chute','Documente aussi les chutes, la peur de sortir et l’autonomie selon les objectifs de Simone.','Utilise des mesures comparables à celles du départ.')
 ],
 memo:['Préhension maximale 14 kg chez une femme, force basse.','Masse basse à la DXA, sarcopénie confirmée. Marche à 0,64 m/s, forme sévère.','Renforcement adapté, nutrition, prévention multifactorielle et suivi fonctionnel.'],
 question:'En trois lignes, justifie le diagnostic, la sévérité et les interventions pour Simone.'
};
strength.steps[6].trap=strength.trap;
