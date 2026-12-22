import Link from "next/link";
import { joinDiscussionAction } from "@/app/actions/discussion";
import { CHARTE_DEVISE } from "@/lib/charte";
import { PendingButton } from "./PendingButton";

// Entrée dans la discussion : un pseudonyme et l'acceptation de la charte. Sert aussi à changer de pseudonyme.
export function DiscussionJoin({ retour, current, reason }: { retour: string; current?: string; reason?: string }) {
  return (
    <form action={joinDiscussionAction} className="stack" style={{ gap: 12 }}>
      <input type="hidden" name="retour" value={retour} />
      {reason && <p className="notice error" role="alert">{reason}</p>}
      <label>
        {current ? "Changer de pseudonyme" : "Mon pseudonyme dans la discussion"}
        <input type="text" name="pseudonyme" id="pseudonyme" defaultValue={current ?? ""} minLength={3} maxLength={30} required autoComplete="off" />
        <span className="hint">
          Seul ce pseudonyme apparaît : jamais votre nom ni votre adresse e-mail. Évitez votre vrai nom.
        </span>
      </label>
      {current ? (
        <>
          <input type="hidden" name="charte" value="oui" />
          <input type="hidden" name="age" value="oui" />
        </>
      ) : (
        <>
        <label className="check">
          <input type="checkbox" name="age" value="oui" required />{" "}
          <span>J&apos;ai 15 ans ou plus, ou l&apos;un de mes parents est d&apos;accord pour que je participe à la discussion.</span>
        </label>
        <label className="check">
          <input type="checkbox" name="charte" value="oui" required />{" "}
          <span>
            J&apos;accepte la <Link href="/conditions#charte">charte de la discussion</Link> : « {CHARTE_DEVISE} » Je sais que mes
            messages sont relus avant publication, notamment par une intelligence artificielle.
          </span>
        </label>
        </>
      )}
      <div className="row">
        <PendingButton pending="Vérification du pseudonyme…" className={current ? "btn" : "btn primary"}>
          {current ? "Changer de pseudonyme" : "Entrer dans la discussion"}
        </PendingButton>
      </div>
    </form>
  );
}
