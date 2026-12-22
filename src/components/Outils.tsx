import { Dictionnaire } from "./Dictionnaire";
import { RechercheTexte } from "./RechercheTexte";

// Les outils de la colonne de droite : éclaircir un mot, rechercher un texte.
export function Outils({ retour }: { retour?: string }) {
  return (
    <div className="outils">
      <Dictionnaire />
      <RechercheTexte retour={retour} />
    </div>
  );
}
