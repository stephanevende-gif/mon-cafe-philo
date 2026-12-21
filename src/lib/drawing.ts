import sharp from "sharp";

// Transforme l'image de la conférence en dessin au crayon : niveaux de gris, « densité » (color dodge) d'une copie
// inversée et floutée, puis teinte sépia du papier de l'application. Le dessin reste fidèle à l'image d'origine :
// rien n'est ajouté ni inventé.
export async function pencilDrawing(image: Buffer, width = 1280): Promise<Buffer> {
  const gray = await sharp(image).resize({ width, withoutEnlargement: false }).grayscale().normalise().toBuffer();
  const { width: w = width } = await sharp(gray).metadata();
  const blurred = await sharp(gray).negate().blur(Math.max(3, w / 160)).toBuffer();
  const sketch = await sharp(gray).composite([{ input: blurred, blend: "colour-dodge" }]).toBuffer();
  // Un peu du modelé d'origine, pour un crayon ombré plutôt qu'un simple trait.
  const shaded = await sharp(sketch)
    .composite([{ input: await sharp(gray).linear(0.22, 255 * 0.78).toBuffer(), blend: "multiply" }])
    .toBuffer();
  return sharp(shaded)
    .median(3)
    .linear(0.95, 10)
    .tint({ r: 112, g: 94, b: 78 })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
}
