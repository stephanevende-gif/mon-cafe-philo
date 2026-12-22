# Bilan d'étape : RGPD de toute l'application (22 décembre 2026)

Demande de Stéphane : « et la RGPD est faite ? à faire en priorité ». Tout est dans la PR 38 (avec la discussion entre lecteurs) : https://github.com/stephanevende-gif/mon-cafe-philo/pull/38

## Ce qui a été vérifié et corrigé

1. **Effacement automatique des données** : rien n'était effacé jusqu'ici. Désormais, chaque nuit : comptes lecteurs effacés 1 an après la fin du dernier accès (carnet, notes, textes gardés et discussion compris ; jamais les comptes de l'équipe), sessions expirées, liens e-mail périmés, traces de tentatives de connexion (24 heures), messages refusés de la discussion (30 jours).
2. **Adresses IP et e-mails** : les compteurs anti-abus les gardaient en clair, sans jamais les effacer. Ils ne gardent plus qu'une empreinte illisible, effacée après 24 heures.
3. **Journaux du serveur** : sans serveur d'e-mail, l'adresse et le lien de confirmation étaient recopiés dans les journaux de Vercel. En production, ce n'est plus le cas.
4. **Mineurs** : pour entrer dans la discussion, le lecteur déclare avoir 15 ans ou l'accord d'un parent.
5. **Export « Télécharger mes données »** : il manquait les textes gardés ; il est complet.
6. **Politique de confidentialité** réécrite en entier : responsable, données, raisons et bases légales, qui y a accès, prestataires et transferts hors UE, IA et réexamen humain, durées (affichées directement depuis le code qui les applique), droits, mineurs, cookies, sécurité, violation de données.
7. **Registre des traitements** (obligatoire, article 30) : `docs/RGPD-registre.md`, joint en PDF.

Déjà conformes, vérifiés : un seul cookie indispensable (pas de bandeau nécessaire), carnet privé et invisible de l'équipe, suppression du compte, mots de passe en argon2id, HTTPS et HSTS, polices locales, vidéos chargées au clic, consentement à l'inscription.

Vérifications : 87 tests passent (dont 2 nouveaux sur la conservation), construction de production réussie.

## Ce qui reste aux Éditions (ne peut pas être fait à votre place)

1. **Fusionner la PR 38.**
2. Compléter l'identité de l'éditeur et des hébergeurs (passages entre crochets restants). Fait le 22 décembre : adresse du responsable (contact_editions_m-editer@orange.fr) et durée de conservation des comptes (1 an), fournies par Stéphane.
3. **Accepter les contrats de sous-traitance (DPA)** de Vercel, Neon et Anthropic depuis leurs consoles.
4. Tenir le registre à jour quand le paiement Stripe et l'envoi d'e-mails seront ouverts.
