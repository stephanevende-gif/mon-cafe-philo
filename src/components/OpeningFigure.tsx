import type { OpeningText } from "@/db/schema";

// Court texte de philosophie, avec sa référence. Les espaces insécables évitent qu'un « ; » ou un « ? » commence une ligne.
export function OpeningFigure({ text }: { text: OpeningText }) {
  return (
    <figure className="ouverture">
      <blockquote>
        {text.text.split(/\n+/).map((para, i) => <p key={i}>{para.replace(/ ([;:!?»])/g, "\u00a0$1").replace(/« /g, "«\u00a0")}</p>)}
      </blockquote>
      <figcaption>
        <span><b>{text.author}</b>, <cite>{text.work}</cite></span>
        {text.edition && <span className="edition">{text.edition}</span>}
      </figcaption>
    </figure>
  );
}
