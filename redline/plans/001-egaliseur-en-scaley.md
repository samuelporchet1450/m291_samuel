# 001 — Animer l'égaliseur avec `transform: scaleY()` au lieu de `height`

- **Status**: DONE
- **Commit**: e78248a
- **Severity**: HIGH
- **Category**: Performance
- **Estimated scope**: 2 fichiers (`redline/css/style.css`, `redline/js/app.js`), ~15 lignes

## Problem

Sur la page détail (playlist ou artiste), l'égaliseur de 48 barres tourne en continu pendant toute la lecture. Chaque image, la boucle JS écrit `style.height` sur chacune des 48 barres. `height` déclenche mise en page + peinture + composition, 48 fois par image, sans interruption tant que la musique joue.

En plus, la règle CSS met une `transition: height .12s linear` sur ces barres : la boucle JS change la valeur à chaque image, donc la transition est relancée 60 fois par seconde et se bat avec le JS. La propriété `transform-origin: bottom` est déjà présente (l'intention était `scaleY`) mais ne sert à rien aujourd'hui.

```css
/* redline/css/style.css:319-327 — actuel */
.eq i {
  flex: 1;
  height: 30%;
  background: linear-gradient(to top, #e0243a, var(--salmon));
  border-radius: 1px;
  box-shadow: 0 0 14px rgba(255, 42, 64, .35);
  transform-origin: bottom;
  transition: height .12s linear;
}
```

```js
// redline/js/app.js:194-202 — actuel
function buildEq(seed) {
  const r = seeded(seed);
  $("#detail-eq").innerHTML = Array.from({ length: EQ_BARS }, () => "<i></i>").join("");
  eqBars = [...$("#detail-eq").children].map((el) => {
    const base = 28 + r() * 62;
    el.style.height = `${base}%`;
    return { el, base, phase: r() * Math.PI * 2, speed: 1.5 + r() * 3 };
  });
}
```

```js
// redline/js/app.js:242-252 — actuel
/* Égaliseur : bouge quand ça joue, reste figé sinon */
function animateEq(now) {
  if (player.playing && !$("#view-detail").hidden) {
    const t = now / 1000;
    for (const b of eqBars) {
      const v = b.base * (0.55 + 0.45 * Math.abs(Math.sin(t * b.speed + b.phase))) + Math.random() * 8;
      b.el.style.height = `${Math.min(100, v)}%`;
    }
  }
  requestAnimationFrame(animateEq);
}
```

## Target

Chaque barre fait toujours 100 % de la hauteur du conteneur et on la réduit avec `scaleY()` (composé par le GPU, pas de mise en page). Le lissage que faisait la `transition` CSS est remplacé par un lissage dans le JS (interpolation linéaire vers la cible, facteur `0.25` par image), sinon le `Math.random()` ferait scintiller les barres.

```css
/* target — redline/css/style.css */
.eq i {
  flex: 1;
  height: 100%;
  background: linear-gradient(to top, #e0243a, var(--salmon));
  border-radius: 1px;
  box-shadow: 0 0 14px rgba(255, 42, 64, .35);
  transform: scaleY(.3);
  transform-origin: bottom;
  will-change: transform;
}
```

```js
// target — redline/js/app.js, buildEq
function buildEq(seed) {
  const r = seeded(seed);
  $("#detail-eq").innerHTML = Array.from({ length: EQ_BARS }, () => "<i></i>").join("");
  eqBars = [...$("#detail-eq").children].map((el) => {
    const base = 28 + r() * 62;
    el.style.transform = `scaleY(${base / 100})`;
    return { el, base, cur: base, phase: r() * Math.PI * 2, speed: 1.5 + r() * 3 };
  });
}
```

```js
// target — redline/js/app.js, animateEq
/* Égaliseur : bouge quand ça joue, reste figé sinon.
   On anime scaleY (GPU) et on lisse vers la cible pour éviter le scintillement. */
function animateEq(now) {
  if (player.playing && !$("#view-detail").hidden) {
    const t = now / 1000;
    for (const b of eqBars) {
      const target = Math.min(100, b.base * (0.55 + 0.45 * Math.abs(Math.sin(t * b.speed + b.phase))) + Math.random() * 8);
      b.cur += (target - b.cur) * 0.25;
      b.el.style.transform = `scaleY(${(b.cur / 100).toFixed(3)})`;
    }
  }
  requestAnimationFrame(animateEq);
}
```

## Repo conventions to follow

- CSS pur, JavaScript sans bibliothèque, pas de build. Commentaires en français, courts, au-dessus du bloc.
- Le code utilise des template strings pour les styles en ligne, par exemple `redline/js/app.js:199` (`el.style.height = \`${base}%\``) : garder ce style.

## Steps

1. `redline/css/style.css`, règle `.eq i` (lignes 319-327) : remplacer `height: 30%;` par `height: 100%;`, ajouter `transform: scaleY(.3);` et `will-change: transform;`, **supprimer** la ligne `transition: height .12s linear;`. Garder `transform-origin: bottom;`. Résultat exact : le bloc CSS de la section Target.
2. `redline/js/app.js`, fonction `buildEq` (lignes 194-202) : remplacer `el.style.height = \`${base}%\`;` par `el.style.transform = \`scaleY(${base / 100})\`;` et ajouter `cur: base,` dans l'objet retourné. Résultat exact : le bloc `buildEq` de la section Target.
3. `redline/js/app.js`, fonction `animateEq` (lignes 242-252) : remplacer le corps de la boucle `for` par le calcul `target` / lissage `b.cur` / `style.transform` de la section Target. Mettre à jour le commentaire au-dessus de la fonction comme dans la Target.

## Boundaries

- Ne toucher à rien d'autre que `.eq i`, `buildEq` et `animateEq`.
- Ne pas changer le nombre de barres (`EQ_BARS = 48`), ni les couleurs, ni la condition `player.playing && !$("#view-detail").hidden`.
- Ne pas ajouter la gestion de `prefers-reduced-motion` ici : c'est le plan 005.
- Pas de dépendance, pas de build.
- Si le code trouvé ne correspond pas aux extraits ci-dessus (dérive depuis le commit e78248a), STOP et signaler au lieu d'improviser.

## Verification

- **Mécanique** : lancer le site avec le serveur local (`powershell -ExecutionPolicy Bypass -File redline/static-server.ps1 -Port 8081`, puis ouvrir `http://localhost:8081`). La console doit rester sans erreur.
- **Feel check** : ouvrir une playlist (`#/playlist/red-line`), lancer un morceau.
  - Les barres bougent avec la même amplitude qu'avant, ancrées en bas, sans scintillement saccadé d'une image à l'autre.
  - Le halo rouge (`box-shadow`) des barres est écrasé verticalement quand une barre est petite : vérifier que ça reste joli à l'œil. Si ça gêne, le signaler (ne pas improviser une autre solution).
  - Pause : les barres se figent à leur hauteur courante, sans saut.
  - DevTools > Performance : enregistrer 5 s de lecture. Avant : des blocs violets « Layout » à chaque image. Après : plus de « Layout » répété causé par l'égaliseur.
  - DevTools > Rendering > « Paint flashing » : les barres ne doivent plus clignoter en vert à chaque image.
- **Done when** : `grep -n "style.height" redline/js/app.js` ne renvoie plus rien, `.eq i` n'a plus de `transition`, et l'enregistrement Performance ne montre plus de mise en page continue pendant la lecture.
