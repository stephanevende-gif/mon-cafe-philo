import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import type { Db } from "@/db";
import { philoTexts, sheets, type OpeningText, type PhiloText } from "@/db/schema";
import { notionsOf } from "./notions";
import { queryStems } from "./philo-texts";

export type ChooseOpening = (question: string, texts: { author: string; work: string; body: string }[]) => Promise<number | null>;

// Les mots de la question qui portent son sens (cinq lettres au moins : « machines », « jugement », « erreurs »).
export const questionStems = (question: string) => queryStems(question).filter((s) => s.length >= 5);

// Les textes de la base les plus proches d'une question : notions de la fiche en commun, puis mots de la question
// présents dans le texte. Les textes déjà choisis pour une autre fiche sont écartés, pour ne pas lire deux fois le même
// texte d'introduction ; pour les lectures d'« Approfondir », seuls les textes désignés sont écartés.
export async function openingCandidates(
  db: Db,
  sheet: { id: string; question: string; theme: string },
  limit = 8,
  opts: { exclude?: number[]; allowUsed?: boolean } = {},
): Promise<PhiloText[]> {
  const notions = notionsOf(sheet.theme);
  const stems = questionStems(sheet.question);
  const words = stems.length ? sql`ts_rank(to_tsvector('simple', ${philoTexts.search}), to_tsquery('simple', ${stems.map((s) => `${s}:*`).join(" | ")}))` : sql`0`;
  const shared = notions.length
    ? sql`(select count(*) from jsonb_array_elements_text(${philoTexts.notions}) n where n = any(${sql.raw(`array[${notions.map((n) => `'${n.replace(/'/g, "''")}'`).join(",")}]::text[]`)}))`
    : sql`0`;
  const used = opts.allowUsed
    ? sql`(select unnest(${sql.raw(`array[${(opts.exclude ?? []).map((n) => Math.trunc(n)).join(",")}]::int[]`)}))`
    : sql`(select (${sheets.openingText}->>'textId')::int from ${sheets} where ${sheets.openingText}->>'textId' is not null and ${sheets.id} <> ${sheet.id})`;
  return db
    .select()
    .from(philoTexts)
    .where(sql`${philoTexts.id} not in ${used} and (${shared} > 0 or ${words} > 0)`)
    .orderBy(sql`${shared} * 2 + ${words} * 20 desc`, philoTexts.id)
    .limit(limit);
}

export function openingFromText(t: PhiloText): OpeningText {
  return { text: t.body, author: t.author, work: t.part ? `${t.work}, ${t.part}` : t.work, textId: t.id };
}

// Texte d'introduction des fiches de ces jours (et des fiches de secours) qui n'en ont pas : choisi automatiquement dans
// la base, par l'IA parmi les meilleurs candidats quand elle est disponible, sinon le premier candidat.
// Un texte déjà présent, saisi par l'éditeur ou choisi auparavant, n'est jamais remplacé.
export async function fillBaseOpenings(
  db: Db,
  opts: { days?: string[]; sheetIds?: string[]; choose?: ChooseOpening | null },
): Promise<{ question: string; author: string; work: string }[]> {
  const scope = opts.sheetIds
    ? inArray(sheets.id, opts.sheetIds)
    : sql`(${inArray(sheets.day, opts.days?.length ? opts.days : ["1900-01-01"])} or ${sheets.isBackup})`;
  const rows = await db
    .select({ id: sheets.id, question: sheets.question, theme: sheets.theme })
    .from(sheets)
    .where(and(eq(sheets.status, "validee"), isNull(sheets.openingText), isNull(sheets.replayOf), scope));
  const done = [];
  for (const r of rows) {
    const candidates = await openingCandidates(db, r);
    if (!candidates.length) continue;
    let pick = 0;
    if (opts.choose) {
      try {
        pick = (await opts.choose(r.question, candidates)) ?? 0;
      } catch {
        // Sans réponse de l'IA, le candidat le mieux classé convient.
        pick = 0;
      }
    }
    const t = candidates[pick] ?? candidates[0];
    const opening = openingFromText(t);
    await db
      .update(sheets)
      .set({ openingText: opening })
      .where(and(sql`(${sheets.id} = ${r.id} or ${sheets.replayOf} = ${r.id})`, isNull(sheets.openingText)));
    done.push({ question: r.question, author: opening.author, work: opening.work });
  }
  return done;
}
