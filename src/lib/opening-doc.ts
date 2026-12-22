import type { OpeningText } from "@/db/schema";

// Texte d'ouverture au format Word : un document HTML que Word, LibreOffice et Pages ouvrent comme un .doc.
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function openingDoc(d: { openQuestion: string | null; question: string; text: OpeningText }): string {
  const t = d.text;
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="fr">
<head><meta charset="utf-8"><title>${esc(t.author)}, ${esc(t.work)}</title>
<style>
body { font-family: Georgia, serif; font-size: 13pt; line-height: 1.6; color: #2a2a2d; }
h1 { font-size: 17pt; color: #1e224a; } .eyebrow { font-size: 9pt; letter-spacing: 1pt; text-transform: uppercase; color: #943e37; }
.texte p { margin: 0 0 10pt; } .ref { font-size: 11pt; color: #1e224a; } .meta { font-size: 10pt; color: #6b6b70; }
</style></head>
<body>
<p class="eyebrow">Mon café philo · texte à méditer</p>
${d.openQuestion ? `<h1>${esc(d.openQuestion)}</h1>` : ""}
<div class="texte">${t.text.split(/\n+/).map((p) => `<p>${esc(p)}</p>`).join("\n")}</div>
<p class="ref"><b>${esc(t.author)}</b>, <i>${esc(t.work)}</i>${t.edition ? `<br>${esc(t.edition)}` : ""}${t.url ? `<br>${esc(t.url)}` : ""}</p>
<p class="meta">Question du jour : ${esc(d.question)}</p>
<p class="meta">Mon café philo, une application des Éditions M-Éditer.</p>
</body></html>`;
}

// Nom du fichier : « texte-pascal.doc ».
export const openingFileName = (author: string) =>
  `texte-${author.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(/\s+/).pop()!.replace(/[^a-z0-9-]/g, "") || "philosophie"}.doc`;

// Un texte de la base de textes au format Word, pour l'imprimer et le travailler.
export function philoTextDoc(t: { body: string; author: string; work: string; part?: string | null; notions: string[] }): string {
  const work = t.part ? `${t.work}, ${t.part}` : t.work;
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="fr">
<head><meta charset="utf-8"><title>${esc(t.author)}, ${esc(work)}</title>
<style>
body { font-family: Georgia, serif; font-size: 13pt; line-height: 1.6; color: #2a2a2d; }
.eyebrow { font-size: 9pt; letter-spacing: 1pt; text-transform: uppercase; color: #943e37; }
.texte p { margin: 0 0 10pt; } .ref { font-size: 11pt; color: #1e224a; } .meta { font-size: 10pt; color: #6b6b70; }
</style></head>
<body>
<p class="eyebrow">Mon café philo · texte de philosophie</p>
<div class="texte">${t.body.split(/\n+/).map((p) => `<p>${esc(p)}</p>`).join("\n")}</div>
<p class="ref"><b>${esc(t.author)}</b>, <i>${esc(work)}</i></p>
<p class="meta">Notions : ${esc(t.notions.join(", "))}</p>
<p class="meta">Texte cité au titre du droit de citation, à des fins d'enseignement. Mon café philo, une application des Éditions M-Éditer.</p>
</body></html>`;
}
