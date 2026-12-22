import { existsSync, readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { and, asc, desc, eq, sql, type SQL } from "drizzle-orm";
import type { Db } from "@/db";
import { philoTexts, type PhiloText, type TextExam } from "@/db/schema";

// Base de textes de philosophie : les textes des sujets du bac (1996-2012) dont l'œuvre est connue avec certitude,
// un par texte distinct. Le fichier est préparé hors ligne à partir du travail « Textes et notions » (bilan 61).
export const TEXTS_FILE = "data/textes-philosophie.json.gz";

interface TextRecord {
  n: number;
  auteur: string;
  oeuvre: string;
  partie: string;
  referenceDonnee: boolean;
  notions: string[];
  sujets: TextExam[];
  texte: string;
}

// Minuscules, sans accents ni ligatures, apostrophes droites : « Œuvre » et « oeuvre », « liberté » et « liberte » se valent.
export function fold(s: string): string {
  return s
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/[’ʼ]/g, "'")
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

export const searchColumn = (t: { author: string; work: string; body: string }) => fold(`${t.author} ${t.work} ${t.body}`);

// Charge (ou met à jour) la base de textes. Sans fichier, rien n'est fait. Rend le nombre de textes en base.
export async function loadPhiloTexts(db: Db, file = TEXTS_FILE): Promise<number> {
  if (!existsSync(file)) return 0;
  const records = JSON.parse(gunzipSync(readFileSync(file)).toString("utf8")) as TextRecord[];
  for (let i = 0; i < records.length; i += 100) {
    const rows = records.slice(i, i + 100).map((r) => ({
      id: r.n,
      author: r.auteur,
      work: r.oeuvre,
      part: r.partie || null,
      referenceGiven: r.referenceDonnee,
      notions: r.notions,
      exams: r.sujets,
      body: r.texte,
      search: searchColumn({ author: r.auteur, work: r.oeuvre, body: r.texte }),
    }));
    await db
      .insert(philoTexts)
      .values(rows)
      .onConflictDoUpdate({
        target: philoTexts.id,
        set: {
          author: sql`excluded.author`,
          work: sql`excluded.work`,
          part: sql`excluded.part`,
          referenceGiven: sql`excluded.reference_given`,
          notions: sql`excluded.notions`,
          exams: sql`excluded.exams`,
          body: sql`excluded.body`,
          search: sql`excluded.search`,
        },
      });
  }
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(philoTexts);
  return n;
}

export interface TextFilters {
  q?: string;
  author?: string;
  notion?: string;
}

// Chaque mot cherché devient un début de mot (« désirs » → desir:*), tous requis : « désirs » trouve désir, désirer,
// désiré ; « pense » trouve penser, pensée. Le texte est comparé sans accents (configuration « simple » de Postgres).
const tsQuery = (q: string) => sql`to_tsquery('simple', ${queryStems(q).map((s) => `${s}:*`).join(" & ") || "''"})`;
const tsVector = sql`to_tsvector('simple', ${philoTexts.search})`;

// Recherche par mot, et filtres par auteur ou notion, les plus pertinents d'abord. Sans mot ni filtre, rien n'est cherché.
// Rend une page de résultats et le nombre total de textes trouvés.
export async function searchPhiloTexts(db: Db, f: TextFilters, limit = 10, offset = 0): Promise<{ rows: PhiloText[]; total: number }> {
  const conds: SQL[] = [];
  const words = !!f.q && queryStems(f.q).length > 0;
  if (words) conds.push(sql`${tsVector} @@ ${tsQuery(f.q!)}`);
  if (f.author) conds.push(eq(philoTexts.author, f.author));
  if (f.notion) conds.push(sql`${philoTexts.notions} ? ${f.notion}`);
  if (!conds.length) return { rows: [], total: 0 };
  const [rows, [{ n }]] = await Promise.all([
    db
      .select()
      .from(philoTexts)
      .where(and(...conds))
      .orderBy(...(words ? [desc(sql`ts_rank(${tsVector}, ${tsQuery(f.q!)})`)] : []), asc(philoTexts.author), asc(philoTexts.id))
      .limit(limit)
      .offset(offset),
    db.select({ n: sql<number>`count(*)::int` }).from(philoTexts).where(and(...conds)),
  ]);
  return { rows, total: n };
}

export async function philoTextFacets(db: Db): Promise<{ total: number; authors: string[]; notions: string[] }> {
  const rows = await db.select({ author: philoTexts.author, notions: philoTexts.notions }).from(philoTexts);
  const authors = [...new Set(rows.map((r) => r.author))].sort((a, b) => a.localeCompare(b, "fr"));
  const notions = [...new Set(rows.flatMap((r) => r.notions))].sort((a, b) => fold(a.replace(/^(la |le |l'|les )/i, "")).localeCompare(fold(b.replace(/^(la |le |l'|les )/i, "")), "fr"));
  return { total: rows.length, authors, notions };
}

export async function getPhiloText(db: Db, id: number): Promise<PhiloText | null> {
  const [row] = await db.select().from(philoTexts).where(eq(philoTexts.id, id)).limit(1);
  return row ?? null;
}

const STOP = new Set(["le", "la", "les", "un", "une", "des", "de", "du", "et", "ou", "a", "au", "aux", "en", "l", "d", "que", "qui", "est", "ce", "pas", "ne", "se", "sa", "son", "ses", "il", "elle", "on"]);

// Les mots cherchés, sans accents, réduits à leur début commun : marques du pluriel et du féminin retirées
// (« désirs » → desir, « pensée » → pens, « liberté » → libert). Les mots outils sont ignorés.
export function queryStems(q: string): string[] {
  return [...new Set(
    fold(q)
      .replace(/(^|\s)-\S+/g, " ")
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 2 && !STOP.has(w))
      .map((w) => (w.length > 4 ? w.replace(/(ees|ee|es|s|x|e)$/, "") : w)),
  )];
}

// Le passage où apparaît le premier mot cherché, découpé pour le surligner : [avant, mot, après].
export function excerpt(body: string, q: string | undefined, width = 260): { before: string; match: string; after: string } {
  const plain = (s: string) => ({ before: s, match: "", after: "" });
  const stems = q ? queryStems(q) : [];
  const words = [...body.matchAll(/[\p{L}\p{N}]+/gu)];
  const hit = stems.length ? words.find((w) => stems.some((s) => fold(w[0]).startsWith(s))) : undefined;
  if (!hit || hit.index === undefined) {
    if (body.length <= width) return plain(body);
    const cut = body.lastIndexOf(" ", width);
    return plain(`${body.slice(0, cut > 0 ? cut : width)}…`);
  }
  const start = hit.index;
  const end = start + hit[0].length;
  let from = Math.max(0, start - Math.floor(width / 2));
  if (from > 0) {
    const sp = body.indexOf(" ", from);
    from = sp >= 0 && sp < start ? sp + 1 : start;
  }
  let to = Math.min(body.length, from + width);
  if (to < body.length) {
    const sp = body.lastIndexOf(" ", to);
    to = sp > end ? sp : end;
  }
  return {
    before: `${from > 0 ? "…" : ""}${body.slice(from, start)}`,
    match: body.slice(start, end),
    after: `${body.slice(end, to)}${to < body.length ? "…" : ""}`,
  };
}

export function referenceOf(t: Pick<PhiloText, "author" | "work" | "part">): string {
  return `${t.author}, ${t.work}${t.part ? `, ${t.part}` : ""}`;
}
