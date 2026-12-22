import { and, eq, inArray, isNotNull, lt, or, sql } from "drizzle-orm";
import type { Db } from "@/db";
import { accessPeriods, emailTokens, rateEvents, sessions, users } from "@/db/schema";
import { leaveDiscussion, purgeRefusedPosts } from "./discussion";

// Durées de conservation annoncées dans la politique de confidentialité, appliquées chaque nuit par /api/taches.
// Toute modification ici doit être reportée dans src/app/confidentialite/page.tsx et dans docs/RGPD-registre.md.
export const RETENTION = {
  // Compte, carnet, notes, textes gardés : après la fin du dernier accès (ou l'inscription, sans accès).
  accountYears: 3,
  // Traces techniques de limitation des tentatives (empreintes, jamais l'adresse IP ni l'e-mail en clair).
  rateEventsHours: 24,
  // Liens de confirmation et de réinitialisation, une fois expirés ou utilisés.
  tokenDays: 7,
} as const;

const DAY = 86400000;

// Comptes lecteurs dont le dernier accès a pris fin depuis plus de RETENTION.accountYears ans.
// Les comptes de l'équipe (éditeur, administrateur) ne sont jamais effacés automatiquement.
export async function inactiveAccounts(db: Db, now = new Date()): Promise<string[]> {
  const before = new Date(now.getTime() - RETENTION.accountYears * 365.25 * DAY);
  const rows = await db
    .select({ id: users.id })
    .from(users)
    .leftJoin(accessPeriods, eq(accessPeriods.userId, users.id))
    .where(eq(users.role, "membre"))
    .groupBy(users.id, users.createdAt)
    .having(sql`greatest(${users.createdAt}, coalesce(max(${accessPeriods.endsAt}), ${users.createdAt})) < ${before}`);
  return rows.map((r) => r.id);
}

export async function purgePersonalData(db: Db, now = new Date()) {
  const rate = await db
    .delete(rateEvents)
    .where(lt(rateEvents.createdAt, new Date(now.getTime() - RETENTION.rateEventsHours * 3600000)))
    .returning({ id: rateEvents.id });
  const expiredSessions = await db.delete(sessions).where(lt(sessions.expiresAt, now)).returning({ id: sessions.id });
  const tokenLimit = new Date(now.getTime() - RETENTION.tokenDays * DAY);
  const tokens = await db
    .delete(emailTokens)
    .where(or(lt(emailTokens.expiresAt, tokenLimit), and(isNotNull(emailTokens.usedAt), lt(emailTokens.usedAt, tokenLimit))))
    .returning({ id: emailTokens.id });
  const refused = await purgeRefusedPosts(db, now);
  const inactive = await inactiveAccounts(db, now);
  for (const id of inactive) await leaveDiscussion(db, id);
  // Carnet, notes, textes gardés, sessions et accès sont effacés en cascade avec le compte.
  if (inactive.length) await db.delete(users).where(inArray(users.id, inactive));
  return {
    rateEvents: rate.length,
    sessions: expiredSessions.length,
    tokens: tokens.length,
    refusedPosts: refused,
    accounts: inactive.length,
  };
}
