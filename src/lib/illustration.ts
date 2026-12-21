import sharp from "sharp";

// Illustration de la fiche : l'image de la conférence telle quelle, recadrée sur l'illustration seule.
// Les vignettes des conférences M-Éditer suivent toutes le même modèle : la carte de l'auteur à gauche (un tiers
// de la largeur) et le titre en bas à droite. On garde la partie droite, au-dessus du titre.
export const CROP = { left: 0.35, top: 0, width: 0.65, height: 0.6 };

export async function illustrationCrop(image: Buffer): Promise<Buffer> {
  const { width = 0, height = 0 } = await sharp(image).metadata();
  return sharp(image)
    .extract({
      left: Math.round(width * CROP.left),
      top: Math.round(height * CROP.top),
      width: Math.round(width * CROP.width),
      height: Math.round(height * CROP.height),
    })
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();
}
