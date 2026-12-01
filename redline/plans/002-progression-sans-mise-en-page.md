# 002 — Barre de progression du lecteur en `scaleX` / `translate`

- **Status**: DONE
- **Commit**: e78248a
- **Severity**: HIGH
- **Category**: Performance
- **Estimated scope**: 2 fichiers (`redline/css/style.css`, `redline/js/app.js`), ~15 lignes

## Problem

Pendant la lecture, `player.tick()` appelle `renderTime()` à chaque image (boucle `requestAnimationFrame`, `redline/js/app.js:336`). `renderTime()` écrit `width` sur le remplissage et `left` sur le curseur : deux propriétés de mise en page, recalculées 60 fois par seconde tant que la musique joue, sur toutes les pages.

```js
// redline/js/app.js:321-327 — actuel
renderTime() {
  const pct = (this.pos / this.track.secs) * 100;
  el.fill.style.width = `${pct}%`;
  el.knob.style.left = `${pct}%`;
  el.cur.textContent = toTime(this.pos);
  el.bar.setAttribute("aria-valuenow", Math.round(pct));
}
```

```css
/* redline/css/style.css:405-418 — actuel */
.progress__fill {
  position: absolute; left: 0; top: 50%; height: 2px; width: 0;
  background: var(--red); box-shadow: 0 0 8px var(--glow);
  transform: translateY(-50%);
}
.progress__knob {
  position: absolute; top: 50%; left: 0;
  width: 12px; height: 12px; border-radius: 50%;
  background: var(--cream);
  transform: translate(-50%, -50%);
  box-shadow: 0 0 10px var(--glow);
  transition: transform .15s;
}
.progress:hover .progress__knob { transform: translate(-50%, -50%) scale(1.25); }
```

## Target

- Le remplissage fait toute la largeur et on le réduit avec `scaleX(ratio)` depuis la gauche.
- Le curseur reste centré par son `transform` CSS (qui garde le grossissement au survol) et il est **déplacé avec la propriété individuelle `translate`** en pixels. On ne peut pas écrire `transform` en ligne sur le curseur : le style en ligne écraserait le `scale(1.25)` du survol. La propriété `translate` s'applique en plus du `transform`, après lui, donc le grossissement reste centré sur le curseur.
- La largeur de la barre en pixels est mise en cache avec un `ResizeObserver` : on ne la mesure pas à chaque image (sinon lecture de mise en page forcée).

```css
/* target — redline/css/style.css */
.progress__fill {
  position: absolute; left: 0; top: 50%; height: 2px; width: 100%;
  background: var(--red); box-shadow: 0 0 8px var(--glow);
  transform: translateY(-50%) scaleX(0);
  transform-origin: left center;
}
```

`.progress__knob` et `.progress:hover .progress__knob` ne changent **pas**.

```js
// target — redline/js/app.js, juste après la déclaration de `const el = { ... };` (ligne 275)
/* Largeur de la barre gardée en mémoire : on ne la mesure pas à chaque image */
let barWidth = 0;
new ResizeObserver(([entry]) => {
  barWidth = entry.contentRect.width;
  if (player.track) player.renderTime();
}).observe(el.bar);
```

```js
// target — redline/js/app.js, renderTime
renderTime() {
  const ratio = Math.min(1, this.pos / this.track.secs);
  el.fill.style.transform = `translateY(-50%) scaleX(${ratio.toFixed(4)})`;
  el.knob.style.translate = `${(ratio * barWidth).toFixed(1)}px 0`;
  el.cur.textContent = toTime(this.pos);
  el.bar.setAttribute("aria-valuenow", Math.round(ratio * 100));
}
```

Attention : le `ResizeObserver` utilise `player`, qui est déclaré juste après avec `const player = {...}`. Le rappel du `ResizeObserver` s'exécute plus tard (pas pendant la déclaration), donc c'est sûr, mais la variable `barWidth` doit être déclarée **avant** `const player` pour que `renderTime` y ait accès.

## Repo conventions to follow

- CSS pur, JS sans bibliothèque. Le repo utilise déjà `ResizeObserver` : `redline/js/app.js` (`new ResizeObserver(fitAll).observe(document.body);`, section « TITRES AJUSTÉS »). Imiter ce style.
- Commentaires en français, une ligne au-dessus du bloc.

## Steps

1. `redline/css/style.css`, règle `.progress__fill` (lignes 405-409) : `width: 0;` devient `width: 100%;`, `transform: translateY(-50%);` devient `transform: translateY(-50%) scaleX(0);`, ajouter `transform-origin: left center;`. Ne pas toucher à `.progress__knob`.
2. `redline/js/app.js`, après le bloc `const el = { ... };` (se termine ligne 275) et avant `const player = {` : insérer le bloc `barWidth` + `ResizeObserver` de la Target.
3. `redline/js/app.js`, méthode `renderTime()` (lignes 321-327) : remplacer par la version Target.

## Boundaries

- Ne pas modifier le HTML du lecteur ni les autres méthodes de `player`.
- Ne pas modifier les gestionnaires `pointerdown` / `keydown` de la barre (ils appellent `player.seek()`, qui appelle `renderTime()` : ils continueront de marcher).
- Ne pas toucher à `.progress__knob` ni à `.progress:hover .progress__knob` (le survol est traité par le plan 004).
- Pas de dépendance, pas de build.
- Si le code trouvé ne correspond pas aux extraits (dérive depuis e78248a), STOP et signaler.

## Verification

- **Mécanique** : lancer le site avec le serveur local (`powershell -ExecutionPolicy Bypass -File redline/static-server.ps1 -Port 8081`, ouvrir `http://localhost:8081`). Console sans erreur.
- **Feel check** : lancer un morceau depuis les suggestions.
  - Le trait rouge avance depuis la gauche et le rond crème reste exactement sur le bout du trait, du début à la fin.
  - Cliquer au milieu de la barre et glisser : le trait et le rond suivent le doigt / la souris sans décalage.
  - Survoler la barre : le rond grossit (×1.25) **sur place**, sans sauter vers la droite.
  - Redimensionner la fenêtre pendant la lecture (ou passer en vue mobile dans DevTools) : le rond reste sur le bout du trait.
  - Le halo rouge du trait reste correct au tout début (ratio proche de 0).
  - DevTools > Performance : 5 s de lecture sur l'accueil, plus de « Layout » répété à chaque image dû au lecteur.
- **Done when** : `grep -n "style.width\|style.left" redline/js/app.js` ne renvoie plus rien et les vérifications ci-dessus passent.
