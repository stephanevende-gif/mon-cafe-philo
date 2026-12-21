import type { OpeningText } from "@/db/schema";

// Le philosophe du texte d'ouverture accompagne le parcours un écran sur deux (« Je pense », premier temps, puis « Je suis ») :
// un portrait au crayon, discret, d'après un portrait ancien. Dans la colonne de droite sur grand écran (« cote »),
// dans le cours de la page sur téléphone et tablette (« flux »).
export function AuthorPortrait({ text, place, note }: { text: OpeningText; place: "cote" | "flux"; note?: string }) {
  if (!text.portrait) return null;
  return (
    <figure className={`portrait-auteur ${place}`}>
      <img src={text.portrait} alt={`Portrait de ${text.author}, au crayon`} loading="lazy" decoding="async" />
      <figcaption>
        <b>{text.author}</b>
        {note && <span>{note}</span>}
        {text.portraitSource && <small>{text.portraitSource}</small>}
      </figcaption>
    </figure>
  );
}
