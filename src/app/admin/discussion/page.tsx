import Link from "next/link";
import { db } from "@/db";
import { Notice } from "@/components/Notice";
import { banAction, decideAction } from "@/app/actions/discussion";
import { aiEnabled } from "@/lib/ai";
import { REPORT_REASONS, moderationQueue, type ReportReason } from "@/lib/discussion";
import { formatDate, formatTime } from "@/lib/dates";

export const metadata = { title: "Discussion à relire" };

type Props = { searchParams: Promise<{ message?: string }> };

// File de relecture de l'équipe : les messages que l'IA a jugés douteux (ou n'a pas pu relire), et les messages signalés.
export default async function Page({ searchParams }: Props) {
  const sp = await searchParams;
  const queue = await moderationQueue(db);

  return (
    <div className="stack-lg">
      <h1 className="page-title">Discussion à relire</h1>
      <Notice code={sp.message} />
      <p className="small muted">
        Les messages clairement conformes sont publiés et les messages clairement contraires à la charte sont refusés par la
        relecture automatique{aiEnabled() ? "" : " (désactivée : sans clé Anthropic, chaque message attend ici)"}. Ici
        n&apos;arrivent que les cas douteux et les messages signalés par les lecteurs. Seuls les pseudonymes sont montrés.
      </p>
      {queue.length === 0 ? (
        <p className="notice ok">Rien à relire pour l&apos;instant.</p>
      ) : (
        queue.map(({ post, pseudonym, banned, question, reports, reasons }) => (
          <article key={post.id} className="version stack" style={{ gap: 10 }}>
            <div className="meta">
              <span>{pseudonym ?? "Auteur parti"} · {post.parentId ? "réponse" : "réflexion partagée"}</span>
              <span>{formatDate(post.createdAt)}, {formatTime(post.createdAt)}</span>
            </div>
            <span className="small muted">Question : {question} · <Link href={`/discussion/${post.sheetId}`}>voir la discussion</Link></span>
            <div className="row" style={{ gap: 6 }}>
              {post.status === "en_attente" && <span className="tag warn">en attente</span>}
              {post.status === "publie" && <span className="tag ok">publié</span>}
              {post.status === "refuse" && <span className="tag neutral">refusé</span>}
              {reports ? <span className="tag warn">{reports} signalement{reports > 1 ? "s" : ""}</span> : null}
            </div>
            <p>{post.body}</p>
            {post.moderationReason && <p className="small muted">Relecture : {post.moderationReason}</p>}
            {reasons?.length ? (
              <p className="small muted">Motifs : {[...new Set(reasons)].map((r) => REPORT_REASONS[r as ReportReason] ?? r).join(", ")}</p>
            ) : null}
            <div className="row" style={{ alignItems: "end" }}>
              <form action={decideAction}>
                <input type="hidden" name="message" value={post.id} />
                <input type="hidden" name="decision" value="publier" />
                <button className="btn primary small" type="submit">{post.status === "publie" ? "Maintenir" : "Publier"}</button>
              </form>
              <form action={decideAction} className="row" style={{ alignItems: "end" }}>
                <input type="hidden" name="message" value={post.id} />
                <input type="hidden" name="decision" value="refuser" />
                <label className="small" style={{ minWidth: 240 }}>
                  Explication pour l&apos;auteur
                  <input type="text" name="raison" maxLength={400} placeholder="Quelle règle de la charte, et comment reformuler" />
                </label>
                <button className="btn small" type="submit">Refuser</button>
              </form>
              <form action={decideAction}>
                <input type="hidden" name="message" value={post.id} />
                <input type="hidden" name="decision" value="retirer" />
                <button className="btn small" type="submit">Retirer</button>
              </form>
              {post.userId && (
                <form action={banAction}>
                  <input type="hidden" name="lecteur" value={post.userId} />
                  <input type="hidden" name="exclure" value={banned ? "non" : "oui"} />
                  <button className="btn danger small" type="submit">{banned ? "Lever l'exclusion" : "Exclure l'auteur de la discussion"}</button>
                </form>
              )}
            </div>
          </article>
        ))
      )}
      <p className="small muted">
        Refuser : le message reste visible de son seul auteur, avec l&apos;explication. Retirer : le message disparaît (ou ne garde
        ni texte ni auteur s&apos;il a des réponses). Exclure : l&apos;auteur ne peut plus écrire dans la discussion ; son compte et son
        carnet restent intacts.
      </p>
    </div>
  );
}
