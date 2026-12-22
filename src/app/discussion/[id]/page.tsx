import Link from "next/link";
import { db } from "@/db";
import { currentAccess, requireUser } from "@/lib/auth";
import { formatDate, formatTime } from "@/lib/dates";
import { resolveSheetJourney } from "@/lib/journey";
import { CHARTE_DEVISE } from "@/lib/charte";
import { MAX_POST_LENGTH, REPORT_REASONS, getMember, listDiscussion, type ShownPost } from "@/lib/discussion";
import { replyAction, reportAction, withdrawAction } from "@/app/actions/discussion";
import { Question } from "@/components/Question";
import { Notice } from "@/components/Notice";
import { AccessEnded } from "@/components/AccessEnded";
import { DiscussionJoin } from "@/components/DiscussionJoin";
import { PendingButton } from "@/components/PendingButton";
import { SiteFoot } from "@/components/SiteFoot";

export const dynamic = "force-dynamic";
export const metadata = { title: "La discussion" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ message?: string; raison?: string }> };

const STATUS_TAG = {
  en_attente: <span className="tag neutral">en attente de relecture · visible de vous seul</span>,
  refuse: <span className="tag warn">non publié · visible de vous seul</span>,
} as const;

function Message({ post, sheetId, canAct, reply }: { post: ShownPost; sheetId: string; canAct: boolean; reply?: boolean }) {
  if (post.status === "retire")
    return <article className="version message retire" id={`m-${post.id}`}><p className="small muted">Réflexion retirée par son auteur.</p></article>;
  return (
    <article className={`version message${reply ? " reponse" : ""}${post.mine ? " moi" : ""}`} id={`m-${post.id}`}>
      <div className="meta">
        <span>{post.pseudonym ?? "Lecteur"}{post.mine && " (vous)"}</span>
        <span>{formatDate(post.createdAt)}, {formatTime(post.createdAt)}</span>
      </div>
      {(post.status === "en_attente" || post.status === "refuse") && <div>{STATUS_TAG[post.status]}</div>}
      <p>{post.body}</p>
      {post.reason && post.status !== "publie" && <p className="small relecture">{post.reason}</p>}
      <div className="row message-actions">
        {post.mine ? (
          <form action={withdrawAction}>
            <input type="hidden" name="fiche" value={sheetId} />
            <input type="hidden" name="message" value={post.id} />
            <button className="lien small" type="submit">{post.status === "refuse" ? "Supprimer" : "Retirer mon message"}</button>
          </form>
        ) : canAct && post.status === "publie" ? (
          post.reportedByMe ? (
            <span className="small muted">Vous avez signalé ce message.</span>
          ) : (
            <details className="signaler">
              <summary className="small">Signaler</summary>
              <form action={reportAction} className="row" style={{ marginTop: 8 }}>
                <input type="hidden" name="fiche" value={sheetId} />
                <input type="hidden" name="message" value={post.id} />
                <select name="motif" aria-label="Motif du signalement" defaultValue="personne">
                  {Object.entries(REPORT_REASONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <button className="btn small" type="submit">Envoyer le signalement</button>
              </form>
            </details>
          )
        ) : null}
      </div>
    </article>
  );
}

export default async function Page({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const here = `/discussion/${id}`;
  const user = await requireUser(here);
  const ctx = await resolveSheetJourney(id);
  const access = await currentAccess();
  if (!access?.active || !ctx.sheet) return <main className="page"><AccessEnded /></main>;
  const sheet = ctx.sheet;
  const [member, threads] = await Promise.all([getMember(db, user.id), listDiscussion(db, sheet.id, user.id)]);
  const canAct = !!member && !member.bannedAt;

  return (
    <main className="page">
      <div className="suis" style={{ marginTop: 8 }}>
        <div className="stack-lg">
          <div className="stack" style={{ gap: 8 }}>
            <span className="step-label">La discussion entre lecteurs</span>
            <h1 className="recall"><Question text={sheet.question} /></h1>
            <span className="theme"><Link href={`/mes-fiches/${sheet.id}/je-suis`}>← Revenir à mon carnet sur cette question</Link></span>
          </div>
          <Notice code={sp.message} />
          {sp.message === "pseudo_refuse" && sp.raison && <p className="small muted">{sp.raison}</p>}

          {!member ? (
            <section className="stack" id="discussion">
              <p>
                Lisez les réflexions des autres lecteurs. Pour partager la vôtre et leur répondre, choisissez un pseudonyme :
                vous pourrez retirer vos messages, ou quitter la discussion, à tout moment.
              </p>
              <DiscussionJoin retour={here} />
            </section>
          ) : member.bannedAt ? (
            <p className="notice error">Vous avez été exclu de la discussion : vous pouvez la lire, mais plus y écrire. Vous pouvez demander un réexamen aux Éditions M-Éditer.</p>
          ) : (
            <p className="small muted">
              Vous participez sous le pseudonyme <b>{member.pseudonym}</b>. Pour partager une réflexion, choisissez-en la version
              depuis <Link href={`/mes-fiches/${sheet.id}/je-suis#partager`}>votre carnet</Link>.
            </p>
          )}

          {threads.length === 0 ? (
            <p className="pending">Personne n&apos;a encore partagé de réflexion sur cette question. La vôtre peut ouvrir la discussion.</p>
          ) : (
            <div className="stack-lg">
              {threads.map((t) => (
                <section key={t.id} className="fil stack" aria-label={`Réflexion de ${t.pseudonym ?? "un lecteur"}`}>
                  <Message post={t} sheetId={sheet.id} canAct={canAct} />
                  {t.replies.length > 0 && (
                    <div className="reponses stack">
                      {t.replies.map((r) => <Message key={r.id} post={r} sheetId={sheet.id} canAct={canAct} reply />)}
                    </div>
                  )}
                  {canAct && t.status === "publie" && (
                    <details className="repondre">
                      <summary className="small">Répondre{t.pseudonym ? ` à ${t.pseudonym}` : ""}</summary>
                      <form action={replyAction} className="stack" style={{ marginTop: 8 }}>
                        <input type="hidden" name="fiche" value={sheet.id} />
                        <input type="hidden" name="parent" value={t.id} />
                        <label>
                          <span className="visually-hidden">Ma réponse</span>
                          <textarea name="texte" maxLength={MAX_POST_LENGTH} required placeholder="Une idée, une objection, une question : avec ses raisons." style={{ minHeight: 100 }} />
                          <span className="hint">Relue avant publication selon la charte. Publiée sous votre pseudonyme.</span>
                        </label>
                        <div className="row"><PendingButton pending="Relecture en cours…">Publier ma réponse</PendingButton></div>
                      </form>
                    </details>
                  )}
                </section>
              ))}
            </div>
          )}
        </div>
        <aside className="side">
          <div className="stack" style={{ gap: 10 }}>
            <span className="step-label" style={{ color: "var(--nuit)" }}>La charte</span>
            <p className="charte">« {CHARTE_DEVISE} »</p>
            <p className="small">
              Chaque message est relu avant publication. Un message contraire à la charte n&apos;est pas publié et son auteur
              reçoit une explication ; un cas douteux est relu par l&apos;équipe des Éditions M-Éditer.
            </p>
            <Link className="small" href="/conditions#charte">Lire toute la charte</Link>
          </div>
          {member && !member.bannedAt && (
            <p className="small muted">
              Quitter la discussion retire toutes vos contributions : depuis <Link href="/compte#discussion">Mon compte</Link>.
            </p>
          )}
        </aside>
      </div>
      <SiteFoot />
    </main>
  );
}
