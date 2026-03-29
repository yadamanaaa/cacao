import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const duplicateReportsTable = pgTable("duplicate_reports", {
  id: serial("id").primaryKey(),
  entityType: text("entity_type").notNull(),
  sourceId: integer("source_id").notNull(),
  duplicateId: integer("duplicate_id").notNull(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type DuplicateReport = typeof duplicateReportsTable.$inferSelect;
export type InsertDuplicateReport = typeof duplicateReportsTable.$inferInsert;
