import { pgTable, text } from "drizzle-orm/pg-core";
import { user } from "../../server/db/identity-schema";

// shortcut: una dirección por cuenta; pasar a varias cuando un cliente necesite elegir.
export const address = pgTable("addresses", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  recipient: text("recipient").notNull(),
  phone: text("phone").notNull(),
  department: text("department").notNull(),
  province: text("province").notNull(),
  district: text("district").notNull(),
  line: text("line").notNull(),
  reference: text("reference").notNull(),
});
