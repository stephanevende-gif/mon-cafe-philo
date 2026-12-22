import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "@/db";
import { AccessEnded } from "@/components/AccessEnded";
import { PrintButton } from "@/components/PrintButton";
import { currentAccess, requireUser } from "@/lib/auth";
import { getPhiloText, queryStems, fold, referenceOf } from "@/lib/philo-texts";
import { isKept } from "@/lib/saved-texts";
import { toggleKeptText } from "@/app/actions/textes";
import { Citer } from "@/components/Citer";
import { testSheets } from "@/lib/test-version";

export const dynamic = "force-dynamic";
export const metadata = { title: "Texte de philosophie" };

// Un texte de la base en pleine page, avec les mots cherchés surlignés et ses notions.
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ q?: string; auteur?: string; notion?: string; page?: string; retour?: string }> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const user = await requireUser(`/textes/${encodeURIComponent(id)}`);
  if ((await testSheets()).length) redirect("/#questions-test");
  if (!(await currentAccess())?.active) return <main className="page"><AccessEnded /></main>;
  const n = Number(id);
  const text = Number.isInteger(n) && n > 0 ? await getPhiloText(db, n) : null;
  if (!text) notFound();
  const q = sp.q?.trim().slice(0, 100) || "";
  const stems = q ? queryStems(q) : [];
  const back = new URLSearchParams();
  if (q) back.set("q", q);
  for (const k of ["auteur", "notion", "page"] as const) if (sp[k]) back.set(k, sp[k]!.slice(0, 80));
  if (sp.retour?.startsWith("/") && !sp.retour.startsWith("//")) back.set("retour", sp.retour);
  const paragraphs = text.body.split(/\n+/).filter((p) => p.trim());
  const retour = sp.retour?.startsWith("/") && !sp.retour.startsWith("//") ? sp.retour : null;
  // « Citer » mène à « Je suis » de la question d'où vient le lecteur, sinon à celle du jour.
  const journey = retour?.match(/^((?:\/question\/\d{4}-\d{2}-\d{2}|\/mes-fiches\/[0-9a-f-]{36})?)\/(?:je-pense|donc|je-suis|approfondir)/);
  const citeTarget = `${journey ? journey[1] : ""}/je-suis`;
  const kept = await isKept(db, user.id, text.id);
  const self = `/textes/${text.id}${(() => { const p = new URLSearchParams(); for (const [k, v] of Object.entries(sp)) if (v) p.set(k, v); return p.size ? `?${p}` : ""; })()}`;
  const firstSentence = (text.body.match(/^.+?[.!?](?=\s|$)/s)?.[0] ?? text.body.slice(0, 200)).replace(/\s+/g, " ").trim();

  return (
    <main className="page texte-seul">
      <div className="row no-print" style={{ justifyContent: "space-between" }}>
        {q || !retour ? (
          <Link className="small" href={`/textes${back.size ? `?${back}` : ""}`}>← Revenir à la recherche</Link>
        ) : (
          <Link className="small" href={retour}>← Revenir à la page précédente</Link>
        )}
      </div>
      <div className="row no-print outils-texte">
        <form action={toggleKeptText}>
          <input type="hidden" name="texte" value={text.id} />
          <input type="hidden" name="retour" value={self} />
          <input type="hidden" name="garder" value={kept ? "0" : "1"} />
          <button className={`btn small${kept ? "" : " primary"}`} type="submit">{kept ? "✓ Gardé dans mon carnet · retirer" : "Garder dans mon carnet"}</button>
        </form>
        <Citer reference={referenceOf(text)} firstSentence={firstSentence} target={citeTarget} />
        <a className="btn small" href={`/textes/${text.id}/word`} download>Télécharger en Word</a>
        <PrintButton label="Imprimer ou PDF" className="btn small" />
      </div>
      <p className="small muted no-print">Pour citer un passage, sélectionnez-le avant de cliquer sur « Citer dans ma réflexion ».</p>
      <span className="step-label">Texte de philosophie</span>
      <figure className="ouverture">
        <blockquote>
          {paragraphs.map((p, i) => (
            <p key={i}>
              {stems.length
                ? p.split(/([\p{L}\p{N}]+)/u).map((w, j) => (j % 2 === 1 && stems.some((s) => fold(w).startsWith(s)) ? <mark key={j}>{w}</mark> : w))
                : p}
            </p>
          ))}
        </blockquote>
        <figcaption>
          <span><b>{text.author}</b>, <i>{text.work}</i>{text.part ? `, ${text.part}` : ""}</span>
        </figcaption>
      </figure>
      <div className="stack small">
        <p><b>Notions</b> : {text.notions.join(", ")}</p>
        <p className="muted">Texte cité au titre du droit de citation, à des fins d&apos;enseignement.</p>
      </div>
    </main>
  );
}
