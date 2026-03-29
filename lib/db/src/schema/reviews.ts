import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { productsTable } from "./products";
import { storesTable } from "./stores";
import { usersTable } from "./users";

export const reviewsTable = pgTable("reviews", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => productsTable.id),
  storeId: text("store_id").references(() => storesTable.placeId, { onDelete: "set null" }),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(),
  sweetness: integer("sweetness").notNull(),
  bitterness: integer("bitterness").notNull(),
  textures: text("textures").array().notNull().default([]),
  acidType: text("acid_type"),
  fillings: text("fillings").array().notNull().default([]),
  pairingDrinks: text("pairing_drinks").array().notNull().default([]),
  comment: text("comment"),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Review = typeof reviewsTable.$inferSelect;
export type InsertReview = typeof reviewsTable.$inferInsert;
