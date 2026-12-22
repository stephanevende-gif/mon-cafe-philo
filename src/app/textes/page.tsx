import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { AccessEnded } from "@/components/AccessEnded";
import { currentAccess, requireUser } from "@/lib/auth";
import { excerpt, philoTextFacets, referenceOf, searchPhiloTexts } from "@/lib/philo-texts";
import { testSheets } from "@/lib/test-version";

export const dynamic = "force-dynamic";
export const metadata = { title: "Rechercher un texte" };

type SP = { q?: string; auteur?: string; notion?: string; retour?: string };

// Recherche par mot dans la base de textes de philosophie, avec filtres par auteur et par notion.
export default async function Page({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const params = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]).toString();
  await requireUser(`/textes${params ? `?${params}` : ""}`);
  if ((await testSheets()).length) redirect("/#questions-test");
  if (!(await currentAccess())?.active) return <main className="page"><AccessEnded /></main>;
  const filters = {
    q: sp.q?.trim().slice(0, 100) || undefined,
    author: sp.auteur?.slice(0, 80) || undefined,
    notion: sp.notion?.slice(0, 80) || undefined,
  };
  const back = sp.retour?.startsWith("/") && !sp.retour.startsWith("//") ? sp.retour : null;
  const [rows, facets] = await Promise.all([searchPhiloTexts(db, filters), philoTextFacets(db)]);
  const searched = !!(filters.q || filters.author || filters.notion);
  const keep = (extra: Record<string, string>) => {
    const p = new URLSearchParams(extra);
    if (filters.q) p.set("q", filters.q);
    if (back) p.set("retour", back);
    return p.toString();
  };

  return (
    <main className="page">
      <div className="stack-lg">
        {back && <Link className="small" href={back}>← Revenir à la question</Link>}
        <div className="stack">
          <h1 className="page-title">Rechercher un texte</h1>
          <p className="muted">
            {facets.total} textes de philosophie, de {facets.authors.length} auteurs : les textes proposés au baccalauréat
            de 1996 à 2012, dont l&apos;œuvre est connue avec certitude. Cherchez un mot, une idée, un auteur.
          </p>
        </div>
        <form className="filters" method="get" role="search">
          {back && <input type="hidden" name="retour" value={back} />}
          <label>Mot ou expression<input type="search" name="q" id="q" defaultValue={sp.q ?? ""} placeholder="Ex. : liberté, désir, « état de nature »" /></label>
          <label>
            Auteur
            <select name="auteur" id="auteur" defaultValue={filters.author ?? ""}>
              <option value="">Tous</option>
              {facets.authors.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>
          <label>
            Notion
            <select name="notion" id="notion" defaultValue={filters.notion ?? ""}>
              <option value="">Toutes</option>
              {facets.notions.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <button className="btn primary" type="submit">Rechercher</button>
        </form>
        {searched && (
          <p className="small muted" aria-live="polite">
            {rows.length === 0 ? "Aucun texte ne correspond." : `${rows.length}${rows.length === 60 ? " premiers" : ""} texte${rows.length > 1 ? "s" : ""}`}
          </p>
        )}
        <div className="list textes">
          {rows.map((t) => {
            const e = excerpt(t.body, filters.q);
            return (
              <Link className="item" key={t.id} href={`/textes/${t.id}?${keep({})}`}>
                <span className="small muted">{referenceOf(t)} · {t.notions.join(", ")}</span>
                <span className="extrait">{e.before}{e.match && <mark>{e.match}</mark>}{e.after}</span>
              </Link>
            );
          })}
        </div>
        {!searched && (
          <div className="stack">
            <span className="step-label">Parcourir par auteur</span>
            <p className="auteurs">
              {facets.authors.map((a, i) => (
                <span key={a}>{i > 0 && " · "}<Link href={`/textes?${keep({ auteur: a })}`}>{a}</Link></span>
              ))}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
