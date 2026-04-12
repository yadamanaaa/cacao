import { db, brandsTable, productsTable, usersTable } from "@workspace/db";
import { sql, eq, and } from "drizzle-orm";
import { logger } from "../lib/logger";
import brandsData from "./brands.json";
import productsData from "./products.json";

const ADMIN_EMAILS = ["yadamanaaa@gmail.com"];

async function ensureAdmins(): Promise<void> {
  for (const email of ADMIN_EMAILS) {
    const [user] = await db.select({ id: usersTable.id, isAdmin: usersTable.isAdmin })
      .from(usersTable)
      .where(eq(usersTable.email, email));
    if (user && !user.isAdmin) {
      await db.update(usersTable).set({ isAdmin: true }).where(eq(usersTable.id, user.id));
      logger.info({ email }, "Promoted user to admin");
    }
  }
}

export async function runSeedIfEmpty(): Promise<void> {
  try {
    await ensureAdmins();

    const [{ count: brandCount }] = await db.select({ count: sql<number>`count(*)` }).from(brandsTable);

    if (Number(brandCount) > 0) {
      logger.info({ brandCount: Number(brandCount) }, "Database already has data, skipping seed");
      return;
    }

    logger.info("Database is empty, seeding initial data...");

    const brandIdMap = new Map<number, number>();

    for (const brand of brandsData as Array<Record<string, unknown>>) {
      const [inserted] = await db.insert(brandsTable).values({
        name: brand.name as string,
        nameKana: (brand.name_kana as string) || undefined,
        country: (brand.country as string) || undefined,
        description: (brand.description as string) || undefined,
        logoUrl: (brand.logo_url as string) || undefined,
        status: (brand.status as string) || "approved",
        source: (brand.source as string) || "official",
      }).returning();

      const originalIndex = brandsData.indexOf(brand);
      brandIdMap.set(originalIndex + 1, inserted.id);
    }

    logger.info({ count: brandsData.length }, "Brands seeded");

    for (const product of productsData as Array<Record<string, unknown>>) {
      const mappedBrandId = brandIdMap.get(product.brand_id as number);
      if (!mappedBrandId) {
        logger.warn({ brandId: product.brand_id, productName: product.name }, "Skipping product: brand not found");
        continue;
      }

      await db.insert(productsTable).values({
        brandId: mappedBrandId,
        name: product.name as string,
        nameKana: (product.name_kana as string) || undefined,
        category: (product.category as string) || undefined,
        origin: (product.origin as string) || undefined,
        cacaoPercentage: product.cacao_percentage != null ? Number(product.cacao_percentage) : undefined,
        flavorProfile: (product.flavor_profile as string[]) || [],
        description: (product.description as string) || undefined,
        imageUrl: (product.image_url as string) || undefined,
        price: product.price != null ? Number(product.price) : undefined,
        shape: (product.shape as string) || undefined,
        ingredients: (product.ingredients as string) || undefined,
        salesChannel: (product.sales_channel as string) || undefined,
        method: (product.method as string) || undefined,
        certifications: (product.certifications as string[]) || [],
        sweetnessLevel: product.sweetness_level != null ? Number(product.sweetness_level) : undefined,
        bitternessLevel: product.bitterness_level != null ? Number(product.bitterness_level) : undefined,
        moodTags: (product.mood_tags as string[]) || [],
        sceneTags: (product.scene_tags as string[]) || [],
        pairingTags: (product.pairing_tags as string[]) || [],
        status: (product.status as string) || "approved",
        source: (product.source as string) || "official",
      });
    }

    logger.info({ count: productsData.length }, "Products seeded");
    logger.info("Seed completed successfully");
  } catch (err) {
    logger.error({ err }, "Failed to run seed");
  }
}
