import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { chocolatesTable } from "./chocolates";
import { chocolateLogsTable } from "./chocolate-logs";
import { usersTable } from "./users";

export const chocolateReviewsTable = pgTable("chocolate_reviews", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => usersTable.id, { onDelete: "cascade" }),
  chocolateId: integer("chocolate_id").notNull().references(() => chocolatesTable.id),
  logId: integer("log_id").references(() => chocolateLogsTable.id, { onDelete: "set null" }),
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

export const insertChocolateReviewSchema = createInsertSchema(chocolateReviewsTable).omit({ id: true, createdAt: true });
export type InsertChocolateReview = z.infer<typeof insertChocolateReviewSchema>;
export type ChocolateReview = typeof chocolateReviewsTable.$inferSelect;
