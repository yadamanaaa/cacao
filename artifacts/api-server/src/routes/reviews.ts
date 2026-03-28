import { Router, type IRouter } from "express";
import { db, chocolateReviewsTable, chocolateLogsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

interface CreateReviewInput {
  logId?: number | null;
  rating: number;
  sweetness: number;
  bitterness: number;
  textures: string[];
  acidType?: string | null;
  fillings: string[];
  pairingDrinks: string[];
  comment?: string | null;
  reviewedAt?: string;
}

function validateReviewInput(body: any): { success: true; data: CreateReviewInput } | { success: false; error: string } {
  if (!body || typeof body !== "object") return { success: false, error: "Invalid body" };
  if (typeof body.rating !== "number" || body.rating < 1 || body.rating > 5) return { success: false, error: "rating must be 1-5" };
  if (typeof body.sweetness !== "number" || body.sweetness < 1 || body.sweetness > 5) return { success: false, error: "sweetness must be 1-5" };
  if (typeof body.bitterness !== "number" || body.bitterness < 1 || body.bitterness > 5) return { success: false, error: "bitterness must be 1-5" };
  if (!Array.isArray(body.textures)) return { success: false, error: "textures must be an array" };
  if (!Array.isArray(body.fillings)) return { success: false, error: "fillings must be an array" };
  if (!Array.isArray(body.pairingDrinks)) return { success: false, error: "pairingDrinks must be an array" };
  return {
    success: true,
    data: {
      logId: body.logId ?? null,
      rating: body.rating,
      sweetness: body.sweetness,
      bitterness: body.bitterness,
      textures: body.textures,
      acidType: body.acidType ?? null,
      fillings: body.fillings,
      pairingDrinks: body.pairingDrinks,
      comment: body.comment ?? null,
      reviewedAt: body.reviewedAt,
    },
  };
}

const router: IRouter = Router();

router.get("/chocolates/:id/reviews", async (req, res): Promise<void> => {
  const chocolateId = parseInt(req.params.id, 10);
  if (isNaN(chocolateId)) {
    res.status(400).json({ error: "Invalid chocolate ID" });
    return;
  }

  const reviews = await db
    .select()
    .from(chocolateReviewsTable)
    .where(eq(chocolateReviewsTable.chocolateId, chocolateId))
    .orderBy(chocolateReviewsTable.createdAt);

  res.json(reviews);
});

router.post("/chocolates/:id/reviews", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as any).userId;
  const chocolateId = parseInt(req.params.id, 10);
  if (isNaN(chocolateId)) {
    res.status(400).json({ error: "Invalid chocolate ID" });
    return;
  }

  const parsed = validateReviewInput(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  if (parsed.data.logId) {
    const [log] = await db
      .select()
      .from(chocolateLogsTable)
      .where(
        and(
          eq(chocolateLogsTable.id, parsed.data.logId),
          eq(chocolateLogsTable.chocolateId, chocolateId),
          eq(chocolateLogsTable.userId, userId)
        )
      );
    if (!log) {
      res.status(400).json({ error: "指定されたログが見つかりません" });
      return;
    }
  }

  const [review] = await db
    .insert(chocolateReviewsTable)
    .values({
      userId,
      chocolateId,
      logId: parsed.data.logId ?? null,
      rating: parsed.data.rating,
      sweetness: parsed.data.sweetness,
      bitterness: parsed.data.bitterness,
      textures: parsed.data.textures,
      acidType: parsed.data.acidType ?? null,
      fillings: parsed.data.fillings,
      pairingDrinks: parsed.data.pairingDrinks,
      comment: parsed.data.comment ?? null,
      reviewedAt: parsed.data.reviewedAt ? new Date(parsed.data.reviewedAt) : new Date(),
    })
    .returning();

  res.status(201).json(review);
});

export default router;
