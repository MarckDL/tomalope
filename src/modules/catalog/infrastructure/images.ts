import sharp from "sharp";
import { CatalogError } from "../application/input";

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

export async function prepareImage(bytes: Buffer) {
  if (!bytes.length || bytes.length > MAX_IMAGE_BYTES) throw new CatalogError("La imagen debe pesar hasta 3 MB.");
  try {
    const decoder = sharp(bytes, { failOn: "warning", limitInputPixels: 16_000_000 });
    const metadata = await decoder.metadata();
    if (!["jpeg", "png", "webp"].includes(metadata.format ?? "") || (metadata.pages ?? 1) > 1) {
      throw new CatalogError("Selecciona un JPEG, PNG o WebP estático.");
    }
    const [small, large] = await Promise.all([
      decoder.clone().autoOrient().resize(480, 480, { fit: "inside", withoutEnlargement: true }).webp({ quality: 76 }).toBuffer(),
      decoder.clone().autoOrient().resize(1280, 1280, { fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true }),
    ]);
    if (small.length > 524_288 || large.data.length > 1_048_576) throw new CatalogError("La imagen optimizada es demasiado grande.");
    return { small, large: large.data, width: large.info.width, height: large.info.height };
  } catch (error) {
    if (error instanceof CatalogError) throw error;
    throw new CatalogError("No se pudo leer la imagen. Comprueba el formato y el tamaño.");
  }
}
