"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { CartError, putInCart, removeFromCart } from "@/modules/cart/cart";
import { CatalogError } from "@/modules/catalog/application/input";
import { getDatabase } from "@/server/db/runtime";
import { getOwnerAuth } from "@/server/owner-auth";

export type CartState = { error?: string; added?: boolean; login?: boolean };

async function change(run: (userId: string) => Promise<unknown>): Promise<CartState> {
  const session = await getOwnerAuth().api.getSession({ headers: await headers() });
  if (!session) return { login: true };
  try {
    await run(session.user.id);
  } catch (error) {
    if (error instanceof CartError || error instanceof CatalogError) return { error: error.message };
    console.error("No se pudo cambiar el carrito", error);
    return { error: "No se pudo actualizar el carrito. Intenta otra vez." };
  }
  revalidatePath("/", "layout");
  return { added: true };
}

export async function addToCart(variantId: string, quantity: number) {
  return change((userId) => putInCart(getDatabase(), userId, variantId, quantity, "add"));
}

export async function setCartQuantity(variantId: string, quantity: number) {
  return change((userId) => putInCart(getDatabase(), userId, variantId, quantity, "set"));
}

export async function removeCartLine(variantId: string) {
  return change((userId) => removeFromCart(getDatabase(), userId, variantId));
}
