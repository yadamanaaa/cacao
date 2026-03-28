import { pgTable, text, serial, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { chocolatesTable } from "./chocolates";
import { usersTable } from "./users";

export const chocolateLogsTable = pgTable("chocolate_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => usersTable.id, { onDelete: "cascade" }),
  chocolateId: integer("chocolate_id").notNull().references(() => chocolatesTable.id),
  type: text("type").notNull(),
  rating: integer("rating"),
  note: text("note"),
  purchasePlace: text("purchase_place"),
  shopName: text("shop_name"),
  shopPlaceId: text("shop_place_id"),
  shopLat: real("shop_lat"),
  shopLng: real("shop_lng"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertChocolateLogSchema = createInsertSchema(chocolateLogsTable).omit({ id: true, createdAt: true });
export type InsertChocolateLog = z.infer<typeof insertChocolateLogSchema>;
export type ChocolateLog = typeof chocolateLogsTable.$inferSelect;
