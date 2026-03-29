import { pgTable, text, serial, integer, real, timestamp } from "drizzle-orm/pg-core";
import { brandsTable } from "./brands";
import { usersTable } from "./users";

export const productsTable = pgTable("products", {
  id: serial("id").primaryKey(),
  brandId: integer("brand_id").notNull().references(() => brandsTable.id),
  name: text("name").notNull(),
  nameKana: text("name_kana"),
  category: text("category").notNull(),
  origin: text("origin"),
  cacaoPercentage: real("cacao_percentage"),
  flavorProfile: text("flavor_profile").array().notNull().default([]),
  description: text("description"),
  imageUrl: text("image_url"),
  price: text("price"),
  shape: text("shape"),
  ingredients: text("ingredients"),
  salesChannel: text("sales_channel"),
  method: text("method"),
  certifications: text("certifications").array().notNull().default([]),
  sweetnessLevel: integer("sweetness_level"),
  bitternessLevel: integer("bitterness_level"),
  moodTags: text("mood_tags").array().notNull().default([]),
  sceneTags: text("scene_tags").array().notNull().default([]),
  pairingTags: text("pairing_tags").array().notNull().default([]),
  status: text("status").notNull().default("pending"),
  source: text("source").notNull().default("user"),
  createdBy: integer("created_by").references(() => usersTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Product = typeof productsTable.$inferSelect;
export type InsertProduct = typeof productsTable.$inferInsert;
