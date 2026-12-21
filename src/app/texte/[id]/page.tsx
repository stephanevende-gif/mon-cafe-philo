import Link from "next/link";
import { openingSheet } from "@/lib/opening-route";
import { openQuestionOf } from "@/lib/open-question";
import { PrintButton } from "@/components/PrintButton";
import { OpeningFigure } from "@/components/OpeningFigure";
import { Question } from "@/components/Question";

export const dynamic = "force-dynamic";
export const metadata = { title: "Texte à méditer" };

// Le texte d'ouverture en pleine page : pour le lire confortablement, l'imprimer, l'enregistrer en PDF ou le télécharger.
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ retour?: string }> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const sheet = await openingSheet(id);
  const open = openQuestionOf(sheet);
  const back = sp.retour?.startsWith("/") && !sp.retour.startsWith("//") ? sp.retour : "/je-pense";
  return (
    <main className="page texte-seul">
      <div className="row no-print" style={{ justifyContent: "space-between" }}>
        <Link className="small" href={back}>← Revenir à la question</Link>
        <div className="row">
          <PrintButton label="Imprimer ou enregistrer en PDF" />
          <a className="btn" href={`/texte/${sheet.id}/word`} download>Télécharger en Word (.doc)</a>
        </div>
      </div>
      <p className="small muted no-print">Pour un PDF, choisissez « Enregistrer au format PDF » comme imprimante.</p>
      <span className="step-label">Texte à méditer</span>
      {open && <h1 className="question"><Question text={open} /></h1>}
      <OpeningFigure text={sheet.openingText} />
    </main>
  );
}
