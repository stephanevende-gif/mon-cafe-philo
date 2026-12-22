import { redirect } from "next/navigation";
import { resolveJourney } from "@/lib/journey";

export const dynamic = "force-dynamic";

// La discussion de la question du jour.
export default async function Page() {
  const ctx = await resolveJourney();
  redirect(ctx.sheet ? `/discussion/${ctx.sheet.id}` : "/je-suis");
}
