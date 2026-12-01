# 005 — « Réduire les animations » : retirer le mouvement, garder le retour visuel

- **Status**: DONE
- **Commit**: e78248a
- **Severity**: MEDIUM
- **Category**: Accessibility (prefers-reduced-motion)
- **Estimated scope**: 2 fichiers (`redline/css/style.css`, `redline/js/app.js`), ~30 lignes
- **Dépend de** : plans 001, 003 et 004 (à exécuter en dernier)

## Problem

Deux défauts opposés :

1. **Le CSS coupe tout.** Le bloc actuel supprime toutes les animations et transitions du site, y compris les fondus de couleur et l'enfoncement au clic, qui aident à comprendre ce qui se passe. « Réduire les animations » signifie moins de mouvement, pas zéro retour visuel.
2. **Le JS ne coupe pas ce qu'il faut.** L'égaliseur de la page détail continue de sauter pendant la lecture (c'est du mouvement pur, en continu), car `animateEq` ne lit pas le réglage. `reduceMotion` est lu une seule fois au chargement, donc changer le réglage pendant la visite n'a aucun effet.

```css
/* redline/css/style.css:425-428 — actuel */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
  html { scroll-behavior: auto; }
}
```

```js
// redline/js/app.js:23 — actuel
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
```

```js
// redline/js/app.js:86-89 — actuel
function startSlides() {
  clearInterval(slideTimer);
  if (!reduceMotion) slideTimer = setInterval(() => renderSlide((slideIndex + 1) % HERO_SLIDES.length), 6000);
}
```

```js
// redline/js/app.js — animateEq, après le plan 001 (la condition n'a pas changé)
function animateEq(now) {
  if (player.playing && !$("#view-detail").hidden) {
```

## Target

Règle de décision appliquée :
- **Retirer** : les glissements et le flou des entrées, les déplacements au survol, le scintillement des squelettes, l'égaliseur qui saute, le carrousel automatique (déjà fait).
- **Garder** : les fondus d'opacité (entrées raccourcies à un fondu de 200 ms), les changements de couleur, et l'enfoncement au clic (`scale: .97`, minuscule et sur place : c'est un retour d'action, pas un déplacement).
- **Garder** : la barre de progression du lecteur, qui est de l'information.

```css
/* target — supprimer le bloc des lignes 425-428, puis ajouter à la TOUTE FIN du fichier */

/* « Réduire les animations » : on retire le mouvement (glissements, flou, survols
   qui bougent, scintillement) mais on garde les fondus, les couleurs et le clic. */
@keyframes fadeIn { from { opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }

  .slide,
  .detail .big-title,
  .player { animation: fadeIn 200ms ease-out; }

  .skeleton { animation: none; }
  .skip-link { transition: none; }

  .dots button:hover { scale: none; }
  .card:hover,
  .sugg button:hover { translate: none; }
  .tracks li button:hover { padding-left: 0; }
  .progress:hover .progress__knob { transform: translate(-50%, -50%); }
}
```

```js
// target — redline/js/app.js:23
const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
const reduceMotion = () => motionQuery.matches;
```

```js
// target — startSlides
function startSlides() {
  clearInterval(slideTimer);
  if (!reduceMotion()) slideTimer = setInterval(() => renderSlide((slideIndex + 1) % HERO_SLIDES.length), 6000);
}
/* Si le réglage change pendant la visite, on relance (ou on arrête) le carrousel */
motionQuery.addEventListener("change", () => { if (!$("#view-home").hidden) startSlides(); });
```

```js
// target — première ligne du corps de animateEq
  if (player.playing && !reduceMotion() && !$("#view-detail").hidden) {
```

Avec le réglage actif, les barres de l'égaliseur restent à la hauteur fixe donnée par `buildEq`.

## Repo conventions to follow

- Les blocs `@media` vont en fin de fichier avec un commentaire français au-dessus (voir le bloc « Petits écrans » et, après le plan 004, le bloc `@media (hover: hover) and (pointer: fine)`).
- Le nouveau bloc doit être placé **après** le bloc du plan 004 : à spécificité égale, la dernière règle gagne. C'est ce qui lui permet d'annuler les survols qui bougent.
- `reduceMotion` est utilisé ailleurs dans `app.js` : vérifier avec `grep -n "reduceMotion" redline/js/app.js` et transformer **chaque** usage en appel de fonction `reduceMotion()`.

## Steps

1. Vérifier les dépendances : `grep -n "@media (hover: hover)" redline/css/style.css` renvoie une ligne (plan 004 fait) et `grep -n "b.cur" redline/js/app.js` renvoie des lignes (plan 001 fait). Sinon, STOP.
2. `redline/css/style.css` : supprimer le bloc `@media (prefers-reduced-motion: reduce)` des lignes 425-428.
3. `redline/css/style.css` : ajouter le bloc CSS de la Target (`@keyframes fadeIn` + `@media`) à la toute fin du fichier, après le bloc du plan 004.
4. `redline/js/app.js:23` : remplacer la ligne `const reduceMotion = ...matches;` par les deux lignes `motionQuery` / `reduceMotion` de la Target.
5. `redline/js/app.js`, `startSlides` : `if (!reduceMotion)` → `if (!reduceMotion())`, puis ajouter la ligne `motionQuery.addEventListener(...)` juste après la fonction.
6. `redline/js/app.js`, `animateEq` : ajouter `!reduceMotion() &&` dans la condition comme dans la Target.
7. `grep -n "reduceMotion" redline/js/app.js` : chaque usage hors de sa déclaration doit être `reduceMotion()` avec parenthèses.

## Boundaries

- Ne pas toucher aux valeurs des transitions et des `:active` (plan 003) ni aux règles de survol en dehors du bloc reduced-motion.
- Ne pas désactiver la barre de progression ni le minuteur du lecteur.
- Ne pas utiliser `!important` ni de sélecteur universel `*`.
- Si le code ne correspond pas à l'état décrit, STOP et signaler.

## Verification

- **Mécanique** : lancer le site avec le serveur local (`powershell -ExecutionPolicy Bypass -File redline/static-server.ps1 -Port 8081`, ouvrir `http://localhost:8081`). Console sans erreur.
- **Feel check**, DevTools > Rendering > « Emulate CSS media feature prefers-reduced-motion: reduce » :
  - Accueil : le grand titre apparaît en fondu court, sans glisser ni flouter. Le carrousel ne change plus tout seul.
  - Les squelettes (visibles un instant au chargement) ne scintillent plus.
  - Survol d'une carte / d'une suggestion : la couleur de bordure change, mais rien ne bouge.
  - Clic maintenu sur une suggestion ou un bouton du lecteur : le léger enfoncement est toujours là.
  - Ouvrir une playlist et lancer un morceau : le titre apparaît en fondu, **l'égaliseur reste immobile**, la barre de progression avance normalement.
  - Désactiver l'émulation sans recharger : l'égaliseur se remet à bouger, et le carrousel repart sur l'accueil.
  - Avec l'émulation désactivée, tout se comporte comme avant ce plan.
- **Done when** : plus aucun `animation: none !important` / `transition: none !important` dans `style.css`, et les vérifications ci-dessus passent.
