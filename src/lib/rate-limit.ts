import { and, eq, gte, lt, count } from "drizzle-orm";
import type { Db } from "@/db";
import { rateEvents } from "@/db/schema";
import { createHash } from "node:crypto";

// Les compteurs portent sur une adresse IP ou une adresse e-mail : seule leur empreinte est enregistrée (RGPD,
// minimisation), et les traces sont effacées après 24 heures (purgePersonalData).
const fingerprint = (bucket: string) => createHash("sha256").update(`cafe-philo:${bucket}`).digest("base64url");

// Enregistre une tentative et indique si la limite est dépassée sur la fenêtre donnée.
export async function hitLimit(db: Db, rawBucket: string, limit: number, windowMs: number): Promise<boolean> {
  const bucket = fingerprint(rawBucket);
  const since = new Date(Date.now() - windowMs);
  const [{ n }] = await db
    .select({ n: count() })
    .from(rateEvents)
    .where(and(eq(rateEvents.bucket, bucket), gte(rateEvents.createdAt, since)));
  if (n >= limit) return true;
  await db.insert(rateEvents).values({ bucket });
  return false;
}

export async function purgeRateEvents(db: Db, olderThanMs = 24 * 60 * 60 * 1000) {
  await db.delete(rateEvents).where(lt(rateEvents.createdAt, new Date(Date.now() - olderThanMs)));
}
