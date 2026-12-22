import { LegalPage } from "@/components/LegalPage";
import { PAID_DAYS, PRICE_CENTS, TRIAL_DAYS } from "@/lib/access";
import { CHARTE_CONTESTATION, CHARTE_DEVISE, CHARTE_ESPRIT, CHARTE_INTERDITS, CHARTE_LIBERTES, CHARTE_MODERATION } from "@/lib/charte";

export const metadata = { title: "Conditions d'utilisation" };

export default function Page() {
  return (
    <LegalPage title="Conditions générales d'utilisation et de vente">
      <section className="stack">
        <h2>Le service</h2>
        <p>Mon café philo propose chaque jour une question philosophique, une piste de réflexion, des vidéos d&apos;intervenants réels issues de la chaîne des Éditions M-Éditer et un carnet personnel.</p>
      </section>
      <section className="stack">
        <h2>Accès et prix</h2>
        <p>Chaque nouveau compte bénéficie de {TRIAL_DAYS} jours d&apos;accès gratuit, sans moyen de paiement. L&apos;accès peut ensuite être prolongé de {PAID_DAYS} jours pour {PRICE_CENTS / 100} € TTC, par un paiement unique. Il n&apos;y a aucun renouvellement automatique.</p>
        <p>[Droit de rétractation, modalités de remboursement et service client à compléter.]</p>
      </section>
      <section className="stack" id="charte">
        <h2>Discussion entre lecteurs : la charte</h2>
        <p className="charte">« {CHARTE_DEVISE} »</p>
        <p>
          La discussion est facultative. On y entre depuis « Mon compte » ou depuis la page d&apos;une discussion, en choisissant un
          pseudonyme et en acceptant cette charte. On n&apos;y publie que ce que l&apos;on choisit : une version de son carnet, partagée
          depuis la page « Je suis », et des réponses aux réflexions des autres lecteurs. Le reste du carnet demeure privé.
        </p>
        <h3>Ce que la discussion attend de chacun</h3>
        <ul>{CHARTE_ESPRIT.map((r) => <li key={r.title}><b>{r.title}.</b> {r.text}</li>)}</ul>
        <h3>Ce qui n&apos;est pas publié</h3>
        <ul>{CHARTE_INTERDITS.map((t) => <li key={t}>{t}</li>)}</ul>
        <p>{CHARTE_LIBERTES}</p>
        <h3>Comment les messages sont relus</h3>
        {CHARTE_MODERATION.map((t) => <p key={t}>{t}</p>)}
        <h3>Contester une décision</h3>
        <p>{CHARTE_CONTESTATION}</p>
        <h3>Retirer ses messages, quitter la discussion</h3>
        <p>
          Chacun peut retirer un de ses messages à tout moment. Quitter la discussion, depuis « Mon compte », retire toutes ses
          contributions ; une réflexion à laquelle d&apos;autres lecteurs ont répondu laisse alors la mention « Réflexion retirée par
          son auteur », sans texte ni pseudonyme, pour que leurs réponses restent lisibles. Supprimer son compte a le même effet.
        </p>
        <p>
          Chaque auteur reste propriétaire de ses messages. En les publiant, il autorise seulement leur affichage aux autres
          lecteurs de l&apos;application, tant qu&apos;il ne les retire pas.
        </p>
      </section>
    </LegalPage>
  );
}
