import { Router, type IRouter } from "express";
import { eq, and, ne, desc, ilike, or, sql } from "drizzle-orm";
import { db, productsTable, brandsTable, reviewsTable, reviewReportsTable, duplicateReportsTable } from "@workspace/db";
import { requireAuth } from "../middleware/auth";
import { requireAdmin } from "../middleware/admin";

const router: IRouter = Router();

router.get("/admin/products/all", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const q = typeof req.query.q === "string" ? req.query.q : undefined;
  const status = typeof req.query.status === "string" ? req.query.status : undefined;

  const conditions: any[] = [];
  if (status && ["pending", "approved", "rejected"].includes(status)) {
    conditions.push(eq(productsTable.status, status));
  }
  if (q) {
    const search = `%${q}%`;
    conditions.push(or(ilike(productsTable.name, search), ilike(productsTable.description, search)));
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;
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
      createdBy: productsTable.createdBy,
      createdAt: productsTable.createdAt,
      updatedAt: productsTable.updatedAt,
    })
    .from(productsTable)
    .leftJoin(brandsTable, eq(productsTable.brandId, brandsTable.id))
    .where(where)
    .orderBy(desc(productsTable.updatedAt));
  res.json(products);
});

router.get("/admin/brands/all", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const q = typeof req.query.q === "string" ? req.query.q : undefined;
  const status = typeof req.query.status === "string" ? req.query.status : undefined;

  const conditions: any[] = [];
  if (status && ["pending", "approved", "rejected"].includes(status)) {
    conditions.push(eq(brandsTable.status, status));
  }
  if (q) {
    conditions.push(ilike(brandsTable.name, `%${q}%`));
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const brands = await db
    .select()
    .from(brandsTable)
    .where(where)
    .orderBy(desc(brandsTable.updatedAt));
  res.json(brands);
});

router.post("/admin/products", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { brandId, name, category, origin, cacaoPercentage, flavorProfile, description, imageUrl, price, shape, ingredients, salesChannel, method, certifications, sweetnessLevel, bitternessLevel, moodTags, sceneTags, pairingTags, status: prodStatus } = req.body;
  if (!brandId || !name || !category) {
    res.status(400).json({ error: "brandId, name, category are required" });
    return;
  }
  if (prodStatus && !["pending", "approved", "rejected"].includes(prodStatus)) {
    res.status(400).json({ error: "status must be pending, approved, or rejected" });
    return;
  }
  const [brand] = await db.select({ id: brandsTable.id }).from(brandsTable).where(eq(brandsTable.id, brandId));
  if (!brand) {
    res.status(400).json({ error: "指定されたブランドが見つかりません" });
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
      status: prodStatus ?? "approved",
      source: "official",
      createdBy: req.userId!,
    })
    .returning();
  res.status(201).json(product);
});

router.put("/admin/products/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid product ID" }); return; }
  const { brandId, name, category, origin, cacaoPercentage, flavorProfile, description, imageUrl, price, shape, ingredients, salesChannel, method, certifications, sweetnessLevel, bitternessLevel, moodTags, sceneTags, pairingTags, status: prodStatus } = req.body;
  if (prodStatus && !["pending", "approved", "rejected"].includes(prodStatus)) {
    res.status(400).json({ error: "status must be pending, approved, or rejected" });
    return;
  }
  if (brandId !== undefined) {
    const [brand] = await db.select({ id: brandsTable.id }).from(brandsTable).where(eq(brandsTable.id, brandId));
    if (!brand) { res.status(400).json({ error: "指定されたブランドが見つかりません" }); return; }
  }
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (brandId !== undefined) updates.brandId = brandId;
  if (name !== undefined) updates.name = name;
  if (category !== undefined) updates.category = category;
  if (origin !== undefined) updates.origin = origin;
  if (cacaoPercentage !== undefined) updates.cacaoPercentage = cacaoPercentage;
  if (flavorProfile !== undefined) updates.flavorProfile = flavorProfile;
  if (description !== undefined) updates.description = description;
  if (imageUrl !== undefined) updates.imageUrl = imageUrl;
  if (price !== undefined) updates.price = price;
  if (shape !== undefined) updates.shape = shape;
  if (ingredients !== undefined) updates.ingredients = ingredients;
  if (salesChannel !== undefined) updates.salesChannel = salesChannel;
  if (method !== undefined) updates.method = method;
  if (certifications !== undefined) updates.certifications = certifications;
  if (sweetnessLevel !== undefined) updates.sweetnessLevel = sweetnessLevel;
  if (bitternessLevel !== undefined) updates.bitternessLevel = bitternessLevel;
  if (moodTags !== undefined) updates.moodTags = moodTags;
  if (sceneTags !== undefined) updates.sceneTags = sceneTags;
  if (pairingTags !== undefined) updates.pairingTags = pairingTags;
  if (prodStatus !== undefined) updates.status = prodStatus;
  const [product] = await db.update(productsTable).set(updates).where(eq(productsTable.id, id)).returning();
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }
  res.json(product);
});

router.delete("/admin/products/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid product ID" }); return; }
  await db.delete(reviewsTable).where(eq(reviewsTable.productId, id));
  const [product] = await db.delete(productsTable).where(eq(productsTable.id, id)).returning();
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }
  res.sendStatus(204);
});

router.post("/admin/brands", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { name, nameKana, country, description, logoUrl, status: brandStatus } = req.body;
  if (!name) { res.status(400).json({ error: "name is required" }); return; }
  if (brandStatus && !["pending", "approved", "rejected"].includes(brandStatus)) {
    res.status(400).json({ error: "status must be pending, approved, or rejected" });
    return;
  }
  const [brand] = await db
    .insert(brandsTable)
    .values({
      name,
      nameKana: nameKana ?? null,
      country: country ?? null,
      description: description ?? null,
      logoUrl: logoUrl ?? null,
      status: brandStatus ?? "approved",
      source: "official",
      createdBy: req.userId!,
    })
    .returning();
  res.status(201).json(brand);
});

router.put("/admin/brands/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid brand ID" }); return; }
  const { name, nameKana, country, description, logoUrl, status: brandStatus } = req.body;
  if (brandStatus && !["pending", "approved", "rejected"].includes(brandStatus)) {
    res.status(400).json({ error: "status must be pending, approved, or rejected" });
    return;
  }
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (name !== undefined) updates.name = name;
  if (nameKana !== undefined) updates.nameKana = nameKana;
  if (country !== undefined) updates.country = country;
  if (description !== undefined) updates.description = description;
  if (logoUrl !== undefined) updates.logoUrl = logoUrl;
  if (brandStatus !== undefined) updates.status = brandStatus;
  const [brand] = await db.update(brandsTable).set(updates).where(eq(brandsTable.id, id)).returning();
  if (!brand) { res.status(404).json({ error: "Brand not found" }); return; }
  res.json(brand);
});

router.delete("/admin/brands/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid brand ID" }); return; }
  const productsUsingBrand = await db.select({ id: productsTable.id }).from(productsTable).where(eq(productsTable.brandId, id));
  if (productsUsingBrand.length > 0) {
    res.status(400).json({ error: `このブランドには${productsUsingBrand.length}件の商品が紐づいています。先に商品を削除してください。` });
    return;
  }
  const [brand] = await db.delete(brandsTable).where(eq(brandsTable.id, id)).returning();
  if (!brand) { res.status(404).json({ error: "Brand not found" }); return; }
  res.sendStatus(204);
});

router.patch("/admin/products/:id/status", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid product ID" });
    return;
  }

  const { status } = req.body;
  if (!["pending", "approved", "rejected"].includes(status)) {
    res.status(400).json({ error: "status must be pending, approved, or rejected" });
    return;
  }

  const [product] = await db
    .update(productsTable)
    .set({ status, updatedAt: new Date() })
    .where(eq(productsTable.id, id))
    .returning();

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(product);
});

router.patch("/admin/brands/:id/status", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid brand ID" });
    return;
  }

  const { status } = req.body;
  if (!["pending", "approved", "rejected"].includes(status)) {
    res.status(400).json({ error: "status must be pending, approved, or rejected" });
    return;
  }

  const [brand] = await db
    .update(brandsTable)
    .set({ status, updatedAt: new Date() })
    .where(eq(brandsTable.id, id))
    .returning();

  if (!brand) {
    res.status(404).json({ error: "Brand not found" });
    return;
  }

  res.json(brand);
});

router.delete("/admin/reviews/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid review ID" });
    return;
  }

  const [review] = await db
    .delete(reviewsTable)
    .where(eq(reviewsTable.id, id))
    .returning();

  if (!review) {
    res.status(404).json({ error: "Review not found" });
    return;
  }

  res.sendStatus(204);
});

router.get("/admin/review-reports", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const reports = await db.select().from(reviewReportsTable);
  res.json(reports);
});

router.patch("/admin/review-reports/:id/status", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid report ID" });
    return;
  }

  const { status } = req.body;
  if (!["pending", "resolved", "dismissed"].includes(status)) {
    res.status(400).json({ error: "status must be pending, resolved, or dismissed" });
    return;
  }

  const [report] = await db
    .update(reviewReportsTable)
    .set({ status })
    .where(eq(reviewReportsTable.id, id))
    .returning();

  if (!report) {
    res.status(404).json({ error: "Report not found" });
    return;
  }

  res.json(report);
});

router.get("/admin/duplicate-reports", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const reports = await db.select().from(duplicateReportsTable);
  res.json(reports);
});

router.patch("/admin/duplicate-reports/:id/status", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid report ID" });
    return;
  }

  const { status } = req.body;
  if (!["pending", "resolved", "dismissed"].includes(status)) {
    res.status(400).json({ error: "status must be pending, resolved, or dismissed" });
    return;
  }

  const [report] = await db
    .update(duplicateReportsTable)
    .set({ status })
    .where(eq(duplicateReportsTable.id, id))
    .returning();

  if (!report) {
    res.status(404).json({ error: "Report not found" });
    return;
  }

  res.json(report);
});

router.post("/admin/products/merge", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { keepId, mergeId } = req.body;
  if (typeof keepId !== "number" || typeof mergeId !== "number") {
    res.status(400).json({ error: "keepId and mergeId must be numbers" });
    return;
  }
  if (keepId === mergeId) {
    res.status(400).json({ error: "keepId and mergeId must be different" });
    return;
  }

  const [keep] = await db.select().from(productsTable).where(eq(productsTable.id, keepId));
  const [merge] = await db.select().from(productsTable).where(eq(productsTable.id, mergeId));
  if (!keep || !merge) {
    res.status(404).json({ error: "One or both products not found" });
    return;
  }

  await db.transaction(async (tx) => {
    await tx.update(reviewsTable).set({ productId: keepId }).where(eq(reviewsTable.productId, mergeId));
    await tx.delete(productsTable).where(eq(productsTable.id, mergeId));
  });

  res.json({ message: "Products merged", keptId: keepId, removedId: mergeId });
});

router.post("/admin/brands/merge", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { keepId, mergeId } = req.body;
  if (typeof keepId !== "number" || typeof mergeId !== "number") {
    res.status(400).json({ error: "keepId and mergeId must be numbers" });
    return;
  }
  if (keepId === mergeId) {
    res.status(400).json({ error: "keepId and mergeId must be different" });
    return;
  }

  const [keep] = await db.select().from(brandsTable).where(eq(brandsTable.id, keepId));
  const [merge] = await db.select().from(brandsTable).where(eq(brandsTable.id, mergeId));
  if (!keep || !merge) {
    res.status(404).json({ error: "One or both brands not found" });
    return;
  }

  await db.transaction(async (tx) => {
    await tx.update(productsTable).set({ brandId: keepId }).where(eq(productsTable.brandId, mergeId));
    await tx.delete(brandsTable).where(eq(brandsTable.id, mergeId));
  });

  res.json({ message: "Brands merged", keptId: keepId, removedId: mergeId });
});

router.get("/admin/reports", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const reviewReports = await db.select().from(reviewReportsTable);
  const duplicateReports = await db.select().from(duplicateReportsTable);
  res.json({ reviewReports, duplicateReports });
});

router.get("/admin/products/pending", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const products = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.status, "pending"));
  res.json(products);
});

router.get("/admin/brands/pending", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const brands = await db
    .select()
    .from(brandsTable)
    .where(eq(brandsTable.status, "pending"));
  res.json(brands);
});

export default router;
