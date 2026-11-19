export function NameFields({ name, slug, maxLength = 100 }: { name?: string; slug?: string; maxLength?: number }) {
  return <>
    <label>Nombre<input name="name" defaultValue={name} required maxLength={maxLength} /></label>
    <label>Slug<input name="slug" defaultValue={slug} required maxLength={100} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" /></label>
  </>;
}

export function ProductFields({ choices, record }: {
  choices: { id: string; name: string }[]; record?: { name: string; slug: string; description: string; categoryId: string };
}) {
  return <>
    <NameFields name={record?.name} slug={record?.slug} maxLength={150} />
    <label>Categoría<select name="categoryId" defaultValue={record?.categoryId ?? ""} required>
      <option value="">Selecciona una categoría</option>
      {choices.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
    </select></label>
    <label>Descripción<textarea name="description" defaultValue={record?.description} required maxLength={2500} rows={3} /></label>
  </>;
}

export function VariantFields({ sku, price, attributes }: { sku?: string; price?: string; attributes?: string }) {
  return <>
    <label>SKU<input name="sku" defaultValue={sku} required maxLength={60} /></label>
    <label>Precio (S/)<input name="price" defaultValue={price} inputMode="decimal" required maxLength={12} /></label>
    <label>Opciones, una por línea<textarea name="options" defaultValue={attributes} placeholder={"Capacidad: 500 ml\nColor: verde"} maxLength={420} rows={2} /></label>
  </>;
}
