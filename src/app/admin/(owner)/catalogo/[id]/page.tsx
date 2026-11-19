import { asc, eq } from "drizzle-orm";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { identifier } from "@/modules/catalog/application/input";
import { editorData } from "@/modules/catalog/infrastructure/manage";
import { category } from "@/modules/catalog/infrastructure/schema";
import { getDatabase } from "@/server/db/runtime";
import { catalogOwner } from "@/server/owner-auth";
import { edit } from "../actions";
import { EditorForm } from "../editor-form";
import { ProductFields, VariantFields } from "../fields";

const statusLabel = { draft: "Borrador", published: "Publicado", archived: "Archivado" };

export default async function ProductEditor({ params }: PageProps<"/admin/catalogo/[id]">) {
  if ((await catalogOwner(await headers())).status !== 200) return null;
  const { id } = await params;
  try { identifier(id); } catch { notFound(); }
  const db = getDatabase();
  const [data, choices] = await Promise.all([
    editorData(db, id),
    db.select().from(category).where(eq(category.archived, false)).orderBy(asc(category.name)),
  ]);
  if (!data) notFound();
  const { record, variants, images } = data;
  const editable = record.status !== "archived";
  return <>
    <Link href="/admin/catalogo">Volver al panel</Link>
    <h1>{record.name}</h1><p>{statusLabel[record.status]}</p>
    {editable && <section className="admin-section">
      <h2>Publicación</h2>
      {record.status === "published" && <Link href={`/producto/${record.slug}`}>Ver ficha pública</Link>}
      <EditorForm action={edit.bind(null, "publication", id)} title="Cambiar estado">
        <label>Nuevo estado<select name="status" defaultValue={record.status}>
          <option value="draft">Borrador</option><option value="published">Publicado</option><option value="archived">Archivado definitivamente</option>
        </select></label>
      </EditorForm>
      <details><summary>Editar datos</summary>
        <EditorForm action={edit.bind(null, "product", id)} title="Guardar producto"><ProductFields choices={choices} record={record} /></EditorForm>
      </details>
    </section>}
    <section className="admin-section">
      <h2>Variantes e inventario</h2>
      {editable && <details><summary>Nueva variante</summary>
        <EditorForm action={edit.bind(null, "variant", id)} title="Crear variante"><VariantFields /></EditorForm>
      </details>}
      {variants.map(({ variant, stock }) => (
        <details key={variant.id}><summary>{variant.sku} · {variant.archived ? "Archivada" : `${stock.onHand - stock.reserved} disponibles`}</summary>
          {editable && !variant.archived && <>
            <EditorForm action={edit.bind(null, "variant", id)} title="Guardar variante">
              <input type="hidden" name="variantId" value={variant.id} />
              <VariantFields sku={variant.sku} price={(Number(variant.price) / 100).toFixed(2)}
                attributes={(JSON.parse(variant.signature) as { name: string; value: string }[]).map(({ name, value }) => `${name}: ${value}`).join("\n")} />
            </EditorForm>
            <EditorForm action={edit.bind(null, "stock", id)} title="Ajustar existencias">
              <input type="hidden" name="variantId" value={variant.id} />
              <input type="hidden" name="expected" value={stock.onHand} />
              <label>Existencias físicas<input name="onHand" type="number" min={0} max={9999999} defaultValue={stock.onHand} required /></label>
              <label>Motivo<input name="reason" maxLength={250} required /></label>
              <small>{stock.reserved} unidades reservadas</small>
            </EditorForm>
            <EditorForm action={edit.bind(null, "archiveVariant", id)} title="Archivar variante"><input type="hidden" name="variantId" value={variant.id} /></EditorForm>
          </>}
        </details>
      ))}
    </section>
    <section className="admin-section">
      <h2>Imágenes</h2>
      {editable && <EditorForm action={edit.bind(null, "image", id)} title="Subir imagen">
        <label>Imagen (JPEG, PNG o WebP, hasta 3 MB)<input name="image" type="file" accept="image/jpeg,image/png,image/webp" required /></label>
        <label>Texto alternativo<input name="alt" maxLength={160} required /></label>
      </EditorForm>}
      {images.map((image) => <details key={image.id}><summary>{image.alt} · {image.width} × {image.height}{image.archived ? " · Archivada" : ""}</summary>
        {editable && !image.archived && <EditorForm action={edit.bind(null, "archiveImage", id)} title="Archivar imagen"><input type="hidden" name="imageId" value={image.id} /></EditorForm>}
      </details>)}
    </section>
  </>;
}
