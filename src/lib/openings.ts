import { and, eq, inArray, isNull, or, sql } from "drizzle-orm";
import type { Db } from "@/db";
import { sheets, type OpeningText } from "@/db/schema";

// Premier temps de « Je pense » : un court texte de philosophie accompagne la question ouverte (première branche de l'alternative).
// Chaque texte est recopié d'une édition du domaine public consultable en ligne (adresse dans url), sans réécriture ;
// seules les coupures sont marquées « […] ». Aucun texte n'est proposé par une IA.
export const OPENINGS: Record<string, { openingText: OpeningText }> = {
  // « Confier nos jugements aux machines, est-ce corriger nos erreurs ou renoncer à notre sagesse ? »
  "11421fdb-5d01-42e5-b854-d7930e6a786c": {
    openingText: {
      text:
        "Les lumières sont ce qui fait sortir l'homme de la minorité qu'il doit s'imputer à lui-même. La minorité consiste dans l'incapacité où il est de se servir de son intelligence sans être dirigé par autrui. […]\n" +
        "Il est si commode d'être mineur ! J'ai un livre qui a de l'esprit pour moi, un directeur qui a de la conscience pour moi, un médecin qui juge pour moi du régime qui me convient, etc. ; pourquoi me donnerais-je de la peine ? Je n'ai pas besoin de penser, pourvu que je puisse payer ; d'autres se chargeront pour moi de cette ennuyeuse occupation.",
      author: "Emmanuel Kant",
      work: "Réponse à cette question : Qu'est-ce que les lumières ? (1784)",
      edition: "Traduction de Jules Barni, Paris, A. Durand, 1853, p. 281",
      url: "https://archive.org/details/lmentsmtaphysiq00kantgoog",
      portrait: "/portraits/kant.jpg",
      portraitSource: "D'après le portrait de Kant par Johann Gottlieb Becker (1768)",
    },
  },
  // « L'histoire humaine est-elle un chaos livré au hasard des passions ou le lieu d'une raison qui s'accomplit ? »
  "424bbe7c-a46a-4b2b-a2bc-92511b13a3db": {
    openingText: {
      text:
        "Qui voudra connaître à plein la vanité de l'homme n'a qu'à considérer les causes et les effets de l'amour. La cause en est un je ne sais quoi (Corneille), et les effets en sont effroyables. Ce je ne sais quoi, si peu de chose qu'on ne peut le reconnaître, remue toute la terre, les princes, les armées, le monde entier. Le nez de Cléopâtre : s'il eût été plus court, toute la face de la terre aurait changé.\n" +
        "Cromwell allait ravager toute la chrétienté ; la famille royale était perdue, et la sienne à jamais puissante, sans un petit grain de sable qui se mit dans son uretère. Rome même allait trembler sous lui ; mais ce petit gravier s'étant mis là, il est mort, sa famille abaissée, tout en paix, et le roi rétabli.",
      author: "Blaise Pascal",
      work: "Pensées, fragments 162 et 176",
      edition: "Édition de Léon Brunschvicg, Paris, Hachette, 1904",
      url: "https://archive.org/details/pensesnouvdc02pasc",
      portrait: "/portraits/pascal.jpg",
      portraitSource: "D'après la gravure d'Augustin de Saint-Aubin (1802), Metropolitan Museum of Art",
    },
  },
};

// Questions ouvertes d'une première version, remplacées par la première branche de l'alternative.
const RETIRED = ["Qu'est-ce que penser par soi-même ?", "Qu'est-ce qui fait l'histoire des hommes ?"];

// Complète les fiches préparées qui n'ont pas encore de texte d'ouverture, ainsi que leurs rediffusions.
// Un texte déjà saisi ou modifié par l'éditeur n'est jamais remplacé ; un texte préparé reste à jour (portrait compris).
export async function applyOpenings(db: Db): Promise<number> {
  await db.update(sheets).set({ openQuestion: null }).where(inArray(sheets.openQuestion, RETIRED));
  let n = 0;
  for (const [id, o] of Object.entries(OPENINGS)) {
    const rows = await db
      .update(sheets)
      .set({ openingText: o.openingText })
      .where(
        and(
          or(eq(sheets.id, id), eq(sheets.replayOf, id)),
          or(isNull(sheets.openingText), and(sql`${sheets.openingText}->>'text' = ${o.openingText.text}`, sql`${sheets.openingText} <> ${JSON.stringify(o.openingText)}::jsonb`)),
        ),
      )
      .returning({ id: sheets.id });
    n += rows.length;
  }
  return n;
}
