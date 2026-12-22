import { and, asc, count, desc, eq, inArray, isNull, ne, or, sql } from "drizzle-orm";
import type { Db } from "@/db";
import { discussionMembers, discussionPosts, discussionReports, notebookEntries, sheets } from "@/db/schema";
import type { DiscussionPost } from "@/db/schema";
import type { ModerationVerdict } from "./ai";

// Discussion entre lecteurs : inscription sous pseudonyme, partage d'une version du carnet, réponses, signalements,
// retrait et désinscription. Chaque message est relu avant publication (fonction moderate, l'IA en production).

export const MAX_POST_LENGTH = 4000;
// Nombre de signalements distincts au-delà duquel un message publié est masqué en attendant l'équipe.
export const REPORTS_TO_HIDE = 3;
export const REPORT_REASONS = {
  personne: "Attaque une personne",
  haine: "Propos haineux ou discriminatoires",
  donnees: "Informations personnelles",
  hors_sujet: "Hors sujet, publicité ou messages répétés",
  autre: "Autre manquement à la charte",
} as const;
export type ReportReason = keyof typeof REPORT_REASONS;

export type Moderate = (input: { kind: "reflexion" | "reponse" | "pseudonyme"; text: string; question?: string; parent?: string }) => Promise<ModerationVerdict | null>;

const UNAVAILABLE = "La relecture automatique n'a pas pu se faire : votre message sera relu par l'équipe avant d'être publié.";
const DOUBTFUL = "Votre message sera relu par l'équipe des Éditions M-Éditer avant d'être publié, en général sous 48 heures.";

async function safeModerate(moderate: Moderate, input: Parameters<Moderate>[0]): Promise<ModerationVerdict | null> {
  try {
    return await moderate(input);
  } catch (e) {
    console.error("Relecture automatique impossible", e);
    return null;
  }
}

// --- Inscription -------------------------------------------------------------------------------------------------

export function normalizePseudonym(raw: string): string | null {
  const p = raw.normalize("NFC").replace(/\s+/g, " ").trim();
  if (p.length < 3 || p.length > 30) return null;
  // Lettres, chiffres, espaces, point, tiret, apostrophe et tiret bas ; ni adresse e-mail ni lien.
  if (!/^[\p{L}\p{N}][\p{L}\p{N} ._'’-]*$/u.test(p)) return null;
  return p;
}

export async function getMember(db: Db, userId: string) {
  const [m] = await db.select().from(discussionMembers).where(eq(discussionMembers.userId, userId));
  return m ?? null;
}

export type JoinResult = { ok: true } | { ok: false; error: "pseudo_invalide" | "pseudo_pris" | "pseudo_refuse" | "exclu"; explanation?: string };

// Entrée dans la discussion (ou changement de pseudonyme) : le pseudonyme est unique et relu comme un message.
export async function joinDiscussion(db: Db, userId: string, rawPseudonym: string, moderate: Moderate): Promise<JoinResult> {
  const pseudonym = normalizePseudonym(rawPseudonym);
  if (!pseudonym) return { ok: false, error: "pseudo_invalide" };
  const current = await getMember(db, userId);
  if (current?.bannedAt) return { ok: false, error: "exclu" };
  if (current?.pseudonym === pseudonym) return { ok: true };
  const [taken] = await db
    .select({ userId: discussionMembers.userId })
    .from(discussionMembers)
    .where(and(sql`lower(${discussionMembers.pseudonym}) = lower(${pseudonym})`, ne(discussionMembers.userId, userId)));
  if (taken) return { ok: false, error: "pseudo_pris" };
  const verdict = await safeModerate(moderate, { kind: "pseudonyme", text: pseudonym });
  // Un pseudonyme douteux n'attend pas l'équipe : on en demande simplement un autre. Sans relecture possible, il est accepté.
  if (verdict && verdict.decision !== "publier") return { ok: false, error: "pseudo_refuse", explanation: verdict.explanation ?? undefined };
  try {
    if (current) await db.update(discussionMembers).set({ pseudonym }).where(eq(discussionMembers.userId, userId));
    else await db.insert(discussionMembers).values({ userId, pseudonym, charterAcceptedAt: new Date() });
  } catch (e) {
    if ((e as { code?: string }).code === "23505" || (e as { cause?: { code?: string } }).cause?.code === "23505") return { ok: false, error: "pseudo_pris" };
    throw e;
  }
  return { ok: true };
}

// Désinscription : toutes les contributions sont retirées, puis l'inscription est effacée.
// Un lecteur exclu garde sa trace d'exclusion (pour ne pas revenir sous un autre pseudonyme), sans pseudonyme visible.
export async function leaveDiscussion(db: Db, userId: string) {
  const mine = await db.select({ id: discussionPosts.id }).from(discussionPosts).where(eq(discussionPosts.userId, userId));
  for (const p of mine) await withdrawPost(db, p.id);
  const member = await getMember(db, userId);
  if (member?.bannedAt) await db.update(discussionMembers).set({ pseudonym: `exclu-${userId}` }).where(eq(discussionMembers.userId, userId));
  else await db.delete(discussionMembers).where(eq(discussionMembers.userId, userId));
}

// --- Messages ----------------------------------------------------------------------------------------------------

export type SubmitResult =
  | { ok: true; status: "publie" | "en_attente" | "refuse"; postId: string; explanation?: string }
  | { ok: false; error: "non_inscrit" | "exclu" | "vide" | "introuvable" | "deja_partage" };

export async function submitPost(
  db: Db,
  input: { userId: string; sheetId: string; body?: string; parentId?: string; notebookEntryId?: string },
  moderate: Moderate,
): Promise<SubmitResult> {
  const member = await getMember(db, input.userId);
  if (!member) return { ok: false, error: "non_inscrit" };
  if (member.bannedAt) return { ok: false, error: "exclu" };
  const [sheet] = await db.select({ id: sheets.id, question: sheets.question }).from(sheets).where(eq(sheets.id, input.sheetId));
  if (!sheet) return { ok: false, error: "introuvable" };

  let body = (input.body ?? "").trim().slice(0, MAX_POST_LENGTH);
  let parent: DiscussionPost | null = null;
  let entryId: string | null = null;
  if (input.parentId) {
    const [p] = await db.select().from(discussionPosts).where(eq(discussionPosts.id, input.parentId));
    // On répond seulement à une réflexion partagée et publiée de la même fiche.
    if (!p || p.sheetId !== sheet.id || p.parentId || p.status !== "publie") return { ok: false, error: "introuvable" };
    parent = p;
  } else {
    // Partage : la copie exacte d'une version du carnet du lecteur, sur cette fiche.
    const [entry] = input.notebookEntryId
      ? await db
          .select()
          .from(notebookEntries)
          .where(and(eq(notebookEntries.id, input.notebookEntryId), eq(notebookEntries.userId, input.userId), eq(notebookEntries.sheetId, sheet.id)))
      : [];
    if (!entry) return { ok: false, error: "introuvable" };
    const [already] = await db
      .select({ id: discussionPosts.id })
      .from(discussionPosts)
      .where(and(eq(discussionPosts.notebookEntryId, entry.id), ne(discussionPosts.status, "retire")));
    if (already) return { ok: false, error: "deja_partage" };
    body = entry.body.trim().slice(0, MAX_POST_LENGTH);
    entryId = entry.id;
  }
  if (!body) return { ok: false, error: "vide" };

  const verdict = await safeModerate(moderate, {
    kind: parent ? "reponse" : "reflexion",
    text: body,
    question: sheet.question,
    parent: parent?.body,
  });
  const status = !verdict ? "en_attente" : verdict.decision === "publier" ? "publie" : verdict.decision === "refuser" ? "refuse" : "en_attente";
  const explanation =
    status === "publie" ? undefined : !verdict ? UNAVAILABLE : status === "en_attente" ? DOUBTFUL : verdict.explanation || "Ce message ne respecte pas la charte de la discussion.";
  const [row] = await db
    .insert(discussionPosts)
    .values({
      userId: input.userId,
      sheetId: sheet.id,
      parentId: parent?.id ?? null,
      notebookEntryId: entryId,
      body,
      status,
      moderationReason: explanation ?? null,
      moderatedBy: verdict ? "ia" : null,
      moderatedAt: verdict ? new Date() : null,
    })
    .returning({ id: discussionPosts.id });
  return { ok: true, status, postId: row.id, explanation };
}

// Retrait d'un message, par son auteur ou par l'équipe. Sans réponse, il est effacé ; avec des réponses, il ne garde ni
// texte ni auteur, pour que la conversation des autres lecteurs reste lisible.
export async function withdrawPost(db: Db, postId: string, byUserId?: string): Promise<boolean> {
  const [post] = await db.select().from(discussionPosts).where(eq(discussionPosts.id, postId));
  if (!post || (byUserId && post.userId !== byUserId)) return false;
  const [{ n }] = await db
    .select({ n: count() })
    .from(discussionPosts)
    .where(and(eq(discussionPosts.parentId, post.id), ne(discussionPosts.status, "retire")));
  if (n > 0) {
    await db
      .update(discussionPosts)
      .set({ status: "retire", body: "", userId: null, notebookEntryId: null, moderationReason: null })
      .where(eq(discussionPosts.id, post.id));
    await db.delete(discussionReports).where(eq(discussionReports.postId, post.id));
  } else {
    await db.delete(discussionPosts).where(eq(discussionPosts.id, post.id));
    // Une réflexion déjà retirée dont la dernière réponse disparaît n'a plus de raison d'être.
    if (post.parentId) {
      const [parent] = await db.select().from(discussionPosts).where(eq(discussionPosts.id, post.parentId));
      if (parent?.status === "retire") {
        const [{ left }] = await db.select({ left: count() }).from(discussionPosts).where(eq(discussionPosts.parentId, parent.id));
        if (left === 0) await db.delete(discussionPosts).where(eq(discussionPosts.id, parent.id));
      }
    }
  }
  return true;
}

// --- Signalements ------------------------------------------------------------------------------------------------

export async function reportPost(db: Db, postId: string, reporterId: string, reason: ReportReason): Promise<"signale" | "deja" | "introuvable"> {
  const [post] = await db.select().from(discussionPosts).where(eq(discussionPosts.id, postId));
  if (!post || post.status !== "publie" || post.userId === reporterId) return "introuvable";
  const inserted = await db
    .insert(discussionReports)
    .values({ postId, reporterId, reason: REPORT_REASONS[reason] ? reason : "autre" })
    .onConflictDoNothing()
    .returning({ id: discussionReports.id });
  if (!inserted.length) return "deja";
  const [{ n }] = await db
    .select({ n: count() })
    .from(discussionReports)
    .where(and(eq(discussionReports.postId, postId), isNull(discussionReports.resolvedAt)));
  if (n >= REPORTS_TO_HIDE) {
    await db
      .update(discussionPosts)
      .set({ status: "en_attente", moderationReason: "Ce message a été signalé par plusieurs lecteurs : il est masqué le temps que l'équipe le relise." })
      .where(eq(discussionPosts.id, postId));
  }
  return "signale";
}

// --- Lecture -----------------------------------------------------------------------------------------------------

export interface ShownPost {
  id: string;
  pseudonym: string | null;
  body: string;
  status: DiscussionPost["status"];
  reason: string | null;
  mine: boolean;
  reportedByMe: boolean;
  createdAt: Date;
}
export interface ShownThread extends ShownPost {
  replies: ShownPost[];
}

// La discussion d'une fiche telle qu'un lecteur la voit : les messages publiés de tous, ses propres messages en attente
// ou refusés, et la place des réflexions retirées auxquelles d'autres ont répondu.
export async function listDiscussion(db: Db, sheetId: string, viewerId: string): Promise<ShownThread[]> {
  const rows = await db
    .select({ post: discussionPosts, pseudonym: discussionMembers.pseudonym })
    .from(discussionPosts)
    .leftJoin(discussionMembers, eq(discussionMembers.userId, discussionPosts.userId))
    .where(
      and(
        eq(discussionPosts.sheetId, sheetId),
        or(inArray(discussionPosts.status, ["publie", "retire"]), eq(discussionPosts.userId, viewerId)),
      ),
    )
    .orderBy(asc(discussionPosts.createdAt));
  const reported = new Set(
    (
      await db
        .select({ postId: discussionReports.postId })
        .from(discussionReports)
        .innerJoin(discussionPosts, eq(discussionPosts.id, discussionReports.postId))
        .where(and(eq(discussionReports.reporterId, viewerId), eq(discussionPosts.sheetId, sheetId)))
    ).map((r) => r.postId),
  );
  const shown = (r: (typeof rows)[number]): ShownPost => ({
    id: r.post.id,
    pseudonym: r.post.status === "retire" ? null : r.pseudonym,
    body: r.post.body,
    status: r.post.status,
    reason: r.post.userId === viewerId ? r.post.moderationReason : null,
    mine: r.post.userId === viewerId,
    reportedByMe: reported.has(r.post.id),
    createdAt: r.post.createdAt,
  });
  const threads = new Map<string, ShownThread>();
  for (const r of rows) if (!r.post.parentId) threads.set(r.post.id, { ...shown(r), replies: [] });
  for (const r of rows) if (r.post.parentId) threads.get(r.post.parentId)?.replies.push(shown(r));
  // Les plus récentes réflexions en premier ; les réponses dans l'ordre de la conversation.
  return [...threads.values()].filter((t) => t.status !== "retire" || t.replies.length > 0).reverse();
}

export async function countShared(db: Db, sheetId: string): Promise<number> {
  const [{ n }] = await db
    .select({ n: count() })
    .from(discussionPosts)
    .where(and(eq(discussionPosts.sheetId, sheetId), isNull(discussionPosts.parentId), eq(discussionPosts.status, "publie")));
  return n;
}

// Versions du carnet déjà partagées (et non retirées) par ce lecteur sur cette fiche.
export async function sharedEntryIds(db: Db, userId: string, sheetId: string): Promise<Set<string>> {
  const rows = await db
    .select({ id: discussionPosts.notebookEntryId })
    .from(discussionPosts)
    .where(and(eq(discussionPosts.userId, userId), eq(discussionPosts.sheetId, sheetId), ne(discussionPosts.status, "retire")));
  return new Set(rows.map((r) => r.id).filter((id): id is string => !!id));
}

// --- Modération par l'équipe -------------------------------------------------------------------------------------

export async function moderationQueue(db: Db) {
  const reportCounts = db
    .select({ postId: discussionReports.postId, n: count().as("n"), reasons: sql<string[]>`array_agg(${discussionReports.reason})`.as("reasons") })
    .from(discussionReports)
    .where(isNull(discussionReports.resolvedAt))
    .groupBy(discussionReports.postId)
    .as("rc");
  return db
    .select({
      post: discussionPosts,
      pseudonym: discussionMembers.pseudonym,
      banned: discussionMembers.bannedAt,
      question: sheets.question,
      reports: reportCounts.n,
      reasons: reportCounts.reasons,
    })
    .from(discussionPosts)
    .innerJoin(sheets, eq(sheets.id, discussionPosts.sheetId))
    .leftJoin(discussionMembers, eq(discussionMembers.userId, discussionPosts.userId))
    .leftJoin(reportCounts, eq(reportCounts.postId, discussionPosts.id))
    .where(or(eq(discussionPosts.status, "en_attente"), sql`${reportCounts.n} > 0`))
    .orderBy(desc(discussionPosts.createdAt));
}

export async function countToModerate(db: Db): Promise<number> {
  return (await moderationQueue(db)).length;
}

// Décision de l'équipe sur un message en attente ou signalé.
export async function decidePost(db: Db, postId: string, decision: "publier" | "refuser" | "retirer", reason?: string) {
  const now = new Date();
  await db.update(discussionReports).set({ resolvedAt: now }).where(and(eq(discussionReports.postId, postId), isNull(discussionReports.resolvedAt)));
  if (decision === "retirer") return withdrawPost(db, postId);
  await db
    .update(discussionPosts)
    .set({
      status: decision === "publier" ? "publie" : "refuse",
      moderationReason: decision === "publier" ? null : reason?.trim() || "Après relecture, l'équipe a jugé ce message contraire à la charte de la discussion.",
      moderatedBy: "equipe",
      moderatedAt: now,
    })
    .where(eq(discussionPosts.id, postId));
  return true;
}

// Exclusion d'un lecteur de la discussion : ses messages en attente sont refusés, ses messages publiés restent sauf
// décision contraire, message par message.
export async function banMember(db: Db, userId: string, banned: boolean) {
  await db.update(discussionMembers).set({ bannedAt: banned ? new Date() : null }).where(eq(discussionMembers.userId, userId));
  if (banned)
    await db
      .update(discussionPosts)
      .set({ status: "refuse", moderationReason: "Vous avez été exclu de la discussion.", moderatedBy: "equipe", moderatedAt: new Date() })
      .where(and(eq(discussionPosts.userId, userId), eq(discussionPosts.status, "en_attente")));
}

// Un message refusé reste visible de son auteur trente jours, le temps de le reformuler, puis il est effacé.
export const REFUSED_KEPT_DAYS = 30;
export async function purgeRefusedPosts(db: Db, now = new Date()) {
  const before = new Date(now.getTime() - REFUSED_KEPT_DAYS * 86400000);
  const old = await db
    .select({ id: discussionPosts.id })
    .from(discussionPosts)
    .where(and(eq(discussionPosts.status, "refuse"), sql`coalesce(${discussionPosts.moderatedAt}, ${discussionPosts.createdAt}) < ${before}`));
  for (const p of old) await withdrawPost(db, p.id);
  return old.length;
}

// --- Données personnelles ----------------------------------------------------------------------------------------

export async function exportDiscussion(db: Db, userId: string) {
  const member = await getMember(db, userId);
  const posts = await db
    .select({
      question: sheets.question,
      type: sql<string>`case when ${discussionPosts.parentId} is null then 'reflexion partagee' else 'reponse' end`,
      texte: discussionPosts.body,
      etat: discussionPosts.status,
      relecture: discussionPosts.moderationReason,
      ecritLe: discussionPosts.createdAt,
    })
    .from(discussionPosts)
    .innerJoin(sheets, eq(sheets.id, discussionPosts.sheetId))
    .where(eq(discussionPosts.userId, userId))
    .orderBy(asc(discussionPosts.createdAt));
  const reports = await db
    .select({ motif: discussionReports.reason, le: discussionReports.createdAt })
    .from(discussionReports)
    .where(eq(discussionReports.reporterId, userId));
  return {
    inscription: member ? { pseudonyme: member.pseudonym, charteAccepteeLe: member.charterAcceptedAt, exclusLe: member.bannedAt } : null,
    messages: posts,
    signalementsFaits: reports,
  };
}
