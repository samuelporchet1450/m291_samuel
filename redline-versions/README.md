# Red Line : les versions

Le site actuel est dans le dossier [`../redline/`](../redline/) (V4). Ce dossier-ci garde les versions précédentes, chacune complète et lançable toute seule.

| Dossier | Version | Contenu |
|---|---|---|
| [`v1-rouge-neon/`](v1-rouge-neon/) | V1 rouge néon | Fond nuit, rouge néon, Archivo large et Space Mono. Données en JSON (30 morceaux), animations revues, vraie musique. Le dossier `plans/` contient l'audit des animations de cette version. |
| [`v2-riso-zine/`](v2-riso-zine/) | V2 Riso zine | Papier, trame et encres fluo en surimpression. Données dans `js/data.js`, lecture simulée. |
| [`v3-mood-map/`](v3-mood-map/) | V3 Mood map | Style suisse noir et blanc, vert acide, carte énergie × luminosité. Données dans `js/data.js`, lecture simulée. |
| [`propositions-da/`](propositions-da/) | Planche | La page qui compare les 3 directions artistiques proposées (Aura, Riso zine, Mood map). |
| [`../redline/`](../redline/) | **V4 actuelle** | Refonte : Geist, pochettes en bichromie rouge, thème clair et sombre, données JSON, vraie musique. |

## Ouvrir une version

Avec Live Server dans VS Code : clic droit sur le `index.html` du dossier, puis « Open with Live Server ».

Ou avec le serveur fourni, depuis le dossier de la version :

```
powershell -ExecutionPolicy Bypass -File static-server.ps1 -Port 8081
```

puis ouvrir `http://localhost:8081`. La V1 et la V4 lisent des fichiers JSON : il faut un serveur, un double-clic sur `index.html` ne suffit pas.

## Historique Git

Chaque étape reste aussi dans l'historique du dépôt :

- `redline-v1`, `redline-v2`, `redline-v3` : étiquettes des 3 premières versions (septembre 2026).
- `5ffc730` : V1 rouge avec JSON et animations revues, juste avant la refonte.
- `7cfed0a` : refonte complète (V4).
- `9c116ba` : vraie musique dans la V4.

## Musique

Les morceaux de `audio/` (V1 et V4) sont de Kevin MacLeod ([incompetech.com](https://incompetech.com)), sous licence [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). Les crédits sont affichés en bas de page sur chaque site.
