import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { accessPeriods, notebookEntries, rateEvents, sessions, sheets, users } from "@/db/schema";
import { addEntry } from "@/lib/notebook";
import { hitLimit } from "@/lib/rate-limit";
import { inactiveAccounts, purgePersonalData } from "@/lib/privacy";
import { testDb } from "./helpers";

let ctx: Awaited<ReturnType<typeof testDb>>;
beforeAll(async () => {
  ctx = await testDb();
});
afterAll(async () => ctx.close());

const YEAR = 365.25 * 86400000;

describe("conservation des données (RGPD)", () => {
  it("n'enregistre jamais l'adresse IP ni l'e-mail en clair dans les compteurs", async () => {
    const { db } = ctx;
    await hitLimit(db, "connexion:lecteur@example.org", 5, 60000);
    await hitLimit(db, "connexion-ip:203.0.113.7", 5, 60000);
    const rows = await db.select().from(rateEvents);
    expect(rows.length).toBeGreaterThanOrEqual(2);
    expect(JSON.stringify(rows)).not.toMatch(/example\.org|203\.0\.113/);
  });

  it("efface les comptes lecteurs trois ans après la fin du dernier accès, jamais ceux de l'équipe", async () => {
    const { db } = ctx;
    const now = new Date();
    const old = new Date(now.getTime() - 4 * YEAR);
    const [ancien, recent, editeur] = await db
      .insert(users)
      .values([
        { email: "ancien@example.org", passwordHash: "x", displayName: "A", createdAt: old },
        { email: "recent@example.org", passwordHash: "x", displayName: "R", createdAt: old },
        { email: "editeur@example.org", passwordHash: "x", displayName: "E", role: "editeur", createdAt: old },
      ])
      .returning();
    await db.insert(accessPeriods).values([
      { userId: ancien.id, kind: "essai", startsAt: old, endsAt: new Date(old.getTime() + 10 * 86400000) },
      // Accès payé terminé il y a deux ans : encore conservé.
      { userId: recent.id, kind: "paiement", startsAt: new Date(now.getTime() - 3 * YEAR), endsAt: new Date(now.getTime() - 2 * YEAR) },
    ]);
    const [sheet] = await db.insert(sheets).values({ theme: "t", question: "Q ?", status: "validee" }).returning();
    await addEntry(db, ancien.id, sheet.id, "je_pense", "Ma réflexion");
    await db.insert(sessions).values({ id: "expiree", userId: recent.id, expiresAt: new Date(now.getTime() - 1000) });
    await db.insert(rateEvents).values({ bucket: "vieux", createdAt: new Date(now.getTime() - 2 * 86400000) });

    expect(await inactiveAccounts(db, now)).toEqual([ancien.id]);
    const purged = await purgePersonalData(db, now);
    expect(purged).toMatchObject({ accounts: 1, sessions: 1 });
    expect(purged.rateEvents).toBeGreaterThanOrEqual(1);
    const left = (await db.select({ id: users.id }).from(users)).map((u) => u.id);
    expect(left).toContain(recent.id);
    expect(left).toContain(editeur.id);
    expect(left).not.toContain(ancien.id);
    expect(await db.select().from(notebookEntries).where(eq(notebookEntries.userId, ancien.id))).toHaveLength(0);
  });
});
