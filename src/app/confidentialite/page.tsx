import { LegalPage } from "@/components/LegalPage";
import { RETENTION } from "@/lib/privacy";
import { REFUSED_KEPT_DAYS } from "@/lib/discussion";
import { SESSION_DAYS } from "@/lib/accounts";

export const metadata = { title: "Politique de confidentialité" };

// Information des personnes (RGPD, articles 12 à 14). Les durées viennent du code qui les applique (src/lib/privacy.ts).
export default function Page() {
  return (
    <LegalPage title="Politique de confidentialité">
      <p>
        Mon café philo collecte le moins de données possible : ce qu&apos;il faut pour vous donner accès à l&apos;application et
        garder votre travail. Votre carnet est privé, rien n&apos;est vendu, il n&apos;y a ni publicité ni mesure d&apos;audience.
      </p>

      <section className="stack">
        <h2>Responsable du traitement</h2>
        <p>
          Les Éditions M-Éditer, SARL dont le siège est aux Creusettes, 44330 Vallet (RCS Nantes 451 383 517), représentées par leur gérant, Stéphane Vendé, sont responsables du traitement de vos données.
          Contact pour toute question sur vos données : <a href="mailto:contact_editions_m-editer@orange.fr">contact_editions_m-editer@orange.fr</a>.
        </p>
      </section>

      <section className="stack">
        <h2>Données collectées</h2>
        <ul>
          <li><b>Votre compte</b> : adresse e-mail, prénom ou pseudonyme, empreinte de votre mot de passe (jamais le mot de passe lui-même), date d&apos;inscription et de confirmation de l&apos;adresse.</li>
          <li><b>Votre accès</b> : dates de vos périodes d&apos;essai ou d&apos;accès et, le cas échéant, montant et référence du paiement (aucune donnée de carte bancaire n&apos;est conservée par l&apos;application).</li>
          <li><b>Votre travail</b> : les versions de votre carnet, vos notes de travail (réponse à la question ouverte, notes d&apos;écoute, problème) et les textes que vous gardez.</li>
          <li><b>La discussion entre lecteurs</b>, si vous y entrez : votre pseudonyme de discussion, la date d&apos;acceptation de la charte, vos messages, le résultat de leur relecture et les signalements que vous faites.</li>
          <li><b>Données techniques</b> : un identifiant de session pour vous garder connecté, et, pour limiter les tentatives abusives (connexion, inscription), une empreinte de votre adresse IP ou de votre adresse e-mail effacée après {RETENTION.rateEventsHours} heures.</li>
        </ul>
      </section>

      <section className="stack">
        <h2>Pourquoi, et sur quelle base</h2>
        <ul>
          <li><b>Fournir le service</b> (compte, question du jour, carnet, archives, accès payé) : exécution du contrat que vous acceptez en vous inscrivant.</li>
          <li><b>La discussion entre lecteurs</b> : votre consentement, donné en y entrant, que vous retirez à tout moment en la quittant.</li>
          <li><b>La relecture des messages et le traitement des signalements</b> : l&apos;intérêt légitime des Éditions M-Éditer à garder une discussion respectueuse, et leurs obligations d&apos;hébergeur de contenus.</li>
          <li><b>La sécurité</b> (limitation des tentatives, sessions) : intérêt légitime à protéger votre compte et l&apos;application.</li>
          <li><b>La facturation</b>, quand le paiement sera ouvert : obligation légale de conserver les pièces comptables.</li>
        </ul>
        <p>Vos données ne sont ni vendues, ni louées, ni utilisées à des fins publicitaires ou de profilage.</p>
      </section>

      <section className="stack">
        <h2>Qui y a accès</h2>
        <p>
          <b>Votre carnet est privé.</b> Personne ne le lit, pas même l&apos;équipe : le tableau de bord de l&apos;équipe ne montre que des
          chiffres d&apos;ensemble. Seule la version que vous choisissez de partager dans la discussion est visible des autres lecteurs,
          sous votre pseudonyme.
        </p>
        <p>
          Dans la discussion, les autres lecteurs voient seulement votre pseudonyme et vos messages publiés, jamais votre nom ni
          votre adresse e-mail. L&apos;équipe des Éditions M-Éditer voit, pour relire les messages douteux ou signalés, le message, le
          pseudonyme et la question.
        </p>
        <p>L&apos;équipe voit l&apos;adresse e-mail et les dates d&apos;accès des comptes, pour gérer les accès et répondre à vos demandes.</p>
      </section>

      <section className="stack">
        <h2>Prestataires (sous-traitants)</h2>
        <ul>
          <li><b>Hébergement de l&apos;application</b> : Vercel Inc., serveurs à Francfort (Union européenne).</li>
          <li><b>Base de données</b> : Neon, serveurs à Francfort (Union européenne).</li>
          <li>
            <b>Relecture automatique de la discussion</b> : Claude, service d&apos;intelligence artificielle de la société Anthropic
            (États-Unis). Lui sont transmis seulement le texte du message relu (et, pour une réponse, le message auquel elle répond),
            la question du jour et le pseudonyme. Ni votre nom, ni votre adresse e-mail, ni votre carnet ne lui sont transmis.
            Anthropic n&apos;utilise pas ces textes pour entraîner ses modèles.
          </li>
        </ul>
        <p>
          Ces prestataires agissent sur instruction des Éditions M-Éditer, dans le cadre d&apos;un contrat de sous-traitance conforme
          à l&apos;article 28 du RGPD. Quand une société établie hors de l&apos;Union européenne peut accéder aux données, le transfert est
          encadré par les clauses contractuelles types de la Commission européenne ou par le cadre de protection des données
          UE-États-Unis.
        </p>
      </section>

      <section className="stack">
        <h2>Décisions automatisées</h2>
        <p>
          La relecture automatique peut ne pas publier un message ou le transmettre à l&apos;équipe ; elle ne décide jamais seule
          d&apos;une sanction comme l&apos;exclusion. Vous pouvez demander qu&apos;une personne de l&apos;équipe réexamine toute décision sur vos
          messages (article 22 du RGPD), comme le prévoit la charte de la discussion.
        </p>
      </section>

      <section className="stack">
        <h2>Combien de temps</h2>
        <ul>
          <li><b>Compte, carnet, notes et textes gardés</b> : jusqu&apos;à la suppression de votre compte, et au plus {RETENTION.accountYears === 1 ? "un an" : `${RETENTION.accountYears} ans`} après la fin de votre dernier accès ; ils sont alors effacés automatiquement.</li>
          <li><b>Messages de la discussion</b> : tant que vous ne les retirez pas, que vous ne quittez pas la discussion et que votre compte existe. Un message refusé reste visible de vous seul {REFUSED_KEPT_DAYS} jours, pour que vous puissiez le reformuler, puis il est effacé. Les signalements sont effacés avec le message qu&apos;ils concernent.</li>
          <li><b>Sessions de connexion</b> : {SESSION_DAYS} jours au plus. <b>Liens de confirmation et de réinitialisation</b> : effacés {RETENTION.tokenDays} jours après leur expiration ou leur usage. <b>Traces de limitation des tentatives</b> : {RETENTION.rateEventsHours} heures.</li>
          <li><b>Pièces de facturation</b>, quand le paiement sera ouvert : 10 ans, comme l&apos;exige la loi.</li>
        </ul>
      </section>

      <section className="stack">
        <h2>Vos droits</h2>
        <p>Vous pouvez à tout moment, directement depuis « Mon compte » :</p>
        <ul>
          <li>télécharger toutes vos données (compte, accès, carnet, notes, textes gardés, discussion), au format JSON (droit d&apos;accès et à la portabilité) ;</li>
          <li>corriger votre prénom ou pseudonyme et votre pseudonyme de discussion (droit de rectification) ;</li>
          <li>retirer un message, quitter la discussion (retrait du consentement) ou supprimer votre compte et toutes vos données (droit à l&apos;effacement).</li>
        </ul>
        <p>
          Pour toute autre demande (changement d&apos;adresse e-mail, limitation, opposition, réexamen d&apos;une décision de modération,
          question sur vos données) : <a href="mailto:contact_editions_m-editer@orange.fr">contact_editions_m-editer@orange.fr</a>. Une réponse vous est apportée dans un délai d&apos;un mois. Si
          vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL (www.cnil.fr).
        </p>
      </section>

      <section className="stack">
        <h2>Lecteurs mineurs</h2>
        <p>
          L&apos;application s&apos;adresse aussi aux lycéens. Pour participer à la discussion entre lecteurs, qui repose sur le
          consentement, un lecteur de moins de 15 ans doit avoir l&apos;accord d&apos;un de ses parents.
        </p>
      </section>

      <section className="stack">
        <h2>Cookies et stockage local</h2>
        <p>
          L&apos;application utilise un seul cookie, indispensable, pour maintenir votre connexion. Si vous choisissez le mode clair ou
          sombre, ce choix est gardé dans votre navigateur (stockage local), sans rien transmettre. Ni l&apos;un ni l&apos;autre ne servent à
          vous suivre : aucun consentement n&apos;est donc demandé. Il n&apos;y a ni outil de mesure d&apos;audience ni publicité.
        </p>
        <p>
          Les polices de caractères sont servies par l&apos;application elle-même. Les vidéos YouTube ne sont chargées que lorsque vous
          cliquez sur le lecteur, via le domaine youtube-nocookie.com : YouTube applique alors sa propre politique de
          confidentialité. Les liens vers d&apos;autres sites (dictionnaire du CNRTL, articles de presse, boutique) ouvrent ces sites,
          qui appliquent leurs propres règles.
        </p>
      </section>

      <section className="stack">
        <h2>Sécurité</h2>
        <p>
          Les échanges sont chiffrés (HTTPS). Les mots de passe sont protégés par l&apos;algorithme argon2id, les jetons de session et
          les liens envoyés par e-mail ne sont conservés que sous forme d&apos;empreinte, et les tentatives de connexion sont limitées. En
          cas de violation de données présentant un risque pour vous, la CNIL est prévenue sous 72 heures et vous êtes informé.
        </p>
      </section>
    </LegalPage>
  );
}
