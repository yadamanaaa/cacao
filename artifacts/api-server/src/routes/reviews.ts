import { Router, type IRouter } from "express";
import { db, reviewsTable, productsTable, usersTable, storesTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

interface ReviewInputData {
  productId: number;
  storeId: string | null;
  rating: number;
  sweetness: number;
  bitterness: number;
  textures: string[];
  acidType: string | null;
  fillings: string[];
  pairingDrinks: string[];
  comment: string | null;
  reviewedAt: string | undefined;
}

function validateReviewInput(body: Record<string, unknown>): { success: true; data: ReviewInputData } | { success: false; error: string } {
  if (!body || typeof body !== "object") return { success: false, error: "Invalid body" };
  if (typeof body.productId !== "number") return { success: false, error: "productId is required" };
  if (typeof body.rating !== "number" || body.rating < 1 || body.rating > 5) return { success: false, error: "rating must be 1-5" };
  if (typeof body.sweetness !== "number" || body.sweetness < 1 || body.sweetness > 5) return { success: false, error: "sweetness must be 1-5" };
  if (typeof body.bitterness !== "number" || body.bitterness < 1 || body.bitterness > 5) return { success: false, error: "bitterness must be 1-5" };
  if (!Array.isArray(body.textures)) return { success: false, error: "textures must be an array" };
  if (!Array.isArray(body.fillings)) return { success: false, error: "fillings must be an array" };
  if (!Array.isArray(body.pairingDrinks)) return { success: false, error: "pairingDrinks must be an array" };
  return {
    success: true,
    data: {
      productId: body.productId as number,
      storeId: (body.storeId as string) ?? null,
      rating: body.rating as number,
      sweetness: body.sweetness as number,
      bitterness: body.bitterness as number,
      textures: body.textures as string[],
      acidType: (body.acidType as string) ?? null,
      fillings: body.fillings as string[],
      pairingDrinks: body.pairingDrinks as string[],
      comment: (body.comment as string) ?? null,
      reviewedAt: body.reviewedAt as string | undefined,
    },
  };
}

const router: IRouter = Router();

router.get("/products/:id/reviews", async (req, res): Promise<void> => {
  const productId = parseInt(String(req.params.id), 10);
  if (isNaN(productId)) {
    res.status(400).json({ error: "Invalid product ID" });
    return;
  }

  const reviews = await db
    .select({
      id: reviewsTable.id,
      productId: reviewsTable.productId,
      storeId: reviewsTable.storeId,
      userId: reviewsTable.userId,
      nickname: usersTable.nickname,
      rating: reviewsTable.rating,
      sweetness: reviewsTable.sweetness,
      bitterness: reviewsTable.bitterness,
      textures: reviewsTable.textures,
      acidType: reviewsTable.acidType,
      fillings: reviewsTable.fillings,
      pairingDrinks: reviewsTable.pairingDrinks,
      comment: reviewsTable.comment,
      reviewedAt: reviewsTable.reviewedAt,
      createdAt: reviewsTable.createdAt,
    })
    .from(reviewsTable)
    .innerJoin(usersTable, eq(reviewsTable.userId, usersTable.id))
    .where(eq(reviewsTable.productId, productId))
    .orderBy(desc(reviewsTable.createdAt));

  res.json(reviews);
});

router.get("/my/reviews", requireAuth, async (req, res): Promise<void> => {
  const userId = req.userId!;

  const reviews = await db
    .select({
      id: reviewsTable.id,
      productId: reviewsTable.productId,
      productName: productsTable.name,
      storeId: reviewsTable.storeId,
      rating: reviewsTable.rating,
      sweetness: reviewsTable.sweetness,
      bitterness: reviewsTable.bitterness,
      textures: reviewsTable.textures,
      acidType: reviewsTable.acidType,
      fillings: reviewsTable.fillings,
      pairingDrinks: reviewsTable.pairingDrinks,
      comment: reviewsTable.comment,
      reviewedAt: reviewsTable.reviewedAt,
      createdAt: reviewsTable.createdAt,
    })
    .from(reviewsTable)
    .innerJoin(productsTable, eq(reviewsTable.productId, productsTable.id))
    .where(eq(reviewsTable.userId, userId))
    .orderBy(desc(reviewsTable.createdAt));

  res.json(reviews);
});

router.post("/products/:id/reviews", requireAuth, async (req, res): Promise<void> => {
  const userId = req.userId!;
  const productId = parseInt(String(req.params.id), 10);
  if (isNaN(productId)) {
    res.status(400).json({ error: "Invalid product ID" });
    return;
  }

  const parsed = validateReviewInput({ ...req.body, productId });
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, productId));

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  if (parsed.data.storeId) {
    if (typeof parsed.data.storeId !== "string") {
      res.status(400).json({ error: "storeId must be a string (place_id)" });
      return;
    }
    const [store] = await db
      .select()
      .from(storesTable)
      .where(eq(storesTable.placeId, parsed.data.storeId));
    if (!store) {
      res.status(404).json({ error: "Store not found" });
      return;
    }
  }

  const [review] = await db
    .insert(reviewsTable)
    .values({
      productId,
      storeId: parsed.data.storeId,
      userId,
      rating: parsed.data.rating,
      sweetness: parsed.data.sweetness,
      bitterness: parsed.data.bitterness,
      textures: parsed.data.textures,
      acidType: parsed.data.acidType,
      fillings: parsed.data.fillings,
      pairingDrinks: parsed.data.pairingDrinks,
      comment: parsed.data.comment,
      reviewedAt: parsed.data.reviewedAt ? new Date(parsed.data.reviewedAt) : new Date(),
    })
    .returning();

  res.status(201).json(review);
});

router.delete("/reviews/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = req.userId!;
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid review ID" });
    return;
  }

  const [review] = await db
    .delete(reviewsTable)
    .where(and(eq(reviewsTable.id, id), eq(reviewsTable.userId, userId)))
    .returning();

  if (!review) {
    res.status(404).json({ error: "Review not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
