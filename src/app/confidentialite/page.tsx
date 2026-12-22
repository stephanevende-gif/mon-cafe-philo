import { LegalPage } from "@/components/LegalPage";

export const metadata = { title: "Politique de confidentialité" };

export default function Page() {
  return (
    <LegalPage title="Politique de confidentialité">
      <section className="stack">
        <h2>Données collectées</h2>
        <p>Pour fonctionner, l&apos;application conserve : votre adresse e-mail, votre prénom ou pseudonyme, une empreinte de votre mot de passe (jamais le mot de passe lui-même), les réflexions de votre carnet, vos notes de travail et les dates de vos périodes d&apos;accès.</p>
        <p>Si vous entrez dans la discussion entre lecteurs : votre pseudonyme de discussion, la date à laquelle vous avez accepté la charte, les messages que vous publiez (réflexions partagées et réponses), le résultat de leur relecture et les signalements que vous faites.</p>
      </section>
      <section className="stack">
        <h2>Finalités et base légale</h2>
        <p>Ces données servent uniquement à fournir le service auquel vous vous êtes inscrit (exécution du contrat). Elles ne sont ni vendues, ni utilisées à des fins publicitaires.</p>
        <p>La discussion entre lecteurs repose sur votre consentement : vous y entrez par un choix explicite et vous pouvez le retirer à tout moment en quittant la discussion, ce qui retire toutes vos contributions. La relecture des messages et le traitement des signalements reposent sur l&apos;intérêt légitime des Éditions M-Éditer à garder une discussion respectueuse, et sur leurs obligations d&apos;hébergeur de contenus.</p>
      </section>
      <section className="stack">
        <h2>Votre carnet</h2>
        <p>Votre carnet est privé. Il n&apos;est publié nulle part sans votre choix explicite : seule la version que vous choisissez de partager dans la discussion est visible des autres lecteurs, sous votre pseudonyme.</p>
      </section>
      <section className="stack">
        <h2>La discussion entre lecteurs</h2>
        <p>Les autres lecteurs voient seulement votre pseudonyme de discussion et vos messages publiés, jamais votre nom, votre adresse e-mail ni votre carnet. L&apos;équipe des Éditions M-Éditer voit, pour relire les messages douteux ou signalés, le message, le pseudonyme et la question ; elle ne lit pas votre carnet.</p>
        <p>
          <b>Relecture automatique.</b> Avant publication, le texte de chaque message (et, pour une réponse, le message auquel il répond),
          la question du jour et votre pseudonyme sont transmis à Claude, un service d&apos;intelligence artificielle de la société
          Anthropic (États-Unis), qui agit comme sous-traitant pour vérifier le respect de la charte. Ni votre nom, ni votre adresse
          e-mail, ni votre carnet ne lui sont transmis. Anthropic n&apos;utilise pas ces textes pour entraîner ses modèles et ne les conserve
          que le temps nécessaire au service et à la sécurité. Ce transfert hors de l&apos;Union européenne est encadré par les clauses
          contractuelles types de la Commission européenne.
        </p>
        <p>
          La relecture automatique peut refuser un message ou le transmettre à l&apos;équipe ; elle ne décide jamais seule d&apos;une
          sanction. Vous pouvez demander qu&apos;une personne de l&apos;équipe réexamine toute décision (article 22 du RGPD), comme le
          prévoit la charte de la discussion.
        </p>
      </section>
      <section className="stack">
        <h2>Cookies et vidéos</h2>
        <p>L&apos;application utilise un seul cookie, indispensable, pour maintenir votre connexion. Les vidéos YouTube ne sont chargées que lorsque vous cliquez sur le lecteur, via le domaine youtube-nocookie.com. YouTube applique alors sa propre politique de confidentialité.</p>
      </section>
      <section className="stack">
        <h2>Vos droits</h2>
        <p>Depuis votre compte, vous pouvez télécharger toutes vos données (y compris vos messages de la discussion), changer de pseudonyme, quitter la discussion, retirer chacun de vos messages et supprimer votre compte. Pour toute autre demande (accès, rectification, effacement, limitation, opposition, réexamen d&apos;une décision de modération) : [adresse e-mail du responsable]. Une réponse vous est apportée sous un mois. Vous pouvez aussi saisir la CNIL (www.cnil.fr).</p>
      </section>
      <section className="stack">
        <h2>Durée de conservation</h2>
        <p>Compte et carnet : [durée à confirmer par les Éditions M-Éditer, proposition : 3 ans] après la fin de votre dernier accès, puis suppression. Les sessions de connexion expirent après 30 jours.</p>
        <p>Discussion : vos messages publiés restent en ligne tant que vous ne les retirez pas, que vous ne quittez pas la discussion et que votre compte existe. Un message refusé reste visible de vous seul pendant 30 jours, pour que vous puissiez le reformuler, puis il est effacé. Les signalements sont conservés avec le message qu&apos;ils concernent, et effacés avec lui.</p>
      </section>
    </LegalPage>
  );
}
