import { openingSheet } from "@/lib/opening-route";
import { openingDoc, openingFileName } from "@/lib/opening-doc";
import { openQuestionOf } from "@/lib/open-question";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const sheet = await openingSheet((await params).id);
  const body = openingDoc({ openQuestion: openQuestionOf(sheet), question: sheet.question, text: sheet.openingText });
  return new Response(body, {
    headers: {
      "Content-Type": "application/msword; charset=utf-8",
      "Content-Disposition": `attachment; filename="${openingFileName(sheet.openingText.author)}"`,
    },
  });
}
