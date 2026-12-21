import "server-only";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { getSheetById } from "./sheets";

// Le texte d'ouverture d'une fiche publiée : un texte du domaine public, lisible et téléchargeable par tous.
export async function openingSheet(id: string) {
  const sheet = /^[0-9a-f-]{36}$/.test(id) ? await getSheetById(db, id) : null;
  if (!sheet || sheet.status !== "validee" || !sheet.openingText) notFound();
  return { ...sheet, openingText: sheet.openingText };
}
