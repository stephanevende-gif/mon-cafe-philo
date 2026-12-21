import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { applyOpenings, OPENINGS } from "@/lib/openings";
import { openFromAlternative, openQuestionOf } from "@/lib/open-question";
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
  it("la question ouverte reprend la première branche de l'alternative", () => {
    expect(openFromAlternative("Confier nos jugements aux machines, est-ce corriger nos erreurs ou renoncer à notre sagesse ?"))
      .toBe("Confier nos jugements aux machines, est-ce corriger nos erreurs\u00a0?");
    expect(openFromAlternative("Juger quelqu'un immature ou insoumis, est-ce décrire un individu ou révéler ce que la société exige de lui ?"))
      .toBe("Juger quelqu'un immature ou insoumis, est-ce décrire un individu\u00a0?");
    expect(openFromAlternative("Qu'est-ce que juger ?")).toBeNull();
    expect(openQuestionOf({ question: "A ou B ?", openQuestion: "Autre formulation ?" })).toBe("Autre formulation ?");
  });

  it("chaque texte préparé a son auteur, son œuvre et son édition, vérifiables en ligne", () => {
    for (const o of Object.values(OPENINGS)) {
      expect(o.openingText.author && o.openingText.work && o.openingText.edition).toBeTruthy();
      expect(o.openingText.url).toMatch(/^https:\/\/archive\.org\//);
    }
  });

  it("complète la fiche et ses rediffusions, sans jamais remplacer un texte déjà saisi", async () => {
    await ctx.db.insert(sheets).values({ id, theme: "la technique", question: "A ou B ?", status: "validee", openQuestion: "Qu'est-ce que penser par soi-même ?" });
    const [replay] = await ctx.db.insert(sheets).values({ theme: "la technique", question: "A ou B ?", status: "validee", replayOf: id }).returning();
    expect(await applyOpenings(ctx.db)).toBe(2);
    const [s] = await ctx.db.select().from(sheets).where(eq(sheets.id, replay.id));
    expect(s.openingText?.author).toBe(OPENINGS[id].openingText.author);
    // L'ancienne question ouverte de la première version est retirée.
    const [first] = await ctx.db.select().from(sheets).where(eq(sheets.id, id));
    expect(first.openQuestion).toBeNull();

    await ctx.db.update(sheets).set({ openingText: { text: "Texte de l'éditeur", author: "X", work: "Y" } }).where(eq(sheets.id, id));
    expect(await applyOpenings(ctx.db)).toBe(0);
    const [kept] = await ctx.db.select().from(sheets).where(eq(sheets.id, id));
    expect(kept.openingText?.text).toBe("Texte de l'éditeur");
  });

  it("la réponse à la question ouverte rejoint les notes du lecteur et sa fiche de travail", async () => {
    const [u] = await ctx.db.insert(users).values({ email: "ouverte@example.org", passwordHash: "x", displayName: "Lecteur" }).returning();
    await saveNote(ctx.db, u.id, id, { probleme: "Mon problème" });
    await saveNote(ctx.db, u.id, id, { ouverte: "Juger, c'est <oser>." });
    const note = await getNote(ctx.db, u.id, id);
    expect(note).toMatchObject({ probleme: "Mon problème", ouverte: "Juger, c'est <oser>." });
    const sheet = { question: "Juger, est-ce calculer ou décider ?", theme: "la raison", readings: null } as unknown as Sheet;
    const html = worksheetDoc({ sheet, day: "2026-12-21", readerName: "Camille", speakerName: null, entries: [], note });
    expect(html).toContain("Premier temps · Juger, est-ce calculer\u00a0?");
    expect(html).toContain("Juger, c'est &lt;oser&gt;.");
  });
});

describe("texte d'ouverture à télécharger", () => {
  it("donne le texte échappé, sa référence et un nom de fichier sans accent", async () => {
    const { openingDoc, openingFileName } = await import("@/lib/opening-doc");
    const html = openingDoc({ openQuestion: "Juger, est-ce calculer ?", question: "Juger, est-ce calculer ou décider ?", text: { text: "Un <texte>.\nSecond paragraphe.", author: "Blaise Pascal", work: "Pensées", edition: "Éd. Brunschvicg" } });
    expect(html).toContain("<p>Un &lt;texte&gt;.</p>\n<p>Second paragraphe.</p>");
    expect(html).toContain("<b>Blaise Pascal</b>, <i>Pensées</i>");
    expect(openingFileName("Emmanuel Kant")).toBe("texte-kant.doc");
    expect(openingFileName("René Descartes")).toBe("texte-descartes.doc");
  });
});
