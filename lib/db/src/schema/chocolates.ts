import { pgTable, text, serial, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const chocolatesTable = pgTable("chocolates", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  brand: text("brand").notNull(),
  category: text("category").notNull(),
  origin: text("origin").notNull(),
  cacaoPercentage: real("cacao_percentage").notNull(),
  flavorProfile: text("flavor_profile").array().notNull().default([]),
  description: text("description").notNull(),
  brandStory: text("brand_story").notNull(),
  imageUrl: text("image_url"),
  price: text("price"),
  moodTags: text("mood_tags").array().notNull().default([]),
  sceneTags: text("scene_tags").array().notNull().default([]),
  pairingTags: text("pairing_tags").array().notNull().default([]),
  shape: text("shape"),
  ingredients: text("ingredients"),
  salesChannel: text("sales_channel"),
  method: text("method"),
  certifications: text("certifications").array().notNull().default([]),
  sweetnessLevel: integer("sweetness_level"),
  bitternessLevel: integer("bitterness_level"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertChocolateSchema = createInsertSchema(chocolatesTable).omit({ id: true, createdAt: true });
export type InsertChocolate = z.infer<typeof insertChocolateSchema>;
export type Chocolate = typeof chocolatesTable.$inferSelect;
