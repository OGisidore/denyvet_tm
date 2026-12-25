# Parcours au scroll : la route en géométrie

Date : 2026-12-25
État : en attente d'approbation

## Intention

Le hero de Denyvet montre un échangeur autoroutier de nuit, vu du ciel. La
page doit transformer cette image en trajet : le visiteur descend sur la
route, roule, arrive à une intersection, et choisit une voie. Chaque étape
du trajet porte un produit.

Le pourquoi : Denyvet édite trois produits sans lien apparent. L'échangeur
donne à cette gamme une forme lisible en une seconde. Les habitudes portent
le reste ; ensuite on choisit où s'appliquer.

## Ce que raconte le trajet

Décidé avec le propriétaire du projet.

| Section | Produit | Place sur la route |
|---|---|---|
| 1 — hero | — | tout l'échangeur, vu d'en haut |
| 2 | Appli mobile de gestion du quotidien et d'installation d'habitudes | **le tronc** : la route qu'on refait tous les jours |
| 3 | Appli de productivité pilotée par l'IA, gratuite. Comme Jira, mais l'IA porte la communication et les relances sur les tâches | **la voie de droite** |
| 4 | Révision en direct avec d'autres, avec demande d'aide pendant la session. Contre l'isolement. Chaque aide apportée rapporte des points monétisables | **la voie de gauche** |

Le produit 1 n'est pas une destination : c'est la route elle-même. C'est ce
qui permet à un échangeur à deux bretelles de porter trois produits sans
qu'on invente une troisième sortie.

## Objectifs

- La caméra parcourt réellement la route : descente, trajet, arrêt à
  l'intersection, puis engagement dans une bretelle.
- Le scroll pilote la progression de bout en bout, sans à-coups.
- La trajectoire reste modifiable après coup, sans rendu à refaire.
- Le texte des sections reste lisible et sélectionnable en permanence.
- La page reste utilisable sans WebGL et sans animation.

## Non-objectifs

- Le réalisme photographique : feuillage, brouillard volumétrique, flou de
  profondeur. On vise une lecture graphique et nocturne, pas une photo.
- Une conduite libre ou interactive. Le trajet est sur rails ; seul l'avancement
  appartient au visiteur.
- Toute simulation : pas de physique, pas de trafic réel, pas de collisions.

## Contre-objectifs

Ce qui ferait échouer le projet même s'il fonctionne techniquement.

- Une page qui capture le scroll et qu'on ne peut pas traverser rapidement.
- Un mouvement de caméra qui donne la nausée. Les travellings avant longs et
  les rotations rapides sont les deux causes connues.
- Du contenu qui disparaît si la 3D ne se charge pas.
- Une scène qui fait chauffer les machines modestes.

## Contraintes

- La photo fournie fait 1672 x 941 px. Sur un écran retina courant, le
  canevas fait 2880 x 1720 : **elle est donc déjà agrandie 1,83x pour remplir
  le cadre**, au-delà du 1:1. Elle n'a aucune marge de zoom, et toute poussée
  de caméra la dégrade immédiatement. Elle ne peut pas porter de mouvement.
- Elle **reste néanmoins le hero**, intacte, à la demande du propriétaire.
  Le trajet est un second plan, raccordé au premier (voir Le raccord).
- Next.js 16.5.3 avec `cacheComponents`. La scène est un composant client.
- three.js 0.188 est déjà en place, avec `UnrealBloomPass` réglé et
  fonctionnel. Le bloom est réutilisé tel quel.
- `lenis`, `locomotive-scroll`, `motion` et `@gsap/react` sont installés mais
  **aucun n'est importé**. `gsap` lui-même est absent, ce qui rend
  `@gsap/react` inopérant.
- Le projet a une règle permanente : le propriétaire corrige le code en
  parallèle, ses corrections priment et ne doivent jamais être annulées.

## Approches considérées

### A — Vidéo pré-rendue scrubbée au scroll

Ce que fait le site de référence. Son fichier est
`autopilot_scrollSeq_desktop_noZoom_SCRUB-720p-g4-48fps.webm`, piloté par
`ScrollTrigger` en mode `scrub`, `video.currentTime` et
`requestVideoFrameCallback`. Le `g4` est un GOP de 4 images : presque chaque
frame est une clé, sans quoi le scrub avance par à-coups.

Qualité photographique maximale. En échange : plusieurs mégaoctets, un second
fichier pour Safari, un scrub capricieux sur iOS, et surtout **une trajectoire
cuite** — chaque ajustement d'angle coûte un rendu complet. Demande aussi
qu'un tiers produise la vidéo.

### B — La route reconstruite en géométrie — **retenue**

On rebâtit l'échangeur en three.js. La caméra suit une courbe pilotée par le
scroll.

Retenue pour deux raisons. D'abord le brief demande à la caméra de *choisir*
une voie : c'est une décision de caméra en 3D, et c'est la seule approche où
cette décision reste une ligne de code. Ensuite la plaque est déjà noire à
95 % avec des lignes lumineuses — l'écart entre la photo et sa reconstruction
est ici bien plus faible qu'il ne le serait sur un visage ou un paysage, et
le bloom en place fait déjà ce travail à l'écran.

### C — Séquence d'images scrubbée — écartée

Entre 100 et 200 images, méthode employée par Apple. Meilleur positionnement
que la vidéo, aucun souci de codec. Écartée pour la charge utile : 10 à 20 Mo,
soit plus cher que la vidéo pour un résultat équivalent.

### D — Déplacement 2.5D sur la photo — écartée

Depth map et parallaxe sur la plaque existante. Permet un léger travelling
avant, mais ne peut pas prendre une bretelle. Ne répond pas au brief.

## Le parcours de caméra

Six phases. Le découpage en six temps, et notamment la remontée aérienne
entre la section 3 et la section 4, est ma proposition : sans elle, la caméra
engagée à droite n'a aucun moyen d'atteindre la voie de gauche.

La phase P0 est la photographie. Les phases P1 à P5 sont en géométrie. Le
passage de l'une à l'autre est un raccord, décrit plus bas.

```
                 ╲                       ╱
         P5 ──→   ╲ voie gauche         ╱ voie droite   ←── P3
      section 4    ╲                   ╱     section 3
                    ╲_________________╱
                            ▲  P2 : arrêt à l'intersection
                            │
                            │  P1 : on roule sur le tronc
                            │      section 2
                            │
                            ▲  P0 : vue aérienne, hero
```

> **Révisé pendant la construction.** Le propriétaire a demandé de rester dans
> le véhicule : plus de survol, et aucun retour sur une autre voie. Les phases
> P4 et P5 ci-dessous sont remplacées par un second feu puis une continuation
> de la même route. La voie de gauche reste construite, mais n'est jamais
> empruntée : elle existe pour que la fourche se lise comme une fourche.

| Phase | Ce qu'on voit | Ce qui est à l'écran |
|---|---|---|
| P0 | **La photographie**, intacte : vue aérienne, bloom, pulsation, grain | Hero : titre, wordmark |
| P1 | Descente au niveau du bitume, le trajet commence | Section 2 — habitudes |
| P2 | Ralentissement puis arrêt au cœur de l'intersection | Temps de respiration |
| P3 | Engagement et trajet sur la bretelle de droite | Section 3 — productivité IA |
| P4 | Remontée, survol de l'échangeur | Temps de respiration |
| P5 | Descente sur la bretelle de gauche, trajet | Section 4 — révision |

Les deux temps de respiration ne sont pas décoratifs : ils donnent au visiteur
un moment où rien ne bouge beaucoup, ce qui réduit nettement l'inconfort des
travellings longs.

## Le raccord

La photo ne peut pas se transformer en géométrie, et elle ne peut pas zoomer.
On ne tente donc ni l'un ni l'autre : on coupe, comme au cinéma.

Le raccord se fait sur **les traînées orange**, qui existent dans les deux
plans — dans la photo comme lumière au sodium, dans la géométrie comme
glissières émissives.

Au premier geste de scroll :

1. La photo s'assombrit, mais ses traînées tiennent : ce sont les pixels les
   plus chauds, les derniers que le bloom relâche.
2. Au même instant, les glissières 3D montent en intensité, positionnées pour
   tomber là où les traînées de la photo se trouvaient à l'écran.
3. Quand la photo a fini de disparaître, la caméra est déjà en mouvement.

C'est un raccord sur le mouvement et sur la lumière, les deux procédés qui
masquent le mieux une coupe. Il ne demande aucune ressource supplémentaire :
la photo et la géométrie coexistent quelques dixièmes de seconde dans la même
scène, l'une en fondu descendant, l'autre en fondu montant.

Le calage des glissières sur les traînées de la photo se fait à l'œil, une
fois pour toutes, à la résolution de référence. C'est le seul réglage délicat
du projet.

## Conception technique

### Géométrie

- Trois `CatmullRomCurve3` : le tronc, la bretelle gauche, la bretelle droite.
  Les deux bretelles partent du dernier point du tronc, donc la jonction est
  continue par construction.
- Le bitume est un ruban : on échantillonne la courbe, et pour chaque point on
  calcule la tangente puis le vecteur latéral, et on émet deux sommets. Un
  `BufferGeometry` en bande de triangles.
- Les marquages au sol sont **tracés par le shader** à partir des UV du ruban :
  `u` en travers, `v` le long. Ligne centrale discontinue, lignes de rive
  pleines. Net à n'importe quel zoom, aucune texture — c'est l'avantage propre
  de cette approche.
- Les glissières lumineuses sont deux rubans fins décalés sur les côtés, en
  matériau émissif. **C'est ce qui éclôt dans le bloom.**
- Lampadaires et véhicules : `InstancedMesh`, répartis le long des courbes.
  Les phares et feux arrière sont de petits quads émissifs.
- `FogExp2` noir. C'est le brouillard qui donne la profondeur et qui fait que
  la route se perd au loin, comme sur la photo.

### Couleur

L'orange des glissières reprend `#FF9B18`, l'orange exact du `LogoMark`. Mon
choix : sur la photo, la lumière au sodium et la marque ont déjà la même
teinte, et le hero actuel montre que la coïncidence fonctionne.

### Pilotage par le scroll

Mon choix, et il retire des dépendances plutôt qu'il n'en ajoute :

- L'épinglage se fait en **CSS `position: sticky`**, sans JavaScript.
- La progression se lit chaque frame avec `getBoundingClientRect()` sur le
  conteneur épinglé, **dans la boucle `requestAnimationFrame` qui existe déjà**
  dans la scène.
- **`gsap` et `ScrollTrigger` ne sont donc pas nécessaires.** `@gsap/react`
  et `locomotive-scroll` sont à retirer.
- `lenis` est conservé pour adoucir le scroll natif. Il est le plus léger des
  deux et reste maintenu ; `sticky` et le calcul de rectangle continuent de
  fonctionner avec lui.

La caméra se place par `curve.getPointAt(t)` et vise `getPointAt(t + avance)`.
À l'intersection, on change simplement de courbe active.

### Structure de la page

Mes choix, parce que le document ne pouvait pas se planifier sans eux.

- Un conteneur haut unique porte les six phases. Le canevas est en `sticky`,
  plein écran, et reste collé pendant toute la traversée.
- Le texte de chaque section vit dans son propre élément `<section>` avec un
  titre de niveau correct, superposé au canevas. Les sections se fondent l'une
  dans l'autre au fil des phases plutôt que de défiler. Le plan du document
  reste donc normal pour un lecteur d'écran, et le texte reste sélectionnable.
- La phase P4 — la remontée entre la bretelle droite et la bretelle gauche —
  utilise une quatrième courbe de transfert, employée seulement là. Elle part
  de la fin de la bretelle droite, passe par un point haut au-dessus de
  l'échangeur, et rejoint le début de la bretelle gauche.
- Après P5 le conteneur se décolle et la page reprend son défilement normal.
- La progression étant calculée depuis la position de scroll, arriver
  directement sur une ancre place la caméra à la bonne phase sans traitement
  particulier.

### Mobile

Mon choix : le même trajet, avec une scène allégée — moins de lampadaires et
de véhicules, bloom à résolution réduite, champ de vision plus large pour
compenser le format vertical. Si la fréquence d'images ne tient pas, la page
bascule sur les fondus entre poses fixes décrits ci-dessous, qui existent déjà
pour l'animation réduite.

### Dégradés et secours

- **`prefers-reduced-motion`** : le survol est remplacé par des fondus entre
  des poses fixes, une par section. Le contenu et l'ordre sont identiques.
- **Sans WebGL** : la scène se retire en silence. Les sections gardent leur
  fond sombre et restent entièrement lisibles. C'est déjà le comportement
  actuel.
- **Machines modestes** : la passe de bloom est la plus coûteuse. Sa résolution
  est réduite sous un seuil de performance mesuré, avant de toucher au reste.
- La boucle se met en pause hors écran et onglet caché. Déjà en place.

## Ce qui reste au constructeur

- Les points de contrôle exacts des trois courbes, calés à l'œil sur la photo.
- Le calage des glissières sur les traînées de la photo, au moment du raccord.
- L'espacement des lampadaires et la densité du trafic.
- Les bornes de scroll de chaque phase, à régler au ressenti.

Le texte des sections 2, 3 et 4 **est écrit par le propriétaire du projet**,
conformément à ce qui a été décidé plus tôt dans le projet. Ce n'est pas une
décision de constructeur.
