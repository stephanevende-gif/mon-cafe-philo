import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { excerpt, fold, getPhiloText, loadPhiloTexts, philoTextFacets, queryStems, searchPhiloTexts } from "@/lib/philo-texts";
import { testDb } from "./helpers";

let ctx: Awaited<ReturnType<typeof testDb>>;
beforeAll(async () => {
  ctx = await testDb();
});
afterAll(async () => ctx.close());

describe("base de textes de philosophie", () => {
  it("compare les mots sans accents ni ligatures", () => {
    expect(fold("Œuvre, LIBERTÉ, l’État")).toBe("oeuvre, liberte, l'etat");
    expect(queryStems("les désirs et la liberté, pensées")).toEqual(["desir", "libert", "pens"]);
    expect(queryStems("et ou le")).toEqual([]);
  });

  it("charge les 650 textes distincts, sans doublon, même chargée deux fois", async () => {
    expect(await loadPhiloTexts(ctx.db)).toBe(650);
    expect(await loadPhiloTexts(ctx.db)).toBe(650);
    const f = await philoTextFacets(ctx.db);
    expect(f.total).toBe(650);
    expect(f.authors).toContain("Bergson");
    expect(f.notions).toContain("la liberté");
  });

  it("trouve un mot avec ou sans accent, au pluriel comme au singulier", async () => {
    const a = await searchPhiloTexts(ctx.db, { q: "liberté" });
    const b = await searchPhiloTexts(ctx.db, { q: "liberte" });
    expect(a.total).toBeGreaterThan(10);
    expect(a.rows).toHaveLength(10);
    expect(b.rows.map((t) => t.id)).toEqual(a.rows.map((t) => t.id));
    const plural = await searchPhiloTexts(ctx.db, { q: "désirs" });
    const singular = await searchPhiloTexts(ctx.db, { q: "désir" });
    expect(plural.total).toBe(singular.total);
    expect(plural.total).toBeGreaterThan(20);
    expect(await searchPhiloTexts(ctx.db, { q: "et ou le" })).toEqual({ rows: [], total: 0 });
  });

  it("donne les résultats dix par dix, sans doublon ni oubli", async () => {
    const first = await searchPhiloTexts(ctx.db, { q: "liberté" });
    const ids: number[] = [];
    for (let offset = 0; offset < first.total; offset += 10) {
      const page = await searchPhiloTexts(ctx.db, { q: "liberté" }, 10, offset);
      expect(page.total).toBe(first.total);
      ids.push(...page.rows.map((t) => t.id));
    }
    expect(ids).toHaveLength(first.total);
    expect(new Set(ids).size).toBe(first.total);
  });

  it("filtre par auteur et par notion, et ne cherche rien sans critère", async () => {
    const { rows: bergson } = await searchPhiloTexts(ctx.db, { author: "Bergson" }, 1000);
    expect(bergson.length).toBeGreaterThan(20);
    expect(bergson.every((t) => t.author === "Bergson")).toBe(true);
    const { rows: art } = await searchPhiloTexts(ctx.db, { notion: "l'art", q: "beau" }, 1000);
    expect(art.every((t) => t.notions.includes("l'art"))).toBe(true);
    expect(await searchPhiloTexts(ctx.db, {})).toEqual({ rows: [], total: 0 });
  });

  it("montre le passage où apparaît le mot cherché", async () => {
    const { rows: [t] } = await searchPhiloTexts(ctx.db, { q: "langage", author: "Bergson" });
    const e = excerpt(t.body, "langage");
    expect(fold(e.match)).toMatch(/^langage/);
    expect(t.body).toContain(e.match);
    expect(excerpt("Un texte court.", undefined)).toEqual({ before: "Un texte court.", match: "", after: "" });
    expect(await getPhiloText(ctx.db, t.id)).toMatchObject({ id: t.id, author: "Bergson" });
  });
});

describe("textes gardés dans le carnet", () => {
  it("garde un texte une seule fois, le liste puis le retire", async () => {
    const { keepText, dropText, isKept, listKeptTexts } = await import("@/lib/saved-texts");
    const { users } = await import("@/db/schema");
    await loadPhiloTexts(ctx.db);
    const [u] = await ctx.db.insert(users).values({ email: "garde@example.org", passwordHash: "x", displayName: "Garde" }).returning();
    const { rows: [t] } = await searchPhiloTexts(ctx.db, { author: "Kant" });
    await keepText(ctx.db, u.id, t.id);
    await keepText(ctx.db, u.id, t.id);
    expect(await isKept(ctx.db, u.id, t.id)).toBe(true);
    expect((await listKeptTexts(ctx.db, u.id)).map((k) => k.id)).toEqual([t.id]);
    await dropText(ctx.db, u.id, t.id);
    expect(await isKept(ctx.db, u.id, t.id)).toBe(false);
  });

  it("met un texte au format Word avec sa référence", async () => {
    const { philoTextDoc } = await import("@/lib/opening-doc");
    const doc = philoTextDoc({ body: "Premier <paragraphe>.\nSecond.", author: "Kant", work: "Logique", part: "Introduction", notions: ["la raison"] });
    expect(doc).toContain("<p>Premier &lt;paragraphe&gt;.</p>");
    expect(doc).toContain("<i>Logique, Introduction</i>");
  });
});
