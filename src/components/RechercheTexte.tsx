// Rechercher un mot dans la base de textes de philosophie, depuis n'importe quel écran du parcours.
export function RechercheTexte({ retour }: { retour?: string }) {
  return (
    <form className="dictionnaire" role="search" method="get" action="/textes">
      <label htmlFor="mot-texte">Rechercher un texte</label>
      {retour && <input type="hidden" name="retour" value={retour} />}
      <div className="row">
        <input id="mot-texte" type="search" name="q" placeholder="Ex. : liberté" maxLength={100} autoComplete="off" />
        <button className="btn small" type="submit">Chercher</button>
      </div>
      <span className="hint">Textes de philosophie proposés au bac, de Platon à Sartre.</span>
    </form>
  );
}
