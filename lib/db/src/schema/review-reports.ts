import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { reviewsTable } from "./reviews";
import { usersTable } from "./users";

export const reviewReportsTable = pgTable("review_reports", {
  id: serial("id").primaryKey(),
  reviewId: integer("review_id").notNull().references(() => reviewsTable.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  reason: text("reason").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ReviewReport = typeof reviewReportsTable.$inferSelect;
export type InsertReviewReport = typeof reviewReportsTable.$inferInsert;
