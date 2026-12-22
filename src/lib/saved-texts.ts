import { and, desc, eq } from "drizzle-orm";
import type { Db } from "@/db";
import { philoTexts, savedTexts } from "@/db/schema";

// Les textes de la base qu'un lecteur garde dans son carnet, pour les relire, les imprimer ou les télécharger.
export async function keepText(db: Db, userId: string, textId: number): Promise<void> {
  await db.insert(savedTexts).values({ userId, textId }).onConflictDoNothing();
}

export async function dropText(db: Db, userId: string, textId: number): Promise<void> {
  await db.delete(savedTexts).where(and(eq(savedTexts.userId, userId), eq(savedTexts.textId, textId)));
}

export async function isKept(db: Db, userId: string, textId: number): Promise<boolean> {
  const [row] = await db
    .select({ id: savedTexts.textId })
    .from(savedTexts)
    .where(and(eq(savedTexts.userId, userId), eq(savedTexts.textId, textId)))
    .limit(1);
  return !!row;
}

export async function listKeptTexts(db: Db, userId: string) {
  return db
    .select({ id: philoTexts.id, author: philoTexts.author, work: philoTexts.work, part: philoTexts.part, body: philoTexts.body, keptAt: savedTexts.createdAt })
    .from(savedTexts)
    .innerJoin(philoTexts, eq(philoTexts.id, savedTexts.textId))
    .where(eq(savedTexts.userId, userId))
    .orderBy(desc(savedTexts.createdAt));
}
