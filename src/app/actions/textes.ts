"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { currentAccess, requireUser } from "@/lib/auth";
import { getPhiloText } from "@/lib/philo-texts";
import { dropText, keepText } from "@/lib/saved-texts";

function safeReturn(path: FormDataEntryValue | null): string {
  const p = typeof path === "string" ? path : "/textes";
  return p.startsWith("/") && !p.startsWith("//") ? p : "/textes";
}

// Garde un texte dans le carnet du lecteur, ou l'en retire.
export async function toggleKeptText(formData: FormData) {
  const back = safeReturn(formData.get("retour"));
  const user = await requireUser(back);
  if (!(await currentAccess())?.active) redirect(back);
  const id = Number(formData.get("texte"));
  if (!Number.isInteger(id) || id <= 0 || !(await getPhiloText(db, id))) redirect(back);
  if (formData.get("garder") === "1") await keepText(db, user.id, id);
  else await dropText(db, user.id, id);
  revalidatePath("/mes-fiches");
  redirect(back);
}
