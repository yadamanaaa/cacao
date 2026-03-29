import { pgTable, serial, integer, timestamp, unique } from "drizzle-orm/pg-core";
import { productsTable } from "./products";
import { usersTable } from "./users";

export const wishlistTable = pgTable(
  "wishlist",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
    productId: integer("product_id").notNull().references(() => productsTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique("wishlist_user_product").on(t.userId, t.productId)]
);

export type Wishlist = typeof wishlistTable.$inferSelect;
export type InsertWishlist = typeof wishlistTable.$inferInsert;
