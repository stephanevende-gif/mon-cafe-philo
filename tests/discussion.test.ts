import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { addEntry } from "@/lib/notebook";
import {
  decidePost,
  exportDiscussion,
  getMember,
  joinDiscussion,
  leaveDiscussion,
  listDiscussion,
  moderationQueue,
  normalizePseudonym,
  reportPost,
  submitPost,
  withdrawPost,
  type Moderate,
} from "@/lib/discussion";
import { discussionPosts, sheets, users } from "@/db/schema";
import { testDb } from "./helpers";

let ctx: Awaited<ReturnType<typeof testDb>>;
beforeAll(async () => {
  ctx = await testDb();
});
afterAll(async () => ctx.close());

// Relecture simulée : « idiot » est refusé, « peut-être » est douteux, le reste passe.
const moderate: Moderate = async ({ text }) =>
  /idiot/i.test(text)
    ? { decision: "refuser", explanation: "Attaque une personne." }
    : /peut-être/i.test(text)
      ? { decision: "douteux", explanation: null }
      : { decision: "publier", explanation: null };
const broken: Moderate = async () => {
  throw new Error("API indisponible");
};

async function setup() {
  const { db } = ctx;
  const [a, b, c, d] = await db
    .insert(users)
    .values(["a", "b", "c", "d"].map((n) => ({ email: `${n}-${Math.random()}@example.org`, passwordHash: "x", displayName: `Vrai nom ${n}` })))
    .returning();
  const [sheet] = await db.insert(sheets).values({ theme: "la liberté", question: "Être libre, est-ce obéir ou désobéir ?", status: "validee" }).returning();
  return { a, b, c, d, sheet };
}

describe("discussion entre lecteurs", () => {
  it("valide les pseudonymes", () => {
    expect(normalizePseudonym("  Socrate   du 75 ")).toBe("Socrate du 75");
    expect(normalizePseudonym("ab")).toBeNull();
    expect(normalizePseudonym("moi@example.org")).toBeNull();
    expect(normalizePseudonym("https://pub")).toBeNull();
  });

  it("inscrit sous un pseudonyme unique et relu", async () => {
    const { db } = ctx;
    const { a, b } = await setup();
    expect(await joinDiscussion(db, a.id, "Diotime", moderate)).toEqual({ ok: true });
    expect(await joinDiscussion(db, b.id, "diotime", moderate)).toMatchObject({ ok: false, error: "pseudo_pris" });
    expect(await joinDiscussion(db, b.id, "Gros idiot", moderate)).toMatchObject({ ok: false, error: "pseudo_refuse" });
    expect(await joinDiscussion(db, b.id, "Hypatie", broken)).toEqual({ ok: true });
    expect((await getMember(db, b.id))?.pseudonym).toBe("Hypatie");
  });

  it("partage une version du carnet, répond, et n'affiche que le pseudonyme", async () => {
    const { db } = ctx;
    const { a, b, sheet } = await setup();
    await joinDiscussion(db, a.id, `Alain-${a.id.slice(0, 4)}`, moderate);
    const v1 = await addEntry(db, a.id, sheet.id, "je_pense", "Obéir à la loi qu'on s'est prescrite est liberté.");
    await addEntry(db, a.id, sheet.id, "donc", "Version privée qui ne doit jamais sortir du carnet.");

    // Sans inscription, pas de partage.
    expect(await submitPost(db, { userId: b.id, sheetId: sheet.id, notebookEntryId: v1!.id }, moderate)).toMatchObject({ error: "non_inscrit" });
    // On ne partage que sa propre version.
    await joinDiscussion(db, b.id, `Bea-${b.id.slice(0, 4)}`, moderate);
    expect(await submitPost(db, { userId: b.id, sheetId: sheet.id, notebookEntryId: v1!.id }, moderate)).toMatchObject({ error: "introuvable" });

    const shared = await submitPost(db, { userId: a.id, sheetId: sheet.id, notebookEntryId: v1!.id }, moderate);
    expect(shared).toMatchObject({ ok: true, status: "publie" });
    expect(await submitPost(db, { userId: a.id, sheetId: sheet.id, notebookEntryId: v1!.id }, moderate)).toMatchObject({ error: "deja_partage" });

    const postId = (shared as { postId: string }).postId;
    expect(await submitPost(db, { userId: b.id, sheetId: sheet.id, parentId: postId, body: "Mais qui prescrit la loi ?" }, moderate)).toMatchObject({ status: "publie" });
    const refused = await submitPost(db, { userId: b.id, sheetId: sheet.id, parentId: postId, body: "Quel idiot." }, moderate);
    expect(refused).toMatchObject({ status: "refuse", explanation: "Attaque une personne." });
    expect(await submitPost(db, { userId: b.id, sheetId: sheet.id, parentId: postId, body: "C'est peut-être ton prof ?" }, moderate)).toMatchObject({ status: "en_attente" });
    expect(await submitPost(db, { userId: b.id, sheetId: sheet.id, parentId: postId, body: "Rousseau, Contrat social." }, broken)).toMatchObject({ status: "en_attente" });

    // Le lecteur A voit la réflexion et la seule réponse publiée ; B voit aussi ses messages refusés ou en attente.
    const seenByA = await listDiscussion(db, sheet.id, a.id);
    expect(seenByA).toHaveLength(1);
    expect(seenByA[0].body).toContain("loi qu'on s'est prescrite");
    expect(seenByA[0].pseudonym).toMatch(/^Alain-/);
    expect(seenByA[0].replies.map((r) => r.body)).toEqual(["Mais qui prescrit la loi ?"]);
    const seenByB = await listDiscussion(db, sheet.id, b.id);
    expect(seenByB[0].replies.map((r) => r.status)).toEqual(["publie", "refuse", "en_attente", "en_attente"]);
    expect(JSON.stringify(seenByA) + JSON.stringify(seenByB)).not.toMatch(/Vrai nom|example\.org|Version privée/);

    // Retrait par l'auteur : la réflexion qui a des réponses ne garde ni texte ni auteur.
    expect(await withdrawPost(db, postId, b.id)).toBe(false);
    expect(await withdrawPost(db, postId, a.id)).toBe(true);
    const after = await listDiscussion(db, sheet.id, b.id);
    expect(after[0]).toMatchObject({ status: "retire", body: "", pseudonym: null });
    expect(after[0].replies.length).toBeGreaterThan(0);
  });

  it("masque un message signalé trois fois et le soumet à l'équipe", async () => {
    const { db } = ctx;
    const { a, b, c, d, sheet } = await setup();
    for (const u of [a, b, c, d]) await joinDiscussion(db, u.id, `L-${u.id.slice(0, 8)}`, moderate);
    const v = await addEntry(db, a.id, sheet.id, "je_pense", "Message discutable.");
    const { postId } = (await submitPost(db, { userId: a.id, sheetId: sheet.id, notebookEntryId: v!.id }, moderate)) as { postId: string };
    expect(await reportPost(db, postId, a.id, "autre")).toBe("introuvable");
    expect(await reportPost(db, postId, b.id, "personne")).toBe("signale");
    expect(await reportPost(db, postId, b.id, "personne")).toBe("deja");
    expect((await moderationQueue(db)).find((q) => q.post.id === postId)?.reports).toBe(1);
    await reportPost(db, postId, c.id, "haine");
    await reportPost(db, postId, d.id, "haine");
    const [hidden] = await db.select().from(discussionPosts).where(eq(discussionPosts.id, postId));
    expect(hidden.status).toBe("en_attente");
    expect(await listDiscussion(db, sheet.id, b.id)).toHaveLength(0);
    // L'équipe maintient le message : il revient et sort de la file.
    await decidePost(db, postId, "publier");
    expect(await listDiscussion(db, sheet.id, b.id)).toHaveLength(1);
    expect((await moderationQueue(db)).find((q) => q.post.id === postId)).toBeUndefined();
  });

  it("la désinscription retire toutes les contributions, et l'export les contient avant", async () => {
    const { db } = ctx;
    const { a, b, sheet } = await setup();
    await joinDiscussion(db, a.id, `Z-${a.id.slice(0, 8)}`, moderate);
    await joinDiscussion(db, b.id, `Y-${b.id.slice(0, 8)}`, moderate);
    const v = await addEntry(db, a.id, sheet.id, "je_pense", "Ma réflexion.");
    const { postId } = (await submitPost(db, { userId: a.id, sheetId: sheet.id, notebookEntryId: v!.id }, moderate)) as { postId: string };
    await submitPost(db, { userId: b.id, sheetId: sheet.id, parentId: postId, body: "Ma réponse." }, moderate);
    expect((await exportDiscussion(db, b.id)).messages).toHaveLength(1);

    await leaveDiscussion(db, b.id);
    expect(await getMember(db, b.id)).toBeNull();
    expect((await exportDiscussion(db, b.id)).messages).toHaveLength(0);
    // La réflexion de A n'a plus de réponse.
    expect((await listDiscussion(db, sheet.id, a.id))[0].replies).toHaveLength(0);
    await leaveDiscussion(db, a.id);
    expect(await listDiscussion(db, sheet.id, b.id)).toHaveLength(0);
  });
});

describe("conservation", () => {
  it("efface les messages refusés après trente jours", async () => {
    const { db } = ctx;
    const { a, sheet } = await setup();
    await joinDiscussion(db, a.id, `P-${a.id.slice(0, 8)}`, moderate);
    const v = await addEntry(db, a.id, sheet.id, "je_pense", "Quel idiot, ce Kant.");
    const r = await submitPost(db, { userId: a.id, sheetId: sheet.id, notebookEntryId: v!.id }, moderate);
    expect(r).toMatchObject({ status: "refuse" });
    const { purgeRefusedPosts } = await import("@/lib/discussion");
    expect(await purgeRefusedPosts(db)).toBe(0);
    expect(await purgeRefusedPosts(db, new Date(Date.now() + 31 * 86400000))).toBeGreaterThanOrEqual(1);
    expect(await listDiscussion(db, sheet.id, a.id)).toHaveLength(0);
  });
});
