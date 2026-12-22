import { db } from "@/db";
import { currentAccess, currentUser } from "@/lib/auth";
import { getPhiloText } from "@/lib/philo-texts";
import { openingFileName, philoTextDoc } from "@/lib/opening-doc";

export const dynamic = "force-dynamic";

// Le texte au format Word, pour le lecteur dont l'accès est actif.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await currentUser()) || !(await currentAccess())?.active) return new Response("Accès réservé aux lecteurs.", { status: 403 });
  const n = Number((await params).id);
  const t = Number.isInteger(n) && n > 0 ? await getPhiloText(db, n) : null;
  if (!t) return new Response("Texte introuvable.", { status: 404 });
  return new Response(philoTextDoc(t), {
    headers: {
      "Content-Type": "application/msword; charset=utf-8",
      "Content-Disposition": `attachment; filename="${openingFileName(t.author).replace(/\.doc$/, `-${t.id}.doc`)}"`,
    },
  });
}
