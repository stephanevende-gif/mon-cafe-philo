import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "@/db";
import { AccessEnded } from "@/components/AccessEnded";
import { PrintButton } from "@/components/PrintButton";
import { currentAccess, requireUser } from "@/lib/auth";
import { getPhiloText, queryStems, fold } from "@/lib/philo-texts";
import { testSheets } from "@/lib/test-version";

export const dynamic = "force-dynamic";
export const metadata = { title: "Texte de philosophie" };

// Un texte de la base en pleine page, avec les mots cherchés surlignés et les sujets du bac où il a été proposé.
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ q?: string; retour?: string }> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  await requireUser(`/textes/${encodeURIComponent(id)}`);
  if ((await testSheets()).length) redirect("/#questions-test");
  if (!(await currentAccess())?.active) return <main className="page"><AccessEnded /></main>;
  const n = Number(id);
  const text = Number.isInteger(n) && n > 0 ? await getPhiloText(db, n) : null;
  if (!text) notFound();
  const q = sp.q?.trim().slice(0, 100) || "";
  const stems = q ? queryStems(q) : [];
  const back = new URLSearchParams();
  if (q) back.set("q", q);
  if (sp.retour?.startsWith("/") && !sp.retour.startsWith("//")) back.set("retour", sp.retour);
  const paragraphs = text.body.split(/\n+/).filter((p) => p.trim());

  return (
    <main className="page texte-seul">
      <div className="row no-print" style={{ justifyContent: "space-between" }}>
        <Link className="small" href={`/textes${back.size ? `?${back}` : ""}`}>← Revenir à la recherche</Link>
        <PrintButton label="Imprimer ou enregistrer en PDF" />
      </div>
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
        <p>
          <b>Proposé au baccalauréat</b> :{" "}
          {text.exams.map((e) => `${e.annee}, ${e.session.replace(/ - /g, ", ")}`).join(" ; ")}
        </p>
        <p className="muted">{text.referenceGiven ? "Référence donnée dans le sujet." : "Œuvre identifiée d'après le passage : le sujet ne donnait pas la référence."} Texte cité au titre du droit de citation, à des fins d&apos;enseignement.</p>
      </div>
    </main>
  );
}
