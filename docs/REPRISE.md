# Reprendre le travail sur Mon café philo

Ce fichier permet à toute personne (ou à une nouvelle session de Claude) de reprendre le projet après une coupure.

## À faire par Stéphane
- Voir `docs/A-FAIRE-STEPHANE.md` (liste et pas à pas, mis à jour le 22 décembre 2026).

## Où en est-on
- Étapes 1 à 4 : validées par Stéphane (Éditions M-Éditer) le 26 octobre 2026.
- Étape 5 (automatisation YouTube) : livrée le 26 octobre 2026, en attente de validation. Voir `docs/bilans/bilan-04-etape5.md`.
- 26 octobre 2026 : test réussi sur la vraie playlist (852 Shorts, 830 reliés à une conférence ou un extrait de plus de 3 minutes). Voir `docs/bilans/bilan-05-test-playlist.md`.
- Prochaine étape après validation : étape 6 (forum, modération, paiement Stripe).
- Tarif validé : 20 € TTC pour 355 jours, après 10 jours gratuits. Aucun renouvellement automatique.

## Règles de travail demandées par Stéphane
1. Avancer par étapes et attendre sa validation explicite avant l'étape suivante.
2. Après chaque livraison, joindre un bilan (fait / reste à faire) dans une archive zip téléchargeable contenant aussi le code, pour pouvoir reprendre en cas de coupure.
3. Ne jamais inventer d'intervenant, de livre, de citation ni de lien vidéo.

## Principe philosophique de l'application
On ne philosophe pas vraiment tant que l'on ne pose pas un problème, qu'on ne l'instruit pas et qu'on ne s'y confronte pas pour le surmonter, avec et pour les autres. Les solutions évidentes et les réponses sans analyse sont sources d'erreur, et même de faute.
C'est pourquoi la page « Je suis » pose, avant la version 3, le problème à surmonter propre à chaque question et demande au lecteur sa solution (voir `src/components/JeSuis.tsx` et `src/lib/ai.ts`).

## « Je pense » en deux temps (21 décembre 2026)
- Version de sortie : plus de questions de test (`TEST_SHEET_IDS` vide), une seule question du jour pour tous.
- Premier temps : la question ouverte, construite à partir de l'alternative (sa première branche, voir `src/lib/open-question.ts`), avec un court texte de philosophie quand la fiche en a un (`opening_text`). Le lecteur peut noter sa réponse (notes de travail, rubrique `ouverte`) ou passer sans écrire.
- Second temps : la question alternative et la première réflexion du carnet.
- Le texte se lit en pleine page (`/texte/<fiche>`), s'imprime ou s'enregistre en PDF, et se télécharge en Word.
- Les textes sont recopiés d'éditions du domaine public, jamais proposés par l'IA (`src/lib/openings.ts`).

## Où trouver les choses
- Code : dépôt GitHub `stephanevende-gif/mon-cafe-philo`, branche `main`.
- Maquettes validées : `docs/maquettes/` (phase 1 et étape 3).
- Bilans : `docs/bilans/`.
- Démarrage local : voir `README.md`.

## Base de textes et outils de la colonne de droite (22 décembre 2026)

- **Base de textes** : `data/textes-philosophie.json.gz`, 650 textes distincts tirés des 861 sujets du bac 1996-2012 (travail « Textes et notions », bilan 61). Seuls les textes dont l'œuvre est connue avec certitude sont repris (les 106 « à part » sont exclus) ; les sujets au texte identique sont fusionnés. Table `philo_texts` (migration 0013), chargée et mise à jour à chaque déploiement par `scripts/prepare-test.ts` (`loadPhiloTexts`).
- **Recherche** : `/textes` (mot, auteur, notion) et `/textes/[id]` (texte entier, mots surlignés, sujets du bac). Comparaison sans accents ; chaque mot cherché est un début de mot (« désirs » trouve désir, désirer). Réservé aux lecteurs dont l'accès est actif, comme les archives.
- **Colonne de droite** : « Un mot à éclaircir ? » et « Rechercher un texte » sur « Je pense » (les deux temps) et « Je suis ». Sur « Donc ? », les deux outils sont à côté de la vidéo, sous les notes d'écoute.
- **Droits** : décision de Stéphane, tous les textes sont affichés en entier au titre du droit de citation, y compris ceux d'auteurs morts il y a moins de 70 ans.

## Discussion entre lecteurs (22 décembre 2026, PR 38)

- Tables `discussion_members` (pseudonyme, acceptation de la charte, exclusion), `discussion_posts` (réflexions partagées et réponses, état `publie` / `en_attente` / `refuse` / `retire`), `discussion_reports` (migration 0015).
- Logique : `src/lib/discussion.ts` ; actions : `src/app/actions/discussion.ts` ; pages : `/discussion/[fiche]`, `/admin/discussion`, rubriques dans `/compte` et « Je suis ».
- Charte : `src/lib/charte.ts`, source unique pour les conditions d'utilisation et pour la relecture par l'IA (`moderateMessage` dans `src/lib/ai.ts`).
- Décision de Stéphane : l'IA modère, les cas très douteux vont à Stéphane. Sans IA disponible, tout attend l'équipe.
- Bilan : `docs/bilans/bilan-discussion-entre-lecteurs.md`.
## Textes d'introduction automatiques, textes liés, textes gardés (22 décembre 2026)

- **Texte d'introduction automatique** (`src/lib/base-openings.ts`) : pour chaque fiche validée sans texte d'ouverture, les 8 textes de la base les plus proches (notions communes, puis mots de la question) sont proposés à l'IA (`chooseOpeningText`), qui en retient un ; sans IA, le premier candidat. Un texte déjà présent n'est jamais remplacé, et un texte déjà choisi pour une autre fiche n'est pas repris. Lancé à chaque déploiement pour les 8 jours à venir, et par la tâche quotidienne pour aujourd'hui et demain. Validation automatique, décidée par Stéphane.
- **« Approfondir »** : trois textes de la base proches de la question (hors texte d'introduction), avec lien vers le texte entier.
- **Textes gardés** : table `saved_texts` (migration 0014). Sur la page d'un texte : garder dans le carnet, citer la sélection dans « Je suis » (la citation est ajoutée à la zone de réflexion), télécharger en Word, imprimer. « Mes fiches » liste les textes gardés.
- **Mode sombre** : la PR 31 a été reprise dans la PR 36, conflits résolus.

## Stabilisation et sécurité (22 décembre 2026)

- Version stable : le commit `b6b6758` de main (22 décembre 2026) est le point de retour en cas de problème. L'étiquette Git n'a pas pu être créée depuis l'environnement de travail ; elle peut l'être sur GitHub (Releases > Draft a new release, sur ce commit).
- Dépendances : `npm audit fix` sans changement de version majeure. Restent signalées, à traiter dans une mise à jour dédiée (versions majeures) : drizzle-orm (injection par identifiants SQL : l'application n'utilise que des identifiants fixes), nodemailer (paramètres SMTP fournis par l'application, pas par les lecteurs), zod 3 → 4 (utilisé par les appels à l'IA), next 15 → 16.
- En-tête HSTS ajouté aux en-têtes de sécurité.
- Vérification des 264 références identifiées d'après le passage : `verification-264-references.csv` dans les fichiers du projet. Aucune attribution contredite.
