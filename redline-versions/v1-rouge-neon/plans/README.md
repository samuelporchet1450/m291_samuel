# Plans d'animation : Red Line

Issus de l'audit des animations du commit `e78248a`. Chaque plan est autonome : il contient le code actuel, le code cible exact, les étapes, les limites et la vérification. Il peut être exécuté par n'importe quel agent ou à la main.

| # | Plan | Gravité | Catégorie | Statut |
|---|---|---|---|---|
| 001 | [Égaliseur en `scaleY` au lieu de `height`](001-egaliseur-en-scaley.md) | HIGH | Performance | DONE |
| 002 | [Barre de progression en `scaleX` / `translate`](002-progression-sans-mise-en-page.md) | HIGH | Performance | DONE |
| 003 | [Retour au clic fiable et unifié](003-retour-au-clic-unifie.md) | HIGH | Physique, courbes et durées | DONE |
| 004 | [Survols qui bougent réservés à la souris](004-survols-reserves-a-la-souris.md) | MEDIUM | Accessibilité | DONE |
| 005 | [« Réduire les animations » sans tout couper](005-reduire-les-animations-sans-tout-couper.md) | MEDIUM | Accessibilité | DONE |

## Ordre d'exécution recommandé

1. **001** et **002** : indépendants, dans n'importe quel ordre. Ils retirent le coût continu pendant la lecture.
2. **003** : introduit les jetons `--ease-out` / `--dur-press` et passe survols et clics sur `translate` / `scale`.
3. **004** : dépend de 003 (il déplace les règles `translate` / `scale` créées par 003).
4. **005** : en dernier. Il dépend de 001 (`animateEq`), 003 et 004 (il annule les survols du bloc créé par 004).

## Dépendances

```
001 ─────────────┐
002 (indépendant) │
003 ──► 004 ──────┴──► 005
```

## Autres points de la review, faits en même temps (sans plan dédié)

- DONE : le survol des morceaux passe de `padding-left` à `translate: 6px 0` (réservé à la souris).
- DONE : le grand titre de la page détail entre en 350 ms (`titleIn`, `translateY(10px)`, `blur(3px)`) au lieu de 700 ms.
- DONE : le carrousel d'accueil se met en pause au survol, au focus clavier et quand l'onglet est caché (WCAG 2.2.2).
- DONE : la courbe `cubic-bezier(.2,.8,.2,1)` tapée à la main est remplacée partout par `var(--ease-out)`. L'entrée du lecteur passe à 400 ms.
- DONE : la pagination n'anime plus `width`. La barre active change de taille d'un coup, seule sa couleur est en fondu.
- DONE : fondu croisé entre les slides (l'ancienne s'efface en 200 ms avec `blur(2px)` pendant que la nouvelle entre en 450 ms).
- DONE : petite cascade d'entrée des cartes playlists et artistes (40 ms entre chaque), au premier affichage seulement.

## Encore possible plus tard

- View Transition de la carte vers la page playlist (voir `exercices/s13/view-transitions.html`).
- Fondu du titre du lecteur au changement de morceau.
