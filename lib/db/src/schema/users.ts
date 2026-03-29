import { pgTable, text, serial, boolean, timestamp } from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  isAdmin: boolean("is_admin").notNull().default(false),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  nickname: text("nickname").notNull(),
  ageGroup: text("age_group").notNull(),
  gender: text("gender").notNull(),
  chocoFrequency: text("choco_frequency"),
  chocoScenes: text("choco_scenes").array().default([]),
  flavorPreferences: text("flavor_preferences").array().default([]),
  avgPurchasePrice: text("avg_purchase_price"),
  favoriteBrands: text("favorite_brands"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type User = typeof usersTable.$inferSelect;
export type InsertUser = typeof usersTable.$inferInsert;
