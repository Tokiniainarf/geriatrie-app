# Objectif EVC pour Gériatrie App

Le jeu propose 64 cas fictifs, dont 22 sont dans l’espace Psychotropes. L’accueil montre six motifs prioritaires puis les autres thèmes. Le calendrier propose deux passages et un rappel par jour, avec rattrapage des cas manqués. L’échéance est facultative. Elle se règle dans le plan de 30 jours ou via `?evc=AAAA-MM-JJ` à la racine, sans écraser une date future déjà choisie. Les décisions manquées ou aidées sont conservées sur l’appareil, comme les copies autoévaluées. Les scénarios et les corrigés sont originaux. Les liens de chaque cas renvoient à ses références cliniques.

Le menu s’ouvre avec `neurogarde/index.html`. Les thèmes utilisent un fragment comme `#topic:conf` ou `#topic:psy`. Les raccourcis sont `?mode=cours` pour les psychotropes, `?mode=fiches`, `?mode=doses`, `?mode=bilan`, `?mode=annales` et `?mode=plan`. Le parcours avancé reste disponible via `?mode=theorie` et `?mode=labo`. Le lien Annales et les anciennes adresses `?mode=annales` ou `#archive` ouvrent directement les annales de l’application principale.

Douze animations s’affichent directement dans les décisions des dossiers concernés. Le patient, les résultats et le rappel restent ceux du cas. Les anciennes adresses ciblées ouvrent le patient correspondant.

Dans l’application principale, `?mode=blanc` ouvre la préparation d’un examen blanc mixte. L’ordre, les réponses et l’échéance d’une seule copie en cours restent sur l’appareil sous `evc.blanc.v1`. Le temps continue de s’écouler après fermeture. Les exercices sont corrigés en fin d’examen et les réponses manquées apparaissent dans le journal. Ce barème pédagogique ne reproduit pas de barème officiel.

Les valeurs du moniteur, réactions et délais illustrent une évolution possible. Elles ne prédisent aucune réponse individuelle. Les calculs de quantité isolent une présentation et ne valent pas prescription. Vérifier le résumé des caractéristiques du produit en vigueur, le terrain, l’indication et la forme avant tout usage clinique.

## Chute · Une nuit au sol

Ouvrir `neurogarde/index.html#play:floor`, le thème Chute ou le jour 2 du plan. Les dix étapes conservent les mêmes indices. Les gestes sur les objets et les étiquettes au clavier activent la même commande. Chaque zone d’examen n’est consignée qu’une fois. Le bilan reste modifiable jusqu’à son envoi. Après une erreur, la scène montre la réaction immédiate. La commande « Réessayer » revient à la même étape, avec les propositions déjà écartées désactivées. Un bilan erroné reste modifiable. La réponse type EVC, l’évolution et les sources apparaissent après la réussite. Le bilan conserve les erreurs à retravailler.

Un appui sur la tête rapproche la caméra sans déplacer Élise. Le premier écran ne décrit que ce qui est visible. Le joueur demande ensuite si elle s’est cogné la tête, si elle a perdu connaissance et quels médicaments elle prend. La réponse de la patiente apparaît dans une bulle et dans le dossier. Pour une ancienne sauvegarde contenant la tête déjà examinée, la partie reprend à l’interrogatoire sans recréditer l’examen. Le thorax, la hanche et le pied gardent chacun leur geste et leur constat.

Le dossier donne accès à la fiche 12 et aux annales. Chaque correction précise les références utilisées. Le dernier retour à domicile est situé après l’opération et la réadaptation. Le temps de jeu n’a aucun effet sur le pronostic ou le score.

- `src/floor-story.js` adapte les dix étapes du cas existant et rassemble les sources.
- `src/fall-set.js` construit les décors et les accessoires, puis positionne les repères et détermine l’objet touché.
- `src/floor-play.js` assemble les actions accessibles, les transmissions et les conséquences.
- `src/sprint.js` conserve les indices et les choix dans les sauvegardes existantes. Les propriétés `storyPath`, `collection.focus`, `asked`, `gesture.spoken` et `attempt` complètent la sauvegarde sans déplacer les anciens indices de cas ou d’étapes.
- `src/ward.js` partage les silhouettes, les postures et le plateau de préparation. `src/bedside-play.js` gère les outils communs.

## Simulation commune

- `src/encounter.js` sépare le constat, la question, la réponse et la commande suivante. La progression se fait avec la même commande sur écran tactile ou au clavier. Une voix française locale peut lire les répliques si le joueur active les sons et si le navigateur en dispose.
- `src/transmissions.js` contient les synthèses des inspections et des entretiens. `src/instruments.js` contient les protocoles, les réponses de l’entourage et les formulations attendues à l’examen.
- `src/portrait.js` construit les visages. `src/exam-props.js` construit les instruments, les documents et les mains de l’examinateur. Les maillages et les mesures sont propres aux cas fictifs.
- `src/tissue-model.js` construit les coupes anatomiques de Charles et Gisèle et le pansement retiré. Le joueur observe les tissus avant de décider du stade. Avec les dépendances du jeu installées, `node neurogarde/verify-models.mjs` vérifie les limites, la profondeur des deux coupes et le retrait des modèles en quittant l’examen.
- `src/foot-model.js` partage l’anatomie entre la chambre et les six gestes d’Emma, de Gisèle et de Léon. Le zoom conserve le côté examiné, la teinte de peau et les lésions. Le monofilament rejoint un site plantaire à distance de la plaie. Changer d’angle laisse le score et le dossier intacts.
- La géométrie du pied et du mollet provient du [maillage hm08 de MakeHuman](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/3dobjs/base.obj) diffusé sous [CC0 1.0](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/LICENSE.md#c-the-license-for-the-bundled-assets). L’export avec Blender 4.3 est décrit dans `art/export-foot.py`. Il conserve uniquement le segment utile. L’adaptation de la voûte, les ongles, les signes cliniques et les animations sont propres au jeu. Cette représentation pédagogique stylisée ne sert à aucune mesure clinique.
- Lors d’un gros plan, utiliser le glissement, les flèches et la commande de recentrage. Le mode de réduction des animations présente directement le constat. La durée d’une animation ne conditionne aucune décision.

## Développement

Le fichier compilé et les ressources sont inclus. La compilation normale de l’app ne nécessite aucune installation supplémentaire. Pour modifier la scène ou le contenu, travailler dans le sous-dossier `neurogarde`.

- `src/boot.js` ouvre le programme de 30 jours dans `src/sprint.js`. Les situations sont dans `src/circuit.js` et `src/annals.js`, les événements dans `src/suite.js` et les présentations dans `src/armoire.js`.
- `src/ward.js` dessine la chambre et le patient avec Three.js ou le moteur logiciel de secours. Les mouvements du défi, les énoncés et le calcul des résultats sont dans `src/signs.js`.
- `src/main.js` gère les choix, la progression, les fiches et les quiz.
- `src/data.js` référence les formes, indications, doses, précautions, exercices et liens RCP.
- `src/targets.js` contient les schémas animés et les explications.
- `src/cases.js` contient les patients, les constantes, les étapes et les décisions.
- `src/practical.js` contient les appels, les indices et les corrigés.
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

## Vérifications navigateur

Depuis la racine, servir la compilation complète en local uniquement avec `python3 -m http.server 4174 --bind 127.0.0.1 --directory dist`. Les scripts suivants utilisent Playwright, avec Chromium fourni par `CHROMIUM` ou installé dans `/usr/bin/chromium`. Chaque test ouvre un profil isolé. Le dépôt doit conserver l’objet Git `9c290e1` pour le test de migration.

```sh
node neurogarde/verify.mjs
node tests/neurogarde-browser.cjs
CPU=1 node tests/neurogarde-browser.cjs
node tests/neurogarde-layout.cjs
node tests/neurogarde-scenes.cjs
node tests/neurogarde-retry.cjs
LEGACY_WORKER=1 node tests/neurogarde-upgrade.cjs
```

Pour l’ancienne édition personnelle 314, définir `PREVIOUS_DIR` sur sa copie locale. Le manifeste attendu se trouve dans le dossier parent. Le test ouvre alors la route `actualiser.html` de l’édition personnelle. Sans ce paramètre, le test de migration joue une garde avec la version 311, ferme le navigateur et reprend l’examen sur la version qui répond à `APP_URL`. Il vérifie l’empreinte des octets de `game.js` reçus, même après deux rechargements hors ligne. Le test de disposition couvre les dix étapes dans dix formats. Celui des gestes communs prépare uniquement ses propres états d’entrée pour vérifier les repères des autres cas.

Pour tester une édition privée isolée, employer `APP_URL` avec l’adresse locale du serveur, `PREVIEW=1` pour les liens externes et laisser `LEGACY_WORKER` absent. L’ancien cache général reste alors hors du test. Le site GitHub et chaque aperçu ont des stockages distincts.
