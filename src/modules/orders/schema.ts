import { sql } from "drizzle-orm";
import { bigint, check, index, integer, jsonb, pgEnum, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { user } from "../../server/db/identity-schema";
import { variant } from "../catalog/infrastructure/schema";
import type { Address } from "../shipping/address";

const time = (name: string) => timestamp(name, { withTimezone: true });
const cents = (name: string) => bigint(name, { mode: "number" });

export const orderStatus = pgEnum("order_status", ["pending", "paid", "cancelled", "expired"]);

// El pedido guarda una copia de precios y dirección: cambiar el catálogo o la cuenta no lo altera.
export const order = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  number: integer("number").generatedAlwaysAsIdentity({ startWith: 1000 }).unique(),
  userId: text("user_id").notNull().references(() => user.id),
  status: orderStatus("status").notNull().default("pending"),
  address: jsonb("address").$type<Address>().notNull(),
  subtotal: cents("subtotal_in_cents").notNull(),
  shipping: cents("shipping_in_cents").notNull(),
  shippingLabel: text("shipping_label").notNull(),
  expiresAt: time("expires_at").notNull(),
  createdAt: time("created_at").notNull().defaultNow(),
}, (t) => [
  // Un solo pedido por pagar por cliente: repetir la confirmación no duplica.
  uniqueIndex("orders_pending_idx").on(t.userId).where(sql`${t.status} = 'pending'`),
  index("orders_user_idx").on(t.userId, t.createdAt),
  check("orders_amounts", sql`${t.subtotal} > 0 and ${t.shipping} >= 0`),
]);

export const orderItem = pgTable("order_items", {
  orderId: uuid("order_id").notNull().references(() => order.id, { onDelete: "cascade" }),
  variantId: uuid("variant_id").notNull().references(() => variant.id),
  name: text("name").notNull(),
  options: text("options").notNull(),
  quantity: integer("quantity").notNull(),
  price: cents("price_in_cents").notNull(),
}, (t) => [primaryKey({ columns: [t.orderId, t.variantId] }), check("order_items_quantity", sql`${t.quantity} > 0`)]);

export const orderEvent = pgTable("order_events", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  orderId: uuid("order_id").notNull().references(() => order.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(),
  actorId: text("actor_id"),
  createdAt: time("created_at").notNull().defaultNow(),
}, (t) => [index("order_events_order_idx").on(t.orderId, t.id)]);
