import { sql } from "drizzle-orm";
import { check, integer, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { user } from "../../server/db/identity-schema";
import { variant } from "../catalog/infrastructure/schema";

// Un carrito activo por cliente. Al pagar se quitan las líneas compradas; closedAt queda sin uso por ahora.
export const cart = pgTable("carts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  closedAt: timestamp("closed_at", { withTimezone: true }),
}, (t) => [uniqueIndex("carts_active_idx").on(t.userId).where(sql`${t.closedAt} is null`)]);

export const cartItem = pgTable("cart_items", {
  cartId: uuid("cart_id").notNull().references(() => cart.id, { onDelete: "cascade" }),
  variantId: uuid("variant_id").notNull().references(() => variant.id),
  quantity: integer("quantity").notNull(),
}, (t) => [primaryKey({ columns: [t.cartId, t.variantId] }), check("cart_items_quantity", sql`${t.quantity} > 0`)]);
