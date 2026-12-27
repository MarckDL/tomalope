import { sql } from "drizzle-orm";
import {
  bigint, boolean, check, customType, foreignKey, index, integer, pgEnum, pgTable,
  primaryKey, text, timestamp, unique, uniqueIndex, uuid,
} from "drizzle-orm/pg-core";
import { user } from "../../../server/db/identity-schema";

const time = (name: string) => timestamp(name, { withTimezone: true });
const cents = (name: string) => bigint(name, { mode: "bigint" });
const bytes = customType<{ data: Buffer }>({ dataType: () => "bytea" });

export const category = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  archived: boolean("archived").notNull().default(false),
});

export const productStatus = pgEnum("product_status", ["draft", "published", "archived"]);
export const product = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  categoryId: uuid("category_id").notNull().references(() => category.id),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  status: productStatus("status").notNull().default("draft"),
  createdAt: time("created_at").notNull().defaultNow(),
}, (t) => [
  index("products_listing_idx").on(t.status, t.createdAt, t.id),
  index("products_category_idx").on(t.categoryId, t.status),
]);

export const variant = pgTable("variants", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id").notNull().references(() => product.id),
  sku: text("sku").notNull().unique(),
  signature: text("signature").notNull(),
  price: cents("price_in_cents").notNull(),
  archived: boolean("archived").notNull().default(false),
}, (t) => [
  // Una variante archivada no bloquea su combinación.
  uniqueIndex("variants_combination_unique").on(t.productId, t.signature).where(sql`not ${t.archived}`),
  unique("variants_product_id_unique").on(t.productId, t.id),
  check("variants_price_valid", sql`${t.price} between 1 and 99999999999`),
]);

export const productOption = pgTable("product_options", {
  productId: uuid("product_id").notNull().references(() => product.id),
  name: text("name").notNull(),
}, (t) => [primaryKey({ columns: [t.productId, t.name] })]);

export const optionValue = pgTable("option_values", {
  productId: uuid("product_id").notNull(),
  name: text("name").notNull(),
  value: text("value").notNull(),
}, (t) => [
  primaryKey({ columns: [t.productId, t.name, t.value] }),
  foreignKey({ name: "option_values_option_fk", columns: [t.productId, t.name], foreignColumns: [productOption.productId, productOption.name] }),
]);

export const variantValue = pgTable("variant_values", {
  variantId: uuid("variant_id").notNull(),
  productId: uuid("product_id").notNull(),
  name: text("name").notNull(),
  value: text("value").notNull(),
}, (t) => [
  primaryKey({ columns: [t.variantId, t.name] }),
  foreignKey({ name: "variant_values_variant_fk", columns: [t.productId, t.variantId], foreignColumns: [variant.productId, variant.id] }),
  foreignKey({ name: "variant_values_value_fk", columns: [t.productId, t.name, t.value], foreignColumns: [optionValue.productId, optionValue.name, optionValue.value] }),
  index("variant_values_filter_idx").on(t.name, t.value, t.variantId),
]);

export const inventory = pgTable("inventory", {
  variantId: uuid("variant_id").primaryKey().references(() => variant.id),
  onHand: integer("on_hand").notNull().default(0),
  reserved: integer("reserved").notNull().default(0),
}, (t) => [check("inventory_quantities", sql`${t.onHand} >= ${t.reserved} and ${t.reserved} >= 0`)]);

export const stockMovement = pgTable("stock_movements", {
  id: uuid("id").defaultRandom().primaryKey(),
  variantId: uuid("variant_id").notNull().references(() => variant.id),
  actorId: text("actor_id").notNull().references(() => user.id),
  reason: text("reason").notNull(),
  delta: integer("delta_on_hand").notNull(),
  createdAt: time("created_at").notNull().defaultNow(),
}, (t) => [
  check("stock_movements_valid", sql`${t.delta} <> 0 and length(btrim(${t.reason})) > 0`),
  index("stock_movements_history_idx").on(t.variantId, t.createdAt),
]);

export const priceHistory = pgTable("price_history", {
  id: uuid("id").defaultRandom().primaryKey(),
  variantId: uuid("variant_id").notNull().references(() => variant.id),
  actorId: text("actor_id").notNull().references(() => user.id),
  currency: text("currency").notNull().default("PEN"),
  price: cents("price_in_cents").notNull(),
  validFrom: time("valid_from").notNull().defaultNow(),
  validTo: time("valid_to"),
}, (t) => [
  uniqueIndex("price_history_active_idx").on(t.variantId, t.currency).where(sql`${t.validTo} is null`),
  index("price_history_variant_idx").on(t.variantId, t.validFrom),
  check("price_history_valid", sql`${t.currency} = 'PEN' and ${t.price} between 1 and 99999999999 and (${t.validTo} is null or ${t.validTo} >= ${t.validFrom})`),
]);

export const productImage = pgTable("product_images", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id").notNull().references(() => product.id),
  alt: text("alt").notNull(),
  position: integer("position").notNull(),
  width: integer("width").notNull(),
  height: integer("height").notNull(),
  archived: boolean("archived").notNull().default(false),
}, (t) => [
  unique("product_images_position_unique").on(t.productId, t.position),
  check("product_images_valid", sql`${t.position} >= 0 and ${t.width} > 0 and ${t.height} > 0`),
]);

export const productImageAsset = pgTable("product_image_assets", {
  imageId: uuid("image_id").primaryKey().references(() => productImage.id),
  small: bytes("small").notNull(),
  large: bytes("large").notNull(),
}, (t) => [check("product_image_assets_size", sql`octet_length(${t.small}) between 1 and 524288 and octet_length(${t.large}) between 1 and 1048576`)]);
