import Link from "next/link";
import { db } from "@/db";
import { currentAccess, currentUser } from "@/lib/auth";
import { formatDayLong, formatTime } from "@/lib/dates";
import type { JourneyContext } from "@/lib/journey";
import { listEntries } from "@/lib/notebook";
import { getNote } from "@/lib/listening-notes";
import { openQuestionOf } from "@/lib/open-question";
import { saveOpenAnswer, saveReflection } from "@/app/actions/notebook";
import { Steps } from "./Steps";
import { Question } from "./Question";
import { OpeningFigure } from "./OpeningFigure";
import { Pledge } from "./Pledge";
import { AccessLine } from "./AccessLine";
import { Notice } from "./Notice";
import { SiteFoot } from "./SiteFoot";

// « Je pense » en deux temps. D'abord la question ouverte, première branche de l'alternative, avec un court texte de
// philosophie quand la fiche en a un : le lecteur peut noter sa réponse, ou passer à la suite sans écrire. Ensuite, la
// question alternative, pour sa première réflexion (version 1 du carnet).
export async function JePense({ ctx, message, temps }: { ctx: JourneyContext; message?: string; temps?: string }) {
  const { sheet } = ctx;
  const user = await currentUser();
  const access = await currentAccess();
  const [entries, note] = user && sheet ? await Promise.all([listEntries(db, user.id, sheet.id), getNote(db, user.id, sheet.id)]) : [[], null];
  const first = entries[0];
  const here = ctx.base || "/je-pense";
  const openQuestion = sheet ? openQuestionOf(sheet) : null;
  const open = openQuestion ? sheet : null;
  const openAnswer = note?.ouverte?.trim() || "";
  // Le lecteur qui a déjà écrit sa première réflexion retrouve directement le second temps.
  const firstTime = !!open && (temps === "1" || (temps !== "2" && !first));
  const second = `${here}?temps=2`;

  return (
    <main className="page">
      <Steps base={ctx.base} current="pense" />
      <div className="pense" style={{ marginTop: 24 }}>
        <div className="pense-main">
          <div className="stack" style={{ gap: 8 }}>
            <span className="date">{formatDayLong(ctx.day)}</span>
            <span className="step-label">Je pense</span>
            {sheet?.title && <p className="sheet-title">{sheet.title}</p>}
            {sheet && (
              <span className="theme">
                {sheet.theme.includes(",") ? "Thèmes" : "Thème"} : <b>{sheet.theme}</b>
              </span>
            )}
          </div>
          <Notice code={message} />
          {open && firstTime ? (
            <>
              <h1 className="question">
                <span className="visually-hidden">Question ouverte : </span>
                <Question text={openQuestion!} />
              </h1>
              {ctx.fallback && <p className="small muted">Question tirée des archives des Éditions M-Éditer.</p>}
              {(open.lectureVideoId || open.shortVideoId) && (
                <figure className="dessin-video">
                  <img src={`/dessin/${open.id}`} alt="Dessin d'après l'image de la conférence de l'auteur du jour" loading="eager" decoding="async" />
                  <figcaption>D&apos;après l&apos;image de la conférence de l&apos;auteur.</figcaption>
                </figure>
              )}
              {open.openingText && (
                <>
                  <OpeningFigure text={open.openingText} />
                  <p className="row small telecharger">
                    <Link href={`/texte/${open.id}?retour=${encodeURIComponent(here)}`}>Lire en pleine page, imprimer ou enregistrer en PDF</Link>
                    <a href={`/texte/${open.id}/word`} download>Télécharger en Word</a>
                  </p>
                </>
              )}
              <p className="invite">Sans analyse préalable, quelle serait votre réponse&nbsp;?</p>
              {user && access?.active ? (
                <form action={saveOpenAnswer} className="stack">
                  <input type="hidden" name="fiche" value={open.id} />
                  <input type="hidden" name="retour" value={here} />
                  <label>
                    <span className="visually-hidden">Ma réponse à la question ouverte</span>
                    <textarea name="texte" id="texte" maxLength={4000} defaultValue={openAnswer} placeholder="Votre réponse spontanée, telle qu'elle vous vient…" />
                    <span className="hint">Facultatif · visible de vous seul</span>
                  </label>
                  <div className="row">
                    <button className="btn primary" type="submit">{openAnswer ? "Mettre à jour et continuer →" : "Noter ma réponse et continuer →"}</button>
                    <Link className="btn" href={second}>Passer à la suite sans écrire</Link>
                  </div>
                </form>
              ) : (
                <div className="stack">
                  <p>Prenez le temps d&apos;y réfléchir, puis découvrez la question tout entière.</p>
                  <div className="row"><Link className="btn primary" href={second}>Continuer →</Link></div>
                </div>
              )}
              <p className="small muted">Ensuite : la question tout entière, sous forme d&apos;alternative.</p>
            </>
          ) : !sheet ? (
            <div className="stack">
              <h1 className="question">La question du jour est en préparation.</h1>
              <p className="muted">Revenez un peu plus tard, ou parcourez les archives.</p>
            </div>
          ) : (
            <>
              {open && (
                <div className="premier-temps">
                  <span className="meta">Premier temps · {openQuestion}</span>
                  {openAnswer && <p>{openAnswer}</p>}
                  <Link className="small" href={`${here}?temps=1`}>{openAnswer ? "Revoir ma réponse" : "Revenir à la question ouverte"}</Link>
                </div>
              )}
              <h1 className="question">
                {sheet.title && <span className="visually-hidden">Question : </span>}
                <Question text={sheet.question} />
              </h1>
              {ctx.fallback && <p className="small muted">Question tirée des archives des Éditions M-Éditer.</p>}
              <p className="invite">{open ? <>Ainsi reformulée, la question vous fait-elle voir la difficulté d&apos;y répondre de manière éclairée&nbsp;?</> : <>Et vous, qu&apos;en pensez-vous&nbsp;?</>}</p>

              {first ? (
                <div className="stack">
                  <div className="version">
                    <div className="meta">
                      <span>Ma première réflexion</span>
                      <span>{formatTime(first.createdAt)}</span>
                    </div>
                    <p>{first.body}</p>
                  </div>
                  <p className="relance" id="relance">
                    Votre pensée est notée. Gardez-la en tête : la piste du jour va maintenant la mettre à l&apos;épreuve,
                    avec un philosophe qui s&apos;est posé la même question.
                  </p>
                  <div className="row">
                    <Link className="btn primary" href={`${ctx.base}/donc`}>Découvrir une piste : Donc ? →</Link>
                    <Link className="btn" href={`${ctx.base}/je-suis`}>Revenir sur ma pensée</Link>
                  </div>
                </div>
              ) : user && access?.active ? (
                <form action={saveReflection} className="stack">
                  <input type="hidden" name="fiche" value={sheet.id} />
                  <input type="hidden" name="etape" value="je_pense" />
                  <input type="hidden" name="retour" value={open ? second : here} />
                  <label>
                    <span className="visually-hidden">Ma première réflexion</span>
                    <textarea name="texte" id="texte" maxLength={8000} placeholder="Écrivez votre première réflexion, avant de lire quoi que ce soit d'autre…" />
                    <span className="hint">Facultatif · visible de vous seul</span>
                  </label>
                  <div className="row">
                    <button className="btn primary" type="submit">Enregistrer dans mon carnet</button>
                    <Link className="btn" href={`${ctx.base}/donc`}>Découvrir une piste : Donc ? →</Link>
                  </div>
                </form>
              ) : user ? (
                <div className="stack">
                  <p className="notice">Votre accès a pris fin. Vous pouvez toujours réfléchir à la question, et prolonger votre accès pour retrouver votre carnet.</p>
                  <Link className="btn primary" href="/compte">Prolonger mon accès</Link>
                </div>
              ) : (
                <div className="stack">
                  <p>Prenez le temps d&apos;y réfléchir. Pour garder vos réflexions dans un carnet et découvrir la piste du jour, créez un compte : les 10 premiers jours sont gratuits, sans carte bancaire.</p>
                  <div className="row">
                    <Link className="btn primary" href="/inscription">Commencer gratuitement</Link>
                    <Link className="btn" href={`/connexion?suite=${encodeURIComponent(here)}`}>J&apos;ai déjà un compte</Link>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
        <aside className="aside">
          <Pledge />
          <p className="motto">Cinq minutes par jour pour exercer sa pensée. Toute une vie pour apprendre à philosopher.</p>
          {access && <AccessLine access={access} />}
        </aside>
      </div>
      <SiteFoot />
    </main>
  );
}
