"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { slugify } from "@/modules/catalog/application/input";

export function NameFields({ name, slug, maxLength = 100 }: { name?: string; slug?: string; maxLength?: number }) {
  return <>
    <Label className="grid gap-1.5">Nombre<Input className="bg-card" name="name" defaultValue={name} required maxLength={maxLength} onChange={slug ? undefined : (event) => {
      const field = event.currentTarget.form?.elements.namedItem("slug") as HTMLInputElement;
      if (!field.dataset.edited) field.value = slugify(event.currentTarget.value);
    }} /></Label>
    <Label className="grid gap-1.5">Slug (parte final del enlace: letras sin tilde, números y guiones)<Input className="bg-card" name="slug" defaultValue={slug} onInput={(event) => { event.currentTarget.dataset.edited = event.currentTarget.value ? "1" : ""; }} required maxLength={100} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" /></Label>
  </>;
}

export function ProductFields({ choices, record }: {
  choices: { id: string; name: string }[]; record?: { name: string; slug: string; description: string; categoryId: string };
}) {
  return <>
    <NameFields name={record?.name} slug={record?.slug} maxLength={150} />
    <Label className="grid gap-1.5">Categoría<NativeSelect name="categoryId" defaultValue={record?.categoryId ?? ""} required>
      <option value="">Selecciona una categoría</option>
      {choices.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
    </NativeSelect></Label>
    <Label className="grid gap-1.5">Descripción<Textarea className="bg-card" name="description" defaultValue={record?.description} required maxLength={2500} rows={3} /></Label>
  </>;
}

export function VariantFields({ sku, price, attributes }: { sku?: string; price?: string; attributes?: string }) {
  return <>
    <Label className="grid gap-1.5">SKU<Input className="bg-card" name="sku" defaultValue={sku} required maxLength={60} /></Label>
    <Label className="grid gap-1.5">Precio (S/)<Input className="bg-card" name="price" defaultValue={price} inputMode="decimal" required maxLength={12} /></Label>
    <Label className="grid gap-1.5">Opciones, una por línea<Textarea className="bg-card" name="options" defaultValue={attributes} placeholder={"Capacidad: 500 ml\nColor: verde"} maxLength={420} rows={2} /></Label>
  </>;
}
