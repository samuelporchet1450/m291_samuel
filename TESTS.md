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
- **Réussite :** Réussi

## 3. Ce que j'ai corrigé

| Problème | Gravité | Commit |
| --- | --- | --- |
|Ajouter un message de validation au formulaire |
| Ajout de vraies musique cliquable |

## 4. Nouveau test

| N° | Avant | Après | OK ? |
| --- | --- | --- | --- |
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
| 5 | | | |
| 6 | | | |
