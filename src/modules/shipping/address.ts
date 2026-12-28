import { eq, getTableColumns } from "drizzle-orm";
import type { Database } from "../../server/db/connection";
import { address } from "./schema";
import { DEPARTMENTS, districtsOf } from "./ubigeo";

export type Address = Omit<typeof address.$inferSelect, "userId">;

const text = (value: unknown, max: number) => {
  const clean = typeof value === "string" ? value.trim() : "";
  return clean.length > max || /\p{Cc}/u.test(clean) ? "" : clean;
};

/** Devuelve la dirección limpia o el mensaje de lo primero que falta. */
export function parseAddress(input: Record<string, unknown>): Address | string {
  const value = {
    recipient: text(input.recipient, 100), phone: text(input.phone, 20).replace(/[\s-]/g, ""),
    department: text(input.department, 40), province: text(input.province, 60), district: text(input.district, 60),
    line: text(input.line, 160), reference: text(input.reference, 160),
  };
  if (!value.recipient) return "Escribe quién recibe.";
  if (!/^9\d{8}$/.test(value.phone)) return "Escribe un celular de 9 dígitos que empiece con 9.";
  if (!DEPARTMENTS.includes(value.department)) return "Elige el departamento.";
  if (!districtsOf(value.department, value.province).includes(value.district)) return "Elige la provincia y el distrito.";
  if (!value.line) return "Escribe la dirección.";
  return value;
}

// El dueño sale de la sesión: nunca se busca una dirección por un id enviado por el cliente.
export async function readAddress(db: Database, userId: string): Promise<Address | undefined> {
  const { userId: owner, ...columns } = getTableColumns(address);
  const [row] = await db.select(columns).from(address).where(eq(owner, userId));
  return row;
}

export async function saveAddress(db: Database, userId: string, value: Address) {
  await db.insert(address).values({ userId, ...value }).onConflictDoUpdate({ target: address.userId, set: value });
}
