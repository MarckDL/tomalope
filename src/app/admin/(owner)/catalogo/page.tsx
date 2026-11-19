import { asc, desc } from "drizzle-orm";
import { headers } from "next/headers";
import Link from "next/link";
import { category, product } from "@/modules/catalog/infrastructure/schema";
import { getDatabase } from "@/server/db/runtime";
import { catalogOwner } from "@/server/owner-auth";
import { edit } from "./actions";
import { EditorForm } from "./editor-form";
import { NameFields, ProductFields } from "./fields";

export default async function ManageCatalog() {
  if ((await catalogOwner(await headers())).status !== 200) return null;
  const db = getDatabase();
  const [categories, products] = await Promise.all([
    db.select().from(category).orderBy(asc(category.archived), asc(category.name)),
    db.select({ id: product.id, name: product.name, status: product.status }).from(product).orderBy(desc(product.createdAt), desc(product.id)),
  ]);
  const activeCategories = categories.filter(({ archived }) => !archived);
  return <>
    <h1>Gestionar catálogo</h1>
    <section className="admin-section">
      <h2>Productos</h2>
      {products.length ? <ul>{products.map(({ id, name, status }) => (
        <li key={id}><Link href={`/admin/catalogo/${id}`}>{name}</Link> · {status === "published" ? "Publicado" : status === "draft" ? "Borrador" : "Archivado"}</li>
      ))}</ul> : <p>Aún no hay productos.</p>}
      {activeCategories.length ? <details><summary>Crear producto</summary>
        <EditorForm action={edit.bind(null, "product", null)} title="Crear borrador" label="Crear producto"><ProductFields choices={activeCategories} /></EditorForm>
      </details> : <p>Crea una categoría activa para añadir productos.</p>}
    </section>
    <section className="admin-section">
      <h2>Categorías</h2>
      <EditorForm action={edit.bind(null, "category", null)} title="Crear categoría"><NameFields /></EditorForm>
      {categories.map(({ id, name, slug, archived }) => <details key={id}><summary>{name}{archived ? " · Archivada" : ""}</summary>
        {archived ? <p>{slug}</p> : <>
          <EditorForm action={edit.bind(null, "category", id)} title="Guardar categoría"><NameFields name={name} slug={slug} /></EditorForm>
          <EditorForm action={edit.bind(null, "archiveCategory", id)} title="Archivar categoría" />
        </>}
      </details>)}
    </section>
  </>;
}
