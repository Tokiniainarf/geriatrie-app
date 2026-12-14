# Objectif EVC pour Gériatrie App

Le jeu propose 64 cas fictifs, dont 22 sont dans l’espace Psychotropes. L’accueil montre six motifs prioritaires puis les autres thèmes. Le calendrier propose deux passages et un rappel par jour, avec rattrapage des cas manqués. L’échéance est facultative. Elle se règle dans le plan de 30 jours ou via `?evc=AAAA-MM-JJ` à la racine, sans écraser une date future déjà choisie. Les décisions manquées ou aidées sont conservées sur l’appareil, comme les copies autoévaluées. Les 26 sujets du manuel et les ressources complémentaires sont reliés à des situations proches. Les scénarios et les corrigés sont originaux.

Le menu s’ouvre avec `neurogarde/index.html`. Les thèmes utilisent un fragment comme `#topic:conf` ou `#topic:psy`. Les raccourcis sont `?mode=cours` pour les psychotropes, `?mode=fiches`, `?mode=doses`, `?mode=bilan`, `?mode=annales` et `?mode=plan`. Le parcours avancé reste disponible via `?mode=theorie` et `?mode=labo`. Le manuel reprend le sujet sélectionné via le paramètre `sujet`.

Le défi d’observation s’ouvre avec `neurogarde/index.html?mode=signes`. Douze scènes permettent de compter les inspirations, repérer un déficit du bras, observer un tremblement, chronométrer la marche et reconnaître des modifications de vigilance ou de posture. Pause, relecture, description écrite et réponses au clavier sont disponibles. Chaque erreur peut être rejouée. Une scène réussie ne valide pas le dossier complet. Les six exercices ajoutés (toux après une prise, malaise, douleur, respiration rapide, agitation, mémoire) s’ouvrent aussi via `#signes:swallow`, `#signes:low`, `#signes:comfort`, `#signes:lung`, `#signes:agitation` et `#signes:memory` sans interrompre une série. La voix des entretiens est facultative et suppose une voix française locale fournie par le navigateur.

Dans l’application principale, `?mode=blanc` ouvre la préparation d’un examen blanc mixte. L’ordre, les réponses et l’échéance d’une seule copie en cours restent sur l’appareil sous `evc.blanc.v1`. Le temps continue de s’écouler après fermeture. Les exercices sont corrigés en fin d’examen et les réponses manquées apparaissent dans le journal. Ce barème pédagogique ne reproduit pas de barème officiel.

Les valeurs du moniteur, réactions et délais illustrent une évolution possible. Elles ne prédisent aucune réponse individuelle. Les calculs de quantité isolent une présentation et ne valent pas prescription. Vérifier le résumé des caractéristiques du produit en vigueur, le terrain, l’indication et la forme avant tout usage clinique.

## Développement

Le fichier compilé et les ressources sont inclus. La compilation normale de l’app ne nécessite aucune installation supplémentaire. Pour modifier la scène ou le contenu, travailler dans le sous-dossier `neurogarde`.

- `src/boot.js` ouvre le programme de 30 jours dans `src/sprint.js`. Les situations sont dans `src/circuit.js` et `src/annals.js`, les événements dans `src/suite.js` et les présentations dans `src/armoire.js`.
- `src/ward.js` dessine la chambre et le patient avec Three.js ou le moteur logiciel de secours. Les mouvements du défi, les énoncés et le calcul des résultats sont dans `src/signs.js`.
- `src/main.js` gère les choix, la progression, les fiches et les quiz.
- `src/data.js` référence les formes, indications, doses, précautions, exercices et liens RCP.
- `src/targets.js` contient les schémas animés et les explications.
- `src/cases.js` contient les patients, les constantes, les étapes et les décisions.
- `src/practical.js` contient les appels, les indices et les corrigés. Les liens `?evcp=2016`, `?evcp=2021` et `?evcp=2024` ouvrent les sujets du manuel.
- `src/academy.js`, `src/lessons.js` et `src/synapse.js` proposent les approfondissements.
- `src/icons.js` fournit les icônes.

Depuis la racine du dépôt, après toute modification des sources du jeu, reconstruire le fichier livré puis tester l’ensemble.

```sh
cd neurogarde
npm install
npm run build
cd ..
npm run build
npm test
```

Le shell du service worker contient le jeu et les polices. Incrémenter sa version à chaque changement distribué. Les illustrations consultées du manuel sont mises en cache à la demande. Les vidéos et podcasts restent hors du cache initial. La progression du jeu est enregistrée dans ce navigateur sous `evc.garde30.1` (et `neurogarde.v1` pour le parcours avancé). Le jeu conserve les scores, les erreurs, les réponses aux écrits, les préférences et le dernier cas choisi. Ne jamais saisir de données réelles de patient. Le jeu reprend le dernier cas à la décision en cours et conserve le dernier résultat affiché. Le journal de l’app reste indépendant.

Three.js, Outfit et Nunito Sans sont accompagnés de leurs licences.
