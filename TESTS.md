# Tests

## 1. Mon plan de test

Résultats obtenus en local le 15.12.2026 (Chrome, 390 px de large). À rejouer sur l'adresse mediamatique.ch, en navigation privée.

| N° | Ce qu'on teste | Étapes | Résultat attendu | Résultat obtenu | OK ? |
| --- | --- | --- | --- | --- | --- |
| 1 | Cas normal : recherche d'un mot qui existe | Taper `nuit` dans « Cherche un titre, un artiste ou une humeur » | Seuls les morceaux de nuit restent, le compteur l'indique | 5 morceaux de la playlist Red Line Session, le compteur affiche « 5 morceaux » | Oui |
| 2 | Cas vide : aucun résultat | Taper `zzzqqq` dans la recherche | Un message dit que rien n'est trouvé et propose d'autres mots | « Aucun morceau ne correspond. Essaie nuit, calme ou colère. », le compteur disparaît | Oui |
| 3 | Cas vide : formulaire vide | Cliquer « Envoyer la proposition » sans rien remplir | Trois erreurs dans `#erreurs`, pas d'`alert` | « Écris le titre du morceau. », « Écris le nom de l'artiste. », « Choisis une humeur dans la liste. » ; les trois champs sont encadrés, le curseur va dans « Titre » | Oui |
| 4 | Limite : titre juste en dessous (1 caractère) | Titre `a`, artiste et humeur remplis, envoyer | Erreur sur la longueur du titre | « Le titre doit faire au moins 2 caractères. » | Oui |
| 5 | Limite : titre juste à la limite (2 caractères) | Titre `Ok`, artiste `Moi`, humeur Calme, envoyer | Proposition acceptée, message de confirmation | « Merci ! « Ok » de Moi est proposé pour l'humeur Calme. », le formulaire se vide | Oui |
| 6 | Saisie bizarre : majuscules, sans accent, espaces | Taper `  COLERE ` (espaces avant et après) | Trouvé comme « colère » | 5 morceaux de Colère froide | Oui |

## 2. Test croisé reçu

- **Camarade :** Mathias
- **Date :** 15.12.2026
- **Tâche :** Va sur mon site redline, tu es fatigué et tu veux relaxer, qu'es-ce qui t'en empêche ?
- **Observations :** Au formulaire après son entrée, aucune validation. Du  coup il a remis plusieur fois.
- **Réussite :** Réussi en 5 minutes

## 3. Ce que j'ai corrigé

| Problème | Gravité | Commit |
| --- | --- | --- |
| Après l'envoi du formulaire, Mathias n'a pas vu la confirmation et a renvoyé plusieurs fois : le message était discret et pouvait rester hors de l'écran sur téléphone. Correction : la page défile jusqu'au message, qui commence par « Proposition envoyée » en gras, dans un cadre rouge. | Moyenne : la personne ne sait pas si sa proposition est partie | https://github.com/samuelporchet1450/m291_samuel/commit/0c2a0a6 |
| On pouvait envoyer plusieurs fois la même proposition d'affilée (Mathias l'a fait). Correction : après un envoi réussi, le bouton affiche « Proposition envoyée » et reste désactivé 4 secondes. | Faible : des propositions en double | https://github.com/samuelporchet1450/m291_samuel/commit/e9f4e8c |

## 4. Nouveau test

Les 6 cas de la partie 1, rejoués le 22.12.2026 après les deux corrections, sur l'adresse en ligne https://sporchet.eleves.mediamatique.ch/m291_samuel/ (Chrome, 390 px de large).

| N° | Avant | Après | OK ? |
| --- | --- | --- | --- |
| 1 | `nuit` : 5 morceaux de Red Line Session, « 5 morceaux » | Identique : 5 morceaux de Red Line Session, « 5 morceaux » | Oui |
| 2 | `zzzqqq` : « Aucun morceau ne correspond. Essaie nuit, calme ou colère. » | Identique | Oui |
| 3 | Formulaire vide : trois erreurs dans `#erreurs`, curseur dans « Titre » | Identique | Oui |
| 4 | Titre `a` : « Le titre doit faire au moins 2 caractères. » | Identique | Oui |
| 5 | Titre `Ok` : message « Merci ! … » sous les champs, discret, parfois hors de l'écran ; on pouvait renvoyer tout de suite | La page défile jusqu'au message « **Proposition envoyée.** Merci ! … », encadré en rouge ; le bouton affiche « Proposition envoyée » et se bloque 4 secondes, un 2e clic ne renvoie rien | Oui |
| 6 | `  COLERE ` : 5 morceaux de Colère froide | Identique | Oui |
