# Ce qui reste à faire : la liste et le pas à pas

Mis à jour le 22 décembre 2026 (18 h 40). Ce fichier est dans le dépôt (`docs/A-FAIRE-STEPHANE.md`) et dans les fichiers du projet (dossier `rgpd`) : en cas de coupure, il suffit de le rouvrir, ou de dire à Claude « reprends le fichier A-FAIRE-STEPHANE ».

## La liste, dans l'ordre

| N° | À faire | Urgent ? | Temps |
|---|---|---|---|
| 1 | Me répondre sur les propositions (hébergement, rétractation) | Oui | 2 min |
| 2 | Me donner un numéro de téléphone pour les mentions légales | Oui | 1 min |
| 3 | Me dire si « 21 » fait partie de l'adresse | Oui | 1 min |
| 4 | Fusionner la PR 38 (discussion + RGPD + pages légales) | Oui | 2 min |
| 5 | Essayer la discussion en ligne | Oui | 10 min |
| 6 | Garder les contrats de données (DPA) des trois prestataires | Avant l'ouverture au public | 15 min |
| 7 | Vérifier le numéro de TVA | Avant l'ouverture au public | 2 min |
| 8 | Choisir un médiateur de la consommation | Avant d'ouvrir le paiement | 30 min |
| 9 | Passer Vercel en offre payante | Avant d'ouvrir le paiement | 5 min |
| 10 | Plus tard : paiement en ligne et envoi des e-mails | Étape suivante | avec Claude |

## Le pas à pas

### 1. Répondre sur les propositions
Ouvrez le document « propositions-pages-legales.pdf ». Lisez les parties 1 (hébergement) et 2 (rétractation). Répondez à Claude, dans ce fil : « OK » ou ce que vous voulez changer.

### 2. Le numéro de téléphone
La loi (LCEN, article 6) demande, dans les mentions légales, le téléphone de l'éditeur. Envoyez à Claude le numéro à afficher (celui des Éditions).

### 3. L'adresse
Le K-bis indique « les Creusettes, 44330 Vallet », sans numéro. Si l'adresse exacte est « 21, Les Creusettes », dites-le, et Claude l'ajoute.

### 4. Fusionner la PR 38
1. Ouvrez https://github.com/stephanevende-gif/mon-cafe-philo/pull/38 (connecté à votre compte GitHub).
2. Descendez en bas de la page jusqu'au bouton vert « Merge pull request ».
3. Cliquez dessus, puis sur « Confirm merge ».
4. C'est tout : Vercel met l'application à jour tout seul en 3 à 5 minutes. Les nouvelles tables de la base se créent toutes seules.

### 5. Essayer la discussion en ligne
1. Connectez-vous à l'application avec votre compte.
2. Allez dans « Mon compte », rubrique « La discussion entre lecteurs ». Choisissez un pseudonyme, cochez les deux cases, cliquez « Entrer dans la discussion ».
3. Allez sur « Je suis », écrivez une réflexion, puis, dans « Partager ma réflexion », cliquez « Partager cette version ».
4. Avec un second compte (par exemple une autre adresse e-mail), répondez : une fois poliment, une fois avec une insulte. La réponse polie doit passer, l'insulte doit être refusée avec une explication.
5. Dans « Administration », puis « Discussion », vous voyez les messages douteux ou signalés.

### 6. Les contrats de données (DPA)
Un DPA est le contrat qui dit qu'un prestataire protège les données de vos lecteurs. Chez ces trois prestataires, il fait partie de leurs conditions générales : il n'y a rien à signer, il faut seulement le télécharger et le garder.
1. Vercel : ouvrez https://vercel.com/legal/dpa, puis enregistrez la page en PDF (menu Imprimer, puis « Enregistrer au format PDF »).
2. Neon : faites de même avec la page « DPA » de neon.com (lien « Legal » en bas du site).
3. Anthropic : faites de même avec la page « Data Processing Addendum » sur anthropic.com/legal.
4. Rangez les trois PDF avec le registre des traitements (« registre-des-traitements-rgpd.pdf »), dans un dossier « RGPD » sur votre ordinateur.

### 7. Le numéro de TVA
Claude l'a calculé à partir du SIREN : FR08 451 383 517. Comparez-le avec celui d'une de vos factures. S'il est différent, envoyez le bon à Claude.

### 8. Le médiateur de la consommation
La loi oblige tout vendeur à des particuliers à proposer un médiateur gratuit en cas de litige (code de la consommation, article L612-1).
1. Cherchez « liste des médiateurs de la consommation » sur economie.gouv.fr.
2. Choisissez un médiateur généraliste (ils couvrent la vente en ligne) et adhérez en ligne. Il y a en général un petit forfait annuel.
3. Envoyez à Claude son nom, son adresse et son site : il les ajoute aux conditions d'utilisation.

### 9. Vercel en offre payante
L'offre gratuite de Vercel (« Hobby ») est réservée à un usage non commercial. Le jour où l'accès devient payant, il faut passer à l'offre « Pro ».
1. Sur vercel.com, ouvrez votre équipe « mon-cafe-philo », puis « Settings », puis « Billing ».
2. Choisissez « Upgrade to Pro » et entrez une carte bancaire.

### 10. Plus tard, avec Claude
- Le paiement en ligne (Stripe) : l'application fera alors cocher la demande de commencer l'accès tout de suite, ce qu'exige le droit de rétractation.
- L'envoi des e-mails (confirmation d'inscription, mot de passe oublié) : il faut choisir un service d'envoi d'e-mails.
- À chaque ajout, Claude met à jour le registre des traitements.

## À savoir
- Le capital social a été retiré des mentions légales, à votre demande. Pour une SARL, la loi (LCEN, article 6, et code de commerce, article R123-237) demande pourtant de l'indiquer sur le site. Dites-le à Claude si vous préférez le remettre.
- Ce qui est déjà fait : la discussion entre lecteurs, la modération par l'IA, la charte, la politique de confidentialité, le registre, l'effacement automatique des données (comptes inactifs depuis 1 an), les mentions légales d'après le K-bis.
