"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { currentAccess, requireEditor, requireUser } from "@/lib/auth";
import { aiEnabled, moderateMessage } from "@/lib/ai";
import { hitLimit } from "@/lib/rate-limit";
import {
  REPORT_REASONS,
  banMember,
  decidePost,
  joinDiscussion,
  leaveDiscussion,
  reportPost,
  submitPost,
  withdrawPost,
  type Moderate,
  type ReportReason,
} from "@/lib/discussion";

const UUID = /^[0-9a-f-]{36}$/;

// Relecture automatique par Claude. Sans clé d'API, aucun message n'est publié sans l'équipe.
const moderate: Moderate = (input) => (aiEnabled() ? moderateMessage(input) : Promise.resolve(null));

function safeReturn(path: FormDataEntryValue | null, fallback = "/"): string {
  const p = typeof path === "string" ? path : fallback;
  return p.startsWith("/") && !p.startsWith("//") ? p : fallback;
}
const withParam = (back: string, param: string, hash = "") => {
  const [path, oldHash] = back.split("#");
  return `${path}${path.includes("?") ? "&" : "?"}${param}${hash || (oldHash ? `#${oldHash}` : "")}`;
};
const id = (formData: FormData, name: string) => {
  const v = String(formData.get(name) ?? "");
  return UUID.test(v) ? v : "";
};

export async function joinDiscussionAction(formData: FormData) {
  const back = safeReturn(formData.get("retour"), "/compte");
  const user = await requireUser(back);
  if (formData.get("charte") !== "oui") redirect(withParam(back, "message=charte", "#discussion"));
  // Consentement d'un mineur de moins de 15 ans : avec l'accord d'un parent (loi Informatique et Libertés, art. 45).
  if (formData.get("age") !== "oui") redirect(withParam(back, "message=age", "#discussion"));
  if (await hitLimit(db, `pseudo:${user.id}`, 10, 60 * 60 * 1000)) redirect(withParam(back, "message=limite", "#discussion"));
  const result = await joinDiscussion(db, user.id, String(formData.get("pseudonyme") ?? ""), moderate);
  if (!result.ok) {
    const extra = result.explanation ? `&raison=${encodeURIComponent(result.explanation.slice(0, 400))}` : "";
    redirect(withParam(back, `message=${result.error}${extra}`, "#discussion"));
  }
  revalidatePath("/compte");
  redirect(withParam(back, "message=inscrit_discussion", "#discussion"));
}

export async function leaveDiscussionAction(formData: FormData) {
  const user = await requireUser("/compte");
  if (formData.get("confirmation") !== "oui") redirect("/compte?message=confirmation_retrait#discussion");
  await leaveDiscussion(db, user.id);
  revalidatePath("/compte");
  redirect("/compte?message=desinscrit_discussion#discussion");
}

// Partage d'une version du carnet dans la discussion de la fiche.
export async function shareReflectionAction(formData: FormData) {
  const back = safeReturn(formData.get("retour"));
  const user = await requireUser(back);
  if (!(await currentAccess())?.active) redirect(withParam(back, "message=acces"));
  const sheetId = id(formData, "fiche");
  if (await hitLimit(db, `discussion:${user.id}`, 20, 60 * 60 * 1000)) redirect(withParam(back, "message=trop_messages", "#partager"));
  const result = await submitPost(db, { userId: user.id, sheetId, notebookEntryId: id(formData, "version") }, moderate);
  if (!result.ok) redirect(withParam(back, `message=${result.error}`, "#partager"));
  revalidatePath(`/discussion/${sheetId}`);
  redirect(`/discussion/${sheetId}?message=${result.status}#m-${result.postId}`);
}

export async function replyAction(formData: FormData) {
  const sheetId = id(formData, "fiche");
  const here = `/discussion/${sheetId}`;
  const user = await requireUser(here);
  if (!(await currentAccess())?.active) redirect(`${here}?message=acces`);
  const parentId = id(formData, "parent");
  const body = String(formData.get("texte") ?? "");
  if (!body.trim()) redirect(`${here}?message=vide#m-${parentId}`);
  if (await hitLimit(db, `discussion:${user.id}`, 20, 60 * 60 * 1000)) redirect(`${here}?message=trop_messages#m-${parentId}`);
  const result = await submitPost(db, { userId: user.id, sheetId, parentId, body }, moderate);
  if (!result.ok) redirect(`${here}?message=${result.error}#m-${parentId}`);
  revalidatePath(here);
  redirect(`${here}?message=${result.status}#m-${result.postId}`);
}

export async function withdrawAction(formData: FormData) {
  const sheetId = id(formData, "fiche");
  const here = `/discussion/${sheetId}`;
  const user = await requireUser(here);
  await withdrawPost(db, id(formData, "message"), user.id);
  revalidatePath(here);
  redirect(`${here}?message=retire`);
}

export async function reportAction(formData: FormData) {
  const sheetId = id(formData, "fiche");
  const here = `/discussion/${sheetId}`;
  const user = await requireUser(here);
  const postId = id(formData, "message");
  const motif = String(formData.get("motif") ?? "autre");
  const reason = (motif in REPORT_REASONS ? motif : "autre") as ReportReason;
  if (await hitLimit(db, `signalement:${user.id}`, 20, 60 * 60 * 1000)) redirect(`${here}?message=limite#m-${postId}`);
  const result = await reportPost(db, postId, user.id, reason);
  revalidatePath(here);
  redirect(`${here}?message=${result === "signale" ? "signale" : "deja_signale"}#m-${postId}`);
}

// --- Équipe ---------------------------------------------------------------------------------------------------------

export async function decideAction(formData: FormData) {
  await requireEditor();
  const decision = String(formData.get("decision") ?? "");
  if (decision !== "publier" && decision !== "refuser" && decision !== "retirer") redirect("/admin/discussion");
  await decidePost(db, id(formData, "message"), decision, String(formData.get("raison") ?? ""));
  revalidatePath("/admin/discussion");
  redirect("/admin/discussion?message=sauve");
}

export async function banAction(formData: FormData) {
  await requireEditor();
  await banMember(db, id(formData, "lecteur"), formData.get("exclure") === "oui");
  revalidatePath("/admin/discussion");
  redirect("/admin/discussion?message=sauve");
}
