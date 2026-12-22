import { LegalPage } from "@/components/LegalPage";

export const metadata = { title: "Mentions légales" };

export default function Page() {
  return (
    <LegalPage title="Mentions légales">
      <section className="stack">
        <h2>Éditeur</h2>
        <p>Mon café philo est édité par les Éditions M-Éditer, société à responsabilité limitée au capital de 2 500 euros, dont le siège est aux Creusettes, 44330 Vallet, immatriculée au registre du commerce et des sociétés de Nantes sous le numéro 451 383 517. Numéro de TVA intracommunautaire : FR08 451 383 517.</p>
        <p>Directeur de la publication : Stéphane Vendé, gérant.</p>
        <p>Contact : <a href="mailto:contact_editions_m-editer@orange.fr">contact_editions_m-editer@orange.fr</a>.</p>
      </section>
      <section className="stack">
        <h2>Hébergement</h2>
        <p>L&apos;application est hébergée par Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis (vercel.com), sur des serveurs situés à Francfort (Allemagne). La base de données est hébergée par Neon (neon.com), également à Francfort. Les données restent dans l&apos;Union européenne.</p>
      </section>
      <section className="stack">
        <h2>Propriété intellectuelle</h2>
        <p>Les couvertures, textes de présentation et le logo sont la propriété des Éditions M-Éditer. Les vidéos sont diffusées par le lecteur officiel de YouTube, depuis la chaîne des Éditions M-Éditer.</p>
      </section>
    </LegalPage>
  );
}
