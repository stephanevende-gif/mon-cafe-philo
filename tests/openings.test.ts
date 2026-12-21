import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { applyOpenings, OPENINGS } from "@/lib/openings";
import { getNote, saveNote } from "@/lib/listening-notes";
import { worksheetDoc } from "@/lib/worksheet-doc";
import { sheets, users, type Sheet } from "@/db/schema";
import { testDb } from "./helpers";

let ctx: Awaited<ReturnType<typeof testDb>>;
beforeAll(async () => {
  ctx = await testDb();
});
afterAll(async () => ctx.close());

const [id] = Object.keys(OPENINGS);

describe("question ouverte et texte d'ouverture", () => {
  it("chaque texte préparé est une question ouverte, avec son auteur, son œuvre et son édition", () => {
    for (const o of Object.values(OPENINGS)) {
      expect(o.openQuestion).toMatch(/\?$/);
      expect(o.openQuestion).not.toMatch(/\bou\b/);
      expect(o.openingText.author && o.openingText.work && o.openingText.edition).toBeTruthy();
      expect(o.openingText.url).toMatch(/^https:\/\/archive\.org\//);
    }
  });

  it("complète la fiche et ses rediffusions, sans jamais remplacer une question ouverte déjà saisie", async () => {
    await ctx.db.insert(sheets).values({ id, theme: "la technique", question: "A ou B ?", status: "validee" });
    const [replay] = await ctx.db.insert(sheets).values({ theme: "la technique", question: "A ou B ?", status: "validee", replayOf: id }).returning();
    expect(await applyOpenings(ctx.db)).toBe(2);
    const [s] = await ctx.db.select().from(sheets).where(eq(sheets.id, replay.id));
    expect(s.openQuestion).toBe(OPENINGS[id].openQuestion);
    expect(s.openingText?.author).toBe(OPENINGS[id].openingText.author);

    await ctx.db.update(sheets).set({ openQuestion: "Question de l'éditeur ?" }).where(eq(sheets.id, id));
    expect(await applyOpenings(ctx.db)).toBe(0);
    const [kept] = await ctx.db.select().from(sheets).where(eq(sheets.id, id));
    expect(kept.openQuestion).toBe("Question de l'éditeur ?");
  });

  it("la réponse à la question ouverte rejoint les notes du lecteur et sa fiche de travail", async () => {
    const [u] = await ctx.db.insert(users).values({ email: "ouverte@example.org", passwordHash: "x", displayName: "Lecteur" }).returning();
    await saveNote(ctx.db, u.id, id, { probleme: "Mon problème" });
    await saveNote(ctx.db, u.id, id, { ouverte: "Juger, c'est <oser>." });
    const note = await getNote(ctx.db, u.id, id);
    expect(note).toMatchObject({ probleme: "Mon problème", ouverte: "Juger, c'est <oser>." });
    const sheet = { question: "A ou B ?", openQuestion: "Qu'est-ce que juger ?", theme: "la raison", readings: null } as unknown as Sheet;
    const html = worksheetDoc({ sheet, day: "2026-12-21", readerName: "Camille", speakerName: null, entries: [], note });
    expect(html).toContain("Premier temps · Qu'est-ce que juger ?");
    expect(html).toContain("Juger, c'est &lt;oser&gt;.");
  });
});
