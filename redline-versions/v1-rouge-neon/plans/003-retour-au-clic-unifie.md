# 003 — Un retour au clic fiable et unifié (jetons + propriétés individuelles)

- **Status**: DONE
- **Commit**: e78248a
- **Severity**: HIGH
- **Category**: Physicality & origin (press feedback) + Easing & duration
- **Estimated scope**: 1 fichier (`redline/css/style.css`), ~30 lignes

## Problem

L'enfoncement au clic (`:active`) est cassé de trois façons sur les éléments les plus cliqués :

1. **Pas de transition sur `transform`** : les morceaux de la page détail et le bouton « Écouter » s'enfoncent et se relâchent instantanément, sans aucune douceur.
2. **Trop lent sur les cartes** : la carte réutilise la courbe d'entrée sur 300 ms, donc l'enfoncement est mou. La cible pour un retour au clic est 100 à 160 ms.
3. **Collision sur les suggestions** : le survol fait `transform: translateX(3px)` et le clic fait `transform: scale(.96)`. Les deux écrivent la même propriété, donc au clic le décalage du survol disparaît et la ligne **saute de 3 px vers la gauche** en même temps qu'elle rétrécit.

```css
/* redline/css/style.css:130-139 — actuel (bouton « Écouter ») */
.slide__cta {
  /* ... */
  transition: background .2s;
}
.slide__cta:hover { background: var(--red); }
```

```css
/* redline/css/style.css:152-159 — actuel (points du carrousel) */
.dots button {
  /* ... */
  transition: background .2s, border-color .2s, transform .2s;
}
.dots button[aria-selected="true"] { background: transparent; }
.dots button:hover { transform: scale(1.15); border-color: var(--red); }
```

```css
/* redline/css/style.css:186-195 — actuel (suggestions) */
.sugg button {
  /* ... */
  transition: border-color .2s, background .2s, transform .2s;
}
.sugg button:hover { border-color: var(--red); background: rgba(255, 42, 64, .08); }
```

```css
/* redline/css/style.css:241-254 — actuel (cartes) */
.card {
  /* ... */
  transition: transform .3s cubic-bezier(.2, .8, .2, 1), border-color .2s, box-shadow .3s;
}
.card:hover { transform: translateY(-4px); border-color: var(--red); box-shadow: 0 12px 32px rgba(255, 42, 64, .22); }
```

```css
/* redline/css/style.css:330-336 — actuel (morceaux, page détail) */
.tracks li button {
  /* ... */
  transition: color .2s, padding .25s;
}
```

```css
/* redline/css/style.css:381-386 — actuel (boutons du lecteur) */
.player__ctrl button {
  /* ... */
  transition: background .2s, transform .15s;
}
```

```css
/* redline/css/style.css:474-481 — actuel */
/* Retour au clic : léger enfoncement, comme un vrai bouton */
.sugg button:active,
.tracks li button:active,
.slide__cta:active,
.dots button:active,
.player__ctrl button:active { transform: scale(.96); }
.card:active { transform: translateY(-2px) scale(.98); }
.sugg button:hover { transform: translateX(3px); }
```

## Target

- Deux jetons dans `:root` : `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);` (ease-out fort pour l'UI) et `--dur-press: 160ms;`.
- Survol et clic utilisent les **propriétés individuelles** `translate` et `scale` au lieu de `transform`. Elles se combinent au lieu de s'écraser, donc le décalage du survol reste pendant le clic.
- Enfoncement : `scale: .97` partout (`.98` sur les cartes, plus grandes), en `var(--dur-press) var(--ease-out)`.
- Soulèvement des cartes au survol : `translate: 0 -4px` en `200ms var(--ease-out)`.

```css
/* target — ajouter dans :root, après --player-h */
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --dur-press: 160ms;
```

```css
/* target — transitions */
.slide__cta   { transition: background .2s, scale var(--dur-press) var(--ease-out); }
.dots button  { transition: background .2s, border-color .2s, scale var(--dur-press) var(--ease-out); }
.sugg button  { transition: border-color .2s, background .2s, translate var(--dur-press) var(--ease-out), scale var(--dur-press) var(--ease-out); }
.card         { transition: translate 200ms var(--ease-out), scale var(--dur-press) var(--ease-out), border-color .2s, box-shadow .3s; }
.tracks li button { transition: color .2s, padding .25s, scale var(--dur-press) var(--ease-out); }
.player__ctrl button { transition: background .2s, scale var(--dur-press) var(--ease-out); }
```

```css
/* target — survols qui bougent */
.dots button:hover { scale: 1.15; border-color: var(--red); }
.card:hover { translate: 0 -4px; border-color: var(--red); box-shadow: 0 12px 32px rgba(255, 42, 64, .22); }
.sugg button:hover { translate: 3px 0; }
```

```css
/* target — remplace le bloc des lignes 474-481 */
/* Retour au clic : léger enfoncement, comme un vrai bouton.
   On utilise scale/translate (propriétés individuelles) pour ne pas écraser le survol. */
.sugg button:active,
.tracks li button:active,
.slide__cta:active,
.dots button:active,
.player__ctrl button:active { scale: .97; }
.card:active { scale: .98; }
```

## Repo conventions to follow

- Les variables vivent dans le bloc `:root` en haut de `redline/css/style.css` (lignes 6-25), groupées par thème avec une ligne vide entre les groupes. Ajouter les deux jetons dans un nouveau groupe après `--player-h: 96px;` :
  ```css
    --player-h: 96px;

    --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
    --dur-press: 160ms;
  ```
- Garder les durées existantes non liées au clic (`.2s` pour les couleurs) telles quelles.

## Steps

1. `:root` (lignes 6-25) : ajouter `--ease-out` et `--dur-press` comme ci-dessus.
2. `.slide__cta` (ligne 137) : `transition: background .2s;` → `transition: background .2s, scale var(--dur-press) var(--ease-out);`
3. `.dots button` (ligne 156) : `transition: background .2s, border-color .2s, transform .2s;` → `transition: background .2s, border-color .2s, scale var(--dur-press) var(--ease-out);`
4. `.dots button:hover` (ligne 159) : `transform: scale(1.15);` → `scale: 1.15;` (garder `border-color: var(--red);`).
5. `.sugg button` (ligne 193) : remplacer la ligne `transition` par celle de la Target.
6. `.card` (ligne 252) : remplacer la ligne `transition` par celle de la Target.
7. `.card:hover` (ligne 254) : `transform: translateY(-4px);` → `translate: 0 -4px;` (garder `border-color` et `box-shadow`).
8. `.tracks li button` (ligne 335) : `transition: color .2s, padding .25s;` → `transition: color .2s, padding .25s, scale var(--dur-press) var(--ease-out);`
9. `.player__ctrl button` (ligne 385) : `transition: background .2s, transform .15s;` → `transition: background .2s, scale var(--dur-press) var(--ease-out);`
10. Bloc « Retour au clic » (lignes 474-481) : le remplacer entièrement par le bloc Target. La ligne `.sugg button:hover { transform: translateX(3px); }` devient `.sugg button:hover { translate: 3px 0; }` et reste juste après ce bloc.

## Boundaries

- Ne pas toucher au `padding-left` du survol des morceaux (`.tracks li button:hover`, ligne 339) : hors périmètre.
- Ne pas toucher à `.slide`, `@keyframes slideIn`, `.player` / `playerIn`, `.progress__knob` ni `.skip-link` : leurs `transform` restent.
- Ne pas envelopper les survols dans `@media (hover: hover)` : c'est le plan 004, qui s'exécute après celui-ci.
- Ne pas modifier le bloc `@media (prefers-reduced-motion: reduce)` : c'est le plan 005.
- Si le code trouvé ne correspond pas aux extraits (dérive depuis e78248a), STOP et signaler.

## Verification

- **Mécanique** : lancer le site avec le serveur local (`powershell -ExecutionPolicy Bypass -File redline/static-server.ps1 -Port 8081`, ouvrir `http://localhost:8081`). Console sans erreur. `grep -n "transform: scale(.96)\|transform: translateX(3px)\|transform: translateY(-4px)" redline/css/style.css` ne renvoie plus rien.
- **Feel check** (souris, puis vue mobile DevTools) :
  - Suggestion : survoler (la ligne glisse de 3 px à droite), puis maintenir le clic : elle rétrécit légèrement **sans revenir à gauche**. Relâcher : elle revient doucement, sans saut.
  - Morceau (page détail) : maintenir le clic, le morceau s'enfonce en douceur (avant : instantané).
  - Bouton « Écouter » (3ᵉ slide du carrousel) : même enfoncement doux.
  - Carte playlist : au survol elle monte de 4 px ; au clic maintenu elle s'enfonce en environ 160 ms, nettement plus vif qu'avant.
  - Boutons précédent / pause / suivant du lecteur : enfoncement doux et rapide.
  - DevTools > Animations, vitesse 10 % : l'enfoncement démarre vite puis ralentit (ease-out), jamais l'inverse.
- **Done when** : tous les éléments listés ont une transition sur `scale` en `var(--dur-press) var(--ease-out)`, et plus aucun `transform` n'est utilisé pour le survol ou le clic de ces éléments.
