import { Router, type IRouter } from "express";
import { eq, ilike, and, gte, lte, inArray, or, sql } from "drizzle-orm";
import { db, productsTable, brandsTable } from "@workspace/db";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

router.get("/products", async (req, res): Promise<void> => {
  const { q, category, origin, brandId, minCacao, maxCacao, sweetnessLevel, status, pairingDrink } = req.query;

  const conditions = [];
  if (typeof status === "string" && ["pending", "approved", "rejected"].includes(status)) {
    conditions.push(eq(productsTable.status, status));
  } else {
    conditions.push(inArray(productsTable.status, ["approved", "pending"]));
  }

  if (typeof q === "string" && q) {
    const search = `%${q}%`;
    conditions.push(
      or(
        ilike(productsTable.name, search),
        ilike(productsTable.nameKana, search),
        ilike(productsTable.description, search),
        ilike(brandsTable.name, search),
        ilike(brandsTable.nameKana, search)
      )
    );
  }
  if (typeof category === "string" && category) {
    conditions.push(eq(productsTable.category, category));
  }
  if (typeof origin === "string" && origin) {
    conditions.push(eq(productsTable.origin, origin));
  }
  if (typeof brandId === "string" && brandId) {
    const bid = parseInt(brandId, 10);
    if (!isNaN(bid)) conditions.push(eq(productsTable.brandId, bid));
  }
  if (typeof minCacao === "string") {
    const v = parseFloat(minCacao);
    if (!isNaN(v)) conditions.push(gte(productsTable.cacaoPercentage, v));
  }
  if (typeof maxCacao === "string") {
    const v = parseFloat(maxCacao);
    if (!isNaN(v)) conditions.push(lte(productsTable.cacaoPercentage, v));
  }
  if (typeof sweetnessLevel === "string") {
    const v = parseInt(sweetnessLevel, 10);
    if (!isNaN(v)) conditions.push(eq(productsTable.sweetnessLevel, v));
  }
  if (typeof pairingDrink === "string" && pairingDrink) {
    conditions.push(sql`${productsTable.pairingTags} && ARRAY[${pairingDrink}]::text[]`);
  }

  const products = await db
    .select({
      id: productsTable.id,
      brandId: productsTable.brandId,
      brandName: brandsTable.name,
      name: productsTable.name,
      nameKana: productsTable.nameKana,
      category: productsTable.category,
      origin: productsTable.origin,
      cacaoPercentage: productsTable.cacaoPercentage,
      flavorProfile: productsTable.flavorProfile,
      description: productsTable.description,
      imageUrl: productsTable.imageUrl,
      price: productsTable.price,
      shape: productsTable.shape,
      ingredients: productsTable.ingredients,
      salesChannel: productsTable.salesChannel,
      method: productsTable.method,
      certifications: productsTable.certifications,
      sweetnessLevel: productsTable.sweetnessLevel,
      bitternessLevel: productsTable.bitternessLevel,
      moodTags: productsTable.moodTags,
      sceneTags: productsTable.sceneTags,
      pairingTags: productsTable.pairingTags,
      status: productsTable.status,
      source: productsTable.source,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .innerJoin(brandsTable, eq(productsTable.brandId, brandsTable.id))
    .where(and(...conditions));

  res.json(products);
});

router.get("/products/check-duplicates", async (req, res): Promise<void> => {
  const name = req.query.name as string;
  const brandId = req.query.brandId as string;

  if (!name) {
    res.status(400).json({ error: "name parameter required" });
    return;
  }

  const conditions = [
    ilike(productsTable.name, `%${name}%`),
  ];
  if (brandId) {
    const bid = parseInt(brandId, 10);
    if (!isNaN(bid)) conditions.push(eq(productsTable.brandId, bid));
  }

  const duplicates = await db
    .select({
      id: productsTable.id,
      brandId: productsTable.brandId,
      brandName: brandsTable.name,
      name: productsTable.name,
      category: productsTable.category,
      status: productsTable.status,
    })
    .from(productsTable)
    .innerJoin(brandsTable, eq(productsTable.brandId, brandsTable.id))
    .where(and(...conditions))
    .limit(10);

  res.json({ duplicates, hasDuplicates: duplicates.length > 0 });
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid product ID" });
    return;
  }

  const [product] = await db
    .select({
      id: productsTable.id,
      brandId: productsTable.brandId,
      brandName: brandsTable.name,
      name: productsTable.name,
      nameKana: productsTable.nameKana,
      category: productsTable.category,
      origin: productsTable.origin,
      cacaoPercentage: productsTable.cacaoPercentage,
      flavorProfile: productsTable.flavorProfile,
      description: productsTable.description,
      imageUrl: productsTable.imageUrl,
      price: productsTable.price,
      shape: productsTable.shape,
      ingredients: productsTable.ingredients,
      salesChannel: productsTable.salesChannel,
      method: productsTable.method,
      certifications: productsTable.certifications,
      sweetnessLevel: productsTable.sweetnessLevel,
      bitternessLevel: productsTable.bitternessLevel,
      moodTags: productsTable.moodTags,
      sceneTags: productsTable.sceneTags,
      pairingTags: productsTable.pairingTags,
      status: productsTable.status,
      source: productsTable.source,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .innerJoin(brandsTable, eq(productsTable.brandId, brandsTable.id))
    .where(and(eq(productsTable.id, id), eq(productsTable.status, "approved")));

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(product);
});

router.post("/products/compare", async (req, res): Promise<void> => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) {
    res.status(400).json({ error: "ids must be a non-empty array" });
    return;
  }

  const numericIds = ids.map((id: unknown) => parseInt(String(id), 10)).filter((id: number) => !isNaN(id));
  if (numericIds.length === 0) {
    res.status(400).json({ error: "No valid IDs provided" });
    return;
  }

  const products = await db
    .select({
      id: productsTable.id,
      brandId: productsTable.brandId,
      brandName: brandsTable.name,
      name: productsTable.name,
      category: productsTable.category,
      origin: productsTable.origin,
      cacaoPercentage: productsTable.cacaoPercentage,
      flavorProfile: productsTable.flavorProfile,
      description: productsTable.description,
      imageUrl: productsTable.imageUrl,
      price: productsTable.price,
      shape: productsTable.shape,
      ingredients: productsTable.ingredients,
      salesChannel: productsTable.salesChannel,
      method: productsTable.method,
      certifications: productsTable.certifications,
      sweetnessLevel: productsTable.sweetnessLevel,
      bitternessLevel: productsTable.bitternessLevel,
      moodTags: productsTable.moodTags,
      sceneTags: productsTable.sceneTags,
      pairingTags: productsTable.pairingTags,
    })
    .from(productsTable)
    .innerJoin(brandsTable, eq(productsTable.brandId, brandsTable.id))
    .where(inArray(productsTable.id, numericIds));

  res.json(products);
});

router.post("/products", requireAuth, async (req, res): Promise<void> => {
  const userId = req.userId!;
  const { brandId, name, category, origin, cacaoPercentage, flavorProfile, description, imageUrl, price, shape, ingredients, salesChannel, method, certifications, sweetnessLevel, bitternessLevel, moodTags, sceneTags, pairingTags } = req.body;

  if (!brandId || !name || !category) {
    res.status(400).json({ error: "brandId, name, category are required" });
    return;
  }

  const [brand] = await db.select().from(brandsTable).where(eq(brandsTable.id, brandId));
  if (!brand) {
    res.status(404).json({ error: "Brand not found" });
    return;
  }

  const [product] = await db
    .insert(productsTable)
    .values({
      brandId,
      name,
      category,
      origin: origin ?? null,
      cacaoPercentage: cacaoPercentage ?? null,
      flavorProfile: flavorProfile ?? [],
      description: description ?? null,
      imageUrl: imageUrl ?? null,
      price: price ?? null,
      shape: shape ?? null,
      ingredients: ingredients ?? null,
      salesChannel: salesChannel ?? null,
      method: method ?? null,
      certifications: certifications ?? [],
      sweetnessLevel: sweetnessLevel ?? null,
      bitternessLevel: bitternessLevel ?? null,
      moodTags: moodTags ?? [],
      sceneTags: sceneTags ?? [],
      pairingTags: pairingTags ?? [],
      status: "pending",
      source: "user",
      createdBy: userId,
    })
    .returning();

  res.status(201).json(product);
});

router.get("/categories", async (_req, res): Promise<void> => {
  const rows = await db
    .selectDistinct({ category: productsTable.category })
    .from(productsTable)
    .where(eq(productsTable.status, "approved"));
  res.json(rows.map((r) => r.category));
});

router.get("/origins", async (_req, res): Promise<void> => {
  const rows = await db
    .selectDistinct({ origin: productsTable.origin })
    .from(productsTable)
    .where(eq(productsTable.status, "approved"));
  res.json(rows.map((r) => r.origin).filter(Boolean));
});

export default router;
