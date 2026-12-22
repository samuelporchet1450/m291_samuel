# UX : Red Line

## 1. Pour qui, pour quoi

**Persona :** Noah, 19 ans, apprenti polymécanicien. Aujourd'hui, quand il sait comment il se sent mais pas quoi écouter, les applis de streaming le noient sous les genres et les recommandations ; il abandonne si lancer un son demande plus de quatre clics. Fiche complète : [`design/persona.md`](design/persona.md).

**Tâche principale :** « Je suis crevé, je veux un son calme pour le train, et le lancer tout de suite. » Concrètement : choisir son humeur, puis lancer un morceau. Parcours : [`design/user-flow.md`](design/user-flow.md).

Sur le site : accueil, section « Comment tu te sens ? », toucher la carte **Calme**, puis toucher un morceau de la liste « Pour toi » : le lecteur apparaît en bas de l'écran et la musique joue.

## 2. Du brief au site

Source : [`brief.md`](brief.md), section 4 « Écrans ».

| Écran du brief | Ce que le site fait maintenant | Différence avec le brief, et pourquoi | Où le voir |
| :--- | :--- | :--- | :--- |
| 1. Accueil / Carte | Six cartes d'émotion, un champ de recherche, la liste « Pour toi » filtrée, puis les playlists et les artistes | La carte à deux axes est remplacée par six cartes d'émotion : plus facile à toucher d'une main dans le train | La page d'accueil, sous le titre |
| 2. Détail playlist | Pochette, humeur, description, nombre de titres, durée, liste des morceaux, bouton « Lire » | Plus de mini-carte ni de BPM moyen : ils n'aidaient pas à choisir | Toucher une pochette dans « Playlists » |
| 3. Proposer une playlist | Formulaire « Propose un morceau » : titre, artiste, humeur | Il est en bas de l'accueil et non sur un écran séparé ; trois champs au lieu de six | La page d'accueil, tout en bas, avant le pied de page |
| Lecteur (barre fixe) | Titre, artiste, pochette, précédent, lecture/pause, suivant, progression, égaliseur | Vraie musique au lieu d'une lecture simulée, égaliseur en plus | En bas de l'écran, dès qu'un morceau est lancé |

## 3. Les cinq critères

Mesures faites le 15.12.2026 sur le site, dans Chrome (outils de développement), à 390 px de large.

| Critère | Preuve | Où l'ouvrir |
| :--- | :--- | :--- |
| Lisibilité | Le texte courant fait **16 px** (`font-size` du `body`, relevé dans l'onglet « Calculé »). Les champs de saisie font aussi 16 px, ce qui évite le zoom automatique sur téléphone. | N'importe quelle page, outils de développement sur `<body>`, `css/style.css` (règle `body`) |
| Navigation | La pastille en haut à droite affiche l'humeur choisie (« Calme ») ; la carte choisie est rouge. Sur une page playlist, le titre de la playlist et son humeur sont en haut, et le lien « ← Retour » ramène à l'accueil (le bouton retour du téléphone marche aussi). | Accueil, puis une playlist |
| Retour visuel | Voir la partie « Micro-interactions » du README : la carte d'émotion change de couleur, le bouton se tasse au toucher, le lecteur apparaît et ⏸ remplace ▶, les erreurs du formulaire apparaissent en fondu. Pendant le chargement, des lignes grises animées remplacent la liste. | Accueil : toucher une carte, un morceau, puis envoyer le formulaire vide |
| Cohérence | Le même bouton rouge en pilule (« Écouter la playlist » sur l'accueil, « Lire » sur la page playlist, « Envoyer la proposition » dans le formulaire). Le même style de titre de section (« Pour toi », « Playlists », « Artistes »). La même ligne de morceau dans « Pour toi » et sur la page playlist. | Accueil et page playlist |
| Accessibilité visuelle | Contrastes mesurés (tableau ci-dessous), tous au-dessus de 4,5:1. Rien n'est dit par la couleur seule : l'humeur choisie est aussi écrite dans la pastille et en haut de la liste ; une erreur du formulaire est écrite en toutes lettres et le champ fautif reçoit un cadre plus épais. | Accueil, formulaire envoyé vide |

**Contrastes mesurés** (WebAIM Contrast Checker) :

| Élément | Couleurs | Thème | Ratio |
| :--- | :--- | :--- | :-: |
| Texte courant | `#121214` sur `#f4f4f5` | clair | 17,02:1 |
| Texte secondaire | `#5d5d66` sur `#f4f4f5` | clair | 5,93:1 |
| Texte rouge (liens, accents) | `#c42b3b` sur `#f4f4f5` | clair | 5,09:1 |
| Texte du bouton principal | `#ffffff` sur `#c42b3b` | clair | 5,59:1 |
| Texte courant | `#ececef` sur `#0c0c0e` | sombre | 16,58:1 |
| Texte secondaire | `#9a9aa3` sur `#0c0c0e` | sombre | 7,00:1 |
| Texte rouge (liens, accents) | `#e5485a` sur `#0c0c0e` | sombre | 5,03:1 |
| Texte du bouton principal | `#0c0c0e` sur `#e5485a` | sombre | 5,03:1 |

Les mesures de la maquette (note 1) sont dans [`design/tests-utilisateurs.md`](design/tests-utilisateurs.md).

## 4. Ce que le test a changé

Source : test croisé avec Mathias, le 15.12.2026 (voir [`TESTS.md`](TESTS.md), partie 2).

- **Fait observé :** Mathias a envoyé plusieurs fois son formulaire, parce qu'il n'était pas sûr que sa proposition était partie.
- **Changement fait à cause de ce fait :** le message de validation est rendu bien visible : la page défile jusqu'à lui après l'envoi.
- **Commit :** https://github.com/samuelporchet1450/m291_samuel/commit/0c2a0a6
- **Avant / après :** avant, un petit message discret sous les champs, qui pouvait rester hors de l'écran sur téléphone. Après, la page défile jusqu'à une bulle encadrée en rouge qui commence par « Proposition envoyée » en gras.

## 5. Ce qui reste faible

**Critère le plus faible : accessibilité visuelle, sur les petits textes.** Les textes secondaires (durées des morceaux, numéros, compteur « 5 morceaux ») font 13 px. Leur contraste passe (5,93:1), mais dans un train très lumineux, Noah peut avoir du mal à les lire. Preuve : outils de développement sur `.track__dur`, `font-size: 13px`.

**Avec une semaine de plus :** je passerais ces textes à 15 px au moins, et je testerais l'écran au soleil, sur un vrai téléphone, avec un camarade.
