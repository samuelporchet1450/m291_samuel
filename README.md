# Red Line

Pour Noah, 19 ans, apprenti qui écoute de la musique dans le train : trouver en deux gestes une playlist qui colle à son humeur, sans réfléchir à un artiste.

Site : https://sporchet.eleves.mediamatique.ch/m291_samuel/

- Dossier design (note 1) : [`design/`](design) · Brief : [`brief.md`](brief.md)
- Recherche UX : [`UX.md`](UX.md) · Tests : [`TESTS.md`](TESTS.md)
- Ma page profil : [`profil.html`](profil.html)

## Écarts avec la maquette

La maquette retenue dans le dossier design est la V3 « Mood map » ([`design/critique.md`](design/critique.md), code dans [`redline-versions/v3-mood-map/`](redline-versions/v3-mood-map)). Le site final (V4) s'en écarte volontairement :

| Écran | Dans la maquette | Sur le site | Pourquoi |
| :--- | :--- | :--- | :--- |
| Accueil, choix de l'humeur | Une carte à deux axes (énergie, luminosité) avec un point à glisser | Six grandes cartes d'émotion avec une icône chacune | Glisser un point précis au pouce, debout dans un train qui bouge, est difficile. Une carte se touche en un geste. |
| Accueil, recherche | Barre de recherche en haut de page | Champ de recherche au-dessus de la liste « Pour toi », combiné avec le filtre d'humeur | Le résultat s'affiche juste sous le champ : Noah voit tout de suite l'effet de sa recherche. |
| Toutes les pages, couleurs | Fond papier clair, une couleur vert acide | Rouge Red Line, thème clair le jour et sombre le soir (réglage du téléphone) | Noah écoute le soir dans sa chambre : il veut une interface sombre (persona, « attentes »). |
| Détail playlist | Mini-carte des humeurs et statistiques (BPM moyen) | Pochette, description, nombre de titres et durée, liste des morceaux | Les statistiques n'aidaient pas à choisir. La liste des morceaux suffit. |
| Proposer une playlist | Écran séparé : titre, humeur, deux curseurs, trois tags | Formulaire « Propose un morceau » en bas de l'accueil : titre, artiste, humeur | Moins de champs, donc moins d'abandon au téléphone. Pas besoin de changer d'écran. |
| Lecteur | Lecture simulée | Vraie musique (licence libre), égaliseur animé dans le lecteur | Noah doit entendre quelque chose quand il touche « Lire ». |

## Ce que j'ai ajouté

**1. Le sélecteur d'émotion à icônes**
- *Ce que c'est :* six cartes (Nuit blanche, Colère froide, Mélancolie, Euphorie, Calme, Nostalgie), chacune avec une icône. Un toucher filtre la liste « Pour toi ». L'humeur choisie s'affiche aussi dans la pastille en haut de l'écran.
- *Pourquoi pour Noah :* il pense en émotions, pas en genres musicaux (« je sais juste que je suis crevé »). Les cartes font plus de 100 px de haut : faciles à toucher d'une main.
- *Où le voir :* accueil, section « Comment tu te sens ? ».

**2. La vraie musique et l'égaliseur dans le lecteur**
- *Ce que c'est :* 12 vrais morceaux (Kevin MacLeod, licence CC BY 4.0) jouent quand on touche un titre. Le lecteur reste en bas de l'écran, et un égaliseur bouge pendant la lecture.
- *Pourquoi pour Noah :* le lecteur est sous son pouce. L'égaliseur lui confirme que « ça joue », même avec les écouteurs déjà dans les oreilles.
- *Où le voir :* toucher n'importe quel morceau ; le lecteur apparaît en bas.

**3. Des mots proposés quand rien n'est trouvé**
- *Ce que c'est :* si la recherche ne trouve rien, le site propose « nuit », « calme » ou « colère », et un toucher lance la recherche.
- *Pourquoi pour Noah :* il ne doit jamais rester bloqué devant un écran vide (variante d'échec de [`design/user-flow.md`](design/user-flow.md)).
- *Où le voir :* taper un mot qui n'existe pas dans « Cherche un titre, un artiste ou une humeur ».

**Alternative écartée :** la carte des humeurs à deux axes de la maquette V3 (un point à glisser entre « calme » et « énergique », « sombre » et « lumineux »). Je l'ai écartée parce qu'elle demande un geste précis et deux notions abstraites, alors que Noah utilise le site debout, d'une main, dans le train. Six cartes nommées se lisent et se touchent plus vite.

## Micro-interactions

- **Carte d'émotion :** au toucher, elle passe en rouge et son icône se remplit, puis la liste se met à jour. Il dit : « ton humeur est prise en compte ».
- **Boutons :** ils se tassent légèrement quand on appuie dessus. Il dit : « ton clic est bien reçu ».
- **Lecteur :** il glisse depuis le bas de l'écran, le bouton ▶ devient ⏸ et l'égaliseur se met à bouger. Il dit : « la musique joue ».
- **Erreurs du formulaire :** le message apparaît en fondu et le champ fautif est encadré. Il dit : « regarde ici, il y a quelque chose à corriger ».
- **Sections de l'accueil :** elles apparaissent en fondu pendant qu'on fait défiler. Il dit : « il y a encore du contenu plus bas ».

Avec le réglage « réduire les animations » du téléphone, les mouvements sont remplacés par de simples fondus.

## Sources des icônes

| Élément | Source | Licence |
| :--- | :--- | :--- |
| Icônes (dossier [`icones/`](icones)) | [Phosphor Icons](https://phosphoricons.com), version 2.1 | MIT |
| Police Geist et Geist Mono (dossier [`fonts/`](fonts)) | [Vercel, Geist](https://vercel.com/font) | SIL Open Font License 1.1 |
| Musique (dossier [`audio/`](audio)) | Kevin MacLeod, [incompetech.com](https://incompetech.com) | Creative Commons BY 4.0 (crédits en bas du site) |
| Photos des pochettes et des artistes | [Unsplash](https://unsplash.com), servies par [Picsum](https://picsum.photos), mises en noir et blanc puis teintées en rouge | Licence Unsplash |

Photos, une par une (auteur et page Unsplash) :

| Utilisée pour | Auteur | Photo |
| :--- | :--- | :--- |
| Playlist Red Line Session | Calvin Chin | [unsplash.com/photos/LH9u2Us4T7A](https://unsplash.com/photos/LH9u2Us4T7A) |
| Playlist Slow Burn Anger | Dyaa Eldin Moustafa | [unsplash.com/photos/mR_HR8NZwg8](https://unsplash.com/photos/mR_HR8NZwg8) |
| Playlist Salt Water Blues | Taylor Jacobs | [unsplash.com/photos/J1EM-LnV-Eg](https://unsplash.com/photos/J1EM-LnV-Eg) |
| Playlist High Noon Rush | David Marcu | [unsplash.com/photos/CaQ_KITtnVY](https://unsplash.com/photos/CaQ_KITtnVY) |
| Playlist Soft Static Room | Logan Troxell | [unsplash.com/photos/DsQmBlbywJ8](https://unsplash.com/photos/DsQmBlbywJ8) |
| Playlist Old Tapes Forever | Harman Abiwardani | [unsplash.com/photos/mU_aX6JBYmg](https://unsplash.com/photos/mU_aX6JBYmg) |
| Artiste Nova Drive | Shannon Richards | [unsplash.com/photos/jJzmexjwfGE](https://unsplash.com/photos/jJzmexjwfGE) |
| Artiste Lune Basse | Jared Erondu | [unsplash.com/photos/tY1QwoLAJQ4](https://unsplash.com/photos/tY1QwoLAJQ4) |
| Artiste Kasper Vale | Cierra | [unsplash.com/photos/57vHdjeZ0yg](https://unsplash.com/photos/57vHdjeZ0yg) |
| Artiste Mira Sol | Jeff Sheldon | [unsplash.com/photos/jTeQavJjBDs](https://unsplash.com/photos/jTeQavJjBDs) |
| Artiste Les Phares | Barcelona | [unsplash.com/photos/o697BgRH_-M](https://unsplash.com/photos/o697BgRH_-M) |
| Artiste Halo Club | Jay Wennington | [unsplash.com/photos/yIDqQ15KgRI](https://unsplash.com/photos/yIDqQ15KgRI) |

Les titres des morceaux et les noms d'artistes affichés sur le site sont inventés.

## Journal IA

Outil : Claude (Claude Code). Chaque entrée : le prompt, ce que l'IA a fait, le problème trouvé ensuite, la correction et où la retrouver dans le code.

Pour être honnête : ces corrections n'ont pas été tapées à la main par moi. J'ai fait les demandes, j'ai testé le résultat sur le site et j'ai validé les choix, mais le code a été écrit par l'IA.

**1. Sélecteur d'émotion**
- **Prompt :** « À la place du champ de saisie pour la recherche de musique, tu pourrais faire un sélecteur d'émotion, avec des emoji ou un truc comme ça ? »
- **Résultat de l'IA :** six cartes d'émotion avec des icônes, et une pastille d'humeur dans la barre du haut. La recherche a été retirée.
- **Problème trouvé :** en relisant le cahier des charges avec l'IA, on a vu qu'une recherche est obligatoire. J'ai décidé de la remettre, à côté du sélecteur.
- **Correction (faite avec l'IA, à ma demande) :** le champ « Cherche un titre, un artiste ou une humeur » est revenu, combiné avec le filtre d'humeur. Dans le code : `index.html` (formulaire `#search-form`) et `js/app.js` (fonctions `norm` et `matchTrack`).

**2. Égaliseur**
- **Prompt :** « Tu pourrais déplacer ça (l'égaliseur) dans le player qui s'affiche quand on lance une musique ? »
- **Résultat de l'IA :** l'égaliseur passe de la page playlist au lecteur du bas, avec une forme différente par morceau.
- **Problème trouvé :** l'IA a vu en testant que, sur un téléphone de 375 px, il n'y avait pas la place pour le titre, l'égaliseur et les trois boutons.
- **Correction (faite par l'IA dans la même réponse) :** l'égaliseur est caché sous 480 px de large. Dans le code : `css/style.css`, règle `@media (max-width: 479px)` sur `.player__eq`.

**3. Humeur répétée sur chaque ligne**
- **Prompt :** « Tu pourrais enlever le [style de musique] répété 5 fois sur chaque ligne, et le mettre une seule fois en haut de la section ? »
- **Résultat de l'IA :** quand une humeur est choisie, elle s'affiche une fois en haut (« Mélancolie, 5 morceaux ») et disparaît des lignes.
- **Problème trouvé :** l'IA a vu que la même répétition existait sur la page d'une playlist.
- **Correction (faite par l'IA dans la même réponse) :** la colonne d'humeur est aussi retirée sur la page d'une playlist. Dans le code : la classe `is-one-mood` dans `js/app.js` (fonctions `renderSuggestions` et `showDetail`) et dans `css/style.css`.

## État du projet

Mis à jour le 22.12.2026.

| Exigence | État |
| :--- | :--- |
| `data.json` de 30 morceaux, chargé par `fetch` | Fait |
| Recherche, filtre par humeur, message quand rien n'est trouvé | Fait |
| Formulaire validé, erreurs dans `#erreurs` | Fait |
| Micro-interactions, lisible à 390 px, icônes SVG | Fait |
| États chargement, liste vide, erreur | Fait |
| `UX.md` (les cinq parties) | Fait |
| `TESTS.md` : plan de test, test croisé de Mathias, deux corrections, nouveau test | Fait |
| Site publié sur mediamatique.ch, avec les deux corrections | Fait |
| Journal IA : trois prompts avec leur correction | Fait |
| Dossier `release/` | Dernière séance |

---

## Le reste du dépôt

| Dossier | Contenu |
| :--- | :--- |
| [`exercices/`](exercices) | Tous les exercices, semaine par semaine (s01 à s13) |
| [`design/`](design) | Persona, flow, wireframes, critique, audits d'accessibilité (note 1) |
| [`app/`](app) | L'app Red Line faite pendant les cours s09 à s13 |
| [`redline-versions/`](redline-versions) | Les trois directions artistiques (V1 à V3) |
| [`revision/`](revision) | Fiches de révision, tests blancs (note 2), préparation de l'entretien (note 3) |

**À propos de moi :** Sam, médiamaticien en 3e année. Je veux apprendre des techniques sur Photoshop, mieux m'exprimer avec l'IA et faire de bons sites. GitHub : samuelporchet1450.
