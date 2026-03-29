import { Router, type IRouter } from "express";
import { db, wishlistTable, productsTable, brandsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

router.get("/wishlist", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as any).userId as number;

  const items = await db
    .select({
      id: wishlistTable.id,
      productId: wishlistTable.productId,
      createdAt: wishlistTable.createdAt,
      name: productsTable.name,
      brandName: brandsTable.name,
      category: productsTable.category,
      origin: productsTable.origin,
      cacaoPercentage: productsTable.cacaoPercentage,
      imageUrl: productsTable.imageUrl,
      flavorProfile: productsTable.flavorProfile,
      status: productsTable.status,
    })
    .from(wishlistTable)
    .innerJoin(productsTable, eq(wishlistTable.productId, productsTable.id))
    .innerJoin(brandsTable, eq(productsTable.brandId, brandsTable.id))
    .where(eq(wishlistTable.userId, userId))
    .orderBy(desc(wishlistTable.createdAt));

  res.json(items);
});

router.post("/wishlist", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as any).userId as number;
  const { productId } = req.body;

  if (typeof productId !== "number" || productId <= 0) {
    res.status(400).json({ error: "productId is required and must be a positive integer" });
    return;
  }

  const product = await db
    .select({ id: productsTable.id })
    .from(productsTable)
    .where(eq(productsTable.id, productId))
    .limit(1);

  if (product.length === 0) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const existing = await db
    .select({ id: wishlistTable.id })
    .from(wishlistTable)
    .where(and(eq(wishlistTable.userId, userId), eq(wishlistTable.productId, productId)))
    .limit(1);

  if (existing.length > 0) {
    res.status(409).json({ error: "Already in wishlist" });
    return;
  }

  try {
    await db.insert(wishlistTable).values({ userId, productId });
    res.status(201).send();
  } catch {
    res.status(409).json({ error: "Already in wishlist" });
  }
});

router.delete("/wishlist/:productId", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as any).userId as number;
  const productId = parseInt(String(req.params.productId), 10);

  if (isNaN(productId)) {
    res.status(400).json({ error: "Invalid product ID" });
    return;
  }

  await db
    .delete(wishlistTable)
    .where(and(eq(wishlistTable.userId, userId), eq(wishlistTable.productId, productId)));

  res.status(204).send();
});

router.get("/wishlist/check/:productId", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as any).userId as number;
  const productId = parseInt(String(req.params.productId), 10);

  if (isNaN(productId)) {
    res.status(400).json({ error: "Invalid product ID" });
    return;
  }

  const existing = await db
    .select({ id: wishlistTable.id })
    .from(wishlistTable)
    .where(and(eq(wishlistTable.userId, userId), eq(wishlistTable.productId, productId)))
    .limit(1);

  res.json({ wishlisted: existing.length > 0 });
});

export default router;
