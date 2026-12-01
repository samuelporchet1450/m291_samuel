# 004 — Réserver les survols qui bougent aux appareils avec souris

- **Status**: DONE
- **Commit**: e78248a
- **Severity**: MEDIUM
- **Category**: Accessibility (hover gating)
- **Estimated scope**: 1 fichier (`redline/css/style.css`), ~20 lignes
- **Dépend de** : plan 003 (doit être fait avant)

## Problem

Plusieurs survols déplacent ou agrandissent des éléments, mais ne sont pas limités aux appareils qui ont vraiment un survol. Sur téléphone, un tap déclenche `:hover` et l'état **reste collé** jusqu'au tap suivant ailleurs : la carte touchée reste soulevée, la suggestion reste décalée, le point du carrousel reste grossi. Red Line est surtout utilisé sur mobile, donc ça se voit.

État attendu du code **après le plan 003** (les numéros de ligne peuvent avoir bougé de quelques lignes) :

```css
/* redline/css/style.css — .dots button:hover (≈ ligne 159) */
.dots button:hover { scale: 1.15; border-color: var(--red); }

/* redline/css/style.css — .card:hover (≈ ligne 254) */
.card:hover { translate: 0 -4px; border-color: var(--red); box-shadow: 0 12px 32px rgba(255, 42, 64, .22); }

/* redline/css/style.css — .tracks li button:hover (≈ ligne 339) */
.tracks li button:hover { color: var(--salmon); padding-left: 6px; }

/* redline/css/style.css — .progress:hover .progress__knob (≈ ligne 418) */
.progress:hover .progress__knob { transform: translate(-50%, -50%) scale(1.25); }

/* redline/css/style.css — bloc « Retour au clic » (≈ ligne 481) */
.sugg button:hover { translate: 3px 0; }
```

## Target

Les changements de **couleur** au survol restent pour tout le monde (ils sont inoffensifs). Seuls les **mouvements** (translate, scale, padding) passent dans un bloc `@media (hover: hover) and (pointer: fine)`.

```css
/* target — règles d'origine, sans le mouvement */
.dots button:hover { border-color: var(--red); }
.card:hover { border-color: var(--red); box-shadow: 0 12px 32px rgba(255, 42, 64, .22); }
.tracks li button:hover { color: var(--salmon); }
/* .progress:hover .progress__knob : supprimée ici, déplacée dans le bloc ci-dessous */
/* .sugg button:hover { translate: 3px 0; } : supprimée ici, déplacée dans le bloc ci-dessous */
```

```css
/* target — nouveau bloc, à la fin de redline/css/style.css */

/* Les survols qui bougent sont réservés aux souris : au doigt, un tap laisse
   l'élément « survolé » (carte soulevée, ligne décalée) jusqu'au tap suivant. */
@media (hover: hover) and (pointer: fine) {
  .dots button:hover { scale: 1.15; }
  .card:hover { translate: 0 -4px; }
  .sugg button:hover { translate: 3px 0; }
  .tracks li button:hover { padding-left: 6px; }
  .progress:hover .progress__knob { transform: translate(-50%, -50%) scale(1.25); }
}
```

## Repo conventions to follow

- Les blocs `@media` vivent en fin de fichier ou en fin de section, avec un commentaire français d'une à deux lignes au-dessus. Exemple existant : le bloc « Petits écrans » en toute fin de `redline/css/style.css` (`@media (max-width: 480px) { .card { padding: 10px; } ... }`).

## Steps

1. Vérifier que le plan 003 est appliqué : `grep -n "scale: 1.15\|translate: 0 -4px\|translate: 3px 0" redline/css/style.css` doit renvoyer 3 lignes. Sinon, STOP : exécuter le plan 003 d'abord.
2. `.dots button:hover` : retirer `scale: 1.15;`, garder `border-color: var(--red);`.
3. `.card:hover` : retirer `translate: 0 -4px;`, garder `border-color` et `box-shadow`.
4. `.tracks li button:hover` : retirer `padding-left: 6px;`, garder `color: var(--salmon);`.
5. Supprimer la règle `.progress:hover .progress__knob { ... }`.
6. Supprimer la règle `.sugg button:hover { translate: 3px 0; }` (bloc « Retour au clic »).
7. Ajouter le bloc `@media (hover: hover) and (pointer: fine)` de la Target **à la toute fin** du fichier.

## Boundaries

- Ne pas toucher aux transitions (déjà réglées par le plan 003) ni aux règles `:active`.
- Ne pas modifier `.sugg button:hover { border-color: ...; background: ...; }` (ligne ≈195) : c'est de la couleur, elle reste pour tous.
- Ne pas toucher à `.slide__cta:hover`, `.back:hover`, `.player__ctrl button:hover svg`, `.player__ctrl .play:hover`, `.card:hover::before` : ce sont des couleurs ou de l'opacité.
- Ne pas toucher au bloc `prefers-reduced-motion` (plan 005).
- Si le code ne correspond pas à l'état décrit, STOP et signaler.

## Verification

- **Mécanique** : lancer le site avec le serveur local (`powershell -ExecutionPolicy Bypass -File redline/static-server.ps1 -Port 8081`, ouvrir `http://localhost:8081`). Console sans erreur.
- **Feel check, souris (écran d'ordinateur)** : tout doit se comporter exactement comme avant ce plan (carte qui monte, ligne qui glisse, point qui grossit, rond de la barre qui grossit, morceau qui se décale).
- **Feel check, tactile** : DevTools > mode appareil (téléphone) avec simulation tactile, ou un vrai téléphone (le plus fiable).
  - Toucher une carte playlist puis revenir à l'accueil : aucune carte ne reste soulevée.
  - Toucher une suggestion : elle ne reste pas décalée à droite après le tap.
  - Le changement de couleur de bordure au tap est toléré (c'est de la couleur, pas du mouvement).
- **Done when** : tous les `translate` / `scale` / `padding-left` de survol sont uniquement dans le bloc `@media (hover: hover) and (pointer: fine)`.
