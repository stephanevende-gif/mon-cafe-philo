import { eq } from "drizzle-orm";
import { db } from "@/db";
import { videos } from "@/db/schema";
import { getSheetById } from "@/lib/sheets";
import { pencilDrawing } from "@/lib/drawing";

// Dessin de l'écran « question ouverte » : l'image de la conférence de la fiche (à défaut, celle du Short), au crayon.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sheet = /^[0-9a-f-]{36}$/.test(id) ? await getSheetById(db, id) : null;
  const videoId = sheet?.status === "validee" ? sheet.lectureVideoId ?? sheet.shortVideoId : null;
  const [video] = videoId ? await db.select({ poster: videos.poster }).from(videos).where(eq(videos.id, videoId)) : [];
  const m = video?.poster?.match(/^data:image\/\w+;base64,(.+)$/);
  if (!m) return new Response("Dessin indisponible.", { status: 404 });
  const body = await pencilDrawing(Buffer.from(m[1], "base64"));
  return new Response(new Uint8Array(body), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" },
  });
}
