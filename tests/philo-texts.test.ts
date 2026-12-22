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
    expect(a.length).toBeGreaterThan(10);
    expect(b.map((t) => t.id)).toEqual(a.map((t) => t.id));
    const plural = await searchPhiloTexts(ctx.db, { q: "désirs" }, 1000);
    const singular = await searchPhiloTexts(ctx.db, { q: "désir" }, 1000);
    expect(plural.length).toBe(singular.length);
    expect(plural.length).toBeGreaterThan(20);
    expect(await searchPhiloTexts(ctx.db, { q: "et ou le" })).toEqual([]);
  });

  it("filtre par auteur et par notion, et ne cherche rien sans critère", async () => {
    const bergson = await searchPhiloTexts(ctx.db, { author: "Bergson" }, 1000);
    expect(bergson.length).toBeGreaterThan(20);
    expect(bergson.every((t) => t.author === "Bergson")).toBe(true);
    const art = await searchPhiloTexts(ctx.db, { notion: "l'art", q: "beau" }, 1000);
    expect(art.every((t) => t.notions.includes("l'art"))).toBe(true);
    expect(await searchPhiloTexts(ctx.db, {})).toEqual([]);
  });

  it("montre le passage où apparaît le mot cherché", async () => {
    const [t] = await searchPhiloTexts(ctx.db, { q: "langage", author: "Bergson" });
    const e = excerpt(t.body, "langage");
    expect(fold(e.match)).toMatch(/^langage/);
    expect(t.body).toContain(e.match);
    expect(excerpt("Un texte court.", undefined)).toEqual({ before: "Un texte court.", match: "", after: "" });
    expect(await getPhiloText(ctx.db, t.id)).toMatchObject({ id: t.id, author: "Bergson" });
  });
});
