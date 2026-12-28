"use client";

import { startTransition, useActionState, useState } from "react";
import { Save } from "lucide-react";
import { saveAddressForm, type ProfileState } from "@/app/(store)/cuenta/actions";
import { FormSelect } from "@/components/form-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Address } from "@/modules/shipping/address";
import { DEPARTMENTS, districtsOf, provincesOf } from "@/modules/shipping/ubigeo";

function Text({ label, className, ...props }: React.ComponentProps<"input"> & { label: string }) {
  return <Label className={`grid content-start gap-1.5 ${className ?? ""}`}>{label}<Input required className="bg-card" {...props} /></Label>;
}

const options = (values: string[]) => values.map((value) => ({ value, label: value }));

export function AddressForm({ address, name, onSaved }: { address?: Address; name: string; onSaved?: () => void }) {
  const [department, setDepartment] = useState(address?.department ?? "");
  const [province, setProvince] = useState(address?.province ?? "");
  const [district, setDistrict] = useState(address?.district ?? "");
  const [{ error, message }, action, pending] = useActionState(async (state: ProfileState, form: FormData) => {
    const result = await saveAddressForm(state, form);
    if (result.message) onSaved?.();
    return result;
  }, {});
  return (
    // onSubmit evita que React vacíe los campos tras un error.
    <form className="grid gap-4 sm:grid-cols-2" method="post" onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      startTransition(() => action(data));
    }}>
      <FormSelect label="Departamento" name="department" placeholder="Elige el departamento" required defaultValue={department}
        options={options(DEPARTMENTS)} onChange={(value) => { setDepartment(value); setProvince(""); setDistrict(""); }} />
      <FormSelect label="Provincia" name="province" placeholder="Elige la provincia" required defaultValue={province}
        options={options(provincesOf(department))} onChange={(value) => { setProvince(value); setDistrict(""); }} />
      <FormSelect label="Distrito" name="district" placeholder="Elige el distrito" required defaultValue={district}
        options={options(districtsOf(department, province))} onChange={setDistrict} />
      <Text label="Dirección" name="line" autoComplete="street-address" maxLength={160} defaultValue={address?.line} />
      <Text label="Referencia (opcional)" name="reference" required={false} maxLength={160} defaultValue={address?.reference} className="sm:col-span-2" />
      <Text label="Quién recibe" name="recipient" autoComplete="name" maxLength={100} defaultValue={address?.recipient ?? name} />
      <Text label="Celular" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={20} defaultValue={address?.phone} />
      {error && <p role="alert" className="text-destructive sm:col-span-2">{error}</p>}
      {message && <p role="status" className="text-link sm:col-span-2">{message}</p>}
      <Button type="submit" disabled={pending} className="justify-self-end rounded-full px-6 sm:col-span-2"><Save aria-hidden="true" />{pending ? "Guardando…" : "Guardar dirección"}</Button>
    </form>
  );
}
