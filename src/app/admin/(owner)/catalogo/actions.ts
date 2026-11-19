"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { CatalogError, identifier, requiredText } from "@/modules/catalog/application/input";
import { MAX_IMAGE_BYTES, prepareImage } from "@/modules/catalog/infrastructure/images";
import { addImage, adjustStock, archiveCategory, archiveImage, archiveVariant, saveCategory, saveProduct, saveVariant, setPublication } from "@/modules/catalog/infrastructure/manage";
import { getDatabase } from "@/server/db/runtime";
import { catalogOwner } from "@/server/owner-auth";

type Operation = "category" | "archiveCategory" | "product" | "publication" | "variant" | "archiveVariant" | "stock" | "image" | "archiveImage";
export type EditState = { error?: string; message?: string };

export async function edit(operation: Operation, resourceId: string | null, _previous: EditState, form: FormData): Promise<EditState> {
  let openEditor: string | undefined;
  try {
    const actor = await catalogOwner(await headers());
    if (actor.status !== 200) return { error: "Inicia sesión como propietario para guardar." };
    const db = getDatabase();
    const id = resourceId ? identifier(resourceId) : null;
    if (operation === "category") await saveCategory(db, id, form);
    else if (operation === "product") {
      const saved = await saveProduct(db, id, form);
      if (!id) openEditor = saved;
    } else {
      if (!id) throw new CatalogError("Falta el identificador del recurso.");
      switch (operation) {
        case "archiveCategory": await archiveCategory(db, id); break;
        case "publication": await setPublication(db, id, form.get("status")); break;
        case "variant": await saveVariant(db, actor.actorId, id, form); break;
        case "archiveVariant": await archiveVariant(db, id, identifier(form.get("variantId"))); break;
        case "stock": await adjustStock(db, actor.actorId, id, form); break;
        case "archiveImage": await archiveImage(db, id, identifier(form.get("imageId"))); break;
        case "image": {
          const alt = requiredText(form.get("alt"), "Texto alternativo", 160);
          const upload = form.get("image");
          if (!(upload instanceof File) || !upload.size || upload.size > MAX_IMAGE_BYTES) throw new CatalogError("Selecciona una imagen de hasta 3 MB.");
          await addImage(db, id, alt, await prepareImage(Buffer.from(await upload.arrayBuffer())));
          break;
        }
        default: throw new CatalogError("La operación no es válida.");
      }
    }
  } catch (error) {
    if (error instanceof CatalogError) return { error: error.message };
    if (error instanceof Error && error.cause && typeof error.cause === "object" && "code" in error.cause && error.cause.code === "23505") {
      return { error: "Ese slug, SKU o combinación ya existe." };
    }
    console.error("Error al modificar catálogo", { name: error instanceof Error ? error.name : "UnknownError" });
    return { error: "No se pudo guardar el cambio. Intenta de nuevo." };
  }
  revalidatePath("/", "layout");
  if (openEditor) redirect(`/admin/catalogo/${openEditor}`);
  return { message: "Cambio guardado." };
}
