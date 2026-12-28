"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { customerName } from "@/modules/identity/customer-name";
import { parseAddress, saveAddress } from "@/modules/shipping/address";
import { getDatabase } from "@/server/db/runtime";
import { getOwnerAuth } from "@/server/owner-auth";

export type ProfileState = { error?: string; message?: string };

export async function saveName(_: ProfileState, form: FormData): Promise<ProfileState> {
  const auth = getOwnerAuth();
  const request = await headers();
  if (!await auth.api.getSession({ headers: request })) redirect("/ingresar");
  const name = customerName(form.get("name"));
  if (!name) return { error: "Escribe un nombre de hasta 100 caracteres." };
  await auth.api.updateUser({ headers: request, body: { name } });
  revalidatePath("/", "layout");
  return { message: "Datos guardados." };
}

export async function saveAddressForm(_: ProfileState, form: FormData): Promise<ProfileState> {
  const session = await getOwnerAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/ingresar");
  const value = parseAddress(Object.fromEntries(form));
  if (typeof value === "string") return { error: value };
  await saveAddress(getDatabase(), session.user.id, value);
  revalidatePath("/", "layout");
  return { message: "Dirección guardada." };
}
