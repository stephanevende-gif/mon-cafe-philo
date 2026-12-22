import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { sheets } from "@/db/schema";
import { fillBaseOpenings, openingCandidates, questionStems } from "@/lib/base-openings";
import { getPhiloText, loadPhiloTexts } from "@/lib/philo-texts";
import { testDb } from "./helpers";

let ctx: Awaited<ReturnType<typeof testDb>>;
beforeAll(async () => {
  ctx = await testDb();
  await loadPhiloTexts(ctx.db);
});
afterAll(async () => ctx.close());

const Q = "Confier nos jugements aux machines, est-ce corriger nos erreurs ou renoncer à notre sagesse ?";

describe("texte d'introduction choisi dans la base", () => {
  it("garde les mots qui portent le sens de la question", () => {
    expect(questionStems(Q)).toEqual(expect.arrayContaining(["confier", "jugement", "machin", "erreur", "sagess"]));
  });

  it("propose des textes proches par les notions et les mots de la question", async () => {
    const list = await openingCandidates(ctx.db, { id: "00000000-0000-0000-0000-000000000000", question: Q, theme: "la technique, la raison" });
    expect(list.length).toBe(8);
    expect(list.some((t) => t.notions.includes("la technique") || t.notions.includes("la raison"))).toBe(true);
  });

  it("remplit la fiche du jour et sa rediffusion, sans remplacer un texte existant ni reprendre un texte déjà choisi", async () => {
    const [a] = await ctx.db.insert(sheets).values({ theme: "la technique", question: Q, status: "validee", day: "2030-01-01" }).returning();
    const [replay] = await ctx.db.insert(sheets).values({ theme: "la technique", question: Q, status: "validee", replayOf: a.id }).returning();
    const [b] = await ctx.db.insert(sheets).values({ theme: "la technique", question: Q, status: "validee", day: "2030-01-02" }).returning();
    const [c] = await ctx.db
      .insert(sheets)
      .values({ theme: "la technique", question: Q, status: "validee", day: "2030-01-03", openingText: { text: "Texte de l'éditeur", author: "X", work: "Y" } })
      .returning();
    const seen: number[] = [];
    const done = await fillBaseOpenings(ctx.db, {
      days: ["2030-01-01", "2030-01-02", "2030-01-03"],
      choose: async (_q, texts) => {
        seen.push(texts.length);
        return 2;
      },
    });
    expect(done).toHaveLength(2);
    expect(seen).toEqual([8, 8]);
    const get = async (id: string) => (await ctx.db.select().from(sheets).where(eq(sheets.id, id)))[0];
    const [sa, sr, sb, sc] = await Promise.all([get(a.id), get(replay.id), get(b.id), get(c.id)]);
    expect(sa.openingText?.textId).toBeTruthy();
    expect(sr.openingText).toEqual(sa.openingText);
    expect(sb.openingText?.textId).not.toBe(sa.openingText?.textId);
    expect(sc.openingText?.author).toBe("X");
    const t = await getPhiloText(ctx.db, sa.openingText!.textId!);
    expect(sa.openingText?.text).toBe(t?.body);
    // Une seconde passe ne change rien.
    expect(await fillBaseOpenings(ctx.db, { days: ["2030-01-01", "2030-01-02"] })).toHaveLength(0);
  });

  it("sans réponse de l'IA, prend le candidat le mieux classé", async () => {
    const [d] = await ctx.db.insert(sheets).values({ theme: "le bonheur", question: "Être heureux, est-ce satisfaire tous ses désirs ou savoir les limiter ?", status: "validee", day: "2030-02-01" }).returning();
    const done = await fillBaseOpenings(ctx.db, { days: ["2030-02-01"], choose: async () => { throw new Error("indisponible"); } });
    expect(done).toHaveLength(1);
    const [s] = await ctx.db.select().from(sheets).where(eq(sheets.id, d.id));
    expect(s.openingText?.textId).toBeTruthy();
  });
});
