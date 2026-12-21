import { eq } from "drizzle-orm";
import { db } from "@/db";
import { videos } from "@/db/schema";
import { getSheetById } from "@/lib/sheets";
import { illustrationCrop } from "@/lib/illustration";

// Illustration de l'écran « question ouverte » et de la fin du parcours : l'image de la conférence de la fiche, recadrée.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sheet = /^[0-9a-f-]{36}$/.test(id) ? await getSheetById(db, id) : null;
  const videoId = sheet?.status === "validee" ? sheet.lectureVideoId : null;
  const [video] = videoId ? await db.select({ poster: videos.poster, youtubeId: videos.youtubeId }).from(videos).where(eq(videos.id, videoId)) : [];
  // L'image en grand de YouTube d'abord, pour une illustration nette ; à défaut, l'image d'attente gardée par l'application.
  let image: Buffer | null = null;
  if (video?.youtubeId) {
    const res = await fetch(`https://i.ytimg.com/vi/${encodeURIComponent(video.youtubeId)}/maxresdefault.jpg`).catch(() => null);
    if (res?.ok) image = Buffer.from(await res.arrayBuffer());
  }
  const m = video?.poster?.match(/^data:image\/\w+;base64,(.+)$/);
  if (!image && m) image = Buffer.from(m[1], "base64");
  if (!image) return new Response("Illustration indisponible.", { status: 404 });
  const body = await illustrationCrop(image);
  return new Response(new Uint8Array(body), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" },
  });
}
