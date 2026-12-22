# Mon café philo : registre des traitements et conformité RGPD

Registre tenu par les Éditions M-Éditer (RGPD, article 30). Mis à jour le 22 décembre 2026. Les passages entre crochets sont à compléter par les Éditions.

Responsable du traitement : Éditions M-Éditer, SARL au capital de 2 500 €, Les Creusettes, 44330 Vallet, RCS Nantes 451 383 517, représentée par son gérant Stéphane Vendé. Contact données : contact_editions_m-editer@orange.fr. Pas de délégué à la protection des données obligatoire (pas de suivi à grande échelle ni de données sensibles).

## 1. Les traitements

| Traitement | Finalité | Base légale | Personnes | Données | Destinataires | Durée |
|---|---|---|---|---|---|---|
| Comptes et accès | Donner accès à l'application, gérer l'essai et l'accès payé | Contrat | Lecteurs | E-mail, prénom ou pseudonyme, empreinte du mot de passe, dates d'accès | Équipe M-Éditer (gestion des accès) | 1 an après la fin du dernier accès, puis effacement automatique |
| Carnet et notes de travail | Garder le travail du lecteur (versions, notes, textes gardés) | Contrat | Lecteurs | Textes écrits par le lecteur | Personne (privé) | Comme le compte |
| Discussion entre lecteurs | Permettre aux lecteurs de partager et discuter leurs réflexions | Consentement (entrée volontaire, retrait à tout moment) | Lecteurs inscrits à la discussion, 15 ans ou accord parental | Pseudonyme, date d'acceptation de la charte, messages, signalements | Autres lecteurs (pseudonyme et messages publiés), équipe (messages douteux ou signalés) | Tant que l'auteur ne retire pas ; messages refusés : 30 jours |
| Modération | Faire respecter la charte | Intérêt légitime, obligations d'hébergeur (LCEN, DSA) | Auteurs de messages | Message, pseudonyme, question | Anthropic (relecture automatique), équipe | Comme les messages |
| Sécurité | Limiter les tentatives abusives, sessions | Intérêt légitime | Visiteurs, lecteurs | Empreinte (SHA-256) de l'adresse IP ou de l'e-mail ; empreinte du jeton de session | Personne | 24 heures ; sessions 30 jours |
| Facturation (quand Stripe sera ouvert) | Encaisser et facturer | Obligation légale | Lecteurs payants | Montant, date, référence | Prestataire de paiement, comptable | 10 ans |

Aucune donnée sensible (article 9) n'est demandée. Aucun profilage, aucune publicité, aucune mesure d'audience.

## 2. Sous-traitants (article 28)

| Prestataire | Rôle | Lieu des données | Garanties à vérifier |
|---|---|---|---|
| Vercel Inc. | Hébergement de l'application | Francfort (région fra1) ; société américaine | Accepter le DPA de Vercel (clauses contractuelles types / Data Privacy Framework) |
| Neon | Base PostgreSQL | Francfort ; société américaine | Accepter le DPA de Neon |
| Anthropic | Relecture automatique des messages de la discussion | États-Unis | DPA d'Anthropic (inclus dans ses conditions commerciales), clauses contractuelles types ; données d'API non utilisées pour l'entraînement |
| [Prestataire SMTP, quand il sera choisi] | Envoi des e-mails de confirmation et de mot de passe | [UE de préférence] | DPA |
| [Stripe, quand le paiement sera ouvert] | Paiement | UE / États-Unis | DPA de Stripe |

YouTube (lecteur vidéo chargé seulement au clic, youtube-nocookie.com) agit en responsable de traitement indépendant ; la politique de confidentialité le signale.

## 3. Ce que l'application fait déjà (vérifié dans le code)

- Information des personnes : page `/confidentialite`, liée depuis l'inscription et le pied de page ; charte de la discussion dans `/conditions#charte`.
- Consentement : case obligatoire à l'inscription (conditions et confidentialité) ; entrée dans la discussion par un choix explicite (pseudonyme, charte, âge).
- Mineurs : participation à la discussion à partir de 15 ans ou avec l'accord d'un parent (loi Informatique et Libertés, art. 45).
- Minimisation : un prénom ou pseudonyme suffit ; pseudonyme distinct dans la discussion ; adresses IP et e-mails des compteurs de tentatives enregistrés seulement sous forme d'empreinte ; en production, les e-mails non envoyés ne sont pas recopiés dans les journaux.
- Droits exercés directement depuis « Mon compte » : export complet en JSON (compte, accès, carnet, notes, textes gardés, discussion), rectification du nom et du pseudonyme, retrait d'un message, retrait du consentement (quitter la discussion), suppression du compte et de toutes les données.
- Décision automatisée : la relecture par l'IA ne sanctionne jamais seule ; réexamen humain sur demande (article 22).
- Durées : effacement automatique chaque nuit (`purgePersonalData`, `src/lib/privacy.ts`, appelé par `/api/taches`) des comptes inactifs depuis 1 an, des sessions expirées, des liens e-mail périmés, des traces de tentatives (24 h) et des messages refusés (30 jours).
- Sécurité (article 32) : HTTPS et HSTS, argon2id pour les mots de passe, jetons conservés en empreinte, cookie `httpOnly`, limitation des tentatives, en-têtes de sécurité (CSP), polices servies localement, vidéo chargée au clic.
- Cookies : un seul cookie, indispensable (session) ; choix du thème en stockage local ; donc pas de bandeau de consentement nécessaire (lignes directrices de la CNIL).

## 4. Ce qui reste aux Éditions M-Éditer

Identité de l'éditeur (K-bis du 21 septembre 2026), directeur de la publication et hébergeurs complétés le 22 décembre 2026.

1. Désigner un médiateur de la consommation (obligatoire avant d'ouvrir le paiement) et l'indiquer dans les conditions d'utilisation.
2. Accepter les DPA de Vercel, Neon et Anthropic depuis leurs consoles, et les garder avec ce registre.
3. Tenir ce registre à jour à chaque nouveau traitement (paiement Stripe, envoi d'e-mails).
4. Procédure de violation de données : noter l'incident, évaluer le risque, notifier la CNIL sous 72 heures (notifications.cnil.fr) si risque, informer les lecteurs si risque élevé.
5. Répondre aux demandes de droits sous un mois.
